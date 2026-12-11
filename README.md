# رحلة الأخلاق الجميلة

منصة تفاعلية (React + Vite + Tailwind، RTL) للمنهج المصاحب التربوي والأخلاقي — 12 أسبوعاً.

```bash
npm install
npm run dev      # تشغيل محلي
npm run build    # بناء للنشر (مجلد dist)
```

- رمز المشرف الافتراضي: `1234` (يمكن تغييره من تبويب «الطلاب وأولياء الأمور»).
- المنهج: `src/data/curriculum.js` — الأسابيع الـ12 بكل محتواها وأنشطتها.
- `src/services/fileStorage.js`: ملفات PowerPoint/PDF في **IndexedDB** (قطع 4MB مع شريط تقدم، بلا حد للحجم).
  واجهته (`save/get/remove/list`) هي العقد الوحيد، فيمكن استبداله لاحقاً بـ Supabase/Firebase Storage.
- `src/services/stateStorage.js`: التقدم والنقاط والملاحظات وروابط زوم في **localStorage** (قابل للاستبدال بـ `stateAdapter`).
- تصدير/استيراد التقدم JSON من لوحة الإشراف. ملفات العروض تبقى في متصفح الجهاز ولا تدخل في JSON.
