// 107.9 THE GOON (FM) — call-in show
(() => {
'use strict';
const VERSION = '2.0.0';
const CALLS_PER_NIGHT = 8;
const $ = (id) => document.getElementById(id);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- scale to window ---------- */
const stage = $('stage');
const fit = () => { stage.style.transform = `scale(${Math.min(innerWidth / 1280, innerHeight / 720)})`; };
addEventListener('resize', fit); fit();

/* ---------- screens ---------- */
const show = (id) => document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('on', s.id === id));
document.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => { SFX.init(); show(b.dataset.go); showBest(); }));
$('b-how').onclick = () => { SFX.init(); show('s-how'); };
$('b-start').onclick = start;
$('b-again').onclick = start;
function showBest() { const b = loadBest(); $('t-best').textContent = b ? `BEST NIGHT: ${b.title} · ${b.rating} RATINGS` : ''; }
function loadBest() { try { return JSON.parse(localStorage.getItem('goon_best') || 'null'); } catch (e) { return null; } }
showBest();

/* ---------- soundboard ---------- */
const PADS = [
  { k: 'a', id: 'boom', label: 'VINE BOOM' },
  { k: 's', id: 'horn', label: 'AIR HORN' },
  { k: 'd', id: 'womp', label: 'WOMP WOMP' },
  { k: 'f', id: 'crickets', label: 'CRICKETS' },
  { k: 'g', id: 'clap', label: 'APPLAUSE' },
  { k: 'h', id: 'bruh', label: 'BRUH' }
];
$('board').innerHTML = PADS.map((p) => `<button class="pad" id="pad-${p.id}"><b>${p.label}</b><kbd>${p.k.toUpperCase()}</kbd></button>`).join('');
PADS.forEach((p) => { $('pad-' + p.id).onclick = () => hitPad(p.id); });
const CHAT_GOOD = ["CHAT: 'LMAOOOO'", "CHAT: 'HE'S SO REAL FOR THAT'", "CHAT: 'CLIP IT'", "CHAT: 'W DJ'", "CHAT: 'I'M CRYING'"];
const CHAT_BAD = ["CHAT: 'WRONG BUTTON'", "CHAT: 'BRO WHAT'", "CHAT: 'L'"];
let spam = [];

function hitPad(id) {
  SFX.init();
  SFX.board[id]();
  const el = $('pad-' + id);
  el.classList.add('hit'); setTimeout(() => el.classList.remove('hit'), 150);
  if (!S || !S.live) return;
  if (S.cue) {
    if (id === S.cue.id) { S.cue.done = 'hit'; S.cueHits++; rate(5); flash(pick(CHAT_GOOD), '#4ADE80'); }
    else { S.cue.done = 'wrong'; rate(-3); flash(pick(CHAT_BAD), '#FF3B30'); }
    return;
  }
  const now = performance.now();
  spam = spam.filter((t) => now - t < 3000); spam.push(now);
  if (spam.length > 5) { spam = []; rate(-3); flash("CHAT: 'STOP SPAMMING'", '#FF3B30'); }
}

/* ---------- caller faces ---------- */
function face(f) {
  if (f.sun) return `<circle cx="60" cy="60" r="34" fill="#FFB020"/>${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<line x1="${60 + Math.cos(a) * 40}" y1="${60 + Math.sin(a) * 40}" x2="${60 + Math.cos(a) * 54}" y2="${60 + Math.sin(a) * 54}" stroke="#FFB020" stroke-width="6" stroke-linecap="round"/>`; }).join('')}<circle cx="48" cy="56" r="5" fill="#3A1A00"/><circle cx="72" cy="56" r="5" fill="#3A1A00"/><path d="M46 76 Q60 68 74 76" stroke="#3A1A00" stroke-width="4" fill="none"/>`;
  if (f.robot) return `<rect x="22" y="18" width="76" height="86" rx="18" fill="${f.skin}"/><rect x="32" y="34" width="56" height="26" rx="8" fill="#0B0910"/><circle cx="48" cy="47" r="6" fill="#4ADE80"/><circle cx="72" cy="47" r="6" fill="#4ADE80"/><path d="M42 84 Q60 74 78 84" stroke="#0B0910" stroke-width="5" fill="none"/><path d="M40 90 l4 10 M80 90 l-4 10" stroke="#9CC7FF" stroke-width="3"/>`;
  let s = '';
  if (f.coat) s += `<path d="M20 120 Q20 92 60 92 Q100 92 100 120Z" fill="#F2F2F2"/>`;
  else s += `<path d="M20 120 Q20 92 60 92 Q100 92 100 120Z" fill="#4A3E55"/>`;
  if (f.tie) s += `<path d="M56 94 L64 94 L66 120 L54 120Z" fill="#B0221A"/>`;
  s += `<ellipse cx="60" cy="56" rx="32" ry="36" fill="${f.skin}"/>`;
  if (!f.bald) s += f.curly ? `<circle cx="38" cy="30" r="14" fill="${f.hair}"/><circle cx="60" cy="22" r="16" fill="${f.hair}"/><circle cx="82" cy="30" r="14" fill="${f.hair}"/>` : `<path d="M28 50 Q28 16 60 18 Q92 16 92 50 Q84 34 60 34 Q36 34 28 50Z" fill="${f.hair}"/>`;
  else s += `<path d="M30 40 Q26 30 34 28 M90 40 Q94 30 86 28" stroke="${f.hair}" stroke-width="6" fill="none"/>`;
  if (f.cap) s += `<path d="M26 40 Q28 14 60 14 Q92 14 94 40Z" fill="${f.cap}"/><rect x="60" y="34" width="44" height="8" rx="4" fill="${f.cap}"/>`;
  if (f.headband) s += `<rect x="28" y="32" width="64" height="9" fill="#FF3B30"/>`;
  s += `<ellipse cx="48" cy="54" rx="6" ry="5" fill="#fff"/><ellipse cx="72" cy="54" rx="6" ry="5" fill="#fff"/><circle cx="49" cy="55" r="2.6" fill="#111"/><circle cx="73" cy="55" r="2.6" fill="#111"/>`;
  for (let i = 0; i < (f.bags || 0); i++) s += `<path d="M${40 - i} ${61 + i * 3} Q48 ${66 + i * 3} ${56 + i} ${61 + i * 3}" stroke="#7A4A7A" stroke-width="2" fill="none"/><path d="M${64 - i} ${61 + i * 3} Q72 ${66 + i * 3} ${80 + i} ${61 + i * 3}" stroke="#7A4A7A" stroke-width="2" fill="none"/>`;
  if (f.glasses) s += `<circle cx="48" cy="54" r="10" fill="none" stroke="#222" stroke-width="3"/><circle cx="72" cy="54" r="10" fill="none" stroke="#222" stroke-width="3"/><line x1="58" y1="54" x2="62" y2="54" stroke="#222" stroke-width="3"/>`;
  if (f.shades) s += `<rect x="36" y="47" width="22" height="12" rx="4" fill="#111"/><rect x="62" y="47" width="22" height="12" rx="4" fill="#111"/><line x1="58" y1="52" x2="62" y2="52" stroke="#111" stroke-width="3"/>`;
  if (f.mustache) s += `<path d="M44 74 Q60 66 76 74 Q60 72 44 74Z" fill="#222" stroke="#222" stroke-width="3"/>`;
  if (f.beard) s += `<path d="M30 62 Q34 98 60 100 Q86 98 90 62 Q84 84 60 86 Q36 84 30 62Z" fill="#777"/>`;
  s += `<path d="M50 78 Q60 84 70 78" stroke="#5A1A1A" stroke-width="3" fill="none"/>`;
  if (f.sweat) s += `<path d="M90 36 Q94 44 90 48 Q86 44 90 36Z" fill="#9CC7FF"/>`;
  if (f.headset) s += `<path d="M28 50 Q28 18 60 18 Q92 18 92 50" stroke="#111" stroke-width="5" fill="none"/><rect x="22" y="46" width="12" height="18" rx="4" fill="#111"/><path d="M28 64 Q34 80 50 80" stroke="#111" stroke-width="3" fill="none"/>`;
  return s;
}

/* ---------- state ---------- */
let S = null, run = 0;

function start() {
  SFX.init();
  run++;
  const pool = shuffle(CALLERS.filter((c) => !c.fcc));
  const queue = pool.slice(0, CALLS_PER_NIGHT);
  const fcc = CALLERS.find((c) => c.fcc);
  queue.splice(3 + Math.floor(Math.random() * 3), 1, fcc);
  S = { queue, i: 0, rating: 40, strikes: 0, dump: true, cueHits: 0, bleeps: 0, live: false, cue: null, choices: null, dumpWin: null, momsDone: 0, mom: null };
  show('s-game');
  renderHud();
  $('b-dump').disabled = false;
  $('me-say').textContent = '';
  night(run);
}

/* ---------- HUD ---------- */
function renderHud() {
  $('h-call').textContent = Math.min(S.i + 1, CALLS_PER_NIGHT);
  const mins = S.i * 30, h = 2 + Math.floor(mins / 60), m = mins % 60;
  $('h-time').textContent = `${h}:${String(m).padStart(2, '0')} AM`;
  $('h-fcc').innerHTML = [0, 1, 2].map((i) => `<i class="${i < S.strikes ? 'on' : ''}"></i>`).join('');
  $('r-fill').style.width = S.rating + '%';
  $('r-num').textContent = Math.round(S.rating);
  $('r-list').textContent = `${Math.round(S.rating * 97 + 300).toLocaleString('en-US')} LISTENING`;
  $('b-dump').disabled = !S.dump;
}
function rate(d) { if (!S) return; S.rating = clamp(S.rating + d, 0, 100); renderHud(); }
function flash(msg, color = '#FFB020') {
  const f = $('flash'); f.textContent = msg; f.style.color = color;
  f.classList.remove('on'); void f.offsetWidth; f.classList.add('on');
}
function shake() { stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake'); }

/* ---------- talking ---------- */
async function say(el, text, pitch, token, speed = 26) {
  el.textContent = '';
  const host = el.id === 'me-say';
  if (host) $('host-svg').parentElement.classList.add('talk');
  let skip = false;
  const onSkip = () => { skip = true; };
  el.addEventListener('click', onSkip, { once: true });
  S.skip = onSkip;
  for (let i = 0; i < text.length; i++) {
    if (token !== run) return false;
    if (skip) { el.textContent = text; break; }
    el.textContent = text.slice(0, i + 1);
    if (i % 2 === 0 && /[a-z]/i.test(text[i])) SFX.babble(pitch);
    await sleep(speed);
  }
  if (host) $('host-svg').parentElement.classList.remove('talk');
  S.skip = null;
  await sleep(skip ? 250 : 700);
  return token === run;
}

/* ---------- the night ---------- */
async function night(token) {
  for (; S.i < S.queue.length; S.i++) {
    if (token !== run) return;
    renderHud();
    const ok = await call(S.queue[S.i], token);
    if (!ok || token !== run) return;
    if (S.strikes >= 3) return end('fcc');
    if (S.rating <= 0) return end('dead');
    if (S.i >= 1 && S.i <= 5 && S.momsDone < 2 && Math.random() < 0.4) {
      const okm = await mom(token);
      if (!okm || token !== run) return;
      if (S.rating <= 0) return end('dead');
    }
  }
  S.i = S.queue.length;
  end('done');
}

async function call(c, token) {
  if (S.i > 0) { rate(-15); flash('LISTENERS DOZING OFF -15', '#FF3B30'); await sleep(900); if (token !== run) return false; }
  // ring
  $('them-say').textContent = ''; $('me-say').textContent = '';
  $('choices').innerHTML = '';
  $('c-name').textContent = '???'; $('c-where').textContent = 'Incoming call...';
  $('cface').innerHTML = `<circle cx="60" cy="60" r="40" fill="#2E2536"/><text x="60" y="76" text-anchor="middle" font-family="Rubik Mono One" font-size="44" fill="#9C8FA8">?</text>`;
  $('ph-line').textContent = `LINE ${1 + Math.floor(Math.random() * 4)}`;
  $('ph-state').textContent = '● RINGING';
  $('phone').classList.add('ring');
  for (let i = 0; i < 2; i++) { SFX.ring(); await sleep(650); if (token !== run) return false; }
  $('phone').classList.remove('ring');
  SFX.pick();
  $('ph-state').textContent = '● LIVE';
  $('c-name').textContent = c.name; $('c-where').textContent = c.where;
  $('cface').innerHTML = face(c.face);
  S.live = true;
  await sleep(300);

  // caller talks
  for (const line of c.lines) { if (!(await say($('them-say'), line, c.pitch, token))) return false; }

  // soundboard cue
  if (c.cue) {
    const pad = PADS.find((p) => p.id === c.cue);
    S.cue = { id: c.cue, done: null };
    const pr = $('prompt');
    pr.textContent = `HIT THE ${pad.label}! [${pad.k.toUpperCase()}]`;
    pr.classList.add('on'); $('pad-' + c.cue).classList.add('want');
    const t0 = performance.now();
    while (!S.cue.done && performance.now() - t0 < 2200) { await sleep(40); if (token !== run) return false; }
    if (!S.cue.done) { rate(-6); flash("CHAT: 'DEAD AIR...'", '#FF3B30'); }
    pr.classList.remove('on'); $('pad-' + c.cue).classList.remove('want');
    S.cue = null;
    await sleep(500);
  }

  // you answer
  const opts = shuffle(c.choices);
  const chosen = await choose(opts, token);
  if (!chosen) return false;
  if (!(await say($('me-say'), chosen.t, 520, token, 22))) return false;

  let bleeped = false;
  if (chosen.f) {
    if (Math.random() < 0.65) {
      S.strikes++; SFX.strike(); shake(); flash('FCC STRIKE!', '#FF3B30'); renderHud();
      if (S.dump) {
        const pr = $('prompt');
        pr.textContent = 'HIT THE DUMP BUTTON! [SPACE]'; pr.classList.add('on');
        S.dumpWin = { used: false };
        const t0 = performance.now();
        while (!S.dumpWin.used && performance.now() - t0 < 2500) { await sleep(40); if (token !== run) return false; }
        pr.classList.remove('on');
        if (S.dumpWin.used) {
          bleeped = true; S.strikes--; S.dump = false; S.bleeps++;
          SFX.bleep(); renderHud();
          const me = $('me-say'); me.textContent = '*BLEEEEEEP*'; me.classList.add('bleep');
          flash('BLEEPED. STRIKE ERASED.', '#4ADE80');
          await sleep(1100); me.classList.remove('bleep');
        }
        S.dumpWin = null;
      }
    } else flash('THE FCC WAS ASLEEP', '#4ADE80');
  }

  if (!(await say($('them-say'), chosen.r, c.pitch, token))) return false;
  const d = bleeped ? Math.round(chosen.d / 2) : chosen.d;
  rate(d);
  if (chosen.unstrike && S.strikes > 0) { S.strikes--; renderHud(); flash('-1 FCC STRIKE', '#4ADE80'); }
  else flash(`${d >= 0 ? '+' : ''}${d} RATINGS`, d >= 0 ? '#4ADE80' : '#FF3B30');
  d >= 10 ? SFX.good() : d < 0 ? SFX.bad() : null;
  await sleep(1200);
  SFX.hang();
  S.live = false;
  $('ph-state').textContent = '● HUNG UP';
  await sleep(700);
  return token === run;
}

function choose(opts, token) {
  return new Promise((resolve) => {
    const box = $('choices');
    box.innerHTML = '';
    opts.forEach((o, i) => {
      const b = document.createElement('button');
      b.className = 'choice'; b.style.animationDelay = `${i * 80}ms`;
      const k = document.createElement('kbd'); k.textContent = i + 1;
      const t = document.createElement('span'); t.textContent = o.t;
      b.append(k, t);
      if (o.f) { const r = document.createElement('span'); r.className = 'risk'; r.textContent = 'FCC RISK'; b.append(r); }
      b.onclick = () => done(o);
      box.append(b);
    });
    function done(o) {
      if (S.choices !== done) return;
      S.choices = null; box.innerHTML = '';
      resolve(token === run ? o : null);
    }
    done.opts = opts;
    S.choices = done;
  });
}

/* ---------- mom ---------- */
async function mom(token) {
  S.momsDone++;
  const ov = $('mom');
  ov.querySelector('.big').textContent = pick(MOM_LINES);
  S.mom = { n: 0, need: 14 };
  $('mash-fill').style.width = '0';
  $('door-gap').style.width = '0';
  ov.classList.add('on');
  SFX.knock();
  const t0 = performance.now(), T = 3600;
  let knocked = false;
  while (S.mom.n < S.mom.need && performance.now() - t0 < T) {
    await sleep(30); if (token !== run) return false;
    const p = (performance.now() - t0) / T;
    $('door-gap').style.width = `${p * 100}%`;
    $('mash-fill').style.width = `${(S.mom.n / S.mom.need) * 100}%`;
    if (!knocked && p > 0.5) { knocked = true; SFX.knock(); }
  }
  const won = S.mom.n >= S.mom.need;
  S.mom = null;
  ov.classList.remove('on');
  if (won) { rate(5); SFX.good(); flash('SHE BOUGHT IT. +5', '#4ADE80'); }
  else { rate(-15); SFX.lose(); shake(); flash('MOM HEARD EVERYTHING. -15', '#FF3B30'); }
  await sleep(1400);
  return token === run;
}
function mash() { if (S && S.mom) { S.mom.n++; $('mash-fill').style.width = `${(S.mom.n / S.mom.need) * 100}%`; } }
$('b-mash').onclick = mash;

function dump() { if (S && S.dumpWin && !S.dumpWin.used) S.dumpWin.used = true; else if (S && S.dump && S.live) flash('NOTHING TO BLEEP. YET.', '#9C8FA8'); }
$('b-dump').onclick = dump;

/* ---------- ending ---------- */
const ENDS = [
  { min: 85, title: 'GOON LEGEND', sub: 'Number one in the 2 AM slot. The callers write fan fiction about you. Day-4 Dennis named his cat after you. The new cat.' },
  { min: 60, title: 'LOCAL GOON HERO', sub: 'Solid night. The callers trust you. Kyle has stopped calling about lotion. He calls about butter now.' },
  { min: 35, title: 'MID-TIER GOONER', sub: 'Half the city tuned out by 4 AM. Your mom was listening the whole time. She has questions.' },
  { min: -1, title: 'DEAD AIR', sub: 'Nobody is listening. Not even the FCC. Station management is replacing you with a Spotify playlist.' }
];
function end(why) {
  run++;
  S.live = false; S.choices = null;
  $('mom').classList.remove('on');
  let title, sub, bad = false;
  if (why === 'fcc') { title = 'SHUT DOWN BY THE FCC'; sub = "Three strikes. Agents raided the booth at 4 AM. Agent Hollis cried a little. He was a fan."; bad = true; }
  else if (why === 'dead') { title = 'DEAD AIR'; sub = 'Ratings hit zero. Every last gooner tuned out. The station is playing elevator music now.'; bad = true; }
  else { const e = ENDS.find((x) => S.rating >= x.min); title = e.title; sub = e.sub; bad = S.rating < 35; }
  bad ? SFX.lose() : SFX.win();
  $('e-h').textContent = title; $('e-h').className = bad ? 'bad' : '';
  $('e-sub').textContent = sub;
  const stats = [[Math.round(S.rating), 'FINAL RATINGS'], [`${Math.min(S.i + (why === 'done' ? 0 : 1), CALLS_PER_NIGHT)}/${CALLS_PER_NIGHT}`, 'CALLERS SURVIVED'], [S.cueHits, 'SOUNDBOARD HITS'], [S.strikes, 'FCC STRIKES']];
  $('e-stats').innerHTML = stats.map(([n, l]) => `<div><div class="n">${n}</div><div class="l">${l}</div></div>`).join('');
  const best = loadBest();
  const score = why === 'done' ? Math.round(S.rating) : 0;
  if (!best || score > best.rating) {
    try { localStorage.setItem('goon_best', JSON.stringify({ title, rating: score })); } catch (e) {}
    $('e-best').textContent = why === 'done' ? 'NEW PERSONAL BEST' : '';
  } else $('e-best').textContent = `BEST: ${best.title} · ${best.rating}`;
  setTimeout(() => show('s-end'), 600);
}

/* ---------- keys ---------- */
addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  if (e.code === 'Space') { e.preventDefault(); if ($('s-game').classList.contains('on')) dump(); return; }
  if (!$('s-game').classList.contains('on')) { if (k === 'enter' && $('s-title').classList.contains('on')) start(); return; }
  if (k === 'm') return mash();
  if (S && S.choices && ['1', '2', '3'].includes(k)) { const fn = S.choices; fn(fn.opts[+k - 1]); return; }
  const pad = PADS.find((p) => p.k === k);
  if (pad) return hitPad(pad.id);
  if (k === 'enter' && S && S.skip) S.skip();
});

$('b-mute').onclick = () => { SFX.init(); $('b-mute').textContent = SFX.toggle() ? 'SOUND: OFF' : 'SOUND: ON'; };
$('b-mute').textContent = SFX.muted ? 'SOUND: OFF' : 'SOUND: ON';

/* ---------- in-app update ---------- */
const ASSETS = ['index.html', 'css/style.css', 'js/audio.js', 'js/callers.js', 'js/game.js', 'version.json'];
$('b-update').onclick = async () => {
  $('b-update').textContent = 'UPDATING...';
  try {
    const v = await (await fetch('version.json', { cache: 'no-store' })).json();
    await Promise.all(ASSETS.map((a) => fetch(`${a}?v=${v.version}`, { cache: 'reload' }).catch(() => {})));
    await Promise.all(ASSETS.map((a) => fetch(a, { cache: 'reload' }).catch(() => {})));
  } catch (e) {}
  location.replace(location.pathname + '?u=' + Date.now());
};
async function checkUpdate() {
  try {
    const v = await (await fetch('version.json', { cache: 'no-store' })).json();
    if (v.version && v.version !== VERSION) { const b = $('b-update'); b.classList.add('new'); b.textContent = `UPDATE READY (${v.version})`; }
  } catch (e) {}
}
checkUpdate(); setInterval(checkUpdate, 60000);
})();
