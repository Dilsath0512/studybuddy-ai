/**
 * gemini.js
 * Wrapper around the Google Generative AI SDK.
 * - Primary model: gemini-3.6-flash
 * - Fallback model: gemini-1.5-flash (used if primary returns 503/429)
 * - Retries up to 3 times with exponential backoff per model
 */

import { GoogleGenerativeAI } from '@google/generative-ai';

// Model cascade: try primary first, then fallback
const MODELS = ['gemini-3.6-flash', 'gemini-1.5-flash', 'gemini-1.5-pro'];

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
  return `You are an expert study assistant. A student has uploaded their study notes.
Analyse the following document text and respond with a SINGLE valid JSON object (no markdown, no code fences, no extra text).

The JSON must strictly follow this schema:
{
  "summary": "<150-250 word concise summary of the material>",
  "keyPoints": ["<key point 1>", "<key point 2>", "...up to 10 key points"],
  "quiz": [
    {
      "question": "<question text>",
      "options": ["<option A>", "<option B>", "<option C>", "<option D>"],
      "correctAnswer": "<exact text of the correct option>",
      "explanation": "<one-sentence explanation of why the answer is correct>"
    }
  ]
}

Rules:
- summary: exactly 150–250 words, clear and informative.
- keyPoints: 5–10 bullet strings, each concise (max 20 words).
- quiz: exactly 5 multiple-choice questions. Each question must have exactly 4 options. correctAnswer must be the EXACT string from the options array.
- If the document is in a non-English language, write the summary, key points, and quiz in the SAME language as the document.
- Return ONLY the raw JSON — no preamble, no markdown fences.

--- DOCUMENT TEXT START ---
${documentText.slice(0, 28000)}
--- DOCUMENT TEXT END ---`;
}

/**
 * Try a single model with up to `maxAttempts` retries and exponential backoff.
 * Returns the parsed JSON result, or throws on final failure.
 */
async function tryModel(modelName, prompt, maxAttempts = 3) {
  const model = genAI.getGenerativeModel({
    model: modelName,
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.4,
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

      // Basic schema validation
      if (
        typeof parsed.summary !== 'string' ||
        !Array.isArray(parsed.keyPoints) ||
        !Array.isArray(parsed.quiz)
      ) {
        throw new Error('Gemini response is missing required fields.');
      }

      console.log(`✅ Gemini success with model: ${modelName} (attempt ${attempt})`);
      return parsed;
    } catch (err) {
      lastError = err;
      const retryable = isRetryableError(err);
      console.warn(
        `⚠️ Model ${modelName} attempt ${attempt}/${maxAttempts} failed (retryable=${retryable}): ${err.message}`
      );

      // If retryable and not the last attempt, wait before retrying
      if (retryable && attempt < maxAttempts) {
        const waitMs = 1500 * Math.pow(2, attempt - 1); // 1.5s, 3s, 6s
        console.log(`   Waiting ${waitMs}ms before retry...`);
        await sleep(waitMs);
      } else if (!retryable) {
        // Non-retryable error (e.g. bad JSON) — don't waste retries
        break;
      }
    }
  }

  throw lastError;
}

/**
 * Main exported function.
 * Cascades through MODELS list — if one model is unavailable (503/429),
 * automatically falls back to the next model.
 *
 * @param {string} documentText - Extracted plain text from the user's file
 * @returns {Promise<{summary: string, keyPoints: string[], quiz: object[]}>}
 */
export async function processWithGemini(documentText) {
  const prompt = buildPrompt(documentText);
  let lastError = null;

  for (const modelName of MODELS) {
    try {
      return await tryModel(modelName, prompt);
    } catch (err) {
      lastError = err;
      if (isRetryableError(err)) {
        // Model is overloaded — try the next one in the cascade
        console.warn(`🔄 Falling back from ${modelName} due to: ${err.message}`);
        continue;
      } else {
        // Non-transient error — stop cascading
        break;
      }
    }
  }

  // All models failed
  const isOverload = isRetryableError(lastError);
  throw new Error(
    isOverload
      ? 'Google AI servers are currently overloaded. Please wait a moment and try again.'
      : `AI processing failed: ${lastError?.message || 'Unknown error'}`
  );
}
