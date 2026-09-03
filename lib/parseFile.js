/**
 * parseFile.js
 * Extracts raw text from uploaded files (PDF, DOCX, TXT).
 *
 * pdf-parse and mammoth are listed in serverExternalPackages (next.config.mjs)
 * so Next.js/Turbopack leaves them as native Node.js require() calls.
 * We use createRequire() to load them reliably from an ESM module.
 */

import { createRequire } from 'module';

// createRequire gives us a require() function scoped to this file's location,
// which correctly resolves CJS modules like pdf-parse and mammoth.
const require = createRequire(import.meta.url);

/**
 * Main entry point. Accepts a Node.js Buffer and the original filename.
 * Returns a cleaned plain-text string, or throws an Error.
 */
export async function extractTextFromBuffer(buffer, filename) {
  const ext = filename.split('.').pop().toLowerCase();

  if (ext === 'pdf') {
    return extractFromPdf(buffer);
  } else if (ext === 'docx') {
    return extractFromDocx(buffer);
  } else if (ext === 'txt') {
    return extractFromTxt(buffer);
  } else {
    throw new Error(`Unsupported file type: .${ext}`);
  }
}

/** Extract text from a PDF buffer using pdf-parse v1 */
async function extractFromPdf(buffer) {
  // pdf-parse@1.1.1 exports the parse function directly: require('pdf-parse') → function
  const pdfParse = require('pdf-parse');
  const result = await pdfParse(buffer);

  if (!result.text || result.text.trim().length === 0) {
    throw new Error(
      'Could not extract text from this PDF. It may be a scanned/image-only document.'
    );
  }

  return cleanText(result.text);
}

/** Extract text from a DOCX buffer using mammoth */
async function extractFromDocx(buffer) {
  // mammoth exports an object with extractRawText() on it
  const mammoth = require('mammoth');
  const result = await mammoth.extractRawText({ buffer });

  if (!result.value || result.value.trim().length === 0) {
    throw new Error('Could not extract text from this DOCX file.');
  }

  return cleanText(result.value);
}

/** Decode plain-text buffer as UTF-8 */
function extractFromTxt(buffer) {
  const text = buffer.toString('utf-8');
  if (!text || text.trim().length === 0) {
    throw new Error('The uploaded text file appears to be empty.');
  }
  return cleanText(text);
}

/**
 * Normalise whitespace: collapse 3+ blank lines into 2, trim leading/trailing
 * spaces on each line, remove null bytes.
 */
function cleanText(raw) {
  return raw
    .replace(/\0/g, '')                 // remove null bytes
    .replace(/\r\n/g, '\n')             // normalise CRLF
    .replace(/[ \t]+/g, ' ')            // collapse horizontal whitespace
    .replace(/\n{3,}/g, '\n\n')         // max two blank lines
    .split('\n')
    .map((l) => l.trim())
    .join('\n')
    .trim();
}
