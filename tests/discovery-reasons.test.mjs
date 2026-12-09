import test from 'node:test';
import assert from 'node:assert/strict';
import {candidateFailure,candidateFailureText} from '../lib/discovery-reasons.ts';
test('ambiguous Meta error never claims an account is personal or deleted',()=>{
 assert.equal(candidateFailure('META_REQUEST_FAILED_100'),'request_rejected');
 assert.match(candidateFailureText(candidateFailure('META_REQUEST_FAILED_100')),/特定できません/);
 assert.doesNotMatch(candidateFailureText(candidateFailure('META_REQUEST_FAILED_100')),/個人アカウントです|削除されています/);
});
test('unknown errors and legacy caches cannot leak raw messages or trigger a lookup',()=>{
 const reason=candidateFailure('https://example.invalid/?access_token=secret');
 assert.equal(reason,'lookup_failed');assert.doesNotMatch(candidateFailureText(reason),/secret|access_token/);
 assert.match(candidateFailureText(),/記録されていません/);
 assert.match(candidateFailureText('not_returned'),/応答に/);
});
