/*
 * wordclock - tell the time in plain English.
 *
 * Works as a CommonJS module (Node) and as a classic <script> in the browser,
 * where it exposes a global `wordclock` object.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.wordclock = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var ONES = [
    'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight',
    'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen',
    'sixteen', 'seventeen', 'eighteen', 'nineteen',
  ];

  /** Spell out an integer from 0 to 29. */
  function numberToWords(n) {
    if (!Number.isInteger(n) || n < 0 || n > 29) {
      throw new RangeError('numberToWords supports integers 0-29, got ' + n);
    }
    if (n < 20) return ONES[n];
    return n === 20 ? 'twenty' : 'twenty-' + ONES[n - 20];
  }

  /** Name of an hour on a 12-hour dial (0 and 12 are both "twelve"). */
  function hourName(hour24) {
    var h = hour24 % 12;
    return ONES[h === 0 ? 12 : h];
  }

  /** "in the morning", "in the afternoon", "in the evening" or "at night". */
  function periodOf(hour24) {
    if (hour24 >= 5 && hour24 < 12) return 'in the morning';
    if (hour24 >= 12 && hour24 < 17) return 'in the afternoon';
    if (hour24 >= 17 && hour24 < 21) return 'in the evening';
    return 'at night';
  }

  function assertTime(hours, minutes) {
    if (!Number.isInteger(hours) || hours < 0 || hours > 23) {
      throw new RangeError('hours must be an integer 0-23, got ' + hours);
    }
    if (!Number.isInteger(minutes) || minutes < 0 || minutes > 59) {
      throw new RangeError('minutes must be an integer 0-59, got ' + minutes);
    }
  }

  /**
   * Parse "H:MM" or "HH:MM" (24-hour) into { hours, minutes }.
   * Throws on anything else.
   */
  function parseTime(text) {
    var match = /^(\d{1,2}):(\d{2})$/.exec(String(text).trim());
    if (!match) {
      throw new Error('Expected a time like "14:45", got "' + text + '"');
    }
    var hours = Number(match[1]);
    var minutes = Number(match[2]);
    assertTime(hours, minutes);
    return { hours: hours, minutes: minutes };
  }

  /**
   * Describe a time of day in words.
   *
   * @param {number} hours    0-23
   * @param {number} minutes  0-59
   * @param {object} [options]
   * @param {boolean} [options.fuzzy=false]   round to the nearest five minutes;
   *                                          prefixes "about" when it rounded
   * @param {boolean} [options.period=false]  append "in the morning" etc.
   * @returns {string} e.g. "quarter past three"
   */
  function timeToWords(hours, minutes, options) {
    assertTime(hours, minutes);
    var fuzzy = Boolean(options && options.fuzzy);
    var withPeriod = Boolean(options && options.period);

    var h = hours;
    var m = minutes;
    var approximate = false;

    if (fuzzy) {
      var rounded = Math.round(m / 5) * 5;
      approximate = rounded !== m;
      m = rounded;
      if (m === 60) {
        m = 0;
        h = (h + 1) % 24;
      }
    }

    var phrase;
    var exactNoonOrMidnight = false;

    if (m === 0) {
      if (h === 0) {
        phrase = 'midnight';
        exactNoonOrMidnight = true;
      } else if (h === 12) {
        phrase = 'noon';
        exactNoonOrMidnight = true;
      } else {
        phrase = hourName(h) + " o'clock";
      }
    } else if (m <= 30) {
      phrase = minutesPhrase(m) + ' past ' + hourName(h);
    } else {
      phrase = minutesPhrase(60 - m) + ' to ' + hourName(h + 1);
    }

    if (withPeriod && !exactNoonOrMidnight) {
      phrase += ' ' + periodOf(h);
    }
    return approximate ? 'about ' + phrase : phrase;
  }

  /** "quarter", "half", "ten", "one minute", "seven minutes" ... */
  function minutesPhrase(m) {
    if (m === 15) return 'quarter';
    if (m === 30) return 'half';
    if (m % 5 === 0) return numberToWords(m);
    return numberToWords(m) + (m === 1 ? ' minute' : ' minutes');
  }

  /** Describe a Date object (local time) in words. */
  function dateToWords(date, options) {
    return timeToWords(date.getHours(), date.getMinutes(), options);
  }

  return {
    timeToWords: timeToWords,
    dateToWords: dateToWords,
    parseTime: parseTime,
    numberToWords: numberToWords,
    periodOf: periodOf,
  };
});
