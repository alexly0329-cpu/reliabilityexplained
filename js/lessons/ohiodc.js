import { bridge, columns, flow, hbars, lines, num, sheet, stacks } from '../report.js';

// Work track. A case study built only from public documents: AEP Ohio's February 13, 2026 release, PUCO's July 9, 2025 order as reported by POWER, PJM's auction reports and FERC's September 29, 2026 order.
const AEP = 'Source: AEP Ohio news release, February 13, 2026.';
const REQUESTS = 30000, STUDIED = 13022.7, SIGNED = 5642, BEFORE = 12219, TOTAL = SIGNED + BEFORE;
const YR = ['2024/25', '2025/26', '2026/27', '2027/28', '2028/29', '2029/30'], MARGIN = [20.4, 18.5, 18.9, 14.9, 14.7, 8.0], TARGET = [17.7, 17.8, 18.6, 20.0, 20.0, 20.4], PRICE = [28.92, 269.92, 329.17, 333.44, 325, 337.83];
export const check = () => TOTAL === 17861 && MARGIN.length === YR.length && TARGET.length === YR.length && PRICE.length === YR.length;
const PJMSRC = 'Source: PJM, 2029/2030 Base Residual Auction Report, Table 2, December 22, 2026.';
const pts = (a) => a.map((v, i) => [i, v]);

const billed = (use) => Math.max(85, use);   // the tariff's floor: at least 85% of the size the customer signed up for
const bill = (w) => sheet('A 100 MW data center pays for at least 85', 'Megawatts billed each month, by how much it really uses', stacks({ w, lw: 130, max: 100, label: 'Billed megawatts when a 100 megawatt data center uses 95, 60 or 20',
  rows: [95, 60, 20].map((u) => ({ l: `Uses ${u} MW`, parts: [{ v: u, t: `${u} used`, tone: '', n: '', tip: `Uses ${u} MW` }, ...(billed(u) > u ? [{ v: billed(u) - u, t: w < 500 ? `+${billed(u) - u}` : `${billed(u) - u} paid for, unused`, tone: 'bad', n: '', tip: `Billed for ${billed(u)} MW` }] : [])] })) }), 'Our example. Rule: minimum of 85% of subscribed capacity for up to 12 years. Source: POWER magazine on the PUCO order, July 10, 2025.');

export default {
  id: 'ohiodc', track: 'work', title: 'PJM and Ohio Data Centers', icon: 'database', time: 10, level: 'Intermediate',
  tagline: 'How a wave of data center requests in central Ohio became a tariff, and how the same demand shows up in PJM’s record capacity shortfall.',
  stats: [], legend: [['var(--c1)', 'the point'], ['var(--c0)', 'context'], ['var(--bad)', 'needs follow-up']],
  learn: [
    { t: 'Why a request is weaker than a contract', at: 0 }, { t: 'How a minimum bill filters projects', at: 1 },
    { t: 'What the 30,000 MW shrank to', at: 2 }, { t: 'What PJM’s auction shortfall means', at: 3 },
    { t: 'Why the price stopped sending a signal', at: 4 }, { t: 'What is still undecided', at: 5 },
  ],
  sources: [
    ['AEP Ohio, data center load update (February 13, 2026)', 'https://www.aepohio.com/company/news/view?releaseID=10753'],
    ['POWER, on the PUCO tariff order (July 10, 2025)', 'https://www.powermag.com/regulator-approves-aep-ohios-landmark-data-center-tariff/'],
    ['PJM, 2029/2030 auction report (December 22, 2026)', 'https://www.pjm.com/-/media/DotCom/markets-ops/rpm/rpm-auction-info/2029-2030/2029-2030-bra-results-report.pdf'],
    ['PJM, 2028/2029 auction report (July 14, 2026)', 'https://www.pjm.com/-/media/DotCom/markets-ops/rpm/rpm-auction-info/2028-2029/2028-2029-bra-results-report.pdf'],
    ['FERC, order on PJM’s backstop procurement (September 29, 2026)', 'https://www.pjm.com/pjmfiles/directory/etariff/FercOrders/9154/20260929-er26-3380-000.pdf'],
    ['Ohio Capital Journal, on the manufacturers’ appeal (November 13, 2025)', 'https://ohiocapitaljournal.com/2025/11/13/ohio-manufacturers-association-challenges-new-utility-billing-for-data-centers/'],
  ],
  steps: [
    { short: 'The request', tag: 'CASE', views: [{ name: 'Request', tone: 'bad', page: (w) => sheet('Requests came to about three times AEP Ohio’s peak', 'Megawatts', hbars({ w, lw: 190, rh: 56, label: 'Peak demand of all AEP Ohio customers against data center requests', rows: [{ l: 'Peak today, all customers', v: 10500, t: '8,000 to 10,500', tone: 'g', tip: 'Peak demand across all AEP Ohio customers has ranged between about 8,000 and 10,500 MW' }, { l: 'Data centers asked for', v: REQUESTS, t: '30,000', tone: 'bad' }] }), AEP), title: 'Thirty thousand megawatts on paper',
      body: ['AEP Ohio is the utility for much of central Ohio, where many companies want to build data centers. Developers asked it for about 30,000 megawatts.', 'All of its customers together have peaked between 8,000 and 10,500. A request cost very little to make, so nobody knew how many were real.'],
      callout: { k: 'key', t: 'If a utility builds lines for projects that never open, its other customers pay for them.' } }] },
    { short: 'The tariff', tag: 'METHOD', views: [{ name: 'Tariff', tone: 'ok', page: bill, title: 'Pay for 85% whether you use it or not',
      body: ['AEP Ohio stopped signing new deals in March 2023 and wrote a special price plan, called a tariff. Ohio’s commission, PUCO, approved it on July 9, 2025.', 'New data centers above 25 megawatts must pay for at least 85% of the size they sign up for, for up to 12 years. They must also show they can afford it and pay a fee to leave early.'],
      callout: { k: 'know', t: 'A 100 MW site that uses 60 is billed for 85. The unused 25 are the price of having the grid built for it.' } }] },
    { short: 'The filter', tag: 'NUMBERS', views: [
      { name: 'What was left', tone: 'ok', page: (w) => sheet('Asked to commit, most of the requests went away', 'Megawatts', bridge({ w, h: 280, label: 'From 30,000 MW requested to 5,642 MW signed', steps: [{ l: w < 500 ? 'Asked|' : 'Asked for|before the tariff', v: REQUESTS, t: '30,000', tone: 'g', total: true }, { l: w < 500 ? 'No study|' : 'Never paid|for a study', v: STUDIED - REQUESTS, t: `−${num(REQUESTS - STUDIED)}`, tone: 'bad' }, { l: w < 500 ? 'Not signed|' : 'Studied,|did not sign', v: SIGNED - STUDIED, t: `−${num(STUDIED - SIGNED)}`, tone: 'bad' }, { l: w < 500 ? 'Signed|' : 'Signed|under the tariff', v: SIGNED, t: '5,642', total: true }] }), AEP), title: 'About one megawatt in five signed',
        body: ['Developers had 45 days to pay for an engineering study. Requests worth 13,023 megawatts did. Then they had 60 days to sign a binding contract with collateral.', 'By February 12, 2026, contracts covered 5,642 megawatts. AEP Ohio calls this proof that the tariff works.'] },
      { name: 'Still a lot', tone: 'warn', page: (w) => sheet('Signed contracts still exceed today’s peak', 'Megawatts of data center contracts, due online through 2035', stacks({ w, bh: 44, label: 'Contracts signed before and under the tariff', max: TOTAL, rows: [{ l: '', parts: [{ v: BEFORE, t: num(BEFORE), n: 'signed before the tariff', tone: 'r1' }, { v: SIGNED, t: num(SIGNED), n: 'under it', tone: '' }] }, { l: '', parts: [{ v: 10500, t: '10,500', n: w < 500 ? 'highest peak so far' : 'highest peak so far, all customers', tone: 'g' }] }] }), AEP), title: 'The filtered number is still huge',
        body: ['Another 12,219 megawatts were signed before the tariff existed. The total is 17,861, well above anything AEP Ohio has ever delivered at once.', 'It arrives in stages through 2035, which leaves time to build, if the building starts now.'],
        callout: { k: 'warn', t: 'Ohio’s manufacturers have appealed to the state Supreme Court. They argue the tariff rests on unreasonable assumptions about future demand.' } }] },
    { short: 'PJM’s cushion', tag: 'DATA', views: [{ name: 'Cushion', tone: 'bad', page: (w) => sheet('PJM’s cushion fell below target in 2027/28 and kept falling', 'Spare capacity as a share of expected peak demand, by auction year (June to May)', lines({ w, h: 300, x: [0, 5], xt: YR.map((t, i) => [i, w < 500 ? `’${t.slice(2, 4)}` : t]), y: [0, 25, [0, 5, 10, 15, 20, 25]], fmt: (v) => `${v}%`, label: 'PJM total reserve margin falls from 20.4% to 8.0% while the target rises from 17.7% to 20.4%',
      series: [{ pts: pts(MARGIN), area: true }, { pts: pts(TARGET), tone: 'bad' }], zones: [{ a: 3, b: 5, t: 'below target' }],
      tags: [{ x: 0, y: 20.4, t: 'secured 20.4%', dx: 8, dy: -12, side: 'start', dot: true }, { x: 0, y: 17.7, t: 'target 17.7%', dx: 8, dy: 22, side: 'start', tone: 'bad', dot: true }, { x: 5, y: 8, t: '8.0%', dx: -10, dy: 22, side: 'end', dot: true }, { x: 5, y: 20.4, t: '20.4%', dx: -8, dy: -12, side: 'end', tone: 'bad', dot: true }], tip: (a, i) => `${YR[i]}: secured ${MARGIN[i]}%, target ${TARGET[i]}%` }), PJMSRC), title: 'The same demand, seen from PJM',
      body: ['PJM holds auctions to line up enough plants about two to three years ahead. In the latest one, for the year from June 2029, it came up 16,313 megawatts short of its target.', 'The shortfall one auction earlier was 6,831. PJM blames higher demand and less supply on offer, and says the growth is mainly large new loads.'],
      callout: { k: 'warn', t: 'Short of target means a thinner cushion and more risk. It does not mean a blackout is scheduled.' } }] },
    { short: 'The price', tag: 'NUMBERS', views: [{ name: 'Price', tone: 'warn', page: (w) => sheet('Four auctions in a row stopped at the price cap', 'PJM capacity price, dollars per megawatt per day', columns({ w, h: 280, label: 'PJM capacity prices by delivery year', fmt: (v) => `$${v}`, data: PRICE.map((v, i) => ({ l: w < 500 ? YR[i].slice(2) : YR[i], v, t: w < 500 ? `${Math.round(v)}` : `$${v.toFixed(2)}`, tone: i > 1 ? '' : 'g', tip: `${YR[i]}: $${v.toFixed(2)} per megawatt per day${i > 1 ? ', at the cap' : ''}` })) }), PJMSRC.replace('Table 2', 'Table 2, and earlier PJM auction reports')), title: 'A high price that brought little new supply',
      body: ['When supply is tight, the auction price should rise until someone builds. It rose more than tenfold, then hit a temporary cap. Under current rules, this was the last auction with that cap.', 'New plants and upgrades in the latest auction came to 1,344 megawatts, against a gap of 16,313.'],
      callout: { k: 'know', t: 'Grid Explained shows how these payments reach a bill in <a href="https://gridexplained.netlify.app/#/capacity/1" target="_blank" rel="noopener">Capacity Costs</a>.' } }] },
    { short: 'What is next', tag: 'TRADE-OFF', views: [{ name: 'Next', tone: 'warn', page: () => sheet('Three ways to close the gap', 'Where each one stood on December 30, 2026', flow(
      ['Add supply', [['Emergency purchase', 'PJM’s “backstop” for new plants'], ['FERC paused it', 'September 2026, over who pays'], ['PJM filed again', 'November 9; no decision found', 'gap']]],
      ['Bend demand', [['Connect and manage', 'new loads join sooner, cut back when supply is tight'], ['FERC rejected a first version', 'October 7, 2026'], ['PJM is rewriting it', 'not filed yet', 'gap']]],
      ['Firm up the forecast', [['Ohio’s tariff', 'pay for what you reserve'], ['Contracts replace requests', '17,861 MW signed'], ['Court appeal', 'outcome unknown', 'gap']]],
    ), 'Dashed = undecided. Sources: PJM auction report, December 22, 2026; FERC order, September 29, 2026; AEP Ohio.'), title: 'The open question is who pays',
      body: ['FERC’s own summary says data centers made up nearly 5,100 of the 5,250 megawatts of demand growth in the 2027/28 auction. The harder question is how to charge for the plants they need.', 'Watch three things: FERC’s answer on the backstop, PJM’s next rules for large loads, and the Ohio court case.'],
      callout: { k: 'key', t: 'Ohio’s lesson for PJM: ask for money before you believe a forecast.' } }] },
  ],
};
