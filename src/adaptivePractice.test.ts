import {describe,it,expect} from "vitest";
import {buildAdaptivePracticeSequence} from "./adaptivePractice";
import {practiceCards} from "./content/learningPractice";
import type {MasteryRecord} from "./engine";
const record=(topic:string,overrides:Partial<MasteryRecord>={}):MasteryRecord=>({topic,attempts:4,correct:1,confidence:5,lastSeen:"2026-12-01T00:00:00.000Z",dueAt:"2026-12-20T00:00:00.000Z",intervalDays:2,...overrides});
describe("adaptive practice sequencing",()=>{
 const now=new Date("2026-12-30T00:00:00.000Z");
 it("preserves the authored foundation before adapting the remaining queue",()=>{
  const result=buildAdaptivePracticeSequence(practiceCards,[record("beta")],{now,foundationCount:2});
  expect(result.slice(0,2)).toEqual(practiceCards.slice(0,2));
  expect(result).toHaveLength(practiceCards.length);
 });
 it("moves overdue topics ahead of unattempted topics",()=>{
  const result=buildAdaptivePracticeSequence(practiceCards,[record("beta")],{now,foundationCount:0});
  expect(result[0].topic).toBe("beta");
 });
 it("prioritizes weak recent performance even when not yet due",()=>{
  const weak=record("synthesis",{dueAt:"2027-02-01T00:00:00.000Z",attempts:5,correct:0,confidence:3});
  const strong=record("beta",{dueAt:"2027-02-01T00:00:00.000Z",attempts:5,correct:5,confidence:4});
  const result=buildAdaptivePracticeSequence(practiceCards,[strong,weak],{now,foundationCount:0});
  expect(result[0].topic).toBe("synthesis");
 });
 it("does not mutate the authored card or mastery arrays",()=>{
  const cards=[...practiceCards],records=[record("beta")];
  buildAdaptivePracticeSequence(cards,records,{now});
  expect(cards).toEqual(practiceCards);
  expect(records).toHaveLength(1);
 });
 it("keeps every card exactly once and limits avoidable same-domain runs",()=>{
  const result=buildAdaptivePracticeSequence(practiceCards,[record("beta"),record("synthesis"),record("activation")],{now,foundationCount:0});
  expect(result.map(x=>x.id).sort()).toEqual(practiceCards.map(x=>x.id).sort());
  for(let i=2;i<result.length;i++)expect(result.slice(i-2,i+1).every(x=>x.domain===result[i].domain)).toBe(false);
 });
 it("spreads near-duplicate prompts apart when their scheduling priorities are comparable",()=>{\n  const base=practiceCards[0];\n  const similar={...practiceCards[1],id:"near-copy",topic:"near-copy",recallPrompt:base.recallPrompt,transferPrompt:base.transferPrompt};\n  const distinct={...practiceCards[2],id:"distinct",topic:"distinct",recallPrompt:"Explain the regulation of gene expression in a bacterial operon.",transferPrompt:"Predict the response to a promoter mutation under nutrient limitation."};\n  const result=buildAdaptivePracticeSequence([base,similar,distinct],[],{now,foundationCount:0});\n  expect(result[0].id).toBe(base.id);\n  expect(result[1].id).toBe(distinct.id);\n  expect(result[2].id).toBe("near-copy");\n });\n it("validates the diversity window",()=>{\n  expect(()=>buildAdaptivePracticeSequence(practiceCards,[],{diversityWindow:-1})).toThrow();\n  expect(()=>buildAdaptivePracticeSequence(practiceCards,[],{diversityWindow:501})).toThrow();\n });\n it("rejects invalid dates, foundation counts, and duplicate identifiers",()=>{
  expect(()=>buildAdaptivePracticeSequence(practiceCards,[],{now:new Date("invalid")})).toThrow();
  expect(()=>buildAdaptivePracticeSequence(practiceCards,[],{foundationCount:99})).toThrow();
  expect(()=>buildAdaptivePracticeSequence([practiceCards[0],practiceCards[0]],[],{foundationCount:0})).toThrow();
 });
});
