export const TRENDS_SOURCE_URL='https://trends.google.com/trending/rss?geo=JP';
export const TRENDS_PAGE_URL='https://trends.google.com/trending?geo=JP';
export type TrendEntry={term:string;trafficLabel:string;trafficMinimum:number|null;startedAt:string|null};
export type TrendData={entries:TrendEntry[];updatedAt:string;window:string};
export type TrendSnapshot={data:TrendData|null;lastAttemptAt:string|null;failure:string|null};
export interface TrendStore{read():Promise<TrendSnapshot>;claim(window:string,at:string,mode?:'daily'|'manual'):Promise<boolean>;save(data:TrendData):Promise<void>;fail():Promise<void>}
// Midnight UTC is 09:00 in Japan, the scheduled refresh boundary.
export const trendWindow=(now:number)=>new Date(now).toISOString().slice(0,10);
function xmlText(raw:string){return raw.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos);/gi,(_s,e:string)=>{const named:Record<string,string>={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"};if(e[0]!=='#')return named[e.toLowerCase()]??'';const n=e[1].toLowerCase()==='x'?parseInt(e.slice(2),16):parseInt(e.slice(1),10);return n>0&&n<=0x10ffff&&!(n>=0xd800&&n<=0xdfff)?String.fromCodePoint(n):'';}).replace(/[\u0000-\u001f]/g,' ').trim();}
function tag(xml:string,name:string){return xmlText(xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${name}>`,'i'))?.[1]??'');}
export function trafficMinimum(text:string):number|null{const s=text.replace(/,/g,'').trim();const m=s.match(/^(\d+(?:\.\d+)?)\s*(K|M|B|万|億)?\+?$/i);if(!m)return null;const scale:Record<string,number>={K:1e3,M:1e6,B:1e9,'万':1e4,'億':1e8};const n=Number(m[1])*(scale[(m[2]??'').toUpperCase()]??1);return Number.isFinite(n)?n:null;}
export function parseTrends(xml:string):TrendEntry[]{
 if(xml.length>1000000||/<!DOCTYPE|<!ENTITY/i.test(xml)||!/<rss\b/i.test(xml)||!/<channel\b/i.test(xml))throw new Error('TRENDS_INVALID_FEED');
 const entries:TrendEntry[]=[];const seen=new Set<string>();let count=0;
 for(const item of xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)){if(++count>200)break;const term=tag(item[1],'title');if(!term||term.length>160||seen.has(term))continue;seen.add(term);const trafficLabel=tag(item[1],'ht:approx_traffic').slice(0,40);const date=Date.parse(tag(item[1],'pubDate'));entries.push({term,trafficLabel:trafficLabel||'不明',trafficMinimum:trafficMinimum(trafficLabel),startedAt:Number.isFinite(date)?new Date(date).toISOString():null});}
 if(!entries.length)throw new Error('TRENDS_INVALID_FEED');
 // Buckets are approximate; ties retain the publisher's feed order.
 return entries.sort((a,b)=>(b.trafficMinimum??-1)-(a.trafficMinimum??-1)).slice(0,10);
}
export const TREND_COOLDOWN_MS=10*60*1000;
export const nextTrendRefresh=(at:string|null)=>at?new Date(Date.parse(at)+TREND_COOLDOWN_MS).toISOString():null;
export async function updateDailyTrends(store:TrendStore,fetchFeed:()=>Promise<string>,now=Date.now(),mode:'daily'|'manual'='daily'){
 const window=trendWindow(now);const at=new Date(now).toISOString();
 if(!await store.claim(window,at,mode))return {status:mode==='manual'?'cooldown' as const:'already_attempted' as const,snapshot:await store.read()};
 try{const entries=parseTrends(await fetchFeed());await store.save({entries,updatedAt:at,window});return {status:'updated' as const,snapshot:await store.read()};}
 catch{await store.fail();return {status:'failed' as const,snapshot:await store.read()};}
}
