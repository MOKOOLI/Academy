import {describe,it,expect} from "vitest";
import {chapterReviewReadiness,dueChapterReviews,scheduleChapterReview,type ChapterReviewRecord} from "./chapterReview";
const prior:ChapterReviewRecord={chapterId:"c1",repetitions:2,intervalDays:7,dueAt:"2026-01-01T00:00:00.000Z",lastReviewedAt:"2025-12-25T00:00:00.000Z",lastGrade:3,confidence:3,lapses:0};
describe("chapter spaced-retrieval scheduler",()=>{
 it("starts with a short interval after a new successful recall",()=>expect(scheduleChapterReview(undefined,"c1",3,3,false,new Date("2026-01-01")).intervalDays).toBe(2));
 it("resets to next-day review after failed recall",()=>expect(scheduleChapterReview(prior,"c1",0,5,false,new Date("2026-01-01")).intervalDays).toBe(1));
 it("records a lapse and resets repetition streak",()=>expect(scheduleChapterReview(prior,"c1",1,4,false).lapses).toBe(1));
 it("keeps partial recall on a short interval",()=>expect(scheduleChapterReview(prior,"c1",2,3,false).intervalDays).toBe(3));
 it("extends interval after strong independent recall",()=>expect(scheduleChapterReview(prior,"c1",4,5,false).intervalDays).toBeGreaterThan(7));
 it("does not over-space an answer that needed a hint",()=>expect(scheduleChapterReview(prior,"c1",4,5,true).intervalDays).toBeLessThanOrEqual(3));
 it("caps intervals at ninety days",()=>expect(scheduleChapterReview({...prior,intervalDays:90},"c1",4,5,false).intervalDays).toBe(90));
 it("rejects confidence outside the calibrated scale",()=>expect(()=>scheduleChapterReview(prior,"c1",3,6,false)).toThrow());
 it("returns only due records in due-date order",()=>{const later={...prior,chapterId:"c2",dueAt:"2099-01-01T00:00:00.000Z"};expect(dueChapterReviews([later,prior],new Date("2026-01-02")).map(x=>x.chapterId)).toEqual(["c1"]);});
 it("requires repeated success before stable status",()=>expect(chapterReviewReadiness(prior).stable).toBe(false));
 it("flags repeated conceptual failure for repair",()=>expect(chapterReviewReadiness({...prior,lapses:2}).needsRepair).toBe(true));

 it("rejects a review record belonging to another chapter",()=>expect(()=>scheduleChapterReview(prior,"c2",3,3,false)).toThrow("another chapter"));
 it("rejects malformed prior review state instead of propagating it",()=>expect(()=>scheduleChapterReview({...prior,repetitions:-1},"c1",3,3,false)).toThrow("invalid"));
 it("rejects invalid grade, chapter id and clock values",()=>{expect(()=>scheduleChapterReview(prior,"c1",5 as any,3,false)).toThrow();expect(()=>scheduleChapterReview(undefined," ",3,3,false)).toThrow();expect(()=>scheduleChapterReview(undefined,"c1",3,3,false,new Date("invalid"))).toThrow();});
 it("validates persisted records before exposing them as due",()=>expect(dueChapterReviews([{...prior,confidence:8} as any],new Date("2026-01-02")).map(x=>x.chapterId)).toEqual([]));
 it("keeps UTC day boundaries deterministic",()=>expect(scheduleChapterReview(undefined,"c1",0,3,false,new Date("2026-01-01T23:30:00.000Z")).dueAt).toBe("2026-01-02T23:30:00.000Z"));
});
