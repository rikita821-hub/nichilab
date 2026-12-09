import {readSecrets} from '../../../lib/settings';
import {authorized,configuration} from '../../../lib/server';
import {facebookHealth} from '../../../lib/token-health';
export async function GET(req:Request){try{const user=await authorized(req);const secrets=await readSecrets(user.userId);return Response.json({...configuration(secrets),facebookHealth:await facebookHealth(secrets.FACEBOOK_ACCESS_TOKEN,secrets.META_API_VERSION)},{headers:{'Cache-Control':'no-store'}})}catch{return Response.json({error:'AUTH_REQUIRED'},{status:401})}}
