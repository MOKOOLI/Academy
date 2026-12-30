# BioAcademy — دفتر بازبینی علمی ۲۸ درس Lehninger

**هدف:** ثبت بازبینی علمی و زبانی واقعی برای هر درس پیش از حذف برچسب Draft.  
**وضعیت اولیه:** هر ۲۸ درس در `not-started` هستند؛ هیچ بازبین، تاریخ یا sign-offی به‌صورت حدسی ثبت نشده است.  
**مبنای ساختار:** رجیستری فصل‌های Lehninger و پروتکل `SCIENTIFIC_CONTENT_REVIEW.md`.

## قواعد ثبت
- بازبینی فقط برای commit دقیق درس معتبر است؛ هر تغییر علمی مهم وضعیت را به `re-review-required` برمی‌گرداند.
- وضعیت `reviewed` فقط با بازبین واقعی، تاریخ، منابع claim-level، رفع ایرادهای بحرانی/عمده و sign-off ثبت می‌شود.
- تست نرم‌افزار، برابری ساختاری دوزبانه یا CI سبز جایگزین بازبینی علمی نیست.
- هر درس باید در فارسی و انگلیسی بررسی شود؛ محاسبات، واحدها، کلید سؤال، مکانیسم و حقوق محتوا جداگانه بررسی شوند.

## فهرست درس‌ها

| شناسه | فصل | عنوان | وضعیت | بازبین | تاریخ |
|---|---:|---|---|---|---|
| lehninger-01 | 1 | The Foundations of Biochemistry | not-started | — | — |
| lehninger-02 | 2 | Water, the Solvent of Life | not-started | — | — |
| lehninger-03 | 3 | Amino Acids, Peptides, and Proteins | not-started | — | — |
| lehninger-04 | 4 | The Three-Dimensional Structure of Proteins | not-started | — | — |
| lehninger-05 | 5 | Protein Function | not-started | — | — |
| lehninger-06 | 6 | Enzymes | not-started | — | — |
| lehninger-07 | 7 | Carbohydrates and Glycobiology | not-started | — | — |
| lehninger-08 | 8 | Nucleotides and Nucleic Acids | not-started | — | — |
| lehninger-09 | 9 | DNA-Based Information Technologies | not-started | — | — |
| lehninger-10 | 10 | Lipids | not-started | — | — |
| lehninger-11 | 11 | Biological Membranes and Transport | not-started | — | — |
| lehninger-12 | 12 | Biochemical Signaling | not-started | — | — |
| lehninger-13 | 13 | Introduction to Metabolism | not-started | — | — |
| lehninger-14 | 14 | Glycolysis, Gluconeogenesis, and the Pentose Phosphate Pathway | not-started | — | — |
| lehninger-15 | 15 | The Metabolism of Glycogen in Animals | not-started | — | — |
| lehninger-16 | 16 | The Citric Acid Cycle | not-started | — | — |
| lehninger-17 | 17 | Fatty Acid Catabolism | not-started | — | — |
| lehninger-18 | 18 | Amino Acid Oxidation and the Production of Urea | not-started | — | — |
| lehninger-19 | 19 | Oxidative Phosphorylation | not-started | — | — |
| lehninger-20 | 20 | Photosynthesis and Carbohydrate Synthesis in Plants | not-started | — | — |
| lehninger-21 | 21 | Lipid Biosynthesis | not-started | — | — |
| lehninger-22 | 22 | Biosynthesis of Amino Acids, Nucleotides, and Related Molecules | not-started | — | — |
| lehninger-23 | 23 | Hormonal Regulation and Integration of Mammalian Metabolism | not-started | — | — |
| lehninger-24 | 24 | Genes and Chromosomes | not-started | — | — |
| lehninger-25 | 25 | DNA Metabolism | not-started | — | — |
| lehninger-26 | 26 | RNA Metabolism | not-started | — | — |
| lehninger-27 | 27 | Protein Metabolism | not-started | — | — |
| lehninger-28 | 28 | Regulation of Gene Expression | not-started | — | — |

## ابعاد اجباری برای هر درس
برای هر شناسه، این موارد باید در یک رکورد مستقل ثبت شوند:

- Core claims: pending
- Quantitative content: pending
- Mechanistic reasoning: pending
- Assessment keys and feedback: pending
- Clinical/experimental framing: pending
- Persian/English parity: pending
- Learning-design alignment: pending
- Rights, attribution and provenance: pending

## الگوی رکورد بازبینی

```yaml
lesson_id: lehninger-XX
review_status: not-started
reviewed_commit: null
reviewer: null
review_date: null
dimensions:
  core_claims: pending
  quantitative_content: pending
  mechanistic_reasoning: pending
  assessment_keys: pending
  clinical_framing: pending
  bilingual_parity: pending
  learning_design: pending
  rights_and_attribution: pending
issues: []
evidence: []
sign_off: null
```

**محدودیت فعلی:** تا زمان ثبت شواهد و امضای بازبین مستقل، تعداد درس‌های تأییدشده صفر است و همه باید Draft باقی بمانند.
