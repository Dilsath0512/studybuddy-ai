/**
 * parseFile.js
 * Extracts text and page metadata from uploaded files (PDF, DOCX, TXT).
 *
 * pdf-parse and mammoth are listed in serverExternalPackages (next.config.mjs)
 * so Next.js/Turbopack leaves them as native Node.js require() calls.
 * We use createRequire() to load them reliably from an ESM module.
 */

import { createRequire } from 'module';

const require = createRequire(import.meta.url);

/**
 * Main entry point. Accepts a Node.js Buffer and the original filename.
 * Returns an object with:
 *  - text: full cleaned plain-text string
 *  - pages: array of { pageNumber: number, text: string } (for PDFs)
 *  - fileType: 'pdf' | 'docx' | 'txt'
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

/** Extract text and page boundaries from a PDF buffer using pdf-parse */
async function extractFromPdf(buffer) {
  const pdfParse = require('pdf-parse');
  const pages = [];
  let pageIdx = 0;

  function customPagerender(pageData) {
    return pageData.getTextContent().then((textContent) => {
      let lastY, text = '';
      for (const item of textContent.items) {
        if (lastY === item.transform[5] || !lastY) {
          text += item.str;
        } else {
          text += '\n' + item.str;
        }
        lastY = item.transform[5];
      }
      pageIdx++;
      const cleaned = cleanText(text);
      if (cleaned) {
        pages.push({ pageNumber: pageIdx, text: cleaned });
      }
      return text;
    });
  }

  const result = await pdfParse(buffer, { pagerender: customPagerender });

  if (!result.text || result.text.trim().length === 0) {
    throw new Error(
      'Could not extract text from this PDF. It may be a scanned/image-only document.'
    );
  }

  const fullCleaned = cleanText(result.text);

  return {
    text: fullCleaned,
    pages: pages.length > 0 ? pages : [{ pageNumber: 1, text: fullCleaned }],
    fileType: 'pdf',
  };
}

/** Extract text from a DOCX buffer using mammoth */
async function extractFromDocx(buffer) {
  const mammoth = require('mammoth');
  const result = await mammoth.extractRawText({ buffer });

  if (!result.value || result.value.trim().length === 0) {
    throw new Error('Could not extract text from this DOCX file.');
  }

  const cleaned = cleanText(result.value);
  return {
    text: cleaned,
    pages: [],
    fileType: 'docx',
  };
}

/** Decode plain-text buffer as UTF-8 */
function extractFromTxt(buffer) {
  const text = buffer.toString('utf-8');
  if (!text || text.trim().length === 0) {
    throw new Error('The uploaded text file appears to be empty.');
  }
  const cleaned = cleanText(text);
  return {
    text: cleaned,
    pages: [],
    fileType: 'txt',
  };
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
