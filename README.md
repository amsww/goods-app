# Goods Converter

A personal, offline converter between three goods you name yourself, with your own rates and commission.

**Open it:** https://amsww.github.io/goods-app/

## Features
- Name the First, Second and Third good in **Settings**, each with an optional symbol or code
- First tab: First ↔ Second good. The rate is per an amount of the Second good that you set ("Rate per")
- Second tab: Third good against the First or Second (value of 1 Third)
- Type the amount in either good on both tabs
- A separate commission for every rate: added to the rate, except on the first tab's second side, where it is taken off; switch it off per section
- "Excess" shows the commission as an amount: in the First good on the first tab, in the Third good on the second tab
- Full breakdown and a copy-ready summary
- Works offline. Goods, rates and settings are saved only on your device.

## Install on iPhone
Open the link in **Safari** → **Share** → **Add to Home Screen**.

## Development
No build step. `calc.js` holds the maths; run its tests with:
```bash
node --test
```
