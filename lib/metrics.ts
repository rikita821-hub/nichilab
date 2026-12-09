export type Post = {id:string;caption?:string;media_type?:string;permalink?:string;timestamp?:string;view_count?:number;like_count?:number;comments_count?:number};
export type Account = {id:string;username:string;followers_count?:number;follows_count?:number;media_count?:number;biography?:string;media?:{data:Post[]}};
const mean=(n:number[])=>n.length?n.reduce((a,b)=>a+b,0)/n.length:null;
export function metrics(accounts:Account[], now=Date.now()) {
 const all=accounts.flatMap(a=>(a.media?.data??[]).map(p=>({...p,username:a.username,er:typeof p.like_count==='number'&&typeof p.comments_count==='number'&&(a.followers_count??0)>0?100*(p.like_count+p.comments_count)/a.followers_count!:null})));
 const valid=all.filter(p=>p.er!==null);
 const averageER=mean(valid.map(p=>p.er!));
 const averageFollowers=mean(accounts.flatMap(a=>typeof a.followers_count==='number'?[a.followers_count]:[]));
 const terms=new Map<string,{posts:number;ers:number[];accounts:Set<string>}>();
 for(const p of all) for(const term of new Set((p.caption??'').match(/#[\p{L}\p{N}_]+/gu)??[])) {const t=terms.get(term)??{posts:0,ers:[],accounts:new Set<string>()};t.posts++;if(p.er!==null)t.ers.push(p.er);t.accounts.add(p.username);terms.set(term,t);}
 const themes=[...terms].map(([theme,t])=>({theme,posts:t.posts,accounts:t.accounts.size,averageER:mean(t.ers)})).sort((a,b)=>b.posts-a.posts).slice(0,20);
 const frequencies=accounts.map(a=>{const dates=(a.media?.data??[]).map(p=>Date.parse(p.timestamp??'')).filter(t=>Number.isFinite(t)&&t<=now).sort((a,b)=>b-a);return {username:a.username,postsPerWeek:dates.length>=2&&dates[0]>dates.at(-1)!?(dates.length-1)*7*86400000/(dates[0]-dates.at(-1)!):null};});
 // Experimental sample-relative heuristic; no inference of market demand or total competition.
 const enough=accounts.length>=3&&valid.length>=15&&accounts.every(a=>(a.media?.data??[]).length>=3);
 const response=averageER===null?null:Math.min(100,averageER/5*100);
 const competition=averageFollowers===null?null:Math.min(100,Math.log10(1+averageFollowers)/6*100);
 const opportunity=enough&&response!==null&&competition!==null?Math.round(response*0.6+(100-competition)*0.4):null;
 return {methodVersion:'sample-v1',accountCount:accounts.length,postCount:all.length,measurablePosts:valid.length,averageER,averageFollowers,opportunity,competition:enough?competition:null,response,frequencies,themes,samplePosts:all,topPosts:valid.sort((a,b)=>b.er!-a.er!).slice(0,8),demand:null,limitations:['指定したアカウントと取得投稿の範囲内の比較です。市場全体の競合密度・需要・売上は測定していません。','反応率＝（いいね＋コメント）÷現在のフォロワー数。非公開・欠損値は0扱いせず除外します。','投稿の成長率は未計測。高反応投稿はフォロワー数で補正した反応率順です。','機会スコアは3アカウント以上・計測可能15投稿以上・各3投稿以上で算出する暫定指標です。']};
}
