import React, {useId, useMemo, useRef, useState} from 'react';
import {format} from './copy.js';
import './folio-cover.css';

const media = '/media/ek-j-dori/';
const releaseDistance = 48;

function KiteMark() {
  return <svg viewBox="0 0 32 40" fill="none" aria-hidden="true"><g stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round"><path d="m15 2 13 12-12 14L3 16Z M15 2l1 26M3 16q10-9 25-2M16 28l-3 4 6-1Z M15 32c-1 8-12 1-13 6"/></g></svg>;
}

// Outer perimeter rules scale seamlessly with card dimensions via non-scaling-stroke,
// while the 4 corner medallions render in independent 1:1 containers so Patola geometry never squashes.
function Stationery() {
  const id = useId();
  return <>
    <svg className="folio-stationery" viewBox="0 0 760 504" preserveAspectRatio="none" aria-hidden="true" fill="none">
      <defs>
        <linearGradient id={id+'foil'} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="760" y2="504">
          <stop offset="0%" stopColor="#9a773c"/>
          <stop offset="28%" stopColor="#c8a667"/>
          <stop offset="52%" stopColor="#ebd49d"/>
          <stop offset="78%" stopColor="#ae894a"/>
          <stop offset="100%" stopColor="#876632"/>
        </linearGradient>
      </defs>
      <path d="M28 8H732l20 20v448l-20 20H28L8 476V28Z" stroke={'url(#'+id+'foil)'} strokeWidth="1.05" vectorEffect="non-scaling-stroke"/>
      <path d="M32 14H728l18 18v440l-18 18H32L14 472V32Z" stroke={'url(#'+id+'foil)'} strokeWidth=".68" opacity=".82" vectorEffect="non-scaling-stroke"/>
      <path d="M38 22H722l14 14v432l-14 14H38L24 468V36Z" stroke="rgba(63,49,38,0.22)" strokeWidth=".75" transform="translate(-.4 -.4)" vectorEffect="non-scaling-stroke"/>
      <path d="M38 22H722l14 14v432l-14 14H38L24 468V36Z" stroke="rgba(255,252,245,0.92)" strokeWidth=".75" transform="translate(.5 .6)" vectorEffect="non-scaling-stroke"/>
    </svg>
    {['tl','tr','bl','br'].map(pos => <svg key={pos} className={'folio-corner corner-'+pos} viewBox="0 0 48 48" aria-hidden="true" fill="none">
      <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 37V17L17 4h20" strokeWidth="1.15"/>
        <path d="M9 34V19l10-10h15" strokeWidth=".75" opacity=".78"/>
        <path d="M13 13l5 5-5 5-5-5Z" strokeWidth=".9" fill="rgba(162,131,82,0.14)"/>
        <path d="M13 16l2 2-2 2-2-2Z" fill="currentColor" stroke="none"/>
        <path d="M22 10.5c2.2 0 4.5 1.2 4.5 3.1-1.9.1-3.6-.8-4.5-3.1Zm-11.5 11.5c0 2.2 1.2 4.5 3.1 4.5.1-1.9-.8-3.6-3.1-4.5Z" fill="#883c30" fillOpacity=".75" stroke="none"/>
        <circle cx="29" cy="11.5" r="1.1" fill="currentColor" stroke="none"/>
        <circle cx="11.5" cy="29" r="1.1" fill="currentColor" stroke="none"/>
      </g>
    </svg>)}
  </>;
}

function ShubhCrest() {
  return <div className="folio-crest-wrap" aria-hidden="true">
    <span className="crest-rule"/>
    <svg className="folio-crest" viewBox="0 0 44 24" fill="none">
      <path d="M13 12 18 7l5 5-5 5Z M21 12l5-5 5 5-5 5Z" stroke="#a68145" strokeWidth="1.05" strokeLinejoin="round"/>
      <path d="M22 4c-2.3 2.7-2.3 5.2 0 7.4 2.3-2.2 2.3-4.7 0-7.4Z" fill="#883c30" fillOpacity=".86"/>
      <circle cx="22" cy="12" r="1.5" fill="#d9b272"/>
      <path d="M5 12h6m22 0h6" stroke="#a68145" strokeWidth=".8" strokeLinecap="round"/>
    </svg>
    <span className="crest-rule"/>
  </div>;
}

function firstGrapheme(text,lang) {
  const clean=text.trim();
  if(!clean) return '';
  if(typeof Intl!=='undefined' && Intl.Segmenter) {
    const seg=new Intl.Segmenter(lang==='gu'?'gu':'en',{granularity:'grapheme'});
    const first=seg.segment(clean)[Symbol.iterator]().next();
    if(!first.done) return first.value.segment;
  }
  return Array.from(clean)[0]||'';
}

function PrintedCover({w, lang, t, date, city, decorative}) {
  const Heading = decorative ? 'div' : 'h1';
  const names = w.couple.map(person => person.name[lang].trim().split(/\s+/)[0]);
  const initials = names.map(n => firstGrapheme(n,lang)).join(' · ');
  return <div className="folio-print" aria-hidden={decorative || undefined}>
    <Stationery/>
    <div className="folio-imprint"><ShubhCrest/><p>{w.tradition.invocation?.[lang]}</p></div>
    <div className="folio-lettering">
      <Heading className="folio-names" aria-label={w.couple.map(person => person.name[lang]).join(' '+t.coverJoin+' ')}>
        <span>{names[0]}</span><i>{t.coverJoin}</i><span>{names[1]}</span>
      </Heading>
      <p className="folio-hostline">{w.hosts[lang]}</p>
      <span className="folio-monogram" aria-hidden="true">{initials}</span>
    </div>
    <p className="folio-bottom"><span>{date}</span><b aria-hidden="true">◆</b><span>{city}</span></p>
  </div>;
}

function WaxSeal() {
  const id = useId();
  const puddle = 'M50 4C62 2.5 67 6 75 8.5c10 2.5 13 10 17.5 16.5 4.8 6.8 3.6 15 5.4 21.5 1.8 8.8-2.2 16.8-5.4 22.4-2.5 8.5-9.2 16.5-18.5 19.6-6.2 3.8-14.8 7.6-23.2 6.8-8.2 1.8-14.6-2.4-22.4-4.2-8.8-1.4-13-8.4-18.6-15.4C4.2 68.5 4.4 61 3.4 53c-2-9.2 1.2-16 4.4-21.5 2.4-8 8.2-13.8 14.2-17.8C28 8.5 34.4 5.5 41 4.8 44.5 4.2 47.4 4.2 50 4Z';
  const crest = 'M48 24l14 13-11 19-16-14z M48 24l3 32M35 42q13-11 27-5M51 56l-3 4 6-1z M52 60c2 7 13 4 13 10-1 5-8 5-14 2-9-5-18-3-20 3 M64 43l6 5-4 8-6-6z M64 43l2 13 M66 56c0 6-7 5-10 9';
  return <svg viewBox="0 0 102 105" className="folio-seal" aria-hidden="true" fill="none">
    <defs>
      <radialGradient id={id+'wax'} cx="42%" cy="38%" r="62%">
        <stop offset="0%" stopColor="#b44736"/>
        <stop offset="48%" stopColor="#882d21"/>
        <stop offset="86%" stopColor="#6c2219"/>
        <stop offset="100%" stopColor="#591a12"/>
      </radialGradient>
      <radialGradient id={id+'pool'} cx="46%" cy="42%" r="58%">
        <stop offset="0%" stopColor="#9c382a"/>
        <stop offset="72%" stopColor="#7b261c"/>
        <stop offset="100%" stopColor="#5d1c14"/>
      </radialGradient>
      <linearGradient id={id+'brass'} x1="0%" y1="0%" x2="80%" y2="100%">
        <stop offset="0%" stopColor="#f3dba0"/>
        <stop offset="48%" stopColor="#cf9b5a"/>
        <stop offset="100%" stopColor="#e7be7c"/>
      </linearGradient>
    </defs>
    <path d={puddle} transform="translate(.8 3.2)" fill="rgba(42,18,14,0.42)"/>
    <path d={puddle} fill={'url(#'+id+'wax)'}/>
    <path d="M9 46c1.5-15.5 8-26.5 21-31.5 8.5-4.8 16.2-5.8 22.5-7.6M75 84.5q9.5-3.2 14.5-17.2" stroke="#df997c" strokeWidth="1.7" opacity=".62" strokeLinecap="round"/>
    <path d="M18 76c7 8.5 18 13 31 12.5 13-.4 24.5-6.2 31-14.5" stroke="#47120c" strokeWidth="2.1" opacity=".52" strokeLinecap="round"/>
    <ellipse cx="50" cy="49" rx="35" ry="34" fill={'url(#'+id+'pool)'} stroke="#5a1c14" strokeWidth="1.6"/>
    <path d="M17.5 49c0 17.5 14 31.5 32.5 31.5 18.5 0 32.5-14 32.5-31.5" stroke="#c87456" strokeWidth="1.5" opacity=".82"/>
    <path d="M21 36c6.5-11 18-17 31-16.5" stroke="#e4a88e" strokeWidth="1.2" opacity=".45" strokeLinecap="round"/>
    <ellipse cx="50" cy="49" rx="29" ry="28" stroke="#c58f58" strokeWidth="1" strokeDasharray=".8 2.8" strokeLinecap="round" opacity=".88"/>
    <path d={crest} transform="translate(.6 1.5)" stroke="#4c1610" strokeWidth="2.4" strokeLinejoin="round"/>
    <path d={crest} stroke={'url(#'+id+'brass)'} strokeWidth="1.65" strokeLinejoin="round"/>
  </svg>;
}

function buildBraidedPaths(pull, sag) {
  const steps = 38;
  const x0 = -8, span = 816, step = span / steps;
  let kanku = '', gold = '', shadow = '';
  for (let i = 0; i <= steps; i++) {
    const x = x0 + i * step;
    const u = (x - 400) / 400;
    const baseY = 16 + sag * (1 - u * u * 0.85) + (u * pull * 1.4);
    const amp = 2.05;
    const phase = i % 2 === 0 ? 1 : -1;
    const ky = (baseY + phase * amp).toFixed(1);
    const gy = (baseY - phase * amp).toFixed(1);
    const cy = baseY.toFixed(1);
    if (i === 0) {
      kanku = `M${x.toFixed(1)} ${ky}`;
      gold = `M${x.toFixed(1)} ${gy}`;
      shadow = `M${x.toFixed(1)} ${cy}`;
    } else {
      const mx = (x - step * 0.5).toFixed(1);
      kanku += ` Q${mx} ${(baseY - phase * amp * 1.15).toFixed(1)} ${x.toFixed(1)} ${ky}`;
      gold += ` Q${mx} ${(baseY + phase * amp * 1.15).toFixed(1)} ${x.toFixed(1)} ${gy}`;
      shadow += ` L${x.toFixed(1)} ${cy}`;
    }
  }
  return {kanku, gold, shadow};
}

function Cord({distance}) {
  const pull = distance / releaseDistance;
  const sag = 5 * (1 - Math.abs(pull));
  const {kanku, gold, shadow} = useMemo(() => buildBraidedPaths(pull, sag), [pull, sag]);
  return <>
    <svg className="folio-cord" viewBox="0 0 800 34" preserveAspectRatio="none" aria-hidden="true" fill="none">
      <path d={shadow} transform="translate(0 2.6)" stroke="rgba(42,27,18,0.26)" strokeWidth="5.2" strokeLinecap="round"/>
      <path d={kanku} stroke="#7f2d21" strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round"/>
      <path d={gold} stroke="#c89e52" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"/>
      <path d={gold} transform="translate(0 -.65)" stroke="#f3dda6" strokeWidth=".85" opacity=".88" strokeLinecap="round"/>
      <path d={kanku} transform="translate(0 -.5)" stroke="#a84333" strokeWidth=".8" opacity=".72" strokeLinecap="round"/>
    </svg>
    <svg className="folio-bow" viewBox="0 0 166 76" aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <g transform="translate(0 2.4)" stroke="rgba(42,27,18,0.25)" strokeWidth="4.6">
        <path d="M86 37c-19-8-51-32-45-31 20-4 50 19 47 29-4 9-28 21-31 31 8 10 32-14 32-28 9-16 35-28 44-21 6 11-23 22-44 21 16 2 39 11 54 19l9-1"/>
      </g>
      <g strokeWidth="3.5">
        <path d="M86 37c-19-8-51-32-45-31 20-4 50 19 47 29-4 9-28 21-31 31 8 10 32-14 32-28 9-16 35-28 44-21 6 11-23 22-44 21 16 2 39 11 54 19l9-1" stroke="#7f2d21"/>
        <path d="M87 36.2c-18-8.2-49-31-44-30 19-3.6 47 18.2 44.5 28.4-4 8.5-26.5 20.2-29.5 29.8 7.5 9.2 30.2-13.2 30.2-26.8 8.8-15.2 33.5-26.6 42.5-19.8 5.4 10-21.5 20.8-42 20 15.2 1.8 37.5 10.5 51.8 18.2l9-1" stroke="#cfa459" strokeWidth="1.9"/>
        <path d="M87.8 35.8c-5-6-11-3-9 2 2 6 11 4 14-1 0-4-6-6-9-1" stroke="#853023" strokeWidth="3.2"/>
        <path d="M87.4 35.2c-4.5-5.2-10-2.5-8 1.8 1.8 5 9.6 3.5 12.2-1" stroke="#f2dca8" strokeWidth="1.15"/>
      </g>
    </svg>
  </>;
}

function SoundIcon({enabled}) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z"/>{enabled ? <path d="M16 9q3 3 0 6m3-9q6 6 0 12"/> : <path d="m17 10 4 4m0-4-4 4"/>}</svg>;
}

export default function FolioCover({w, lang, t, guestInvite, opening, onOpen, onDetails, onLanguage, readingControl, audioEnabled, onToggleAudio, onOpeningSound}) {
  const ceremony = w.events.find(event => event.id === w.tradition.muhuratEventId);
  const city = w.venues.find(venue => venue.id === ceremony?.venueId)?.city?.[lang];
  const date = ceremony && format(w, ceremony.start, lang, {day:'numeric',month:'long',year:'numeric'});
  const [distance, setDistance] = useState(0);
  const [ritual, setRitual] = useState('sealed');
  const pointer = useRef(null);
  const released = useRef(false);
  const suppressClick = useRef(false);

  const suffix = guestInvite?.honorific === 'family' ? t.withFamily
    : guestInvite?.honorific === 'couple' ? t.withCouple
    : guestInvite?.honorific === 'solo' ? t.withSolo : '';
  const addressedLine = guestInvite?.name ? [t.addressedPrefix, guestInvite.name, suffix].filter(Boolean).join(' ') : '';

  function release() {
    if (released.current || opening) return;
    released.current = true;
    pointer.current = null;
    setRitual('released');
    onOpeningSound?.();
    onOpen();
  }
  function resetGesture() {
    pointer.current = null;
    if (released.current) return;
    setDistance(0);
    setRitual('sealed');
  }
  function cancelGesture() {
    if (!pointer.current) return;
    suppressClick.current = true;
    resetGesture();
  }
  function begin(event) {
    if (!event.isPrimary || event.button !== 0 || released.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    suppressClick.current = false;
    pointer.current = {id:event.pointerId, x:event.clientX, y:event.clientY};
    try {event.currentTarget.setPointerCapture?.(event.pointerId);} catch { /* Capture is optional. */ }
  }
  function move(event) {
    const start = pointer.current;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dy) > 7 && Math.abs(dy) > Math.abs(dx)) {cancelGesture(); return;}
    if (Math.abs(dx) < 5 && !suppressClick.current) return;
    suppressClick.current = true;
    setDistance(Math.sign(dx) * Math.min(releaseDistance, Math.abs(dx)));
    setRitual('tensioning');
    if (Math.abs(dx) >= releaseDistance) release();
  }
  function finish(event) {
    if (pointer.current?.id !== event.pointerId) return;
    move(event);
    resetGesture();
  }
  const pull = distance / releaseDistance;
  const style = {'--seal-x':(pull*20)+'px', '--seal-angle':(-9+pull*11)+'deg', '--bow-x':(pull*15)+'px', '--bow-scale':1+Math.abs(pull)*.12};

  return <section className="folio-overlay" data-opening={opening} data-ritual={ritual} data-addressed={addressedLine?'true':'false'} lang={lang} aria-label={t.invitation}>
    <div className="folio-desk" aria-hidden="true"/>
    <div className="folio-stage">
      <header className="folio-head">
        <span className="folio-wordmark"><KiteMark/>{w.title[lang]}</span>
        <div className="folio-controls"><div className="folio-language" role="group" aria-label={t.language}>
          {[['gu','ગુજરાતી'],['en','English']].map(([code,name]) => <button type="button" lang={code} key={code} aria-pressed={code===lang} onClick={() => onLanguage(code)}>{name}</button>)}
        </div>{readingControl}</div>
      </header>
      {addressedLine && <p className="folio-addressed"><span aria-hidden="true">◆</span>{addressedLine}<span aria-hidden="true">◆</span></p>}
      <div className="folio-object" style={style}>
        <div className="folio-bed" aria-hidden="true"><img src={media+'hero-kites-spread.webp'} width="800" height="1000" alt=""/></div>
        {['left','right'].map((side,index) => <div key={side} className={'folio-leaf folio-'+side} aria-hidden={index===1 || undefined}
          onAnimationStart={event => {if (index===0 && opening && event.target === event.currentTarget) setRitual('unfolding');}}>
          <div className="folio-face folio-clip">
            <PrintedCover {...{w,lang,t,date,city}} decorative={index===1}/>
            <div className="folio-sheen"/>
            <div className="folio-overlight"/>
          </div>
          <div className="folio-face folio-lining" aria-hidden="true"/>
        </div>)}
        <div className="folio-binding">
          <Cord distance={distance}/>
          <button type="button" className="folio-seal-control" aria-label={t.coverSeal} title={t.coverSeal}
            onPointerDown={begin} onPointerMove={move} onPointerUp={finish} onPointerCancel={cancelGesture} onLostPointerCapture={cancelGesture}
            onKeyDown={event => {if(event.key==='Escape') cancelGesture();}}
            onClick={event => {if (!suppressClick.current || event.detail===0) release(); suppressClick.current=false;}}>
            <WaxSeal/>
          </button>
        </div>
      </div>
      <div className="folio-actions">
        <button type="button" className="folio-open" onClick={release}>{t.coverOpen}<span aria-hidden="true">⟶</span></button>
        <button type="button" className="folio-details" onClick={onDetails}>{t.details}</button>
      </div>
      <footer className="folio-foot"><span>{t.fictional}</span>{onToggleAudio && <button type="button" className="folio-sound" aria-label={t.coverSound} aria-pressed={!!audioEnabled} onClick={onToggleAudio}><SoundIcon enabled={audioEnabled}/>{audioEnabled?t.coverSoundOn:t.coverSoundOff}</button>}</footer>
    </div>
  </section>;
}
