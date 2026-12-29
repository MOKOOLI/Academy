import {describe,it,expect} from "vitest";
import {buildInterleavedSequence,confidenceCalibration,dueReviewRecords,scheduleLearningReview,scoreTeachBack} from "./learningScience";
import type {MasteryRecord} from "./engine";
const base:MasteryRecord={topic:"beta",attempts:2,correct:1,confidence:3,lastSeen:"2026-01-01T00:00:00.000Z",dueAt:"2026-01-02T00:00:00.000Z",intervalDays:4};
describe("learning science engine",()=>{
 it("shortens review after weak retrieval",()=>expect(scheduleLearningReview(base,0,5,false,new Date("2026-01-01")).intervalDays).toBe(1));
 it("keeps a partial answer on a short interval",()=>expect(scheduleLearningReview(base,2,3,false,new Date("2026-01-01")).intervalDays).toBeLessThanOrEqual(2));
 it("uses hint as a reason not to over-space",()=>expect(scheduleLearningReview({...base,intervalDays:14},4,5,true,new Date("2026-01-01")).intervalDays).toBeLessThanOrEqual(3));
 it("extends intervals after strong independent retrieval",()=>expect(scheduleLearningReview(base,4,4,false,new Date("2026-01-01")).intervalDays).toBeGreaterThan(4));
 it("interleaves domains when possible",()=>{const x=buildInterleavedSequence([{id:"a",domain:"x"},{id:"b",domain:"x"},{id:"c",domain:"y"},{id:"d",domain:"z"}]);expect(x.every((v,i)=>i===0||v.domain!==x[i-1].domain)).toBe(true);});
 it("preserves every item in the interleaved sequence",()=>expect(buildInterleavedSequence([{id:"a",domain:"x"},{id:"b",domain:"x"},{id:"c",domain:"y"}]).map(x=>x.id).sort()).toEqual(["a","b","c"]));
 it("requires accuracy for mastery",()=>expect(scoreTeachBack({accuracy:1,causalReasoning:2,mechanismSequence:2,transfer:2}).mastery).toBe(false));
 it("awards mastery only for strong total and accuracy",()=>expect(scoreTeachBack({accuracy:2,causalReasoning:2,mechanismSequence:1,transfer:1}).mastery).toBe(true));
 it("flags serious conceptual gaps",()=>expect(scoreTeachBack({accuracy:0,causalReasoning:2,mechanismSequence:2,transfer:2}).needsRepair).toBe(true));
 it("rejects invalid rubric scores",()=>expect(()=>scoreTeachBack({accuracy:3,causalReasoning:0,mechanismSequence:0,transfer:0})).toThrow());
 it("detects overconfidence",()=>expect(confidenceCalibration(false,5)).toBe("overconfident"));
 it("detects underconfidence",()=>expect(confidenceCalibration(true,1)).toBe("underconfident"));
 it("rejects invalid confidence",()=>expect(()=>confidenceCalibration(true,6)).toThrow());
 it("selects only due records",()=>expect(dueReviewRecords([base,{...base,topic:"later",dueAt:"2099-01-01T00:00:00.000Z"}],new Date("2026-01-03")).map(x=>x.topic)).toEqual(["beta"]));
});

import {rubricToRetrievalGrade} from "./learningScience";
describe("accuracy-gated retrieval grading",()=>{
 it("does not count a response as successful when scientific accuracy is zero",()=>expect(rubricToRetrievalGrade({accuracy:0,causalReasoning:2,mechanismSequence:2,transfer:2})).toBe(0));
 it("caps partially accurate explanations at partial retrieval",()=>expect(rubricToRetrievalGrade({accuracy:1,causalReasoning:2,mechanismSequence:2,transfer:2})).toBe(2));
 it("allows a fully accurate and complete explanation to reach the top grade",()=>expect(rubricToRetrievalGrade({accuracy:2,causalReasoning:2,mechanismSequence:2,transfer:2})).toBe(4));
});
