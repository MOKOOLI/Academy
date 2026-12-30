export const LOCAL_OLLAMA_ENDPOINT="http://127.0.0.1:11434";
export type LocalTeacherOptions={model:string;topic:string;learnerAnswer:string;language:"fa"|"en";focus?:string;fetcher?:typeof fetch};
type OllamaModelsPayload={models?:Array<{name?:unknown}>};
type OllamaChatPayload={message?:{content?:unknown};error?:unknown};
function validateModel(model:string){if(typeof model!=="string"||!model.trim()||model.length>120||/\s/.test(model))throw new Error("Choose a valid local model name.");}
export async function listLocalOllamaModels(fetcher:typeof fetch=fetch):Promise<string[]>{
 let response:Response;try{response=await fetcher(LOCAL_OLLAMA_ENDPOINT+"/api/tags",{method:"GET",headers:{Accept:"application/json"}});}catch{throw new Error("Could not reach Ollama at 127.0.0.1:11434. Start Ollama locally and allow this BioAcademy origin in OLLAMA_ORIGINS.");}
 if(!response.ok)throw new Error("Local Ollama returned HTTP "+response.status+".");
 const data=await response.json() as OllamaModelsPayload;
 return Array.isArray(data.models)?[...new Set(data.models.map(x=>typeof x?.name==="string"?x.name.trim():"").filter(x=>!!x&&x.length<=120))].sort():[];
}
export async function askLocalTeacher(options:LocalTeacherOptions):Promise<string>{
 validateModel(options.model);
 const topic=options.topic.trim(),answer=options.learnerAnswer.trim();
 if(topic.length<2||topic.length>120)throw new Error("Enter a concept between 2 and 120 characters.");
 if(answer.length<20||answer.length>5000)throw new Error("Write a meaningful explanation between 20 and 5,000 characters first.");
 if(options.focus&&options.focus.length>1200)throw new Error("The remediation focus is too long.");
 const system=options.language==="fa"
 ?"تو مربی سقراطی علوم زیستی هستی. فقط به زبان فارسی پاسخ بده. توضیح یادگیرنده را با احترام بررسی کن: ۱) یک نقطه قوت مشخص، ۲) یک شکاف یا ابهام احتمالی، ۳) یک پرسش سقراطی بعدی که یادگیرنده را به استدلال مستقل وادارد. اگر شواهد کافی نداری، عدم قطعیت را صریح بگو. واقعیت، داده، منبع یا DOI نساز. از تشخیص پزشکی یا توصیه درمانی خودداری کن. امتیاز روبریک محلی صرفاً سرنخ بازآموزی است و اثبات درستی پاسخ نیست."
 :"You are a Socratic life-sciences learning coach. Reply only in English. Respectfully review the learner's explanation with: (1) one specific strength, (2) one possible gap or ambiguity, and (3) one next Socratic question that encourages independent reasoning. State uncertainty when evidence is insufficient. Never invent facts, data, references, or DOIs. Do not provide diagnosis or treatment advice. A local rubric score is only a remediation hint, not proof that the answer is correct.";
 const user=["Concept: "+topic,"Learner explanation: "+answer,options.focus?"Recorded remediation focus (not a verified diagnosis): "+options.focus:"No recorded remediation focus."].join("\n\n");
 let response:Response;try{response=await(options.fetcher??fetch)(LOCAL_OLLAMA_ENDPOINT+"/api/chat",{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({model:options.model,stream:false,messages:[{role:"system",content:system},{role:"user",content:user}]})});}catch{throw new Error("The local AI request failed. Check that Ollama is running and that OLLAMA_ORIGINS permits this app.");}
 if(!response.ok)throw new Error("Local Ollama returned HTTP "+response.status+".");
 const data=await response.json() as OllamaChatPayload;
 if(typeof data.error==="string"&&data.error)throw new Error(data.error.slice(0,300));
 const content=data.message?.content;
 if(typeof content!=="string"||!content.trim())throw new Error("The local model returned an empty response.");
 return content.trim().slice(0,8000);
}
