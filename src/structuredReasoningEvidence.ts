import {isEvidenceEvent,type EvidenceEvent,type HumanReviewEvidence} from "./learningEvidenceEngine";
import {appendLearningEvidence,type EvidenceStorage,replaceUnscoredReasoningEvidence} from "./learningEvidenceStore";

export type ReasoningCriterion={id:string;weight:number;maxScore:number;labelFa:string;labelEn:string};
export type ReasoningRubric={id:string;version:string;reviewState:"draft"|"reviewed";reviewReference?:string;criteria:readonly ReasoningCriterion[]};
export type ReasoningPrompt={lessonId:string;lessonRevision:string;itemId:string;itemRevision:string;dimension:"causal"|"mechanism"|"quantitative"|"data_interpretation"|"transfer";promptSourceId:string};
export type HumanCriterionRating={criterionId:string;score:number;feedbackReference?:string};
export type ReasoningReview={reviewerReference:string;reviewedAt:string;ratings:HumanCriterionRating[]};
function validateRubric(rubric:ReasoningRubric):void{
 if(!rubric.id.trim()||!rubric.version.trim()||rubric.reviewState!=="reviewed"||!rubric.reviewReference?.trim())throw new Error("A versioned, reviewed rubric with a review reference is required.");
 if(!Array.isArray(rubric.criteria)||!rubric.criteria.length)throw new Error("A reasoning rubric must contain criteria.");
 const ids=new Set<string>();
 for(const c of rubric.criteria){if(!c.id.trim()||ids.has(c.id)||!c.labelFa.trim()||!c.labelEn.trim()||!Number.isFinite(c.weight)||c.weight<=0||!Number.isFinite(c.maxScore)||c.maxScore<=0)throw new Error("Rubric criteria must have unique IDs, bilingual labels, and positive finite weights and score ranges.");ids.add(c.id);}
}
function validatePrompt(prompt:ReasoningPrompt):void{
 if([prompt.lessonId,prompt.lessonRevision,prompt.itemId,prompt.itemRevision,prompt.promptSourceId].some(x=>typeof x!=="string"||!x.trim()))throw new Error("Reasoning prompt provenance is incomplete.");
 if(!["causal","mechanism","quantitative","data_interpretation","transfer"].includes(prompt.dimension))throw new Error("Unsupported reasoning dimension.");
}
function fingerprint(value:unknown):string{const s=JSON.stringify(value);let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return "fnv1a-"+(h>>>0).toString(16).padStart(8,"0");}
function rubricSourceIds(rubric:ReasoningRubric):string[]{return ["rubric:"+rubric.id+"@"+rubric.version,"rubric-review:"+rubric.reviewReference];}

/** Stores only the fact that an ungraded reasoning response occurred; response text is never accepted or persisted. */
export function createUnscoredReasoningEvent(prompt:ReasoningPrompt,rubric:ReasoningRubric,sessionId:string,eventId:string,occurredAt:string):EvidenceEvent{
 validatePrompt(prompt);validateRubric(rubric);
 if(!sessionId.trim()||!eventId.trim()||!Number.isFinite(Date.parse(occurredAt)))throw new Error("A valid event ID, session ID, and timestamp are required.");
 const event:EvidenceEvent={schemaVersion:1,id:eventId,lessonId:prompt.lessonId,lessonRevision:prompt.lessonRevision,itemId:prompt.itemId,itemRevision:prompt.itemRevision,dimension:prompt.dimension,mode:"teach_back",sessionId,occurredAt,status:"unscored",transfer:prompt.dimension==="transfer",sourceIds:[prompt.promptSourceId,...rubricSourceIds(rubric)]};
 if(!isEvidenceEvent(event))throw new Error("Could not construct a valid unscored reasoning event.");
 return event;
}

/** A named human reviewer supplies criterion-level ratings; the response itself remains outside this store. */
export function applyHumanReasoningReview(event:EvidenceEvent,rubric:ReasoningRubric,review:ReasoningReview):EvidenceEvent{
 validateRubric(rubric);
 if(!isEvidenceEvent(event)||event.status!=="unscored"||event.mode!=="teach_back")throw new Error("Only an unscored teach-back artifact can receive this review.");
 const requiredRubricSources=rubricSourceIds(rubric);
 if(requiredRubricSources.some(source=>!event.sourceIds.includes(source)))throw new Error("The review rubric does not match the rubric recorded on the original event.");
 if(!review.reviewerReference.trim()||!Number.isFinite(Date.parse(review.reviewedAt)))throw new Error("A reviewer reference and valid review timestamp are required.");
 if(Date.parse(review.reviewedAt)<Date.parse(event.occurredAt))throw new Error("A human review cannot predate the reasoning attempt.");
 const expected=new Set(rubric.criteria.map(c=>c.id)),seen=new Set<string>();
 if(!Array.isArray(review.ratings)||review.ratings.length!==expected.size)throw new Error("Every rubric criterion must receive exactly one rating.");
 for(const rating of review.ratings){const criterion=rubric.criteria.find(c=>c.id===rating.criterionId);if(!criterion||seen.has(rating.criterionId)||!Number.isFinite(rating.score)||rating.score<0||rating.score>criterion.maxScore)throw new Error("Human ratings contain an unknown, duplicate, or out-of-range criterion score.");if(rating.feedbackReference!==undefined&&!rating.feedbackReference.trim())throw new Error("Feedback references must be non-empty when supplied.");seen.add(rating.criterionId);}
 const totalWeight=rubric.criteria.reduce((sum,c)=>sum+c.weight,0);
 const normalized=review.ratings.reduce((sum,r)=>{const c=rubric.criteria.find(x=>x.id===r.criterionId)!;return sum+c.weight*(r.score/c.maxScore);},0)/totalWeight;
 const humanReview:HumanReviewEvidence={reviewerReference:review.reviewerReference,reviewedAt:review.reviewedAt,rubricId:rubric.id,rubricVersion:rubric.version,rubricReviewReference:rubric.reviewReference!,ratings:review.ratings.map(r=>{const criterion=rubric.criteria.find(c=>c.id===r.criterionId)!;return{criterionId:r.criterionId,score:r.score,maxScore:criterion.maxScore,weight:criterion.weight,...(r.feedbackReference?{feedbackReference:r.feedbackReference}:{})};})};
 const reviewed:EvidenceEvent={...event,status:"scored",score:normalized,humanReview,sourceIds:[...event.sourceIds,"human-review:"+review.reviewerReference,"human-reviewed-at:"+review.reviewedAt,"rubric-rating:"+fingerprint(review.ratings)]};
 if(!isEvidenceEvent(reviewed))throw new Error("Human-reviewed reasoning event failed evidence validation.");
 return reviewed;
}
export function persistUnscoredReasoningEvent(store:EvidenceStorage,event:EvidenceEvent){if(event.status!=="unscored"||event.mode!=="teach_back")throw new Error("Only unscored reasoning artifacts may be persisted through this path.");return appendLearningEvidence(store,event);}
/** Applies a completed human review as a single guarded replacement of its unscored metadata event. */
export function persistHumanReasoningReview(store:EvidenceStorage,event:EvidenceEvent,rubric:ReasoningRubric,review:ReasoningReview):EvidenceEvent{
 const scored=applyHumanReasoningReview(event,rubric,review);
 replaceUnscoredReasoningEvidence(store,scored);
 return scored;
}


/** Queue predicate: only unscored teach-back events with the exact rubric version and a separate artifact reference are reviewable here. */
export function isPendingReasoningReviewEvent(event:unknown,rubricId:string,rubricVersion:string):event is EvidenceEvent{
 if(!isEvidenceEvent(event)||event.status!=="unscored"||event.mode!=="teach_back")return false;
 return event.sourceIds.includes("rubric:"+rubricId+"@"+rubricVersion)
  && event.sourceIds.some(source=>source.startsWith("rubric-review:")&&source.length>"rubric-review:".length)
  && event.sourceIds.some(source=>source.startsWith("response-artifact:")&&source.length>"response-artifact:".length);
}
