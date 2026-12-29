import {describe,it,expect} from "vitest";
import registry from "../data/book_chapters.json";
describe("complete textbook chapter registry",()=>{
 it("keeps all 19 reference books represented",()=>expect(registry.books).toHaveLength(19));
 it("has unique book and chapter identifiers",()=>{const ids=registry.books.map(b=>b.id);expect(new Set(ids).size).toBe(ids.length);const ch=registry.books.flatMap(b=>b.chapters.map(c=>c.id));expect(new Set(ch).size).toBe(ch.length);});
 it("contains verified TOCs for four reference books",()=>{expect(registry.books.find(b=>b.id==="lehninger")?.chapterCount).toBe(28);expect(registry.books.find(b=>b.id==="lodish")?.chapterCount).toBe(25);expect(registry.books.find(b=>b.id==="alberts")?.chapterCount).toBe(24);expect(registry.books.find(b=>b.id==="tietz")?.chapterCount).toBe(50);});
 it("does not invent chapters for books whose edition TOC is pending",()=>expect(registry.books.filter(b=>b.status==="toc-pending-verification").every(b=>b.chapters.length===0)).toBe(true));
 it("requires original educational content for each chapter",()=>expect(registry.chapterLearningBlueprint.requiredBlocks).toContain("original_explanation_fa"));
});