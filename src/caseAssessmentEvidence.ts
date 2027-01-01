import { isEvidenceEvent, type EvidenceEvent, type EvidenceDimension, type EvidenceMode } from "./learningEvidenceEngine";
import { appendLearningEvidenceBatch, type EvidenceStorage } from "./learningEvidenceStore";
type CaseQuestion = { id:string; topic:string; promptFa:string; promptEn:string; choicesFa:string[]; choicesEn:string[]; answer:number; whyFa:string; whyEn:string; evidenceDimension:string; evidenceMode:string };
type SyntheticCase = { id:string; noticeFa:string; noticeEn:string; contextFa:string; contextEn:string; columnsFa:string[]; columnsEn:string[]; rows:Array<Array<string|number>>; questions:CaseQuestion[] };
export type CaseAnswer = { questionId:string; selectedIndex:number };
export type CaseEvidenceResult = { events:EvidenceEvent[]; skippedQuestionIds:string[] };
function fingerprint(value:unknown):string { const input=JSON.stringify(value); let hash=2166136261; for(let i=0;i<input.length;i++){hash^=input.charCodeAt(i);hash=Math.imul(hash,16777619);} return "fnv1a-"+(hash>>>0).toString(16).padStart(8,"0"); }
const EXPECTED_MODE:Record<EvidenceDimension,EvidenceMode>={retrieval:"recall",causal:"mechanism_map",mechanism:"mechanism_map",quantitative:"numeric",data_interpretation:"data_case",transfer:"transfer_case",calibration:"teach_back"};
const DIMENSIONS:EvidenceDimension[]=["retrieval","causal","mechanism","quantitative","data_interpretation","transfer","calibration"];
const MODES:EvidenceMode[]=["recall","single_choice","numeric","mechanism_map","data_case","transfer_case","teach_back"];
/** Authored case questions create evidence only for their explicitly declared elicitation dimension and mode. */
export function buildSyntheticCaseEvidence(cases:SyntheticCase[],answers:CaseAnswer[],sessionId:string,occurredAt:string):CaseEvidenceResult {
 if(!sessionId.trim()||!Number.isFinite(Date.parse(occurredAt))) throw new Error("A valid session ID and timestamp are required.");
 const byQuestion=new Map<string,{study:SyntheticCase;question:CaseQuestion}>();
 for(const study of cases) for(const question of study.questions) byQuestion.set(study.id+":"+question.id,{study,question});
 const events:EvidenceEvent[]=[],skippedQuestionIds:string[]=[],seen=new Set<string>();
 for(const answer of answers){
  const authored=byQuestion.get(answer.questionId);
  if(!authored||seen.has(answer.questionId)||!Number.isInteger(answer.selectedIndex)||answer.selectedIndex<0||answer.selectedIndex>=authored.question.choicesEn.length||authored.question.choicesEn.length!==authored.question.choicesFa.length||!authored.study.noticeEn.toLowerCase().includes("synthetic")||!authored.study.noticeFa.includes("ساختگی")||!DIMENSIONS.includes(authored.question.evidenceDimension as EvidenceDimension)||!MODES.includes(authored.question.evidenceMode as EvidenceMode)||EXPECTED_MODE[authored.question.evidenceDimension as EvidenceDimension]!==authored.question.evidenceMode){skippedQuestionIds.push(answer.questionId);continue;}
  seen.add(answer.questionId);
  const {study,question}=authored;
  const event:EvidenceEvent={schemaVersion:1,id:sessionId+":"+answer.questionId,lessonId:study.id,lessonRevision:fingerprint({noticeFa:study.noticeFa,noticeEn:study.noticeEn,contextFa:study.contextFa,contextEn:study.contextEn,columnsFa:study.columnsFa,columnsEn:study.columnsEn,rows:study.rows}),itemId:answer.questionId,itemRevision:fingerprint(question),dimension:question.evidenceDimension as EvidenceDimension,mode:question.evidenceMode as EvidenceMode,sessionId,occurredAt,status:"scored",score:answer.selectedIndex===question.answer?1:0,transfer:question.evidenceDimension==="transfer",sourceIds:["synthetic:"+study.id+"#dataset","synthetic:"+study.id+"#"+question.id]};
  if(isEvidenceEvent(event))events.push(event);else skippedQuestionIds.push(answer.questionId);
 }
 return {events,skippedQuestionIds};
}
export function persistSyntheticCaseEvidence(store:EvidenceStorage,cases:SyntheticCase[],answers:CaseAnswer[],sessionId:string,occurredAt:string):CaseEvidenceResult {
 const result=buildSyntheticCaseEvidence(cases,answers,sessionId,occurredAt);if(result.events.length)appendLearningEvidenceBatch(store,result.events);return result;
}
