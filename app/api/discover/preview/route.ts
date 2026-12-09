import {authorized,safeError} from '../../../../lib/server';
import {previewDiscovery} from '../../../../lib/discovery';
export async function POST(req:Request){try{
 const user=await authorized(req);
 if(Number(req.headers.get('content-length')??0)>2000)throw new Error('REQUEST_TOO_LARGE');
 const raw=await req.text();if(raw.length>2000)throw new Error('REQUEST_TOO_LARGE');
 let body;try{body=JSON.parse(raw)}catch{throw new Error('INVALID_INPUT');}
 return Response.json(await previewDiscovery(user.userId,body?.market),{headers:{'Cache-Control':'no-store'}});
 }catch(e){return Response.json({error:safeError(e)},{status:503});}}
