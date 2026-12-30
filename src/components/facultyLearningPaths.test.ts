import {describe,it,expect} from "vitest";
import {facultyCatalog} from "./FacultiesPage";
import {learningPathCatalog} from "./LearningPathsPage";
describe("bilingual faculty and learning-path catalogues",()=>{
 it("keeps every faculty uniquely identified and bilingual",()=>{
  expect(new Set(facultyCatalog.map(x=>x.id)).size).toBe(facultyCatalog.length);
  for(const item of facultyCatalog){expect(item.fa.trim().length).toBeGreaterThan(0);expect(item.en.trim().length).toBeGreaterThan(0);expect(item.descFa.trim().length).toBeGreaterThan(0);expect(item.descEn.trim().length).toBeGreaterThan(0);expect(item.statusFa.trim().length).toBeGreaterThan(0);expect(item.statusEn.trim().length).toBeGreaterThan(0);}
 });
 it("marks only the biochemistry faculty as currently active",()=>{
  expect(facultyCatalog.filter(x=>x.active).map(x=>x.id)).toEqual(["bio"]);
  expect(facultyCatalog.find(x=>x.id==="bio")?.chapters).toBe(28);
 });
 it("keeps every pathway uniquely identified and bilingual",()=>{
  expect(new Set(learningPathCatalog.map(x=>x.id)).size).toBe(learningPathCatalog.length);
  for(const item of learningPathCatalog){expect(item.fa.trim().length).toBeGreaterThan(0);expect(item.en.trim().length).toBeGreaterThan(0);expect(item.descFa.trim().length).toBeGreaterThan(0);expect(item.descEn.trim().length).toBeGreaterThan(0);expect(item.phasesFa.length).toBe(item.phasesEn.length);expect(item.phasesFa.length).toBeGreaterThan(0);for(const phase of [...item.phasesFa,...item.phasesEn])expect(phase.trim().length).toBeGreaterThan(0);}
 });
 it("does not present roadmap-only pathways as released courses",()=>{
  expect(learningPathCatalog.filter(x=>x.active).map(x=>x.id)).toEqual(["biochem-core"]);
 });
});
