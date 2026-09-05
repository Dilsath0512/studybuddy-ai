/**
 * gemini.js
 * Wrapper around the Google Generative AI SDK.
 * - Primary model: gemini-3.6-flash
 * - Fallback model: gemini-1.5-flash (used if primary returns 503/429)
 * - Retries up to 3 times with exponential backoff per model
 */

import { GoogleGenerativeAI } from '@google/generative-ai';

// Model cascade: try primary first, then fallback to next available model
const MODELS = ['gemini-3.6-flash', 'gemini-1.5-flash', 'gemini-1.5-pro', 'gemini-2.0-flash'];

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
  "quiz": [
    {
      "question": "<clear multiple-choice question testing an important concept from the document>",
      "options": ["<option A>", "<option B>", "<option C>", "<option D>"],
      "correctAnswer": "<exact text of the single correct option>",
      "explanation": "<detailed, clear explanation of why the answer is correct based on the text>"
    }
  ]
}

Evaluation and Generation Rules:
1. Document Relevance & Content Check:
   - If the uploaded document is NOT educational or study material (for example: pure financial receipts/invoices, raw unreadable system logs, spam, meaningless random characters, or non-educational data), set "isValidStudyDocument" to false, leave summary/keyPoints/quiz empty, and set "rejectionReason" to: "Please upload valid academic study notes, lecture slides, or textbook excerpts (PDF, DOCX, TXT). StudyBuddy AI analyzes educational content to generate structured summaries, key takeaways, and active recall quizzes."
   - If the uploaded text contains valid study or educational content, set "isValidStudyDocument" to true and leave "rejectionReason" empty.

2. Dynamic Scaling & Depth (for valid study material):
   - Adapt the output volume and depth dynamically based on the uploaded document's size, length, and complexity.
   - For shorter documents/notes: provide a concise, high-yield summary, 5 to 8 essential key points, and 5 focused quiz questions.
   - For medium to large documents/chapters/full notes: provide an exhaustive, well-structured summary, 10 to 25+ comprehensive key points covering every topic/section, and 10 to 20+ comprehensive quiz questions covering all critical concepts across the entire document.

3. Key Points & Quiz Standards:
   - Extract ALL critical takeaways, definitions, formulas, principles, and high-yield study items.
   - Ensure every major concept discussed in the document is tested with an active recall question.
   - Each quiz question must have exactly 4 plausible options, only one unambiguously correct answer, and "correctAnswer" must match the exact string from "options".

4. Language:
   - If the uploaded document is in a non-English language (e.g. Tamil, French, German, Spanish, etc.), generate the summary, key points, and quiz in that SAME language.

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
async function tryModel(modelName, prompt, maxAttempts = 2) {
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

      console.log(`✅ Gemini success with model: ${modelName} (attempt ${attempt})`);
      return parsed;
    } catch (err) {
      lastError = err;
      const retryable = isRetryableError(err);
      console.warn(
        `⚠️ Model ${modelName} attempt ${attempt}/${maxAttempts} failed: ${err.message}`
      );

      if (retryable && attempt < maxAttempts) {
        const waitMs = 1200 * Math.pow(2, attempt - 1);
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

  console.error('All Gemini fallback models failed:', lastError);
  throw new Error('AI_PROCESSING_UNAVAILABLE');
}
