// The charts are SVG strings; a plain object with innerHTML stands in for the <svg> element.
const test = require('node:test');
const assert = require('node:assert/strict');
const { BFD } = require('./helpers');

const count = (s, tag) => (s.match(new RegExp(`<${tag}\\b`, 'g')) || []).length;

test('drawLineChart draws one line per series, with dashes where asked', () => {
  const svg = { innerHTML: '' };
  const up = Array.from({ length: 101 }, (_, t) => t);
  const flat = Array(101).fill(20);
  BFD.drawLineChart(svg, [[up, '#2f6fed'], [flat, '#e4572e', true]], { xmax: 100, xlabel: 'visitors', ylabel: 'regret' });
  assert.equal(count(svg.innerHTML, 'polyline'), 2);
  assert.equal(count(svg.innerHTML, 'polyline fill="none" stroke="#e4572e" stroke-width="2.5" stroke-linejoin="round" stroke-dasharray'), 1);
  assert.match(svg.innerHTML, />visitors</);
  assert.doesNotMatch(svg.innerHTML, /NaN/);
});

test('drawLineChart thins long series to a few hundred points', () => {
  const svg = { innerHTML: '' };
  const N = 100000;
  BFD.drawLineChart(svg, [[Float64Array.from({ length: N + 1 }, (_, t) => t), '#000']], { xmax: N, xlabel: 'x', ylabel: 'y' });
  const points = svg.innerHTML.match(/points="([^"]*)"/)[1].trim().split(' ');
  assert.ok(points.length <= 400, `${points.length} points`);
  assert.ok(points[points.length - 1].startsWith('706.0,'), 'last point sits at the right edge');
});

test('drawShareChart stacks one band per arm and labels the axis in percent', () => {
  const svg = { innerHTML: '' };
  const shares = [[0.5, 0.7, 0.9], [0.5, 0.3, 0.1]];
  BFD.drawShareChart(svg, shares, ['#2f6fed', '#f2a900'], { xmax: 1000, xlabel: 'visitors' });
  assert.equal(count(svg.innerHTML, 'polygon'), 2);
  assert.match(svg.innerHTML, />100%</);
  assert.doesNotMatch(svg.innerHTML, /NaN/);
});
