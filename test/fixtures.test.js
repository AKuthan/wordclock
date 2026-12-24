'use strict';

// The same fixtures are checked by the Python port (python/test_wordclock.py),
// which keeps the two implementations in agreement.

const test = require('node:test');
const assert = require('node:assert/strict');

const { timeToWords, parseTime } = require('../wordclock.js');
const cases = require('../fixtures/cases.json');

test('shared fixtures', () => {
  assert.ok(cases.length > 0);
  for (const c of cases) {
    const { hours, minutes } = parseTime(c.time);
    const actual = timeToWords(hours, minutes, { fuzzy: c.fuzzy, period: c.period });
    assert.equal(actual, c.expected, JSON.stringify(c));
  }
});
