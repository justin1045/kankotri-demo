# Creative direction · a memory the guest can enter

The first image is a sunset over Surat. The guest sees two small kites, the couple's names, the city, the date and two actions. The warm rooftop and the way Meera and Aarav look toward each other carry the design. Use the supplied artwork throughout.

## Compose the first phone screen
At 390 × 844, put a compact language control and the family names in a 48–56px header. Below, use the clean rooftop poster edge to edge within a portrait window. Put the title “એક જ દોરી”, couple and date against the shaded lower part of the poster. Put “અમારી વાત જુઓ” and “લગ્નની વિગતો” below the title. Keep both reachable at 360px and with larger text. On short screens allow natural scrolling; never crop the playable film to fit the hero. Hide preview labels when the film plays. The native player displays the entire 9:16 frame, including the burned-in end card.

Use dark ink on warm paper for the programme, deep teal for the primary button and light gold on ink for a small date. Use the values in tokens.css. Gujarati display font: Noto Serif Gujarati; body: Noto Sans Gujarati. Bundle the needed Gujarati and Latin subsets from licensed packages when available, with their licence notices. Use Nirmala UI and platform fallbacks. Check top and bottom vowel marks at 200% zoom. For English use Georgia for the couple and system sans for timings. Use normal letter spacing in Gujarati.

## Story choreography
| Film time | Existing action | Website response |
|---|---|---|
| Before play | Still rooftop, quiet street and two kites | One visible play control. A small firki motif may rotate once on tap. Always provide an ordinary play button. |
| 0–8 s | Kites cross above the two homes | Keep the frame unobstructed. A slim four-part chapter strip below the player shows progress. |
| 8–16.65 s | Meera calls out. Aarav answers from the other terrace. | Faces and on-film dialogue take precedence. An optional transcript below uses the selected language. |
| 16.65–21.9 s | Curved string becomes the garland above the mandap | Let the existing cut carry the transition. Reuse that curve once as the divider into the family invitation. |
| 21.9–31 s | Names, date and venue appear | On actual playback end, keep the final frame and reveal a nearby “View celebrations” action and Replay. No surprise scroll or focus jump. |

A reduced-motion setting shows the poster, still-by-still written story and invitation first. Keep manual playback available. Synchronize using media.currentTime plus play/pause/seeked/ended and a coarse progress update. The guest can seek, pause, go back or skip. Respect the natural pace of the supplied score. Do not place a second soundtrack or another pair of subtitles on top of the original film by default.

## Guest details
After the formal family invitation, set the events as a typeset programme. Date headers, Gujarati event name, smaller English support in bilingual layouts, a right-aligned time where it fits, one brief guest note, optional calendar button. Group by wedding-local date. At narrow widths stack time under the name. Give 11:00 AM હસ્તમેળાપ the clearest emphasis on the wedding day. Put the lunch directly after the ceremony. A venue panel carries a real address, entrance notes and directions when supplied. For this sample render the fictional venue name and city with its demo note.

Give RSVP one compact sheet with name, eligible events, attending/declining and total people per attending event. Return visible, editable confirmation with the exact event counts. Keep error messages next to the affected field. Keep core actions reachable by keyboard; return focus on sheet close.

On wide screens place a framed 9:16 film on the left, the names and programme on the right. Keep the same document reading order on mobile. Use static warm paper, hairline rules and art from the film; leave breathing room around text. Use a portrait once per story beat, and give the practical sections space to read.

## Portfolio finish
On the public demo only, place a modest “Create your invitation” after the family closing. The studio case study uses the paired portrait share-card, the original terrace poster and the actual functioning demo. A visitor should be able to understand which parts can be personalized, what to send, and how to enquire after seeing one example.
