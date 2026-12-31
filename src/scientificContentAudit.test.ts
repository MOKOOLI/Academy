import { describe, expect, it } from "vitest";
import { authoredLessonInventory } from "./lessons/authoredLessonInventory";
import {
  buildScientificAuditReports, extractScientificAuditCandidates, validateScientificAuditCandidate,
} from "./scientificContentAudit";

describe("scientific content audit candidate extraction", () => {
  it("extracts deterministic bilingual candidates from authored lesson content", () => {
    const first = extractScientificAuditCandidates();
    const second = extractScientificAuditCandidates();
    expect(first.length).toBeGreaterThan(100);
    expect(first).toEqual(second);
    expect(new Set(first.map((row) => row.candidateId)).size).toBe(first.length);
    expect(first.every((row) => row.status === "pending" && row.textFa.trim() && row.textEn.trim())).toBe(true);
    expect(first.every((row) => row.lessonRevision.length > 0 && row.sourcePath.length > 0)).toBe(true);
    expect(first.every(validateScientificAuditCandidate)).toBe(true);
    expect(first.some((row) => row.kind === "objective")).toBe(true);
    expect(first.some((row) => row.kind === "section")).toBe(true);
    expect(first.some((row) => row.kind === "question")).toBe(true);
  });

  it("keeps every extracted candidate attached to the exact current lesson revision", () => {
    const revisions = new Map(authoredLessonInventory.map((lesson) => [lesson.lessonId, lesson.contentRevision]));
    expect(extractScientificAuditCandidates().every((row) => revisions.get(row.lessonId) === row.lessonRevision)).toBe(true);
  });

  it("creates one transparent report per authored lesson without certifying content", () => {
    const reports = buildScientificAuditReports();
    expect(reports).toHaveLength(authoredLessonInventory.length);
    expect(reports.length).toBe(28);
    expect(reports.every((report) => report.pendingCount === report.candidateCount)).toBe(true);
    expect(reports.every((report) => report.notice.includes("No scientific correctness"))).toBe(true);
    expect(reports.reduce((sum, report) => sum + report.candidateCount, 0))
      .toBe(extractScientificAuditCandidates().length);
  });

  it("rejects incomplete or falsely promoted candidate records", () => {
    const candidate = extractScientificAuditCandidates()[0];
    expect(validateScientificAuditCandidate(candidate)).toBe(true);
    expect(validateScientificAuditCandidate({ ...candidate, textEn: "" })).toBe(false);
    expect(validateScientificAuditCandidate({ ...candidate, status: "reviewed" })).toBe(false);
    expect(validateScientificAuditCandidate({ ...candidate, dimensions: [] })).toBe(false);
  });
});
