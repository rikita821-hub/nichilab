export const DISCOVERY_PREFIX='website-profile-search-v3:';
export function normalizedMarket(input:unknown){
 if(typeof input!=='string')throw new Error('INVALID_INPUT');
 const market=input.normalize('NFKC').replace(/\s+/g,' ').trim();
 if(market.length<2||market.length>120)throw new Error('INVALID_INPUT');return market;
}
export const discoveryKey=(market:string)=>DISCOVERY_PREFIX+normalizedMarket(market).toLowerCase();
export function relatedMarkets(market:string,previous:string[]){
 const current=normalizedMarket(market).toLowerCase();
 const tokens=(text:string)=>text.split(/[\s,、・/]+/).filter(t=>t.length>=2);
 return [...new Set(previous)].filter(p=>{
  const past=p.normalize('NFKC').replace(/\s+/g,' ').trim().toLowerCase();
  return tokens(current).some(t=>past.includes(t))||tokens(past).some(t=>current.includes(t));
 }).slice(0,3);
}
