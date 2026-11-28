import os
import sys
import unittest
from datetime import date

sys.path.insert(0, os.path.dirname(__file__))
from leitner import review, due_items  # noqa: E402

T = date(2026, 10, 17)


class Leitner(unittest.TestCase):
    def test_correct_moves_up(self):
        self.assertEqual(review(1, True, T), (2, date(2026, 10, 19)))
        self.assertEqual(review(3, True, T), (4, date(2026, 10, 24)))

    def test_box_cap(self):
        self.assertEqual(review(5, True, T), (5, date(2026, 10, 31)))

    def test_wrong_drops_two_not_to_one(self):
        self.assertEqual(review(5, False, T)[0], 3)
        self.assertEqual(review(2, False, T)[0], 1)
        self.assertEqual(review(1, False, T)[0], 1)

    def test_invalid_box(self):
        with self.assertRaises(ValueError):
            review(0, True, T)

    def test_due_queue_order_and_limit(self):
        items = [
            {"id": "a", "box": 3, "due": date(2026, 10, 15)},
            {"id": "b", "box": 1, "due": date(2026, 10, 15)},
            {"id": "c", "box": 2, "due": date(2026, 10, 17)},
            {"id": "d", "box": 1, "due": date(2026, 10, 20)},  # not due
        ]
        got = [i["id"] for i in due_items(items, T, limit=2)]
        self.assertEqual(got, ["b", "a"])


if __name__ == "__main__":
    unittest.main()
