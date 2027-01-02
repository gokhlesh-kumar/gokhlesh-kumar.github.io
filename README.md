# Gokhlesh Kumar: portfolio

The personal site of Gokhlesh Kumar, a senior software engineer who builds real-time mobile apps in React Native.

**Live site:** https://gokhlesh-kumar.github.io/ · **Resume:** https://gokhlesh-kumar.github.io/resume

## What's on the page

- **Work:** a pencil draws the opening scene as you scroll, with the current years of experience printed on its side.
- **About and stack:** who I am, the numbers, and the tools I use.
- **Experience:** a 3D delivery road. The van stops at each role, and every stop has something to play with.
- **How I build:** engineering principles as pills you can throw around.
- **Contact:** common questions and ways to reach me.

On phones, a floating bar at the bottom holds the menu and the contact button.

## Built with

React 18, TypeScript, Vite 6, Tailwind CSS 4 and three.js. The scroll animations and the pill physics on the home page are written by hand, without an animation library.

## Run it locally

You need Node.js 20 or newer. The deploy uses Node.js 24.

```bash
npm install
npm run dev
```

Vite prints the local address, usually http://localhost:5173.

`npm run build` creates the production site in `dist/`, and `npm run typecheck` checks the TypeScript.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/app/home/content.ts` | Most of the text, numbers and links |
| `src/app/experience.ts` | Calculates the years of experience |
| `src/app/pluck/PluckApp.tsx` | The home page and its sections |
| `src/app/pluck/motion.ts` | Scroll animations |
| `src/app/pluck/trip/` | The Experience road |
| `src/app/pluck/how/` | The "How I build" pills |
| `src/app/pluck/dock/` | The floating bar on phones |
| `public/pluck/` | Pictures |

Earlier designs of the site are still in `src/app/home`, `src/app/town` and `src/app/components`. The home page also takes its content from `src/app/home/content.ts`, so keep that file.

## Reduced motion

The home page turns its animations off for visitors whose device asks for reduced motion. To see that version yourself, add `?motion=off` before the `#` in the address: https://gokhlesh-kumar.github.io/?motion=off

## Deployment

Every push to `development` builds the site and publishes it to GitHub Pages, using `.github/workflows/deploy.yml`.
