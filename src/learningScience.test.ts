import {describe,it,expect} from "vitest";
import {buildInterleavedSequence,buildStagedPracticeSequence,canCompleteLesson,confidenceCalibration,dueReviewRecords,rubricToRetrievalGrade,scheduleLearningReview,scoreTeachBack} from "./learningScience";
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
 it("flags a high-confidence incorrect response without claiming calibrated trait status",()=>expect(confidenceCalibration(false,5)).toBe("confident-incorrect"));
 it("flags a low-confidence correct response without inferring stable underconfidence",()=>expect(confidenceCalibration(true,1)).toBe("low-confidence-correct"));
 it("rejects invalid confidence",()=>expect(()=>confidenceCalibration(true,6)).toThrow());
 it("selects only due records",()=>expect(dueReviewRecords([base,{...base,topic:"later",dueAt:"2099-01-01T00:00:00.000Z"}],new Date("2026-01-03")).map(x=>x.topic)).toEqual(["beta"]));
});

describe("accuracy-gated retrieval grading",()=>{
 it("does not count a response as successful when scientific accuracy is zero",()=>expect(rubricToRetrievalGrade({accuracy:0,causalReasoning:2,mechanismSequence:2,transfer:2})).toBe(0));
 it("caps partially accurate explanations at partial retrieval",()=>expect(rubricToRetrievalGrade({accuracy:1,causalReasoning:2,mechanismSequence:2,transfer:2})).toBe(2));
 it("allows a fully accurate and complete explanation to reach the top grade",()=>expect(rubricToRetrievalGrade({accuracy:2,causalReasoning:2,mechanismSequence:2,transfer:2})).toBe(4));
});

describe("runtime validation at learning-engine boundaries",()=>{
 it("rejects out-of-range retrieval grades",()=>expect(()=>scheduleLearningReview(base,5 as never,3,false,new Date("2026-01-01"))).toThrow(/grade/i));
 it("rejects invalid confidence before scheduling",()=>expect(()=>scheduleLearningReview(base,3,0,false,new Date("2026-01-01"))).toThrow(/confidence/i));
 it("rejects corrupted attempt counters",()=>expect(()=>scheduleLearningReview({...base,correct:3},3,3,false,new Date("2026-01-01"))).toThrow(/counts/i));
 it("rejects non-finite review intervals",()=>expect(()=>scheduleLearningReview({...base,intervalDays:Number.NaN},3,3,false,new Date("2026-01-01"))).toThrow(/interval/i));
 it("rejects invalid review timestamps",()=>expect(()=>scheduleLearningReview(base,3,3,false,new Date("invalid"))).toThrow(/date/i));
 it("rejects non-boolean hint flags",()=>expect(()=>scheduleLearningReview(base,3,3,1 as never,new Date("2026-01-01"))).toThrow(/boolean/i));
 it("rejects invalid teach-back rubric input before grading",()=>expect(()=>rubricToRetrievalGrade({accuracy:2,causalReasoning:4,mechanismSequence:1,transfer:1})).toThrow(/rubric/i));
 it("rejects non-boolean correctness in confidence calibration",()=>expect(()=>confidenceCalibration("yes" as never,4)).toThrow(/boolean/i));
});

describe("evidence-aware lesson completion gate",()=>{
 it("requires every item to be answered and checked",()=>expect(canCompleteLesson(8,10,10,9)).toBe(false));
 it("requires the configured 80 percent threshold",()=>expect(canCompleteLesson(7,10,10,10)).toBe(false));
 it("allows completion at the threshold after all answers are checked",()=>expect(canCompleteLesson(8,10,10,10)).toBe(true));
 it("rejects an empty assessment",()=>expect(()=>canCompleteLesson(0,0,0,0)).toThrow(/total/i));
 it("rejects invalid threshold values",()=>expect(()=>canCompleteLesson(8,10,10,10,1.2)).toThrow(/threshold/i));
});

describe("staged practice sequencing",()=>{
 const items=[{id:"a1",domain:"A"},{id:"a2",domain:"A"},{id:"a3",domain:"A"},{id:"b1",domain:"B"},{id:"b2",domain:"B"},{id:"c1",domain:"C"}];
 it("preserves a coherent first-exposure foundation before contrast practice",()=>expect(buildStagedPracticeSequence(items,2).slice(0,2)).toEqual(items.slice(0,2)));
 it("limits avoidable long runs while retaining every item exactly once",()=>{const result=buildStagedPracticeSequence(items,2);expect(result.map(x=>x.id).sort()).toEqual(items.map(x=>x.id).sort());for(let i=4;i<result.length;i++)expect(result.slice(i-2,i+1).every(x=>x.domain===result[i].domain)).toBe(false);});
 it("supports fully blocked or fully staged sequences",()=>{expect(buildStagedPracticeSequence(items,items.length)).toEqual(items);expect(buildStagedPracticeSequence(items,0)).toHaveLength(items.length);});
 it("rejects impossible foundation counts",()=>expect(()=>buildStagedPracticeSequence(items,7)).toThrow(/foundation/i));
 it("rejects malformed item metadata",()=>expect(()=>buildStagedPracticeSequence([{id:"",domain:"A"}],0)).toThrow(/id and domain/i));
});

describe("single-attempt confidence language",()=>{
 it("distinguishes all four response-confidence patterns",()=>{
  expect(confidenceCalibration(true,5)).toBe("confident-correct");
  expect(confidenceCalibration(true,2)).toBe("low-confidence-correct");
  expect(confidenceCalibration(false,5)).toBe("confident-incorrect");
  expect(confidenceCalibration(false,2)).toBe("low-confidence-incorrect");
 });
});
