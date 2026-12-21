# Somewhere in December

Apoorva Puranik's interactive portfolio. Scroll from the sky to a mountain lake, explore four illustrated case studies, or choose **Stay Here** to watch the scenery.

React and TypeScript handle the interface. A 2D canvas draws the landscape and animals with ASCII characters. Twelve landscapes follow the visitor's local month, and the lighting changes with the time of day.

## Run locally

Use Node.js 22.12+ and npm. From the project root, run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Choose **Enter silently** to explore without audio files.

## Explore

- Scroll or select **Next**. On phones, open **Menu** for portfolio links.
- Choose **Scene** to preview a month, weather and time of day. **Local time** follows your clock. **Reset to automatic** also restores the local month and seasonal weather.
- Select skills for real examples. Scroll, swipe horizontally over a project or use the arrows to change projects. Share a case study with its URL, such as `#work/aura`. Escape closes a study or leaves scenic mode.
- Tap the lake for ripples or a pine to shake its branches. With the canvas focused, use **R** for ripples, **S** for branches, or **Enter** for About.
- Stroke the cat, tap three times to wake her, or select **Feed**.
- Enable reduced motion in your system settings to stop continuous animation.

## Optional instrumental radio

Place instrumental MP3s in [public/music](public/music/) using the [exact filenames](src/music/README.md). Restart Vite after adding or removing tracks. The radio chooses an available opening track by local month and hour and starts at 10% volume.

Git ignores local recordings and keeps `public/music/.gitkeep` so the directory exists on a fresh clone. For a remote build, supply the MP3s separately **before** running `npm run build`. Vite inventories the files at startup and copies everything in `public/` to the published site. Only include files intended for public distribution.

## Check and deploy

```sh
npm run lint
npm run build
npx vite preview
```

The build runs TypeScript checks and creates the static site in `dist/`. Preview it locally, then publish `dist/` to a static host. For a Git-based deployment, use `npm run build` as the build command and `dist` as the output directory.

## Editing guide

| Change | Files |
| --- | --- |
| Profile, projects, skills and contact details | [content.ts](src/content.ts) |
| Navigation, portfolio and responsive layout | [main.tsx](src/main.tsx), [Portfolio.tsx](src/Portfolio.tsx), [style.css](src/style.css), [journey.css](src/journey.css) |
| Camera and rendering | [journey.ts](src/journey.ts), [Winter.tsx](src/Winter.tsx), [landscape.ts](src/landscape.ts) |
| Terrain, weather and lighting | [places.ts](src/places.ts), [seasons.ts](src/seasons.ts), [lighting.ts](src/lighting.ts) |
| Animal artwork | [tabby.ts](src/tabby.ts), [deer.ts](src/deer.ts) |
| Player, track schedule and colors | [Radio.tsx](src/Radio.tsx), [tracks.ts](src/tracks.ts) |

See the [implementation plan](IMPLEMENTATION_PLAN.md) and [completion tracker](COMPLETION_STATUS.md) for project history.
