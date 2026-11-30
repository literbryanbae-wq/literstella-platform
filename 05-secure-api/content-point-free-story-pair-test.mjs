// 강의가 함께 여는 스토리가 무료 편(1~5)이면 결제 권리에 넣지 않는다 — 2026-11-30
//   그 편은 판매 목록에 없어 결제 함수가 not_published 로 막았다(오즈 6강 '포인트 처리에 실패했어요').
import assert from 'node:assert/strict';
import { entitlementKeysFor, quoteContentItem, quoteRemainingBundle } from './src/content-point-pricing.mjs';

let pass = 0;
const ok = (c, m) => { assert.ok(c, m); pass += 1; console.log(`  ✓ ${m}`); };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

ok(eq(entitlementKeysFor('ai_lecture', 'oz', 6), ['lecture:oz:6']), '오즈 6강(→2편 무료) = 강의 권리만');
ok(eq(entitlementKeysFor('ai_lecture', 'oz', 22), ['lecture:oz:22']), '오즈 22강(→5편 무료) = 강의 권리만');
ok(eq(entitlementKeysFor('ai_lecture', 'oz', 23), ['lecture:oz:23', 'story:oz:6']), '오즈 23강(→6편 유료) = 강의 + 6편 (대조군)');
ok(eq(entitlementKeysFor('ai_lecture', 'oz', 102), ['lecture:oz:102', 'story:oz:24']), '오즈 102강 = 강의 + 24편');
const lp = entitlementKeysFor('ai_lecture', 'littleprince', 40);
ok(lp.length === 2 && lp[1].startsWith('story:littleprince:'), '어린 왕자 40강 = 강의 + 그 장 스토리(묶음)');
ok(eq(entitlementKeysFor('ai_lecture', 'littleprince', 6), ['lecture:littleprince:6']), '어린 왕자 6강(→2편 무료) = 강의 권리만');
ok(eq(entitlementKeysFor('ai_lecture', 'happyprince', 6), ['lecture:happyprince:6', 'story:happyprince:6']), '표 없는 책은 강 N = 편 N 그대로');
ok(eq(entitlementKeysFor('story', 'oz', 7), ['story:oz:7']), '스토리 단품 그대로');

const q6 = quoteContentItem({ surface: 'ai_lecture', book: 'oz', episodeNo: 6, ownedCount: 1 });
ok(q6.access === 'points' && q6.payablePoints === 9 && eq(q6.entitlementKeys, ['lecture:oz:6']), '오즈 6강 견적 9P · 권리 강의만(오늘 화면과 같은 조건)');
const b = quoteRemainingBundle({ ownedCount: 0, items: [6, 7, 23].map((n) => ({ surface: 'ai_lecture', book: 'oz', episodeNo: n })) });
const keys = b.pointItems ? b.pointItems.flatMap((q) => q.entitlementKeys) : [];
ok(keys.every((k) => !/^story:oz:[1-5]$/.test(k)), '묶음에도 무료 편 권리가 섞이지 않는다');
console.log(`secure-api content-point-free-story-pair-test: ${pass} assertions passed`);
