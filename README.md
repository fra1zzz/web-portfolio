# FRA1Z — Danila Dometov

[English](https://fra1zzz.github.io/web-portfolio/) · [Русский](https://fra1zzz.github.io/web-portfolio/ru/)

Web design, development and selected fashion work. Choose a project from the full-screen showcase by thumbnail, arrow keys or swipe. Each project has a case study with desktop and mobile previews. The project brief prepares a Telegram or email draft locally. A muted film introduces the FRA1Z archive. The tech pack viewer supports swipe, arrow keys and zoom.

## Interactive projects

- [VETTA](work/vetta/) — two coupe models, paint and trim configurator, printable build sheets with permalinks.
- [FORNO](work/forno/) — pizzeria menu, recipe builder, pickup basket and simulated order tracking.
- [ATLAS](work/atlas/) — illustrated solar system with eight procedurally rendered planets and a scale comparison.
- [GLYPH](work/glyph/) — custom logo design, three print mockups, a local library and SVG or PNG export.

These independent concepts run in the browser. No real orders or payments are processed. Add `?lang=ru` to any project URL for Russian.

## Development

Use Node.js 22.13 or newer. Run `npm ci`, then `npm start` to preview the site on `http://127.0.0.1:8188/`. Edit the bilingual content in `scripts/build.mjs` and regenerate the twelve portfolio pages and sitemap with `npm run build`.

Run `npm test` and `npm run e2e` with Microsoft Edge installed. GitHub Pages serves the prebuilt files from the repository root.

Manrope is distributed under the [SIL Open Font License](assets/fonts/OFL.txt).
