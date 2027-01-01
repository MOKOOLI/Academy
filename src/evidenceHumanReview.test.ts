import {describe,expect,it} from "vitest";
import {createUnscoredPracticeEvent} from "./evidencePracticeCapture";
import {createHumanReviewedTeachBackEvent} from "./evidenceHumanReview";
import {isEvidenceEvent} from "./learningEvidenceEngine";

const task={id:"lesson-a:rev-3:calibration",lessonId:"lesson-a",lessonRevision:"rev-3",dimension:"calibration" as const,mode:"teach_back" as const};
const original=()=>createUnscoredPracticeEvent(task,"Explain the mechanism, give an example, and state one limitation.",{eventId:"evt-teach-1",sessionId:"session-1",occurredAt:"2027-01-01T10:00:00.000Z"});
const input={reviewerReference:"reviewer-42",reviewedAt:"2027-01-02T10:00:00.000Z",rubricId:"scientific-explanation",rubricVersion:"2.1",rubricReviewReference:"review-2027-001",ratings:[{criterionId:"mechanism",score:4,maxScore:5,weight:2},{criterionId:"limitations",score:3,maxScore:5,weight:1}]};

describe("human-reviewed teach-back evidence",()=>{
 it("computes a weighted criterion score and preserves immutable provenance",()=>{
  const before=original();
  const reviewed=createHumanReviewedTeachBackEvent(before,input);
  expect(isEvidenceEvent(reviewed)).toBe(true);
  expect(reviewed).toMatchObject({id:before.id,lessonId:before.lessonId,lessonRevision:before.lessonRevision,itemId:before.itemId,itemRevision:before.itemRevision,sessionId:before.sessionId,status:"scored",mode:"teach_back"});
  expect(reviewed.score).toBeCloseTo((4/5*2+3/5)/3);
  expect(reviewed.humanReview?.rubricVersion).toBe("2.1");
  expect(reviewed.sourceIds).toContain("human-review:reviewer-42");
  expect(reviewed.sourceIds).toContain("rubric:scientific-explanation@2.1");
  expect(reviewed.sourceIds).toContain("rubric-rating:mechanism:4/5");
  expect(before.status).toBe("unscored");
 });
 it("rejects missing provenance, duplicate criteria, invalid ratings, and reviews predating the attempt",()=>{
  const before=original();
  expect(()=>createHumanReviewedTeachBackEvent(before,{...input,reviewerReference:" "})).toThrow();
  expect(()=>createHumanReviewedTeachBackEvent(before,{...input,reviewedAt:"2026-12-31T00:00:00.000Z"})).toThrow();
  expect(()=>createHumanReviewedTeachBackEvent(before,{...input,ratings:[input.ratings[0],input.ratings[0]]})).toThrow();
  expect(()=>createHumanReviewedTeachBackEvent(before,{...input,ratings:[{criterionId:"bad",score:6,maxScore:5,weight:1}]})).toThrow();
  expect(()=>createHumanReviewedTeachBackEvent({...before,status:"scored"},input)).toThrow();
 });
 it("rejects excessive rubric criteria so event provenance remains bounded",()=>{
  const ratings=Array.from({length:21},(_,i)=>({criterionId:"c"+i,score:1,maxScore:1,weight:1}));
  expect(()=>createHumanReviewedTeachBackEvent(original(),{...input,ratings})).toThrow();
 });
});
