# MERN implementation plan
## Product boundaries
Build one deployable invitation and a studio case study. Use React + Vite, Node + Express, MongoDB + Mongoose, and TypeScript if the existing project supports it. Keep media as static files that can later use a CDN; MongoDB stores metadata, programme data and replies. Serve the built UI and API under one origin in production. Development may use Vite's proxy. A working local demo should need only Node, a local MongoDB service or an Atlas URI, and the documented scripts.

## 1 · Content and media
Make a private seed/importer for a reviewed wedding JSON. Validate unique IDs, locale keys, valid time zone/offsets, known venue and muhurat references, event order and start < end, consistent RSVP settings, and safe media paths. Upsert the wedding by unique slug. Re-running the seed preserves household replies and studio enquiries. Use the supplied demo values as a baseline. A separate private normalized household import supplies eligible private event IDs and maximum party sizes for live invitations. Do not serve raw household files or original intake briefs. Add an asset check against data/assets.json. Flag film-locked changes before release; require updated media or a family-approved new edit with freshly aligned tracks and social image.

Suggested layout: client/src/features/{invitation,story,programme,rsvp,studio}; client/public/media/ek-j-dori; server/src/{models,routes,services,scripts}; shared/contracts. Use existing repo conventions when they already work. Keep one copy of the published media and one authoritative wedding document. Do not import the whole seed, with private events, into the client bundle.

## 2 · Models and access
| Collection | Key fields | Invariant |
|---|---|---|
| Wedding | slug, mode, locales, couple, hosts, tradition, invitation, venues, events[], media, story, rsvp, public contact | unique slug; publish only a public projection; return private venues only to an authorized household |
| Household | weddingId, householdKey, allowedEventIds, maxParty, optional private inviteSecretHash, revision, reply, optional expiresAt | unique (weddingId, householdKey). One atomic document contains the current response for all its events |
| GuestSession | random session digest, weddingId, householdId, expiresAt | unique digest; check expiry server-side on each read/write; TTL handles cleanup |
| Inquiry | name, one contact method and value, city/date if offered, consentAt, demo or live, createdAt, requestKey | unique requestKey on retries; private to studio; keep demo submissions separate from real prospects |

Public route /w/:slug renders published public events. Family-only routes are scoped to household and wedding. For real family invitations, exchange a high-entropy token delivered in a URL fragment for an HttpOnly, SameSite session cookie over HTTPS. Remove the fragment from browser history. Share and Open Graph URLs always use the generic public route. In demo mode, a visitor can try a fictional household with a cap of four. Reloading the same browser reuses that session and its reply. Make its transient nature visible. Do not mint live household invitations from an anonymous request.

## 3 · HTTP surface
| Method and route | Contract |
|---|---|
| GET /w/:slug | Express serves escaped public OG tags, canonical URL, preview image, HTML root and the app. Include a short public date/venue fallback. |
| GET /api/weddings/:slug | Public-safe wedding and its allowed venues/events; optional valid session adds only authorized content. Responses containing private data must be private/no-store. |
| POST /api/weddings/:slug/demo-session | Demo only. Reuse valid session or create a sandbox household/session. Seed public allowed IDs. Never accept a client-made party cap. |
| POST /api/weddings/:slug/session | Live-only token exchange. Rate-limit, match a stored hash within the wedding, return a session cookie, keep token out of logs. |
| GET /api/weddings/:slug/rsvp | Authenticated current household response, eligible events, revision, cap and deadline status. |
| PUT /api/weddings/:slug/rsvp | Body: guestName, answers [{eventId, attending, partySize}], expectedRevision, requestId. Apply server-side checks; return canonical saved reply + new revision. |
| GET /api/weddings/:slug/events/:id/calendar.ics | Authorize event and associated venue; UTC DTSTART/DTEND from stored instant; stable UID, DTSTAMP, escaped strings, CRLF and line folding; text/calendar. |
| GET /studio/ek-j-dori | Public case study, demo entry and studio enquiry. Show actual scope and the example venue/identities as fictional. |
| POST /api/inquiries | Validate contact, consent, mode and bounded text; rate-limit and deduplicate a retry. In preview mode request fictional details and label the receipt “Demo enquiry recorded”. Live mode stores an actual enquiry with an explicit contact purpose. |

RSVP write: bind to the session's wedding and household. Only show events flagged for RSVP and allowed for that group. Require one response per eligible event in this simple version; decline = zero; attend = integer from one to household cap. Do not silently turn an unanswered event into a decline. Cap is per event, so the same family can attend multiple events. Render meal choices only when enabled. Validate a selected meal's counts against attendees if collecting allocations. On double-submit, replay the prior receipt for the same request ID and payload; a reused key with different payload is a conflict. Check the previous request first, then apply a single-document compare-and-set against revision. A stale tab gets 409 and the latest safe summary. A demo submission after the example date can use a clearly labelled, fixed preview clock. Live deadline checks always use server time.

Example request for one household with four eligible events:
```json
{"guestName":"Demo family","expectedRevision":0,"requestId":"eab1785a-fcc8-465b-9afb-eebf83e3a532","answers":[{"eventId":"mehendi","attending":true,"partySize":2},{"eventId":"sangeet","attending":true,"partySize":3},{"eventId":"hasta-melap","attending":true,"partySize":3},{"eventId":"meal","attending":false,"partySize":0}]}
```

## 4 · Host and studio operations
Provide documented local scripts for seed validation, seeding and private host export. Export each event's confirmed people, declining households, pending households, and total attending households. For pending counts include only invited households eligible for that event. Exclude demo replies from live counts. A private studio enquiry export should filter preview/live explicitly. Protect exported CSV cells beginning with spreadsheet formula characters. A host supplies a verified studio contact or obtains leads via the documented private export. Show a saved confirmation only after MongoDB acknowledges the write. A notification provider is optional; disclose what is configured.

## 5 · Implementation sequence
1. Inventory existing assets and app; record intended routes and structure. Scaffold only what is missing. Deliver milestone: one local command opens the seeded invitation.
2. Match the rooftop hero, poster-to-film transition and two languages on mobile. Deliver milestone: a guest on a slow connection can read date and programme without the video.
3. Complete public/private programme, venue states, calendar, family proof view via intake and bilingual form handling. Deliver milestone: public sharing exposes exactly the approved information.
4. Implement household replies, revision handling, host export and isolated demo/live modes. Deliver milestone: refresh, edit and concurrent submits preserve the correct headcount.
5. Implement studio case study, inquiry capture, WhatsApp share fallback and initial HTML metadata. Run acceptance.md, create a production build, provide run/seed/test/deploy commands and disclose features that require owner setup.

Deploy only when separately requested. For first deployment point PUBLIC_ORIGIN at the HTTPS host, configure MongoDB and cookie settings, use verified pins and run a genuine external share preview. Carry the public sample assets and fictitious names into the demo, and use a separate seed and slug for each client.
