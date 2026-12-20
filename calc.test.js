import { test } from 'node:test';
import assert from 'node:assert/strict';
import { convert } from './calc.js';

// g1 = first good, g2 = second good (first tab, quoted per PER units), g3 = third good (priced per 1)
const PER = 1000;
const rates = {
  a1: { value: 36.4 }, a2: { value: 36.8 },
  buy2: { value: 106 }, sell2: { value: 105 },
  buy1: { value: 3.68 },
};
const comms = { a1: 0.3, a2: 0.2, buy2: 0.5, sell2: 0.5, buy1: 0.02 };
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} != ${b}`);
const run = (from, to, amount, withComm = true) => convert({ rates, comms, from, to, amount, per: PER, withComm });

test('first tab, side 1: 36.4 + 0.3 = 36.7 per PER, exact', () => {
  close(run('g1', 'g2', 36.7).result, PER);
  close(run('g1', 'g2', 36.4, false).result, PER);
});

test('first tab, side 2: 36.8 - 0.2 = 36.6 per PER (commission subtracted), exact', () => {
  close(run('g2', 'g1', PER).result, 36.6);
  close(run('g2', 'g1', 250, false).result, 9.2);
});

test('buy (g2 -> g3) uses buy rate + commission', () => {
  close(run('g2', 'g3', 10650).result, 100);   // 106 + 0.5
  close(run('g2', 'g3', 10600, false).result, 100);
});

test('sell (g3 -> g2) uses sell rate + commission', () => {
  close(run('g3', 'g2', 100).result, 10550);   // 105 + 0.5
  close(run('g3', 'g2', 100, false).result, 10500);
});

test('missing sell rate falls back to buy rate', () => {
  const r = run('g3', 'g1', 100, false);
  assert.equal(r.fromAlt, true);
  close(r.result, 368);
});

test('no rate set throws and says which one', () => {
  assert.throws(() => convert({ rates: {}, comms: {}, from: 'g1', to: 'g2', amount: 1, per: PER }), (e) => e.dirKey === 'a1');
});

test('first tab needs "rate per"', () => {
  assert.throws(() => convert({ rates, comms, from: 'g1', to: 'g2', amount: 1 }), (e) => e.dirKey === 'per');
});
