import React from 'react';
import { LogOut, Settings, Star } from 'lucide-react';
import { useApp } from './store/AppStore.jsx';
import { useRoute, href } from './lib/router.js';
import { Star8, Toast } from './components/ui.jsx';
import { studentStats } from './lib/progress.js';
import Login from './components/Login.jsx';
import StudentHome from './components/StudentHome.jsx';
import WeekPage from './components/WeekPage.jsx';
import AdminDashboard from './components/admin/AdminDashboard.jsx';
import Report from './components/print/Report.jsx';
import Certificate from './components/print/Certificate.jsx';

export default function App() {
  const app = useApp();
  const { session, state, logout, toast } = app;
  const { path, query } = useRoute();

  if (!session) return <><Login /><Toast toast={toast} /></>;
  const admin = session.role === 'admin';
  const student = !admin ? state.students.find((s) => s.id === session.studentId) : null;
  const seg = path.split('/').filter(Boolean);

  // صفحات الطباعة (للمشرف فقط)
  if (admin && seg[0] === 'print') {
    const [, kind, sid, scope] = seg;
    return <>{kind === 'cert' ? <Certificate sid={sid} scope={scope} /> : <Report sid={sid} scope={scope} />}<Toast toast={toast} /></>;
  }

  let page;
  if (seg[0] === 'week' && seg[1]) page = <WeekPage key={seg[1]} weekId={seg[1]} tab={query.tab} />;
  else if (admin) page = <AdminDashboard tab={query.tab} query={query} />;
  else page = <StudentHome studentId={session.studentId} />;
  if (seg[0] === 'admin' && !admin) page = <StudentHome studentId={session.studentId} />;

  const pts = student ? studentStats(state, student.id).points : null;

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-ivory-200 no-print">
        <div className="max-w-6xl mx-auto px-4 py-2.5 flex items-center gap-3">
          <a href={href(admin ? '/admin' : '/')} className="flex items-center gap-2 font-extrabold text-lg text-emerald-700">
            <Star8 size={30} className="text-gold-500" /> رحلة الأخلاق الجميلة
          </a>
          <div className="ms-auto flex items-center gap-2">
            {student && (
              <>
                <span className="hidden sm:inline font-bold">{student.name}</span>
                <span className="flex items-center gap-1 rounded-full bg-gold-100 border border-gold-300 px-3 py-1 font-extrabold text-gold-700"><Star size={16} /> {pts}</span>
              </>
            )}
            {admin && <span className="flex items-center gap-1 rounded-full bg-sky-50 border border-sky-100 px-3 py-1 font-bold text-sky-800"><Settings size={16} /> وضع الإشراف</span>}
            <button className="btn btn-soft py-1.5 px-3" onClick={logout}><LogOut size={18} /> خروج</button>
          </div>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-4 py-6">{page}</main>
      <footer className="text-center text-sm text-ink-soft py-6 no-print">﴿وَإِنَّكَ لَعَلَىٰ خُلُقٍ عَظِيمٍ﴾</footer>
      <Toast toast={toast} />
    </div>
  );
}
