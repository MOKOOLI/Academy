import{describe,it,expect}from"vitest";
import{parseSubtitleTranscript,formatCueTime,searchTranscript}from"./videoTranscript";
describe("local subtitle ingestion",()=>{
 it("parses SRT cues, strips simple markup and decodes common entities",()=>{const r=parseSubtitleTranscript("1\n00:00:01,000 --> 00:00:02,500\n<i>ATP &amp; energy</i>\n\n2\n00:00:03,000 --> 00:00:04,000\nOxidation");expect(r.format).toBe("srt");expect(r.cues).toHaveLength(2);expect(r.cues[0].text).toBe("ATP & energy");expect(r.durationMs).toBe(4000);});
 it("parses WebVTT headers, cue identifiers and optional settings",()=>{const r=parseSubtitleTranscript("WEBVTT\n\nintro\n00:00:00.000 --> 00:00:02.000 align:start\nWelcome\n\n00:00:02.000 --> 00:00:03.000\nNext");expect(r.format).toBe("vtt");expect(r.cues.map(x=>x.text)).toEqual(["Welcome","Next"]);});
 it("ignores malformed and empty cues without accepting invalid ranges",()=>{const r=parseSubtitleTranscript("1\n00:00:02,000 --> 00:00:01,000\nBackwards\n\n2\n00:00:03,000 --> 00:00:04,000\nValid");expect(r.cues).toHaveLength(1);});
 it("rejects empty, unsupported, oversized and cue-free files",()=>{expect(()=>parseSubtitleTranscript(" ")).toThrow();expect(()=>parseSubtitleTranscript("hello world")).toThrow();expect(()=>parseSubtitleTranscript("WEBVTT\n\nnot a cue")).toThrow();expect(()=>parseSubtitleTranscript("x".repeat(2_000_001))).toThrow();});
 it("formats timestamps and searches without mutating cue order",()=>{const r=parseSubtitleTranscript("WEBVTT\n\n00:00:01.000 --> 00:00:02.000\nATP synthase\n\n00:00:03.000 --> 00:00:04.000\nGlycolysis");expect(formatCueTime(3661000)).toBe("01:01:01");expect(searchTranscript(r.cues,"ATP").map(x=>x.id)).toEqual(["cue-1"]);expect(r.cues).toHaveLength(2);});
});
