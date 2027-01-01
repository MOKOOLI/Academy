import { expect, test } from "@playwright/test";

test("Persian dashboard navigates through faculties, learning paths, and library", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".shell")).toHaveAttribute("lang", "fa");
  await expect(page.locator(".shell")).toHaveAttribute("dir", "rtl");

  const nav = page.getByRole("navigation", { name: "ناوبری اصلی" });
  await nav.getByRole("button", { name: /دانشکده‌ها/ }).click();
  await expect(page.getByRole("heading", { name: "دانشکده‌های علوم زیستی" })).toBeVisible();

  await page.getByRole("button", { name: /مشاهده مسیرهای یادگیری/ }).click();
  await expect(page.getByRole("heading", { name: "مسیرهای یادگیری", exact: true })).toBeVisible();
  await expect(page.getByText("چارچوب آماده است؛ درس‌ها و ارزیابی‌های کامل هنوز منتشر نشده‌اند.", { exact: true })).toHaveCount(11);
  await page.getByText("مشاهده طرح اجرایی مسیر", { exact: true }).first().click();
  await expect(page.getByRole("heading", { name: "پیش‌نیازها" })).toBeVisible();
  await expect(page.getByText("شیمی عمومی و پیوندهای شیمیایی", { exact: true })).toBeVisible();

  await nav.getByRole("button", { name: /دانشکده‌ها/ }).click();
  await page.getByRole("button", { name: /مشاهده فصل‌های بیوشیمی/ }).click();
  await expect(page.getByRole("heading", { name: "کتابخانه علمی آکادمی", exact: true })).toBeVisible();
  await expect(page.getByText("رکورد فصل ثبت‌شده", { exact: true })).toBeVisible();
});

test("unauthored catalogue chapters are labelled as a general study framework", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("navigation", { name: "ناوبری اصلی" })
    .getByRole("button", { name: /کتابخانه علمی/ }).click();
  await expect(page.getByText("نقشه فصل‌های کتاب‌های مرجع")).toBeVisible();
  await page.getByRole("button", { name: /Textbook of Biochemistry with Clinical Correlations/ }).click();
  await page.getByRole("button", { name: /Eukaryotic Cell Structure/ }).click();
  await expect(page.getByRole("heading", { name: "چارچوب عمومی مطالعه این فصل" })).toBeVisible();
  await expect(page.getByText(/درس تخصصی این فصل هنوز تألیف نشده است/)).toBeVisible();
  await page.getByRole("button", { name: "English" }).click();
  await expect(page.getByRole("heading", { name: "General study framework" })).toBeVisible();
  await expect(page.getByText(/chapter-specific lesson has not been authored yet/)).toBeVisible();
});

test("English switch updates language, direction, and navigation labels", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "English" }).click();

  await expect(page.locator(".shell")).toHaveAttribute("lang", "en");
  await expect(page.locator(".shell")).toHaveAttribute("dir", "ltr");
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  await nav.getByRole("button", { name: /Faculties/ }).click();
  await expect(page.getByRole("heading", { name: "Faculties of life sciences" })).toBeVisible();

  await page.reload();
  await expect(page.locator(".shell")).toHaveAttribute("lang", "en");
  await expect(page.locator(".shell")).toHaveAttribute("dir", "ltr");
});

test("skip link moves keyboard users to the main content", async ({ page }) => {
  await page.goto("/");
  const skipLink = page.getByRole("link", { name: "رفتن به محتوای اصلی" });
  await skipLink.focus();
  await expect(skipLink).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main-content$/);
  await expect(page.locator("#main-content")).toBeVisible();
});

test("progress backup export downloads a portable JSON file", async ({ page }) => {
  await page.goto("/");
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "دریافت فایل پشتیبان" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("bioacademy-progress-backup.json");
});

test("progress backup restore round-trips validated records and preserves unrelated browser data", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("unrelated.preference", "keep"));
  const backup = {
    schema: "bioacademy-progress-backup",
    version: 1,
    createdAt: "2026-12-30T00:00:00.000Z",
    entries: [{
      key: "bioacademy.chapter-learning.v1",
      value: JSON.stringify({ completed: ["lehninger-25:retrieval"] })
    }]
  };
  await page.getByLabel("انتخاب فایل پشتیبان BioAcademy").setInputFiles({
    name: "bioacademy-valid-backup.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(backup))
  });
  const preview = page.locator(".backup-restore-preview");
  await expect(preview).toBeVisible();
  await expect(preview).toContainText("1");
  let restoreDialogMessage = "";
  page.once("dialog", async dialog => {
    restoreDialogMessage = dialog.message();
    await dialog.accept();
  });
  await preview.getByRole("button", { name: "تأیید بازیابی" }).click();
  expect(restoreDialogMessage).toContain("1 رکورد");
  await expect(page.getByRole("status").filter({ hasText: /1 رکورد بازیابی و راستی‌آزمایی شد/ })).toBeVisible();
    await expect(page.getByRole("status").filter({ hasText: /1 افزوده، 0 بازنویسی/ })).toBeVisible();
    await expect(page.getByRole("status").filter({ hasText: /ممیزی پس از بازیابی: 1 رکورد معتبر و 0 رکورد نامعتبر/ })).toBeVisible();
  await expect.poll(() => page.evaluate(() => localStorage.getItem("bioacademy.chapter-learning.v1")))
    .toBe(JSON.stringify({ completed: ["lehninger-25:retrieval"] }));
  await expect.poll(() => page.evaluate(() => localStorage.getItem("unrelated.preference"))).toBe("keep");
});

test("topic search provides a truthful empty state", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("textbox", { name: /جست‌وجوی درس/ }).fill("موضوع ناموجود");
  await expect(page.getByText("مبحثی با این عبارت پیدا نشد.")).toBeVisible();
});

test("dashboard topic cards open the structured learning-path view", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /مسیر عمیق/ }).first().click();
  await expect(page.getByRole("heading", { name: "مسیرهای یادگیری", exact: true })).toBeVisible();
});

test("Research Radar exposes a live search without triggering an automatic network request", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "ناوبری اصلی" });
  await nav.getByRole("button", { name: /رصد پژوهش/ }).click();
  await expect(page.getByRole("heading", { name: "رصد پژوهش‌های علمی" })).toBeVisible();
  await expect(page.getByLabel("موضوع، DOI، نویسنده یا عبارت")).toBeVisible();
  const source = page.getByLabel("منبع پژوهش");
  await expect(source.locator("option")).toHaveCount(6);
  await source.selectOption("all");
  await expect(page.getByRole("button", { name: "جست‌وجو در منبع انتخابی" })).toBeDisabled();
  await expect(page.getByText(/فقط عبارت جست‌وجوی صریح تو ارسال می‌شود/)).toBeVisible();
});

test("Socratic tutor guides a learner through mechanism reasoning without automatic local-model requests", async ({ page }) => {
  let localCalls = 0;
  await page.route("http://127.0.0.1:11434/**", async route => { localCalls++; await route.abort(); });
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "ناوبری اصلی" });
  await nav.getByRole("button", { name: /مربی سقراطی/ }).click();
  await expect(page.getByRole("heading", { name: "مربی سقراطی یادگیری" })).toBeVisible();
  await expect(page.getByRole("button", { name: "یافتن مدل‌های محلی" })).toBeVisible();
  await page.getByLabel("مفهومی که می‌خواهی بررسی کنی").fill("تنظیم آلوستریک آنزیم");
  await page.getByLabel("استدلال تو").fill("این مفهوم را با توجه به تغییر ساختار و فعالیت آنزیم توضیح می‌دهم.");
  await page.getByRole("button", { name: "ادامه" }).click();
  await expect(page.getByText(/زنجیره علت و معلولی را مرحله‌به‌مرحله/)).toBeVisible();
  await expect(page.getByRole("button", { name: "نمایش راهنما" })).toBeVisible();
  expect(localCalls).toBe(0);
});

test("Socratic tutor records bilingual chapter self-assessment locally after all reasoning stages", async ({ page }) => {
  let localCalls = 0;
  await page.route("http://127.0.0.1:11434/**", async route => { localCalls++; await route.abort(); });
  await page.goto("/");
  await page.getByRole("navigation", { name: "ناوبری اصلی" })
    .getByRole("button", { name: /مربی سقراطی/ }).click();
  await page.getByLabel("مفهومی که می‌خواهی بررسی کنی").fill("تنظیم آلوستریک آنزیم");
  await page.getByLabel("اتصال ارزیابی یک فصل (اختیاری)").selectOption("lehninger-01");

  const answers = [
    "تنظیم آلوستریک با اتصال مولکول تنظیم‌کننده به جایگاهی جدا از جایگاه فعال آغاز می‌شود و ساختار آنزیم را تغییر می‌دهد.",
    "این تغییر ساختاری می‌تواند میل اتصال سوبسترا یا سرعت کاتالیز را تغییر دهد و اثر آن به نوع تنظیم‌کننده بستگی دارد.",
    "اگر تنظیم‌کننده مهاری حذف شود، پیش‌بینی می‌کنم فعالیت آنزیم در شرایط یکسان افزایش پیدا کند.",
    "برای آزمون فرضیه، غلظت تنظیم‌کننده را تغییر می‌دهم و سرعت اولیه را در چند غلظت سوبسترا اندازه می‌گیرم.",
  ];
  for (let index = 0; index < answers.length; index++) {
    await page.getByLabel("استدلال تو").fill(answers[index]);
    if (index < answers.length - 1) {
      await page.getByRole("button", { name: "ادامه" }).click();
    }
  }

  await expect(page.getByText("بازاندیشی تسلط بر فصل")).toBeVisible();
  for (const [label, value] of [
    ["دقت علمی", "4"],
    ["استدلال علّی", "3"],
    ["بازسازی مکانیسم", "3"],
    ["انتقال به مسئله تازه", "2"],
    ["وضوح توضیح", "4"],
  ]) {
    await page.getByLabel(label).selectOption(value);
  }
  await page.getByLabel("اطمینان به خودارزیابی").selectOption("4");
  await page.getByRole("button", { name: "ذخیره خودارزیابی فصل" }).click();
  await expect(page.getByRole("status").filter({ hasText: "نتیجه خودارزیابی تو" })).toBeVisible();
  await expect(page.getByText("نمای کلی پیشرفت یادگیری")).toBeVisible();
  await expect(page.getByText(/در حال شکل‌گیری · 80% · 1 تلاش/)).toBeVisible();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("bioacademy.mastery.v1:lehninger-01") || "[]"));
  expect(saved).toHaveLength(1);
  expect(saved[0].scores.transfer).toBe(2);
  expect(saved[0].status).toBe("developing");
  expect(localCalls).toBe(0);
});

test("English Socratic self-assessment is accessible, chapter-scoped, and local-only", async ({ page }) => {
  let localCalls = 0;
  await page.route("http://127.0.0.1:11434/**", async route => { localCalls++; await route.abort(); });
  await page.goto("/");
  await page.getByRole("button", { name: "English" }).click();
  await page.getByRole("navigation", { name: "Main navigation" })
    .getByRole("button", { name: /Socratic tutor/ }).click();
  await page.getByLabel("Concept to explore").fill("Allosteric enzyme regulation");
  await page.getByLabel("Connect a chapter assessment (optional)").selectOption("lehninger-01");
  const answers = [
    "An allosteric regulator binds at a site distinct from the active site and changes enzyme conformation.",
    "The conformational change can alter substrate affinity or catalytic activity depending on the regulator.",
    "Removing an inhibitory regulator should increase initial activity under otherwise identical conditions.",
    "I would vary regulator concentration and measure initial rates across a substrate concentration series.",
  ];
  for (let index = 0; index < answers.length; index++) {
    await page.getByLabel("Your reasoning").fill(answers[index]);
    if (index < answers.length - 1) await page.getByRole("button", { name: "Continue" }).click();
  }
  await expect(page.getByText("Chapter mastery reflection")).toBeVisible();
  const { default: AxeBuilder } = await import("@axe-core/playwright");
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
  for (const [label, value] of [
    ["Scientific accuracy", "4"],
    ["Causal reasoning", "4"],
    ["Mechanism reconstruction", "4"],
    ["Transfer to a new problem", "4"],
    ["Explanation clarity", "4"],
  ]) await page.getByLabel(label).selectOption(value);
  await page.getByLabel("Self-rating confidence").selectOption("5");
  await page.getByRole("button", { name: "Save chapter self-assessment" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Your self-reported reflection" })).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("bioacademy.mastery.v1:lehninger-01") || "[]"))).toHaveLength(1);
  expect(localCalls).toBe(0);
});

test("recurring authored question misses open a chapter-scoped Socratic exploration locally", async ({ page }) => {
  let localCalls = 0;
  await page.route("http://127.0.0.1:11434/**", async route => { localCalls++; await route.abort(); });
  await page.addInitScript(() => {
    localStorage.setItem("bioacademy.cumulative-assessments.v1", JSON.stringify([{
      id: "e2e-question-gap-1", createdAt: "2026-12-31T00:00:00.000Z", seed: 1,
      total: 1, correct: 0, percent: 0,
      byChapter: [{ chapterId: "lehninger-01", chapterTitleFa: "بنیادهای بیوشیمی", chapterTitleEn: "Foundations of Biochemistry", correct: 0, total: 1, percent: 0 }],
      missedQuestionIds: ["lehninger-01:open-system"],
      weakChapterIds: ["lehninger-01"],
      questionOutcomes: [{ questionId: "lehninger-01:open-system", chapterId: "lehninger-01", correct: false }]
    }, {
      id: "e2e-question-gap-2", createdAt: "2026-12-31T00:01:00.000Z", seed: 2,
      total: 1, correct: 0, percent: 0,
      byChapter: [{ chapterId: "lehninger-01", chapterTitleFa: "بنیادهای بیوشیمی", chapterTitleEn: "Foundations of Biochemistry", correct: 0, total: 1, percent: 0 }],
      missedQuestionIds: ["lehninger-01:open-system"],
      weakChapterIds: ["lehninger-01"],
      questionOutcomes: [{ questionId: "lehninger-01:open-system", chapterId: "lehninger-01", correct: false }]
    }]));
  });
  await page.goto("/");
  await page.getByRole("navigation", { name: "ناوبری اصلی" })
    .getByRole("button", { name: /مربی سقراطی/ }).click();
  await expect(page.getByText("مفاهیم نیازمند بازبینی بر اساس خطاهای تکرارشده")).toBeVisible();
  await expect(page.getByText("چرا سلول برای حفظ نظم درونی به تبادل با محیط نیاز دارد؟")).toBeVisible();
  await page.getByRole("button", { name: "کاوش این شکاف با مربی سقراطی" }).click();
  await expect(page.getByLabel("مفهومی که می‌خواهی بررسی کنی"))
    .toHaveValue("چرا سلول برای حفظ نظم درونی به تبادل با محیط نیاز دارد؟");
  await expect(page.getByLabel("اتصال ارزیابی یک فصل (اختیاری)")).toHaveValue("lehninger-01");
  expect(localCalls).toBe(0);
});

test("scientific review workbench enforces evidence, reviewer, eight dimensions, and sign-off", async ({ page }) => {
  let externalCalls = 0;
  await page.route("https://**", async route => { externalCalls++; await route.abort(); });
  await page.goto("/");
  await page.getByRole("navigation", { name: "ناوبری اصلی" })
    .getByRole("button", { name: "بازبینی علمی" }).click();
  await expect(page.getByText("کارگاه بازبینی علمی محتوا")).toBeVisible();
  await page.getByLabel("عنوان منبع / ارجاع کامل").fill("Lehninger Principles of Biochemistry — review reference");
  await page.getByLabel("نشانی HTTPS منبع (اختیاری)").fill("https://www.ncbi.nlm.nih.gov/books/");
  await page.getByLabel("ادعا یا بخشی که منبع پشتیبانی می‌کند (اختیاری)").fill("Reference lead for an independent reviewer; not a verified claim citation.");
  await page.getByRole("button", { name: "افزودن شاهد منبع" }).click();
  await expect(page.getByText("Lehninger Principles of Biochemistry — review reference")).toBeVisible();
  await expect(page.getByRole("button", { name: "ارسال این نسخه برای بازبینی" })).toBeDisabled();
  await page.getByLabel("نام واقعی بازبین (خوداظهاری)").fill("E2E Qualified Reviewer");
  await page.getByRole("button", { name: "ارسال این نسخه برای بازبینی" }).click();
  await expect(page.getByText("در صف بازبینی").first()).toBeVisible();
  await page.getByRole("button", { name: "شروع بازبینی توسط بازبین مسئول" }).click();
  const dimensions = [
    "ادعاهای علمی و مفاهیم پایه", "محتوای کمی و محاسبات", "استدلال مکانیسمی",
    "کلیدها و بازخورد آزمون", "چارچوب بالینی و تجربی", "هم‌ارزی فارسی و انگلیسی",
    "طراحی یادگیری", "حقوق محتوا و ارجاع‌دهی",
  ];
  await expect(page.getByRole("button", { name: "تأیید این نسخه بازبینی‌شده" })).toBeDisabled();
  for (const dimension of dimensions) await page.getByLabel(dimension, { exact: true }).selectOption("pass");
  await page.getByLabel("یادداشت تأیید نهایی").fill("E2E-only sign-off; no production lesson is approved by this test.");
  await page.getByRole("button", { name: "تأیید این نسخه بازبینی‌شده" }).click();
  await expect(page.getByText("تأییدشده برای همین نسخه").first()).toBeVisible();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("bioacademy.scientific-review.v1") || "[]"));
  expect(saved).toHaveLength(1);
  expect(saved[0].status).toBe("approved");
  expect(saved[0].approvedRevision).toBe(1);
  expect(Object.values(saved[0].dimensions).every(value => value === "pass")).toBe(true);
  expect(externalCalls).toBe(0);
});

test("key desktop learning views meet WCAG 2.1 A/AA automated checks", async ({ page }) => {
  const { default: AxeBuilder } = await import("@axe-core/playwright");
  await page.goto("/");

  const scan = async (view: string) => {
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(results.violations, `Accessibility violations on ${view}: ${JSON.stringify(results.violations, null, 2)}`).toEqual([]);
  };

  await scan("dashboard");
  await page.getByRole("navigation", { name: "ناوبری اصلی" })
    .getByRole("button", { name: /دانشکده‌ها/ }).click();
  await scan("faculties");
  await page.getByRole("button", { name: /مشاهده مسیرهای یادگیری/ }).click();
  await scan("learning paths");
});

test("narrow mobile viewport keeps the academy shell and primary navigation usable", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator(".shell")).toBeVisible();
  await expect(page.getByRole("navigation", { name: "ناوبری اصلی" })).toBeVisible();
  await expect(page.locator("#main-content")).toBeVisible();
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
  }));
  expect(dimensions.document, "The page should not overflow horizontally at 390px").toBeLessThanOrEqual(dimensions.viewport);
});

test("mobile dashboard has no automated WCAG 2.1 A/AA violations", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const { default: AxeBuilder } = await import("@axe-core/playwright");
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
});

test("small-phone layouts stay within the viewport across faculty and pathway screens", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/");
  const assertNoHorizontalOverflow = async (view: string) => {
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth,
    }));
    expect(dimensions.document, `${view} overflows a 320px viewport`).toBeLessThanOrEqual(dimensions.viewport);
  };

  await assertNoHorizontalOverflow("dashboard");
  await page.getByRole("navigation", { name: "ناوبری اصلی" })
    .getByRole("button", { name: /دانشکده‌ها/ }).click();
  await assertNoHorizontalOverflow("faculties");
  await page.getByRole("button", { name: /مشاهده مسیرهای یادگیری/ }).click();
  await assertNoHorizontalOverflow("learning paths");
});

test("oversized progress backup is rejected before import and reported accessibly", async ({ page }) => {
  await page.goto("/");
  const oversized = {
    name: "oversized-backup.json",
    mimeType: "application/json",
    buffer: Buffer.from(" ".repeat(5 * 1024 * 1024 + 1)),
  };
  await page.getByLabel("انتخاب فایل پشتیبان BioAcademy").setInputFiles(oversized);
  await expect(page.getByRole("alert")).toContainText("۵ مگابایت");
});

test("privacy center reports local storage and deletes only BioAcademy records", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("bioacademy.locale.v1", "fa");
    localStorage.setItem("bioacademy.progress.v1", JSON.stringify({
      completed: ["protein"], mastery: [], confidence: {}, updatedAt: "2026-12-30T00:00:00.000Z",
    }));
    localStorage.setItem("bioacademy.research-radar.cache.v1", JSON.stringify({topic: {at: Date.now(), works: []}}));
    localStorage.setItem("bioacademy.research-radar.last-request.v1", String(Date.now()));
    localStorage.setItem("bioacademy.scientific-review.v1", JSON.stringify([{lessonId: "lehninger-01"}]));
    localStorage.setItem("unrelated.preference", "preserve-me");
  });
  await page.goto("/");
  await page.getByRole("navigation", { name: "ناوبری اصلی" })
    .getByRole("button", { name: /حریم خصوصی و داده‌ها/ }).click();
  await expect(page.getByRole("heading", { name: "داده‌های یادگیری تو" })).toBeVisible();
  await expect(page.getByText("۵", { exact: true })).toBeVisible();
  page.on("dialog", dialog => dialog.accept());
  await page.getByRole("button", { name: "حذف داده‌های یادگیری محلی" }).click();
  await expect(page.getByRole("status")).toContainText("۵ رکورد");
  const remaining = await page.evaluate(() => ({
    progress: localStorage.getItem("bioacademy.progress.v1"),
    locale: localStorage.getItem("bioacademy.locale.v1"),
    researchCache: localStorage.getItem("bioacademy.research-radar.cache.v1"),
    researchCooldown: localStorage.getItem("bioacademy.research-radar.last-request.v1"),
    scientificReview: localStorage.getItem("bioacademy.scientific-review.v1"),
    unrelated: localStorage.getItem("unrelated.preference"),
  }));
  expect(remaining.progress).toBeNull();
  expect(remaining.locale).toBeNull();
  expect(remaining.researchCache).toBeNull();
  expect(remaining.researchCooldown).toBeNull();
  expect(remaining.scientificReview).toBeNull();
  expect(remaining.unrelated).toBe("preserve-me");
});

test("privacy center passes automated WCAG 2.1 A/AA checks", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("navigation", { name: "ناوبری اصلی" })
    .getByRole("button", { name: /حریم خصوصی و داده‌ها/ }).click();
  const { default: AxeBuilder } = await import("@axe-core/playwright");
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
});

test("foundations and water chapter pages expose deep bilingual learning content", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "ناوبری اصلی" });
  await nav.getByRole("button", { name: /کتابخانه علمی/ }).click();
  await page.getByRole("button", { name: /The Foundations of Biochemistry/ }).click();
  await expect(page.getByRole("heading", { name: "واژگان، معادلات و تحلیل عمیق" })).toBeVisible();
  await expect(page.getByText("ΔG = ΔH − TΔS")).toBeVisible();
  await expect(page.getByText("مثال‌های حل‌شده")).toBeVisible();

  await page.getByRole("button", { name: /Water, the Solvent of Life/ }).click();
  await expect(page.getByText("اثر آب‌گریزی", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("فشار اسمزی", { exact: true }).first()).toBeVisible();

  await page.getByRole("button", { name: /English/ }).click();
  await expect(page.getByRole("heading", { name: "Vocabulary, equations, and deeper analysis" })).toBeVisible();
  await expect(page.getByText("Hydrogen bond", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("Π = iCRT", { exact: true })).toBeVisible();
});

test("protein chemistry chapters expose deep content and bilingual equations", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "ناوبری اصلی" });
  await nav.getByRole("button", { name: /کتابخانه علمی/ }).click();

  await page.getByRole("button", { name: /Amino Acids, Peptides, and Proteins/ }).click();
  await expect(page.getByRole("heading", { name: "واژگان، معادلات و تحلیل عمیق" })).toBeVisible();
  await expect(page.getByText("pI ≈ (pKa₁ + pKa₂) / 2", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: /The Three-Dimensional Structure of Proteins/ }).click();
  await expect(page.getByText("ΔG°fold = −RT ln Kfold", { exact: true })).toBeVisible();
  await expect(page.getByText("نمودار رامچاندران", { exact: true }).first()).toBeVisible();

  await page.getByRole("button", { name: /Protein Function/ }).click();
  await expect(page.getByText("Y = [L] / (Kd + [L])", { exact: true })).toBeVisible();
  await expect(page.getByText("اثر بوهر", { exact: true }).first()).toBeVisible();

  await page.getByRole("button", { name: /English/ }).click();
  await expect(page.getByRole("heading", { name: "Vocabulary, equations, and deeper analysis" })).toBeVisible();
  await expect(page.getByText("Bohr effect", { exact: true }).first()).toBeVisible();
});

test("carbohydrate and nucleic-acid chapters expose deep bilingual content", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "ناوبری اصلی" });
  await nav.getByRole("button", { name: /کتابخانه علمی/ }).click();

  await page.getByRole("button", { name: /Carbohydrates and Glycobiology/ }).click();
  await expect(page.getByText("قند کاهنده", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("α-anomer ⇌ open-chain form ⇌ β-anomer", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: /Nucleotides and Nucleic Acids/ }).click();
  await expect(page.getByText("DNAₙ–3′OH + dNTP → DNAₙ₊₁ + PPᵢ", { exact: true })).toBeVisible();
  await expect(page.getByText("نوکلئوزید", { exact: true }).first()).toBeVisible();

  await page.getByRole("button", { name: /DNA-Based Information Technologies/ }).click();
  await expect(page.getByText("Nₙ = N₀ × 2ⁿ", { exact: true })).toBeVisible();
  await page.getByText("English", { exact: true }).click();
  await expect(page.getByRole("heading", { name: "Vocabulary, equations, and deeper analysis" })).toBeVisible();
  await expect(page.getByText("Polymerase chain reaction (PCR)", { exact: true })).toBeVisible();
});

test("lipid, membrane, and signaling chapters expose deep bilingual content", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "ناوبری اصلی" });
  await nav.getByRole("button", { name: /کتابخانه علمی/ }).click();

  await page.getByRole("button", { name: /^CHAPTER 10 Lipids/ }).click();
  await expect(page.getByText("ATPnet = 8×10 + 7×2.5 + 7×1.5 − 2 = 106", { exact: true })).toBeVisible();
  await expect(page.getByText("بتااکسیداسیون", { exact: true }).first()).toBeVisible();

  await page.getByRole("button", { name: /^CHAPTER 11 Biological Membranes and Transport/ }).click();
  await expect(page.getByText("Eion = (RT/zF) ln([ion]out/[ion]in)", { exact: true })).toBeVisible();
  await expect(page.getByText("شیب الکتروشیمیایی", { exact: true }).first()).toBeVisible();

  await page.getByRole("button", { name: /^CHAPTER 12 Biochemical Signaling/ }).click();
  await expect(page.getByText("ATP → cAMP + PPᵢ", { exact: true })).toBeVisible();
  await expect(page.getByText("PIP₂ + H₂O → IP₃ + DAG", { exact: true })).toBeVisible();
  await page.getByText("English", { exact: true }).click();
  await expect(page.getByRole("heading", { name: "Vocabulary, equations, and deeper analysis" })).toBeVisible();
  await expect(page.getByText("GPCR activation cycle", { exact: true })).toBeVisible();
  await expect(page.getByText("The Gq–PLC–IP₃/DAG pathway", { exact: true })).toBeVisible();
});

test("metabolism, glycolysis, and glycogen chapters expose deep bilingual content", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "ناوبری اصلی" });
  await nav.getByRole("button", { name: /کتابخانه علمی/ }).click();

  await page.getByRole("button", { name: /^CHAPTER 13 Introduction to Metabolism/ }).click();
  await expect(page.getByText("ΔG°′ = −nFΔE°′", { exact: true })).toBeVisible();
  await expect(page.getByText("ΔG = ΔG°′ + RT ln Q", { exact: true })).toBeVisible();
  await expect(page.getByText("شار متابولیکی", { exact: true }).first()).toBeVisible();

  await page.getByRole("button", { name: /^CHAPTER 14 Glycolysis, Gluconeogenesis, and the Pentose Phosphate Pathway/ }).click();
  await expect(page.getByText("4 ATP + 2 GTP + 2 NADH", { exact: false }).first()).toBeVisible();
  await expect(page.getByText("مسیر پنتوز فسفات", { exact: true }).first()).toBeVisible();

  await page.getByRole("button", { name: /^CHAPTER 15 The Metabolism of Glycogen in Animals/ }).click();
  await expect(page.getByText("Glycogenₙ + Pi → Glycogenₙ₋₁ + glucose-1-phosphate", { exact: true })).toBeVisible();
  await expect(page.getByText("گلوکز-۶-فسفاتاز", { exact: true }).first()).toBeVisible();

  await page.getByRole("button", { name: "English" }).click();
  await expect(page.getByRole("heading", { name: "Vocabulary, equations, and deeper analysis" })).toBeVisible();
  await page.getByRole("button", { name: /^CHAPTER 14 Glycolysis, Gluconeogenesis, and the Pentose Phosphate Pathway/ }).click();
  await expect(page.getByText("Allosteric regulation of PFK-1", { exact: true })).toBeVisible();
  await expect(page.getByText("6 NADPH and 3 CO₂", { exact: false }).first()).toBeVisible();
  await page.getByRole("button", { name: /^CHAPTER 15 The Metabolism of Glycogen in Animals/ }).click();
  await expect(page.getByText("Glycogenin", { exact: true }).first()).toBeVisible();
});

test("video learning imports local WebVTT captions and exposes timestamp navigation", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "ناوبری اصلی" });
  await nav.getByRole("button", { name: /ویدئو و زیرنویس/ }).click();
  await expect(page.getByRole("heading", { name: "استودیوی یادگیری ویدئویی" })).toBeVisible();
  await page.getByLabel("فایل زیرنویس").setInputFiles({
    name: "lesson.vtt",
    mimeType: "text/vtt",
    buffer: Buffer.from("WEBVTT\n\n00:01.000 --> 00:03.000\nATP synthase couples proton flow to ATP production.")
  });
  await expect(page.getByText(/قطعه زیرنویس به‌صورت محلی وارد شد/)).toBeVisible();
  await expect(page.getByText("ATP synthase couples proton flow to ATP production.")).toBeVisible();
  await page.getByRole("searchbox", { name: "جست‌وجو در زیرنویس" }).fill("proton flow");
  await expect(page.getByText("ATP synthase couples proton flow to ATP production.")).toBeVisible();
});

test("adaptive assessment presents the bilingual synthetic kinetics case and returns feedback", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "ناوبری اصلی" });
  await nav.getByRole("button", { name: /آزمون و تسلط/ }).click();
  await expect(page.getByRole("heading", { name: "استودیوی آزمون تطبیقی" })).toBeVisible();
  await page.getByText("پرونده آموزشی: اثر یک مهارکننده بر سینتیک آنزیم", { exact: true }).click();
  await expect(page.getByText(/تمام داده‌های این پرونده ساختگی/)).toBeVisible();
  const cards = page.locator(".assessment-question-list > article");
  await expect(cards).toHaveCount(8);
  for (let i = 0; i < await cards.count(); i++) {
    await cards.nth(i).locator('input[type="radio"]').first().check();
  }
  await page.getByRole("button", { name: "ثبت و ارزیابی پاسخ‌ها" }).click();
  await expect(page.getByRole("heading", { name: "نتیجه آزمون" })).toBeVisible();
  await expect(page.getByText(/\d+\/8 · \d+%/)).toBeVisible();
});


test("academy workspaces expose dedicated visual headers and cross-space shortcuts in Persian and English", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "ناوبری اصلی" });

  await nav.getByRole("button", { name: /دانشکده‌ها/ }).click();
  await expect(page.getByRole("heading", { name: "دانشکده‌ها و حوزه‌های علمی" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "دسترسی سریع به فضاهای آکادمی" })).toBeVisible();

  await page.getByRole("navigation", { name: "دسترسی سریع به فضاهای آکادمی" }).getByRole("button", { name: /تسلط/ }).click();
  await expect(page.getByRole("heading", { name: "مرکز یادگیری و ارزیابی" })).toBeVisible();

  await page.getByRole("navigation", { name: "دسترسی سریع به فضاهای آکادمی" }).getByRole("button", { name: /شواهد علمی/ }).click();
  await expect(page.getByRole("heading", { name: "مرکز بازبینی و منشأ شواهد" })).toBeVisible();

  await nav.getByRole("button", { name: /رصد پژوهش/ }).click();
  await expect(page.getByRole("heading", { name: "رصد پژوهش و منابع علمی" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "رصد پژوهش‌های علمی" })).toBeVisible();

  await nav.getByRole("button", { name: /کتابخانه علمی/ }).click();
  await expect(page.getByRole("heading", { name: "کتابخانه علمی آکادمی" })).toBeVisible();

  await page.getByRole("button", { name: "English" }).click();
  const englishNav = page.getByRole("navigation", { name: "Main navigation" });
  await englishNav.getByRole("button", { name: /Faculties/ }).click();
  await expect(page.getByRole("heading", { name: "Faculties & scientific domains" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Related academy spaces" })).toBeVisible();
});
