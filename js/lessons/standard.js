import { columns, flow, gantt, grid, hbars, sheet, tiles } from '../report.js';

// Core. One standard, start to finish: CIP-007-6 Requirement R2, security patch management.
// Requirement text and severity bands: CIP-007-6. Making of a standard: FERC Reliability Primer (2023). Penalty amounts: NERC penalty notice (December 2025).
const SRC = 'Source: NERC, CIP-007-6, Requirement R2, Parts 2.1 to 2.3, in our own words.';

// Two blocks of five weeks: 35 days to look, then 35 days to act. on = how many blocks are filled.
function calendars(w, on) {
  const narrow = w < 500, gap = narrow ? 0 : 56, bw = narrow ? w : (w - gap) / 2, cell = Math.min(narrow ? 38 : 46, bw / 7), H = cell * 0.8, top = 46, bh = top + H * 5 + 16, height = narrow ? bh * 2 + 6 : bh;
  const block = (i, x, y, title, note) => `<text class="big" x="${x}" y="${y + 18}">${title}</text><text class="note" x="${x}" y="${y + 37}" text-anchor="start">${note}</text>`
    + Array.from({ length: 35 }, (_, d) => { const cx = x + (d % 7) * cell, cy = y + top + Math.floor(d / 7) * H, last = d === 34; return `<rect class="day ${i < on ? 'on' : ''} ${last && i < on ? 'last' : ''}" x="${(cx + 1.5).toFixed(1)}" y="${(cy + 1.5).toFixed(1)}" width="${(cell - 3).toFixed(1)}" height="${(H - 3).toFixed(1)}" rx="2"/><text class="dn ${last && i < on ? 'last' : ''}" x="${(cx + cell / 2).toFixed(1)}" y="${(cy + H / 2 + 4).toFixed(1)}" text-anchor="middle">${d + 1}</text>`; }).join('');
  return `<svg class="viz" viewBox="0 0 ${w} ${height.toFixed(0)}" width="${w}" height="${height.toFixed(0)}" role="img" aria-label="Two 35-day calendars: one to check for patches, one to act on them">${block(0, 0, 0, '35 days to look', 'Check every source for new patches')}${block(1, narrow ? 0 : bw + gap, narrow ? bh + 6 : 0, '35 days to act', 'Counted from the day the check ends')}</svg>`;
}
const cal = (on, title, sub) => (w) => sheet(title, sub, calendars(w, on), SRC);

const YEARS = [[2016, '2016'], [2020, '2020'], [2024, '2024'], [2028, '2028'], [2032, '2032']];

export default {
  id: 'standard', title: 'How a Standard Works', icon: 'file', time: 8, level: 'Beginner',
  tagline: 'One cyber security rule, taken apart: what its number means, what it asks for, what a miss costs, and how it gets changed.',
  stats: [], legend: [['var(--c1)', 'the point'], ['var(--c0)', 'context'], ['var(--bad)', 'needs action']],
  learn: [
    { t: 'How to read a number like CIP-007-6 R2', at: 0 }, { t: 'What the two 35-day clocks measure', at: 1 },
    { t: 'The three allowed answers to a patch', at: 2 }, { t: 'How lateness turns into severity', at: 3 },
    { t: 'Who votes on a standard, and who approves it', at: 4 },
  ],
  sources: [
    ['NERC, CIP-007-6 standard text', 'https://www.nerc.com/globalassets/standards/reliability-standards/cip/cip-007-6.pdf'],
    ['NERC, CIP-007-7.1 standard text', 'https://www.nerc.com/globalassets/standards/reliability-standards/cip/CIP-007-7.1.pdf'],
    ['FERC, Reliability Primer (2023)', 'https://www.ferc.gov/sites/default/files/2024-10/24_Reliability-Primer_0710.pdf'],
    ['NERC, Penalty Inflation Adjustment Notice (December 2025)', 'https://www.nerc.com/globalassets/programs/enforcement/enforcement-resources/penalty-inflation-adjustment-notice_final.pdf'],
    ['FERC Order No. 919, Federal Register (March 2026)', 'https://www.federalregister.gov/documents/2026/03/24/2026-05716/order-no-919-virtualization-reliability-standards'],
  ],
  steps: [
    { short: 'The number', tag: 'CONCEPT', views: [{ name: 'Number', tone: 'ok', page: () => sheet('CIP-007-6 R2, piece by piece', 'Every NERC standard is numbered the same way',
      tiles([['Family', 'CIP', 'Critical Infrastructure Protection', 'hot'], ['Topic', '007', 'Managing the security of systems', 'hot'], ['Version', '6', 'The sixth edition of this one', 'hot'], ['Requirement', 'R2', 'Security patches', 'hot']])
      + grid(['Other families you will see', 'About', 'Tied to'], [['EOP', 'Emergency operations', 'EOP-012, winter preparation after Uri'], ['FAC', 'Lines and equipment', 'FAC-003, trees under power lines'], ['TOP', 'Running the grid today', 'Staying inside safe limits'], ['PRC', 'Protection and relays', 'When a line may switch itself off']]), 'Family names: NERC reliability standards.'), title: 'The name is a map',
      body: ['Standards look like code until you split the number. The letters say which family it belongs to. The first number is the topic and the last one is the version.', 'R2 is the second requirement inside it. When people quote a rule, this is the level they mean.'],
      callout: { k: 'key', t: 'We will follow one requirement all the way through: keeping software patched on systems that run the grid.' } }] },
    { short: 'What it asks', tag: 'NUMBERS', views: [
      { name: 'Look', tone: 'ok', page: cal(1, 'First clock: check for patches', 'At least once every 35 calendar days'), title: 'Thirty-five days to look',
        body: ['Software makers release security patches all the time. The utility must keep a list of where its patches come from.', 'At least once every 35 days it checks those sources and decides which new patches apply to its systems.'],
        callout: { k: 'know', t: 'Five weeks gives room for a monthly routine plus a few days of slack.' } },
      { name: 'Act', tone: 'warn', page: cal(2, 'Second clock: do something about them', 'Within 35 calendar days of finishing the check'), title: 'Thirty-five more days to act',
        body: ['Finishing the check starts a second clock. The utility has 35 days to act on every patch that applies.', 'The rule covers high-impact systems and medium-impact ones, such as large control centers and key substations.'],
        callout: { k: 'warn', t: 'These are calendar days. Weekends and holidays count.' } }] },
    { short: 'The choice', tag: 'METHOD', views: [{ name: 'Choice', tone: 'ok', page: () => sheet('Three answers the rule accepts', 'And the record an auditor will ask for',
      flow(['For each patch that applies', [['A patch is out', 'found in the 35-day check'], ['Does it apply to us?', 'yes: start the second clock'], ['Pick one answer', 'within 35 days']]])
      + grid(['Answer', 'Makes sense when', 'Proof to keep'], [[['Install it'], 'A short restart is safe', 'Install records from each machine'], [['Write a dated plan'], 'Installing now could disturb the grid', 'What you will do instead, and by when'], [['Update an older plan'], 'A plan already covers this weakness', 'The revised plan with its new date']]), `${SRC} The middle column is our explanation.`), title: 'Installing is only one of the answers',
      body: ['Restarting a computer that controls a substation carries its own risk. So the rule lets a utility write a dated plan to reduce the danger another way.', 'What it does not allow is silence. Each patch needs an answer and a date.'],
      callout: { k: 'key', t: 'Much of compliance work is proof. If the work was done and nobody recorded it, an auditor cannot count it.' } }] },
    { short: 'Missing it', tag: 'TRADE-OFF', views: [
      { name: 'How late', tone: 'warn', page: (w) => sheet('The later the check, the more severe the violation', 'Days since the last patch check', hbars({ w, lw: 130, rh: 40, max: 80, label: 'Severity by days since the last check', ref: { v: 35, t: 'limit: day 35' },
        rows: [{ l: 'On time', v: 35, t: 'up to 35', tone: 'g' }, { l: 'Lower', v: 50, t: '35 to 50', tone: 'r2' }, { l: 'Moderate', v: 65, t: '50 to 65', tone: 'r1' }, { l: 'High', v: 80, t: '65 or more', tone: 'bad' }] }), 'Source: NERC, CIP-007-6 violation severity levels for Part 2.2. A fourth level, Severe, covers having no patch process at all.'), title: 'Late is measured in days',
        body: ['Missing the date is a violation. How serious it is depends on how late the check was.', 'Each requirement carries a table like this, written before anyone breaks the rule, so companies know what to expect.'] },
      { name: 'The price', tone: 'bad', page: (w) => sheet('Highest starting penalty for a medium-risk requirement', 'By severity, 2025 amounts, in dollars', columns({ w, h: 250, label: 'Upper penalty amounts by severity: 30,000, 100,000, 200,000 and 335,000 dollars', fmt: (v) => `$${v / 1000}K`,
        data: [{ l: 'Lower', v: 30000, t: '$30K', tone: 'r2' }, { l: 'Moderate', v: 100000, t: '$100K', tone: 'r1' }, { l: 'High', v: 200000, t: '$200K' }, { l: 'Severe', v: 335000, t: '$335K', tone: 'bad' }] }), 'Source: NERC, Penalty Inflation Adjustment Notice, December 2025. Upper end of the range in each case.'), title: 'What a miss can cost',
        body: ['R2 is rated medium risk. The starting range for a medium-risk violation runs from $2,000 up to $335,000, depending on severity.', 'The overall ceiling in 2025 was $1,584,648 per violation, per day. Fines that large are rare, and reporting your own mistake usually helps.'],
        callout: { k: 'know', t: 'NERC began raising the starting amounts for inflation in 2026, so check the current table before quoting one.' } }] },
    { short: 'Who writes it', tag: 'METHOD', views: [{ name: 'Process', tone: 'ok', page: () => sheet('From a problem to an enforceable rule', 'Usually a year or longer', flow(
      ['Drafting, open to the public', [['Something goes wrong', 'an event, or an order from FERC'], ['A team writes a draft', 'mostly industry volunteers'], ['Public comment', 'at least 45 days']]],
      ['Deciding', [['Industry votes', '75% must vote, two-thirds must agree'], ['NERC board', 'adopts it or rejects it'], ['FERC', 'approves it or sends it back']]],
    ), 'Source: FERC, Reliability Primer (2023). Drafts often need several rounds of comment and voting.'), title: 'The people who follow it help write it',
      body: ['Engineers from utilities do most of the drafting, and the industry votes on the result. That keeps rules practical. Critics say it can also make them slow and soft.', 'FERC is the counterweight. It can refuse a standard or order a tougher one.'],
      callout: { k: 'warn', t: 'Votes are weighted by group, so large utilities cannot simply outvote everybody else.' } }] },
    { short: 'It changes', tag: 'DATA', views: [{ name: 'Versions', tone: 'ok', page: (w) => sheet('Version 6 is on its way out', 'When each version was approved and applies', gantt({ w, x: [2016, 2034], xt: YEARS, lw: 130, rh: 52, label: 'CIP-007-6 approved January 2016 and in force until mid-2028, CIP-007-7.1 after that', cuts: [{ x: 2026.99, t: 'today', side: 'end' }],
      rows: [{ l: 'CIP-007-6', a: 2016.05, b: 2028.5, t: w < 500 ? 'in force' : 'approved 2016, in force today', tip: 'Approved by FERC on January 21, 2016' }, { l: 'CIP-007-7.1', a: 2028.5, b: 2034, t: w < 500 ? '' : 'from July 2028', tone: 'r1', tip: 'Approved by FERC on March 19, 2026; due to apply from July 1, 2028' }] }), 'Sources: version histories in both standards; FERC Order No. 919. The July 1, 2028 date follows from the implementation plan as law firms and compliance guides describe it.'), title: 'Always check the version',
      body: ['FERC approved the next version, CIP-007-7.1, in March 2026. It updates the wording for virtual machines and is due to apply from July 1, 2028.', 'The two 35-day clocks stay the same. Until the switch, version 6 is the one utilities are audited against.'],
      callout: { k: 'key', t: 'Before you quote a standard, look up three things: the version, whether it is in force, and who it applies to.' } }] },
  ],
};
