import {
  CONTENT_POINT_POLICY_VERSION,
  ANNUAL_SUBSCRIPTION_DISCOUNT_PCT,
  CONTENT_SURFACE,
  entitlementKeysFor,
  nextOwnershipLevel,
  normalizeBookCode,
  normalizeEpisodeNo,
  ownershipLevelForCount,
  quoteContentItem,
  quoteRemainingBundle,
  storyEpisodeForLecture,
} from './content-point-pricing.mjs';
import {
  LYRA_POLICY_VERSION,
  pointProgressFromTransactions,
  resolveLyraProgress,
} from './lyra-policy.mjs';

const CLASSIC_BOOK_CODES = new Set([
  'kidari',
  'gatsby',
  'anne',
  'pride',
  'littlewomen1',
  'littlewomen2',
  'sherlock',
]);

const CLASSIC_BADGE_CREDITS = Object.freeze({
  finish_B001: 1,
  finish_B018: 1,
  finish_B005: 1,
  finish_B013: 1,
  finish_B009: 2,
  finish_B017: 1,
});

const CLASSIC_BOOKS_BY_BADGE = Object.freeze({
  finish_B001: ['kidari'],
  finish_B018: ['gatsby'],
  finish_B005: ['anne'],
  finish_B013: ['pride'],
  finish_B009: ['littlewomen1', 'littlewomen2'],
  finish_B017: ['sherlock'],
});

const POINT_SURFACES = new Set([
  CONTENT_SURFACE.STORY,
  CONTENT_SURFACE.AI_LECTURE,
  CONTENT_SURFACE.READER_CHAPTER,
]);

const escapeFilterValue = (value) => encodeURIComponent(String(value || ''));

async function readJson(response, fallback = null) {
  try {
    return await response.json();
  } catch {
    return fallback;
  }
}

async function fetchRows(env, sbFetch, path) {
  const response = await sbFetch(env, path);
  const data = await readJson(response, []);
  if (!response.ok || !Array.isArray(data)) {
    const error = new Error(`supabase_read_${response.status}`);
    error.status = response.status;
    error.detail = data;
    throw error;
  }
  return data;
}

async function resolvePointUser(env, sbFetch, authUser) {
  const byAuth = await fetchRows(
    env,
    sbFetch,
    `users?auth_uid=eq.${escapeFilterValue(authUser.id)}&select=id,email,auth_uid&limit=2`,
  );
  if (byAuth.length === 1) return byAuth[0];
  if (byAuth.length > 1) throw new Error('duplicate_auth_uid');

  if (!authUser.email) return null;
  const byEmail = await fetchRows(
    env,
    sbFetch,
    `users?email=eq.${escapeFilterValue(authUser.email)}&select=id,email,auth_uid&limit=2`,
  );
  if (byEmail.length === 1) {
    const linkedAuthUid = String(byEmail[0]?.auth_uid || '');
    if (linkedAuthUid && linkedAuthUid !== authUser.id) {
      throw new Error('profile_auth_mismatch');
    }
    return byEmail[0];
  }
  if (byEmail.length > 1) throw new Error('duplicate_user_email');
  return null;
}

function elevatedStellaEmails(env) {
  return new Set([
    String(env.ADMIN_EMAIL || '').trim().toLowerCase(),
    ...String(env.POINT_STELLA_TEST_EMAILS || 'test-kidari@literstella.co.kr')
      .split(',')
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean),
  ].filter(Boolean));
}

async function fetchOwnership(env, sbFetch, email) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (elevatedStellaEmails(env).has(normalizedEmail)) {
    const level = ownershipLevelForCount(7);
    return { books: [...CLASSIC_BOOK_CODES], level };
  }

  const [verified, redeemed] = await Promise.all([
    fetchRows(
      env,
      sbFetch,
      `class_verifications?email=eq.${escapeFilterValue(normalizedEmail)}&select=book_code`,
    ),
    fetchRows(
      env,
      sbFetch,
      `class_redemptions?redeemed_by=eq.${escapeFilterValue(normalizedEmail)}&select=book_code`,
    ),
  ]);
  const books = new Set(
    [...verified, ...redeemed]
      .map((row) => String(row?.book_code || '').trim().toLowerCase())
      .filter((book) => CLASSIC_BOOK_CODES.has(book)),
  );
  return { books: [...books].sort(), level: ownershipLevelForCount(books.size) };
}

// 구독이 연 책(DB 정본 private.class_subscription_books — class-gate 가 강의·스토리를 여는 것과 같은 함수)과
//   연간 구독 할인(80%, 운영자 2026-11-26). 연간 = 그 목록에 오즈·어린 왕자가 들어 있는 판(월 목록에는 없다).
//   🔴 못 읽으면 '구독 없음'으로 본다 — 할인을 주는 쪽은 열지 않는다(fail-closed). 견적은 막지 않는다.
const ANNUAL_ONLY_BOOKS = ['oz', 'littleprince'];
async function fetchSubscription(env, sbFetch, email) {
  const none = { books: [], annual: false, discountPct: 0 };
  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (!normalizedEmail) return none;
  try {
    const response = await sbFetch(env, 'rpc/class_subscription_books_by_email', {
      method: 'POST',
      body: JSON.stringify({ p_email: normalizedEmail }),
    });
    const data = await readJson(response, null);
    if (!response.ok || !Array.isArray(data)) return none;
    const books = data.map((book) => String(book || '').trim().toLowerCase()).filter(Boolean);
    const annual = ANNUAL_ONLY_BOOKS.every((book) => books.includes(book));
    return { books, annual, discountPct: annual ? ANNUAL_SUBSCRIPTION_DISCOUNT_PCT : 0 };
  } catch {
    return none;
  }
}

async function fetchBalance(env, sbFetch, userId) {
  const rows = await fetchRows(
    env,
    sbFetch,
    `point_transactions?user_id=eq.${escapeFilterValue(userId)}&select=amount`,
  );
  return rows.reduce((sum, row) => sum + (Number(row?.amount) || 0), 0);
}

async function fetchPointProgress(env, sbFetch, userId) {
  const rows = await fetchRows(
    env,
    sbFetch,
    `point_transactions?user_id=eq.${escapeFilterValue(userId)}&select=amount,reason`,
  );
  return pointProgressFromTransactions(rows);
}

async function fetchClassicCompletion(env, sbFetch, userId, email) {
  if (elevatedStellaEmails(env).has(String(email || '').trim().toLowerCase())) {
    return {
      known: true,
      completedCount: 7,
      completedBadgeIds: Object.keys(CLASSIC_BADGE_CREDITS),
    };
  }
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const [rows, legacyRows] = await Promise.all([
    fetchRows(
      env,
      sbFetch,
      `user_badges?user_id=eq.${escapeFilterValue(userId)}&select=badge_id`,
    ),
    fetchRows(
      env,
      sbFetch,
      `legacy_progress?email=eq.${escapeFilterValue(normalizedEmail)}&select=book_code,pct,done,lectures_total`,
    ),
  ]);
  const badgeIds = new Set(
    rows
      .map((row) => String(row?.badge_id || ''))
      .filter((badgeId) => badgeId in CLASSIC_BADGE_CREDITS),
  );
  const completedBooks = new Set(
    [...badgeIds].flatMap((badgeId) => CLASSIC_BOOKS_BY_BADGE[badgeId] || []),
  );
  for (const row of legacyRows) {
    const bookCode = String(row?.book_code || '').trim().toLowerCase();
    if (!CLASSIC_BOOK_CODES.has(bookCode)) continue;
    const doneCount = Array.isArray(row?.done) ? row.done.length : 0;
    const lecturesTotal = Number(row?.lectures_total) || 0;
    const completed = Number(row?.pct) >= 100
      || (lecturesTotal > 0 && doneCount >= lecturesTotal);
    if (completed) completedBooks.add(bookCode);
  }
  return {
    known: badgeIds.size > 0 || legacyRows.length > 0,
    completedCount: Math.min(7, completedBooks.size),
    completedBadgeIds: [...badgeIds].sort(),
    completedBooks: [...completedBooks].sort(),
  };
}

function completionWithOwnershipKnowledge(completion, ownership) {
  return {
    ...completion,
    known: completion.known || ownership.level.count === 0,
  };
}

async function fetchEntitlements(env, sbFetch, userId, book) {
  const rows = await fetchRows(
    env,
    sbFetch,
    `content_entitlements?user_id=eq.${escapeFilterValue(userId)}&book_code=eq.${escapeFilterValue(book)}&select=surface,episode_no`,
  );
  const keys = new Set();
  for (const row of rows) {
    const no = normalizeEpisodeNo(row?.episode_no);
    if (!no) continue;
    if (row?.surface === CONTENT_SURFACE.AI_LECTURE) keys.add(`lecture:${book}:${no}`);
    if (row?.surface === CONTENT_SURFACE.STORY) keys.add(`story:${book}:${no}`);
    if (row?.surface === CONTENT_SURFACE.READER_CHAPTER) keys.add(`chapter:${book}:${no}`);
  }
  return keys;
}

async function fetchCatalogItem(env, sbFetch, surface, book, episodeNo) {
  const rows = await fetchRows(
    env,
    sbFetch,
    `point_content_catalog?surface=eq.${escapeFilterValue(surface)}&book_code=eq.${escapeFilterValue(book)}&episode_no=eq.${episodeNo}&active=eq.true&select=surface,book_code,episode_no&limit=1`,
  );
  return rows[0] || null;
}

async function fetchCatalogBook(env, sbFetch, book) {
  return fetchRows(
    env,
    sbFetch,
    `point_content_catalog?book_code=eq.${escapeFilterValue(book)}&active=eq.true&select=surface,book_code,episode_no&order=episode_no.asc,surface.asc`,
  );
}

// 강의·스토리가 서로 여는 관계는 storyEpisodeForLecture 표를 따른다(오즈 = 한 장이 여러 강).
//   스토리 편 N: 그 편을 여는 강의 하나라도 가졌으면 가진 것.
//   강의 N: 함께 여는 편을 가졌나(hasStoryAccess) + 같은 편의 다른 강을 이미 가졌나(storyCreditUsed — 차액 할인은 편마다 한 번).
function flagsFor(entitlements, book, episodeNo, surface = CONTENT_SURFACE.AI_LECTURE) {
  const ownedLectures = [];
  for (const key of entitlements) {
    const match = String(key).match(/^lecture:([a-z0-9_-]+):([1-9]\d*)$/);
    if (match && match[1] === book) ownedLectures.push(Number(match[2]));
  }
  // 리더 장은 강의·스토리와 서로 열지 않는다 — 제 칸만 본다.
  if (surface === CONTENT_SURFACE.READER_CHAPTER) {
    return { hasChapterAccess: entitlements.has(`chapter:${book}:${episodeNo}`) };
  }
  if (surface === CONTENT_SURFACE.STORY) {
    return {
      hasStoryAccess: entitlements.has(`story:${book}:${episodeNo}`),
      hasAiLectureAccess: ownedLectures.some((n) => storyEpisodeForLecture(book, n) === episodeNo),
    };
  }
  const storyNo = storyEpisodeForLecture(book, episodeNo);
  return {
    hasStoryAccess: storyNo ? entitlements.has(`story:${book}:${storyNo}`) : false,
    hasAiLectureAccess: entitlements.has(`lecture:${book}:${episodeNo}`),
    storyCreditUsed: storyNo
      ? ownedLectures.some((n) => n !== episodeNo && storyEpisodeForLecture(book, n) === storyNo)
      : false,
  };
}

function unavailableQuote(quote) {
  return {
    ...quote,
    access: 'unavailable',
    reason: 'not_published',
    payablePoints: 0,
    entitlementKeys: [],
  };
}

async function buildItemQuote({
  env,
  sbFetch,
  pointUser,
  ownership,
  subscription,
  entitlements,
  completion,
  surface,
  book,
  episodeNo,
}) {
  const quote = quoteContentItem({
    surface,
    book,
    episodeNo,
    ownedCount: ownership.level.count,
    subscriptionDiscountPct: subscription?.discountPct || 0,
    subscriptionBooks: subscription?.books || [],
    isStella: completion.completedCount === 7 || !!completion.inviteStella,
    ...flagsFor(entitlements, book, episodeNo, surface),
  });
  if (quote.access === 'points') {
    const published = await fetchCatalogItem(env, sbFetch, surface, book, episodeNo);
    if (!published) return unavailableQuote(quote);
  }
  return {
    ...quote,
    userId: pointUser.id,
    ownershipBooks: ownership.books,
    nextLevel: nextOwnershipLevel(ownership.level.count),
  };
}

async function buildBundleQuote({
  env,
  sbFetch,
  pointUser,
  ownership,
  subscription,
  entitlements,
  completion,
  book,
}) {
  const catalog = await fetchCatalogBook(env, sbFetch, book);
  const items = catalog
    .filter((row) => POINT_SURFACES.has(row?.surface))
    .map((row) => ({
      surface: row.surface,
      book,
      episodeNo: normalizeEpisodeNo(row.episode_no),
      ...flagsFor(entitlements, book, normalizeEpisodeNo(row.episode_no), row.surface),
    }))
    .filter((item) => item.episodeNo);
  return {
    ...quoteRemainingBundle({
      items,
      ownedCount: ownership.level.count,
      subscriptionDiscountPct: subscription?.discountPct || 0,
      subscriptionBooks: subscription?.books || [],
      isStella: completion.completedCount === 7 || !!completion.inviteStella,
    }),
    book,
    userId: pointUser.id,
    ownershipBooks: ownership.books,
    nextLevel: nextOwnershipLevel(ownership.level.count),
    catalogItemCount: items.length,
  };
}

function parseEntitlementKey(key) {
  const match = String(key || '').match(/^(lecture|story|chapter):([a-z0-9_-]+):([1-9]\d*)$/);
  if (!match) return null;
  return {
    surface: match[1] === 'lecture'
      ? CONTENT_SURFACE.AI_LECTURE
      : match[1] === 'chapter'
        ? CONTENT_SURFACE.READER_CHAPTER
        : CONTENT_SURFACE.STORY,
    book_code: match[2],
    episode_no: Number(match[3]),
  };
}

async function digest16(value) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
    .slice(0, 16);
}

async function purchaseIdentity(mode, quote) {
  if (mode === 'bundle') {
    const keys = [...(quote.entitlementKeys || [])].sort();
    return {
      reason: 'content_bundle',
      refId: `content:v1:bundle:${quote.book}:${await digest16(keys.join('|'))}`,
      memo: `content bundle ${quote.book}`,
    };
  }
  return {
    reason: quote.surface === CONTENT_SURFACE.STORY ? 'story'
      : quote.surface === CONTENT_SURFACE.READER_CHAPTER ? 'chapter'
        : 'lecture',
    refId: `content:v1:${quote.surface}:${quote.book}:${quote.episodeNo}`,
    memo: `content item ${quote.surface} ${quote.book} ${quote.episodeNo}`,
  };
}

async function callAtomicSpend(env, sbFetch, payload) {
  const response = await sbFetch(env, 'rpc/spend_content_points_atomic', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  const data = await readJson(response, null);
  if (!response.ok) {
    return {
      ok: false,
      error: response.status === 404 ? 'sql_pending' : 'spend_rpc_failed',
      status: response.status,
      detail: data,
    };
  }
  return data && typeof data === 'object'
    ? data
    : { ok: false, error: 'invalid_rpc_response' };
}

function publicQuote(quote, balance) {
  const {
    userId: _userId,
    entitlementKeys: _entitlementKeys,
    pointItems,
    excludedItems,
    ...safe
  } = quote;
  return {
    ...safe,
    balance,
    pointItemCount: Array.isArray(pointItems) ? pointItems.length : undefined,
    excludedItemCount: Array.isArray(excludedItems) ? excludedItems.length : undefined,
  };
}

// 활성 초대권은 '완독 7종'과 같은 자격을 준다(운영자 확정 프로모 — 옵트인 마감 2026-08-31,
// 유효 2027-02-28). 기록만 하고 아무것도 안 열던 것을 여기서 실제 판정에 얹는다.
//   ⚠️ 완독 '수치'는 건드리지 않는다 — 완독 권수는 사실이고, 초대권은 자격만 준다.
//   그래야 화면이 "2권 완독"을 정직하게 보여주면서 스텔라 기능은 열 수 있다.
function applyInvite(completion, invite) {
  // 🔴 activated(한 번 켰다)가 아니라 active(아직 유효)를 본다 — 만료(2027-02-28) 뒤에도 열리지 않게(2026-09-25).
  if (!invite?.active) return completion;
  return { ...completion, known: true, inviteStella: true };
}

async function buildContext(env, sbFetch, authUser, book) {
  const pointUser = await resolvePointUser(env, sbFetch, authUser);
  if (!pointUser) return { error: 'profile_missing' };
  const [ownership, entitlements, balance, completion, invite, subscription] = await Promise.all([
    fetchOwnership(env, sbFetch, authUser.email),
    fetchEntitlements(env, sbFetch, pointUser.id, book),
    fetchBalance(env, sbFetch, pointUser.id),
    fetchClassicCompletion(env, sbFetch, pointUser.id, authUser.email),
    fetchStellaInvite(env, sbFetch, pointUser.id).catch(() => ({ activated: false })),
    fetchSubscription(env, sbFetch, authUser.email),
  ]);
  return {
    pointUser,
    ownership,
    subscription,
    entitlements,
    balance,
    invite,
    completion: applyInvite(completionWithOwnershipKnowledge(completion, ownership), invite),
  };
}

// 올인원 8/8 = 라일라 소울로 가는 두 번째 문(운영자 결정 2026-09-25 — 새 등급 없음, 2,000P 문턱 그대로).
//   정의는 class-gate ownsAllInOne 하나다(출간본 게이트 — 함께 읽기 자리 제외·이론 자동·연간권 포함).
//   여기서 다시 계산하지 않고 서비스 바인딩으로 묻는다 — 두 곳이 갈리면 "출간본은 받는데 라일라는 소울이 아니다"가 된다.
//   실패·지연은 '모름'이다 — 소울로 올리지 않는다(올리는 쪽 fail-open 금지). 진단 워커(/api/rm-chat)도 같은 곳에 묻는다.
const LYRA_MODE_RANK = Object.freeze({ helper: 0, mate: 1, tutor: 2, soul: 3, stella: 4 });
const ALL_IN_ONE_TIMEOUT_MS = 2500;

async function fetchAllInOne(env, userToken) {
  const svc = env?.CLASS_GATE;
  if (!svc || typeof svc.fetch !== 'function' || !userToken) return { known: false, why: 'no_binding' };
  let timer = null;
  const late = new Promise((resolve) => {
    timer = setTimeout(() => resolve({ known: false, why: 'timeout' }), ALL_IN_ONE_TIMEOUT_MS);
  });
  const ask = (async () => {
    try {
      const response = await svc.fetch(new Request('https://literstella-class-gate/premium-status', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${userToken}` },
        body: '{}',
      }));
      const data = await readJson(response, null);
      if (!response.ok || !data || typeof data.eligible !== 'boolean') {
        return { known: false, why: `http_${response.status}` };
      }
      return { known: true, owns: data.eligible === true };
    } catch {
      return { known: false, why: 'error' };
    }
  })();
  const result = await Promise.race([ask, late]);
  clearTimeout(timer);
  return result;
}

async function buildMemberProgress(env, sbFetch, authUser, userToken = '') {
  const pointUser = await resolvePointUser(env, sbFetch, authUser);
  if (!pointUser) return { error: 'profile_missing' };
  const [points, ownership, completion, invite, allInOne] = await Promise.all([
    fetchPointProgress(env, sbFetch, pointUser.id),
    fetchOwnership(env, sbFetch, authUser.email),
    fetchClassicCompletion(env, sbFetch, pointUser.id, authUser.email),
    fetchStellaInvite(env, sbFetch, pointUser.id).catch(() => ({ activated: false })),
    fetchAllInOne(env, userToken),
  ]);
  const resolvedCompletion = applyInvite(
    completionWithOwnershipKnowledge(completion, ownership), invite,
  );
  const progress = resolveLyraProgress({
    cumulativeEarnedPoints: points.cumulativeEarnedPoints,
    classicCompletedCount: resolvedCompletion.completedCount,
    completionKnown: resolvedCompletion.known,
  });
  // 초대권으로 열린 경우: 모드는 스텔라로 올리되 완독 수치는 사실 그대로 둔다.
  //   화면이 "N권 완독"과 "스텔라 이용 중"을 동시에 정직하게 보여줄 수 있다.
  const inviteStella = !!resolvedCompletion.inviteStella;
  const out = {
    ...points,
    ...progress,
    ...(inviteStella && !progress.stellaUnlocked
      ? { effectiveMode: 'stella', stellaUnlocked: true, viaInvite: true, inviteExpiresAt: invite?.expiresAt || null }
      : {}),
  };
  // 올인원 8/8 소장 = 스텔라(운영자 결정 2026-10-24 — 9/25 의 '소울 두 번째 문'을 스텔라로 올렸다).
  //   완독·초대권으로 이미 스텔라면 그 출처를 그대로 둔다. 포인트·완독 수치는 사실 그대로(초대권과 같은 원칙).
  //   viaAllInOne = 화면·라일라가 '올인원으로 열림'을 구분하게. 진화 축하 연출은 띄우지 않는다.
  if (allInOne.known === true && allInOne.owns === true) {
    return { ...out, effectiveMode: 'stella', stellaUnlocked: true, viaAllInOne: true, nextThreshold: null, pointsToNext: 0 };
  }
  return out;
}

async function quoteRequest(env, sbFetch, authUser, body) {
  const mode = body?.mode === 'bundle' ? 'bundle' : 'item';
  const book = normalizeBookCode(body?.book);
  if (!book || !/^[a-z0-9_-]{1,64}$/.test(book)) return { error: 'bad_book' };

  const context = await buildContext(env, sbFetch, authUser, book);
  if (context.error) return context;

  if (mode === 'bundle') {
    const quote = await buildBundleQuote({ env, sbFetch, book, ...context });
    return { mode, quote, ...context };
  }

  const surface = String(body?.surface || '');
  const episodeNo = normalizeEpisodeNo(body?.episodeNo);
  if (!POINT_SURFACES.has(surface) || !episodeNo) return { error: 'bad_item' };
  const quote = await buildItemQuote({
    env,
    sbFetch,
    surface,
    book,
    episodeNo,
    ...context,
  });
  return { mode, quote, ...context };
}

async function unlockRequest(env, sbFetch, authUser, body) {
  // Rebuild after a stale quote so overlapping tabs cannot double-charge.
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const result = await quoteRequest(env, sbFetch, authUser, body);
    if (result.error) return result;
    const { mode, quote, entitlements, pointUser, balance } = result;

    if (quote.access === 'free' || quote.access === 'owned') {
      return { ok: true, quote, balance, idempotent: quote.access === 'owned' };
    }
    if (quote.access !== 'points' || !quote.payablePoints) {
      return { error: quote.reason || quote.access, quote, balance };
    }

    const missingKeys = (quote.entitlementKeys || [])
      .filter((key) => !entitlements.has(key));
    const entitlementRows = missingKeys
      .map(parseEntitlementKey)
      .filter(Boolean);
    if (!entitlementRows.length) {
      return { ok: true, quote: { ...quote, access: 'owned' }, balance, idempotent: true };
    }

    const identity = await purchaseIdentity(mode, { ...quote, entitlementKeys: missingKeys });
    const spent = await callAtomicSpend(env, sbFetch, {
      p_user_id: pointUser.id,
      p_amount: quote.payablePoints,
      p_reason: identity.reason,
      p_ref_id: identity.refId,
      p_memo: identity.memo,
      p_entitlements: entitlementRows,
      p_policy_version: CONTENT_POINT_POLICY_VERSION,
    });
    if (spent?.ok) {
      return {
        ok: true,
        quote,
        balance: Number.isFinite(Number(spent.balance))
          ? Number(spent.balance)
          : balance - quote.payablePoints,
        transactionId: spent.transaction_id || null,
        idempotent: !!spent.idempotent,
      };
    }
    if (spent?.error !== 'stale_quote') return { ...spent, quote, balance };
  }
  return { error: 'stale_quote' };
}

// ── 스텔라 초대권 (6개월) — 운영자 확정 2026-08-06 ──────────────────────────
//   정책 명세: access-tiers 메모리 "스텔라 초대권" 절. 마케팅 카피는 이 값을 따른다.
//   ⚠️ 마감·만료 판정은 반드시 서버 시각으로(클라 시각 신뢰 금지).
//   ⚠️ 자격 = fetchOwnership 기준(class_verifications/redemptions) — 명단(class_enrollments)만으론
//      부족하고 본인 인증을 거친 소장만 인정한다. 위조 방지 경계를 여기서도 유지.
export const STELLA_INVITE = Object.freeze({
  optInDeadline: '2026-08-31T23:59:59+09:00', // 이 시각까지 '도전 시작하기' 클릭
  expiresAt: '2027-02-28T23:59:59+09:00',     // 전원 동일 만료(운영·발송 단순화)
  minOwnedBooks: 1,                            // 🔧 자격 다이얼: 클래식 소장 N권 이상(운영자 결정 시 이 값만 변경)
});

async function fetchStellaInvite(env, sbFetch, userId) {
  const rows = await fetchRows(
    env,
    sbFetch,
    `stella_invites?user_id=eq.${escapeFilterValue(userId)}&select=activated_at,expires_at,owned_count`,
  );
  const row = rows[0];
  if (!row) return { activated: false, active: false };
  const expiresMs = Date.parse(row.expires_at);
  return {
    activated: true,
    active: Number.isFinite(expiresMs) && Date.now() < expiresMs,
    activatedAt: row.activated_at,
    expiresAt: row.expires_at,
    ownedCountAtActivation: row.owned_count ?? null,
  };
}

// 활성화 — 멱등(user_id PK + 기존 조회 선행). 두 번 눌러도 최초 1회만 기록된다.
async function activateStellaInvite(env, sbFetch, authUser) {
  const pointUser = await resolvePointUser(env, sbFetch, authUser);
  if (!pointUser) return { error: 'profile_missing' };

  const existing = await fetchStellaInvite(env, sbFetch, pointUser.id);
  if (existing.activated) return { ok: true, invite: existing, alreadyActivated: true };

  if (Date.now() > Date.parse(STELLA_INVITE.optInDeadline)) {
    return { error: 'invite_closed' };
  }

  const ownership = await fetchOwnership(env, sbFetch, pointUser.email);
  if (ownership.books.length < STELLA_INVITE.minOwnedBooks) {
    return { error: 'not_eligible', ownedCount: ownership.books.length };
  }

  const response = await sbFetch(env, 'stella_invites?on_conflict=user_id', {
    method: 'POST',
    headers: { Prefer: 'resolution=ignore-duplicates,return=minimal' },
    body: JSON.stringify([{
      user_id: pointUser.id,
      email: String(pointUser.email || '').trim().toLowerCase() || null,
      expires_at: STELLA_INVITE.expiresAt,
      owned_count: ownership.books.length,
      source: 'optin',
      policy_version: LYRA_POLICY_VERSION,
    }]),
  });
  if (!response.ok) {
    // 테이블 미생성(운영자 SQL 전)이면 친화 코드로 — 앱은 '준비 중' 안내
    return { error: response.status === 404 ? 'sql_pending' : 'invite_write_failed' };
  }
  const invite = await fetchStellaInvite(env, sbFetch, pointUser.id);
  return { ok: true, invite, ownedCount: ownership.books.length };
}

export async function contentPointRoute(req, env, cors, sub, {
  json,
  requireUser,
  sbFetch,
}) {
  if (req.method !== 'POST') {
    return json({ ok: false, error: 'method' }, 405, cors);
  }
  const authUser = await requireUser(req, env);
  if (!authUser) return json({ ok: false, error: 'unauthorized' }, 401, cors);

  let body;
  try {
    body = await req.json();
  } catch {
    return json({ ok: false, error: 'bad_json' }, 400, cors);
  }

  try {
    if (sub === 'progress') {
      const progress = await buildMemberProgress(env, sbFetch, authUser, req.headers.get('X-User-Token') || '');
      if (progress.error) {
        return json({ ok: false, error: progress.error }, 409, cors);
      }
      return json({
        ok: true,
        ...progress,
        policyVersion: LYRA_POLICY_VERSION,
      }, 200, cors);
    }

    // 스텔라 초대권: mode='status'(조회) / 기본(활성화). 활성화는 서버가 마감·자격·멱등 전부 판정.
    if (sub === 'invite') {
      const pointUser = await resolvePointUser(env, sbFetch, authUser);
      if (!pointUser) return json({ ok: false, error: 'profile_missing' }, 409, cors);

      if (body?.mode === 'status') {
        const [invite, ownership] = await Promise.all([
          fetchStellaInvite(env, sbFetch, pointUser.id),
          fetchOwnership(env, sbFetch, pointUser.email),
        ]);
        return json({
          ok: true,
          invite,
          eligible: ownership.books.length >= STELLA_INVITE.minOwnedBooks,
          ownedCount: ownership.books.length,
          optInOpen: Date.now() <= Date.parse(STELLA_INVITE.optInDeadline),
          optInDeadline: STELLA_INVITE.optInDeadline,
          expiresAt: STELLA_INVITE.expiresAt,
        }, 200, cors);
      }

      const result = await activateStellaInvite(env, sbFetch, authUser);
      if (result.error) {
        const status = result.error === 'not_eligible' ? 403
          : result.error === 'invite_closed' ? 410
          : result.error === 'sql_pending' ? 503
          : 409;
        return json({ ok: false, ...result }, status, cors);
      }
      return json({ ok: true, ...result }, 200, cors);
    }

    if (sub === 'entitlements') {
      const book = normalizeBookCode(body?.book);
      if (!book || !/^[a-z0-9_-]{1,64}$/.test(book)) {
        return json({ ok: false, error: 'bad_book' }, 400, cors);
      }
      const context = await buildContext(env, sbFetch, authUser, book);
      if (context.error) return json({ ok: false, error: context.error }, 409, cors);
      const lectures = [];
      const stories = [];
      const chapters = [];
      for (const key of context.entitlements) {
        const parsed = parseEntitlementKey(key);
        if (!parsed) continue;
        if (parsed.surface === CONTENT_SURFACE.AI_LECTURE) lectures.push(parsed.episode_no);
        if (parsed.surface === CONTENT_SURFACE.STORY) stories.push(parsed.episode_no);
        if (parsed.surface === CONTENT_SURFACE.READER_CHAPTER) chapters.push(parsed.episode_no);
      }
      return json({
        ok: true,
        policyVersion: CONTENT_POINT_POLICY_VERSION,
        book,
        lectures: lectures.sort((a, b) => a - b),
        stories: stories.sort((a, b) => a - b),
        chapters: chapters.sort((a, b) => a - b),
        balance: context.balance,
        ownedCount: context.ownership.level.count,
        discountPct: Math.max(context.ownership.level.discountPct, context.subscription?.discountPct || 0),
        annualSubscriber: !!context.subscription?.annual,
        realization: resolveLyraProgress({
          classicCompletedCount: context.completion.completedCount,
          completionKnown: context.completion.known,
        }).realization,
        stellaUnlocked: context.completion.completedCount === 7 || !!context.completion.inviteStella,
      }, 200, cors);
    }

    if (sub === 'quote') {
      const result = await quoteRequest(env, sbFetch, authUser, body);
      if (result.error) return json({ ok: false, error: result.error }, 400, cors);
      return json({ ok: true, mode: result.mode, quote: publicQuote(result.quote, result.balance) }, 200, cors);
    }

    if (sub === 'unlock') {
      const result = await unlockRequest(env, sbFetch, authUser, body);
      if (result.ok) {
        return json({
          ok: true,
          quote: publicQuote(result.quote, result.balance),
          balance: result.balance,
          transactionId: result.transactionId,
          idempotent: result.idempotent,
        }, 200, cors);
      }
      const status = result.error === 'insufficient_points'
        ? 409
        : result.error === 'sql_pending'
          ? 503
          : result.error === 'not_published'
            ? 409
            : 400;
      return json({
        ok: false,
        error: result.error || 'unlock_failed',
        balance: result.balance,
        quote: result.quote ? publicQuote(result.quote, result.balance) : undefined,
      }, status, cors);
    }
  } catch (error) {
    console.error('[content-points]', {
      sub,
      message: error?.message,
      status: error?.status,
    });
    return json({ ok: false, error: 'server_error' }, 502, cors);
  }

  return json({ ok: false, error: 'not_found' }, 404, cors);
}
