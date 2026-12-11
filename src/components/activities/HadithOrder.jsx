import React, { useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, Shuffle, Sparkles, CheckCircle2 } from 'lucide-react';
import { shuffle } from '../../lib/utils.js';
import { fireConfetti, SectionTitle } from '../ui.jsx';

function makePieces(text, level) {
  const tokens = text.trim().split(/\s+/);
  const size = level === 'leader' ? 1 : tokens.length > 10 ? 3 : 2;
  const out = [];
  for (let i = 0; i < tokens.length; i += size) out.push({ i: out.length, t: tokens.slice(i, i + size).join(' ') });
  return out;
}

/** لعبة ترتيب كلمات الحديث: اضغط على القطع بالترتيب الصحيح (أو اضغط على قطعة موضوعة لإرجاعها). */
export default function HadithOrder({ text, level, done, onComplete }) {
  const pieces = useMemo(() => makePieces(text, level), [text, level]);
  const n = pieces.length;
  const [pool, setPool] = useState(() => shuffle(pieces));
  const [slots, setSlots] = useState(() => Array(n).fill(null));
  const [msg, setMsg] = useState(null);
  const [won, setWon] = useState(false);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);

  const reset = () => {
    clearTimeout(timer.current);
    setPool(shuffle(pieces));
    setSlots(Array(n).fill(null));
    setMsg(null);
    setWon(false);
  };

  const place = (p) => {
    if (won) return;
    const idx = slots.findIndex((s) => s === null);
    if (idx === -1) return;
    const next = [...slots];
    next[idx] = { ...p, locked: false };
    setSlots(next);
    setPool(pool.filter((x) => x.i !== p.i));
    setMsg(null);
    if (next.every(Boolean)) check(next);
  };

  const unplace = (idx) => {
    const s = slots[idx];
    if (!s || s.locked || won) return;
    const next = [...slots];
    next[idx] = null;
    setSlots(next);
    setPool([...pool, { i: s.i, t: s.t }]);
  };

  const check = (arr) => {
    const wrong = arr.map((s, k) => s.i !== k);
    if (!wrong.some(Boolean)) {
      setWon(true);
      setMsg({ ok: true, text: 'ما شاء الله! أتقنت ترتيب الحديث 🌟' });
      fireConfetti();
      if (!done) onComplete?.();
      return;
    }
    const good = wrong.filter((w) => !w).length;
    setMsg({ ok: false, text: `قريب جداً! ${good} من ${n} في مكانها الصحيح (باللون الأخضر). سنعيد لك الباقي لتجرّبه من جديد 💪` });
    setSlots(arr.map((s, k) => ({ ...s, locked: !wrong[k], bad: wrong[k] })));
    timer.current = setTimeout(() => {
      setSlots((cur) => cur.map((s) => (s && s.bad ? null : s)));
      setPool((cur) => [...cur, ...arr.filter((s, k) => wrong[k]).map((s) => ({ i: s.i, t: s.t }))]);
    }, 1300);
  };

  return (
    <div className="card p-5">
      <SectionTitle icon={Sparkles} tone="text-gold-700">لعبة ترتيب الحديث</SectionTitle>
      <p className="text-ink-soft font-semibold mb-4">
        {level === 'leader' ? 'رتّب كلمات الحديث الشريف كما سمعتها، كلمةً كلمة.' : 'رتّب مقاطع الحديث الشريف: اضغط على المقطع الذي يأتي أولاً ثم الذي بعده.'}
      </p>

      <div className="flex flex-wrap gap-2 min-h-[64px] rounded-2xl bg-sky-50 border-2 border-dashed border-sky-200 p-3 mb-4 hadith-text" aria-label="مكان الترتيب">
        {slots.map((s, k) => (
          <button
            key={k}
            onClick={() => unplace(k)}
            disabled={!s}
            className={`min-w-[56px] h-11 px-3 rounded-xl text-xl font-bold border-2 transition ${
              !s ? 'bg-white/60 border-sky-100' : s.locked || won ? 'bg-emerald-100 border-emerald-400 text-emerald-900' : s.bad ? 'bg-amber-100 border-amber-300 text-amber-900 animate-pop' : 'bg-white border-sky-300 text-ink'
            }`}
          >
            {s ? s.t : <span className="text-sky-200 text-base font-extrabold">{k + 1}</span>}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 mb-4 hadith-text" aria-label="القطع المتاحة">
        {pool.map((p) => (
          <button key={p.i} onClick={() => place(p)} className="h-11 px-4 rounded-xl text-xl font-bold bg-gold-100 border-2 border-gold-300 hover:bg-gold-300 active:scale-95 transition">
            {p.t}
          </button>
        ))}
      </div>

      {msg && (
        <div className={`rounded-2xl px-4 py-3 font-bold mb-3 animate-pop ${msg.ok ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-sky-50 text-sky-800 border border-sky-100'}`}>
          {msg.text}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <button className="btn btn-soft" onClick={reset}>{won ? <RotateCcw size={18} /> : <Shuffle size={18} />} {won ? 'العب مرة أخرى' : 'إعادة الخلط'}</button>
        {done && <span className="flex items-center gap-1 font-bold text-emerald-700"><CheckCircle2 size={18} /> أنجزت هذا النشاط</span>}
      </div>
    </div>
  );
}
