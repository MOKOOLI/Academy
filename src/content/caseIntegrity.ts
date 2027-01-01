export type CaseIntegrityIssue = { path: string; code: string; message: string };
const object = (value: unknown): Record<string, unknown> =>
  value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
const strings = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every(item => typeof item === "string" && item.trim().length > 0);

/** Structural and bilingual integrity checks for authored teaching-case packs. */
export function auditTeachingCase(value: unknown): CaseIntegrityIssue[] {
  const item = object(value);
  const issues: CaseIntegrityIssue[] = [];
  const add = (path: string, code: string, message: string) => issues.push({ path, code, message });
  for (const key of ["id", "titleFa", "titleEn", "contextFa", "contextEn", "noticeFa", "noticeEn"]) {
    if (typeof item[key] !== "string" || !(item[key] as string).trim()) add(key, "required", "A non-empty bilingual case field is required.");
  }
  if (typeof item.noticeFa === "string" && !item.noticeFa.includes("ساختگی")) add("noticeFa", "synthetic-disclosure", "Synthetic values must be disclosed in Persian.");
  if (typeof item.noticeEn === "string" && !/synthetic/i.test(item.noticeEn)) add("noticeEn", "synthetic-disclosure", "Synthetic values must be disclosed in English.");
  if (!strings(item.columnsFa) || !strings(item.columnsEn) || item.columnsFa.length < 2 || item.columnsFa.length !== item.columnsEn.length) {
    add("columns", "bilingual-column-parity", "Persian and English column labels must be non-empty and have matching lengths.");
  }
  if (!Array.isArray(item.rows) || item.rows.length < 3) add("rows", "minimum-data-rows", "At least three data rows are required.");
  else {
    const width = Array.isArray(item.columnsEn) ? item.columnsEn.length : -1;
    item.rows.forEach((candidate, index) => {
      if (!Array.isArray(candidate) || candidate.length !== width) {
        add("rows[" + index + "]", "row-width", "Every data row must match the declared column count.");
        return;
      }
      const numeric = candidate.slice(1);
      if (!numeric.length || numeric.some(cell => typeof cell !== "number" || !Number.isFinite(cell))) {
        add("rows[" + index + "]", "numeric-data", "Every row must contain finite numeric measurements after its label.");
      }
    });
  }
  if (!Array.isArray(item.questions) || item.questions.length < 3) add("questions", "minimum-questions", "At least three questions are required.");
  else {
    const ids = new Set<string>();
    item.questions.forEach((candidate, index) => {
      const q = object(candidate);
      const path = "questions[" + index + "]";
      if (typeof q.id !== "string" || !q.id.trim() || ids.has(q.id)) add(path + ".id", "unique-id", "Question IDs must be non-empty and unique.");
      else ids.add(q.id);
      for (const key of ["promptFa", "promptEn", "whyFa", "whyEn"]) {
        if (typeof q[key] !== "string" || (q[key] as string).trim().length < 10) add(path + "." + key, "bilingual-explanation", "Prompts and rationales must be substantive in both languages.");
      }
      if (!strings(q.choicesFa) || !strings(q.choicesEn) || q.choicesFa.length !== 4 || q.choicesEn.length !== 4) {
        add(path + ".choices", "choice-parity", "Each question must have four non-empty choices in both languages.");
      }
      if (!Number.isInteger(q.answer) || (q.answer as number) < 0 || (q.answer as number) >= 4) {
        add(path + ".answer", "answer-index", "The answer must point to one of the four choices.");
      }
      const dimensionModes: Record<string, string> = {
        retrieval: "recall", causal: "mechanism_map", mechanism: "mechanism_map",
        quantitative: "numeric", data_interpretation: "data_case",
        transfer: "transfer_case", calibration: "teach_back"
      };
      if (typeof q.evidenceDimension !== "string" || !dimensionModes[q.evidenceDimension]) {
        add(path + ".evidenceDimension", "evidence-dimension", "Each question must declare a supported learning-evidence dimension.");
      } else if (q.evidenceMode !== dimensionModes[q.evidenceDimension]) {
        add(path + ".evidenceMode", "evidence-mode", "The elicitation mode must match the declared evidence dimension.");
      }
    });
  }
  return issues;
}
