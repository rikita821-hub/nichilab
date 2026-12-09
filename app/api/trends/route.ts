import {readDailyTrends} from '../../../lib/trends';
// Fixed, non-personal public-source data. Private Sites gateway controls access.
// Reads never fetch Google, OpenAI, Meta, or visitor-owned credentials.
export async function GET(){try{return Response.json(await readDailyTrends(),{headers:{'Cache-Control':'no-store'}});}catch{return Response.json({error:'TRENDS_UNAVAILABLE'},{status:503,headers:{'Cache-Control':'no-store'}});}}
