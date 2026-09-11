/**
 * /app/api/expand-quiz/route.js
 * POST endpoint for one-time Question Bank expansion of existing sessions.
 * Generates additional grounded, non-duplicate multiple-choice questions with Gemini.
 */

import { NextResponse } from 'next/server';
import { expandQuizWithGemini } from '@/lib/gemini';

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      documentText,
      summary,
      keyPoints,
      existingQuestions = [],
      targetCount = 10,
    } = body;

    // Safety check
    if (!documentText && !summary && (!Array.isArray(keyPoints) || keyPoints.length === 0)) {
      return NextResponse.json(
        { error: 'Insufficient document context provided for question bank expansion.' },
        { status: 400 }
      );
    }

    const newQuestions = await expandQuizWithGemini({
      documentText: documentText || '',
      summary: summary || '',
      keyPoints: Array.isArray(keyPoints) ? keyPoints : [],
      existingQuestions: Array.isArray(existingQuestions) ? existingQuestions : [],
      targetCount: typeof targetCount === 'number' ? Math.min(Math.max(targetCount, 1), 15) : 10,
    });

    return NextResponse.json({
      success: true,
      newQuestions,
      totalNew: newQuestions.length,
    });
  } catch (err) {
    console.error('Error in /api/expand-quiz:', err);
    return NextResponse.json(
      { error: 'Unable to expand Question Bank at this time. Please try again later.' },
      { status: 500 }
    );
  }
}
