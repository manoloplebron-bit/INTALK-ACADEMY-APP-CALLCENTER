import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { 
  User, 
  Mail, 
  Target, 
  TrendingUp, 
  Save, 
  ShieldCheck, 
  AlertCircle,
  Sun,
  Moon
} from 'lucide-react';

interface SettingsViewProps {
  userId: string;
  studentEmail: string;
  studentName: string;
  specialty: string;
  goalPace: string;
  onSaveProfile: (updated: { full_name: string; specialty: string; goal_pace: string }) => void;
  theme: 'light' | 'dark';
  onThemeChange: (theme: 'light' | 'dark') => void;
}

export default function SettingsView({ 
  userId, 
  studentEmail, 
  studentName, 
  specialty, 
  goalPace,
  onSaveProfile,
  theme,
  onThemeChange
}: SettingsViewProps) {
  const [fullName, setFullName] = useState(studentName);
  const [activeSpecialty, setActiveSpecialty] = useState(specialty);
  const [activeGoalPace, setActiveGoalPace] = useState(goalPace);
  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');
    setIsSaving(true);

    if (!fullName) {
      setErrorMsg('Full name cannot be left blank.');
      setIsSaving(false);
      return;
    }

    const saveProfileLocally = () => {
      try {
        localStorage.setItem(`profile_fullName_${userId}`, fullName);
        localStorage.setItem(`profile_specialty_${userId}`, activeSpecialty);
        localStorage.setItem(`profile_goalPace_${userId}`, activeGoalPace);
        setSuccessMsg(supabase ? 'Updated locally! Run the SQL provided on your Dashboard to sync securely.' : 'Profile updated successfully in local storage!');
      } catch (localErr) {
        console.error('Storage write error:', localErr);
      }

      onSaveProfile({
        full_name: fullName,
        specialty: activeSpecialty,
        goal_pace: activeGoalPace
      });
    };

    if (supabase) {
      try {
        // 1. Write the state directly to student_profiles table in Supabase
        const { error } = await supabase.from('student_profiles').upsert({
          id: userId,
          email: studentEmail,
          full_name: fullName,
          specialty: activeSpecialty,
          goal_pace: activeGoalPace
        });

        if (error) throw error;

        setSuccessMsg('Your student profile was updated successfully in the Database!');
        onSaveProfile({
          full_name: fullName,
          specialty: activeSpecialty,
          goal_pace: activeGoalPace
        });
      } catch (supabaseError: any) {
        console.warn('Supabase profiles update warning, saving locally:', supabaseError);
        saveProfileLocally();
      } finally {
        setIsSaving(false);
      }
    } else {
      // Local demo mode
      saveProfileLocally();
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 max-w-2xl mx-auto shadow-xs animate-fade-in space-y-6">
      <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
        <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Student Profile & Preferences</h3>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Configure your course metadata and career training milestones.</p>
      </div>

      {successMsg && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50 rounded-lg text-emerald-700 dark:text-emerald-400 text-xs flex gap-2.5 items-start">
          <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50 rounded-lg text-rose-700 dark:text-rose-400 text-xs flex gap-2.5 items-start">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-5">
        
        {/* Email read only */}
        <div>
          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase">Student Email Address</label>
          <div className="relative">
            <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-400 dark:text-slate-500" />
            <input 
              type="text"
              value={studentEmail}
              disabled
              className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 py-2.5 pl-9 pr-4 rounded-lg text-sm text-slate-400 dark:text-slate-500 font-medium cursor-not-allowed select-none"
            />
          </div>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1.5 block leading-none font-medium">Secured with Supabase Auth ID • Immutable key</span>
        </div>

        {/* Full Name */}
        <div>
          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase">Full Name</label>
          <div className="relative">
            <User className="absolute left-3 top-3 w-4 h-4 text-slate-400 dark:text-slate-500" />
            <input 
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Sarah Miller"
              className="w-full bg-slate-50 dark:bg-slate-800/20 border border-slate-200 dark:border-slate-800 focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 focus:outline-hidden py-2.5 pl-9 pr-4 rounded-lg text-sm text-slate-800 dark:text-slate-200 transition-all font-semibold"
              required
            />
          </div>
        </div>

        {/* Career Specialty */}
        <div>
          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase">Career Focus Specialty</label>
          <div className="relative">
            <Target className="absolute left-3 top-3 w-4 h-4 text-slate-400 dark:text-slate-500" />
            <select
              value={activeSpecialty}
              onChange={(e) => setActiveSpecialty(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800/20 border border-slate-200 dark:border-slate-800 focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 focus:outline-hidden py-2.5 pl-9 pr-4 rounded-lg text-sm text-slate-800 dark:text-slate-200 transition-all font-semibold cursor-pointer"
            >
              <option value="General Customer Service">General Customer Service (Unit 1 & 2 Focus)</option>
              <option value="Technical Support (Tier 1)">Technical Support Tier 1 (Unit 6 Focus)</option>
              <option value="Consultative Sales & Retention">Consultative Sales & Customer Retention (Unit 5 Focus)</option>
              <option value="Quality Assurance Auditor">Quality Assurance Analyst (Unit 5 Focus)</option>
            </select>
          </div>
        </div>

        {/* Target Speaking Pace */}
        <div>
          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase">Target Speaking Pace</label>
          <div className="relative">
            <TrendingUp className="absolute left-3 top-3 w-4 h-4 text-slate-400 dark:text-slate-500" />
            <select
              value={activeGoalPace}
              onChange={(e) => setActiveGoalPace(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800/20 border border-slate-200 dark:border-slate-800 focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 focus:outline-hidden py-2.5 pl-9 pr-4 rounded-lg text-sm text-slate-800 dark:text-slate-200 transition-all font-semibold cursor-pointer"
            >
              <option value="130-160 WPM">Standard Professional (130-160 WPM)</option>
              <option value="120 WPM">Deliberate & Slow (120 WPM)</option>
              <option value="140 WPM">Empathetic Flow (140 WPM)</option>
              <option value="150 WPM">Rapid Resolution (150 WPM)</option>
            </select>
          </div>
        </div>

        {/* Late-Night Study Mode (Theme Switcher) */}
        <div className="border-t border-slate-100 dark:border-slate-800 pt-5 space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div className="space-y-0.5">
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Late-Night Study Theme</label>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 leading-normal">
                Toggle a dark visual theme optimized for late-night study and eye comfort.
              </p>
            </div>
            
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => onThemeChange('light')}
                className={`px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                  theme === 'light'
                    ? 'bg-white dark:bg-slate-700 text-slate-950 dark:text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <Sun className="w-3.5 h-3.5 text-amber-500" />
                <span>Light</span>
              </button>
              <button
                type="button"
                onClick={() => onThemeChange('dark')}
                className={`px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                  theme === 'dark'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <Moon className="w-3.5 h-3.5 text-indigo-400" />
                <span>Dark</span>
              </button>
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold px-6 py-2.5 rounded-lg text-xs cursor-pointer shadow-sm active:scale-[0.98] transition-all inline-flex items-center gap-1.5 select-none"
          >
            <Save className="w-4 h-4" />
            {isSaving ? 'Updating...' : 'Save Profile Changes'}
          </button>
        </div>

      </form>
    </div>
  );
}
