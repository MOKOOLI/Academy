import {describe,it,expect} from "vitest";
import {exportProgress,importProgress} from "./storage";
describe("progress backup format",()=>{const state={completed:["lesson-a"],mastery:[],confidence:{"lesson-a":4},updatedAt:"2026-01-01T00:00:00.000Z"};it("round-trips versioned backups",()=>expect(importProgress(exportProgress(state))).toMatchObject(state));it("rejects unrelated JSON",()=>expect(()=>importProgress('{"hello":"world"}')).toThrow("Invalid BioAcademy backup."));});
