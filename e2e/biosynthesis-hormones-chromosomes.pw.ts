import { expect, test } from "@playwright/test";

test("biosynthesis, hormonal integration, and chromosome lessons render bilingually", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "ناوبری اصلی" });
  await nav.getByRole("button", { name: /کتابخانه علمی/ }).click();

  await page.getByRole("button", { name: /^CHAPTER 22 Biosynthesis of Amino Acids, Nucleotides, and Related Molecules/ }).click();
  await expect(page.getByText("PRPP + glutamine + H₂O → 5-phosphoribosylamine + glutamate + PPi", { exact: true })).toBeVisible();
  await expect(page.getByText("NDP + reducing equivalents → dNDP + H₂O", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: /^CHAPTER 23 Hormonal Regulation and Integration of Mammalian Metabolism/ }).click();
  await expect(page.getByText("Glucagon → GPCR(Gs) → adenylyl cyclase → cAMP → PKA", { exact: true })).toBeVisible();
  await expect(page.getByText("2 lactate → 1 glucose in liver: 6 ATP equivalents consumed", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: /^CHAPTER 24 Genes and Chromosomes/ }).click();
  await expect(page.getByText("≈147 bp DNA / histone octamer / ≈1.65 turns", { exact: true })).toBeVisible();
  await expect(page.getByText("nucleosomes ≈ DNA length / assumed repeat length", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "English" }).click();
  await expect(page.getByRole("heading", { name: "Vocabulary, equations, and deeper analysis" })).toBeVisible();
  await page.getByRole("button", { name: /^CHAPTER 22 Biosynthesis of Amino Acids, Nucleotides, and Related Molecules/ }).click();
  await expect(page.getByText("De novo purine assembly on PRPP", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: /^CHAPTER 23 Hormonal Regulation and Integration of Mammalian Metabolism/ }).click();
  await expect(page.getByText("Integration of the fed state", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: /^CHAPTER 24 Genes and Chromosomes/ }).click();
  await expect(page.getByText("DNA packaging into a nucleosome", { exact: true })).toBeVisible();
});
