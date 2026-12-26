# Blossom

Grammar practice activities for children, built with Next.js and Tailwind CSS.

```bash
npm run dev     # http://localhost:3000
npm run build   # also checks every activity file for mistakes
npm run lint
```

## Where things are

| Path | What it is |
|---|---|
| `src/content/activities/*.json` | One file per activity: its questions and its home-page card |
| `src/content/activities/index.ts` | The list of activities, in home-page order |
| `src/lib/activity.ts` | The shape of an activity file, and the checks run on it |
| `src/components/activity/` | The games (multiple choice, sentence builder) and their shared parts |
| `src/components/home/HomeScreen.tsx` | The home page |
| `src/app/globals.css` | Blossom's colours and animations as Tailwind theme values |

## Add an activity

1. Copy an existing JSON file in `src/content/activities/` and change its `id`, `title`, `card`, `instructions` and questions. Write `___` for the blank in a question.
2. In `src/content/activities/index.ts`, import the file and add it to `files` where its card should appear.

The activity then opens at `/activity/<id>` and has a card on the home page.
