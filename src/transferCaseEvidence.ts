import {isEvidenceEvent,type EvidenceEvent} from "./learningEvidenceEngine";
import {appendLearningEvidenceBatch,type EvidenceStorage} from "./learningEvidenceStore";
type TransferQuestion={id:string;topic:string;promptFa:string;promptEn:string;choicesFa:readonly string[];choicesEn:readonly string[];answer:number;whyFa:string;whyEn:string};
type TransferCase={id:string;noticeFa:string;noticeEn:string;contextFa:string;contextEn:string;columnsFa:readonly string[];columnsEn:readonly string[];rows:ReadonlyArray<ReadonlyArray<string|number>>;questions:readonly TransferQuestion[]};
type Answer={questionId:string;selectedIndex:number};
function hash(value:unknown):string{const s=JSON.stringify(value);let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return "fnv1a-"+(h>>>0).toString(16).padStart(8,"0");}

/** Reject malformed authored material before it can create apparently valid learning evidence. */
export function validateTransferCaseDefinition(study:TransferCase):void{
 const required=[study.id,study.noticeFa,study.noticeEn,study.contextFa,study.contextEn];
 if(required.some(value=>typeof value!=="string"||!value.trim()))throw new Error("Transfer case identity, disclosures, and context are required.");
 if(!study.noticeEn.toLowerCase().includes("synthetic")||!study.noticeFa.includes("ساختگی"))throw new Error("Transfer case must disclose synthetic data in both languages.");
 if(!study.columnsFa.length||study.columnsFa.length!==study.columnsEn.length||study.rows.length===0)throw new Error("Transfer case table must have matching bilingual columns and at least one row.");
 if([...study.columnsFa,...study.columnsEn].some(value=>!value.trim())||study.rows.some(row=>row.length!==study.columnsEn.length||row.some(value=>typeof value==="string"&&!value.trim()||typeof value==="number"&&!Number.isFinite(value))))throw new Error("Transfer case table contains invalid cells or mismatched columns.");
 if(!study.questions.length)throw new Error("Transfer case must contain at least one authored question.");
 const ids=new Set<string>();
 for(const q of study.questions){
  if(!q.id.trim()||ids.has(q.id))throw new Error("Transfer question IDs must be non-empty and unique.");
  ids.add(q.id);
  if(!q.topic.trim()||!q.promptFa.trim()||!q.promptEn.trim()||!q.whyFa.trim()||!q.whyEn.trim())throw new Error("Transfer questions require bilingual prompts, topics, and rationales.");
  if(q.choicesFa.length<2||q.choicesFa.length!==q.choicesEn.length||q.choicesFa.some(x=>!x.trim())||q.choicesEn.some(x=>!x.trim()))throw new Error("Transfer questions require matching, non-empty bilingual choices.");
  if(!Number.isInteger(q.answer)||q.answer<0||q.answer>=q.choicesEn.length)throw new Error("Transfer question answer key is outside the authored choice range.");
 }
}

/** Narrow transfer evidence: authored, scored items apply a previously taught mechanism in a different biological system. */
export function buildTransferCaseEvidence(study:TransferCase,answers:Answer[],sessionId:string,occurredAt:string):{events:EvidenceEvent[];skippedQuestionIds:string[]}{
 if(!sessionId.trim()||!Number.isFinite(Date.parse(occurredAt)))throw new Error("A valid session ID and timestamp are required.");
 validateTransferCaseDefinition(study);
 const lessonRevision=hash({id:study.id,noticeFa:study.noticeFa,noticeEn:study.noticeEn,contextFa:study.contextFa,contextEn:study.contextEn,columnsFa:study.columnsFa,columnsEn:study.columnsEn,rows:study.rows});
 const questions=new Map(study.questions.map(q=>[study.id+":"+q.id,q]));
 const events:EvidenceEvent[]=[],skippedQuestionIds:string[]=[],seen=new Set<string>();
 for(const answer of answers){const q=questions.get(answer.questionId);if(!q||seen.has(answer.questionId)||!Number.isInteger(answer.selectedIndex)||answer.selectedIndex<0||answer.selectedIndex>=q.choicesEn.length){skippedQuestionIds.push(answer.questionId);continue;}seen.add(answer.questionId);
 const event:EvidenceEvent={schemaVersion:1,id:sessionId+":"+answer.questionId,lessonId:study.id,lessonRevision,itemId:answer.questionId,itemRevision:hash(q),dimension:"transfer",mode:"transfer_case",sessionId,occurredAt,status:"scored",score:answer.selectedIndex===q.answer?1:0,transfer:true,sourceIds:["synthetic:"+study.id+"#dataset","synthetic:"+study.id+"#transfer-rationale:"+q.id]};
 if(isEvidenceEvent(event))events.push(event);else skippedQuestionIds.push(answer.questionId);
 }
 return{events,skippedQuestionIds};
}
export function persistTransferCaseEvidence(store:EvidenceStorage,study:TransferCase,answers:Answer[],sessionId:string,occurredAt:string){const result=buildTransferCaseEvidence(study,answers,sessionId,occurredAt);if(result.events.length)appendLearningEvidenceBatch(store,result.events);return result;}
