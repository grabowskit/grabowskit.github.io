// Run with: node --test workouts/_tests/*.test.mjs
// (The leading underscore keeps Jekyll from publishing this folder.)
import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../js/model.js';
import { addDays, isoWeekday } from '../js/util.js';
import { applyPendingPrefs, applyPendingSkips, parseLines } from '../js/sync.js';

const ex = { id: 'ex_p', target: 100, restWeekdays: [3] }; // Wednesdays off
const today = '2026-11-29'; // a Sunday
let n = 0;
const set = (day, amount) => ({ id: 'id' + n++, ex: 'ex_p', day, ts: day + 'T08:00:00-06:00', n: amount });

test('weekday helper', () => {
  assert.equal(isoWeekday('2026-11-29'), 7);
  assert.equal(isoWeekday('2026-11-25'), 3);
});

test('totals skip deleted sets', () => {
  const a = set(today, 20), b = set(today, 30);
  const idx = m.buildIndex([a, b, { id: 'x', op: 'del', ref: a.id }]);
  assert.equal(m.total(idx, 'ex_p', today), 30);
});

test('status: met, partial, empty, rest, pending', () => {
  const idx = m.buildIndex([set('2026-11-28', 100), set('2026-11-27', 40), set('2026-11-25', 0)]);
  assert.equal(m.status(idx, ex, '2026-11-28', {}, today), 'met');
  assert.equal(m.status(idx, ex, '2026-11-27', {}, today), 'partial');
  assert.equal(m.status(idx, ex, '2026-11-26', {}, today), 'empty');
  assert.equal(m.status(idx, ex, '2026-11-25', {}, today), 'rest');
  assert.equal(m.status(idx, ex, today, {}, today), 'pending');
  assert.equal(m.status(idx, ex, '2026-11-25', { ex_p: { '2026-11-25': 'clear' } }, today), 'empty');
  assert.equal(m.status(idx, ex, '2026-11-26', { ex_p: { '2026-11-26': 'rest' } }, today), 'rest');
});

test('streak passes through rest days without adding, ignores pending today', () => {
  // Sat, Fri, Thu met; Wed rest; Tue, Mon met; Sun 22 partial
  const days = ['2026-11-28', '2026-11-27', '2026-11-26', '2026-11-24', '2026-11-23'];
  const idx = m.buildIndex([...days.map((d) => set(d, 100)), set('2026-11-22', 50), set(today, 20)]);
  assert.equal(m.currentStreak(idx, ex, {}, today), 5);
  const best = m.streaks(idx, ex, {}, today)[0];
  assert.deepEqual(best, { from: '2026-11-23', to: '2026-11-28', n: 5 });
});

test('a miss ends the streak', () => {
  const idx = m.buildIndex([set('2026-11-28', 100), set('2026-11-26', 100)]);
  assert.equal(m.currentStreak(idx, ex, {}, today), 1);
});

test('score: rises toward 1, capped per day, unchanged on rest and pending', () => {
  const entries = [];
  for (let d = '2026-09-01'; d <= '2026-11-28'; d = addDays(d, 1)) entries.push(set(d, 300));
  const idx = m.buildIndex(entries);
  const s = m.scoreSeries(idx, ex, {}, today);
  const last = s.at(-1).s;
  assert.ok(last > 0.95 && last < 1, `score ${last}`);
  assert.equal(s.at(-1).s, s.at(-2).s); // today pending
  const wed = s.findIndex((p) => p.day === '2026-11-25');
  assert.ok(s[wed].s > s[wed - 1].s); // 300 on a rest day is still Met, so it counts
  const half = m.scoreSeries(m.buildIndex([set('2026-11-01', 100)]), { ...ex, restWeekdays: [] }, {}, '2026-11-15');
  assert.ok(Math.abs(half.at(-1).s - (1 - m.M) * Math.pow(m.M, 13)) < 1e-9);
});

test('pending prefs and skips survive a remote update', () => {
  const remote = { version: 1, exercises: [{ id: 'a', name: 'Old', updatedAt: '2026-11-01' }, { id: 'b', name: 'B', updatedAt: '2026-11-01' }], settings: { days: 7 } };
  const merged = applyPendingPrefs(remote, { exercises: { a: { id: 'a', name: 'New', updatedAt: '2026-11-29' }, c: { id: 'c', name: 'C' } } });
  assert.deepEqual(merged.exercises.map((e) => e.name), ['New', 'B', 'C']);
  const stale = applyPendingPrefs(remote, { exercises: { b: { id: 'b', name: 'Stale', updatedAt: '2026-10-01' } } });
  assert.equal(stale.exercises[1].name, 'B');
  const skips = applyPendingSkips({ a: { '2026-11-25': 'rest' } }, { a: { '2026-11-25': null, '2026-11-26': 'rest' } });
  assert.deepEqual(skips, { a: { '2026-11-26': 'rest' } });
});

test('damaged lines are skipped, not fatal', () => {
  assert.equal(parseLines('{"id":"1"}\nnot json\n\n{"id":"2"}\n').length, 2);
});
