import test from 'node:test';
import assert from 'node:assert/strict';
import { EVENTS, eventStatus, eventMatchesFilter, EVENT_STATUS_LABELS } from './src/catalog.mjs';
test('all excludes ended events; ended events require explicit selection',()=>{
 const now=new Date('2026-10-07T00:00:00Z');
 const ended={end:'2026-10-06'};
 assert.equal(eventMatchesFilter(ended,'all',now),false);
 assert.equal(eventMatchesFilter(ended,'active',now),false);
 assert.equal(eventMatchesFilter(ended,'always',now),false);
 assert.equal(eventMatchesFilter(ended,'ended',now),true);
 assert.equal(eventMatchesFilter({timer:true},'all',now),true);
 assert.equal(eventMatchesFilter({},'all',now),true);
});
test('status has exclusive active, always and ended categories',()=>{
 const now=new Date('2026-10-07T00:00:00Z');
 assert.equal(eventStatus({end:'2026-10-06'},now),'ended');
 assert.equal(eventStatus({end:'2026-10-07'},now),'active');
 assert.equal(eventStatus({timer:true},now),'always');
 assert.equal(eventStatus({timer:true,end:'2026-10-06'},now),'ended');
 assert.equal(eventStatus({status:'ended'},now),'ended');
 assert.equal(eventStatus({status:'always'},now),'always');
 assert.equal(Object.keys(EVENT_STATUS_LABELS).length,3);
});
test('first course leads and recruitment preserves the existing application destination',()=>{
 assert.equal(EVENTS[0].id,'first-course');
 assert.equal(EVENTS.find(e=>e.id==='english-panel').href,'https://english.literstella.co.kr/growth-lab?preview=1&page=invitation#gi-application');
 assert.equal(EVENTS.find(e=>e.timer).id,'timer');
});
test('premium beta copy distinguishes recruitment, server eligibility and feature availability',()=>{
 const panel=EVENTS.find(e=>e.id==='english-panel');
 assert.equal(panel.title,'올인원 영어 학습실 프리미엄 평가단 100명 모집');
 assert.equal(panel.badge,'베타 · 평가단 모집');
 assert.ok(panel.conditions.includes('신청 완료 즉시'));
 assert.ok(panel.conditions.includes('선착순 100명 한정'));
 assert.doesNotMatch(JSON.stringify(panel), /선정된 평가단만|신청 후 운영자 선정|선정 후 개별 안내/);
 assert.ok(panel.conditions.includes('공개 예시 체험은 누구나'));
 assert.ok(panel.serverDisclosure.includes('1개 이상이면 신청'));
 assert.doesNotMatch(JSON.stringify(panel), /8종 전체 소장 기준|접수 서버 확대 연결 준비 중/);
 assert.equal(panel.features.length,6);
 assert.equal(panel.features.find(f=>f.title==='AI 발음 분석').availability,'이용 전 동의·횟수 제한 적용');
 assert.ok(panel.features.find(f=>f.title==='월간 AI 리포트').availability.includes('신규 발급 별도 안내'));
 assert.ok(panel.features.find(f=>f.title==='유창한 말하기').availability.includes('종합 분석 준비 중'));
 assert.equal(panel.cta,'프리미엄 평가단 신청하기');
 assert.equal(panel.detailCta,'프리미엄 혜택 자세히 보기');
});
