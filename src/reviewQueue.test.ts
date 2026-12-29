import {describe,it,expect} from "vitest";
import {readChapterReviewQueue} from "./reviewQueue";
const record=(chapterId:string,dueAt:string)=>({chapterId,repetitions:2,intervalDays:7,dueAt,lastReviewedAt:"2026-01-01T00:00:00.000Z",lastGrade:3 as const,confidence:4,lapses:0});
const chapters=[{id:"c1",title:"Enzymes",bookTitle:"Biochemistry"},{id:"c2",title:"Membranes",bookTitle:"Cell Biology"}];
describe("chapter review queue storage adapter",()=>{
 it("reads the same key written by chapter learning and decorates known chapters",()=>{const store={getItem:()=>JSON.stringify([record("c1","2026-01-01T00:00:00.000Z")])};const q=readChapterReviewQueue(store,chapters,new Date("2026-01-02"));expect(q.due[0]).toMatchObject({chapterTitle:"Enzymes",bookTitle:"Biochemistry"});expect(q.total).toBe(1);});
 it("orders due and upcoming reviews separately",()=>{const store={getItem:()=>JSON.stringify([record("c2","2026-01-04T00:00:00.000Z"),record("c1","2026-01-02T00:00:00.000Z")])};const q=readChapterReviewQueue(store,chapters,new Date("2026-01-03"));expect(q.due.map(x=>x.chapterId)).toEqual(["c1"]);expect(q.upcoming.map(x=>x.chapterId)).toEqual(["c2"]);});
 it("ignores malformed records, invalid dates and unknown chapter ids",()=>{const store={getItem:()=>JSON.stringify([record("c1","not-a-date"),record("missing","2026-01-01T00:00:00.000Z"),{chapterId:"c2",dueAt:"2026-01-01"}])};const q=readChapterReviewQueue(store,chapters,new Date("2026-01-02"));expect(q.due).toEqual([]);expect(q.upcoming).toEqual([]);expect(q.total).toBe(0);});
 it("keeps only the latest valid record per chapter",()=>{const older={...record("c1","2026-01-03T00:00:00.000Z"),lastReviewedAt:"2026-01-01T00:00:00.000Z"};const newer={...record("c1","2026-01-04T00:00:00.000Z"),lastReviewedAt:"2026-01-02T00:00:00.000Z"};const q=readChapterReviewQueue({getItem:()=>JSON.stringify([older,newer])},chapters,new Date("2026-01-03"));expect(q.total).toBe(1);expect(q.upcoming[0].dueAt).toBe(newer.dueAt);});
 it("recovers from corrupt JSON",()=>expect(readChapterReviewQueue({getItem:()=>"{bad"},chapters).total).toBe(0));
});
