// Spaced Repetition System using SM-2 algorithm variant
// Tracks question mastery and schedules reviews

// Default ease factor for new questions
const DEFAULT_EASE_FACTOR = 2.5;
const MIN_EASE_FACTOR = 1.3;

// Intervals in days
const INITIAL_INTERVALS = [1, 3]; // First correct: 1 day, second: 3 days

/**
 * Calculate the next review date and interval for a question
 * @param {object} mastery - Current mastery data for the question
 * @param {boolean} isCorrect - Whether the answer was correct
 * @returns {object} Updated mastery data
 */
export function updateQuestionMastery(mastery, isCorrect) {
  const now = Date.now();
  
  if (!mastery) {
    mastery = {
      correctCount: 0,
      lastCorrect: null,
      nextReview: now,
      interval: 0,
      easeFactor: DEFAULT_EASE_FACTOR
    };
  }

  if (isCorrect) {
    const newCorrectCount = (mastery.correctCount || 0) + 1;
    let newInterval;
    let newEaseFactor = mastery.easeFactor || DEFAULT_EASE_FACTOR;

    // Calculate new interval based on SM-2 algorithm
    if (newCorrectCount === 1) {
      newInterval = INITIAL_INTERVALS[0]; // 1 day
    } else if (newCorrectCount === 2) {
      newInterval = INITIAL_INTERVALS[1]; // 3 days
    } else {
      // After 2nd correct, use: interval * easeFactor
      newInterval = Math.round((mastery.interval || 1) * newEaseFactor);
    }

    // Increase ease factor slightly for correct answers
    newEaseFactor = Math.min(2.5, newEaseFactor + 0.1);

    return {
      correctCount: newCorrectCount,
      lastCorrect: now,
      nextReview: now + (newInterval * 24 * 60 * 60 * 1000), // Convert days to ms
      interval: newInterval,
      easeFactor: newEaseFactor
    };
  } else {
    // Wrong answer - reset progress but keep some memory
    const newEaseFactor = Math.max(MIN_EASE_FACTOR, (mastery.easeFactor || DEFAULT_EASE_FACTOR) - 0.2);
    
    return {
      correctCount: Math.max(0, (mastery.correctCount || 0) - 1),
      lastCorrect: mastery.lastCorrect,
      nextReview: now, // Due for immediate review
      interval: 1, // Reset to 1 day interval
      easeFactor: newEaseFactor
    };
  }
}

/**
 * Get questions that are due for review
 * @param {object} questionMastery - Map of questionId to mastery data
 * @param {array} allQuestions - All available questions
 * @param {string} unit - Optional unit filter
 * @returns {array} Questions due for review, sorted by priority
 */
export function getQuestionsForReview(questionMastery, allQuestions, unit = null) {
  const now = Date.now();
  const dueQuestions = [];

  for (const question of allQuestions) {
    if (unit && question.unit !== unit) continue;
    
    const mastery = questionMastery[question.id];
    
    if (!mastery) {
      // Never answered - not due for review (it's a new question)
      continue;
    }

    if (mastery.nextReview <= now) {
      // Calculate overdue priority (more overdue = higher priority)
      const overdueMs = now - mastery.nextReview;
      const overdueDays = overdueMs / (24 * 60 * 60 * 1000);
      
      dueQuestions.push({
        ...question,
        mastery,
        overdueDays,
        priority: overdueDays + (1 / (mastery.correctCount || 1)) // Higher priority for less mastered
      });
    }
  }

  // Sort by priority (highest first)
  return dueQuestions.sort((a, b) => b.priority - a.priority);
}

/**
 * Get count of questions due for review by unit
 * @param {object} questionMastery - Map of questionId to mastery data
 * @param {array} allQuestions - All available questions
 * @returns {object} Map of unit to count of due questions
 */
export function getReviewCountsByUnit(questionMastery, allQuestions) {
  const now = Date.now();
  const counts = {};

  for (const question of allQuestions) {
    const mastery = questionMastery[question.id];
    
    if (mastery && mastery.nextReview <= now) {
      counts[question.unit] = (counts[question.unit] || 0) + 1;
    }
  }

  return counts;
}

/**
 * Get total count of questions due for review
 * @param {object} questionMastery - Map of questionId to mastery data
 * @returns {number} Total count
 */
export function getTotalReviewCount(questionMastery) {
  const now = Date.now();
  let count = 0;

  for (const qId in questionMastery) {
    if (questionMastery[qId].nextReview <= now) {
      count++;
    }
  }

  return count;
}

/**
 * Get mastery level description
 * @param {object} mastery - Mastery data
 * @returns {object} { level: string, color: string, percent: number }
 */
export function getMasteryLevel(mastery) {
  if (!mastery || mastery.correctCount === 0) {
    return { level: 'New', color: 'slate', percent: 0 };
  }

  const count = mastery.correctCount;
  
  if (count >= 5) {
    return { level: 'Mastered', color: 'green', percent: 100 };
  } else if (count >= 3) {
    return { level: 'Familiar', color: 'blue', percent: 75 };
  } else if (count >= 2) {
    return { level: 'Learning', color: 'yellow', percent: 50 };
  } else {
    return { level: 'Seen', color: 'orange', percent: 25 };
  }
}

/**
 * Get time until next review in human readable format
 * @param {object} mastery - Mastery data
 * @returns {string} Human readable time
 */
export function getTimeUntilReview(mastery) {
  if (!mastery || !mastery.nextReview) return 'Now';
  
  const now = Date.now();
  const diff = mastery.nextReview - now;
  
  if (diff <= 0) return 'Now';
  
  const hours = Math.floor(diff / (60 * 60 * 1000));
  const days = Math.floor(hours / 24);
  
  if (days > 0) {
    return `${days}d`;
  } else if (hours > 0) {
    return `${hours}h`;
  } else {
    const minutes = Math.floor(diff / (60 * 1000));
    return `${minutes}m`;
  }
}

export default {
  updateQuestionMastery,
  getQuestionsForReview,
  getReviewCountsByUnit,
  getTotalReviewCount,
  getMasteryLevel,
  getTimeUntilReview
};