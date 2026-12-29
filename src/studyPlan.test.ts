import {describe,it,expect} from "vitest";
import {buildDailyStudyPlan} from "./studyPlan";
import type {DueChapter,WeakChapter} from "./learningDashboard";
const due=(id:string,date:string):DueChapter=>({chapterId:id,chapterTitle:"Chapter "+id,bookTitle:"Biochemistry",dueAt:date,intervalDays:1});
const weak=(id:string,score:number):WeakChapter=>({chapterId:id,chapterTitle:"Chapter "+id,bookTitle:"Biochemistry",score,status:"repair",weakDimensions:["causal"],trend:"stable"});
describe("explainable daily study plan",()=>{
 it("prioritizes due reviews before remediation and stays within the time budget",()=>{
  const p=buildDailyStudyPlan({due:[due("later","2027-01-03T00:00:00Z"),due("earlier","2026-01-01T00:00:00Z")],needsWork:[weak("weak",20),weak("less-weak",60)],availableMinutes:16,now:new Date("2026-12-29T00:00:00Z")});
  expect(p.tasks.map(x=>x.id)).toEqual(["review:earlier","review:later","repair:weak"]);
  expect(p).toMatchObject({availableMinutes:16,plannedMinutes:16,remainingMinutes:0,reviewCount:2,remediationCount:1});
 });
 it("uses only the lowest scoring chapters when time is limited",()=>{
  const p=buildDailyStudyPlan({due:[],needsWork:[weak("a",70),weak("b",30),weak("c",50)],availableMinutes:16});
  expect(p.tasks.map(x=>x.chapterId)).toEqual(["b","c"]);
 });
 it("does not duplicate task IDs when review and remediation target the same chapter",()=>{
  const p=buildDailyStudyPlan({due:[due("same","2026-01-01T00:00:00Z")],needsWork:[weak("same",20)],availableMinutes:20});
  expect(new Set(p.tasks.map(x=>x.id)).size).toBe(p.tasks.length);
  expect(p.tasks.map(x=>x.type)).toEqual(["review","remediation"]);
 });
 it("deduplicates repeated chapter records, keeping the earliest review and weakest score",()=>{\n  const p=buildDailyStudyPlan({due:[due("dup","2027-01-03T00:00:00Z"),due("dup","2027-01-01T00:00:00Z")],needsWork:[weak("dup",80),weak("dup",25)],availableMinutes:20,now:new Date("2026-12-29T00:00:00Z")});\n  expect(p.tasks.filter(x=>x.type==="review")).toHaveLength(1);\n  expect(p.tasks.filter(x=>x.type==="remediation")).toHaveLength(1);\n  expect(p.tasks.find(x=>x.type==="review")?.dueAt).toBe("2027-01-01T00:00:00Z");\n  expect(p.tasks.find(x=>x.type==="remediation")?.score).toBe(25);\n });\n it("ignores empty identifiers and missing display metadata",()=>{\n  const invalid={...due("","2026-01-01T00:00:00Z")};\n  const p=buildDailyStudyPlan({due:[invalid,{...due("x","2026-01-01T00:00:00Z"),chapterTitle:""}],needsWork:[{...weak("","20"),score:20}],availableMinutes:20});\n  expect(p.tasks).toEqual([]);\n });\n it("ignores malformed due dates and impossible assessment scores",()=>{
  const p=buildDailyStudyPlan({due:[due("bad","not-a-date")],needsWork:[weak("bad-score",101)],availableMinutes:20});
  expect(p.tasks).toEqual([]);
  expect(p.remainingMinutes).toBe(20);
 });
 it("returns an honest empty plan when no local work is due or flagged",()=>{
  expect(buildDailyStudyPlan({due:[],needsWork:[],availableMinutes:15})).toMatchObject({plannedMinutes:0,remainingMinutes:15,tasks:[]});
 });
 it("rejects invalid time budgets",()=>{
  for(const availableMinutes of [0,4,181,5.5,NaN])expect(()=>buildDailyStudyPlan({due:[],needsWork:[],availableMinutes})).toThrow();
 });
 it("keeps every task within the selected time budget",()=>{
  for(let minutes=5;minutes<=180;minutes++){
   const p=buildDailyStudyPlan({due:Array.from({length:20},(_,i)=>due("d"+i,"2026-01-01T00:00:00Z")),needsWork:Array.from({length:20},(_,i)=>weak("w"+i,i)),availableMinutes:minutes});
   expect(p.plannedMinutes).toBeLessThanOrEqual(minutes);
   expect(p.plannedMinutes).toBe(p.tasks.reduce((n,x)=>n+x.minutes,0));
   expect(p.remainingMinutes+p.plannedMinutes).toBe(minutes);
  }
 });
});
