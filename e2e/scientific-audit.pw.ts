import { expect, test } from "@playwright/test";

test("scientific content audit records a revision-bound human review locally", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("navigation", { name: "ناوبری اصلی" })
    .getByRole("button", { name: "بازبینی علمی" }).click();

  await expect(page.getByText("صف ممیزی محتوای علمی")).toBeVisible();
  await expect(page.getByText("نامزد در انتظار بررسی").first()).toBeVisible();
  await page.locator(".scientific-content-audit details").first().locator("summary").click();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "خروجی JSON گزارش ممیزی درس" }).first().click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/^bioacademy-scientific-audit-/);


  const candidateSelect = page.getByLabel("نامزد مورد بررسی");
  await candidateSelect.selectOption({ index: 0 });
  await page.getByLabel("نام یا شناسه بازبین (خوداظهاری)").fill("E2E audit reviewer");
  await page.getByLabel("استدلال مبتنی بر شواهد و محدودیت‌ها").fill(
    "E2E-only review record. This test does not approve or certify any production scientific claim.",
  );

  await page.getByRole("button", { name: "ثبت رویداد بررسی به‌صورت محلی" }).click();
  await expect(page.locator(".scientific-content-audit [role=status]")).toContainText("all seven");
  const dimensions = [
    "ممیزی · درستی علمی", "ممیزی · پشتیبانی منبع", "ممیزی · دامنه و قیود", "ممیزی · دقت مکانیسم",
    "ممیزی · دقت کمی و عددی", "ممیزی · هم‌ارزی فارسی و انگلیسی", "ممیزی · خطر ساده‌سازی آموزشی",
  ];
  for (const dimension of dimensions) await page.getByLabel(dimension, { exact: true }).check();

  await page.getByRole("button", { name: "ثبت رویداد بررسی به‌صورت محلی" }).click();
  await expect(page.locator(".scientific-content-audit [role=status]")).toContainText("رویداد بررسی به‌صورت محلی ثبت شد");

  const saved = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("bioacademy.scientific-audit-reviews.v1") || "[]"),
  );
  expect(saved).toHaveLength(1);
  expect(saved[0].status).toBe("reviewed");
  expect(saved[0].reviewedDimensions).toHaveLength(7);
  expect(saved[0].candidateId).toContain("audit-candidate-");
  expect(saved[0].lessonRevision).toContain("content-fnv1a64-v1-");
});
