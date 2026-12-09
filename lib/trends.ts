import {env} from 'cloudflare:workers';
import {TRENDS_SOURCE_URL,TRENDS_PAGE_URL,nextTrendRefresh,updateDailyTrends,type TrendData,type TrendSnapshot,type TrendStore} from './trends-core';
const id='google-jp-v2';
async function storage():Promise<TrendStore>{if(!env.DB)throw new Error('SETTINGS_UNAVAILABLE');const db=env.DB;await db.prepare('CREATE TABLE IF NOT EXISTS daily_trends (id TEXT PRIMARY KEY,payload TEXT,last_attempt_window TEXT,last_attempt_at TEXT,failure TEXT)').run();
 return {
 async read(){const r=await db.prepare('SELECT payload,last_attempt_at,failure FROM daily_trends WHERE id=?').bind(id).first<{payload:string|null;last_attempt_at:string|null;failure:string|null}>();return {data:r?.payload?JSON.parse(r.payload) as TrendData:null,lastAttemptAt:r?.last_attempt_at??null,failure:r?.failure??null};},
 async claim(window,at,mode='daily'){const cutoff=new Date(Date.parse(at)-10*60*1000).toISOString();const r=await db.prepare(`INSERT INTO daily_trends(id,last_attempt_window,last_attempt_at) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET last_attempt_window=CASE WHEN ?='daily' THEN excluded.last_attempt_window ELSE daily_trends.last_attempt_window END,last_attempt_at=excluded.last_attempt_at WHERE (daily_trends.last_attempt_at IS NULL OR daily_trends.last_attempt_at<=?) AND (?='manual' OR daily_trends.last_attempt_window IS NULL OR daily_trends.last_attempt_window<>excluded.last_attempt_window) RETURNING id`).bind(id,mode==='daily'?window:null,at,mode,cutoff,mode).first();return !!r;},
 async save(data){await db.prepare('UPDATE daily_trends SET payload=?,failure=NULL WHERE id=?').bind(JSON.stringify(data),id).run();},
 async fail(){await db.prepare('UPDATE daily_trends SET failure=? WHERE id=?').bind('SOURCE_UNAVAILABLE',id).run();}
 };}
export function presentTrends(snapshot:TrendSnapshot,now=Date.now()){const {data}=snapshot;return {source:'Google トレンド',sourceUrl:TRENDS_PAGE_URL,region:'日本',entries:data?.entries??[],updatedAt:data?.updatedAt??null,lastAttemptAt:snapshot.lastAttemptAt,nextRefreshAt:nextTrendRefresh(snapshot.lastAttemptAt),status:!data?'not_ready':snapshot.failure||now-Date.parse(data.updatedAt)>=24*60*60*1000?'stale':'saved',refreshTime:'毎日09:00（日本時間）',usesOpenAI:false};}
export async function readDailyTrends(){return presentTrends(await(await storage()).read());}
export async function refreshDailyTrends(xml:string){const result=await updateDailyTrends(await storage(),async()=>xml);return {updateStatus:result.status,...presentTrends(result.snapshot)};}

// Fixed public source only. No visitor credentials or AI APIs are involved.
export async function refreshManualTrends(){const result=await updateDailyTrends(await storage(),async()=>{
 const response=await fetch(TRENDS_SOURCE_URL,{headers:{Accept:'application/rss+xml,application/xml,text/xml'},signal:AbortSignal.timeout(20000)});
 if(!response.ok)throw new Error('SOURCE_UNAVAILABLE');
 const reader=response.body?.getReader();if(!reader)throw new Error('SOURCE_UNAVAILABLE');
 const decoder=new TextDecoder();let xml='',size=0;try{for(;;){const {value,done}=await reader.read();if(done)break;size+=value.length;if(size>1000000){await reader.cancel();throw new Error('SOURCE_UNAVAILABLE');}xml+=decoder.decode(value,{stream:true});}xml+=decoder.decode();}finally{reader.releaseLock();}return xml;
 },Date.now(),'manual');return {updateStatus:result.status,...presentTrends(result.snapshot)};}
