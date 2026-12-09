import test from 'node:test';
import assert from 'node:assert/strict';
import {discoverInstagramId} from '../lib/facebook-connection.ts';
const response=x=>new Response(JSON.stringify(x));
test('resolves linked Instagram ID across pages without following arbitrary next URL',async()=>{
 let calls=0;
 const id=await discoverInstagramId('test-token','v26.0',undefined,async(url,init)=>{
  assert.equal(url.hostname,'graph.facebook.com');assert.equal(url.searchParams.has('access_token'),false);assert.equal(init.headers.Authorization,'Bearer test-token');
  calls++;return calls===1?response({data:[],paging:{next:'https://untrusted.invalid/',cursors:{after:'next-page'}}}):response({data:[{instagram_business_account:{id:'17841469258213955'}}]});
 });assert.equal(calls,2);assert.equal(id,'17841469258213955');
});
test('does not select an arbitrary account when multiple are linked',async()=>{
 const mock=async()=>response({data:[{instagram_business_account:{id:'111111'}},{instagram_business_account:{id:'222222'}}]});
 await assert.rejects(discoverInstagramId('test-token','v26.0',undefined,mock),/META_MULTIPLE_INSTAGRAM_ACCOUNTS/);
 assert.equal(await discoverInstagramId('test-token','v26.0','222222',mock),'222222');
});
test('fails safely for expired tokens and absent linked accounts',async()=>{
 await assert.rejects(discoverInstagramId('test-token','v26.0',undefined,async()=>new Response(JSON.stringify({error:{code:190,message:'private details'}}),{status:400})),/^Error: META_TOKEN_EXPIRED$/);
 await assert.rejects(discoverInstagramId('test-token','v26.0',undefined,async()=>response({data:[]})),/META_LINKED_INSTAGRAM_NOT_FOUND/);
});
test('an empty Page list requires verifying the supplied Instagram node',async()=>{
 const request=async url=>url.pathname.endsWith('/me/accounts')?response({data:[]}):response({id:'17841469258213955',username:'niche.market.lab'});
 assert.equal(await discoverInstagramId('test-token','v26.0','17841469258213955',request),'17841469258213955');
 await assert.rejects(discoverInstagramId('test-token','v26.0','111111',request),/META_CONNECTION_FAILED/);
});
