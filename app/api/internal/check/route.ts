import {readSecrets} from '../../../../lib/settings';
import {configuration,db,graph,safeError} from '../../../../lib/server';
import {facebookHealth} from '../../../../lib/token-health';
import {discoverCompetitors,DiscoveryFailure} from '../../../../lib/discovery';
export async function POST(req:Request){
 const expected=process.env.DIAGNOSTIC_TOKEN;const owner=process.env.DIAGNOSTIC_OWNER_ID;
 if(!expected||!owner||req.headers.get('x-nma-diagnostic-token')!==expected)return Response.json({error:'AUTH_REQUIRED'},{status:401});
 try{const options=await req.json().catch(()=>({}));const secrets=await readSecrets(owner);const config=configuration(secrets);let database:string='not_configured',instagram:string='not_configured',username:string|null=null;
 if(options&&typeof options==='object'&&'checkDiscovery' in options&&options.checkDiscovery===true){try{return Response.json(await discoverCompetitors(owner,'東京 初心者向け パーソナルジム'),{headers:{'Cache-Control':'no-store'}});}catch(e){if(e instanceof DiscoveryFailure)return Response.json({error:e.message,diagnostic:e.diagnostic},{status:503,headers:{'Cache-Control':'no-store'}});throw e;}}
 if(config.db){try{await db('nma_analyses?select=id&limit=0',{},secrets);database='connected';}catch(e){database=safeError(e)}}
 if(config.instagram&&config.version){try{const a=await graph('instagram','me','id,username,followers_count,media_count',secrets.INSTAGRAM_ACCESS_TOKEN!,secrets);instagram='connected';username=a.username;}catch(e){instagram=safeError(e)}}
 let ai='not_tested';if(options&&typeof options==='object'&&'checkAI' in options&&options.checkAI===true&&config.ai){try{const r=await fetch('https://api.openai.com/v1/chat/completions',{method:'POST',headers:{Authorization:`Bearer ${secrets.OPENAI_API_KEY}`,'Content-Type':'application/json'},body:JSON.stringify({model:secrets.OPENAI_MODEL??'gpt-4.1-mini',messages:[{role:'user',content:'Reply OK.'}],max_tokens:8}),signal:AbortSignal.timeout(20000)});const data:any=await r.json();ai=r.ok&&typeof data.choices?.[0]?.message?.content==='string'?'connected':data.error?.code==='credit_balance_exhausted'||data.error?.code==='insufficient_quota'?'AI_CREDITS_EXHAUSTED':r.status===401?'AI_AUTH_FAILED':'AI_REQUEST_FAILED';}catch{ai='AI_REQUEST_FAILED'}}
 let facebook='not_configured',competitor:string|null=null;const health=await facebookHealth(secrets.FACEBOOK_ACCESS_TOKEN,secrets.META_API_VERSION);
 if(config.facebook){try{const a=await graph('facebook',secrets.FACEBOOK_INSTAGRAM_USER_ID!,'business_discovery.username(nike){username,media.limit(1){id}}',secrets.FACEBOOK_ACCESS_TOKEN!,secrets);competitor=a.business_discovery?.username??null;facebook=competitor?'connected':'META_CONNECTION_FAILED';}catch(e){facebook=safeError(e)}}
 return Response.json({configuration:config,database,instagram,username,ai,facebook,competitor,facebookHealth:health,supabaseKeyType:secrets.SUPABASE_SERVICE_ROLE_KEY?.startsWith('sb_secret_')?'secret':secrets.SUPABASE_SERVICE_ROLE_KEY?.startsWith('eyJ')?'jwt':'other'},{headers:{'Cache-Control':'no-store'}});
 }catch(e){return Response.json({error:safeError(e)},{status:503})}
}
