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

    // --- Step 1: Extract text and metadata from the file ---
    let parseResult;
    try {
      parseResult = await extractTextFromBuffer(buffer, filename);
    } catch (parseError) {
      return NextResponse.json(
        { error: 'Unable to extract text from this document. Please ensure your file is not a scanned image and contains readable text.' },
        { status: 422 }
      );
    }

    const documentText = typeof parseResult === 'string' ? parseResult : parseResult.text;
    const pages = parseResult?.pages || [];
    const detectedFileType = parseResult?.fileType || ext;

    // Safety guard: ensure document has sufficient text
    if (!documentText || documentText.trim().length < 50) {
      return NextResponse.json(
        { error: 'The uploaded file does not contain sufficient readable text. Please upload clear lecture notes, textbook excerpts, or study material (PDF, DOCX, or TXT).' },
        { status: 422 }
      );
    }

    // --- Step 2: Call Gemini AI ---
    let aiResult;
    try {
      aiResult = await processWithGemini(documentText);
    } catch (aiError) {
      console.error('Gemini error:', aiError);
      return NextResponse.json(
        { error: 'AI study assistant is temporarily busy. Please wait a moment and try uploading your notes again.' },
        { status: 500 }
      );
    }

    // Validate if the uploaded document contains academic/study material
    if (aiResult.isValidStudyDocument === false) {
      return NextResponse.json(
        {
          error: aiResult.rejectionReason || 'Please upload valid academic study notes, lecture slides, or textbook excerpts (PDF, DOCX, TXT). StudyBuddy AI analyzes educational content to generate structured summaries, key takeaways, and active recall quizzes.'
        },
        { status: 422 }
      );
    }

    // --- Step 3: Return results ---
    return NextResponse.json({
      success: true,
      filename,
      fileType: detectedFileType,
      documentText,
      pages,
      summary: aiResult.summary,
      keyPoints: aiResult.keyPoints,
      flashcards: aiResult.flashcards || [],
      quiz: aiResult.quiz,
    });
  } catch (err) {
    console.error('Unexpected error in /api/process:', err);
    return NextResponse.json(
      { error: 'An unexpected error occurred while processing your document. Please try again.' },
      { status: 500 }
    );
  }
}
