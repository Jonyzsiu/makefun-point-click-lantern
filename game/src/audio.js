// Synthesised sound for Pip & the Last Lantern.
// No audio files ship with the game: every effect is built from oscillators
// and filtered noise in the browser's own Web Audio API, and a low wind bed
// runs underneath. Audio starts on the first click, as browsers require.

let ctx = null;
let windNodes = null;

export function ensureAudio(muted) {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    if (muted) ctx.suspend();
    startWind();
  } catch {
    ctx = null;
  }
  return ctx;
}

export function setMuted(muted) {
  if (!ctx) return;
  if (muted) void ctx.suspend();
  else void ctx.resume();
}

function startWind() {
  if (!ctx || windNodes) return;
  const length = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02; // brown-ish drift
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const gain = ctx.createGain();
  gain.gain.value = 0.045;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.02;
  lfo.connect(lfoGain);
  lfoGain.connect(gain.gain);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start();
  lfo.start();
  windNodes = { src, lfo };
}

function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  if (!ctx) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol, freq, when = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + when;
  const length = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const gain = ctx.createGain();
  gain.gain.value = vol;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(t0);
}

// One named effect per game moment; the game loop calls these, never the
// oscillators directly, so muting is a single switch in main.js.
export function playEffect(name) {
  if (!ctx || ctx.state !== 'running') return;
  switch (name) {
    case 'click':
      tone(660, 0.07, 'sine', 0.12);
      break;
    case 'pickup':
      tone(880, 0.09, 'sine', 0.14);
      tone(1318, 0.12, 'sine', 0.1, 0.07);
      break;
    case 'pour':
      noiseBurst(0.5, 0.1, 900);
      tone(220, 0.4, 'sine', 0.05, 0, 160);
      break;
    case 'strike':
      noiseBurst(0.12, 0.22, 2400);
      tone(1200, 0.25, 'triangle', 0.08, 0.05, 700);
      break;
    case 'ignite':
      noiseBurst(0.35, 0.14, 600);
      tone(392, 0.5, 'sine', 0.09, 0.05, 523);
      tone(523, 0.6, 'sine', 0.07, 0.2, 784);
      break;
    case 'unlock':
      tone(180, 0.12, 'square', 0.08);
      noiseBurst(0.15, 0.18, 500, 0.1);
      tone(140, 0.2, 'square', 0.07, 0.16);
      break;
    case 'door':
      noiseBurst(0.5, 0.12, 300);
      tone(90, 0.5, 'sine', 0.1, 0.05, 70);
      break;
    case 'crank':
      for (let i = 0; i < 5; i += 1) tone(160 + i * 30, 0.09, 'square', 0.06, i * 0.11);
      noiseBurst(0.4, 0.1, 700, 0.5);
      break;
    case 'owl':
      tone(340, 0.16, 'sine', 0.1, 0, 280);
      tone(300, 0.2, 'sine', 0.09, 0.2, 250);
      break;
    case 'step':
      noiseBurst(0.05, 0.05, 500);
      break;
    case 'win':
      [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.7, 'triangle', 0.11, i * 0.14));
      break;
    case 'thunder':
      noiseBurst(1.4, 0.16, 140);
      break;
    default:
      break;
  }
}
