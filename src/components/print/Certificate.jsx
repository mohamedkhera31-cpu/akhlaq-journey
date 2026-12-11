import React from 'react';
import { ArrowRight, Printer } from 'lucide-react';
import { useApp } from '../../store/AppStore.jsx';
import { MONTHS } from '../../data/curriculum.js';
import { fmtDate } from '../../lib/utils.js';
import { Star8 } from '../ui.jsx';

function Corner({ className }) {
  return (
    <svg viewBox="0 0 100 100" className={`absolute w-24 h-24 ${className}`} aria-hidden="true">
      <g fill="none" stroke="#D4A017" strokeWidth="2">
        <path d="M4 96 V4 H96" />
        <path d="M12 96 V12 H96" strokeWidth="1" />
      </g>
      <g transform="translate(14 14)"><Star8 size={30} fill="#E8BE4F" stroke="#B8860B" /></g>
    </svg>
  );
}

export default function Certificate({ sid, scope }) {
  const { state } = useApp();
  const s = state.students.find((x) => x.id === sid);
  if (!s) return <p className="p-6">لم يُعثر على الطالب.</p>;
  const month = MONTHS.find((m) => m.id === Number(scope));
  const text = month ? `لإتمامه المحور ${month.id}: «${month.title}» من المنهج التربوي والأخلاقي بإتقان وحسن خلق` : 'لإتمامه المنهج التربوي والأخلاقي كاملاً (12 أسبوعاً) بإتقان وحسن خلق';

  return (
    <div className="p-4">
      <style>{'@page { size: A4 landscape; margin: 0; } @media print { html, body { width: 297mm; height: 210mm; } .cert { width: 297mm !important; height: 210mm !important; max-width: none !important; border-radius: 0 !important; } }'}</style>
      <div className="no-print max-w-5xl mx-auto flex items-center justify-between mb-4">
        <a href="#/admin?tab=students" className="inline-flex items-center gap-1 font-bold text-sky-700"><ArrowRight size={18} /> رجوع</a>
        <button className="btn btn-primary" onClick={() => window.print()}><Printer size={18} /> طباعة / حفظ PDF</button>
      </div>

      <div className="cert print-page relative mx-auto bg-white overflow-hidden text-center rounded-3xl shadow-lg" style={{ aspectRatio: '297 / 210', maxWidth: 1060, width: '100%' }}>
        <div className="absolute inset-3 border-[3px] border-gold-500 rounded-xl" />
        <div className="absolute inset-5 border border-gold-400 rounded-lg" />
        <Corner className="top-6 start-6" />
        <Corner className="top-6 end-6 -scale-x-100" />
        <Corner className="bottom-6 start-6 -scale-y-100" />
        <Corner className="bottom-6 end-6 -scale-100" />
        <Star8 size={420} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-sky-50" />

        <div className="relative h-full flex flex-col items-center justify-center px-24 py-10">
          <Star8 size={56} className="text-gold-500" />
          <h1 className="text-5xl font-extrabold text-emerald-700 mt-2">شهادة تقدير</h1>
          <p className="text-xl font-bold text-ink-soft mt-4">تتشرف رحلة الأخلاق الجميلة بمنح</p>
          <div className="text-5xl font-extrabold text-gold-600 my-4 border-b-2 border-gold-300 px-10 pb-2">{s.name}</div>
          <p className="text-2xl font-bold leading-loose max-w-3xl">{text}</p>
          <p className="text-lg font-bold text-ink-soft mt-3">فبارك الله فيه ونفع به، وجعله قدوة حسنة في أخلاقه وسلوكه 🌱</p>
          <div className="w-full flex justify-between items-end mt-8 font-bold text-ink-soft">
            <span>التاريخ: {fmtDate(Date.now())}</span>
            <span>توقيع المشرف: ....................</span>
          </div>
        </div>
      </div>
    </div>
  );
}
