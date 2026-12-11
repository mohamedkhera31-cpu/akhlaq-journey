import React, { useEffect, useRef, useState } from 'react';
import { Download, FileUp, Link2, Presentation, RefreshCw, Trash2, UploadCloud, Save, Eye, EyeOff } from 'lucide-react';
import { useApp } from '../../store/AppStore.jsx';
import { fileStore, isAccepted, isPdf } from '../../services/fileStorage.js';
import { downloadBlob, fmtDate, fmtMB, toEmbedUrl } from '../../lib/utils.js';
import { EmptyNote, ProgressBar, SectionTitle } from '../ui.jsx';

/** قسم «عرض الدرس التقديمي (PowerPoint)» — وضع المعلم: رفع/استبدال/حذف، وضع الطالب: تحميل وعارض مدمج */
export default function PptSection({ lessonId, admin }) {
  const { lessons, files, refreshFiles, setLesson, showToast } = useApp();
  const meta = files[lessonId];
  const embedSaved = lessons[lessonId]?.embedUrl || '';
  const pptUrl = lessons[lessonId]?.pptUrl || '';
  const [pptDraft, setPptDraft] = useState(pptUrl);
  useEffect(() => setPptDraft(pptUrl), [pptUrl]);
  const inputRef = useRef();
  const [drag, setDrag] = useState(false);
  const [progress, setProgress] = useState(null);
  const [embedDraft, setEmbedDraft] = useState(embedSaved);
  const [pdfUrl, setPdfUrl] = useState(null);
  const [showViewer, setShowViewer] = useState(true);

  useEffect(() => setEmbedDraft(embedSaved), [embedSaved]);

  // عارض PDF مدمج من الملف المحفوظ
  useEffect(() => {
    let url;
    let cancelled = false;
    setPdfUrl(null);
    if (meta && isPdf(meta)) {
      fileStore.get(lessonId).then((r) => {
        if (r && !cancelled) { url = URL.createObjectURL(r.blob); setPdfUrl(url); }
      });
    }
    return () => { cancelled = true; if (url) URL.revokeObjectURL(url); };
  }, [lessonId, meta?.uploadedAt]);

  const upload = async (file) => {
    if (!file) return;
    if (!isAccepted(file)) { showToast('يُرجى اختيار ملف بصيغة pptx أو ppt أو pdf 🌿', 'warn'); return; }
    try {
      setProgress(0);
      await fileStore.save(lessonId, file, setProgress);
      await refreshFiles();
      showToast('تم حفظ الملف بنجاح ✅');
    } catch (e) {
      console.error(e);
      showToast('تعذّر حفظ الملف، تأكّد من وجود مساحة كافية في المتصفح', 'warn');
    } finally {
      setProgress(null);
    }
  };

  const remove = async () => {
    if (!window.confirm('هل تريد حذف ملف العرض لهذه الحصة؟')) return;
    await fileStore.remove(lessonId);
    await refreshFiles();
    showToast('تم حذف الملف');
  };

  const download = async () => {
    const r = await fileStore.get(lessonId);
    if (r) downloadBlob(r.blob, r.meta.name);
  };

  const embed = toEmbedUrl(embedSaved);

  /* ------------------------ وضع المعلم ------------------------ */
  if (admin) {
    return (
      <div className="card p-5">
        <SectionTitle icon={Presentation} tone="text-sky-700">عرض الدرس التقديمي (PowerPoint)</SectionTitle>

        {meta && progress === null && (
          <div className="rounded-2xl bg-sky-50 border border-sky-100 p-4 mb-4 flex flex-wrap items-center gap-3 justify-between">
            <div className="min-w-0">
              <div className="font-extrabold truncate" dir="ltr" style={{ textAlign: 'right' }}>{meta.name}</div>
              <div className="text-sm text-ink-soft">{fmtMB(meta.size)} · رُفع في {fmtDate(meta.uploadedAt)}</div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button className="btn btn-soft" onClick={download}><Download size={18} /> تنزيل</button>
              <button className="btn btn-soft" onClick={() => inputRef.current.click()}><RefreshCw size={18} /> استبدال</button>
              <button className="btn btn-danger" onClick={remove}><Trash2 size={18} /> حذف</button>
            </div>
          </div>
        )}

        {progress !== null ? (
          <div className="rounded-2xl bg-sky-50 border border-sky-100 p-5">
            <div className="font-bold mb-2">جارٍ الحفظ في المتصفح… {Math.round(progress * 100)}%</div>
            <ProgressBar value={progress * 100} color="bg-sky-500" height="h-4" label="تقدم الرفع" />
          </div>
        ) : (
          !meta && (
            <div
              onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => { e.preventDefault(); setDrag(false); upload(e.dataTransfer.files[0]); }}
              onClick={() => inputRef.current.click()}
              role="button" tabIndex={0}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && inputRef.current.click()}
              className={`cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition ${drag ? 'border-emerald-400 bg-emerald-50' : 'border-sky-200 bg-sky-50/50 hover:bg-sky-50'}`}
            >
              <UploadCloud size={40} className="mx-auto text-sky-500" />
              <div className="font-extrabold mt-2">اسحب ملف العرض وأفلته هنا، أو اضغط للاختيار</div>
              <div className="text-sm text-ink-soft mt-1">pptx · ppt · pdf — بدون حدّ للحجم (يُحفظ في IndexedDB)</div>
            </div>
          )
        )}
        <input ref={inputRef} type="file" accept=".pptx,.ppt,.pdf" className="hidden" onChange={(e) => { upload(e.target.files[0]); e.target.value = ''; }} />

        <div className="mt-5">
          <label className="font-bold flex items-center gap-1 mb-1" htmlFor={`emb-${lessonId}`}><Link2 size={18} /> رابط عرض مباشر (اختياري: Google Slides / OneDrive / Canva)</label>
          <div className="flex gap-2">
            <input id={`emb-${lessonId}`} className="input" dir="ltr" placeholder="https://docs.google.com/presentation/d/…" value={embedDraft} onChange={(e) => setEmbedDraft(e.target.value)} />
            <button className="btn btn-primary shrink-0" onClick={() => { setLesson(lessonId, { embedUrl: embedDraft.trim() }); showToast('تم حفظ رابط العرض'); }}><Save size={18} /> حفظ</button>
          </div>
        </div>
        <div className="mt-4">
          <label className="font-bold flex items-center gap-1 mb-1" htmlFor={`pu-${lessonId}`}><Link2 size={18} /> رابط تحميل الملف للطلاب أونلاين (مثل ./files/w1-l1.pptx أو رابط Drive)</label>
          <div className="flex gap-2">
            <input id={`pu-${lessonId}`} className="input" dir="ltr" placeholder="./files/w1-l1.pptx" value={pptDraft} onChange={(e) => setPptDraft(e.target.value)} />
            <button className="btn btn-primary shrink-0" onClick={() => { setLesson(lessonId, { pptUrl: pptDraft.trim() }); showToast('تم حفظ الرابط'); }}><Save size={18} /> حفظ</button>
          </div>
        </div>
        {embed && <Viewer src={embed} title="معاينة العرض" />}
        {pdfUrl && <Viewer src={pdfUrl} title="معاينة ملف PDF" />}
      </div>
    );
  }

  /* ------------------------ وضع الطالب ------------------------ */
  return (
    <div className="card p-5">
      <SectionTitle icon={Presentation} tone="text-sky-700">عرض الدرس التقديمي (PowerPoint)</SectionTitle>
      {!meta && !embed && !pptUrl && <EmptyNote>سيتم إضافة عرض الدرس قريباً بإذن الله 🌿</EmptyNote>}
      {meta && (
        <div className="flex flex-wrap items-center gap-3">
          <button className="btn btn-sky text-lg" onClick={download}><Download size={22} /> تحميل عرض الدرس (PowerPoint)</button>
          <span className="text-sm text-ink-soft">{fmtMB(meta.size)}</span>
        </div>
      )}
      {!meta && pptUrl && (
        <a className="btn btn-sky text-lg" href={pptUrl} target="_blank" rel="noopener noreferrer" download><Download size={22} /> تحميل عرض الدرس (PowerPoint)</a>
      )}
      {(embed || pdfUrl) && (
        <div className="mt-4">
          <button className="btn btn-soft mb-3" onClick={() => setShowViewer((v) => !v)}>{showViewer ? <EyeOff size={18} /> : <Eye size={18} />} {showViewer ? 'إخفاء الشرائح' : 'عرض الشرائح هنا'}</button>
          {showViewer && <Viewer src={embed || pdfUrl} title="عارض الشرائح" />}
        </div>
      )}
    </div>
  );
}

function Viewer({ src, title }) {
  return (
    <div className="mt-4 rounded-2xl overflow-hidden border border-sky-100 bg-white">
      <iframe src={src} title={title} className="w-full h-[420px] md:h-[520px]" allowFullScreen />
    </div>
  );
}
