import type {MasteryRecord} from "./engine";
import type {PracticeCard} from "./content/learningPractice";

export type AdaptivePracticeOptions={now?:Date;foundationCount?:number;diversityWindow?:number};

/**
 * Keeps the initial foundation cards in their authored order, then prioritizes
 * due and weak topics while avoiding long runs from the same learning domain
 * and spreading lexically similar prompts apart when priorities are comparable.
 * This is scheduling support, not automated grading or a claim of mastery.
 */
export function buildAdaptivePracticeSequence(
 cards:PracticeCard[],
 mastery:MasteryRecord[],
 options:AdaptivePracticeOptions={}
):PracticeCard[]{
 if(!Array.isArray(cards)||cards.some(card=>!card||typeof card.id!=="string"||!card.id.trim()||typeof card.topic!=="string"||!card.topic.trim()||typeof card.domain!=="string"||!card.domain.trim()))throw new Error("Every practice card needs a stable id, topic, and domain.");
 if(new Set(cards.map(card=>card.id)).size!==cards.length)throw new Error("Practice card identifiers must be unique.");
 const foundationCount=options.foundationCount??2;
 if(!Number.isInteger(foundationCount)||foundationCount<0||foundationCount>cards.length)throw new Error("Foundation count must be between zero and the card count.");
 const diversityWindow=options.diversityWindow??40;
 if(!Number.isFinite(diversityWindow)||diversityWindow<0||diversityWindow>500)throw new Error("Diversity window must be between zero and 500.");
 const now=options.now??new Date();
 if(!Number.isFinite(now.getTime()))throw new Error("A valid scheduling date is required.");
 const byTopic=new Map<string,MasteryRecord>();
 for(const record of mastery){
  if(!record||typeof record.topic!=="string"||!record.topic.trim()||!Number.isInteger(record.attempts)||record.attempts<0||!Number.isInteger(record.correct)||record.correct<0||record.correct>record.attempts||!Number.isInteger(record.confidence)||record.confidence<1||record.confidence>5||typeof record.dueAt!=="string")continue;
  const previous=byTopic.get(record.topic);
  if(!previous||Date.parse(record.lastSeen||"")>=Date.parse(previous.lastSeen||""))byTopic.set(record.topic,record);
 }
 const foundation=cards.slice(0,foundationCount);
 const remaining=cards.slice(foundationCount).map((card,index)=>{
  const record=byTopic.get(card.topic);
  if(!record||record.attempts===0)return {card,index,priority:0};
  const accuracy=record.correct/record.attempts;
  const due=Date.parse(record.dueAt);
  const overdue=Number.isFinite(due)&&due<=now.getTime();
  const overdueDays=overdue?Math.min(365,Math.floor((now.getTime()-due)/86400000)):0;
  const weakness=(1-accuracy)*200;
  const overconfidence=record.confidence>=4&&accuracy<0.5?80:0;
  return {card,index,priority:(overdue?1000+overdueDays:0)+weakness+overconfidence};
 });
 const sequence:PracticeCard[]=[];
 const promptTokens=(card:PracticeCard)=>new Set((card.recallPrompt+" "+card.transferPrompt).toLocaleLowerCase().normalize("NFKC").replace(/[يى]/g,"ی").replace(/ك/g,"ک").match(/[\p{L}\p{N}]+/gu)||[]);
 const similarity=(a:PracticeCard,b:PracticeCard)=>{const left=promptTokens(a),right=promptTokens(b);if(!left.size||!right.size)return 0;let intersection=0;for(const token of left)if(right.has(token))intersection++;return intersection/(left.size+right.size-intersection);};
 let previousDomain="",sameDomainRun=0;
 while(remaining.length){
  const eligible=remaining.filter(item=>sameDomainRun===0||item.card.domain!==previousDomain);
  const pool=eligible.length?eligible:remaining;
  const domainCounts=new Map<string,number>();
  for(const item of remaining)domainCounts.set(item.card.domain,(domainCounts.get(item.card.domain)||0)+1);
  const highestPriority=Math.max(...pool.map(item=>item.priority));
  const priorityBand=pool.filter(item=>item.priority>=highestPriority-diversityWindow);
  const recent=sequence.slice(-2);
  priorityBand.sort((a,b)=>{
   const novelty=(item:{card:PracticeCard})=>recent.length?Math.max(...recent.map(previous=>similarity(item.card,previous))):0;
   return novelty(a)-novelty(b)||b.priority-a.priority||(domainCounts.get(b.card.domain)||0)-(domainCounts.get(a.card.domain)||0)||a.index-b.index;
  });
  const next=priorityBand[0];
  remaining.splice(remaining.findIndex(item=>item.card.id===next.card.id),1);
  sequence.push(next.card);
  sameDomainRun=next.card.domain===previousDomain?sameDomainRun+1:1;
  previousDomain=next.card.domain;
 }
 return [...foundation,...sequence];
}
