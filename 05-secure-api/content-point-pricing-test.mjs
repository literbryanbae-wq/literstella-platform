import assert from 'node:assert/strict';
import {
  CONTENT_POINT_POLICY_VERSION,
  CONTENT_SURFACE,
  OWNERSHIP_DISCOUNT_PCT,
  entitlementKeysFor,
  quoteContentItem,
  quoteRemainingBundle,
  storyEpisodeForLecture,
} from './src/content-point-pricing.mjs';

assert.equal(CONTENT_POINT_POLICY_VERSION, '2026-08-14-v3');
assert.deepEqual(OWNERSHIP_DISCOUNT_PCT, [0, 10, 15, 20, 25, 30, 50, 80]);

const ai = (ownedCount, extra = {}) => quoteContentItem({
  surface: CONTENT_SURFACE.AI_LECTURE,
  book: 'future-ai',
  episodeNo: 6,
  ownedCount,
  ...extra,
});
const story = (ownedCount) => quoteContentItem({
  surface: CONTENT_SURFACE.STORY,
  book: 'future-ai',
  episodeNo: 6,
  ownedCount,
});

assert.deepEqual(
  Array.from({ length: 8 }, (_, count) => ai(count).payablePoints),
  [10, 9, 8, 8, 7, 7, 5, 2],
);
assert.deepEqual(
  Array.from({ length: 8 }, (_, count) => story(count).payablePoints),
  [5, 4, 4, 4, 3, 3, 2, 1],
);
assert.equal(ai(0, { book: 'oz' }).access, 'points');
assert.equal(ai(7, { book: 'oz' }).access, 'free');
// 운영자 확정 2026-08-14: 쇼케이스 무료 = 소장 축(7종 전부 소장). 완독(isStella)은 가격 무영향.
assert.equal(ai(0, { book: 'oz', isStella: true }).access, 'points');
assert.equal(ai(7, { book: 'oz' }).reason, 'owner_showcase');
assert.equal(ai(7, { book: 'we-do-not-part' }).reason, 'owner_showcase');
assert.equal(ai(0, { book: 'we-do-not-part', isStella: true }).access, 'points');
assert.equal(ai(0, { book: 'happy-prince', episodeNo: 30 }).reason, 'permanent_sampler');
assert.equal(ai(0, { hasStoryAccess: true }).payablePoints, 5);
// 오즈 = 강독 우선, 강의가 그 장(스토리 편)을 함께 연다(운영자 2026-11-02). 6강 = 2장.
//   2편은 무료(1~5편)라 권리를 쓰지 않는다 — 판매 목록에 없어 결제 함수가 막았다(2026-11-30).
assert.equal(storyEpisodeForLecture('oz', 6), 2);
assert.deepEqual(
  entitlementKeysFor(CONTENT_SURFACE.AI_LECTURE, 'oz', 6),
  ['lecture:oz:6'],
);
// OZ_CHAPTER = 강 → 스토리 편 사본(강 1~102) — 두 표가 갈리면 여기서 걸린다.
//   1~44 = 클래스 public/stella/oz.json chapter 칸 · 45~102 = 팩토리 pack-45-102.json chapter 칸(클래스 세션 파생 11-24).
//   🔴 102강만 24(팩 값 23 아님) — 23장 3/3 + 24장(운영자 11-19 "응 합쳐").
const OZ_CHAPTER = [null, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 5, 6, 6, 6, 6,
  7, 7, 7, 7, 7, 8, 8, 8, 8, 8, 9, 9, 9, 9, 10, 10, 10, 10,
  10, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12,
  13, 13, 13, 14, 14, 14, 14, 14, 15, 15, 15, 15, 15, 15, 15, 16, 16, 17, 17, 17,
  18, 18, 18, 19, 19, 19, 20, 20, 20, 20, 21, 21, 22, 22, 23, 23, 24];
assert.equal(OZ_CHAPTER.length, 103);
for (let n = 1; n <= 102; n += 1) {
  assert.equal(storyEpisodeForLecture('oz', n), OZ_CHAPTER[n], `oz ${n}강`);
}
// 41~45강(10장)을 사면 10편이 함께 열린다.
assert.deepEqual(entitlementKeysFor(CONTENT_SURFACE.AI_LECTURE, 'oz', 41), ['lecture:oz:41', 'story:oz:10']);
assert.deepEqual(entitlementKeysFor(CONTENT_SURFACE.AI_LECTURE, 'oz', 102), ['lecture:oz:102', 'story:oz:24']);
// 🔴 표에 없는 강은 그대로 스토리를 열지 않는다(fail-closed) — 103강은 없다.
assert.equal(storyEpisodeForLecture('oz', 103), null);
assert.deepEqual(entitlementKeysFor(CONTENT_SURFACE.AI_LECTURE, 'oz', 103), ['lecture:oz:103']);
// 어린 왕자 = 오즈처럼 강의가 그 장 스토리를 함께 연다(운영자 2026-11-10). 6강 = 2편 · 91강 = 26편.
//   LP_CLASS = 클래스 앱 stellaLectures.js 90005 storyMap 사본(강 1~91 순서) — 두 표가 갈리면 여기서 걸린다.
const LP_CLASS = [1,1,1,1,2,2,2,2,3,3,4,4,4,4,5,5,5,6,6,7,7,7,7,8,8,8,8,8,9,9,10,10,10,10,10,10,10,11,11,11,12,12,12,12,12,13,13,13,13,14,14,14,14,14,15,16,16,16,17,17,18,19,19,19,19,19,20,20,21,21,21,22,22,22,22,23,23,23,23,24,24,24,25,25,25,25,25,25,25,26,26];
for (let n = 1; n <= 91; n += 1) {
  assert.equal(storyEpisodeForLecture('littleprince', n), LP_CLASS[n - 1], `littleprince ${n}강`);
}
// 6강 → 2편은 무료라 권리를 쓰지 않는다(2026-11-30) · 18강 → 6편부터 함께 연다.
assert.deepEqual(entitlementKeysFor(CONTENT_SURFACE.AI_LECTURE, 'littleprince', 6), ['lecture:littleprince:6']);
assert.deepEqual(entitlementKeysFor(CONTENT_SURFACE.AI_LECTURE, 'littleprince', 18), ['lecture:littleprince:18', 'story:littleprince:6']);
assert.deepEqual(entitlementKeysFor(CONTENT_SURFACE.AI_LECTURE, 'littleprince', 91), ['lecture:littleprince:91', 'story:littleprince:26']);
assert.equal(storyEpisodeForLecture('littleprince', 92), null);
assert.equal(new Set(LP_CLASS).size, 26, '스토리 26편이 모두 어느 강에 걸린다');
// 스토리를 먼저 산 분은 그 편의 첫 강만 5P 덜(오즈와 같은 규칙).
const lp = (episodeNo, extra = {}) => quoteContentItem({ surface: CONTENT_SURFACE.AI_LECTURE, book: 'littleprince', episodeNo, ownedCount: 0, ...extra });
assert.equal(lp(18, { hasStoryAccess: true }).reason, 'story_to_ai_upgrade');
assert.equal(lp(19, { hasStoryAccess: true, storyCreditUsed: true }).reason, 'point_unlock');
// 무료 편(2편)을 '가졌다'고 와도 차액 할인은 없다 — 산 적이 없는 편이다.
assert.equal(lp(6, { hasStoryAccess: true }).reason, 'point_unlock');
// 강의를 가진 분은 그 장 스토리를 '이미 가짐'으로 본다(따로 결제 예외가 사라졌다).
assert.equal(quoteContentItem({ surface: CONTENT_SURFACE.STORY, book: 'littleprince', episodeNo: 8, hasAiLectureAccess: true }).access, 'owned');
// 표 없는 책 = 예전처럼 강 N = 편 N.
assert.equal(storyEpisodeForLecture('future-ai', 9), 9);
assert.deepEqual(entitlementKeysFor(CONTENT_SURFACE.AI_LECTURE, 'we-do-not-part', 7), ['lecture:wedonotpart:7', 'story:wedonotpart:7']);

// 스토리 차액 할인은 스토리마다 한 번.
const oz = (episodeNo, extra = {}) => quoteContentItem({
  surface: CONTENT_SURFACE.AI_LECTURE, book: 'oz', episodeNo, ownedCount: 0, ...extra,
});
// 23강 = 6편(유료 첫 편). 6강 → 2편은 무료라 차액 할인이 없다(2026-11-30).
assert.equal(oz(23, { hasStoryAccess: true }).reason, 'story_to_ai_upgrade');
assert.equal(oz(23, { hasStoryAccess: true }).payablePoints, 5);
assert.equal(oz(24, { hasStoryAccess: true, storyCreditUsed: true }).reason, 'point_unlock');
assert.equal(oz(24, { hasStoryAccess: true, storyCreditUsed: true }).payablePoints, 10);
assert.equal(oz(6, { hasStoryAccess: true }).reason, 'point_unlock');
// 🔴 이 단언의 뜻 = '표에 없는 강은 차액 할인이 없다'. 102강까지 표에 들어왔으니(2026-11-24) 표 밖인 103강에서 잰다.
assert.equal(oz(103, { hasStoryAccess: true }).payablePoints, 10, '표에 없는 강은 차액 할인 없음');
// 102강은 24편을 함께 연다 — 그 편을 가진 분은 차액만.
assert.equal(oz(102, { hasStoryAccess: true }).reason, 'story_to_ai_upgrade');
// 27강은 이제 7장 스토리를 함께 열므로, 그 편을 이미 가진 분은 차액만 낸다(6강과 같은 규칙).
assert.equal(oz(27, { hasStoryAccess: true }).reason, 'story_to_ai_upgrade');
assert.equal(oz(27, { hasStoryAccess: true }).payablePoints, 5);
assert.equal(oz(23, { hasStoryAccess: true }).reason, 'story_to_ai_upgrade', '23강 = 6장 — 스토리 6편을 산 분은 차액 할인');
assert.equal(quoteContentItem({
  surface: CONTENT_SURFACE.AI_LECTURE, book: 'littleprince', episodeNo: 18, ownedCount: 0, hasStoryAccess: true,
}).payablePoints, 5, '어린 왕자도 스토리를 먼저 산 분은 그 편 첫 강 5P 덜(11-10 — 예전엔 따로 결제라 10P)');

// 묶음: 강의가 함께 여는 편은 따로 세지 않고, 차액 할인은 편마다 첫 강에만.
const ozBundle = quoteRemainingBundle({
  ownedCount: 0,
  items: [
    // 23~26강 = 6편(유료 첫 편 — 1~5편은 무료라 차액 할인 대상이 아니다, 2026-11-30).
    ...[23, 24, 25, 26].map((episodeNo) => ({
      surface: CONTENT_SURFACE.AI_LECTURE, book: 'oz', episodeNo, hasStoryAccess: true,
    })),
    { surface: CONTENT_SURFACE.STORY, book: 'oz', episodeNo: 6 },
    { surface: CONTENT_SURFACE.STORY, book: 'oz', episodeNo: 9 },
  ],
});
assert.equal(ozBundle.pointItems.length, 5, '강 4 + 함께 열리지 않는 스토리 9편');
assert.equal(ozBundle.pointItems.filter((q) => q.reason === 'story_to_ai_upgrade').length, 1);
assert.equal(ozBundle.subtotalPoints, 5 + 10 * 3 + 5);
assert.ok(ozBundle.entitlementKeys.includes('story:oz:6'));
assert.ok(ozBundle.entitlementKeys.includes('story:oz:9'));
assert.ok(!ozBundle.entitlementKeys.includes('story:oz:13'), '강 번호로 스토리를 열면 안 된다');

const bundle = quoteRemainingBundle({
  ownedCount: 7,
  items: Array.from({ length: 10 }, (_, index) => ({
    surface: CONTENT_SURFACE.AI_LECTURE,
    book: 'future-ai',
    episodeNo: index + 6,
  })),
});
assert.equal(bundle.subtotalPoints, 100);
assert.equal(bundle.payablePoints, 15);
assert.equal(bundle.effectiveDiscountPct, 85);
assert.equal('lyraMode' in bundle, false);
assert.equal('milestone' in bundle, false);

console.log('secure-api content-point-pricing-test: all assertions passed');
