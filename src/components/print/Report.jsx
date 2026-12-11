import React from 'react';
import { ArrowRight, Check, Circle, Printer } from 'lucide-react';
import { useApp } from '../../store/AppStore.jsx';
import { MONTHS, WEEKS } from '../../data/curriculum.js';
import { TASKS, getEntry, studentStats, levelLabel } from '../../lib/progress.js';
import { fmtDate } from '../../lib/utils.js';
import { Star8 } from '../ui.jsx';

export const scopeInfo = (scope) => {
  if (scope === 'all') return { title: 'التقرير النهائي للمنهج (12 أسبوعاً)', weeks: WEEKS, short: 'المنهج كاملاً' };
  const m = MONTHS.find((x) => x.id === Number(scope)) || MONTHS[0];
  return { title: `تقرير المحور ${m.id}: ${m.title}`, weeks: WEEKS.filter((w) => w.month === m.id), short: `المحور ${m.id}: ${m.title}` };
};

function narrative(name, rate, st) {
  if (rate >= 80) return `ما شاء الله، أظهر ${name} التزاماً جميلاً وحرصاً واضحاً على تطبيق القيم في حياته اليومية. أنجز ${st.challenge} من ${st.totalWeeks} تحديات عملية، وهذا يدل على نموّ حقيقي في سلوكه. نشجّعه على الاستمرار ونفخر بمسيرته.`;
  if (rate >= 50) return `يسير ${name} بخطى ثابتة، وقد ظهر تطوّر طيّب في سلوكه وتفاعله مع القيم. أنجز ${st.challenge} من ${st.totalWeeks} تحديات عملية. نتطلّع إلى مزيد من التقدّم، ونوصي بتشجيعه على تطبيق التحدي الأسبوعي في البيت يوماً بيوم.`;
  return `بدأ ${name} رحلته مع القيم بخطوات أولى مباركة، وكل خطوة صغيرة لها قيمتها. نوصي بتشجيعه ومشاركته فرحة الإنجاز، وتخصيص وقت قصير يومياً لمراجعة التحدي معه، وسيزداد تفاعله بإذن الله.`;
}

export default function Report({ sid, scope }) {
  const { state } = useApp();
  const s = state.students.find((x) => x.id === sid);
  if (!s) return <p className="p-6">لم يُعثر على الطالب.</p>;
  const info = scopeInfo(scope);
  const st = studentStats(state, sid, info.weeks);
  const notes = info.weeks.map((w) => ({ w, e: getEntry(state, sid, w.id) })).filter((x) => x.e.note.trim());

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8">
      <style>{'@page { size: A4 portrait; margin: 14mm; }'}</style>
      <div className="no-print flex items-center justify-between mb-4">
        <a href="#/admin?tab=students" className="inline-flex items-center gap-1 font-bold text-sky-700"><ArrowRight size={18} /> رجوع</a>
        <button className="btn btn-primary" onClick={() => window.print()}><Printer size={18} /> طباعة / حفظ PDF</button>
      </div>

      <article className="print-page bg-white rounded-3xl border border-ivory-200 shadow-sm p-8 space-y-6">
        <header className="text-center border-b-2 border-gold-300 pb-5">
          <Star8 size={44} className="mx-auto text-gold-500" />
          <h1 className="text-3xl font-extrabold mt-2">{info.title}</h1>
          <p className="text-ink-soft font-semibold mt-1">رحلة الأخلاق الجميلة — المنهج المصاحب التربوي والأخلاقي</p>
        </header>

        <section className="grid sm:grid-cols-2 gap-3 font-bold">
          <div>الطالب: <span className="text-emerald-700">{s.name}</span></div>
          <div>المرحلة: {s.grade} · مستوى {levelLabel(s.level)}</div>
          <div>تاريخ التقرير: {fmtDate(Date.now())}</div>
          <div>النطاق: {info.short}</div>
        </section>

        <section className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
          {[['نسبة الإنجاز', `${st.pct}%`], ['الحصص المحضورة', `${st.lessons}/${st.totalLessons}`], ['التحديات المنجزة', `${st.challenge}/${st.totalWeeks}`], ['النقاط', st.points]].map(([l, v]) => (
            <div key={l} className="rounded-2xl bg-sky-50 border border-sky-100 py-3"><div className="text-2xl font-extrabold">{v}</div><div className="text-sm font-bold text-ink-soft">{l}</div></div>
          ))}
        </section>

        <section>
          <h2 className="font-extrabold text-xl mb-2">القيم والمهام الأسبوعية</h2>
          <table className="w-full text-center border-collapse text-sm">
            <thead><tr className="bg-emerald-50"><th className="p-2 text-start">الأسبوع / القيمة</th>{TASKS.map((t) => <th key={t.key} className="p-2">{t.short}</th>)}</tr></thead>
            <tbody>
              {info.weeks.map((w) => {
                const e = getEntry(state, sid, w.id);
                return (
                  <tr key={w.id} className="border-t border-ivory-200">
                    <td className="p-2 text-start font-bold">{w.id}. {w.value}</td>
                    {TASKS.map((t) => <td key={t.key} className="p-2">{e[t.key] ? <Check size={18} className="inline text-emerald-600" /> : <Circle size={14} className="inline text-sky-200" />}</td>)}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>

        <section>
          <h2 className="font-extrabold text-xl mb-2">ملاحظات المشرف التربوية</h2>
          {notes.length ? (
            <ul className="space-y-2">{notes.map(({ w, e }) => <li key={w.id} className="rounded-2xl bg-ivory-100 px-4 py-2"><b>الأسبوع {w.id} ({w.value}):</b> {e.note}</li>)}</ul>
          ) : <p className="text-ink-soft font-semibold">لا توجد ملاحظات مسجّلة في هذه الفترة.</p>}
        </section>

        <section className="rounded-2xl bg-gold-100 border border-gold-300 p-5">
          <h2 className="font-extrabold text-xl mb-1">كلمة تربوية</h2>
          <p className="leading-loose font-semibold">{narrative(s.name, st.pct, st)}</p>
        </section>

        <footer className="flex justify-between pt-6 font-bold text-ink-soft">
          <span>توقيع المشرف: ....................</span>
          <span>توقيع ولي الأمر: ....................</span>
        </footer>
      </article>
    </div>
  );
}
