// Every page's inline script must parse, and every BFD helper a page uses must exist in shared.js.
// This catches a typo or a helper that was renamed in shared.js but not in a page.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { BFD } = require('./helpers');

const DIR = path.join(__dirname, '..', 'bandits-for-dummies');
const pages = fs.readdirSync(DIR).filter((f) => f.endsWith('.html'));

for (const page of pages) {
  const html = fs.readFileSync(path.join(DIR, page), 'utf8');
  const scripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);

  test(`${page}: inline scripts parse`, () => {
    scripts.forEach((code, i) => assert.doesNotThrow(() => new vm.Script(code, { filename: `${page} script ${i + 1}` })));
  });

  test(`${page}: every BFD helper it uses exists`, () => {
    const used = new Set();
    for (const code of scripts) {
      for (const m of code.matchAll(/\bBFD\.(\w+)/g)) used.add(m[1]);
      for (const m of code.matchAll(/const\s*\{([^}]*)\}\s*=\s*BFD\b/g))
        m[1].split(',').forEach((part) => used.add(part.split(':')[0].trim()));
    }
    for (const name of used) assert.equal(typeof BFD[name], 'function', `BFD.${name} is missing from shared.js`);
  });
}
