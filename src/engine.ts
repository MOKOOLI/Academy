export type Question = {id:string;prompt:string;choices:string[];answer:number;why:string;topic:string};
export const questions:Question[]=[
{id:"lipid-q1",topic:"digestion",prompt:"نقش اصلی نمک‌های صفراوی در هضم چربی چیست؟",choices:["هیدرولیز مستقیم پیوند استری","افزایش امولسیون‌سازی و سطح تماس","تولید ATP برای لیپاز","تبدیل اسید چرب به acyl-CoA"],answer:1,why:"نمک‌های صفراوی با امولسیون‌سازی، سطح تماس را بالا می‌برند؛ هیدرولیز عمدتاً توسط لیپازها انجام می‌شود."},
{id:"lipid-q2",topic:"transport",prompt:"کدام ذره عمدتاً تری‌آسیل‌گلیسرول غذایی را از روده حمل می‌کند؟",choices:["LDL","HDL","Chylomicron","VLDL"],answer:2,why:"شیلومیکرون در انتروسیت ساخته شده و لیپید غذایی را از مسیر لنف و سپس خون منتقل می‌کند."},
{id:"lipid-q3",topic:"mobilization",prompt:"در وضعیت روزه‌داری، کدام پیام معمولاً لیپولیز بافت چربی را تقویت می‌کند؟",choices:["افزایش انسولین","کاهش cAMP","فعال‌شدن مسیر کاتکول‌آمین/cAMP/PKA","مهار HSL و ATGL"],answer:2,why:"سیگنال کاتکول‌آمین از مسیر cAMP/PKA لیپولیز را افزایش می‌دهد؛ انسولین اثر مهاری دارد."},
{id:"lipid-q4",topic:"activation",prompt:"Malonyl-CoA کدام مرحله را مهار می‌کند؟",choices:["CPT-I","لیپاز پانکراسی","ACC","تیولاز"],answer:0,why:"Malonyl-CoA با مهار CPT-I ورود آسیل‌های بلندزنجیر به میتوکندری را محدود می‌کند."},
{id:"lipid-q5",topic:"beta",prompt:"در هر دور معمول بتا اکسیداسیون، زنجیره آسیل چند کربن کوتاه‌تر می‌شود؟",choices:["یک","دو","سه","چهار"],answer:1,why:"هر دور یک واحد دوکربنی به شکل acetyl-CoA جدا می‌کند."},
{id:"lipid-q6",topic:"beta",prompt:"اکسیداسیون کامل palmitoyl-CoA در چرخه بتا اکسیداسیون چند دور دارد؟",choices:["۶","۷","۸","۱۶"],answer:1,why:"برای اسید چرب اشباع زوج‌کربن C16، تعداد دورها n/2−1 یعنی ۷ است."},
{id:"lipid-q7",topic:"ketone",prompt:"چرا کبد اجسام کتونی تولید می‌کند اما مصرف نمی‌کند؟",choices:["فاقد میتوکندری است","آنزیم thiophorase/SCOT را ندارد","فاقد acetyl-CoA است","اجسام کتونی از غشا عبور نمی‌کنند"],answer:1,why:"کبد آنزیم succinyl-CoA:3-oxoacid CoA transferase (SCOT) را ندارد."},
{id:"lipid-q8",topic:"synthesis",prompt:"کدام کوفاکتور کاهنده برای سنتز اسید چرب لازم است؟",choices:["FADH₂","NADH","NADPH","FMN"],answer:2,why:"Fatty acid synthase از NADPH به‌عنوان دهنده قدرت کاهندگی استفاده می‌کند."}
];
export function gradeQuestion(q:Question,selected:number){const correct=selected===q.answer;return {correct,explanation:q.why,earned:correct?1:0};}
export function betaOxidationSummary(carbonCount:number){if(!Number.isInteger(carbonCount)||carbonCount<4||carbonCount%2!==0)throw new Error("Only even-chain saturated fatty acids (C4+) are supported in this model.");return {cycles:carbonCount/2-1,acetylCoA:carbonCount/2,nadh:carbonCount/2-1,fadh2:carbonCount/2-1};}
export type MasteryRecord={topic:string;attempts:number;correct:number;confidence:number;lastSeen:string;dueAt:string;intervalDays:number};
export function nextReview(record:MasteryRecord,wasCorrect:boolean,confidence:number,now=new Date()):MasteryRecord{
 const intervalDays=wasCorrect?Math.min(30,Math.max(1,Math.round(record.intervalDays*(confidence>=4?2.2:1.25)))):1;
 const due=new Date(now);due.setDate(due.getDate()+intervalDays);
 return {...record,attempts:record.attempts+1,correct:record.correct+(wasCorrect?1:0),confidence,lastSeen:now.toISOString(),dueAt:due.toISOString(),intervalDays};
}
export function masteryPercent(records:MasteryRecord[]){if(!records.length)return 0;return Math.round(records.reduce((s,r)=>s+(r.attempts?100*r.correct/r.attempts:0),0)/records.length);}
