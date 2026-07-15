import React, { useState } from 'react';
import { supabase, hasSupabaseConfig } from '../lib/supabase';
import { CURRICULUM } from '../data/curriculum';
import { 
  ShieldCheck, 
  Lock, 
  Mail, 
  User, 
  ArrowRight, 
  Sparkles, 
  AlertCircle,
  Eye,
  EyeOff
} from 'lucide-react';

interface EntranceViewProps {
  onLoginSuccess: (sessionUser: { id: string; email: string; full_name?: string }) => void;
}

export default function EntranceView({ onLoginSuccess }: EntranceViewProps) {
  const unitCount = CURRICULUM.length;
  const lessonCount = CURRICULUM.reduce((sum, u) => sum + u.lessons.length, 0);
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setIsLoading(true);

    if (!supabase) {
      setErrorMsg('The database connection is not configured. Please launch the application in Demo Mode (Local Fallback) below to study 100% offline.');
      setIsLoading(false);
      return;
    }

    if (!email || !password) {
      setErrorMsg('Please enter both email and password.');
      setIsLoading(false);
      return;
    }

    if (isSignUp && !fullName) {
      setErrorMsg('Please enter your full name for the student profile.');
      setIsLoading(false);
      return;
    }

    try {
      if (isSignUp) {
        // Sign Up with email & password
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName
            }
          }
        });

        if (error) throw error;

        if (data.user) {
          // Attempt to insert profile record safely into student_profiles (in case triggers aren't set)
          try {
            await supabase.from('student_profiles').insert({
              id: data.user.id,
              email: email,
              full_name: fullName
            });
          } catch (profileError) {
            console.warn('Profile table insert warning:', profileError);
          }

          setSuccessMsg('Account created successfully! Checking session...');
          
          // Auto-sign-in after signup
          onLoginSuccess({
            id: data.user.id,
            email: data.user.email || email,
            full_name: fullName
          });
        }
      } else {
        // Sign In with email & password
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password
        });

        if (error) throw error;

        if (data.user) {
          // Fetch existing profile if possible
          let userName = fullName;
          try {
            const { data: profile } = await supabase
              .from('student_profiles')
              .select('full_name')
              .eq('id', data.user.id)
              .single();
            if (profile?.full_name) {
              userName = profile.full_name;
            }
          } catch (profileError) {
            console.warn('Could not load profile, using meta details:', profileError);
          }

          onLoginSuccess({
            id: data.user.id,
            email: data.user.email || email,
            full_name: userName || data.user.user_metadata?.full_name || 'Active Student'
          });
        }
      }
    } catch (err: any) {
      console.error('Auth Error:', err);
      setErrorMsg(err.message || 'Authentication failed. Please verify credentials or table schema.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoMode = () => {
    // Elegant fallback to local simulation
    onLoginSuccess({
      id: 'demo-student-id-12345',
      email: 'demo@intalk-academy.com',
      full_name: 'Demo Student'
    });
  };

  return (
    <div className="bg-slate-50 text-slate-800 flex flex-col min-h-screen font-sans">
      {/* Fixed top Header */}
      <header className="bg-white border-b border-slate-200 flex justify-between items-center w-full px-8 py-3 h-16 fixed top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white shadow-sm">
            In
          </div>
          <span className="font-bold text-lg text-slate-900 tracking-tight">
            InTalk <span className="font-normal text-slate-400 text-xs uppercase ml-1 tracking-wider font-mono">Academy</span>
          </span>
        </div>
        <div className="flex items-center gap-3">
          {hasSupabaseConfig ? (
            <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-full text-[10px] tracking-wide font-mono font-bold">
              SUPABASE DB ACTIVE
            </span>
          ) : (
            <span className="bg-rose-50 text-rose-700 border border-rose-200 px-2.5 py-1 rounded-full text-[10px] tracking-wide font-mono font-bold animate-pulse">
              DEMO MODE AVAILABLE
            </span>
          )}
        </div>
      </header>

      {/* Main Authentication Card */}
      <main className="flex-grow flex items-center justify-center px-4 pt-20">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Column: Course context info */}
          <div className="hidden lg:flex lg:col-span-6 flex-col justify-center gap-6 pr-4">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                English For Call Centers Program
              </div>
              <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Empowering the next generation of global voice advisors.
              </h1>
              <p className="text-slate-500 text-base leading-relaxed">
                Log in to access your interactive learning dashboard. Review course units, study high-frequency BPO vocabulary, practice pronunciation stress, and track your progress in real-time.
              </p>
            </div>

            {/* Curriculum statistics list */}
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-200">
              <div className="p-4 bg-white rounded-xl border border-slate-200/80 shadow-xs">
                <span className="text-2xl font-black text-indigo-600">{unitCount} Units</span>
                <p className="text-xs text-slate-400 font-semibold mt-1">Structured sequential modules</p>
              </div>
              <div className="p-4 bg-white rounded-xl border border-slate-200/80 shadow-xs">
                <span className="text-2xl font-black text-emerald-600">{lessonCount} Lessons</span>
                <p className="text-xs text-slate-400 font-semibold mt-1">Complete phonetic & flow guides</p>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Login form */}
          <div className="lg:col-span-6 bg-white border border-slate-200 shadow-xl rounded-2xl p-8 max-w-md mx-auto w-full">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-slate-900">
                {isSignUp ? 'Create Student Account' : 'Student Sign In'}
              </h2>
              <p className="text-xs text-slate-400 mt-1.5 font-medium">
                {isSignUp ? 'Enter your details below to register' : 'Enter your email and password to study'}
              </p>
            </div>

            {/* Error & Success Feeds */}
            {errorMsg && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 text-xs flex gap-2.5 items-start">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}
            {successMsg && (
              <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-700 text-xs flex gap-2.5 items-start">
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleAuth} className="space-y-4">
              {isSignUp && (
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">FULL NAME</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                    <input 
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Maria Rodriguez"
                      className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white focus:outline-hidden py-2.5 pl-9 pr-4 rounded-lg text-sm text-slate-800 transition-all font-medium"
                      required
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">EMAIL ADDRESS</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <input 
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@intalk-academy.com"
                    className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white focus:outline-hidden py-2.5 pl-9 pr-4 rounded-lg text-sm text-slate-800 transition-all font-medium"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">PASSWORD</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <input 
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white focus:outline-hidden py-2.5 pl-9 pr-12 rounded-lg text-sm text-slate-800 transition-all font-mono"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-lg text-sm flex items-center justify-center gap-2 cursor-pointer shadow-md active:scale-[0.98] transition-all disabled:opacity-50 mt-2"
              >
                {isLoading ? 'Authenticating...' : isSignUp ? 'Sign Up as Student' : 'Sign In to LMS'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Toggle switch between login / signup */}
            <div className="mt-6 text-center text-xs border-t border-slate-100 pt-4 space-y-3">
              <p className="text-slate-400 font-semibold">
                {isSignUp ? 'Already registered?' : 'First time attending InTalk?'}
                <button 
                  onClick={() => {
                    setIsSignUp(!isSignUp);
                    setErrorMsg('');
                    setSuccessMsg('');
                  }}
                  className="text-indigo-600 hover:text-indigo-800 font-bold ml-1 hover:underline cursor-pointer"
                >
                  {isSignUp ? 'Sign In instead' : 'Create an Account'}
                </button>
              </p>

              {/* Demo Portal bypass */}
              <div className={`rounded-xl p-4 mt-4 border ${!hasSupabaseConfig ? 'bg-indigo-50/70 border-indigo-200/80 shadow-xs' : 'bg-slate-50 border-slate-200/60'}`}>
                <p className={`text-[10px] uppercase tracking-wider font-extrabold mb-2 ${!hasSupabaseConfig ? 'text-indigo-800' : 'text-slate-400'}`}>
                  {!hasSupabaseConfig ? '⚠️ DATABASE NOT CONFIGURED' : 'No Supabase DB credentials configured yet?'}
                </p>
                <p className="text-[11px] text-slate-500 mb-2.5 leading-normal">
                  {!hasSupabaseConfig 
                    ? 'Start instantly with our offline-friendly Demo Mode. All your progress will be stored securely in your browser cache.'
                    : 'Access InTalk offline or run independent courses in local simulation mode.'
                  }
                </p>
                <button
                  type="button"
                  onClick={handleDemoMode}
                  className={`w-full py-2.5 rounded-lg text-xs font-bold cursor-pointer active:scale-[0.98] transition-all shadow-xs ${
                    !hasSupabaseConfig 
                      ? 'bg-indigo-600 text-white hover:bg-indigo-700' 
                      : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
                  }`}
                >
                  Launch Demo Mode (Local Storage Fallback)
                </button>
              </div>
            </div>

          </div>
        </div>
      </main>

      {/* Footer copyright */}
      <footer className="h-10 text-[10px] text-slate-400 flex items-center justify-center select-none font-medium mt-auto">
        &copy; 2026 InTalk English Academy. All Rights Reserved. SSL Secured.
      </footer>
    </div>
  );
}
