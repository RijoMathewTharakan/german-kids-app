# MES German Club

A browser based German learning app for school children. Students follow a short lesson path, learn vocabulary with optional pronunciation, practise with games and a mixed quiz, then revisit words through a small Leitner review queue.

## Run locally

```sh
npm install
npm run dev
```

Create a production build with `npm run build`.

## Student progress and privacy

Curriculum, XP, completed lessons, practice days and review cards are saved in the current browser's local storage. The app has no student accounts, advertising, analytics SDKs, public leaderboards or student-facing open chat. The teacher code only keeps the teacher view from accidental switching; it is not server-side account security.

## Lesson authoring

Teacher tools limit new lessons to 3–8 vocabulary items, require a short learning goal, and require each German noun to include its article and plural. Quiz questions link to vocabulary items. The lesson starters are local examples that teachers can preview before adding.

Project skills live in `.agents/skills/`. Read the matching skill before changing lesson content, exercise checking, review scheduling, gamification, AI features or child data. Never send student text or personal information to an external service.
