import test from 'node:test';
import assert from 'node:assert/strict';
import {tagSuggestions} from '../lib/tag-suggestions.ts';
test('tag evidence deduplicates posts and tags, filters content, excludes missing views',()=>{
 const p={id:'1',username:'a',caption:'筋トレ #Gym #gym',er:3,view_count:100};
 const r=tagSuggestions([p,p,{id:'2',username:'b',caption:'筋トレ #gym',er:null},{id:'3',username:'c',caption:'料理 #food',er:8,view_count:9999}],'筋トレ');
 assert.equal(r.matchedPosts,2);assert.equal(r.rows.length,1);assert.equal(r.rows[0].posts,2);assert.equal(r.rows[0].medianViews,100);assert.equal(r.rows[0].viewPosts,1);
});
test('median resists a single viral outlier, unknown views are not zero',()=>{
 const posts=[10,20,100000,null].map((v,i)=>({id:String(i),username:'a',caption:'#tag',er:null,...(v===null?{}:{view_count:v})}));
 assert.equal(tagSuggestions(posts).rows[0].medianViews,20);
 assert.equal(tagSuggestions([{id:'x',username:'a',caption:'#x',er:null}]).rows[0].medianViews,null);
 assert.equal(tagSuggestions(posts,'見つからない').rows.length,0);
});
