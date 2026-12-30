import {describe,expect,it} from "vitest";
import {practiceCards} from "./learningPractice";
import {practiceCardsEnglish} from "./learningPractice.en";

describe("bilingual chapter practice cards",()=>{
  it("provides a complete English counterpart for every authored practice card",()=>{
    expect(Object.keys(practiceCardsEnglish).sort()).toEqual(practiceCards.map(card=>card.id).sort());
    for(const card of practiceCards){
      const english=practiceCardsEnglish[card.id];
      expect(english).toBeDefined();
      expect(english.recallPrompt.trim().length).toBeGreaterThan(40);
      expect(english.modelAnswer.trim().length).toBeGreaterThan(80);
      expect(english.keyPoints.length).toBe(card.keyPoints.length);
      expect(english.transferPrompt.trim().length).toBeGreaterThan(30);
      expect(english.transferAnswer.trim().length).toBeGreaterThan(40);
      expect(english.commonTrap.trim().length).toBeGreaterThan(20);
    }
  });

  it("covers Lehninger molecular-information chapters 25–28 with explicit metadata",()=>{
    const molecular=practiceCards.filter(card=>card.chapterId);
    expect(molecular.map(card=>card.chapterId).sort()).toEqual([
      "lehninger-25","lehninger-26","lehninger-27","lehninger-28"
    ]);
    for(const card of molecular){
      expect(card.modeFa?.trim().length).toBeGreaterThan(5);
      expect(card.modeEn?.trim().length).toBeGreaterThan(5);
      expect(["foundational","intermediate","advanced"]).toContain(card.difficulty);
    }
  });

  it("keeps each chapter-specific prompt and answer available in both languages",()=>{
    for(const id of [
      "practice-dna-replication",
      "practice-rna-transcription",
      "practice-translation",
      "practice-gene-regulation"
    ]){
      const card=practiceCards.find(item=>item.id===id);
      const english=practiceCardsEnglish[id];
      expect(card).toBeDefined();
      expect(card?.chapterId).toBeTruthy();
      expect(english.recallPrompt).not.toBe(card?.recallPrompt);
      expect(english.modelAnswer).not.toBe(card?.modelAnswer);
      expect(english.transferPrompt).not.toBe(card?.transferPrompt);
      expect(english.transferAnswer).not.toBe(card?.transferAnswer);
    }
  });
});
