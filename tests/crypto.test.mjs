import test from 'node:test';import assert from 'node:assert/strict';import {seal,unseal} from '../lib/crypto.ts';
const key='ab'.repeat(32);
test('encrypted settings round trip without cleartext storage',async()=>{const sealed=await seal('owner','test-secret-value',key);assert.ok(!sealed.includes('test-secret-value'));assert.equal(await unseal('owner',sealed,key),'test-secret-value')});
test('another owner cannot decrypt credentials',async()=>{const sealed=await seal('owner','sample',key);await assert.rejects(unseal('different-owner',sealed,key))});
test('wrong key and tampered ciphertext are rejected',async()=>{const sealed=await seal('owner','sample',key);await assert.rejects(unseal('owner',sealed,'cd'.repeat(32)));const [iv,ct]=sealed.split('.');await assert.rejects(unseal('owner',iv+'.'+(ct[0]==='A'?'B':'A')+ct.slice(1),key))});
