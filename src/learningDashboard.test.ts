import {describe,it,expect} from "vitest";
import {buildLearningDashboard,readDashboardStorage,type DashboardChapter} from "./learningDashboard";
import type {ChapterReviewRecord} from "./chapterReview";
import type {MasteryAttempt} from "./chapterMastery";
const chapters:DashboardChapter[]=[{id:"c1",title:"Cell membranes",bookId:"b1",bookTitle:"Book One",steps:["a","b"]},{id:"c2",title:"Enzymes",bookId:"b1",bookTitle:"Book One",steps:["a","b"]}];
const review=(chapterId:string,dueAt:string):ChapterReviewRecord=>({chapterId,repetitions:0,intervalDays:1,dueAt,lastReviewedAt:"",lastGrade:1,confidence:4,lapses:2});
const attempt=(chapterId:string,score:number,status:"repair"|"developing"|"provisional"):MasteryAttempt=>({chapterId,answer:"A sufficiently long explanatory response for the chapter assessment.",scores:{accuracy:2,causal:1,mechanism:3,transfer:2,explanation:3},confidence:4,createdAt:"2026-01-01T00:00:00.000Z",score,misconceptions:["causal-gap"],status});
describe("cross-chapter learning dashboard",()=>{
 it("aggregates completed activity and overall coverage",()=>{const d=buildLearningDashboard({chapters,completed:["c1:a","c1:b","unknown:x"],reviews:[],attempts:{},now:new Date("2026-01-02")});expect(d.totalActivities).toBe(4);expect(d.completedActivities).toBe(2);expect(d.activityPercent).toBe(50);});
 it("lists only known due chapters in due-date order",()=>{const d=buildLearningDashboard({chapters,completed:[],reviews:[review("c2","2026-01-03T00:00:00.000Z"),review("unknown","2026-01-01T00:00:00.000Z"),review("c1","2026-01-02T00:00:00.000Z")],attempts:{},now:new Date("2026-01-04")});expect(d.due.map(x=>x.chapterId)).toEqual(["c1","c2"]);});
 it("surfaces weak mastery chapters in ascending score order",()=>{const d=buildLearningDashboard({chapters,completed:[],reviews:[],attempts:{c1:[attempt("c1",35,"repair")],c2:[attempt("c2",70,"developing")]}});expect(d.needsWork.map(x=>x.chapterId)).toEqual(["c1","c2"]);});
 it("counts at-risk chapters without double-counting one chapter",()=>{const d=buildLearningDashboard({chapters,completed:[],reviews:[review("c1","2026-01-01T00:00:00.000Z")],attempts:{c1:[attempt("c1",30,"repair")]},now:new Date("2026-01-02")});expect(d.atRiskCount).toBe(1);});
 it("calculates average of latest attempts only",()=>{const older={...attempt("c1",20,"repair"),createdAt:"2025-01-01"};const d=buildLearningDashboard({chapters,completed:[],reviews:[],attempts:{c1:[older,attempt("c1",80,"provisional")],c2:[attempt("c2",60,"developing")]}});expect(d.averageLatestScore).toBe(70);});
 it("returns null average when no mastery attempts exist",()=>expect(buildLearningDashboard({chapters,completed:[],reviews:[],attempts:{}}).averageLatestScore).toBeNull());
 it("ignores malformed browser storage",()=>{const store={getItem:()=>"{bad"};const data=readDashboardStorage(store,chapters);expect(data.completed).toEqual([]);expect(data.reviews).toEqual([]);});
 it("loads per-chapter histories from the stable local key",()=>{const map=new Map<string,string>([["bioacademy.chapter-learning.v1",JSON.stringify({completed:["c1:a"]})],["bioacademy.chapter-reviews.v1","[]"],["bioacademy.mastery.v1:c1",JSON.stringify([attempt("c1",55,"developing")])]]);const d=readDashboardStorage({getItem:k=>map.get(k)||null},chapters);expect(d.completed).toEqual(["c1:a"]);expect(d.attempts.c1).toHaveLength(1);});
});
