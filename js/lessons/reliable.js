import { P } from '../iso.js';
import { house, pylon, q } from './common.js';

// Core. Concepts from the FERC Reliability Primer (2023): N-1, frequency, load shedding, and what federal rules cover. One day in ten years: PJM auction reports.
// The unit counts and the 59.9 Hz dip are illustrative; real grids are far larger.
const wire = (y, x0, x1, sag = 0.35) => Array.from({ length: 11 }, (_, i) => { const t = i / 10; return [x0 + (x1 - x0) * t, y, 2.3 - sag * 4 * t * (1 - t)]; });
const cross = (x, y, z) => { const [cx, cy] = P(x, y, z); return `<g class="glow"><circle cx="${cx}" cy="${cy}" r="15" fill="#ffd56b" opacity=".6"/></g><path d="M${cx - 8},${cy - 8}l16,16m0,-16l-16,16" stroke="#c23b32" stroke-width="5.5" stroke-linecap="round"/>`; };

// A dial from 59.7 to 60.3 Hz. The needle points at v.
function dial(v, note) {
  const cx = 130, cy = 116, a = (hz) => Math.PI * (1 - (hz - 59.7) / 0.6), at = (hz, r) => [cx + r * Math.cos(a(hz)), cy - r * Math.sin(a(hz))].map((n) => n.toFixed(1)).join(',');
  const arc = (from, to, c) => `<path d="M${at(from, 74)}A74,74 0 0 1 ${at(to, 74)}" fill="none" stroke="${c}" stroke-width="13"/>`;
  return arc(59.7, 59.93, '#c23b32') + arc(59.93, 60.07, '#6f9a3c') + arc(60.07, 60.3, '#c23b32')
    + [59.7, 60, 60.3].map((hz) => { const [x, y] = at(hz, 92).split(','); return `<text x="${x}" y="${+y + 3}" text-anchor="middle" style="font-size:9.5px">${hz === 60 ? '60' : hz}</text>`; }).join('')
    + `<path d="M${cx},${cy}L${at(v, 62)}" stroke="var(--ink)" stroke-width="3.5" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="6" style="fill:var(--ink)"/>`
    + `<text x="${cx}" y="${cy + 24}" text-anchor="middle" style="font-size:12px;font-weight:700;fill:var(--ink)">${v.toFixed(1)} Hz</text><text x="${cx}" y="${cy + 38}" text-anchor="middle">${note}</text>`;
}
// Ten years of days, one small square each, with a single day filled in.
const days = () => {
  let d = ''; for (let i = 0; i < 3650; i++) d += `M${12 + (i % 73) * 3.7},${32 + Math.floor(i / 73) * 3.1}h2.6v2.1h-2.6z`;
  return `<path d="${d}" style="fill:var(--c0)"/><rect x="${12 + 44 * 3.7 - 3}" y="${32 + 21 * 3.1 - 3}" width="9" height="9" fill="#c23b32" stroke="var(--obj-edge)" stroke-width="1.5"/><text x="12" y="202">3,650 days. One may fall short.</text>`;
};

export default {
  id: 'reliable', title: 'What “Reliable” Means', icon: 'shield', time: 7, level: 'Beginner',
  tagline: 'Supply that matches use every second, spare plants on standby, and a grid that can lose any one big piece and keep the lights on.',
  stats: [
    { id: 'sup', label: 'Supply', icon: 'factory' }, { id: 'use', label: 'Use', icon: 'house' },
    { id: 'hz', label: 'Frequency', icon: 'gauge' }, { id: 'ln', label: 'Lines working', icon: 'tower' },
  ],
  legend: [['#e8a33a', 'power flowing'], ['#c23b32', 'out of service'], ['#b2d491', 'spare plant']],
  learn: [
    { t: 'Why supply must match use every second', at: 0 }, { t: 'What 60 hertz tells an operator', at: 1 },
    { t: 'What spare capacity is for', at: 3 }, { t: 'What N-1 means', at: 4 },
    { t: 'What “one day in ten years” means', at: 5 }, { t: 'Which outages the federal rules leave out', at: 6 },
  ],
  sources: [
    ['FERC, Reliability Primer (2023)', 'https://www.ferc.gov/sites/default/files/2024-10/24_Reliability-Primer_0710.pdf'],
    ['PJM, 2029/2030 auction report, on the one-day-in-ten-years target', 'https://www.pjm.com/-/media/DotCom/markets-ops/rpm/rpm-auction-info/2029-2030/2029-2030-bra-results-report.pdf'],
  ],
  build(s) {
    s.view(120, 0, 640, 490);
    s.floor(11.4, 9.6, 'grass');
    s.box('big', 0.5, 0.7, 0, 1.9, 1.8, 1.4, 'orange', { label: { t: 'big plant: 80', icon: 'factory' }, lopt: { dy: -52 } });
    s.cyl('stk1', 1.0, 1.2, 1.4, 0.24, 1.2, 'grey', { k: 5.1 }); s.cyl('stk2', 1.8, 1.2, 1.4, 0.24, 1.2, 'grey', { k: 5.2 });
    s.box('small', 0.5, 4.0, 0, 1.7, 1.5, 1.1, 'white', { until: 1, label: { t: 'small plant: 20', icon: 'factory' }, lopt: { dy: -26 } });
    s.box('smalloff', 0.5, 4.0, 0, 1.7, 1.5, 1.1, 'dark', { from: 2, label: { t: 'tripped', icon: 'factory' }, lopt: { dy: -40 } });
    s.raw('smallx', cross(1.35, 4.75, 1.3), { from: 2, k: 1400 });
    s.box('spare', 0.5, 6.9, 0, 1.7, 1.5, 1.1, 'green', { from: 1, label: { t: 'spare plant: 20', icon: 'battery' }, lopt: { dy: -26 } });
    s.box('hub', 4.2, 3.6, 0, 1.3, 2.0, 0.6, 'steel', { label: { t: 'substation', icon: 'zap' } });
    s.box('room', 4.2, 7.6, 0, 2.0, 1.2, 1.1, 'white', { extra: [0, 1, 2].map((i) => `<polygon class="o" fill="#7fd0ff" points="${[[4.35 + i * 0.62, 8.8, 0.35], [4.85 + i * 0.62, 8.8, 0.35], [4.85 + i * 0.62, 8.8, 0.85], [4.35 + i * 0.62, 8.8, 0.85]].map(q).join(' ')}"/>`).join(''), label: { t: 'grid operator', icon: 'gauge' } });
    s.raw('py1', pylon(5.9, 2.2, 2.6) + pylon(8.0, 2.2, 2.6), { k: 18 }); s.raw('py2', pylon(5.9, 5.6, 2.6) + pylon(8.0, 5.6, 2.6), { k: 25 });
    house(s, 'h1', 9.2, 1.0, { label: { t: 'homes and businesses: 100', icon: 'house' }, lopt: { dy: -44, dx: -22 } }); house(s, 'h2', 9.2, 3.2); house(s, 'h3', 9.2, 5.4, { until: 5 }); house(s, 'h4', 9.2, 7.6);
    s.flow('f-big', [[2.4, 1.6, 0.05], [3.4, 1.6, 0.05], [3.4, 4.2, 0.05], [4.2, 4.2, 0.05]], 'hv');
    s.flow('f-small', [[2.2, 4.8, 0.05], [4.2, 4.8, 0.05]], 'hv', { until: 1 });
    s.flow('f-spare', [[2.2, 7.6, 0.05], [3.4, 7.6, 0.05], [3.4, 5.3, 0.05], [4.2, 5.3, 0.05]], 'hv', { from: 3 });
    const one = [[5.5, 4.0, 0.6], [5.9, 2.2, 2.3], ...wire(2.2, 5.9, 8.0), [9.2, 1.9, 0.6]];
    s.flow('f-l1', one, 'hv', { until: 3 }); s.flow('f-fixed', one, 'hv', { from: 5 });   // out of service in step 5, repaired after it
    s.flow('f-l2', [[5.5, 5.0, 0.6], [5.9, 5.6, 2.3], ...wire(5.6, 5.9, 8.0), [9.2, 5.9, 0.6]], 'hv');
    s.raw('l1x', `<path d="M${wire(2.2, 5.9, 8.0, 0.7).map(q).join('L')}" fill="none" stroke="#c23b32" stroke-width="3.5" stroke-dasharray="7 6" stroke-linecap="round"/>${cross(6.95, 2.2, 1.7)}`, { from: 4, until: 4, k: 1500 });
    s.label('l1n:l', 6.95, 2.2, 1.7, 'line out', { from: 4, until: 4, dy: -30 });
    // The local street: a tree on the last stretch of wire, and one dark house.
    s.box('h3d', 9.2, 5.4, 0, 1.5, 1.3, 0.9, 'dark', { from: 6, extra: `<polygon class="o" fill="#5a606b" points="${[[10.7, 5.4, 0.9], [10.7, 6.7, 0.9], [10.7, 6.05, 1.5]].map(q).join(' ')}"/><polygon class="o" fill="#454a53" points="${[[9.08, 6.82, 0.85], [10.82, 6.82, 0.85], [10.82, 6.05, 1.52], [9.08, 6.05, 1.52]].map(q).join(' ')}"/>`, label: { t: 'one street, no power', icon: 'house' }, lopt: { dy: -40, dx: -30 } });
    s.raw('street', cross(8.9, 6.6, 0.5), { from: 6, k: 1500 });
    s.card('d60', 'FREQUENCY', dial(60, 'supply and use in step'), { x: 484, y: 10, w: 260, h: 166, from: 1, until: 1 });
    s.card('dlow', 'FREQUENCY', dial(59.9, 'too little supply'), { x: 484, y: 10, w: 260, h: 166, from: 2, until: 2 });
    s.card('dback', 'FREQUENCY', dial(60, 'spare plant fills the gap'), { x: 484, y: 10, w: 260, h: 166, from: 3, until: 4 });
    s.card('ten', 'TEN YEARS OF DAYS', days(), { x: 452, y: 10, w: 294, h: 212, from: 5, until: 5 });
  },
  steps: [
    { short: 'In balance', tag: 'CONCEPT', title: 'Made and used in the same second', focus: ['big', 'stk1', 'stk2', 'small', 'hub', 'py1', 'py2', 'h1', 'h2', 'h3', 'h4'], flows: ['f-big', 'f-small', 'f-l1', 'f-l2'],
      body: ['A power grid holds almost no stock. The electricity your kettle uses is being made at that moment, somewhere on the same network.', 'So the first job is to keep supply equal to use, second by second, all day. Here two plants make 100 units and the town uses 100.'],
      callout: { k: 'know', t: 'The units are made up to keep the sums easy. PJM, the largest U.S. grid operator, meets demand above 150,000 megawatts on its hottest days.' }, stats: { sup: '100', use: '100', ln: '2 of 2' } },
    { short: '60 hertz', tag: 'NUMBERS', title: 'One number shows the balance', focus: ['room', 'd60', 'big', 'stk1', 'stk2', 'small'], flows: ['f-big', 'f-small', 'f-l1', 'f-l2'],
      body: ['North American power alternates 60 times a second, or 60 hertz. Every large generator on the network spins in step with it.', 'Operators watch this number because it moves the moment supply and use drift apart. Too little supply pulls it down. Too much pushes it up.'],
      callout: { k: 'know', t: 'Grid Explained has a full lesson on <a href="https://gridexplained.netlify.app/#/frequency/1" target="_blank" rel="noopener">frequency and inertia</a>.' }, stats: { hz: '60.0 Hz' } },
    { short: 'Falling short', tag: 'PROBLEM', title: 'A plant trips and the number drops', focus: ['smalloff', 'smallx', 'dlow', 'room'], flows: ['f-big', 'f-l1', 'f-l2'],
      body: ['The small plant shuts down without warning. Supply is now 80 and the town still wants 100.', 'Spinning generators slow a little and the frequency sags. If it falls far enough, relays switch off blocks of customers automatically so the whole system does not collapse.'],
      callout: { k: 'warn', t: 'Those automatic cuts are called under-frequency load shedding. They are the last line of defense.' }, stats: { sup: '80', hz: '59.9 Hz' } },
    { short: 'Spare supply', tag: 'METHOD', title: 'Reserves fill the hole', focus: ['spare', 'dback', 'room'], flows: ['f-big', 'f-spare', 'f-l1', 'f-l2'],
      body: ['A plant held on standby starts up and covers the missing 20. Frequency climbs back to 60, and most customers never notice.', 'Operators pay for this standby capacity every day, including the days when nobody needs it.'],
      callout: { k: 'key', t: 'Spare capacity looks like waste until the minute it is used.' }, stats: { sup: '100', hz: '60.0 Hz' } },
    { short: 'Lose one line', tag: 'CONCEPT', title: 'N-1: survive losing any one big piece', focus: ['l1x', 'l1n', 'py1', 'py2', 'hub', 'h1', 'h2', 'h3', 'h4'], flows: ['f-big', 'f-spare', 'f-l2'], vars: { '--lw': 8 },
      body: ['Now a line fails. The other line picks up its load at once and the town stays lit, because it was never allowed to run too full to do that.', 'Engineers call the rule N-1: with everything working, the grid must be able to lose its most important plant or line and stay within limits. Then operators have at most 30 minutes to get ready for the next loss.'],
      callout: { k: 'key', t: 'The unused room on each line is there on purpose. In the 2003 blackout that room was already gone.' }, stats: { ln: '1 of 2' } },
    { short: 'Enough plants', tag: 'NUMBERS', title: 'One day in ten years', focus: ['ten', 'big', 'stk1', 'stk2', 'spare', 'smalloff'], flows: ['f-big', 'f-spare', 'f-fixed', 'f-l2'],
      body: ['Planners also look years ahead and ask whether enough plants will exist for the worst heat and cold. Building for every possible day would cost too much, so they accept a small risk.', 'The usual target is one day in ten years when supply falls short. PJM turns that target into a required cushion of spare plants.'],
      callout: { k: 'know', t: 'It is an average over many simulated years. A bad year can still have more than one short day.' }, stats: { ln: '2 of 2' } },
    { short: 'The limits', tag: 'TRADE-OFF', title: 'What the word leaves out', focus: ['street', 'h3d', 'hub', 'py1', 'py2'], flows: ['f-big', 'f-spare', 'f-fixed', 'f-l2'],
      body: ['A branch takes down the wire on one street. The big grid is fine and one house is dark.', 'Federal reliability rules cover the bulk system: large plants and high-voltage lines. Local wires are outside them. States and local utilities look after those.'],
      callout: { k: 'key', t: 'Reliable has two parts. There must be enough supply, and the grid must ride through sudden failures.' } },
  ],
};
