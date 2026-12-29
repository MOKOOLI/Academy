import { describe, expect, it } from "vitest";
import books from "../../data/books.json";
import curriculum from "../../data/curriculum.json";
describe("starter catalogue",()=>{
it("has unique stable book ids",()=>{const ids=books.books.map(b=>b.id);expect(new Set(ids).size).toBe(ids.length);expect(ids.length).toBeGreaterThanOrEqual(15);});
it("starts with biochemistry and extends to cell biology",()=>{expect(curriculum.domains[0].id).toBe("biochemistry");expect(curriculum.domains.some(d=>d.id==="cell-biology")).toBe(true);});
it("stores metadata rather than copyrighted full text",()=>{expect(books.policy).toMatch(/Bibliographic metadata/);});
});
