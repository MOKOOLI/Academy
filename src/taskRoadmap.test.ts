import {describe,it,expect} from "vitest";
import roadmap from "../data/task_roadmap_1000.json";
import executionIndex from "../data/task_execution_index.json";
describe("1,000-task roadmap integrity",()=>{
 it("keeps the complete task inventory and stable unique IDs",()=>{expect(roadmap.goal).toBe(1000);expect(roadmap.tasks).toHaveLength(1000);expect(new Set(roadmap.tasks.map(x=>x.id)).size).toBe(1000);});
 it("keeps aggregate counts synchronized with task-level statuses",()=>{const completed=roadmap.tasks.filter(x=>x.status==="completed");const pending=roadmap.tasks.filter(x=>x.status==="backlog");expect(roadmap.completed).toBe(completed.length);expect(roadmap.remaining).toBe(pending.length);expect(roadmap.completed+roadmap.remaining).toBe(roadmap.goal);});
 it("requires evidence for every task marked completed",()=>{for(const task of roadmap.tasks.filter(x=>x.status==="completed"))expect(task.completionEvidence?.trim().length).toBeGreaterThan(10);});
 it("does not silently introduce unsupported task states",()=>{expect(roadmap.tasks.every(x=>x.status==="completed"||x.status==="backlog")).toBe(true);});
});
