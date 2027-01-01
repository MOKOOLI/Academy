import {describe,it,expect} from "vitest";
import {
  BACKUP_SCHEMA,createProgressBackupRestorePlan,
  inspectProgressBackupSource,parseProgressBackup,restoreProgressBackup
} from "./progressBackup";
import type {ProgressBackup,StorageLike} from "./progressBackup";

class Store implements StorageLike {
  data=new Map<string,string>();
  get length(){return this.data.size;}
  key(index:number){return [...this.data.keys()][index]??null;}
  getItem(key:string){return this.data.get(key)??null;}
  setItem(key:string,value:string){this.data.set(key,value);}
  removeItem(key:string){this.data.delete(key);}
}
const backup=(entries:{key:string;value:string}[]):ProgressBackup=>({
 schema:BACKUP_SCHEMA,version:1,createdAt:"2027-01-01T00:00:00.000Z",entries
});

describe("backup coverage and restore planning",()=>{
 it("reports included, invalid, and excluded keys without exposing stored values",()=>{
  const store=new Store();
  store.setItem("bioacademy.locale.v1","fa");
  store.setItem("bioacademy.video-learning.notes.v1",JSON.stringify([{id:"bad",atMs:-1,text:"",createdAt:"bad"}]));
  store.setItem("private.session.token","do-not-disclose");
  const report=inspectProgressBackupSource(store);
  expect(report).toMatchObject({
   totalStorageKeys:3,recognizedKeys:2,includedKeys:["bioacademy.locale.v1"],
   omittedInvalidKeys:["bioacademy.video-learning.notes.v1"],excludedKeyCount:1,
   relationshipError:null
  });
  expect(JSON.stringify(report)).not.toContain("do-not-disclose");
 });

 it("reports cross-ledger relationship failures before export",()=>{
  const store=new Store();
  store.setItem("bioacademy.multi-rater-reviews.v1",JSON.stringify([{
   schemaVersion:1,reviewId:"orphan",eventId:"missing",reviewerReference:"reviewer",
   reviewedAt:"2027-01-01T01:00:00.000Z",rubricId:"r",rubricVersion:"1",
   rubricReviewReference:"rr",blindnessAttestation:"self_declared",
   ratings:[{criterionId:"c",score:1,maxScore:1,weight:1}]
  }]));
  expect(inspectProgressBackupSource(store).relationshipError).toMatch(/original learning evidence/);
 });

 it("previews merge semantics and explicitly preserves exportable records absent from backup",()=>{
  const store=new Store();
  store.setItem("bioacademy.locale.v1","en");
  store.setItem("bioacademy.chapter-learning.v1",JSON.stringify({completed:["old"]}));
  store.setItem("private.preference","keep");
  const incoming=backup([
   {key:"bioacademy.locale.v1",value:"fa"},
   {key:"bioacademy.progress.v1",value:JSON.stringify({
    completed:[],mastery:[],confidence:{},updatedAt:"2027-01-01T00:00:00.000Z"
   })}
  ]);
  const plan=createProgressBackupRestorePlan(store,incoming);
  expect(plan).toEqual({
   totalEntries:2,addedKeys:["bioacademy.progress.v1"],
   overwrittenKeys:["bioacademy.locale.v1"],
   preservedExportableKeys:["bioacademy.chapter-learning.v1"]
  });
  expect(store.getItem("bioacademy.locale.v1")).toBe("en");
 });

 it("verifies writes and rolls back every target key if storage silently drops a write",()=>{
  class SilentFailureStore extends Store {
   setItem(key:string,value:string){
    if(key==="bioacademy.locale.v1"&&value==="fa")return;
    super.setItem(key,value);
   }
  }
  const store=new SilentFailureStore();
  store.setItem("bioacademy.chapter-learning.v1",JSON.stringify({completed:["before"]}));
  store.setItem("bioacademy.locale.v1","en");
  const incoming=backup([
   {key:"bioacademy.chapter-learning.v1",value:JSON.stringify({completed:["after"]})},
   {key:"bioacademy.locale.v1",value:"fa"}
  ]);
  expect(()=>restoreProgressBackup(store,incoming)).toThrow(/rolled back/);
  expect(store.getItem("bioacademy.chapter-learning.v1")).toBe(JSON.stringify({completed:["before"]}));
  expect(store.getItem("bioacademy.locale.v1")).toBe("en");
 });

 it("returns a value-free report of verified writes and post-restore coverage",()=>{
  const store=new Store();
  store.setItem("bioacademy.locale.v1","en");
  store.setItem("private.preference","keep");
  const incoming=backup([
   {key:"bioacademy.locale.v1",value:"fa"},
   {key:"bioacademy.chapter-learning.v1",value:JSON.stringify({completed:["new"]})}
  ]);
  const result=restoreProgressBackup(store,incoming);
  expect(result).toMatchObject({
   restored:2,added:1,overwritten:1,
   verifiedKeys:["bioacademy.locale.v1","bioacademy.chapter-learning.v1"],
   postRestoreInspection:{includedKeys:["bioacademy.chapter-learning.v1","bioacademy.locale.v1"],relationshipError:null}
  });
  expect(JSON.stringify(result)).not.toContain("private.preference");
  expect(JSON.stringify(result)).not.toContain('"completed":["new"]');
 });
 it("returns post-restore relationship warnings without misreporting a committed restore as failed",()=>{
  const store=new Store();
  store.setItem("bioacademy.multi-rater-reviews.v1",JSON.stringify([{
   schemaVersion:1,reviewId:"legacy-orphan",eventId:"missing-event",reviewerReference:"reviewer",
   reviewedAt:"2027-01-01T01:00:00.000Z",rubricId:"r",rubricVersion:"1",
   rubricReviewReference:"rr",blindnessAttestation:"self_declared",
   ratings:[{criterionId:"c",score:1,maxScore:1,weight:1}]
  }]));
  const result=restoreProgressBackup(store,backup([{key:"bioacademy.locale.v1",value:"fa"}]));
  expect(result.restored).toBe(1);
  expect(result.postRestoreInspection.relationshipError).toMatch(/original learning evidence/);
  expect(store.getItem("bioacademy.locale.v1")).toBe("fa");
 });
 it("does not delete keys omitted from the backup during merge restore",()=>{
  const store=new Store();
  store.setItem("bioacademy.locale.v1","en");
  store.setItem("bioacademy.chapter-learning.v1",JSON.stringify({completed:["keep"]}));
  const incoming=backup([{key:"bioacademy.locale.v1",value:"fa"}]);
  restoreProgressBackup(store,parseProgressBackup(JSON.stringify(incoming)));
  expect(store.getItem("bioacademy.chapter-learning.v1")).toBe(JSON.stringify({completed:["keep"]}));
 });
});
