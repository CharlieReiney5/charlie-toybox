// Checks the random samplers in shared.js against their known means and variances.
const test = require('node:test');
const assert = require('node:assert/strict');
const { BFD, seed, moments } = require('./helpers');

const N = 200000;
const near = (actual, expected, tol, what) =>
  assert.ok(Math.abs(actual - expected) <= tol, `${what}: got ${actual}, expected ${expected} ± ${tol}`);

test('randn is a standard normal (mean 0, variance 1)', () => {
  seed(1);
  const { mean, variance } = moments(BFD.randn, N);
  near(mean, 0, 0.01, 'mean');
  near(variance, 1, 0.02, 'variance');
});

test('gammaSample(a) has mean a and variance a, including a < 1', () => {
  for (const a of [0.3, 0.5, 1, 2.5, 10]) {
    seed(2);
    const { mean, variance } = moments(() => BFD.gammaSample(a), N);
    near(mean, a, 0.02 * Math.max(1, a), `mean for a=${a}`);
    near(variance, a, 0.05 * Math.max(1, a), `variance for a=${a}`);
  }
});

test('gammaSample never returns a negative number', () => {
  seed(3);
  for (let i = 0; i < 20000; i++) assert.ok(BFD.gammaSample(0.4) >= 0);
});

test('betaSample(a, b) has the Beta mean and variance and stays in [0, 1]', () => {
  for (const [a, b] of [[1, 1], [2, 5], [0.5, 0.5], [30, 70]]) {
    seed(4);
    const draws = Array.from({ length: N }, () => BFD.betaSample(a, b));
    assert.ok(draws.every((x) => x >= 0 && x <= 1), `Beta(${a},${b}) left [0, 1]`);
    const { mean, variance } = moments(((i) => () => draws[i++])(0), N);
    const m = a / (a + b), v = (a * b) / ((a + b) ** 2 * (a + b + 1));
    near(mean, m, 0.005, `mean of Beta(${a},${b})`);
    near(variance, v, 0.1 * v + 1e-4, `variance of Beta(${a},${b})`);
  }
});

test('betaMean(m, k) centres on m', () => {
  seed(5);
  near(moments(() => BFD.betaMean(0.3, 50), N).mean, 0.3, 0.005, 'mean');
});

test('betaFast matches the exact Beta draw on both sides of its switch-over', () => {
  // Below 30 it is the exact sampler; above it, a normal approximation with the same mean and variance.
  for (const [a, b] of [[5, 12], [300, 700], [3000, 7000]]) {
    seed(6);
    const { mean, variance } = moments(() => BFD.betaFast(a, b), N);
    const m = a / (a + b), v = (a * b) / ((a + b) ** 2 * (a + b + 1));
    near(mean, m, 0.003, `mean of betaFast(${a},${b})`);
    near(variance, v, 0.05 * v, `variance of betaFast(${a},${b})`);
  }
});

test('shuffle keeps every element and puts each one first about equally often', () => {
  seed(7);
  const firsts = [0, 0, 0, 0];
  for (let i = 0; i < 40000; i++) {
    const out = BFD.shuffle([0, 1, 2, 3]);
    assert.deepEqual([...out].sort(), [0, 1, 2, 3]);
    firsts[out[0]]++;
  }
  for (const c of firsts) near(c / 40000, 0.25, 0.01, 'share of shuffles starting with each element');
});

test('shuffle works in place and returns the same array', () => {
  const a = [1, 2, 3];
  assert.equal(BFD.shuffle(a), a);
});
