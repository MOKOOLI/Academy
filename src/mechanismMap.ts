export type MechanismNodeKind="input"|"process"|"regulator"|"output"|"location";
export type MechanismNode={id:string;label:string;kind:MechanismNodeKind};
export type MechanismEdge={id:string;from:string;to:string;label:string};
export type MechanismMap={chapterId:string;nodes:MechanismNode[];edges:MechanismEdge[];updatedAt:string};
export type MechanismAnalysis={nodeCount:number;edgeCount:number;orphanNodeIds:string[];issues:string[];ready:boolean};
export function emptyMechanismMap(chapterId:string):MechanismMap{return {chapterId,nodes:[],edges:[],updatedAt:""};}
export function addMechanismNode(map:MechanismMap,label:string,kind:MechanismNodeKind,id:string):MechanismMap{
 const name=label.trim();if(name.length<2)throw new Error("Node label must contain at least two characters.");
 if(map.nodes.some(n=>n.id===id))throw new Error("Node identifier already exists.");
 return {...map,nodes:[...map.nodes,{id,label:name,kind}]};
}
export function addMechanismEdge(map:MechanismMap,from:string,to:string,label:string,id:string):MechanismMap{
 const relation=label.trim();if(!map.nodes.some(n=>n.id===from)||!map.nodes.some(n=>n.id===to))throw new Error("Both connected nodes must exist.");
 if(from===to)throw new Error("A node cannot connect to itself.");
 if(relation.length<2)throw new Error("Relationship label must contain at least two characters.");
 if(map.edges.some(e=>e.from===from&&e.to===to&&e.label.toLowerCase()===relation.toLowerCase()))throw new Error("This relationship already exists.");
 if(map.edges.some(e=>e.id===id))throw new Error("Edge identifier already exists.");
 return {...map,edges:[...map.edges,{id,from,to,label:relation}]};
}
export function analyzeMechanismMap(map:MechanismMap):MechanismAnalysis{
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
export function parseMechanismMap(raw:string|null,chapterId:string):MechanismMap{
 try{const value=JSON.parse(raw||"null");if(!value||value.chapterId!==chapterId||!Array.isArray(value.nodes)||!Array.isArray(value.edges))return emptyMechanismMap(chapterId);
 const nodes=value.nodes.filter((n:any)=>n&&typeof n.id==="string"&&typeof n.label==="string"&&["input","process","regulator","output","location"].includes(n.kind));
 const ids=new Set(nodes.map((n:MechanismNode)=>n.id));const edges=value.edges.filter((e:any)=>e&&typeof e.id==="string"&&ids.has(e.from)&&ids.has(e.to)&&typeof e.label==="string");
 return {chapterId,nodes,edges,updatedAt:typeof value.updatedAt==="string"?value.updatedAt:""};
 }catch{return emptyMechanismMap(chapterId);}
}
