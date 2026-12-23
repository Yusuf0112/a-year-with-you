# A Year With You

A six-page romantic New Year website, built with HTML, CSS and vanilla JavaScript. No build step.

## Pages

| File | Page |
|---|---|
| `index.html` | The Invitation |
| `memories.html` | Our Little Universe |
| `reasons.html` | Things I Never Want to Forget |
| `letter.html` | A Letter For You |
| `countdown.html` | One More Year With You |
| `next-chapter.html` | Our Next Chapter |

## Status

Phase 1 (structure) is done. Styling and features are not built yet, so missing CSS, JavaScript and media files are expected.

## Structure

- `css/`: `style.css`, `animations.css`, `responsive.css` (Phase 2)
- `js/`: `content.js`, `main.js` (Phase 3), `memories.js` (Phase 4), `letter.js` (Phase 6), `countdown.js` (Phase 7)
- `assets/`: `images/`, `music/`, `icons/`

## Media

Names are case-sensitive.

- `assets/images/hero.jpg`
- `assets/images/memory-01.jpg` to `memory-06.jpg`
- `assets/music/our-song.mp3`
- `assets/icons/favicon.svg` (Phase 3)

## Personalizing

From Phase 3, edit `js/content.js`. It fills every element marked `data-content`, using these keys:

`recipientName`, `senderName`, `invitationMessage`, `memories` (title, date, story), `reasons`, `letter` (date, paragraphs), `newYearMessage`, `wishes`, `closingMessage`

Until then, the HTML shows Indonesian placeholders. Text starting with `[Ganti:` or `[Nama` must be replaced. The other Indonesian sentences are suggested wording that you can change.

Photo descriptions (`alt` text) are in the HTML files.

## Publishing with GitHub Pages (Phase 11)

Repository **Settings > Pages**, deploy from the `main` branch, folder `/ (root)`.

A published site is public. `noindex` only asks search engines not to list it, and does not protect photos or letters.
