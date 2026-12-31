import {describe,it,expect} from "vitest";
import {buildInterleavedSet,buildAdaptiveInterleavedSet,gradeInterleavedSet,cumulativeLessonPacks} from "./cumulativeRetrieval";
import {adaptiveFocusChapters,adaptiveFocusQuestions,assessmentTrend,createCumulativeAssessmentAttempt,readCumulativeAssessmentHistory,saveCumulativeAssessmentAttempt} from "../assessmentHistory";
import type {AssessmentStorage} from "../assessmentHistory";
function store():AssessmentStorage&{data:Record<string,string>}{const data:Record<string,string>={};return {data,getItem:k=>data[k]??null,setItem:(k,v)=>{data[k]=v;}};}
describe("cumulative interleaved retrieval",()=>{
 it("interleaves all 28 authored Lehninger chapters",()=>{const set=buildInterleavedSet();expect(set).toHaveLength(56);expect(new Set(set.map(x=>x.chapterId)).size).toBe(28);for(let chapter=1;chapter<=28;chapter++)expect(set.some(x=>x.chapterId==="lehninger-"+String(chapter).padStart(2,"0"))).toBe(true);});
 it("includes the previously omitted protein-function and enzyme lesson questions bilingually",()=>{const set=buildInterleavedSet();for(const chapterId of ["lehninger-03","lehninger-04","lehninger-05","lehninger-06"]){const questions=set.filter(x=>x.chapterId===chapterId);expect(questions).toHaveLength(2);for(const item of questions){expect(item.question.promptFa.length).toBeGreaterThan(0);expect(item.question.promptEn.length).toBeGreaterThan(0);expect(item.question.optionsFa).toHaveLength(4);expect(item.question.optionsEn).toHaveLength(4);expect(item.question.feedbackEn.length).toBeGreaterThan(0);}}});
 it("rotates question selection reproducibly without duplicate IDs",()=>{const a=buildInterleavedSet(1),b=buildInterleavedSet(1),c=buildInterleavedSet(2);expect(a.map(x=>x.id)).toEqual(b.map(x=>x.id));expect(a.map(x=>x.id)).not.toEqual(c.map(x=>x.id));expect(new Set(a.map(x=>x.id)).size).toBe(a.length);});
 it("grades total and chapter-level performance",()=>{const set=buildInterleavedSet();const answers=Object.fromEntries(set.map((x,i)=>[x.id,i%2===0?x.question.answer:(x.question.answer+1)%x.question.optionsFa.length]));const result=gradeInterleavedSet(set,answers);expect(result.total).toBe(56);expect(result.byChapter).toHaveLength(28);});
 it("rejects duplicate, empty, missing, and unknown answers",()=>{expect(()=>buildInterleavedSet(-1)).toThrow();expect(()=>buildInterleavedSet(0,5)).toThrow();expect(()=>gradeInterleavedSet([],{})).toThrow();const set=buildInterleavedSet();expect(()=>gradeInterleavedSet([set[0],set[0]],{})).toThrow();expect(()=>gradeInterleavedSet(set,{})).toThrow();expect(()=>gradeInterleavedSet(set,{unknown:1})).toThrow();});
 it("adds a bounded number of focused questions without duplicates",()=>{const base=buildInterleavedSet(),focused=buildAdaptiveInterleavedSet({focusChapterIds:[base[0].chapterId],extraFocusedQuestions:1});expect(focused.length).toBeGreaterThanOrEqual(base.length);expect(new Set(focused.map(x=>x.id)).size).toBe(focused.length);expect(focused.filter(x=>x.chapterId===base[0].chapterId).length).toBeGreaterThan(base.filter(x=>x.chapterId===base[0].chapterId).length);});
 it("reserves the highest-priority missed question when several belong to one chapter",()=>{
  const pack=cumulativeLessonPacks.find(item=>item.questions.length>=4)!;
  const preferred=[pack.questions[3],pack.questions[2]];
  const set=buildAdaptiveInterleavedSet({seed:0,perChapter:1,focusQuestionIds:preferred.map(question=>pack.chapterId+":"+question.id)});
  expect(set.find(item=>item.chapterId===pack.chapterId)?.id).toBe(pack.chapterId+":"+preferred[0].id);
 });
 it("never repeats a question when a chapter has fewer questions than requested",()=>{const set=buildAdaptiveInterleavedSet({perChapter:4,extraFocusedQuestions:2,focusChapterIds:["lehninger-07"]});expect(new Set(set.map(x=>x.id)).size).toBe(set.length);});
 it("rejects invalid adaptive parameters",()=>{expect(()=>buildAdaptiveInterleavedSet({extraFocusedQuestions:3})).toThrow();});
});
describe("cumulative assessment history",()=>{
 it("persists valid attempt summaries and bounds history",()=>{const s=store(),items=buildInterleavedSet(),answers=Object.fromEntries(items.map(x=>[x.id,x.question.answer])),result=gradeInterleavedSet(items,answers);for(let i=0;i<55;i++){const a=createCumulativeAssessmentAttempt(items,result,i,Object.fromEntries(items.map(x=>[x.id,x.question.answer])),new Date(1000+i));expect(saveCumulativeAssessmentAttempt(s,a)).toBe(true);}expect(readCumulativeAssessmentHistory(s)).toHaveLength(50);});
 it("rejects invalid records and ignores malformed storage",()=>{const s=store();s.data["bioacademy.cumulative-assessments.v1"]="not-json";expect(readCumulativeAssessmentHistory(s)).toEqual([]);expect(saveCumulativeAssessmentAttempt(s,{bad:true} as never)).toBe(false);});
 it("stores per-question correctness without retaining the learner's selected option or answer text",()=>{
  const items=buildInterleavedSet(3,1),answers=Object.fromEntries(items.map((x,i)=>[x.id,i%2===0?x.question.answer:(x.question.answer+1)%x.question.optionsFa.length]));
  const result=gradeInterleavedSet(items,answers),attempt=createCumulativeAssessmentAttempt(items,result,3,answers,new Date(3000));
  expect(attempt.questionOutcomes).toHaveLength(items.length);
  expect(attempt.questionOutcomes?.every(x=>typeof x.correct==="boolean"&&x.questionId.includes(x.chapterId+":"))).toBe(true);
  expect(attempt.questionOutcomes?.filter(x=>!x.correct).map(x=>x.questionId).sort()).toEqual([...attempt.missedQuestionIds].sort());
  expect(JSON.stringify(attempt)).not.toContain("selectedOption");
  expect(JSON.stringify(attempt)).not.toContain("answerText");
 });
 it("rejects inconsistent question-level outcome records while accepting legacy records",()=>{
  const items=buildInterleavedSet(2,1),answers=Object.fromEntries(items.map(x=>[x.id,x.question.answer])),result=gradeInterleavedSet(items,answers);
  const attempt=createCumulativeAssessmentAttempt(items,result,2,answers,new Date(4000));
  const {questionOutcomes: _outcomes,...legacy}=attempt;
  expect(readCumulativeAssessmentHistory({...store(),getItem:key=>key==="bioacademy.cumulative-assessments.v1"?JSON.stringify([legacy]):null})).toHaveLength(1);
  const invalid={...attempt,questionOutcomes:attempt.questionOutcomes?.map((x,i)=>i===0?{...x,correct:false}:x)};
  expect(readCumulativeAssessmentHistory({...store(),getItem:key=>key==="bioacademy.cumulative-assessments.v1"?JSON.stringify([invalid]):null})).toHaveLength(0);
 });
 it("rejects question outcomes assigned to the wrong chapter or chapter totals",()=>{
  const items=buildInterleavedSet(0,1),answers=Object.fromEntries(items.map(x=>[x.id,x.question.answer])),result=gradeInterleavedSet(items,answers),attempt=createCumulativeAssessmentAttempt(items,result,0,answers,new Date(5000));
  const first=attempt.questionOutcomes![0];
  const badPrefix={...attempt,questionOutcomes:attempt.questionOutcomes!.map((q,index)=>index===0?{...q,questionId:"lehninger-99:"+q.questionId.split(":").slice(1).join(":")}:q)};
  expect(readCumulativeAssessmentHistory({...store(),getItem:key=>key==="bioacademy.cumulative-assessments.v1"?JSON.stringify([badPrefix]):null})).toHaveLength(0);
  const otherChapter=items.find(item=>item.chapterId!==first.chapterId)!.chapterId;
  const reassigned={...attempt,questionOutcomes:attempt.questionOutcomes!.map((q,index)=>index===0?{...q,chapterId:otherChapter,questionId:otherChapter+":"+q.questionId.split(":").slice(1).join(":")}:q)};
  expect(readCumulativeAssessmentHistory({...store(),getItem:key=>key==="bioacademy.cumulative-assessments.v1"?JSON.stringify([reassigned]):null})).toHaveLength(0);
 });
 it("does not append the same attempt twice",()=>{const s=store(),items=buildInterleavedSet(),result=gradeInterleavedSet(items,Object.fromEntries(items.map(x=>[x.id,x.question.answer]))),a=createCumulativeAssessmentAttempt(items,result,1,Object.fromEntries(items.map(x=>[x.id,x.question.answer])),new Date(1000));saveCumulativeAssessmentAttempt(s,a);saveCumulativeAssessmentAttempt(s,a);expect(readCumulativeAssessmentHistory(s)).toHaveLength(1);});
 it("ranks recurring weak chapters by recency-weighted misses",()=>{const items=buildInterleavedSet(),bad=gradeInterleavedSet(items,Object.fromEntries(items.map(x=>[x.id,(x.question.answer+1)%x.question.optionsFa.length]))),good=gradeInterleavedSet(items,Object.fromEntries(items.map(x=>[x.id,x.question.answer])));const a=createCumulativeAssessmentAttempt(items,bad,0,Object.fromEntries(items.map(x=>[x.id,(x.question.answer+1)%x.question.optionsFa.length])),new Date(1000)),b=createCumulativeAssessmentAttempt(items,good,1,Object.fromEntries(items.map(x=>[x.id,x.question.answer])),new Date(2000));expect(adaptiveFocusChapters([a,b])).toContain(items[0].chapterId);});
 it("ranks recurring question-level misses and cools down after a correct retrieval",()=>{
  const items=buildInterleavedSet(0,1),target=items[0],badAnswers=Object.fromEntries(items.map(x=>[x.id,x.id===target.id?(x.question.answer+1)%x.question.optionsFa.length:x.question.answer])),goodAnswers=Object.fromEntries(items.map(x=>[x.id,x.question.answer]));
  const bad=createCumulativeAssessmentAttempt(items,gradeInterleavedSet(items,badAnswers),1,badAnswers,new Date(1000));
  const recovered=createCumulativeAssessmentAttempt(items,gradeInterleavedSet(items,goodAnswers),2,goodAnswers,new Date(2000));
  expect(adaptiveFocusQuestions([bad])).toContain(target.id);
  expect(adaptiveFocusQuestions([bad,bad])).toContain(target.id);
  expect(adaptiveFocusQuestions([bad,recovered])).not.toContain(target.id);
 });
 it("prioritizes recent repeated question misses and enforces a bounded focus list",()=>{
  const items=buildInterleavedSet(0,1),older=items[0],recent=items[1];
  const make=(target:typeof older,seed:number,time:number)=>{
   const answers=Object.fromEntries(items.map(item=>[item.id,item.id===target.id?(item.question.answer+1)%item.question.optionsFa.length:item.question.answer]));
   const result=gradeInterleavedSet(items,answers);
   return createCumulativeAssessmentAttempt(items,result,seed,answers,new Date(time));
  };
  const history=[make(older,1,1000),make(recent,2,2000),make(recent,3,3000)];
  expect(adaptiveFocusQuestions(history)[0]).toBe(recent.id);
  expect(adaptiveFocusQuestions(history,5,1)).toHaveLength(1);
  expect(adaptiveFocusQuestions([])).toEqual([]);
  expect(()=>adaptiveFocusQuestions(history,0)).toThrow();
  expect(()=>adaptiveFocusQuestions(history,5,0)).toThrow();
 });
 it("reserves a slot for a prioritized missed question without duplicating a question",()=>{
  const target=buildInterleavedSet(0,1)[0].id;
  const next=buildAdaptiveInterleavedSet({seed:1,perChapter:1,focusQuestionIds:[target]});
  expect(next.some(item=>item.id===target)).toBe(true);
  expect(new Set(next.map(item=>item.id)).size).toBe(next.length);
  expect(next).toHaveLength(28);
 });
 it("honors the highest-ranked focused question when several misses share a chapter",()=>{
  const sameChapter=buildInterleavedSet(0,2).filter(item=>item.chapterId===buildInterleavedSet(0,2)[0].chapterId);
  expect(sameChapter).toHaveLength(2);
  const prioritized=sameChapter[1].id,lowerPriority=sameChapter[0].id;
  const next=buildAdaptiveInterleavedSet({seed:0,perChapter:1,focusQuestionIds:[prioritized,lowerPriority]});
  expect(next.some(item=>item.id===prioritized)).toBe(true);
  expect(next.some(item=>item.id===lowerPriority)).toBe(false);
 });
 it("reports trend only when at least two attempts exist",()=>{const items=buildInterleavedSet(),good=gradeInterleavedSet(items,Object.fromEntries(items.map(x=>[x.id,x.question.answer]))),a=createCumulativeAssessmentAttempt(items,good,0,Object.fromEntries(items.map(x=>[x.id,x.question.answer])),new Date(1000));expect(assessmentTrend([])).toBe("insufficient-data");expect(assessmentTrend([a,a])).toBe("stable");});
 it("validates attempt timestamps and chapter score bounds",()=>{const s=store(),items=buildInterleavedSet(),result=gradeInterleavedSet(items,Object.fromEntries(items.map(x=>[x.id,x.question.answer]))),a=createCumulativeAssessmentAttempt(items,result,0,Object.fromEntries(items.map(x=>[x.id,x.question.answer])),new Date(1000));expect(saveCumulativeAssessmentAttempt(s,{...a,percent:101})).toBe(false);});
 it("stores exact missed question IDs and consistent chapter totals",()=>{const items=buildInterleavedSet(),answers=Object.fromEntries(items.map((x,i)=>[x.id,i===0?(x.question.answer+1)%x.question.optionsFa.length:x.question.answer])),result=gradeInterleavedSet(items,answers),attempt=createCumulativeAssessmentAttempt(items,result,4,answers,new Date(4000));expect(attempt.missedQuestionIds).toEqual([items[0].id]);expect(attempt.correct+attempt.missedQuestionIds.length).toBe(attempt.total);});
 it("distinguishes improving and declining adjacent attempt scores",()=>{const items=buildInterleavedSet(),result=gradeInterleavedSet(items,Object.fromEntries(items.map(x=>[x.id,x.question.answer]))),attempt=createCumulativeAssessmentAttempt(items,result,0,Object.fromEntries(items.map(x=>[x.id,x.question.answer])),new Date(1000));expect(assessmentTrend([{...attempt,percent:40},{...attempt,percent:50}])).toBe("improving");expect(assessmentTrend([{...attempt,percent:80},{...attempt,percent:70}])).toBe("declining");});

});
