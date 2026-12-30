export type TranscriptCue={id:string;startMs:number;endMs:number;text:string};
export type TranscriptParseResult={cues:TranscriptCue[];durationMs:number;format:"srt"|"vtt"};
const MAX_BYTES=2_000_000,MAX_CUES=20_000;
function timestamp(value:string):number|null{
 const raw=value.trim();
 const full=raw.match(/^(\d{1,2}):(\d{2}):(\d{2})[,.](\d{3})$/);
 const short=raw.match(/^(\d{1,2}):(\d{2})[,.](\d{3})$/);
 if(!full&&!short)return null;
 const hours=full?Number(full[1]):0,minutes=Number(full?full[2]:short![1]),seconds=Number(full?full[3]:short![2]),ms=Number(full?full[4]:short![3]);
 if(minutes>59||seconds>59)return null;
 return ((hours*60+minutes)*60+seconds)*1000+ms;
}
function cleanText(value:string){return value.replace(/<\/?(?:i|b|u|strong|em|c(?:\.[\w-]+)?|v(?:\s+[^>]*)?|lang(?:\s+[^>]*)?)>/gi,"").replace(/<\d{2}:\d{2}:\d{2}[,.]\d{3}>/g,"").replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&nbsp;/g," ").replace(/\s+/g," ").trim();}
export function parseSubtitleTranscript(input:string):TranscriptParseResult{
 if(typeof input!=="string"||!input.trim())throw new Error("Subtitle file is empty.");
 if(new TextEncoder().encode(input).byteLength>MAX_BYTES)throw new Error("Subtitle file exceeds the 2 MB limit.");
 const normalized=input.replace(/^\uFEFF/,"").replace(/\r\n?/g,"\n").trim();
 const isVtt=/^WEBVTT(?:\s|$)/.test(normalized);
 if(!isVtt&&!/\d{1,2}:\d{2}:\d{2}[,.]\d{3}\s+-->/.test(normalized))throw new Error("Unsupported subtitle format. Import a valid SRT or WebVTT file.");
 const blocks=normalized.split(/\n\s*\n/),cues:TranscriptCue[]=[];
 for(const block of blocks){
  const lines=block.split("\n").map(x=>x.trimEnd()),timingIndex=lines.findIndex(x=>x.includes("-->"));
  if(timingIndex<0)continue;
  const match=lines[timingIndex].match(/^\s*(\S+)\s+-->\s+(\S+)(?:\s+.*)?$/);
  if(!match)continue;
  const startMs=timestamp(match[1]),endMs=timestamp(match[2]);
  if(startMs===null||endMs===null||endMs<=startMs)continue;
  const text=cleanText(lines.slice(timingIndex+1).join(" "));
  if(!text)continue;
  cues.push({id:"cue-"+(cues.length+1),startMs,endMs,text});
  if(cues.length>MAX_CUES)throw new Error("Subtitle file contains more than 20,000 cues.");
 }
 cues.sort((a,b)=>a.startMs-b.startMs||a.endMs-b.endMs);
 if(!cues.length)throw new Error("No valid subtitle cues were found.");
 return{cues,durationMs:Math.max(...cues.map(x=>x.endMs)),format:isVtt?"vtt":"srt"};
}
export function formatCueTime(ms:number){const safe=Math.max(0,Math.floor(ms)),h=Math.floor(safe/3600000),m=Math.floor(safe%3600000/60000),s=Math.floor(safe%60000/1000);return[h,m,s].map(x=>String(x).padStart(2,"0")).join(":");}
export function searchTranscript(cues:TranscriptCue[],query:string){const q=query.trim().toLocaleLowerCase();return q?cues.filter(c=>c.text.toLocaleLowerCase().includes(q)):cues;}
