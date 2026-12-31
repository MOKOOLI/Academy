import { describe, expect, it } from "vitest";
import { masteryHistoryKey, type MasteryScores } from "./chapterMastery";
import { recordTeacherReflection } from "./teacherReflection";

const answer = [
  "The concept begins with a regulated input and changes the pathway state.",
  "The mechanism links molecular events to a measurable output.",
  "If the input is reduced, I predict a lower downstream response.",
  "I would test the prediction by changing one variable and measuring the output.",
].join("\n\n");
const high: MasteryScores = {
  accuracy: 4,
  causal: 4,
  mechanism: 4,
  transfer: 4,
  explanation: 4,
};
function memory() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
  };
}

describe("local Socratic teacher self-reflection", () => {
  it("records a clearly learner-authored, chapter-scoped self-rating", () => {
    const store = memory();
    const result = recordTeacherReflection(store, {
      chapterId: "lehninger-01",
      answer,
      scores: high,
      confidence: 4,
      now: new Date("2026-12-31T00:00:00.000Z"),
    });
    expect(result.attempt.score).toBe(100);
    expect(result.attempt.status).toBe("provisional");
    expect(result.trend).toBe("insufficient-data");
    expect(result.attemptsForChapter).toBe(1);
    expect(JSON.parse(store.getItem(masteryHistoryKey("lehninger-01")) || "[]")).toHaveLength(1);
    expect(store.getItem(masteryHistoryKey("lehninger-02"))).toBeNull();
  });

  it("selects the weakest dimension for transparent remediation and flags overconfidence", () => {
    const result = recordTeacherReflection(memory(), {
      chapterId: "lehninger-02",
      answer,
      scores: { accuracy: 1, causal: 1, mechanism: 1, transfer: 1, explanation: 1 },
      confidence: 5,
    });
    expect(result.attempt.misconceptions).toContain("causal-gap");
    expect(result.attempt.misconceptions).toContain("confidence-overreach");
    expect(result.attempt.status).toBe("repair");
  });

  it("computes trend chronologically even if imported history is out of order", () => {
    const store = memory();
    const key = masteryHistoryKey("lehninger-03");
    const old = recordTeacherReflection(store, {
      chapterId: "lehninger-03",
      answer,
      scores: { accuracy: 2, causal: 2, mechanism: 2, transfer: 2, explanation: 2 },
      confidence: 3,
      now: new Date("2026-12-29T00:00:00.000Z"),
    }).attempt;
    const newer = recordTeacherReflection(store, {
      chapterId: "lehninger-03",
      answer,
      scores: high,
      confidence: 3,
      now: new Date("2026-12-31T00:00:00.000Z"),
    }).attempt;
    store.setItem(key, JSON.stringify([newer, old]));
    const result = recordTeacherReflection(store, {
      chapterId: "lehninger-03",
      answer,
      scores: high,
      confidence: 3,
      now: new Date("2027-01-01T00:00:00.000Z"),
    });
    expect(result.trend).toBe("stable");
  });

  it("rejects incomplete answers, invalid scores, and invalid confidence", () => {
    const store = memory();
    expect(() => recordTeacherReflection(store, {
      chapterId: "c1", answer: "too short", scores: high, confidence: 3,
    })).toThrow();
    expect(() => recordTeacherReflection(store, {
      chapterId: "c1", answer, scores: { ...high, accuracy: 5 }, confidence: 3,
    })).toThrow();
    expect(() => recordTeacherReflection(store, {
      chapterId: "c1", answer, scores: high, confidence: 6,
    })).toThrow();
    expect(store.getItem(masteryHistoryKey("c1"))).toBeNull();
  });
});
