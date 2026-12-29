import {describe,it,expect} from "vitest";
import books from "../data/books.json";
import registry from "../data/book_chapters.json";
import curriculum from "../data/curriculum.json";
import research from "../data/research_sources.json";

describe("cross-catalogue data integrity",()=>{
 it("keeps the bibliographic catalogue and chapter registry aligned",()=>{
  expect(books.books).toHaveLength(19);
  expect(registry.books).toHaveLength(books.books.length);
  expect(new Set(books.books.map(x=>x.id)).size).toBe(books.books.length);
  expect(new Set(registry.books.map(x=>x.id)).size).toBe(registry.books.length);
  expect(registry.books.map(x=>x.id).sort()).toEqual(books.books.map(x=>x.id).sort());
 });
 it("requires complete, unique chapter identifiers and consistent chapter counts",()=>{
  const all=registry.books.flatMap(book=>book.chapters);
  expect(all.length).toBe(413);
  expect(new Set(all.map(x=>x.id)).size).toBe(all.length);
  for(const book of registry.books){
   expect(book.chapterCount).toBe(book.chapters.length);
   for(const chapter of book.chapters){
    expect(chapter.id.trim().length).toBeGreaterThan(0);
    expect(chapter.title.trim().length).toBeGreaterThan(0);
    expect(Number.isInteger(chapter.number)).toBe(true);
    expect(chapter.number).toBeGreaterThan(0);
   }
  }
 });
 it("marks only the 28 Lehninger chapters as authored lesson drafts",()=>{
  const drafts=registry.books.flatMap(book=>book.chapters.filter(ch=>ch.learningStatus==="lesson-draft"));
  expect(drafts).toHaveLength(28);
  expect(drafts.every(ch=>ch.id.startsWith("lehninger-"))).toBe(true);
  expect(registry.books.find(book=>book.id==="lehninger")?.chapters).toHaveLength(28);
 });
 it("keeps all curriculum domain labels bilingual and domain IDs unique",()=>{
  const ids=curriculum.domains.map(domain=>domain.id);
  expect(new Set(ids).size).toBe(ids.length);
  for(const domain of curriculum.domains){
   expect(domain.title.fa.trim().length).toBeGreaterThan(0);
   expect(domain.title.en.trim().length).toBeGreaterThan(0);
  }
 });
 it("keeps research source IDs unique and documentation links secure",()=>{
  expect(new Set(research.sources.map(source=>source.id)).size).toBe(research.sources.length);
  for(const source of research.sources){
   expect(source.name.trim().length).toBeGreaterThan(0);
   expect(source.docs).toMatch(/^https:\/\//);
   expect(source.endpoint).toMatch(/^https:\/\//);
  }
 });
 it("declares that learner notes and personal data are not sent to research services",()=>{
  expect(research.policy).toMatch(/must not transmit learner notes or personal data/i);
 });
});
