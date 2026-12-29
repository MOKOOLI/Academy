import type {EnzymeLessonPack} from "./enzymeLesson";
export type EnzymeQuizResult={correct:number;total:number;percent:number;passed:boolean;answers:Record<string,number>;feedback:{questionId:string;correct:boolean;explanation:string}[]};
export function michaelisMentenRate(vmax:number,km:number,substrate:number):number{
 if(![vmax,km,substrate].every(Number.isFinite)||vmax<0||km<=0||substrate<0)throw new Error("Vmax and concentrations must be finite; Km must be positive.");
 return vmax*substrate/(km+substrate);
}
export function sampleMichaelisMentenCurve(vmax:number,km:number,maxSubstrate=30,points=31):{substrate:number;rate:number}[]{if(![vmax,km,maxSubstrate].every(Number.isFinite)||vmax<0||km<=0||maxSubstrate<=0||!Number.isInteger(points)||points<2||points>501)throw new Error("Curve parameters are outside supported limits.");return Array.from({length:points},(_,i)=>{const substrate=maxSubstrate*i/(points-1);return {substrate,rate:michaelisMentenRate(vmax,km,substrate)};});}
export function classifyInhibition(kmChange:"up"|"same"|"down",vmaxChange:"up"|"same"|"down"):"competitive"|"pure-noncompetitive"|"uncompetitive"|"mixed"|"unclassified"{
 if(kmChange==="up"&&vmaxChange==="same")return "competitive";
 if(kmChange==="same"&&vmaxChange==="down")return "pure-noncompetitive";
 if(kmChange==="down"&&vmaxChange==="down")return "uncompetitive";
 if(vmaxChange==="down"&&(kmChange==="up"||kmChange==="down"))return "mixed";
 return "unclassified";
}
export function gradeEnzymeQuiz(lesson:EnzymeLessonPack,answers:Record<string,number>):EnzymeQuizResult{
 const feedback=lesson.questions.map(q=>({questionId:q.id,correct:answers[q.id]===q.correctIndex,explanation:q.explanation}));
 const correct=feedback.filter(x=>x.correct).length,total=lesson.questions.length,percent=total?Math.round(correct/total*100):0;
 return {correct,total,percent,passed:percent>=80,answers:{...answers},feedback};
}
export function validateEnzymeLesson(value:unknown):value is EnzymeLessonPack{
 if(!value||typeof value!=="object")return false;const x=value as EnzymeLessonPack;
 return typeof x.id==="string"&&typeof x.chapterId==="string"&&typeof x.title==="string"&&x.status==="lesson-draft"
 &&Array.isArray(x.objectives)&&x.objectives.length>=3&&x.objectives.every(v=>typeof v==="string"&&v.length>8)
 &&Array.isArray(x.sections)&&x.sections.length>=3&&x.sections.every(s=>typeof s.title==="string"&&typeof s.body==="string"&&typeof s.takeaway==="string")
 &&Array.isArray(x.equations)&&x.equations.length>=2&&x.equations.every(e=>typeof e.expression==="string"&&typeof e.meaning==="string")
 &&Array.isArray(x.mechanism)&&x.mechanism.length>=2&&x.mechanism.every(s=>typeof s.step==="string"&&typeof s.detail==="string")
 &&Array.isArray(x.questions)&&x.questions.length>=3&&x.questions.every(q=>typeof q.id==="string"&&typeof q.prompt==="string"&&Array.isArray(q.options)&&q.options.length>=2&&Number.isInteger(q.correctIndex)&&q.correctIndex>=0&&q.correctIndex<q.options.length&&typeof q.explanation==="string")
 &&Array.isArray(x.references)&&x.references.length>0;
}
