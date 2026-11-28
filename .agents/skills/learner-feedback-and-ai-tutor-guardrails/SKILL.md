---
name: learner-feedback-and-ai-tutor-guardrails
description: Use when adding LLM-generated hints, error explanations, example sentences, practice conversations, or content generation to a German learning app for children, including prompt design, level-capping the German, output validation, moderation, and evaluation of AI answers.
---

# AI tutor feedback and guardrails (children, German A1-A2)

## Overview
LLMs help with explanations and content drafting, but children need answers that are **short, correct, at their level, and safe**. Treat model output as untrusted until validated. Deterministic graders (see `german-exercise-engine`) decide right or wrong; the model only explains.

## Where to use an LLM (and where not)
| Use | Do not use |
|-----|-----------|
| One-sentence explanation of why an answer was wrong | Deciding whether an answer is correct |
| Hint that nudges without revealing | Open-ended chat with children by default |
| Draft example sentences and exercises for **teacher review** | Publishing generated content without human review |
| Simple rephrasing at a lower level | Collecting personal information from the child |

## Prompt template (feedback)
```
You are a friendly German tutor for a child aged {age}, level CEFR {level}.
Known vocabulary: {allowed_words or topic list}.
The child answered "{given}" for the task "{prompt}". The correct answer is "{expected}".
Error type (from the grader): {error_type}.
Write ONE short explanation in {explanation_language} (max 20 words), then one example
sentence in German using only simple words (max 8 words). Be kind. No jokes about mistakes.
Do not ask the child any questions about themselves.
```
Pass the grader's verdict and error type in; do not let the model re-judge correctness.

## Output validation (run before showing anything)
1. Length caps (explanation and example).
2. Language check: German example uses words from the allowed vocabulary or known frequent words; flag the rest for fallback.
3. Contains the expected answer correctly spelled where relevant.
4. Moderation pass (provider moderation endpoint or a small classifier) on every output, and on any child-typed text before it is sent to a model.
5. No URLs, no contact requests, no personal data, no emojis beyond a small approved set.
6. On any failure show a **pre-written fallback** explanation from the content data; never show an error to a child.

## Privacy rules for LLM calls
- Send only the exercise context, never names, school, location, class, or account ids.
- Use a provider and settings that do not train on your data, and record that choice.
- Log prompts/outputs with pseudonymous ids for quality review; apply a retention limit.
- If a conversation feature exists, keep it scripted or topic-restricted, disabled by default, and enabled only by the school/teacher with parental consent where required.

## Evaluation (do this before launch and after each prompt change)
Build a test set of 50-100 real learner mistakes (article errors, noun capitals, verb position, typos) with expected explanation properties. Check automatically: length, level, includes correct answer, passes moderation. Have a German teacher review a sample of 30 for correctness and tone. Track "explanation helped" thumbs and retries.

## Common mistakes
- Letting the model produce grammar rules that are subtly wrong (for example wrong article or case); keep a library of verified rule snippets and prefer them.
- Explanations pitched above A2 (long clauses, Konjunktiv).
- Sending the child's free text to a model without moderation.
- Treating model fluency as correctness; always verify generated German with a teacher or rules.

Safety, consent, and data retention rules are in `child-data-privacy-and-safety`.
