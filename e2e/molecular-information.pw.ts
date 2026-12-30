import { expect, test } from "@playwright/test";

test("DNA, RNA, protein, and gene-regulation lessons render bilingually", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "ناوبری اصلی" });
  await nav.getByRole("button", { name: /کتابخانه علمی/ }).click();

  await page.getByRole("button", { name: /^CHAPTER 25 DNA Metabolism/ }).click();
  await expect(page.getByText("(DNA)n + dNTP → (DNA)n+1 + PPi", { exact: true })).toBeVisible();
  await expect(page.getByText("DNA synthesis: 5′ → 3′; proofreading: 3′ → 5′", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: /^CHAPTER 26 RNA Metabolism/ }).click();
  await expect(page.getByText("(RNA)n + NTP → (RNA)n+1 + PPi", { exact: true })).toBeVisible();
  await expect(page.getByText("pre-mRNA → 5′ cap + spliced exons + 3′ poly(A) tail", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: /^CHAPTER 27 Protein Metabolism/ }).click();
  await expect(page.getByText("Amino acid + tRNA + ATP → aminoacyl-tRNA + AMP + PPi", { exact: true })).toBeVisible();
  await expect(page.getByText("E1 → E2 → E3: ubiquitin activation, transfer, and substrate selection", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: /^CHAPTER 28 Regulation of Gene Expression/ }).click();
  await expect(page.getByText("θ = [L]ⁿ / (Kdⁿ + [L]ⁿ)", { exact: true })).toBeVisible();
  await expect(page.getByText("d[mRNA]/dt = transcription − degradation", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "English" }).click();
  await expect(page.getByRole("heading", { name: "Vocabulary, equations, and deeper analysis" })).toBeVisible();
  await page.getByRole("button", { name: /^CHAPTER 25 DNA Metabolism/ }).click();
  await expect(page.getByText("Replication fork and leading/lagging-strand synthesis", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Durable-learning coach" })).toBeVisible();
  await expect(page.getByText(/At a replication fork, explain the difference/)).toBeVisible();
  await page.getByRole("button", { name: /^CHAPTER 26 RNA Metabolism/ }).click();
  await expect(page.getByText("Eukaryotic pre-mRNA maturation", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: /^CHAPTER 27 Protein Metabolism/ }).click();
  await expect(page.getByText("Translation elongation cycle", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: /^CHAPTER 28 Regulation of Gene Expression/ }).click();
  await expect(page.getByText("Regulation of the lac operon by lactose and glucose", { exact: true })).toBeVisible();
});
