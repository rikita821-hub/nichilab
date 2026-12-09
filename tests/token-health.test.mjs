import test from 'node:test';import assert from 'node:assert/strict';
import {tokenHealth,facebookHealth,preferSavedFacebook} from '../lib/token-health.ts';
const now=Date.parse('2026-10-20T00:00:00Z');const sec=ms=>ms/1000;
test('valid long token expires at the earlier token or data-access deadline',()=>{const h=tokenHealth({is_valid:true,expires_at:sec(now+60*86400000),data_access_expires_at:sec(now+30*86400000)},now);assert.equal(h.state,'active');assert.equal(h.daysRemaining,30);assert.equal(h.expiresAt,new Date(now+30*86400000).toISOString())});
test('seven-day notice and exact expiration are handled',()=>{assert.equal(tokenHealth({is_valid:true,expires_at:sec(now+7*86400000)},now).state,'expiring');assert.equal(tokenHealth({is_valid:true,expires_at:sec(now)},now).state,'expired');assert.equal(tokenHealth({is_valid:false,expires_at:sec(now+86400000)},now).state,'expired')});
test('no deadline is distinct from an expired or unverified token',()=>{assert.equal(tokenHealth({is_valid:true,expires_at:0},now).expiresAt,null);assert.equal(tokenHealth({},now).state,'unknown')});
test('a later user replacement takes precedence over the server bootstrap token',()=>{assert.equal(preferSavedFacebook('2026-10-21','2026-10-20'),true);assert.equal(preferSavedFacebook(undefined,'2026-10-20'),false);assert.equal(preferSavedFacebook('invalid','2026-10-20'),false);assert.equal(preferSavedFacebook('2026-10-19','2026-10-20'),false)});
test('missing token never sends a diagnostic request',async()=>{assert.equal((await facebookHealth(undefined,'v26.0')).state,'not_configured')});
