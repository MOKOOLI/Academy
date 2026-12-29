import type {MasteryRecord} from "./engine";
const KEY="bioacademy.progress.v1";
export type ProgressState={completed:string[];mastery:MasteryRecord[];confidence:Record<string,number>;updatedAt:string};
const empty:ProgressState={completed:[],mastery:[],confidence:{},updatedAt:new Date(0).toISOString()};
export function loadProgress():ProgressState{try{const raw=localStorage.getItem(KEY);if(!raw)return empty;const parsed=JSON.parse(raw) as ProgressState;if(!Array.isArray(parsed.completed)||!Array.isArray(parsed.mastery))return empty;return parsed;}catch{return empty;}}
export function saveProgress(state:ProgressState){const next={...state,updatedAt:new Date().toISOString()};try{localStorage.setItem(KEY,JSON.stringify(next));return {ok:true,state:next};}catch{return {ok:false,state:next};}}
export function exportProgress(state:ProgressState){return JSON.stringify({schemaVersion:1,product:"BioAcademy",exportedAt:new Date().toISOString(),progress:state},null,2);}
export function importProgress(text:string):ProgressState{const parsed=JSON.parse(text);if(parsed?.product!=="BioAcademy"||parsed?.schemaVersion!==1||!Array.isArray(parsed?.progress?.completed)||!Array.isArray(parsed?.progress?.mastery))throw new Error("Invalid BioAcademy backup.");return parsed.progress as ProgressState;}
