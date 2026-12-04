import test,{before,after} from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes,randomUUID} from 'node:crypto';
import {readFile,writeFile,mkdtemp,unlink,rmdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import path from 'node:path';
import mongoose from 'mongoose';
import {localDatabase} from '../scripts/local-mongo.mjs';
import {createApp} from '../server/app.mjs';
import {checkFilm,closed,digest,kit,kitData,projection} from '../server/content.mjs';
import {connect,seed,Wedding,Household,Inquiry,totals} from '../server/store.mjs';

let db,http,base,w;
const settings={origin:'https://kankotri.example'};
const endpoints=slug=>'/api/weddings/'+slug;
async function request(url,{method='GET',body,cookie,headers={}}={}) {
  const res=await fetch(base+url,{method,headers:{...(body?{'Content-Type':'application/json'}:{}),...(cookie?{Cookie:cookie}:{}),...headers},body:body?JSON.stringify(body):undefined});
  return {status:res.status,body:res.headers.get('content-type')?.includes('application/json')?await res.json():await res.text(),headers:res.headers};
}
before(async()=>{
  db=await localDatabase();
  await connect(db.getUri('verification'));
  w=await kitData('wedding.demo');
  await seed(w);
  http=createApp(settings).listen(0,'127.0.0.1');
  await new Promise(resolve=>http.once('listening',resolve));
  base='http://127.0.0.1:'+http.address().port;
});
after(async()=>{
  if(http) await new Promise(resolve=>http.close(resolve));
  await mongoose.disconnect();
  if(db) await db.stop();
});
test('film, poster, end card and language tracks match the reference',async()=>{
  await checkFilm(w);
  for(const a of (await kitData('assets')).files) assert.equal(digest(await readFile(path.join(kit,'assets',a.file))),a.sha256);
  const changed=structuredClone(w);changed.couple[0].name.en='Changed';await assert.rejects(checkFilm(changed));
  const story=await kitData('story');assert.equal(story.cues.at(-1).to,31);
});
test('calendar has correct UTC instants, stable UID and folded UTF-8 lines',async()=>{
  const url=endpoints(w.slug)+'/events/hasta-melap/calendar.ics';
  const a=await request(url);assert.equal(a.status,200);
  assert.match(a.body,/DTSTART:20270220T053000Z\r\nDTEND:20270220T064500Z/);
  assert.match(a.body,/END:VCALENDAR\r\n$/);
  assert(a.body.split('\r\n').every(l=>Buffer.byteLength(l)<=75));
  const b=await request(url+'?lang=en');assert.equal(a.body.match(/UID:[^\r]+/)[0],b.body.match(/UID:[^\r]+/)[0]);
});
test('public metadata and printable fallback are available before JavaScript',async()=>{
  const page=await request('/w/'+w.slug);
  assert.match(page.body,/property="og:image" content="https:\/\/kankotri.example\/media\/ek-j-dori\/share-card.jpg"/);
  assert.match(page.body,/rel="canonical" href="https:\/\/kankotri.example\/w\/ek-j-dori"/);
  assert.match(page.body,/આંગણ વાડી/);assert.doesNotMatch(page.body,/src="[^"]*story\.mp4/);
  assert.equal((await request('/intake/family-brief.html')).status,404);
  assert.equal((await request('/private/households.csv')).status,404);
  assert.equal((await request('/media/ek-j-dori/households.demo-private.json')).status,404);
});
test('retries, simultaneous submissions and later edits use one household revision',async()=>{
  const path=endpoints(w.slug);
  const session=await request(path+'/demo-session',{method:'POST',body:{}});
  assert.equal(session.status,200);
  const cookie=session.headers.get('set-cookie').split(';')[0];
  const send=body=>request(path+'/rsvp',{method:'PUT',cookie,body});
  const body={expectedRevision:0,guestName:'Test family',requestId:randomUUID(),answers:['mehendi','sangeet','hasta-melap','meal'].map((eventId,i)=>({eventId,attending:i<3,partySize:[2,3,3,0][i]}))};
  const tooMany=structuredClone(body);tooMany.answers[0].partySize=5;assert.equal((await send(tooMany)).status,422);
  const unknown=structuredClone(body);unknown.answers[0].eventId='unknown';assert.equal((await send(unknown)).status,422);
  for(const a of await Promise.all([send(body),send(body)])){assert.equal(a.status,200);assert.equal(a.body.revision,1);}
  assert.equal((await send({...body,guestName:'Different'})).status,409);
  const stale=await send({...body,requestId:randomUUID()});assert.equal(stale.status,409);assert.equal(stale.body.latest.revision,1);
  const next=structuredClone(body);next.requestId=randomUUID();next.expectedRevision=1;next.answers[3]={eventId:'meal',attending:true,partySize:2};
  assert.equal((await send(next)).body.revision,2);
  assert.equal((await send(body)).body.revision,1);
  await seed(w);
  assert.equal((await request(path+'/rsvp',{cookie})).body.revision,2);
  const record=await Wedding.findOne({slug:w.slug}).lean();
  const households=await Household.find({weddingId:record._id}).lean();
  assert.deepEqual(totals(w,households).map(e=>e.people),[2,3,3,2]);
});
test('live invitations scope venues and calendars by household and check live deadlines',async()=>{
  const custom=structuredClone(w);custom.slug='family-fixture';custom.mode='live';
  const title={gu:'પીઠી',en:'Family pithi'};
  custom.venues.push({...w.venues[0],id:'family-home',name:title,address:{gu:'ખાનગી સરનામું',en:'Private courtyard entrance'},verifiedPin:true,mapUrl:'https://example.invalid/verified-entrance'});
  custom.events.unshift({...w.events[0],id:'pithi',title,start:'2027-02-18T10:00:00+05:30',end:'2027-02-18T11:00:00+05:30',visibility:'household',venueId:'family-home'});
  custom.rsvp.deadline='2000-02-12T23:59:59+05:30';
  const record=await seed(custom),token=randomBytes(32).toString('base64url');
  await Household.create({weddingId:record._id,mode:'live',householdKey:'a',maxParty:2,allowedEventIds:['pithi'],inviteSecretHash:digest(token)});
  const path=endpoints(custom.slug),calendar=path+'/events/pithi/calendar.ics';
  const publicJson=await request(path),publicHtml=await request('/w/'+custom.slug);
  assert.doesNotMatch(JSON.stringify(publicJson.body)+publicHtml.body,/Family pithi|family-home|Private courtyard entrance/);
  assert.equal((await request(calendar)).status,404);
  assert.equal((await request(path+'/demo-session',{method:'POST',body:{}})).status,403);
  assert.equal((await request(path+'/session',{method:'POST',body:{token:'invalid'}})).status,401);
  const session=await request(path+'/session',{method:'POST',body:{token}});
  assert.equal(session.status,200);const setCookie=session.headers.get('set-cookie');assert.match(setCookie,/HttpOnly/);assert.match(setCookie,/Secure/);
  const cookie=setCookie.split(';')[0],scoped=await request(path,{cookie});
  assert(scoped.body.wedding.venues.some(v=>v.mapUrl==='https://example.invalid/verified-entrance'));assert.match(scoped.headers.get('cache-control'),/no-store/);
  assert.match((await request(calendar+'?lang=en',{cookie})).body,/Private courtyard entrance/);
  assert.deepEqual(session.body.eligibleEventIds,['pithi']);
  assert.equal((await request(endpoints(w.slug)+'/rsvp',{cookie})).status,401);
  assert.equal((await request(path+'/rsvp',{method:'PUT',cookie,body:{requestId:randomUUID(),guestName:'A',expectedRevision:0,answers:[{eventId:'pithi',partySize:1,attending:true}]}})).status,410);
  assert(closed(custom));assert(!closed(w,new Date('2050-01-01')));
  await Household.updateOne({weddingId:record._id},{$set:{expiresAt:new Date(0)}});
  assert.equal((await request(path+'/rsvp',{cookie})).status,401);
  assert.equal(projection(w).venues[0].mapUrl,null);
});
test('studio saves one preview enquiry and excludes it from live retrieval',async()=>{
  const data={mode:'preview',requestKey:randomUUID(),name:'Preview family',contact:'family@example.invalid',method:'email',city:'Surat',consent:true};
  const post=body=>request('/api/inquiries',{method:'POST',body});
  assert.equal((await post({...data,consent:false})).status,422);
  assert.equal((await post(data)).status,200);assert.equal((await post(data)).status,200);
  assert.equal((await post({...data,name:'Changed'})).status,409);
  await seed(w);assert.equal(await Inquiry.countDocuments({mode:'preview'}),1);assert.equal(await Inquiry.countDocuments({mode:'live'}),0);
});
test('unavailable database returns a recoverable service status',async()=>{
  await mongoose.disconnect();
  try {assert.equal((await request(endpoints(w.slug))).status,503);}
  finally {await connect(db.getUri('verification'));}
});
test('host import is repeatable and CSV exports contain scoped counts and preview leads',async()=>{
  const folder=await mkdtemp(path.join(tmpdir(),'ejd-admin-'));
  const file=path.join(folder,'households.json'),created=[];
  const admin=async(...args)=>(await promisify(execFile)(process.execPath,['scripts/admin.mjs',...args],{env:{...process.env,MONGODB_URI:db.getUri('verification')}})).stdout.trim();
  const w=await Wedding.findOne({slug:'ek-j-dori'}).lean();
  const fixture={weddingSlug:w.slug,households:[{householdKey:'sample-import',displayName:'Sample family',maxParty:2,allowedEventIds:['meal']}]};
  try {
    await writeFile(file,JSON.stringify(fixture));await admin('import',file);await admin('import',file);
    assert.equal(await Household.countDocuments({weddingId:w._id,householdKey:'sample-import'}),1);
    const headcounts=await admin('headcounts',w.slug);created.push(headcounts);
    assert.match(await readFile(headcounts,'utf8'),/"meal","2","1","0","1"/);
    const leads=await admin('enquiries','preview');created.push(leads);
    assert.match(await readFile(leads,'utf8'),/family@example.invalid/);
  } finally {
    for(const name of created) await unlink(name);
    await unlink(file);await rmdir(folder);
  }
});
