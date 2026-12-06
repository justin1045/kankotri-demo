import path from 'node:path';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {calendar, programmeCalendar, checkFilm, digest, kit, kitData, projection, validateWedding} from '../server/content.mjs';
import {renderPage} from '../server/page.mjs';

export function staticDemo() {
  return {
    name:'standalone-kankotri-demo',
    async writeBundle({dir}) {
      const seed=validateWedding(await kitData('wedding.demo'));
      if(seed.mode!=='demo') throw Error('Static export requires the fictional demo.');
      await checkFilm(seed);
      const wedding=projection(seed);
      const output=async (name,bytes)=>{
        const file=path.join(dir,name);
        await mkdir(path.dirname(file),{recursive:true});
        await writeFile(file,bytes);
      };
      for(const asset of (await kitData('assets')).files) {
        if(!/^[a-z0-9.-]+$/.test(asset.file)) throw Error('Invalid media filename');
        const bytes=await readFile(path.join(kit,'assets',asset.file));
        if(digest(bytes)!==asset.sha256) throw Error('Unexpected media content: '+asset.file);
        await output(wedding.media.baseUrl.slice(1)+asset.file,bytes);
      }
      for(const event of wedding.events.filter(e=>e.calendar)) {
        const venue=wedding.venues.find(v=>v.id===event.venueId);
        event.calendarFiles={};
        for(const lang of seed.locales) {
          const name='calendar/'+wedding.slug+'/'+lang+'/'+event.id+'.ics';
          await output(name,calendar(wedding,event,venue,lang));
          event.calendarFiles[lang]='/'+name;
        }
      }
      wedding.calendarFiles={};
      for(const lang of seed.locales) {
        const name='calendar/'+wedding.slug+'/'+lang+'/all.ics';
        await output(name,programmeCalendar(wedding,lang));
        wedding.calendarFiles[lang]='/'+name;
      }
      const template=await readFile(path.join(dir,'index.html'),'utf8');
      await output('app-shell.html',template);
      const host=process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
      const origin=host?'https://'+host:'';
      const boot={wedding,story:await kitData('story'),staticDemo:true};
      const invitation=renderPage(template,boot,false,origin);
      await output('index.html',invitation);
      await output('w/'+wedding.slug+'/index.html',invitation);
      await output('studio/'+wedding.slug+'/index.html',renderPage(template,boot,true,origin));
    }
  };
}
