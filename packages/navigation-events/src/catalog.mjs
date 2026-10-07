export const KAKAO_URL = 'https://pf.kakao.com/_xkxdZxeb/chat';
export const APP_NAMES = { read: '영어 독서 진단', class: '클래식 원서 강독', challenge: '야나완 챌린지', diary: '원서 다이어리', english: '올인원 영어 학습실' };
export const APP_HOME = { read: '/', class: '/classes', challenge: '/', diary: '/?mode=diary', english: '/growth-lab?preview=1&page=start' };
export const EVENTS = Object.freeze([
  { id: 'english-panel', title: '올인원 영어 학습실 프리미엄 평가단 100명 모집', summary: '강독 수업을 1개 이상 소장하고 계신가요? 프리미엄 평가단에 신청하고, 새로운 영어 학습 기능을 함께 경험해 보세요.', art: 'service-english-learning', focal: 'center', badge: '베타 · 평가단 모집', period: '신청 접수 · 선정 후 개별 안내', cta: '프리미엄 평가단 신청하기', detailCta: '프리미엄 혜택 자세히 보기', href: 'https://english.literstella.co.kr/growth-lab?preview=1&page=invitation#gi-application',
    conditions: '강독 수업 1개 이상 소장 회원 누구나 신청 대상입니다. 현재 베타 기간의 프리미엄 서비스는 선정된 평가단만 이용 가능합니다. 신청 접수와 선정·기능 권한 부여는 별도입니다. 공개 예시 체험은 누구나 가능합니다.',
    serverDisclosure: '신청 대상 확대 연결을 준비 중입니다. 안내 대상은 강독 수업 1개 이상 소장 회원이지만, 현재 접수 서버는 아직 8종 전체 소장 기준으로 확인합니다. 자격이 확인되지 않으면 접수되지 않으며, 연결 완료 후 다시 확인해 주세요.',
    features: [
      { title: '라일라 개인화 추천', description: '내 기록을 참고해 다음 퀘스트를 추천해요.', availability: '제공 중' },
      { title: '월간 AI 리포트', description: '활동 기록과 최근 평가를 돌아보고 다음 연습을 골라요.', availability: '예시·보관 리포트 조회 · 신규 발급 별도 안내' },
      { title: 'AI 발음 분석', description: '예문을 읽고 녹음한 발음을 분석해요.', availability: '선정·권한 연결 후 이용' },
      { title: '스텔라 · Ethan 음성', description: '제작 음원이 연결된 예문과 대화를 듣고 연습해요.', availability: '제공 중 · 음원 연결 예문' },
      { title: '7개 분야 · 상황 대화', description: '관심사·전공·커리어까지, 역할을 바꾸며 말해요.', availability: '제공 중' },
      { title: '유창한 말하기', description: '듣고 익히기 → 역할 대화 → 내 말로 이어가기.', availability: '연습 체험 · 종합 분석 준비 중' },
    ],
    facts: [['신청 대상', '강독 수업 1개 이상 소장 회원 · 접수 서버 확대 연결 준비 중'], ['모집 인원', '100명 · 신청 후 운영자 선정'], ['참여 내용', '학습실을 사용하고 세 번의 짧은 설문으로 의견을 나눠 주세요.']],
    sections: [
      { title: '원서에서 만난 영어, 나의 연습으로', body: '저장한 문장과 단어를 읽기·듣기·쓰기·말하기로 이어가고, 직접 퀘스트와 목표를 정하며 나의 영어 성장 기록을 확인해요.', items: ['소장 원서·강독·스터디', '문장·단어 저장과 활용', '직접 퀘스트·목표 설정', '기본 읽기·듣기·쓰기·녹음·따라 말하기'] },
      { title: '회원별 이용 범위', body: '현재 베타 기간의 프리미엄 서비스는 선정된 평가단만 이용 가능합니다. 신청 접수와 선정·기능 권한 부여는 별도입니다. 공개 예시 체험은 누구나 가능합니다.', note: '기존에 부여된 이용 혜택은 유지합니다. 일반 소장 등급이나 AI 발음 평가 권한이 이 안내만으로 변경되지는 않습니다.' },
      { title: '평가단 선정 혜택', body: '선정된 올인원 8권 소장 회원은 프리미엄 기능을 기간 제한 없이 계속 이용해요. 향후 구독제가 도입되더라도 별도 구독 가입 없이 이용할 수 있어요.', note: '외부 AI 호출 무제한 혜택은 아닙니다. 기능별 이용량과 향후 신규 서비스 포함 범위는 별도로 안내합니다. 1~7권 소장 선정자의 프리미엄 체험 범위·기간은 확정 후 안내합니다.' },
      { title: '참여는 이렇게', steps: ['소장 강독이 연결된 기존 계정으로 로그인', '기존 평가단 신청 화면에서 신청', '운영자의 선정 안내를 받은 뒤 학습실 이용'], note: '신청만으로 선정되거나 AI 발음 평가 권한이 자동 등록되지는 않습니다.' },
      { title: '세 번의 짧은 의견 나눔', rows: [['첫 실제 이용 후 3~5일', '첫 사용 경험'], ['약 2주 후', '계속 사용하며 느낀 점'], ['약 1개월 후', '필요한 기능과 개선 의견']], body: '설문은 각 3~5분으로 계획하고 있어요. 사용하지 않은 기능은 건너뛰고, 좋았던 점과 불편했던 점을 솔직하게 알려 주세요. 상세 문항은 각 시점에 안내합니다.', note: '설문 일정은 이용 혜택의 종료 기간이 아닙니다.' },
    ],
    notice: '기능별 제공 중·시범 운영·개발 중 상태와 개인정보 전송·보관 조건은 실제 이용 화면에서 확인해 주세요.' },
  { id: 'last100', title: '66일 뇌과학 습관 챌린지', summary: '읽는 습관이 자리 잡는 66일', art: 'hogwarts-h4-reading-stage', focal: 'right', end: '2026-10-27', period: '마지막 시작일 2026. 10. 27.', cta: '도전 일정·참여 안내', href: 'https://challenge.literstella.co.kr/#challenge-plan',
    facts: [['대상', '원서 읽기를 꾸준히 이어가고 싶은 분'], ['일정', '시작일과 쉬는 날에 따라 도전 일정이 달라집니다.'], ['참여', '30일로 시작해 66일까지 이어가요. 조건은 챌린지 안내에서 확인하세요.']],
    gifts: { title: '성공할수록 커지는 선물', tiers: [
      ['30일 성공', '소장 원서 강의 1권 평생소장 수강권 선물', '프리미엄 여부와 무관 · 가족·친구·동료의 별도 계정으로 전달'],
      ['66일 성공', '소장 원서 강의 2권 평생소장 수강권 선물', '프리미엄 여부와 무관 · 본인 수강권은 그대로 유지'],
      ['100일 성공', '올인원 8종 강의 평생소장 수강권 선물', '올인원 8종(클래식 강독 7 + 핵심 이론 1) 전체 소장 확인 회원 전용 · 한 사람의 별도 계정으로 전달 · 받는 분도 올인원 8종 소장으로 인정 · 본인 수강권은 그대로 유지 · 9월 23일까지 시작한 도전만 해당'],
    ], warn: '0~7개 소장 회원은 100일에 성공해도 올인원 수강권 선물 대상이 아닙니다.' },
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
  ['reader', '원서 리더', 'https://challenge.literstella.co.kr/?read=902'],
  ['class', '클래식 원서 강독', 'https://class-new.literstella.co.kr/classes'],
  ['challenge', '야나완 챌린지', 'https://challenge.literstella.co.kr/'],
  ['diary', '원서 다이어리', 'https://challenge.literstella.co.kr/?mode=diary'],
  ['lyra', '리딩메이트 Lyra', 'https://challenge.literstella.co.kr/?tool=lyra'],
  ['story', '스토리극장', 'https://class-new.literstella.co.kr/stories'],
  ['sentence', '클래식 영어 한 문장', 'https://challenge.literstella.co.kr/?sentence=archive'],
  ['hp', '해리포터 완독클럽·영어 편지', 'https://challenge.literstella.co.kr/?club=hp'],
  ['timer', '독서 타이머', null],
  ['partner', '나도 영어 원서 강독가', 'https://partner.literstella.co.kr/'],
  ['global', '리터스텔라 글로벌', 'https://global.literstella.com/'],
]);
