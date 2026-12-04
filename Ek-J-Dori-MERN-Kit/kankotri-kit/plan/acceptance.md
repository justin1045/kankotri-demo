# Acceptance checks
Use seeded fixtures. Record which tests actually ran, on what browser/device, and what still needs real-device or live-host verification.

| Check | Passing behaviour |
|---|---|
| Film identity | Published source matches the reference asset digest. 31-second portrait film, rooftop title, two photo close-ups, mandap transition and complete end card with music. Captions and transcripts are the supplied edit's. |
| Cold link from WhatsApp | At 360 × 800 and 390 × 844, poster, names, date and both actions are readable. Network inspection shows zero MP4 bytes requested before Play. No forced account, sound or fullscreen. |
| Playback and reduced motion | Play, pause, seek, mute, replay, switch language, and skip to details. Subtitles do not stack by default. Reduced-motion users can read the complete story; returning from details does not unexpectedly play the film. |
| Art direction | Match teal/coral clothing, night marigolds, warm paper and one fine thread motif. No card grid above the fold, generic stock hotel imagery or competing gradients. Test 768px and 1440px widths plus landscape phones. |
| Language and assistive access | Gujarati vowel marks stay intact; switch language without resetting scroll or media time. Each control has a name, visible focus and comfortable target around 44px. Check keyboard-only, 200% zoom and screen-reader labels. |
| Correct programme | Five chronological public entries in Asia/Kolkata. Local dates are 19 and 20 February even on a device set to North America. 10:15 AM Jaan, 11:00 AM Hasta Melap, 12:30 PM lunch are distinct. |
| Venue and calendar | Mock venue shows city and demo note. No invented directions. With a verified venue fixture, directions open the intended entrance. Ceremony ICS starts at 20270220T053000Z and ends at 20270220T064500Z. Same event always has the same UID. |
| RSVP durability | Demo family attends Mehendi=2, Sangeet=3, ceremony=3, declines lunch=0. Refresh returns same values. Edit lunch to 2. Export reports 2, 3, 3, 2 by event; Jaan has no RSVP. A repeat submit cannot double-count. |
| Scope, errors and recovery | Fixture with family-only pithi and a unique home address is absent from anonymous JSON, initial HTML, OG and calendar routes. Allowed household can see it. Try an unknown event, over-cap reply, another wedding, stale revision, closed live deadline, offline retry and database outage. Each produces accurate feedback and preserves prior data. |
| Lead path | Demo footer leads to case study. A prospect sees what can be personalized. Preview enquiry does not promise human contact. Real mode requires contact consent and one working private retrieval path. |
| Sharing | Fetch raw HTML with JavaScript disabled: public title, URL, image and description present; clean canonical URL, no tokens, names of private guests or private venues. Web Share or copy fallback. Verify live WhatsApp preview separately after hosting. |
| Performance | Verify dimensions reserved before images load. Gate the film network request; lazy-load below-fold media, honour brief cache rules. Aim for initial JS ≤200 kB gzip and hero poster ≤180 kB. Run mobile lab checks; for real traffic monitor p75 LCP ≤2.5s, INP ≤200ms and CLS ≤0.1 separately. |
| Handoff | Fresh install, seed twice, build and documented local run. Second seed preserves replies. Return route URLs, configured services, real tests run and external checks still pending. |

**Minimum demo route proof:** one phone screenshot of the initial hero and programme, one recording or verified playback check, one persisted RSVP edited after refresh, and one retrieved preview enquiry. If the environment lacks a browser, database or public URL, report the exact missing check. Preserve user data and existing media while testing.
