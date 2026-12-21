# FRA1Z — Danila Dometov

[English](https://fra1zzz.github.io/web-portfolio/) · [Русский](https://fra1zzz.github.io/web-portfolio/ru/)

Web design, development and selected fashion work. Rotate the procedural 3D sculptures with a pointer, touch or the arrow keys. Press Home to reset the view. A muted film introduces the FRA1Z archive. The tech pack viewer supports swipe, arrow keys and zoom.

## Interactive projects

- [SOVA](work/sova/) — explore a cabin, plan a stay and manage a simulated reservation.
- [FORMA](work/forma/) — configure headphones, test stereo sound and try checkout.
- [Tempo](work/tempo/) — manage a local project board with drag and drop and filters.
- [Site Studio](work/atelier/) — design a homepage hero, preview it at two widths and export standalone HTML.

These are independent portfolio concepts. They do not process real orders, bookings or payments. Site Studio processes custom images locally. Add `?lang=ru` to any project URL for Russian.

## Development

Use Node.js 22.13 or newer. Run `npm ci`, then `npm start` to preview the site on `http://127.0.0.1:8188/`. Edit the bilingual content in `scripts/build.mjs` and regenerate both HTML files with `npm run build`.

Run `npm test` and `npm run e2e` with Microsoft Edge installed. GitHub Pages serves the prebuilt files from the repository root.

Manrope is distributed under the [SIL Open Font License](assets/fonts/OFL.txt).
