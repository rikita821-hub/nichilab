// Never follow Graph's paging.next URL: keep credentials on the fixed API host.
export async function discoverInstagramId(token:string,version:string,preferredId?:string,request:typeof fetch=fetch):Promise<string>{
 if(!/^v\d+\.\d+$/.test(version))throw new Error('META_VERSION_REQUIRED');
 const ids=new Set<string>();let after:string|undefined;
 for(let page=0;page<10;page++){
  const url=new URL(`https://graph.facebook.com/${version}/me/accounts`);
  url.searchParams.set('fields','instagram_business_account{id}');url.searchParams.set('limit','100');if(after)url.searchParams.set('after',after);
  const r=await request(url,{headers:{Authorization:`Bearer ${token}`},signal:AbortSignal.timeout(15000)});const data:any=await r.json();
  if(!r.ok||data.error){const code=data.error?.code;throw new Error(code===190?'META_TOKEN_EXPIRED':code===10||code===200?'META_PERMISSIONS_REQUIRED':'META_CONNECTION_FAILED');}
  for(const row of data.data??[]){const id=row.instagram_business_account?.id;if(typeof id==='string'&&/^\d{5,30}$/.test(id))ids.add(id);}
  if(!data.paging?.next)break;
  const cursor=data.paging?.cursors?.after;if(typeof cursor!=='string'||cursor===after||page===9)throw new Error('META_PAGES_INCOMPLETE');after=cursor;
 }
 if(preferredId&&ids.has(preferredId))return preferredId;
 // Some Page access arrangements allow a verified node lookup even when /me/accounts is empty.
 if(preferredId&&/^\d{5,30}$/.test(preferredId)){const url=new URL(`https://graph.facebook.com/${version}/${preferredId}`);url.searchParams.set('fields','id,username');const r=await request(url,{headers:{Authorization:`Bearer ${token}`},signal:AbortSignal.timeout(15000)});const a:any=await r.json();if(r.ok&&!a.error&&a.id===preferredId&&typeof a.username==='string')return preferredId;throw new Error('META_CONNECTION_FAILED');}
 if(ids.size===1)return [...ids][0];
 throw new Error(ids.size?'META_MULTIPLE_INSTAGRAM_ACCOUNTS':'META_LINKED_INSTAGRAM_NOT_FOUND');
}
