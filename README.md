# StudyPanda

A small desktop companion that sits in the corner of your screen and makes you learn something while you work. Every so often the panda pops up a card: a Mandarin word to review, a fun fact, or a quick exercise to get you out of your chair. You answer, it goes back to sleep.

I built it because I kept meaning to study Chinese "later." Putting the cards on top of whatever I'm doing turned dead minutes between tasks into reps.

![Chinese, fun fact and exercise cards](docs/screens.png)

## What it does

- **Mandarin flashcards:** all 138 HSK 1 words with pinyin, meaning and example sentences. Animated stroke order (Hanzi Writer) and a neural voice that reads the word aloud.
- **Spaced repetition:** reviews are scheduled with the SM-2 algorithm, so words you miss come back sooner and words you know fade out.
- **Fun facts** and **movement breaks** (push-ups, stretches, with a built-in timer) on their own timers.
- **Stays out of the way:** an always-on-top transparent window where only the panda and card catch clicks. Drag the panda anywhere. Lives in the system tray.

Default timing is a Chinese card every 25 minutes, a fact every hour and a movement break every 2 hours. All three are adjustable in onboarding.

## Stack

Electron, electron-vite, React, TypeScript, Tailwind, Framer Motion, Zustand, sql.js (SQLite in WebAssembly, stored locally), Hanzi Writer.

## Running it

```bash
npm install
npm run dev      # development
npm run build    # production build in out/
```

Everything is stored locally. No account, no server.
