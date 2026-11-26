// 연간 구독 회원 포인트 할인 계약 시험 — 운영자 2026-11-26 "연간 구독회원에게도 할인을 줘"
//   지키는 것:
//   ① 연간 구독 = 80% 할인(소장 7권과 같은 칸) · 소장 권수(ownedCount)는 사실 그대로
//   ② 월 구독 = 할인 없음(소장 칸 그대로)
//   ③ 구독이 이미 연 책(오즈·어린 왕자)의 강의·스토리는 0P(subscription_included) — 결제가 일어나지 않는다
//   ④ 소장 칸이 더 높으면 소장 칸(구독이 할인을 깎지 않는다)
//   ⑤ 구독 조회가 실패하면 할인 없음(fail-closed) · 견적은 막지 않는다
//   ⑥ 구독 할인은 쇼케이스 무료(오즈·작별 = 소장 7권)를 열지 않는다
import assert from 'node:assert/strict';
import { contentPointRoute } from './src/content-point-service.mjs';
import { quoteContentItem, quoteRemainingBundle, ANNUAL_SUBSCRIPTION_DISCOUNT_PCT } from './src/content-point-pricing.mjs';

let pass = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); pass += 1; console.log(`  ✓ ${msg}`); };

const YEAR = ['kidari', 'anne', 'littlewomen1', 'littlewomen2', 'pride', 'sherlock', 'gatsby', 'theory', 'oz', 'littleprince'];
const MONTH = YEAR.slice(0, 8);

// ── 순수 가격 ────────────────────────────────────────────────
ok(ANNUAL_SUBSCRIPTION_DISCOUNT_PCT === 80, '연간 구독 할인 = 80%');
const ch = (extra) => quoteContentItem({ surface: 'reader_chapter', book: 'alice', episodeNo: 6, ownedCount: 0, ...extra });
const a = ch({ subscriptionDiscountPct: 80, subscriptionBooks: YEAR });
ok(a.access === 'points' && a.payablePoints === 1 && a.discountPct === 80, '연간 구독 · 장 5P → 1P');
ok(a.ownedCount === 0 && a.subscriptionDiscount === true, '소장 권수는 0 그대로 · 구독 할인 표시');
ok(ch({}).payablePoints === 5 && ch({}).subscriptionDiscount === false, '구독 없음 = 5P');
const own3 = ch({ ownedCount: 3, subscriptionDiscountPct: 0, subscriptionBooks: MONTH });
ok(own3.payablePoints === 4, '월 구독 + 소장 3권 = 소장 칸(20%) 4P — 월 구독은 할인 없음');
const hi = quoteContentItem({ surface: 'reader_chapter', book: 'alice', episodeNo: 6, ownedCount: 7, subscriptionDiscountPct: 0 });
ok(hi.payablePoints === 1 && hi.subscriptionDiscount === false, '소장 7권은 소장 칸 그대로');

const ozLec = quoteContentItem({ surface: 'ai_lecture', book: 'oz', episodeNo: 30, ownedCount: 0, subscriptionDiscountPct: 80, subscriptionBooks: YEAR });
ok(ozLec.access === 'free' && ozLec.reason === 'subscription_included' && ozLec.payablePoints === 0, '연간 구독 · 오즈 30강 = 구독 포함 0P');
ok(ozLec.entitlementKeys.length === 0 && ozLec.permanent === false, '구독 포함은 원장에 쓰지 않는다(구독이 끝나면 닫힌다)');
const lpStory = quoteContentItem({ surface: 'story', book: 'littleprince', episodeNo: 10, ownedCount: 0, subscriptionDiscountPct: 80, subscriptionBooks: YEAR });
ok(lpStory.reason === 'subscription_included', '연간 구독 · 어린 왕자 스토리 = 구독 포함');
const ozMonth = quoteContentItem({ surface: 'ai_lecture', book: 'oz', episodeNo: 30, ownedCount: 0, subscriptionBooks: MONTH });
ok(ozMonth.access === 'points' && ozMonth.payablePoints === 10, '월 구독 · 오즈 30강 = 정가 10P');
const wdnp = quoteContentItem({ surface: 'ai_lecture', book: 'wedonotpart', episodeNo: 9, ownedCount: 0, subscriptionDiscountPct: 80, subscriptionBooks: YEAR });
ok(wdnp.access === 'points' && wdnp.payablePoints === 2, '구독 할인은 쇼케이스 무료를 열지 않는다(작별 9강 = 2P)');
const chapterInBooks = quoteContentItem({ surface: 'reader_chapter', book: 'oz', episodeNo: 6, ownedCount: 0, subscriptionDiscountPct: 80, subscriptionBooks: YEAR });
ok(chapterInBooks.access === 'points', '구독 포함은 강의·스토리만 — 장 판매에는 번지지 않는다');

const bundle = quoteRemainingBundle({
  ownedCount: 0, subscriptionDiscountPct: 80, subscriptionBooks: YEAR,
  items: [6, 7, 8, 9].map((n) => ({ surface: 'reader_chapter', book: 'alice', episodeNo: n })),
});
ok(bundle.subtotalPoints === 20 && bundle.payablePoints === 3 && bundle.subscriptionDiscount === true, '연간 구독 묶음 20P × 0.2 × 0.75 = 3P');
const ozBundle = quoteRemainingBundle({
  ownedCount: 0, subscriptionDiscountPct: 80, subscriptionBooks: YEAR,
  items: [6, 7].map((n) => ({ surface: 'ai_lecture', book: 'oz', episodeNo: n })),
});
ok(ozBundle.access === 'free' && ozBundle.payablePoints === 0, '연간 구독 · 오즈 묶음 = 낼 것 없음');

// ── 경로(가짜 Supabase) ──────────────────────────────────────
const env = { ADMIN_EMAIL: 'owner@example.com', POINT_STELLA_TEST_EMAILS: '' };
const authUser = { id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', email: 'Sub@Example.com' };
const pointUserId = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
let subMode = 'year';
const rpcCalls = [];
const subCalls = [];
const rows = (value, status = 200) => new Response(JSON.stringify(value), { status, headers: { 'Content-Type': 'application/json' } });

async function sbFetch(_env, path, init = {}) {
  if (path.startsWith('users?auth_uid=')) return rows([{ id: pointUserId, email: authUser.email }]);
  if (path.startsWith('class_verifications?')) return rows([]);
  if (path.startsWith('class_redemptions?')) return rows([]);
  if (path.startsWith('point_transactions?')) return rows([{ amount: 500, reason: 'signup' }]);
  if (path.startsWith('user_badges?')) return rows([]);
  if (path.startsWith('legacy_progress?')) return rows([]);
  if (path.startsWith('content_entitlements?')) return rows([]);
  if (path === 'rpc/class_subscription_books_by_email') {
    subCalls.push(JSON.parse(init.body));
    if (subMode === 'fail') return rows({ message: 'boom' }, 500);
    return rows(subMode === 'year' ? YEAR : subMode === 'month' ? MONTH : []);
  }
  if (path.startsWith('point_content_catalog?book_code=')) {
    return rows([6, 7, 8, 9].map((n) => ({ surface: 'reader_chapter', book_code: 'alice', episode_no: n })));
  }
  if (path.includes('point_content_catalog?surface=eq.')) {
    const surface = path.match(/surface=eq\.([a-z_]+)/)[1];
    const book = path.match(/book_code=eq\.([a-z]+)/)?.[1];
    const no = Number(path.match(/episode_no=eq\.(\d+)/)?.[1]);
    return rows([{ surface, book_code: book, episode_no: no }]);
  }
  if (path === 'rpc/spend_content_points_atomic') {
    rpcCalls.push(JSON.parse(init.body));
    return rows({ ok: true, balance: 499, transaction_id: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc', idempotent: false });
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

subMode = 'year';
const r1 = await call('quote', { mode: 'item', surface: 'reader_chapter', book: 'alice', episodeNo: 7 });
ok(r1.status === 200 && r1.body.quote.payablePoints === 1, '경로: 연간 구독 · 앨리스 7장 = 1P');
ok(subCalls.at(-1)?.p_email === 'sub@example.com', '구독 조회는 소문자 이메일로');
const u1 = await call('unlock', { mode: 'item', surface: 'reader_chapter', book: 'alice', episodeNo: 7 });
ok(u1.status === 200 && rpcCalls.at(-1)?.p_amount === 1, '경로: 연간 구독 차감 = 1P');
const before = rpcCalls.length;
const u2 = await call('unlock', { mode: 'item', surface: 'ai_lecture', book: 'oz', episodeNo: 30 });
ok(rpcCalls.length === before, '경로: 연간 구독 · 오즈 30강 구매 시도 = 차감 호출 0');
ok(u2.status === 200 && u2.body?.quote?.reason === 'subscription_included' && u2.body?.quote?.payablePoints === 0, '경로: 오즈 30강 = 구독 포함 200 · 0P');

const rb = await call('quote', { mode: 'bundle', book: 'alice' });
ok(rb.status === 200 && rb.body.quote.subtotalPoints === 20 && rb.body.quote.payablePoints === 3, '경로: 연간 구독 · 앨리스 묶음 20P → 3P');

subMode = 'month';
const r2 = await call('quote', { mode: 'item', surface: 'reader_chapter', book: 'alice', episodeNo: 7 });
ok(r2.body.quote.payablePoints === 5, '경로: 월 구독 = 5P(할인 없음)');

subMode = 'fail';
const r3 = await call('quote', { mode: 'item', surface: 'reader_chapter', book: 'alice', episodeNo: 7 });
ok(r3.status === 200 && r3.body.quote.payablePoints === 5, '경로: 구독 조회 실패 = 할인 없음 · 견적은 200');

subMode = 'year';
const ent = await call('entitlements', { book: 'alice' });
ok(ent.status === 200 && ent.body.discountPct === 80 && ent.body.annualSubscriber === true && ent.body.ownedCount === 0, '경로: /entitlements 에 할인 80 · annualSubscriber · 소장 0 그대로');

console.log(`secure-api content-point-annual-sub-test: ${pass} assertions passed`);
