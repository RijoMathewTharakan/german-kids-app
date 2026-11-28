export const LEITNER_INTERVALS = [1, 2, 4, 7, 14];
export const REVIEW_SESSION_LIMIT = 10;

export const localDateKey = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return year + '-' + month + '-' + day;
};

export const addDays = (date, amount) => {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + amount);
  return localDateKey(nextDate);
};

export const createNewReviewCard = (lesson, vocabulary, index, today = new Date()) => {
  const wordId = vocabulary.id || vocabulary.lemma || vocabulary.german || String(index);
  const id = lesson.id + ':' + wordId;
  return {
    id,
    lessonId: lesson.id,
    vocabularyId: wordId,
    box: 1,
    dueDate: localDateKey(today),
    lastSeen: null,
    lapses: 0
  };
};

export const scheduleReviewResult = (card, correct, today = new Date()) => {
  const oldBox = Math.min(5, Math.max(1, Number(card.box) || 1));
  const box = correct ? Math.min(oldBox + 1, 5) : Math.max(oldBox - 2, 1);
  const interval = LEITNER_INTERVALS[box - 1];
  return {
    ...card,
    box,
    dueDate: addDays(today, interval),
    lastSeen: localDateKey(today),
    lapses: (card.lapses || 0) + (correct ? 0 : 1)
  };
};

export const getDueReviewCards = (reviewCards, curriculum, today = new Date(), limit = REVIEW_SESSION_LIMIT) => {
  const todayKey = localDateKey(today);
  return Object.values(reviewCards || {})
    .filter((card) => card.dueDate <= todayKey)
    .sort((left, right) => left.dueDate.localeCompare(right.dueDate) || left.box - right.box)
    .slice(0, limit)
    .map((card) => {
      const grade = Object.values(curriculum || {}).find((item) => item.lessons?.some((lesson) => lesson.id === card.lessonId));
      const lesson = grade?.lessons?.find((item) => item.id === card.lessonId);
      const vocabulary = lesson?.vocabulary?.find((word, index) => {
        const wordId = word.id || word.lemma || word.german || String(index);
        return wordId === card.vocabularyId;
      });
      return lesson && vocabulary ? { ...card, lessonTitle: lesson.title, vocabulary } : null;
    })
    .filter(Boolean);
};
