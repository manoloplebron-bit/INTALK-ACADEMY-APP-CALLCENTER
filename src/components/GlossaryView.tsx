import React, { useMemo, useState } from 'react';
import { CURRICULUM } from '../data/curriculum';
import { Search, Volume2, BookOpen, X } from 'lucide-react';

function speak(text: string) {
  try {
    const synth = window.speechSynthesis;
    if (!synth) return;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = 0.9;
    const v = synth.getVoices().find(x => /en[-_]US/i.test(x.lang)) || synth.getVoices().find(x => /^en/i.test(x.lang));
    if (v) u.voice = v;
    synth.speak(u);
  } catch { /* ignore */ }
}

interface Term { english: string; definition: string; example?: string; unit: number; unitTitle: string; }

export default function GlossaryView() {
  const [query, setQuery] = useState('');

  const terms = useMemo<Term[]>(() => {
    const map = new Map<string, Term>();
    for (const u of CURRICULUM) {
      for (const l of u.lessons) {
        for (const v of l.vocabulary) {
          if (!map.has(v.english.toLowerCase())) {
            map.set(v.english.toLowerCase(), {
              english: v.english, definition: v.definition, example: v.example,
              unit: u.number, unitTitle: u.title,
            });
          }
        }
      }
    }
    return Array.from(map.values()).sort((a, b) => a.english.localeCompare(b.english));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return terms;
    return terms.filter(t =>
      t.english.toLowerCase().includes(q) ||
      t.definition.toLowerCase().includes(q) ||
      (t.example || '').toLowerCase().includes(q)
    );
  }, [terms, query]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-9 h-9 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white leading-tight">BPO English Glossary</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">{terms.length} key terms across all {CURRICULUM.length} units. Tap a word to hear it.</p>
          </div>
        </div>

        <div className="relative mt-4">
          <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search a term, definition, or example..."
            aria-label="Search glossary"
            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-indigo-500 focus:outline-hidden py-2.5 pl-9 pr-9 rounded-lg text-sm text-slate-800 dark:text-slate-100 font-medium transition-all"
          />
          {query && (
            <button onClick={() => setQuery('')} aria-label="Clear search" className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <p className="text-[11px] text-slate-400 font-semibold mt-2">{filtered.length} result{filtered.length === 1 ? '' : 's'}</p>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-slate-400 text-sm font-semibold">No terms match "{query}".</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((t, i) => (
            <div key={i} className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 bg-white dark:bg-slate-900/40 hover:border-indigo-300 hover:shadow-sm transition-all">
              <div className="flex items-center gap-2 mb-1.5">
                <button
                  type="button"
                  onClick={() => speak(t.english)}
                  aria-label={`Hear ${t.english}`}
                  title={`Hear "${t.english}"`}
                  className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-100 dark:border-indigo-900 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0 hover:bg-indigo-100 active:scale-90 transition-all cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                </button>
                <h4 className="text-sm font-black text-slate-900 dark:text-white leading-tight">{t.english}</h4>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold leading-relaxed">{t.definition}</p>
              {t.example && <p className="text-[11px] text-slate-400 italic mt-2 border-l-2 border-indigo-200 dark:border-indigo-900 pl-2">"{t.example}"</p>}
              <span className="inline-block mt-2.5 text-[9px] font-black uppercase tracking-wider text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">Unit {t.unit}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
