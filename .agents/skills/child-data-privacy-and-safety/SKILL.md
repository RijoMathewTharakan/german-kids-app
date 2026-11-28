---
name: child-data-privacy-and-safety
description: Use when building signup, accounts, parental consent, school or teacher accounts, analytics, notifications, chat or social features, data storage, or third-party SDKs in an app used by children under 18, or when asked about DPDP, GDPR, COPPA, or child data protection.
---

# Child data privacy and safety

> Engineering guidance, not legal advice. Laws and regulator guidance change; have a qualified lawyer confirm requirements for each market before launch.

## Overview
A learning app for grades 4-8 serves children roughly 9-14. Design for the strictest rule you will face, collect the minimum, and make the school or parent the accountable adult.

## Legal landscape to check (verify current text per market)
| Law | Relevant point for this product |
|-----|---------------------------------|
| India, DPDP Act 2023 | Children are under 18. Verifiable parental consent is required to process a child's data. Tracking, behavioural monitoring, and targeted advertising aimed at children are prohibited. |
| EU GDPR (including Germany) | Article 8: consent for information-society services needs parental authorisation below the national age (16 in Germany by default; some states set 13-16). Data minimisation, privacy by design, and a child-friendly privacy notice. |
| US COPPA | Applies under 13; verifiable parental consent; schools can consent on parents' behalf for strictly educational use. |

## Architecture rules
1. **Minimum data**: first name or nickname, grade, class code, progress. No photos, phone, precise location, or free-text profile fields.
2. **Account models**: (a) school-managed accounts created by teachers with class codes or school SSO; (b) parent-created accounts with a verified consent step. Do not allow open child self-signup without consent.
3. **Roles**: child, parent, teacher, school admin; enforce per-class access in every query (row-level security).
4. **No advertising, no third-party tracking SDKs, no behavioural profiling.** Use first-party, aggregated analytics; audit every SDK for data collection.
5. **Consent records**: store who consented, when, to what, and policy version; support withdrawal that triggers deletion.
6. **Data subject rights**: export and delete a learner's data on request (parent or school) within defined deadlines; implement as tested jobs.
7. **Retention**: delete inactive accounts after a defined period (for example 12 months); delete content/logs on schedule.
8. **Security basics**: encryption in transit and at rest, hashed passwords or passwordless class codes with rate limiting, least-privilege access, audit logs, breach response plan.
9. **Hosting/region**: document where data lives and which processors touch it; sign data processing agreements.

## Safety features
- No private messaging between children. If any social feature exists: class-scoped, pre-set phrases or moderated, teacher visibility, report button.
- Usernames auto-generated or from a safe word list (no real full names).
- Content moderation on any free text and on AI output (see `learner-feedback-and-ai-tutor-guardrails`).
- Screen-time friendly: soft session limits, no autoplay loops (see `kid-friendly-gamification`).
- Accessibility: readable fonts, contrast, captions or text for audio; works on low-end devices and slow networks.

## Launch checklist
- [ ] Data map (what, why, where, who, how long)
- [ ] Privacy notice written for children and a fuller one for parents/schools
- [ ] Consent flow tested for each market; withdrawal works
- [ ] Data protection impact assessment completed where required
- [ ] Teacher/school data agreement template ready
- [ ] No third-party tracker in network inspection of the built app
- [ ] Delete/export tested end to end
- [ ] Incident response contact and process documented

## Common mistakes
- Adding an analytics or crash SDK that quietly collects advertising identifiers.
- Storing children's real names in leaderboards or AI prompts.
- Using one global consent checkbox instead of recorded, purpose-specific consent.
- Assuming school consent covers non-educational uses (marketing, profiling).
