import React, { useState } from 'react';
import { Unit } from '../data/curriculum';
import { CourseProgress } from '../types';
import { 
  CheckCircle2, 
  Circle, 
  BookOpen, 
  Trophy, 
  TrendingUp, 
  Flame, 
  ClipboardCopy, 
  Database,
  ArrowRight,
  Sparkles,
  HelpCircle,
  Lightbulb,
  Phone,
  Target
} from 'lucide-react';

interface DashboardViewProps {
  studentName: string;
  specialty: string;
  goalPace: string;
  completedProgress: CourseProgress[];
  curriculum: Unit[];
  onPageChange: (page: any) => void;
  onSelectUnit: (unitId: string) => void;
}

export default function DashboardView({ 
  studentName, 
  specialty, 
  goalPace, 
  completedProgress, 
  curriculum, 
  onPageChange,
  onSelectUnit 
}: DashboardViewProps) {
  const [showSqlGuide, setShowSqlGuide] = useState(false);
  const [copied, setCopied] = useState(false);

  const completedCount = completedProgress.length;
  const progressPercentage = Math.round((completedCount / curriculum.length) * 100);
  
  // Calculate average score
  const avgScore = completedCount > 0 
    ? Math.round(completedProgress.reduce((sum, curr) => sum + curr.quiz_score, 0) / completedCount)
    : 0;

  // Streak simulation (calculated locally)
  const studyStreak = completedCount > 0 ? Math.min(completedCount * 2 + 1, 14) : 0;

  // Calculate units completed today (today is 2026-07-14 UTC/Local)
  const todayStr = new Date().toISOString().split('T')[0];
  const completedTodayCount = completedProgress.filter(p => {
    if (!p.completed_at) return false;
    return p.completed_at.startsWith(todayStr);
  }).length;
  const dailyGoal = 1;
  const dailyProgressPercent = Math.min(100, Math.round((completedTodayCount / dailyGoal) * 100));

  const sqlCode = `-- 1. Create student_profiles table
create table if not exists student_profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  full_name text,
  specialty text default 'General Customer Service',
  goal_pace text default '130-160 WPM',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for student_profiles
alter table student_profiles enable row level security;

create policy "Allow public insert for signup" on student_profiles
  for insert with check (true);

create policy "Allow individual user read" on student_profiles
  for select using (auth.uid() = id);

create policy "Allow individual user update" on student_profiles
  for update using (auth.uid() = id);

-- 2. Create course_progress table
create table if not exists course_progress (
  id uuid default gen_random_uuid() primary key,
  student_id uuid references auth.users on delete cascade not null,
  unit_id text not null,
  quiz_score integer not null,
  completed_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique (student_id, unit_id)
);

-- Enable RLS for course_progress
alter table course_progress enable row level security;

create policy "Allow individual insert" on course_progress
  for insert with check (auth.uid() = student_id);

create policy "Allow individual read" on course_progress
  for select using (auth.uid() = student_id);

create policy "Allow individual update" on course_progress
  for update using (auth.uid() = student_id);`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(sqlCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Dynamic Welcome Hero banner */}
      <div className="relative overflow-hidden bg-slate-900 text-white rounded-2xl p-8 shadow-md">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <BookOpen className="w-64 h-64 rotate-12" />
        </div>
        
        <div className="relative z-10 max-w-2xl space-y-3">
          <span className="bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider font-mono">
            Master Training Program
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Welcome back, {studentName || 'Learner'}!
          </h1>
          <p className="text-slate-300 text-sm leading-relaxed">
            Your interactive workspace is live. Divided into sequential, bite-sized units, this curriculum prepares you directly for the high-frequency demands of international call centers and BPOs.
          </p>
          
          <div className="pt-3 flex flex-wrap gap-3">
            <button 
              onClick={() => onPageChange('curriculum')}
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold px-5 py-2.5 rounded-lg inline-flex items-center gap-2 cursor-pointer shadow-sm transition-all"
            >
              Resume Study Course
              <ArrowRight className="w-4 h-4" />
            </button>
            <button 
              onClick={() => onPageChange('simulator')}
              className="bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-extrabold px-5 py-2.5 rounded-lg inline-flex items-center gap-2 cursor-pointer shadow-sm transition-all border border-slate-700"
            >
              Launch Call Simulator
              <Phone className="w-4 h-4 text-indigo-400" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Core Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
        
        {/* Progress percent Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs relative">
          <div className="absolute top-4 right-4 text-indigo-500 dark:text-indigo-400">
            <BookOpen className="w-5 h-5" />
          </div>
          <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Course Progress</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-950 dark:text-white">{progressPercentage}%</span>
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500">({completedCount}/{curriculum.length} Units)</span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 mt-3 overflow-hidden">
            <div className="bg-indigo-600 h-2 rounded-full transition-all duration-500" style={{ width: `${progressPercentage}%` }}></div>
          </div>
        </div>

        {/* Daily Goal Visualizer Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs relative">
          <div className="absolute top-4 right-4 text-rose-500 dark:text-rose-400">
            <Target className="w-5 h-5 animate-pulse" />
          </div>
          <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Daily Goal</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-950 dark:text-white">{completedTodayCount}/{dailyGoal}</span>
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500">Units Today</span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 mt-3 overflow-hidden">
            <div 
              className={`h-2 rounded-full transition-all duration-500 ${
                dailyProgressPercent >= 100 ? 'bg-emerald-500' : 'bg-rose-500'
              }`} 
              style={{ width: `${dailyProgressPercent}%` }}
            ></div>
          </div>
        </div>

        {/* Success Score card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs relative">
          <div className="absolute top-4 right-4 text-emerald-500 dark:text-emerald-400">
            <Trophy className="w-5 h-5" />
          </div>
          <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Average Score</span>
          <div className="flex items-baseline gap-1 mt-2">
            <span className="text-3xl font-black text-slate-950 dark:text-white">{avgScore}%</span>
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500">on Passed</span>
          </div>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold block mt-2">Required: 100% score</p>
        </div>

        {/* Streak card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs relative">
          <div className="absolute top-4 right-4 text-amber-500 dark:text-amber-400">
            <Flame className="w-5 h-5 animate-pulse" />
          </div>
          <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Study Streak</span>
          <div className="flex items-baseline gap-1 mt-2">
            <span className="text-3xl font-black text-slate-950 dark:text-white">{studyStreak} Days</span>
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500">Active</span>
          </div>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold block mt-2">Keep learning daily</p>
        </div>

        {/* Preferences / Focus card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs relative">
          <div className="absolute top-4 right-4 text-purple-500 dark:text-purple-400">
            <TrendingUp className="w-5 h-5" />
          </div>
          <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Goal specialty</span>
          <h4 className="text-xs font-black text-slate-950 dark:text-white mt-2.5 truncate">{specialty}</h4>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold block mt-1">Pace: {goalPace}</p>
        </div>

      </div>

      {/* Call Simulator Bento promo card */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-6 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 border border-indigo-500/20">
        <div className="space-y-2 max-w-xl text-left">
          <div className="flex items-center gap-2">
            <span className="bg-indigo-500/30 text-indigo-200 border border-indigo-500/40 px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider font-mono">NEW EXERCISE</span>
            <span className="text-[10px] font-bold text-indigo-300">Integrates CRM & Voice Technology</span>
          </div>
          <h3 className="text-lg font-black tracking-tight text-white">Interactive Voice Call Simulator</h3>
          <p className="text-slate-300 text-xs leading-relaxed">
            Ready to test your real-time customer de-escalation and technical problem-solving? Launch our high-fidelity Simulator. Answer calls from angry or anxious customers, use the live customer CRM console to issue refunds or diagnostic reboots, and earn Quality Assurance certificates.
          </p>
        </div>
        <button
          onClick={() => onPageChange('simulator')}
          className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold px-6 py-3 rounded-lg cursor-pointer transition-all active:scale-[0.98] shrink-0 inline-flex items-center gap-2 shadow-md"
        >
          <Phone className="w-4 h-4 text-indigo-200" />
          Launch Call Simulator
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Sequential Learning Syllabus roadmap */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-4 flex justify-between items-center">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">Your Structured Curriculum Syllabus</h3>
              <p className="text-xs text-slate-400 mt-1">All learning units must be unlocked sequentially. Take lessons and pass reviews.</p>
            </div>
            <span className="text-xs font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-full">
              Standard BPO Framework
            </span>
          </div>

          <div className="space-y-3">
            {curriculum.map((unit, index) => {
              const progress = completedProgress.find(p => p.unit_id === unit.id);
              const isCompleted = !!progress;
              const isLocked = index > 0 && !completedProgress.some(p => p.unit_id === curriculum[index - 1].id);

              return (
                <div 
                  key={unit.id}
                  onClick={() => {
                    if (!isLocked) {
                      onSelectUnit(unit.id);
                    }
                  }}
                  className={`border rounded-xl p-4 flex items-center justify-between transition-all ${
                    isLocked 
                      ? 'bg-slate-50 border-slate-100 opacity-60 pointer-events-none'
                      : 'bg-white border-slate-200 hover:border-indigo-400 hover:shadow-xs cursor-pointer'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    {isCompleted ? (
                      <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0" />
                    ) : (
                      <Circle className="w-6 h-6 text-slate-300 shrink-0" />
                    )}
                    
                    <div>
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block font-mono">
                        UNIT {unit.number} • {unit.lessons.length} LESSONS
                      </span>
                      <h4 className="text-sm font-extrabold text-slate-800 leading-tight mt-0.5">
                        {unit.title}
                      </h4>
                      <p className="text-xs text-slate-500 line-clamp-1 mt-1">
                        {unit.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {isCompleted && (
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-md">
                        Score: {progress.quiz_score}%
                      </span>
                    )}
                    <span className="text-xs font-extrabold text-indigo-600 hover:underline inline-flex items-center gap-1 select-none">
                      {isCompleted ? 'Review' : isLocked ? 'Locked' : 'Study'}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>

                </div>
              );
            })}
          </div>

        </div>

        {/* Right Column: Database helper guide & Quick Tips */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Quick study Tip */}
          <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-6">
            <div className="flex gap-3">
              <Lightbulb className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <h4 className="text-xs font-extrabold text-emerald-950 uppercase tracking-wider block font-mono">BPO Study Tip</h4>
                <p className="text-emerald-800 text-xs mt-1.5 leading-relaxed">
                  "Accuracy is more important than speed." When taking the unit quiz reviews, double-check your readings. Call center quality auditors value precision, correct customer verification, and polite vocabulary.
                </p>
              </div>
            </div>
          </div>

          {/* Database Setup Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
              <Database className="w-5 h-5 text-indigo-600" />
              <div>
                <h4 className="font-extrabold text-slate-900 text-sm">Supabase DB Provisioning</h4>
                <p className="text-[10px] text-slate-400 mt-0.5 font-bold">Secure Session & State Tables</p>
              </div>
            </div>

            <p className="text-slate-500 text-xs leading-relaxed">
              LMS user profiles and unit completions are written securely directly to Supabase Auth and database schemas. Execute the SQL below in your Supabase SQL Editor if you are running this workspace from scratch.
            </p>

            <button
              onClick={() => setShowSqlGuide(!showSqlGuide)}
              className="w-full text-indigo-600 bg-indigo-50 border border-indigo-100 hover:bg-indigo-100 font-bold py-2 rounded-lg text-xs cursor-pointer transition-all active:scale-[0.98]"
            >
              {showSqlGuide ? 'Hide SQL commands' : 'Show SQL Provisioning Script'}
            </button>

            {showSqlGuide && (
              <div className="space-y-2.5 animate-fade-in">
                <div className="flex justify-between items-center bg-slate-800 p-2 rounded-t-lg shrink-0">
                  <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest font-extrabold">schema.sql</span>
                  <button 
                    onClick={copyToClipboard}
                    className="text-slate-400 hover:text-white inline-flex items-center gap-1.5 text-[10px] font-bold cursor-pointer transition-colors"
                  >
                    <ClipboardCopy className="w-3.5 h-3.5" />
                    {copied ? 'Copied!' : 'Copy Script'}
                  </button>
                </div>
                <pre className="bg-slate-900 text-slate-300 font-mono text-[9px] p-4 rounded-b-lg overflow-x-auto max-h-[180px] border border-slate-800 leading-relaxed shadow-inner">
                  {sqlCode}
                </pre>
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
