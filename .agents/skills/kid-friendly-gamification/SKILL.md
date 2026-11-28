---
name: kid-friendly-gamification
description: Use when designing or implementing XP, streaks, hearts or lives, badges, levels, daily goals, leaderboards, rewards, or notifications in a learning app used by children, or when reviewing engagement features for manipulative design.
---

# Kid-friendly gamification

## Overview
Gamification should reward **learning effort**, not time on screen, and must never exploit children's fear of loss. Use the motivational parts of Duolingo-style design (progress, goals, small wins) and leave out the manipulative parts.

## Recommended mechanics
| Mechanic | Design |
|----------|--------|
| XP | Points for completed lessons and correct first-try answers; bonus for reviewing old words |
| Daily goal | Child-chosen: 5, 10 or 15 minutes; small and achievable |
| Streak | Counts days with the goal met; **streak freeze** granted automatically each week; weekends optional so families are not pressured |
| Stars per lesson | 1-3 stars from accuracy; replay to improve |
| Badges | Skills ("Article Master", "50 words"), not behaviours like "logged in 30 days" |
| Class goals | Whole class works toward a shared target (for example 1000 words); teachers set it |
| Leaderboard | Optional, **class-only**, resets weekly; show "most improved" as well as top XP; no public global ranking of children |

## Hearts / lives
Avoid a hard "you ran out of lives, stop" gate. If you use lives, make mistakes cost nothing in practice mode, and let children earn lives back through review instead of waiting or paying.

## Rules (design guardrails)
1. No guilt messages ("Your owl is sad you left"), no countdown pressure, no fake scarcity.
2. No pay-to-continue, ads, or loot-box style rewards in a children's product.
3. Notifications: at most one reminder per day, off by default or parent-approved, never late evening (not after about 7 pm local), never shame-based.
4. Rewards are tied to accuracy and review, so children cannot farm XP by repeating easy items.
5. Respect the school day: let teachers pause streak and leaderboard features during exams or holidays.
6. Show progress in terms children understand: stars, words learned, levels.
7. Provide a calm "no pressure" mode (no timers, no streak, no leaderboard) for anxious learners and for classroom use.

## Data model sketch
`xp_events(learner_id, ts, amount, reason)`, `daily_progress(learner_id, date, minutes, goal_met)`, `streaks(learner_id, current, longest, freezes)`, `badges(learner_id, badge_id, earned_at)`. Compute leaderboards from `xp_events` by class and week; do not store derived totals as the only source of truth.

## Common mistakes
- Rewarding raw time spent, so kids leave the app open.
- Making streak loss painful enough to cause anxiety, or to push children to cheat.
- Comparing children publicly by accuracy (embarrasses slower learners).
- Time-zone bugs that break streaks at midnight; compute the day in the learner's local timezone.

Review features against `child-data-privacy-and-safety` before shipping anything social.
