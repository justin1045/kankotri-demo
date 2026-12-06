import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createHash } from 'node:crypto';

export const root = fileURLToPath(new URL('../', import.meta.url));
export const kit = path.join(root, 'Ek-J-Dori-MERN-Kit', 'kankotri-kit');
export const readJson = async file => JSON.parse(await readFile(file, 'utf8'));
export const kitData = name => readJson(path.join(kit, 'data', name + '.json'));
export const digest = value => createHash('sha256').update(value).digest('hex');
const pair = value => value && ['gu', 'en'].every(lang => typeof value[lang] === 'string' && value[lang].trim());
const id = /^[a-z0-9][a-z0-9-]{0,79}$/;
const instant = value => typeof value === 'string' && /(?:Z|[+-]\d\d:\d\d)$/.test(value) && Number.isFinite(Date.parse(value));

export function validateWedding(w) {
  assert.ok(id.test(w.slug) && ['live', 'demo'].includes(w.mode), 'Invalid slug or mode');
  assert.ok(w.locales.includes(w.defaultLocale) && pair(w.title) && pair(w.hosts) && pair(w.invitation.body), 'Missing invitation copy');
  new Intl.DateTimeFormat('en', {timeZone: w.timeZone}).format();
  assert.ok(w.couple.length === 2 && w.couple.every(p => pair(p.name)), 'Check the couple’s names');
  const venueIds = new Set(w.venues.map(v => v.id));
  assert.equal(venueIds.size, w.venues.length, 'Duplicate venue');
  for (const v of w.venues) {
    assert.ok(id.test(v.id) && pair(v.name) && pair(v.city), 'Invalid venue');
    if (v.verifiedPin) assert.ok(/^https:\/\//.test(v.mapUrl), 'Verified pin needs an HTTPS URL');
  }
  const ids = new Set();
  let previous = -Infinity;
  for (const e of w.events) {
    assert.ok(id.test(e.id) && !ids.has(e.id) && pair(e.title) && venueIds.has(e.venueId), 'Invalid event ' + e.id);
    assert.ok(['public','household','private'].includes(e.visibility) && typeof e.rsvp === 'boolean' && typeof e.calendar === 'boolean', 'Check event rules');
    assert.ok(instant(e.start) && instant(e.end) && Date.parse(e.start) >= previous && Date.parse(e.start) < Date.parse(e.end), 'Check event times');
    ids.add(e.id);
    previous = Date.parse(e.start);
  }
  assert.ok(ids.has(w.tradition.muhuratEventId) && instant(w.rsvp.deadline), 'Check ceremony or deadline');
  assert.ok(Number.isInteger(w.rsvp.demoMaxParty) && w.rsvp.demoMaxParty > 0 && w.rsvp.demoMaxParty <= 100, 'Invalid demo party limit');
  assert.ok(Array.isArray(w.rsvp.mealChoices) && w.rsvp.mealChoices.every(m => id.test(m.id) && pair(m.title)), 'Invalid meal choices');
  assert.equal(w.media.baseUrl, '/media/ek-j-dori/', 'Use the configured media directory');
  for (const file of [w.media.video,w.media.poster,w.media.share,w.media.mandap,w.media.chapters,...w.media.portraits,...Object.values(w.media.descriptiveCaptions)]) {
    assert.match(file, /^[a-z0-9]+(?:[.-][a-z0-9]+)*\.(mp4|webp|jpg|vtt)$/);
  }
  return w;
}

export async function checkFilm(w) {
  const lock = await kitData('film-lock');
  if (w.media.video !== lock.appliesTo) return;
  const e = w.events.find(event => event.id === lock.ceremonyId);
  const v = w.venues.find(venue => venue.id === e?.venueId);
  assert.deepEqual(w.couple.map(p => p.name), lock.couple, 'Names differ from film');
  assert.equal(w.tradition.muhuratEventId, lock.ceremonyId);
  assert.equal(Date.parse(e?.start), Date.parse(lock.ceremonyStart), 'Ceremony differs from film');
  assert.deepEqual([v?.name, v?.city], [lock.venue, lock.city], 'Venue differs from film');
}

export function projection(w, h) {
  const events = w.events.filter(e => e.visibility === 'public' || (e.visibility === 'household' && h?.allowedEventIds.includes(e.id)));
  const venueIds = new Set(events.map(e => e.venueId));
  const venues = w.venues.filter(v => venueIds.has(v.id)).map(v => ({id:v.id, name:v.name, city:v.city, address:v.address, arrivalNote:v.arrivalNote, verifiedPin:v.verifiedPin, mapUrl:v.verifiedPin ? v.mapUrl : null}));
  const {slug, mode, defaultLocale, timeZone, title, couple, hosts, tradition, invitation, rsvp, publicContact, media, share} = w;
  return {slug, mode, defaultLocale, timeZone, title, couple, hosts, tradition, invitation, publicContact, media, share, events, venues,
    rsvp:{deadline:rsvp.deadline, allowEdits:rsvp.allowEdits, demoHelp:rsvp.demoHelp, mealChoices:rsvp.mealChoices},
    studioPath: mode === 'demo' && !h?.inviteSecretHash ? '/studio/ek-j-dori' : null};
}

export const eligible = (w,h) => w.events.filter(e => e.rsvp && e.visibility !== 'private' && h.allowedEventIds.includes(e.id));
export const closed = (w, now = new Date()) => (w.mode === 'demo' ? Date.parse('2027-02-01T12:00:00+05:30') : +now) > Date.parse(w.rsvp.deadline);
export class HttpError extends Error {
  constructor(status, code, meta = {}) { super(code); this.status = status; this.code = code; this.meta = meta; }
}
export function requireValue(condition, status, code, meta) {
  if (!condition) throw new HttpError(status, code, meta);
}
export function canonicalReply(w,h,body) {
  requireValue(typeof body.guestName === 'string' && body.guestName.trim().length > 0 && body.guestName.trim().length <= 100, 422, 'name');
  requireValue(Number.isSafeInteger(body.expectedRevision) && body.expectedRevision >= 0, 422, 'revision');
  requireValue(typeof body.requestId === 'string' && /^[a-zA-Z0-9-]{16,80}$/.test(body.requestId), 422, 'request');
  const events = eligible(w,h);
  requireValue(events.length && Array.isArray(body.answers) && body.answers.length === events.length, 422, 'answers');
  const answers = events.map(e => {
    const a = body.answers.find(a => a?.eventId === e.id);
    const ok = a && typeof a.attending === 'boolean' && Number.isInteger(a.partySize) && (a.attending ? a.partySize >= 1 && a.partySize <= h.maxParty : a.partySize === 0);
    requireValue(ok, 422, 'answers', {eventId:e.id});
    const answer = {eventId:e.id, attending:a.attending, partySize:a.partySize};
    if (w.rsvp.mealChoices.length && a.attending) {
      const counts = w.rsvp.mealChoices.map(m => a.meals?.[m.id]);
      requireValue(counts.every(n => Number.isInteger(n) && n >= 0) && counts.reduce((sum,n)=>sum+n,0) === a.partySize, 422, 'meals', {eventId:e.id});
      answer.meals = Object.fromEntries(w.rsvp.mealChoices.map((m,i)=>[m.id,counts[i]]));
    }
    return answer;
  });
  return {guestName:body.guestName.trim(), answers};
}

function fold(line) {
  const lines = [];
  let current = '';
  let length = 0;
  for (const char of line) {
    const bytes = Buffer.byteLength(char);
    if (length + bytes > 75) { lines.push(current); current = ' '; length = 1; }
    current += char;
    length += bytes;
  }
  return [...lines,current].join('\r\n');
}
export function calendar(w,e,v,lang) {
  return calendarDocument([calendarEvent(w,e,v,lang)]);
}
export function programmeCalendar(w,lang) {
  return calendarDocument(w.events.filter(e=>e.calendar).map(e=>
    calendarEvent(w,e,w.venues.find(v=>v.id===e.venueId),lang)));
}
function calendarDocument(events) {
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Ek J Dori//Wedding//EN','CALSCALE:GREGORIAN',...events.flat(),'END:VCALENDAR'].map(fold).join('\r\n')+'\r\n';
}
function calendarEvent(w,e,v,lang) {
  const escape = s => String(s).replaceAll('\\','\\\\').replace(/\r\n?|\n/g,'\\n').replaceAll(';','\\;').replaceAll(',','\\,');
  const stamp = s => new Date(s).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
  return ['BEGIN:VEVENT',
    'UID:'+w.slug+'.'+e.id+'@ek-j-dori.invitation','DTSTAMP:'+stamp(Date.now()),'DTSTART:'+stamp(e.start),'DTEND:'+stamp(e.end),
    'SUMMARY:'+escape(e.title[lang]+' · '+w.couple.map(p=>p.name[lang]).join(' & ')), 'LOCATION:'+escape([v.name[lang],v.address?.[lang],v.city[lang]].filter(Boolean).join(', ')),
    'DESCRIPTION:'+escape(e.guestNote?.[lang] || ''),'END:VEVENT'];
}
