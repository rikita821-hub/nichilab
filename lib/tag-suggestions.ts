import type {Post} from './metrics';
type Sample = Post & {username:string;er:number|null};
const median=(values:number[])=>{const a=[...values].sort((a,b)=>a-b);return a.length?(a[Math.floor((a.length-1)/2)]+a[Math.floor(a.length/2)])/2:null;};
export function tagSuggestions(posts:Sample[],query='',sort='views') {
 const words=query.normalize('NFKC').toLowerCase().trim().split(/[\s、,]+/).filter(Boolean);
 const unique=[...new Map(posts.map(p=>[p.username+':'+p.id,p])).values()];
 const matched=unique.filter(p=>words.every(w=>(p.caption??'').normalize('NFKC').toLowerCase().includes(w)));
 const tags=new Map<string,Sample[]>();
 for(const p of matched)for(const tag of new Set((p.caption??'').normalize('NFKC').toLowerCase().match(/#[\p{L}\p{N}_]+/gu)??[])){const rows=tags.get(tag)??[];rows.push(p);tags.set(tag,rows);}
 const rows=[...tags].map(([tag,examples])=>{const views=examples.flatMap(p=>typeof p.view_count==='number'&&Number.isFinite(p.view_count)&&p.view_count>=0?[p.view_count]:[]);return {tag,posts:examples.length,accounts:new Set(examples.map(p=>p.username)).size,viewPosts:views.length,medianViews:median(views),medianER:median(examples.flatMap(p=>p.er===null?[]:[p.er])),examples:[...examples].sort((a,b)=>(b.view_count??-1)-(a.view_count??-1)||(b.er??-1)-(a.er??-1)).slice(0,3)};});
 rows.sort((a,b)=>sort==='posts'?b.posts-a.posts:sort==='reactions'?(b.medianER??-1)-(a.medianER??-1)||b.posts-a.posts:(b.medianViews??-1)-(a.medianViews??-1)||b.posts-a.posts);
 return {matchedPosts:matched.length,rows:rows.slice(0,20)};
}
