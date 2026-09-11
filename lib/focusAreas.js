/**
 * Cleans and distills raw or full-sentence topic strings into short, concise, student-friendly concept labels.
 * E.g.:
 * "In Sign and Magnitude representation, the Most Significant Bit (MSB) acts as the sign bit" -> "Sign and Magnitude"
 * "There are three primary methods for representing negative numbers" -> "Negative Number Representation"
 * "Binary Division: Repeated subtraction mechanism" -> "Binary Division"
 */
export function cleanTopicLabel(rawTopic) {
  if (!rawTopic || typeof rawTopic !== 'string') return '';
  let text = rawTopic.trim();
  if (!text) return '';

  // 1. If topic contains colon or em-dash (e.g. "Binary Division: Repeated subtraction..."), take the header
  if (text.includes(':')) {
    const header = text.split(':')[0].trim();
    if (header.length > 2 && header.split(/\s+/).length <= 6) {
      text = header;
    }
  } else if (text.includes(' - ')) {
    const header = text.split(' - ')[0].trim();
    if (header.length > 2 && header.split(/\s+/).length <= 6) {
      text = header;
    }
  }

  // 2. Remove common sentence prefixes / filler starters
  text = text
    .replace(/^in\s+/i, '')
    .replace(/^there\s+(?:are|is)\s+(?:[\w-]+\s+)*(?:methods|ways|types|approaches|categories|systems|forms)\s+(?:for|to|of)\s+/i, '')
    .replace(/^there\s+(?:are|is)\s+(?:two|three|four|five|six|several|multiple|various|primary|main|\w+)?\s*/i, '')
    .replace(/^what\s+(?:is|are)\s+/i, '')
    .replace(/^(?:explain|describe|overview\s+of|introduction\s+to|understanding|the\s+concept\s+of)\s+/i, '')
    .replace(/^(?:a|an|the)\s+/i, '');

  // 3. If there is a comma or parenthesis or semicolon, take the leading concept clause
  if (text.includes(',')) {
    const clause = text.split(',')[0].trim();
    if (clause.length > 2) text = clause;
  }
  if (text.includes('(')) {
    const beforeParen = text.split('(')[0].trim();
    if (beforeParen.length > 2) text = beforeParen;
  }

  // 4. Handle "representing negative numbers" -> "Negative Number Representation"
  if (/^representing\s+/i.test(text)) {
    text = text.replace(/^representing\s+/i, '').replace(/\bnumbers\b/i, 'number') + ' Representation';
  } else if (/^converting\s+/i.test(text)) {
    text = text.replace(/^converting\s+/i, '').replace(/\bnumbers\b/i, 'number') + ' Conversion';
  } else if (/^adding\s+/i.test(text)) {
    text = text.replace(/^adding\s+/i, '').replace(/\bnumbers\b/i, 'number') + ' Addition';
  } else if (/^dividing\s+/i.test(text)) {
    text = text.replace(/^dividing\s+/i, '').replace(/\bnumbers\b/i, 'number') + ' Division';
  }

  // 5. Clean up "representation", "system", "overview" at the end if the base is self-sufficient
  // E.g. "Sign and Magnitude representation" -> "Sign and Magnitude"
  if (/^(sign\s+and\s+magnitude)\s+(?:representation|system|method)/i.test(text)) {
    text = 'Sign and Magnitude';
  } else if (/^(two's\s+complement|2's\s+complement)\s+(?:representation|system|method)/i.test(text)) {
    text = "2's Complement";
  } else if (/^(one's\s+complement|1's\s+complement)\s+(?:representation|system|method)/i.test(text)) {
    text = "1's Complement";
  }

  // 6. If it's still a long sentence (> 6 words or > 45 chars), take first 4 words
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length > 5 || text.length > 45) {
    text = words.slice(0, 4).join(' ');
  }

  // Clean trailing punctuation
  text = text.replace(/[.,:;!?]+$/, '').trim();

  // Convert to Title Case if purely lower/upper
  if (text && !/[\p{M}]/u.test(text)) {
    text = text
      .split(' ')
      .map((w) => {
        if (/^(and|of|in|to|for|the|a|an|on|at|by)$/i.test(w)) return w.toLowerCase();
        if (/^(msb|lsb|ascii|ebcdic|sql|cpu|ram|rom|alu|ieee)$/i.test(w)) return w.toUpperCase();
        return w.charAt(0).toUpperCase() + w.slice(1);
      })
      .join(' ');
    // Ensure first character is uppercase
    text = text.charAt(0).toUpperCase() + text.slice(1);
  }

  return text;
}

/**
 * Multilingual safe topic key normalization.
 * Strips punctuation and whitespace while preserving non-Latin characters (Tamil, Sinhala, etc.)
 * Normalizes common variations so equivalent topics merge (e.g. "Sign and Magnitude representation" -> "sign-and-magnitude")
 */
export function normalizeTopicKey(rawTopic) {
  if (!rawTopic || typeof rawTopic !== 'string') return '';
  const cleaned = cleanTopicLabel(rawTopic);
  let key = cleaned
    .trim()
    .toLowerCase()
    .replace(/[\s\-_]+/g, '-')
    .replace(/[^\p{L}\p{M}\p{N}\-]/gu, '');

  // Strip non-essential trailing descriptor tokens from key for clean topic merging
  key = key
    .replace(/-(?:representation|system|systems|methods|method|approach|overview|concept|concepts|basics)$/g, '');

  return key;
}

/**
 * Evaluates performance signals for a single topic.
 * 
 * QUIZ:
 * - Incorrect: +3 (strong difficulty)
 * - Correct:   -2 (positive signal)
 * 
 * FLASHCARDS:
 * - Again: +3 (strong difficulty)
 * - Hard:  +2 (moderate difficulty)
 * - Good:  -1 (positive recall)
 * - Easy:  -2 (strong positive recall)
 * 
 * STATUS RULES:
 * - Strong: Requires AT LEAST 3 positive interactions AND no active difficulty / mostly positive recent evidence.
 * - Developing: Limited evidence (1-2 positive interactions, 1 hard rating, or mixed results).
 * - Needs Review: Strong negative signals (Again rating, 2+ incorrect quiz answers, or net score >= +3).
 */
export function evaluateTopicPerformance(topicCards = [], topicAttempts = []) {
  let score = 0;
  let incorrectQuizCount = 0;
  let correctQuizCount = 0;
  let againCount = 0;
  let hardCount = 0;
  let goodCount = 0;
  let easyCount = 0;

  // Process Quiz Attempts (ordered chronologically)
  topicAttempts.forEach((att) => {
    if (att.isCorrect) {
      score -= 2;
      correctQuizCount++;
    } else {
      score += 3;
      incorrectQuizCount++;
    }
  });

  // Process Flashcard Reviews
  topicCards.forEach((card) => {
    const rev = card.review;
    if (rev && rev.lastRating) {
      if (rev.lastRating === 'again') {
        score += 3;
        againCount++;
      } else if (rev.lastRating === 'hard') {
        score += 2;
        hardCount++;
      } else if (rev.lastRating === 'good') {
        score -= 1;
        goodCount++;
      } else if (rev.lastRating === 'easy') {
        score -= 2;
        easyCount++;
      }
    }
  });

  const totalInteractions = topicAttempts.length + againCount + hardCount + goodCount + easyCount;
  const negativeSignals = incorrectQuizCount + againCount + hardCount;
  const positiveSignals = correctQuizCount + goodCount + easyCount;

  if (totalInteractions === 0) {
    return {
      status: 'unstudied',
      score: 0,
      totalInteractions: 0,
      evidenceSummary: 'No study activity yet',
      negativeSignals: 0,
      positiveSignals: 0,
      incorrectQuizCount,
      correctQuizCount,
      againCount,
      hardCount,
      goodCount,
      easyCount,
    };
  }

  // Determine status strictly from evidence
  let status = 'developing';
  if (
    score >= 3 ||
    againCount > 0 ||
    incorrectQuizCount >= 2 ||
    (hardCount >= 2 && negativeSignals > positiveSignals) ||
    (negativeSignals >= 2 && negativeSignals >= positiveSignals)
  ) {
    status = 'needs_review';
  } else if (positiveSignals >= 3 && negativeSignals === 0) {
    // Strong strictly requires at least 3 positive interactions and 0 negative signals
    status = 'strong';
  } else if (positiveSignals >= 4 && positiveSignals >= negativeSignals * 3) {
    // Strong with minor historical signal after overwhelming positive recovery
    status = 'strong';
  } else {
    // 1 or 2 successful reviews, 1 hard rating, or mixed results are strictly Developing
    status = 'developing';
  }

  // Build natural evidence summary
  const parts = [];
  if (incorrectQuizCount > 0) {
    parts.push(`${incorrectQuizCount} incorrect quiz ${incorrectQuizCount === 1 ? 'answer' : 'answers'}`);
  }
  if (againCount > 0) {
    parts.push(`${againCount} Again ${againCount === 1 ? 'rating' : 'ratings'}`);
  }
  if (hardCount > 0) {
    parts.push(`${hardCount} Hard ${hardCount === 1 ? 'rating' : 'ratings'}`);
  }
  if (correctQuizCount > 0 && negativeSignals === 0) {
    parts.push(`${correctQuizCount} correct quiz ${correctQuizCount === 1 ? 'answer' : 'answers'}`);
  }
  if ((goodCount > 0 || easyCount > 0) && negativeSignals === 0) {
    const count = goodCount + easyCount;
    parts.push(`${count} successful ${count === 1 ? 'review' : 'reviews'}`);
  }

  let evidenceSummary = parts.join(' • ');
  if (!evidenceSummary) {
    if (status === 'strong') evidenceSummary = 'Consistently answered correctly';
    else if (status === 'needs_review') evidenceSummary = 'Multiple difficulty signals recorded';
    else evidenceSummary = 'Mixed quiz and flashcard results';
  }

  return {
    status,
    score,
    totalInteractions,
    evidenceSummary,
    negativeSignals,
    positiveSignals,
    incorrectQuizCount,
    correctQuizCount,
    againCount,
    hardCount,
    goodCount,
    easyCount,
  };
}
