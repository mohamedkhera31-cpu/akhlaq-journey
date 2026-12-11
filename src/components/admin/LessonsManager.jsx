import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import { useApp } from '../../store/AppStore.jsx';
import { MONTHS, WEEKS } from '../../data/curriculum.js';
import { lessonId } from '../../lib/utils.js';
import PptSection from '../media/PptSection.jsx';
import ZoomSection from '../media/ZoomSection.jsx';

function Flag({ ok, label }) {
  return ok ? (
    <span className="inline-flex items-center gap-1 text-emerald-700 font-bold" title={`${label}: جاهز`}><CheckCircle2 size={18} /> ✅</span>
  ) : (
    <span className="inline-flex items-center gap-1 text-amber-700 font-bold" title={`${label}: غير جاهز`}><AlertTriangle size={18} /> ⚠️</span>
  );
}

export default function LessonsManager() {
  const { lessons, files } = useApp();
  const [open, setOpen] = useState(null);

  return (
    <div className="space-y-4">
      <p className="text-ink-soft font-semibold">✅ جاهز · ⚠️ ينقصه شيء. اضغط على أي حصة لرفع الملف أو تعديل رابط زوم مباشرة من هنا.</p>
      {MONTHS.map((m) => (
        <div key={m.id} className="card overflow-hidden">
          <div className="bg-emerald-50 text-emerald-900 font-extrabold px-4 py-2">المحور {m.id}: {m.title}</div>
          <ul>
            {WEEKS.filter((w) => w.month === m.id).flatMap((w) => [1, 2].map((n) => ({ w, n }))).map(({ w, n }) => {
              const id = lessonId(w.id, n);
              const hasPpt = !!(files[id] || lessons[id]?.embedUrl || lessons[id]?.pptUrl);
              const hasZoom = !!lessons[id]?.zoomUrl;
              const isOpen = open === id;
              return (
                <li key={id} className="border-t border-ivory-200">
                  <div className="flex flex-wrap items-center gap-3 px-4 py-3">
                    <div className="min-w-[200px] flex-1">
                      <div className="font-extrabold">الأسبوع {w.id} · الحصة {n === 1 ? 'الأولى' : 'الثانية'}</div>
                      <div className="text-sm text-ink-soft">{n === 1 ? w.lesson1.storyTitle : w.lesson2.hadith}</div>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="flex items-center gap-1">عرض: <Flag ok={hasPpt} label="العرض التقديمي" /></span>
                      <span className="flex items-center gap-1">زوم: <Flag ok={hasZoom} label="تسجيل زوم" /></span>
                    </div>
                    <a className="btn btn-soft py-1.5 text-sm" href={`#/week/${w.id}?tab=l${n}`}><ExternalLink size={16} /> فتح الدرس</a>
                    <button className="btn btn-sky py-1.5 text-sm" onClick={() => setOpen(isOpen ? null : id)} aria-expanded={isOpen}>
                      {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />} إدارة
                    </button>
                  </div>
                  {isOpen && (
                    <div className="px-4 pb-4 grid lg:grid-cols-2 gap-4 bg-sky-50/40">
                      <PptSection lessonId={id} admin />
                      <ZoomSection lessonId={id} admin />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
