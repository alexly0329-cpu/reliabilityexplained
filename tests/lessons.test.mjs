// Checks every lesson: scene ids, page markup at desktop and phone width, sources, and the headline sums.
// Run with: node tests/lessons.test.mjs
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { makeScene } from '../js/iso.js';
import { boardHTML, codeHTML } from '../js/board.js';
import { count } from '../js/lessons/riskmap.js';
import { check } from '../js/lessons/ohiodc.js';

const dir = new URL('../js/lessons/', import.meta.url), broken = /undefined|NaN|Infinity|\[object/;
let n = 0, views = 0;
for (const f of readdirSync(dir)) {
  const l = (await import(new URL(f, dir))).default; if (!l) continue; n++;
  assert.ok(l.sources?.length && l.sources.every(([t, u]) => t && u.startsWith('https://')), `${f}: sources`);
  assert.ok(l.learn.every((x) => x.at < l.steps.length), `${f}: knowledge check points past the last step`);
  if (l.steps[0].views) for (const [i, st] of l.steps.entries()) for (const v of st.views) {
    views++; assert.ok(v.title && v.body.length && v.tone, `${f} step ${i + 1}: text`);
    for (const w of [878, 330]) assert.ok(!broken.test(boardHTML(v, w) + codeHTML(v)), `${f} step ${i + 1}: markup at ${w}`);
  } else {
    const s = makeScene(); l.build(s); const svg = s.render(); assert.ok(!broken.test(svg), `${f}: scene markup`);
    const ids = new Map(); for (const m of svg.matchAll(/data-id="([^"]+)" data-from="(\d+)" data-until="(\d+)"/g)) ids.set(m[1], [...(ids.get(m[1]) || []), [+m[2], +m[3]]]);
    const seen = (id, i) => [id, `${id}:l`].some((k) => ids.get(k)?.some(([a, b]) => i >= a && i <= b));
    l.steps.forEach((st, i) => { views++; assert.ok(st.title && st.body.length, `${f} step ${i + 1}: text`);
      for (const id of [...(st.focus || []), ...(st.flows || [])]) assert.ok(seen(id, i), `${f} step ${i + 1}: "${id}" is not in the scene at this step`);
      for (const k of Object.keys(st.stats || {})) assert.ok(l.stats.some((x) => x.id === k), `${f} step ${i + 1}: stat ${k}`); });
  }
}
assert.equal(n, 7);
assert.deepEqual(count(0), { N: 10, E: 8, H: 5 });   // 13 of 23 areas, as NERC reports
assert.ok(check(), 'Ohio totals');
console.log(`ok: ${n} lessons, ${views} pages`);
