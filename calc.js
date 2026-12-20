// Conversion maths: no DOM, easy to test.
// Three goods, named by you in Settings: g1 (first), g2 (second), g3 (third).
// Every rate is a quote you type in, and each has its own commission. The commission is ADDED to it,
// except for the directions listed in SIGN with -1, where it is SUBTRACTED.
//  - g1 <-> g2 (first tab) is quoted as g1 per `per` units of g2 (`per` is also typed in Settings)
//  - g3 <-> g1 / g2 (second tab) is quoted as the value of 1 g3
export const GOODS = ['g1', 'g2', 'g3'];

// One entry per direction. `key` is the quote used, `alt` is the fallback if it isn't set.
export const DIRS = {
  'g1>g2': { key: 'a1',    alt: 'a2',    kind: 'a1'   },
  'g2>g1': { key: 'a2',    alt: 'a1',    kind: 'a2'   },
  'g1>g3': { key: 'buy1',  alt: 'sell1', kind: 'buy'  },
  'g3>g1': { key: 'sell1', alt: 'buy1',  kind: 'sell' },
  'g2>g3': { key: 'buy2',  alt: 'sell2', kind: 'buy'  },
  'g3>g2': { key: 'sell2', alt: 'buy2',  kind: 'sell' },
};
const PAIR = ['a1', 'a2'];
// first tab, second side: the commission is taken off the rate
export const SIGN = { a2: -1 };
export const sign = (key) => SIGN[key] || 1;

const val = (q) => (q && Number(q.value) > 0 ? Number(q.value) : 0);

/** The quote for a direction: { dir, base, comm, eff, fromAlt } or null if no rate is set. */
export function quote(rates, comms, from, to, withComm = true) {
  const dir = DIRS[`${from}>${to}`];
  if (!dir) return null;
  let base = val(rates[dir.key]), fromAlt = false;
  if (!base) { base = val(rates[dir.alt]); fromAlt = !!base; }
  if (!base) return null;
  const comm = withComm ? Number(comms[dir.key]) || 0 : 0;
  return { dir, base, comm, sign: sign(dir.key), eff: base + sign(dir.key) * comm, fromAlt };
}

/** How many `to` you get for 1 `from` at an effective quote. Exact maths, nothing rounded. */
export function perUnit(from, to, eff, per) {
  if (from === 'g1' && to === 'g2') return per / eff;
  if (from === 'g2' && to === 'g1') return eff / per;
  if (to === 'g3') return 1 / eff;
  return eff;                                            // g3 -> g1 / g2
}

/** Throws an Error whose `.dirKey` says what is missing (a rate key, or 'per'). */
export function convert({ rates, comms, from, to, amount, per, withComm = true }) {
  if (from === to) throw new Error('Pick two different goods');
  const dir = DIRS[`${from}>${to}`];
  const q = quote(rates, comms, from, to, withComm);
  if (!q) { const e = new Error('Rate not set'); e.dirKey = dir && dir.key; throw e; }
  const p = Number(per) || 0;
  if (PAIR.includes(dir.key) && !(p > 0)) { const e = new Error('Rate per not set'); e.dirKey = 'per'; throw e; }
  const rate = perUnit(from, to, q.eff, p);
  const amt = Number(amount) || 0;
  return { ...q, rate, amount: amt, result: amt * rate };
}
