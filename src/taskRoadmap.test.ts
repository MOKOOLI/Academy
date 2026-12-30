import {describe,it,expect} from "vitest";
import roadmap from "../data/task_roadmap_1000.json";
import executionIndex from "../data/task_execution_index.json";
describe("1,000-task roadmap integrity",()=>{
 it("keeps the complete task inventory and stable unique IDs",()=>{expect(roadmap.goal).toBe(1000);expect(roadmap.tasks).toHaveLength(1000);expect(new Set(roadmap.tasks.map(x=>x.id)).size).toBe(1000);});
 it("keeps aggregate counts synchronized with task-level statuses",()=>{const completed=roadmap.tasks.filter(x=>x.status==="completed");const pending=roadmap.tasks.filter(x=>x.status==="backlog");expect(roadmap.completed).toBe(completed.length);expect(roadmap.remaining).toBe(pending.length);expect(roadmap.completed+roadmap.remaining).toBe(roadmap.goal);});
 it("requires evidence for every task marked completed",()=>{for(const task of roadmap.tasks.filter(x=>x.status==="completed"))expect(task.completionEvidence?.trim().length).toBeGreaterThan(10);});
 it("does not silently introduce unsupported task states",()=>{expect(roadmap.tasks.every(x=>x.status==="completed"||x.status==="backlog")).toBe(true);});

 it("keeps completed status restricted to the independently traceable provider tasks",()=>{
  const expected=[
   "BA1K-0601","BA1K-0602","BA1K-0603","BA1K-0604","BA1K-0605",
   "BA1K-0621","BA1K-0622","BA1K-0623","BA1K-0624","BA1K-0625",
   "BA1K-0661","BA1K-0662","BA1K-0663","BA1K-0664","BA1K-0665",
  ];
  expect(roadmap.tasks.filter(x=>x.status==="completed").map(x=>x.id).sort()).toEqual(expected);
 });
 it("keeps the execution overlay synchronized with canonical task status and counts",()=>{
  expect(executionIndex.tasks).toHaveLength(1000);
  expect(executionIndex.completed).toBe(roadmap.completed);
  expect(executionIndex.remaining).toBe(roadmap.remaining);
  const statusById=new Map(roadmap.tasks.map(x=>[x.id,x.status]));
  for(const task of executionIndex.tasks)expect(task.status).toBe(statusById.get(task.id));
  const requeuedIds=new Set([...Array(54)].map((_,i)=>`BA1K-${String(i+1).padStart(4,"0")}`).concat("BA1K-0067"));
  for(const id of requeuedIds){expect(roadmap.tasks.find(x=>x.id===id)?.completionEvidence).toBeNull();expect(executionIndex.tasks.find(x=>x.id===id)?.completionEvidence).toBeNull();}
 });
});
