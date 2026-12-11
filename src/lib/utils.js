export const lessonId = (week, n) => `w${week}-l${n}`;

export const fmtMB = (b) => `${(b / 1048576).toFixed(b < 10485760 ? 2 : 1)} ميجابايت`;

export const fmtDate = (ts) =>
  new Date(ts).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' });

export function normalizeUrl(u) {
  const s = (u || '').trim();
  if (!s) return '';
  return /^https?:\/\//i.test(s) ? s : `https://${s}`;
}

/** يحوّل روابط Google Slides / Canva إلى رابط قابل للتضمين، ويترك الباقي كما هو. */
export function toEmbedUrl(url) {
  const u = normalizeUrl(url);
  if (!u) return '';
  if (/docs\.google\.com\/presentation/.test(u)) {
    if (/\/embed/.test(u)) return u;
    if (/\/d\/e\//.test(u)) return u.replace(/\/(pub|edit|preview)[^]*$/, '/embed');
    return u.replace(/\/(edit|preview|view)[^]*$/, '/embed');
  }
  if (/canva\.com\/design\//.test(u) && !/embed/.test(u)) return u.split('?')[0].replace(/\/(edit|watch)$/, '/view') + '?embed';
  return u;
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { /* ignore */ }
    ta.remove();
    return ok;
  }
}

export function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
