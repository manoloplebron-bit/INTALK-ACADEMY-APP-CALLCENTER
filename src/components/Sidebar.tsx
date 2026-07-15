import React from 'react';
import { Page } from '../types';
import { 
  LayoutDashboard, 
  BookOpen, 
  Award, 
  User, 
  LogOut,
  X,
  PhoneCall,
  Languages
} from 'lucide-react';

interface SidebarProps {
  currentPage: Page;
  onPageChange: (page: Page) => void;
  onLogout: () => void;
  studentName: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ 
  currentPage, 
  onPageChange, 
  onLogout, 
  studentName, 
  isOpen, 
  onClose 
}: SidebarProps) {
  const menuItems = [
    { id: 'dashboard' as Page, label: 'LMS Dashboard', icon: LayoutDashboard },
    { id: 'curriculum' as Page, label: 'Interactive Course', icon: BookOpen },
    { id: 'glossary' as Page, label: 'Glossary & Search', icon: Languages },
    { id: 'simulator' as Page, label: 'Call Simulator', icon: PhoneCall },
    { id: 'achievements' as Page, label: 'Badges & Certificates', icon: Award },
    { id: 'settings' as Page, label: 'Student Settings', icon: User },
  ];

  const handlePageClick = (page: Page) => {
    onPageChange(page);
    onClose();
  };

  return (
    <>
      {/* Semi-transparent dark overlay for mobile when sidebar is open */}
      {isOpen && (
        <div 
          onClick={onClose} 
          className="fixed inset-0 bg-slate-950/60 lg:hidden z-40 cursor-pointer"
        />
      )}

      <aside className={`fixed left-0 top-0 bottom-0 w-64 bg-slate-900 text-white flex flex-col border-r border-slate-800 z-50 transition-transform duration-300 transform ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      } lg:translate-x-0`}>
        
        {/* Academy Title Branding */}
        <div className="p-6 border-b border-slate-800 shrink-0 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white shadow-xs">
              In
            </div>
            <div>
              <h1 className="font-extrabold text-sm tracking-tight text-white leading-none">InTalk Academy</h1>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1 block">LMS Workspace</span>
            </div>
          </div>

          {/* X close button for mobile only */}
          <button 
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="lg:hidden p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation list */}
        <nav className="flex-grow p-4 space-y-1.5 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handlePageClick(item.id)}
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-bold tracking-tight transition-all select-none cursor-pointer ${
                  isActive 
                    ? 'bg-indigo-600 text-white shadow-md' 
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* User profile card & Sign-out */}
        <div className="p-4 border-t border-slate-800 space-y-3 shrink-0">
          <div className="bg-slate-800/50 rounded-xl p-3 border border-slate-800/40 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-extrabold text-xs select-none">
              {studentName.charAt(0).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <span className="text-xs font-bold text-white block truncate">{studentName}</span>
              <span className="text-[9px] font-bold text-slate-500 uppercase block tracking-wider mt-0.5">English Scholar</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onLogout();
              onClose();
            }}
            aria-label="Sign out"
            className="w-full flex items-center justify-between text-slate-400 hover:text-rose-400 text-[11px] font-bold tracking-wider uppercase py-1 px-1 cursor-pointer transition-colors"
          >
            <span>Sign Out Session</span>
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>

      </aside>
    </>
  );
}
