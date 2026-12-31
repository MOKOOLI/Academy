export type MasteryDimension="accuracy"|"causal"|"mechanism"|"transfer"|"explanation";
export type MasteryScores=Record<MasteryDimension,number>;
export type MisconceptionCode="accuracy-gap"|"causal-gap"|"sequence-gap"|"transfer-gap"|"explanation-gap"|"confidence-overreach";
export type MasteryAttempt={chapterId:string;answer:string;scores:MasteryScores;confidence:number;createdAt:string;score:number;misconceptions:MisconceptionCode[];status:"repair"|"developing"|"provisional"};
export function isMasteryAttempt(value:unknown,expectedChapterId?:string):value is MasteryAttempt{
 if(!value||typeof value!=="object")return false;
 const a=value as Record<string,unknown>,s=a.scores as Record<string,unknown>|undefined;
 return typeof a.chapterId==="string"&&a.chapterId.trim().length>0&&(!expectedChapterId||a.chapterId===expectedChapterId)
  &&typeof a.answer==="string"&&a.answer.trim().length>=30
  &&!!s&&["accuracy","causal","mechanism","transfer","explanation"].every(k=>Number.isInteger(s[k])&&Number(s[k])>=0&&Number(s[k])<=4)
  &&Number.isInteger(a.confidence)&&Number(a.confidence)>=1&&Number(a.confidence)<=5
  &&typeof a.createdAt==="string"&&Number.isFinite(Date.parse(a.createdAt))
  &&Number.isInteger(a.score)&&Number(a.score)>=0&&Number(a.score)<=100
  &&Array.isArray(a.misconceptions)&&a.misconceptions.length<=6&&a.misconceptions.every(x=>["accuracy-gap","causal-gap","sequence-gap","transfer-gap","explanation-gap","confidence-overreach"].includes(String(x)))
  &&["repair","developing","provisional"].includes(String(a.status));
}
export const masteryDimensions:{key:MasteryDimension;label:string;question:string;weight:number;repair:string}[]=[
 {key:"accuracy",label:"دقت علمی",question:"آیا اصطلاحات، واقعیت‌ها و روابط علمی درست‌اند؟",weight:3,repair:"یک توضیح کوتاه از مفهوم اصلی بنویس و هر اصطلاح را با تعریف دقیق و یک مثال معتبر تطبیق بده."},
 {key:"causal",label:"استدلال علّی",question:"آیا چرایی و رابطه علت و معلولی را توضیح می‌دهی؟",weight:3,repair:"زنجیره «عامل ← تغییر ← پیامد» را بنویس و برای هر پیکان دلیل علمی ذکر کن."},
 {key:"mechanism",label:"بازسازی مکانیسم",question:"آیا مراحل، ورودی/خروجی و نقاط تنظیم را درست بازسازی می‌کنی؟",weight:2,repair:"فرایند را به مراحل شماره‌دار تقسیم کن؛ برای هر مرحله ورودی، خروجی، محل و تنظیم‌کننده را مشخص کن."},
 {key:"transfer",label:"انتقال به مسئله تازه",question:"آیا می‌توانی دانش را در سناریویی جدید به کار ببری؟",weight:2,repair:"یک سناریوی جدید بساز، نتیجه تغییر یک عامل را پیش‌بینی کن و آزمونی برای رد یا تأیید پیش‌بینی پیشنهاد بده."},
 {key:"explanation",label:"وضوح توضیح",question:"آیا توضیح مستقل، منسجم و قابل فهم است؟",weight:1,repair:"مفهوم را در سه جمله بازنویسی کن: تعریف، چرایی، و یک پیامد یا کاربرد."}
];
const keys:MasteryDimension[]=["accuracy","causal","mechanism","transfer","explanation"];
export function emptyMasteryScores():MasteryScores{return {accuracy:0,causal:0,mechanism:0,transfer:0,explanation:0};}
export function validateMasteryScores(scores:MasteryScores):boolean{return keys.every(k=>Number.isInteger(scores[k])&&scores[k]>=0&&scores[k]<=4);}
export function evaluateChapterMastery(chapterId:string,answer:string,scores:MasteryScores,confidence:number,now=new Date()):MasteryAttempt{
 if(!validateMasteryScores(scores))throw new Error("Each rubric score must be an integer from 0 to 4.");
 if(!Number.isInteger(confidence)||confidence<1||confidence>5)throw new Error("Confidence must be an integer from 1 to 5.");
 if(!chapterId.trim())throw new Error("Chapter ID is required.");
 if(Number.isNaN(now.getTime()))throw new Error("Assessment date must be valid.");
 const trimmed=answer.trim();if(trimmed.length<30)throw new Error("Write at least 30 characters before evaluating your explanation.");
 const weighted=masteryDimensions.reduce((sum,d)=>sum+scores[d.key]*d.weight,0);
 const max=masteryDimensions.reduce((sum,d)=>sum+4*d.weight,0);
 const score=Math.round(weighted/max*100),misconceptions:MisconceptionCode[]=[];
 if(scores.accuracy<=2)misconceptions.push("accuracy-gap");
 if(scores.causal<=2)misconceptions.push("causal-gap");
 if(scores.mechanism<=2)misconceptions.push("sequence-gap");
 if(scores.transfer<=2)misconceptions.push("transfer-gap");
 if(scores.explanation<=2)misconceptions.push("explanation-gap");
 if(confidence>=4&&score<60)misconceptions.push("confidence-overreach");
 const status=score<50||misconceptions.length>=3?"repair":score<80||misconceptions.length>0?"developing":"provisional";
 return {chapterId,answer:trimmed,scores:{...scores},confidence,createdAt:now.toISOString(),score,misconceptions,status};
}
export function remediationForAttempt(attempt:MasteryAttempt){
 const repairs=masteryDimensions.filter(d=>attempt.scores[d.key]<=2).map(d=>({dimension:d.key,label:d.label,task:d.repair}));
 if(attempt.misconceptions.includes("confidence-overreach"))repairs.push({dimension:"explanation",label:"کالیبراسیون اطمینان",task:"پیش از دیدن پاسخ مرجع، سه بخش پاسخ خود را که بیشترین تردید را دارند علامت بزن؛ سپس هرکدام را با یک شاهد علمی بررسی کن."});
 return {repairs,priority:attempt.status==="repair"?"بازآموزی هدفمند پیش از عبور به فصل بعد":attempt.status==="developing"?"یک دور تمرین تکمیلی و بازیابی مجدد":"تمرین انتقال مستقل؛ هنوز تأیید نهایی تسلط محسوب نمی‌شود."};
}
export function masteryHistoryKey(chapterId:string){return "bioacademy.mastery.v1:"+chapterId;}
export function appendMasteryAttempt(store:{getItem(key:string):string|null;setItem(key:string,value:string):void},attempt:MasteryAttempt):MasteryAttempt[]{
 if(!isMasteryAttempt(attempt,attempt.chapterId))throw new Error("Cannot append an invalid or cross-chapter mastery attempt.");
 const key=masteryHistoryKey(attempt.chapterId);let history:MasteryAttempt[]=[];
 try{const parsed=JSON.parse(store.getItem(key)||"[]");if(Array.isArray(parsed))history=parsed.filter(x=>isMasteryAttempt(x,attempt.chapterId));}catch{}
 history.push(attempt);history=history.slice(-20);store.setItem(key,JSON.stringify(history));return history;
}
export type MasteryTrend = "insufficient-data" | "improving" | "declining" | "stable";\nexport function masteryTrend(history:MasteryAttempt[]):MasteryTrend{if(history.length<2)return "insufficient-data";const delta=history[history.length-1].score-history[history.length-2].score;return delta>=5?"improving":delta<=-5?"declining":"stable";}
