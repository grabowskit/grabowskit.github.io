// Pure functions: totals, day status, streaks and the strength score.
// Nothing here touches the DOM or storage, so it runs under Node for tests.
import { addDays, isoWeekday } from './util.js';

/** Loop-style strength: 13-day half-life. */
export const M = Math.pow(0.5, 1 / 13);

/**
 * Index entry lines. Set lines: {id, ex, day, ts, n}.
 * Delete lines: {id, op: 'del', ref, ts}. Deleted sets are dropped.
 */
export function buildIndex(entries) {
  const dels = new Set(entries.filter((e) => e.op === 'del').map((e) => e.ref));
  const byKey = new Map();
  const first = new Map();
  for (const e of entries) {
    if (e.op || dels.has(e.id)) continue;
    const key = e.ex + '|' + e.day;
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key).push(e);
    if (!first.has(e.ex) || e.day < first.get(e.ex)) first.set(e.ex, e.day);
  }
  for (const list of byKey.values()) list.sort((a, b) => (a.ts < b.ts ? -1 : a.ts > b.ts ? 1 : 0));
  return { byKey, first };
}

export function setsFor(idx, exId, day) {
  return idx.byKey.get(exId + '|' + day) || [];
}

export function total(idx, exId, day) {
  let t = 0;
  for (const s of setsFor(idx, exId, day)) t += s.n;
  return t;
}

/** Explicit mark wins over the weekly schedule. */
export function isRest(ex, day, skips) {
  const mark = skips?.[ex.id]?.[day];
  if (mark === 'rest') return true;
  if (mark === 'clear') return false;
  return (ex.restWeekdays || []).includes(isoWeekday(day));
}

/** 'met' | 'rest' | 'pending' (today, not met yet) | 'partial' | 'empty' */
export function status(idx, ex, day, skips, today) {
  const t = total(idx, ex.id, day);
  if (t >= ex.target) return 'met';
  if (isRest(ex, day, skips)) return 'rest';
  if (day === today) return 'pending';
  return t > 0 ? 'partial' : 'empty';
}

/** Count Met days back from today (or yesterday if today is pending). Rest days neither add nor break. */
export function currentStreak(idx, ex, skips, today) {
  const first = idx.first.get(ex.id);
  if (!first) return 0;
  let n = 0;
  for (let d = today; d >= first; d = addDays(d, -1)) {
    const st = status(idx, ex, d, skips, today);
    if (st === 'met') n++;
    else if (st === 'rest' || st === 'pending') continue;
    else break;
  }
  return n;
}

/** All streaks of Met days, longest first: [{from, to, n}] */
export function streaks(idx, ex, skips, today) {
  const first = idx.first.get(ex.id);
  if (!first) return [];
  const out = [];
  let run = null;
  for (let d = first; d <= today; d = addDays(d, 1)) {
    const st = status(idx, ex, d, skips, today);
    if (st === 'met') {
      if (!run) run = { from: d, to: d, n: 0 };
      run.to = d;
      run.n++;
    } else if (st === 'rest' || st === 'pending') {
      continue;
    } else if (run) {
      out.push(run);
      run = null;
    }
  }
  if (run) out.push(run);
  return out.sort((a, b) => b.n - a.n || (a.to < b.to ? 1 : -1));
}

/**
 * Strength score per day from the first entry to today: [{day, s}], s in 0..1.
 * Rest days and today-before-met leave the score unchanged.
 */
export function scoreSeries(idx, ex, skips, today) {
  const first = idx.first.get(ex.id);
  if (!first) return [];
  const out = [];
  let s = 0;
  for (let d = first; d <= today; d = addDays(d, 1)) {
    const st = status(idx, ex, d, skips, today);
    if (st !== 'rest' && st !== 'pending') {
      const v = Math.min(total(idx, ex.id, d) / ex.target, 1);
      s = M * s + (1 - M) * v;
    }
    out.push({ day: d, s });
  }
  return out;
}

export function scoreOn(series, day) {
  let s = 0;
  for (const p of series) {
    if (p.day > day) break;
    s = p.s;
  }
  return s;
}
