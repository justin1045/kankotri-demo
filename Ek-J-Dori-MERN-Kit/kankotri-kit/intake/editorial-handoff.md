# Collect the family's story once
Send the offline HTML form to one family coordinator. A parent can dictate the Gujarati lines, the couple can fill the story section, and the coordinator can combine them in one saved draft. Ask for original media files together in a private folder. A printed card photo is a useful cross-check for spelling and line breaks. Keep the exported brief and personal guest files outside the public web directory.

## A WhatsApp message you can copy
નમસ્તે! તમારી ડિજિટલ કંકોત્રી તમારા પરિવારની ભાષા અને પરંપરા પ્રમાણે બનાવવા માટે થોડી માહિતી મોકલશો? વર-કન્યા અને માતા-પિતાનાં નામ કંકોત્રીમાં જે રીતે લખાવવા હોય તે રીતે ગુજરાતી અને અંગ્રેજીમાં આપશો. દરેક પ્રસંગનું નામ, તારીખ, સમય, સ્થળ, સાચી મેપ લિંક અને કોને આમંત્રણ છે તે પણ જણાવશો. મુહૂર્ત અને તિથિ લખાવવાં હોય તો પરિવારના મહારાજે આપેલું લખાણ મોકલશો.

વાર્તા માટે પહેલી મુલાકાતની એક યાદ, એ દિવસની કોઈ વાત અને તમને બન્નેને ગમતો એક ફોટો મોકલશો. કયા ફોટા મહેમાનો જોઈ શકે અને કયા જાહેર ડેમોમાં વાપરી શકાય તે અલગથી જણાવશો. સાથે આપેલું ફોર્મ થોડું થોડું ભરીને સાચવી શકો છો.

## From raw answers to the MERN seed
| Family supplies | Studio preparation | Destination or output |
|---|---|---|
| Both names, preferred order, Gujarati/English spellings | Read both names aloud with the coordinator. Preserve chosen surname and honorifics. | couple array in preferred order, tradition.hostOrder, optional honorifics |
| Parents, guardians, grandparents, relatives, hosts, remembrance lines | Ask who extends the invitation and how families should be credited. Extend optional family display lines for other structures. | couple, hosts, invitation, optional familyLines |
| Deity, invocation, tahuko and closing | Offer original wording for review. Leave optional lines empty if the family prefers. | tradition.invocation, invitation.tahuko/body/closing |
| Dates, handwritten muhurat, optional tithi/Samvat, full programme | Ask which moment the time refers to. Match weekday/date. Record the family's approved tithi as text. | events, timeZone, tradition.muhuratEventId/tithi |
| Time to arrive, time of ritual and meal service | Give each a different label. Provide an end or end estimate approved for calendar use. | dated events with start, end and guestNote |
| Venues, language-specific addresses, PIN, entry gate, map pin, accessibility | Open each pin on a phone and confirm the entrance with the host. | venues; use access notes only if supplied |
| Guest groups, household limits, children, special events, food choices, deadline | Keep names, phone numbers and invite codes in a private host-controlled file. Agree what the caterer counts. | private Household records, event visibility, RSVP settings |
| First meeting, shared object, actual words, time jump, sensitive details to omit | Draft 3–4 beats with times, voices, translations and an end card. Send a rough cut for review. | story.json, new media, transcripts, track files |
| Portraits, footage, recording, music and credits | Prefer original large files; record permitted audiences and approved crops. The fictional demo identities are separate from client media. | private media register → approved public derivatives |
| Public host contacts and a studio portfolio decision | Store each permission and approved display label. Public portfolio permission is a separate choice. | publicContact or null; optional studio case study |
| Reply owner, studio inquiry recipient and proof reader | Set up delivery or export and test a sample response with that person. | private host settings and deployment config |

**Private handoff:** open family-brief.html → fill what is known → Save my answers → send the downloaded JSON and actual media privately. Open saved answers restores the draft on another device. The file contains editorial input, not a publishable database document. The studio maps it into the demo schema, proofreads omissions and imports a reviewed seed. Keep only invited households' records in the live system.

**Sanity check before guest sharing:** send the coordinator the end card, language-switched names, host lines, full programme, map link and a sample RSVP receipt in a single proof. Check every date in the film against the approved programme. Changing MongoDB cannot update text already rendered into a video, social image or subtitle file.
