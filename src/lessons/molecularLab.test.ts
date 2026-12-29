import {describe,it,expect} from "vitest";
import {complementDna,normalizeDna,substituteBase,transcribeCodingDna,translateCodingDna} from "./molecularLab";
describe("molecular information teaching lab",()=>{
 it("validates and normalizes coding DNA",()=>{expect(normalizeDna("atg gaa\n ttt")).toBe("ATGGAATTT");expect(()=>normalizeDna("ATGX")).toThrow();expect(()=>normalizeDna("ATGG")).toThrow();});
 it("builds the complementary DNA strand and RNA transcript",()=>{expect(complementDna("ATGCCCTAA")).toBe("TACGGGATT");expect(transcribeCodingDna("ATGCCCTAA")).toBe("AUGCCCUAA");});
 it("translates codons and stops at the first stop codon",()=>{expect(translateCodingDna("ATGGAACTGTAA").protein).toBe("M-E-L");expect(translateCodingDna("ATGGAACTGTAA").stopped).toBe(true);});
 it("handles substitutions and rejects out-of-range positions",()=>{expect(substituteBase("ATGGAA",4,"C")).toBe("ATGCAA");expect(()=>substituteBase("ATGGAA",0,"C")).toThrow();expect(()=>substituteBase("ATGGAA",7,"C")).toThrow();});
});
