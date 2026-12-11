import React, { useRef, useState } from 'react';
import { Award, Download, FileText, MessageCircle, Plus, Printer, Trash2, Upload, KeyRound } from 'lucide-react';
import { useApp } from '../../store/AppStore.jsx';
import { MONTHS, WEEKS } from '../../data/curriculum.js';
import { exportState, parseImport } from '../../services/stateStorage.js';
import { copyText, downloadBlob } from '../../lib/utils.js';
import { levelLabel } from '../../lib/progress.js';
import { href } from '../../lib/router.js';

const GRADES = ['الأول الابتدائي', 'الثاني الابتدائي', 'الثالث الابتدائي', 'الرابع الابتدائي', 'الخامس الابتدائي', 'السادس الابتدائي', 'الأول الإعدادي'];
const SCOPES = [['1', 'الشهر 1'], ['2', 'الشهر 2'], ['3', 'الشهر 3'], ['all', 'نهائي']];

export const whatsappText = (w) => `🌟 قيمة هذا الأسبوع: ${w.value}\n🎯 التحدي المطلوب: ${w.challenge.desc}`;

export default function StudentsManager() {
  const { state, lessons, addStudent, updateStudent, deleteStudent, setPin, replaceAll, showToast } = useApp();
  const [form, setForm] = useState({ name: '', grade: GRADES[2], level: 'explorer' });
  const [week, setWeek] = useState(1);
  const [pin, setPinDraft] = useState('');
  const fileRef = useRef();
  const w = WEEKS.find((x) => x.id === Number(week));

  const add = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    addStudent({ id: `s${Date.now().toString(36)}`, name: form.name.trim(), grade: form.grade, level: form.level });
    setForm({ ...form, name: '' });
    showToast('تمت إضافة الطالب ✅');
  };

  const importFile = async (f) => {
    if (!f) return;
    try {
      const data = parseImport(await f.text());
      if (!window.confirm('سيتم استبدال بيانات التقدم الحالية بالبيانات المستوردة. هل تريد المتابعة؟')) return;
      replaceAll(data);
      showToast('تم استيراد البيانات ✅');
    } catch {
      showToast('الملف غير صالح، تأكّد أنه ملف تصدير من هذا الموقع', 'warn');
    }
  };

  return (
    <div className="space-y-6">
      {/* الطلاب */}
      <div className="grid lg:grid-cols-2 gap-5">
        {state.students.map((s) => (
          <div key={s.id} className="card p-5 space-y-3">
            <div className="grid sm:grid-cols-3 gap-2">
              <div className="sm:col-span-3">
                <label className="text-sm font-bold" htmlFor={`n-${s.id}`}>الاسم</label>
                <input id={`n-${s.id}`} className="input" value={s.name} onChange={(e) => updateStudent(s.id, { name: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <label className="text-sm font-bold" htmlFor={`g-${s.id}`}>المرحلة الدراسية</label>
                <select id={`g-${s.id}`} className="input" value={s.grade} onChange={(e) => updateStudent(s.id, { grade: e.target.value })}>
                  {[...new Set([...GRADES, s.grade])].map((g) => <option key={g}>{g}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm font-bold" htmlFor={`l-${s.id}`}>مستوى الأنشطة</label>
                <select id={`l-${s.id}`} className="input" value={s.level} onChange={(e) => updateStudent(s.id, { level: e.target.value })}>
                  <option value="explorer">المستكشف</option>
                  <option value="leader">القائد</option>
                </select>
              </div>
            </div>

            <div>
              <div className="font-bold mb-1 flex items-center gap-1"><FileText size={16} /> تقرير متابعة</div>
              <div className="flex flex-wrap gap-2">
                {SCOPES.map(([k, l]) => <a key={k} className="btn btn-soft py-1 px-3 text-sm" href={href(`/print/report/${s.id}/${k}`)}><Printer size={14} /> {l}</a>)}
              </div>
            </div>
            <div>
              <div className="font-bold mb-1 flex items-center gap-1"><Award size={16} /> شهادة تقدير</div>
              <div className="flex flex-wrap gap-2">
                {SCOPES.map(([k, l]) => <a key={k} className="btn btn-gold py-1 px-3 text-sm" href={href(`/print/cert/${s.id}/${k}`)}><Printer size={14} /> {l}</a>)}
              </div>
            </div>
            <button className="btn btn-danger py-1.5 text-sm" onClick={() => window.confirm(`حذف ${s.name} وكل بيانات تقدمه؟`) && deleteStudent(s.id)}><Trash2 size={16} /> حذف الطالب</button>
          </div>
        ))}

        <form onSubmit={add} className="card p-5 space-y-3 border-dashed border-2 border-sky-200">
          <h3 className="font-extrabold text-lg flex items-center gap-2"><Plus size={20} /> إضافة طالب جديد</h3>
          <input className="input" placeholder="اسم الطالب" aria-label="اسم الطالب" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <div className="grid grid-cols-2 gap-2">
            <select className="input" aria-label="المرحلة" value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })}>{GRADES.map((g) => <option key={g}>{g}</option>)}</select>
            <select className="input" aria-label="المستوى" value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}><option value="explorer">المستكشف</option><option value="leader">القائد</option></select>
          </div>
          <button className="btn btn-primary" type="submit"><Plus size={18} /> إضافة</button>
        </form>
      </div>

      {/* واتساب */}
      <div className="card p-5">
        <h3 className="font-extrabold text-lg flex items-center gap-2 mb-3"><MessageCircle size={20} className="text-emerald-600" /> رسالة الواتساب الأسبوعية لولي الأمر</h3>
        <div className="flex flex-wrap items-center gap-3">
          <select className="input max-w-xs" aria-label="الأسبوع" value={week} onChange={(e) => setWeek(e.target.value)}>
            {WEEKS.map((x) => <option key={x.id} value={x.id}>الأسبوع {x.id}: {x.value}</option>)}
          </select>
          <button className="btn btn-primary" onClick={async () => showToast((await copyText(whatsappText(w))) ? 'تم نسخ الرسالة ✅' : 'تعذّر النسخ', 'ok')}><MessageCircle size={18} /> نسخ الرسالة</button>
        </div>
        <pre className="mt-3 whitespace-pre-wrap rounded-2xl bg-emerald-50 border border-emerald-100 p-4 font-sans font-semibold">{whatsappText(w)}</pre>
      </div>

      {/* الإعدادات والنسخ الاحتياطي */}
      <div className="grid md:grid-cols-2 gap-5">
        <div className="card p-5">
          <h3 className="font-extrabold text-lg flex items-center gap-2 mb-3"><KeyRound size={20} /> الرمز السري للمشرف</h3>
          <div className="flex gap-2">
            <input className="input" inputMode="numeric" placeholder="رمز جديد (4 خانات فأكثر)" aria-label="رمز جديد" value={pin} onChange={(e) => setPinDraft(e.target.value)} />
            <button className="btn btn-primary shrink-0" onClick={() => { if (pin.trim().length < 4) return showToast('اختر رمزاً من 4 خانات على الأقل', 'warn'); setPin(pin.trim()); setPinDraft(''); showToast('تم تغيير الرمز ✅'); }}>تغيير</button>
          </div>
        </div>
        <div className="card p-5">
          <h3 className="font-extrabold text-lg mb-3">نسخة احتياطية لبيانات التقدم (JSON)</h3>
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-soft" onClick={() => downloadBlob(exportState(state), `akhlaq-progress-${new Date().toISOString().slice(0, 10)}.json`)}><Download size={18} /> تصدير</button>
            <button className="btn btn-soft" onClick={() => fileRef.current.click()}><Upload size={18} /> استيراد</button>
            <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => { importFile(e.target.files[0]); e.target.value = ''; }} />
          </div>
          <button className="btn btn-gold mt-3" onClick={() => downloadBlob(new Blob([JSON.stringify({ lessons }, null, 2)], { type: 'application/json' }), 'content.json')}><Download size={18} /> تصدير content.json (للنشر للطلاب)</button>
          <p className="text-sm text-ink-soft font-semibold mt-2">يشمل التقدم والنقاط والملاحظات وروابط زوم والطلاب. ملفات العروض الكبيرة تبقى في متصفح هذا الجهاز (IndexedDB) ولا تدخل في ملف JSON.</p>
        </div>
      </div>
    </div>
  );
}
