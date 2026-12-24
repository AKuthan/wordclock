#!/usr/bin/env node
'use strict';

const { timeToWords, dateToWords, parseTime } = require('./wordclock.js');

const HELP = `Usage: wordclock [HH:MM] [options]

Prints the time in plain English. Without a time, uses the current local time.

Options:
  -f, --fuzzy    round to the nearest five minutes ("about ten past three")
  -p, --period   add the part of the day ("... in the afternoon")
  -h, --help     show this help

Examples:
  wordclock              it's twenty-three minutes past nine
  wordclock 14:45        it's quarter to three
  wordclock 14:43 -f -p  it's about quarter to three in the afternoon
`;

function main(argv) {
  const options = { fuzzy: false, period: false };
  let timeArg = null;

  for (const arg of argv) {
    if (arg === '-h' || arg === '--help') {
      process.stdout.write(HELP);
      return 0;
    } else if (arg === '-f' || arg === '--fuzzy') {
      options.fuzzy = true;
    } else if (arg === '-p' || arg === '--period') {
      options.period = true;
    } else if (arg.startsWith('-')) {
      process.stderr.write(`Unknown option: ${arg}\n\n${HELP}`);
      return 1;
    } else if (timeArg === null) {
      timeArg = arg;
    } else {
      process.stderr.write(`Unexpected argument: ${arg}\n\n${HELP}`);
      return 1;
    }
  }

  let words;
  try {
    if (timeArg === null) {
      words = dateToWords(new Date(), options);
    } else {
      const { hours, minutes } = parseTime(timeArg);
      words = timeToWords(hours, minutes, options);
    }
  } catch (err) {
    process.stderr.write(`${err.message}\n`);
    return 1;
  }

  process.stdout.write(`it's ${words}\n`);
  return 0;
}

process.exitCode = main(process.argv.slice(2));
