import React from 'react';
import { CourseProgress } from '../types';
import { Unit } from '../data/curriculum';
import { 
  Award, 
  CheckCircle, 
  Lock, 
  ShieldCheck, 
  Sparkles, 
  Trophy,
  Calendar,
  User,
  GraduationCap
} from 'lucide-react';

interface AchievementsViewProps {
  studentName: string;
  studentEmail: string;
  completedProgress: CourseProgress[];
  curriculum: Unit[];
}

export default function AchievementsView({ 
  studentName, 
  studentEmail, 
  completedProgress,
  curriculum 
}: AchievementsViewProps) {
  const completedCount = completedProgress.length;
  const isFullyGraduated = completedCount >= curriculum.length;

  // We map units directly to badges specified in our training program book
  const badges = [
    {
      id: 'unit-1',
      title: 'Foundation-Level Call Center English Learner',
      requirement: 'Complete Unit 1: Foundations of Call Centers & BPO',
      description: 'Master call center terminology, basic structure of customer interactions, and personal introduction frameworks.',
      pdfOriginPage: 124,
      iconColor: 'text-amber-500 bg-amber-50 border-amber-200'
    },
    {
      id: 'unit-2',
      title: 'Telephone Communication Specialist – Foundation Level',
      requirement: 'Complete Unit 2: Greetings, Rapport & Pronunciation',
      description: 'Master first impressions, greetings formality, building deep rapport, and polite modal request tenses.',
      pdfOriginPage: 183,
      iconColor: 'text-blue-500 bg-indigo-50 border-indigo-200'
    },
    {
      id: 'unit-3',
      title: 'Customer Service Excellence Advisor',
      requirement: 'Complete Unit 3: Etiquette, Complete Call Flow & holds',
      description: 'Master complete call flows, good hold procedures, empathy validation, and phone etiquette guidelines.',
      pdfOriginPage: 184,
      iconColor: 'text-emerald-500 bg-emerald-50 border-emerald-200'
    },
    {
      id: 'unit-4',
      title: 'Omnichannel & Active Listening Expert',
      requirement: 'Complete Unit 4: Empathy, Questions & Active Listening',
      description: 'Master level 3 listening, reflective and active listening paradigms, and open vs. closed questioning structures.',
      pdfOriginPage: 266,
      iconColor: 'text-purple-500 bg-purple-50 border-purple-200'
    },
    {
      id: 'unit-5',
      title: 'Data Compliance & Bad News Delivery Officer',
      requirement: 'Complete Unit 5: Security, Compliance & Bad News',
      description: 'Master customer security validation, identity verification compliance, and professional policy delivery frameworks.',
      pdfOriginPage: 350,
      iconColor: 'text-rose-500 bg-rose-50 border-rose-200'
    },
    {
      id: 'unit-6',
      title: 'Professional CRM & Quality Assurance Specialist',
      requirement: 'Complete Unit 6: OMNICHANNEL, CRM & KPI Mastery',
      description: 'Master objective SOAP notations, clear written communication, and KPI metrics balance audits.',
      pdfOriginPage: 412,
      iconColor: 'text-cyan-500 bg-cyan-50 border-cyan-200'
    }
  ];

  const currentDate = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Overview Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex gap-4 items-center">
          <div className="p-3.5 bg-indigo-50 rounded-xl border border-indigo-100 text-indigo-600 shrink-0">
            <Trophy className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-900">Your Achievement Badges</h3>
            <p className="text-xs text-slate-400 mt-1">Unlock certificates directly backed by standard international contact center QA benchmarks.</p>
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl text-center shrink-0">
          <span className="text-[10px] text-slate-400 uppercase tracking-wider font-extrabold block">UNLOCKED CERTIFICATES</span>
          <span className="text-xl font-black text-slate-950 block mt-1">{completedCount} / {curriculum.length} Badges</span>
        </div>
      </div>

      {/* Graduation Certificate block (Shown when all 6 units are complete) */}
      {isFullyGraduated ? (
        <div className="bg-slate-900 border-2 border-indigo-500/30 text-white rounded-2xl p-8 relative overflow-hidden text-center space-y-6 max-w-3xl mx-auto shadow-xl">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-indigo-900/30 via-slate-900 to-slate-950 opacity-40 pointer-events-none"></div>
          
          <div className="relative z-10 space-y-4">
            <div className="w-16 h-16 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto border border-indigo-500/40">
              <GraduationCap className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <span className="text-indigo-400 text-[10px] font-black uppercase tracking-widest font-mono">InTalk Program Completion Diploma</span>
              <h2 className="text-2xl font-black tracking-tight text-white">English For Call Centers</h2>
            </div>

            <div className="border-y border-slate-800 py-6 max-w-md mx-auto space-y-3">
              <p className="text-slate-400 text-[11px] font-bold uppercase tracking-wider">This certifies that</p>
              <h3 className="text-xl font-extrabold text-white tracking-tight">{studentName}</h3>
              <p className="text-slate-400 text-[11px] font-medium leading-relaxed">
                has successfully completed all {curriculum.length} Units of the professional Call Center curriculum, qualifying under global QA and client communication standards.
              </p>
            </div>

            <div className="flex justify-between items-center max-w-sm mx-auto text-[10px] text-slate-500 font-bold font-mono pt-2">
              <div className="flex flex-col text-left">
                <span>DATE SECURED</span>
                <span className="text-slate-300 mt-1">{currentDate}</span>
              </div>
              <div className="flex flex-col text-right">
                <span>VERIFIED KEY</span>
                <span className="text-slate-300 mt-1 uppercase tracking-wide">ID-INTALK-{studentName.slice(0,3).toUpperCase()}-2026</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-slate-50 border border-slate-200 border-dashed rounded-xl p-8 text-center max-w-xl mx-auto space-y-3">
          <GraduationCap className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-slate-700 font-extrabold text-sm">Professional Graduation Diploma</h3>
          <p className="text-slate-400 text-xs leading-relaxed max-w-sm mx-auto">
            Complete all {curriculum.length} learning modules to secure your BPO graduation credentials. Maintain high quality review scores to unlock this certificate permanently in your portfolio!
          </p>
          <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden max-w-xs mx-auto mt-2">
            <div className="bg-indigo-600 h-2 rounded-full transition-all duration-300" style={{ width: `${(completedCount / curriculum.length) * 100}%` }}></div>
          </div>
        </div>
      )}

      {/* Grid of Badges */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {badges.map((badge) => {
          const isCompleted = completedProgress.some(p => p.unit_id === badge.id);

          return (
            <div 
              key={badge.id}
              className={`bg-white border rounded-xl p-5 flex gap-4 transition-all ${
                isCompleted 
                  ? 'border-slate-200 shadow-xs' 
                  : 'border-slate-100 bg-slate-50/50 opacity-60'
              }`}
            >
              <div className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 ${
                isCompleted 
                  ? badge.iconColor 
                  : 'bg-slate-200 border-slate-300 text-slate-400'
              }`}>
                {isCompleted ? (
                  <Award className="w-6 h-6" />
                ) : (
                  <Lock className="w-5 h-5 shrink-0" />
                )}
              </div>

              <div className="space-y-1.5 overflow-hidden">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest font-mono truncate block">
                    UNIT {badge.id.replace('unit-', '')} BADGE • PDF PG. {badge.pdfOriginPage}
                  </span>
                  {isCompleted && (
                    <span className="text-[10px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-sm font-bold flex items-center gap-1">
                      <CheckCircle className="w-3 h-3 shrink-0" />
                      UNLOCKED
                    </span>
                  )}
                </div>
                
                <h4 className={`text-xs font-black leading-tight ${isCompleted ? 'text-slate-900' : 'text-slate-400'}`}>
                  {badge.title}
                </h4>
                
                <p className="text-slate-500 text-xs leading-relaxed line-clamp-2">
                  {badge.description}
                </p>
                
                <p className="text-[10px] text-slate-400 font-bold block pt-1">
                  Req: {badge.requirement}
                </p>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
}
