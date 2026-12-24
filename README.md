# ولوفان (Velofun) — نسخهٔ نمایشی ۰٫۴

اپ موبایل‌محور کشف تفریح اطراف دانشگاه با Next.js 15 و React 19. یک صفحهٔ کامل مثل اپ موبایل است
و روی دسکتاپ داخل قاب گوشی نمایش داده می‌شود.

## اجرا

```bash
npm install
npm run dev          # http://localhost:3000
npm run build && npm start
```

با داکر:

```bash
docker compose up -d --build     # http://localhost:3000
```

نیاز: Node 18.18 یا جدیدتر. برای نقشه، مرورگر باید WebGL2 داشته باشد (همهٔ گوشی‌ها و مرورگرهای جدید دارند).

## چه چیزهایی هست

| بخش | توضیح |
|---|---|
| ورود | نام و نام خانوادگی ← موبایل ← کد یکبارمصرف ← دانشگاه ← جنسیت. کد نمایشی است (`12345`) و پیامکی فرستاده نمی‌شود. |
| رنگ غالب | با انتخاب «پسر» آبی و با «دختر» صورتی؛ از پروفایل هم قابل تغییر است. |
| خانه | نقشهٔ واقعی بابل (MapLibre + OpenStreetMap)، زوم با دو انگشت، ساختمان‌های سه‌بعدی، آیکن‌های سه‌بعدی three.js برای هر مکان، جستجو، دسته‌ها، فیلترها. |
| مکان دانشگاه | با دکمهٔ دانشگاه بالای صفحه یا لمس پین دانشگاه: عوض کردن دانشگاه یا کشیدن پین روی نقشه. |
| شیت‌ها | کارت مکان، فیلترها، مأموریت‌ها و… با کشیدن انگشت بزرگ و کوچک می‌شوند و با کشیدن به پایین بسته می‌شوند. |
| دستیار هوشمند | ۵ دستهٔ سؤال با لحن دانشجویی؛ هر بار یکی به‌طور تصادفی. پیشنهاد با چند قانون ساده (آزمایشی). |
| کشف | فهرست مکان‌ها: اقتصادی‌ترین، شلوغ‌ترین، محبوب‌ترین، نزدیک‌ترین، خلوت‌ترین، گران‌ترین، تازه‌ها. |
| جزئیات مکان | مدل سه‌بعدی، شلوغی، توضیح، ساعت کاری، نظرها، اعتبار اطلاعات. |
| غافلگیری | پیشنهاد روزانه با برچسب تبلیغ، شمارش معکوس زنده، ظرفیت، کد شخصی با نگه‌داشتن دکمه، شرایط، غافلگیری‌های قبلی. |
| ماجراجویی | سطح، مسیر مأموریت‌ها، جایزه‌ها و «یه جای مخفی پیدا کردی؟»: انتخاب نقطه روی نقشه ← فرم ← «در انتظار تأیید ادمین». |
| داک | کارت پروفایل با ذخیره‌ها، اعلان‌ها و علایق من. |
| پروفایل | حالت تیره، ۶ پالت رنگ (پاستلی، خزر، غروب، جنگل هیرکانی، یاسی، مینیمال)، رنگ غالب، دانشگاه، اعلان‌ها، خروج. |
| `/systemDesign` | پالت‌ها، سطح شیشه‌ای، کنترل‌ها، آیکن‌ها و مدل‌های سه‌بعدی. |

تم پیش‌فرض روشن است. همهٔ تنظیم‌ها و داده‌های کاربر روی همان دستگاه (localStorage) ذخیره می‌شوند.

## نقشه

- کاشی‌ها از [OpenFreeMap](https://openfreemap.org) می‌آیند (رایگان، بدون کلید). رنگ‌ها هنگام اجرا با پالت ولوفان عوض می‌شوند.
- برای سرور کاشی خودتان (یا هر استایل MapLibre با لایه‌های OpenMapTiles) متغیر `NEXT_PUBLIC_MAP_STYLE` را بدهید؛
  در داکر: `docker compose build --build-arg NEXT_PUBLIC_MAP_STYLE=https://…/style.json`.
- `npm run dev/build` فایل worker نقشه را خودکار در `public/vendor` کپی می‌کند (`scripts/copy-vendor.mjs`).

## ساختار

```
src/app/                 layout، صفحهٔ اصلی، /systemDesign
src/components/App.jsx   شروع، ورود، تب‌ها، داک
src/components/screens/  Home، Discover، PlaceDetail، Surprise، Adventure، Profile، AiDialog
src/components/map/      VeloMap (MapLibre + لایهٔ three.js)، models (مدل‌های low-poly)، Model3D
src/components/ui.jsx    آیکن‌ها، Sheet کشیدنی، Seg، Switch، Toast، Confetti
src/lib/data.js          مکان‌ها، دانشگاه‌ها، سؤال‌های دستیار، پالت‌ها (همه نمونه)
src/lib/store.js         وضعیت برنامه و ذخیره روی دستگاه
src/styles/theme.css     توکن‌ها: پالت‌ها × روشن/تیره × رنگ غالب، شیشه
src/styles/app.css       استایل‌ها (گوشه‌های squircle با `corner-shape` و جایگزین برای مرورگرهای قدیمی‌تر)
```

## هنوز نمایشی است

- **همهٔ داده‌ها نمونه‌اند:** مکان‌ها، کافه‌ها، امتیازها، شلوغی، نظرها و غافلگیری. مختصات تقریبی است.
- **سرور ندارد:**
  - ورود و کد یکبارمصرف واقعی نیستند.
  - «تأیید ادمین» برای جای مخفی فقط وضعیت «در انتظار» نشان می‌دهد.
- **مسیریابی واقعی وصل نیست.**
- **دستیار هوشمند:** فعلاً با چند قانون ساده کار می‌کند و هوش مصنوعی واقعی نیست.

## Admin and business panels

- `/admin` — admin panel: dashboard, users, places, review & approval, app content, businesses & revenue.
- `/business` — business-owner panel (sample: کافه کتاب دفتر): dashboard, customers, offers & surprises, reviews & profile.
- Light/dark theme toggle in the top bar (saved in `localStorage` as `velofun.panel.theme`).
- Code: `src/app/(panel)/…` (routes), `src/components/panel/PanelShell.jsx` (menu, top bar, theme), `src/components/panel/screens/*` (screens, sample data), `src/styles/panel.css` (styles, loaded only on panel routes).
- All figures are sample data; replace them with API calls when the backend is ready.
