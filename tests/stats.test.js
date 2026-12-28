// Checks the normal CDF and the two-proportion p-value against reference values
// computed with Python's math.erfc (exact to double precision).
const test = require('node:test');
const assert = require('node:assert/strict');
const { BFD } = require('./helpers');

const close = (actual, expected, tol, what) =>
  assert.ok(Math.abs(actual - expected) <= tol, `${what}: got ${actual}, expected ${expected}`);

test('normCdf matches reference values', () => {
  const ref = {
    0: 0.5,
    0.5: 0.6914624612740131,
    1: 0.8413447460685429,
    1.645: 0.9500150944608786,
    1.96: 0.9750021048517795,
    2.5758: 0.9949995762622214,
    3: 0.9986501019683699,
    '-1': 0.15865525393145707,
    '-1.96': 0.024997895148220435,
  };
  for (const [z, p] of Object.entries(ref)) close(BFD.normCdf(+z), p, 2e-7, `normCdf(${z})`);
});

test('normCdf is symmetric and runs from 0 to 1', () => {
  for (const z of [0.1, 0.7, 1.3, 2.2, 4]) close(BFD.normCdf(z) + BFD.normCdf(-z), 1, 1e-12, `symmetry at ${z}`);
  close(BFD.normCdf(-10), 0, 1e-12, 'far left tail');
  close(BFD.normCdf(10), 1, 1e-12, 'far right tail');
});

test('pValue matches a pooled two-proportion z-test', () => {
  close(BFD.pValue(1000, 100, 1000, 130), 0.03548845046647473, 1e-6, '10% vs 13%, 1,000 each');
  close(BFD.pValue(500, 60, 520, 61), 0.894244887978425, 1e-6, 'nearly equal rates');
  close(BFD.pValue(200, 20, 200, 40), 0.005101399646004991, 1e-6, '10% vs 20%, 200 each');
});

test('pValue does not depend on which group comes first', () => {
  assert.equal(BFD.pValue(1000, 100, 1000, 130), BFD.pValue(1000, 130, 1000, 100));
});

test('pValue is 1 when there is nothing to test', () => {
  assert.equal(BFD.pValue(0, 0, 100, 10), 1, 'an empty group');
  assert.equal(BFD.pValue(100, 0, 100, 0), 1, 'no successes anywhere');
  assert.equal(BFD.pValue(100, 100, 100, 100), 1, 'all successes');
  assert.equal(BFD.pValue(100, 30, 100, 30), 1, 'identical rates (never above 1)');
});

test('runInChunks visits every index once, reports progress between chunks, then finishes', async () => {
  const seen = [], progress = [];
  await new Promise((done) => BFD.runInChunks(10, 4, (i) => seen.push(i), (i) => progress.push(i), done));
  assert.deepEqual(seen, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.deepEqual(progress, [4, 8]);
});

test('runInChunks runs the first chunk straight away and the rest later', () => {
  const seen = [];
  BFD.runInChunks(6, 3, (i) => seen.push(i));
  assert.deepEqual(seen, [0, 1, 2]);
});

test('runInChunks with nothing to do just calls done', async () => {
  let calls = 0;
  await new Promise((done) => BFD.runInChunks(0, 5, () => calls++, null, done));
  assert.equal(calls, 0);
});
