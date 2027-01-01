import {isValidIndependentReasoningReviewBatch} from "./multiRaterReasoningReview";
import {isValidReasoningAdjudicationBatch} from "./reasoningAdjudication";
import {isCumulativeAssessmentAttempt} from "./assessmentHistory";
import {isMasteryAttempt} from "./chapterMastery";
import {isEvidenceEvent} from "./learningEvidenceEngine";
import {isValidScientificProvenanceBatch} from "./scientificProvenance";
import {isValidScientificAuditReviewBatch} from "./scientificAuditReview";
export const BACKUP_SCHEMA="bioacademy-progress-backup";
export const BACKUP_VERSION=1;
export const MAX_BACKUP_BYTES=5*1024*1024;
export type BackupEntry={key:string;value:string};
export type ProgressBackup={schema:typeof BACKUP_SCHEMA;version:1;createdAt:string;entries:BackupEntry[]};
export interface StorageLike{length:number;key(index:number):string|null;getItem(key:string):string|null;setItem(key:string,value:string):void;removeItem(key:string):void;}
const exactKeys=["bioacademy.progress.v1","bioacademy.chapter-learning.v1","bioacademy.chapter-reviews.v1","bioacademy.locale.v1","bioacademy.cumulative-assessments.v1","bioacademy.video-learning.notes.v1","bioacademy.learning-evidence.v1","bioacademy.multi-rater-reviews.v1","bioacademy.reasoning-adjudications.v1","bioacademy.scientific-provenance.v1","bioacademy.scientific-audit-reviews.v1"];
const prefixes=["bioacademy.mastery.v1:","bioacademy.mechanism-map.v1:","bioacademy.protein-quiz.v1:","bioacademy.enzyme-quiz.v1:","bioacademy.socratic-tutor.v1:"];
export function isExportableProgressKey(key:string):boolean{return exactKeys.includes(key)||prefixes.some(prefix=>key.startsWith(prefix)&&key.length>prefix.length);}
export function assertBackupFileSize(size:number):void{if(!Number.isSafeInteger(size)||size<0||size>MAX_BACKUP_BYTES)throw new Error("Backup file is too large or invalid.");}
function validateValue(key:string,value:unknown):boolean{
 if(typeof value!=="string")return false; if(key==="bioacademy.locale.v1")return value==="fa"||value==="en";
 let parsed:unknown;try{parsed=JSON.parse(value);}catch{return false;}
 if(key==="bioacademy.video-learning.notes.v1"){return Array.isArray(parsed)&&parsed.length<=200&&parsed.every(x=>!!x&&typeof x==="object"&&!Array.isArray(x)&&typeof x.id==="string"&&x.id.length>0&&Number.isFinite(x.atMs)&&x.atMs>=0&&typeof x.text==="string"&&x.text.trim().length>0&&x.text.length<=2000&&typeof x.createdAt==="string"&&Number.isFinite(Date.parse(x.createdAt)));}
 if(key==="bioacademy.progress.v1"){if(!parsed||typeof parsed!=="object"||Array.isArray(parsed))return false;const p=parsed as Record<string,unknown>;return Array.isArray(p.completed)&&p.completed.length<=10000&&p.completed.every(x=>typeof x==="string"&&x.length<=300)&&Array.isArray(p.mastery)&&p.mastery.length<=10000&&p.mastery.every(x=>!!x&&typeof x==="object"&&typeof (x as Record<string,unknown>).topic==="string"&&Number.isInteger((x as Record<string,unknown>).attempts)&&Number((x as Record<string,unknown>).attempts)>=0&&Number.isInteger((x as Record<string,unknown>).correct)&&Number((x as Record<string,unknown>).correct)>=0&&Number((x as Record<string,unknown>).correct)<=Number((x as Record<string,unknown>).attempts)&&Number.isInteger((x as Record<string,unknown>).confidence)&&Number((x as Record<string,unknown>).confidence)>=1&&Number((x as Record<string,unknown>).confidence)<=5&&typeof (x as Record<string,unknown>).lastSeen==="string"&&typeof (x as Record<string,unknown>).dueAt==="string"&&Number.isFinite((x as Record<string,unknown>).intervalDays))&&!!p.confidence&&typeof p.confidence==="object"&&!Array.isArray(p.confidence)&&typeof p.updatedAt==="string"&&Number.isFinite(Date.parse(p.updatedAt));}
 if(key==="bioacademy.cumulative-assessments.v1")return Array.isArray(parsed)&&parsed.length<=50&&parsed.every(isCumulativeAssessmentAttempt);
 if(key==="bioacademy.learning-evidence.v1")return Array.isArray(parsed)&&parsed.length<=10000&&parsed.every(isEvidenceEvent);
 if(key==="bioacademy.multi-rater-reviews.v1")return isValidIndependentReasoningReviewBatch(parsed);
 if(key==="bioacademy.reasoning-adjudications.v1")return isValidReasoningAdjudicationBatch(parsed);
 if(key==="bioacademy.scientific-provenance.v1")return isValidScientificProvenanceBatch(parsed);
 if(key==="bioacademy.scientific-audit-reviews.v1")return isValidScientificAuditReviewBatch(parsed);
 if(key==="bioacademy.chapter-learning.v1"){const p=parsed as {completed?:unknown};return !!p&&typeof p==="object"&&Array.isArray(p.completed)&&p.completed.every(x=>typeof x==="string");}
 if(key==="bioacademy.chapter-reviews.v1")return Array.isArray(parsed)&&parsed.every(x=>!!x&&typeof x==="object"&&typeof x.chapterId==="string"&&Number.isInteger(x.lastGrade)&&x.lastGrade>=0&&x.lastGrade<=4&&typeof x.dueAt==="string"&&Number.isFinite(Date.parse(x.dueAt)));
 if(key.startsWith("bioacademy.mastery.v1:"))return Array.isArray(parsed)&&parsed.length<=20&&parsed.every(x=>isMasteryAttempt(x,key.slice("bioacademy.mastery.v1:".length)));
 if(key.startsWith("bioacademy.mechanism-map.v1:")){if(!parsed||typeof parsed!=="object")return false;const map=parsed as Record<string,unknown>;return map.chapterId===key.slice("bioacademy.mechanism-map.v1:".length)&&Array.isArray(map.nodes)&&Array.isArray(map.edges);}
 if(key.startsWith("bioacademy.protein-quiz.v1:")||key.startsWith("bioacademy.enzyme-quiz.v1:"))return Array.isArray(parsed)&&parsed.every(x=>!!x&&typeof x==="object"&&typeof x.chapterId==="string"&&Number.isFinite(x.percent));
 if(key.startsWith("bioacademy.socratic-tutor.v1:")){if(!parsed||typeof parsed!=="object")return false;const p=parsed as Record<string,unknown>,r=p.responses;if(typeof p.updatedAt!=="string"||!Number.isFinite(Date.parse(p.updatedAt))||!r||typeof r!=="object"||Array.isArray(r))return false;const answers=r as Record<string,unknown>;return Object.entries(answers).every(([stage,v])=>["clarify","mechanism","counterfactual","transfer"].includes(stage)&&typeof v==="string"&&v.length<=5000);}
 return false;
}
function assertBackupEntryRelationships(entries:BackupEntry[]):void{
 const sidecar=entries.find(entry=>entry.key==="bioacademy.multi-rater-reviews.v1");
 const adjudicationEntry=entries.find(entry=>entry.key==="bioacademy.reasoning-adjudications.v1");
 const evidenceEntry=entries.find(entry=>entry.key==="bioacademy.learning-evidence.v1");
 const auditReviewEntry=entries.find(entry=>entry.key==="bioacademy.scientific-audit-reviews.v1");
 if(auditReviewEntry){
  const auditReviews=JSON.parse(auditReviewEntry.value) as {linkedClaimId?:string|null;lessonId:string;lessonRevision:string}[];
  const linkedReviews=auditReviews.filter(review=>review.linkedClaimId!=null);
  if(linkedReviews.length){
   const provenanceEntry=entries.find(entry=>entry.key==="bioacademy.scientific-provenance.v1");
   if(!provenanceEntry)throw new Error("Audit reviews linked to provenance claims require the scientific provenance ledger in the same backup.");
   const provenanceBatch=JSON.parse(provenanceEntry.value) as {claims?:{claimId:string;lessonId:string;lessonRevision:string}[]}[];
   const provenance=provenanceBatch[0];
   for(const review of linkedReviews){
    const claim=provenance?.claims?.find(candidate=>candidate.claimId===review.linkedClaimId);
    if(!claim||claim.lessonId!==review.lessonId||claim.lessonRevision!==review.lessonRevision)throw new Error("An audit review's linked provenance claim must match its exact lesson ID and content revision.");
   }
  }
 }
 if(!sidecar&&!adjudicationEntry)return;
 if(!evidenceEntry)throw new Error("Independent review and adjudication records require their original learning evidence in the same backup.");
 const events=JSON.parse(evidenceEntry.value) as {id:string;mode:string;status:string;humanReview?:{reviewerReference:string;reviewedAt:string;rubricId:string;rubricVersion:string;rubricReviewReference:string;ratings:{criterionId:string;maxScore:number;weight:number}[]};sourceIds:string[]}[];
 const reviews=sidecar?JSON.parse(sidecar.value) as {reviewId:string;eventId:string;reviewerReference:string;reviewedAt:string;rubricId:string;rubricVersion:string;rubricReviewReference:string;ratings:{criterionId:string;maxScore:number;weight:number}[]}[]:[];
 for(const review of reviews){
  const event=events.find(candidate=>candidate.id===review.eventId);
  if(!event||event.mode!=="teach_back"||event.status!=="scored"||!event.humanReview||event.humanReview.rubricId!==review.rubricId||event.humanReview.rubricVersion!==review.rubricVersion||event.humanReview.rubricReviewReference!==review.rubricReviewReference||!event.sourceIds.includes("rubric:"+review.rubricId+"@"+review.rubricVersion))throw new Error("An independent review is missing its matching original reviewed evidence event.");
 }
 if(adjudicationEntry){
  if(!sidecar)throw new Error("Adjudication records require the independent review sidecar in the same backup.");
  const adjudications=JSON.parse(adjudicationEntry.value) as {eventId:string;adjudicatorReference:string;rubricId:string;rubricVersion:string;rubricReviewReference:string;comparedReviewRefs:string[];outcome:string;decisions:{criterionId:string;maxScore:number}[]}[];
  for(const decision of adjudications){
   const event=events.find(candidate=>candidate.id===decision.eventId);
   const matchingReviews=reviews.filter(review=>review.eventId===decision.eventId);
   if(!event||event.mode!=="teach_back"||event.status!=="scored"||!event.humanReview
    ||event.humanReview.rubricId!==decision.rubricId||event.humanReview.rubricVersion!==decision.rubricVersion
    ||event.humanReview.rubricReviewReference!==decision.rubricReviewReference
    ||!matchingReviews.length)throw new Error("An adjudication is missing its matching reviewed evidence and independent reviews.");
   const expectedRefs=["original:"+event.humanReview.reviewerReference,...matchingReviews.map(review=>"sidecar:"+review.reviewId)].sort();
   if(JSON.stringify(expectedRefs)!==JSON.stringify(decision.comparedReviewRefs)
    ||[event.humanReview.reviewerReference,...matchingReviews.map(review=>review.reviewerReference)].some(reviewer=>reviewer.trim().toLocaleLowerCase("en-US")===decision.adjudicatorReference.trim().toLocaleLowerCase("en-US")))throw new Error("An adjudication's compared-review references or adjudicator identity do not match its source reviews.");
   if(decision.outcome==="resolved"&&(decision.decisions.length!==event.humanReview.ratings.length
    ||!event.humanReview.ratings.every(rating=>decision.decisions.some(candidate=>candidate.criterionId===rating.criterionId&&candidate.maxScore===rating.maxScore))))throw new Error("A resolved adjudication must match every original rubric criterion.");
  }
 }
}

export type ProgressBackupInspection={
 totalStorageKeys:number;
 recognizedKeys:number;
 includedKeys:string[];
 omittedInvalidKeys:string[];
 excludedKeyCount:number;
 relationshipError:string|null;
};
export type ProgressBackupRestorePlan={
 totalEntries:number;
 addedKeys:string[];
 overwrittenKeys:string[];
 preservedExportableKeys:string[];
};
/** Reports backup coverage without exposing stored values or changing browser storage. */
export function inspectProgressBackupSource(store:StorageLike):ProgressBackupInspection{
 const includedKeys:string[]=[],omittedInvalidKeys:string[]=[];
 const entries:BackupEntry[]=[];
 let totalStorageKeys=0,recognizedKeys=0;
 for(let i=0;i<store.length;i++){
  const key=store.key(i);if(!key)continue;totalStorageKeys++;
  if(!isExportableProgressKey(key))continue;
  recognizedKeys++;
  const value=store.getItem(key);
  if(value===null)continue;
  if(!validateValue(key,value)){omittedInvalidKeys.push(key);continue;}
  includedKeys.push(key);entries.push({key,value});
 }
 let relationshipError:string|null=null;
 try{assertBackupEntryRelationships(entries);}catch(error){relationshipError=error instanceof Error?error.message:"Backup records have inconsistent relationships.";}
 return{totalStorageKeys,recognizedKeys,includedKeys:includedKeys.sort(),omittedInvalidKeys:omittedInvalidKeys.sort(),excludedKeyCount:totalStorageKeys-recognizedKeys,relationshipError};
}
/** Restore is deliberately merge-only: absent backup keys are preserved, never deleted. */
export function createProgressBackupRestorePlan(store:StorageLike,backup:ProgressBackup):ProgressBackupRestorePlan{
 const parsed=parseProgressBackup(serializeProgressBackup(backup));
 const addedKeys:string[]=[],overwrittenKeys:string[]=[];
 const incoming=new Set(parsed.entries.map(entry=>entry.key));
 for(const entry of parsed.entries){
  if(store.getItem(entry.key)===null)addedKeys.push(entry.key);
  else overwrittenKeys.push(entry.key);
 }
 const preservedExportableKeys:string[]=[];
 for(let i=0;i<store.length;i++){
  const key=store.key(i);
  if(key&&isExportableProgressKey(key)&&!incoming.has(key))preservedExportableKeys.push(key);
 }
 return{totalEntries:parsed.entries.length,addedKeys:addedKeys.sort(),overwrittenKeys:overwrittenKeys.sort(),preservedExportableKeys:preservedExportableKeys.sort()};
}

export function createProgressBackup(store:StorageLike,now=new Date()):ProgressBackup{if(Number.isNaN(now.getTime()))throw new Error("Backup date is invalid.");const entries:BackupEntry[]=[];for(let i=0;i<store.length;i++){const key=store.key(i);if(!key||!isExportableProgressKey(key))continue;const value=store.getItem(key);if((key==="bioacademy.multi-rater-reviews.v1"||key==="bioacademy.reasoning-adjudications.v1")&&value!==null&&!validateValue(key,value))throw new Error("Independent review or adjudication data is invalid; backup was not created.");if(value!==null&&validateValue(key,value))entries.push({key,value});}assertBackupEntryRelationships(entries);return{schema:BACKUP_SCHEMA,version:BACKUP_VERSION,createdAt:now.toISOString(),entries:entries.sort((a,b)=>a.key.localeCompare(b.key))};}
export function serializeProgressBackup(backup:ProgressBackup):string{const raw=JSON.stringify(backup,null,2);assertBackupFileSize(new TextEncoder().encode(raw).byteLength);return raw;}
export function parseProgressBackup(raw:string):ProgressBackup{if(typeof raw!=="string")throw new Error("Backup file is too large or invalid.");assertBackupFileSize(new TextEncoder().encode(raw).byteLength);let value:unknown;try{value=JSON.parse(raw);}catch{throw new Error("Backup file is not valid JSON.");}if(!value||typeof value!=="object")throw new Error("Backup structure is invalid.");const b=value as Record<string,unknown>;if(b.schema!==BACKUP_SCHEMA||b.version!==BACKUP_VERSION||typeof b.createdAt!=="string"||!Number.isFinite(Date.parse(b.createdAt))||!Array.isArray(b.entries))throw new Error("Unsupported backup format or version.");const seen=new Set<string>(),entries:BackupEntry[]=[];for(const rawEntry of b.entries){if(!rawEntry||typeof rawEntry!=="object")throw new Error("Backup contains an invalid entry.");const e=rawEntry as Record<string,unknown>;if(typeof e.key!=="string"||!isExportableProgressKey(e.key)||seen.has(e.key)||!validateValue(e.key,e.value))throw new Error("Backup contains an unknown, duplicate, or invalid progress record.");seen.add(e.key);entries.push({key:e.key,value:e.value as string});}assertBackupEntryRelationships(entries);return{schema:BACKUP_SCHEMA,version:BACKUP_VERSION,createdAt:b.createdAt,entries};}
export type ProgressBackupRestoreResult={
 restored:number;
 added:number;
 overwritten:number;
 verifiedKeys:string[];
 postRestoreInspection:ProgressBackupInspection;
};
/** Applies a validated merge and returns a value-free verification report. */
export function restoreProgressBackup(store:StorageLike,backup:ProgressBackup):ProgressBackupRestoreResult{
 const parsed=parseProgressBackup(serializeProgressBackup(backup));
 const before=new Map<string,string|null>();
 let added=0,overwritten=0;
 for(const entry of parsed.entries){
  const current=store.getItem(entry.key);
  before.set(entry.key,current);
  if(current===null)added++;else overwritten++;
 }
 const verifiedKeys:string[]=[];
 try{
  for(const entry of parsed.entries){
   store.setItem(entry.key,entry.value);
   if(store.getItem(entry.key)!==entry.value)throw new Error("Storage read-back verification failed.");
   verifiedKeys.push(entry.key);
  }
 }catch{
  for(const entry of [...parsed.entries].reverse()){
   const old=before.get(entry.key);
   try{if(old===null)store.removeItem(entry.key);else if(old!==undefined)store.setItem(entry.key,old);}catch{}
  }
  throw new Error("Restore failed; previous values were rolled back where browser storage allowed.");
 }
 const postRestoreInspection=inspectProgressBackupSource(store);
 if(postRestoreInspection.relationshipError)throw new Error("Restore completed but the post-restore relationship audit failed.");
 return{restored:parsed.entries.length,added,overwritten,verifiedKeys,postRestoreInspection};
}
