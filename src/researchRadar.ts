export type ResearchWork={id:string;title:string;authors:string;year:string;doi:string;pmid:string;pmcid:string;abstract:string;isOpenAccess:boolean;sourceUrl:string;fullTextUrl:string};
export interface ResearchStore{getItem(key:string):string|null;setItem(key:string,value:string):void;}
const CACHE="bioacademy.research-radar.cache.v1",LAST="bioacademy.research-radar.last-request.v1",TTL=21600000,COOLDOWN=1500;
function storeOf(s?:ResearchStore){return s??(typeof localStorage!=="undefined"?localStorage:undefined);}
function mapRecord(r:Record<string,unknown>):ResearchWork{const doi=typeof r.doi==="string"?r.doi:"",pmid=typeof r.pmid==="string"?r.pmid:"",pmcid=typeof r.pmcid==="string"?r.pmcid:"";return{id:String(r.id??doi??pmid??pmcid),title:String(r.title??"Untitled record"),authors:String(r.authorString??"Author information unavailable"),year:String(r.firstPublicationDate??"").slice(0,4),doi,pmid,pmcid,abstract:String(r.abstractText??""),isOpenAccess:String(r.isOpenAccess??"").toLowerCase()==="y",sourceUrl:pmid?"https://europepmc.org/article/MED/"+encodeURIComponent(pmid):doi?"https://doi.org/"+encodeURIComponent(doi):"https://europepmc.org/",fullTextUrl:pmcid?"https://pmc.ncbi.nlm.nih.gov/articles/"+encodeURIComponent(pmcid)+"/":""};}
export async function searchResearch(query:string,options:{fetcher?:typeof fetch;store?:ResearchStore;now?:()=>number;limit?:number}={}){
 const q=query.trim().replace(/\s+/g," ");if(q.length<3)throw new Error("Enter at least 3 characters to search.");if(q.length>240)throw new Error("Search query is too long (maximum 240 characters).");
 const store=storeOf(options.store),now=options.now??Date.now,stamp=now(),key=q.toLowerCase();
 if(store){try{const c=JSON.parse(store.getItem(CACHE)||"{}") as Record<string,{at:number;works:ResearchWork[]}>;if(c[key]&&stamp-c[key].at<TTL)return{works:c[key].works,cached:true,retrievedAt:new Date(c[key].at).toISOString()};}catch{}}
 if(store){try{const last=Number(store.getItem(LAST)||0);if(last&&stamp-last<COOLDOWN)throw new Error("Please wait briefly before sending another literature search.");store.setItem(LAST,String(stamp));}catch(e){if(e instanceof Error&&e.message.startsWith("Please wait"))throw e;}}
 const params=new URLSearchParams({query:q,format:"json",resultType:"core",pageSize:String(Math.min(50,Math.max(1,options.limit??20)))});
 const res=await(options.fetcher??fetch)("https://www.ebi.ac.uk/europepmc/webservices/rest/search?"+params,{headers:{Accept:"application/json"}});
 if(!res.ok)throw new Error(res.status===429?"The literature service rate-limited this request. Try again later.":`Literature service returned HTTP ${res.status}.`);
 const data=await res.json() as {resultList?:{result?:Record<string,unknown>[]}},works=(data.resultList?.result??[]).map(mapRecord).filter(x=>x.title!=="Untitled record"),retrievedAt=new Date(stamp).toISOString();
 if(store){try{const c=JSON.parse(store.getItem(CACHE)||"{}") as Record<string,{at:number;works:ResearchWork[]}>;c[key]={at:stamp,works};store.setItem(CACHE,JSON.stringify(Object.fromEntries(Object.entries(c).sort((a,b)=>b[1].at-a[1].at).slice(0,30))));}catch{}}
 return{works,cached:false,retrievedAt};
}