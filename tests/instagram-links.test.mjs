import test from 'node:test';
import assert from 'node:assert/strict';
import {instagramPostUrl,instagramProfileUrl,savedPostUrl} from '../lib/instagram-links.ts';
test('post URLs accept actual Instagram post forms and remove tracking',()=>{
 assert.equal(instagramPostUrl(' https://www.instagram.com/reel/Ab_C-12/?igsh=tracking '),'https://www.instagram.com/reel/Ab_C-12/');
 assert.equal(instagramPostUrl('https://m.instagram.com/p/Ab123'),'https://www.instagram.com/p/Ab123/');
 assert.equal(instagramPostUrl('https://instagram.com/tv/Ab123/'),'https://www.instagram.com/tv/Ab123/');
});
test('unsafe destinations and missing links never become made-up post URLs',()=>{
 for(const value of [null,undefined,'','javascript:alert(1)','https://instagram.com.evil.test/p/a/','https://instagram.com@evil.test/p/a/','https://name:pass@instagram.com/p/a/','https://instagram.com/profile/','https://instagram.com:444/p/a/'])assert.equal(instagramPostUrl(value),null);
 assert.equal(instagramProfileUrl('../evil'),null);
 assert.equal(savedPostUrl({id:'123',username:'gym'}),null);
});
test('legacy top-post entries reuse only the matching saved post permalink',()=>{
 const samples=[{id:'1',username:'gym',permalink:'https://www.instagram.com/p/Real/'},{id:'1',username:'other',permalink:'https://www.instagram.com/p/Other/'}];
 assert.equal(savedPostUrl({id:'1',username:'gym'},samples),'https://www.instagram.com/p/Real/');
 assert.equal(savedPostUrl({id:'2',username:'gym'},samples),null);
});
