import { useState } from 'react';

const fullGermanWord = (word) => {
  if (!word || !word.gender || word.gender === 'none') return word?.german || '';
  const german = String(word.german || '').trim();
  if (word.gender === 'plural') return 'die ' + german;
  return new RegExp('^(der|die|das)\\s', 'i').test(german) ? german : word.gender + ' ' + german;
};

export default function LessonView({ lesson, activeGrade, onBack, onNextStep }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const vocabulary = lesson.vocabulary || [];
  const activeWord = vocabulary[currentIndex];
  const progressPercent = vocabulary.length ? ((currentIndex + 1) / vocabulary.length) * 100 : 0;

  const speakGerman = (text) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'de-DE';
    utterance.rate = 0.82;
    const germanVoice = window.speechSynthesis.getVoices().find((voice) => voice.lang?.toLowerCase().startsWith('de'));
    if (germanVoice) utterance.voice = germanVoice;
    window.speechSynthesis.speak(utterance);
  };

  const moveTo = (direction) => {
    if (direction === 'next' && currentIndex === vocabulary.length - 1) {
      onNextStep('games');
      return;
    }
    setCurrentIndex((index) => Math.min(vocabulary.length - 1, Math.max(0, index + (direction === 'next' ? 1 : -1))));
  };

  if (!activeWord) {
    return (
      <section className="empty-state">
        <span className="empty-illustration" aria-hidden="true">📘</span>
        <h2>No word cards in this lesson yet</h2>
        <button className="button button-primary" onClick={onBack}>Back to your path</button>
      </section>
    );
  }

  const objectives = Array.isArray(lesson.objectives) ? lesson.objectives : [lesson.objective || 'I can use a few new German words.'];
  const vocabColor = activeWord.gender === 'plural' ? 'die' : activeWord.gender && activeWord.gender !== 'none' ? activeWord.gender : 'neutral';

  return (
    <section className="study-page" style={{ '--study-accent': activeGrade?.theme?.primary || '#4965c8' }}>
      <div className="study-topbar">
        <button className="text-back" onClick={onBack}><span aria-hidden="true">←</span> My learning</button>
        <div className="study-progress"><span className="study-progress-track"><span style={{ width: progressPercent + '%' }} /></span><span>{currentIndex + 1} of {vocabulary.length}</span></div>
        <span className="study-step-label">WORD CARDS</span>
      </div>

      <header className="study-heading">
        <span className="section-kicker">{lesson.icon || '📘'} {lesson.title.split(' - ')[0]}</span>
        <h1>Let’s learn these words</h1>
        <p>Listen when you’re ready, then say the word out loud.</p>
      </header>

      <div className="objective-strip"><span className="objective-check" aria-hidden="true">✓</span><div><strong>Today I can</strong><span>{objectives[0]}</span></div><span className="time-pill">◷ About 5–8 min</span></div>

      <article className="flashcard" aria-live="polite">
        <div className="flashcard-topline"><span className="word-count">WORD {String(currentIndex + 1).padStart(2, '0')}</span><span className={'article-tag article-' + vocabColor}>{activeWord.gender && activeWord.gender !== 'none' ? (activeWord.gender === 'plural' ? 'die · plural' : activeWord.gender + ' · ' + (activeWord.gender === 'der' ? 'masculine' : activeWord.gender === 'die' ? 'feminine' : 'neuter')) : 'GERMAN'}</span></div>
        <div className="flashcard-word-row">
          <h2 className={'flashcard-word word-' + vocabColor}>{fullGermanWord(activeWord)}</h2>
          <button className="audio-button" onClick={() => speakGerman(fullGermanWord(activeWord))} aria-label={'Listen to ' + fullGermanWord(activeWord)} title="Play German pronunciation">🔊</button>
        </div>
        <p className="flashcard-translation">{activeWord.english}</p>
        {activeWord.plural && activeWord.gender && activeWord.gender !== 'none' && (
          <p className="plural-line"><span>Plural</span><strong>die {activeWord.plural}</strong></p>
        )}
        {activeWord.example && (
          <div className="example-sentence"><span>IN A SENTENCE</span><strong>{activeWord.example}</strong>{activeWord.exampleEnglish && <small>{activeWord.exampleEnglish}</small>}</div>
        )}
      </article>

      {lesson.phrases?.length > 0 && currentIndex === 0 && (
        <aside className="phrase-peek"><span className="phrase-peek-icon" aria-hidden="true">💬</span><div><strong>Useful phrase</strong><p>{lesson.phrases[0].german} <span>— {lesson.phrases[0].english}</span></p></div></aside>
      )}

      <div className="study-navigation">
        <button className="button button-quiet" onClick={() => moveTo('back')} disabled={currentIndex === 0}>Previous</button>
        <div className="step-dots" aria-label={'Word ' + (currentIndex + 1) + ' of ' + vocabulary.length}>
          {vocabulary.map((word, index) => <span key={word.id || word.german + index} className={index === currentIndex ? 'active' : index < currentIndex ? 'visited' : ''} />)}
        </div>
        <button className="button button-primary" onClick={() => moveTo('next')}>{currentIndex === vocabulary.length - 1 ? 'Play a game' : 'Next word'} <span aria-hidden="true">→</span></button>
      </div>
    </section>
  );
}
