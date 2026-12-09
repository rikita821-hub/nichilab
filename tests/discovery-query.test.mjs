import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizedMarket,discoveryKey,relatedMarkets} from '../lib/discovery-query.ts';
test('cache normalization equates spacing and width but not meaning or word order',()=>{
 assert.equal(discoveryKey(' 東京　 初心者向け  パーソナルジム '),discoveryKey('東京 初心者向け パーソナルジム'));
 assert.equal(discoveryKey('ＡＩ Tokyo'),discoveryKey('AI tokyo'));
 assert.notEqual(discoveryKey('東京 初心者向け パーソナルジム'),discoveryKey('東京 パーソナルジム'));
 assert.notEqual(discoveryKey('東京 ジム'),discoveryKey('ジム 東京'));
 assert.throws(()=>normalizedMarket(null));
});
test('overlapping search terms warn without claiming identical paid results',()=>{
 assert.deepEqual(relatedMarkets('東京 パーソナルジム',['東京 初心者向け パーソナルジム','大阪 カフェ']),['東京 初心者向け パーソナルジム']);
 assert.deepEqual(relatedMarkets('筋トレ動画',['筋トレ 初心者']),['筋トレ 初心者']);
 assert.deepEqual(relatedMarkets('大阪 美容',['東京 ジム']),[]);
 assert.deepEqual(relatedMarkets('a 美容',['a ジム']),[]);
});
