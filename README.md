# FRA1Z — Danila Dometov

[English](https://fra1zzz.github.io/web-portfolio/) · [Русский](https://fra1zzz.github.io/web-portfolio/ru/)

Web design, development and selected fashion work. Drag the sculpture in the transparent monitor or rotate it with the arrow keys. The arrows below the monitor switch between four demos. Each project has a case study with desktop and mobile previews. The project brief prepares a Telegram or email draft locally. Press Home to reset the view. A muted film introduces the FRA1Z archive. The tech pack viewer supports swipe, arrow keys and zoom.

## Interactive projects

- [SOVA](work/sova/) — explore a cabin, plan a stay and manage a simulated reservation.
- [FORMA](work/forma/) — configure headphones, test stereo sound and try checkout.
- [Tempo](work/tempo/) — manage a local task board, project views, a calendar and team workloads.
- [Prism](work/prism/) — choose from six presets in the gallery and design a live background with three effects. Save a 4K PNG or standalone HTML.

These are independent portfolio concepts. They do not process real orders, bookings or payments. Prism renders backgrounds locally. Add `?lang=ru` to any project URL for Russian.

## Development

Use Node.js 22.13 or newer. Run `npm ci`, then `npm start` to preview the site on `http://127.0.0.1:8188/`. Edit the bilingual content in `scripts/build.mjs` and regenerate the twelve portfolio pages and sitemap with `npm run build`.

Run `npm test` and `npm run e2e` with Microsoft Edge installed. GitHub Pages serves the prebuilt files from the repository root.

Manrope is distributed under the [SIL Open Font License](assets/fonts/OFL.txt).
