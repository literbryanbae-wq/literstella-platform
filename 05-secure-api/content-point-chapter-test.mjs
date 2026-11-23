// 원서 리더 장(reader_chapter) 포인트 판매 계약 시험 — 운영자 2026-11-23·24
//   "동물 농장·앨리스·비밀의 화원은 1~5장 무료, 6장부터 포인트 · 장당 5P + 소장 할인"
//   지키는 것:
//   ① 6장~ = 5P × 소장 할인, 1~5장 = 무료(public_preview)
//   ② 산 장은 owned · 강의·스토리 원장과 서로 열지 않는다(같은 번호 6 이 '6장'과 '6강'을 섞지 않게)
//   ③ 결제 reason = 'chapter' · ref = content:v1:reader_chapter:<책>:<장> · 원장 행 surface = reader_chapter
//   ④ 묶음(남은 장 전부) = 25% 묶음 할인 · content_bundle
//   ⑤ /entitlements 응답에 chapters 칸 · 기존 lectures/stories 에 섞이지 않는다
import assert from 'node:assert/strict';
import { contentPointRoute } from './src/content-point-service.mjs';
import {
  quoteContentItem,
  entitlementKeysFor,
  CONTENT_SURFACE,
  POINT_BASE_PRICE,
} from './src/content-point-pricing.mjs';

let pass = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); pass += 1; console.log(`  ✓ ${msg}`); };

// ── 순수 가격 ────────────────────────────────────────────────
ok(CONTENT_SURFACE.READER_CHAPTER === 'reader_chapter', 'surface 이름 = reader_chapter');
ok(POINT_BASE_PRICE.reader_chapter === 5, '장 정가 5P');
ok(JSON.stringify(entitlementKeysFor('reader_chapter', 'alice', 6)) === '["chapter:alice:6"]', '장 열쇠 = chapter:<책>:<장> 하나뿐(강의·스토리 열쇠를 같이 만들지 않는다)');

const q0 = quoteContentItem({ surface: 'reader_chapter', book: 'alice', episodeNo: 6, ownedCount: 0 });
ok(q0.access === 'points' && q0.payablePoints === 5, '소장 0권 6장 = 5P');
const q3 = quoteContentItem({ surface: 'reader_chapter', book: 'alice', episodeNo: 6, ownedCount: 3 });
ok(q3.payablePoints === 4, '소장 3권(20%) = 4P');
const q7 = quoteContentItem({ surface: 'reader_chapter', book: 'alice', episodeNo: 6, ownedCount: 7 });
ok(q7.access === 'points' && q7.payablePoints === 1, '소장 7권(80%) = 1P · 쇼케이스 무료 아님');
const qFree = quoteContentItem({ surface: 'reader_chapter', book: 'alice', episodeNo: 5, ownedCount: 0 });
ok(qFree.access === 'free' && qFree.reason === 'public_preview', '1~5장 = 무료');
const qOwned = quoteContentItem({ surface: 'reader_chapter', book: 'alice', episodeNo: 6, hasChapterAccess: true });
ok(qOwned.access === 'owned', '산 장 = owned');
const qCross = quoteContentItem({ surface: 'reader_chapter', book: 'alice', episodeNo: 6, hasAiLectureAccess: true, hasStoryAccess: true });
ok(qCross.access === 'points', '강의·스토리 권한으로는 장이 열리지 않는다');

// ── 경로(가짜 Supabase) ──────────────────────────────────────
const env = { ADMIN_EMAIL: 'owner@example.com', POINT_STELLA_TEST_EMAILS: '' };
const authUser = { id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', email: 'reader@example.com' };
const pointUserId = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const rpcCalls = [];
const rows = (value, status = 200) => new Response(JSON.stringify(value), { status, headers: { 'Content-Type': 'application/json' } });

async function sbFetch(_env, path, init = {}) {
  if (path.startsWith('users?auth_uid=')) return rows([{ id: pointUserId, email: authUser.email }]);
  if (path.startsWith('class_verifications?')) return rows([{ book_code: 'kidari' }]);
  if (path.startsWith('class_redemptions?')) return rows([]);
  if (path.startsWith('point_transactions?')) return rows([{ amount: 100, reason: 'checkin' }]);
  if (path.startsWith('user_badges?')) return rows([]);
  if (path.startsWith('legacy_progress?')) return rows([]);
  if (path.startsWith('content_entitlements?')) {
    // 이 회원은 alice 6장을 이미 샀고, 같은 번호의 강의·스토리 행도 있다(섞이면 안 된다).
    return rows([
      { surface: 'reader_chapter', episode_no: 6 },
      { surface: 'ai_lecture', episode_no: 7 },
      { surface: 'story', episode_no: 8 },
    ]);
  }
  if (path.includes('point_content_catalog?surface=eq.reader_chapter') && /episode_no=eq\.(6|7|8)&/.test(path)) {
    const no = Number(path.match(/episode_no=eq\.(\d+)/)[1]);
    return rows([{ surface: 'reader_chapter', book_code: 'alice', episode_no: no }]);
  }
  if (path.includes('point_content_catalog?surface=eq.reader_chapter')) return rows([]);
  if (path.startsWith('point_content_catalog?book_code=')) {
    return rows([6, 7, 8].map((n) => ({ surface: 'reader_chapter', book_code: 'alice', episode_no: n })));
  }
  if (path === 'rpc/spend_content_points_atomic') {
    rpcCalls.push(JSON.parse(init.body));
    return rows({ ok: true, balance: 95, transaction_id: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc', idempotent: false });
  }
  return rows({ message: `unhandled ${path}` }, 500);
}
const deps = {
  sbFetch,
  requireUser: async () => authUser,
  json: (data, status, cors) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', ...(cors || {}) } }),
};
async function call(sub, body) {
  const request = new Request(`https://example.com/api/points/content/${sub}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'X-User-Token': 'test' }, body: JSON.stringify(body),
  });
  const response = await contentPointRoute(request, env, {}, sub, deps);
  return { status: response.status, body: await response.json() };
}

const owned6 = await call('quote', { mode: 'item', surface: 'reader_chapter', book: 'alice', episodeNo: 6 });
ok(owned6.status === 200 && owned6.body.quote.access === 'owned', '산 6장 견적 = owned');

const q7r = await call('quote', { mode: 'item', surface: 'reader_chapter', book: 'alice', episodeNo: 7 });
ok(q7r.body.quote.access === 'points' && q7r.body.quote.payablePoints === 4, '7장 = 4P(소장 1권 10% → 4.5 → 회원 유리 내림) · 7강 강의 행이 장을 열지 않음');

const unpublished = await call('quote', { mode: 'item', surface: 'reader_chapter', book: 'alice', episodeNo: 9 });
ok(unpublished.body.quote.access === 'unavailable', '카탈로그에 없는 장 = unavailable');

const unlock = await call('unlock', { mode: 'item', surface: 'reader_chapter', book: 'alice', episodeNo: 8 });
ok(unlock.status === 200, '8장 구매 200(8편 스토리 행이 장을 열지 않음)');
const c = rpcCalls.at(-1);
ok(c.p_reason === 'chapter', '결제 reason = chapter');
ok(c.p_ref_id === 'content:v1:reader_chapter:alice:8', 'ref = content:v1:reader_chapter:alice:8');
ok(JSON.stringify(c.p_entitlements) === JSON.stringify([{ surface: 'reader_chapter', book_code: 'alice', episode_no: 8 }]), '원장 행 = reader_chapter 하나');
ok(c.p_amount === 4, '차감 4P');

const bundle = await call('quote', { mode: 'bundle', book: 'alice' });
ok(bundle.status === 200 && bundle.body.quote.pointItemCount === 2, '묶음 = 아직 안 산 7·8장 둘');
ok(bundle.body.quote.subtotalPoints === 10 && bundle.body.quote.payablePoints === 6, '묶음 10P × 0.9 × 0.75 = 6.75 → 6P');

const bundleUnlock = await call('unlock', { mode: 'bundle', book: 'alice' });
const b = rpcCalls.at(-1);
ok(bundleUnlock.status === 200 && b.p_reason === 'content_bundle', '묶음 reason = content_bundle');
ok(b.p_entitlements.every((e) => e.surface === 'reader_chapter') && b.p_entitlements.length === 2, '묶음 원장 행 = reader_chapter 둘');

const ent = await call('entitlements', { book: 'alice' });
ok(JSON.stringify(ent.body.chapters) === '[6]', 'entitlements.chapters = [6]');
ok(JSON.stringify(ent.body.lectures) === '[7]' && JSON.stringify(ent.body.stories) === '[8]', '강의·스토리 칸에 장이 섞이지 않는다');

console.log(`content-point-chapter-test: ${pass} passed`);
