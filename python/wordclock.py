"""wordclock - tell the time in plain English.

Python port of wordclock.js. Both implementations are tested against the
same fixtures in ``fixtures/cases.json``.

    >>> time_to_words(3, 15)
    'quarter past three'
    >>> time_to_words(23, 58, fuzzy=True)
    'about midnight'
"""

from __future__ import annotations

import argparse
import datetime
import re
import sys

__all__ = ["time_to_words", "parse_time", "number_to_words", "period_of"]

_ONES = [
    "zero", "one", "two", "three", "four", "five", "six", "seven", "eight",
    "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen",
    "sixteen", "seventeen", "eighteen", "nineteen",
]

_TIME_RE = re.compile(r"^(\d{1,2}):(\d{2})$")


def number_to_words(n: int) -> str:
    """Spell out an integer from 0 to 29."""
    if isinstance(n, bool) or not isinstance(n, int) or not 0 <= n <= 29:
        raise ValueError(f"number_to_words supports integers 0-29, got {n!r}")
    if n < 20:
        return _ONES[n]
    return "twenty" if n == 20 else f"twenty-{_ONES[n - 20]}"


def period_of(hour24: int) -> str:
    """Return "in the morning", "in the afternoon", "in the evening" or "at night"."""
    if 5 <= hour24 < 12:
        return "in the morning"
    if 12 <= hour24 < 17:
        return "in the afternoon"
    if 17 <= hour24 < 21:
        return "in the evening"
    return "at night"


def parse_time(text: str) -> tuple[int, int]:
    """Parse "H:MM" or "HH:MM" (24-hour clock) into ``(hours, minutes)``."""
    match = _TIME_RE.match(str(text).strip())
    if not match:
        raise ValueError(f'Expected a time like "14:45", got "{text}"')
    hours, minutes = int(match.group(1)), int(match.group(2))
    _check_time(hours, minutes)
    return hours, minutes


def time_to_words(hours: int, minutes: int, *, fuzzy: bool = False, period: bool = False) -> str:
    """Describe a time of day in words.

    ``fuzzy`` rounds to the nearest five minutes and prefixes "about" when it
    rounded. ``period`` appends the part of the day.
    """
    _check_time(hours, minutes)
    h, m = hours, minutes
    approximate = False

    if fuzzy:
        rounded = (m + 2) // 5 * 5
        approximate = rounded != m
        m = rounded
        if m == 60:
            m = 0
            h = (h + 1) % 24

    exact_noon_or_midnight = m == 0 and h in (0, 12)
    if m == 0:
        if h == 0:
            phrase = "midnight"
        elif h == 12:
            phrase = "noon"
        else:
            phrase = f"{_hour_name(h)} o'clock"
    elif m <= 30:
        phrase = f"{_minutes_phrase(m)} past {_hour_name(h)}"
    else:
        phrase = f"{_minutes_phrase(60 - m)} to {_hour_name(h + 1)}"

    if period and not exact_noon_or_midnight:
        phrase += " " + period_of(h)
    return "about " + phrase if approximate else phrase


def _check_time(hours: int, minutes: int) -> None:
    for name, value, top in (("hours", hours, 23), ("minutes", minutes, 59)):
        if isinstance(value, bool) or not isinstance(value, int) or not 0 <= value <= top:
            raise ValueError(f"{name} must be an integer 0-{top}, got {value!r}")


def _hour_name(hour24: int) -> str:
    return _ONES[hour24 % 12 or 12]


def _minutes_phrase(m: int) -> str:
    if m == 15:
        return "quarter"
    if m == 30:
        return "half"
    if m % 5 == 0:
        return number_to_words(m)
    return f"{number_to_words(m)} {'minute' if m == 1 else 'minutes'}"


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        prog="wordclock",
        description="Print the time in plain English. "
        "Without a time, uses the current local time.",
    )
    parser.add_argument("time", nargs="?", metavar="HH:MM")
    parser.add_argument("-f", "--fuzzy", action="store_true",
                        help="round to the nearest five minutes")
    parser.add_argument("-p", "--period", action="store_true",
                        help="add the part of the day")
    args = parser.parse_args(argv)

    try:
        if args.time is None:
            now = datetime.datetime.now()
            hours, minutes = now.hour, now.minute
        else:
            hours, minutes = parse_time(args.time)
    except ValueError as err:
        print(err, file=sys.stderr)
        return 1

    print("it's " + time_to_words(hours, minutes, fuzzy=args.fuzzy, period=args.period))
    return 0


if __name__ == "__main__":
    sys.exit(main())
