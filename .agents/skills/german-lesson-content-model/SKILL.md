---
name: german-lesson-content-model
description: Use when designing or changing the data model, database schema, JSON content format, or authoring rules for German lessons, units, vocabulary, or exercises for school children in grades 4-8 (ages 9-14, CEFR A1-A2), or when generating or validating lesson content for the learning platform.
---

# German lesson content model (grades 4-8)

## Overview
Content is the product. A clean, level-tagged schema lets every other part of the platform (exercise engine, review scheduler, AI hints) stay simple. Core rule: **a German noun is never stored without its article, plural and gender.** Children who learn "Hund" instead of "der Hund" keep making article errors for years.

## Hierarchy
`Course -> Unit (topic) -> Lesson (5-8 min) -> Exercise (10-15 per lesson)`. Keep lessons short: kids lose focus after about 8 minutes.

## Vocabulary item (store once, reuse in many exercises)
```json
{
  "id": "v_hund",
  "lemma": "Hund",
  "pos": "noun",
  "article": "der",
  "gender": "m",
  "plural": "Hunde",
  "translations": {"en": "dog", "ml": "നായ"},
  "cefr": "A1",
  "grade_band": "4-5",
  "topic": "animals",
  "examples": [{"de": "Der Hund ist groß.", "en": "The dog is big."}],
  "audio": "audio/de/hund.mp3",
  "image": "img/hund.webp"
}
```
Verbs also store the `infinitive`, the `present` forms (ich/du/er-sie-es/wir/ihr/sie), and `separable: true/false` with the prefix. Add a `translations` entry for every language your learners' home languages need.

## Age bands (authoring limits)
| Band | Grades | Sentence length | Content |
|------|--------|-----------------|---------|
| 4-5 | ages 9-11 | up to 6 words | concrete nouns, greetings, numbers, colours, family, animals, present tense `sein`/`haben`, simple regular verbs |
| 6-8 | ages 11-14 | up to 10 words | school, hobbies, daily routine, food, time, `Akkusativ`, modal verbs, separable verbs, `Perfekt` introduction (late A1 to A2) |

Align unit goals with the published CEFR descriptors for A1 and A2. The Goethe-Institut's "Fit in Deutsch 1/2" exams target ages 10-16 at these levels and are a good reference for scope; check the current exam specifications before copying topic lists.

## Authoring rules
1. Introduce at most 6-8 new words per lesson; recycle earlier words in every lesson.
2. Show nouns with article colour coding (der = blue, die = red, das = green) consistently across the whole app.
3. Use real names, school and home contexts kids recognise; avoid culturally narrow assumptions (festivals, foods) without context.
4. No frightening, romantic, or adult content; keep examples neutral and positive.
5. Each lesson has `objectives` (can-do statements, for example "Ich kann sagen, wie ich heiße.") so teachers can map to curriculum.
6. Content files are validated (schema + the checks below) in CI before they ship.

## Validation checks to implement
- Every noun has `article` in {der, die, das} and a `plural`.
- Every exercise references existing vocabulary ids.
- Example sentences contain only words at or below the item's CEFR level (or are flagged as "new").
- Audio and image paths exist; alt text present for accessibility.

## Common mistakes
- Storing translations inside exercises instead of vocabulary items (causes drift).
- Lowercasing nouns in data (German capitalises all nouns; keep the lemma exactly as spelled).
- Using ß/umlauts inconsistently; store NFC-normalised UTF-8 text.
- Mixing levels inside one lesson without labelling.

For exercise formats and answer checking, use `german-exercise-engine`. For review scheduling, use `spaced-repetition-for-kids`.
