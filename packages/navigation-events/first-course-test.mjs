import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { EVENTS, eventEnded } from './src/catalog.mjs';

// 2026-12-09: 11-08 종료 · 포인트는 '가입 축하 포인트와 별도' 500P 로 바뀌었다(앱 사본과 같게).
test('first course campaign keeps beta access, not a fixed premium term', () => {
  const event = EVENTS.find(e => e.id === 'first-course');
  assert.equal(event.id, 'first-course');
  assert.notEqual(event.preview, true);
  assert.ok(event.sections.some(section => section.link?.href === '/events/english-panel'));
  const copy = JSON.stringify(event);
  assert.match(copy, /베타 기간/);
  assert.match(copy, /구 사이트/);
  assert.doesNotMatch(copy, /90일/);
  assert.match(copy, /전액 환불/);
  assert.match(copy, /가입 축하 포인트와 별도/);
  assert.doesNotMatch(copy, /제공 예정|오픈 준비|미리보기/);
  assert.equal(eventEnded(event, new Date('2026-11-08T14:59:59Z')), false);
  assert.equal(eventEnded(event, new Date('2026-11-08T15:00:00Z')), true);
});

test('timer artwork remains identified by id when a campaign is prepended', () => {
  const source = readFileSync(new URL('./src/NavigationHub.jsx', import.meta.url), 'utf8');
  assert.match(source, /EVENTS\.find\(item => item\.id === 'timer'\)/);
  assert.doesNotMatch(source, /Art event=\{EVENTS\[3\]\}/);
});
