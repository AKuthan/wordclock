# wordclock

Tell the time in plain English.

```
$ node cli.js 14:45
it's quarter to three
```

A tiny library, a command-line tool and a single-page web clock, in JavaScript
(with TypeScript types) and Python. Zero dependencies.

## Web clock

Open `index.html` in a browser. No build step and no server needed. It follows
your system's light or dark theme and has two toggles:

- **fuzzy** rounds to the nearest five minutes ("about ten past three")
- **part of day** adds "in the morning", "in the afternoon", "in the evening" or "at night"

## Command line

```
node cli.js              # current local time
node cli.js 9:23         # it's twenty-three minutes past nine
node cli.js 14:43 -f -p  # it's about quarter to three in the afternoon
node cli.js --help
```

## Library

```js
const { timeToWords, dateToWords, parseTime } = require('./wordclock.js');

timeToWords(3, 15);                    // "quarter past three"
timeToWords(12, 0);                    // "noon"
timeToWords(23, 58, { fuzzy: true });  // "about midnight"
timeToWords(19, 0, { period: true });  // "seven o'clock in the evening"
dateToWords(new Date());               // the current local time
parseTime('14:45');                    // { hours: 14, minutes: 45 }
```

In the browser, `<script src="wordclock.js"></script>` exposes the same
functions on a global `wordclock` object.

### How times are phrased

| Time  | Phrase                          |
| ----- | ------------------------------- |
| 00:00 | midnight                        |
| 12:00 | noon                            |
| 03:00 | three o'clock                   |
| 03:05 | five past three                 |
| 03:07 | seven minutes past three        |
| 03:15 | quarter past three              |
| 03:30 | half past three                 |
| 03:40 | twenty to four                  |
| 03:45 | quarter to four                 |
| 03:59 | one minute to four              |

## TypeScript

Type definitions ship in `wordclock.d.ts`, so editors and `tsc` pick them up
without extra setup:

```ts
import { timeToWords, WordclockOptions } from './wordclock';

const options: WordclockOptions = { fuzzy: true };
timeToWords(9, 23, options); // "about twenty-five past nine"
```

## Python

The same logic is available as a single-file Python module in `python/`,
with no dependencies beyond the standard library (Python 3.11+):

```python
from wordclock import time_to_words

time_to_words(3, 15)                # "quarter past three"
time_to_words(23, 58, fuzzy=True)   # "about midnight"
time_to_words(19, 0, period=True)   # "seven o'clock in the evening"
```

```
python python/wordclock.py 14:43 -f -p
```

## Tests

```
npm test
python -m unittest discover -s python
```

Both implementations are checked against the same cases in
`fixtures/cases.json`, so they cannot drift apart unnoticed. GitHub Actions
runs both suites and type-checks `wordclock.d.ts` on every push.

Requires Node.js 18 or newer.

## License

MIT
