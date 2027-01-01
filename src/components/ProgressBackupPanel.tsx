import {useRef,useState} from "react";
import {useI18n} from "../i18n";
import {
 MAX_BACKUP_BYTES,createProgressBackup,createProgressBackupRestorePlan,
 inspectProgressBackupSource,parseProgressBackup,restoreProgressBackup,serializeProgressBackup
} from "../progressBackup";
import type {ProgressBackup,ProgressBackupRestorePlan} from "../progressBackup";

type PendingRestore={backup:ProgressBackup;plan:ProgressBackupRestorePlan};
export function ProgressBackupPanel(){
 const {locale}=useI18n();const en=locale==="en";
 const input=useRef<HTMLInputElement>(null);
 const [message,setMessage]=useState("");
 const [error,setError]=useState("");
 const [coverage,setCoverage]=useState<{invalid:number;excluded:number}|null>(null);
 const [pending,setPending]=useState<PendingRestore|null>(null);
 const exportData=()=>{
  try{
   const inspection=inspectProgressBackupSource(window.localStorage);
   if(inspection.relationshipError)throw new Error(inspection.relationshipError);
   const backup=createProgressBackup(window.localStorage);
   const raw=serializeProgressBackup(backup);
   const blob=new Blob([raw],{type:"application/json"});
   const url=URL.createObjectURL(blob);
   const link=document.createElement("a");link.href=url;link.download="bioacademy-progress-backup.json";
   document.body.appendChild(link);link.click();link.remove();window.setTimeout(()=>URL.revokeObjectURL(url),1000);
   setCoverage({invalid:inspection.omittedInvalidKeys.length,excluded:inspection.excludedKeyCount});
   setMessage(en
    ?`Exported ${backup.entries.length} records. ${inspection.omittedInvalidKeys.length} invalid recognized records were omitted.`
    :`${backup.entries.length} رکورد خروجی گرفته شد؛ ${inspection.omittedInvalidKeys.length} رکورد شناخته‌شدهٔ نامعتبر کنار گذاشته شد.`);
   setError("");setPending(null);
  }catch(e){setError(e instanceof Error?e.message:"Export failed.");setMessage("");}
 };
 const inspectImport=async(file?:File)=>{
  if(!file)return;
  try{
   if(file.size>MAX_BACKUP_BYTES)throw new Error(en?"Backup file exceeds the 5 MB limit.":"حجم فایل پشتیبان نباید بیشتر از ۵ مگابایت باشد.");
   const backup=parseProgressBackup(await file.text());
   const plan=createProgressBackupRestorePlan(window.localStorage,backup);
   setPending({backup,plan});setMessage("");setError("");
  }catch(e){setError(e instanceof Error?e.message:"Backup inspection failed.");setPending(null);setMessage("");}
  finally{if(input.current)input.current.value="";}
 };
 const confirmRestore=()=>{
  if(!pending)return;
  const {backup,plan}=pending;
  if(!window.confirm(en
   ?`Merge ${plan.totalEntries} records? ${plan.overwrittenKeys.length} existing keys will be overwritten; ${plan.preservedExportableKeys.length} other BioAcademy records will remain untouched. No keys will be deleted.`
   :`با ادغام ${plan.totalEntries} رکورد موافقی؟ ${plan.overwrittenKeys.length} کلید موجود بازنویسی می‌شود و ${plan.preservedExportableKeys.length} رکورد دیگر BioAcademy دست‌نخورده می‌ماند. هیچ کلیدی حذف نمی‌شود.`))return;
  try{
   const result=restoreProgressBackup(window.localStorage,backup);
   setMessage(en?`Restored and verified ${result.restored} records (${result.added} added, ${result.overwritten} overwritten). Post-restore audit: ${result.postRestoreInspection.includedKeys.length} valid records, ${result.postRestoreInspection.omittedInvalidKeys.length} invalid records.`:`${result.restored} رکورد بازیابی و راستی‌آزمایی شد (${result.added} افزوده، ${result.overwritten} بازنویسی). ممیزی پس از بازیابی: ${result.postRestoreInspection.includedKeys.length} رکورد معتبر و ${result.postRestoreInspection.omittedInvalidKeys.length} رکورد نامعتبر.`);
   setError("");setPending(null);
  }catch(e){setError(e instanceof Error?e.message:"Restore failed.");setMessage("");}
 };
 return <section className="progress-backup">
  <div><small>LOCAL-FIRST · PORTABLE LEARNING DATA</small>
   <h3>{en?"Progress backup and restore":"پشتیبان‌گیری و بازیابی پیشرفت"}</h3>
   <p>{en?"Export chapter completion, review schedules, mastery history, mechanism maps, supported quiz history, and evidence ledgers as a versioned JSON file. No cloud or account is used.":"پیشرفت فصل‌ها، برنامه مرور، تاریخچه تسلط، نقشه‌های مکانیسم، آزمون‌های پشتیبانی‌شده و دفترهای شواهد را در فایل JSON نسخه‌دار ذخیره کن. از فضای ابری یا حساب کاربری استفاده نمی‌شود."}</p>
  </div>
  <div className="progress-backup-actions">
   <button type="button" onClick={exportData}>{en?"Export backup":"دریافت فایل پشتیبان"}</button>
   <button type="button" className="secondary" onClick={()=>input.current?.click()}>{en?"Inspect backup file":"بررسی فایل پشتیبان"}</button>
   <input ref={input} type="file" accept="application/json,.json" aria-label={en?"Choose a BioAcademy backup file":"انتخاب فایل پشتیبان BioAcademy"} hidden onChange={e=>void inspectImport(e.target.files?.[0])}/>
  </div>
  {pending&&<div className="command-panel backup-restore-preview">
   <h4>{en?"Restore preview · merge only":"پیش‌نمایش بازیابی · فقط ادغام"}</h4>
   <div className="command-metrics">
    <article><small>{en?"Incoming records":"رکورد ورودی"}</small><b>{pending.plan.totalEntries}</b></article>
    <article><small>{en?"Will be added":"افزوده می‌شود"}</small><b>{pending.plan.addedKeys.length}</b></article>
    <article><small>{en?"Will be overwritten":"بازنویسی می‌شود"}</small><b>{pending.plan.overwrittenKeys.length}</b></article>
    <article><small>{en?"Will be preserved":"حفظ می‌شود"}</small><b>{pending.plan.preservedExportableKeys.length}</b></article>
   </div>
   <p>{en?"This is a merge, not a full device reset. Keys absent from the file and unrelated browser data will remain unchanged.":"این عملیات ادغام است، نه بازنشانی کامل دستگاه. کلیدهای غایب از فایل و داده‌های نامرتبط مرورگر بدون تغییر باقی می‌مانند."}</p>
   <div className="progress-backup-actions">
    <button type="button" onClick={confirmRestore}>{en?"Confirm restore":"تأیید بازیابی"}</button>
    <button type="button" className="secondary" onClick={()=>setPending(null)}>{en?"Cancel":"انصراف"}</button>
   </div>
  </div>}
  {message&&<p className="progress-backup-message" role="status" aria-live="polite">{message}</p>}
  {coverage&&coverage.invalid>0&&<p className="mastery-error" role="status">{en?`${coverage.invalid} invalid recognized records were excluded from this export.`:`${coverage.invalid} رکورد شناخته‌شدهٔ نامعتبر از این خروجی کنار گذاشته شد.`}</p>}
  {error&&<p className="mastery-error" role="alert" aria-live="assertive">{error}</p>}
  <small>{en?"Only recognized and validated BioAcademy keys are included. Imports are limited to 5 MB and inspected before writing. Restore merges records, preserves keys absent from the backup, verifies writes, and attempts rollback on failure. Unrelated browser data is never deleted.":"فقط کلیدهای شناخته‌شده و معتبر BioAcademy وارد فایل می‌شوند. فایل ورودی حداکثر ۵ مگابایت است و پیش از ذخیره بررسی می‌شود. بازیابی به‌صورت ادغام است، کلیدهای غایب را حفظ می‌کند، نوشتن را راستی‌آزمایی می‌کند و هنگام خطا بازگشت تغییرات را امتحان می‌کند. داده‌های نامرتبط مرورگر حذف نمی‌شوند."}</small>
 </section>;
}
