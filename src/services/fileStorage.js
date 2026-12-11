/**
 * خدمة تخزين الملفات الكبيرة (PowerPoint / PDF) داخل IndexedDB.
 *
 * - يُحفظ الملف على شكل قطع Blob (4 ميجابايت لكل قطعة) ليظهر شريط تقدم حقيقي
 *   ولتجنب أي قيود على الحجم (لا يوجد سقف 5MB كما في localStorage).
 * - الواجهة العامة (save / get / remove / list) هي "العقد" الوحيد الذي تعتمد عليه بقية التطبيق،
 *   لذلك يمكن لاحقاً استبدال هذا الملف بتنفيذ سحابي (Supabase Storage / Firebase Storage)
 *   يُرجع الشكل نفسه من الدوال دون تغيير أي مكوّن في الواجهة.
 *
 * واجهة التخزين المطلوبة (FileStore):
 *   save(key, file, onProgress?: (0..1) => void) => Promise<Meta>
 *   get(key)      => Promise<{ blob: Blob, meta: Meta } | null>
 *   remove(key)   => Promise<void>
 *   list()        => Promise<Record<string, Meta>>
 *   Meta = { key, name, size, type, uploadedAt }
 */
import { openDB } from 'idb';

const DB_NAME = 'akhlaq-files';
const DB_VERSION = 1;
const CHUNK_SIZE = 4 * 1024 * 1024;

let dbPromise;
function db() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(d) {
        d.createObjectStore('meta', { keyPath: 'key' });
        d.createObjectStore('chunks'); // المفتاح: `${key}:${index}`
      },
    });
  }
  return dbPromise;
}

const range = (key) => IDBKeyRange.bound(`${key}:`, `${key}:￿`);

function guessType(file) {
  if (file.type) return file.type;
  const ext = file.name.split('.').pop().toLowerCase();
  if (ext === 'pdf') return 'application/pdf';
  if (ext === 'pptx') return 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
  if (ext === 'ppt') return 'application/vnd.ms-powerpoint';
  return 'application/octet-stream';
}

const idbFileStore = {
  async save(key, file, onProgress = () => {}) {
    const d = await db();
    await this.remove(key);
    const total = Math.max(1, Math.ceil(file.size / CHUNK_SIZE));
    try {
      onProgress(0);
      for (let i = 0; i < total; i++) {
        const part = file.slice(i * CHUNK_SIZE, Math.min(file.size, (i + 1) * CHUNK_SIZE));
        await d.put('chunks', part, `${key}:${i}`);
        onProgress((i + 1) / total);
      }
      const meta = { key, name: file.name, size: file.size, type: guessType(file), uploadedAt: Date.now(), chunks: total };
      await d.put('meta', meta); // الميتا آخراً: لا يظهر ملف ناقص أبداً
      return meta;
    } catch (e) {
      await d.delete('chunks', range(key));
      throw e;
    }
  },

  async get(key) {
    const d = await db();
    const meta = await d.get('meta', key);
    if (!meta) return null;
    const parts = [];
    for (let i = 0; i < meta.chunks; i++) parts.push(await d.get('chunks', `${key}:${i}`));
    return { blob: new Blob(parts, { type: meta.type }), meta };
  },

  async remove(key) {
    const d = await db();
    await d.delete('meta', key);
    await d.delete('chunks', range(key));
  },

  async list() {
    const d = await db();
    const all = await d.getAll('meta');
    return Object.fromEntries(all.map((m) => [m.key, m]));
  },
};

export const fileStore = idbFileStore;
export const isPdf = (meta) => meta && (meta.type === 'application/pdf' || /\.pdf$/i.test(meta.name));
export const ACCEPTED_EXT = ['pptx', 'ppt', 'pdf'];
export const isAccepted = (file) => ACCEPTED_EXT.includes(file.name.split('.').pop().toLowerCase());
