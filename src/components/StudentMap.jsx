export default function StudentMap({
  activeGrade,
  grades = [],
  selectedGradeId,
  onSelectGrade,
  completedLessons = [],
  onStartLesson,
  userXp,
  dueCount,
  onStartReview,
  practiceDaysThisWeek
}) {
  const lessons = activeGrade?.lessons || [];
  const completedCount = lessons.filter((lesson) => completedLessons.includes(lesson.id)).length;
  const progressPercent = lessons.length ? Math.round((completedCount / lessons.length) * 100) : 0;

  return (
    <div className="learning-page">
      <section className="welcome-panel">
        <div className="welcome-copy">
          <span className="eyebrow"><span className="eyebrow-dot" /> YOUR GERMAN CLASSROOM</span>
          <h1>Hallo! Ready for a little German?</h1>
          <p>Pick up where you left off. Every word you practise makes the next one easier.</p>
          <div className="welcome-actions">
            {dueCount > 0 ? (
              <button className="button button-review" onClick={onStartReview}>
                <span aria-hidden="true">↻</span> Review {dueCount} {dueCount === 1 ? 'word' : 'words'}
              </button>
            ) : (
              <span className="no-review-note"><span aria-hidden="true">✓</span> Your review basket is clear</span>
            )}
            <span className="device-note"><span aria-hidden="true">▣</span> Saved on this device</span>
          </div>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <div className="sun-shape" />
          <div className="floating-card card-speech">Hallo!</div>
          <div className="book-shape"><span>ä</span><i>ö</i><b>ü</b></div>
          <div className="floating-star star-one">✦</div>
          <div className="floating-star star-two">✦</div>
        </div>
      </section>

      <section className="learning-toolbar" aria-label="Choose your class">
        <div>
          <span className="section-kicker">YOUR LEARNING PATH</span>
          <h2>Choose your class</h2>
        </div>
        <div className="grade-tabs" role="tablist" aria-label="Grade">
          {grades.map((grade) => (
            <button
              key={grade.id}
              role="tab"
              aria-selected={selectedGradeId === grade.id}
              className={selectedGradeId === grade.id ? 'grade-tab selected' : 'grade-tab'}
              style={{ '--grade-color': grade.theme?.primary || '#4569d4' }}
              onClick={() => onSelectGrade(grade.id)}
            >
              {grade.name.replace('th Grade', '')}<span>th</span>
            </button>
          ))}
        </div>
      </section>

      <section className="path-overview" aria-label="Class progress">
        <div className="path-overview-main">
          <div className="path-class-icon" style={{ '--grade-color': activeGrade?.theme?.primary || '#4569d4' }} aria-hidden="true">{activeGrade?.icon || '🎒'}</div>
          <div className="path-heading-copy">
            <span className="section-kicker">{activeGrade?.name || 'Your class'}</span>
            <h2>{activeGrade?.description || 'A little German, one step at a time.'}</h2>
          </div>
        </div>
        <div className="path-progress-summary">
          <div className="progress-label-row"><span>Path progress</span><strong>{completedCount} of {lessons.length}</strong></div>
          <div className="progress-track" role="progressbar" aria-valuenow={progressPercent} aria-valuemin="0" aria-valuemax="100" aria-label="Class path progress">
            <span className="progress-fill" style={{ width: progressPercent + '%' }} />
          </div>
          <span className="path-progress-caption">{progressPercent === 100 ? 'All lessons complete — wunderbar!' : 'Keep going at your own pace.'}</span>
        </div>
      </section>

      {lessons.length > 0 ? (
        <section className="lesson-path" aria-label={activeGrade?.name + ' lessons'}>
          <div className="lesson-path-heading">
            <div><span className="section-kicker">ONE STEP AT A TIME</span><h2>Your lessons</h2></div>
            <span className="path-encouragement">{practiceDaysThisWeek ? 'You practised ' + practiceDaysThisWeek + ' ' + (practiceDaysThisWeek === 1 ? 'day' : 'days') + ' this week ✨' : 'Ready when you are ✨'}</span>
          </div>
          <div className="lesson-list">
            {lessons.map((lesson, index) => {
              const isCompleted = completedLessons.includes(lesson.id);
              const isLocked = index > 0 && !completedLessons.includes(lessons[index - 1].id);
              const shortTitle = lesson.title.split(' - ')[0];
              const estimatedMinutes = Math.max(5, Math.min(8, Math.ceil((lesson.vocabulary?.length || 0) * 0.45 + 3)));
              return (
                <article key={lesson.id} className={'lesson-step ' + (isLocked ? 'is-locked' : '') + (isCompleted ? ' is-complete' : '')}>
                  <div className="lesson-step-rail" aria-hidden="true">
                    <span className="lesson-step-number">{isCompleted ? '✓' : index + 1}</span>
                  </div>
                  <div className="lesson-step-card">
                    <div className="lesson-step-icon" aria-hidden="true">{isLocked ? '🔒' : lesson.icon || '📘'}</div>
                    <div className="lesson-step-copy">
                      <div className="lesson-meta"><span>LESSON {String(index + 1).padStart(2, '0')}</span>{isCompleted && <span className="completed-label">COMPLETED</span>}</div>
                      <h3>{shortTitle}</h3>
                      <p>{isLocked ? 'Finish the lesson before this one to open your next step.' : lesson.description}</p>
                      <div className="lesson-facts"><span>◷ {estimatedMinutes} min</span><span>✦ {lesson.vocabulary?.length || 0} words</span><span>✎ {lesson.quiz?.length || 0} questions</span></div>
                    </div>
                    <div className="lesson-step-action">
                      {isLocked ? (
                        <span className="locked-caption">Coming up next</span>
                      ) : (
                        <button
                          className={isCompleted ? 'button button-quiet lesson-cta' : 'button button-primary lesson-cta'}
                          onClick={() => onStartLesson(lesson, 'learn')}
                        >
                          {isCompleted ? 'Practise again' : index === 0 && completedCount === 0 ? 'Start lesson' : 'Continue'}
                          <span aria-hidden="true">→</span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ) : (
        <section className="empty-state">
          <span className="empty-illustration" aria-hidden="true">📚</span>
          <h2>Your next lesson is on its way</h2>
          <p>Ask your teacher to add a lesson to this class.</p>
        </section>
      )}

      <aside className="learning-note"><span aria-hidden="true">☀</span><span>There’s no timer and no rush. Take a break whenever you need one.</span><strong>{userXp} XP earned</strong></aside>
    </div>
  );
}
