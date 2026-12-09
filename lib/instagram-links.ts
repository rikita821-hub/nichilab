export function instagramPostUrl(value:unknown):string|null{
 if(typeof value!=='string')return null;
 try{
  const url=new URL(value.trim());
  if(url.protocol!=='https:'||!['instagram.com','www.instagram.com','m.instagram.com'].includes(url.hostname)||url.username||url.password||url.port)return null;
  if(!/^\/(p|reel|reels|tv)\/[A-Za-z0-9_-]+\/?$/.test(url.pathname))return null;
  return 'https://www.instagram.com'+url.pathname.replace(/\/?$/,'/');
 }catch{return null;}
}
export function instagramProfileUrl(username:unknown):string|null{
 return typeof username==='string'&&/^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z0-9._]{1,30}$/i.test(username)?'https://www.instagram.com/'+username+'/':null;
}
export function savedPostUrl(post:{id:string;username:string;permalink?:string},sample?:{id:string;username:string;permalink?:string}[]){
 return instagramPostUrl(post.permalink)??instagramPostUrl(sample?.find(p=>p.id===post.id&&p.username===post.username)?.permalink);
}
