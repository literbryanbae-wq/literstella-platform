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
test('recruitment stays first and preserves the existing application destination',()=>{
 assert.equal(EVENTS[0].id,'english-panel');
 assert.equal(EVENTS[0].href,'https://english.literstella.co.kr/growth-lab?preview=1&page=invitation#gi-application');
 assert.equal(EVENTS.find(e=>e.timer).id,'timer');
});
