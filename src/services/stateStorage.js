/**
 * خدمة حفظ حالة التطبيق (التقدم، النقاط، الملاحظات، روابط زوم، الطلاب) في localStorage.
 *
 * للربط مستقبلاً بخدمة سحابية (Supabase / Firebase): اكتب كائناً له نفس الدالتين
 * load() و save(state) (يمكن أن تكونا async) ثم استبدل `stateAdapter` أدناه.
 */
const KEY = 'akhlaq_state_v1';
const SESSION_KEY = 'akhlaq_session_v1';

export const defaultState = () => ({
  version: 1,
  pin: '1234',
  students: [
    { id: 'abdulaziz', name: 'عبد العزيز', grade: 'السادس الابتدائي', level: 'leader' },
    { id: 'yahya', name: 'يحيى', grade: 'الثالث الابتدائي', level: 'explorer' },
  ],
  // progress[studentId][weekId] = { l1, l2, hadith, scenario, challenge, days[7], note }
  progress: {},
  // lessons[lessonId] = { zoomUrl, zoomPass, zoomNote, embedUrl }
  lessons: {},
});

export const localStateAdapter = {
  load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return defaultState();
      return { ...defaultState(), ...JSON.parse(raw) };
    } catch {
      return defaultState();
    }
  },
  save(state) {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('تعذّر حفظ الحالة', e);
    }
  },
};

export const stateAdapter = localStateAdapter;

export const sessionStore = {
  load() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY)) || null; } catch { return null; }
  },
  save(s) {
    if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s));
    else localStorage.removeItem(SESSION_KEY);
  },
};

export function exportState(state) {
  const payload = { app: 'akhlaq-journey', exportedAt: new Date().toISOString(), data: state };
  return new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
}

export function parseImport(text) {
  const j = JSON.parse(text);
  const data = j && j.app === 'akhlaq-journey' ? j.data : j;
  if (!data || !Array.isArray(data.students) || typeof data.progress !== 'object') throw new Error('invalid');
  return { ...defaultState(), ...data };
}
