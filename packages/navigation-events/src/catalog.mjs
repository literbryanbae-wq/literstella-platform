export const KAKAO_URL = 'https://pf.kakao.com/_xkxdZxeb/chat';
export const APP_NAMES = { read: '영어 독서 진단', class: '클래식 원서 강독', challenge: '야나완 챌린지', diary: '원서 다이어리', english: '올인원 영어 학습실' };
export const APP_HOME = { read: '/', class: '/classes', challenge: '/', diary: '/?mode=diary', english: '/growth-lab?preview=1&page=start' };
export const EVENTS = Object.freeze([
  {"id":"story-next-work","title":"NEW 원서 강독 작품 함께 골라요","summary":"첫 스텔라 AI 명작 강독 · 8개 후보 중 최대 2개 · 올인원 8종 소장 회원은 참여하면 선정 작품 무료 소장","art":"story-next-work","asset":"story-next-work.webp","focal":"65%","badge":"첫 스텔라 AI 명작 강독","period":"다음 작품 제작 투표","cta":"후보 보고 투표하기","href":"https://class-new.literstella.co.kr/stories?event=next-story","facts":[["참여","로그인 회원 · 8개 후보 중 최대 2개"],["콘텐츠","스토리 극장 · 스텔라 AI 강독 · 한국어 번역 · 영어·한국어 성우 나레이션 팩"],["혜택","올인원 8종 소장 회원은 투표에 참여하면 선정 작품을 무료 소장"]],"notice":"혜택은 선정 작품이 완성되어 공개될 때 제공하며, 일정은 공개 시 안내합니다. 올인원 8종 소장은 회원 계정의 소장 기록으로 확인합니다. 투표는 같은 계정에서 바꿀 수 있습니다."},
  { id: 'first-course', title: '첫 강독, 30,000원 할인', summary: '첫 유료 수강을 시작하는 회원을 위한 세 가지 혜택', art: 'first-course-reading-desk', asset: 'first-course-reading-desk.webp', focal: '78%', badge: '첫 수강 혜택 3종', end: '2026-11-08', period: '종료된 이벤트 · 2026년 11월 마감', cta: '대상 강독과 혜택 보기', href: 'https://class-new.literstella.co.kr/first-course',
    conditions: '리터스텔라 강독을 처음 유료 구매하는 회원 대상입니다. 구 클래스 사이트 구매 이력도 포함하며, 기존 구매 회원은 제외합니다. 새 계정 가입만으로 첫 구매 혜택이 다시 생기지 않습니다.',
    facts: [['기간', '종료 · 2026년 11월 마감(이미 받은 혜택은 그대로)'], ['참여 대상', '구·신 클래스 사이트를 통틀어 강독 첫 유료 구매 회원'], ['할인', '대상 강독 7종 중 한 편 30,000원 · 첫 구매 1회'], ['수강 기간', '구매한 강의만 평생 무제한 수강 · 수강 이용 조건 적용']],
    sections: [
      { title: '첫 수강 혜택 3종', rows: [['첫 강독 할인', '쿠폰 없이 30,000원 자동 할인'], ['올인원 영어 학습실', '학습실 이용권 · 프리미엄 기능은 베타 기간 동안'], ['챌린지·스토리극장 포인트', '결제 완료 시 500P 1회 추가 지급 · 가입 축하 포인트와 별도']], note: '베타 종료일은 아직 정해지지 않았으며 기능별 이용 한도는 적용됩니다. 챌린지를 처음 이용한다면 구매한 계정으로 프로필을 연결할 때 포인트가 반영됩니다. 포인트 사용은 챌린지 이용 조건을 따릅니다.' },
      { title: '올인원 영어 학습실 이용', body: '강독 구매 계정으로 학습실을 이용하세요. 기존 학습실 이벤트와 이용 안내에서 프리미엄 기능을 확인할 수 있습니다.', note: '프리미엄 기능은 베타 기간 동안 이용할 수 있으며, 베타 종료일은 추후 안내합니다.', link: { label: '기존 학습실 이벤트 안내', href: '/events/english-panel' } },
      { title: '대상 강독', body: '키다리 아저씨, 빨강머리 앤, 오만과 편견, 작은 아씨들 파트1·파트2, 위대한 개츠비, 셜록 홈즈.', note: '핵심 이론·묶음·기존 회원 올인원 전환 상품은 할인 대상이 아닙니다. 실물 원서·워크북 배송은 포함하지 않습니다.' },
      { title: '참여 전 확인해 주세요', body: '구 사이트에서 구매한 적이 있다면 기존 계정으로 수강을 연결해 주세요. 다른 이메일로 다시 가입해도 최초 구매 조건은 바뀌지 않습니다.', note: '구매 기록이 확인되지 않거나 선물·무료 수강 이력만 있는 경우에는 확인 후 안내합니다.' },
      { title: '취소·환불 시 혜택', body: '전액 환불 시 이 주문으로 받은 학습실 베타 프리미엄과 이벤트 포인트(500P, 이전 지급분은 300P)를 회수합니다. 기존에 소장한 수강권과 별도로 받은 프리미엄 권한은 유지합니다.', note: '포인트를 이미 사용했다면 잔액에서 차감되어 음수가 될 수 있습니다. 부분 환불은 개별 검토하며 환불금에서 포인트를 임의로 현금 공제하지 않습니다. 취소 후 이벤트 할인 재사용은 불가합니다.', link: { label: '구매·환불 안내', href: 'https://class-new.literstella.co.kr/refund' } },
    ],
    notice: '로그인 후 주문서에서 실제 적용 금액을 확인하세요. 구매 이력이 불명확하면 자동 할인하지 않으며 카카오 채널에서 확인을 도와드립니다. 실물 원서·워크북 배송은 포함하지 않습니다.' },
  { id: 'english-panel', title: '올인원 영어 학습실 프리미엄 평가단 100명 모집', summary: '강독 수업을 1개 이상 소장하고 계신가요? 프리미엄 평가단에 신청하고, 새로운 영어 학습 기능을 함께 경험해 보세요.', art: 'service-english-learning', focal: 'center', badge: '모집 마감', end: '2026-11-10', period: '2026. 11. 11. 모집 마감 · 기존 평가단은 계속 이용', cta: '프리미엄 평가단 신청하기', detailCta: '프리미엄 혜택 자세히 보기', href: 'https://english.literstella.co.kr/growth-lab?preview=1&page=invitation#gi-application',
    conditions: '강독 수업 1개 이상 소장 회원 대상, 선착순 100명 한정입니다. 신청 완료 즉시 프리미엄 서비스를 이용할 수 있습니다. 별도 선정 대기는 없습니다. 공개 예시 체험은 누구나 가능합니다.',
    serverDisclosure: '연결된 원서 강독 수업이 1개 이상이면 신청할 수 있습니다. 서버가 남은 정원을 확인해 신청과 프리미엄 권한을 함께 연결합니다.',
    features: [
      { title: '라일라 개인화 추천', description: '내 기록을 참고해 다음 퀘스트를 추천해요.', availability: '제공 중' },
      { title: '월간 AI 리포트', description: '활동 기록과 최근 평가를 돌아보고 다음 연습을 골라요.', availability: '예시·보관 리포트 조회 · 신규 발급 별도 안내' },
      { title: 'AI 발음 분석', description: '예문을 읽고 녹음한 발음을 분석해요.', availability: '이용 전 동의·횟수 제한 적용' },
      { title: '스텔라 · Ethan 음성', description: '제작 음원이 연결된 예문과 대화를 듣고 연습해요.', availability: '제공 중 · 음원 연결 예문' },
      { title: '7개 분야 · 상황 대화', description: '관심사·전공·커리어까지, 역할을 바꾸며 말해요.', availability: '제공 중' },
      { title: '유창한 말하기', description: '듣고 익히기 → 역할 대화 → 내 말로 이어가기.', availability: '연습 체험 · 종합 분석 준비 중' },
    ],
    facts: [['신청 대상', '강독 수업 1개 이상 소장 회원'], ['모집 인원', '선착순 100명 한정'], ['참여 내용', '학습실을 사용하고 세 번의 짧은 설문으로 의견을 나눠 주세요.']],
    sections: [
      { title: '원서에서 만난 영어, 나의 연습으로', body: '저장한 문장과 단어를 읽기·듣기·쓰기·말하기로 이어가고, 직접 퀘스트와 목표를 정하며 나의 영어 성장 기록을 확인해요.', items: ['소장 원서·강독·스터디', '문장·단어 저장과 활용', '직접 퀘스트·목표 설정', '기본 읽기·듣기·쓰기·녹음·따라 말하기'] },
      { title: '회원별 이용 범위', body: '신청 완료 즉시 현재 제공 중인 프리미엄 서비스를 이용하세요. 기존 소장 혜택과 공개 예시 체험은 그대로 유지됩니다.', note: '평가단 권한은 영어 학습실 이용 혜택입니다. 소장 강의나 다른 앱의 회원 등급을 변경하지 않습니다. 발음 분석은 실제 이용 시 별도 동의와 이용량 제한이 적용됩니다.' },
      { title: '신청 완료 혜택', body: '선착순 100명 안에 신청을 완료한 회원은 프리미엄 기능을 기간 제한 없이 계속 이용해요. 향후 구독제가 도입되더라도 별도 구독 가입 없이 이용할 수 있어요.', note: '외부 AI 호출 무제한 혜택은 아닙니다. 기능별 이용량과 향후 신규 서비스 포함 범위는 별도로 안내합니다. 신청서 보관 기간이 끝나도 이용 혜택은 유지됩니다. 참여 철회 시 평가단 혜택만 종료됩니다.' },
      { title: '참여는 이렇게', steps: ['소장 강독이 연결된 기존 계정으로 로그인', '기존 평가단 신청 화면에서 신청', '신청 완료 화면에서 프리미엄 이용 확인 후 바로 시작'], note: '자격과 정원 확인은 서버에서 처리합니다. 모집이 마감되면 새 신청은 접수되지 않습니다.' },
      { title: '세 번의 짧은 의견 나눔', rows: [['첫 실제 이용 후 3~5일', '첫 사용 경험'], ['약 2주 후', '계속 사용하며 느낀 점'], ['약 1개월 후', '필요한 기능과 개선 의견']], body: '설문은 각 3~5분으로 계획하고 있어요. 사용하지 않은 기능은 건너뛰고, 좋았던 점과 불편했던 점을 솔직하게 알려 주세요. 상세 문항은 각 시점에 안내합니다.', note: '설문 일정은 이용 혜택의 종료 기간이 아닙니다.' },
    ],
    notice: '기능별 제공 중·시범 운영·개발 중 상태와 개인정보 전송·보관 조건은 실제 이용 화면에서 확인해 주세요.' },
  // 2026-12-09 운영자: '2027년 가장 의미 있는 도전' — 12월에는 미리 선언, 1월 1일 시작. 배너 그림은 운영자가 준다(그 전까지 기존 그림).
  { id: 'challenge-2027', title: '2027년 가장 의미 있는 도전', summary: '내가 좋아하는 클래식 명작, 영어 원서로 완독 · 해리포터·내가 고른 원서도 함께해요', art: 'hogwarts-h4-reading-stage', focal: 'right', badge: '1월 1일 시작', end: '2027-01-31', period: '2026. 12. 9. ~ 2027. 1. 31. · 12월에는 미리 선언, 2027년 1월 1일 시작', cta: '2027 도전 미리 선언하기', href: 'https://challenge.literstella.co.kr/#challenge-plan',
    facts: [['시작', '2027년 1월 1일에 30일 도전 하나로 시작해요. 성공하면 같은 기록 그대로 66일, 100일로 이어 가요.'], ['미리 선언', '12월에 미리 선언하면 선언 포인트(+50P)를 바로 받고, 1월 1일까지 다이어리로 하루 +10P를 쌓을 수 있어요. 다이어리 기록은 챌린지 일수에는 들어가지 않아요.'], ['책', '내가 좋아하는 클래식 명작이면 좋아요. 해리포터나 내가 고른 원서로도 함께할 수 있어요.'], ['참여', '첫 번째 도전은 참가비 없이 참여해요. 도전 기록이 있으면 포인트 또는 카드(함께 써도 돼요)로 참가해요.']],
    notice: '성공 선물은 올해 가장 의미 있는 선물 이벤트와 수강 조건 제6조에서 확인해 주세요. 도전 참여만으로 소장 등급이 바뀌지는 않습니다.' },
  { id: 'yearend-gift', title: '올해 가장 의미 있는 선물', summary: '성공하면 소중한 한 사람에게 원서 읽기를 선물해요', art: 'yearend-gift', asset: 'yearend-gift.webp', focal: '72%', badge: '연말 선물', end: '2026-12-31', period: '2026. 11. 12. ~ 12. 31. · 지금은 2027년 1월 1일 시작 도전을 미리 선언하는 때예요', cta: '2027 도전 미리 선언하기', href: 'https://challenge.literstella.co.kr/#challenge-plan',
    facts: [['대상', '야나완 30일 도전을 시작하는 모든 분'], ['시작', '30일 도전 하나로 시작해요. 성공하면 같은 기록 그대로 66일, 100일로 이어 가요. 지금은 2027년 1월 1일에 시작하는 도전을 미리 선언할 수 있어요.'], ['참여', '첫 번째 도전은 참가비 없이 참여해요. 도전을 마친 뒤 다시 시작할 때는 포인트 또는 카드(함께 써도 돼요)로 참가해요.']],
    gifts: { title: '끝까지 읽어 낸 당신이 건네는 선물', tiers: [
      ['30일 성공 · 올인원', '함께 읽기 자리 +1', '올인원 8종 전체 소장 회원 · 소중한 한 사람이 내 수업을 함께 들어요 · 한 번 드려요'],
      ['30일 · 66일 · 100일 성공', '평생 소장 수강권 1 · 2 · 3장(모두 합쳐)', '1~7개 소장 회원 · 내가 소장한 강의 한 권을 골라 다른 한 분이 평생 소장해요 · 내 계정에는 쓸 수 없어요'],
      ['66일 성공 · 올인원·연간 구독', '연간 개인 구독권 1장', '올인원 소장 회원과 연간 구독 회원(월 구독 제외) · 본인이 아닌 한 분의 계정에 등록 · 1년 동안 원서 읽기를 선물해요'],
      ['100일 성공 · 올인원·연간 구독', '연간 개인 구독권 2장', '66일 선물을 포함해 모두 2장 · 7월 1일부터 인증한 날이 모두 100일이 되어도 열려요(66일 성공 없이 열리면 1장)'],
    ], warn: '성공은 자동이에요. 30·66·100일째 인증하는 순간 선물이 열려요. 구독권은 구독 요금제가 열린 뒤에 드려요. 이미 구독 중이거나 올인원을 소장한 계정에는 등록할 수 없어요.' },
    notice: '선물 조건은 수강 조건 제6조에서 확인해 주세요. 도전 참여만으로 소장 등급이 바뀌지는 않습니다.' },
  { id: 'last100', title: '66일 뇌과학 습관 챌린지', summary: '읽는 습관이 자리 잡는 66일', art: 'hogwarts-h4-reading-stage', focal: 'right', end: '2026-10-27', period: '마지막 시작일 2026. 10. 27.', cta: '도전 일정·참여 안내', href: 'https://challenge.literstella.co.kr/#challenge-plan',
    facts: [['대상', '원서 읽기를 꾸준히 이어가고 싶은 분'], ['일정', '시작일과 쉬는 날에 따라 도전 일정이 달라집니다.'], ['참여', '30일로 시작해 66일까지 이어가요. 조건은 챌린지 안내에서 확인하세요.']],
    gifts: { title: '성공할수록 커지는 선물', tiers: [
      ['30일 성공 · 올인원', '올인원 8종 강의 평생소장 수강권 선물', '올인원 8종(클래식 강독 7 + 핵심 이론 1) 전체 소장 확인 회원 전용 · 30일 성공으로 한 번 · 한 사람의 별도 계정으로 전달 · 받는 분도 올인원 8종 소장으로 인정 · 본인 수강권은 그대로 유지'],
      ['30일 성공', '소장 원서 강의 1권 함께 읽기 자리', '1~7개 소장 회원 · 선물한 분이 소장하는 동안 다른 한 분이 함께 읽어요(받는 분의 소장 아님)'],
      ['66일 성공', '소장 원서 강의 2권까지 함께 읽기 자리', '1~7개 소장 회원 · 본인 수강권은 그대로 유지'],
      ['100일 성공', '소장 원서 강의 3권까지 함께 읽기 자리', '1~7개 소장 회원 · 9월 24일 이후 새로 시작한 100일 도전도 해당'],
    ], warn: '0~7개 소장 회원은 성공 일수와 관계없이 올인원 수강권 선물 대상이 아닙니다.' },
    notice: '도전 연장과 소장 수강권 선물에는 각각 조건이 있습니다. 참여 화면의 안내를 확인해 주세요.' },
  { id: 'together', title: '올인원 소장 회원 함께 읽기', summary: '함께 읽을 한 사람을 초대해요', art: 'classic-c4-saved-next', focal: 'right', period: '신청하면 바로 초대 · 베타 동안의 혜택', cta: '함께 읽기 안내·신청', href: 'https://class-new.literstella.co.kr/together',
    facts: [['대상', '올인원 소장 컬렉션 8종 연결이 확인된 회원'], ['혜택', '함께 읽을 한 사람이 자기 계정에서, 초대한 분이 켜 둔 수업을 들어요'], ['조건', '짧은 설문 참여 등 신청 화면의 조건을 확인하세요.']],
    notice: '이 안내를 읽는 것만으로 초대가 열리지 않습니다. 실제 신청과 자격은 신청 화면에서 확인합니다.' },
  { id: 'timer', title: '딱히그냥 타이머', summary: '두 친구와 집중하는 독서 시간', art: 'hogwarts-h3-reading-desk', focal: '84%', period: '상시 이용', cta: '타이머 선택해서 열기', timer: true,
    facts: [['선택', '클래식 또는 딱히그냥 타이머'], ['이용', '타이머를 선택한 뒤 집중할 시간을 정하세요.'], ['기록', '앱의 타이머 연결 기능이 있는 경우 기존 연결 경로를 사용합니다.']],
    notice: '메뉴를 열거나 닫아도 실행 중인 타이머를 새로 시작하지 않습니다.' },
]);
export function dayKey(now = new Date()) { return new Date(now.getTime() + 32400000).toISOString().slice(0, 10); }
export function eventEnded(event, now = new Date()) { return Boolean(event.end && dayKey(now) > event.end); }
export function eventStatus(event, now = new Date()) {
  if (event.status === 'ended' || eventEnded(event, now)) return 'ended';
  return event.timer || event.status === 'always' ? 'always' : 'active';
}
export const EVENT_STATUS_LABELS = Object.freeze({ active: '진행 중', always: '상시', ended: '종료' });
export function eventMatchesFilter(event, filter = 'all', now = new Date()) {
  const status = eventStatus(event, now);
  return filter === 'all' ? status !== 'ended' : status === filter;
}
export function eventPath(id = '') { return id ? `/events/${encodeURIComponent(id)}` : '/events'; }
export function eventRoute(pathname) {
  const match = /^\/events(?:\/([^/]+))?\/?$/.exec(pathname);
  if (!match) return pathname.startsWith('/events/') ? { id: '__missing' } : null;
  try { return { id: match[1] ? decodeURIComponent(match[1]) : '' }; } catch { return { id: '__missing' }; }
}
export function safeReturn(value, fallback = '/') { return typeof value === 'string' && /^\/(?![\\/])/.test(value) && !/[\r\n\\]/.test(value) && !eventRoute(value.split(/[?#]/)[0]) ? value : fallback; }
export function eventOrigin(value, app) {
  const url = new URL(safeReturn(value, APP_HOME[app] || '/'), 'https://local.invalid');
  for (const key of ['bridge','token','access_token','refresh_token','code','host']) url.searchParams.delete(key);
  if (app === 'diary') url.searchParams.set('mode','diary');
  if (app === 'challenge') url.searchParams.delete('mode');
  return url.pathname + url.search + url.hash;
}
export function savedEventContext(state) {
  const value = state?.usr || state;
  return { app: Object.hasOwn(APP_HOME, value?.lsneApp) ? value.lsneApp : null, path: safeReturn(value?.lsneReturn, '') };
}
export const NETWORK = Object.freeze([
  ['english', '올인원 영어 학습실', 'https://english.literstella.co.kr/growth-lab?preview=1&page=invitation'],
  ['diagnosis', '3분 영어 진단', 'https://read.literstella.co.kr/#diagnosis'],
  ['reader', '원서 리더', 'https://class-new.literstella.co.kr/?read=902'],
  ['class', '클래식 원서 강독', 'https://class-new.literstella.co.kr/entry'],
  ['challenge', '야나완 챌린지', 'https://challenge.literstella.co.kr/'],
  ['diary', '원서 다이어리', 'https://challenge.literstella.co.kr/?mode=diary'],
  ['lyra', '리딩메이트 Lyra', 'https://challenge.literstella.co.kr/?tool=lyra'],
  ['story', '스토리극장', 'https://class-new.literstella.co.kr/stories'],
  // 🔴 2026-12-09 운영자 "챌린지에 있는 클래식 영어 한 문장 페이지는 이제 필요없으니 클래스 레터 페이지로 모든 앱 전체메뉴로 연결 시켜" — 클래스 서재(?sentence=archive)로 보낸다. 🔑 id(`sentence`)는 저장 열쇠라 그대로 둔다.
  ['sentence', '스텔라의 클래식레터', 'https://class-new.literstella.co.kr/?sentence=archive'],
  ['hp', '해리포터 완독클럽·영어 편지', 'https://challenge.literstella.co.kr/?club=hp'],
  ['timer', '독서 타이머', null],
  ['partner', '나도 영어 원서 강독가', 'https://partner.literstella.co.kr/'],
  ['global', '리터스텔라 글로벌', 'https://global.literstella.com/'],
]);
