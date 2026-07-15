import React, { useState, useEffect, Suspense } from 'react';
import { Page, StudentProfile, CourseProgress } from './types';
import { CURRICULUM } from './data/curriculum';
import { supabase } from './lib/supabase';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import EntranceView from './components/EntranceView';
import DashboardView from './components/DashboardView';
import CurriculumView from './components/CurriculumView';
import AchievementsView from './components/AchievementsView';
import SettingsView from './components/SettingsView';
const CallSimulatorView = React.lazy(() => import('./components/CallSimulatorView'));
import GlossaryView from './components/GlossaryView';
import ErrorBoundary from './components/ErrorBoundary';
import { motion, AnimatePresence } from 'motion/react';
import { Loader2 } from 'lucide-react';
import { CheckCircle2, X } from 'lucide-react';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentPage, setCurrentPage] = useState<Page>('entrance');

  // Authenticated Student State
  const [student, setStudent] = useState<StudentProfile>({
    id: '',
    email: '',
    full_name: '',
    specialty: 'General Customer Service',
    goal_pace: '130-160 WPM'
  });

  // Track completed course progress list
  const [completedProgress, setCompletedProgress] = useState<CourseProgress[]>([]);
  const [isLoadingProgress, setIsLoadingProgress] = useState(false);
  
  // Track deep link unit from dashboard
  const [selectedUnitId, setSelectedUnitId] = useState<string | undefined>(undefined);
  
  // Responsive mobile sidebar drawer state
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Late-night Study Theme state
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('theme') as 'light' | 'dark') || 'light';
    }
    return 'light';
  });

  // Global success toast notification state
  const [toast, setToast] = useState<{
    show: boolean;
    title: string;
    message: string;
    type: 'success' | 'info' | 'warning';
  }>({
    show: false,
    title: '',
    message: '',
    type: 'success'
  });

  const triggerToast = (title: string, message: string, type: 'success' | 'info' | 'warning' = 'success') => {
    setToast({
      show: true,
      title,
      message,
      type
    });
  };

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  // ---- Hash-based routing (shareable URLs + browser back button) ----
  const parseHash = (): { page: Page; unit?: string } => {
    const h = window.location.hash.replace(/^#\/?/, '');
    const [p, u] = h.split('/');
    const valid: Page[] = ['dashboard', 'curriculum', 'glossary', 'achievements', 'settings', 'simulator'];
    return valid.includes(p as Page) ? { page: p as Page, unit: u } : { page: 'dashboard' };
  };

  // Restore route from URL after login, and react to back/forward + manual edits
  useEffect(() => {
    if (!isLoggedIn) return;
    const applyHash = () => {
      const { page, unit } = parseHash();
      setCurrentPage(page);
      setSelectedUnitId(unit || undefined);
    };
    if (window.location.hash) applyHash();
    window.addEventListener('hashchange', applyHash);
    return () => window.removeEventListener('hashchange', applyHash);
  }, [isLoggedIn]);

  // Push URL when the active page/unit changes
  useEffect(() => {
    if (!isLoggedIn || currentPage === 'entrance') return;
    const target = selectedUnitId && currentPage === 'curriculum'
      ? `#/curriculum/${selectedUnitId}`
      : `#/${currentPage}`;
    if (window.location.hash !== target) {
      window.history.pushState(null, '', target);
    }
  }, [currentPage, selectedUnitId, isLoggedIn]);

  // Sync session check on initial mount
  useEffect(() => {
    const checkSession = async () => {
      if (!supabase) return;
      try {
        const { data } = await supabase.auth.getSession();
        if (data?.session?.user) {
          const user = data.session.user;
          const email = user.email || '';
          const name = user.user_metadata?.full_name || 'Active Student';
          
          handleLoginSuccess({
            id: user.id,
            email,
            full_name: name
          });
        }
      } catch (err) {
        console.warn('Error getting active session:', err);
      }
    };
    checkSession();
  }, []);

  // Hydrate student profile & progress state on sign-in
  const handleLoginSuccess = async (sessionUser: { id: string; email: string; full_name?: string }) => {
    setIsLoadingProgress(true);
    
    // Set base identity
    let profileData: StudentProfile = {
      id: sessionUser.id,
      email: sessionUser.email,
      full_name: sessionUser.full_name || 'Active Student',
      specialty: 'General Customer Service',
      goal_pace: '130-160 WPM'
    };

    let progressList: CourseProgress[] = [];

    const loadLocalFallback = () => {
      const localName = localStorage.getItem(`profile_fullName_${sessionUser.id}`);
      const localSpecialty = localStorage.getItem(`profile_specialty_${sessionUser.id}`);
      const localGoalPace = localStorage.getItem(`profile_goalPace_${sessionUser.id}`);
      const localProgress = localStorage.getItem(`course_progress_${sessionUser.id}`);

      if (localName) profileData.full_name = localName;
      if (localSpecialty) profileData.specialty = localSpecialty;
      if (localGoalPace) profileData.goal_pace = localGoalPace;
      if (localProgress) {
        try {
          progressList = JSON.parse(localProgress);
        } catch (jsonErr) {
          console.error('Progress format corrupted, reset needed:', jsonErr);
        }
      }
    };

    if (supabase) {
      try {
        // 1. Fetch metadata details from student_profiles table
        const { data: dbProfile, error: profileErr } = await supabase
          .from('student_profiles')
          .select('full_name, specialty, goal_pace')
          .eq('id', sessionUser.id)
          .single();

        if (!profileErr && dbProfile) {
          profileData.full_name = dbProfile.full_name || profileData.full_name;
          profileData.specialty = dbProfile.specialty || profileData.specialty;
          profileData.goal_pace = dbProfile.goal_pace || profileData.goal_pace;
        }

        // 2. Fetch completed units from course_progress table
        const { data: dbProgress, error: progressErr } = await supabase
          .from('course_progress')
          .select('unit_id, quiz_score, completed_at')
          .eq('student_id', sessionUser.id);

        if (!progressErr && dbProgress) {
          progressList = dbProgress.map(p => ({
            unit_id: p.unit_id,
            quiz_score: p.quiz_score,
            completed_at: p.completed_at
          }));
        } else if (progressErr) {
          throw progressErr;
        }
      } catch (dbError) {
        console.warn('LMS Database Read warning, loading fallback states:', dbError);
        loadLocalFallback();
      }
    } else {
      // Supabase is null, directly load local fallbacks
      loadLocalFallback();
    }

    setStudent(profileData);
    setCompletedProgress(progressList);
    setIsLoggedIn(true);
    setCurrentPage('dashboard');
    setIsLoadingProgress(false);
  };

  const handleLogout = async () => {
    if (supabase) {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        console.warn('Error signing out of Supabase:', err);
      }
    }
    setIsLoggedIn(false);
    setStudent({
      id: '',
      email: '',
      full_name: '',
      specialty: 'General Customer Service',
      goal_pace: '130-160 WPM'
    });
    setCompletedProgress([]);
    setCurrentPage('entrance');
    setSelectedUnitId(undefined);
  };

  const handleSaveProfile = (updated: { full_name: string; specialty: string; goal_pace: string }) => {
    setStudent(prev => ({
      ...prev,
      ...updated
    }));
  };

  const handleProgressUpdated = (newProgress: CourseProgress) => {
    // Filter existing and add updated item
    const filtered = completedProgress.filter(p => p.unit_id !== newProgress.unit_id);
    setCompletedProgress([...filtered, newProgress]);

    const completedUnit = CURRICULUM.find(u => u.id === newProgress.unit_id);
    const unitTitle = completedUnit ? completedUnit.title : `Unit ${newProgress.unit_id}`;

    triggerToast(
      "🏆 Unit Completed!",
      `Outstanding! You scored ${newProgress.quiz_score}% on "${unitTitle}" and locked your official certification progress. Excellent work!`
    );
  };

  const handleSelectUnitFromDashboard = (unitId: string) => {
    setSelectedUnitId(unitId);
    setCurrentPage('curriculum');
  };

  const getHeaderTitle = () => {
    switch (currentPage) {
      case 'dashboard': return 'InTalk LMS Study Dashboard';
      case 'curriculum': return 'Interactive Sequential Syllabus';
      case 'glossary': return 'BPO English Glossary & Search';
      case 'achievements': return 'Secured Badges & BPO Diplomas';
      case 'settings': return 'LMS Profile & Carrier Targets';
      default: return 'InTalk Learning Workspace';
    }
  };

  const renderCurrentView = () => {
    switch (currentPage) {
      case 'dashboard':
        return (
          <DashboardView
            studentName={student.full_name}
            specialty={student.specialty}
            goalPace={student.goal_pace}
            completedProgress={completedProgress}
            curriculum={CURRICULUM}
            onPageChange={setCurrentPage}
            onSelectUnit={handleSelectUnitFromDashboard}
          />
        );
      case 'curriculum':
        return (
          <CurriculumView
            studentId={student.id}
            completedProgress={completedProgress}
            onProgressUpdated={handleProgressUpdated}
            activeUnitId={selectedUnitId}
            specialty={student.specialty}
            onShowToast={triggerToast}
          />
        );
      case 'achievements':
        return (
          <AchievementsView
            studentName={student.full_name}
            studentEmail={student.email}
            completedProgress={completedProgress}
            curriculum={CURRICULUM}
          />
        );
      case 'settings':
        return (
          <SettingsView
            userId={student.id}
            studentEmail={student.email}
            studentName={student.full_name}
            specialty={student.specialty}
            goalPace={student.goal_pace}
            onSaveProfile={handleSaveProfile}
            theme={theme}
            onThemeChange={setTheme}
          />
        );
      case 'glossary':
        return <GlossaryView />;
      case 'simulator':
        return (
          <Suspense fallback={<div className="flex items-center justify-center py-24 text-slate-400"><Loader2 className="w-6 h-6 animate-spin" /></div>}>
            <CallSimulatorView
              studentName={student.full_name}
              specialty={student.specialty}
              onPageChange={setCurrentPage}
            />
          </Suspense>
        );
      default:
        return (
          <DashboardView
            studentName={student.full_name}
            specialty={student.specialty}
            goalPace={student.goal_pace}
            completedProgress={completedProgress}
            curriculum={CURRICULUM}
            onPageChange={setCurrentPage}
            onSelectUnit={handleSelectUnitFromDashboard}
          />
        );
    }
  };

  // Login Gate
  if (!isLoggedIn || currentPage === 'entrance') {
    return <EntranceView onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="bg-slate-50 dark:bg-slate-950 min-h-screen text-slate-800 dark:text-slate-100 lg:pl-64 transition-all">
      
      {/* Navigation sidebar for Course LMS */}
      <Sidebar
        currentPage={currentPage}
        onPageChange={(page) => {
          setSelectedUnitId(undefined); // Clear deep link target when changing pages manually
          setCurrentPage(page);
        }}
        onLogout={handleLogout}
        studentName={student.full_name}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main Container Frame */}
      <div className="flex flex-col min-h-screen">
        
        {/* Dynamic header tracker */}
        <Header
          title={getHeaderTitle()}
          studentName={student.full_name}
          studentEmail={student.email}
          specialty={student.specialty}
          onMenuClick={() => setIsSidebarOpen(true)}
        />

        {/* Dynamic studies stage */}
        <main className="flex-grow p-4 md:p-8 max-w-7xl mx-auto w-full">
          <ErrorBoundary>{renderCurrentView()}</ErrorBoundary>
        </main>

        {/* Global safety footer bar */}
        <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-850 h-12 flex items-center justify-between px-8 text-[10px] text-slate-400 dark:text-slate-500 font-bold select-none tracking-wider shrink-0">
          <span>SECURE STUDY SESSION ENCRYPTED</span>
          <span>InTalk Academy BPO Training Suite v5.0</span>
        </footer>

      </div>

      {/* Animated success toast notifications */}
      <AnimatePresence>
        {toast.show && (
          <motion.div
            key="toast-popup"
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 350, damping: 25 }}
            className="fixed bottom-6 right-6 z-50 max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl p-4 flex gap-3 items-start overflow-hidden border-l-4 border-l-emerald-500"
          >
            <div className="p-1.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-lg shrink-0 mt-0.5">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            
            <div className="space-y-1 flex-grow">
              <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">{toast.title}</h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 font-bold leading-relaxed">{toast.message}</p>
            </div>

            <button 
              onClick={() => setToast(prev => ({ ...prev, show: false }))}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
