import React, { useEffect } from 'react';
import { X, Sprout } from 'lucide-react';

/* نجمة ثمانية (زخرفة إسلامية هندسية) */
export function Star8({ size = 24, className = '', fill = 'currentColor', stroke = 'none' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={className} aria-hidden="true">
      <g fill={fill} stroke={stroke} strokeWidth="3" strokeLinejoin="round">
        <rect x="16" y="16" width="68" height="68" />
        <rect x="16" y="16" width="68" height="68" transform="rotate(45 50 50)" />
      </g>
    </svg>
  );
}

/* خلفية زخرفية هندسية خفيفة */
export function GeoPattern({ className = '', color = '#ffffff', opacity = 0.14 }) {
  const id = React.useId().replace(/:/g, '');
  return (
    <svg className={`absolute inset-0 w-full h-full pointer-events-none ${className}`} aria-hidden="true">
      <defs>
        <pattern id={id} width="64" height="64" patternUnits="userSpaceOnUse">
          <g fill="none" stroke={color} strokeWidth="1.4" opacity={opacity * 1.5}>
            <rect x="14" y="14" width="36" height="36" />
            <rect x="14" y="14" width="36" height="36" transform="rotate(45 32 32)" />
            <circle cx="32" cy="32" r="6" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

export function ProgressBar({ value, color = 'bg-emerald-500', height = 'h-3', label }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className={`w-full ${height} rounded-full bg-sky-100 overflow-hidden`} role="progressbar" aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className={`${height} ${color} rounded-full transition-all duration-700`} style={{ width: `${v}%` }} />
    </div>
  );
}

export function Modal({ open, onClose, title, children }) {
  useEffect(() => {
    if (!open) return;
    const f = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 no-print" onMouseDown={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} className="card w-full max-w-md p-6 animate-pop" onMouseDown={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-extrabold">{title}</h3>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-sky-50" aria-label="إغلاق"><X size={20} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Toast({ toast }) {
  if (!toast) return null;
  const tone = toast.tone === 'warn' ? 'bg-amber-50 text-amber-900 border-amber-200' : 'bg-emerald-50 text-emerald-900 border-emerald-200';
  return (
    <div className="fixed bottom-6 inset-x-0 z-[60] flex justify-center px-4 pointer-events-none no-print" role="status" aria-live="polite">
      <div key={toast.id} className={`animate-pop border rounded-2xl px-5 py-3 shadow-lg font-bold ${tone}`}>{toast.msg}</div>
    </div>
  );
}

export function SectionTitle({ icon: Icon, children, tone = 'text-sky-700' }) {
  return (
    <h3 className={`flex items-center gap-2 text-xl font-extrabold mb-3 ${tone}`}>
      {Icon && <Icon size={22} />} {children}
    </h3>
  );
}

/* ---------------- Confetti ---------------- */
export function fireConfetti() {
  if (typeof document === 'undefined') return;
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999';
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const colors = ['#E8BE4F', '#34a37d', '#38bdf8', '#F2D27A', '#7dd3fc', '#6ee7b7'];
  const n = reduce ? 30 : 140;
  const parts = Array.from({ length: n }, () => ({
    x: canvas.width / 2 + (Math.random() - 0.5) * 200,
    y: canvas.height * 0.6,
    vx: (Math.random() - 0.5) * 14,
    vy: -Math.random() * 15 - 5,
    s: Math.random() * 8 + 5,
    c: colors[Math.floor(Math.random() * colors.length)],
    r: Math.random() * Math.PI,
    vr: (Math.random() - 0.5) * 0.4,
    star: Math.random() > 0.65,
  }));
  const start = performance.now();
  (function frame(t) {
    const el = t - start;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of parts) {
      p.vy += 0.35; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.vx *= 0.99;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.r);
      ctx.globalAlpha = Math.max(0, 1 - el / 2600);
      ctx.fillStyle = p.c;
      if (p.star) { ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s); ctx.rotate(Math.PI / 4); ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s); }
      else ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
      ctx.restore();
    }
    if (el < 2600) requestAnimationFrame(frame);
    else canvas.remove();
  })(start);
}

/* ---------------- شجرة تنمو مع التقدم ---------------- */
const LEAVES = [
  [80, 175, 27], [220, 175, 27], [112, 152, 29], [188, 152, 29], [58, 134, 24], [242, 134, 24],
  [96, 116, 28], [204, 116, 28], [126, 86, 28], [174, 86, 28], [150, 120, 31], [150, 54, 31],
];
const SHADES = ['#4ca383', '#3f9a78', '#58b28d'];

export function Tree({ fractions, pct }) {
  const scale = 0.72 + 0.28 * (pct / 100);
  return (
    <svg viewBox="0 0 300 330" className="w-full max-w-xs mx-auto" role="img" aria-label={`شجرة الأخلاق، اكتمل منها ${pct}%`}>
      <ellipse cx="150" cy="316" rx="110" ry="10" fill="#cfe9d8" />
      <g style={{ transform: `scale(${scale})`, transformOrigin: '150px 316px', transition: 'transform 1s ease' }}>
        <path d="M138 316 C142 260 140 200 146 150 L154 150 C160 200 158 260 162 316 Z" fill="#9a6b3f" />
        <path d="M148 205 C130 190 110 180 96 168 M152 190 C170 175 190 168 206 160 M149 160 C140 140 130 120 122 104 M151 160 C160 140 172 120 180 104" stroke="#9a6b3f" strokeWidth="6" strokeLinecap="round" fill="none" />
        {LEAVES.map(([cx, cy, r], i) => {
          const f = fractions[i] || 0;
          return (
            <g key={i}>
              <circle cx={cx} cy={cy} r={r} fill={f > 0 ? SHADES[i % 3] : '#d8e6df'} opacity={f > 0 ? 0.35 + 0.65 * f : 0.5} style={{ transition: 'all .8s' }} />
              {f === 1 && (
                <g transform={`translate(${cx - 9} ${cy - 9})`}>
                  <Star8 size={18} fill="#E8BE4F" stroke="#B8860B" />
                </g>
              )}
            </g>
          );
        })}
      </g>
    </svg>
  );
}

export function EmptyNote({ children }) {
  return (
    <div className="flex items-center gap-2 rounded-2xl bg-sky-50 border border-sky-100 text-sky-800 px-4 py-3 font-semibold">
      <Sprout size={20} className="shrink-0" /> <span>{children}</span>
    </div>
  );
}
