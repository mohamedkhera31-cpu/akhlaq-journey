import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { stateAdapter, sessionStore, defaultState } from '../services/stateStorage.js';
import { fileStore } from '../services/fileStorage.js';
import { emptyEntry } from '../lib/progress.js';

const Ctx = createContext(null);
// يحوّل الأرقام العربية/الفارسية (٠-٩ ۰-۹) إلى لاتينية ويحذف المسافات
const normDigits = (v) => String(v).replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 1632).replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 1776).trim();
export const useApp = () => useContext(Ctx);

function reducer(state, a) {
  switch (a.type) {
    case 'REPLACE':
      return a.state;
    case 'ENTRY': {
      const prev = state.progress[a.sid]?.[a.week] || emptyEntry();
      const next = { ...emptyEntry(), ...prev, ...a.patch };
      return { ...state, progress: { ...state.progress, [a.sid]: { ...state.progress[a.sid], [a.week]: next } } };
    }
    case 'LESSON':
      return { ...state, lessons: { ...state.lessons, [a.id]: { ...(state.lessons[a.id] || {}), ...a.patch } } };
    case 'ADD_STUDENT':
      return { ...state, students: [...state.students, a.student] };
    case 'UPDATE_STUDENT':
      return { ...state, students: state.students.map((s) => (s.id === a.id ? { ...s, ...a.patch } : s)) };
    case 'DELETE_STUDENT': {
      const { [a.id]: _gone, ...rest } = state.progress;
      return { ...state, students: state.students.filter((s) => s.id !== a.id), progress: rest };
    }
    case 'PIN':
      return { ...state, pin: a.pin };
    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, () => stateAdapter.load());
  const [session, setSession] = useState(() => sessionStore.load());
  const [files, setFiles] = useState({});
  const [filesReady, setFilesReady] = useState(false);
  const [published, setPublished] = useState({});
  const [toast, setToast] = useState(null);
  const toastTimer = useRef();

  // حفظ تلقائي للحالة
  useEffect(() => {
    stateAdapter.save(state);
  }, [state]);

  const refreshFiles = useCallback(async () => {
    try {
      setFiles(await fileStore.list());
    } catch (e) {
      console.warn('تعذّر قراءة الملفات المحفوظة', e);
    } finally {
      setFilesReady(true);
    }
  }, []);
  useEffect(() => { refreshFiles(); }, [refreshFiles]);

  // محتوى منشور مع الموقع (content.json): روابط زوم وعروض الدروس ليراها كل الطلاب
  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}content.json`, { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : {}))
      .then((j) => setPublished(j.lessons || {}))
      .catch(() => {});
  }, []);
  const lessons = useMemo(() => {
    const out = {};
    for (const id of new Set([...Object.keys(published), ...Object.keys(state.lessons)])) {
      const local = Object.fromEntries(Object.entries(state.lessons[id] || {}).filter(([, v]) => v));
      out[id] = { ...(published[id] || {}), ...local };
    }
    return out;
  }, [published, state.lessons]);

  // إن حُذف الطالب المسجّل دخوله
  useEffect(() => {
    if (session?.role === 'student' && !state.students.find((s) => s.id === session.studentId)) {
      sessionStore.save(null);
      setSession(null);
    }
  }, [state.students, session]);

  const showToast = useCallback((msg, tone = 'ok') => {
    setToast({ msg, tone, id: Date.now() });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2800);
  }, []);

  const api = useMemo(
    () => ({
      loginStudent: (studentId) => { const s = { role: 'student', studentId }; sessionStore.save(s); setSession(s); },
      loginAdmin: (pin) => {
        if (normDigits(pin) === normDigits(state.pin)) { const s = { role: 'admin' }; sessionStore.save(s); setSession(s); return true; }
        return false;
      },
      logout: () => { sessionStore.save(null); setSession(null); window.location.hash = '#/'; },
      setEntry: (sid, week, patch) => dispatch({ type: 'ENTRY', sid, week, patch }),
      setLesson: (id, patch) => dispatch({ type: 'LESSON', id, patch }),
      addStudent: (student) => dispatch({ type: 'ADD_STUDENT', student }),
      updateStudent: (id, patch) => dispatch({ type: 'UPDATE_STUDENT', id, patch }),
      deleteStudent: (id) => dispatch({ type: 'DELETE_STUDENT', id }),
      setPin: (pin) => dispatch({ type: 'PIN', pin: normDigits(pin) }),
      replaceAll: (s) => dispatch({ type: 'REPLACE', state: { ...defaultState(), ...s } }),
    }),
    [state.pin]
  );

  const value = { state, lessons, session, files, filesReady, refreshFiles, toast, showToast, ...api };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
