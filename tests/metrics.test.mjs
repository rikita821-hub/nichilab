import test from 'node:test';
import assert from 'node:assert/strict';
import {metrics} from '../lib/metrics.ts';
test('missing metrics are excluded, never filled with zero',()=>{const m=metrics([{id:'1',username:'a',followers_count:100,media:{data:[{id:'p',like_count:10},{id:'q',like_count:0,comments_count:0}]}}]);assert.equal(m.averageER,0);assert.equal(m.measurablePosts,1);assert.equal(m.opportunity,null)});
test('no data cannot fabricate a score or demand',()=>{const m=metrics([]);assert.equal(m.opportunity,null);assert.equal(m.averageER,null);assert.equal(m.demand,null)});
test('zero followers does not divide by zero',()=>{const m=metrics([{id:'1',username:'a',followers_count:0,media:{data:[{id:'p',like_count:5,comments_count:0}]}}]);assert.equal(m.averageER,null)});
test('hashtags counted once per post; missing engagement stays unknown',()=>{const m=metrics([{id:'1',username:'a',media:{data:[{id:'p',caption:'#美容 #美容 #fitness'}]}}]);assert.equal(m.themes[0].posts,1);assert.equal(m.themes[0].averageER,null)});
test('score requires sample threshold and remains bounded',()=>{const accounts=Array.from({length:3},(_,i)=>({id:String(i),username:String(i),followers_count:100,media:{data:Array.from({length:5},(_,j)=>({id:String(j),like_count:5,comments_count:1}))}}));const m=metrics(accounts);assert.ok(m.opportunity>=0&&m.opportunity<=100);assert.equal(m.averageER,6);assert.equal(m.demand,null)});
