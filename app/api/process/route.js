/**
 * /app/api/process/route.js
 * POST endpoint: receives a multipart form upload, extracts text,
 * calls Gemini, and returns structured JSON to the client.
 */

import { NextResponse } from 'next/server';
import { extractTextFromBuffer } from '@/lib/parseFile';
import { processWithGemini } from '@/lib/gemini';

// Max file size: 10 MB in bytes
const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES = ['application/pdf', 'text/plain', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
const ALLOWED_EXTENSIONS = ['pdf', 'txt', 'docx'];

export async function POST(request) {
  try {
    // Parse multipart form data
    const formData = await request.formData();
    const file = formData.get('file');

    // --- Validation ---
    if (!file) {
      return NextResponse.json({ error: 'No file provided.' }, { status: 400 });
    }

    const filename = file.name || 'upload';
    const ext = filename.split('.').pop().toLowerCase();
    const fileSize = file.size;

    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      return NextResponse.json(
        { error: `Unsupported file type ".${ext}". Please upload a PDF, DOCX, or TXT file.` },
        { status: 400 }
      );
    }

    if (fileSize > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: 'File is too large. Maximum allowed size is 10 MB.' },
        { status: 400 }
      );
    }

    // --- Convert File → Node.js Buffer ---
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // --- Step 1: Extract text from the file ---
    let documentText;
    try {
      documentText = await extractTextFromBuffer(buffer, filename);
    } catch (parseError) {
      return NextResponse.json(
        { error: parseError.message || 'Failed to extract text from the file.' },
        { status: 422 }
      );
    }

    // Safety guard: don't send an almost-empty document to Gemini
    if (documentText.trim().length < 50) {
      return NextResponse.json(
        { error: 'Not enough text found in the document. Make sure the file contains readable text.' },
        { status: 422 }
      );
    }

    // --- Step 2: Call Gemini API ---
    let aiResult;
    try {
      aiResult = await processWithGemini(documentText);
    } catch (aiError) {
      return NextResponse.json(
        { error: aiError.message || 'AI processing failed. Please try again.' },
        { status: 500 }
      );
    }

    // --- Step 3: Return results ---
    return NextResponse.json({
      success: true,
      filename,
      ...aiResult,
    });
  } catch (err) {
    console.error('Unexpected error in /api/process:', err);
    return NextResponse.json(
      { error: 'An unexpected server error occurred. Please try again.' },
      { status: 500 }
    );
  }
}
