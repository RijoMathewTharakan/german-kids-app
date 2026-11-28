---
name: german-exercise-engine
description: Use when building or changing exercise types, answer checking, grading, hints, or feedback messages for German practice (multiple choice, matching, word order, gap fill, article drill, listening, typing), or when typed German answers with umlauts, ß, capitalisation, or typos are marked wrongly.
---

# German exercise engine

## Overview
An exercise is data (`type`, `prompt`, `answer(s)`, `vocab_ids`) plus a grader. Keep graders pure functions: `(exercise, response) -> {verdict, feedback}`. That makes them easy to test and reuse on web, mobile, and offline.

## Exercise types to support first
| Type | Best for | Grader notes |
|------|----------|--------------|
| `multiple_choice` | recognition, new words | compare option ids; shuffle options per attempt |
| `match_pairs` | vocabulary, article-noun | all pairs must match; partial credit per pair |
| `article_drill` | der/die/das | 3 big buttons; most valuable single exercise for German |
| `word_order` | sentence building | compare token list; also accept valid alternative orders (list them) |
| `gap_fill` | verb forms, cases | accept a list of answers; use the text checker |
| `type_translation` | recall | text checker with accepted alternatives |
| `listening_pick` | audio recognition | audio plays on tap; never autoplay |

## Text answers: use the bundled checker
Run `python3 scripts/check_answer.py "<expected>" "<given>" [--accept "<alt>"]` for a reference implementation, and port the logic to the project's language. It returns:
- `correct`, `correct_variant` (ae/oe/ue/ss typed instead of ä/ö/ü/ß): accept both; praise.
- `almost_capitalization`: show "Nomen schreibt man groß." Do **not** count a life lost.
- `almost_typo` (one-letter slip, word of 5+ letters): gentle retry once.
- `wrong`: show the correct answer.

Tests live in `scripts/test_check_answer.py`; run `python3 -m unittest discover -s scripts` and extend the cases whenever a real learner answer is mis-graded. Pitfall already fixed: `casefold()` maps `ß` to `ss`, so use `lower()` when comparing case alone.

## Feedback principles for kids
1. Praise first, correction second; short sentences at the learner's level.
2. Always show the correct answer after a wrong attempt; never leave the child stuck.
3. Explain the rule in one line for the commonest errors (article, noun capital, verb position, word order after time words).
4. Offer a hint button before the answer is revealed; hints cost nothing.
5. Accept answers with or without final punctuation; ignore extra spaces.
6. Support on-screen keys for ä ö ü ß so children on simple keyboards are not blocked.

## Session structure
10-15 exercises, easy to hard, mixing at least three types. Put recognition exercises (multiple choice, match) before production exercises (typing). End with a short summary: stars earned, words learned.

## Common mistakes
- Grading `der Hund` vs `Hund` as equal; articles matter, decide per exercise whether the article is required.
- Rejecting valid alternatives (`Ich heiße Sam` vs `Mein Name ist Sam`) because only one was listed.
- Penalising capitalisation or umlaut fallbacks as harshly as a wrong word.
- Shuffling options but not remembering the order, which breaks "review my mistakes".

Pair with `german-lesson-content-model` (data) and `kid-friendly-gamification` (rewards for correct work).
