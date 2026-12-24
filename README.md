# CODEFORGE
مساحة عمل عربية لبناء مشاريع الويب، تعمل بالكامل في المتصفح.

## النشر على GitHub Pages
1. أنشئ مستودعاً وارفع **محتويات** هذا المجلد (بما فيها `.github`) إلى الفرع `main`.
2. من Settings ثم Pages اختر Source: **GitHub Actions**.
3. من تبويب Actions شغّل Deploy to GitHub Pages، أو ادفع أي تعديل.

مسار المستودع والرابط يُضبطان تلقائياً.

## محلياً
`cd frontend && npm install && npm run dev`

## ملفات Sitemap
- `sitemap.xml` هو ملف Sitemap الأساسي الذي يولّده Next.js.
- بعد كل بناء إنتاجي، ينشئ السكربت `sitemap-capa.xml` كنسخة مطابقة تماماً من `sitemap.xml` دون تعديل الملف الأصلي.
- يتحقق `npm run check` من وجود الملفين وتطابق محتواهما وخلو قائمة الروابط من التكرار.
