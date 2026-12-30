import { P } from '../iso.js';
import { pylon, q } from './common.js';
import { bars } from './cards.js';

// Core. Times, line loadings and totals come from the U.S.-Canada Power System Outage Task Force final report (April 2004).
// The scene is a schematic: four corridors into Cleveland-Akron, not a map.
const LINES = [
  { id: 'hc', name: 'Harding–Chamberlin', y: 1.5, trip: 3, load: 44, tree: true },
  { id: 'hj', name: 'Hanna–Juniper', y: 3.7, trip: 4, load: 88, tree: true },
  { id: 'ss', name: 'Star–South Canton', y: 5.9, trip: 5, load: 93, tree: true },
  { id: 'sa', name: 'Sammis–Star', y: 8.1, trip: 6, load: 120, tree: false },
];
const X0 = 8.8, X1 = 2.6, MID = (X0 + X1) / 2, TOP = 2.4;
const wire = (y, sag) => Array.from({ length: 13 }, (_, i) => { const t = i / 12; return [X0 + (X1 - X0) * t, y, TOP - sag * 4 * t * (1 - t)]; });
const tree = (x, y, h) => {
  const [bx, by] = P(x, y, 0), [, ty] = P(x, y, h), f = (n) => n.toFixed(1), H = by - ty;
  return `<ellipse cx="${f(bx + 5)}" cy="${f(by + 3)}" rx="15" ry="7" fill="#3c28142e"/><path class="ln" d="M${f(bx)},${f(by)}V${f(by - H * 0.4)}"/>`
    + [[0.28, 17], [0.52, 14], [0.76, 10]].map(([k, r]) => `<path class="o" fill="#7fa866" d="M${f(bx - r)},${f(by - H * k)}L${f(bx)},${f(by - H * (k + 0.34))}L${f(bx + r)},${f(by - H * k)}Q${f(bx)},${f(by - H * k + 7)} ${f(bx - r)},${f(by - H * k)}Z"/>`).join('');
};
const face = (x, y, w, z, h, fill) => `<polygon class="o" fill="${fill}" points="${[[x, y, z], [x + w, y, z], [x + w, y, z + h], [x, y, z + h]].map(q).join(' ')}"/>`;
const windows = (x, y, w, h, fill) => { let g = ''; for (let z = 0.3; z < h - 0.25; z += 0.5) for (let i = 0; i < 2; i++) g += face(x + 0.12 + i * (w / 2), y, w / 2 - 0.24, z, 0.26, fill); return g; };
const CITY = [[0.3, 1.0, 1.1, 1.1, 1.7], [0.2, 2.7, 1.2, 1.1, 2.7], [0.4, 4.4, 1.1, 1.1, 2.0], [0.2, 6.0, 1.2, 1.0, 1.4]];
const loadCard = (n) => bars(LINES.slice(0, n).map((l) => ({ label: l.name, value: l.load, color: l.load >= 100 ? '#c23b32' : '#e0a33a' })), { w: 300, labelW: 124, max: 125, y0: 32, h: 15, gap: 8, fmt: (v) => (v === 120 ? 'over 120%' : `${v}%`) });

export default {
  id: 'blackout', title: 'The 2003 Blackout', icon: 'zap', time: 9, level: 'Beginner',
  tagline: 'Three trees, a silent alarm and 2 hours 35 minutes: how a warm Ohio afternoon turned off the lights for 50 million people.',
  stats: [
    { id: 'clock', label: 'Clock (EDT)', icon: 'clock' }, { id: 'out', label: 'Key lines out', icon: 'tower' },
    { id: 'load', label: 'Load lost', icon: 'zap' }, { id: 'ppl', label: 'People affected', icon: 'house' },
  ],
  legend: [['#e8a33a', 'power flowing'], ['#c23b32', 'line tripped'], ['#7fa866', 'overgrown tree']],
  learn: [
    { t: 'Why losing one plant should be survivable', at: 1 }, { t: 'What operators lose when alarms fail', at: 2 },
    { t: 'How a line can fail while less than half full', at: 3 }, { t: 'Why each failure loads the next line', at: 5 },
    { t: 'What turns an outage into a cascade', at: 7 }, { t: 'Why the rules became mandatory', at: 8 },
  ],
  sources: [
    ['U.S.-Canada Power System Outage Task Force, final report (April 2004)', 'https://www.energy.gov/oe/articles/blackout-2003-final-report-august-14-2003-blackout-united-states-and-canada-causes-and'],
    ['FERC, Reliability Primer (2023), on the 2005 law and the first standards', 'https://www.ferc.gov/sites/default/files/2024-10/24_Reliability-Primer_0710.pdf'],
  ],
  build(s) {
    s.view(20, 6, 730, 500);
    s.floor(11, 10.6, 'grass');
    // The city: lit until the cascade, dark after it.
    CITY.forEach(([x, y, w, d, h], i) => {
      s.box(`city${i}`, x, y, 0, w, d, h, 'cream', { until: 6, extra: windows(x, y + d, w, h, '#ffd56b') });
      s.box(`dark${i}`, x, y, 0, w, d, h, 'dark', { from: 7, extra: windows(x, y + d, w, h, '#1c1f26') });
    });
    s.label('city1:l', 0.8, 3.2, 2.7, { t: 'Cleveland–Akron', icon: 'house' }, { from: 0 });
    // Eastlake 5, the local plant that trips first.
    s.box('east', 0.4, 8.6, 0, 1.6, 1.3, 1.0, 'white', { label: { t: 'Eastlake 5', icon: 'factory' }, lopt: { dy: -48 } });
    s.cyl('stack', 0.9, 9.0, 1.0, 0.18, 1.2, 'red', { k: 22.4 });
    s.raw('smoke', [0, 1, 2].map((i) => { const [x, y] = P(0.9, 9.0, 2.3); return `<circle class="rise" style="animation-delay:${i}s" cx="${x}" cy="${y}" r="7" fill="#b9bcc2"/>`; }).join(''), { until: 0, k: 22.6 });
    // Plants to the south and east that feed the four lines.
    s.box('south', 9.2, 3.0, 0, 1.4, 3.4, 1.1, 'orange', { label: { t: 'plants to the south', icon: 'factory' }, lopt: { dy: -44, dx: -6 } });
    s.cyl('sk1', 9.9, 3.7, 1.1, 0.25, 1.1, 'grey', { k: 31 }); s.cyl('sk2', 9.9, 5.4, 1.1, 0.25, 1.1, 'grey', { k: 31.2 });
    // FirstEnergy control room, screens live until 14:14.
    s.box('ctrl', 4.6, 9.2, 0, 2.2, 1.0, 1.1, 'white', { label: { t: 'control room', icon: 'gauge' } });
    s.raw('scr-on', [0, 1, 2].map((i) => face(4.75 + i * 0.68, 10.2, 0.55, 0.35, 0.5, '#7fd0ff')).join(''), { until: 1, k: 30 });
    s.raw('scr-off', [0, 1, 2].map((i) => face(4.75 + i * 0.68, 10.2, 0.55, 0.35, 0.5, '#15181f')).join(''), { from: 2, k: 30 });
    LINES.forEach((l) => {
      s.raw(`py-${l.id}`, pylon(X0, l.y, 2.7) + pylon(X1, l.y, 2.7), { k: (MID + l.y) * 2 });
      if (l.tree) s.raw(`tr-${l.id}`, tree(MID, l.y + 0.1, 1.55), { k: (MID + l.y) * 2 + 0.5 });
      s.flow(`f-${l.id}`, wire(l.y, 0.32), 'hv', { until: l.trip - 1 });
      const [cx, cy] = P(MID, l.y, l.tree ? 1.5 : 1.3), d = 'M' + wire(l.y, l.tree ? 0.9 : 0.6).map(q).join('L');
      s.raw(`x-${l.id}`, `<path d="${d}" fill="none" stroke="#c23b32" stroke-width="3.5" stroke-dasharray="7 6" stroke-linecap="round"/><g class="glow"><circle cx="${cx}" cy="${cy}" r="13" fill="#ffd56b" opacity=".55"/></g><path d="M${cx - 7},${cy - 7}l14,14m0,-14l-14,14" stroke="#c23b32" stroke-width="5" stroke-linecap="round"/>`, { from: l.trip, k: 1500 });
      s.label(`n-${l.id}:l`, MID, l.y, l.tree ? 1.5 : 1.3, l.name, { from: l.trip, dy: -28 });
    });
    [1, 2, 3, 4].forEach((n) => s.card(`c${n}`, 'LOADING WHEN IT TRIPPED', loadCard(n), { x: 440, y: 14, w: 300, h: 44 + n * 23, from: n + 2, until: n === 4 ? 6 : n + 2 }));
    s.card('casc', 'EIGHT MINUTES LATER', bars([{ label: 'generating units', value: 508, color: '#c23b32' }, { label: 'power plants', value: 265, color: '#e0a33a' }], { w: 300, labelW: 124, max: 560, y0: 32, h: 15, gap: 8, note: 'off line, at least' }), { x: 440, y: 14, w: 300, h: 98, from: 7, until: 7 });
    s.card('rule', 'FROM ADVICE TO LAW', [['2003', 'blackout; rules are voluntary'], ['2005', 'Congress orders mandatory rules'], ['2006', 'FERC certifies NERC to write them'], ['2007', 'FERC approves the first 83']].map(([y, t], i) => `<circle cx="20" cy="${38 + i * 24}" r="5" style="fill:var(--forest);stroke:var(--obj-edge);stroke-width:1.5"/>${i < 3 ? `<path class="ax" d="M20,${44 + i * 24}v12"/>` : ''}<text x="34" y="${41 + i * 24}" style="font-weight:700;fill:var(--ink);font-size:10.5px">${y}</text><text x="68" y="${41 + i * 24}" style="font-size:10.5px">${t}</text>`).join(''), { x: 440, y: 14, w: 300, h: 128, from: 8 });
  },
  steps: [
    { short: 'Normal day', tag: 'CASE', title: 'A warm afternoon, nothing unusual', focus: ['city0', 'city1', 'city2', 'city3', 'south', 'east', 'stack', 'smoke', 'ctrl', 'scr-on', 'tr-hc', 'tr-hj', 'tr-ss', 'py-hc', 'py-hj', 'py-ss', 'py-sa'], flows: ['f-hc', 'f-hj', 'f-ss', 'f-sa'],
      body: ['August 14, 2003. Cleveland and Akron get their power two ways: from plants nearby, and over high-voltage lines from plants to the south and east.', 'Four of those 345,000-volt lines matter in this story. Watch what happens to the others each time one drops out.'],
      callout: { k: 'know', t: 'The scene is a schematic. Real lines cross, branch and connect to many more.' }, stats: { clock: '12:15', out: '0 of 4' } },
    { short: 'Plant trips', tag: 'CASE', title: 'A local power plant shuts down', focus: ['east', 'stack', 'city0', 'city1', 'city2', 'city3', 'south'], flows: ['f-hc', 'f-hj', 'f-ss', 'f-sa'], vars: { '--lw': 6.5 },
      body: ['At 13:31 the Eastlake 5 unit trips. Cleveland now has to pull more of its power in over the lines.', 'Grids are planned so that losing any single plant or line is survivable. Engineers call this N-1. At this point the system is stressed but still inside its limits.'],
      callout: { k: 'key', t: 'N-1: the grid must survive the loss of any one big piece, at any moment.' }, stats: { clock: '13:31' } },
    { short: 'Alarm dies', tag: 'PROBLEM', title: 'The control room goes quiet', focus: ['ctrl', 'scr-off'], flows: ['f-hc', 'f-hj', 'f-ss', 'f-sa'], vars: { '--lw': 6.5 },
      body: ['Shortly after 14:14 the alarm and logging software at FirstEnergy, the local utility, stops working. It is not restored until after the blackout.', 'A quiet screen looks the same as a healthy grid. From here on, operators are missing the warnings that would tell them to act.'], stats: { clock: '14:14' } },
    { short: 'First tree', tag: 'CASE', title: 'A line at 44% touches a tree', focus: ['x-hc', 'n-hc', 'tr-hc', 'py-hc', 'c1'], flows: ['f-hj', 'f-ss', 'f-sa'], vars: { '--lw': 7.5, '--heat': '#e8893a' },
      body: ['Lines sag as they warm. At 15:05 the Harding–Chamberlin line sags into a tree that was never trimmed, short-circuits and switches itself off.', 'It was carrying only 44% of its rating. The line was fine. The space underneath it was the problem.'], stats: { clock: '15:05', out: '1 of 4' } },
    { short: 'Second tree', tag: 'CASE', title: 'The load shifts, and the next line sags', focus: ['x-hj', 'n-hj', 'tr-hj', 'py-hj', 'x-hc', 'c2'], flows: ['f-ss', 'f-sa'], vars: { '--lw': 9, '--heat': '#e0702f' },
      body: ['Electricity does not wait for instructions. When one path closes, its power moves to the paths that are left.', 'Hanna–Juniper takes on more current, heats up, sags and hits a tree at 15:32. It was at 88% of its rating.'], stats: { clock: '15:32', out: '2 of 4' } },
    { short: 'Third tree', tag: 'CASE', title: 'Third line, third tree', focus: ['x-ss', 'n-ss', 'tr-ss', 'py-ss', 'x-hc', 'x-hj', 'c3'], flows: ['f-sa'], vars: { '--lw': 11, '--heat': '#d4502b' },
      body: ['Star–South Canton had already brushed a tree and recovered. At 15:41 it locks out for good, at 93% of its emergency rating.', 'By about 15:46, the only thing that might have stopped the blackout was cutting off at least 1,500 MW of customers around Cleveland and Akron on purpose. Nobody did.'],
      callout: { k: 'warn', t: 'Cutting some customers on purpose is called load shedding. It is a last resort that protects everyone else.' }, stats: { clock: '15:41', out: '3 of 4' } },
    { short: 'Last path', tag: 'PROBLEM', title: 'The last big path closes', focus: ['x-sa', 'n-sa', 'py-sa', 'x-hc', 'x-hj', 'x-ss', 'c4'], flows: [],
      body: ['Smaller 138,000-volt lines fail one after another. At 16:05:57, with Sammis–Star loaded above 120% of its rating, its protection reads the heavy flow as a fault and switches it off. No tree this time.', 'That closes the path from eastern into northern Ohio. The report marks this as the moment the outage becomes an uncontrolled cascade.'], stats: { clock: '16:05', out: '4 of 4' } },
    { short: 'Cascade', tag: 'NUMBERS', title: 'Eight minutes, 50 million people', focus: ['dark0', 'dark1', 'dark2', 'dark3', 'casc', 'x-hc', 'x-hj', 'x-ss', 'x-sa'], flows: [],
      body: ['Power surges around the Great Lakes looking for another way in. Plants and lines disconnect to protect themselves, which pushes the problem onto their neighbors.', 'By 16:13 the area affected covers eight states and Ontario: an estimated 50 million people and 61,800 megawatts of demand.'], stats: { clock: '16:13', load: '61,800 MW', ppl: '50 million' } },
    { short: 'New rules', tag: 'CONCEPT', title: 'Why the rules have teeth now', focus: ['rule', 'dark0', 'dark1', 'dark2', 'dark3', 'tr-hc', 'tr-hj', 'tr-ss'], flows: [],
      body: ['Reliability rules existed in 2003, but following them was voluntary. The investigators’ first recommendation was to make them mandatory, with penalties.', 'Congress did that in 2005. The North American Electric Reliability Corporation (NERC) now writes the standards, and FERC, the federal energy regulator, approves them.'],
      callout: { k: 'key', t: 'Most standards trace back to something that once went wrong. Ask what broke, and the rule makes sense.' } },
  ],
};
