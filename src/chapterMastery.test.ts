import {describe,it,expect} from "vitest";
import {appendMasteryAttempt,emptyMasteryScores,evaluateChapterMastery,masteryHistoryKey,masteryTrend,remediationForAttempt,type MasteryScores} from "./chapterMastery";
const answer="The process begins with a regulated input, changes the pathway state, and produces a measurable output through linked causal steps.";
const high:MasteryScores={accuracy:4,causal:4,mechanism:4,transfer:4,explanation:4};
const memory=()=>{const data=new Map<string,string>();return {getItem:(k:string)=>data.get(k)||null,setItem:(k:string,v:string)=>data.set(k,v)}};
describe("chapter mastery evidence and remediation",()=>{
 it("computes weighted score and keeps high performance provisional",()=>{const a=evaluateChapterMastery("c1",answer,high,4,new Date("2026-01-01"));expect(a.score).toBe(100);expect(a.status).toBe("provisional");});
 it("flags accuracy and mechanism gaps independently",()=>{const a=evaluateChapterMastery("c1",answer,{...high,accuracy:1,mechanism:0},3);expect(a.misconceptions).toContain("accuracy-gap");expect(a.misconceptions).toContain("sequence-gap");});
 it("detects overconfidence when evidence is weak",()=>{const a=evaluateChapterMastery("c1",answer,{accuracy:1,causal:1,mechanism:1,transfer:1,explanation:1},5);expect(a.misconceptions).toContain("confidence-overreach");expect(a.status).toBe("repair");});
 it("routes a moderate transfer gap to a developing state",()=>{const a=evaluateChapterMastery("c1",answer,{...high,transfer:2},4);expect(a.status).toBe("developing");expect(a.misconceptions).toContain("transfer-gap");});
 it("rejects too-short answers",()=>expect(()=>evaluateChapterMastery("c1","too short",high,3)).toThrow());
 it("rejects invalid rubric scores",()=>expect(()=>evaluateChapterMastery("c1",answer,{...high,causal:5},3)).toThrow());
 it("rejects invalid confidence",()=>expect(()=>evaluateChapterMastery("c1",answer,high,0)).toThrow());
 it("provides targeted repairs for weak dimensions",()=>{const a=evaluateChapterMastery("c1",answer,{...high,causal:1,transfer:2},4);const r=remediationForAttempt(a);expect(r.repairs.map(x=>x.dimension)).toContain("causal");expect(r.repairs.map(x=>x.dimension)).toContain("transfer");});
 it("stores bounded per-chapter history",()=>{const store=memory();for(let i=0;i<23;i++)appendMasteryAttempt(store,evaluateChapterMastery("c1",answer,high,3,new Date(2026,0,i+1)));expect(JSON.parse(store.getItem(masteryHistoryKey("c1"))||"[]")).toHaveLength(20);});
 it("detects improving, declining and stable trends",()=>{const a=evaluateChapterMastery("c1",answer,high,3);expect(masteryTrend([{...a,score:40},{...a,score:60}])).toBe("improving");expect(masteryTrend([{...a,score:80},{...a,score:60}])).toBe("declining");expect(masteryTrend([{...a,score:60},{...a,score:62}])).toBe("stable");});
 it("returns insufficient data for one attempt",()=>expect(masteryTrend([evaluateChapterMastery("c1",answer,high,3)])).toBe("insufficient-data"));
 it("exposes the five core dimensions",()=>expect(Object.keys(emptyMasteryScores())).toHaveLength(5));
});
