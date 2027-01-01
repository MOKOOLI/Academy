import {metabolicLessons,type MetabolicLesson,type MetabolicQuestion} from "./metabolicFoundations";
import {macromoleculeLessons} from "./macromoleculeFoundations";
import {integratedMetabolismLessons} from "./integratedMetabolism";
import {advancedMetabolismLessons} from "./advancedMetabolism";
import {synthesisAndIntegrationLessons} from "./synthesisAndIntegration";
import {molecularInformationLessons} from "./molecularInformation";
import {biochemicalSignalingLesson} from "./biochemicalSignaling";
import {foundationalLessons} from "./foundations";
import {aminoAcidLesson,proteinStructureLesson,proteinFunctionLesson,type ProteinLessonPack} from "./proteinFoundations";
import {enzymeLesson} from "./enzymeLesson";
function adaptProteinLesson(pack:ProteinLessonPack):MetabolicLesson{
 return {chapterId:pack.chapterId,titleFa:pack.titleFa,titleEn:pack.titleEn,objectivesFa:pack.objectivesFa,objectivesEn:pack.objectivesEn,
  sections:pack.sections.map(section=>({id:section.id,titleFa:section.titleFa,titleEn:section.titleEn,bodyFa:section.bodyFa,bodyEn:section.bodyEn,takeawayFa:section.takeawaysFa.join(" "),takeawayEn:section.takeawaysEn.join(" ")})),
  questions:pack.questionsFa.map((question,index)=>{const translated=pack.questionsEn[index];return {id:question.id,promptFa:question.prompt,promptEn:translated.prompt,optionsFa:question.options,optionsEn:translated.options,answer:question.answer,feedbackFa:question.explanation,feedbackEn:translated.explanation};}),
  caseFa:pack.caseFa,caseEn:pack.caseEn,references:pack.references};
}
const proteinLessons:MetabolicLesson[]=[aminoAcidLesson,proteinStructureLesson,proteinFunctionLesson].map(adaptProteinLesson);
const enzymeEnglish=enzymeLesson.en;
const enzymeRetrievalLesson:MetabolicLesson={
 chapterId:enzymeLesson.chapterId,titleFa:enzymeLesson.title,titleEn:enzymeEnglish?.title??enzymeLesson.title,
 objectivesFa:enzymeLesson.objectives,objectivesEn:enzymeEnglish?.objectives??enzymeLesson.objectives,
 sections:enzymeLesson.sections.map((section,index)=>{const translated=enzymeEnglish?.sections[index]??section;return {id:"enzyme-"+index,titleFa:section.title,titleEn:translated.title,bodyFa:section.body,bodyEn:translated.body,takeawayFa:section.takeaway,takeawayEn:translated.takeaway};}),
 questions:enzymeLesson.questions.map((question,index)=>{const translated=enzymeEnglish?.questions[index]??question;return {id:question.id,promptFa:question.prompt,promptEn:translated.prompt,optionsFa:question.options,optionsEn:translated.options,answer:question.correctIndex,feedbackFa:question.explanation,feedbackEn:translated.explanation};}),
 caseFa:enzymeLesson.caseStudy.scenario,caseEn:enzymeEnglish?.caseStudy.scenario??enzymeLesson.caseStudy.scenario,references:enzymeLesson.references
};
export type InterleavedItem={id:string;chapterId:string;chapterTitleFa:string;chapterTitleEn:string;question:MetabolicQuestion;sourceIndex:number};
const packs:MetabolicLesson[]=[...foundationalLessons,...proteinLessons,enzymeRetrievalLesson,...metabolicLessons,...macromoleculeLessons,...integratedMetabolismLessons,...advancedMetabolismLessons,...synthesisAndIntegrationLessons,...molecularInformationLessons,biochemicalSignalingLesson];

/** Shared, bundled bilingual lesson corpus used by cumulative review and the offline teacher. */
export const cumulativeLessonPacks: readonly MetabolicLesson[] = packs;
export type AdaptiveSetOptions={seed?:number;perChapter?:number;focusChapterIds?:string[];focusQuestionIds?:string[];extraFocusedQuestions?:number};
export function buildAdaptiveInterleavedSet({seed=0,perChapter=2,focusChapterIds=[],focusQuestionIds=[],extraFocusedQuestions=1}:AdaptiveSetOptions={}):InterleavedItem[]{
 if(!Number.isInteger(seed)||seed<0||!Number.isInteger(perChapter)||perChapter<1||perChapter>4||!Number.isInteger(extraFocusedQuestions)||extraFocusedQuestions<0||extraFocusedQuestions>2)throw new Error("Invalid adaptive-set parameters.");
 if(!Array.isArray(focusQuestionIds)||focusQuestionIds.some(id=>typeof id!=="string"||!id.trim()))throw new Error("Focused question IDs must be non-empty strings.");
 const focus=new Set(focusChapterIds);
 return packs.flatMap(pack=>{
  const count=Math.min(pack.questions.length,perChapter+(focus.has(pack.chapterId)?extraFocusedQuestions:0));
  const offset=seed%pack.questions.length;
  const selected=Array.from({length:count},(_,i)=>{const sourceIndex=(offset+i)%pack.questions.length;const question=pack.questions[sourceIndex];return {id:pack.chapterId+":"+question.id,chapterId:pack.chapterId,chapterTitleFa:pack.titleFa,chapterTitleEn:pack.titleEn,question,sourceIndex};});
  // Reserve one slot for the highest-priority missed question in this chapter.
  const preferredId=focusQuestionIds.find(id=>id.startsWith(pack.chapterId+":")&&pack.questions.some(question=>pack.chapterId+":"+question.id===id));
  const preferred=pack.questions.find(question=>pack.chapterId+":"+question.id===preferredId);
  if(preferred&&!selected.some(item=>item.id===pack.chapterId+":"+preferred.id)&&selected.length){
   const sourceIndex=pack.questions.indexOf(preferred);
   selected[selected.length-1]={id:pack.chapterId+":"+preferred.id,chapterId:pack.chapterId,chapterTitleFa:pack.titleFa,chapterTitleEn:pack.titleEn,question:preferred,sourceIndex};
  }
  return selected;
 });
}
export function buildInterleavedSet(seed=0,perChapter=2):InterleavedItem[]{return buildAdaptiveInterleavedSet({seed,perChapter});}
export type InterleavedResult={total:number;correct:number;percent:number;byChapter:{chapterId:string;chapterTitleFa:string;chapterTitleEn:string;correct:number;total:number;percent:number}[];missed:string[]};
export function gradeInterleavedSet(items:InterleavedItem[],answers:Record<string,number>):InterleavedResult{
 if(!items.length||new Set(items.map(x=>x.id)).size!==items.length)throw new Error("Question set is empty or contains duplicate identifiers.");
 const validIds=new Set(items.map(x=>x.id));if(Object.keys(answers).some(id=>!validIds.has(id)))throw new Error("Answers contain an unknown question identifier.");
 const chapters=new Map<string,{chapterTitleFa:string;chapterTitleEn:string;correct:number;total:number}>();let correct=0;const missed:string[]=[];
 for(const item of items){const selected=answers[item.id];if(!Number.isInteger(selected)||selected<0||selected>=item.question.optionsFa.length)throw new Error("Every question must have one valid selected option.");const hit=selected===item.question.answer;if(hit)correct++;else missed.push(item.chapterId);const c=chapters.get(item.chapterId)||{chapterTitleFa:item.chapterTitleFa,chapterTitleEn:item.chapterTitleEn,correct:0,total:0};c.total++;if(hit)c.correct++;chapters.set(item.chapterId,c);}
 const byChapter=[...chapters.entries()].map(([chapterId,c])=>({chapterId,...c,percent:Math.round(c.correct/c.total*100)}));
 return {total:items.length,correct,percent:Math.round(correct/items.length*100),byChapter,missed:[...new Set(missed)]};
}

import type { AssessmentEvidenceMapping } from "../assessmentEvidenceAdapter";

/**
 * Reviewed question-to-passage links. These IDs point to the exact local lesson
 * sections that contain the assessed teaching claim; they are not external citations.
 * Questions without an explicit entry remain unmapped and never create evidence.
 */
const QUESTION_EVIDENCE_SOURCES: Record<string, string> = {
  "lehninger-07:anomer": "stereochemistry",
  "lehninger-07:linkage": "linkages",
  "lehninger-07:cellulose": "polymers",
  "lehninger-07:glycan": "glycobiology",
  "lehninger-06:q1": "enzyme-0",
  "lehninger-06:q2": "enzyme-1",
  "lehninger-06:q3": "enzyme-3",
  "lehninger-06:q4": "enzyme-3",
  "lehninger-06:q5": "enzyme-2"
};

function revisionFingerprint(value: unknown): string {
  const serialized = JSON.stringify(value);
  let hash = 2166136261;
  for (let i = 0; i < serialized.length; i++) {
    hash ^= serialized.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return "fnv1a32-" + (hash >>> 0).toString(16).padStart(8, "0");
}

/** Produces evidence mappings only for explicitly reviewed question/passage pairs. */
export function cumulativeAssessmentEvidenceMappings(items: InterleavedItem[]): Record<string, AssessmentEvidenceMapping> {
  const mappings: Record<string, AssessmentEvidenceMapping> = {};
  for (const item of items) {
    const sectionId = QUESTION_EVIDENCE_SOURCES[item.id];
    if (!sectionId) continue;
    const pack = packs.find(candidate => candidate.chapterId === item.chapterId);
    const section = pack?.sections.find(candidate => candidate.id === sectionId);
    const authoredQuestion = pack?.questions.find(question => question.id === item.question.id);
    if (!pack || !section || !authoredQuestion || JSON.stringify(authoredQuestion) !== JSON.stringify(item.question)) continue;
    mappings[item.id] = {
      lessonId: pack.chapterId,
      lessonRevision: revisionFingerprint({
        objectivesFa: pack.objectivesFa, objectivesEn: pack.objectivesEn,
        sections: pack.sections, references: pack.references
      }),
      itemRevision: revisionFingerprint(item.question),
      dimension: "retrieval",
      mode: "single_choice",
      sourceIds: ["lesson:" + pack.chapterId + "#section:" + section.id],
      transfer: false
    };
  }
  return mappings;
}

import type { EvidenceEvent } from "../learningEvidenceEngine";

/** Returns the currently authored mappings, independent of which questions a learner saw. */
export function currentCumulativeAssessmentEvidenceMappings(): Record<string, AssessmentEvidenceMapping> {
  const items: InterleavedItem[] = [];
  for (const [id] of Object.entries(QUESTION_EVIDENCE_SOURCES)) {
    const separator = id.indexOf(":");
    const chapterId = id.slice(0, separator);
    const questionId = id.slice(separator + 1);
    const pack = packs.find(candidate => candidate.chapterId === chapterId);
    const question = pack?.questions.find(candidate => candidate.id === questionId);
    if (!pack || !question) continue;
    items.push({
      id, chapterId, chapterTitleFa: pack.titleFa, chapterTitleEn: pack.titleEn,
      question, sourceIndex: pack.questions.indexOf(question)
    });
  }
  return cumulativeAssessmentEvidenceMappings(items);
}

/** Excludes evidence from any lesson or item revision that is no longer current. */
export function filterCurrentCumulativeAssessmentEvidence(events: EvidenceEvent[]): EvidenceEvent[] {
  const mappings = currentCumulativeAssessmentEvidenceMappings();
  return events.filter(event => {
    const mapping = mappings[event.itemId];
    return !!mapping
      && event.lessonId === mapping.lessonId
      && event.lessonRevision === mapping.lessonRevision
      && event.itemRevision === mapping.itemRevision;
  });
}
