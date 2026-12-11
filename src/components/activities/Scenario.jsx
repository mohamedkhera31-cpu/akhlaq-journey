import React, { useState } from 'react';
import { CheckCircle2, HelpCircle, Lightbulb } from 'lucide-react';
import { fireConfetti, SectionTitle } from '../ui.jsx';

/** موقف واختيار: «ماذا تفعل لو...؟» */
export default function Scenario({ sc, level, done, onComplete }) {
  const [picked, setPicked] = useState(null);
  const [solved, setSolved] = useState(false);

  const pick = (i) => {
    if (solved) return;
    setPicked(i);
    if (i === sc.answer) {
      setSolved(true);
      fireConfetti();
      if (!done) onComplete?.();
    }
  };

  const o = picked !== null ? sc.options[picked] : null;
  const letters = ['أ', 'ب', 'ج'];

  return (
    <div className="card p-5">
      <SectionTitle icon={HelpCircle} tone="text-sky-700">موقف واختيار: ماذا تفعل لو…؟</SectionTitle>
      <p className="text-lg font-bold leading-relaxed">
        {sc.q} {level === 'leader' && <span className="text-ink-soft">{sc.extra}</span>}
      </p>

      <div className="grid gap-3 mt-4">
        {sc.options.map((op, i) => {
          const isPicked = picked === i;
          const good = isPicked && i === sc.answer;
          const soft = isPicked && i !== sc.answer;
          return (
            <button
              key={i}
              onClick={() => pick(i)}
              disabled={solved && !isPicked}
              className={`flex items-center gap-3 text-start rounded-2xl border-2 px-4 py-3 font-bold transition ${
                good ? 'bg-emerald-50 border-emerald-400' : soft ? 'bg-amber-50 border-amber-300' : 'bg-white border-sky-100 hover:border-sky-300 hover:bg-sky-50'
              } disabled:opacity-50`}
            >
              <span className={`w-9 h-9 shrink-0 rounded-full flex items-center justify-center font-extrabold ${good ? 'bg-emerald-500 text-white' : 'bg-sky-100 text-sky-800'}`}>{letters[i]}</span>
              <span>{op.t}</span>
            </button>
          );
        })}
      </div>

      {o && (
        <div className={`mt-4 rounded-2xl px-4 py-3 font-bold animate-pop ${solved ? 'bg-emerald-50 text-emerald-900 border border-emerald-200' : 'bg-amber-50 text-amber-900 border border-amber-200'}`}>
          {o.fb}
        </div>
      )}
      {solved && level === 'leader' && sc.think && (
        <div className="mt-3 flex gap-2 rounded-2xl bg-gold-100 border border-gold-300 px-4 py-3 font-semibold animate-fadeUp">
          <Lightbulb className="shrink-0 text-gold-600" size={22} /> <span><b>فكّر قليلاً:</b> {sc.think}</span>
        </div>
      )}
      {(done || solved) && <div className="mt-3 flex items-center gap-1 font-bold text-emerald-700"><CheckCircle2 size={18} /> أنجزت هذا النشاط</div>}
    </div>
  );
}
