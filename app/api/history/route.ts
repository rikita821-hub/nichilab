import {readSecrets} from '../../../lib/settings';
import {authorized,db,safeError} from '../../../lib/server';
export async function GET(req:Request){try{const u=await authorized(req);const rows=await db('nma_analyses?owner_id=eq.'+encodeURIComponent(u.userId)+'&order=created_at.desc&limit=20&select=id,market,created_at,result',{},await readSecrets(u.userId));return Response.json(rows,{headers:{'Cache-Control':'no-store'}});}catch(e){return Response.json({error:safeError(e)},{status:503});}}
