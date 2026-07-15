import React from 'react';
import { BookOpen, Menu } from 'lucide-react';

interface HeaderProps {
  title: string;
  studentName: string;
  studentEmail: string;
  specialty: string;
  onMenuClick?: () => void;
}

export default function Header({ 
  title, 
  studentName, 
  studentEmail, 
  specialty, 
  onMenuClick 
}: HeaderProps) {
  return (
    <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 h-16 flex items-center justify-between px-4 sm:px-8 sticky top-0 z-30 shrink-0">
      
      {/* Title section */}
      <div className="flex items-center gap-3">
        {onMenuClick && (
          <button 
            type="button"
            onClick={onMenuClick}
            className="lg:hidden p-1.5 rounded-md text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors shrink-0"
            aria-label="Open sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <BookOpen className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
        <h2 className="font-extrabold text-slate-800 dark:text-white text-sm sm:text-base tracking-tight leading-none">
          {title}
        </h2>
      </div>

      {/* Student Badge & State info */}
      <div className="flex items-center gap-4 text-xs font-semibold">
        <div className="hidden sm:flex flex-col text-right">
          <span className="text-slate-900 dark:text-white font-extrabold text-xs">{studentName}</span>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold block mt-0.5">{specialty} Focus</span>
        </div>
        <div className="h-9 w-9 rounded-full bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-extrabold shadow-sm select-none">
          {studentName.charAt(0).toUpperCase()}
        </div>
      </div>

    </header>
  );
}
