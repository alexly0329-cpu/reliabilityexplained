import { P } from '../iso.js';
import { house, pylon, q } from './common.js';
import { list, table } from './cards.js';

// Core. Roles from the FERC Reliability Primer (2023), sections on FPA 215, the regional entities and the operating roles. PJM and AEP Ohio facts from their own releases (2026).
const T = [['ferc', 0.3, 4.0, 'navy'], ['nerc', 2.5, 3.25, 'blue'], ['reg', 4.7, 2.5, 'teal'], ['pjm', 6.9, 1.75, 'yellow'], ['util', 9.1, 1.0, 'orange']];   // id, x, height, color
const W = 1.9, D = 2.6, Y = 0.7;
const face = (x, y, w, z, h, fill) => `<polygon class="o" fill="${fill}" points="${[[x, y, z], [x + w, y, z], [x + w, y, z + h], [x, y, z + h]].map(q).join(' ')}"/>`;
const slab = (x, y, z, w, d, h, c) => { const pts = (a) => a.map(q).join(' ');
  return `<polygon class="o" fill="${c[1]}" points="${pts([[x, y + d, z + h], [x + w, y + d, z + h], [x + w, y + d, z], [x, y + d, z]])}"/><polygon class="o" fill="${c[2]}" points="${pts([[x + w, y, z + h], [x + w, y + d, z + h], [x + w, y + d, z], [x + w, y, z]])}"/><polygon class="o" fill="${c[0]}" points="${pts([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]])}"/>`; };
const STONE = ['#f3e9dc', '#e4d6c4', '#d3c3ae'], PAPER = ['#fbf8f3', '#ebe5db', '#d9d1c4'];
const TOP = {
  // a columned building
  ferc: (x, z) => slab(x + 0.35, Y + 0.6, z, 1.2, 1.2, 0.9, STONE) + [0, 1, 2].map((i) => face(x + 0.48 + i * 0.38, Y + 1.8, 0.16, z + 0.08, 0.7, '#fff')).join('') + `<polygon class="o" fill="#d3c3ae" points="${[[x + 0.25, Y + 1.85, z + 0.9], [x + 1.65, Y + 1.85, z + 0.9], [x + 0.95, Y + 1.85, z + 1.4]].map(q).join(' ')}"/>`,
  // a stack of rule books
  nerc: (x, z) => [['#4a6f9c', '#3b5b83', '#2f4a6c'], PAPER, ['#fde3a7', '#f1c96f', '#dfb04e'], PAPER].map((c, i) => slab(x + 0.35 + (i % 2) * 0.1, Y + 0.7, z + i * 0.26, 1.1, 1.2, 0.26, c)).join(''),
  // six blocks, one per regional entity
  reg: (x, z) => [0, 1].flatMap((r) => [0, 1, 2].map((c) => slab(x + 0.15 + c * 0.56, Y + 0.45 + r * 0.95, z, 0.42, 0.6, 0.45, r ? STONE : PAPER))).join(''),
  // a control room with screens
  pjm: (x, z) => slab(x + 0.25, Y + 0.6, z, 1.4, 1.2, 0.95, PAPER) + [0, 1, 2].map((i) => face(x + 0.34 + i * 0.43, Y + 1.8, 0.34, z + 0.35, 0.4, '#7fd0ff')).join(''),
};
const top = (id) => T.find((t) => t[0] === id);
const mid = (id, dy = 0) => { const [, x, h] = top(id); return [x + W / 2, Y + D + dy, h]; };
const step = (a, b, dy) => { const [x0, y0, z0] = mid(a, dy), [x1, y1, z1] = mid(b, dy); return [[x0, y0, z0 + 0.05], [x0 + W / 2 + 0.15, y0, z0 + 0.05], [x0 + W / 2 + 0.15, y0, z1 + 0.05], [x1, y1, z1 + 0.05]]; };
const CARD = { x: 462, y: -6 };

export default {
  id: 'whodoes', title: 'Who Does What', icon: 'layers', time: 8, level: 'Beginner',
  tagline: 'FERC, NERC, six regional entities, PJM and your utility: who writes the rules, who checks them, and who keeps the power on.',
  stats: [
    { id: 'who', label: 'Now looking at', icon: 'pin' }, { id: 'job', label: 'Main job', icon: 'check' },
  ],
  legend: [['#7c63d0', 'rules go down'], ['#2a9d8f', 'reports and checks go up'], ['#e8a33a', 'power']],
  learn: [
    { t: 'Why FERC approves rules it cannot write', at: 1 }, { t: 'What NERC does and does not control', at: 2 },
    { t: 'What the six regional entities are for', at: 3 }, { t: 'What PJM does all day', at: 4 },
    { t: 'Where your utility and state commission fit', at: 5 }, { t: 'Who to ask about which problem', at: 6 },
  ],
  sources: [
    ['FERC, Reliability Primer (2023)', 'https://www.ferc.gov/sites/default/files/2024-10/24_Reliability-Primer_0710.pdf'],
    ['PJM, 2028/2029 auction announcement (July 2026), on the size of PJM', 'https://insidelines.pjm.com/pjm-capacity-auction-procures-138318-mw-of-generation-resources-as-work-continues-to-address-growing-electricity-demand/'],
    ['AEP Ohio news release (February 2026), on customers and counties', 'https://www.aepohio.com/company/news/view?releaseID=10753'],
  ],
  build(s) {
    s.view(200, -14, 580, 474);
    s.floor(13.6, 4.4, 'grass');
    const L = { ferc: 'FERC', nerc: 'NERC', reg: '6 regional entities', pjm: 'PJM', util: 'your utility' }, I = { ferc: 'scale', nerc: 'book', reg: 'pin', pjm: 'gauge', util: 'tower' };
    T.forEach(([id, x, h, c]) => {
      s.box(id, x, Y, 0, W, D, h, c, { extra: TOP[id]?.(x, h) ?? '', label: { t: L[id], icon: I[id] }, lopt: { dy: { ferc: -58, nerc: -50, reg: -36, pjm: -46, util: -86 }[id] } });
    });
    s.raw('mast', `<g transform="translate(0,${P(0, 0, 1)[1] - P(0, 0, 0)[1]})">${pylon(9.7, 1.6, 2.2)}${pylon(10.5, 2.6, 2.2)}</g>`, { k: 1200 });   // pylons draw from the ground, so lift them onto the utility's block
    house(s, 'you', 11.7, 1.4, { label: { t: 'you', icon: 'house' }, lopt: { dy: -44 } });
    s.flow('r1', step('ferc', 'nerc', -0.35), 'ac', { cls: 'slow' }); s.flow('r2', step('nerc', 'reg', -0.35), 'ac', { cls: 'slow' }); s.flow('r3', step('reg', 'pjm', -0.35), 'ac', { cls: 'slow' }); s.flow('r4', step('pjm', 'util', -0.35), 'ac', { cls: 'slow' });
    s.flow('c1', step('ferc', 'nerc', 0).reverse(), 'gas', { cls: 'slow' }); s.flow('c2', step('nerc', 'reg', 0).reverse(), 'gas', { cls: 'slow' }); s.flow('c3', step('reg', 'pjm', 0).reverse(), 'gas', { cls: 'slow' }); s.flow('c4', step('pjm', 'util', 0).reverse(), 'gas', { cls: 'slow' });
    s.flow('pw', [[10.05, 3.3, 1.05], [11.2, 3.3, 1.05], [11.2, 3.3, 0.05], [12.4, 3.3, 0.05], [12.4, 2.7, 0.05]], 'hv');
    const c = (id, t, inner, h, i, w = 300) => s.card(id, t, inner, { ...CARD, w, h, from: i, until: i });
    c('k0', 'WHO SITS WHERE', list([['Government', 'FERC'], ['Rule writer and its helpers', 'NERC and six regional entities'], ['Operators and owners', 'PJM and the utilities']], { gap: 34, fills: ['#9fcdf0', '#9fdcd3', '#fde3a7'] }), 138, 0);
    c('k1', 'WHAT FERC CAN DO WITH A RULE', list([['Approve it', 'then it can be enforced'], ['Send it back', 'with reasons'], ['Order a new one', 'on a problem it names']], { gap: 34, fills: ['#9fcdf0', '#9fcdf0', '#9fcdf0'] }), 138, 1);
    c('k2', 'WHAT NERC DOES', list([['Write', 'reliability standards'], ['Check', 'audits and penalties'], ['Look ahead', 'yearly and ten-year risk reports']], { gap: 34, fills: ['#9fcdf0', '#9fcdf0', '#9fcdf0'] }), 138, 2);
    c('k3', 'THE SIX REGIONAL ENTITIES', table(['Short name', 'Covers, roughly'], [['MRO', 'Upper Midwest and Plains'], ['NPCC', 'New York and New England'], ['RF', 'Ohio, Pennsylvania, Great Lakes'], ['SERC', 'Southeast'], ['Texas RE', 'most of Texas'], ['WECC', 'the West']], { cols: [12, 92], rowH: 17 }), 156, 3);
    c('k4', 'PJM’S DAY', list([['Match supply to use', 'every few seconds'], ['Watch the big lines', 'order changes before they overload'], ['Run the markets', 'energy, reserves, future capacity']], { gap: 34, fills: ['#fde3a7', '#fde3a7', '#fde3a7'] }), 138, 4);
    c('k5', 'TWO SETS OF RULES FOR ONE UTILITY', table(['', 'Big lines', 'Street lines'], [['Reliability', 'NERC and FERC', 'the state'], ['Price', 'FERC', 'the state'], ['In Ohio', '', 'PUCO']], { cols: [12, 92, 196], rowH: 22 }), 116, 5);
    c('k6', 'WHO TO ASK', table(['Question', 'Start with'], [['My street is dark', 'your utility'], ['My bill looks wrong', 'utility, then PUCO'], ['Enough power in 2030?', 'NERC and PJM reports'], ['Who approved this rule?', 'FERC']], { cols: [12, 176], rowH: 21, W: 296 }), 136, 6, 308);
  },
  steps: [
    { short: 'The chain', tag: 'CONCEPT', title: 'From a law to your light switch', focus: ['ferc', 'nerc', 'reg', 'pjm', 'util', 'mast', 'you', 'k0'], flows: ['r1', 'r2', 'r3', 'r4', 'c1', 'c2', 'c3', 'c4', 'pw'],
      body: ['Five kinds of organization sit between a federal law and your home. Each one has a different job, and mixing them up is the most common beginner mistake.', 'Rules travel down the stairs. Reports and evidence travel back up.'],
      callout: { k: 'know', t: 'This staircase shows Ohio. In places without a grid operator like PJM, the utility runs the high-voltage system itself.' }, stats: { who: 'Everyone' } },
    { short: 'FERC', tag: 'ROLE', title: 'FERC approves the rules', focus: ['ferc', 'k1', 'nerc'], flows: ['r1', 'c1'],
      body: ['The Federal Energy Regulatory Commission is a U.S. government agency. It must approve every reliability standard before anyone can be made to follow it.', 'By law it cannot write a standard. It can send a draft back, or order a new one on a problem it names. It does not control or operate the grid.'], stats: { who: 'FERC', job: 'Approve' } },
    { short: 'NERC', tag: 'ROLE', title: 'NERC writes and checks them', focus: ['nerc', 'k2', 'ferc', 'reg'], flows: ['r1', 'r2', 'c1', 'c2'],
      body: ['The North American Electric Reliability Corporation is a not-for-profit company. FERC certified it in 2006 to write the standards and enforce them.', 'It has no power plants and no lines. What it has is the rulebook, the audits and a yearly look at where supply may run short.'],
      callout: { k: 'know', t: 'Its area includes Canada and part of Mexico, where local authorities decide which standards apply.' }, stats: { who: 'NERC', job: 'Write, check' } },
    { short: 'Regions', tag: 'ROLE', title: 'Six regional entities do the legwork', focus: ['reg', 'k3', 'nerc', 'pjm'], flows: ['r2', 'r3', 'c2', 'c3'],
      body: ['NERC hands much of the checking to six regional entities. They register companies, audit them and study events in their area.', 'Ohio belongs to ReliabilityFirst, usually shortened to RF.'],
      callout: { k: 'warn', t: 'RF and PJM both cover Ohio and do different work. RF checks whether rules were followed. PJM runs the grid.' }, stats: { who: 'Regional entities', job: 'Audit' } },
    { short: 'PJM', tag: 'ROLE', title: 'PJM runs the high-voltage grid', focus: ['pjm', 'k4', 'util'], flows: ['r3', 'r4', 'c3', 'c4'],
      body: ['PJM is a grid operator for all or part of 13 states and Washington, D.C., with more than 67 million people. It decides which plants run and how power moves on the big lines.', 'It owns none of them. In reliability terms PJM is the reliability coordinator, the top authority during an emergency in its area.'], stats: { who: 'PJM', job: 'Operate' } },
    { short: 'Utilities', tag: 'ROLE', title: 'Your utility owns the wires', focus: ['util', 'mast', 'you', 'k5'], flows: ['pw', 'r4'],
      body: ['The utility builds, owns and repairs the lines. AEP Ohio, for example, serves 1.5 million customers in 61 counties.', 'It answers to two sides. Federal rules cover its high-voltage lines. The state commission, PUCO in Ohio, covers local service and what you pay for it.'], stats: { who: 'Utilities', job: 'Own, repair' } },
    { short: 'Who to ask', tag: 'METHOD', title: 'Start at the right door', focus: ['k6', 'ferc', 'nerc', 'reg', 'pjm', 'util', 'mast', 'you'], flows: ['pw'],
      body: ['Most outages are a job for your utility. Questions about whether there will be enough power belong with NERC and PJM.', 'When you read a news story, ask who is speaking. A warning from NERC, an order from FERC and a rate change from PUCO carry different weight.'],
      callout: { k: 'key', t: 'FERC approves, NERC writes, regions audit, PJM operates, utilities own.' }, stats: { who: 'You', job: 'Ask' } },
  ],
};
