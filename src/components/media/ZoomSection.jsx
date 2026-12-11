import React, { useEffect, useState } from 'react';
import { Copy, PlayCircle, Save, Video } from 'lucide-react';
import { useApp } from '../../store/AppStore.jsx';
import { copyText, normalizeUrl } from '../../lib/utils.js';
import { EmptyNote, SectionTitle } from '../ui.jsx';

/** قسم «تسجيل الحلقة (Zoom)» */
export default function ZoomSection({ lessonId, admin }) {
  const { lessons, setLesson, showToast } = useApp();
  const saved = lessons[lessonId] || {};
  const [d, setD] = useState({ zoomUrl: saved.zoomUrl || '', zoomPass: saved.zoomPass || '', zoomNote: saved.zoomNote || '' });
  useEffect(() => setD({ zoomUrl: saved.zoomUrl || '', zoomPass: saved.zoomPass || '', zoomNote: saved.zoomNote || '' }), [saved.zoomUrl, saved.zoomPass, saved.zoomNote, lessonId]);

  const save = () => {
    setLesson(lessonId, { zoomUrl: normalizeUrl(d.zoomUrl), zoomPass: d.zoomPass.trim(), zoomNote: d.zoomNote.trim() });
    showToast('تم حفظ بيانات التسجيل ✅');
  };

  if (admin) {
    const f = (k) => ({ value: d[k], onChange: (e) => setD({ ...d, [k]: e.target.value }) });
    return (
      <div className="card p-5">
        <SectionTitle icon={Video} tone="text-emerald-700">تسجيل الحلقة (Zoom)</SectionTitle>
        <div className="grid md:grid-cols-2 gap-3">
          <div className="md:col-span-2">
            <label className="font-bold block mb-1" htmlFor={`zu-${lessonId}`}>رابط التسجيل</label>
            <input id={`zu-${lessonId}`} className="input" dir="ltr" placeholder="https://zoom.us/rec/share/…" {...f('zoomUrl')} />
          </div>
          <div>
            <label className="font-bold block mb-1" htmlFor={`zp-${lessonId}`}>كلمة مرور التسجيل (اختياري)</label>
            <input id={`zp-${lessonId}`} className="input" dir="ltr" {...f('zoomPass')} />
          </div>
          <div>
            <label className="font-bold block mb-1" htmlFor={`zn-${lessonId}`}>ملاحظة سريعة للدرس</label>
            <input id={`zn-${lessonId}`} className="input" placeholder="مثال: ركّزوا على الدقيقة 10" {...f('zoomNote')} />
          </div>
        </div>
        <button className="btn btn-primary mt-3" onClick={save}><Save size={18} /> حفظ</button>
      </div>
    );
  }

  return (
    <div className="card p-5">
      <SectionTitle icon={Video} tone="text-emerald-700">تسجيل الحلقة (Zoom)</SectionTitle>
      {!saved.zoomUrl ? (
        <EmptyNote>سيتم إضافة تسجيل الحلقة قريباً بإذن الله 🌿</EmptyNote>
      ) : (
        <div className="space-y-3">
          {saved.zoomNote && <p className="rounded-2xl bg-gold-100 border border-gold-300 px-4 py-2 font-semibold">📝 {saved.zoomNote}</p>}
          <div className="flex flex-wrap gap-3">
            <a className="btn btn-primary text-lg" href={saved.zoomUrl} target="_blank" rel="noopener noreferrer"><PlayCircle size={22} /> شاهد تسجيل الحلقة</a>
            {saved.zoomPass && (
              <button className="btn btn-soft" onClick={async () => showToast((await copyText(saved.zoomPass)) ? 'تم نسخ كلمة المرور ✅' : 'تعذّر النسخ، انسخها يدوياً', 'ok')}>
                <Copy size={18} /> نسخ كلمة المرور
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
