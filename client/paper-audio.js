import {useEffect, useRef, useState} from 'react';

function playBrush(context, start) {
  const length = Math.ceil(context.sampleRate * .22);
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const samples = buffer.getChannelData(0);
  let previous = 0;
  for (let i = 0; i < length; i++) {
    previous = .87 * previous + .13 * (Math.random() * 2 - 1);
    samples[i] = previous;
  }
  const brush = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const gain = context.createGain();
  brush.buffer = buffer;
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1600, start);
  filter.frequency.exponentialRampToValueAtTime(720, start + .21);
  filter.Q.value = .58;
  gain.gain.setValueAtTime(.0001, start);
  gain.gain.exponentialRampToValueAtTime(.065, start + .032);
  gain.gain.exponentialRampToValueAtTime(.0001, start + .22);
  brush.connect(filter).connect(gain).connect(context.destination);
  brush.start(start);
  brush.onended = () => { brush.disconnect(); filter.disconnect(); gain.disconnect(); };
}

function playResonance(context, start) {
  for (const [index, ratio] of [1, 5/4, 3/2].entries()) {
    const onset = start + index * .065;
    const note = context.createOscillator();
    const gain = context.createGain();
    note.type = index === 0 ? 'triangle' : 'sine';
    note.frequency.value = 196 * ratio;
    gain.gain.setValueAtTime(.0001, onset);
    gain.gain.exponentialRampToValueAtTime(.013 - index * .002, onset + .08);
    gain.gain.exponentialRampToValueAtTime(.0001, onset + .60);
    note.connect(gain).connect(context.destination);
    note.start(onset);
    note.stop(onset + .62);
    note.onended = () => { note.disconnect(); gain.disconnect(); };
  }
}

export function usePaperAudio() {
  const [enabled, setEnabled] = useState(false);
  const active = useRef(null);
  const Audio = typeof window === 'undefined' ? null : window.AudioContext || window.webkitAudioContext;
  useEffect(() => () => {
    const context = active.current;
    active.current = null;
    if (context && context.state !== 'closed') void context.close().catch(() => {});
  }, []);

  async function toggle() {
    const previous = active.current;
    if (previous) {
      active.current = null;
      setEnabled(false);
      try { await previous.close(); } catch { /* Already closed. */ }
      return;
    }
    if (!Audio) return;
    let context;
    try {
      context = new Audio();
      active.current = context;
      if (context.state !== 'running') await context.resume();
      if (active.current === context) setEnabled(context.state === 'running');
    } catch {
      if (active.current === context) active.current = null;
      if (context && context.state !== 'closed') void context.close().catch(() => {});
    }
  }

  async function playOpening() {
    const context = active.current;
    if (!enabled || !context) return;
    try {
      if (context.state !== 'running') await context.resume();
      if (context !== active.current || context.state !== 'running') return;
      const start = context.currentTime;
      playBrush(context, start);
      playResonance(context, start + .29);
    } catch { /* Sound is optional when the device has suspended audio. */ }
  }
  return {enabled, available: Boolean(Audio), toggle, playOpening};
}
