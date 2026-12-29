import {describe,it,expect} from "vitest";
import registry from "../data/book_chapters.json";
describe("complete textbook chapter registry",()=>{
 it("keeps all 19 reference books represented",()=>expect(registry.books).toHaveLength(19));
 it("has unique stable book and chapter identifiers",()=>{const ids=registry.books.map(b=>b.id);expect(new Set(ids).size).toBe(ids.length);const ch=registry.books.flatMap(b=>b.chapters.map(c=>c.id));expect(new Set(ch).size).toBe(ch.length);});
 it("indexes all chapter titles verified in this batch",()=>{expect(registry.books.find(b=>b.id==="lehninger")?.chapterCount).toBe(28);expect(registry.books.find(b=>b.id==="lodish")?.chapterCount).toBe(25);expect(registry.books.find(b=>b.id==="alberts")?.chapterCount).toBe(24);expect(registry.books.find(b=>b.id==="tietz")?.chapterCount).toBe(50);expect(registry.books.find(b=>b.id==="baynes")?.chapterCount).toBe(43);expect(registry.books.find(b=>b.id==="karp")?.chapterCount).toBe(18);expect(registry.books.find(b=>b.id==="devlin")?.chapterCount).toBe(27);});
 it("keeps aggregate chapter count aligned with indexed records",()=>expect(registry.books.reduce((sum,b)=>sum+b.chapterCount,0)).toBe(215));
 it("does not invent chapters for books whose edition TOC is pending",()=>expect(registry.books.filter(b=>b.status==="toc-pending-verification").every(b=>b.chapters.length===0)).toBe(true));
 it("marks indexed titles as not-yet-authored rather than claiming complete lessons",()=>expect(registry.books.flatMap(b=>b.chapters).every(c=>c.learningStatus==="not-yet-authored")).toBe(true));
 it("requires original educational content and retrieval for each chapter",()=>{expect(registry.chapterLearningBlueprint.requiredBlocks).toContain("original_explanation_fa");expect(registry.chapterLearningBlueprint.requiredBlocks).toContain("active_recall");expect(registry.chapterLearningBlueprint.requiredBlocks).toContain("spaced_review");});
 it("has seven chapter-level verified book TOCs",()=>expect(registry.books.filter(b=>b.status==="chapter-list-verified")).toHaveLength(7));
});
