# Mastermind

A React, TypeScript, and Vite version of the classic code-breaking game.

## Run locally

```sh
npm install
npm run dev
```

## Play

Build a four-color guess from the palette and submit it to see the clues:

- Dark clues show a color in the correct position.
- Light clues show a color in the code but in a different position.

Crack the code in ten guesses. Colors may repeat.

Dark mode is enabled by default. Use the theme button in the header to switch to light mode.

## Build

```sh
npm run build
npm run preview
```

## Deploy to GitHub Pages

```sh
npm run deploy
```

This builds the app and publishes `dist` to the `gh-pages` branch. In the
repository's **Settings → Pages**, select **Deploy from a branch**, then choose
the `gh-pages` branch and `/ (root)` as the folder.
