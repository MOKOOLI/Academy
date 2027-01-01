import {describe,expect,it} from "vitest";
import {buildSyntheticCaseEvidence,persistSyntheticCaseEvidence} from "./caseAssessmentEvidence";
import {enzymeKineticsCase,integratedFastingRefeedingCase,oxidativePhosphorylationCase} from "./content/assessmentCases";
import {LEARNING_EVIDENCE_KEY} from "./learningEvidenceStore";
const at="2026-12-31T12:00:00.000Z";
describe("synthetic case assessment evidence",()=>{
 it("preserves each authored dimension and elicitation mode instead of flattening all cases to data interpretation",()=>{
  const answers=[
   {questionId:enzymeKineticsCase.id+":case-1",selectedIndex:1},
   {questionId:enzymeKineticsCase.id+":case-2",selectedIndex:0},
   {questionId:enzymeKineticsCase.id+":case-3",selectedIndex:0},
   {questionId:oxidativePhosphorylationCase.id+":ox-1",selectedIndex:2},
   {questionId:oxidativePhosphorylationCase.id+":ox-2",selectedIndex:0},
   {questionId:integratedFastingRefeedingCase.id+":fast-refeed-3",selectedIndex:0}
  ];
  const r=buildSyntheticCaseEvidence([enzymeKineticsCase,oxidativePhosphorylationCase,integratedFastingRefeedingCase],answers,"session-1",at);
  expect(r.skippedQuestionIds).toEqual([]);expect(r.events).toHaveLength(6);
  expect(r.events.map(e=>[e.dimension,e.mode,e.transfer])).toEqual([
   ["retrieval","recall",false],["mechanism","mechanism_map",false],["transfer","transfer_case",true],
   ["data_interpretation","data_case",false],["causal","mechanism_map",false],["mechanism","mechanism_map",false]
  ]);
  expect(r.events[0].score).toBe(1);expect(r.events[0].sourceIds).toContain("synthetic:"+enzymeKineticsCase.id+"#dataset");
 });
 it("rejects unknown, duplicate and out-of-range answers",()=>{const r=buildSyntheticCaseEvidence([enzymeKineticsCase],[{questionId:"unknown",selectedIndex:0},{questionId:enzymeKineticsCase.id+":case-1",selectedIndex:1},{questionId:enzymeKineticsCase.id+":case-1",selectedIndex:1},{questionId:enzymeKineticsCase.id+":case-2",selectedIndex:9}],"session-2",at);expect(r.events).toHaveLength(1);expect(r.skippedQuestionIds).toHaveLength(3);});
 it("rejects an evidence mode that contradicts the authored dimension",()=>{const malformed={...enzymeKineticsCase,questions:enzymeKineticsCase.questions.map((q,i)=>i===0?{...q,evidenceMode:"data_case" as const}:q)};const r=buildSyntheticCaseEvidence([malformed],[{questionId:malformed.id+":case-1",selectedIndex:1}],"session-mode",at);expect(r.events).toHaveLength(0);expect(r.skippedQuestionIds).toEqual([malformed.id+":case-1"]);});
 it("changes lesson revision when the synthetic dataset changes",()=>{const original=buildSyntheticCaseEvidence([enzymeKineticsCase],[{questionId:enzymeKineticsCase.id+":case-1",selectedIndex:1}],"session-a",at).events[0];const changed={...enzymeKineticsCase,rows:enzymeKineticsCase.rows.map((row,index)=>index===0?[3,22,12]:row)};const revised=buildSyntheticCaseEvidence([changed],[{questionId:changed.id+":case-1",selectedIndex:1}],"session-b",at).events[0];expect(revised.lessonRevision).not.toBe(original.lessonRevision);expect(revised.itemRevision).toBe(original.itemRevision);});
 it("persists a complete batch atomically",()=>{const values=new Map<string,string>();const store={getItem:(key:string)=>values.get(key)??null,setItem:(key:string,value:string)=>{values.set(key,value);}};const r=persistSyntheticCaseEvidence(store,[enzymeKineticsCase,integratedFastingRefeedingCase],[{questionId:enzymeKineticsCase.id+":case-1",selectedIndex:1},{questionId:integratedFastingRefeedingCase.id+":fast-refeed-1",selectedIndex:2}],"session-3",at);expect(r.events).toHaveLength(2);expect(JSON.parse(values.get(LEARNING_EVIDENCE_KEY)??"[]")).toHaveLength(2);});
 it("refuses scored evidence when synthetic-data disclosure is removed",()=>{const unlabelled={...enzymeKineticsCase,noticeEn:"Teaching dataset."};const r=buildSyntheticCaseEvidence([unlabelled],[{questionId:unlabelled.id+":case-1",selectedIndex:1}],"session-4",at);expect(r.events).toHaveLength(0);expect(r.skippedQuestionIds).toHaveLength(1);});
});
