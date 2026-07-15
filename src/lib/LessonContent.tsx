import React from 'react';
import {
  Lightbulb, Globe, AlertTriangle, Brain, ClipboardCheck, MessageSquareText,
  Sparkles, BookOpen, Headphones, Mic, PenLine, Quote, GraduationCap, ListChecks
} from 'lucide-react';

/* ---------- inline bold/italic ---------- */
function inline(text: string): React.ReactNode {
  if (!/[*_]/.test(text)) return text;
  const parts = text.split('**');
  return parts.map((p, i) =>
    i % 2 ? <strong key={i} className="font-black text-slate-900 dark:text-white">{p}</strong> : p
  );
}

/* ---------- section styling by title keyword ---------- */
type Variant = { icon: React.ComponentType<any>; ring: string; bg: string; text: string; accent: string };
function variantFor(title: string): Variant {
  const t = title.toLowerCase();
  const map: [RegExp, Variant][] = [
    [/professional tip|coach|pro tip|tip:/, { icon: Lightbulb, ring: 'border-amber-200 dark:border-amber-900/50', bg: 'bg-amber-50 dark:bg-amber-950/20', text: 'text-amber-900 dark:text-amber-200', accent: 'text-amber-500' }],
    [/cultural/, { icon: Globe, ring: 'border-sky-200 dark:border-sky-900/50', bg: 'bg-sky-50 dark:bg-sky-950/20', text: 'text-sky-900 dark:text-sky-200', accent: 'text-sky-500' }],
    [/common mistakes|what not to say|avoid/, { icon: AlertTriangle, ring: 'border-rose-200 dark:border-rose-900/50', bg: 'bg-rose-50 dark:bg-rose-950/20', text: 'text-rose-900 dark:text-rose-200', accent: 'text-rose-500' }],
    [/critical thinking|discussion|warm-?up|reflection|self-assessment|self assessment/, { icon: Brain, ring: 'border-violet-200 dark:border-violet-900/50', bg: 'bg-violet-50 dark:bg-violet-950/20', text: 'text-violet-900 dark:text-violet-200', accent: 'text-violet-500' }],
    [/practice|activity|exercise|capstone|challenge|task|writing lab/, { icon: ClipboardCheck, ring: 'border-emerald-200 dark:border-emerald-900/50', bg: 'bg-emerald-50 dark:bg-emerald-950/20', text: 'text-emerald-900 dark:text-emerald-200', accent: 'text-emerald-500' }],
    [/dialogue|role.?play|scenario|simulation/, { icon: MessageSquareText, ring: 'border-indigo-200 dark:border-indigo-900/50', bg: 'bg-indigo-50/60 dark:bg-indigo-950/20', text: 'text-indigo-900 dark:text-indigo-200', accent: 'text-indigo-500' }],
    [/listening/, { icon: Headphones, ring: 'border-teal-200 dark:border-teal-900/50', bg: 'bg-teal-50 dark:bg-teal-950/20', text: 'text-teal-900 dark:text-teal-200', accent: 'text-teal-500' }],
    [/speaking|pronunciation/, { icon: Mic, ring: 'border-fuchsia-200 dark:border-fuchsia-900/50', bg: 'bg-fuchsia-50 dark:bg-fuchsia-950/20', text: 'text-fuchsia-900 dark:text-fuchsia-200', accent: 'text-fuchsia-500' }],
    [/writing|grammar/, { icon: PenLine, ring: 'border-cyan-200 dark:border-cyan-900/50', bg: 'bg-cyan-50 dark:bg-cyan-950/20', text: 'text-cyan-900 dark:text-cyan-200', accent: 'text-cyan-500' }],
    [/reading/, { icon: BookOpen, ring: 'border-slate-200 dark:border-slate-800', bg: 'bg-slate-50 dark:bg-slate-800/30', text: 'text-slate-800 dark:text-slate-200', accent: 'text-indigo-500' }],
    [/vocabulary/, { icon: ListChecks, ring: 'border-slate-200 dark:border-slate-800', bg: 'bg-slate-50 dark:bg-slate-800/30', text: 'text-slate-800 dark:text-slate-200', accent: 'text-indigo-500' }],
    [/next lesson|closing|overview/, { icon: GraduationCap, ring: 'border-slate-200 dark:border-slate-800', bg: 'bg-slate-50 dark:bg-slate-800/30', text: 'text-slate-800 dark:text-slate-200', accent: 'text-indigo-500' }],
  ];
  for (const [re, v] of map) if (re.test(t)) return v;
  return { icon: Sparkles, ring: 'border-slate-200 dark:border-slate-800', bg: 'bg-white dark:bg-slate-900/30', text: 'text-slate-800 dark:text-slate-200', accent: 'text-indigo-500' };
}

const SPEAKER = /^(Agent|Customer|Representative|Client|CSR|Caller|Rep|Supervisor|Student\s?[AB]?)\s*:\s*(.*)$/i;

/* ---------- body renderer ---------- */
function renderBody(lines: string[], keyBase: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let i = 0;
  let listBuf: { text: string; ordered: boolean }[] = [];

  const flushList = () => {
    if (!listBuf.length) return;
    const ordered = listBuf[0].ordered;
    const items = listBuf.map((it, k) => (
      <li key={k} className="leading-relaxed">{inline(it.text)}</li>
    ));
    nodes.push(
      ordered
        ? <ol key={`${keyBase}-ol-${nodes.length}`} className="list-decimal pl-5 space-y-1.5 my-2 text-slate-600 dark:text-slate-300 font-semibold marker:text-indigo-400 marker:font-bold">{items}</ol>
        : <ul key={`${keyBase}-ul-${nodes.length}`} className="list-disc pl-5 space-y-1.5 my-2 text-slate-600 dark:text-slate-300 font-semibold marker:text-indigo-400">{items}</ul>
    );
    listBuf = [];
  };

  while (i < lines.length) {
    const raw = lines[i];
    const s = raw.trim();
    if (!s) { flushList(); i++; continue; }

    // correct / incorrect pair(s)
    if (s.includes('✅') || s.includes('❌')) {
      flushList();
      const wrong = (s.match(/❌\s*([^✅❌]+)/g) || []).map(x => x.replace(/❌\s*/, '').trim());
      const right = (s.match(/✅\s*([^✅❌]+)/g) || []).map(x => x.replace(/✅\s*/, '').trim());
      nodes.push(
        <div key={`${keyBase}-mc-${i}`} className="flex flex-col sm:flex-row gap-2 my-1.5">
          {wrong[0] && (
            <div className="flex-1 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 rounded-lg px-3 py-2">
              <span className="text-[9px] font-black uppercase tracking-wider text-rose-400 block">Avoid</span>
              <span className="text-xs font-bold text-rose-800 dark:text-rose-300">{wrong[0]}</span>
            </div>
          )}
          {right[0] && (
            <div className="flex-1 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40 rounded-lg px-3 py-2">
              <span className="text-[9px] font-black uppercase tracking-wider text-emerald-500 block">Say instead</span>
              <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300">{right[0]}</span>
            </div>
          )}
        </div>
      );
      i++; continue;
    }

    // dialogue speaker line
    const sp = s.match(SPEAKER);
    if (sp) {
      flushList();
      const speaker = sp[1].replace(/\s+/g, ' ').trim();
      const utter: string[] = [];
      if (sp[2].trim()) utter.push(sp[2].trim());
      i++;
      while (i < lines.length) {
        const nx = lines[i].trim();
        if (!nx) { i++; break; }
        if (SPEAKER.test(nx) || /^[-*]|^\d+\.\s/.test(nx)) break;
        utter.push(nx);
        i++;
      }
      const isCustomer = /customer|client|caller/i.test(speaker);
      nodes.push(
        <div key={`${keyBase}-dlg-${i}`} className={`flex ${isCustomer ? 'justify-start' : 'justify-end'} my-1`}>
          <div className={`max-w-[85%] rounded-2xl px-3.5 py-2 border ${
            isCustomer
              ? 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-tl-sm'
              : 'bg-indigo-600 text-white border-indigo-600 rounded-tr-sm'
          }`}>
            <span className={`block text-[9px] font-black uppercase tracking-wider mb-0.5 ${isCustomer ? 'text-slate-400' : 'text-indigo-200'}`}>{speaker}</span>
            <span className={`text-xs font-semibold leading-relaxed ${isCustomer ? 'text-slate-700 dark:text-slate-200' : 'text-white'}`}>{utter.join(' ')}</span>
          </div>
        </div>
      );
      continue;
    }

    // list items
    const bullet = s.match(/^[-*]\s+(.*)$/);
    if (bullet) { listBuf.push({ text: bullet[1], ordered: false }); i++; continue; }
    const ol = s.match(/^\d+\.\s+(.*)$/);
    if (ol) { listBuf.push({ text: ol[1], ordered: true }); i++; continue; }

    // fill-in blank line
    if (/_{4,}/.test(s)) {
      flushList();
      nodes.push(
        <p key={`${keyBase}-fb-${i}`} className="text-xs font-semibold text-slate-500 dark:text-slate-400 leading-relaxed my-1">
          {inline(s.replace(/_{4,}/g, '______'))}
        </p>
      );
      i++; continue;
    }

    // plain paragraph
    flushList();
    nodes.push(
      <p key={`${keyBase}-p-${i}`} className="text-xs text-slate-600 dark:text-slate-300 font-semibold leading-relaxed my-1.5">
        {inline(s)}
      </p>
    );
    i++;
  }
  flushList();
  return nodes;
}

/* ---------- main ---------- */
export const LessonContent: React.FC<{ content: string }> = ({ content }) => {
  if (!content) return null;
  const lines = content.split('\n');

  // split into sections by ### header
  const sections: { title: string | null; body: string[] }[] = [];
  let cur: { title: string | null; body: string[] } = { title: null, body: [] };
  for (const l of lines) {
    const h = l.trim().match(/^###\s+(.*)$/);
    if (h) {
      if (cur.title !== null || cur.body.some(x => x.trim())) sections.push(cur);
      cur = { title: h[1].trim(), body: [] };
    } else {
      cur.body.push(l);
    }
  }
  if (cur.title !== null || cur.body.some(x => x.trim())) sections.push(cur);

  return (
    <div className="space-y-4">
      {sections.map((sec, idx) => {
        if (sec.title === null) {
          return <div key={idx}>{renderBody(sec.body, `s${idx}`)}</div>;
        }
        const v = variantFor(sec.title);
        const Icon = v.icon;
        return (
          <section key={idx} className={`rounded-xl border ${v.ring} ${v.bg} overflow-hidden`}>
            <div className="flex items-center gap-2 px-4 pt-3 pb-2">
              <div className={`w-6 h-6 rounded-lg bg-white/70 dark:bg-slate-900/50 border border-black/5 flex items-center justify-center shrink-0 ${v.accent}`}>
                <Icon className="w-3.5 h-3.5" />
              </div>
              <h4 className={`text-[11px] font-black uppercase tracking-wider ${v.text}`}>{sec.title}</h4>
            </div>
            <div className="px-4 pb-3">{renderBody(sec.body, `s${idx}`)}</div>
          </section>
        );
      })}
    </div>
  );
};

export default LessonContent;
