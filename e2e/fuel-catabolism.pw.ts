import { expect, test } from "@playwright/test";

test("citric acid, fatty-acid, and amino-acid catabolism lessons render in Persian and English", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "ناوبری اصلی" });
  await nav.getByRole("button", { name: /کتابخانه علمی/ }).click();

  await page.getByRole("button", { name: /^CHAPTER 16 The Citric Acid Cycle/ }).click();
  await expect(page.getByText("3(2.5) + 1(1.5) + 1(1) = 10 ATP equivalents", { exact: true })).toBeVisible();
  await expect(page.getByText("Acetyl-CoA + 3 NAD⁺ + FAD + GDP + Pi + 2 H₂O → 2 CO₂ + 3 NADH + FADH₂ + GTP + CoA-SH", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: /^CHAPTER 17 Fatty Acid Catabolism/ }).click();
  await expect(page.getByText("cycles = n/2 − 1; acetyl-CoA = n/2", { exact: true })).toBeVisible();
  await expect(page.getByText("Propionyl-CoA → methylmalonyl-CoA → succinyl-CoA", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: /^CHAPTER 18 Amino Acid Oxidation and the Production of Urea/ }).click();
  await expect(page.getByText("3 ATP consumed = 4 high-energy phosphate-bond equivalents", { exact: true })).toBeVisible();
  await expect(page.getByText("Amino acid₁ + α-keto acid₂ ⇌ α-keto acid₁ + amino acid₂", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "English" }).click();
  await expect(page.getByRole("heading", { name: "Vocabulary, equations, and deeper analysis" })).toBeVisible();
  await expect(page.getByText("The urea cycle across mitochondria and cytosol", { exact: true })).toBeVisible();
  await expect(page.getByText("Collection and transport of amino nitrogen", { exact: true })).toBeVisible();
});
