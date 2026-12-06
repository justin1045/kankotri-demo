import React from 'react';
import {clock, format, number} from './copy.js';

const vignettes = {
  mehendi:'mehendi', sangeet:'sangeet', jaan:'jaan', 'hasta-melap':'hastmelap', meal:'bhojan',
};

function CalendarMark() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
    <rect x="3.5" y="5.5" width="17" height="15" rx="1.5"/><path d="M7.5 3v5m9-5v5M4 10h16M12 12.5v5m-2.5-2.5h5"/>
  </svg>;
}

export default function IllustratedProgramme({w, lang, t}) {
  const groups = new Map();
  for (const event of w.events) {
    const date = format(w,event.start,lang,{weekday:'long',day:'numeric',month:'long'});
    if (!groups.has(date)) groups.set(date, []);
    groups.get(date).push(event);
  }
  const days = [...groups];
  return <section id="programme" className="programme page-width" aria-labelledby="programme-heading">
    <div className="section-heading">
      <div><h2 id="programme-heading">{t.programme}</h2><p>{t.localTime}</p></div>
      <a className="all-calendar" href={'/calendar/'+w.slug+'/'+lang+'/all.ics'} download="all.ics"><CalendarMark/>{t.allEvents}</a>
    </div>
    {days.length > 1 && <nav className="day-index" aria-label={t.programme}>
      {days.map(([date,events],i)=><a key={events[0].id} href={'#programme-day-'+(i+1)}>{t.programmeDay} {number(i+1,lang)}<span aria-hidden="true">↓</span></a>)}
    </nav>}
    {!days.length && <p>{t.empty}</p>}
    <div className="days">{days.map(([day,events],i)=><div key={events[0].id} className="day" id={'programme-day-'+(i+1)}>
      <h3>{day}</h3>
      <ol>{events.map(event=>{
        const ceremony=event.id===w.tradition.muhuratEventId;
        const venue=w.venues.find(place=>place.id===event.venueId);
        return <li key={event.id} className={(ceremony?'ceremony-event ':'')+'event-'+event.id}>
          {vignettes[event.id] && <img className="ceremony-vignette" loading="lazy" decoding="async" src={w.media.baseUrl+'vignette-'+vignettes[event.id]+'.webp'} width="400" height="400" alt=""/>}
          <div className="event-caption">
            <div className="event-top"><div>
              <span className="event-time"><time dateTime={event.start}>{clock(w,event.start,lang)}</time><span aria-hidden="true"> – </span><time dateTime={event.end}>{clock(w,event.end,lang)}</time></span>
              <h4>{event.title[lang]}</h4>
            </div></div>
            {event.guestNote?.[lang] && <p>{event.guestNote[lang]}</p>}
            {w.venues.length>1 && venue && <a href="#venue">{venue.name[lang]}</a>}
          </div>
          {event.calendar && <a className="calendar-link" href={event.calendarFiles?.[lang] ?? '/calendar/'+w.slug+'/'+lang+'/'+event.id+'.ics'} download={event.id+'.ics'} aria-label={t.calendar+' · '+event.title[lang]} title={t.calendar}><CalendarMark/></a>}
        </li>;
      })}</ol>
    </div>)}</div>
  </section>;
}
