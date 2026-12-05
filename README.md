# એક જ દોરી · A Single Thread

A Gujarati-first wedding invitation for the fictional Shah and Patel families of Surat. The invitation, studio case study and JSON API run on one Express origin. React renders the guest experience. MongoDB stores the reviewed wedding, household replies, sessions and studio enquiries.

## Share the frontend-only demo

The default `npm run build` produces a standalone `dist/` folder. On Vercel, import this repository from the root with the Vite preset. The guest route is `/w/ek-j-dori` and the studio route is `/studio/ek-j-dori`. Both pages include their public demo data. The film, portraits, captions, fonts and calendar files ship with the site. This edition hides the RSVP and enquiry forms. No database settings are required. If the dashboard has a previous rewrite to Render, remove that rule and publish the routing change.

## Open the database-backed demo

Use Node 22.12 or newer. Run these commands from this folder. Windows PowerShell users can use `npm.cmd` wherever `npm` appears.

```sh
npm ci
npm run check:kit
npm run demo
```

Open [the wedding invitation](http://localhost:4000/w/ek-j-dori) or [the studio case study](http://localhost:4000/studio/ek-j-dori). The demo command builds the client, starts MongoDB on loopback port 27029, seeds the example and starts Express on port 4000. The first run downloads MongoDB 7.0.24 into `.local/mongodb-bin`. Guest data survives restarts in `.local/demo-db`. Stop the demo with Ctrl+C. Allow the process to exit before restarting it.

Use a fictional name to try RSVP. One browser session represents one household for up to 30 days. Four of the five events collect headcounts. The Jaan arrival is on the programme and calendar. The demo uses 1 February 2027 to evaluate its example RSVP deadline. Real weddings use server time.

## Run with your own MongoDB

Copy `.env.example` to `.env` and set `MONGODB_URI`, `PUBLIC_ORIGIN` and `PORT`. Express binds to loopback by default. Set `HOST` explicitly when using a hosting service. Terminate HTTPS at the public host for live sessions. Set `CORS_ORIGINS` only for approved extra origins that require credentialed requests.

```sh
npm ci
npm run check:kit
npm run seed
npm run build
npm start
```

For frontend development, keep the API running on port 4000 and run `npm run dev` in a second terminal. Open the printed Vite URL with `/w/ek-j-dori`. The Express URL serves the public HTML metadata and static production bundle. Media comes from the nine allowlisted assets in the kit. Both supplied copies of the film have the same SHA-256. The server exposes one media URL.

## Host operations

While the one-command demo is running, use `--local` to select its database. Omit it for the URI configured in `.env`.

```sh
npm run seed -- --local
npm run households -- Ek-J-Dori-MERN-Kit/kankotri-kit/data/households.demo-private.json --local
npm run headcounts -- ek-j-dori --local
npm run enquiries -- preview --local
```

Seeding upserts the wedding by slug and preserves existing replies. Import the sample households only when you want to include them in pending household totals. Importing the same normalized list again preserves replies. Only attending households contribute people. The CSVs in `private/` include confirmed people plus attending, declining and pending household counts for each RSVP event. Enquiry exports require an explicit `preview` or `live` filter. CSV fields are escaped for spreadsheet import.

For a real wedding, use a separately reviewed seed and household JSON. Use the wedding field names in `data/wedding.demo.json` and the household shape in `data/households.demo-private.json`. Set event visibility to `public`, `household` for invited groups, or `private` for a family-only record kept off the guest site. Include every RSVP-eligible event in the relevant household's `allowedEventIds`. An optional meal choice has an `id` and bilingual `title`. Enabled choices collect allocations per attending event.

```sh
npm run seed -- private/reviewed-wedding.json
npm run households -- private/reviewed-households.json
npm run invite -- wedding-slug household-key
npm run headcounts -- wedding-slug
npm run enquiries -- live
```

The invite command creates a private link file for a live household. The fragment contains a random secret. The browser removes the fragment and exchanges it for an HttpOnly session cookie over HTTPS. MongoDB stores secret digests. The generic share button always uses the public invitation URL.

## Editing the invitation

- The approved demo content lives in `Ek-J-Dori-MERN-Kit/kankotri-kit/data/wedding.demo.json`. The kit also contains the family intake, editorial handoff, design brief and research sources.
- The end card fixes the names, 20 February 2027 at 11 AM, and Aangan Wadi, Surat. A different wedding needs reviewed media, aligned captions, transcript, share artwork and lock data. Update the media inventory and verify the new cut before issuance.
- The studio uses preview enquiries by default. For live capture, set `INQUIRY_MODE=live` on the configured server and assign someone to retrieve the private export. The application saves enquiries in MongoDB. Email and WhatsApp notifications require a separately configured delivery service.

## Verification

```sh
npm run build
npm run check:kit
npm test
npm run test:browser
```

The API and browser suites start isolated temporary MongoDB instances. The browser suite detects an installed Windows Chrome or Edge, macOS Chrome or Linux Chromium. Set `CHROME_PATH` to select another Chromium executable. Set `TEST_ORIGIN` only to exercise a running demo intentionally. This writes a labelled sample household reply and preview enquiry to that instance. Phone and desktop screenshots are saved in `proof/`.

Chrome checks cover 360, 390, 768, 844 landscape and 1440 pixel viewports, cold loading, actual playback, language switching while paused, seeking and replay, reduced-motion reading, offline form recovery, refresh and editing, keyboard focus, enlarged text and enquiry capture. API checks cover end-card consistency, UTC calendar output, public metadata, concurrency and retries, household scope, live deadlines, outage recovery, repeat import and CSV export.

Before sharing a real invitation, confirm names and Gujarati spellings, rites and muhurat, entrance pins, media and portfolio permissions, invited households, reply limits and a host who receives responses. After deployment, test the HTTPS invitation on actual guests’ phones, including WhatsApp link previews and calendar import.
