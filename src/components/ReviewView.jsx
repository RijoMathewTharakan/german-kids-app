import { useState } from 'react';

const wordWithArticle = (word = {}) => {
  if (!word.gender || word.gender === 'none') return word.german || '';
  const text = String(word.german || '').trim();
  if (word.gender === 'plural') return 'die ' + text;
  return /^(der|die|das)\s/i.test(text) ? text : word.gender + ' ' + text;
};

export default function ReviewView({ dueCards = [], onBack, onAnswer }) {
  const [sessionCards] = useState(() => dueCards.slice(0, 10));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isRevealed, setIsRevealed] = useState(false);
  const activeCard = sessionCards[currentIndex];

  const recordAnswer = (correct) => {
    if (!activeCard) return;
    onAnswer(activeCard, correct);
    setIsRevealed(false);
    setCurrentIndex((index) => index + 1);
  };

  if (!activeCard) {
    return (
      <section className="review-complete">
        <div className="review-complete-icon" aria-hidden="true">{sessionCards.length ? '🌟' : '🌿'}</div>
        <span className="section-kicker">QUICK REVIEW</span>
        <h1>{sessionCards.length ? 'You did it — wunderbar!' : 'Your review basket is clear'}</h1>
        <p>{sessionCards.length ? 'That’s enough for today. Your words are tucked safely away for next time.' : 'Come back when a few words are ready to practise.'}</p>
        <button className="button button-primary" onClick={onBack}>Back to my learning <span aria-hidden="true">→</span></button>
      </section>
    );
  }

  const word = activeCard.vocabulary || {};
  const genderClass = word.gender === 'plural' ? 'die' : word.gender && word.gender !== 'none' ? word.gender : 'neutral';

  return (
    <section className="review-page">
      <div className="study-topbar">
        <button className="text-back" onClick={onBack}><span aria-hidden="true">←</span> My learning</button>
        <div className="study-progress"><span className="study-progress-track"><span style={{ width: ((currentIndex + 1) / sessionCards.length) * 100 + '%' }} /></span><span>{currentIndex + 1} of {sessionCards.length}</span></div>
        <span className="study-step-label">QUICK REVIEW</span>
      </div>

      <header className="study-heading review-heading">
        <span className="section-kicker">A FEW WORDS TO REMEMBER</span>
        <h1>Let’s warm up your memory</h1>
        <p>Take your time. A kind try is always a good try.</p>
      </header>

      <article className="review-flashcard">
        <div className="review-card-topline"><span className="review-box-pill">BOX {activeCard.box} <span aria-hidden="true">·</span> {activeCard.lessonTitle}</span><span className={'article-tag article-' + genderClass}>{word.gender === 'plural' ? 'die · plural' : word.gender && word.gender !== 'none' ? word.gender : 'WORD'}</span></div>
        <h2 className={'flashcard-word word-' + genderClass}>{wordWithArticle(word)}</h2>
        {word.plural && <p className="plural-line"><span>Plural</span><strong>die {word.plural}</strong></p>}
        {isRevealed ? (
          <div className="review-answer-panel">
            <span>MEANING</span><strong>{word.english}</strong>
            {word.example && <p>{word.example}{word.exampleEnglish ? <small>{word.exampleEnglish}</small> : null}</p>}
          </div>
        ) : (
          <button className="button button-outline reveal-answer" onClick={() => setIsRevealed(true)}>Show meaning</button>
        )}
      </article>

      <div className="review-actions">
        <button className="button button-review-again" onClick={() => recordAnswer(false)} disabled={!isRevealed}><span aria-hidden="true">↻</span> Practise again</button>
        <button className="button button-review-known" onClick={() => recordAnswer(true)} disabled={!isRevealed}><span aria-hidden="true">✓</span> I knew it</button>
      </div>
      <p className="review-footer-note">No points are lost when you need another look.</p>
    </section>
  );
}
