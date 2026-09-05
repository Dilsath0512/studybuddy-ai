/**
 * /app/api/ask/route.js
 * Secure POST endpoint for Ask Your Notes AI Tutor.
 * Validates request, enforces context limits, and communicates with Gemini server-side.
 */

import { NextResponse } from 'next/server';
import { askTutorWithGemini } from '@/lib/gemini';

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      question,
      history,
      documentText,
      pages,
      summary,
      keyPoints,
      filename,
      fileType,
    } = body;

    // Validation
    if (!question || typeof question !== 'string' || !question.trim()) {
      return NextResponse.json(
        { error: 'Please enter a question about your study material.' },
        { status: 400 }
      );
    }

    if (question.trim().length > 1500) {
      return NextResponse.json(
        { error: 'Question is too long. Please ask a more concise question (under 1,500 characters).' },
        { status: 400 }
      );
    }

    // Call Gemini with document-grounded context
    try {
      const result = await askTutorWithGemini({
        question: question.trim(),
        history: Array.isArray(history) ? history.slice(-6) : [],
        documentText: documentText || '',
        pages: Array.isArray(pages) ? pages : [],
        summary: summary || '',
        keyPoints: Array.isArray(keyPoints) ? keyPoints : [],
        filename: filename || '',
        fileType: fileType || '',
      });

      return NextResponse.json({
        success: true,
        answer: result.answer,
        sources: result.sources || [],
        isFoundInDocument: result.isFoundInDocument ?? true,
      });
    } catch (aiError) {
      console.error('Error in askTutorWithGemini:', aiError);
      return NextResponse.json(
        { error: "StudyBuddy couldn't answer that right now. Please try again." },
        { status: 500 }
      );
    }
  } catch (err) {
    console.error('Unexpected error in /api/ask route:', err);
    return NextResponse.json(
      { error: "StudyBuddy couldn't answer that right now. Please try again." },
      { status: 500 }
    );
  }
}
