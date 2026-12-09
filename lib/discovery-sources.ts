export type SearchProfile={username:string;url:string;title:string;sourceUrl?:string};
const reserved=new Set(['p','reel','reels','stories','explore','accounts','direct','about','developer','developers','legal','privacy','terms','web','challenge','share','tv']);
export function instagramProfile(raw:unknown):{username:string;url:string}|null{
 if(typeof raw!=='string')return null;try{const u=new URL(raw);if(u.protocol!=='https:'||!['instagram.com','www.instagram.com'].includes(u.hostname)||u.username||u.password||u.port)return null;
 const parts=u.pathname.split('/').filter(Boolean);if(parts.length!==1)return null;const username=decodeURIComponent(parts[0]).toLowerCase();
 if(reserved.has(username)||!/^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z0-9._]{1,30}$/.test(username))return null;
 return {username,url:`https://www.instagram.com/${username}/`};}catch{return null;}
}
// Only actual search sources/citations are accepted; model-written profile URLs are not evidence.
export function searchProfiles(output:unknown):SearchProfile[]{
 if(!Array.isArray(output))return [];const sources:any[]=[];
 for(const item of output){if(item?.type==='web_search_call'&&Array.isArray(item.action?.sources))sources.push(...item.action.sources);
 if(item?.type==='message'&&Array.isArray(item.content))for(const c of item.content)if(Array.isArray(c?.annotations))sources.push(...c.annotations.filter((a:any)=>a.type==='url_citation'));}
 const unique=new Map<string,SearchProfile>();for(const s of sources){const p=instagramProfile(s.url);if(p&&!unique.has(p.username))unique.set(p.username,{...p,title:typeof s.title==='string'?s.title.slice(0,180):`@${p.username}`});}
 return [...unique.values()].slice(0,8);
}
export function publicWebsite(raw:unknown):URL|null{if(typeof raw!=='string')return null;try{const u=new URL(raw);const h=u.hostname.toLowerCase();if(u.protocol!=='https:'||u.port||u.username||u.password||!h.includes('.')||h.includes(':')||/^[\d.]+$/.test(h)||/(^|\.)(localhost|local|internal|test|example|invalid|instagram\.com|facebook\.com|pictame\.com|picuki\.com|imginn\.com)$/.test(h)||h.endsWith('.local'))return null;return u;}catch{return null;}}
export function websiteSources(output:unknown):{url:string;title:string}[]{if(!Array.isArray(output))return [];const urls=new Map<string,{url:string;title:string}>();for(const item of output){const sources=item?.type==='web_search_call'?item.action?.sources:[];for(const source of Array.isArray(sources)?sources:[]){const u=publicWebsite(source?.url);if(u&&!urls.has(u.hostname))urls.set(u.hostname,{url:u.href,title:typeof source.title==='string'?source.title.slice(0,180):u.hostname});}}return [...urls.values()].slice(0,8);}
export function linkedProfiles(html:string,source:{url:string;title:string}):SearchProfile[]{const found=new Map<string,SearchProfile>();for(const m of html.matchAll(/<a\b[^>]*\bhref\s*=\s*["']([^"']+)["'][^>]*>/gi)){const raw=m[1].replace(/&amp;/g,'&').replace(/^\/\//,'https://');const p=instagramProfile(raw);if(p&&!found.has(p.username))found.set(p.username,{...p,title:source.title,sourceUrl:source.url});}return [...found.values()].slice(0,3);}
