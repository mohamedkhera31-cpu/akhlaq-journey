import React, { useEffect, useState } from 'react';
import { Check, CheckCheck } from 'lucide-react';
import { useApp } from '../../store/AppStore.jsx';
import { MONTHS, WEEKS } from '../../data/curriculum.js';
import { TASKS, entryDone, getEntry, studentStats } from '../../lib/progress.js';
import { ProgressBar } from '../ui.jsx';

function Note({ value, onSave, label }) {
  const [v, setV] = useState(value);
  useEffect(() => setV(value), [value]);
  return (
    <textarea
      rows={2}
      aria-label={label}
      className="input text-sm min-w-[180px]"
      placeholder="ملاحظة تربوية…"
      value={v}
      onChange={(e) => setV(e.target.value)}
      onBlur={() => v !== value && onSave(v)}
    />
  );
}

export default function Matrix() {
  const { state, setEntry, showToast } = useApp();
  const [sid, setSid] = useState(state.students[0]?.id);
  useEffect(() => { if (!state.students.find((s) => s.id === sid)) setSid(state.students[0]?.id); }, [state.students, sid]);
  const student = state.students.find((s) => s.id === sid);
  if (!student) return <p className="card p-6">أضف طالباً أولاً من تبويب «الطلاب».</p>;
  const st = studentStats(state, sid);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {state.students.map((s) => (
          <button key={s.id} onClick={() => setSid(s.id)} className={`btn ${s.id === sid ? 'btn-sky' : 'btn-soft'}`}>{s.name}</button>
        ))}
        <div className="ms-auto min-w-[200px] flex-1 max-w-xs">
          <div className="flex justify-between text-sm font-bold"><span>إنجاز {student.name}</span><span>{st.pct}%</span></div>
          <ProgressBar value={st.pct} label="إنجاز الطالب" />
        </div>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-center border-collapse">
          <thead>
            <tr className="bg-sky-50 text-sky-900">
              <th className="p-3 text-start">الأسبوع</th>
              {TASKS.map((t) => <th key={t.key} className="p-3 text-sm">{t.label}</th>)}
              <th className="p-3 text-sm">الكل</th>
              <th className="p-3 text-start">ملاحظات المشرف</th>
            </tr>
          </thead>
          <tbody>
            {MONTHS.map((m) => (
              <React.Fragment key={m.id}>
                <tr><td colSpan={TASKS.length + 3} className="bg-emerald-50 text-emerald-900 font-extrabold text-start px-3 py-2">المحور {m.id}: {m.title}</td></tr>
                {WEEKS.filter((w) => w.month === m.id).map((w) => {
                  const e = getEntry(state, sid, w.id);
                  const all = entryDone(e) === TASKS.length;
                  return (
                    <tr key={w.id} className="border-t border-ivory-200 align-middle">
                      <td className="p-3 text-start font-bold whitespace-nowrap">
                        <a className="hover:underline text-sky-800" href={`#/week/${w.id}`}>{w.id}. {w.value}</a>
                      </td>
                      {TASKS.map((t) => (
                        <td key={t.key} className="p-2">
                          <button
                            onClick={() => setEntry(sid, w.id, { [t.key]: !e[t.key] })}
                            aria-pressed={e[t.key]}
                            aria-label={`${t.label} — الأسبوع ${w.id}`}
                            className={`w-10 h-10 rounded-xl border-2 flex items-center justify-center mx-auto transition active:scale-90 ${e[t.key] ? 'bg-emerald-500 border-emerald-500 text-white' : 'bg-white border-sky-100 hover:border-sky-300 text-transparent'}`}
                          >
                            <Check size={20} />
                          </button>
                        </td>
                      ))}
                      <td className="p-2">
                        <button
                          title={all ? 'إلغاء تحديد الأسبوع' : 'تحديد الأسبوع كاملاً'}
                          onClick={() => { setEntry(sid, w.id, Object.fromEntries(TASKS.map((t) => [t.key, !all]))); showToast(all ? 'أُلغي تحديد الأسبوع' : 'تم تحديد الأسبوع كاملاً ✅'); }}
                          className={`w-10 h-10 rounded-xl border-2 flex items-center justify-center mx-auto ${all ? 'bg-gold-500 border-gold-500 text-white' : 'bg-white border-gold-300 text-gold-600'}`}
                        >
                          <CheckCheck size={20} />
                        </button>
                      </td>
                      <td className="p-2"><Note label={`ملاحظة الأسبوع ${w.id}`} value={e.note} onSave={(note) => { setEntry(sid, w.id, { note }); showToast('تم حفظ الملاحظة ✅'); }} /></td>
                    </tr>
                  );
                })}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-ink-soft font-semibold">الملاحظات تُحفظ تلقائياً عند مغادرة الخانة، وتظهر في التقرير الدوري القابل للطباعة.</p>
    </div>
  );
}
