// Run with: node --test tests/
const test = require('node:test');
const assert = require('node:assert');
const C = require('../yen/convert.js');

test('parseYen strips symbols, commas and decimals', () => {
  assert.strictEqual(C.parseYen('¥3,800'), '3800');
  assert.strictEqual(C.parseYen('3800 yen'), '3800');
  assert.strictEqual(C.parseYen('1200.99'), '1200');
  assert.strictEqual(C.parseYen('007'), '7');
  assert.strictEqual(C.parseYen('abc'), '');
  assert.strictEqual(C.parseYen(null), '');
});

test('parseYen caps the length', () => {
  assert.strictEqual(C.parseYen('12345678901234').length, C.MAX_DIGITS);
});

test('press appends, deletes and clears', () => {
  assert.strictEqual(C.press('', '5'), '5');
  assert.strictEqual(C.press('5', '0'), '50');
  assert.strictEqual(C.press('', '0'), '0');
  assert.strictEqual(C.press('0', '0'), '0');
  assert.strictEqual(C.press('0', '7'), '7');
  assert.strictEqual(C.press('123', 'back'), '12');
  assert.strictEqual(C.press('', 'back'), '');
  assert.strictEqual(C.press('123', 'C'), '');
  assert.strictEqual(C.press('123', 'x'), '123');
});

test('press stops at the digit cap', () => {
  assert.strictEqual(C.press('9'.repeat(C.MAX_DIGITS), '1'), '9'.repeat(C.MAX_DIGITS));
});

test('toUsd and formatting', () => {
  assert.strictEqual(C.formatUsd(C.toUsd('3800', 0.0062551)), '$23.77');
  assert.strictEqual(C.formatUsd(C.toUsd('1000000', 0.0062551)), '$6,255.10');
  assert.strictEqual(C.toUsd('100', 0), null);
  assert.strictEqual(C.toUsd('100', NaN), null);
  assert.strictEqual(C.formatUsd(null), '$--');
  assert.strictEqual(C.formatYen('1234567'), '¥1,234,567');
});

test('readRate only accepts a positive USD rate', () => {
  assert.strictEqual(C.readRate({ rates: { USD: 0.0062551 } }), 0.0062551);
  assert.strictEqual(C.readRate({ rates: { USD: 0 } }), null);
  assert.strictEqual(C.readRate({ rates: { USD: '0.006' } }), null);
  assert.strictEqual(C.readRate({}), null);
  assert.strictEqual(C.readRate(null), null);
});

test('ageInDays', () => {
  const now = Date.parse('2026-12-05T12:00:00Z');
  assert.strictEqual(C.ageInDays('2026-12-01', now), 4);
  assert.strictEqual(C.ageInDays('nope', now), null);
});
