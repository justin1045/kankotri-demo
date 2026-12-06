import React, {useEffect, useId, useState} from 'react';
import IllustratedProgramme from './IllustratedProgramme.jsx';
import ScrollThread from './ScrollThread.jsx';
import Film from './Film.jsx';
import {clock, format, number} from './copy.js';
import './keepsake.css';

function DoriKnot({className='dori-knot'}) {
  const id=useId();
  return <svg className={className} viewBox="0 0 210 34" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id={id+'d'} x1="0%" y1="50%" x2="100%" y2="50%">
        <stop offset="0%" stopColor="#9c7641" stopOpacity=".15"/>
        <stop offset="32%" stopColor="#9c7641"/>
        <stop offset="50%" stopColor="#852f23"/>
        <stop offset="68%" stopColor="#9c7641"/>
        <stop offset="100%" stopColor="#9c7641" stopOpacity=".15"/>
      </linearGradient>
    </defs>
    <path d="M6 17c42 2.2 66-5.5 89-1.2m20 0c23 4.3 47-3.4 89-1.2" stroke={'url(#'+id+'d)'} strokeWidth="1.45" strokeLinecap="round"/>
    <path d="M10 17.5c40 2 62-5.2 85-1.2m20 0c23 4 45-3.2 85-1.2" stroke="#853023" strokeWidth="1.15" strokeDasharray="3.5 3.5" strokeLinecap="round" opacity=".78"/>
    <g transform="translate(105 17)">
      <ellipse cx="0" cy="0" rx="10.5" ry="6.2" stroke="#852f23" strokeWidth="2.1"/>
      <ellipse cx="0" cy="0" rx="10.5" ry="6.2" stroke="#dcb36c" strokeWidth=".95" strokeDasharray="3 2.5"/>
      <path d="M-4.5-3.8c3 2.2 6 5.4 9 7.6M4.5-3.8c-3 2.2-6 5.4-9 7.6" stroke="#6f2218" strokeWidth="2" strokeLinecap="round"/>
      <circle cx="0" cy="0" r="2.9" fill="#883529" stroke="#e4c280" strokeWidth=".95"/>
    </g>
  </svg>;
}

function Garland({baseUrl='/media/ek-j-dori/', className='toran-thread'}) {
  return <img className={className} src={baseUrl+'toran-marigold-garland.webp'} width="1200" height="280" decoding="async" loading="lazy" alt="" aria-hidden="true"/>;
}

function Countdown({start,lang,t}) {
  const target=Date.parse(start);
  const [now,setNow]=useState(Date.now);
  useEffect(()=>{
    let timer;
    function refresh() {
      window.clearTimeout(timer);
      if(document.hidden) return;
      const time=Date.now(), remaining=target-time;
      setNow(time);
      if(remaining>0) timer=window.setTimeout(refresh,remaining%60000 || 60000);
    }
    refresh();
    document.addEventListener('visibilitychange',refresh);
    return ()=>{
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange',refresh);
    };
  },[target]);
  const minutes=Math.max(0,Math.ceil((target-now)/60000));
  if(!minutes) return <p className="muhurat-reached">{t.muhuratReached}</p>;
  const values=[[Math.floor(minutes/1440),t.countdownDays],[Math.floor(minutes/60)%24,t.countdownHours],[minutes%60,t.countdownMinutes]];
  return <div className="muhurat-countdown" aria-live="off">
    <span>{t.countdownLabel}</span><dl>{values.map(([count,label])=>{
      const digits=number(count,lang);
      const localized=lang==='gu'?digits.replace(/[0-9]/g,c=>'૦૧૨૩૪૫૬૭૮૯'[Number(c)]):digits;
      return <div key={label}><dt>{label}</dt><dd>{localized}</dd></div>;
    })}</dl>
  </div>;
}

function Muhurat({w,t,lang}) {
  const ceremony=w.events.find(event=>event.id===w.tradition.muhuratEventId);
  const venue=w.venues.find(place=>place.id===ceremony?.venueId);
  if (!ceremony) return null;
  return <section className="muhurat-slip" id="details" tabIndex={-1} aria-label={t.details}>
    <div className="muhurat-hour"><span>{t.ceremony} · {ceremony.title[lang]}</span><strong><time dateTime={ceremony.start}>{clock(w,ceremony.start,lang)}</time></strong></div>
    <div className="muhurat-details">
      <div className="muhurat-meta"><span>{t.date}</span><strong>{format(w,ceremony.start,lang,{day:'numeric',month:'long',year:'numeric'})}</strong></div>
      {venue && <div className="muhurat-meta"><span>{t.venue}</span><a href="#venue">{venue.name[lang]}, {venue.city[lang]}</a></div>}
    </div>
    <Countdown start={ceremony.start} {...{lang,t}}/>
  </section>;
}

function Portraits({w,lang,t}) {
  return <div className="family-album-frames">
    <div className="family-portraits">{w.couple.map((person,i)=>{
      const parents=[person.mother?.[lang],person.father?.[lang]].filter(Boolean);
      return <figure key={person.id}>
        <span className="portrait-mat">
          <span className="portrait-corner pc-tl" aria-hidden="true"/>
          <span className="portrait-corner pc-tr" aria-hidden="true"/>
          <span className="portrait-corner pc-bl" aria-hidden="true"/>
          <span className="portrait-corner pc-br" aria-hidden="true"/>
          <img src={w.media.baseUrl+w.media.portraits[i]} width="840" height="1260" loading="lazy" alt={person.name[lang]}/>
        </span>
        <figcaption><strong>{person.name[lang]}</strong>{parents.length>0 && <span>{t.parents} · {parents.join(' '+t.and+' ')}</span>}</figcaption>
      </figure>;
    })}</div>
    <svg className="portraits-dori" viewBox="0 0 320 26" aria-hidden="true" fill="none">
      <path d="M48 6c52 19 172 19 224 0" stroke="#8f382a" strokeWidth="1.25" strokeDasharray="3 3" strokeLinecap="round" opacity=".78"/>
      <path d="M52 7c50 18 166 18 216 0" stroke="#c39a56" strokeWidth=".95" strokeLinecap="round" opacity=".72"/>
      <circle cx="160" cy="15.5" r="2.5" fill="#883529"/>
      <circle cx="160" cy="15.5" r="4.6" stroke="#c39a56" strokeWidth=".8"/>
    </svg>
  </div>;
}

function FamilyClosing({w,lang,t,onReplay}) {
  const [shareState,setShareState]=useState('');
  const url=document.querySelector('link[rel="canonical"]')?.href || location.origin+'/w/'+w.slug;
  const ceremony=w.events.find(event=>event.id===w.tradition.muhuratEventId);
  const venue=w.venues.find(place=>place.id===ceremony?.venueId);
  const names=w.couple.map(person=>person.name[lang]).join(' '+t.and+' ');
  const message=[names,ceremony && format(w,ceremony.start,lang,{day:'numeric',month:'long',year:'numeric'})+' · '+clock(w,ceremony.start,lang),venue && [venue.name[lang],venue.city[lang]].join(', ')].filter(Boolean).join('\n');
  useEffect(()=>{
    if(shareState!=='copied') return;
    const timer=window.setTimeout(()=>setShareState(''),4500);
    return ()=>window.clearTimeout(timer);
  },[shareState]);
  async function copyLink() {
    try {await navigator.clipboard.writeText(url);setShareState('copied');}
    catch {setShareState('manual');}
  }
  async function share() {
    setShareState('');
    if(navigator.share) {
      try{await navigator.share({title:w.share.title[lang],text:message,url});return;}
      catch(error){if(error.name==='AbortError') return;}
    }
    await copyLink();
  }
  return <footer className="keepsake-footer">
    <DoriKnot className="closing-knot"/>
    <p>{w.invitation.closing?.[lang]}</p><span>{w.hosts[lang]}</span>
    <div className="keepsake-links">
      <a className="share-whatsapp" href={'https://wa.me/?text='+encodeURIComponent(message+'\n'+url)} target="_blank" rel="noopener noreferrer">{t.shareWhatsApp}<span aria-hidden="true">↗</span></a>
      <button onClick={share}>{navigator.share?t.share:t.copyInviteLink}</button>
      <button className="replay-opening" onClick={onReplay}>{t.replayOpening}</button>
    </div>
    <div className="share-toast" role="status">{shareState==='copied'?t.copyDone:''}</div>
    {shareState==='manual' && <label className="manual-share">{t.copyManual}<input readOnly value={url} onFocus={e=>e.target.select()}/></label>}
    <div className="keepsake-colophon"><span>{t.fictional}</span>{w.studioPath && <a href={w.studioPath}>{t.studio}</a>}</div>
  </footer>;
}

function DockIcon({kind, active}) {
  if (kind==='details') return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/></svg>;
  if (kind==='programme') return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="5.5" width="16" height="14.5" rx="1.5"/><path d="M8 3.5v4m8-4v4M4.5 10h15M8.5 14h7"/></svg>;
  if (kind==='story') return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round"><rect x="6" y="3.5" width="12" height="17" rx="1.5"/><path d="m10.5 9.5 4 2.5-4 2.5z"/></svg>;
  if (kind==='venue') return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20.5s6-5.4 6-10.5a6 6 0 1 0-12 0c0 5.1 6 10.5 6 10.5Z"/><circle cx="12" cy="10" r="2"/></svg>;
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round"><path d="M4.5 9.5h3.8l4.7-4v13l-4.7-4H4.5z"/>{active ? <path d="M16 9q2.8 3 0 6m2.8-8.5q5.2 5.5 0 11"/> : <path d="m16.5 9.5 4 5m0-5-4 5"/>}</svg>;
}

function BottomDock({t, active, yieldDock, audioEnabled, audioAvailable, onToggleAudio, onSelect}) {
  const items=[
    ['details', t.navMuhurat],
    ['programme', t.navProgramme],
    ['story', t.navFilm],
    ['venue', t.navVenue],
  ];
  return <nav className="bottom-dock" data-dock-yield={yieldDock?'true':'false'} aria-label={t.navLandmark}>
    {items.map(([id, label]) => <a key={id} href={'#'+id} className="dock-item"
      aria-current={active===id ? 'location' : undefined}
      onClick={() => onSelect(id)}>
      <DockIcon kind={id}/><span>{label}</span>
    </a>)}
    {audioAvailable && <button type="button" className="dock-item dock-sound"
      aria-pressed={!!audioEnabled} aria-label={t.coverSound+' · '+(audioEnabled?t.coverSoundOn:t.coverSoundOff)}
      onClick={onToggleAudio}>
      <DockIcon kind="sound" active={audioEnabled}/><span>{t.navSound}</span>
    </button>}
  </nav>;
}

export default function Keepsake({w,story,t,lang,elder=false,guestInvite=null,open=true,focusRing='on',audioEnabled=false,audioAvailable=false,onToggleAudio,onReplay}) {
  const [active,setActive]=useState('details');
  const [yieldDock,setYieldDock]=useState(false);

  const suffix=guestInvite?.honorific==='family'?t.withFamily
    :guestInvite?.honorific==='couple'?t.withCouple
    :guestInvite?.honorific==='solo'?t.withSolo:'';
  const greeting=guestInvite?.name?[t.addressedPrefix,guestInvite.name,suffix].filter(Boolean).join(' '):'';
  const ceremony=w.events.find(event=>event.id===w.tradition.muhuratEventId);
  const ceremonyVenue=w.venues.find(place=>place.id===ceremony?.venueId);
  const mandapBadge=ceremonyVenue
    ? (lang==='gu'
      ? `${ceremonyVenue.city.gu} · ૨૦.૦૨.૨૦૨૭`
      : `${ceremonyVenue.city.en.toUpperCase()} · 20.02.2027`)
    : '';

  useEffect(()=>{
    if(!open) return;
    const ids=['details','programme','story','venue'];
    const nodes=ids.map(id=>document.getElementById(id)).filter(Boolean);
    if(!nodes.length) return;
    let raf=0;
    function syncFromPosition() {
      raf=0;
      const hash=window.location.hash.slice(1);
      if(window.scrollY<80 && (!hash || hash==='details')) setActive('details');
      else if(window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-24) setActive('venue');
      else {
        const line=Math.max(96,window.innerHeight*.34);
        let current='details';
        for(const node of nodes) {
          if(node.getBoundingClientRect().top<=line) current=node.id;
        }
        setActive(current);
      }
      // On narrow mobile screens, yield dock whenever the film poster or CTA occupies the lower thumb zone
      const filmFrame=document.querySelector('#story .film-frame');
      const filmActions=document.querySelector('#story .film-actions');
      const lowerBound=filmActions||filmFrame;
      if(filmFrame && lowerBound && window.innerWidth<=820) {
        const frameRect=filmFrame.getBoundingClientRect();
        const bottomRect=lowerBound.getBoundingClientRect();
        const inStoryZone=frameRect.top < window.innerHeight - 40 && bottomRect.bottom > window.innerHeight - 135;
        setYieldDock(inStoryZone);
      } else {
        setYieldDock(false);
      }
    }
    const schedule=()=>{if(!raf) raf=requestAnimationFrame(syncFromPosition);};
    const observer=window.IntersectionObserver ? new IntersectionObserver(schedule,{rootMargin:'-12% 0px -12% 0px',threshold:[0,.25,.6]}) : null;
    nodes.forEach(node=>observer?.observe(node));
    const filmFrame=document.querySelector('#story .film-frame');
    const filmActions=document.querySelector('#story .film-actions');
    if(filmFrame && observer) observer.observe(filmFrame);
    if(filmActions && observer) observer.observe(filmActions);
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',schedule,{passive:true});
    window.addEventListener('hashchange',schedule);
    syncFromPosition();
    return ()=>{
      observer?.disconnect();
      window.removeEventListener('scroll',schedule);
      window.removeEventListener('resize',schedule);
      window.removeEventListener('hashchange',schedule);
      cancelAnimationFrame(raf);
    };
  },[open,lang,elder]);

  return <main id="main" className="keepsake" data-focus-ring={focusRing} lang={lang}>
    <ScrollThread lang={lang} elder={elder}/>
    <article className="open-folio" aria-labelledby="couple-names">
      <div className="spread-copy-leaf">
        <div className="keepsake-inscription">
          {w.tradition.invocation?.[lang] && <p className="keepsake-invocation"><span aria-hidden="true">◆</span>{w.tradition.invocation[lang]}<span aria-hidden="true">◆</span></p>}
          <h1 id="couple-names" tabIndex={-1}>
            <span>{w.couple[0].name[lang]}</span>
            <i><b></b>{lang==='gu'?t.and:'&'}<b></b></i>
            <span>{w.couple[1].name[lang]}</span>
          </h1>
          <DoriKnot/>
          <p className="keepsake-hosts">{w.hosts[lang]}</p>
          {greeting && <p className="keepsake-guestline">{greeting}</p>}
          <p className="keepsake-welcome">{w.invitation.body[lang]}</p>
        </div>
        <Muhurat {...{w,t,lang}}/>
      </div>
      <div className="spread-art-leaf">
        <figure className="kite-frontispiece">
          <img src={w.media.baseUrl+'hero-kites-spread.webp'} height="1000" width="800" decoding="async" alt={t.heroIllustration}/>
        </figure>
      </div>
    </article>
    <div className="keepsake-garland-bridge"><Garland baseUrl={w.media.baseUrl} className="toran-thread bridge-garland"/></div>
    <div className="keepsake-programme"><IllustratedProgramme {...{w,t,lang}}/></div>
    <section className="family-album">
      <div className="album-leaf"><h2>{w.invitation.heading?.[lang] || t.invitation}</h2>
        {w.invitation.tahuko?.[lang] && <blockquote>{w.invitation.tahuko[lang]}</blockquote>}
        <Portraits {...{w,t,lang}}/>
      </div>
      <div className="film-leaf"><h2>{t.story}</h2><Film w={w} story={story} labels={t} lang={lang}/></div>
    </section>
    <section className="mandap-sheet" id="venue">
      <div className="mandap-picture"><img loading="lazy" src={w.media.baseUrl+w.media.mandap} width="510" height="1024" alt=""/></div>
      <div className="mandap-copy">
        <img className="mandap-etching" src={w.media.baseUrl+'venue-jharokha-etching.webp'} width="900" height="1100" loading="lazy" decoding="async" alt="" aria-hidden="true"/>
        <div className="mandap-inner">
          <Garland baseUrl={w.media.baseUrl}/>
          {mandapBadge && <p className="mandap-monogram">{mandapBadge}</p>}
          <p className="keepsake-hosts">{t.venue}</p>
          {w.venues.map(v=><div key={v.id}><h2>{v.name[lang]}</h2><p className="mandap-city">{v.city[lang]}</p>{v.address?.[lang] && <p>{v.address[lang]}</p>}
            {v.arrivalNote?.[lang] && <p className="small">{v.arrivalNote[lang]}</p>}
            {v.verifiedPin && v.mapUrl?<a className="venue-route" href={v.mapUrl} target="_blank" rel="noreferrer">{t.map} ↗</a>:<p className="small route-note">{t.directionsPending}</p>}</div>)}
          {w.publicContact && <p className="mandap-contact">{w.publicContact.label?.[lang]} · {w.publicContact.value}</p>}
        </div>
      </div>
    </section>
    <FamilyClosing {...{w,t,lang,onReplay}}/>
    {open && <BottomDock t={t} active={active} yieldDock={yieldDock} audioEnabled={audioEnabled} audioAvailable={audioAvailable} onToggleAudio={onToggleAudio} onSelect={setActive}/>}
  </main>;
}
