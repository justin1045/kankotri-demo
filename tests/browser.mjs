import assert from 'node:assert/strict';
import path from 'node:path';
import {access,mkdir} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {root} from '../server/content.mjs';
import {localDatabase} from '../scripts/local-mongo.mjs';
import {connect,seedDemo,Inquiry} from '../server/store.mjs';
import {createApp} from '../server/app.mjs';
import mongoose from 'mongoose';

let base=process.env.TEST_ORIGIN,db,server;
const output=path.join(root,'proof');
await mkdir(output,{recursive:true});
const candidates=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/google-chrome','/usr/bin/chromium','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'];
let executablePath;
for(const candidate of candidates.filter(Boolean)) {try{await access(candidate);executablePath=candidate;break;}catch{}}
if(!executablePath) throw Error('Set CHROME_PATH to your installed Chromium browser.');
if(!base) {
  db=await localDatabase();
  await connect(db.getUri('browser_check'));
  await seedDemo();
  server=createApp().listen(0,'127.0.0.1');
  await new Promise(resolve=>server.once('listening',resolve));
  base='http://127.0.0.1:'+server.address().port;
}
const browser=await chromium.launch({executablePath,headless:true});
const ctx=await browser.newContext({viewport:{width:390,height:844},timezoneId:'America/Los_Angeles',locale:'en-US'});
const page=await ctx.newPage();
const failures=[],movies=[];
page.on('pageerror',err=>failures.push(err.message));
page.on('request',req=>{if(req.url().includes('.mp4')) movies.push(req.url());});
const waitFor=fn=>page.waitForFunction(fn);
async function fonts(){await page.evaluate(()=>document.fonts.ready);}
try {
  await page.goto(base+'/w/ek-j-dori');await fonts();
  await page.locator('.film-play').waitFor();
  for(const [width,height] of [[360,800],[390,844],[768,1024],[844,390],[1440,900]]) {
    await page.setViewportSize({width,height});await fonts();
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Horizontal overflow at '+width);
    if(width===360 || width===390) assert(await page.locator('.film-details').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight),'Opening controls are below the fold');
    if(width===390 || width===1440) await page.screenshot({path:path.join(output,width===390?'phone-invitation.png':'desktop-invitation.png')});
  }
  assert.equal(movies.length,0,'Movie requested before Play');
  await page.setViewportSize({width:390,height:844});
  await page.locator('.film-details').click();
  await page.locator('#programme').scrollIntoViewIfNeeded();
  await page.evaluate(()=>document.getElementById('programme').scrollIntoView());
  await page.screenshot({path:path.join(output,'phone-programme.png')});
  assert.equal(await page.locator('.day li').count(),5);
  await page.getByRole('button',{name:'English',exact:true}).click();
  await page.locator('.film-play').click();
  await waitFor(()=>document.querySelector('video').currentTime>0.35);
  await page.evaluate(()=>{const v=document.querySelector('video');v.pause();v.currentTime=10;v.muted=true;});
  await page.getByRole('button',{name:'ગુજરાતી',exact:true}).click();
  await waitFor(()=>document.querySelector('video').paused && Math.abs(document.querySelector('video').currentTime-10)<.2);
  await page.evaluate(()=>{const v=document.querySelector('video');v.currentTime=v.duration-.5;return v.play();});
  await page.locator('.film-end-actions button').waitFor();
  await page.locator('.film-end-actions button').click();await waitFor(()=>document.querySelector('video').currentTime<5 && !document.querySelector('video').paused);
  await page.evaluate(()=>document.querySelector('video').pause());
  await page.getByRole('button',{name:'English',exact:true}).click();
  await page.locator('.mast-rsvp').click();
  const sheet=page.locator('dialog');await sheet.getByLabel('Guest name').fill('Sample terrace family');
  const rows=sheet.locator('fieldset');
  for(const [i,n] of [2,3,3,0].entries()) {
    await rows.nth(i).getByLabel(n?'Attending':'Unable to attend',{exact:true}).check();
    if(n) await rows.nth(i).getByRole('spinbutton').fill(String(n));
  }
  await ctx.setOffline(true);await sheet.getByRole('button',{name:'Send reply'}).click();
  await sheet.getByRole('alert').waitFor();
  assert.equal(await sheet.getByLabel('Guest name').inputValue(),'Sample terrace family');
  await ctx.setOffline(false);await sheet.getByRole('button',{name:'Send reply'}).click();
  await sheet.getByText('Your reply has been received.').waitFor();
  await page.reload();await page.locator('.mast-rsvp').click();
  await sheet.getByText('Sample terrace family').waitFor();
  assert.match(await sheet.locator('.receipt').innerText(),/Unable to attend/);
  await sheet.getByRole('button',{name:'Edit your reply'}).click();
  await rows.last().getByLabel('Attending',{exact:true}).check();
  await rows.last().getByRole('spinbutton').fill('2');
  await sheet.getByRole('button',{name:'Send reply'}).click();await sheet.getByText('Your reply has been received.').waitFor();
  const saved=await page.evaluate(()=>fetch('/api/weddings/ek-j-dori/rsvp').then(r=>r.json()));
  assert.deepEqual(saved.reply.answers.map(a=>a.partySize),[2,3,3,2]);
  await sheet.getByRole('button',{name:'Close',exact:true}).click();
  assert(await page.locator('.mast-rsvp').evaluate(el=>document.activeElement===el));
  await page.emulateMedia({reducedMotion:'reduce'});await page.reload();
  await page.locator('details[open] li').first().waitFor();
  assert.equal(await page.locator('details[open] li').count(),7);
  const ics=await ctx.request.get(base+'/api/weddings/ek-j-dori/events/hasta-melap/calendar.ics');
  assert.match(await ics.text(),/DTSTART:20270220T053000Z/);
  await page.getByRole('link',{name:'Create your invitation'}).click();
  await page.getByLabel('Your name',{exact:true}).fill('Sample studio family');
  await page.getByLabel('Email',{exact:true}).fill('sample-family@example.invalid');
  await page.getByRole('checkbox').check();await page.getByRole('button',{name:'Send enquiry'}).click();
  await page.getByText('Demo enquiry recorded.',{exact:true}).waitFor();
  if(db) assert.equal(await Inquiry.countDocuments({mode:'preview',name:'Sample studio family'}),1);
  await page.setViewportSize({width:720,height:450});
  await page.goto(base+'/w/ek-j-dori');
  await page.evaluate(()=>document.documentElement.style.fontSize='200%');
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Text overflow at 200%');
  await page.keyboard.press('Tab');
  assert(await page.locator('.skip-link').evaluate(el=>el===document.activeElement));
  assert.deepEqual(failures,[]);
  console.log('Chrome '+browser.version()+': 5 viewports, Gujarati and English, cold film loading, real playback/seek/replay, reduced motion, offline recovery, saved and edited RSVP [2,3,3,2], preview enquiry and calendar verified.');
  console.log('Captured screenshots in '+output);
} finally {
  await browser.close();
  if(server) await new Promise(resolve=>server.close(resolve));
  if(db) {await mongoose.disconnect();await db.stop();}
}
