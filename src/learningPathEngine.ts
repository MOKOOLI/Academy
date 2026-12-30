export type LearningUnit={id:string;title:string;prerequisites:string[];available:boolean};
export type LearningPathPlan={ordered:LearningUnit[];blocked:Array<{unit:LearningUnit;missing:string[]}>;unlocked:string[]};
export function buildPrerequisitePlan(units:LearningUnit[],completed:string[]=[]):LearningPathPlan{
 if(!Array.isArray(units)||units.some(u=>!u||!u.id.trim()||!u.title.trim()||!Array.isArray(u.prerequisites)||u.prerequisites.some(p=>typeof p!=="string"||!p.trim())))throw new Error("Every learning unit needs an ID, title, and valid prerequisite list.");
 const byId=new Map(units.map(u=>[u.id,u]));if(byId.size!==units.length)throw new Error("Learning unit IDs must be unique.");
 for(const u of units)for(const p of u.prerequisites)if(!byId.has(p))throw new Error("Unknown prerequisite "+p+" for "+u.id+".");
 const visiting=new Set<string>(),visited=new Set<string>(),ordered:LearningUnit[]=[];
 const visit=(id:string)=>{if(visiting.has(id))throw new Error("Learning pathway contains a prerequisite cycle at "+id+".");if(visited.has(id))return;visiting.add(id);const unit=byId.get(id)!;for(const p of unit.prerequisites)visit(p);visiting.delete(id);visited.add(id);ordered.push(unit);};
 for(const u of units)visit(u.id);
 const done=new Set(completed.filter(id=>byId.has(id))),unlocked:string[]=[],blocked:Array<{unit:LearningUnit;missing:string[]}>=[];
 for(const u of ordered){const missing=u.prerequisites.filter(p=>!done.has(p));if(done.has(u.id))continue;if(u.available&&missing.length===0)unlocked.push(u.id);else blocked.push({unit:u,missing});}
 return {ordered,blocked,unlocked};
}
export function nextRecommendedUnit(plan:LearningPathPlan,completed:string[]=[]){const done=new Set(completed);return plan.ordered.find(u=>u.available&&!done.has(u.id)&&u.prerequisites.every(p=>done.has(p)))??null;}
