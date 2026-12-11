import { WEEKS, MONTHS } from '../data/curriculum.js';

export const TASKS = [
  { key: 'l1', label: 'حضور الحصة الأولى', short: 'الحصة 1', pts: 10 },
  { key: 'l2', label: 'حضور الحصة الثانية', short: 'الحصة 2', pts: 10 },
  { key: 'hadith', label: 'نشاط الحديث', short: 'الحديث', pts: 20 },
  { key: 'scenario', label: 'نشاط الموقف', short: 'الموقف', pts: 20 },
  { key: 'challenge', label: 'التحدي الأسبوعي', short: 'التحدي', pts: 30 },
];
export const DAY_PTS = 2;

export const emptyEntry = () => ({ l1: false, l2: false, hadith: false, scenario: false, challenge: false, days: Array(7).fill(false), note: '' });

export const getEntry = (state, sid, week) => {
  const e = state.progress?.[sid]?.[week] || {};
  return { ...emptyEntry(), ...e, days: e.days && e.days.length === 7 ? e.days : Array(7).fill(false) };
};

export const entryPoints = (e) =>
  TASKS.reduce((s, t) => s + (e[t.key] ? t.pts : 0), 0) + e.days.filter(Boolean).length * DAY_PTS;

export const entryDone = (e) => TASKS.filter((t) => e[t.key]).length;
export const weekFraction = (e) => entryDone(e) / TASKS.length;
export const weekComplete = (e) => entryDone(e) === TASKS.length;

export function studentStats(state, sid, weeks = WEEKS) {
  let points = 0, tasks = 0, lessons = 0, hadith = 0, scenario = 0, challenge = 0, weeksDone = 0, dayChecks = 0;
  for (const w of weeks) {
    const e = getEntry(state, sid, w.id);
    points += entryPoints(e);
    tasks += entryDone(e);
    lessons += (e.l1 ? 1 : 0) + (e.l2 ? 1 : 0);
    hadith += e.hadith ? 1 : 0;
    scenario += e.scenario ? 1 : 0;
    challenge += e.challenge ? 1 : 0;
    dayChecks += e.days.filter(Boolean).length;
    if (weekComplete(e)) weeksDone++;
  }
  const totalTasks = weeks.length * TASKS.length;
  return { points, tasks, totalTasks, pct: Math.round((tasks / totalTasks) * 100), lessons, totalLessons: weeks.length * 2, hadith, scenario, challenge, weeksDone, dayChecks, totalWeeks: weeks.length };
}

export function monthComplete(state, sid, month) {
  return WEEKS.filter((w) => w.month === month).every((w) => weekComplete(getEntry(state, sid, w.id)));
}

export function badgesFor(state, sid) {
  const s = studentStats(state, sid);
  const list = [
    { id: 'seed', title: 'بذرة الانطلاق', desc: 'أنجزت أول مهمة في رحلتك', icon: 'sprout', earned: s.tasks >= 1 },
    ...MONTHS.map((m) => ({ id: `m${m.id}`, title: `درع ${m.title}`, desc: `أتممت كل أسابيع المحور ${m.id}`, icon: 'shield', earned: monthComplete(state, sid, m.id) })),
    { id: 'hadith', title: 'حافظ الحديث', desc: 'أتقنت ترتيب 3 أحاديث', icon: 'book', earned: s.hadith >= 3 },
    { id: 'scenario', title: 'حكيم المواقف', desc: 'اخترت الصواب في 3 مواقف', icon: 'compass', earned: s.scenario >= 3 },
    { id: 'hero', title: 'بطل التحدي', desc: 'أنجزت 5 تحديات أسبوعية', icon: 'medal', earned: s.challenge >= 5 },
    { id: 'p100', title: 'نجم المئة', desc: 'جمعت 100 نقطة', icon: 'star', earned: s.points >= 100 },
    { id: 'p500', title: 'نجم الخمسمئة', desc: 'جمعت 500 نقطة', icon: 'star', earned: s.points >= 500 },
    { id: 'grad', title: 'خريج الأخلاق الجميلة', desc: 'أتممت المنهج كاملاً', icon: 'crown', earned: s.tasks === s.totalTasks },
  ];
  return list;
}

export const levelLabel = (l) => (l === 'leader' ? 'القائد' : 'المستكشف');
