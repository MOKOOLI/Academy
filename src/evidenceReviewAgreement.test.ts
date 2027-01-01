import {describe,expect,it} from "vitest";
import {compareHumanReviews} from "./evidenceReviewAgreement";
import type {EvidenceEvent} from "./learningEvidenceEngine";

const review=(reviewerReference:string,score:number,criterionId="mechanism"):EvidenceEvent=>({
 schemaVersion:1,id:"attempt-1",lessonId:"lesson-1",lessonRevision:"r1",itemId:"guided-practice:mechanism",itemRevision:"guide-v1",
 dimension:"mechanism",mode:"teach_back",sessionId:"s1",occurredAt:"2027-01-01T10:00:00.000Z",status:"scored",score,
 transfer:false,responseText:"My explanation",sourceIds:["human-review:"+reviewerReference],
 humanReview:{reviewerReference,reviewedAt:"2027-01-02T10:00:00.000Z",rubricId:"science",rubricVersion:"2",rubricReviewReference:"review-"+reviewerReference,ratings:[{criterionId,score:score*4,maxScore:4,weight:1}]}
});
describe("human review agreement flags",()=>{
 it("flags criterion-level disagreement after normalizing different rating scales",()=>{
  const result=compareHumanReviews([review("a",.9),review("b",.4)]);
  expect(result).toHaveLength(1);
  expect(result[0]).toMatchObject({eventId:"attempt-1",reviewerCount:2,needsAdjudication:true});
  expect(result[0].criterionDifferences[0].spread).toBe(0.75);
 });
 it("does not flag agreement or a single reviewer",()=>{
  expect(compareHumanReviews([review("a",.75),review("b",.75)])[0].needsAdjudication).toBe(false);
  expect(compareHumanReviews([review("a",.75)])).toEqual([]);
 });
 it("keeps rubric versions separate and flags missing criterion ratings",()=>{
  const other={...review("b",.8),humanReview:{...review("b",.8).humanReview!,rubricVersion:"3"}};
  expect(compareHumanReviews([review("a",.75),other])).toEqual([]);
  const missing={...review("b",.8),humanReview:{...review("b",.8).humanReview!,ratings:[{criterionId:"clarity",score:3,maxScore:4,weight:1}]}};
  expect(compareHumanReviews([review("a",.75),missing])[0].needsAdjudication).toBe(true);
 });
 it("validates thresholds",()=>{
  expect(()=>compareHumanReviews([],{minimumSpread:2})).toThrow();
  expect(()=>compareHumanReviews([],{minimumReviewers:1})).toThrow();
 });
});
