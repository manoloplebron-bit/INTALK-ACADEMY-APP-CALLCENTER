import React, { useState, useEffect } from 'react';
import { CURRICULUM, Unit, Lesson, QuizQuestion } from '../data/curriculum';
import { LESSON_CHECKS } from '../data/lessonChecks';
import { CourseProgress } from '../types';
import { supabase } from '../lib/supabase';
import LessonContent from '../lib/LessonContent';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  Lock,
  HelpCircle,
  BookOpen,
  Sparkles,
  Check,
  AlertCircle,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Quote as QuoteIcon,
  Circle,
  Languages,
  Speech,
  Volume2,
  Shuffle,
  Star,
  ListChecks,
  RefreshCw,
} from 'lucide-react';

interface CurriculumViewProps {
  studentId: string;
  completedProgress: CourseProgress[];
  onProgressUpdated: (newProgress: CourseProgress) => void;
  activeUnitId?: string;
  specialty?: string;
  onShowToast?: (title: string, message: string, type?: 'success' | 'info' | 'warning') => void;
}

const REINFORCEMENT_POOL: QuizQuestion[] = [
  {
    id: "r-deescalate",
    question: "When dealing with an extremely frustrated customer, what is the best strategy to de-escalate?",
    options: [
      "Yell back to assert authority and control over the call.",
      "Use the 'Feel-Felt-Found' technique to show empathy, actively listen, and offer a clear resolution.",
      "Immediately transfer the call to a supervisor without checking any account details.",
      "Put the customer on silent hold for 5 minutes hoping they will calm down."
    ],
    correctAnswer: 1,
    explanation: "The 'Feel-Felt-Found' technique paired with active listening and clear, structured problem-solving is the gold standard for customer de-escalation."
  },
  {
    id: "r-hold",
    question: "What is the correct protocol for placing a customer on a temporary hold?",
    options: [
      "Just put them on silent hold without saying anything so they don't get distracted.",
      "Ask for permission, state the reason for hold, set a time expectation (under 2 mins), and thank them when returning.",
      "Ask them to hang up and call back in ten minutes when you are ready.",
      "Say 'Hold on a sec' and immediately press the hold button."
    ],
    correctAnswer: 1,
    explanation: "Professional hold procedures require securing the customer's permission, setting clear expectations, keeping it under two minutes, and thanking them for their patience on return."
  },
  {
    id: "r-security",
    question: "To ensure compliance with security and privacy regulations, what must a CSR do before discussing account billing details?",
    options: [
      "Ask for the customer's favorite color.",
      "Trust their voice and skip any verification to provide faster service.",
      "Verify the security PIN or pre-configured security questions to authenticate the caller's identity.",
      "Only verify the account status if they seem suspicious."
    ],
    correctAnswer: 2,
    explanation: "CSRs must strictly verify the customer's identity via PIN or security questions before discussing any sensitive billing or private account details."
  },
  {
    id: "r-fcr",
    question: "What does 'First Call Resolution (FCR)' mean in the BPO industry, and why is it highly valued?",
    options: [
      "Resolving the customer's problem during their very first interaction, which boosts CSAT and lowers operating costs.",
      "Ensuring the customer hangs up within the first 60 seconds of the call regardless of resolution.",
      "Only accepting calls from new customers who have never called before.",
      "Transferring the customer to the specialized tier-2 team immediately."
    ],
    correctAnswer: 0,
    explanation: "First Call Resolution (FCR) is solving the customer's issue during their initial call, preventing repeat calls, which directly increases Customer Satisfaction (CSAT) and operational efficiency."
  },
  {
    id: "r-empathy",
    question: "Which of the following is considered a positive 'Empathy Statement' to use when a customer explains a difficult situation?",
    options: [
      "'That is not our fault, our policy is very clear on this.'",
      "'I completely understand how frustrating that must be, and I am here to help you get this resolved.'",
      "'You should have read the terms of service before buying the product.'",
      "'Please hold while I find someone who cares.'"
    ],
    correctAnswer: 1,
    explanation: "High-empathy statements validate the customer's feelings and reassure them that the agent is taking personal ownership of the resolution."
  },
  {
    id: "r-reflective",
    question: "What is the main purpose of 'reflective listening' in customer service?",
    options: [
      "Paraphrasing the customer's concern back to them to confirm mutual understanding and show they are heard.",
      "Mimicking the customer's tone of voice and emotional state.",
      "Writing down every word they say to read it back at the end of the call.",
      "Repeating 'yes' or 'uh-huh' every three seconds."
    ],
    correctAnswer: 0,
    explanation: "Reflective listening involves paraphrasing the customer's issue in your own words to verify you understand their problem and to build reassurance."
  },
  {
    id: "r-unknown",
    question: "What should an agent do if they do not know the answer to a highly technical question?",
    options: [
      "Make up an answer on the spot so they don't look unprofessional.",
      "Honestly explain that they want to ensure accuracy, place the customer on hold to consult the resource database, and return with verified info.",
      "Tell the customer to search on Google.",
      "Silently disconnect the call and hope they get routed to someone else."
    ],
    correctAnswer: 1,
    explanation: "Professional honesty combined with a structured hold to search the knowledge base is the best way to maintain trust and accuracy."
  }
];


// Cached English voice for TTS (voices load asynchronously in some browsers)
let cachedVoice: SpeechSynthesisVoice | null = null;
function loadVoice() {
  try {
    const synth = window.speechSynthesis;
    if (!synth) return;
    const pick = () => {
      const vs = synth.getVoices();
      cachedVoice = vs.find(v => /en[-_]US/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null;
    };
    pick();
    synth.onvoiceschanged = pick;
  } catch { /* ignore */ }
}

export default function CurriculumView({
  studentId,
  completedProgress,
  onProgressUpdated,
  activeUnitId,
  specialty,
  onShowToast
}: CurriculumViewProps) {
  const [selectedUnit, setSelectedUnit] = useState<Unit>(
    CURRICULUM.find(u => u.id === activeUnitId) || CURRICULUM[0]
  );
  // Which lesson index is open; -1 means the Unit Review Quiz screen
  const [activeLessonIdx, setActiveLessonIdx] = useState<number>(0);
  const [lessonTab, setLessonTab] = useState<'content' | 'vocab' | 'pron'>('content');
  const [flashMode, setFlashMode] = useState(false);
  const [flashIdx, setFlashIdx] = useState(0);
  const [flashFlipped, setFlashFlipped] = useState(false);
  const [flashOrder, setFlashOrder] = useState<number[]>([]);
  // formative mini-check state
  const [checkAnswers, setCheckAnswers] = useState<Record<string, number>>({});
  const [checkSubmitted, setCheckSubmitted] = useState(false);

  // Locally-tracked "read" lessons for per-lesson progress feel
  const [readLessons, setReadLessons] = useState<Record<string, boolean>>({});

  // Quiz states (Unit Review Quiz)
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [, setIsLoading] = useState(false);
  const [dbError, setDbError] = useState('');
  const [passedSuccess, setPassedSuccess] = useState(false);

  // Reinforcement Quiz states
  const [showReinforcementQuiz, setShowReinforcementQuiz] = useState(false);
  const [reinforcementQuestions, setReinforcementQuestions] = useState<QuizQuestion[]>([]);
  const [reinforcementAnswers, setReinforcementAnswers] = useState<Record<string, number>>({});
  const [reinforcementSubmitted, setReinforcementSubmitted] = useState(false);
  const [reinforcementError, setReinforcementError] = useState('');
  const [reinforcementCompleted, setReinforcementCompleted] = useState(false);

  const readStorageKey = `lessons_read_${studentId}`;

  useEffect(() => {
    try {
      const raw = localStorage.getItem(readStorageKey);
      if (raw) setReadLessons(JSON.parse(raw));
    } catch { /* ignore */ }
  }, [readStorageKey]);

  const persistRead = (next: Record<string, boolean>) => {
    setReadLessons(next);
    try { localStorage.setItem(readStorageKey, JSON.stringify(next)); } catch { /* ignore */ }
  };

  // Click-to-hear pronunciation via the browser Web Speech API
  useEffect(() => { loadVoice(); }, []);
  const speak = (text: string) => {
    try {
      const synth = window.speechSynthesis;
      if (!synth) return;
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = 0.9;
      if (cachedVoice) u.voice = cachedVoice;
      synth.speak(u);
    } catch { /* speech not supported */ }
  };

  // Sync the open unit when a deep-link (activeUnitId) arrives from the dashboard/URL
  useEffect(() => {
    if (activeUnitId) {
      const u = CURRICULUM.find(x => x.id === activeUnitId);
      if (u && u.id !== selectedUnit.id) { setSelectedUnit(u); setActiveLessonIdx(0); setLessonTab('content'); }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeUnitId]);

  // Recommended unit based on the student's specialty
  const recommendedUnit = (() => {
    const sp = (specialty || '').toLowerCase();
    if (sp.includes('tech')) return 6;
    if (sp.includes('sales')) return 5;
    if (sp.includes('collection') || sp.includes('billing')) return 4;
    return 3; // General Customer Service
  })();

  const reviewQuiz = selectedUnit.reviewQuiz;
  const activeLesson: Lesson | null = activeLessonIdx >= 0 ? selectedUnit.lessons[activeLessonIdx] : null;

  const handleSelectUnit = (unit: Unit) => {
    setSelectedUnit(unit);
    setActiveLessonIdx(0);
    setLessonTab('content');
    setQuizSubmitted(false);
    setSelectedAnswers({});
    setPassedSuccess(false);
    setDbError('');
  };

  const markRead = (lesson: Lesson) => {
    const key = `${selectedUnit.id}::${lesson.id}`;
    persistRead({ ...readLessons, [key]: true });
    // Best-effort remote sync (degrades silently if table/RLS is absent)
    if (supabase && studentId) {
      supabase.from('lesson_reads')
        .upsert({ student_id: studentId, unit_id: selectedUnit.id, lesson_id: lesson.id, read_at: new Date().toISOString() }, { onConflict: 'student_id,lesson_id' })
        .then(undefined, () => { /* ignore */ });
    }
  };

  const isLessonRead = (lesson: Lesson) =>
    !!readLessons[`${selectedUnit.id}::${lesson.id}`];

  const readCountInUnit = selectedUnit.lessons.filter(isLessonRead).length;

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    if (quizSubmitted) return;
    setSelectedAnswers({ ...selectedAnswers, [questionId]: optionIndex });
  };

  const handleResetQuiz = () => {
    setQuizSubmitted(false);
    setSelectedAnswers({});
    setPassedSuccess(false);
    setDbError('');
  };

  const goToLesson = (idx: number) => {
    setActiveLessonIdx(idx);
    setLessonTab('content');
    setFlashMode(false); setFlashIdx(0); setFlashFlipped(false);
    setCheckAnswers({}); setCheckSubmitted(false);
    setQuizSubmitted(false);
    setSelectedAnswers({});
    setPassedSuccess(false);
    setDbError('');
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const evaluateAndSaveProgress = async () => {
    setDbError('');
    const totalQuestions = reviewQuiz.length;
    const answeredCount = Object.keys(selectedAnswers).length;

    if (answeredCount < totalQuestions) {
      setDbError('Please answer all questions before submitting your unit review.');
      return;
    }

    setQuizSubmitted(true);

    let correctCount = 0;
    reviewQuiz.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctAnswer) correctCount++;
    });

    const quizScore = Math.round((correctCount / totalQuestions) * 100);

    if (quizScore < 100) {
      setPassedSuccess(false);
      setDbError('LMS Requirement: Score 100% correct answers to mark this Unit as Completed. Review the lessons and try again!');
      return;
    }

    setPassedSuccess(true);
    setIsLoading(true);

    const shuffled = [...REINFORCEMENT_POOL].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, 3);
    setReinforcementQuestions(selected);
    setReinforcementAnswers({});
    setReinforcementSubmitted(false);
    setReinforcementError('');
    setReinforcementCompleted(false);
    setShowReinforcementQuiz(true);

    const completedAtStr = new Date().toISOString();
    const newProgressItem: CourseProgress = {
      student_id: studentId,
      unit_id: selectedUnit.id,
      quiz_score: quizScore,
      completed_at: completedAtStr
    };

    const saveProgressLocally = () => {
      try {
        const localData = localStorage.getItem(`course_progress_${studentId}`) || '[]';
        const progressList: CourseProgress[] = JSON.parse(localData);
        const filtered = progressList.filter(p => p.unit_id !== selectedUnit.id);
        filtered.push(newProgressItem);
        localStorage.setItem(`course_progress_${studentId}`, JSON.stringify(filtered));
      } catch (localErr) {
        console.error('Storage write error:', localErr);
      }
      onProgressUpdated(newProgressItem);
    };

    if (supabase) {
      try {
        const { error } = await supabase.from('course_progress').upsert({
          student_id: studentId,
          unit_id: selectedUnit.id,
          quiz_score: quizScore,
          completed_at: completedAtStr
        }, { onConflict: 'student_id,unit_id' });
        if (error) throw error;
        onProgressUpdated(newProgressItem);
      } catch (supabaseError: any) {
        console.warn('Supabase Progress Write Warning, falling back locally:', supabaseError);
        saveProgressLocally();
      }
    } else {
      saveProgressLocally();
    }
    setIsLoading(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fade-in">

      {/* Left Column: Units list */}
      <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
        <h3 className="text-sm font-extrabold text-slate-400 uppercase tracking-widest px-2 mb-2">Learning Units</h3>

        <div className="space-y-2">
          {CURRICULUM.map((unit, index) => {
            const progress = completedProgress.find(p => p.unit_id === unit.id);
            const isCompleted = !!progress;
            const isSelected = selectedUnit.id === unit.id;
            const isLocked = index > 0 && !completedProgress.some(p => p.unit_id === CURRICULUM[index - 1].id);

            return (
              <button
                key={unit.id}
                onClick={() => !isLocked && handleSelectUnit(unit)}
                disabled={isLocked}
                className={`w-full text-left p-3.5 rounded-xl border flex items-center justify-between transition-all select-none ${
                  isLocked
                    ? 'bg-slate-50 dark:bg-slate-950/40 border-slate-100 dark:border-slate-800 opacity-55 cursor-not-allowed'
                    : isSelected
                      ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-300 dark:border-indigo-700 text-indigo-900 dark:text-indigo-200 shadow-xs'
                      : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:border-indigo-300 text-slate-700 dark:text-slate-300 cursor-pointer'
                }`}
              >
                <div className="flex items-center gap-3">
                  {isCompleted ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                  ) : isLocked ? (
                    <Lock className="w-5 h-5 text-slate-400 shrink-0" />
                  ) : (
                    <div className="w-5 h-5 rounded-full border-2 border-indigo-400/30 flex items-center justify-center shrink-0" />
                  )}
                  <div>
                    <span className="text-[9px] font-bold uppercase tracking-wider block text-slate-400 font-mono">
                      UNIT {unit.number} • {unit.lessons.length} LESSONS
                    </span>
                    <span className="text-xs font-bold leading-tight block mt-0.5">
                      {unit.title}
                    </span>
                    {unit.number === recommendedUnit && (
                      <span className="inline-flex items-center gap-1 mt-1 text-[8px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 px-1.5 py-0.5 rounded">
                        <Star className="w-2.5 h-2.5" /> For your specialty
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Column: Unit + lesson content */}
      <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">

        {/* Unit header */}
        <div className="bg-slate-900 dark:bg-slate-950 text-white p-6 border-b border-slate-800">
          <span className="text-[10px] text-indigo-400 uppercase tracking-widest font-extrabold font-mono block">
            UNIT {selectedUnit.number} • {readCountInUnit}/{selectedUnit.lessons.length} LESSONS READ
          </span>
          <h2 className="text-lg font-black mt-1 leading-tight text-white">
            {selectedUnit.title}
          </h2>
          <p className="text-xs text-slate-400 mt-1">{selectedUnit.description}</p>
          {/* progress bar */}
          <div className="mt-3 h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all"
              style={{ width: `${Math.round((readCountInUnit / selectedUnit.lessons.length) * 100)}%` }}
            />
          </div>
        </div>

        {/* Lesson selector chips */}
        <div className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 flex gap-2 overflow-x-auto p-3 shrink-0">
          {selectedUnit.lessons.map((lesson, idx) => {
            const isActive = activeLessonIdx === idx;
            const read = isLessonRead(lesson);
            return (
              <button
                key={lesson.id}
                onClick={() => goToLesson(idx)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-[11px] font-bold whitespace-nowrap border transition-all cursor-pointer select-none ${
                  isActive
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-300'
                }`}
                title={lesson.title}
              >
                {read
                  ? <CheckCircle2 className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-emerald-500'}`} />
                  : <Circle className={`w-3.5 h-3.5 ${isActive ? 'text-white/70' : 'text-slate-300'}`} />}
                Lesson {lesson.number}
              </button>
            );
          })}
          <button
            onClick={() => goToLesson(-1)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-[11px] font-bold whitespace-nowrap border transition-all cursor-pointer select-none ml-auto ${
              activeLessonIdx === -1
                ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm'
                : 'bg-white dark:bg-slate-800 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 hover:border-emerald-400'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            Unit Review Quiz
          </button>
        </div>

        {/* Content area */}
        <div className="p-6 sm:p-8 min-h-[420px]">

          {/* LESSON VIEW */}
          {activeLesson && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-indigo-500">
                  Lesson {activeLesson.number} of {selectedUnit.lessons.length}
                </span>
                <h3 className="text-xl font-black text-slate-900 dark:text-white leading-tight mt-1">
                  {activeLesson.title}
                </h3>
                {activeLesson.subtitle && (
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400 mt-1">{activeLesson.subtitle}</p>
                )}
              </div>

              {activeLesson.quote && (
                <div className="flex gap-3 bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/40 rounded-xl p-4">
                  <QuoteIcon className="w-5 h-5 text-indigo-400 shrink-0" />
                  <p className="text-xs italic font-semibold text-indigo-900 dark:text-indigo-200 leading-relaxed">
                    {activeLesson.quote}
                  </p>
                </div>
              )}

              {activeLesson.objectives.length > 0 && (
                <div className="bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
                  <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-500" /> Learning Objectives
                  </h4>
                  <ul className="space-y-2">
                    {activeLesson.objectives.map((obj, i) => (
                      <li key={i} className="flex gap-2.5 text-xs text-slate-700 dark:text-slate-300 items-start">
                        <div className="w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-950 border border-indigo-200 dark:border-indigo-900 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0 font-bold text-[10px]">
                          {i + 1}
                        </div>
                        <span className="font-semibold leading-relaxed">{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Module sub-tabs */}
              <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
                <div className="flex gap-2 mb-4">
                  {[
                    { id: 'content', label: 'Lesson', icon: BookOpen },
                    { id: 'vocab', label: `Vocabulary (${activeLesson.vocabulary.length})`, icon: Languages },
                    { id: 'pron', label: 'Pronunciation', icon: Speech },
                  ].map((t) => {
                    const TIcon = t.icon;
                    const on = lessonTab === (t.id as any);
                    return (
                      <button
                        key={t.id}
                        onClick={() => setLessonTab(t.id as any)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[11px] font-bold border transition-all cursor-pointer select-none ${
                          on
                            ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                            : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-300'
                        }`}
                      >
                        <TIcon className="w-3.5 h-3.5" /> {t.label}
                      </button>
                    );
                  })}
                </div>

                {lessonTab === 'content' && (
                  <div className="animate-fade-in"><LessonContent content={activeLesson.content} /></div>
                )}

                {lessonTab === 'vocab' && (() => {
                  const order = flashOrder.length ? flashOrder : activeLesson.vocabulary.map((_, i) => i);
                  const fc = activeLesson.vocabulary[order[flashIdx % order.length]];
                  return (
                  <div className="animate-fade-in">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">{activeLesson.vocabulary.length} terms</span>
                      <div className="flex gap-1.5">
                        <button onClick={() => setFlashMode(false)} aria-label="Card list view"
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${!flashMode ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700'}`}>
                          <ListChecks className="w-3 h-3" /> Cards
                        </button>
                        <button onClick={() => { setFlashMode(true); setFlashIdx(0); setFlashFlipped(false); setFlashOrder(activeLesson.vocabulary.map((_, i) => i)); }} aria-label="Flashcard practice"
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${flashMode ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700'}`}>
                          <Star className="w-3 h-3" /> Flashcards
                        </button>
                      </div>
                    </div>

                    {flashMode ? (
                      <div className="flex flex-col items-center gap-4">
                        <button
                          onClick={() => setFlashFlipped(v => !v)}
                          className="w-full max-w-md min-h-[180px] rounded-2xl border-2 border-indigo-200 dark:border-indigo-900 bg-gradient-to-br from-indigo-50 to-white dark:from-indigo-950/30 dark:to-slate-900 p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:shadow-md transition-all active:scale-[0.99]"
                          aria-label="Flip flashcard"
                        >
                          {!flashFlipped ? (
                            <>
                              <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400 mb-2">Term</span>
                              <span className="text-2xl font-black text-slate-900 dark:text-white">{fc.english}</span>
                              <span className="mt-3 inline-flex items-center gap-1 text-[10px] text-slate-400 font-bold"><RefreshCw className="w-3 h-3" /> Tap to reveal definition</span>
                            </>
                          ) : (
                            <>
                              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500 mb-2">Definition</span>
                              <span className="text-sm font-bold text-slate-700 dark:text-slate-200 leading-relaxed">{fc.definition}</span>
                              {fc.example && <span className="text-[11px] text-slate-400 italic mt-3">"{fc.example}"</span>}
                            </>
                          )}
                        </button>
                        <div className="flex items-center gap-2">
                          <button onClick={() => { setFlashIdx(v => (v - 1 + order.length) % order.length); setFlashFlipped(false); }} aria-label="Previous card"
                            className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 cursor-pointer"><ChevronLeft className="w-4 h-4" /></button>
                          <button onClick={() => speak(fc.english)} aria-label={`Hear ${fc.english}`}
                            className="p-2 rounded-lg bg-fuchsia-50 dark:bg-fuchsia-950/40 text-fuchsia-500 hover:bg-fuchsia-100 cursor-pointer"><Volume2 className="w-4 h-4" /></button>
                          <span className="text-xs font-black text-slate-500 tabular-nums w-14 text-center">{(flashIdx % order.length) + 1} / {order.length}</span>
                          <button onClick={() => { setFlashOrder([...order].sort(() => Math.random() - 0.5)); setFlashIdx(0); setFlashFlipped(false); }} aria-label="Shuffle cards"
                            className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 cursor-pointer"><Shuffle className="w-4 h-4" /></button>
                          <button onClick={() => { setFlashIdx(v => (v + 1) % order.length); setFlashFlipped(false); }} aria-label="Next card"
                            className="p-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"><ChevronRight className="w-4 h-4" /></button>
                        </div>
                      </div>
                    ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {activeLesson.vocabulary.map((v, i) => (
                      <div key={i} className="group border border-slate-200 dark:border-slate-800 rounded-xl p-4 bg-white dark:bg-slate-900/40 hover:border-indigo-300 hover:shadow-sm transition-all">
                        <div className="flex items-center gap-2 mb-1.5">
                          <button
                            type="button"
                            onClick={() => speak(v.english)}
                            aria-label={`Hear ${v.english}`}
                            title={`Hear "${v.english}"`}
                            className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-100 dark:border-indigo-900 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0 hover:bg-indigo-100 dark:hover:bg-indigo-900 active:scale-90 transition-all cursor-pointer"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                          <h4 className="text-sm font-black text-slate-900 dark:text-white leading-tight">{v.english}</h4>
                          <span className="ml-auto text-[8px] font-black uppercase tracking-wider text-slate-300 dark:text-slate-600">Tap to hear</span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold leading-relaxed">{v.definition}</p>
                        {v.example && (
                          <p className="text-[11px] text-slate-400 italic mt-2 border-l-2 border-indigo-200 dark:border-indigo-900 pl-2">"{v.example}"</p>
                        )}
                      </div>
                    ))}
                    </div>
                    )}
                  </div>
                  );
                })()}

                {lessonTab === 'pron' && (
                  <div className="space-y-3 animate-fade-in">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold">
                      Spanish speakers often shift the stress or drop final sounds. Practice each word slowly, then at natural speed. <strong>CAPITALS</strong> mark the stressed syllable.
                    </p>
                    {activeLesson.pronunciationTips.length === 0 ? (
                      <div className="p-6 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-xl text-center">
                        <Speech className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                        <p className="text-xs text-slate-400 font-semibold">Read the vocabulary aloud, keeping a clear, steady pace.</p>
                      </div>
                    ) : activeLesson.pronunciationTips.map((tip, i) => (
                      <div key={i} className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-[150px]">
                          <button
                            type="button"
                            onClick={() => speak(tip.word)}
                            aria-label={`Hear ${tip.word}`}
                            title={`Hear "${tip.word}"`}
                            className="w-8 h-8 rounded-lg bg-fuchsia-50 dark:bg-fuchsia-950/40 border border-fuchsia-100 dark:border-fuchsia-900 flex items-center justify-center text-fuchsia-500 shrink-0 hover:bg-fuchsia-100 dark:hover:bg-fuchsia-900 active:scale-90 transition-all cursor-pointer"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                          <div>
                            <span className="text-sm font-black text-slate-900 dark:text-white block leading-tight">{tip.word}</span>
                            {tip.tip && <span className="text-[10px] text-slate-400 font-semibold">{tip.tip}</span>}
                          </div>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          <div className="bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-300 border border-rose-100 dark:border-rose-900/40 rounded-lg px-3 py-1.5 text-center">
                            <span className="text-[9px] uppercase tracking-wider font-black block text-rose-400">Avoid</span>
                            <span className="text-xs font-bold font-mono">{tip.error}</span>
                          </div>
                          <div className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-300 border border-emerald-100 dark:border-emerald-900/40 rounded-lg px-3 py-1.5 text-center">
                            <span className="text-[9px] uppercase tracking-wider font-black block text-emerald-500">Say</span>
                            <span className="text-xs font-bold font-mono">{tip.correct}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Formative mini-check (auto-generated from lesson vocabulary) */}
              {(() => {
                const checks = LESSON_CHECKS[activeLesson.id] || [];
                if (checks.length === 0) return null;
                return (
                  <div className="border-t border-slate-100 dark:border-slate-800 pt-5">
                    <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider mb-1 flex items-center gap-2">
                      <ListChecks className="w-4 h-4 text-emerald-500" /> Quick Check
                    </h4>
                    <p className="text-[11px] text-slate-400 font-semibold mb-3">Two quick questions to check what you just read. This does not affect your unit progress.</p>
                    <div className="space-y-4">
                      {checks.map((q, qi) => {
                        const sel = checkAnswers[q.id];
                        return (
                          <div key={q.id} className="space-y-2">
                            <p className="text-xs font-black text-slate-800 dark:text-slate-200"><span className="text-emerald-500">{qi + 1}.</span> {q.question}</p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {q.options.map((opt, oi) => {
                                const isSel = sel === oi;
                                const showRight = checkSubmitted && oi === q.correctAnswer;
                                const showWrong = checkSubmitted && isSel && oi !== q.correctAnswer;
                                return (
                                  <button key={oi} type="button" disabled={checkSubmitted}
                                    onClick={() => setCheckAnswers({ ...checkAnswers, [q.id]: oi })}
                                    className={`text-left px-3 py-2 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                                      showRight ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-400 text-emerald-900 dark:text-emerald-200'
                                      : showWrong ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-400 text-rose-900 dark:text-rose-200'
                                      : isSel ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-500 text-indigo-900 dark:text-indigo-200'
                                      : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-indigo-300'}`}>
                                    {opt}
                                  </button>
                                );
                              })}
                            </div>
                            {checkSubmitted && (
                              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold pl-1">{q.explanation}</p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                    <div className="mt-3">
                      {!checkSubmitted ? (
                        <button
                          onClick={() => setCheckSubmitted(true)}
                          disabled={Object.keys(checkAnswers).length < checks.length}
                          className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold px-4 py-2 rounded-lg text-[11px] cursor-pointer transition-all">
                          Check answers
                        </button>
                      ) : (
                        <button
                          onClick={() => { setCheckSubmitted(false); setCheckAnswers({}); }}
                          className="inline-flex items-center gap-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold px-3 py-2 rounded-lg text-[11px] cursor-pointer transition-all">
                          <RotateCcw className="w-3 h-3" /> Reset
                        </button>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* Lesson footer: mark read + navigation */}
              <div className="border-t border-slate-100 dark:border-slate-800 pt-5 flex flex-wrap items-center justify-between gap-3">
                <button
                  onClick={() => markRead(activeLesson)}
                  disabled={isLessonRead(activeLesson)}
                  aria-label={isLessonRead(activeLesson) ? 'Lesson completed' : 'Mark lesson as read'}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold transition-all select-none ${
                    isLessonRead(activeLesson)
                      ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900 cursor-default'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer shadow-sm active:scale-[0.98]'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {isLessonRead(activeLesson) ? 'Lesson Completed' : 'Mark Lesson as Read'}
                </button>

                <div className="flex gap-2">
                  <button
                    onClick={() => goToLesson(activeLessonIdx - 1)}
                    disabled={activeLessonIdx <= 0}
                    className="inline-flex items-center gap-1 px-3 py-2.5 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  >
                    <ChevronLeft className="w-4 h-4" /> Previous
                  </button>
                  {activeLessonIdx < selectedUnit.lessons.length - 1 ? (
                    <button
                      onClick={() => goToLesson(activeLessonIdx + 1)}
                      className="inline-flex items-center gap-1 px-3 py-2.5 rounded-lg text-xs font-bold bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:opacity-90 transition-all"
                    >
                      Next <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      onClick={() => goToLesson(-1)}
                      className="inline-flex items-center gap-1 px-3 py-2.5 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-500 transition-all"
                    >
                      Go to Review Quiz <ChevronRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* UNIT REVIEW QUIZ VIEW */}
          {activeLessonIdx === -1 && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
                <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">
                  Unit {selectedUnit.number} Review Quiz
                </h3>
                <span className="text-[10px] text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-2.5 py-1 rounded-full font-bold uppercase tracking-wider font-mono">100% to Complete Unit</span>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">
                Answer every question correctly to mark <strong>Unit {selectedUnit.number}</strong> as completed and unlock the next unit.
              </p>

              {dbError && (
                <div className="p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 rounded-lg text-amber-700 dark:text-amber-400 text-xs flex gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{dbError}</span>
                </div>
              )}

              <div className="space-y-6">
                {reviewQuiz.map((q, qIndex) => {
                  const selectedOpt = selectedAnswers[q.id];
                  const isCorrect = selectedOpt === q.correctAnswer;
                  return (
                    <div key={q.id} className="space-y-3">
                      <h4 className="text-xs font-black text-slate-800 dark:text-slate-200 flex gap-2">
                        <span>{qIndex + 1}.</span>
                        <span>{q.question}</span>
                      </h4>
                      <div className="grid grid-cols-1 gap-2.5 pl-4">
                        {q.options.map((option, optIndex) => {
                          const isSelected = selectedOpt === optIndex;
                          const showCorrect = quizSubmitted && optIndex === q.correctAnswer;
                          const showIncorrect = quizSubmitted && isSelected && !isCorrect;
                          return (
                            <button
                              key={optIndex}
                              type="button"
                              onClick={() => handleSelectOption(q.id, optIndex)}
                              disabled={quizSubmitted}
                              className={`w-full text-left px-4 py-2.5 rounded-lg text-xs font-bold transition-all border flex items-center justify-between cursor-pointer select-none ${
                                showCorrect
                                  ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-400 text-emerald-950 dark:text-emerald-200 font-black'
                                  : showIncorrect
                                    ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-400 text-rose-950 dark:text-rose-200 font-black'
                                    : isSelected
                                      ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-500 text-indigo-950 dark:text-indigo-200'
                                      : 'bg-slate-50 dark:bg-slate-800/40 hover:bg-slate-100 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              <span>{option}</span>
                              {showCorrect && <Check className="w-4 h-4 text-emerald-600 shrink-0 ml-2" />}
                            </button>
                          );
                        })}
                      </div>
                      {quizSubmitted && (
                        <div className="bg-slate-50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800 rounded-lg p-3 text-xs pl-8 relative">
                          <Sparkles className="w-4 h-4 text-indigo-500 absolute left-3 top-3" />
                          <span className="font-extrabold text-slate-900 dark:text-slate-200">Explanation:</span>
                          <p className="text-slate-500 dark:text-slate-400 font-semibold mt-1 leading-relaxed">{q.explanation}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800 pt-6 flex items-center justify-between gap-4">
                {!quizSubmitted ? (
                  <button
                    onClick={evaluateAndSaveProgress}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-2.5 rounded-lg text-xs cursor-pointer shadow-sm active:scale-[0.98] transition-all"
                  >
                    Submit Unit Review
                  </button>
                ) : (
                  <button
                    onClick={handleResetQuiz}
                    className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold px-4 py-2.5 rounded-lg text-xs cursor-pointer inline-flex items-center gap-1.5 transition-all select-none"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Try Again
                  </button>
                )}
                {passedSuccess && (
                  <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 rounded-lg p-3 flex items-center gap-3 shrink-0">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <div>
                      <span className="text-emerald-950 dark:text-emerald-200 font-extrabold text-xs block leading-none">Passed 100%!</span>
                      <span className="text-emerald-700 dark:text-emerald-400 text-[10px] font-bold block mt-1">Unit progress saved</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* BPO Reinforcement Challenge Modal */}
      {showReinforcementQuiz && reinforcementQuestions.length > 0 && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto animate-fade-in">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-xl w-full shadow-2xl p-6 sm:p-8 space-y-6 overflow-hidden relative text-left"
          >
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <span className="bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/50 px-2.5 py-1 rounded-full text-[9px] font-mono font-extrabold uppercase tracking-widest">
                  Mastery Reinforcement
                </span>
                <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                  BPO Training Reinforcement Challenge
                </h3>
                <p className="text-xs text-slate-400 dark:text-slate-500 font-semibold leading-relaxed">
                  Cement your unit learning with these 3 randomized conceptual BPO questions. Score 100% to finalize your BPO credentials!
                </p>
              </div>
            </div>

            {reinforcementError && (
              <div className="p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50 rounded-lg text-rose-700 dark:text-rose-400 text-xs flex gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="font-bold">{reinforcementError}</span>
              </div>
            )}

            <div className="space-y-5 max-h-[380px] overflow-y-auto pr-2">
              {reinforcementQuestions.map((q, qIndex) => {
                const selectedOpt = reinforcementAnswers[q.id];
                const isCorrect = selectedOpt === q.correctAnswer;
                return (
                  <div key={q.id} className="space-y-2.5 border-b border-slate-100 dark:border-slate-800/60 pb-4 last:border-b-0 last:pb-0">
                    <h4 className="text-xs font-black text-slate-800 dark:text-slate-200 flex gap-2">
                      <span className="text-indigo-500">{qIndex + 1}.</span>
                      <span>{q.question}</span>
                    </h4>
                    <div className="grid grid-cols-1 gap-2 pl-4">
                      {q.options.map((option, optIndex) => {
                        const isSelected = selectedOpt === optIndex;
                        const showCorrect = reinforcementSubmitted && optIndex === q.correctAnswer;
                        const showIncorrect = reinforcementSubmitted && isSelected && !isCorrect;
                        return (
                          <button
                            key={optIndex}
                            type="button"
                            onClick={() => {
                              if (reinforcementSubmitted) return;
                              setReinforcementAnswers({ ...reinforcementAnswers, [q.id]: optIndex });
                            }}
                            disabled={reinforcementSubmitted}
                            className={`w-full text-left px-3 py-2 rounded-lg text-[11px] font-bold transition-all border flex items-center justify-between cursor-pointer select-none ${
                              showCorrect
                                ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-400 dark:border-emerald-800 text-emerald-950 dark:text-emerald-200 font-black'
                                : showIncorrect
                                  ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-400 dark:border-rose-800 text-rose-950 dark:text-rose-200 font-black'
                                  : isSelected
                                    ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-500 dark:border-indigo-800 text-indigo-950 dark:text-indigo-200'
                                    : 'bg-slate-50 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            <span>{option}</span>
                            {showCorrect && <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 ml-2" />}
                          </button>
                        );
                      })}
                    </div>
                    {reinforcementSubmitted && (
                      <div className="bg-slate-50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800 rounded-lg p-2.5 text-[10px] pl-7 relative">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-500 absolute left-2.5 top-2.5" />
                        <span className="font-extrabold text-slate-900 dark:text-slate-200">Concept Explanation:</span>
                        <p className="text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed font-medium">{q.explanation}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
              {!reinforcementSubmitted ? (
                <button
                  type="button"
                  onClick={() => {
                    const totalQuestions = reinforcementQuestions.length;
                    const answeredCount = Object.keys(reinforcementAnswers).length;
                    if (answeredCount < totalQuestions) {
                      setReinforcementError('Please answer all 3 questions to complete the challenge.');
                      return;
                    }
                    setReinforcementError('');
                    setReinforcementSubmitted(true);
                    let correctCount = 0;
                    reinforcementQuestions.forEach((q) => {
                      if (reinforcementAnswers[q.id] === q.correctAnswer) correctCount++;
                    });
                    if (correctCount === totalQuestions) {
                      setReinforcementCompleted(true);
                      if (onShowToast) {
                        onShowToast(
                          "Bonus Challenge Passed!",
                          `Great reinforcement on "${selectedUnit.title}" - you aced the optional BPO challenge with 100%!`,
                          'info'
                        );
                      }
                    } else {
                      setReinforcementCompleted(false);
                      setReinforcementError('Some answers were incorrect. Please review the explanations and try again!');
                    }
                  }}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-5 py-2 rounded-lg text-xs cursor-pointer shadow-sm active:scale-[0.98] transition-all"
                >
                  Verify Challenge Answers
                </button>
              ) : (
                <div className="flex gap-2 w-full justify-between">
                  {!reinforcementCompleted ? (
                    <button
                      type="button"
                      onClick={() => {
                        setReinforcementSubmitted(false);
                        setReinforcementAnswers({});
                        setReinforcementError('');
                      }}
                      className="bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 border border-indigo-100 dark:border-indigo-900/40 font-bold px-4 py-2 rounded-lg text-xs cursor-pointer transition-all flex items-center gap-1"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Try Challenge Again
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowReinforcementQuiz(false)}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-5 py-2 rounded-lg text-xs cursor-pointer shadow-md transition-all ml-auto"
                    >
                      Excellent, Complete Unit!
                    </button>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
