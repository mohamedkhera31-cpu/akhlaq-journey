import React from 'react';
import { BarChart3, FileStack, Table2, Users } from 'lucide-react';
import { navigate } from '../../lib/router.js';
import Overview from './Overview.jsx';
import Matrix from './Matrix.jsx';
import LessonsManager from './LessonsManager.jsx';
import StudentsManager from './StudentsManager.jsx';

const TABS = [
  { id: 'overview', label: 'نظرة عامة', icon: BarChart3, C: Overview },
  { id: 'matrix', label: 'جدول المتابعة الأسبوعي', icon: Table2, C: Matrix },
  { id: 'lessons', label: 'جاهزية الدروس', icon: FileStack, C: LessonsManager },
  { id: 'students', label: 'الطلاب وأولياء الأمور', icon: Users, C: StudentsManager },
];

export default function AdminDashboard({ tab = 'overview', query }) {
  const cur = TABS.find((t) => t.id === tab) || TABS[0];
  return (
    <div className="space-y-6 animate-fadeUp">
      <div>
        <h1 className="text-3xl font-extrabold">لوحة الإشراف والمتابعة</h1>
        <p className="text-ink-soft font-semibold">تابع تقدّم الطلاب، وأدِر الدروس والملفات، وجهّز التقارير والشهادات.</p>
      </div>
      <nav className="flex flex-wrap gap-2" role="tablist">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={cur.id === t.id} onClick={() => navigate(`/admin?tab=${t.id}`)} className={`btn ${cur.id === t.id ? 'btn-primary' : 'btn-soft'}`}>
            <t.icon size={18} /> {t.label}
          </button>
        ))}
      </nav>
      <cur.C query={query} />
    </div>
  );
}
