import { useMemo, useState } from 'react';
import { validateLessonForPublishing } from '../learning/contentValidation';

const STARTER_LIBRARY = [
  {
    id: 'starter-animals',
    title: 'Tiere — Friendly animals',
    icon: '🐾',
    description: 'Name six familiar animals and say a few simple things about them.',
    objective: 'I can name six animals in German.',
    vocabulary: [
      { id: 'animal-hund', lemma: 'Hund', german: 'Hund', english: 'dog', pos: 'noun', article: 'der', gender: 'der', plural: 'Hunde', example: 'Der Hund ist lieb.', exampleEnglish: 'The dog is kind.' },
      { id: 'animal-katze', lemma: 'Katze', german: 'Katze', english: 'cat', pos: 'noun', article: 'die', gender: 'die', plural: 'Katzen', example: 'Die Katze ist klein.', exampleEnglish: 'The cat is small.' },
      { id: 'animal-pferd', lemma: 'Pferd', german: 'Pferd', english: 'horse', pos: 'noun', article: 'das', gender: 'das', plural: 'Pferde', example: 'Das Pferd ist schnell.', exampleEnglish: 'The horse is fast.' },
      { id: 'animal-vogel', lemma: 'Vogel', german: 'Vogel', english: 'bird', pos: 'noun', article: 'der', gender: 'der', plural: 'Vögel', example: 'Der Vogel ist bunt.', exampleEnglish: 'The bird is colourful.' },
      { id: 'animal-kuh', lemma: 'Kuh', german: 'Kuh', english: 'cow', pos: 'noun', article: 'die', gender: 'die', plural: 'Kühe', example: 'Die Kuh ist groß.', exampleEnglish: 'The cow is big.' },
      { id: 'animal-schaf', lemma: 'Schaf', german: 'Schaf', english: 'sheep', pos: 'noun', article: 'das', gender: 'das', plural: 'Schafe', example: 'Das Schaf ist weiß.', exampleEnglish: 'The sheep is white.' }
    ],
    phrases: [
      { german: 'Das ist ein Hund.', english: 'That is a dog.' },
      { german: 'Die Katze ist klein.', english: 'The cat is small.' },
      { german: 'Ich mag Tiere.', english: 'I like animals.' }
    ],
    quiz: [
      { id: 'animal-q1', type: 'multiple-choice', question: 'What is “der Hund” in English?', options: ['dog', 'cat', 'horse', 'bird'], correctAnswer: 'dog', hint: 'It is a friendly animal that can bark.', vocabIds: ['animal-hund'] },
      { id: 'animal-q2', type: 'multiple-choice', question: 'Which article goes with “Katze”?', options: ['der', 'die', 'das'], correctAnswer: 'die', hint: 'Say the article and noun together: die Katze.', vocabIds: ['animal-katze'] }
    ]
  },
  {
    id: 'starter-school',
    title: 'In der Schule — School things',
    icon: '🎒',
    description: 'Learn the names and articles of everyday things in a school bag.',
    objective: 'I can name school things with their articles.',
    vocabulary: [
      { id: 'school-buch', lemma: 'Buch', german: 'Buch', english: 'book', pos: 'noun', article: 'das', gender: 'das', plural: 'Bücher', example: 'Das Buch ist neu.', exampleEnglish: 'The book is new.' },
      { id: 'school-stift', lemma: 'Stift', german: 'Stift', english: 'pen', pos: 'noun', article: 'der', gender: 'der', plural: 'Stifte', example: 'Der Stift ist blau.', exampleEnglish: 'The pen is blue.' },
      { id: 'school-schere', lemma: 'Schere', german: 'Schere', english: 'scissors', pos: 'noun', article: 'die', gender: 'die', plural: 'Scheren', example: 'Die Schere ist hier.', exampleEnglish: 'The scissors are here.' },
      { id: 'school-tisch', lemma: 'Tisch', german: 'Tisch', english: 'table', pos: 'noun', article: 'der', gender: 'der', plural: 'Tische', example: 'Der Tisch ist groß.', exampleEnglish: 'The table is big.' },
      { id: 'school-heft', lemma: 'Heft', german: 'Heft', english: 'notebook', pos: 'noun', article: 'das', gender: 'das', plural: 'Hefte', example: 'Das Heft ist grün.', exampleEnglish: 'The notebook is green.' },
      { id: 'school-tasche', lemma: 'Tasche', german: 'Tasche', english: 'bag', pos: 'noun', article: 'die', gender: 'die', plural: 'Taschen', example: 'Die Tasche ist rot.', exampleEnglish: 'The bag is red.' }
    ],
    phrases: [
      { german: 'Das ist mein Buch.', english: 'That is my book.' },
      { german: 'Wo ist mein Stift?', english: 'Where is my pen?' },
      { german: 'Ich habe ein Heft.', english: 'I have a notebook.' }
    ],
    quiz: [
      { id: 'school-q1', type: 'multiple-choice', question: 'What does “das Buch” mean?', options: ['book', 'bag', 'pen', 'notebook'], correctAnswer: 'book', hint: 'You can read a story in it.', vocabIds: ['school-buch'] },
      { id: 'school-q2', type: 'multiple-choice', question: 'Which article goes with “Stift”?', options: ['der', 'die', 'das'], correctAnswer: 'der', hint: 'Say the article and noun together: der Stift.', vocabIds: ['school-stift'] }
    ]
  }
];

const makeStarterCopy = (starter) => ({
  ...starter,
  id: 'lesson-' + Date.now(),
  vocabulary: starter.vocabulary.map((word) => ({
    ...word,
    id: starter.id + '-' + word.id,
    translations: { en: word.english },
    examples: word.example ? [{ de: word.example, en: word.exampleEnglish }] : []
  })),
  phrases: starter.phrases.map((phrase) => ({ ...phrase })),
  quiz: starter.quiz.map((question) => ({ ...question, id: starter.id + '-' + question.id, vocabIds: question.vocabIds.map((id) => starter.id + '-' + id) })),
  xp: 50,
  cefr: 'A1',
  objectives: [starter.objective]
});

export default function AdminDashboard({ curriculum, onAddLesson, onDeleteLesson, onBack }) {
  const gradeOptions = useMemo(() => Object.values(curriculum), [curriculum]);
  const [selectedGradeId, setSelectedGradeId] = useState(gradeOptions[0]?.id || 'grade-4');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [objective, setObjective] = useState('');
  const [icon, setIcon] = useState('📘');
  const [wordType, setWordType] = useState('noun');
  const [german, setGerman] = useState('');
  const [english, setEnglish] = useState('');
  const [article, setArticle] = useState('');
  const [plural, setPlural] = useState('');
  const [example, setExample] = useState('');
  const [exampleEnglish, setExampleEnglish] = useState('');
  const [vocabulary, setVocabulary] = useState([]);
  const [phraseGerman, setPhraseGerman] = useState('');
  const [phraseEnglish, setPhraseEnglish] = useState('');
  const [phrases, setPhrases] = useState([]);
  const [questionText, setQuestionText] = useState('');
  const [questionAnswer, setQuestionAnswer] = useState('');
  const [questionVocabularyId, setQuestionVocabularyId] = useState('');
  const [questionOptions, setQuestionOptions] = useState('');
  const [questionHint, setQuestionHint] = useState('');
  const [questions, setQuestions] = useState([]);
  const [formMessage, setFormMessage] = useState('');
  const [starterPreview, setStarterPreview] = useState(null);

  const selectedGrade = curriculum[selectedGradeId] || gradeOptions[0];
  const canAddWord = vocabulary.length < 8;

  const addVocabulary = () => {
    const cleanGerman = german.trim();
    const cleanEnglish = english.trim();
    if (!cleanGerman || !cleanEnglish) return setFormMessage('Add a German word and its meaning first.');
    if (wordType === 'noun' && (!article || !plural.trim())) return setFormMessage('German nouns need an article and plural form.');
    if (!canAddWord) return setFormMessage('Keep each new lesson to 6–8 new words. You can begin another lesson for more.');
    const entry = {
      id: 'v-' + Date.now() + '-' + vocabulary.length,
      lemma: cleanGerman,
      german: cleanGerman,
      english: cleanEnglish,
      pos: wordType,
      gender: wordType === 'noun' ? article : 'none',
      article: wordType === 'noun' ? article : null,
      plural: wordType === 'noun' ? plural.trim() : null,
      cefr: 'A1',
      grade_band: selectedGradeId === 'grade-4' || selectedGradeId === 'grade-5' ? '4-5' : '6-8',
      translations: { en: cleanEnglish },
      topic: title.trim(),
      example: example.trim(),
      exampleEnglish: exampleEnglish.trim(),
      examples: example.trim() ? [{ de: example.trim(), en: exampleEnglish.trim() }] : []
    };
    setVocabulary((items) => [...items, entry]);
    setGerman(''); setEnglish(''); setArticle(''); setPlural(''); setExample(''); setExampleEnglish('');
    setFormMessage('Word added.');
  };

  const addPhrase = () => {
    if (!phraseGerman.trim() || !phraseEnglish.trim()) return setFormMessage('Add both sides of the phrase.');
    setPhrases((items) => [...items, { german: phraseGerman.trim(), english: phraseEnglish.trim() }]);
    setPhraseGerman(''); setPhraseEnglish(''); setFormMessage('Phrase added.');
  };

  const addQuestion = () => {
    if (!questionText.trim() || !questionAnswer.trim()) return setFormMessage('Add a question and its correct answer.');
    const options = questionOptions.split(',').map((option) => option.trim()).filter(Boolean);
    if (options.length && !options.includes(questionAnswer.trim())) return setFormMessage('Include the correct answer in the answer choices.');
    if (!questionVocabularyId) return setFormMessage('Link each quiz question to one vocabulary item.');
    setQuestions((items) => [...items, {
      id: 'q-' + Date.now() + '-' + items.length,
      type: options.length ? 'multiple-choice' : 'type-translation',
      question: questionText.trim(),
      options: options.length ? options : undefined,
      correctAnswer: questionAnswer.trim(),
      hint: questionHint.trim(),
      vocabIds: [questionVocabularyId]
    }]);
    setQuestionText(''); setQuestionAnswer(''); setQuestionOptions(''); setQuestionHint(''); setQuestionVocabularyId(''); setFormMessage('Question added.');
  };

  const saveLesson = (event) => {
    event.preventDefault();
    if (!title.trim() || !objective.trim()) return setFormMessage('Add a title and a clear “I can…” learning goal.');
    if (vocabulary.length < 3) return setFormMessage('Add at least 3 words to make a short lesson.');
    const newLesson = {
      id: 'teacher-' + Date.now(),
      title: title.trim(),
      icon: icon || '📘',
      description: description.trim() || 'A short German practice lesson.',
      objective: objective.trim(),
      objectives: [objective.trim()],
      vocabulary,
      phrases,
      quiz: questions,
      xp: 50,
      cefr: 'A1',
      grade_band: selectedGradeId === 'grade-4' || selectedGradeId === 'grade-5' ? '4-5' : '6-8'
    };
    const issues = validateLessonForPublishing(newLesson);
    if (issues.length) return setFormMessage(issues[0]);
    onAddLesson(selectedGradeId, newLesson);
    setTitle(''); setDescription(''); setObjective(''); setIcon('📘'); setVocabulary([]); setPhrases([]); setQuestions([]); setFormMessage('Lesson saved to ' + selectedGrade?.name + '.');
  };

  const addStarter = () => {
    if (!starterPreview) return;
    const lesson = makeStarterCopy(starterPreview);
    const issues = validateLessonForPublishing(lesson);
    if (issues.length) return setFormMessage(issues[0]);
    onAddLesson(selectedGradeId, lesson);
    setFormMessage('“' + starterPreview.title + '” was added to ' + selectedGrade?.name + '. Review it in your lesson list.');
    setStarterPreview(null);
  };

  return (
    <div className="teacher-page">
      <div className="teacher-topbar"><button className="text-back" onClick={onBack}><span aria-hidden="true">←</span> Student view</button><span className="teacher-mode-pill"><span aria-hidden="true">●</span> TEACHER SPACE</span></div>
      <header className="teacher-heading">
        <div><span className="section-kicker">MES GERMAN CLUB</span><h1>Build a small, lovely lesson.</h1><p>Keep lessons short, clear and easy to pick up again.</p></div>
        <label className="grade-select-label">CLASS<select className="text-field grade-select" value={selectedGradeId} onChange={(event) => setSelectedGradeId(event.target.value)}>{gradeOptions.map((grade) => <option key={grade.id} value={grade.id}>{grade.name}</option>)}</select></label>
      </header>

      <div className="teacher-principles"><span>✦ 6–8 new words</span><span>✦ One “I can…” goal</span><span>✦ Nouns include article + plural</span><span>✦ Progress stays on this device</span></div>
      {formMessage && <div className="teacher-message" role="status"><span aria-hidden="true">✓</span>{formMessage}<button aria-label="Dismiss message" onClick={() => setFormMessage('')}>×</button></div>}

      <div className="teacher-grid">
        <section className="teacher-column">
          <div className="teacher-card lesson-manager-card">
            <div className="card-heading"><div><span className="section-kicker">THIS CLASS</span><h2>Lessons on the path</h2></div><span className="count-badge">{selectedGrade?.lessons?.length || 0}</span></div>
            <div className="managed-lessons">
              {(selectedGrade?.lessons || []).map((lesson, index) => (
                <article key={lesson.id} className="managed-lesson-row"><div className="managed-lesson-icon">{lesson.icon || '📘'}</div><div className="managed-lesson-copy"><span>LESSON {String(index + 1).padStart(2, '0')}</span><h3>{lesson.title}</h3><small>{lesson.vocabulary?.length || 0} words · {lesson.quiz?.length || 0} authored questions</small></div><button className="delete-lesson" aria-label={'Delete ' + lesson.title} title="Remove lesson" onClick={() => { if (window.confirm('Remove “' + lesson.title + '” from this class?')) onDeleteLesson(selectedGradeId, lesson.id); }}>Remove</button></article>
              ))}
              {!selectedGrade?.lessons?.length && <div className="empty-list"><span aria-hidden="true">📚</span><p>No lessons yet. Start with a lesson starter or build one below.</p></div>}
            </div>
          </div>

          <form className="teacher-card lesson-builder" onSubmit={saveLesson}>
            <div className="card-heading"><div><span className="section-kicker">LESSON EDITOR</span><h2>Create a lesson</h2></div><span className="editor-icon" aria-hidden="true">✎</span></div>
            <p className="card-intro">A good lesson fits into one short classroom session.</p>
            <div className="form-grid two-columns">
              <label className="field-group"><span>Lesson title</span><input className="text-field" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Die Farben — Colours" required /></label>
              <label className="field-group field-icon"><span>Icon</span><input className="text-field" value={icon} onChange={(event) => setIcon(event.target.value)} maxLength={4} aria-label="Lesson icon emoji" /></label>
              <label className="field-group full-width"><span>Short description</span><input className="text-field" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What will children practise?" /></label>
              <label className="field-group full-width"><span>Learning goal</span><input className="text-field" value={objective} onChange={(event) => setObjective(event.target.value)} placeholder="I can name six animals in German." required /></label>
            </div>

            <div className="builder-section">
              <div className="builder-section-heading"><div><h3>Vocabulary</h3><p>Add 3–8 new words. Every noun needs an article and plural.</p></div><span className="count-badge">{vocabulary.length}/8</span></div>
              {vocabulary.length > 0 && <div className="builder-chip-list">{vocabulary.map((word) => <span key={word.id} className={'builder-chip article-' + (word.gender || 'neutral')}>{word.gender !== 'none' ? word.gender + ' ' : ''}{word.german}<button type="button" aria-label={'Remove ' + word.german} onClick={() => setVocabulary((items) => items.filter((item) => item.id !== word.id))}>×</button></span>)}</div>}
              <div className="form-grid two-columns word-form">
                <label className="field-group"><span>Word type</span><select className="text-field" value={wordType} onChange={(event) => { setWordType(event.target.value); setArticle(''); setPlural(''); }}><option value="noun">Noun</option><option value="verb">Verb</option><option value="adjective">Adjective</option><option value="phrase">Other word</option></select></label>
                <label className="field-group"><span>German word</span><input className="text-field" value={german} onChange={(event) => setGerman(event.target.value)} placeholder="Hund" /></label>
                <label className="field-group"><span>English meaning</span><input className="text-field" value={english} onChange={(event) => setEnglish(event.target.value)} placeholder="dog" /></label>
                {wordType === 'noun' && <>
                  <label className="field-group"><span>Article</span><select className="text-field" value={article} onChange={(event) => setArticle(event.target.value)}><option value="">Choose der / die / das</option><option value="der">der · masculine</option><option value="die">die · feminine</option><option value="das">das · neuter</option></select></label>
                  <label className="field-group"><span>Plural form</span><input className="text-field" value={plural} onChange={(event) => setPlural(event.target.value)} placeholder="Hunde" /></label>
                </>}
                <label className="field-group"><span>Example in German <small>(optional)</small></span><input className="text-field" value={example} onChange={(event) => setExample(event.target.value)} placeholder="Der Hund ist lieb." /></label>
                <label className="field-group"><span>Example in English <small>(optional)</small></span><input className="text-field" value={exampleEnglish} onChange={(event) => setExampleEnglish(event.target.value)} placeholder="The dog is kind." /></label>
              </div>
              <button type="button" className="button button-outline add-subitem" onClick={addVocabulary} disabled={!canAddWord}>+ Add word</button>
            </div>

            <div className="builder-section">
              <div className="builder-section-heading"><div><h3>Useful phrases <span className="optional-label">optional</span></h3><p>Give children one or two phrases they can use.</p></div><span className="count-badge">{phrases.length}</span></div>
              {phrases.length > 0 && <ul className="phrase-list">{phrases.map((phrase, index) => <li key={phrase.german + index}><span><strong>{phrase.german}</strong><small>{phrase.english}</small></span><button type="button" aria-label="Remove phrase" onClick={() => setPhrases((items) => items.filter((_, itemIndex) => itemIndex !== index))}>×</button></li>)}</ul>}
              <div className="form-grid two-columns"><label className="field-group"><span>German phrase</span><input className="text-field" value={phraseGerman} onChange={(event) => setPhraseGerman(event.target.value)} placeholder="Wie heißt du?" /></label><label className="field-group"><span>English meaning</span><input className="text-field" value={phraseEnglish} onChange={(event) => setPhraseEnglish(event.target.value)} placeholder="What is your name?" /></label></div>
              <button type="button" className="button button-outline add-subitem" onClick={addPhrase}>+ Add phrase</button>
            </div>

            <div className="builder-section">
              <div className="builder-section-heading"><div><h3>Quiz questions <span className="optional-label">optional</span></h3><p>Extra review questions are built from your vocabulary.</p></div><span className="count-badge">{questions.length}</span></div>
              {questions.length > 0 && <ol className="question-list">{questions.map((question) => <li key={question.id}><span>{question.question}<small>Answer: {question.correctAnswer}</small></span><button type="button" aria-label="Remove question" onClick={() => setQuestions((items) => items.filter((item) => item.id !== question.id))}>×</button></li>)}</ol>}
              <div className="form-grid two-columns"><label className="field-group full-width"><span>Question</span><input className="text-field" value={questionText} onChange={(event) => setQuestionText(event.target.value)} placeholder="What does “der Hund” mean?" /></label><label className="field-group"><span>Correct answer</span><input className="text-field" value={questionAnswer} onChange={(event) => setQuestionAnswer(event.target.value)} placeholder="dog" /></label><label className="field-group"><span>Answer choices <small>(optional, comma separated)</small></span><input className="text-field" value={questionOptions} onChange={(event) => setQuestionOptions(event.target.value)} placeholder="dog, cat, bird" /></label><label className="field-group"><span>Links to word</span><select className="text-field" value={questionVocabularyId} onChange={(event) => setQuestionVocabularyId(event.target.value)}><option value="">Choose a vocabulary item</option>{vocabulary.map((word) => <option key={word.id} value={word.id}>{word.gender && word.gender !== 'none' ? word.gender + ' ' : ''}{word.german} — {word.english}</option>)}</select></label><label className="field-group"><span>Helpful hint</span><input className="text-field" value={questionHint} onChange={(event) => setQuestionHint(event.target.value)} placeholder="A dog can bark." /></label></div>
              <button type="button" className="button button-outline add-subitem" onClick={addQuestion}>+ Add question</button>
            </div>

            <button type="submit" className="button button-primary save-lesson-button">Save lesson to {selectedGrade?.name || 'class'} <span aria-hidden="true">→</span></button>
          </form>
        </section>

        <aside className="teacher-column teacher-aside">
          <section className="teacher-card starter-library-card">
            <span className="section-kicker">READY-TO-REVIEW CONTENT</span><h2>Lesson starters</h2><p>Teacher-reviewed A1 examples to help you get started. Check each lesson before adding it to a class.</p>
            <div className="starter-list">{STARTER_LIBRARY.map((starter) => <article key={starter.id} className="starter-row"><span className="starter-icon" aria-hidden="true">{starter.icon}</span><div><h3>{starter.title}</h3><p>{starter.vocabulary.length} words · {starter.phrases.length} phrases</p></div><button className="button button-outline" onClick={() => setStarterPreview(starter)}>Preview</button></article>)}</div>
            <div className="no-ai-note"><span aria-hidden="true">✓</span><span>These are local lesson templates. No student text is sent to an AI service.</span></div>
          </section>

          {starterPreview && (
            <section className="teacher-card starter-preview-card" aria-live="polite">
              <div className="starter-preview-header"><span className="starter-icon" aria-hidden="true">{starterPreview.icon}</span><div><span className="section-kicker">REVIEW BEFORE ADDING</span><h2>{starterPreview.title}</h2></div></div>
              <p>{starterPreview.description}</p><div className="preview-objective"><strong>Learning goal</strong><span>{starterPreview.objective}</span></div>
              <ul className="preview-word-list">{starterPreview.vocabulary.map((word) => <li key={word.id}><strong>{word.gender} {word.german}</strong><span>{word.plural} · {word.english}</span></li>)}</ul>
              <p className="preview-reminder">Please check the vocabulary, examples and class level before sharing.</p>
              <div className="preview-actions"><button className="button button-quiet" onClick={() => setStarterPreview(null)}>Close preview</button><button className="button button-primary" onClick={addStarter}>Add to {selectedGrade?.name || 'class'}</button></div>
            </section>
          )}

          <section className="teacher-card authoring-guide"><span className="guide-illustration" aria-hidden="true">🌱</span><h2>Keep it kind and simple</h2><ul><li>One clear goal children can say aloud.</li><li>Short, friendly examples with familiar words.</li><li>Show nouns with their article and plural.</li><li>Review new content before it reaches students.</li></ul></section>
          <p className="teacher-local-note">Teacher tools use this browser’s local lesson library. The grown-up check only helps prevent accidental switching; it is not account security.</p>
        </aside>
      </div>
    </div>
  );
}
