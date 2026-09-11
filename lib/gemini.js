/**
 * gemini.js
 * Wrapper around the Google Generative AI SDK.
 * - Primary model: gemini-3.6-flash
 * - Fallback model: gemini-1.5-flash (used if primary returns 503/429)
 * - Retries up to 3 times with exponential backoff per model
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import { sanitizeQuestionBank, deduplicateQuestions } from '@/lib/questionBank';

// Model cascade: try active high-throughput models first, cascading to next available model
const MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.5-flash',
  'gemini-3.7-flash',
  'gemini-3.8-flash',
  'gemini-3.6-flash',
];

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/**
 * Sleep for a given number of milliseconds (used for retry backoff).
 */
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Determine if an error is retryable (server-side throttle / overload).
 * 503 = Service Unavailable, 429 = Too Many Requests — both are transient.
 */
function isRetryableError(err) {
  const msg = err?.message || '';
  return (
    msg.includes('503') ||
    msg.includes('429') ||
    msg.includes('Service Unavailable') ||
    msg.includes('Too Many Requests') ||
    msg.includes('high demand') ||
    msg.includes('overloaded')
  );
}

/**
 * Build the prompt that instructs Gemini to return strict JSON.
 */
function buildPrompt(documentText) {
  return `You are an expert academic study assistant for StudyBuddy AI.
A student has uploaded a document for analysis. First, evaluate whether the document contains readable academic study material, lecture notes, textbook chapters, educational guides, research articles, or conceptual learning content.

Respond with a SINGLE valid JSON object (no markdown, no code fences, no extra text) following this schema:

{
  "isValidStudyDocument": true,
  "rejectionReason": "",
  "summary": "<comprehensive, structured, and deep summary covering core themes, methodologies, key formulas, mechanisms, arguments, and conclusions from the text>",
  "keyPoints": [
    "<essential key takeaway / core definition / mechanism 1>",
    "<essential key takeaway / core definition / mechanism 2>",
    "...extract ALL important core definitions, mechanisms, theorems, and exam-critical takeaways found throughout the entire document"
  ],
  "flashcards": [
    {
      "question": "<clear prompt, definition question, formula prompt, or concept question based on the uploaded notes>",
      "answer": "<concise, accurate answer explaining the concept based on the text>",
      "topic": "<short, concise topic name from the text, e.g. Binary Addition, Normalization, SQL Joins>"
    }
  ],
  "quiz": [
    {
      "question": "<clear multiple-choice question testing an important concept from the document>",
      "options": ["<option A>", "<option B>", "<option C>", "<option D>"],
      "correctAnswer": "<exact text of the single correct option>",
      "explanation": "<detailed, clear explanation of why the answer is correct based on the text>",
      "topic": "<short, concise topic name from the text, e.g. Binary Division, ASCII, Normalization>"
    }
  ]
}

Evaluation and Generation Rules:
1. Document Relevance & Content Check:
   - If the uploaded document is NOT educational or study material (for example: pure financial receipts/invoices, raw unreadable system logs, spam, meaningless random characters, or non-educational data), set "isValidStudyDocument" to false, leave summary/keyPoints/flashcards/quiz empty, and set "rejectionReason" to: "Please upload valid academic study notes, lecture slides, or textbook excerpts (PDF, DOCX, TXT). StudyBuddy AI analyzes educational content to generate structured summaries, key takeaways, and active recall quizzes."
   - If the uploaded text contains valid study or educational content, set "isValidStudyDocument" to true and leave "rejectionReason" empty.

2. Dynamic Question Bank & Scaling (for valid study material):
   - Adapt the output volume and depth dynamically based on the uploaded document's size, length, and complexity.
   - For shorter documents/notes: provide a concise summary, 5 to 8 essential key points, 5 to 8 flashcards, and a focused bank of 8 to 12 distinct multiple-choice quiz questions.
   - For medium to large documents/chapters/full notes: provide an exhaustive summary, 10 to 25+ key points, 8 to 20 flashcards, and a robust Question Bank of 15 to 20 high-quality, distinct multiple-choice quiz questions covering all critical concepts throughout the entire document.
   - If a short document only supports 8-12 genuinely useful questions, do not generate duplicate filler questions. Quality and grounding are paramount.

3. Question Bank Quality & Anti-Duplication Standards:
   - Every question MUST test a distinct concept, mechanism, formula, or principle from the document.
   - Do NOT create duplicate or paraphrased questions testing the exact same fact (e.g. avoid repeating "What is the base of binary?" with slightly different words).
   - Each quiz question must have exactly 4 plausible options, only one unambiguously correct answer, and "correctAnswer" must match the exact string from "options".
   - Keep topic labels short and concise (e.g. "ASCII", "Binary Division", "Normalization"). Do NOT use full question sentences as topic labels.

4. Language:
   - If the uploaded document is in a non-English language (e.g. Tamil, French, German, Spanish, Sinhala, etc.), generate the summary, key points, flashcards, and quiz in that SAME language.

5. Grounding:
   - Ground all facts strictly on the provided text.
   - Return ONLY the raw JSON — no preamble, no markdown fences.

--- DOCUMENT TEXT START ---
${documentText.slice(0, 500000)}
--- DOCUMENT TEXT END ---`;
}

/**
 * Try a single model with up to `maxAttempts` retries and exponential backoff.
 * Returns the parsed JSON result, or throws on failure.
 */
async function tryModel(modelName, prompt, maxAttempts = 3) {
  const model = genAI.getGenerativeModel({
    model: modelName,
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.3,
      topP: 0.9,
    },
  });

  let lastError = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const result = await model.generateContent(prompt);
      const rawText = result.response.text();

      // Strip accidental markdown fences
      const cleaned = rawText
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/```\s*$/, '')
        .trim();

      const parsed = JSON.parse(cleaned);

      // Validation
      if (parsed.isValidStudyDocument === false) {
        return parsed;
      }

      if (
        typeof parsed.summary !== 'string' ||
        !Array.isArray(parsed.keyPoints) ||
        !Array.isArray(parsed.quiz)
      ) {
        throw new Error('Response format is missing required study fields.');
      }

      // Validate & clean flashcards
      let validFlashcards = [];
      if (Array.isArray(parsed.flashcards)) {
        validFlashcards = parsed.flashcards
          .filter(
            (fc) =>
              fc &&
              typeof fc.question === 'string' &&
              fc.question.trim() &&
              typeof fc.answer === 'string' &&
              fc.answer.trim()
          )
          .map((fc) => ({
            question: fc.question.trim(),
            answer: fc.answer.trim(),
            topic: (typeof fc.topic === 'string' && fc.topic.trim()) ? fc.topic.trim() : undefined,
          }));
      }

      // Fallback if model omitted flashcards: generate from keyPoints
      if (validFlashcards.length === 0 && Array.isArray(parsed.keyPoints) && parsed.keyPoints.length > 0) {
        validFlashcards = parsed.keyPoints.slice(0, 12).map((kp, idx) => {
          const parts = kp.split(':');
          const topicLabel = parts.length > 1 ? parts[0].trim() : `Concept ${idx + 1}`;
          if (parts.length > 1) {
            return {
              question: `What is ${parts[0].trim()}?`,
              answer: parts.slice(1).join(':').trim(),
              topic: topicLabel,
            };
          }
          return {
            question: `Key Concept #${idx + 1}`,
            answer: kp.trim(),
            topic: topicLabel,
          };
        });
      }

      parsed.flashcards = validFlashcards;

      // Clean, deduplicate & assign stable IDs to quiz questions
      parsed.quiz = sanitizeQuestionBank(parsed.quiz);

      console.log(`✅ Gemini success with model: ${modelName} (attempt ${attempt}) - Generated ${parsed.quiz.length} Question Bank questions`);
      return parsed;
    } catch (err) {
      lastError = err;
      const retryable = isRetryableError(err);
      console.warn(
        `⚠️ Model ${modelName} attempt ${attempt}/${maxAttempts} failed: ${err.message}`
      );

      if (retryable && attempt < maxAttempts) {
        const waitMs = 2500 * Math.pow(2, attempt - 1);
        await sleep(waitMs);
      } else {
        break;
      }
    }
  }

  throw lastError;
}

/**
 * Main exported function.
 * Cascades through MODELS list — if any model is unavailable (404/503/429),
 * automatically falls back to the next model.
 *
 * @param {string} documentText - Extracted plain text from the user's file
 * @returns {Promise<{isValidStudyDocument?: boolean, rejectionReason?: string, summary: string, keyPoints: string[], quiz: object[]}>}
 */
export async function processWithGemini(documentText) {
  const prompt = buildPrompt(documentText);
  let lastError = null;

  for (const modelName of MODELS) {
    try {
      return await tryModel(modelName, prompt);
    } catch (err) {
      lastError = err;
      console.warn(`🔄 Falling back from ${modelName} to next model. Reason: ${err.message}`);
      continue;
    }
  }

  console.error('All Gemini fallback models failed in processWithGemini:', lastError);
  throw new Error('AI_PROCESSING_UNAVAILABLE');
}

/**
 * Build prompt for expanding an existing quiz bank with new, non-duplicate questions.
 */
function buildExpandQuizPrompt({ documentText, summary, keyPoints, existingQuestions = [], targetCount = 10 }) {
  const existingList = existingQuestions.map((q, i) => `${i + 1}. ${q.question}`).join('\n');
  const context = (documentText && documentText.trim())
    ? documentText.slice(0, 450000)
    : `Document Summary:\n${summary || ''}\n\nKey Concepts:\n${(keyPoints || []).join('\n')}`;

  return `You are an expert academic study assistant for StudyBuddy AI.
A student needs additional practice and exam questions for their uploaded study material. Your goal is to expand the Question Bank by creating up to ${targetCount} NEW, HIGH-QUALITY, DISTINCT multiple-choice questions grounded strictly in the provided study material.

ALREADY EXISTING QUESTIONS (DO NOT DUPLICATE OR REWORD ANY OF THESE):
${existingList || 'None'}

REQUIREMENTS & STANDARDS:
1. Grounding: Every question and answer must be strictly supported by the study material below.
2. Anti-Duplication: Do NOT rephrase or repeat any concepts already tested in the existing questions above. Explore different sections, mechanisms, definitions, formulas, or applications.
3. Structure: Each question must have exactly 4 plausible options, only one unambiguously correct answer, and "correctAnswer" must match the exact string from "options".
4. Topic Metadata: Keep topic labels short and concise (e.g. "ASCII", "Binary Division", "2's Complement", "Database Normalization"). Do NOT use full sentences as topic labels.
5. Output format: Return a SINGLE valid JSON object (no markdown fences, no preamble).

Schema:
{
  "newQuiz": [
    {
      "question": "<clear multiple-choice question testing a distinct concept>",
      "options": ["<option A>", "<option B>", "<option C>", "<option D>"],
      "correctAnswer": "<exact text of the single correct option>",
      "explanation": "<clear explanation of why the answer is correct based on the text>",
      "topic": "<short, concise topic name>"
    }
  ]
}

--- STUDY MATERIAL START ---
${context}
--- STUDY MATERIAL END ---`;
}

/**
 * Expand existing Question Bank for a study session with Gemini.
 * Deduplicates candidate questions against existing questions and returns only new unique questions.
 *
 * @param {object} params - { documentText, summary, keyPoints, existingQuestions, targetCount }
 * @returns {Promise<Array<object>>} - Array of new, deduplicated question objects
 */
export async function expandQuizWithGemini({
  documentText = '',
  summary = '',
  keyPoints = [],
  existingQuestions = [],
  targetCount = 10,
}) {
  const prompt = buildExpandQuizPrompt({ documentText, summary, keyPoints, existingQuestions, targetCount });
  let lastError = null;

  for (const modelName of MODELS) {
    const maxAttempts = 3;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const model = genAI.getGenerativeModel({
          model: modelName,
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.3,
            topP: 0.9,
          },
        });

        const result = await model.generateContent(prompt);
        const rawText = result.response.text();

        const cleaned = rawText
          .replace(/^```(?:json)?\s*/i, '')
          .replace(/```\s*$/, '')
          .trim();

        const parsed = JSON.parse(cleaned);
        const candidateQuestions = Array.isArray(parsed.newQuiz) ? parsed.newQuiz : (Array.isArray(parsed.quiz) ? parsed.quiz : []);

        // Deduplicate against existing questions and intra-batch duplicates
        const uniqueNewQuestions = deduplicateQuestions(candidateQuestions, existingQuestions);

        console.log(`✅ Expand Quiz success with model ${modelName} (attempt ${attempt}) - Added ${uniqueNewQuestions.length} new unique questions`);
        return uniqueNewQuestions;
      } catch (err) {
        lastError = err;
        const retryable = isRetryableError(err);
        console.warn(`⚠️ Expand Quiz model ${modelName} attempt ${attempt}/${maxAttempts} failed: ${err.message}`);

        if (retryable && attempt < maxAttempts) {
          const waitMs = 1500 * Math.pow(2, attempt - 1);
          await sleep(waitMs);
        } else {
          break;
        }
      }
    }
  }

  console.error('All Gemini fallback models failed in expandQuizWithGemini:', lastError);
  throw new Error('AI_PROCESSING_UNAVAILABLE');
}

/**
 * Build the prompt for the Ask AI Tutor with strict document grounding and source citations.
 */
function buildAskTutorPrompt({
  question,
  history = [],
  documentText = '',
  pages = [],
  summary = '',
  keyPoints = [],
  filename = '',
  fileType = '',
}) {
  const hasPages = Array.isArray(pages) && pages.length > 0;
  let formattedContext = '';

  if (hasPages) {
    formattedContext = pages
      .map((p) => `[PAGE ${p.pageNumber}]\n${p.text}`)
      .join('\n\n');
  } else if (documentText && documentText.trim()) {
    formattedContext = documentText;
  } else {
    formattedContext = `Document Summary:\n${summary}\n\nKey Concepts:\n${(keyPoints || []).join('\n')}`;
  }

  const trimmedContext = formattedContext.slice(0, 450000);

  const formattedHistory = (history || [])
    .slice(-6)
    .map((m) => `${m.role === 'user' ? 'Student' : 'StudyBuddy Tutor'}: ${m.text}`)
    .join('\n\n');

  return `You are StudyBuddy AI, an expert, encouraging, and clear academic tutor for students.
Your goal is to help the student understand and master their uploaded study material.

DOCUMENT METADATA:
- Filename: ${filename || 'Uploaded Document'}
- File Type: ${fileType || (hasPages ? 'PDF' : 'Document')}
- Page Markers: ${hasPages ? 'Available (pages are marked as [PAGE X])' : 'None (Do NOT invent or guess page numbers)'}

--- UPLOADED STUDY MATERIAL START ---
${trimmedContext}
--- UPLOADED STUDY MATERIAL END ---

${formattedHistory ? `RECENT CONVERSATION HISTORY:\n${formattedHistory}\n\n` : ''}STUDENT'S CURRENT QUESTION:
"${question}"

CORE INSTRUCTIONS & GROUNDING RULES:
1. Document-Grounded Answers (Primary Rule):
   - Your primary source of truth is the uploaded study material above.
   - Answer the question accurately and pedagogically based on the text.
   - Use simple definitions, step-by-step breakdowns, analogies, and bold key terms to make complex concepts easy to grasp.

2. Information NOT Found in the Document:
   - If the student's question is NOT answered or discussed in the uploaded notes, DO NOT pretend the answer is in the document.
   - Explicitly begin your answer with:
     "I couldn't find that information in your uploaded study material."
   - Then, if appropriate, add:
     "I can still explain the topic generally if you'd like:" followed by a helpful and accurate general educational explanation.
   - Set "isFoundInDocument" to false and "sources" to [].

3. Source References:
   ${hasPages 
     ? '- If the information is found in the notes, identify the exact page numbers from the [PAGE X] headers (for example: ["Page 1", "Page 3"]). List only pages that directly contain the relevant facts.\n   - If the information is not in the notes, return an empty array [].'
     : '- Since this document format (DOCX/TXT) does not provide page boundaries, set sources to ["Uploaded document"] if the answer is found in the text, or [] if it is not found. NEVER invent fake page numbers.'}

4. Formatting & Symbols:
   - Use clean, standard Markdown (bullet points, bold key terms).
   - Use plain readable Unicode symbols directly (e.g., →, ←, ↔, ≤, ≥, ±, ×, ÷, °). Never use raw LaTeX commands like $\rightarrow$ or $\le$.

5. Output Format:
   - Return a SINGLE valid JSON object (no extra commentary, no raw markdown fences outside the JSON).

Schema:
{
  "answer": "<clear, structured tutor answer in clean markdown with bold terms and bullet points>",
  "sources": [${hasPages ? '"Page X"' : '"Uploaded document"'}],
  "isFoundInDocument": true
}`;
}

/**
 * Ask AI Tutor handler. Cascades through MODELS list to guarantee high availability.
 *
 * @param {object} params - { question, history, documentText, pages, summary, keyPoints, filename, fileType }
 * @returns {Promise<{ answer: string, sources: string[], isFoundInDocument: boolean }>}
 */
export async function askTutorWithGemini(params) {
  const prompt = buildAskTutorPrompt(params);
  let lastError = null;

  for (const modelName of MODELS) {
    const maxAttempts = 3;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const model = genAI.getGenerativeModel({
          model: modelName,
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.2, // Low temperature for high factual precision
            topP: 0.85,
          },
        });

        const result = await model.generateContent(prompt);
        const rawText = result.response.text();

        const cleaned = rawText
          .replace(/^```(?:json)?\s*/i, '')
          .replace(/```\s*$/, '')
          .trim();

        const parsed = JSON.parse(cleaned);

        if (typeof parsed.answer !== 'string') {
          throw new Error('Response format is missing answer string.');
        }

        console.log(`✅ Ask AI success with model: ${modelName} (attempt ${attempt})`);
        return {
          answer: parsed.answer,
          sources: Array.isArray(parsed.sources) ? parsed.sources : [],
          isFoundInDocument: parsed.isFoundInDocument ?? true,
        };
      } catch (err) {
        lastError = err;
        const retryable = isRetryableError(err);
        console.warn(
          `⚠️ Ask AI model ${modelName} attempt ${attempt}/${maxAttempts} failed: ${err.message}`
        );

        if (retryable && attempt < maxAttempts) {
          const waitMs = 1200 * Math.pow(2, attempt - 1);
          await sleep(waitMs);
        } else {
          break;
        }
      }
    }
  }

  console.error('All Gemini fallback models failed in askTutorWithGemini:', lastError);
  throw new Error('AI_PROCESSING_UNAVAILABLE');
}

