export const BACKUP_SCHEMA="bioacademy-progress-backup";
export const BACKUP_VERSION=1;
export const MAX_BACKUP_BYTES=5*1024*1024;
export type BackupEntry={key:string;value:string};
export type ProgressBackup={schema:typeof BACKUP_SCHEMA;version:1;createdAt:string;entries:BackupEntry[]};
export interface StorageLike{length:number;key(index:number):string|null;getItem(key:string):string|null;setItem(key:string,value:string):void;removeItem(key:string):void;}
const exactKeys=["bioacademy.chapter-learning.v1","bioacademy.chapter-reviews.v1","bioacademy.locale.v1","bioacademy.cumulative-assessments.v1"];
const prefixes=["bioacademy.mastery.v1:","bioacademy.mechanism-map.v1:","bioacademy.protein-quiz.v1:","bioacademy.enzyme-quiz.v1:"];
export function isExportableProgressKey(key:string):boolean{return exactKeys.includes(key)||prefixes.some(prefix=>key.startsWith(prefix)&&key.length>prefix.length);}
function validateValue(key:string,value:unknown):boolean{
 if(typeof value!=="string")return false;if(key==="bioacademy.locale.v1")return value==="fa"||value==="en";let parsed:unknown;try{parsed=JSON.parse(value);}catch{return false;}
 if(key==="bioacademy.cumulative-assessments.v1")return Array.isArray(parsed)&&parsed.length<=50&&parsed.every(x=>!!x&&typeof x==="object"&&typeof x.id==="string"&&typeof x.createdAt==="string"&&Number.isFinite(Date.parse(x.createdAt))&&Number.isInteger(x.seed)&&Number(x.seed)>=0&&Number.isInteger(x.total)&&Number(x.total)>0&&Number.isInteger(x.correct)&&Number(x.correct)>=0&&Number(x.correct)<=Number(x.total)&&Number.isInteger(x.percent)&&Number(x.percent)>=0&&Number(x.percent)<=100&&Array.isArray(x.byChapter)&&x.byChapter.every((chapter:unknown)=>!!chapter&&typeof chapter==="object"&&typeof (chapter as Record<string,unknown>).chapterId==="string"&&typeof (chapter as Record<string,unknown>).chapterTitleFa==="string"&&typeof (chapter as Record<string,unknown>).chapterTitleEn==="string"&&Number.isInteger((chapter as Record<string,unknown>).correct)&&Number((chapter as Record<string,unknown>).correct)>=0&&Number.isInteger((chapter as Record<string,unknown>).total)&&Number((chapter as Record<string,unknown>).total)>0&&Number((chapter as Record<string,unknown>).correct)<=Number((chapter as Record<string,unknown>).total)&&Number.isInteger((chapter as Record<string,unknown>).percent)&&Number((chapter as Record<string,unknown>).percent)>=0&&Number((chapter as Record<string,unknown>).percent)<=100)&&Array.isArray(x.missedQuestionIds)&&x.missedQuestionIds.every((id:unknown)=>typeof id==="string")&&Array.isArray(x.weakChapterIds)&&x.weakChapterIds.every((id:unknown)=>typeof id==="string"));
 if(key==="bioacademy.chapter-learning.v1"){const p=parsed as {completed?:unknown};return !!p&&typeof p==="object"&&Array.isArray(p.completed)&&p.completed.every(x=>typeof x==="string");}
 if(key==="bioacademy.chapter-reviews.v1")return Array.isArray(parsed)&&parsed.every(x=>!!x&&typeof x==="object"&&typeof x.chapterId==="string"&&Number.isInteger(x.lastGrade)&&x.lastGrade>=0&&x.lastGrade<=4&&Number.isFinite(Date.parse(x.dueAt)));

 if(key.startsWith("bioacademy.mastery.v1:"))return Array.isArray(parsed)&&parsed.every(x=>!!x&&typeof x==="object"&&x.chapterId===key.slice("bioacademy.mastery.v1:".length)&&typeof x.answer==="string"&&Number.isFinite(x.score));
 if(key.startsWith("bioacademy.mechanism-map.v1:")){if(!parsed||typeof parsed!=="object")return false;const map=parsed as Record<string,unknown>;return map.chapterId===key.slice("bioacademy.mechanism-map.v1:".length)&&Array.isArray(map.nodes)&&Array.isArray(map.edges);}
 if(key.startsWith("bioacademy.protein-quiz.v1:")||key.startsWith("bioacademy.enzyme-quiz.v1:"))return Array.isArray(parsed)&&parsed.every(x=>!!x&&typeof x==="object"&&typeof x.chapterId==="string"&&Number.isFinite(x.percent));
 return false;
}
export function createProgressBackup(store:StorageLike,now=new Date()):ProgressBackup{
 if(Number.isNaN(now.getTime()))throw new Error("Backup date is invalid.");
 const entries:BackupEntry[]=[];
 for(let i=0;i<store.length;i++){const key=store.key(i);if(!key||!isExportableProgressKey(key))continue;const value=store.getItem(key);if(value!==null&&validateValue(key,value))entries.push({key,value});}
 return {schema:BACKUP_SCHEMA,version:BACKUP_VERSION,createdAt:now.toISOString(),entries:entries.sort((a,b)=>a.key.localeCompare(b.key))};
}
export function serializeProgressBackup(backup:ProgressBackup):string{return JSON.stringify(backup,null,2);}
export function parseProgressBackup(raw:string):ProgressBackup{
 if(typeof raw!=="string"||new TextEncoder().encode(raw).length>MAX_BACKUP_BYTES)throw new Error("Backup file is too large or invalid.");
 let value:unknown;try{value=JSON.parse(raw);}catch{throw new Error("Backup file is not valid JSON.");}
 if(!value||typeof value!=="object")throw new Error("Backup structure is invalid.");
 const b=value as Record<string,unknown>;
 if(b.schema!==BACKUP_SCHEMA||b.version!==BACKUP_VERSION||typeof b.createdAt!=="string"||!Number.isFinite(Date.parse(b.createdAt))||!Array.isArray(b.entries))throw new Error("Unsupported backup format or version.");
 const seen=new Set<string>();const entries:BackupEntry[]=[];
 for(const rawEntry of b.entries){if(!rawEntry||typeof rawEntry!=="object")throw new Error("Backup contains an invalid entry.");const e=rawEntry as Record<string,unknown>;if(typeof e.key!=="string"||!isExportableProgressKey(e.key)||seen.has(e.key)||!validateValue(e.key,e.value))throw new Error("Backup contains an unknown, duplicate, or invalid progress record.");seen.add(e.key);entries.push({key:e.key,value:e.value as string});}
 return {schema:BACKUP_SCHEMA,version:BACKUP_VERSION,createdAt:b.createdAt,entries};
}
export function restoreProgressBackup(store:StorageLike,backup:ProgressBackup):{restored:number}{
 const parsed=parseProgressBackup(serializeProgressBackup(backup));const before=new Map<string,string|null>();
 for(const e of parsed.entries)before.set(e.key,store.getItem(e.key));
 const written:string[]=[];
 try{for(const e of parsed.entries){store.setItem(e.key,e.value);written.push(e.key);}}
 catch(error){for(const key of written){const old=before.get(key);try{if(old===null)store.removeItem(key);else if(old!==undefined)store.setItem(key,old);}catch{/* Best-effort rollback if browser quota is exhausted. */}}throw new Error("Restore failed; previous values were rolled back where browser storage allowed.");}
 return {restored:written.length};
}
