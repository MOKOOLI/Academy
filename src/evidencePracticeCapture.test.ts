import {describe,expect,it} from "vitest";
import {createUnscoredPracticeEvent} from "./evidencePracticeCapture";
import {isEvidenceEvent,summarizeDimension} from "./learningEvidenceEngine";
const task={id:"lesson-a:rev-2:transfer",lessonId:"lesson-a",lessonRevision:"rev-2",dimension:"transfer" as const,mode:"transfer_case" as const};
describe("unscored practice capture",()=>{
it("creates a revision-bound local response without assigning a score",()=>{const event=createUnscoredPracticeEvent(task,"Predict the outcome and explain why.",{eventId:"evt-1",sessionId:"session-1",occurredAt:"2027-01-01T10:00:00.000Z"});expect(isEvidenceEvent(event)).toBe(true);expect(event).toMatchObject({lessonId:"lesson-a",lessonRevision:"rev-2",dimension:"transfer",mode:"transfer_case",status:"unscored",transfer:true,responseText:"Predict the outcome and explain why."});expect(event.score).toBeUndefined();expect(summarizeDimension([event],"transfer").state).toBe("not_observed");});
it("rejects empty, oversized, or invalid metadata without creating a record",()=>{expect(()=>createUnscoredPracticeEvent(task,"  ",{eventId:"e",sessionId:"s",occurredAt:"2027-01-01T00:00:00Z"})).toThrow();expect(()=>createUnscoredPracticeEvent(task,"x".repeat(20001),{eventId:"e",sessionId:"s",occurredAt:"2027-01-01T00:00:00Z"})).toThrow();expect(()=>createUnscoredPracticeEvent(task,"answer",{eventId:"",sessionId:"s",occurredAt:"invalid"})).toThrow();});
it("keeps learner text bounded and validated",()=>{const event=createUnscoredPracticeEvent(task,"answer",{eventId:"e",sessionId:"s",occurredAt:"2027-01-01T00:00:00Z"});expect(isEvidenceEvent({...event,responseText:""})).toBe(false);expect(isEvidenceEvent({...event,responseText:"x".repeat(20001)})).toBe(false);});
});
