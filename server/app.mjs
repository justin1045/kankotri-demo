import express from 'express';
import {rateLimit} from 'express-rate-limit';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {calendar,digest,HttpError,kit,kitData,projection,requireValue,root} from './content.mjs';
import {Wedding,Household,GuestSession,demoHousehold,newSession,replyView,saveInquiry,saveReply} from './store.mjs';

const escapeHtml = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const alive = () => ({$or:[{expiresAt:null},{expiresAt:{$gt:new Date()}}]});
const isLoopbackHost = host => host==='localhost' || host==='127.0.0.1' || host==='::1' || host==='[::1]';
const parseOrigin = value => { try { const u=new URL(value); return (u.protocol==='http:' || u.protocol==='https:') ? u.origin : null; } catch { return null; } };
const story = await kitData('story');
const inventory = new Set((await kitData('assets')).files.map(f=>f.file));
export function createApp({origin='http://localhost:4000',corsOrigins=process.env.CORS_ORIGINS || '',inquiryMode='preview',dist=path.join(root,'dist')}={}) {
  const app=express();
  const publicUrl=new URL(origin);
  const publicOrigin=publicUrl.origin;
  const secure=publicUrl.protocol==='https:';
  const localPreview=!secure && isLoopbackHost(publicUrl.hostname);
  const extraOrigins=new Set((Array.isArray(corsOrigins)?corsOrigins:String(corsOrigins).split(',')).map(s=>parseOrigin(s.trim())).filter(Boolean));
  if (!['preview','live'].includes(inquiryMode)) throw Error('Set INQUIRY_MODE to preview or live');
  app.disable('x-powered-by');
  app.use((req,res,next)=>{
    res.set({'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'});
    if (!localPreview) res.set('X-Frame-Options','DENY');
    if (req.path.startsWith('/api') || req.path.startsWith('/w/') || req.path.startsWith('/studio/')) res.set('Cache-Control','private, no-store');
    const source=req.get('Origin');
    const parsedSource=source?(()=>{try{const u=new URL(source);return (u.protocol==='http:'||u.protocol==='https:')?u:null;}catch{return null;}})():null;
    const allowedSource=!!parsedSource && (parsedSource.origin===publicOrigin || extraOrigins.has(parsedSource.origin) || (localPreview && isLoopbackHost(parsedSource.hostname)));
    if (source) {
      res.set('Vary','Origin');
      if (allowedSource) {
        res.set({
          'Access-Control-Allow-Origin':parsedSource.origin,
          'Access-Control-Allow-Credentials':'true',
          'Access-Control-Allow-Methods':'GET, HEAD, POST, PUT, OPTIONS',
          'Access-Control-Allow-Headers':'Content-Type',
        });
      }
    }
    if (req.method==='OPTIONS') {
      if (source && !allowedSource) return res.status(403).json({code:'origin'});
      return res.status(204).end();
    }
    if (!['GET','HEAD'].includes(req.method)) {
      const fetchSite=req.get('Sec-Fetch-Site');
      // Local Vite/loopback previews and configured CORS origins are checked explicitly above.
      if ((fetchSite==='cross-site' && !allowedSource) || (source && !allowedSource)) return res.status(403).json({code:'origin'});
      if (!req.is('application/json')) return res.status(415).json({code:'invalid'});
    }
    next();
  });
  app.use(express.json({limit:'24kb'}));
  const limit = n => rateLimit({windowMs:15*60000,limit:n,standardHeaders:'draft-7',legacyHeaders:false,message:{code:'limited'}});
  const protect=limit(80), exchangeLimit=limit(25);
  async function wedding(req,res,next) {
    const record=await Wedding.findOne({slug:req.params.slug}).lean();
    requireValue(record,404,'missing');
    req.wedding=record;
    next();
  }
  async function household(req,res,next) {
    const w=req.wedding;
    const secret=(req.get('Cookie') || '').split(';').map(s=>s.trim()).find(s=>s.startsWith('ejd_session='))?.slice(12);
    if (secret && /^[\w-]{43}$/.test(secret)) {
      const session=await GuestSession.findOne({digest:digest(secret),weddingId:w._id,expiresAt:{$gt:new Date()}}).lean();
      if(session) req.household=await Household.findOne({_id:session.householdId,weddingId:w._id,mode:w.content.mode,...alive()}).lean();
    }
    next();
  }
  const base='/api/weddings/:slug';
  app.use(base,wedding,household);
  app.get(base,(req,res)=>res.json({wedding:projection(req.wedding.content,req.household),story,inquiryMode,authenticated:!!req.household}));
  async function setSession(res,w,h) {
    const {secret,expiresAt}=await newSession(w._id,h);
    res.cookie('ejd_session',secret,{httpOnly:true,sameSite:'lax',secure,path:'/api/weddings/'+w.slug,expires:expiresAt});
    res.json(replyView(w.content,h));
  }
  app.post(base+'/demo-session',protect,async(req,res)=>{
    requireValue(req.wedding.content.mode==='demo',403,'invite');
    if(req.household) return res.json(replyView(req.wedding.content,req.household));
    await setSession(res,req.wedding,await demoHousehold(req.wedding));
  });
  app.post(base+'/session',exchangeLimit,async(req,res)=>{
    requireValue(req.wedding.content.mode==='live' && secure,403,'invite');
    const token=req.body?.token;
    requireValue(typeof token==='string' && /^[\w-]{43}$/.test(token),401,'expired');
    const h=await Household.findOne({weddingId:req.wedding._id,mode:'live',inviteSecretHash:digest(token),...alive()}).lean();
    requireValue(h,401,'expired');
    await setSession(res,req.wedding,h);
  });
  app.get(base+'/rsvp',(req,res)=>{
    requireValue(req.household,401,'expired');
    res.json(replyView(req.wedding.content,req.household));
  });
  app.put(base+'/rsvp',protect,async(req,res)=>{
    requireValue(req.household,401,'expired');
    res.json(await saveReply(req.wedding.content,req.household,req.body || {}));
  });
  app.get(base+'/events/:id/calendar.ics',(req,res)=>{
    const w=projection(req.wedding.content,req.household);
    const e=w.events.find(e=>e.id===req.params.id && e.calendar);
    requireValue(e,404,'missing');
    const v=w.venues.find(v=>v.id===e.venueId);
    res.attachment(e.id+'.ics').type('text/calendar; charset=utf-8').send(calendar(w,e,v,req.query.lang==='en'?'en':'gu'));
  });
  app.post('/api/inquiries',limit(30),async(req,res)=>res.json(await saveInquiry(req.body || {},inquiryMode)));
  app.get('/media/ek-j-dori/:file',(req,res)=>{
    requireValue(inventory.has(req.params.file),404,'missing');
    res.sendFile(req.params.file,{root:path.join(kit,'assets'),maxAge:'1d'});
  });
  app.use('/assets',express.static(path.join(dist,'assets'),{immutable:true,maxAge:'1y'}));
  app.use('/licenses',express.static(path.join(dist,'licenses'),{maxAge:'1d'}));
  app.get('/',(req,res)=>res.redirect('/w/ek-j-dori'));
  app.get(['/w/:slug','/studio/:slug'],wedding,async(req,res)=>{
    const w=projection(req.wedding.content);
    const studio=req.path.startsWith('/studio/');
    requireValue(!studio || (w.slug==='ek-j-dori' && w.mode==='demo'),404,'missing');
    const url=publicOrigin+(studio?'/studio/':'/w/')+w.slug;
    const title=studio?'Ek J Dori · Invitation Studio':w.share.title.gu+' · '+w.share.title.en;
    const description=w.share.message.gu+' '+w.share.message.en;
    const hero=w.events.find(e=>e.id===w.tradition.muhuratEventId);
    const v=w.venues.find(v=>v.id===hero?.venueId);
    const fallback=[w.hosts.gu,hero && new Intl.DateTimeFormat('gu-IN',{dateStyle:'long',timeStyle:'short',timeZone:w.timeZone}).format(new Date(hero.start)),v?.name.gu,v?.city.gu].filter(Boolean).join(' · ');
    const metadata='<title>'+escapeHtml(title)+'</title><link rel="canonical" href="'+escapeHtml(url)+'"><meta name="description" content="'+escapeHtml(description)+'">'+
      Object.entries({'og:type':'website','og:title':title,'og:description':description,'og:url':url,'og:image':publicOrigin+w.media.baseUrl+w.media.share,'og:image:width':'1200','og:image:height':'630','og:locale':'gu_IN'}).map(([key,val])=>'<meta property="'+key+'" content="'+escapeHtml(val)+'">').join('')+
      (!studio?'<link rel="preload" as="image" href="'+escapeHtml(w.media.baseUrl+w.media.poster)+'">':'');
    const data=JSON.stringify({wedding:w,story,inquiryMode}).replace(/</g,'\\u003c');
    const html=(await readFile(path.join(dist,'index.html'),'utf8')).replace('<!--meta-->',()=>metadata)
      .replace('<!--boot-->',()=>'<script id="boot" type="application/json">'+data+'</script>')
      .replace('<!--fallback-->',()=>'<h1>'+escapeHtml(title)+'</h1><p>'+escapeHtml(fallback)+'</p>');
    res.type('html').send(html);
  });
  app.use((req,res)=>res.status(404).json({code:'missing'}));
  app.use((err,req,res,next)=>{
    if(res.headersSent) return next(err);
    const status=err instanceof HttpError ? err.status : (err.status===400 || err.status===413 ? err.status : 503);
    if (status===503) console.error('Request unavailable:',err.name);
    const code=err instanceof HttpError ? err.code : status===503 ? 'unavailable' : 'invalid';
    if (req.path.startsWith('/w/') || req.path.startsWith('/studio/')) {
      return res.status(status).type('html').send('<!doctype html><html lang="gu"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>એક જ દોરી</title><main><h1>એક જ દોરી</h1><p>'+ (status===404?'કંકોત્રી મળી નથી. · Invitation unavailable.':'થોડી વાર પછી ફરી પ્રયાસ કરો. · Please try again shortly.')+'</p><a href="">ફરી પ્રયાસ કરો · Retry</a></main></html>');
    }
    res.status(status).json({code,...err.meta});
  });
  return app;
}
