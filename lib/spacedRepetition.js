/**
 * lib/spacedRepetition.js
 * Deterministic SM-2-inspired Spaced Repetition logic for Flashcards.
 */

/**
 * Calculates next spaced repetition metadata using a deterministic SM-2-inspired algorithm.
 *
 * @param {object} currentReview - { reviewCount, interval, easeFactor, lastRating, lastReviewedAt, nextReviewAt }
 * @param {'again'|'hard'|'good'|'easy'} rating
 * @returns {object} updatedReview
 */
export function calculateNextReview(currentReview = {}, rating) {
  const prevCount = currentReview?.reviewCount || 0;
  const prevInterval = currentReview?.interval || 0; // interval in days
  const prevEase = currentReview?.easeFactor || 2.5;

  let newInterval = 0;
  let newEase = prevEase;
  let nextReviewDate = new Date();

  switch (rating) {
    case 'again':
      newInterval = 0;
      newEase = Math.max(1.3, Number((prevEase - 0.2).toFixed(2)));
      // Due in same session / 10 minutes
      nextReviewDate = new Date(Date.now() + 10 * 60 * 1000);
      break;

    case 'hard':
      if (prevCount === 0 || prevInterval === 0) {
        newInterval = 1; // 1 day
      } else {
        newInterval = Math.max(1, Math.round(prevInterval * 1.2));
      }
      newEase = Math.max(1.3, Number((prevEase - 0.15).toFixed(2)));
      nextReviewDate = new Date(Date.now() + newInterval * 24 * 60 * 60 * 1000);
      break;

    case 'good':
      if (prevCount === 0 || prevInterval === 0) {
        newInterval = 3; // 3 days
      } else {
        newInterval = Math.max(prevInterval + 1, Math.round(prevInterval * prevEase));
      }
      newEase = prevEase;
      nextReviewDate = new Date(Date.now() + newInterval * 24 * 60 * 60 * 1000);
      break;

    case 'easy':
      if (prevCount === 0 || prevInterval === 0) {
        newInterval = 7; // 7 days
      } else {
        newInterval = Math.max(prevInterval + 2, Math.round(prevInterval * prevEase * 1.3));
      }
      newEase = Number((prevEase + 0.15).toFixed(2));
      nextReviewDate = new Date(Date.now() + newInterval * 24 * 60 * 60 * 1000);
      break;

    default:
      return currentReview;
  }

  return {
    reviewCount: prevCount + 1,
    interval: newInterval,
    easeFactor: newEase,
    lastRating: rating,
    lastReviewedAt: new Date().toISOString(),
    nextReviewAt: nextReviewDate.toISOString(),
  };
}

/**
 * Returns formatted interval preview label for a rating button
 */
export function getIntervalPreview(currentReview = {}, rating) {
  const next = calculateNextReview(currentReview, rating);
  if (rating === 'again') return 'Soon';
  if (next.interval === 1) return '1 day';
  return `${next.interval} days`;
}

/**
 * Checks if a card is due for review
 */
export function isCardDue(card) {
  if (!card?.review?.nextReviewAt) return true; // new card without review is due
  const dueTime = new Date(card.review.nextReviewAt).getTime();
  return dueTime <= Date.now();
}
