import { describe, expect, it } from "vitest";
import roadmap from "../data/task_roadmap_1000.json";
import execution from "../data/task_execution_index.json";

describe("prioritized 1,000-task execution index", () => {
  it("preserves every stable task ID and canonical status without changing counts", () => {
    expect(execution.goal).toBe(roadmap.goal);
    expect(execution.tasks).toHaveLength(roadmap.tasks.length);
    expect(execution.completed).toBe(roadmap.completed);
    expect(execution.remaining).toBe(roadmap.remaining);
    const source = new Map(roadmap.tasks.map((task) => [task.id, task]));
    expect(new Set(execution.tasks.map((task) => task.id)).size).toBe(roadmap.goal);
    for (const task of execution.tasks) {
      const original = source.get(task.id);
      expect(original, task.id).toBeDefined();
      expect(task.title).toBe(original?.title);
      expect(task.workstream).toBe(original?.workstream);
      expect(task.chapterId ?? null).toBe(original?.chapterId ?? null);
      expect(task.status).toBe(original?.status);
      expect(task.completionEvidence ?? null).toBe(original?.completionEvidence ?? null);
    }
  });

  it("provides an actionable priority, phase, criteria, files, tests, and blocker field for every task", () => {
    for (const task of execution.tasks) {
      expect(["P0", "P1", "P2"]).toContain(task.priority);
      expect(["design", "implementation", "validation", "documentation", "review"]).toContain(task.phase);
      expect(task.phaseFa.trim().length).toBeGreaterThan(0);
      expect(task.acceptanceCriteria.length, task.id).toBeGreaterThanOrEqual(3);
      expect(task.relatedFiles.length, task.id).toBeGreaterThan(0);
      expect(task.requiredTests.length, task.id).toBeGreaterThan(0);
      expect(Array.isArray(task.externalBlockers)).toBe(true);
      expect(Array.isArray(task.dependsOn)).toBe(true);
      expect(task.dependencyNote.trim().length).toBeGreaterThan(10);
      expect(task.relatedFileStatus.map((entry) => entry.path)).toEqual(task.relatedFiles);
      expect(task.relatedFileStatus.every((entry) => entry.status === "existing" || entry.status === "planned")).toBe(true);
    }
  });

  it("keeps dependency references honest and requires evidence for completed tasks", () => {
    const ids = new Set(execution.tasks.map((task) => task.id));
    for (const task of execution.tasks) {
      expect(task.dependsOn.every((dependency) => ids.has(dependency) && dependency !== task.id)).toBe(true);
      if (task.status === "completed") expect(task.completionEvidence?.trim().length ?? 0).toBeGreaterThan(10);
      if (task.status === "backlog") expect(task.completionEvidence ?? null).toBeNull();
    }
  });

  it("does not treat planned files or empty dependency mappings as implemented facts", () => {
    expect(execution.policy).toContain("Dependencies remain empty");
    expect(execution.tasks.some((task) => task.relatedFileStatus.some((file) => file.status === "planned"))).toBe(true);
    expect(execution.tasks.every((task) => task.dependencyNote.includes("No predecessor") || task.dependencyNote.includes("does not define"))).toBe(true);
  });
});
