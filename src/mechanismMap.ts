export type MechanismNodeKind="input"|"process"|"regulator"|"output"|"location";
export type MechanismNode={id:string;label:string;kind:MechanismNodeKind};
export type MechanismEdge={id:string;from:string;to:string;label:string};
export type MechanismMap={chapterId:string;nodes:MechanismNode[];edges:MechanismEdge[];updatedAt:string};
export type MechanismAnalysis={nodeCount:number;edgeCount:number;orphanNodeIds:string[];issues:string[];ready:boolean};
const kinds:MechanismNodeKind[]=["input","process","regulator","output","location"];
export function emptyMechanismMap(chapterId:string):MechanismMap{return {chapterId,nodes:[],edges:[],updatedAt:""};}
export function addMechanismNode(map:MechanismMap,label:string,kind:MechanismNodeKind,id:string):MechanismMap{
 const name=label.trim();if(name.length<2)throw new Error("Node label must contain at least two characters.");
 if(!id.trim()||map.nodes.some(n=>n.id===id))throw new Error("Node identifier is empty or already exists.");
 if(!kinds.includes(kind))throw new Error("Node kind is invalid.");
 return {...map,nodes:[...map.nodes,{id,label:name,kind}]};
}
export function addMechanismEdge(map:MechanismMap,from:string,to:string,label:string,id:string):MechanismMap{
 const relation=label.trim();if(!map.nodes.some(n=>n.id===from)||!map.nodes.some(n=>n.id===to))throw new Error("Both connected nodes must exist.");
 if(from===to)throw new Error("A node cannot connect to itself.");
 if(relation.length<2)throw new Error("Relationship label must contain at least two characters.");
 if(!id.trim()||map.edges.some(e=>e.id===id))throw new Error("Edge identifier is empty or already exists.");
 if(map.edges.some(e=>e.from===from&&e.to===to&&e.label.toLowerCase()===relation.toLowerCase()))throw new Error("This relationship already exists.");
 return {...map,edges:[...map.edges,{id,from,to,label:relation}]};
}
export function validateMechanismMap(value:unknown,expectedChapterId?:string):value is MechanismMap{
 if(!value||typeof value!=="object")return false;const m=value as Record<string,unknown>;
 if(typeof m.chapterId!=="string"||!m.chapterId.trim()||(expectedChapterId&&m.chapterId!==expectedChapterId)||!Array.isArray(m.nodes)||!Array.isArray(m.edges)||typeof m.updatedAt!=="string")return false;
 const nodes=m.nodes as unknown[],edges=m.edges as unknown[],nodeIds=new Set<string>(),edgeIds=new Set<string>(),relations=new Set<string>();
 for(const raw of nodes){if(!raw||typeof raw!=="object")return false;const n=raw as Record<string,unknown>;if(typeof n.id!=="string"||!n.id.trim()||nodeIds.has(n.id)||typeof n.label!=="string"||n.label.trim().length<2||!kinds.includes(n.kind as MechanismNodeKind))return false;nodeIds.add(n.id);}
 for(const raw of edges){if(!raw||typeof raw!=="object")return false;const e=raw as Record<string,unknown>;if(typeof e.id!=="string"||!e.id.trim()||edgeIds.has(e.id)||typeof e.from!=="string"||typeof e.to!=="string"||!nodeIds.has(e.from)||!nodeIds.has(e.to)||e.from===e.to||typeof e.label!=="string"||e.label.trim().length<2)return false;const key=e.from+"|"+e.to+"|"+e.label.trim().toLowerCase();if(relations.has(key))return false;edgeIds.add(e.id);relations.add(key);}
 return m.updatedAt===""||Number.isFinite(Date.parse(m.updatedAt));
}
export function removeMechanismNode(map:MechanismMap,nodeId:string):MechanismMap{if(!map.nodes.some(n=>n.id===nodeId))return map;return {...map,nodes:map.nodes.filter(n=>n.id!==nodeId),edges:map.edges.filter(e=>e.from!==nodeId&&e.to!==nodeId)};}\nexport function removeMechanismEdge(map:MechanismMap,edgeId:string):MechanismMap{return {...map,edges:map.edges.filter(e=>e.id!==edgeId)};}\nexport function analyzeMechanismMap(map:MechanismMap):MechanismAnalysis{
 const degree=new Map(map.nodes.map(n=>[n.id,0]));for(const e of map.edges){degree.set(e.from,(degree.get(e.from)||0)+1);degree.set(e.to,(degree.get(e.to)||0)+1);}
 const orphanNodeIds=map.nodes.filter(n=>(degree.get(n.id)||0)===0).map(n=>n.id),issues:string[]=[];
 if(map.nodes.length<3)issues.push("برای بازسازی معنادار، دست‌کم سه گره تعریف کن.");
 if(map.edges.length<2)issues.push("حداقل دو رابطه جهت‌دار و دارای برچسب لازم است.");
 if(!map.nodes.some(n=>n.kind==="input"))issues.push("ورودی یا ماده آغازین مکانیسم مشخص نشده است.");
 if(!map.nodes.some(n=>n.kind==="output"))issues.push("خروجی یا پیامد نهایی مکانیسم مشخص نشده است.");
 if(orphanNodeIds.length)issues.push("برخی گره‌ها به شبکه مکانیسم متصل نیستند.");
 return {nodeCount:map.nodes.length,edgeCount:map.edges.length,orphanNodeIds,issues,ready:issues.length===0};
}
export function mechanismMapKey(chapterId:string){return "bioacademy.mechanism-map.v1:"+chapterId;}
export function serializeMechanismMap(map:MechanismMap):string{if(!validateMechanismMap(map))throw new Error("Mechanism map is invalid and cannot be exported.");return JSON.stringify(map,null,2);}
export function importMechanismMap(raw:string,chapterId:string):MechanismMap{
 let value:unknown;try{value=JSON.parse(raw);}catch{throw new Error("فایل یا متن JSON معتبر نیست.");}
 if(!validateMechanismMap(value,chapterId))throw new Error("نقشه واردشده نامعتبر است یا به فصل دیگری تعلق دارد.");
 return value;
}
export function parseMechanismMap(raw:string|null,chapterId:string):MechanismMap{
 try{const value=JSON.parse(raw||"null");if(!validateMechanismMap(value,chapterId))return emptyMechanismMap(chapterId);return value;}catch{return emptyMechanismMap(chapterId);}
}
