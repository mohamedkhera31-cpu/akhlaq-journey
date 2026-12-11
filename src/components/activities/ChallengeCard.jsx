import React from 'react';
import { CheckCircle2, Flame, Target } from 'lucide-react';
import { DAYS } from '../../data/curriculum.js';
import { fireConfetti, SectionTitle } from '../ui.jsx';
import { DAY_PTS } from '../../lib/progress.js';

/** بطاقة التحدي الأسبوعي: قائمة تحقق لأيام الأسبوع + زر «أنجزت التحدي!» */
export default function ChallengeCard({ challenge, entry, onDay, onDone }) {
  const count = entry.days.filter(Boolean).length;
  const toggle = (i) => {
    onDay(i, !entry.days[i]);
    if (!entry.days[i] && count + 1 === 7) fireConfetti();
  };

  return (
    <div className="card p-5 border-gold-300 bg-gradient-to-br from-white to-gold-100/60">
      <SectionTitle icon={Target} tone="text-gold-700">التحدي العملي للأسبوع</SectionTitle>
      <h4 className="text-2xl font-extrabold">{challenge.title}</h4>
      <p className="text-lg mt-1 font-semibold">{challenge.desc}</p>

      <div className="mt-5">
        <div className="flex items-center justify-between font-bold mb-2">
          <span className="flex items-center gap-1"><Flame size={18} className="text-gold-600" /> تابع تنفيذك كل يوم</span>
          <span className="text-sm text-ink-soft">{count} / 7 أيام · +{DAY_PTS} نقطة لكل يوم</span>
        </div>
        <div className="grid grid-cols-7 gap-2">
          {DAYS.map((d, i) => (
            <button
              key={d}
              onClick={() => toggle(i)}
              aria-pressed={entry.days[i]}
              className={`rounded-2xl py-3 text-sm font-extrabold border-2 transition active:scale-95 ${entry.days[i] ? 'bg-emerald-500 border-emerald-500 text-white animate-pop' : 'bg-white border-sky-100 hover:border-sky-300'}`}
            >
              <div>{d}</div>
              <div className="mt-1 h-5 flex justify-center">{entry.days[i] ? <CheckCircle2 size={20} /> : <span className="w-4 h-4 rounded-full border-2 border-sky-200 mt-0.5" />}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5">
        {entry.challenge ? (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 font-extrabold px-4 py-3 flex items-center gap-2">
            <CheckCircle2 /> بارك الله فيك! أنجزت تحدي هذا الأسبوع 🌟
          </div>
        ) : (
          <button className="btn btn-gold text-lg w-full sm:w-auto" onClick={() => { onDone(); fireConfetti(); }}>
            <CheckCircle2 size={22} /> أنجزت التحدي!
          </button>
        )}
      </div>
    </div>
  );
}
