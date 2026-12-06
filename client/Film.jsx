import React, { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import './film.css';

const copy = {
  gu: {
    film: 'આમંત્રણ ફિલ્મ', rooftop: 'સૂર્યાસ્તે સુરતની બે અગાશી પરથી ચગતા બે પતંગ.',
    junction: 'અને', chapters: ['અગાશીઓ', 'પહેલી વાત', 'ત્રણ ઉત્તરાયણ પછી', 'નિમંત્રણ'],
    readError: 'ફિલ્મ ખૂલી શકી નથી. ફરી પ્રયાસ કરો અથવા નીચે વાર્તા વાંચો.',
    transcriptName: 'ફિલ્મનું લખાણ', controls: 'ફિલ્મનાં પ્રકરણો',
    jumpChapter: 'પ્રકરણ જુઓ', jumpCue: 'આ ક્ષણથી ફિલ્મ જુઓ',
  },
  en: {
    film: 'Invitation film', rooftop: 'Two kites fly over neighbouring Surat rooftops at sunset.',
    junction: 'and', chapters: ['The rooftops', 'Their first words', 'Three Uttarayans later', 'The invitation'],
    readError: 'The film couldn’t play. Try again or read the story below.',
    transcriptName: 'Film transcript', controls: 'Film chapters',
    jumpChapter: 'Play chapter', jumpCue: 'Play from this moment',
  },
};

const chapterStarts = ['opening', 'meera', 'thread', 'invite'];

function timestamp(seconds, lang) {
  const digits = lang === 'gu' ? 'gu-IN-u-nu-gujr' : 'en-IN';
  const secs = Math.floor(Math.max(0, seconds));
  return Math.floor(secs / 60).toLocaleString(digits) + ':' +
    (secs % 60).toLocaleString(digits, { minimumIntegerDigits: 2 });
}

function motionPreference() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function Film({ w, lang, story, labels }) {
  const video = useRef(null);
  const pendingSeek = useRef(null);
  const [activated, setActivated] = useState(false);
  const [ended, setEnded] = useState(false);
  const [error, setError] = useState(false);
  const [position, setPosition] = useState(0);
  const [reading, setReading] = useState(motionPreference);
  const t = copy[lang];
  const media = w.media;
  const asset = name => media.baseUrl + name;
  const ceremony = w.events.find(event => event.id === w.tradition.muhuratEventId);
  const venue = w.venues.find(place => place.id === ceremony?.venueId);
  const date = ceremony && new Intl.DateTimeFormat(lang === 'gu' ? 'gu-IN-u-nu-gujr' : 'en-GB', {
    timeZone: w.timeZone, day: 'numeric', month: 'long', year: 'numeric',
  }).format(new Date(ceremony.start));
  const starts = chapterStarts.map(id => story.cues.find(cue => cue.id === id)?.from ?? 0);
  const chapter = Math.max(0, starts.findLastIndex(start => start <= position));
  const stills = { meera: media.portraits?.[0], aarav: media.portraits?.[1], mandap: media.mandap };

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const change = event => { if (event.matches) setReading(true); };
    preference.addEventListener('change', change);
    return () => preference.removeEventListener('change', change);
  }, []);

  function showPlaybackError() {
    pendingSeek.current = null;
    setError(true);
    setActivated(false);
    setEnded(false);
  }

  function applyPendingSeek(player) {
    if (pendingSeek.current === null) return;
    const target = Math.max(0, Math.min(story.durationSeconds, pendingSeek.current));
    pendingSeek.current = null;
    try {
      player.currentTime = target;
      setPosition(target);
    } catch { /* Seeking gracefully falls back if unsupported on initial metadata frame. */ }
  }

  async function playAt(targetSeconds = null) {
    const player = video.current;
    if (!player) return;
    pendingSeek.current = targetSeconds;
    flushSync(() => { setActivated(true); setEnded(false); setError(false); });
    try {
      const needsSource = !player.getAttribute('src') || Boolean(player.error);
      if (needsSource) {
        player.src = asset(media.video);
      } else if (targetSeconds === null && player.ended) {
        player.currentTime = 0;
      }
      if (targetSeconds !== null && player.readyState >= 1) {
        applyPendingSeek(player);
      }
      player.focus({ preventScroll: true });
      const playback = player.play();
      if (playback) await playback;
      if (pendingSeek.current !== null && player.readyState >= 1) {
        applyPendingSeek(player);
      }
    } catch (reason) {
      if (reason?.name !== 'AbortError') showPlaybackError();
    }
  }

  const sync = event => {
    setPosition(event.currentTarget.currentTime);
    setEnded(event.currentTarget.ended);
  };

  return <section className="film" aria-label={t.film} id="story">
    <div className={'film-frame' + (activated ? ' film-active' : '')}>
      <video
        ref={video} hidden={!activated} controls={activated} playsInline preload="none" tabIndex={activated ? 0 : -1}
        aria-label={w.title[lang]} onLoadedMetadata={event => applyPendingSeek(event.currentTarget)}
        onTimeUpdate={sync} onPlay={sync} onPause={sync}
        onSeeked={sync} onEnded={sync} onError={showPlaybackError}
      >
        {activated && <React.Fragment>
          {Object.entries(media.descriptiveCaptions ?? {}).map(([language, name]) =>
            <track key={language} kind="captions" srcLang={language} label={language === 'gu' ? 'ગુજરાતી' : 'English'} src={asset(name)} />)}
          {media.chapters && <track kind="chapters" srcLang="en" label="Chapters" src={asset(media.chapters)} />}
        </React.Fragment>}
      </video>
      {!activated && <>
        <img className="film-poster" src={asset(media.poster)} alt={t.rooftop}
          width="720" height="1280" loading="lazy" />
        <div className="film-identifier"><i aria-hidden="true" />{w.mode==='demo'?labels.demo:t.film}<span aria-hidden="true">·</span>
          <span>{timestamp(story.durationSeconds, lang)}</span>
        </div>
        <div className="film-overlay">
          <p className="film-title" lang={lang}>{w.title[lang]}</p>
          <p className="film-couple">{w.couple.map(person => person.name[lang]).join(' ' + t.junction + ' ')}</p>
          {date && <p className="film-date">{date}{venue?.city?.[lang] && <> · {venue.city[lang]}</>}</p>}
          <div className="film-actions">
            <button type="button" onClick={() => playAt(null)} className="film-play"><i aria-hidden="true" />{labels.play}</button>
            <a href="#details" className="film-details">{labels.details}</a>
          </div>
        </div>
      </>}
    </div>
    {error && <p className="film-error" role="alert">{t.readError}</p>}
    {ended && <div className="film-end-actions">
      <button type="button" onClick={() => playAt(0)}>{labels.replay}</button><a href="#details">{labels.events}</a>
    </div>}
    <div className="film-chapters" role="group" aria-label={t.controls}>
      {starts.map((start, index) => {
        const end = starts[index + 1] ?? story.durationSeconds;
        const fill = Math.max(0, Math.min(100, (position - start) / (end - start) * 100));
        return <button type="button" key={chapterStarts[index]} className="film-chapter-btn"
          style={{ flex: end - start }}
          aria-current={index === chapter ? 'true' : undefined}
          aria-label={t.jumpChapter + ' · ' + t.chapters[index] + ' (' + timestamp(start, lang) + ')'}
          title={t.chapters[index]}
          onClick={() => playAt(start)}><span className="film-chapter-track"><i style={{ width: fill + '%' }} /></span></button>;
      })}
    </div>
    <div className="film-caption">
      <span>{t.chapters[chapter]}</span>
      <span dir="ltr">{timestamp(position, lang)} / {timestamp(story.durationSeconds, lang)}</span>
    </div>
    <details className="film-transcript" open={reading} onToggle={event => setReading(event.currentTarget.open)}>
      <summary><span>{labels.transcript}</span><i aria-hidden="true" /></summary>
      {reading && <ol aria-label={t.transcriptName}>
        {story.cues.map(cue => {
          const current = activated && position >= cue.from && (position < cue.to || (ended && cue.to === story.durationSeconds));
          return <li key={cue.id} aria-current={current ? 'step' : undefined}>
            <button type="button" className="film-cue-btn" onClick={() => playAt(cue.from)}
              aria-label={t.jumpCue + ' · ' + timestamp(cue.from, lang) + ' · ' + cue.description[lang]}>
              <span className="film-cue-time" dir="ltr">{timestamp(cue.from, lang)}</span>
              <span className="film-cue-body">
                {stills[cue.id] && <img loading="lazy" width={cue.id === 'mandap' ? 510 : 840}
                  height={cue.id === 'mandap' ? 1024 : 1260} src={asset(stills[cue.id])} alt="" />}
                <span className="film-cue-text">{cue.description[lang]}</span>
              </span>
            </button>
          </li>;
        })}
      </ol>}
    </details>
  </section>;
}
