import { describe, expect, it } from "vitest";
import { authoredLessonInventory } from "./lessons/authoredLessonInventory";
import { createScientificSourceVersionEntityId } from "./scientificProvenance";
import {
  buildScientificAuditLessonExport, buildScientificAuditReports, createScientificAuditCandidateId, extractScientificAuditCandidates, extractScientificAuditLanguageGaps, identifyAuditTriageFlags, validateScientificAuditCandidate,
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

  it("uses collision-safe structured identities for candidate fields containing delimiters", () => {
    const left = createScientificAuditCandidateId("lesson|part", "revision", "section[1]", "متن فارسی", "English text");
    const right = createScientificAuditCandidateId("lesson", "part|revision", "section[1]", "متن فارسی", "English text");
    expect(left).not.toBe(right);
    expect(left).toBe(createScientificAuditCandidateId("lesson|part", "revision", "section[1]", "متن فارسی", "English text"));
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

describe("bilingual audit gap detection", () => {
  it("flags missing translations and unequal parallel arrays without judging correctness", () => {
    const gaps = extractScientificAuditLanguageGaps({
      titleFa: "این متن فارسی به اندازه کافی بلند است تا در صف بررسی زبان قرار بگیرد.",
      objectivesFa: ["این هدف آموزشی فارسی به اندازه کافی طولانی است و ترجمه متناظر ندارد."],
      objectivesEn: [],
      sections: [{ bodyFa: "این پاراگراف فارسی به اندازه کافی بلند است تا نامزد بررسی هم‌ترازی زبان شود." }],
    }, "lesson-fixture", "revision-fixture");
    expect(gaps.some((gap) => gap.sourcePath === "title" && gap.missingLanguage === "en")).toBe(true);
    expect(gaps.some((gap) => gap.sourcePath === "objectives" && gap.missingLanguage === "array_length")).toBe(true);
    expect(gaps.some((gap) => gap.sourcePath === "sections[0].body" && gap.missingLanguage === "en")).toBe(true);
    expect(gaps.every((gap) => gap.note.includes("human") || gap.note.includes("review"))).toBe(true);
  });

  it("keeps bilingual gap counts separate from scientific claim approval", () => {
    const reports = buildScientificAuditReports();
    expect(reports.every((report) => Number.isInteger(report.possibleBilingualGapCount))).toBe(true);
    expect(reports.every((report) => report.pendingCount === report.candidateCount)).toBe(true);
  });
});

describe("lexical audit triage flags", () => {
  it("flags numeric, causal, absolute, and mechanistic wording without scoring truth", () => {
    expect(identifyAuditTriageFlags("در pH برابر ۷ این مکانیسم باعث تغییر می‌شود و همیشه رخ می‌دهد.", "At pH 7 this mechanism causes a change and always occurs."))
      .toEqual(["quantitative", "causal_language", "absolute_scope", "mechanistic_language"]);
    expect(identifyAuditTriageFlags("یک مشاهده محدود در شرایط مشخص.", "A limited observation under defined conditions.")).toEqual([]);
    expect(identifyAuditTriageFlags("جمله اول. جمله دوم. جمله سوم.", "Sentence one. Sentence two. Sentence three.")).toContain("compound_passage");
  });
});

describe("per-lesson scientific audit export", () => {
  it("exports only current-revision candidates, gaps, and matching review events", () => {
    const candidates = extractScientificAuditCandidates();
    const candidate = candidates[0];
    const reviews = [{
      reviewId: "export-review", candidateId: candidate.candidateId, lessonId: candidate.lessonId,
      lessonRevision: candidate.lessonRevision, status: "needs_revision", reviewer: "reviewer-a",
      reviewedAt: "2026-12-31T13:00:00.000Z", rationale: "The source scope needs clarification.",
      reviewedDimensions: ["source_support"] as const, linkedClaimId: null,
    }, {
      reviewId: "stale-review", candidateId: "old-candidate", lessonId: candidate.lessonId,
      lessonRevision: "old-revision", status: "reviewed", reviewer: "reviewer-b",
      reviewedAt: "2026-12-30T13:00:00.000Z", rationale: "Historical review.",
      reviewedDimensions: ["factual_accuracy"] as const, linkedClaimId: null,
    }];
    const source = {
      sourceId: "source-current", version: "v1", kind: "primary" as const,
      title: "Primary source", authors: "A. Author", publicationYear: 2024,
      doi: null, pmid: null, url: "https://example.org/source", publisher: "Journal",
      sourceState: "unverified" as const, verifiedBy: null, verifiedAt: null, verificationNote: null,
    };
    const provenanceLedger = {
      claims: [{
        claimId: "claim-current", lessonId: candidate.lessonId, lessonRevision: candidate.lessonRevision,
        claimFa: "ادعای در انتظار بررسی برای درس جاری.", claimEn: "Pending claim for the current lesson revision.",
        domain: "biochemistry", assessment: "pending" as const,
        links: [{ sourceId: "source-current", sourceVersion: "v1", relation: "direct" as const, locator: "Figure 1", note: "Direct locator." }],
        reviewedBy: null, reviewedAt: null, reviewNote: null,
      }, {
        claimId: "claim-stale", lessonId: candidate.lessonId, lessonRevision: "old-revision",
        claimFa: "ادعای قدیمی.", claimEn: "Historical claim.", domain: "biochemistry",
        assessment: "supported" as const, links: [], reviewedBy: "reviewer", reviewedAt: "2026-12-30T10:00:00.000Z", reviewNote: "Historical review.",
      }],
      sources: [source],
      contradictions: [{
        contradictionId: "contradiction-1", claimId: "claim-current",
        sourceRefs: [{ sourceId: "source-current", sourceVersion: "v1" }],
        description: "Unresolved discrepancy for review.", state: "open" as const,
        openedBy: "reviewer", openedAt: "2026-12-31T13:00:00.000Z",
        resolution: null, resolvedBy: null, resolvedAt: null,
      }],
      events: [{
        eventId: "event-source", type: "source-added" as const, at: "2026-12-31T13:00:00.000Z",
        actor: "reviewer", entityId: "source-current@v1", note: "Added source record.",
      }, {
        eventId: "event-source-verified", type: "source-verified" as const, at: "2026-12-31T13:30:00.000Z",
        actor: "reviewer", entityId: "source-current@v1", note: "Verified exact source version.",
      }, {
        eventId: "event-unrelated-version", type: "source-verified" as const, at: "2026-12-31T13:45:00.000Z",
        actor: "reviewer", entityId: "source-current@v2", note: "Different version is not linked to this lesson claim.",
      }, {
        eventId: "event-claim", type: "claim-added" as const, at: "2026-12-31T13:00:00.000Z",
        actor: "reviewer", entityId: "claim-current", note: "Added claim record.",
      }],
    };
    const report = buildScientificAuditLessonExport(candidate.lessonId, candidates, reviews, "2026-12-31T14:00:00.000Z", provenanceLedger);
    expect(report.schemaVersion).toBe(1);
    expect(report.lesson.revision).toBe(candidate.lessonRevision);
    expect(report.candidates.every((row) => row.lessonRevision === report.lesson.revision)).toBe(true);
    expect(report.reviewEvents.map((row) => row.reviewId)).toEqual(["export-review"]);
    expect(report.candidateCount).toBe(report.candidates.length);
    expect(report.lesson.bibliographyEntries).toEqual(authoredLessonInventory.find((lesson) => lesson.lessonId === candidate.lessonId)?.bibliographyEntries);
    expect(report.provenanceCoverage).toMatchObject({ claimCount: 2, pendingClaimCount: 1, supportedClaimCount: 0, staleClaimCount: 1, revisionMismatchCount: 1 });
    expect(report.provenance.claims).toHaveLength(2);
    expect(report.provenance.sources.map((item) => item.sourceId)).toEqual(["source-current"]);
    expect(report.provenance.contradictions).toHaveLength(1);
    expect(report.provenance.events.map((event) => event.eventId)).toEqual(["event-claim", "event-source", "event-source-verified"]);
    expect(report.limitations.some((item) => item.includes("not scientific validation"))).toBe(true);

    const reversedReport = buildScientificAuditLessonExport(
      candidate.lessonId,
      [...candidates].reverse(),
      [...reviews].reverse(),
      "2026-12-31T14:00:00.000Z",
      {
        claims: [...provenanceLedger.claims].reverse(),
        sources: [...provenanceLedger.sources].reverse(),
        contradictions: [...provenanceLedger.contradictions].reverse(),
        events: [...provenanceLedger.events].reverse(),
      },
    );
    expect(reversedReport).toEqual(report);
  });

  it("does not cross-attach colliding legacy source keys to a lesson export", () => {
    const candidate = extractScientificAuditCandidates()[0];
    const linkedSource = { sourceId: "alpha@beta", version: "gamma", kind: "primary" as const,
      title: "Linked source", authors: "A. Author", publicationYear: 2024, doi: null, pmid: null,
      url: "https://example.org/linked", publisher: "Journal", sourceState: "unverified" as const,
      verifiedBy: null, verifiedAt: null, verificationNote: null };
    const collidingSource = { ...linkedSource, sourceId: "alpha", version: "beta@gamma",
      title: "Unlinked colliding source", url: "https://example.org/unlinked" };
    const claim = { claimId: "collision-claim", lessonId: candidate.lessonId,
      lessonRevision: candidate.lessonRevision, claimFa: "ادعای علمی در انتظار بررسی.",
      claimEn: "A scientific claim awaiting review.", domain: "biochemistry", assessment: "pending" as const,
      links: [{ sourceId: linkedSource.sourceId, sourceVersion: linkedSource.version,
        relation: "direct" as const, locator: "Figure 1", note: "Exact source locator." }],
      reviewedBy: null, reviewedAt: null, reviewNote: null };
    const report = buildScientificAuditLessonExport(candidate.lessonId, [candidate], [], "2026-12-31T14:00:00.000Z", {
      claims: [claim], sources: [linkedSource, collidingSource], contradictions: [],
      events: [
        { eventId: "linked-source-event", type: "source-added", at: "2026-12-31T12:00:00.000Z",
          actor: "editor", entityId: createScientificSourceVersionEntityId(linkedSource.sourceId, linkedSource.version), note: "Linked source." },
        { eventId: "unlinked-source-event", type: "source-added", at: "2026-12-31T12:01:00.000Z",
          actor: "editor", entityId: createScientificSourceVersionEntityId(collidingSource.sourceId, collidingSource.version), note: "Unlinked source." },
        { eventId: "ambiguous-legacy-event", type: "source-added", at: "2026-12-31T12:02:00.000Z",
          actor: "editor", entityId: "alpha@beta@gamma", note: "Legacy key is ambiguous." },
      ],
    });
    expect(report.provenance.sources.map((item) => item.title)).toEqual(["Linked source"]);
    expect(report.provenance.events.map((event) => event.eventId)).toEqual(["linked-source-event"]);
  });

  it("rejects unknown lessons and invalid export timestamps", () => {
    expect(() => buildScientificAuditLessonExport("unknown-lesson")).toThrow(/does not exist/i);
    expect(() => buildScientificAuditLessonExport("lehninger-01", [], [], "invalid-date")).toThrow(/timestamp/i);
  });
});
