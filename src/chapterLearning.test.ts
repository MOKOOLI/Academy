import {describe,it,expect} from "vitest";
import {allChapterLearningPlans,buildChapterLearningPlan,planProgress,readCompletion,setStepDone,type Store} from "./chapterLearning";
class MemoryStore implements Store{data=new Map<string,string>();getItem(k:string){return this.data.get(k)??null;}setItem(k:string,v:string){this.data.set(k,v);}}
const sample={bookId:"demo",bookTitle:"Demo",domain:"biochemistry",chapter:{id:"demo-1",number:1,title:"Enzyme Regulation",learningStatus:"not-yet-authored"}};
describe("chapter-wide durable learning design",()=>{
it("generates eight active-learning steps for every indexed chapter",()=>{const p=allChapterLearningPlans();expect(p.length).toBe(413);expect(new Set(p.map(x=>x.chapterId)).size).toBe(p.length);expect(p.every(x=>x.steps.length===8)).toBe(true);});
it("includes retrieval, explanation, visuals, mechanisms and transfer",()=>{const m=buildChapterLearningPlan(sample).steps.map(x=>x.method);for(const x of ["active-retrieval","elaboration","dual-coding","mechanism-reconstruction","transfer","interleaving","metacognition"])expect(m).toContain(x);});
it("personalizes prompts to chapter titles",()=>expect(buildChapterLearningPlan(sample).steps.every(x=>x.prompt.includes("Enzyme Regulation"))).toBe(true));
it("does not equate completion with mastery",()=>expect(buildChapterLearningPlan(sample).masteryRule).toContain("دقت علمی"));
it("persists and removes task completion",()=>{const s=new MemoryStore();setStepDone(s,"c1","retrieval",true);expect(readCompletion(s).completed).toContain("c1:retrieval");setStepDone(s,"c1","retrieval",false);expect(readCompletion(s).completed).not.toContain("c1:retrieval");});
it("deduplicates corrupt duplicate completion entries",()=>{const s=new MemoryStore();s.setItem("bioacademy.chapter-learning.v1",JSON.stringify({completed:["x","x"],updatedAt:""}));expect(readCompletion(s).completed).toEqual(["x"]);});
it("calculates plan progress",()=>{const p=buildChapterLearningPlan(sample),s={completed:p.steps.slice(0,4).map(x=>"demo-1:"+x.id),updatedAt:""};expect(planProgress(p,s)).toMatchObject({done:4,total:8,percent:50,complete:false});});
it("recovers from malformed local data",()=>{const s=new MemoryStore();s.setItem("bioacademy.chapter-learning.v1","{bad");expect(readCompletion(s).completed).toEqual([]);});
it("rejects empty identifiers and invalid timestamps",()=>{const s=new MemoryStore();expect(()=>setStepDone(s,"","retrieval",true)).toThrow();expect(()=>setStepDone(s,"c1","retrieval",true,new Date("invalid"))).toThrow();});
it("reports quota and permission failures without pretending to save",()=>{const s:Store={getItem:()=>null,setItem:()=>{throw new Error("quota");}};expect(()=>setStepDone(s,"c1","retrieval",true)).toThrow("ذخیره پیشرفت");});
});