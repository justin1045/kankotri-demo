// Run from any directory with Node.js 20 or later. Uses only Node built-ins.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
const root = new URL('../', import.meta.url);
const read = async path => readFile(new URL(path, root));
const json = async path => JSON.parse(await read(path));
const [wedding, story, lock, assets, labels, rituals] = await Promise.all(
  ['wedding.demo','story','film-lock','assets','ui','ritual-options'].map(name => json('data/' + name + '.json'))
);
const pair = x => x && ['gu','en'].every(l => typeof x[l] === 'string' && x[l].trim().length > 0);
assert.ok(wedding.locales.includes(wedding.defaultLocale));
assert.ok(pair(wedding.invitation.body) && pair(wedding.invitation.tahuko));
assert.ok(Object.values(labels).every(pair));
assert.ok(rituals.options.every(r => pair(r.title)));
const venues = new Map(wedding.venues.map(v => [v.id, v]));
assert.equal(venues.size, wedding.venues.length, 'Duplicate venue ID');
const ids = new Set(wedding.events.map(e => e.id));
assert.equal(ids.size, wedding.events.length, 'Duplicate event ID');
let previous = -Infinity;
for (const e of wedding.events) {
  assert.ok(pair(e.title) && pair(e.guestNote), e.id);
  const start = Date.parse(e.start), end = Date.parse(e.end);
  assert.ok(start >= previous && end > start && venues.has(e.venueId), 'Check date, order or venue for ' + e.id);
  assert.match(e.start, /[+-]\d\d:\d\d$/);
  previous = start;
}
const ceremony = wedding.events.find(e => e.id === lock.ceremonyId);
assert.ok(ceremony && ceremony.id === wedding.tradition.muhuratEventId);
assert.deepEqual(wedding.couple.map(p => p.name), lock.couple, 'Name in film differs from seed');
assert.equal(Date.parse(ceremony.start), Date.parse(lock.ceremonyStart), 'Film ceremony time differs from seed');
assert.deepEqual(venues.get(ceremony.venueId).name, lock.venue, 'Film venue name differs from seed');
assert.deepEqual(venues.get(ceremony.venueId).city, lock.city, 'Film city differs from seed');
assert.equal(new Intl.DateTimeFormat('en-GB', {timeZone:wedding.timeZone, hour:'2-digit', minute:'2-digit', hourCycle:'h23'}).format(new Date(ceremony.start)), '11:00');
assert.equal(wedding.media.video, lock.appliesTo);
const names = new Set(assets.files.map(x => x.file));
const {baseUrl, portraits, descriptiveCaptions, ...singles} = wedding.media;
assert.ok(Object.values(singles).concat(portraits, Object.values(descriptiveCaptions)).every(name => names.has(name)), 'A media reference is missing');
for (const item of assets.files) {
  assert.match(item.file, /^[a-z0-9.-]+$/);
  const b = await read('assets/' + item.file);
  assert.equal(b.length, item.bytes, 'Size mismatch for ' + item.file);
  assert.equal(createHash('sha256').update(b).digest('hex'), item.sha256, 'Digest mismatch for ' + item.file);
}
let elapsed = 0;
for (const cue of story.cues) {
  assert.ok(cue.from === elapsed && cue.to > cue.from && pair(cue.description), 'Invalid chapter timing: ' + cue.id);
  elapsed = cue.to;
}
assert.equal(elapsed, story.durationSeconds);
const seconds = s => s.split(':').reduce((n,v) => n * 60 + Number(v),0);
for (const name of [wedding.media.chapters,...Object.values(descriptiveCaptions)]) {
  const vtt = (await read('assets/' + name)).toString();
  assert.ok(vtt.startsWith('WEBVTT'));
  const spans = [...vtt.matchAll(/^(\d\d:\d\d:\d\d\.\d{3}) --> (\d\d:\d\d:\d\d\.\d{3})$/gm)];
  let last = 0;
  for (const [,a,b] of spans) { assert.equal(seconds(a), last); last = seconds(b); assert.ok(last > seconds(a)); }
  assert.equal(last, elapsed);
}
console.log('Kit verified: ' + assets.files.length + ' media files, ' + ids.size + ' scheduled events, film end card, two language tracks and chapter timings.');
