'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync, spawnSync } = require('node:child_process');
const path = require('node:path');

const {
  timeToWords,
  dateToWords,
  parseTime,
  numberToWords,
  periodOf,
} = require('../wordclock.js');

test('exact hours', () => {
  assert.equal(timeToWords(3, 0), "three o'clock");
  assert.equal(timeToWords(15, 0), "three o'clock");
  assert.equal(timeToWords(0, 0), 'midnight');
  assert.equal(timeToWords(12, 0), 'noon');
});

test('quarters and half', () => {
  assert.equal(timeToWords(3, 15), 'quarter past three');
  assert.equal(timeToWords(3, 30), 'half past three');
  assert.equal(timeToWords(3, 45), 'quarter to four');
});

test('multiples of five omit "minutes"', () => {
  assert.equal(timeToWords(9, 5), 'five past nine');
  assert.equal(timeToWords(9, 25), 'twenty-five past nine');
  assert.equal(timeToWords(9, 40), 'twenty to ten');
  assert.equal(timeToWords(9, 55), 'five to ten');
});

test('other minutes are spelled with "minute(s)"', () => {
  assert.equal(timeToWords(9, 1), 'one minute past nine');
  assert.equal(timeToWords(9, 23), 'twenty-three minutes past nine');
  assert.equal(timeToWords(9, 59), 'one minute to ten');
  assert.equal(timeToWords(9, 31), 'twenty-nine minutes to ten');
});

test('hour wraps around the dial', () => {
  assert.equal(timeToWords(0, 10), 'ten past twelve');
  assert.equal(timeToWords(12, 50), 'ten to one');
  assert.equal(timeToWords(23, 50), 'ten to twelve');
  assert.equal(timeToWords(11, 45), 'quarter to twelve');
});

test('fuzzy rounds to the nearest five minutes', () => {
  assert.equal(timeToWords(3, 12, { fuzzy: true }), 'about ten past three');
  assert.equal(timeToWords(3, 13, { fuzzy: true }), 'about quarter past three');
  assert.equal(timeToWords(3, 15, { fuzzy: true }), 'quarter past three');
  assert.equal(timeToWords(3, 58, { fuzzy: true }), "about four o'clock");
  assert.equal(timeToWords(23, 58, { fuzzy: true }), 'about midnight');
  assert.equal(timeToWords(11, 58, { fuzzy: true }), 'about noon');
  assert.equal(timeToWords(3, 2, { fuzzy: true }), "about three o'clock");
});

test('period of day', () => {
  assert.equal(timeToWords(9, 15, { period: true }), 'quarter past nine in the morning');
  assert.equal(timeToWords(14, 45, { period: true }), 'quarter to three in the afternoon');
  assert.equal(timeToWords(19, 0, { period: true }), "seven o'clock in the evening");
  assert.equal(timeToWords(23, 30, { period: true }), 'half past eleven at night');
  assert.equal(timeToWords(12, 0, { period: true }), 'noon');
  assert.equal(timeToWords(0, 0, { period: true }), 'midnight');
  assert.equal(periodOf(4), 'at night');
  assert.equal(periodOf(5), 'in the morning');
});

test('every minute of the day produces a clean phrase', () => {
  for (let h = 0; h < 24; h++) {
    for (let m = 0; m < 60; m++) {
      for (const fuzzy of [false, true]) {
        const words = timeToWords(h, m, { fuzzy, period: true });
        assert.match(words, /^[a-z' -]+$/, `${h}:${m} -> ${words}`);
        assert.doesNotMatch(words, /undefined|zero/, `${h}:${m} -> ${words}`);
      }
    }
  }
});

test('dateToWords uses local hours and minutes', () => {
  assert.equal(dateToWords(new Date(2026, 11, 24, 16, 20)), 'twenty past four');
});

test('numberToWords', () => {
  assert.equal(numberToWords(0), 'zero');
  assert.equal(numberToWords(13), 'thirteen');
  assert.equal(numberToWords(20), 'twenty');
  assert.equal(numberToWords(29), 'twenty-nine');
  assert.throws(() => numberToWords(30), RangeError);
  assert.throws(() => numberToWords(1.5), RangeError);
});

test('parseTime', () => {
  assert.deepEqual(parseTime('14:45'), { hours: 14, minutes: 45 });
  assert.deepEqual(parseTime(' 7:05 '), { hours: 7, minutes: 5 });
  assert.throws(() => parseTime('24:00'), RangeError);
  assert.throws(() => parseTime('12:60'), RangeError);
  assert.throws(() => parseTime('noon'), /Expected a time/);
  assert.throws(() => parseTime('7:5'), /Expected a time/);
});

test('invalid input is rejected', () => {
  assert.throws(() => timeToWords(24, 0), RangeError);
  assert.throws(() => timeToWords(-1, 0), RangeError);
  assert.throws(() => timeToWords(3, 60), RangeError);
  assert.throws(() => timeToWords('3', 0), RangeError);
});

test('cli', () => {
  const cli = path.join(__dirname, '..', 'cli.js');
  const run = (...args) => execFileSync(process.execPath, [cli, ...args], { encoding: 'utf8' });

  assert.equal(run('14:45'), "it's quarter to three\n");
  assert.equal(run('14:43', '-f', '-p'), "it's about quarter to three in the afternoon\n");
  assert.match(run(), /^it's [a-z' -]+\n$/);
  assert.match(run('--help'), /^Usage: wordclock/);

  const bad = spawnSync(process.execPath, [cli, '25:00'], { encoding: 'utf8' });
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /hours must be an integer/);

  const unknown = spawnSync(process.execPath, [cli, '--nope'], { encoding: 'utf8' });
  assert.equal(unknown.status, 1);
  assert.match(unknown.stderr, /Unknown option/);
});
