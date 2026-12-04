# Codex Worklog & Handoff — Ek J Dori (`એક જ દોરી`)

> Purpose: Continuous step-by-step engineering log so any subsequent work (with Codex or another engineer) has complete visibility into every diagnosis, file edit, configuration choice, command run, and verification result.

---

## Baseline State Observed (2026-12-03 16:04 IST)

- **Kit & Media (`Ek-J-Dori-MERN-Kit/kankotri-kit/`):**
  - `node Ek-J-Dori-MERN-Kit/kankotri-kit/tools/check-kit.mjs` passed: 9 media files, 5 scheduled events, `film-lock.json`, bilingual tracks (`story.gu.vtt`, `story.en.vtt`, `chapters.en.vtt`).
  - Root `Ek-J-Dori-Portraits.mp4` SHA-256 (`991cc9e6070f44247232312b66180df5091e58bcbc23875b659e80e0d44276f2`) is identical to `kankotri-kit/assets/story.mp4`.
- **Backend (`server/`):**
  - `server/content.mjs`, `server/store.mjs`, `server/app.mjs`, `server/start.mjs`, and `scripts/local-mongo.mjs` already existed.
  - Local MongoDB 7.0.24 binary already cached at `.local/mongodb-bin/mongod-x64-win32-7.0.24.exe`. No system MongoDB Windows service was running.
- **Frontend (`client/`):**
  - Partial components existed: `client/copy.js`, `client/Film.jsx`, `client/film.css`, `client/Rsvp.jsx`, `client/Studio.jsx`.
  - Missing at baseline: `client/main.jsx` (referenced by `index.html`), main App/Invitation page & `client/styles.css`, `dist/` build output, `scripts/demo.mjs`, `scripts/admin.mjs`, `tests/*.test.mjs`, `tests/browser.mjs`, and `README.md`.

---

## Step 1 — Root-Cause Analysis of Live Preview & CORS Errors

Observed why live previewing failed and produced CORS / origin / framing errors:

1. **Missing CORS preflight (`OPTIONS`) and `Access-Control-*` headers in `server/app.mjs`:**
   - Any cross-origin or cross-port browser request (e.g., Vite `:5173`, Live Preview `:3000` / `:5500`, or `127.0.0.1` vs `localhost`) hitting `/api/...` with `Content-Type: application/json` sends an `OPTIONS` preflight, which fell through to the 404 JSON fallback without `Access-Control-Allow-*` headers.
2. **Overly narrow origin & Fetch-Metadata check in `server/app.mjs`:**
   - Line 24 rejected `Sec-Fetch-Site === 'cross-site'` unconditionally and only exempted `Sec-Fetch-Site === 'same-origin'` when `new URL(publicOrigin).hostname === 'localhost'`.
   - Opening `http://127.0.0.1:4000` when `PUBLIC_ORIGIN=http://localhost:4000` (or Vite on `127.0.0.1:5173` calling `localhost:4000`, or setting `PUBLIC_ORIGIN=http://127.0.0.1:4000`, or previewing behind a local proxy) failed with `403 { code: 'origin' }` or browser CORS blocking.
3. **`X-Frame-Options: DENY` blocking embedded IDE Live Preview iframes:**
   - Unconditional `X-Frame-Options: DENY` blocked rendering inside embedded IDE/editor preview panes during local HTTP development.
4. **Vite dev host binding & proxy gaps (`vite.config.mjs`):**
   - `server.host` was hardcoded to `'127.0.0.1'`, causing `http://localhost:5173` connections to fail where `localhost` resolves to `::1`.
5. **Non-JSON error handling & cookie credentials in `client/copy.js`:**
   - `api()` did not pass `credentials: 'include'` and called `await response.json()` directly without handling non-JSON error responses (e.g., proxy 502/504).
6. **Missing client entrypoint, invitation shell, styles, and demo runner:**
   - `index.html` pointed to `/client/main.jsx` (absent), `dist/` did not exist (causing `GET /w/ek-j-dori` on Express to return 503), and `scripts/demo.mjs` did not exist.

### Planned Actions for Preview Fix
- **Step 2:** Update `server/app.mjs`, `server/start.mjs`, `vite.config.mjs`, and `client/copy.js` to resolve CORS, preflight, loopback origin checks, framing in local dev, cookie credentials, and Vite localhost binding while keeping HTTPS production security intact.
- **Step 3:** Implement `client/main.jsx`, `client/App.jsx`, `client/styles.css`, and `scripts/demo.mjs` faithful to `kankotri-kit` contracts (`direction.md`, `tokens.css`, `mern-build.md`) so the live preview at `/w/ek-j-dori` and `/studio/ek-j-dori` runs cleanly.
- **Step 4:** Build `dist/`, start the live preview server, verify CORS + SSR + API + browser flows, and record exact verification output here before proceeding with user-requested changes.

## Verified handoff · 4 December 2026

The revised guest route is running at `http://localhost:4000/w/ek-j-dori`. The studio is at `http://localhost:4000/studio/ek-j-dori`. The README covers the one-command demo, external MongoDB, household imports, private invitation issuance and CSV exports.

The guest opening now pairs the supplied rooftop scene with a formal family invitation featuring both portraits, the couple’s names, muhurat, venue and RSVP. Phones open directly on the story. The family verse, parents, programme, mandap illustration and venue follow. The header keeps the language and reply controls available. Gujarati time labels use Gujarati numerals and time-of-day wording.

The production build completed. The initial JavaScript bundle was 81.06 kB gzip. The media verification passed for all nine assets. Eight database and API integration tests passed, including repeat import, private CSV retrieval, visibility, duplicate writes, concurrent edits, UTC conversion and outage handling.

Chrome 158 on Windows passed the guest and studio flows at simulated phone, tablet and desktop sizes. The checks observed zero MP4 requests before Play, real playback, pause, seek, language switching, replay, reduced-motion reading, offline retry, refresh and editing. Captures are in `proof/`. These were Chromium viewport checks on the desktop. Actual iOS and Android device behaviour and a public WhatsApp preview remain to be checked after hosting.

After restarting the local demo, both routes returned HTTP 200 with Open Graph image metadata. A loopback preview preflight returned HTTP 204 with the requested allowed origin. The local database retained the sample reply at revision 2 with Mehendi 2, Sangeet 3, ceremony 3 and lunch 2. The private preview enquiry export contained the fictional studio enquiry. Subsequent automated tests use isolated MongoDB instances by default.
