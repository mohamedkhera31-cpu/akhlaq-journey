import React from 'react';
import { FileText, Video, Users2 } from 'lucide-react';
import { useApp } from '../../store/AppStore.jsx';
import { WEEKS } from '../../data/curriculum.js';
import { studentStats, levelLabel } from '../../lib/progress.js';
import { lessonId } from '../../lib/utils.js';
import { ProgressBar } from '../ui.jsx';

function Ring({ pct }) {
  const r = 52, c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 130 130" className="w-40 h-40" role="img" aria-label={`نسبة الإتمام ${pct}%`}>
      <circle cx="65" cy="65" r={r} fill="none" stroke="#e0f2fe" strokeWidth="14" />
      <circle cx="65" cy="65" r={r} fill="none" stroke="#059669" strokeWidth="14" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} transform="rotate(-90 65 65)" style={{ transition: 'stroke-dashoffset .8s' }} />
      <text x="65" y="74" textAnchor="middle" fontSize="28" fontWeight="800" fill="#23424F">{pct}%</text>
    </svg>
  );
}

export default function Overview() {
  const { state, lessons: lessonMeta, files } = useApp();
  const stats = state.students.map((s) => ({ s, st: studentStats(state, s.id) }));
  const tasks = stats.reduce((a, x) => a + x.st.tasks, 0);
  const total = stats.reduce((a, x) => a + x.st.totalTasks, 0);
  const lessons = stats.reduce((a, x) => a + x.st.lessons, 0);
  const totalLessons = stats.reduce((a, x) => a + x.st.totalLessons, 0);
  const pct = total ? Math.round((tasks / total) * 100) : 0;

  const ids = WEEKS.flatMap((w) => [lessonId(w.id, 1), lessonId(w.id, 2)]);
  const pptCount = ids.filter((i) => files[i] || lessonMeta[i]?.embedUrl || lessonMeta[i]?.pptUrl).length;
  const zoomCount = ids.filter((i) => lessonMeta[i]?.zoomUrl).length;

  return (
    <div className="space-y-6">
      <div className="grid lg:grid-cols-3 gap-5">
        <div className="card p-6 flex items-center gap-5">
          <Ring pct={pct} />
          <div>
            <h3 className="font-extrabold text-lg">إتمام المنهج الكلي</h3>
            <p className="text-ink-soft font-semibold">12 أسبوعاً · 24 حصة</p>
            <p className="mt-2 font-bold">{lessons} من {totalLessons} حصة حُضرت</p>
            <p className="font-bold">{tasks} من {total} مهمة أُنجزت</p>
          </div>
        </div>

        <div className="card p-6 lg:col-span-2">
          <h3 className="font-extrabold text-lg mb-3 flex items-center gap-2"><Users2 size={20} /> مقارنة سريعة بين الطلاب</h3>
          <div className="space-y-4">
            {stats.map(({ s, st }) => (
              <div key={s.id} className="rounded-2xl bg-sky-50/60 border border-sky-100 p-3">
                <div className="flex justify-between font-extrabold">
                  <span>{s.name} <span className="text-sm text-ink-soft font-semibold">({s.grade} · {levelLabel(s.level)})</span></span>
                  <span className="text-gold-700">{st.points} نقطة</span>
                </div>
                <Row label="الأنشطة" v={st.hadith + st.scenario} max={24} color="bg-sky-500" />
                <Row label="التحديات" v={st.challenge} max={12} color="bg-gold-500" />
                <Row label="الحصص" v={st.lessons} max={24} color="bg-emerald-500" />
              </div>
            ))}
            {stats.length === 0 && <p className="text-ink-soft">أضف طلاباً من تبويب «الطلاب».</p>}
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        <Ready icon={FileText} title="جاهزية العروض التقديمية" n={pptCount} color="bg-sky-500" sub="حصة لها ملف باوربوينت/PDF أو رابط عرض" />
        <Ready icon={Video} title="جاهزية تسجيلات زوم" n={zoomCount} color="bg-emerald-500" sub="حصة مرتبطة برابط تسجيل زوم" />
      </div>
    </div>
  );
}

function Row({ label, v, max, color }) {
  return (
    <div className="mt-2">
      <div className="flex justify-between text-sm font-bold"><span>{label}</span><span>{v} / {max}</span></div>
      <ProgressBar value={(v / max) * 100} color={color} height="h-2.5" label={label} />
    </div>
  );
}

function Ready({ icon: Icon, title, n, color, sub }) {
  return (
    <div className="card p-6">
      <div className="flex items-center gap-3">
        <span className="w-12 h-12 rounded-2xl bg-sky-50 flex items-center justify-center text-sky-700"><Icon size={24} /></span>
        <div>
          <h3 className="font-extrabold text-lg">{title}</h3>
          <p className="text-sm text-ink-soft font-semibold">{sub}</p>
        </div>
        <span className="ms-auto text-3xl font-extrabold">{n}<span className="text-base text-ink-soft"> / 24</span></span>
      </div>
      <div className="mt-3"><ProgressBar value={(n / 24) * 100} color={color} label={title} /></div>
    </div>
  );
}
