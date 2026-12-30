import { expect, test } from "@playwright/test";

test("oxidative phosphorylation, photosynthesis, and lipid biosynthesis lessons render bilingually", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "ناوبری اصلی" });
  await nav.getByRole("button", { name: /کتابخانه علمی/ }).click();

  await page.getByRole("button", { name: /^CHAPTER 19 Oxidative Phosphorylation/ }).click();
  await expect(page.getByText("NADH ≈ 2.5 ATP; FADH₂ ≈ 1.5 ATP", { exact: true })).toBeVisible();
  await expect(page.getByText("Δp = Δψ − (2.303 RT/F) ΔpH", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: /^CHAPTER 20 Photosynthesis and Carbohydrate Synthesis in Plants/ }).click();
  await expect(page.getByText("2 H₂O → O₂ + 4 H⁺ + 4 e⁻", { exact: true })).toBeVisible();
  await expect(page.getByText("3 CO₂ → 1 net G3P (requires 9 ATP + 6 NADPH)", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: /^CHAPTER 21 Lipid Biosynthesis/ }).click();
  await expect(page.getByText("Acetyl-CoA + HCO₃⁻ + ATP → malonyl-CoA + ADP + Pi", { exact: true })).toBeVisible();
  await expect(page.getByText("1 acetyl-CoA primer + 7 malonyl-CoA + 14 NADPH → palmitate (C16:0) + 7 CO₂ (simplified)", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "English" }).click();
  await expect(page.getByRole("heading", { name: "Vocabulary, equations, and deeper analysis" })).toBeVisible();
  await expect(page.getByText("The FAS chain-elongation cycle", { exact: true })).toBeVisible();
  await expect(page.getByText("Reciprocal regulation of fatty-acid synthesis and oxidation", { exact: true })).toBeVisible();
});
