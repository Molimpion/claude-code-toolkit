#!/usr/bin/env python3
import json, os, subprocess, sys, tempfile, unittest
from datetime import date, timedelta
from pathlib import Path

SR = Path(__file__).with_name("sr.py")
D0 = date(2026, 1, 1)


class T(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.day = 0

    def sr(self, *args, data=None, ok=True):
        env = {**os.environ, "SPACED_REPETITION_HOME": self.tmp.name, "SR_TODAY": str(D0 + timedelta(self.day))}
        p = subprocess.run([sys.executable, str(SR), *args], input=json.dumps(data), text=True, capture_output=True, env=env)
        self.assertEqual(p.returncode == 0, ok, p.stderr)
        return (p.stdout if args[0] == "list" else json.loads(p.stdout)) if ok else p.stderr

    def add(self, *titles, topic=None):
        return self.sr("add", data=[{"title": t, "topic": topic, "points": ["p"]} for t in titles])

    def rate(self, id, rating, q=None, ok=True):
        return self.sr("rate", data={"id": id, "question": q or f"q{self.day}", "answer": "a", "rating": rating}, ok=ok)

    def ids(self, *a):
        return [c["id"] for c in self.sr("next", *a)["cards"]]

    def test_dates_follow_fsrs(self):
        self.add("a", "b", "c", "d")
        first = [self.rate(i, r)["in_days"] for i, r in zip("abcd", ("again", "hard", "good", "easy"))]
        self.assertEqual(first, [1, 1, 2, 8])
        self.day = 2
        good = self.rate("c", "good")["in_days"]
        self.assertGreater(good, 2)
        self.day += good
        self.assertLess(self.rate("c", "again")["in_days"], good)

    def test_preview_matches_rating(self):
        self.add("a")
        for self.day, r in ((0, "good"), (2, "hard"), (9, "again")):
            days = self.sr("next", "a")["cards"][0]["days_if_rated"]
            self.assertEqual(self.rate("a", r)["in_days"], days[r])

    def test_duplicates_and_accents(self):
        self.assertEqual(self.add("Idempotência")["added"], ["idempotencia"])
        self.assertEqual(self.add("idempotencia")["already_exists"], ["idempotencia"])

    def test_session_is_two_whatever_the_status(self):
        self.add(*"abc")
        n = self.sr("next")
        self.assertEqual(([c["id"] for c in n["cards"]], n["left_after_this"]), (["a", "b"], 1))
        for i in "ab":
            self.rate(i, "good")
        self.assertEqual(self.ids(), ["c"])

    def test_due_cards_come_before_new(self):
        self.add("a")
        self.rate("a", "good")
        self.add("x", "y")
        self.day = 9
        n = self.sr("next")
        self.assertEqual(([c["id"] for c in n["cards"]], n["left_after_this"]), (["a", "x"], 1))

    def test_interleaves_topics(self):
        cards = {"a": {"topic": "x"}, "b": {"topic": "x"}, "c": {"topic": "y"}}
        code = "import json,sys; sys.path.insert(0, sys.argv[1]); import sr; print(json.dumps(sr.interleave('abc', json.loads(sys.argv[2]))))"
        py = Path.home() / ".cache/spaced-repetition/venv/bin/python"
        out = subprocess.run([str(py), "-c", code, str(SR.parent), json.dumps(cards)], text=True, capture_output=True, check=True).stdout
        self.assertEqual(json.loads(out), ["a", "c", "b"])

    def test_retry_is_safe_and_undo_restores(self):
        self.add("a")
        self.assertEqual(self.rate("a", "good"), self.rate("a", "good"))
        self.assertIn("undo", self.rate("a", "easy", ok=False))
        self.sr("undo")
        self.assertEqual(self.ids(), ["a"])
        self.assertEqual(self.rate("a", "easy")["in_days"], 8)

    def test_pause_learn_ready_remove(self):
        self.add("a")
        self.sr("pause", "a"); self.assertEqual(self.ids(), [])
        self.sr("resume", "a"); self.assertEqual(self.ids(), ["a"])
        self.sr("learn", "a"); self.assertEqual(self.sr("next", "a")["skipped"], ["a"])
        self.assertIn("a | a | learn", self.sr("list"))
        self.sr("ready", "a"); self.assertEqual(self.ids(), ["a"])
        self.sr("remove", "a"); self.assertIn("no card", self.sr("remove", "a", ok=False))

    def test_struggling(self):
        self.add("a")
        for self.day in range(3):
            r = self.rate("a", "again")
        self.assertTrue(r["struggling"])


if __name__ == "__main__":
    unittest.main()
