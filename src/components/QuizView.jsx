import { useMemo, useState } from 'react';
import { checkGermanAnswer, isAcceptedVerdict } from '../learning/answerChecker';

const shuffle = (items) => {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
  }
  return shuffled;
};

const withArticle = (word) => {
  const german = String(word.german || '').trim();
  if (word.gender === 'plural') return 'die ' + german;
  if (!word.gender || word.gender === 'none' || /^(der|die|das)\s/i.test(german)) return german;
  return word.gender + ' ' + german;
};

const attachVocabIds = (question, vocabulary) => {
  if (question.vocabIds?.length) return question;
  const searchText = [question.question, question.correctAnswer, ...(question.options || [])].join(' ').toLowerCase();
  const vocabIds = vocabulary.filter((word) => word.german && searchText.includes(word.german.toLowerCase()))
    .map((word, index) => word.id || word.lemma || word.german || String(index));
  return { ...question, vocabIds };
};

const makeLessonExercises = (lesson) => {
  const vocabulary = lesson.vocabulary || [];
  const base = (lesson.quiz || []).slice(0, 12).map((question) => attachVocabIds(question, vocabulary));
  const extras = [];
  const nouns = vocabulary.filter((word) => word.gender && word.gender !== 'none');
  nouns.slice(0, 3).forEach((word, index) => {
    extras.push({
      id: lesson.id + '-article-' + index,
      type: 'article-drill',
      question: 'Choose the article for “' + word.german + '”.',
      options: ['der', 'die', 'das'],
      correctAnswer: word.gender === 'plural' ? 'die' : word.gender,
      hint: 'Say the article together with the noun each time you practise it.',
      vocabIds: [word.id || word.lemma || word.german]
    });
  });

  const phrases = (lesson.phrases || []).filter((phrase) => phrase.german && phrase.english);
  const buildablePhrase = phrases.find((phrase) => phrase.german.trim().split(/\s+/).length >= 3 && phrase.german.trim().split(/\s+/).length <= 7);
  if (buildablePhrase) {
    extras.push({
      id: lesson.id + '-word-order',
      type: 'sentence-builder',
      question: 'Build the German sentence for: “' + buildablePhrase.english + '”',
      options: buildablePhrase.german.trim().split(/\s+/),
      correctAnswer: buildablePhrase.german,
      hint: 'In a simple German sentence, the verb usually comes in second place.',
      vocabIds: []
    });
  }

  vocabulary.slice(0, 3).forEach((word, index) => {
    extras.push({
      id: lesson.id + '-type-' + (word.id || word.lemma || 'word') + '-' + index,
      type: 'type-translation',
      question: 'Type the German for: “' + word.english + '”.',
      correctAnswer: withArticle(word),
      hint: word.gender && word.gender !== 'none' ? 'Remember to include the article.' : 'Use the word card from this lesson to help.',
      vocabIds: [word.id || word.lemma || word.german]
    });
  });

  const containsWord = (word) => base.some((question) => (
    (question.question + ' ' + question.correctAnswer).toLowerCase().includes(String(word.german || '').toLowerCase())
  ));
  for (const word of vocabulary) {
    if (base.length + extras.length >= 10) break;
    if (containsWord(word)) continue;
    const distractors = vocabulary.filter((candidate) => candidate !== word).slice(0, 3).map((candidate) => candidate.english);
    const options = shuffle([word.english, ...distractors]).filter(Boolean);
    if (options.length < 2) continue;
    extras.push({
      id: lesson.id + '-word-' + (word.id || word.lemma || word.german),
      type: 'multiple-choice',
      question: 'What does “' + withArticle(word) + '” mean?',
      options,
      correctAnswer: word.english,
      hint: 'Think back to the word cards.',
      vocabIds: [word.id || word.lemma || word.german]
    });
  }

  let fillIndex = 0;
  while (base.length + extras.length < 10 && vocabulary.length > 0) {
    const word = vocabulary[fillIndex % vocabulary.length];
    const distractors = vocabulary.filter((candidate) => candidate !== word).slice(0, 3).map((candidate) => candidate.english);
    const options = shuffle([word.english, ...distractors]).filter(Boolean);
    extras.push({
      id: lesson.id + '-recycle-' + fillIndex,
      type: 'multiple-choice',
      question: 'One more look: what does “' + withArticle(word) + '” mean?',
      options: options.length > 1 ? options : [word.english],
      correctAnswer: word.english,
      hint: 'No rush. Remember the word cards.',
      vocabIds: [word.id || word.lemma || word.german]
    });
    fillIndex += 1;
  }

  const selectedExtras = [];
  ['article-drill', 'sentence-builder', 'type-translation'].forEach((type) => {
    const candidate = extras.find((exercise) => exercise.type === type && !selectedExtras.includes(exercise));
    if (candidate) selectedExtras.push(candidate);
  });
  const remainingExtras = extras.filter((exercise) => !selectedExtras.includes(exercise));
  return [...base, ...selectedExtras, ...remainingExtras].slice(0, 15);
};

const createQuestionState = (question) => ({
  selectedOption: '',
  typedAnswer: '',
  wordPool: question.type === 'sentence-builder'
    ? shuffle((question.options || []).map((text, index) => ({ id: question.id + '-' + index, text })))
    : [],
  builtWords: [],
  hintVisible: false,
  attemptCount: 0,
  feedback: null
});

export default function QuizView({ lesson, activeGrade, isLessonCompleted = false, onBack, onComplete }) {
  const quizList = useMemo(() => makeLessonExercises(lesson), [lesson]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [questionStates, setQuestionStates] = useState(() => Object.fromEntries(quizList.map((item) => [item.id, createQuestionState(item)])));
  const [score, setScore] = useState(0);
  const [firstTryScore, setFirstTryScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const question = quizList[questionIndex];

  if (!question || quizList.length === 0) {
    return <section className="empty-state"><span className="empty-illustration" aria-hidden="true">✎</span><h2>No practice questions yet</h2><button className="button button-primary" onClick={onBack}>Back to my path</button></section>;
  }

  const questionState = questionStates[question.id] || createQuestionState(question);
  const { selectedOption, typedAnswer, wordPool, builtWords, hintVisible, attemptCount, feedback } = questionState;
  const updateQuestion = (updates) => setQuestionStates((states) => ({
    ...states,
    [question.id]: { ...states[question.id], ...updates }
  }));

  const responseValue = () => {
    if (question.type === 'sentence-builder') return builtWords.map((word) => word.text).join(' ');
    if (question.type === 'multiple-choice' || question.type === 'fill-in-the-blank' || question.type === 'article-drill') return selectedOption;
    return typedAnswer;
  };

  const checkAnswer = () => {
    if (feedback && feedback.kind !== 'retry') return;
    const given = responseValue();
    if (!given) return;
    const result = checkGermanAnswer(given, question.correctAnswer, question.acceptedAnswers || []);
    const correct = isAcceptedVerdict(result.verdict);
    const hasSecondTry = attemptCount > 0;

    if (result.verdict === 'almost_typo' && !hasSecondTry) {
      updateQuestion({ attemptCount: 1, feedback: { kind: 'retry', verdict: result.verdict, text: 'So close! Check the spelling and try once more.' } });
      return;
    }

    if (correct) {
      setScore((value) => value + 1);
      if (!hasSecondTry) setFirstTryScore((value) => value + 1);
      const message = result.verdict === 'almost_capitalization'
        ? 'Almost! German nouns start with a capital letter.'
        : result.verdict === 'correct_variant'
          ? 'Richtig! You can also type ä, ö, ü and ß.'
          : 'Richtig! You got it.';
      updateQuestion({ feedback: { kind: 'correct', verdict: result.verdict, text: message } });
    } else {
      updateQuestion({ feedback: { kind: 'incorrect', verdict: result.verdict, text: 'Good try. The answer is “' + question.correctAnswer + '”.' } });
    }
  };

  const nextQuestion = () => {
    if (questionIndex < quizList.length - 1) {
      setQuestionIndex((index) => index + 1);
      return;
    }
    setFinished(true);
  };

  const finishLesson = () => {
    const accuracy = quizList.length ? score / quizList.length : 0;
    const stars = accuracy >= 0.9 ? 3 : accuracy >= 0.7 ? 2 : 1;
    const maxXp = Number(lesson.xp) || 50;
    const xpEarned = isLessonCompleted ? 0 : Math.min(maxXp, 5 + firstTryScore * 3 + Math.max(0, score - firstTryScore) * 2);
    onComplete(lesson, { score, firstTryScore, total: quizList.length, accuracy, stars, xpEarned });
  };

  const selectWord = (word, fromPool) => {
    if (feedback && feedback.kind !== 'retry') return;
    setQuestionStates((states) => {
      const current = states[question.id];
      return {
        ...states,
        [question.id]: fromPool
          ? { ...current, wordPool: current.wordPool.filter((item) => item.id !== word.id), builtWords: [...current.builtWords, word] }
          : { ...current, builtWords: current.builtWords.filter((item) => item.id !== word.id), wordPool: [...current.wordPool, word] }
      };
    });
  };

  const insertGermanKey = (character) => updateQuestion({ typedAnswer: typedAnswer + character });
  const progressPercent = ((questionIndex + (feedback && feedback.kind !== 'retry' ? 1 : 0)) / quizList.length) * 100;

  if (finished) {
    const accuracy = quizList.length ? score / quizList.length : 0;
    const stars = accuracy >= 0.9 ? 3 : accuracy >= 0.7 ? 2 : 1;
    return (
      <section className="quiz-result-page" style={{ '--study-accent': activeGrade?.theme?.primary || '#4965c8' }}>
        <div className="result-confetti" aria-hidden="true">✦ ✧ ✦</div>
        <span className="section-kicker">LESSON COMPLETE</span>
        <div className="result-stars" aria-label={stars + ' stars'}>{[1, 2, 3].map((star) => <span key={star} className={star <= stars ? 'earned' : ''}>★</span>)}</div>
        <h1>{accuracy >= 0.9 ? 'Fantastisch work!' : accuracy >= 0.7 ? 'Wunderbar progress!' : 'You showed up and practised!'}</h1>
        <p className="result-subtitle">{lesson.title.split(' - ')[0]}</p>
        <div className="result-score-card">
          <div><strong>{score}/{quizList.length}</strong><span>answers correct</span></div>
          <div><strong>{isLessonCompleted ? '—' : '+' + Math.min(Number(lesson.xp) || 50, 5 + firstTryScore * 3 + Math.max(0, score - firstTryScore) * 2)}</strong><span>{isLessonCompleted ? 'replay · no repeat XP' : 'XP for this lesson'}</span></div>
          <div><strong>{lesson.vocabulary?.length || 0}</strong><span>words in your review basket</span></div>
        </div>
        <p className="result-encouragement">Every retry helps your brain remember. You can practise this lesson again any time.</p>
        <button className="button button-primary result-continue" onClick={finishLesson}>Back to my learning <span aria-hidden="true">→</span></button>
      </section>
    );
  }

  const isChoiceQuestion = ['multiple-choice', 'fill-in-the-blank', 'article-drill'].includes(question.type);
  const isTypedQuestion = question.type === 'type-translation' || question.type === 'gap_fill';

  return (
    <section className="quiz-page" style={{ '--study-accent': activeGrade?.theme?.primary || '#4965c8' }}>
      <div className="study-topbar">
        <button className="text-back" onClick={onBack}><span aria-hidden="true">←</span> My learning</button>
        <div className="study-progress"><span className="study-progress-track"><span style={{ width: progressPercent + '%' }} /></span><span>{questionIndex + 1} of {quizList.length}</span></div>
        <span className="study-step-label">PRACTICE</span>
      </div>

      <header className="study-heading quiz-heading">
        <span className="section-kicker">{lesson.icon || '✎'} QUICK PRACTICE</span>
        <h1>Show what you know</h1>
        <p>A mix of word, article and sentence challenges.</p>
      </header>

      <article className="question-card" aria-live="polite">
        <div className="question-number">QUESTION {String(questionIndex + 1).padStart(2, '0')}</div>
        <h2>{question.question}</h2>
        {question.type === 'sentence-builder' && (
          <div className="builder-area">
            <div className="builder-slots" aria-label="Your sentence">
              {builtWords.length ? builtWords.map((word) => <button key={word.id} className="word-chip placed" onClick={() => selectWord(word, false)} disabled={Boolean(feedback && feedback.kind !== 'retry')}>{word.text}</button>) : <span className="builder-placeholder">Tap words to build your answer</span>}
            </div>
            <div className="builder-pool">{wordPool.map((word) => <button key={word.id} className="word-chip" onClick={() => selectWord(word, true)} disabled={Boolean(feedback && feedback.kind !== 'retry')}>{word.text}</button>)}</div>
          </div>
        )}
        {isChoiceQuestion && (
          <div className={question.type === 'article-drill' ? 'answer-options article-options' : 'answer-options'}>
            {(question.options || []).map((option, index) => (
              <button key={option + index} aria-pressed={selectedOption === option} className={'answer-option' + (selectedOption === option ? ' selected' : '') + (feedback?.kind === 'correct' && selectedOption === option ? ' correct' : '') + (feedback?.kind === 'incorrect' && selectedOption === option ? ' incorrect' : '')} onClick={() => updateQuestion({ selectedOption: option })} disabled={Boolean(feedback && feedback.kind !== 'retry')}>
                {question.type === 'article-drill' && <span className={'article-choice article-' + option}>{option}</span>}{option}
              </button>
            ))}
          </div>
        )}
        {isTypedQuestion && (
          <div className="typed-answer-wrap">
            <label className="field-label" htmlFor="typed-answer">Your answer</label>
            <input id="typed-answer" className="text-field typed-answer" value={typedAnswer} onChange={(event) => updateQuestion({ typedAnswer: event.target.value })} onKeyDown={(event) => { if (event.key === 'Enter' && !feedback) checkAnswer(); }} disabled={Boolean(feedback && feedback.kind !== 'retry')} autoComplete="off" />
            <div className="german-key-row" aria-label="German letters">{['ä', 'ö', 'ü', 'ß'].map((character) => <button key={character} type="button" onClick={() => insertGermanKey(character)} disabled={Boolean(feedback && feedback.kind !== 'retry')}>{character}</button>)}</div>
          </div>
        )}

        {!feedback && question.hint && (
          <div className="hint-row"><button className="hint-button" onClick={() => updateQuestion({ hintVisible: !hintVisible })} aria-expanded={hintVisible}>💡 {hintVisible ? 'Hide hint' : 'Show a hint'}</button>{hintVisible && <p className="hint-content">{question.hint}</p>}</div>
        )}
        {feedback && (
          <div className={'answer-feedback ' + feedback.kind} role="status">
            <span className="feedback-icon" aria-hidden="true">{feedback.kind === 'correct' ? '✓' : feedback.kind === 'retry' ? '↻' : '✦'}</span>
            <div><strong>{feedback.text}</strong>{feedback.kind === 'incorrect' && question.hint && <small>Hint: {question.hint}</small>}</div>
          </div>
        )}

        <div className="question-actions">
          <span className="no-pressure-label">No timer · Hints are free</span>
          {!feedback || feedback.kind === 'retry' ? (
            <button className="button button-primary" onClick={checkAnswer} disabled={!responseValue()}>{feedback?.kind === 'retry' ? 'Try once more' : 'Check answer'} <span aria-hidden="true">→</span></button>
          ) : (
            <button className="button button-primary" onClick={nextQuestion}>{questionIndex === quizList.length - 1 ? 'See my results' : 'Next question'} <span aria-hidden="true">→</span></button>
          )}
        </div>
      </article>
    </section>
  );
}
