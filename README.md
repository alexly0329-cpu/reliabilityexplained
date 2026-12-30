# Reliability Explained

An independent study site about how the North American power grid stays reliable. Seven lessons in four groups, built in the same format as Fuel Explained.

1. The basics: What "Reliable" Means, Who Does What
2. When it breaks: The 2003 Blackout, Winter Storm Uri
3. Rules and risk: How a Standard Works, How to Read the Risk Map
4. At work: PJM and Ohio Data Centers

## Open it

The pages load their code as modules, so double-clicking `index.html` shows a blank page. Run a small local server from this folder:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. To put it online, upload this whole folder to any static host, such as Netlify. There is no build step.

## Change it

- Each lesson is one file in `js/lessons/`. The text, numbers and sources sit together in it.
- The menu order is in `js/main.js`.
- The colors are at the top of `css/theme.css`.
- After an edit, run `node tests/lessons.test.mjs`.

## Facts that will go out of date

Everything was checked on December 30, 2026. Look at these first:

- PJM: FERC's decision on the backstop purchase, the new rules for large loads, and the next capacity auction (`js/lessons/ohiodc.js`).
- Ohio: the manufacturers' appeal of the AEP Ohio tariff, and the signed megawatts (`js/lessons/ohiodc.js`).
- Risk map: NERC releases a new long-term assessment about once a year (`js/lessons/riskmap.js`).
- CIP-007: version 7.1 is due to replace version 6 on July 1, 2028. That date comes from compliance guides reading the implementation plan. Penalty amounts change yearly (`js/lessons/standard.js`).

## Names and sources

This site is not affiliated with, endorsed by or sponsored by NERC or any company named in it. It does not use the NERC logo or put NERC in its name. The text is written for this site, the charts are redrawn from published numbers, and every lesson links its sources. Keep it that way when you edit: no copied figures, logos or long quotes. Nobody has searched the trademark register for the name "Reliability Explained", so do that before launch.
