import {isExportableProgressKey,type StorageLike} from "./progressBackup";
export type ManagedDataSummary={records:number;bytes:number;keys:string[]};
const providerIds=["pubmed","crossref","openalex","clinicaltrials"];
const localOperationalKeys=["bioacademy.research-radar.cache.v1","bioacademy.research-radar.last-request.v1","bioacademy.scientific-review.v1","bioacademy.video-learning.notes.v1",...providerIds.flatMap(id=>[`bioacademy.research-radar.cache.v1:${id}`,`bioacademy.research-radar.last-request.v1:${id}`])];
export function isManagedDataKey(key:string):boolean{return isExportableProgressKey(key)||localOperationalKeys.includes(key);}
export function listManagedDataKeys(store:StorageLike):string[]{const keys:string[]=[];for(let i=0;i<store.length;i++){const key=store.key(i);if(key&&isManagedDataKey(key))keys.push(key);}return keys.sort();}
export function summarizeManagedData(store:StorageLike):ManagedDataSummary{const keys=listManagedDataKeys(store);let bytes=0;for(const key of keys){const value=store.getItem(key);if(value!==null)bytes+=new TextEncoder().encode(key+value).byteLength;}return{records:keys.length,bytes,keys};}
export function clearManagedData(store:StorageLike):{removed:number}{const keys=listManagedDataKeys(store);let removed=0;for(const key of keys){store.removeItem(key);removed++;}return{removed};}
