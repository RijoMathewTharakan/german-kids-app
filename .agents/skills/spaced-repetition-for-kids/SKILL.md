---
name: spaced-repetition-for-kids
description: Use when implementing review scheduling, "practice again" queues, daily review, mistake review, forgetting curves, or word-strength tracking for young learners in a language-learning app, including choosing between Leitner, SM-2, or FSRS.
---

# Spaced repetition for kids

## Overview
Words are remembered when reviewed just before they are forgotten. For children aged 9-14, a **Leitner box system** beats SM-2 or FSRS at the start: it is predictable, easy to explain to teachers, easy to debug, and needs no per-card tuning. Move to FSRS only after you have enough review logs to train it.

## Default scheduler (bundled, tested)
`scripts/leitner.py` implements 5 boxes with intervals 1, 2, 4, 7, 14 days.
- Correct: up one box.
- Wrong: down **two** boxes (minimum box 1). Dropping straight to box 1 punishes one slip too much and demotivates children.
- New word: box 1, due today.
- Queue: due items, most overdue first, weakest box first on ties, capped at 10 per session.

```
python3 scripts/leitner.py --box 3 --correct true --today 2026-10-17
-> {"box": 4, "due": "2026-10-24", "interval_days": 7}
python3 -m unittest discover -s scripts      # run the tests
```
Port the logic to the project's language and keep the same tests.

## Data model
One row per (learner, vocabulary item): `learner_id, vocab_id, box, due_date, last_seen, correct_streak, lapses`. Append every answer to a `review_log` (timestamp, exercise type, verdict, response time); logs let you upgrade the algorithm later without losing history.

## Session design for kids
- Cap review at 5-8 minutes; show a progress bar, not a count of 40 overdue words.
- Cap new words per day (6-8) and never pile new words on top of a large review backlog.
- If the backlog is big (after holidays), show a small "welcome back" set of the most important words rather than the whole pile; spread the rest over several days.
- Mix review into normal lessons ("practice words from earlier") so it never feels like a chore.
- Use different exercise types for the same word across reviews (recognition first, typing later).
- Treat `almost_capitalization` and `correct_variant` verdicts from `german-exercise-engine` as correct for scheduling.

## Choosing an algorithm
| Option | Use when |
|--------|----------|
| Leitner (default) | MVP, small team, classroom reporting needs clear "box" levels |
| SM-2 | you want per-word ease factors and have some review data |
| FSRS | thousands of learners, logged reviews, want the best retention per minute |

## Common mistakes
- Using the device's local date for scheduling across time zones; store due dates by the learner's timezone calendar day.
- Marking a hint-assisted answer as fully correct; treat it as "correct with hint" and promote no more than one box.
- Resetting everything on a single mistake.
- Letting the due queue grow unbounded without a cap.
