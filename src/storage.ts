import type {MasteryRecord} from "./engine";
const KEY="bioacademy.progress.v1";
const MAX_ITEMS=10000;
export type ProgressState={completed:string[];mastery:MasteryRecord[];confidence:Record<string,number>;updatedAt:string};
const empty=():ProgressState=>({completed:[],mastery:[],confidence:{},updatedAt:new Date(0).toISOString()});
function validMastery(value:unknown):value is MasteryRecord{
 if(!value||typeof value!=="object")return false;
 const r=value as Record<string,unknown>;
 return typeof r.topic==="string"&&r.topic.trim().length>0
  &&Number.isInteger(r.attempts)&&Number(r.attempts)>=0
  &&Number.isInteger(r.correct)&&Number(r.correct)>=0&&Number(r.correct)<=Number(r.attempts)
  &&Number.isInteger(r.confidence)&&Number(r.confidence)>=1&&Number(r.confidence)<=5
  &&typeof r.lastSeen==="string"&&(r.lastSeen===""||Number.isFinite(Date.parse(r.lastSeen)))
  &&typeof r.dueAt==="string"&&(r.dueAt===""||Number.isFinite(Date.parse(r.dueAt)))
  &&Number.isFinite(r.intervalDays)&&Number(r.intervalDays)>=0;
}
export function normalizeProgress(value:unknown):ProgressState{
 if(!value||typeof value!=="object")return empty();
 const raw=value as Record<string,unknown>;
 const completed=Array.isArray(raw.completed)?[...new Set(raw.completed.filter((x):x is string=>typeof x==="string"&&x.trim().length>0))].slice(0,MAX_ITEMS):[];
 const mastery=Array.isArray(raw.mastery)?raw.mastery.filter(validMastery).slice(0,MAX_ITEMS):[];
 const confidence:Record<string,number>={};
 if(raw.confidence&&typeof raw.confidence==="object"&&!Array.isArray(raw.confidence)){
  for(const [key,n] of Object.entries(raw.confidence as Record<string,unknown>))if(key.trim()&&Number.isInteger(n)&&Number(n)>=1&&Number(n)<=5)confidence[key]=Number(n);
 }
 const updatedAt=typeof raw.updatedAt==="string"&&Number.isFinite(Date.parse(raw.updatedAt))?raw.updatedAt:new Date(0).toISOString();
 return {completed,mastery,confidence,updatedAt};
}
export function loadProgress():ProgressState{try{const raw=localStorage.getItem(KEY);return raw?normalizeProgress(JSON.parse(raw)):empty();}catch{return empty();}}
export function saveProgress(state:ProgressState){const next={...normalizeProgress(state),updatedAt:new Date().toISOString()};try{localStorage.setItem(KEY,JSON.stringify(next));return {ok:true,state:next};}catch{return {ok:false,state:next};}}
export function exportProgress(state:ProgressState){return JSON.stringify({schemaVersion:1,product:"BioAcademy",exportedAt:new Date().toISOString(),progress:normalizeProgress(state)},null,2);}
export function importProgress(text:string):ProgressState{let parsed:unknown;try{parsed=JSON.parse(text);}catch{throw new Error("Invalid BioAcademy backup.");}if(!parsed||typeof parsed!=="object"||(parsed as any).product!=="BioAcademy"||(parsed as any).schemaVersion!==1||!(parsed as any).progress||typeof (parsed as any).progress!=="object"||!Array.isArray((parsed as any).progress.completed)||!Array.isArray((parsed as any).progress.mastery))throw new Error("Invalid BioAcademy backup.");return normalizeProgress((parsed as any).progress);}
