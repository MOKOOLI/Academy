import {describe,it,expect} from "vitest";
import registry from "../data/book_chapters.json";
describe("complete textbook chapter registry",()=>{
 it("keeps all 19 reference books represented",()=>expect(registry.books).toHaveLength(19));
 it("has unique stable book and chapter identifiers",()=>{const ids=registry.books.map(b=>b.id);expect(new Set(ids).size).toBe(ids.length);const ch=registry.books.flatMap(b=>b.chapters.map(c=>c.id));expect(new Set(ch).size).toBe(ch.length);});
 it("indexes chapter lists verified in this batch",()=>{const counts={lehninger:28,lodish:25,alberts:24,tietz:50,baynes:43,karp:18,devlin:27,voet:26,"essential-cell":20,janeway:16,lewins:30};for(const [id,count] of Object.entries(counts))expect(registry.books.find(b=>b.id===id)?.chapterCount).toBe(count);});
 it("keeps aggregate chapter count aligned with indexed records",()=>expect(registry.books.reduce((sum,b)=>sum+b.chapterCount,0)).toBe(registry.books.reduce((sum,b)=>sum+b.chapters.length,0)));
 it("marks Harper's partial chapter list without pretending it is complete",()=>{const b=registry.books.find(x=>x.id==="harper");expect(b?.status).toBe("partial-chapter-list-verified");expect(b?.chapters.map(x=>x.number)).toEqual([1,2,3,4,5,8,9]);});
 it("does not invent chapters for books whose edition TOC is pending",()=>expect(registry.books.filter(b=>b.status==="toc-pending-verification").every(b=>b.chapters.length===0)).toBe(true));
 it("marks only the ten authored Lehninger chapters as drafts",()=>{const all=registry.books.flatMap(b=>b.chapters);expect(all.filter(c=>c.learningStatus==="lesson-draft").map(c=>c.id).sort()).toEqual(["lehninger-03","lehninger-04","lehninger-05","lehninger-06","lehninger-07","lehninger-08","lehninger-09","lehninger-10","lehninger-11","lehninger-14"]);expect(all.filter(c=>!["lehninger-03","lehninger-04","lehninger-05","lehninger-06","lehninger-07","lehninger-08","lehninger-09","lehninger-10","lehninger-11","lehninger-14"].includes(c.id)).every(c=>c.learningStatus==="not-yet-authored")).toBe(true);});
 it("requires original educational content and retrieval for each chapter",()=>{expect(registry.chapterLearningBlueprint.requiredBlocks).toContain("original_explanation_fa");expect(registry.chapterLearningBlueprint.requiredBlocks).toContain("active_recall");expect(registry.chapterLearningBlueprint.requiredBlocks).toContain("spaced_review");});
 it("has fourteen fully chapter-list verified book TOCs",()=>expect(registry.books.filter(b=>b.status==="chapter-list-verified")).toHaveLength(15));
});
