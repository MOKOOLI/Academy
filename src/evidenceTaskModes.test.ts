import {describe,expect,it} from "vitest";
import {getEvidenceModeGuide} from "./evidenceTaskModes";
import type {EvidenceMode} from "./learningEvidenceEngine";
const modes:EvidenceMode[]=["recall","single_choice","numeric","mechanism_map","data_case","transfer_case","teach_back"];
describe("bilingual evidence elicitation guides",()=>{
it("provides a complete, distinct protocol for every supported mode in both languages",()=>{for(const mode of modes){const fa=getEvidenceModeGuide(mode,"fa"),en=getEvidenceModeGuide(mode,"en");for(const guide of [fa,en]){expect(guide.title.length).toBeGreaterThan(3);expect(guide.instruction.length).toBeGreaterThan(20);expect(guide.responseShape.length).toBeGreaterThan(10);expect(guide.qualityCheck.length).toBeGreaterThan(10);}expect(fa.title).not.toBe(en.title);}});
it("requires human rubric review for teach-back",()=>{expect(getEvidenceModeGuide("teach_back","fa").qualityCheck).toContain("بازبینی انسانی");expect(getEvidenceModeGuide("teach_back","en").qualityCheck).toContain("human review");});
it("keeps transfer distinct from ordinary recall",()=>{expect(getEvidenceModeGuide("transfer_case","fa").responseShape).toContain("ابطال‌کننده");expect(getEvidenceModeGuide("recall","fa").responseShape).not.toContain("ابطال‌کننده");});
});
