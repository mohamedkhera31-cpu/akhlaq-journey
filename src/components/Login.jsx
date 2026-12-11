import React, { useState } from 'react';
import { Lock, Compass, Crown, ShieldCheck } from 'lucide-react';
import { useApp } from '../store/AppStore.jsx';
import { GeoPattern, Modal, Star8 } from './ui.jsx';
import { levelLabel } from '../lib/progress.js';

export default function Login() {
  const { state, loginStudent, loginAdmin } = useApp();
  const [open, setOpen] = useState(false);
  const [pin, setPin] = useState('');
  const [err, setErr] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    if (!loginAdmin(pin)) setErr(true);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="relative overflow-hidden bg-gradient-to-br from-sky-500 via-sky-400 to-emerald-400 text-white py-14 px-6 text-center">
        <GeoPattern />
        <Star8 size={64} className="mx-auto text-gold-300 animate-floaty drop-shadow" />
        <h1 className="relative text-4xl md:text-5xl font-extrabold mt-3">رحلة الأخلاق الجميلة</h1>
        <p className="relative mt-3 text-lg md:text-xl text-sky-50">اثنا عشر أسبوعاً نزرع فيها القيم ونكبر معها 🌱</p>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-5 py-10">
        <h2 className="text-2xl font-extrabold text-center mb-6">من سيبدأ الرحلة اليوم؟</h2>
        <div className="grid sm:grid-cols-2 gap-5">
          {state.students.map((s) => (
            <button key={s.id} onClick={() => loginStudent(s.id)} className="card p-6 text-center hover:shadow-lg hover:-translate-y-1 transition group">
              <div className="mx-auto w-20 h-20 rounded-full bg-gradient-to-br from-gold-300 to-gold-500 flex items-center justify-center text-white shadow group-hover:animate-floaty">
                {s.level === 'leader' ? <Crown size={38} /> : <Compass size={38} />}
              </div>
              <div className="text-2xl font-extrabold mt-4">{s.name}</div>
              <div className="text-ink-soft mt-1">{s.grade}</div>
              <span className="inline-block mt-3 text-sm font-bold bg-sky-50 text-sky-800 rounded-full px-3 py-1">مستوى {levelLabel(s.level)}</span>
            </button>
          ))}
        </div>

        <div className="mt-10 text-center">
          <button className="btn btn-soft" onClick={() => { setOpen(true); setErr(false); setPin(''); }}>
            <ShieldCheck size={20} /> دخول المعلم / المشرف
          </button>
        </div>
      </main>

      <Modal open={open} onClose={() => setOpen(false)} title="لوحة الإشراف والمتابعة">
        <form onSubmit={submit} className="space-y-4">
          <label className="block font-bold" htmlFor="pin">أدخل الرمز السري</label>
          <div className="relative">
            <Lock size={18} className="absolute top-3 start-3 text-sky-400" />
            <input id="pin" type="password" inputMode="numeric" autoFocus value={pin} onChange={(e) => { setPin(e.target.value); setErr(false); }} className="input ps-10 text-center tracking-widest text-lg" />
          </div>
          {err && <p className="text-amber-700 bg-amber-50 rounded-xl px-3 py-2 font-semibold">الرمز غير مطابق، جرّب مرة أخرى بهدوء 🌿</p>}
          <button className="btn btn-primary w-full" type="submit">دخول</button>
        </form>
      </Modal>
    </div>
  );
}
