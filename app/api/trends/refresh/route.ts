import {refreshManualTrends} from '../../../../lib/trends';
// Shared public-feed cache on an owner-private Site; gateway authenticates callers.
export async function POST(req:Request){
 if(req.headers.get('origin')!==new URL(req.url).origin)return Response.json({error:'ORIGIN_DENIED'},{status:403});
 try{const result=await refreshManualTrends();return Response.json(result,{status:result.updateStatus==='failed'?502:result.updateStatus==='cooldown'?429:200,headers:{'Cache-Control':'no-store'}});}
 catch{return Response.json({error:'TRENDS_UNAVAILABLE'},{status:503});}
}
