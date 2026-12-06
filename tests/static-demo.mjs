import assert from 'node:assert/strict';
import path from 'node:path';
import {access,mkdir,readFile} from 'node:fs/promises';
import {once} from 'node:events';
import express from 'express';
import {chromium} from 'playwright-core';
import {kitData,root,digest} from '../server/content.mjs';

const captures=process.argv.includes('--capture');
const folder=path.join(root,'proof','folio');
const route='/w/ek-j-dori';
const [w,story,assets]=await Promise.all(['wedding.demo','story','assets'].map(kitData));
const failures=[];
let browser,server,origin=process.env.STATIC_DEMO_URL;

async function context(options) {
  const ctx=await browser.newContext({timezoneId:'America/Los_Angeles',...options});
  const page=await ctx.newPage();
  page.setDefaultTimeout(9000);
  const movies=[];
  page.on('console',msg=>{if(msg.type()==='error') failures.push(msg.text());});
  page.on('pageerror',e=>failures.push(e.message));
  page.on('response',r=>{if(r.status()>=400) failures.push(r.status()+' '+r.url());});
  page.on('requestfailed',r=>{if(r.failure()?.errorText!=='net::ERR_ABORTED') failures.push(r.failure()?.errorText+' '+r.url());});
  page.on('request',r=>{
    if(r.url().includes('/api/')) failures.push('Unexpected API call '+r.url());
    if(new URL(r.url()).pathname.endsWith('.mp4')) movies.push(r.url());
  });
  return {ctx,page,movies};
}
async function openUrl(page,pathname) {
  assert.equal((await page.goto(origin+pathname)).status(),200);
  await page.evaluate(()=>document.fonts.ready);
}
const phase=(page,value)=>page.locator('.folio-experience[data-phase="'+value+'"]');
const replay=page=>page.getByRole('button',{name:/Replay opening|કંકોત્રી ફરી જુઓ/});
async function pageFits(page) {
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Horizontal overflow at '+JSON.stringify(page.viewportSize()));
}
async function capture(page,name) {
  if(captures) await page.screenshot({path:path.join(folder,name+'.png')});
}

async function inspectSpread(view,lang) {
  const {ctx,page,movies}=await context({viewport:view.viewport});
  const prefix=view.name+'-'+lang;
  try {
    await openUrl(page,route);
    await phase(page,'closed').waitFor();
    if(lang==='en') await page.getByRole('button',{name:'English',exact:true}).click();
    await page.evaluate(()=>document.fonts.ready);
    for(const css of ['.folio-open','.folio-details']) {
      const r=await page.locator(css).boundingBox();
      assert(r && r.y>=0 && r.y+r.height<=view.viewport.height && r.height>=43,'Cover tap target '+css+' outside first screen or undersized');
    }
    await pageFits(page);
    await capture(page,prefix+'-closed');
    if(captures) {
      await page.clock.install();
      await page.clock.pauseAt(new Date(Date.now()+500));
      await page.locator('.folio-open').evaluate(el=>el.click());
      await page.clock.runFor(32);
      const count=await page.evaluate(()=>{
        const animations=document.getAnimations();
        for(const animation of animations){animation.pause();animation.currentTime=475;}
        return animations.length;
      });
      assert(count>0,'Missing fold animation');
      await capture(page,prefix+'-mid');
      await page.evaluate(()=>document.getAnimations().forEach(a=>a.play()));
      await page.clock.resume();
    } else await page.locator('.folio-open').click();
    await phase(page,'open').waitFor();
    await page.waitForFunction(()=>document.activeElement?.id==='couple-names');
    await page.evaluate(()=>document.fonts.ready);
    await pageFits(page);
    await capture(page,prefix+'-opened');
    const events=page.locator('#programme .calendar-link');
    assert.equal(await events.count(),5);
    for(const [i,event] of w.events.entries()) {
      const link=events.nth(i);
      const href=await link.getAttribute('href');
      const file=await page.request.get(origin+href);
      const stamp=new Date(event.start).toISOString().replace(/[-:]/g,'').replace(/\.\d+Z$/,'Z');
      assert.equal(file.status(),200);
      assert((await file.text()).includes('DTSTART:'+stamp),'Wrong local ceremony instant');
      assert.equal(await link.getAttribute('download'),event.id+'.ics');
    }
    const allHref=await page.locator('#programme .all-calendar').getAttribute('href');
    const allFile=await page.request.get(origin+allHref);
    assert.equal(allFile.status(),200);
    const allText=await allFile.text();
    assert.equal((allText.match(/BEGIN:VEVENT/g) || []).length,5,'Combined calendar must include all 5 events');
    if(captures) {
      await page.locator('#programme').screenshot({path:path.join(folder,prefix+'-programme.png')});
      await page.locator('.family-album .film-frame').scrollIntoViewIfNeeded();
      await page.waitForTimeout(340);
      await page.locator('.family-album').screenshot({path:path.join(folder,prefix+'-album.png')});
      await page.locator('#venue').screenshot({path:path.join(folder,prefix+'-venue.png')});
    }
    assert.equal(movies.length,0,'Movie requested before explicit Play');
    console.log('Passed '+prefix+' cover, reveal, arrival focus, viewport fit and 6 calendars');
  } finally {await ctx.close();}
}

async function interactionChecks() {
  const {ctx,page,movies}=await context({viewport:{width:360,height:740}});
  try {
    await openUrl(page,'/');
    await phase(page,'closed').waitFor();
    await pageFits(page);
    // Cancelled drag below 48px threshold returns seal to rest cleanly
    const sealBox=await page.locator('.folio-seal-control').boundingBox();
    assert(sealBox && sealBox.width>=44 && sealBox.height>=44,'Seal control undersized');
    const sx=sealBox.x+sealBox.width/2, sy=sealBox.y+sealBox.height/2;
    await page.mouse.move(sx,sy);await page.mouse.down();
    await page.mouse.move(sx+20,sy,{steps:4});await page.mouse.up();
    await phase(page,'closed').waitFor();
    // Completed drag >= 48px unties and opens invitation
    await page.mouse.move(sx,sy);await page.mouse.down();
    await page.mouse.move(sx+64,sy,{steps:6});await page.mouse.up();
    await phase(page,'open').waitFor();
    // Audio default silent, bottom dock controls >= 44px
    const dockSound=page.locator('.bottom-dock .dock-sound');
    assert.equal(await dockSound.getAttribute('aria-pressed'),'false');
    await dockSound.click();
    assert.equal(await dockSound.getAttribute('aria-pressed'),'true');
    await dockSound.click();
    assert.equal(await dockSound.getAttribute('aria-pressed'),'false');
    for(const item of await page.locator('.bottom-dock .dock-item').all()) {
      const b=await item.boundingBox();
      assert(b && b.width>=44 && b.height>=44,'Dock target undersized');
    }
    // Countdown uses Gujarati numerals
    assert.match(await page.locator('.muhurat-countdown').innerText(),/[૦-૯]/);
    await page.setViewportSize({width:320,height:568});
    await pageFits(page);
    await capture(page,'mobile-320-opened');
    // Toggle Elder reading mode (A+) and verify across responsive widths
    await page.locator('.whisper-strip .reading-scale').click();
    assert.equal(await page.locator('html').getAttribute('data-elder'),'true');
    for(const [width,height] of [[320,568],[360,740],[375,812],[390,844],[430,932],[768,1024],[1280,800],[844,390]]) {
      await page.setViewportSize({width,height});
      await pageFits(page);
    }
    await page.setViewportSize({width:390,height:844});
    await capture(page,'mobile-gu-elder');
    await page.setViewportSize({width:360,height:740});
    // Replay and verify keyboard Tab/Enter opening + reload persistence
    await replay(page).click();await phase(page,'closed').waitFor();
    await pageFits(page);
    await page.evaluate(()=>document.activeElement?.blur());
    for(let i=0;i<15 && !await page.locator('.folio-open').evaluate(el=>el===document.activeElement);i++) await page.keyboard.press('Tab');
    assert(await page.locator('.folio-open').evaluate(el=>el===document.activeElement && el.matches(':focus-visible')),'Keyboard cannot reach primary opening control');
    await page.keyboard.press('Enter');await phase(page,'open').waitFor();
    await page.waitForFunction(()=>document.activeElement.id==='couple-names');
    await page.getByRole('button',{name:'English',exact:true}).click();
    await page.reload();await phase(page,'open').waitFor();
    assert.equal(await page.locator('html').getAttribute('lang'),'en');
    assert.equal(await page.locator('html').getAttribute('data-elder'),'true');
    await page.locator('.whisper-strip .reading-scale').click();
    assert.equal(await page.locator('html').getAttribute('data-elder'),'false');
    await replay(page).click();await phase(page,'closed').waitFor();
    // Print check from sealed state (must expose full invitation content)
    await page.emulateMedia({media:'print'});
    assert.equal(await page.locator('.folio-overlay').evaluate(el=>getComputedStyle(el).display),'none');
    assert.notEqual(await page.locator('#couple-names').evaluate(el=>getComputedStyle(el).display),'none');
    assert.notEqual(await page.locator('#programme').evaluate(el=>getComputedStyle(el).display),'none');
    if(captures) await page.pdf({path:path.join(folder,'print-edition.pdf'),format:'A4',printBackground:false});
    await page.emulateMedia({media:'screen'});
    await page.locator('.folio-details').click();await phase(page,'open').waitFor();
    await page.waitForFunction(()=>document.activeElement.id==='details');
    const band=page.locator('#details');
    assert.match(await band.innerText(),/11:00\s*AM/i);
    assert.match(await band.innerText(),/Aangan Wadi/i);
    const box=await band.boundingBox();
    assert(box && box.y>=-2 && box.y<150,'Details did not land near top of screen');
    assert.equal(movies.length,0,'MP4 requested before explicit Play/Cue interaction');
    // Interactive transcript cue 3 + interactive chapter jump
    await page.locator('.film-transcript summary').click();
    await page.locator('.film-transcript[open] li').first().waitFor();
    assert.equal(await page.locator('.film-transcript[open] li').count(),story.cues.length);
    await page.locator('.film-cue-btn').nth(2).click();
    await page.waitForFunction(()=>document.querySelector('video')?.currentTime>=7.5);
    const media=await page.locator('video').evaluate(v=>{v.pause();return {controls:v.controls,inline:v.playsInline,ratio:v.videoWidth/v.videoHeight,t:v.currentTime,tracks:[...v.textTracks].filter(t=>t.kind==='captions').map(t=>[t.language,t.mode])};});
    assert(media.controls && media.inline);assert.equal(media.ratio,9/16);
    assert(media.t>=7.5 && media.t<=12.5,'Cue 3 seek landed at '+media.t);
    assert.deepEqual(media.tracks.map(t=>t[0]).sort(),['en','gu']);
    assert(media.tracks.every(t=>t[1]!=='showing'));
    await page.locator('.film-chapter-btn').nth(3).click();
    await page.waitForFunction(()=>document.querySelector('video')?.currentTime>=20);
    await page.evaluate(()=>{const v=document.querySelector('video');v.pause();v.currentTime=10;});
    await page.locator('video').evaluate(v=>{for(const t of v.textTracks){if(t.language==='en' && t.kind==='captions') t.mode='showing';}});
    await page.waitForFunction(()=>[...document.querySelector('video').textTracks].some(t=>t.mode==='showing' && t.cues?.length));
    await page.getByRole('button',{name:'ગુજરાતી',exact:true}).click();
    assert(await page.locator('video').evaluate(v=>v.paused && Math.abs(v.currentTime-10)<.3));
    assert.match(await page.locator('.film-transcript').innerText(),/મીરા/);
    // WhatsApp share URL check
    const waHref=await page.locator('.share-whatsapp').getAttribute('href');
    assert.match(waHref,/^https:\/\/wa\.me\/\?text=/);
    assert.match(decodeURIComponent(waHref),/11:00|૧૧:૦૦/);
    // Personalized guest link (?to=...&with=family) fits within 360x740 without crowding closed card
    await page.evaluate(()=>sessionStorage.clear());
    await openUrl(page,route+'?to='+encodeURIComponent('પરેશભાઈ શાહ')+'&with=family');
    await phase(page,'closed').waitFor();
    assert.match(await page.locator('.folio-addressed').innerText(),/પરેશભાઈ શાહ.*સહ પરિવાર/);
    const coverBounds=await page.locator('.folio-stage').evaluate(el=>({scroll:el.scrollHeight,client:el.clientHeight}));
    assert(coverBounds.scroll<=coverBounds.client+2,'Addressed closed cover overflowed 360x740');
    await capture(page,'mobile-gu-addressed');
    await page.locator('.folio-open').click();await phase(page,'open').waitFor();
    assert.match(await page.locator('.keepsake-guestline').innerText(),/પરેશભાઈ શાહ/);
    // Bottom dock automatically yields when film CTA sits in lower thumb zone on mobile
    await page.setViewportSize({width:390,height:844});
    await page.locator('#story .film-actions').scrollIntoViewIfNeeded();
    await page.evaluate(()=>{const r=document.querySelector('#story .film-actions').getBoundingClientRect();window.scrollBy(0,r.bottom-(window.innerHeight-55));});
    await page.waitForFunction(()=>document.querySelector('.bottom-dock')?.getAttribute('data-dock-yield')==='true');
    // Calendar download
    const [download]=await Promise.all([page.waitForEvent('download'),page.locator('.ceremony-event .calendar-link').click()]);
    assert.equal(download.suggestedFilename(),'hasta-melap.ics');
    assert.match(await readFile(await download.path(),'utf8'),/DTEND:20270220T064500Z/);
    console.log('Passed 320-1280px responsive matrix, drag-to-untie, elder A+, audio toggle, print mode, cue/chapter seek, captions and calendar download');
  } finally {await ctx.close();}
}

async function reducedAndRoutes() {
  const {ctx,page,movies}=await context({viewport:{width:390,height:844},reducedMotion:'reduce'});
  try {
    await openUrl(page,route+'#programme');
    await phase(page,'open').waitFor();
    await page.waitForFunction(()=>{const r=document.querySelector('#programme').getBoundingClientRect();return r.top>=-5 && r.top<200;});
    assert.equal(movies.length,0);
    await replay(page).click();
    await page.locator('.folio-open').focus();
    await page.evaluate(()=>{window.qaStart=performance.now();});
    await page.keyboard.press('Space');
    await phase(page,'open').waitFor();
    assert(await page.evaluate(()=>performance.now()-window.qaStart<800),'Reduced motion used the full fold duration');
    assert.equal(await page.locator('.film-transcript[open] li').count(),story.cues.length);
    const guestHtml=await (await page.request.get(origin+route)).text();
    assert.match(guestHtml,/property="og:image" content="[^"]*share-card.jpg"/);
    assert.match(guestHtml,/property="og:site_name"/);
    assert.match(guestHtml,/name="twitter:card" content="summary_large_image"/);
    assert.match(guestHtml,/11:00 AM/);
    assert.match(guestHtml,/rel="canonical" href="[^"]*\/w\/ek-j-dori"/);
    await openUrl(page,'/studio/ek-j-dori');
    await page.locator('.studio-intro').waitFor();
    assert.equal(await page.locator('form').count(),0);
    await page.locator('.guest-builder input').fill('Meera Mehta');
    assert.match(await page.locator('.builder-url').innerText(),/\?to=Meera\+Mehta&with=family/);
    assert.match(await page.locator('.share-note-preview').innerText(),/Meera Mehta/);
    await page.getByRole('button',{name:'English',exact:true}).click();
    await page.getByRole('link',{name:'Open the demo invitation'}).click();
    await phase(page,'open').waitFor();
    assert.equal(movies.length,0);
    for(const asset of assets.files){
      const res=await page.request.get(origin+'/media/ek-j-dori/'+asset.file);
      assert.equal(res.status(),200);assert.equal(digest(await res.body()),asset.sha256,asset.file);
    }
    console.log('Passed reduced-motion Space activation, hash entry, OG markup, studio navigation and all '+assets.files.length+' media digests');
  } finally {await ctx.close();}
}

try {
  if(!origin) {
    server=express().use(express.static(path.join(root,'dist'))).listen(0,'127.0.0.1');
    await once(server,'listening');origin='http://127.0.0.1:'+server.address().port;
  }
  if(captures) await mkdir(folder,{recursive:true});
  const paths=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/google-chrome','/usr/bin/chromium','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'];
  let executablePath;
  for(const p of paths.filter(Boolean)){try{await access(p);executablePath=p;break;}catch{}}
  assert(executablePath,'Set CHROME_PATH to an installed Chromium browser');
  browser=await chromium.launch({executablePath,headless:true});
  for(const view of [{name:'mobile',viewport:{width:390,height:844}},{name:'desktop',viewport:{width:1440,height:900}}]) {
    for(const lang of ['gu','en']) await inspectSpread(view,lang);
  }
  await interactionChecks();
  await reducedAndRoutes();
  assert.deepEqual(failures,[]);
  console.log('Verified '+origin+' in Chrome '+browser.version()+' with zero unexpected network, console or page errors and no API requests.');
} finally {
  await browser?.close();
  if(server) await new Promise(resolve=>server.close(resolve));
}
