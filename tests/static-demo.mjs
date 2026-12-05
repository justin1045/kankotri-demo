import assert from 'node:assert/strict';
import path from 'node:path';
import {access} from 'node:fs/promises';
import {once} from 'node:events';
import express from 'express';
import {chromium} from 'playwright-core';
import {kitData,root,digest} from '../server/content.mjs';

let server,browser;
try {
  let origin=process.env.STATIC_DEMO_URL;
  if(!origin) {
    server=express().use(express.static(path.join(root,'dist'))).listen(0,'127.0.0.1');
    await once(server,'listening');
    origin='http://127.0.0.1:'+server.address().port;
  }
  const paths=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/google-chrome','/usr/bin/chromium','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'];
  let executablePath;
  for(const p of paths.filter(Boolean)){try{await access(p);executablePath=p;break;}catch{}}
  assert(executablePath,'Set CHROME_PATH to an installed Chromium browser');
  browser=await chromium.launch({executablePath,headless:true});
  const page=await browser.newPage({viewport:{width:360,height:800}});
  const failures=[],movies=[];
  page.on('pageerror',e=>failures.push(e.message));
  page.on('response',r=>{if(r.status()>=400) failures.push(r.status()+' '+r.url());});
  page.on('request',r=>{if(r.url().includes('/api/')) failures.push(r.url());if(r.url().endsWith('.mp4')) movies.push(r.url());});
  for(const route of ['/','/w/ek-j-dori']) {
    assert.equal((await page.goto(origin+route)).status(),200);
    await page.locator('.film-play').waitFor();
    assert.equal(await page.locator('.day li').count(),5);
    assert.equal(await page.locator('button.mast-rsvp').count(),0);
  }
  assert.equal(movies.length,0);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.getByRole('button',{name:'English',exact:true}).click();
  const calendar=await page.locator('.ceremony-event .calendar-link').getAttribute('href');
  assert.match(await (await page.request.get(origin+calendar)).text(),/DTSTART:20270220T053000Z/);
  await page.locator('.film-play').click();
  await page.waitForFunction(()=>document.querySelector('video').currentTime>.3);
  assert.equal((await page.goto(origin+'/studio/ek-j-dori')).status(),200);
  await page.locator('.studio-intro').waitFor();
  assert.equal(await page.locator('form').count(),0);
  await page.getByRole('link',{name:'Open the demo invitation'}).click();
  await page.locator('.film-play').waitFor();
  assert.deepEqual(failures,[]);
  for(const asset of (await kitData('assets')).files){
    const res=await page.request.get(origin+'/media/ek-j-dori/'+asset.file);
    assert.equal(res.status(),200);
    assert.equal(digest(await res.body()),asset.sha256,asset.file);
  }
  console.log('Verified '+origin+' · guest and studio routes, both languages, film playback, 9 media digests, calendar and zero API requests.');
} finally {
  await browser?.close();
  if(server) await new Promise(resolve=>server.close(resolve));
}
