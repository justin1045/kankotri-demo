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
      // The CSS animations use their actual timing/delay. Hold the JS removal timer
      // independently so the image write never advances beyond the unfolding leaves.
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
    if(captures) {
      await page.locator('#programme').screenshot({path:path.join(folder,prefix+'-programme.png')});
      await page.locator('.family-album').screenshot({path:path.join(folder,prefix+'-album.png')});
      await page.locator('#venue').screenshot({path:path.join(folder,prefix+'-venue.png')});
    }
    assert.equal(movies.length,0,'Movie requested before explicit Play');
    console.log('Passed '+prefix+' cover, reveal, arrival focus, viewport fit and five calendars');
  } finally {await ctx.close();}
}

async function interactionChecks() {
  const {ctx,page,movies}=await context({viewport:{width:360,height:800}});
  try {
    await openUrl(page,'/');
    await phase(page,'closed').waitFor();
    await pageFits(page);
    for(let i=0;i<15 && !await page.locator('.folio-open').evaluate(el=>el===document.activeElement);i++) await page.keyboard.press('Tab');
    assert(await page.locator('.folio-open').evaluate(el=>el===document.activeElement && el.matches(':focus-visible')),'Keyboard cannot reach primary opening control');
    await page.keyboard.press('Enter');await phase(page,'open').waitFor();
    await page.waitForFunction(()=>document.activeElement.id==='couple-names');
    await page.getByRole('button',{name:'English',exact:true}).click();
    await page.reload();await phase(page,'open').waitFor();
    assert.equal(await page.locator('html').getAttribute('lang'),'en');
    await replay(page).click();await phase(page,'closed').waitFor();
    await page.locator('.folio-details').click();await phase(page,'open').waitFor();
    await page.waitForFunction(()=>document.activeElement.id==='details');
    const band=page.locator('#details');
    assert.match(await band.innerText(),/11:00\s*AM/i);
    assert.match(await band.innerText(),/Aangan Wadi/i);
    const box=await band.boundingBox();
    assert(box && box.y>=-2 && box.y<150,'Details did not land near top of screen');
    assert.equal(movies.length,0);
    await page.locator('.film-play').click();
    await page.waitForFunction(()=>document.querySelector('video')?.currentTime>.4);
    const media=await page.locator('video').evaluate(v=>{v.pause();v.currentTime=10;return {controls:v.controls,inline:v.playsInline,ratio:v.videoWidth/v.videoHeight,tracks:[...v.textTracks].filter(t=>t.kind==='captions').map(t=>[t.language,t.mode])};});
    assert(media.controls && media.inline);assert.equal(media.ratio,9/16);
    assert.deepEqual(media.tracks.map(t=>t[0]).sort(),['en','gu']);
    assert(media.tracks.every(t=>t[1]!=='showing'));
    await page.locator('video').evaluate(v=>{v.textTracks.getTrackById('en');for(const t of v.textTracks){if(t.language==='en' && t.kind==='captions') t.mode='showing';}});
    await page.waitForFunction(()=>[...document.querySelector('video').textTracks].some(t=>t.mode==='showing' && t.cues?.length));
    await page.locator('.film-transcript summary').click();
    await page.locator('.film-transcript[open] li').first().waitFor();
    assert.equal(await page.locator('.film-transcript[open] li').count(),story.cues.length);
    await page.getByRole('button',{name:'ગુજરાતી',exact:true}).click();
    assert(await page.locator('video').evaluate(v=>v.paused && Math.abs(v.currentTime-10)<.3));
    assert.match(await page.locator('.film-transcript').innerText(),/મીરા/);
    const [download]=await Promise.all([page.waitForEvent('download'),page.locator('.ceremony-event .calendar-link').click()]);
    assert.equal(download.suggestedFilename(),'hasta-melap.ics');
    assert.match(await readFile(await download.path(),'utf8'),/DTEND:20270220T064500Z/);
    console.log('Passed 360px keyboard, persistence, replay, date shortcut, actual film, captions, transcript, language continuity and calendar download');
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
    assert.match(guestHtml,/rel="canonical" href="[^"]*\/w\/ek-j-dori"/);
    await openUrl(page,'/studio/ek-j-dori');
    await page.locator('.studio-intro').waitFor();
    assert.equal(await page.locator('form').count(),0);
    await page.getByRole('button',{name:'English',exact:true}).click();
    await page.getByRole('link',{name:'Open the demo invitation'}).click();
    await phase(page,'open').waitFor();
    assert.equal(movies.length,0);
    for(const asset of assets.files){
      const res=await page.request.get(origin+'/media/ek-j-dori/'+asset.file);
      assert.equal(res.status(),200);assert.equal(digest(await res.body()),asset.sha256,asset.file);
    }
    console.log('Passed reduced-motion Space activation, hash entry, OG markup, studio navigation and all nine media digests');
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
