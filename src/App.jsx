import { useEffect, useCallback, useMemo, useRef, useState } from 'react';
import { initialCurriculum } from './data/mockCurriculum';
import StudentMap from './components/StudentMap';
import LessonView from './components/LessonView';
import InteractiveGames from './components/InteractiveGames';
import QuizView from './components/QuizView';
import ReviewView from './components/ReviewView';
import AdminDashboard from './components/AdminDashboard';
import { createNewReviewCard, getDueReviewCards, localDateKey, scheduleReviewResult } from './learning/leitner';
import { isFirebaseAvailable, subscribeToCurriculum, saveCurriculum, fetchCurriculum, seedCurriculumIfMissing } from './services/firebase';

const CURRICULUM_SEED_VERSION_KEY = 'mes_german_curriculum_seed_version';
const CURRICULUM_SEED_VERSION = 2;
const SEED_LESSON_IDS_BY_GRADE = { 'grade-4': ['g4-l5'] };
const TEACHER_ACCESS_CODE = '#Rjteach_app_auth_2026';

const readStored = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : JSON.parse(value);
  } catch {
    return fallback;
  }
};

export default function App() {
  // ── curriculum state ──────────────────────────────────────────────────────
  // Initialise from initialCurriculum (the hardcoded JS file) as a fast
  // first paint, then immediately hydrate from Firestore.
  const [curriculum, setCurriculum] = useState(initialCurriculum);
  const [curriculumStatus, setCurriculumStatus] = useState('loading'); // 'loading' | 'cloud' | 'local'
  // Prevent the Firestore listener from overwriting a teacher's pending save
  const isTeacherSaving = useRef(false);

  const [selectedGradeId, setSelectedGradeId] = useState('grade-4');
  const [completedLessons, setCompletedLessons] = useState(() => {
    const stored = readStored('mes_german_completed_lessons', []);
    return Array.isArray(stored) ? stored : [];
  });
  const [userXp, setUserXp] = useState(() => Number(readStored('mes_german_xp', 0)) || 0);
  const [reviewCards, setReviewCards] = useState(() => {
    const stored = readStored('mes_german_review_cards', {});
    return stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {};
  });
  const [practiceDays, setPracticeDays] = useState(() => {
    const stored = readStored('mes_german_practice_days', []);
    return Array.isArray(stored) ? stored : [];
  });
  const [currentView, setCurrentView] = useState('map');
  const [activeLesson, setActiveLesson] = useState(null);

  const [isTeacherUnlocked, setIsTeacherUnlocked] = useState(false);
  const [showTeacherCode, setShowTeacherCode] = useState(false);
  const [teacherCode, setTeacherCode] = useState('');
  const [teacherCodeError, setTeacherCodeError] = useState('');

  const activeGrade = curriculum[selectedGradeId] || Object.values(curriculum)[0] || initialCurriculum['grade-4'];
  const dueCards = useMemo(() => getDueReviewCards(reviewCards, curriculum), [reviewCards, curriculum]);

  // ── Firebase real-time sync ───────────────────────────────────────────────
  // On mount: fetch the curriculum from Firestore once (fast path), then keep
  // a live listener so any teacher change propagates to every open tab/device.
  useEffect(() => {
    if (!isFirebaseAvailable()) {
      // No Firebase config → fall back to the hardcoded initial curriculum
      setCurriculumStatus('local');
      return;
    }

    // Eagerly fetch directly from server to avoid offline/cache false negatives
    fetchCurriculum().then((result) => {
      if (result.status === 'ok') {
        setCurriculum(result.data);
        setCurriculumStatus('cloud');
      } else if (result.status === 'missing') {
        // Server confirmed curriculum/main does not exist yet → seed atomically via transaction
        seedCurriculumIfMissing(initialCurriculum).catch(() => {});
        setCurriculumStatus('cloud');
      } else {
        // Network/offline error: keep local state for display, NEVER overwrite Firestore!
        setCurriculumStatus('local');
      }
    });

    // Live listener
    const unsubscribe = subscribeToCurriculum((cloud) => {
      if (!isTeacherSaving.current) {
        setCurriculum(cloud);
        setCurriculumStatus('cloud');
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    try { localStorage.setItem('mes_german_completed_lessons', JSON.stringify(completedLessons)); } catch { /* Device storage may be disabled. */ }
  }, [completedLessons]);
  useEffect(() => {
    try { localStorage.setItem('mes_german_xp', String(userXp)); } catch { /* Device storage may be disabled. */ }
  }, [userXp]);
  useEffect(() => {
    try { localStorage.setItem('mes_german_review_cards', JSON.stringify(reviewCards)); } catch { /* Device storage may be disabled. */ }
  }, [reviewCards]);
  useEffect(() => {
    try { localStorage.setItem('mes_german_practice_days', JSON.stringify(practiceDays)); } catch { /* Device storage may be disabled. */ }
  }, [practiceDays]);
  useEffect(() => {
    if (activeGrade?.theme) {
      document.documentElement.style.setProperty('--active-theme-color', activeGrade.theme.primary);
      document.documentElement.style.setProperty('--active-theme-glow', activeGrade.theme.glow);
    }
  }, [activeGrade]);

  const markPracticeToday = () => {
    const today = localDateKey();
    setPracticeDays((days) => (days.includes(today) ? days : [...days, today].slice(-90)));
  };

  const startLesson = (lesson, step = 'learn') => {
    setActiveLesson(lesson);
    setCurrentView(step);
  };

  const handleQuizComplete = (lesson, result) => {
    const alreadyCompleted = completedLessons.includes(lesson.id);
    if (!alreadyCompleted) {
      setCompletedLessons((items) => (items.includes(lesson.id) ? items : [...items, lesson.id]));
      setUserXp((points) => points + result.xpEarned);
    }
    setReviewCards((current) => {
      const next = { ...current };
      (lesson.vocabulary || []).forEach((word, index) => {
        const freshCard = createNewReviewCard(lesson, word, index);
        if (!next[freshCard.id]) next[freshCard.id] = freshCard;
      });
      return next;
    });
    markPracticeToday();
    setCurrentView('map');
    setActiveLesson(null);
  };

  const handleReviewAnswer = (card, correct) => {
    setReviewCards((current) => ({ ...current, [card.id]: scheduleReviewResult(current[card.id] || card, correct) }));
    if (correct) setUserXp((points) => points + 5);
    markPracticeToday();
  };

  // Helper: persist curriculum update to Firestore (then allow the listener back)
  const persistCurriculum = useCallback((updatedCurriculum) => {
    if (isFirebaseAvailable()) {
      isTeacherSaving.current = true;
      saveCurriculum(updatedCurriculum).finally(() => {
        // Give the Firestore echo a moment to arrive before we re-enable the listener
        setTimeout(() => { isTeacherSaving.current = false; }, 2000);
      });
    }
  }, []);

  const handleAddLesson = useCallback((gradeId, lesson) => {
    setCurriculum((current) => {
      const updated = {
        ...current,
        [gradeId]: { ...current[gradeId], lessons: [...(current[gradeId]?.lessons || []), lesson] }
      };
      persistCurriculum(updated);
      return updated;
    });
  }, [persistCurriculum]);

  const handleDeleteLesson = useCallback((gradeId, lessonId) => {
    setCurriculum((current) => {
      const updated = {
        ...current,
        [gradeId]: { ...current[gradeId], lessons: current[gradeId].lessons.filter((lesson) => lesson.id !== lessonId) }
      };
      persistCurriculum(updated);
      return updated;
    });
    setCompletedLessons((items) => items.filter((id) => id !== lessonId));
    setReviewCards((cards) => Object.fromEntries(Object.entries(cards).filter(([, card]) => card.lessonId !== lessonId)));
  }, [persistCurriculum]);

  const openTeacherSpace = () => {
    if (isTeacherUnlocked) {
      setCurrentView('admin');
      return;
    }
    setTeacherCode('');
    setTeacherCodeError('');
    setShowTeacherCode(true);
  };

  const submitTeacherCode = (event) => {
    event.preventDefault();
    if (teacherCode === TEACHER_ACCESS_CODE) {
      setIsTeacherUnlocked(true);
      setShowTeacherCode(false);
      setCurrentView('admin');
    } else {
      setTeacherCodeError('That code does not match. Please try again.');
      setTeacherCode('');
    }
  };

  const activeNav = currentView === 'admin' ? 'teacher' : 'learn';
  const practiceDaysThisWeek = practiceDays.filter((dateKey) => {
    const [year, month, day] = dateKey.split('-').map(Number);
    const practicedAt = new Date(year, month - 1, day);
    const ageInDays = Math.floor((new Date(new Date().toDateString()) - practicedAt) / 86400000);
    return ageInDays >= 0 && ageInDays < 7;
  }).length;

  return (
    <div className="app-shell">
      <header className="app-header">
        <a className="brand-lockup" href="#home" onClick={(event) => { event.preventDefault(); setCurrentView('map'); }} aria-label="MES German Club home">
          <span className="brand-mark" aria-hidden="true"><span>DE</span></span>
          <span className="brand-copy"><strong>MES German Club</strong><small>Deutsch entdecken</small></span>
        </a>

        <nav className="primary-nav" aria-label="Main navigation">
          <button className={activeNav === 'learn' ? 'nav-link active' : 'nav-link'} onClick={() => setCurrentView('map')}>My learning</button>
          <button className={activeNav === 'teacher' ? 'nav-link active' : 'nav-link'} onClick={openTeacherSpace}>Teacher space</button>
        </nav>

        <div className="header-stats">
          <div className="header-stat xp-stat"><span aria-hidden="true">✦</span><strong>{userXp}</strong><small>XP</small></div>
          <div className="header-stat week-stat"><span aria-hidden="true">▦</span><strong>{practiceDaysThisWeek}</strong><small>days this week</small></div>
        </div>
      </header>

      <main className="app-main">
        {currentView === 'map' && (
          <StudentMap
            activeGrade={activeGrade}
            grades={Object.values(curriculum)}
            selectedGradeId={selectedGradeId}
            onSelectGrade={setSelectedGradeId}
            completedLessons={completedLessons}
            onStartLesson={startLesson}
            userXp={userXp}
            dueCount={dueCards.length}
            onStartReview={() => setCurrentView('review')}
            practiceDaysThisWeek={practiceDaysThisWeek}
          />
        )}

        {currentView === 'learn' && activeLesson && (
          <LessonView key={activeLesson.id} lesson={activeLesson} activeGrade={activeGrade} onBack={() => setCurrentView('map')} onNextStep={setCurrentView} />
        )}

        {currentView === 'games' && activeLesson && (
          <InteractiveGames lesson={activeLesson} activeGrade={activeGrade} onBack={() => setCurrentView('map')} onNextStep={setCurrentView} />
        )}

        {currentView === 'quiz' && activeLesson && (
          <QuizView key={activeLesson.id} lesson={activeLesson} activeGrade={activeGrade} isLessonCompleted={completedLessons.includes(activeLesson.id)} onBack={() => setCurrentView('map')} onComplete={handleQuizComplete} />
        )}

        {currentView === 'review' && (
          <ReviewView dueCards={dueCards} onBack={() => setCurrentView('map')} onAnswer={handleReviewAnswer} />
        )}

        {currentView === 'admin' && (
          <AdminDashboard curriculum={curriculum} onAddLesson={handleAddLesson} onDeleteLesson={handleDeleteLesson} onBack={() => setCurrentView('map')} />
        )}
      </main>

      <footer className="app-footer">
        <span>
          {curriculumStatus === 'cloud'
            ? '☁ Lessons synced — changes appear for everyone.'
            : curriculumStatus === 'loading'
              ? '⟳ Loading lessons…'
              : 'Progress is saved on this device.'}
        </span>
        <span>© {new Date().getFullYear()} RIJO MATHEW THARAKAN</span>
        <span>Small steps, große Fortschritte.</span>
      </footer>

      {showTeacherCode && (
        <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowTeacherCode(false); }}>
          <form className="adult-check-card" onSubmit={submitTeacherCode} role="dialog" aria-modal="true" aria-labelledby="adult-check-title">
            <span className="dialog-illustration" aria-hidden="true">🧑‍🏫</span>
            <h2 id="adult-check-title">Teacher code</h2>
            <p>Enter the classroom code to open lesson tools.</p>
            <label className="field-label" htmlFor="teacher-code">Access code</label>
            <input id="teacher-code" className="text-field adult-answer" type="password" value={teacherCode} onChange={(event) => setTeacherCode(event.target.value)} autoFocus />
            {teacherCodeError && <p className="field-error" role="alert">{teacherCodeError}</p>}
            <p className="fine-print">This browser-only code helps prevent accidental switching. It is not account security.</p>
            <div className="dialog-actions">
              <button type="button" className="button button-quiet" onClick={() => setShowTeacherCode(false)}>Cancel</button>
              <button type="submit" className="button button-primary">Continue</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
