export type TokenHealth={state:'active'|'expiring'|'expired'|'unknown'|'not_configured';expiresAt:string|null;daysRemaining:number|null};
export function tokenHealth(data:{is_valid?:boolean;expires_at?:number;data_access_expires_at?:number},now=Date.now()):TokenHealth{
 const limits=[data.expires_at,data.data_access_expires_at].filter((v):v is number=>typeof v==='number'&&Number.isFinite(v)&&v>0);
 const expiry=limits.length?Math.min(...limits)*1000:null;
 const days=expiry===null?null:Math.max(0,Math.ceil((expiry-now)/86400000));
 return {state:data.is_valid===false||(expiry!==null&&expiry<=now)?'expired':data.is_valid!==true?'unknown':days!==null&&days<=7?'expiring':'active',expiresAt:expiry===null?null:new Date(expiry).toISOString(),daysRemaining:days};
}
export async function facebookHealth(token:string|undefined,version:string|undefined):Promise<TokenHealth>{
 if(!token)return {state:'not_configured',expiresAt:null,daysRemaining:null};
 const unknown:TokenHealth={state:'unknown',expiresAt:null,daysRemaining:null};
 if(!version||!/^v\d+\.\d+$/.test(version))return unknown;
 try{const url=new URL(`https://graph.facebook.com/${version}/debug_token`);url.searchParams.set('input_token',token);
 const r=await fetch(url,{headers:{Authorization:`Bearer ${token}`},signal:AbortSignal.timeout(8000)});const result:any=await r.json();
 return r.ok&&result.data?tokenHealth(result.data):result.error?.code===190?{...unknown,state:'expired'}:unknown;
 }catch{return unknown;}
}
export function preferSavedFacebook(savedAt:string|undefined,environmentAt:string|undefined){return !!savedAt&&Number.isFinite(Date.parse(savedAt))&&Date.parse(savedAt)>Date.parse(environmentAt??'1970-01-01');}
