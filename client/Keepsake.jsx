import React, {useState} from 'react';
import {Programme} from './App.jsx';
import Film from './Film.jsx';
import {clock, format} from './copy.js';
import './keepsake.css';

function DoriKnot({className='dori-knot'}) {
  return <svg className={className} viewBox="0 0 180 26" fill="none" aria-hidden="true">
    <path d="M4 15C44 17 65 9 84 13m12 0c19 4 40-4 80-2" stroke="#9e7a48" strokeWidth="1.2" strokeLinecap="round"/>
    <path d="M4 15C44 17 65 9 84 13m12 0c19 4 40-4 80-2" stroke="#85372a" strokeWidth="1.2" strokeDasharray="2.5 3.5" strokeLinecap="round"/>
    <path d="M90 6.5c3.5 3 5.5 5 0 6.5-5.5 1.5-3.5 3.5 0 6.5-3.5-3-5.5-5 0-6.5 5.5-1.5 3.5-3.5 0-6.5Z" fill="#883529"/>
    <circle cx="90" cy="13" r="2.2" fill="#d9b272"/>
  </svg>;
}

function Garland({className='toran-thread'}) {
  return <svg className={className} viewBox="0 0 360 44" fill="none" aria-hidden="true">
    <defs><g id="toran-flower"><path d="M-4 0q-4-4-1-6 2-1 4 2Q0-10 3-7q2 2 0 4 7-3 6 1Q9 1 5 2q4 3 1 5-3 2-5-3-1 6-4 4-3-2 0-6-6 1-6-2 0-2 5 0Z" fill="#c2833a"/><circle r="1.5" fill="#773222"/></g></defs>
    <path d="M2 5C55 34 111 37 140 9c25 24 59 30 86 10 31 17 73 13 132-14" stroke="#8f673b" strokeWidth="1.35"/>
    <path d="M141 9c24 19 58 21 84 10" stroke="#9a412c" strokeWidth=".9"/>
    <g><use href="#toran-flower" transform="translate(149 15) scale(.52)"/><use href="#toran-flower" transform="translate(163 23) scale(.66)"/><use href="#toran-flower" transform="translate(179 27) scale(.76)"/><use href="#toran-flower" transform="translate(196 28) scale(.78)"/><use href="#toran-flower" transform="translate(212 24) scale(.62)"/><use href="#toran-flower" transform="translate(231 21) scale(.44)"/></g>
  </svg>;
}

function Muhurat({w,t,lang}) {
  const ceremony=w.events.find(event=>event.id===w.tradition.muhuratEventId);
  const venue=w.venues.find(place=>place.id===ceremony?.venueId);
  if (!ceremony) return null;
  return <section className="muhurat-slip" id="details" tabIndex={-1} aria-label={t.details}>
    <div className="muhurat-hour"><span>{t.ceremony} · {ceremony.title[lang]}</span><strong>{clock(w,ceremony.start,lang)}</strong></div>
    <div className="muhurat-details">
      <div className="muhurat-meta"><span>{t.date}</span><strong>{format(w,ceremony.start,lang,{day:'numeric',month:'long',year:'numeric'})}</strong></div>
      {venue && <div className="muhurat-meta"><span>{t.venue}</span><a href="#venue">{venue.name[lang]}, {venue.city[lang]}</a></div>}
    </div>
  </section>;
}

function Portraits({w,lang,t}) {
  return <div className="family-portraits">{w.couple.map((person,i)=>{
    const parents=[person.mother?.[lang],person.father?.[lang]].filter(Boolean);
    return <figure key={person.id}>
      <img src={w.media.baseUrl+w.media.portraits[i]} width="840" height="1260" loading="lazy" alt={person.name[lang]}/>
      <figcaption><strong>{person.name[lang]}</strong>{parents.length>0 && <span>{t.parents} · {parents.join(' '+t.and+' ')}</span>}</figcaption>
    </figure>;
  })}</div>;
}

function FamilyClosing({w,lang,t,onReplay}) {
  const [shareState,setShareState]=useState('');
  const url=document.querySelector('link[rel="canonical"]')?.href || location.origin+'/w/'+w.slug;
  async function share() {
    setShareState('');
    if(navigator.share) {
      try{await navigator.share({title:w.share.title[lang],text:w.share.message[lang],url});return;}
      catch(error){if(error.name==='AbortError') return;}
    }
    try {await navigator.clipboard.writeText(url);setShareState('copied');}
    catch {setShareState('manual');}
  }
  return <footer className="keepsake-footer"><p>{w.invitation.closing?.[lang]}</p><span>{w.hosts[lang]}</span>
    <div className="keepsake-links"><button onClick={share}>{t.share}</button><button className="replay-opening" onClick={onReplay}>{lang==='gu'?'કંકોત્રી ફરી જુઓ':'Replay opening'}</button></div>
    {shareState==='copied' && <p role="status">{t.copyDone}</p>}
    {shareState==='manual' && <label>{t.copyManual}<input readOnly value={url} onFocus={e=>e.target.select()}/></label>}
    <div className="keepsake-colophon"><span>{t.fictional}</span>{w.studioPath && <a href={w.studioPath}>{t.studio}</a>}</div>
  </footer>;
}

export default function Keepsake({w,story,t,lang,focusRing='on',onReplay}) {
  return <main id="main" className="keepsake" data-focus-ring={focusRing} lang={lang}>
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
          <p className="keepsake-welcome">{w.invitation.body[lang]}</p>
        </div>
        <Muhurat {...{w,t,lang}}/>
      </div>
      <div className="spread-art-leaf">
        <figure className="rooftop-print">
          <img src={w.media.baseUrl+w.media.poster} height="1280" width="720" fetchPriority="high" alt={w.title[lang]}/>
        </figure>
      </div>
    </article>
    <div className="keepsake-garland-bridge"><Garland className="toran-thread bridge-garland"/></div>
    <section className="keepsake-programme"><Programme {...{w,t,lang}}/></section>
    <section className="family-album">
      <div className="album-leaf"><h2>{w.invitation.heading?.[lang] || t.invitation}</h2>
        {w.invitation.tahuko?.[lang] && <blockquote>{w.invitation.tahuko[lang]}</blockquote>}
        <Portraits {...{w,t,lang}}/>
      </div>
      <div className="film-leaf"><h2>{t.story}</h2><Film w={w} story={story} labels={t} lang={lang}/></div>
    </section>
    <section className="mandap-sheet" id="venue">
      <div className="mandap-picture"><img loading="lazy" src={w.media.baseUrl+w.media.mandap} width="510" height="1024" alt=""/></div>
      <div className="mandap-copy"><Garland/><p className="keepsake-hosts">{t.venue}</p>
        {w.venues.map(v=><div key={v.id}><h2>{v.name[lang]}</h2><p className="mandap-city">{v.city[lang]}</p>{v.address?.[lang] && <p>{v.address[lang]}</p>}
          {v.arrivalNote?.[lang] && <p className="small">{v.arrivalNote[lang]}</p>}
          {v.verifiedPin && v.mapUrl?<a href={v.mapUrl} target="_blank" rel="noreferrer">{t.map}</a>:<p className="small">{t.directionsPending}</p>}</div>)}
        {w.publicContact && <p>{w.publicContact.label?.[lang]} · {w.publicContact.value}</p>}
      </div>
    </section>
    <FamilyClosing {...{w,t,lang,onReplay}}/>
  </main>;
}
