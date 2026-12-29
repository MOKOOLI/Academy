import {describe,it,expect} from "vitest";
import {addMechanismEdge,addMechanismNode,analyzeMechanismMap,emptyMechanismMap,mechanismMapKey,parseMechanismMap} from "./mechanismMap";
const graph=()=>{let m=emptyMechanismMap("c1");m=addMechanismNode(m,"Glucose","input","n1");m=addMechanismNode(m,"Glycolysis","process","n2");m=addMechanismNode(m,"Pyruvate","output","n3");m=addMechanismEdge(m,"n1","n2","converted through","e1");m=addMechanismEdge(m,"n2","n3","produces","e2");return m;};
describe("visual mechanism reconstruction model",()=>{
 it("builds a connected input-process-output chain",()=>{const a=analyzeMechanismMap(graph());expect(a.ready).toBe(true);expect(a.nodeCount).toBe(3);expect(a.edgeCount).toBe(2);});
 it("flags missing scientific inputs and outputs",()=>{const m=emptyMechanismMap("c1");expect(analyzeMechanismMap(m).issues).toHaveLength(4);});
 it("rejects empty or one-character node labels",()=>expect(()=>addMechanismNode(emptyMechanismMap("c1")," ","process","n1")).toThrow());
 it("rejects duplicate node ids",()=>{const m=addMechanismNode(emptyMechanismMap("c1"),"Alpha","input","n1");expect(()=>addMechanismNode(m,"Beta","output","n1")).toThrow();});
 it("requires existing nodes and prevents self links",()=>{const m=addMechanismNode(emptyMechanismMap("c1"),"Alpha","input","n1");expect(()=>addMechanismEdge(m,"n1","missing","causes","e1")).toThrow();expect(()=>addMechanismEdge(m,"n1","n1","causes","e1")).toThrow();});
 it("requires meaningful labeled relationships",()=>{const m=graph();expect(()=>addMechanismEdge(m,"n1","n3"," ","e3")).toThrow();});
 it("rejects duplicate relationships and edge ids",()=>{const m=graph();expect(()=>addMechanismEdge(m,"n1","n2","converted through","e3")).toThrow();expect(()=>addMechanismEdge(m,"n1","n3","leads to","e1")).toThrow();});
 it("identifies orphan concepts",()=>{const m=addMechanismNode(graph(),"ATP","regulator","n4");expect(analyzeMechanismMap(m).orphanNodeIds).toEqual(["n4"]);});
 it("allows cyclic mechanisms but still checks connectivity",()=>{const m=addMechanismEdge(graph(),"n3","n1","feeds back to","e3");expect(analyzeMechanismMap(m).ready).toBe(true);});
 it("uses a stable chapter-specific storage key",()=>expect(mechanismMapKey("c1")).toContain("c1"));
 it("recovers from corrupt persisted data",()=>expect(parseMechanismMap("{bad","c1").nodes).toEqual([]));
 it("filters edges whose endpoints do not exist",()=>{const m=parseMechanismMap(JSON.stringify({chapterId:"c1",nodes:[{id:"n1",label:"A",kind:"input"}],edges:[{id:"e1",from:"n1",to:"missing",label:"x"}]}),"c1");expect(m.edges).toEqual([]);});
});
