import React from 'react';
import { Award, Check, Compass, Crown, Lock, Medal, Play, Shield, Sprout, Star, BookOpen, Trophy } from 'lucide-react';
import { useApp } from '../store/AppStore.jsx';
import { MONTHS, WEEKS } from '../data/curriculum.js';
import { TASKS, badgesFor, getEntry, levelLabel, studentStats, weekFraction, weekComplete } from '../lib/progress.js';
import { GeoPattern, ProgressBar, Tree } from './ui.jsx';
import { href } from '../lib/router.js';

const ICONS = { sprout: Sprout, shield: Shield, book: BookOpen, compass: Compass, medal: Medal, star: Star, crown: Crown };

const MONTH_STYLE = {
  sky: { head: 'from-sky-500 to-sky-400', chip: 'bg-sky-50 text-sky-800 border-sky-100' },
  emerald: { head: 'from-emerald-600 to-emerald-400', chip: 'bg-emerald-50 text-emerald-800 border-emerald-100' },
  amber: { head: 'from-gold-500 to-gold-400', chip: 'bg-gold-100 text-gold-700 border-gold-300' },
};

export default function StudentHome({ studentId }) {
  const { state } = useApp();
  const student = state.students.find((s) => s.id === studentId);
  if (!student) return null;
  const stats = studentStats(state, studentId);
  const badges = badgesFor(state, studentId);
  const earned = badges.filter((b) => b.earned).length;
  const fractions = WEEKS.map((w) => weekFraction(getEntry(state, studentId, w.id)));
  const next = WEEKS.find((w) => !weekComplete(getEntry(state, studentId, w.id)));

  return (
    <div className="space-y-8 animate-fadeUp">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-sky-500 to-emerald-400 text-white p-6 md:p-8">
        <GeoPattern />
        <div className="relative grid md:grid-cols-[1fr_auto] gap-6 items-center">
          <div>
            <p className="text-sky-50 font-semibold">أهلاً بك يا بطل 🌟</p>
            <h1 className="text-3xl md:text-4xl font-extrabold mt-1">{student.name}</h1>
            <p className="mt-1 text-sky-50">{student.grade} · مستوى {levelLabel(student.level)}</p>
            <div className="mt-5">
              <div className="flex justify-between font-bold mb-1"><span>تقدّمك في الرحلة</span><span>{stats.pct}%</span></div>
              <div className="w-full h-4 rounded-full bg-white/30 overflow-hidden" role="progressbar" aria-valuenow={stats.pct} aria-valuemin={0} aria-valuemax={100} aria-label="تقدم الرحلة">
                <div className="h-4 rounded-full bg-gold-300 transition-all duration-700" style={{ width: `${stats.pct}%` }} />
              </div>
            </div>
            {next && (
              <a href={href(`/week/${next.id}`)} className="btn bg-white text-emerald-700 hover:bg-ivory mt-5 shadow">
                <Play size={18} /> {stats.tasks === 0 ? 'ابدأ الأسبوع الأول' : `تابع الأسبوع ${next.id}: ${next.value}`}
              </a>
            )}
          </div>
          <div className="grid grid-cols-3 md:grid-cols-1 gap-3 text-center">
            <Stat icon={Star} label="نقطة" value={stats.points} />
            <Stat icon={Award} label="وسام" value={earned} />
            <Stat icon={Trophy} label="أسبوع مكتمل" value={`${stats.weeksDone}/12`} />
          </div>
        </div>
      </section>

      <div className="grid lg:grid-cols-[320px_1fr] gap-6">
        <section className="card p-5">
          <h2 className="text-xl font-extrabold text-emerald-700 mb-2">شجرتك تنمو 🌳</h2>
          <Tree fractions={fractions} pct={stats.pct} />
          <p className="text-center text-ink-soft font-semibold mt-2">كل مهمة تنجزها تُنبت ورقة جديدة، وكل أسبوع كامل يُثمر نجمة ذهبية.</p>
        </section>

        <section className="card p-5">
          <h2 className="text-xl font-extrabold text-gold-700 mb-3">أوسمتك</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {badges.map((b) => {
              const I = ICONS[b.icon] || Star;
              return (
                <div key={b.id} className={`rounded-2xl p-3 text-center border transition ${b.earned ? 'bg-gold-100 border-gold-300 animate-pop' : 'bg-ivory-100 border-ivory-200 opacity-70'}`} title={b.desc}>
                  <div className={`mx-auto w-12 h-12 rounded-full flex items-center justify-center ${b.earned ? 'bg-gold-500 text-white shadow' : 'bg-ivory-200 text-ink-soft'}`}>
                    {b.earned ? <I size={24} /> : <Lock size={20} />}
                  </div>
                  <div className="font-extrabold text-sm mt-2 leading-tight">{b.title}</div>
                  <div className="text-xs text-ink-soft mt-1">{b.desc}</div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {MONTHS.map((m) => {
        const st = MONTH_STYLE[m.color];
        const weeks = WEEKS.filter((w) => w.month === m.id);
        return (
          <section key={m.id}>
            <div className={`rounded-3xl bg-gradient-to-l ${st.head} text-white px-6 py-4 mb-4`}>
              <div className="text-sm font-bold opacity-90">المحور {m.id}</div>
              <h2 className="text-2xl font-extrabold">{m.title}</h2>
              <p className="opacity-95">{m.blurb}</p>
            </div>
            <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {weeks.map((w) => {
                const e = getEntry(state, studentId, w.id);
                const complete = weekComplete(e);
                return (
                  <a key={w.id} href={href(`/week/${w.id}`)} className="card p-4 hover:shadow-lg hover:-translate-y-1 transition block">
                    <div className="flex items-center justify-between">
                      <span className={`text-sm font-extrabold rounded-full px-3 py-1 border ${st.chip}`}>الأسبوع {w.id}</span>
                      {complete && <span className="w-8 h-8 rounded-full bg-gold-500 text-white flex items-center justify-center animate-pop"><Check size={18} /></span>}
                    </div>
                    <div className="font-extrabold text-lg mt-3">{w.value}</div>
                    <div className="text-sm text-ink-soft mt-1 line-clamp-2">{w.lesson1.storyTitle}</div>
                    <div className="flex gap-1.5 mt-3" aria-label="حالة المهام">
                      {TASKS.map((t) => (
                        <span key={t.key} title={t.label} className={`w-5 h-5 rounded-full border-2 ${e[t.key] ? 'bg-emerald-500 border-emerald-500' : 'bg-white border-sky-200'}`} />
                      ))}
                    </div>
                  </a>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function Stat({ icon: Icon, label, value }) {
  return (
    <div className="rounded-2xl bg-white/20 backdrop-blur px-5 py-3">
      <Icon size={22} className="mx-auto text-gold-300" />
      <div className="text-2xl font-extrabold">{value}</div>
      <div className="text-sm">{label}</div>
    </div>
  );
}
