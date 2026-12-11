import React, { useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Lightbulb, MessageCircleHeart, Quote, ScrollText, Target, Eye } from 'lucide-react';
import { useApp } from '../store/AppStore.jsx';
import { getWeek, getMonth, TOTAL_WEEKS } from '../data/curriculum.js';
import { TASKS, getEntry, entryDone } from '../lib/progress.js';
import { lessonId } from '../lib/utils.js';
import { href, navigate } from '../lib/router.js';
import { SectionTitle, EmptyNote, fireConfetti, GeoPattern } from './ui.jsx';
import HadithOrder from './activities/HadithOrder.jsx';
import Scenario from './activities/Scenario.jsx';
import ChallengeCard from './activities/ChallengeCard.jsx';
import PptSection from './media/PptSection.jsx';
import ZoomSection from './media/ZoomSection.jsx';

const TABS = [
  { id: 'l1', label: 'الحصة الأولى: القدوة والهوية', icon: BookOpen },
  { id: 'l2', label: 'الحصة الثانية: حديث الأخلاق', icon: ScrollText },
  { id: 'ch', label: 'التحدي العملي', icon: Target },
];

export default function WeekPage({ weekId, tab = 'l1' }) {
  const { state, session, setEntry, showToast } = useApp();
  const week = getWeek(weekId);
  const admin = session.role === 'admin';
  const sid = session.role === 'student' ? session.studentId : null;
  const student = sid ? state.students.find((s) => s.id === sid) : null;
  const [previewLevel, setPreviewLevel] = useState('leader');
  const level = student ? student.level : previewLevel;
  if (!week) return <EmptyNote>لم نجد هذا الأسبوع.</EmptyNote>;

  const month = getMonth(week.month);
  const entry = sid ? getEntry(state, sid, week.id) : getEntry({ progress: {} }, 'x', week.id);
  const save = (patch) => { if (sid) setEntry(sid, week.id, patch); else showToast('أنت في وضع المعاينة: لا يُحفظ التقدم', 'warn'); };
  const t = TABS.some((x) => x.id === tab) ? tab : 'l1';
  const go = (id) => navigate(`/week/${week.id}?tab=${id}`);

  return (
    <div className="space-y-6 animate-fadeUp">
      <a href={admin ? href('/admin?tab=lessons') : href('/')} className="inline-flex items-center gap-1 font-bold text-sky-700 hover:underline no-print">
        <ArrowRight size={18} /> {admin ? 'العودة للوحة الإشراف' : 'العودة لرحلتي'}
      </a>

      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 to-sky-500 text-white p-6">
        <GeoPattern />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="font-bold text-sky-50">{month.title} · الأسبوع {week.id} من {TOTAL_WEEKS}</div>
            <h1 className="text-3xl font-extrabold mt-1">قيمة الأسبوع: {week.value}</h1>
          </div>
          {sid ? (
            <div className="flex gap-1.5" aria-label={`أنجزت ${entryDone(entry)} من ${TASKS.length} مهام`}>
              {TASKS.map((k) => (
                <span key={k.key} title={k.label} className={`w-6 h-6 rounded-full border-2 border-white ${entry[k.key] ? 'bg-gold-300' : 'bg-white/20'}`} />
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-2 bg-white/20 rounded-2xl px-3 py-2 text-sm font-bold">
              <Eye size={18} /> معاينة بمستوى:
              {['explorer', 'leader'].map((l) => (
                <button key={l} onClick={() => setPreviewLevel(l)} className={`rounded-full px-3 py-1 ${previewLevel === l ? 'bg-white text-emerald-700' : 'bg-white/10'}`}>{l === 'leader' ? 'القائد' : 'المستكشف'}</button>
              ))}
            </div>
          )}
        </div>
      </header>

      <nav className="flex flex-wrap gap-2" role="tablist">
        {TABS.map((x) => (
          <button key={x.id} role="tab" aria-selected={t === x.id} onClick={() => go(x.id)} className={`btn ${t === x.id ? 'btn-primary' : 'btn-soft'}`}>
            <x.icon size={18} /> {x.label}
          </button>
        ))}
      </nav>

      {t === 'l1' && <Lesson1 week={week} level={level} entry={entry} save={save} admin={admin} sid={sid} />}
      {t === 'l2' && <Lesson2 week={week} level={level} entry={entry} save={save} admin={admin} />}
      {t === 'ch' && (
        <ChallengeCard
          challenge={week.challenge}
          entry={entry}
          onDay={(i, v) => { const days = [...entry.days]; days[i] = v; save({ days }); }}
          onDone={() => save({ challenge: true })}
        />
      )}

      <div className="flex justify-between no-print pt-2">
        {week.id > 1 ? <a className="btn btn-soft" href={href(`/week/${week.id - 1}?tab=${t}`)}>الأسبوع السابق</a> : <span />}
        {week.id < TOTAL_WEEKS ? <a className="btn btn-soft" href={href(`/week/${week.id + 1}?tab=${t}`)}>الأسبوع التالي</a> : <span />}
      </div>
    </div>
  );
}

function FinishButton({ done, onClick, label }) {
  return done ? (
    <div className="inline-flex items-center gap-2 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 font-extrabold px-4 py-3"><CheckCircle2 /> أحسنت! أتممت هذه الحصة</div>
  ) : (
    <button className="btn btn-gold" onClick={() => { onClick(); fireConfetti(); }}><CheckCircle2 size={20} /> {label}</button>
  );
}

function Lesson1({ week, level, entry, save, admin, sid }) {
  const l = week.lesson1;
  const id = lessonId(week.id, 1);
  return (
    <div className="space-y-5">
      <div className="card p-6">
        <SectionTitle icon={Quote} tone="text-emerald-700">{l.storyTitle}</SectionTitle>
        <p className="text-lg leading-loose font-semibold">{l.summary}</p>
        {level === 'leader' && l.deep && (
          <p className="mt-4 flex gap-2 rounded-2xl bg-gold-100 border border-gold-300 px-4 py-3 font-semibold"><Lightbulb className="shrink-0 text-gold-600" /> <span><b>للقادة:</b> {l.deep}</span></p>
        )}
        <h4 className="font-extrabold text-lg mt-5 mb-2">الدروس المستفادة</h4>
        <ul className="grid md:grid-cols-3 gap-3">
          {l.lessons.map((x, i) => (
            <li key={i} className="rounded-2xl bg-emerald-50 border border-emerald-100 p-4 font-bold"><span className="inline-flex w-7 h-7 rounded-full bg-emerald-500 text-white items-center justify-center me-2">{i + 1}</span>{x}</li>
          ))}
        </ul>
        {sid && <div className="mt-5"><FinishButton done={entry.l1} onClick={() => save({ l1: true })} label="أنهيت الحصة الأولى" /></div>}
      </div>
      <PptSection lessonId={id} admin={admin} />
      <ZoomSection lessonId={id} admin={admin} />
      <Scenario key={`${week.id}-${level}`} sc={week.scenario} level={level} done={entry.scenario} onComplete={() => save({ scenario: true })} />
    </div>
  );
}

function Lesson2({ week, level, entry, save, admin }) {
  const l = week.lesson2;
  const id = lessonId(week.id, 2);
  return (
    <div className="space-y-5">
      <div className="card p-6 bg-gradient-to-br from-white to-sky-50">
        <SectionTitle icon={ScrollText} tone="text-sky-700">حديث الأخلاق</SectionTitle>
        <p className="hadith-text text-3xl md:text-4xl font-bold text-center text-ink py-3">{l.hadith}</p>
        <p className="text-center text-gold-700 font-extrabold">{l.source}</p>
        {l.extra && (
          <div className="mt-4 rounded-2xl bg-white border border-sky-100 p-4 text-center">
            <div className="font-bold text-ink-soft text-sm mb-1">حديث مُكمِّل</div>
            <p className="hadith-text text-2xl font-bold">{l.extra.text}</p>
            <p className="text-gold-700 font-bold text-sm">{l.extra.source}</p>
          </div>
        )}
        <h4 className="font-extrabold text-lg mt-5 mb-2">معاني الكلمات</h4>
        <dl className="grid sm:grid-cols-2 gap-3">
          {l.words.map((w) => (
            <div key={w.w} className="rounded-2xl bg-white border border-sky-100 p-3">
              <dt className="hadith-text text-xl font-extrabold text-sky-800">{w.w}</dt>
              <dd className="font-semibold">{w.m}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-5 flex gap-2 rounded-2xl bg-emerald-50 border border-emerald-100 p-4 font-semibold">
          <MessageCircleHeart className="shrink-0 text-emerald-600" /> <span><b>في حياتي اليومية:</b> {l.life}</span>
        </div>
        {!admin && <div className="mt-5"><FinishButton done={entry.l2} onClick={() => save({ l2: true })} label="أنهيت الحصة الثانية" /></div>}
      </div>
      <PptSection lessonId={id} admin={admin} />
      <ZoomSection lessonId={id} admin={admin} />
      <HadithOrder key={`${week.id}-${level}`} text={l.gameText} level={level} done={entry.hadith} onComplete={() => save({ hadith: true })} />
    </div>
  );
}
