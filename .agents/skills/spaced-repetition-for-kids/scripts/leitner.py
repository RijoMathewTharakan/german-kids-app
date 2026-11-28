#!/usr/bin/env python3
"""Leitner-style scheduler for short kids' review sessions.

Library use:
  from leitner import review, due_items
  box, due = review(box=2, correct=True, today=date(2026, 10, 17))

CLI:
  python3 leitner.py --box 3 --correct true --today 2026-10-17
  -> {"box": 4, "due": "2026-10-24", "interval_days": 7}

Design choices (see SKILL.md for the why):
  - 5 boxes; intervals in days: box1=1, box2=2, box3=4, box4=7, box5=14.
  - Correct: move up one box (max 5).
  - Wrong: drop two boxes (min 1), never straight to box 1 from a high box,
    so one slip does not erase weeks of progress for a child.
  - New items start in box 1 and are due today.
"""
import argparse
import json
from datetime import date, timedelta

INTERVALS = {1: 1, 2: 2, 3: 4, 4: 7, 5: 14}
MAX_BOX = 5


def review(box: int, correct: bool, today: date):
    if box not in INTERVALS:
        raise ValueError(f"box must be 1..{MAX_BOX}, got {box}")
    new_box = min(box + 1, MAX_BOX) if correct else max(box - 2, 1)
    return new_box, today + timedelta(days=INTERVALS[new_box])


def due_items(items, today: date, limit: int = 10):
    """items: iterable of dicts with 'id', 'box', 'due' (date). Returns up to `limit`
    due items, most overdue first, lowest box first on ties (weakest words first)."""
    due = [i for i in items if i["due"] <= today]
    due.sort(key=lambda i: (i["due"], i["box"]))
    return due[:limit]


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--box", type=int, required=True)
    p.add_argument("--correct", required=True, choices=["true", "false"])
    p.add_argument("--today", default=date.today().isoformat())
    a = p.parse_args()
    today = date.fromisoformat(a.today)
    box, due = review(a.box, a.correct == "true", today)
    print(json.dumps({"box": box, "due": due.isoformat(), "interval_days": INTERVALS[box]}))


if __name__ == "__main__":
    main()
