const ARTICLES = new Set(['der', 'die', 'das']);

export const validateLessonForPublishing = (lesson) => {
  const issues = [];
  const vocabulary = Array.isArray(lesson?.vocabulary) ? lesson.vocabulary : [];
  const vocabularyIds = new Set(vocabulary.map((word, index) => word.id || word.lemma || word.german || String(index)));

  if (!lesson?.title?.trim()) issues.push('Add a lesson title.');
  if (!lesson?.objective?.trim() && !lesson?.objectives?.length) issues.push('Add one clear “I can…” learning goal.');
  if (vocabulary.length < 3 || vocabulary.length > 8) issues.push('Keep a lesson to 3–8 new vocabulary items.');
  if (new Set(vocabulary.map((word) => word.id || word.lemma || word.german)).size !== vocabulary.length) issues.push('Each vocabulary item needs a unique German word.');

  vocabulary.forEach((word) => {
    const isNoun = word.pos === 'noun' || (word.gender && word.gender !== 'none');
    if (!word.german?.trim() || !word.english?.trim()) issues.push('Every vocabulary item needs a German word and an English meaning.');
    if (isNoun && !ARTICLES.has(word.article || word.gender)) issues.push('Every noun needs an article: der, die or das.');
    if (isNoun && !word.plural?.trim()) issues.push('Every noun needs its plural form.');
    if (isNoun && word.german && word.german[0] !== word.german[0].toLocaleUpperCase('de')) issues.push('German nouns begin with a capital letter.');
  });

  (lesson?.quiz || []).forEach((exercise, index) => {
    if (!exercise.question?.trim() || !String(exercise.correctAnswer || '').trim()) issues.push('Quiz question ' + (index + 1) + ' needs a prompt and answer.');
    if (!Array.isArray(exercise.vocabIds) || exercise.vocabIds.length === 0) {
      issues.push('Link quiz question ' + (index + 1) + ' to a vocabulary item.');
    } else if (exercise.vocabIds.some((id) => !vocabularyIds.has(id))) {
      issues.push('Quiz question ' + (index + 1) + ' links to a missing vocabulary item.');
    }
  });

  return [...new Set(issues)];
};
