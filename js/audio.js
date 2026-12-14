// Synth sound kit: soundboard, caller babble, bleeps. No audio files.
window.SFX = (() => {
  let ctx = null, master = null, muted = false;
  try { muted = localStorage.getItem('goon_muted') === '1'; } catch (e) {}

  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = muted ? 0 : 0.5; master.connect(ctx.destination);
    } catch (e) { ctx = null; }
  }
  function tone(f, dur, type = 'square', vol = 0.2, slide = 0, delay = 0) {
    if (!ctx) return;
    const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f + slide), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, vol = 0.3, delay = 0, freq = 1000, type = 'lowpass') {
    if (!ctx) return;
    const t = ctx.currentTime + delay, len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = ctx.createBufferSource(); s.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq;
    const g = ctx.createGain(); g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(master); s.start(t);
  }
  const board = {
    boom() { tone(120, 1.1, 'sine', 0.9, -85); tone(60, 1.2, 'triangle', 0.6, -30); noise(0.15, 0.5, 0, 300); },
    horn() { for (let i = 0; i < 3; i++) { tone(440, 0.2, 'sawtooth', 0.16, 0, i * 0.23); tone(554, 0.2, 'sawtooth', 0.1, 0, i * 0.23); } tone(440, 0.7, 'sawtooth', 0.16, 0, 0.7); tone(554, 0.7, 'sawtooth', 0.1, 0, 0.7); },
    womp() { [392, 370, 349].forEach((f, i) => tone(f, 0.35, 'sawtooth', 0.14, -10, i * 0.38)); tone(330, 1.0, 'sawtooth', 0.14, -60, 1.14); },
    crickets() { for (let i = 0; i < 10; i++) tone(4200 + (i % 2) * 300, 0.04, 'sine', 0.08, 0, i * 0.07 + (i > 4 ? 0.5 : 0)); },
    clap() { for (let i = 0; i < 26; i++) noise(0.06, 0.25, Math.random() * 1.4, 2500, 'bandpass'); },
    bruh() { tone(150, 0.5, 'sawtooth', 0.25, -40); tone(155, 0.5, 'square', 0.08, -40); noise(0.1, 0.2, 0, 600); }
  };
  return {
    init, board,
    get muted() { return muted; },
    toggle() { muted = !muted; try { localStorage.setItem('goon_muted', muted ? '1' : '0'); } catch (e) {} if (master) master.gain.value = muted ? 0 : 0.5; return muted; },
    babble(pitch) { tone(pitch * (0.85 + Math.random() * 0.4), 0.06, 'square', 0.05); },
    ring() { for (let i = 0; i < 8; i++) tone(i % 2 ? 1250 : 980, 0.05, 'square', 0.06, 0, i * 0.055); },
    pick() { tone(600, 0.07, 'square', 0.1); tone(900, 0.1, 'square', 0.1, 0, 0.07); },
    hang() { tone(480, 0.12, 'square', 0.1); tone(320, 0.2, 'square', 0.1, 0, 0.12); },
    bleep() { tone(1000, 0.9, 'sine', 0.35); },
    strike() { tone(160, 0.6, 'sawtooth', 0.25, -60); noise(0.4, 0.3, 0, 400); },
    good() { [660, 880, 1100].forEach((f, i) => tone(f, 0.12, 'triangle', 0.12, 0, i * 0.07)); },
    bad() { tone(220, 0.35, 'sawtooth', 0.15, -80); },
    knock() { for (let i = 0; i < 3; i++) noise(0.08, 0.9, i * 0.18, 400); },
    win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'square', 0.12, 0, i * 0.15)); },
    lose() { tone(300, 0.5, 'sawtooth', 0.2, -200); tone(200, 0.8, 'sawtooth', 0.2, -150, 0.45); }
  };
})();
