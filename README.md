# رفيق المسلم · رفيق حفظ القرآن

برنامج مفتوح المصدر لحفظ القرآن الكريم وعبادات اليوم والليلة. يعمل على الآيفون والأندرويد والحاسوب، ويعمل بدون إنترنت بعد التثبيت.

**الموقع:** https://ityoucef-dotcom.github.io/Baqara/

## ما فيه

- **الحفظ:** خطة لكل سورة على قدر طاقتك، ومصحف ملوّن بأحكام التجويد، وتلاوة الحصري المجوّد مع تكرار الآية، وإخفاء الكلمات للتسميع، والمتشابهات، والمراجعة.
- **المصحف والختمة:** قراءة المصحف كاملاً صفحة صفحة، وخطة ختمة بوِرد يومي.
- **الصلاة:** المواقيت حسب المدينة وطريقة الحساب، والأذان بأصوات متعددة، والقبلة، وسجل الصلوات، وصيام التطوع.
- **الأذكار:** الصباح والمساء وما بعد الصلاة والنوم والجمعة والرقية والأدعية من القرآن والسنة، والمسبحة.
- **المحاسبة اليومية:** أعمال اليوم والليلة مع فضل كل عمل.
- **«الآن»:** يقترح ما يُستحب فعله في وقتك (الثلث الأخير، أذكار ما بعد الصلاة، الضحى، الكهف يوم الجمعة…).

## التثبيت

| الجهاز | الطريقة |
|---|---|
| أندرويد (تطبيق) | نزّل `Rafiq.apk` من [صفحة الإصدارات](https://github.com/ityoucef-dotcom/Baqara/releases/tag/android) وافتحه. الأذان يُرفع في وقته ولو كان التطبيق مغلقاً. |
| أندرويد (موقع) | افتح الموقع في Chrome ← القائمة ⋮ ← «تثبيت التطبيق». |
| آيفون | افتح الموقع في Safari ← «مشاركة» ← «إضافة إلى الشاشة الرئيسية». |

## المصادر والأمانة العلمية

- **نص القرآن:** الرسم العثماني من [Tanzil](https://tanzil.net) ومجمع الملك فهد، ونص التجويد من Quran.com. طوبق النص حرفاً حرفاً بين أكثر من مصدر، ولا يجوز تعديله (شرط ترخيص Tanzil: النقل بلا تغيير مع ذكر المصدر).
- **كتب المكتبة:** نصوص الكتب (السيرة، العقيدة، شروح الحديث، التفسير، التزكية، الفقه، كتب ابن تيمية، وسير أعلام النبلاء) من مشروع [OpenITI](https://github.com/OpenITI) (ترخيص CC BY-NC-SA 4.0، للاستعمال غير التجاري مع ذكر المصدر). الملخصات من إعداد المشروع.
- **كتب الحديث:** متون صحيح البخاري ومسلم والسنن الأربع وموطأ مالك من [hadith-api](https://github.com/fawazahmed0/hadith-api)، وأحكام السنن للشيخ الألباني كما وردت فيه. روابط المخطوطات تفتح صورها على مواقع المكتبات المالكة لها. زر «الشرح» يفتح بحث الدرر السنية ويحتاج إلى إنترنت.
- **التلاوة:** محمود خليل الحصري (المجوّد) من [EveryAyah](https://everyayah.com).
- **الأذكار:** من «حصن المسلم»، وكل حديث مذكور معه مصدره ودرجته، ولا يُستعمل الضعيف.
- **المواقيت:** خوارزمية PrayTimes، مع طرق الحساب المعتمدة (منها الجزائر ١٨°/١٧°).

## للمطورين

- نصوص الروايات الأخرى (ورش، قالون، الدوري، السوسي، شعبة، البزي، قنبل) وخطوطها من مجمع الملك فهد في `data/riwayat/`، وتُبنى بـ `tools/build_riwayat.py`.
- الموقع في `index.html` (يعمل بلا خادم وبلا إطار عمل)، ونص القرآن الموثّق في `data/quran-*.js` (ملف مستقل يُحفظ مرة واحدة)، و`sw.js` للعمل بدون إنترنت.
- الإضافات الجديدة في `src/NAME.js` و`src/NAME.css`، وتُدمج بالأمر:
  `python3 tools/inject.py index.html afterpr mazen muhasaba islamic android reciters qibla library car adkaudio adhkar2 colors videos update riwayat mqaudio ruqdurus iqama security order plans homehub extras progress session focus layout ahead themefonts theme athkar4 athkar3 athkar2 athkar1 athkardata`
  (كل وحدة تُوضع قبل التي دُمجت قبلها، فالترتيب مهم) ثم يُحدَّث رقم النسخة في `sw.js`.
  والوحدتان `athkar5data athkar5` (تنظيم الأذكار وكتب الأذكار) تُوضعان دائماً بعد كل الوحدات: `python3 tools/inject.py index.html athkar5data athkar5`. نصوصها تُبنى من `tools/athkar5_spec.py` بالأمر `python3 tools/build_athkar5.py` (يقطع الأحاديث حرفياً من `data/hadith` ويرفض الضعيف).
- **الثيم:** كل الألوان والخطوط والمسافات والحواف والظلال والحركة في ملف واحد `src/theme.css` (يُدمج آخر الوحدات). خط الواجهة Tajawal مضمّن في `src/themefonts.css` ويُبنى بـ `tools/build_theme_fonts.py`.
- الاختبارات: شغّل `python3 -m http.server 8765` ثم `node tests/suite.js` و`node tests/mazen.js` و`node tests/redesign.js` و`node tests/security.js` و`node tests/theme.js` و`node tests/ahead.js` و`node tests/athkar5.js` و`node tests/afterpr.js` (تحتاج Playwright).
- سياسة أمان المحتوى (CSP) تُكتب تلقائياً بعد كل دمج عبر `tools/csp.py`.
- تطبيقا الهاتف (Capacitor) في الفرع `ios-app` داخل المجلد `app/`:
  - أندرويد: `cd app && npm ci && npm run android` ثم `cd android && ./gradlew assembleDebug`
  - iOS: `npm run sync` ثم Xcode.
  - يبني GitHub Actions ملف APK تلقائياً مع كل تعديل.

المساهمات مرحّب بها: افتح Issue أو Pull Request. أي نص شرعي يُضاف يجب أن يُذكر مصدره ودرجته.

## الترخيص

© بلهادية يوسف — من تصميم وإعداد بلهادية يوسف. للتواصل: ityoucef@gmail.com — الهاتف: +966540606677

الشيفرة البرمجية مرخّصة بـ [GPL-3.0](LICENSE): يجوز لأي أحد استعمالها وتعديلها ونشرها، بشرط أن تبقى النسخ المعدّلة مفتوحة المصدر بالترخيص نفسه. نصوص القرآن والتلاوات تبقى بتراخيص مصادرها المذكورة أعلاه.

---

**English:** Open-source Quran memorization and daily worship companion (PWA + Capacitor apps for Android/iOS). Code is GPL-3.0; Quran text (Tanzil, verbatim) and recitations (EveryAyah) keep their own terms.
