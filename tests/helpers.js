// Test helpers: a seeded random number generator and a loader for shared.js.
// The pages use Math.random(), so the tests swap in a seeded generator. That makes every
// statistical check deterministic: same seed, same draws, same result on every run.
const path = require('node:path');

// mulberry32: a small, well-known 32-bit PRNG. Plenty for checking sampler averages.
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seed(s) {
  Math.random = mulberry32(s);
}

// Mean and variance of n draws from fn.
function moments(fn, n) {
  let sum = 0, sumSq = 0;
  for (let i = 0; i < n; i++) {
    const x = fn();
    sum += x;
    sumSq += x * x;
  }
  const mean = sum / n;
  return { mean, variance: sumSq / n - mean * mean };
}

const SHARED = path.join(__dirname, '..', 'bandits-for-dummies', 'shared.js');
const BFD = require(SHARED);

module.exports = { BFD, SHARED, seed, moments };
