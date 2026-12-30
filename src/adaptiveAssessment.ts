import type{Question}from"./engine";
export type AssessmentResponse=Record<string,number>;
export type AssessmentResult={total:number;correct:number;percent:number;passed:boolean;byTopic:Record<string,{correct:number;total:number}>;feedback:Array<{questionId:string;correct:boolean;explanation:string}>};
/** Deterministic adaptive selection; it schedules authored questions but does not generate or grade free text. */
type AssessmentQuestion=Question&{domain?:string};
export function buildAdaptiveAssessment(bank:AssessmentQuestion[],options:{count?:number;mastery?:Record<string,{correct:number;attempts:number;dueAt?:string}>;now?:Date}={}):AssessmentQuestion[]{
 if(!Array.isArray(bank)||bank.some(q=>!q||!q.id.trim()||!q.topic.trim()||!q.prompt.trim()||q.choices.length<2||!Number.isInteger(q.answer)||q.answer<0||q.answer>=q.choices.length||!q.why.trim()))throw new Error("Assessment bank contains an invalid authored question.");
 if(new Set(bank.map(q=>q.id)).size!==bank.length)throw new Error("Assessment question IDs must be unique.");
 const count=options.count??Math.min(10,bank.length);if(!Number.isInteger(count)||count<1||count>bank.length)throw new Error("Assessment count is outside the available question bank.");
 const now=options.now??new Date();if(!Number.isFinite(now.getTime()))throw new Error("A valid assessment date is required.");
 const mastery=options.mastery??{},ranked=bank.map((q,index)=>{const m=mastery[q.topic];if(!m)return{q,index,priority:0};if(!Number.isInteger(m.correct)||!Number.isInteger(m.attempts)||m.correct<0||m.attempts<0||m.correct>m.attempts)throw new Error("Invalid topic mastery data.");const due=Date.parse(m.dueAt??"");const overdue=Number.isFinite(due)&&due<=now.getTime();const accuracy=m.attempts?m.correct/m.attempts:0;return{q,index,priority:(overdue?100:0)+(1-accuracy)*50};});
 ranked.sort((a,b)=>b.priority-a.priority||a.index-b.index);
 const selected:typeof ranked=[];const remaining=[...ranked];const topicCounts=new Map<string,number>(),domainCounts=new Map<string,number>();
 while(selected.length<count){remaining.sort((a,b)=>b.priority-a.priority||(domainCounts.get(a.q.domain??a.q.topic)??0)-(domainCounts.get(b.q.domain??b.q.topic)??0)||(topicCounts.get(a.q.topic)??0)-(topicCounts.get(b.q.topic)??0)||a.index-b.index);const next=remaining.shift()!;selected.push(next);topicCounts.set(next.q.topic,(topicCounts.get(next.q.topic)??0)+1);const domain=next.q.domain??next.q.topic;domainCounts.set(domain,(domainCounts.get(domain)??0)+1);}
 return selected.map(x=>x.q);
}
export function gradeAdaptiveAssessment(bank:Question[],answers:AssessmentResponse,threshold=0.8):AssessmentResult{
 if(!Array.isArray(bank)||!bank.length)throw new Error("An assessment needs at least one question.");
 if(!Number.isFinite(threshold)||threshold<=0||threshold>1)throw new Error("Pass threshold must be between zero and one.");
 let correct=0;const byTopic:AssessmentResult["byTopic"]={},feedback=bank.map(q=>{const answer=answers[q.id],ok=Number.isInteger(answer)&&answer===q.answer;if(ok)correct++;const topic=byTopic[q.topic]??{correct:0,total:0};topic.total++;if(ok)topic.correct++;byTopic[q.topic]=topic;return{questionId:q.id,correct:ok,explanation:q.why};});
 const total=bank.length,percent=Math.round(correct/total*100);return{total,correct,percent,passed:correct>=Math.ceil(total*threshold),byTopic,feedback};
}
