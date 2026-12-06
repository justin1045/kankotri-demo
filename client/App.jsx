import React, {useEffect, useRef, useState} from 'react';
import Film from './Film.jsx';
import FolioCover from './FolioCover.jsx';
import Keepsake from './Keepsake.jsx';
import Rsvp from './Rsvp.jsx';
import Studio from './Studio.jsx';
import {clock, format, labels} from './copy.js';
import {usePaperAudio} from './paper-audio.js';

function readGuestInvite() {
  try {
    const params=new URLSearchParams(window.location.search);
    const raw=(params.get('to') || params.get('guest') || '').replace(/[\u0000-\u001F\u007F]/g,'').replace(/\s+/g,' ').trim();
    if(!raw) return null;
    const wParam=(params.get('with') || '').toLowerCase();
    const honorific=['family','couple','solo'].includes(wParam)?wParam:'';
    return {name:raw.slice(0,42), honorific};
  } catch { return null; }
}

function Kite({className=''}) {
  return <svg aria-hidden="true" className={className} viewBox="0 0 52 54" fill="none">
    <path d="M28 3 48 20 28 42 8 20Z" stroke="currentColor" strokeWidth="1.7"/>
    <path d="M28 3v39M8 20Q27 10 48 20M28 42l-4 6 8-1-4-5ZM26 48c-6 8-15 1-23 3" stroke="currentColor" strokeWidth="1.4"/>
    <path d="m29 6 15 12q-7-3-15-3Z" fill="currentColor" opacity=".65"/>
  </svg>;
}

export function Programme({w,lang,t}) {
  const groups=new Map();
  for(const event of w.events) {
    const date=format(w,event.start,lang,{weekday:'long',day:'numeric',month:'long'});
    if(!groups.has(date)) groups.set(date,[]);
    groups.get(date).push(event);
  }
  return <section id="programme" className="programme page-width"><div className="section-heading"><h2>{t.programme}</h2><p>{t.localTime}</p></div>
    {groups.size===0 && <p>{t.empty}</p>}
    <div className="days">{Array.from(groups,([day,events])=><div key={events[0].id} className="day"><h3>{day}</h3><ol>{events.map(e=>{
      const v=w.venues.find(v=>v.id===e.venueId);
      const ceremony=e.id===w.tradition.muhuratEventId;
      return <li key={e.id} className={ceremony?'ceremony-event event-'+e.id:'event-'+e.id}>
        <div className="event-top"><div><span className="event-time">{clock(w,e.start,lang)} – {clock(w,e.end,lang)}</span><h4>{e.title[lang]}</h4></div>
        {e.calendar && <a className="calendar-link" download={e.id+'.ics'} href={e.calendarFiles?.[lang] ?? '/api/weddings/'+w.slug+'/events/'+e.id+'/calendar.ics?lang='+lang} aria-label={t.calendar+' · '+e.title[lang]} title={t.calendar}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M7.5 2.5v5m9-5v5M3.5 10h17M12 12v6m-3-3h6"/></svg></a>}</div>
        <p>{e.guestNote?.[lang]}</p>{v && w.venues.length>1 && <a href="#venue">{v.name[lang]}</a>}
      </li>;
    })}</ol></div>)}</div></section>;
}

function Wedding({w,story,t,lang,openReply}) {
  const ceremony=w.events.find(e=>e.id===w.tradition.muhuratEventId);
  const venue=w.venues.find(v=>v.id===ceremony?.venueId);
  const family=[...w.couple].sort((a,b)=>(w.tradition.hostOrder?.indexOf(a.id) ?? 0)-(w.tradition.hostOrder?.indexOf(b.id) ?? 0));
  const shareUrl=document.querySelector('link[rel="canonical"]')?.href || location.origin+'/w/'+w.slug;
  const [shareState,setShareState]=useState('');
  async function share() {
    setShareState('');
    if(navigator.share) {
      try {await navigator.share({title:w.share.title[lang],text:w.share.message[lang],url:shareUrl});return;}
      catch(err){if(err.name==='AbortError') return;}
    }
    try {await navigator.clipboard.writeText(shareUrl);setShareState('copied');} catch {setShareState('manual');}
  }
  return <main id="main">
    <div className="spread page-width"><div className="film-column"><Film w={w} story={story} labels={t} lang={lang}/></div>
      <section className="letter" id="details" aria-labelledby="couple-names">
        <div className="letter-frame"><span className="corner c1"/><span className="corner c2"/><span className="corner c3"/><span className="corner c4"/>
          {w.tradition.invocation?.[lang] && <p className="invocation"><span>॥</span> {w.tradition.invocation[lang]} <span>॥</span></p>}
          <div className="cameos" aria-hidden="true">{w.media.portraits.map(p=><img alt="" key={p} src={w.media.baseUrl+p} width="840" height="1260"/>)}</div>
          <h1 id="couple-names"><span>{w.couple[0].name[lang]}</span><i><b/>{lang==='gu'?t.and:'&'}<b/></i><span>{w.couple[1].name[lang]}</span></h1>
          <p className="letter-hosts">{w.hosts[lang]}</p>
          <div className="thread-divider" aria-hidden="true"><svg viewBox="0 0 220 23"><path d="M1 17C52 21 67 4 105 12c41 10 72 1 114-7" fill="none" stroke="currentColor"/><path d="m109 9 4 4-4 4-4-4z" fill="currentColor"/></svg></div>
          {ceremony && <div className="ceremony-summary"><p className="eyebrow">{t.ceremony}</p><p className="ceremony-date">{format(w,ceremony.start,lang,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</p><p>{clock(w,ceremony.start,lang)}{venue && <> <span className="dot">·</span> <a href="#venue">{venue.name[lang]}, {venue.city[lang]}</a></>}</p></div>}
          {w.tradition.tithi?.[lang] && <p>{w.tradition.tithi[lang]}</p>}
          <div className="letter-actions">{openReply && <button className="btn" onClick={openReply}>{t.rsvp}</button>}<a className={openReply?'text-link':'btn'} href="#programme">{t.events}</a></div>
        </div>
      </section></div>
    <section className="family-band"><div className="page-width family-columns"><div><p className="eyebrow">{t.family}</p><h2>{w.invitation.heading?.[lang] || t.invitation}</h2><p>{w.invitation.body[lang]}</p></div><div>{w.invitation.tahuko?.[lang] && <blockquote>{w.invitation.tahuko[lang]}</blockquote>}
      <div className="parent-lines">{family.map(person=>{const names=[person.mother?.[lang],person.father?.[lang]].filter(Boolean);return names.length>0 && <p key={person.id}><strong>{person.name[lang]}</strong><br/>{t.parents} · {names.join(' '+t.and+' ')}</p>;})}</div></div></div></section>
    <Programme {...{w,lang,t}}/>
    <section className="venue page-width" id="venue"><div className="venue-art"><img src={w.media.baseUrl+w.media.mandap} loading="lazy" alt="" width="510" height="1024"/></div>
    <div className="venue-copy"><p className="eyebrow">{t.venue}</p>{w.venues.map(v=><div key={v.id}><h2>{v.name[lang]}</h2><p className="venue-city">{v.city[lang]}</p>{v.address?.[lang] && <p>{v.address[lang]}</p>}{v.arrivalNote?.[lang] && <p>{v.arrivalNote[lang]}</p>}{v.verifiedPin && v.mapUrl?<a className="btn-secondary" target="_blank" rel="noreferrer" href={v.mapUrl}>{t.map}</a>:<p className="small">{t.directionsPending}</p>}</div>)}
    {w.publicContact && <p>{w.publicContact.label?.[lang]} · {w.publicContact.value}</p>}
    </div></section>
    <div className="closing page-width"><div><p>{w.invitation.closing?.[lang]}</p><span>{w.hosts[lang]}</span></div><div className="closing-actions">{openReply && <button className="btn" onClick={openReply}>{t.rsvp}</button>}<button className={openReply?'btn-secondary':'btn'} onClick={share}>{t.share}</button></div>
    {shareState==='copied' && <p role="status">{t.copyDone}</p>}{shareState==='manual' && <label>{t.copyManual}<input readOnly value={shareUrl} onFocus={e=>e.target.select()}/></label>}</div>
    {w.studioPath && <footer className="site-footer page-width"><span>{t.fictional}</span><a href={w.studioPath}>{t.studio}</a></footer>}
  </main>;
}

export default function App({initialWedding:w,story,inquiryMode,route,loading,initError,onRetry,authenticated,staticDemo=false}) {
  const [lang,setLang]=useState(()=>{try{return sessionStorage.getItem('ejd-language') || w?.defaultLocale || 'gu';}catch{return 'gu';}});
  const [rsvpOpen,setRsvpOpen]=useState(false),[offline,setOffline]=useState(!navigator.onLine);
  const studio=route==='studio';
  const folio=staticDemo && !studio && !!w;
  const openKey='ejd-folio-open-'+(w?.slug || 'ek-j-dori');
  const [phase,setPhase]=useState(()=>{
    if(!folio) return 'open';
    try {
      if(window.location.hash && window.location.hash.length>1) {
        sessionStorage.setItem(openKey,'1');
        return 'open';
      }
      return sessionStorage.getItem(openKey)==='1'?'open':'closed';
    } catch { return 'closed'; }
  });
  const [opening,setOpening]=useState(false);
  const [elder,setElder]=useState(()=>{try{return localStorage.getItem('ejd-elder-reading')==='true';}catch{return false;}});
  const [guestInvite]=useState(readGuestInvite);
  const [focusRing,setFocusRing]=useState('on');
  const usedKeyboard=useRef(false);
  const openTimer=useRef(null);
  const pendingAction=useRef(null);
  const audio=usePaperAudio();
  const t=labels(lang);
  useEffect(()=>{const change=()=>setOffline(!navigator.onLine);window.addEventListener('online',change);window.addEventListener('offline',change);return ()=>{window.removeEventListener('online',change);window.removeEventListener('offline',change);};},[]);
  useEffect(()=>{document.documentElement.lang=lang;if(w) document.title=route==='studio'?t.studioName+' · '+w.title[lang]:w.share.title[lang];try{sessionStorage.setItem('ejd-language',lang);}catch{}},[lang,w,route]);
  useEffect(()=>{document.documentElement.dataset.elder=elder?'true':'false';try{localStorage.setItem('ejd-elder-reading',String(elder));}catch{}},[elder]);
  useEffect(()=>()=>{if(openTimer.current) clearTimeout(openTimer.current);},[]);
  useEffect(()=>{
    const onKey=()=>{usedKeyboard.current=true;setFocusRing('on');};
    const onPointer=()=>{usedKeyboard.current=false;setFocusRing('off');};
    window.addEventListener('keydown',onKey,{passive:true,capture:true});
    window.addEventListener('pointerdown',onPointer,{passive:true,capture:true});
    return ()=>{window.removeEventListener('keydown',onKey,true);window.removeEventListener('pointerdown',onPointer,true);};
  },[]);
  useEffect(()=>{
    if(!folio) return;
    if(phase==='open') {
      const action=pendingAction.current;
      pendingAction.current=null;
      if(action==='details') {
        const el=document.getElementById('details');
        if(el) { el.scrollIntoView({block:'start'}); el.focus({preventScroll:true}); }
      } else if(action==='couple') {
        window.scrollTo(0,0);
        document.getElementById('couple-names')?.focus({preventScroll:true});
      } else if(window.location.hash && window.location.hash.length>1) {
        const target=document.getElementById(window.location.hash.slice(1));
        target?.scrollIntoView({block:'start'});
      }
    } else if(phase==='closed' && pendingAction.current==='replay') {
      pendingAction.current=null;
      document.querySelector('.folio-open')?.focus({preventScroll:true});
    }
  },[folio,phase]);

  function openInvitation() {
    if(opening || phase==='open') return;
    setFocusRing(usedKeyboard.current?'on':'off');
    try { navigator.vibrate?.(10); } catch {}
    setOpening(true);
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(openTimer.current) clearTimeout(openTimer.current);
    openTimer.current=setTimeout(()=>{
      openTimer.current=null;
      try { sessionStorage.setItem(openKey,'1'); } catch {}
      pendingAction.current='couple';
      setOpening(false);
      setPhase('open');
    },reduced?240:1050);
  }
  function openDetails() {
    if(openTimer.current) { clearTimeout(openTimer.current); openTimer.current=null; }
    setFocusRing(usedKeyboard.current?'on':'off');
    try { sessionStorage.setItem(openKey,'1'); } catch {}
    pendingAction.current='details';
    setOpening(false);
    setPhase('open');
  }
  function replayOpening() {
    if(openTimer.current) { clearTimeout(openTimer.current); openTimer.current=null; }
    try { sessionStorage.removeItem(openKey); } catch {}
    if(window.location.hash) window.history.replaceState(null,'',window.location.pathname+window.location.search);
    window.scrollTo(0,0);
    pendingAction.current='replay';
    setOpening(false);
    setPhase('closed');
  }

  const readingControl=<button type="button" className="reading-scale" aria-pressed={elder} aria-label={t.elderReading} onClick={()=>setElder(v=>!v)}>
    <span>A</span><span className="reading-sep" aria-hidden="true">/</span><span className="reading-plus" aria-hidden="true">A+</span>
  </button>;

  if(folio) {
    return <div className="folio-experience" data-phase={phase} data-opening-sheet={opening?'true':'false'}>
      <div className="folio-sheet-shell" inert={phase!=='open' || undefined}>
        <a className="skip-link" href="#details">{t.skip}</a>
        <header className="whisper-strip"><div className="page-width whisper-inner">
          <a className="whisper-mark" href="#main"><Kite className="brand-kite"/><span>{w.title[lang]}</span></a>
          <div className="whisper-controls">
            <div className="language" role="group" aria-label={t.language}>{[['gu','ગુજરાતી'],['en','English']].map(([l,label])=><button key={l} lang={l} aria-pressed={lang===l} onClick={()=>setLang(l)}>{label}</button>)}</div>
            {readingControl}
          </div>
        </div></header>
        <Keepsake w={w} story={story} t={t} lang={lang} elder={elder} guestInvite={guestInvite} open={phase==='open'} focusRing={focusRing}
          audioEnabled={audio.enabled} audioAvailable={audio.available} onToggleAudio={audio.toggle} onReplay={replayOpening}/>
      </div>
      {phase==='closed' && <FolioCover w={w} lang={lang} t={t} guestInvite={guestInvite} opening={opening} onOpen={openInvitation} onDetails={openDetails} onLanguage={setLang}
        readingControl={readingControl} audioEnabled={audio.enabled} onToggleAudio={audio.available?audio.toggle:null} onOpeningSound={audio.playOpening}/>}
    </div>;
  }

  return <div><a className="skip-link" href={studio?'#main':'#details'}>{t.skip}</a>
    <header className="masthead"><div className="page-width mast-inner"><a className="wordmark" href={studio?'/studio/'+w?.slug:'#main'}><Kite className="brand-kite"/><span>{studio?t.studioName:w?.title[lang] || t.invitation}<small>{studio?w?.title[lang]:w?.hosts[lang]}</small></span></a>
      {w && !studio && <nav className="desktop-nav"><a href="#story">{t.story}</a><a href="#programme">{t.events}</a><a href="#venue">{t.venue}</a></nav>}
      <div className="language" role="group" aria-label={t.language}>{[['gu','ગુજરાતી'],['en','English']].map(([l,label])=><button key={l} lang={l} aria-pressed={lang===l} onClick={()=>setLang(l)}>{label}</button>)}</div>
      {w && !studio && (staticDemo?<a className="mast-rsvp" href="#details">{t.details}</a>:<button className="mast-rsvp" aria-label={t.rsvp} onClick={()=>setRsvpOpen(true)}><span className="long-label">{t.rsvp}</span><span className="short-label">{t.shortRsvp}</span></button>)}
    </div></header>
    {!staticDemo && (offline || initError) && <div className="status-banner" role="status">{offline?t.offlineBanner:t[initError] || t.unavailable} {initError && <button onClick={onRetry}>{t.retry}</button>}</div>}
    {!w?<main className="state-panel" id="main"><h1>{t.invitation}</h1><p>{loading?t.loading:t[initError] || t.unavailable}</p></main>:studio?<Studio w={w} lang={lang} t={t} mode={inquiryMode} staticDemo={staticDemo}/>:<Wedding {...{w,story,lang,t}} openReply={staticDemo?null:()=>setRsvpOpen(true)}/>}
    {rsvpOpen && <Rsvp {...{w,lang,t,authenticated}} onClose={()=>setRsvpOpen(false)}/>}
  </div>;
}
