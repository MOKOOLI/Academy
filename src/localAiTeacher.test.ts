import{describe,it,expect,vi}from"vitest";import{askLocalTeacher,listLocalOllamaModels,LOCAL_OLLAMA_ENDPOINT}from"./localAiTeacher";import{retrieveTeacherEvidence}from"./teacherKnowledge";
const response=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json"}});
describe("optional local Ollama teacher",()=>{
 it("discovers unique valid local model names only on explicit invocation",async()=>{const fetcher=vi.fn(async()=>response({models:[{name:"qwen2.5:3b"},{name:"qwen2.5:3b"},{name:""},{name:4}]}));expect(await listLocalOllamaModels(fetcher)).toEqual(["qwen2.5:3b"]);expect(fetcher).toHaveBeenCalledWith(LOCAL_OLLAMA_ENDPOINT+"/api/tags",expect.objectContaining({method:"GET"}));});
 it("sends only the selected model, topic, answer and transparent focus to localhost",async()=>{let body:any;const fetcher=vi.fn(async(_url:any,init:any)=>{body=JSON.parse(init.body);return response({message:{content:"یک پرسش سقراطی"}});});const out=await askLocalTeacher({model:"qwen2.5:3b",topic:"enzyme kinetics",learnerAnswer:"The rate depends on substrate concentration and enzyme saturation.",language:"fa",focus:"causal reasoning",fetcher});expect(out).toBe("یک پرسش سقراطی");expect(body.model).toBe("qwen2.5:3b");expect(body.stream).toBe(false);expect(body.messages[1].content).toContain("causal reasoning");expect(fetcher.mock.calls[0][0]).toBe(LOCAL_OLLAMA_ENDPOINT+"/api/chat");});
 it("rejects invalid model, topic and short answer before making a request",async()=>{const fetcher=vi.fn();await expect(askLocalTeacher({model:"bad model",topic:"ATP",learnerAnswer:"A sufficiently long answer to pass this check.",language:"en",fetcher})).rejects.toThrow();await expect(askLocalTeacher({model:"qwen:3b",topic:"x",learnerAnswer:"A sufficiently long answer to pass this check.",language:"en",fetcher})).rejects.toThrow();await expect(askLocalTeacher({model:"qwen:3b",topic:"ATP",learnerAnswer:"short",language:"en",fetcher})).rejects.toThrow();expect(fetcher).not.toHaveBeenCalled();});
 it("explains an unavailable local server and handles model errors",async()=>{await expect(listLocalOllamaModels(async()=>{throw new Error("offline");})).rejects.toThrow(/Start Ollama locally/);await expect(askLocalTeacher({model:"qwen:3b",topic:"ATP",learnerAnswer:"A sufficiently long answer about ATP synthase activity.",language:"en",fetcher:async()=>response({error:"model not found"},404)})).rejects.toThrow(/HTTP 404/);});
 it("does not accept empty model responses",async()=>{await expect(askLocalTeacher({model:"qwen:3b",topic:"ATP",learnerAnswer:"A sufficiently long answer about ATP synthase activity.",language:"en",fetcher:async()=>response({message:{content:" "}})})).rejects.toThrow(/empty response/);});
 it("includes retrieved local lesson passages and citation IDs in the explicit Ollama request",async()=>{
  let body:any;const evidence=retrieveTeacherEvidence("beta oxidation palmitate", "en");
  const fetcher=vi.fn(async(_url:any,init:any)=>{body=JSON.parse(init.body);return response({message:{content:"The beta-oxidation spiral shortens the chain by two carbons [E1]."}});});
  await askLocalTeacher({model:"qwen2.5:3b",topic:"beta oxidation",learnerAnswer:"Each cycle removes a two-carbon unit and generates reduced cofactors.",language:"en",evidence,fetcher});
  expect(body.messages[1].content).toContain("LOCAL COURSE EVIDENCE");
  expect(body.messages[1].content).toContain("[E1]");
  expect(body.messages[0].content).toContain("never invent an ID");
  expect(body.messages[1].content).toContain("lesson-draft");
 });
});
