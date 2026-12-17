# Roshh — Portfolio, Live Watch & The Wall

A responsive creative portfolio for video editing, graphic design, and scriptwriting, inspired by the visual direction of awrs.me.

## Open the complete website locally

1. Install Node.js 24 or newer.
2. Extract this ZIP.
3. On Windows, double-click `START-WINDOWS.bat`. On other systems, open a terminal in this folder and run `npm start`.
4. Open http://localhost:3000 in your browser.

No dependency installation is required to run the local website. Keep the terminal window open. Press Ctrl+C to stop it.

The live analog watch shows Surat / India time. The Wall lets visitors write notes, draw with mouse or touch, choose paper and card colors, and pin their creations. Notes are saved in `data/wall.sqlite` and remain after restarting. Back up this file to preserve local notes. Local notes are separate from the hosted website's notes.

Opening `public/index.html` directly shows the portfolio and watch, but the Wall requires the server above to save and load notes. The WhatsApp buttons open a chat with +91 9313382143. The project brief prepares a WhatsApp message containing the client’s name, service, idea, budget, and target date; the client reviews it and taps Send. A download-copy option is also available. Email links open a draft to roshanrabadiya.c@gmail.com in the visitor’s email app. Fonts load from Google Fonts with system-font fallbacks.

## Editable files

- `public/index.html`: portfolio content and analog watch markup
- `public/style.css`: shared theme, layout and watch styling
- `public/app.js`: portfolio interactions
- `public/watch.js`: live analog/digital time and date
- `public/wall.html`, `public/wall.css`, `public/wall.js`: Wall interface and drawing tools
- `public/assets/film.webp`: original AI-generated concept artwork
- `worker/index.js`: hosted API with input validation, same-origin writes, and rate limiting
- `db/schema.ts`, `drizzle/`: hosted database schema and generated migrations
- `scripts/local-server.mjs`: local website and SQLite persistence

## Hosted version / source build

The existing hosted portfolio uses a Cloudflare-compatible Worker with a D1 database bound as `DB`. The source contains the build and migrations, but no credentials or visitor data. Run `npm ci` to install migration tooling, then `npm run build` to create `dist/server/index.js`. The build embeds the website assets. Apply the SQL files in `drizzle/` once, in order, when configuring another database. The hosting platform supplies the DB binding.

The hosted Wall follows the website's access settings. Names on notes are visitor-entered display names, not verified social profiles. The site does not implement Google or GitHub login. Every pin is visible to those who can access that wall. The API limits repeated submissions to five per minute and rejects invalid or excessively large notes and drawings.

## Content notes

The biography, education, experience durations, software, languages, and key project descriptions follow the supplied resume. Project covers remain explicitly labeled illustrations; finished project media has not been supplied. Add your finished work when ready. The WhatsApp number explicitly provided in chat takes precedence over the differing phone numbers in the resume. WhatsApp and email contact details are connected. The Wall begins empty; no messages or visitor identities from the reference site have been copied.

## Resume details used

- Roshan Rabadiya; video editor, graphic designer, and scriptwriting skills.
- Location: Surat, Gujarat (city-level only).
- Freelancing: video editor / graphic designer, 1.5 years.
- Reelcraft Media: video editor / graphic designer, 6 months.
- Samarpan Education Hub, Bardoli: admin work, 3 months.
- Sky Animation Institute: video editing / graphic designing, 2025.
- GSEB, Gandhinagar: SSC, 2023.
- Software: Adobe Premiere Pro, After Effects, Photoshop, Illustrator, Microsoft Office.
- Languages: English, Hindi, Gujarati.
- Interests: filmography, visual storytelling, cinematography.

Durations are reproduced separately without inventing employment dates or adding them into a total. The original resume is not bundled or published.


## Full work gallery
The Creative Work section includes an embedded Google Drive folder gallery and a direct link to the complete collection. The Drive folder must be shared as “Anyone with the link — Viewer” for visitors to see its contents.
