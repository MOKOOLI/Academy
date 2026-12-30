import{describe,it,expect}from"vitest";import{buildPrerequisitePlan,nextRecommendedUnit,type LearningUnit}from"./learningPathEngine";
const units:LearningUnit[]=[{id:"a",title:"Foundations",prerequisites:[],available:true},{id:"b",title:"Proteins",prerequisites:["a"],available:true},{id:"c",title:"Enzymes",prerequisites:["b"],available:true},{id:"d",title:"Advanced topic",prerequisites:["c"],available:false}];
describe("prerequisite-aware learning pathway",()=>{
 it("topologically orders prerequisites before dependent units",()=>expect(buildPrerequisitePlan(units).ordered.map(x=>x.id)).toEqual(["a","b","c","d"]));
 it("unlocks only available units whose prerequisites are completed",()=>{const p=buildPrerequisitePlan(units,["a"]);expect(p.unlocked).toEqual(["b"]);expect(p.blocked.find(x=>x.unit.id==="c")?.missing).toEqual(["b"]);});
 it("recommends the next available unlocked unit",()=>expect(nextRecommendedUnit(buildPrerequisitePlan(units),["a"])?.id).toBe("b"));
 it("does not unlock a blueprint marked unavailable",()=>expect(buildPrerequisitePlan(units,["a","b","c"]).unlocked).toEqual([]));
 it("rejects duplicate IDs, unknown prerequisites and cycles",()=>{expect(()=>buildPrerequisitePlan([...units,units[0]])).toThrow();expect(()=>buildPrerequisitePlan([{id:"x",title:"x",prerequisites:["z"],available:true}])).toThrow();expect(()=>buildPrerequisitePlan([{id:"x",title:"x",prerequisites:["y"],available:true},{id:"y",title:"y",prerequisites:["x"],available:true}])).toThrow();});
});
