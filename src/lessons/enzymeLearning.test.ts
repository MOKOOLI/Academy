import {describe,it,expect} from "vitest";
import {enzymeLesson} from "./enzymeLesson";
import {appendEnzymeQuizAttempt,classifyInhibition,enzymeQuizHistoryKey,gradeEnzymeQuiz,isEnzymeQuizAttempt,michaelisMentenRate,readEnzymeQuizHistory,sampleMichaelisMentenCurve,validateEnzymeLesson} from "./enzymeLearning";
describe("original enzyme chapter lesson",()=>{
 it("has a structurally complete lesson pack",()=>expect(validateEnzymeLesson(enzymeLesson)).toBe(true));
 it("calculates the half-saturation point",()=>expect(michaelisMentenRate(120,2,2)).toBe(60));
 it("approaches Vmax at high substrate concentration",()=>expect(michaelisMentenRate(120,2,200)).toBeCloseTo(118.81,1));
 it("samples a monotonic saturation curve with the half-max point",()=>{const points=sampleMichaelisMentenCurve(100,5,10,3);expect(points[0]).toEqual({substrate:0,rate:0});expect(points[1]).toEqual({substrate:5,rate:50});expect(points[2].rate).toBeCloseTo(66.6667,3);expect(()=>sampleMichaelisMentenCurve(100,5,10,1)).toThrow();});
 it("rejects impossible kinetic inputs",()=>{expect(()=>michaelisMentenRate(-1,2,1)).toThrow();expect(()=>michaelisMentenRate(1,0,1)).toThrow();expect(()=>michaelisMentenRate(1,2,-1)).toThrow();});
 it("distinguishes classical inhibition patterns",()=>{expect(classifyInhibition("up","same")).toBe("competitive");expect(classifyInhibition("same","down")).toBe("pure-noncompetitive");expect(classifyInhibition("down","down")).toBe("uncompetitive");expect(classifyInhibition("up","down")).toBe("mixed");});
 it("grades quiz responses and supplies corrective explanations",()=>{const answers=Object.fromEntries(enzymeLesson.questions.map((q,i)=>[q.id,i===0?q.correctIndex:0]));const result=gradeEnzymeQuiz(enzymeLesson,answers);expect(result.total).toBe(5);expect(result.correct).toBeGreaterThanOrEqual(1);expect(result.feedback.every(x=>x.explanation.length>10)).toBe(true);});
 it("requires at least eighty percent for a passing retrieval check",()=>{const answers=Object.fromEntries(enzymeLesson.questions.map(q=>[q.id,q.correctIndex]));const result=gradeEnzymeQuiz(enzymeLesson,answers);expect(result.passed).toBe(true);expect(result.percent).toBe(100);expect(result.feedback.every(x=>x.correct)).toBe(true);});
 it("classifies mixed and unclassified parameter patterns",()=>{expect(classifyInhibition("up","down")).toBe("mixed");expect(classifyInhibition("down","down")).toBe("uncompetitive");expect(classifyInhibition("down","same")).toBe("unclassified");expect(classifyInhibition("same","same")).toBe("unclassified");});
 it("rejects a lesson missing required scientific blocks",()=>expect(validateEnzymeLesson({...enzymeLesson,questions:[]})).toBe(false));
});
