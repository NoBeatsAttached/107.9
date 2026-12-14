// Tiny WebAudio sound kit — no files needed.
window.SFX = (() => {
  let ctx = null, master = null, muted = false;
  try { muted = localStorage.getItem('goon_muted') === '1'; } catch (e) {}

  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.5;
      master.connect(ctx.destination);
    } catch (e) { ctx = null; }
  }

  function tone(freq, dur, type = 'square', vol = 0.2, slide = 0, delay = 0) {
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
  }

  function noise(dur, vol = 0.3, delay = 0, hp = 200) {
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = ctx.createBufferSource(); s.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = hp;
    const g = ctx.createGain(); g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(master); s.start(t);
  }

  return {
    init,
    get muted() { return muted; },
    toggle() {
      muted = !muted;
      try { localStorage.setItem('goon_muted', muted ? '1' : '0'); } catch (e) {}
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    horn() { for (let i = 0; i < 3; i++) { tone(440, 0.22, 'sawtooth', 0.18, 0, i * 0.25); tone(554, 0.22, 'sawtooth', 0.12, 0, i * 0.25); } tone(440, 0.7, 'sawtooth', 0.18, 0, 0.75); tone(554, 0.7, 'sawtooth', 0.12, 0, 0.75); },
    beat(intensity) { tone(55 + intensity * 30, 0.12, 'sine', 0.35 + intensity * 0.2); tone(50 + intensity * 25, 0.1, 'sine', 0.25, 0, 0.14); },
    knock() { for (let i = 0; i < 3; i++) noise(0.08, 0.9, i * 0.18, 400); },
    ring() { for (let i = 0; i < 6; i++) tone(i % 2 ? 1200 : 960, 0.05, 'square', 0.06, 0, i * 0.06); },
    pick() { tone(600, 0.08, 'square', 0.1); tone(900, 0.1, 'square', 0.1, 0, 0.08); },
    squirt() { noise(0.25, 0.5, 0, 2500); tone(300, 0.2, 'sine', 0.1, -200); },
    glug() { for (let i = 0; i < 4; i++) tone(180 + Math.random() * 60, 0.09, 'sine', 0.3, -80, i * 0.22); },
    tabs() { for (let i = 0; i < 8; i++) tone(1800 - i * 150, 0.04, 'square', 0.06, 0, i * 0.03); },
    zone() { tone(880, 0.06, 'triangle', 0.08); },
    close() { tone(220, 0.3, 'sawtooth', 0.15, 300); },
    tissue() { noise(0.4, 0.4, 0, 3000); },
    point() { tone(1320, 0.05, 'triangle', 0.05); },
    fail() { tone(300, 0.4, 'sawtooth', 0.2, -200); tone(200, 0.6, 'sawtooth', 0.2, -150, 0.35); },
    finish() { tone(800, 1.2, 'sawtooth', 0.2, -760); noise(0.8, 0.4, 0.2, 1500); },
    win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'square', 0.12, 0, i * 0.15)); }
  };
})();
