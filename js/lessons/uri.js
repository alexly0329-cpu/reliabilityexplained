import { P } from '../iso.js';
import { pylon, q } from './common.js';
import { bars, cols, list } from './cards.js';

// Core. All figures: FERC, NERC and regional entity staff report on the February 2021 cold weather outages (November 2021), unless a step says otherwise.
// Cause shares cover generating units in Texas (ERCOT), SPP and MISO South together. The scene is a schematic.
const face = (x, y, w, z, h, fill) => `<polygon class="o" fill="${fill}" points="${[[x, y, z], [x + w, y, z], [x + w, y, z + h], [x, y, z + h]].map(q).join(' ')}"/>`;
const windows = (x, y, w, h, fill) => { let g = ''; for (let z = 0.3; z < h - 0.25; z += 0.5) for (let i = 0; i < 2; i++) g += face(x + 0.12 + i * (w / 2), y, w / 2 - 0.24, z, 0.26, fill); return g; };
const TOWN = [[9.0, 1.0, 1.2, 1.1, 1.6], [9.0, 2.7, 1.3, 1.1, 2.7], [9.1, 4.4, 1.2, 1.1, 2.0], [9.0, 6.1, 1.3, 1.1, 1.3]];
const flake = (x, y, r) => `<g transform="translate(${x},${y})" stroke="#4f8fd0" stroke-width="2" stroke-linecap="round"><path d="M0,${-r}V${r}M${(-r * 0.87).toFixed(1)},${-r / 2}L${(r * 0.87).toFixed(1)},${r / 2}M${(-r * 0.87).toFixed(1)},${r / 2}L${(r * 0.87).toFixed(1)},${-r / 2}"/></g>`;
const ice = (x, y, z) => { const [cx, cy] = P(x, y, z); return `<circle class="o" cx="${cx}" cy="${cy}" r="15" fill="#e6f3ff"/>${flake(cx, cy, 9)}`; };
const turbine = (x, y, h, still) => { const [bx, by] = P(x, y, 0), [, ty] = P(x, y, h); return `<ellipse cx="${bx + 4}" cy="${by + 3}" rx="13" ry="6" fill="#3c28142e"/><path class="o" fill="#fbf8f3" d="M${bx - 4},${by}L${bx - 2},${ty}h4L${bx + 4},${by}Z"/><g transform="translate(${bx},${ty})"><g class="${still ? '' : 'spin'}" style="--spin:5s">${[0, 120, 240].map((a) => `<path class="o" fill="#fbf8f3" transform="rotate(${a})" d="M-2.500,0L-4,-13L0,-40L3,-13L2.500,0Z"/>`).join('')}</g><circle class="o" r="5" fill="#c9ccd1"/></g>`; };

// ERCOT frequency at the minutes the report names. Points only; the report's chart has the full trace.
const HZ = [[50, 59.496], [51, 59.4], [54, 59.304], [55, 59.401], [57, 59.689], [62, 60]];
function freq() {
  const X = (m) => 58 + (m - 50) * 19.5, Y = (hz) => 40 + (60 - hz) * 150;
  return `<rect x="${X(51)}" y="34" width="${X(55.38) - X(51)}" height="122" fill="#c23b32" opacity=".16"/>`
    + [60, 59.7, 59.4].map((v) => `<path class="ax" ${v === 59.4 ? 'style="stroke:#c23b32;stroke-dasharray:5 4;stroke-width:1.8"' : ''} d="M58,${Y(v)}H300"/><text x="52" y="${Y(v) + 3}" text-anchor="end">${v === 60 ? '60.0' : v}</text>`).join('')
    + `<path d="M${HZ.map(([m, v]) => `${X(m).toFixed(1)},${Y(v).toFixed(1)}`).join('L')}" fill="none" style="stroke:var(--c1)" stroke-width="3" stroke-linejoin="round"/>${HZ.map(([m, v]) => `<circle cx="${X(m).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="4" style="fill:var(--c1);stroke:var(--obj-edge)" stroke-width="1.4"/>`).join('')}`
    + `<text x="${X(54)}" y="${Y(59.304) + 16}" text-anchor="middle" style="font-weight:700;fill:var(--ink)">59.304</text><text x="${X(62)}" y="${Y(59.4) - 5}" text-anchor="end" style="fill:#c23b32;font-weight:700">9-minute timer runs</text>`
    + [[51, '1:51'], [55, '1:55'], [62, '2:02 a.m.']].map(([m, t]) => `<text x="${X(m)}" y="178" text-anchor="${m === 62 ? 'end' : 'middle'}">${t}</text>`).join('');
}

export default {
  id: 'uri', title: 'Winter Storm Uri', icon: 'thermo', time: 9, level: 'Beginner',
  tagline: 'February 2021: frozen power plants, frozen gas wells, and a Texas grid that came within minutes of going completely dark.',
  stats: [
    { id: 'clock', label: 'Date', icon: 'clock' }, { id: 'hz', label: 'Frequency', icon: 'gauge' },
    { id: 'cut', label: 'Texas load cut', icon: 'zap' }, { id: 'ppl', label: 'Lost power', icon: 'house' },
  ],
  legend: [['#2a9d8f', 'natural gas'], ['#e8a33a', 'electricity'], ['#4f8fd0', 'frozen']],
  learn: [
    { t: 'What froze first, and why it mattered', at: 1 }, { t: 'How gas and power depend on each other', at: 3 },
    { t: 'Why 59.4 hertz was a cliff edge', at: 4 }, { t: 'Why operators cut power on purpose', at: 5 },
    { t: 'What earlier warnings had said', at: 7 }, { t: 'What the new cold weather standard asks for', at: 8 },
  ],
  sources: [
    ['FERC, NERC and regional entity staff, February 2021 cold weather report (2021)', 'https://www.ferc.gov/sites/default/files/2021-12/Cold%20Weather%20Report_%202021_120821.pdf'],
    ['FERC staff, Progress on report recommendations (October 2022)', 'https://www.serc.org/docs/default-source/events/2022-extreme-weather-webina/presentations/03---polzin-huff---2021-cold-presentation-for-serc-10-20.pdf'],
    ['NERC, EOP-012-3 standard text', 'https://www.nerc.com/pa/Stand/Reliability%20Standards/EOP-012-3.pdf'],
    ['FERC order approving EOP-012-3 (September 2025)', 'https://www.powermag.com/wp-content/uploads/2025/09/eop-012-3-coldweatherreliabilityfercorder.pdf'],
  ],
  build(s) {
    s.view(110, 0, 650, 490);
    s.floor(11.4, 9.6, 'white');
    // Gas field: two wellheads and a processing building.
    [[0.9, 0.9], [2.2, 0.9]].forEach(([x, y], i) => { s.cyl(`well${i}`, x, y, 0, 0.32, 0.55, 'teal'); s.cyl(`wtop${i}`, x, y, 0.55, 0.14, 0.5, 'grey', { k: (x + y) * 2 + 0.8 }); });
    s.label('well0:l', 1.5, 0.9, 1.0, { t: 'gas wells', icon: 'droplet' }, { dy: -26 });
    s.box('proc', 0.5, 3.0, 0, 1.8, 1.4, 0.9, 'teal', { label: { t: 'gas processing', icon: 'cog' }, lopt: { dy: -26 } });
    // Power plants.
    s.box('plant', 4.4, 2.6, 0, 1.9, 1.8, 1.3, 'orange', { label: { t: 'gas-fired plant', icon: 'factory' }, lopt: { dy: -56 } });
    s.cyl('chim', 4.9, 3.1, 1.3, 0.24, 1.2, 'grey', { k: 15 }); s.cyl('chim2', 5.8, 3.1, 1.3, 0.24, 1.2, 'grey', { k: 15.1 });
    s.raw('wind-on', turbine(1.4, 7.4, 2.9, false) + turbine(3.2, 8.4, 2.9, false), { until: 0, k: 22 });
    s.raw('wind-off', turbine(1.4, 7.4, 2.9, true) + turbine(3.2, 8.4, 2.9, true), { from: 1, k: 22 });
    s.raw('ice-p', ice(5.3, 4.4, 0.8), { from: 1, k: 1300 }); s.raw('ice-w', ice(1.4, 7.4, 1.5) + ice(3.2, 8.4, 1.5), { from: 1, k: 1300 }); s.raw('ice-g', ice(0.9, 0.9, 0.5) + ice(2.2, 0.9, 0.5) + ice(1.4, 4.4, 0.5), { from: 2, k: 1300 });
    s.raw('pyl', pylon(7.2, 3.4, 2.6) + pylon(7.2, 6.4, 2.6), { k: 21.5 });
    TOWN.forEach(([x, y, w, d, h], i) => {
      s.box(`t${i}`, x, y, 0, w, d, h, 'cream', { until: 4, extra: windows(x, y + d, w, h, '#ffd56b') });
      s.box(`d${i}`, x, y, 0, w, d, h, 'dark', { from: 5, extra: windows(x, y + d, w, h, '#1c1f26') });
    });
    s.label('t1:l', 9.6, 3.2, 2.7, { t: 'Texas homes', icon: 'house' }, { until: 4 }); s.label('d1:l', 9.6, 3.2, 2.7, { t: 'rotating cuts', icon: 'house' }, { from: 5 });
    s.raw('snow', [[140, 120], [205, 165], [250, 90], [700, 230], [735, 330], [650, 440], [150, 400], [205, 455], [720, 420]].map(([x, y], i) => `<g class="bob" style="animation-delay:${-i * 0.4}s">${flake(x, y, 6 + (i % 3) * 2)}</g>`).join(''), { k: -8 });
    // Gas runs from field to plant; power runs to town and back to the gas field.
    s.flow('g1', [[2.2, 1.2, 0.05], [2.8, 1.2, 0.05], [2.8, 3.4, 0.05], [4.4, 3.4, 0.05]], 'gas', { pipe: true });
    s.flow('g2', [[2.3, 3.8, 0.05], [4.4, 3.8, 0.05]], 'gas', { pipe: true });
    s.flow('e1', [[6.3, 3.4, 0.9], [7.2, 3.4, 2.3], [8.1, 3.4, 1.7], [9.0, 3.3, 1.2]], 'hv');
    s.flow('e2', [[3.2, 8.4, 0.05], [7.2, 8.4, 0.05], [7.2, 6.4, 0.05], [9.0, 6.4, 0.05]], 'hv');
    s.flow('loop', [[5.3, 4.6, 0.05], [5.3, 5.8, 0.05], [1.4, 5.8, 0.05], [1.4, 4.5, 0.05]], 'hv', { from: 3 });
    s.label('cutl:l', 3.3, 5.8, 0.05, 'power to the gas field', { from: 3, until: 3, dy: 18 });
    const C = { x: 446, y: 10, w: 300 };
    s.card('cause', 'WHY UNITS FAILED (%)', bars([{ label: 'Freezing', value: 44.2, color: '#4f8fd0' }, { label: 'Fuel supply', value: 31.4, color: '#2a9d8f' }, { label: 'Everything else', value: 24.4, color: '#a9adb4' }], { w: 300, labelW: 108, y0: 34, h: 18, gap: 11, fmt: (v) => `${v}%` }), { ...C, h: 128, from: 1, until: 1 });
    s.card('fuel', 'OUTAGES BLAMED ON FUEL', `<rect x="12" y="36" width="${276 * 0.87}" height="26" fill="#2a9d8f" stroke="var(--obj-edge)" stroke-width="1.5"/><rect x="${12 + 276 * 0.87}" y="36" width="${276 * 0.13}" height="26" fill="#a9adb4" stroke="var(--obj-edge)" stroke-width="1.5"/><text x="20" y="53" style="fill:#fff;font-weight:700;font-size:11px">87% natural gas</text><text x="288" y="78" text-anchor="end">13% coal, oil, other</text><text x="12" y="104" style="font-weight:700;fill:var(--ink)">Texas gas output, Feb 8 to 17</text><text x="12" y="120">down 70.1% against the January average</text>`, { ...C, h: 134, from: 2, until: 2 });
    s.card('hz', 'TEXAS GRID FREQUENCY, FEBRUARY 15', freq(), { ...C, x: 436, w: 312, h: 190, from: 4, until: 4 });
    s.card('shed', 'POWER CUT ON PURPOSE (MW)', cols([{ label: '1:20 a.m.', value: 1000, color: '#f1c96f' }, { label: '1:50', value: 5000, color: '#f0a94a' }, { label: '1:55', value: 8500, color: '#e8893a' }, { label: '2:00', value: 10500, color: '#d4602b' }, { label: '7 p.m.', value: 20000, color: '#c23b32' }], { w: 300, y0: 40, h: 92, fmt: (v) => v.toLocaleString('en-US') }), { ...C, h: 156, from: 5, until: 5 });
    s.card('toll', 'THE COST', list([['4.5 million people', 'lost power, more than'], ['Up to four days', 'without it for some'], ['At least 210 deaths', 'most tied to the outages']], { gap: 34, fills: ['#f2a79b', '#f2a79b', '#f2a79b'] }), { ...C, h: 138, from: 6, until: 6 });
    s.card('warn', 'WARNED BEFORE', list([['2011', 'freeze causes cuts; report lists fixes'], ['2018', 'second cold report repeats the advice'], ['2021', '26 Texas units still have no winter plan']], { gap: 34, fills: ['#fde3a7', '#fde3a7', '#f2a79b'] }), { ...C, h: 138, from: 7, until: 7 });
    s.card('eop', 'WHAT EOP-012 ASKS PLANT OWNERS', list([['Know your coldest temperature', 'work it out from local records'], ['Protect parts that freeze', 'or write a plan to fix them'], ['Keep a cold weather plan', 'and train staff on it']], { gap: 34, fills: ['#9fcdf0', '#9fcdf0', '#9fcdf0'] }), { ...C, h: 138, from: 8, until: 8 });
  },
  steps: [
    { short: 'The cold', tag: 'CASE', title: 'The cold settles over Texas', focus: ['well0', 'well1', 'wtop0', 'wtop1', 'proc', 'plant', 'chim', 'chim2', 'wind-on', 'pyl', 't0', 't1', 't2', 't3', 'snow'], flows: ['g1', 'g2', 'e1', 'e2'],
      body: ['In mid-February 2021 Arctic air reaches the Gulf coast and stays. Parts of Texas spend more than six days below freezing.', 'Homes turn up electric heat, so use climbs just as the equipment that makes power meets weather it was not prepared for.'],
      callout: { k: 'know', t: 'Most of Texas runs on its own grid, managed by ERCOT, with few ties to its neighbors. There was little help to import.' }, stats: { clock: 'Feb 8', hz: '60.0 Hz' } },
    { short: 'Plants freeze', tag: 'PROBLEM', title: 'Sensors, pipes and blades ice up', focus: ['plant', 'chim', 'chim2', 'wind-off', 'ice-p', 'ice-w', 'cause', 'snow'], flows: ['g1', 'g2', 'e1'],
      body: ['Small things stop big machines. A frozen sensing line can shut a gas plant. Ice on the blades can stop a wind turbine.', 'Across Texas and its neighbors 1,045 generating units failed or ran below capacity. Of those units, 58% burned natural gas and 27% were wind.'],
      callout: { k: 'key', t: 'Protecting four kinds of plant parts from ice would have cut the Texas outages by 67%, the report found.' }, stats: { clock: 'Feb 14' } },
    { short: 'Gas freezes', tag: 'PROBLEM', title: 'The fuel stops arriving', focus: ['well0', 'well1', 'wtop0', 'wtop1', 'proc', 'ice-g', 'plant', 'chim', 'chim2', 'fuel', 'snow'], flows: ['g2'],
      body: ['The gas system froze too. Wells iced up, trucks could not reach them, and processing plants went down.', 'Some power plants that were ready to run had no fuel. Fuel trouble was the second largest cause, and 87% of it was natural gas.'],
      callout: { k: 'know', t: 'New to wells, processing and pipelines? Read <a href="https://fuelexplained.netlify.app/#/natgas/1" target="_blank" rel="noopener">natural gas on Fuel Explained</a>.' } },
    { short: 'The loop', tag: 'CONCEPT', title: 'Each system was waiting for the other', focus: ['proc', 'plant', 'chim', 'chim2', 'well0', 'well1', 'wtop0', 'wtop1', 'cutl', 'ice-g', 'ice-p'], flows: ['g2', 'loop'],
      body: ['Gas plants need gas. Gas wells and processing sites need electricity. When power to the gas field failed, less gas reached the plants, which left even less power.', 'Lost electricity caused 21.5% of the drop in gas production. Some of that came from downed lines and some from the blackouts themselves.'],
      callout: { k: 'key', t: 'Two systems that each look sturdy can fail together when each one is the other’s backup.' } },
    { short: '4 min 23 s', tag: 'NUMBERS', title: 'Four minutes and 23 seconds', focus: ['hz', 'plant', 'chim', 'chim2', 't0', 't1', 't2', 't3', 'pyl', 'ice-p'], flows: ['e1'],
      body: ['Just before 2 a.m. on February 15, plants fail faster than operators can cut demand. At 1:51 the frequency drops below 59.4 hertz.', 'Below that line a nine-minute timer starts on many generators. If it runs out, about 17,000 more megawatts shut down and all of ERCOT may go dark. It stops at 4 minutes 23 seconds.'],
      callout: { k: 'warn', t: 'Restarting a grid from a complete blackout is slow and difficult. That was the outcome operators were trying to avoid.' }, stats: { clock: 'Feb 15, 1:51 a.m.', hz: '59.3 Hz', cut: '5,000 MW' } },
    { short: 'Cut on purpose', tag: 'TRADE-OFF', title: 'Turning people off to save the grid', focus: ['shed', 'd0', 'd1', 'd2', 'd3', 'pyl'], flows: [],
      body: ['ERCOT orders local utilities to disconnect customers. By 2 a.m. it has cut 10,500 MW, and by 7 that evening 20,000 MW.', 'The plan is to rotate, so each area is off for a short time. With so much supply gone, many utilities have too few circuits left to rotate, and the same homes stay dark.'], stats: { clock: 'Feb 15, 7 p.m.', hz: '60.0 Hz', cut: '20,000 MW' } },
    { short: 'The toll', tag: 'CASE', title: 'Nearly three days', focus: ['toll', 'd0', 'd1', 'd2', 'd3'], flows: [],
      body: ['The cuts in Texas last nearly three consecutive days. More than 4.5 million people lose power, some for four days, in freezing homes.', 'At least 210 people die. The report lists hypothermia, carbon monoxide poisoning and medical conditions made worse by the cold.'], stats: { clock: 'Feb 18', ppl: '4.5 million' } },
    { short: 'Old warning', tag: 'PROBLEM', title: 'The advice was ten years old', focus: ['warn', 'plant', 'chim', 'chim2', 'ice-p', 'wind-off', 'ice-w'], flows: [],
      body: ['Texas had a similar freeze in 2011. Investigators told plant owners how to prepare, and a 2018 report told them again. It was advice, so nobody had to follow it.', 'In 2021, 26 Texas generating units still had no winter plan. Across the region, 81% of freeze failures happened at temperatures the units were supposed to handle.'],
      callout: { k: 'key', t: 'Compare this with 2003. There too, sensible guidance existed and was optional.' } },
    { short: 'New rule', tag: 'METHOD', title: 'From advice to a standard', focus: ['eop', 'plant', 'chim', 'chim2', 'well0', 'well1', 'wtop0', 'wtop1', 'proc'], flows: [],
      body: ['The first recommendation was to make winter preparation mandatory. The result is a standard called EOP-012. Its current version took effect on October 1, 2025.', 'It covers power plants. Gas wells and pipelines are outside what NERC can regulate, so that half of the loop depends on state regulators and lawmakers.'],
      callout: { k: 'warn', t: 'When someone says the Uri problem is fixed, ask which half they mean.' } },
  ],
};
