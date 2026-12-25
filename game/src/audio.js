// Tiny WebAudio ambience: gulls, waves and soft delivery chimes.
// Everything is synthesised; no audio files, no network.
export function createAudio() {
  let ctx = null, master = null, muted = false;
  function ensure() {
    try { ensureInner(); } catch { /* audio must never break the game loop */ }
  }
  function ensureInner() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    // Looping filtered noise = surf.
    const len = ctx.sampleRate * 3;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf; src.loop = true;
    const filt = ctx.createBiquadFilter();
    filt.type = 'lowpass'; filt.frequency.value = 520;
    const g = ctx.createGain(); g.gain.value = 0.16;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
    const lfoG = ctx.createGain(); lfoG.gain.value = 0.07;
    lfo.connect(lfoG); lfoG.connect(g.gain);
    src.connect(filt); filt.connect(g); g.connect(master);
    src.start(); lfo.start();
  }
  function tone(freq, dur, type = 'sine', vol = 0.16, slide = 0) {
    if (!ctx || muted) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), ctx.currentTime + dur);
    g.gain.setValueAtTime(vol, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    o.connect(g); g.connect(master);
    o.start(); o.stop(ctx.currentTime + dur);
  }
  return {
    unlock: ensure,
    toggleMute() { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.5; return muted; },
    pickup() { tone(660, 0.16, 'triangle', 0.18); setTimeout(() => tone(880, 0.2, 'triangle', 0.16), 90); },
    deliver() { [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.34, 'triangle', 0.18), i * 120)); },
    shell() { tone(1180, 0.14, 'sine', 0.12, 260); },
    gull() { tone(1420, 0.28, 'sawtooth', 0.025, -620); },
    step() { tone(120 + Math.random() * 40, 0.06, 'sine', 0.03); },
  };
}
