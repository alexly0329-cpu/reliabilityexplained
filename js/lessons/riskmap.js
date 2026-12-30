import { flow, lines, sheet } from '../report.js';

// Core. Risk levels by year and PJM's margins: NERC 2025 Long-Term Reliability Assessment (January 2026), Tables 1 and 2 and the area details.
// The map is our own tile map: one hexagon per assessment area, placed roughly where it sits.
// levels = 2026..2030, N normal, E elevated, H high.
const AREAS = [
  ['British Columbia', 'BC', 0, 0, 'NNNNN'], ['Alberta', 'AB', 1, 0, 'NNNNN'], ['SaskPower', 'SK', 2, 0, 'EENNN'], ['Manitoba Hydro', 'MB', 3, 0, 'NNNEE'], ['Ontario', 'ON', 5, 0, 'NNNNN'], ['Québec', 'QC', 6, 0, 'NNNEE'], ['Maritimes', 'MAR', 7, 0, 'EEEEE'],
  ['WECC Northwest', 'NW', 0, 1, 'NNNHH'], ['WECC Rocky Mountain', 'RM', 1, 1, 'NNNNN'], ['SPP', 'SPP', 2, 1, 'EEEEE'], ['MISO', 'MISO', 3, 1, 'NEHHH'], ['PJM', 'PJM', 4, 1, 'EEEHH'], ['New York', 'NY', 5, 1, 'EEEEE'], ['New England', 'NE', 6, 1, 'NNNEE'],
  ['California', 'CA', 0, 2, 'NNNNN'], ['WECC Basin', 'BAS', 1, 2, 'EEEHH'], ['WECC Southwest', 'SW', 2, 2, 'NNNNN'], ['SERC Central', 'CEN', 4, 2, 'NNNNN'], ['SERC East', 'EAST', 5, 2, 'NEEEE'],
  ['WECC Mexico', 'MEX', 0, 3, 'NNNNN'], ['ERCOT (Texas)', 'ERCOT', 2, 3, 'EEEHH'], ['SERC Southeast', 'SE', 4, 3, 'NNNNN'], ['Florida Peninsula', 'FL', 5, 3, 'NNNNN'],
];
const NAME = { N: 'Normal', E: 'Elevated', H: 'High' }, LIFT = { N: 4, E: 14, H: 27 };
const worst = (s) => (s.includes('H') ? 'H' : s.includes('E') ? 'E' : 'N');
const at = (y) => (a) => (y ? a[4][y - 2026] : worst(a[4]));
export const count = (y) => AREAS.reduce((c, a) => { c[at(y)(a)]++; return c; }, { N: 0, E: 0, H: 0 });

// A hexagonal block seen from the front and above. Taller = more risk.
function block(cx, cy, r, lift, k, label, tip, hot) {
  const f = (n) => n.toFixed(1), sq = 0.74, p = [0, 1, 2, 3, 4, 5].map((i) => { const t = Math.PI / 6 + i * Math.PI / 3; return [cx + r * Math.cos(t), cy + r * sq * Math.sin(t)]; });   // 0 = lower right, 1 = bottom, 2 = lower left
  const up = p.map(([x, y]) => [x, y - lift]), pt = (a) => a.map((v) => v.map(f).join(',')).join(' ');
  return `<g class="hx ${k}${hot ? ' hot' : ''}" data-tip="${tip}"><polygon class="sl" points="${pt([up[1], up[2], p[2], p[1]])}"/><polygon class="sr" points="${pt([up[0], up[1], p[1], p[0]])}"/><polygon class="tp" points="${pt(up)}"/><text x="${f(cx)}" y="${f(cy - lift + r * 0.13)}" text-anchor="middle" style="font-size:${f(Math.max(9, r * (label.length > 4 ? 0.34 : 0.4)))}px">${label}</text></g>`;
}
function map(w, year, only) {
  const r = Math.min(56, w / 8.75 / 1.732), dx = r * 1.732 + 2, dy = r * 1.3, get = at(year), W = dx * 8.5 + 4, H = dy * 3 + r * 1.6 + 44;
  const g = AREAS.map((a) => { const [n, s, c, row] = a, k = get(a); return block(r + 2 + c * dx + (row % 2) * dx / 2, 40 + r * 0.74 + row * dy, r, LIFT[k] * r / 56, k, s, `${n}: ${NAME[k].toLowerCase()} risk${year ? ` in ${year}` : ''}`, s === only); }).join('');
  return `<svg class="viz riskmap" viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}" role="img" aria-label="Tile map of 23 areas coloured by risk">${g}</svg>`;
}
const tally = (y) => { const c = count(y); return `<div class="tally">${['H', 'E', 'N'].map((k) => `<div class="${k}"><b>${c[k]}</b><span>${NAME[k]} risk</span></div>`).join('')}</div>`; };
const mapPage = (y, title, sub, note) => (w) => sheet(title, sub, `<div class="mapwrap">${map(w > 500 ? 660 : w, y)}${tally(y)}</div>`, note);
const SRC = 'Source: NERC, 2025 Long-Term Reliability Assessment, January 2026. Map redrawn as tiles; positions are approximate.';

const rungs = (w) => {
  const R = w > 500 ? 74 : 44, gap = w / 3;
  const s = [['N', 'Normal', 'Enough supply, even in', 'worse-than-expected weather'], ['E', 'Elevated', 'Fine on a normal day,', 'short in extreme weather'], ['H', 'High', 'Short even under', 'expected conditions']];
  return `<svg class="viz riskmap" viewBox="0 0 ${w} 290" role="img" aria-label="Three blocks of rising height for normal, elevated and high risk">${s.map(([k, n, a, b], i) => block(gap * (i + 0.5), 150, R, LIFT[k] * 2.7, k, '', n, false) + `<text class="big" x="${gap * (i + 0.5)}" y="238" text-anchor="middle">${n}</text>${w > 500 ? `<text class="note" x="${gap * (i + 0.5)}" y="260" text-anchor="middle">${a}</text><text class="note" x="${gap * (i + 0.5)}" y="277" text-anchor="middle">${b}</text>` : ''}`).join('')}</svg>`;
};
const ARM = [29.7, 28.3, 24.3, 18.9, 13.9], RML = [18.6, 20.1, 21.9, 23.9, 26.3], yr = (a) => a.map((v, i) => [2026 + i, v]);
const pjm = (w) => sheet('PJM’s cushion drops below its target in 2029', 'Spare summer capacity above expected peak demand, as a share of that demand', lines({
  w, h: 300, x: [2026, 2030], xt: [2026, 2027, 2028, 2029, 2030].map((v) => [v, String(v)]), y: [0, 35, [0, 10, 20, 30]], fmt: (v) => `${v}%`, label: 'PJM anticipated reserve margin falls from 29.7% to 13.9% while the target rises from 18.6% to 26.3%',
  series: [{ pts: yr(ARM), area: true }, { pts: yr(RML), tone: 'bad' }], zones: [{ a: 2029, b: 2030, t: 'high risk' }],
  tags: [{ x: 2026, y: 29.7, t: 'expected cushion 29.7%', dx: 8, dy: -10, side: 'start', dot: true }, { x: 2026, y: 18.6, t: 'target 18.6%', dx: 8, dy: 22, side: 'start', tone: 'bad', dot: true }, { x: 2030, y: 13.9, t: '13.9%', dx: -8, dy: 20, side: 'end', dot: true }, { x: 2030, y: 26.3, t: '26.3%', dx: -8, dy: -10, side: 'end', tone: 'bad', dot: true }],
  tip: (a, i) => `${a}: cushion ${ARM[i]}%, target ${RML[i]}%`,
}), 'Source: NERC, 2025 Long-Term Reliability Assessment, Table 2. Cushion = anticipated reserve margin. Target = reference margin level.');
const counted = () => sheet('What gets counted decides how scary the map looks', 'The same future, sorted by whether the assessment includes it', flow(
  ['Demand: counted', [['Today’s peak', 'known'], ['Forecast growth', 'summer peak up 224 GW in 10 years'], ['New data centers', 'much of the growth, and the least certain']]],
  ['Supply: partly counted', [['Plants running', 'counted'], ['Signed grid agreements', 'counted'], ['Still in the queue', 'left out', 'gap'], ['New fast-track projects', 'left out for PJM and MISO', 'gap']]],
), 'Dashed = not counted. Sources: NERC 2025 assessment; Grid Strategies review, March 5, 2026.');

const years = [
  ['2026', 'Mostly calm, with warning signs', ['No area is rated high yet. Seven are elevated, which means they could run short in extreme weather.', 'PJM, Texas and the Basin area are already among them.']],
  ['2027', 'MISO and the Carolinas join in', ['MISO, which runs the grid across much of the Midwest, moves up to elevated. So does SERC East.', 'Demand forecasts are rising faster than the plants planned to serve them.']],
  ['2028', 'The first high rating', ['MISO turns high. Its expected cushion of spare capacity stays above target on paper in 2028, but only by a point.', 'SaskPower goes the other way: new gas plants bring it back to normal.']],
  ['2029', 'Four more turn high', ['PJM, Texas, the Basin and the Northwest all reach high risk in the same year.', 'Manitoba, Québec and New England move up to elevated.']],
  ['2030', 'Where it ends up', ['By 2030 the picture holds: the same areas stay high or elevated.', 'This is a forecast made with mid-2025 plans. New plants, slower demand or delayed retirements would redraw it.']],
];
const lead = { 2026: 'elevated today, high in none', 2027: 'risk spreads', 2028: 'MISO turns high', 2029: 'four more turn high', 2030: 'the pattern holds' };

export default {
  id: 'riskmap', title: 'How to Read the Risk Map', icon: 'pin', time: 8, level: 'Beginner',
  tagline: 'What the high, elevated and normal ratings from NERC mean, how they change by year, and why some analysts think they overstate the danger.',
  stats: [], legend: [['var(--risk-h)', 'high'], ['var(--risk-e)', 'elevated'], ['var(--risk-n)', 'normal']],
  learn: [
    { t: 'What the three ratings mean', at: 1 }, { t: 'Which areas turn high, and when', at: 2 },
    { t: 'What a reserve margin is', at: 3 }, { t: 'Why critics say the map overstates risk', at: 4 },
  ],
  sources: [
    ['NERC, 2025 Long-Term Reliability Assessment (January 2026)', 'https://www.nerc.com/our-work/assessments'],
    ['Grid Strategies, Review of NERC’s 2025 assessment (March 2026)', 'https://gridstrategiesllc.com/wp-content/uploads/FINAL-2025-LTRA-Review.pdf'],
  ],
  steps: [
    { short: 'The map', tag: 'DATA', views: [{ name: 'Map', tone: 'ok', page: mapPage(0, 'Thirteen of 23 areas face a supply problem', 'Highest rating each area reaches between 2026 and 2030. Taller block = more risk', SRC), title: 'One picture of the next five years',
      body: ['Every year NERC asks a simple question about each part of the North American grid: will there be enough power on the worst days?', 'Each block is one of its 23 areas. Five reach high risk by 2030 and eight reach elevated.'],
      callout: { k: 'know', t: 'The full assessment looks ten years out. The color ratings cover the first five.' } }] },
    { short: 'Ratings', tag: 'CONCEPT', views: [{ name: 'Ratings', tone: 'ok', page: (w) => sheet('Three ratings, by how bad a day it takes', 'Block height follows risk, here and on the map', rungs(w), 'Simplified from the criteria in the NERC 2025 Long-Term Reliability Assessment.'), title: 'How bad does the weather have to get?',
      body: ['The ratings are about conditions. A high-risk area is projected to fall short even on an ordinary hot or cold peak day.', 'An elevated area copes with that, but could run short in a deep freeze or a long heat wave.'],
      callout: { k: 'warn', t: 'High risk does not mean a blackout is coming. It means planned supply misses the target if nothing changes.' } }] },
    { short: 'Year by year', tag: 'DATA', views: years.map(([y, title, body]) => ({ name: y, tone: count(+y).H ? 'bad' : 'warn', page: mapPage(+y, `${y}: ${lead[y]}`, 'Rating in this year. Taller block = more risk', SRC), title, body })) },
    { short: 'PJM up close', tag: 'NUMBERS', views: [{ name: 'PJM', tone: 'bad', page: pjm, title: 'Two lines cross in 2029',
      body: ['A reserve margin is spare capacity: how much more supply an area has than its expected peak demand.', 'PJM, which runs the grid in Ohio and all or part of 12 other states, is expected to have less spare each year. Its target rises at the same time. When the lines cross, the rating turns high.'],
      callout: { k: 'key', t: 'NERC expects PJM’s summer peak to grow by 56 GW, to 210 GW in 2035, driven mainly by data centers.' } }] },
    { short: 'The argument', tag: 'TRADE-OFF', views: [{ name: 'Counted', tone: 'warn', page: counted, title: 'Is the map too pessimistic?',
      body: ['Grid Strategies, a consulting firm, says yes in a review written for four environmental groups. In its view NERC pairs a high demand forecast with a cautious count of new supply and imports.', 'The NERC report itself points the same way in places. It says MISO’s fast-track projects, left out of the model, would eliminate the margin shortfall if built on time.'],
      callout: { k: 'key', t: 'Read the map as “what happens if nobody acts”. Then ask what has been left out.' } }] },
  ],
};
