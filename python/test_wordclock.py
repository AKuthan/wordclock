import contextlib
import io
import json
import pathlib
import re
import unittest

import wordclock
from wordclock import number_to_words, parse_time, period_of, time_to_words

FIXTURES = pathlib.Path(__file__).resolve().parent.parent / "fixtures" / "cases.json"


class SharedFixtures(unittest.TestCase):
    """The JavaScript tests check these same cases (test/fixtures.test.js)."""

    def test_cases(self):
        cases = json.loads(FIXTURES.read_text(encoding="utf-8"))
        self.assertTrue(cases)
        for case in cases:
            with self.subTest(case=case):
                hours, minutes = parse_time(case["time"])
                actual = time_to_words(
                    hours,
                    minutes,
                    fuzzy=case.get("fuzzy", False),
                    period=case.get("period", False),
                )
                self.assertEqual(actual, case["expected"])


class TimeToWords(unittest.TestCase):
    def test_every_minute_of_the_day(self):
        clean = re.compile(r"^[a-z' -]+$")
        for h in range(24):
            for m in range(60):
                for fuzzy in (False, True):
                    words = time_to_words(h, m, fuzzy=fuzzy, period=True)
                    self.assertRegex(words, clean)
                    self.assertNotIn("zero", words)

    def test_invalid_input(self):
        for hours, minutes in ((24, 0), (-1, 0), (3, 60), ("3", 0), (3.0, 0), (True, 0)):
            with self.subTest(hours=hours, minutes=minutes):
                with self.assertRaises(ValueError):
                    time_to_words(hours, minutes)


class Helpers(unittest.TestCase):
    def test_number_to_words(self):
        self.assertEqual(number_to_words(0), "zero")
        self.assertEqual(number_to_words(13), "thirteen")
        self.assertEqual(number_to_words(20), "twenty")
        self.assertEqual(number_to_words(29), "twenty-nine")
        with self.assertRaises(ValueError):
            number_to_words(30)

    def test_period_of(self):
        self.assertEqual(period_of(4), "at night")
        self.assertEqual(period_of(5), "in the morning")
        self.assertEqual(period_of(12), "in the afternoon")
        self.assertEqual(period_of(17), "in the evening")
        self.assertEqual(period_of(21), "at night")

    def test_parse_time(self):
        self.assertEqual(parse_time("14:45"), (14, 45))
        self.assertEqual(parse_time(" 7:05 "), (7, 5))
        for bad in ("24:00", "12:60", "noon", "7:5"):
            with self.subTest(bad=bad):
                with self.assertRaises(ValueError):
                    parse_time(bad)


class Cli(unittest.TestCase):
    def run_cli(self, *args):
        out, err = io.StringIO(), io.StringIO()
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
            code = wordclock.main(list(args))
        return code, out.getvalue(), err.getvalue()

    def test_given_time(self):
        self.assertEqual(self.run_cli("14:45"), (0, "it's quarter to three\n", ""))

    def test_options(self):
        code, out, _ = self.run_cli("14:43", "-f", "-p")
        self.assertEqual(code, 0)
        self.assertEqual(out, "it's about quarter to three in the afternoon\n")

    def test_current_time(self):
        code, out, _ = self.run_cli()
        self.assertEqual(code, 0)
        self.assertRegex(out, r"^it's [a-z' -]+\n$")

    def test_bad_time(self):
        code, out, err = self.run_cli("25:00")
        self.assertEqual(code, 1)
        self.assertEqual(out, "")
        self.assertIn("hours must be an integer", err)


if __name__ == "__main__":
    unittest.main()
