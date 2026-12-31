# اطلاعیه حریم خصوصی BioAcademy
**وضعیت سند:** پیش‌نویس برای بازبینی حقوقی و تطبیق با میزبان نهایی  
**آخرین بازبینی:** ۳۰ دسامبر ۲۰۲۶

## خلاصه
BioAcademy در محدوده فعلی یک برنامه آموزشی وبِ بدون حساب کاربری و بدون backend اختصاصی است. پیشرفت یادگیری و داده‌های کاریِ ذخیره‌شده توسط برنامه در فضای ذخیره‌سازی همان مرورگر نگهداری می‌شوند. این سند شرح وضعیت فعلی محصول است؛ با اضافه شدن هر سرویس یا قابلیت تازه باید بازبینی شود.

## چه داده‌هایی ممکن است در مرورگر ذخیره شوند؟
بسته به قابلیت‌هایی که استفاده می‌کنید، برنامه ممکن است این موارد را در فضای ذخیره‌سازی محلی مرورگر ثبت کند:
- پیشرفت فصل‌ها و وضعیت یادگیری؛
- یادداشت‌های زمان‌دار ویدئو که در مرورگر ذخیره می‌شوند و در فایل پشتیبان معتبر قرار می‌گیرند؛
- تاریخچه مرور، پاسخ‌ها و خودارزیابی‌هایی که وارد می‌کنید؛
- نقشه‌های مکانیسم، بازاندیشی‌های مربی سقراطی و تنظیمات رابط؛
- رکوردهای گردش‌کار بازبینی علمی، یادداشت‌های بازبین و تاریخچه نسخه‌ها؛
- فراداده و چکیده‌های دریافت‌شده از Research Radar و داده‌های cache/محدودیت درخواست؛
- داده‌ای که از طریق قابلیت پشتیبان‌گیری صادر یا بازیابی می‌کنید.

رکوردهای بازبینی علمی در کلید محلی جداگانه نگهداری می‌شوند و در فایل پشتیبان پیشرفت آموزشی فعلی قرار نمی‌گیرند. فایل پشتیبان آموزشی شامل داده‌های پیشرفت، بازاندیشی‌های مربی سقراطی و یادداشت‌های زمان‌دار ویدئو است؛ پیش از استفاده، محتوای فایل را بررسی کنید.

## حساب، سرور و ردیابی
در معماری فعلی، ورود/حساب کاربری، همگام‌سازی ابری، backend اختصاصی و telemetry محصولی جزو قابلیت‌های فعال اعلام‌شده نیستند. این موضوع به معنی ناشناس‌بودن کامل ترافیک وب نیست: میزبان وب و زیرساخت تحویل محتوا ممکن است داده‌های فنی معمول درخواست (مانند نشانی IP، زمان درخواست، مرورگر و گزارش خطاهای سرور) را طبق سیاست خود پردازش و ثبت کنند. برای جزئیات این پردازش باید اطلاعیه حریم خصوصی میزبان نهایی نیز مطالعه شود.

اگر از پیوندهای بیرونی به ناشر، کتابخانه یا منابع پژوهشی استفاده کنید، درخواست شما به وب‌سایت مقصد ارسال می‌شود و آن سرویس تابع سیاست حریم خصوصی خودش است.

## جست‌وجوی پژوهش و مربی سقراطی
- Research Radar فقط پس از اقدام صریح کاربر جست‌وجو می‌کند. عبارت جست‌وجو برای منبع یا منابع انتخاب‌شده ارسال می‌شود: Europe PMC، PubMed، Crossref، OpenAlex و/یا ClinicalTrials.gov. اگر گزینه «هر پنج منبع» انتخاب شود، عبارت جست‌وجو به هر پنج ارائه‌دهنده فرستاده می‌شود.
- درخواست Research Radar شامل پاسخ‌های مربی، یادداشت‌های یادگیرنده، رکوردهای پیشرفت یا شناسه حساب BioAcademy نیست. ارائه‌دهندگان بیرونی ممکن است فراداده فنی درخواست و عبارت جست‌وجو را طبق شرایط و سیاست‌های خود پردازش کنند؛ سیاست هر ارائه‌دهنده باید جداگانه بررسی شود.
- فراداده و چکیده‌های دریافت‌شده ممکن است تا شش ساعت در فضای ذخیره‌سازی همان مرورگر cache شوند. cache و زمان آخرین درخواست برای هر ارائه‌دهنده جداگانه نگهداری می‌شوند. جست‌وجوی خودکار یا زمان‌بندی‌شده در پس‌زمینه انجام نمی‌شود.
- بازاندیشی‌های مربی سقراطی و یادداشت‌های زمان‌دار ویدئو در مرورگر محلی ذخیره و در فایل پشتیبان معتبر قرار می‌گیرند.
- اگر کاربر صریحاً مدل محلی را متصل و پرسش را ارسال کند، موضوع، پاسخ فعلی، زبان، راهنمای بازآموزی و بخش‌های مرتبط بازیابی‌شده از محتوای درسِ همراه برنامه فقط به Ollama روی همان دستگاه در نشانی 127.0.0.1:11434 ارسال می‌شوند؛ BioAcademy از API هوش مصنوعی ابری استفاده نمی‌کند.
- پردازشگر محلی Ollama ممکن است طبق تنظیمات خودش داده‌ها را در حافظه یا گزارش‌های محلی نگهداری کند؛ این رفتار خارج از کنترل BioAcademy است.
- رکوردهای بازبینی علمی و یادداشت‌های بازبین در فایل پشتیبان پیشرفت قرار نمی‌گیرند.
- رکورد ClinicalTrials.gov ثبت کارآزمایی است و به‌خودی‌خود اثبات اثربخشی نیست. نشان دسترسی آزاد نیز به‌تنهایی مجوز بازنشر محتوا نیست.

## پشتیبان‌گیری و بازیابی
فایل پشتیبان ممکن است شامل داده‌های یادگیری و بازاندیشی‌هایی باشد که خودتان وارد کرده‌اید. آن را مانند یک سند شخصی حساس نگهداری کنید، برای دیگران ارسال نکنید مگر با تصمیم خودتان، و از نگهداری نسخه‌های ناخواسته خودداری کنید. بازیابی یک فایل ناشناخته یا دست‌کاری‌شده می‌تواند داده‌های برنامه را تغییر دهد؛ فقط فایل‌هایی را بازیابی کنید که منبع آن‌ها را می‌شناسید. رکوردهای بازبینی علمی در فایل پشتیبان پیشرفت فعلی گنجانده نشده‌اند.

## کنترل و حذف داده
- برای حذف داده‌های برنامه، از بخش «حریم خصوصی و داده‌ها» در خود برنامه استفاده کنید؛ این کنترل فقط کلیدهای شناخته‌شده BioAcademy را حذف می‌کند و داده‌های نامرتبط مرورگر را نگه می‌دارد. این کلیدها شامل رکوردهای محلی بازبینی علمی و cache/محدودیت درخواست Research Radar نیز هستند.
- همچنین می‌توانید همه داده‌های سایت را از تنظیمات مرورگر حذف کنید.
- حذف داده‌های سایت ممکن است پیشرفت، تاریخچه، یادداشت‌های محلی و تنظیمات را نیز پاک کند.
- اگر نسخه پشتیبان جداگانه‌ای ذخیره کرده‌اید، حذف داده مرورگر آن فایل را حذف نمی‌کند؛ باید آن را جداگانه مدیریت کنید.
- قابلیت همگام‌سازی مرورگر یا سیستم‌عامل ممکن است داده‌های محلی را مطابق تنظیمات خود همگام کند؛ این رفتار خارج از کنترل مستقیم BioAcademy است.

## کودکان و داده‌های حساس
BioAcademy برای واردکردن اطلاعات شناسایی‌کننده، اطلاعات سلامت یا سایر داده‌های حساس طراحی نشده است. از ثبت اطلاعات شخصی غیرضروری در یادداشت‌ها و پاسخ‌ها خودداری کنید.

## تغییرات این اطلاعیه
با اضافه‌شدن حساب کاربری، همگام‌سازی، تحلیل‌گر، ارائه‌دهنده پژوهشی تازه یا هر پردازشگر بیرونی جدید، این اطلاعیه باید پیش از فعال‌سازی قابلیت مربوط به‌روزرسانی شود و هدف، نوع داده، مبنای پردازش و انتخاب‌های کاربر را روشن کند.

## تماس و وضعیت انتشار
این سند تا زمان افزودن راه تماس رسمی و انتشار آن روی دامنه عمومی، پیش‌نویس مخزن است و نباید به‌عنوان اطلاعیه عمومی منتشرشده معرفی شود. پیش از انتشار عمومی، مالک محصول باید نشانی تماس پشتیبانی و اطلاعات میزبان/پردازشگر واقعی را تکمیل و متن را از نظر حقوقی و حوزه قضایی بازبینی کند.

---

# BioAcademy Privacy Notice
**Status:** Draft pending legal review and confirmation of the production hosting provider  
**Last reviewed:** 30 December 2026

## Summary
The current BioAcademy scope is a browser-based learning application without an application account or dedicated backend. Learning progress and work data saved by the application are stored in the current browser's local storage. This notice describes the current product architecture and must be reviewed whenever a new service or capability is introduced.

## Data that may be stored in your browser
Depending on the features you use, the application may store:
- chapter progress, review history, answers, and self-assessments;
- timestamped video-study notes stored locally in the current browser;
- mechanism maps and Socratic tutor reflections;
- scientific-review workflow records, reviewer notes, and revision audit events;
- interface preferences;
- bibliographic metadata and abstracts returned by Research Radar, plus provider-specific cache and cooldown data;
- data included in a backup you export or restore.

Scientific-review records are stored under a separate local key and are not included in the current learning-progress backup. The learning backup includes selected progress records and Socratic tutor reflections; inspect the file before storing or sharing it.

- Video files selected in the Video Learning Studio are previewed locally with browser object URLs and are not uploaded by the application. Imported SRT/WebVTT subtitle text is parsed in memory; timestamped study notes are stored in local browser storage under a BioAcademy-managed key and included in the validated progress backup. Use the browser data controls to delete them.

## Accounts, servers, and analytics
The current architecture does not include an application sign-in/account system, cloud synchronization, a dedicated backend, or product telemetry as active declared features. This does not mean web traffic is completely anonymous: the website host and content-delivery infrastructure may process ordinary technical request data (such as IP address, request time, browser details, and server error logs) under their own policies. Consult the production host's privacy notice for details about that processing.

If you follow external links to publishers, libraries, or research sources, your request is sent to the destination website and is governed by that service's privacy policy.

## Research search and Socratic tutor
- Research Radar searches only after an explicit user action. The search phrase is sent to the selected provider or providers: Europe PMC, PubMed, Crossref, OpenAlex, and/or ClinicalTrials.gov. Selecting “All five sources” sends the phrase to all five providers.
- Research Radar search requests do not include tutor answers, learner notes, learning-progress records, or a BioAcademy account identifier. External providers may process the search phrase and technical request data under their own terms and privacy practices; review each provider's policy separately.
- Returned metadata and abstracts may be cached in this browser for up to six hours. Cache and last-request timestamps are stored separately per provider. No automatic or scheduled background search runs.
- Socratic tutor reflections and timestamped video-study notes are stored locally and included in the validated progress backup.
- If the user explicitly connects and submits a prompt to the local AI teacher, the current topic, answer, language, remediation hint, and matched passages from bundled course content are sent only to Ollama on the same device at 127.0.0.1:11434. BioAcademy does not call a cloud AI API.
- The local Ollama runtime may retain data in its own memory or local logs according to its configuration; this is outside the product's control.
- Scientific-review records and reviewer notes are not included in that backup.
- ClinicalTrials.gov records are registry entries, not proof of efficacy. An open-access label does not itself grant reuse rights.

## Backups and restores
A backup file may contain learning data and reflections you entered. Treat it as a personal document: store it securely, do not share it unless you choose to, and avoid keeping unnecessary copies. Restoring an unknown or modified file may change application data; restore only files whose origin you trust. Scientific-review records are not included in the current learning-progress backup; timestamped video notes are included.

## Your controls and deletion
- To delete application data, use the Privacy & Data screen in the app. It removes only recognized BioAcademy keys and preserves unrelated browser storage. The allowlist includes local scientific-review records and Research Radar cache/cooldown data.
- You may also delete all site data through your browser settings.
- Deleting site data may erase local progress, history, notes, and preferences.
- If you saved a separate backup file, deleting browser data does not delete that file; manage it separately.
- Browser or operating-system synchronization may sync local data according to your own settings; this behavior is outside BioAcademy's direct control.

## Children and sensitive data
BioAcademy is not designed for entering identifying information, health information, or other sensitive personal data. Avoid placing unnecessary personal details in notes and answers.

## Changes to this notice
If accounts, synchronization, analytics, a new research provider, or any new external processor is introduced, this notice must be updated before that feature is enabled, explaining the purpose, data categories, processing basis, and user choices.

## Contact and publication status
Until an official support contact is added and this notice is published on a public domain, this repository document remains a draft and must not be represented as a publicly published privacy notice. Before public release, the product owner must add a support contact, confirm the actual hosting/processing providers, and obtain legal and jurisdictional review.


## Chapter mastery self-assessment
The optional Socratic tutor chapter reflection lets a learner rate their own explanation across five dimensions (scientific accuracy, causal reasoning, mechanism reconstruction, transfer, and clarity) and record confidence. The app stores the selected chapter ID, the learner's own four-stage explanation, rubric values, confidence, timestamp, a deterministic summary score, and remediation flags in browser-local storage under a chapter-specific BioAcademy key. These values are learner self-reports, not an AI grade, expert review, or proof of scientific correctness. The existing validated progress backup may include these records; the Privacy & Data screen can delete recognized BioAcademy records. No self-assessment data is sent to a cloud service. If the learner separately and explicitly asks the optional local teacher, the current-stage answer and matched bundled passages are sent only to Ollama on the same device as described above.


## Question-level cumulative retrieval diagnostics
Cumulative retrieval attempts may also store a minimal per-question outcome: the stable authored question ID, its chapter ID, and a boolean indicating whether the selected answer matched the authored answer key. The app does not store the selected option or a typed/free-text answer in this question-level record. Older assessment history without these fields remains supported. The Socratic tutor can use this local history to identify recurring missed questions and show the corresponding bundled authored prompt and feedback. This is formative learning analytics, not a complete mastery grade. These records remain in the existing cumulative-assessment browser-local storage key and are subject to the existing supported backup and deletion controls; no new network transfer is introduced.

Question-level adaptive review uses a recency-weighted summary of the last five saved cumulative attempts to prioritize recurring missed authored questions in later retrieval sets. A subsequent correct retrieval reduces that question's priority. The app stores only question/chapter IDs and correctness booleans for this purpose, not the selected answer option. Learners may open a missed concept in the Socratic tutor; this action only populates the local tutor form and does not contact Ollama or any network service. A local model is contacted only after a separate explicit learner action.
