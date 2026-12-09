// Display-only wording for older saved AI text. No API call and no change to stored facts.
const phrases:[string,string][]=[
 ['エンゲージメント率','いいね・コメントの割合'],['エンゲージメント','いいね・コメントなどの反応'],
 ['競合密度','似たお店や発信者の多さ'],['参入障壁','始めるときの難しさ'],['参入仮説','これから試すアイデア'],
 ['参入余地','新しく始めるチャンス'],['参入難易度','新しく始める難しさ'],['差別化を図る','ほかとの違いを出す'],['差別化する','ほかとの違いを出す'],['差別化','ほかとの違い'],
 ['インサイト','データから分かること'],['ターゲット層','届けたい相手'],['ターゲット','届けたい相手'],['訴求','伝える工夫'],['キャプション','投稿の文章'],['暫定','参考用'],['未計測','まだ調べられていません']
];
export function plainLanguage(text:string){return phrases.reduce((s,[from,to])=>s.split(from).join(to),text);}
