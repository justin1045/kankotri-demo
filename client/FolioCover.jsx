import React,{useId} from 'react';
import {format} from './copy.js';
import './folio-cover.css';

const coverText={
  gu:{open:'કંકોત્રી ખોલો',and:'અને'},
  en:{open:'Open invitation',and:'&'},
};

function PrintBorder() {
  return <svg className="folio-border" aria-hidden="true" viewBox="0 0 760 510" preserveAspectRatio="none" fill="none">
    <path d="M13 3H747L757 13V497L747 507H13L3 497V13Z M18 9H742L751 18V492L742 501H18L9 492V18Z"/>
    <path d="m4 31 25-26 M5 38 32-30 M728 5l27 28 M731 4l25 24 M4 480l26 26 M5 473l30 31 M728 504l27-28 M735 505l20-20"/>
    <path d="m14 18 5-5 5 5-5 5z M737 18l5-5 5 5-5 5z M14 491l5-5 5 5-5 5z M737 491l5-5 5 5-5 5z"/>
  </svg>;
}

function Seal() {
  return <svg className="folio-seal" aria-hidden="true" viewBox="0 0 72 72" fill="none">
    <path d="M35 3c7-1 11 1 15 3 6 1 12 7 15 14 3 5 4 9 3 15 1 6 0 12-4 17-4 7-11 11-17 14-9 3-17 3-26-1C9 61 4 51 3 40 1 30 6 18 14 12 20 6 26 4 35 3Z" fill="#8f3629"/>
    <g stroke="#edc38a" strokeWidth=".95">
      <circle cx="35.8" cy="35.8" r="26.5"/><circle cx="35.8" cy="35.8" r="23" strokeDasharray=".9 2.7"/>
      <path d="m37 15 13 15-17 15-11-17z M37 15l-4 30 M22 28q15-8 28 2 M33 45l-4 5 6-1z M31 49q-12 9-13-1"/>
      <path d="m43 44 4 4-4 4-4-4z" fill="#edc38a" stroke="none"/>
    </g>
  </svg>;
}

function CottonThread() {
  const prefix=useId();
  const thread='M-3 33 C145 36 303 33 435 34 S605 29 662 31 C724 32 802 31 873 28';
  const loop='M657 31 C635 23 613 5 621 7 C641 6 664 26 659 31 C654 38 640 42 642 48 C652 57 672 33 661 30 C665 23 685 6 698 14 C700 22 679 31 661 31 C673 34 689 42 703 53 M659 31 C653 36 648 35 656 28 Q662 25 664 32 Q661 39 656 31';
  return <svg className="folio-cord" viewBox="0 0 870 65" preserveAspectRatio="none" fill="none" aria-hidden="true">
    <defs><path className="folio-tension-path" id={prefix+'s'} d={thread}/><path id={prefix+'k'} d={loop}/></defs>
    {[['s','strand'],['k','knot']].map(([id,part])=><g key={id} className={'cord-'+part} strokeLinecap="round" strokeLinejoin="round">
      <use href={'#'+prefix+id} stroke="#493723" strokeWidth="5.2" opacity=".24" transform="translate(0 2.2)"/>
      <use href={'#'+prefix+id} stroke="#7b2f21" strokeWidth="3.4"/>
      <use href={'#'+prefix+id} stroke="#caa563" strokeWidth="2.6" strokeDasharray="3.2 3.6"/>
      <use href={'#'+prefix+id} stroke="#ffe4b0" strokeWidth=".75" transform="translate(0 -.8)" opacity=".82"/>
    </g>)}
  </svg>;
}

function PrintedCover({w,lang,date,city,decorative}) {
  const Heading=decorative?'div':'h1';
  return <div className="folio-print" aria-hidden={decorative || undefined}>
    <PrintBorder/>
    <div className="folio-imprint">
      <Seal/>
      <div className="folio-inscription">{w.tradition.invocation?.[lang]}</div>
      <div className="folio-stamp"><img alt="" src={w.media.baseUrl+w.media.poster} width="720" height="1280"/></div>
    </div>
    <div className="folio-lettering">
      <p className="folio-hostline"><span>{w.hosts[lang]}</span></p>
      <Heading className="folio-names">
        <span className="folio-name-a">{w.couple[0].name[lang]}</span>
        <i className="folio-join"><span>{coverText[lang].and}</span></i>
        <span className="folio-name-b">{w.couple[1].name[lang]}</span>
      </Heading>
    </div>
    <div className="folio-bottom"><span>{date}</span><b aria-hidden="true">◆</b><span>{city}</span></div>
  </div>;
}

function ArrivalBed({w,lang,date,city}) {
  return <div className="folio-bed" aria-hidden="true">
    <div className="folio-bed-sheet">
      <div className="folio-bed-sky"/>
      <div className="folio-bed-copy">
        <p className="folio-bed-invocation">॥ {w.tradition.invocation?.[lang]} ॥</p>
        <div className="folio-bed-names">
          <span>{w.couple[0].name[lang]}</span>
          <i>{coverText[lang].and}</i>
          <span>{w.couple[1].name[lang]}</span>
        </div>
        <p className="folio-bed-meta">{date} · {city}</p>
      </div>
      <div className="folio-bed-art">
        <img src={w.media.baseUrl+w.media.poster} alt="" width="720" height="1280"/>
      </div>
    </div>
  </div>;
}

export default function FolioCover({w,lang,t,opening,onOpen,onDetails,onLanguage}) {
  const ceremony=w.events.find(e=>e.id===w.tradition.muhuratEventId);
  const city=w.venues.find(v=>v.id===ceremony?.venueId)?.city?.[lang];
  const date=ceremony && format(w,ceremony.start,lang,{day:'numeric',month:'long',year:'numeric'});
  const print={w,lang,date,city};
  return <section className="folio-overlay" data-opening={opening?'true':'false'} lang={lang} aria-label={t.invitation}>
    <div className="folio-desk"/>
    <div className="folio-stage">
      <header className="folio-head"><span className="folio-wordmark">{w.title[lang]}</span>
        <div className="folio-language" role="group" aria-label={t.language}>{[['gu','ગુજરાતી'],['en','English']].map(([l,name])=><button type="button" lang={l} key={l} aria-pressed={l===lang} onClick={()=>onLanguage(l)}>{name}</button>)}</div>
      </header>
      <div className="folio-object">
        <ArrivalBed w={w} lang={lang} date={date} city={city}/>
        {['left','right'].map((side,index)=><div key={side} className={'folio-leaf folio-'+side} aria-hidden={index===1 || undefined}>
          <div className="folio-clip">
            <PrintedCover {...print} decorative={index===1}/>
            <div className="folio-overlight"/>
          </div>
          {index===1 && <div className="folio-seam-clasp" aria-hidden="true">
            <span className="folio-clasp-hosts">{w.hosts[lang]}</span>
            <span className="folio-clasp-and">{coverText[lang].and}</span>
          </div>}
        </div>)}
        <CottonThread/>
      </div>
      <div className="folio-actions">
        <button type="button" className="folio-open" onClick={onOpen}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25"><path d="m3.5 9 8.5-6 8.5 6v10.5h-17z M3.5 9l8.5 5.5L20.5 9 M4 19l5.7-6 M20 19l-5.7-6"/></svg>{coverText[lang].open}</button>
        <button type="button" className="folio-details" onClick={onDetails}>{t.details}</button>
      </div>
      <footer className="folio-foot">{t.fictional}</footer>
    </div>
  </section>;
}
