// 107.9 THE GOON (FM) — game logic
(() => {
'use strict';
const VERSION = '1.0.0';
const HOUR_SEC = 20;            // real seconds per in-game hour (24h ≈ 8 min)
const $ = (id) => document.getElementById(id);
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmt = (n) => Math.floor(n).toLocaleString('en-US');

/* ---------- stage scaling ---------- */
const stage = $('stage');
function fit() {
  const s = Math.min(innerWidth / 1280, innerHeight / 720);
  stage.style.transform = `scale(${s})`;
}
addEventListener('resize', fit); fit();

/* ---------- screens ---------- */
function show(id) {
  document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('on', s.id === id));
  if (id === 's-hall') renderHall();
}
document.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => { SFX.init(); show(b.dataset.go); }));
$('b-how').onclick = () => { SFX.init(); show('s-how'); };
$('b-hall').onclick = () => { SFX.init(); show('s-hall'); };
$('b-start').onclick = start;
$('b-again').onclick = start;

/* ---------- content ---------- */
const MONITOR = ['INCOGNITO', '[CENSORED]', 'BUFFERING...', '[REDACTED]', 'ARE YOU STILL WATCHING?', '[NOPE]', 'PRIVATE BROWSING', '[BLURRED]', 'LOADING 4K...', 'YOUR AD HERE'];
const QUIPS = {
  low: ['COME ON. FOCUS.', 'LOSING THEM. GOON HARDER.', 'THE GOONERS GROW RESTLESS.', 'WAKE UP, KING.'],
  zone: ['LOCKED IN.', 'THIS IS THE WAY.', 'PEAK GOON.', 'THE CAVE IS PROUD.', 'FLOW STATE ACHIEVED.', 'SICKO MODE.'],
  over: ['EASY... EASY...', 'EASE OFF THE GAS.', 'BREATHE.'],
  danger: ['CLOSE. TOO CLOSE. THINK ABOUT BASEBALL.', 'THINK ABOUT YOUR TAXES.', 'GRANDMA. GRANDMA. GRANDMA.', 'PICTURE YOUR GYM TEACHER.', 'LET GO. LET GO. LET GO.'],
  dry: ['NO LOTION. THIS IS GONNA HURT.', 'DRY GOONING. GOD HELP YOU.']
};
const CALLERS = [
  { w: 3, who: 'DOORDASH', q: '"Lotion drop at your door. I didn\'t knock. I know the rules."', fx: (s) => { s.bottles++; return '+1 LOTION BOTTLE'; } },
  { w: 2, who: 'Marcus', q: '"Left a box of tissues on the porch. Don\'t make it weird."', fx: (s) => { s.tissues++; return '+1 TISSUE'; } },
  { w: 1, who: 'Brayden, hour 31', q: '"Bro I\'ve been edging since Tuesday. Shoutout the cave."', fx: (s) => { s.listeners += 200; return '+200 GOONERS'; } },
  { w: 1, who: 'Kyle', q: '"Lotion shortage in my area. Is hand soap allowed?"', fx: (s) => { s.listeners += 120; s.pts += 150; return '+150 PTS'; } },
  { w: 1, who: 'UNKNOWN', q: '"This is your mother. Why is the door locked."', fx: (s) => { s.shame += 12; s.nextMom = Math.min(s.nextMom, 4); return '+12 SHAME. SHE\'S COMING.'; }, bad: true },
  { w: 1, who: 'Gym bro', q: '"Hydrate or die, king. Leaving a gallon outside."', fx: (s) => { s.hyd = clamp(s.hyd + 45, 0, 100); return '+45 HYDRATION'; } },
  { w: 1, who: 'Day-4 Dennis', q: '"Hour ' + '__H__' + '? Amateur. I\'m on day four. Can\'t see colors anymore."', fx: (s) => { s.pts += 300; return '+300 PTS'; } },
  { w: 1, who: 'Dr. Palmer', q: '"Doctor here. Your wrist sounds terrible over the radio. Take five."', fx: (s) => { s.wrist = clamp(s.wrist + 30, 0, 100); return '+30 WRIST'; } },
  { w: 1, who: 'Your ISP', q: '"We noticed 9 terabytes of usage this week. Everything okay in there?"', fx: (s) => { s.shame += 8; s.listeners += 150; return '+8 SHAME, +150 GOONERS'; }, bad: true },
  { w: 1, who: 'Grandma', q: '"Turn that radio down. I can hear the heavy breathing from Ohio."', fx: (s) => { s.shame += 6; s.pts += 120; return '+120 PTS, +6 SHAME'; }, bad: true }
];
const MOM_OK = ['"Okay sweetie. Dinner\'s in the microwave."', '"Just checking you\'re alive. You smell like a Bath & Body Works."', '"Why is it so dark in here? Never mind."'];
const MOM_BAD = ['MOM SAW TAB __T__. SHE\'S NOT MAD. JUST DISAPPOINTED.', 'MOM WALKED IN. SHE\'S CALLING YOUR AUNT.', 'MOM SAW THE SCREEN. SHE\'S PRAYING FOR YOU NOW.'];
const HOUR_LOG = ['THE SUN CAME UP. NOBODY CARES.', 'A BIRD IS CHIRPING. MUTE IT.', 'THE PIZZA FROM HOUR 2 IS STILL ON THE DESK.', 'YOUR PHONE HAS 41 UNREAD TEXTS.', 'GOONERS WORLDWIDE SALUTE YOU.', 'THE CURTAINS HOLD. FOR NOW.', 'YOUR CHAIR HAS BECOME PART OF YOU.'];
const OVER = {
  finished: ['YOU FINISHED.', (h) => `Hour ${h}. You blew it. Out of tissues, out of luck. The Goonathon is over.`],
  wrist: ['WRIST GAVE OUT.', (h) => `Hour ${h}. Your wrist filed for divorce. Should've used lotion.`],
  dehydrated: ['PASSED OUT.', (h) => `Hour ${h}. Found face down on the keyboard. Drink water, king.`],
  deadair: ['DEAD AIR.', (h) => `Hour ${h}. Every last gooner tuned out. You lost the room.`],
  shame: ['MOM SAW EVERYTHING.', (h) => `Hour ${h}. She's not mad. She's just going to look at you different forever.`],
  win: ['GOONATHON COMPLETE.', () => `24 hours. Zero finishes. You are the goat of gooning. Go touch grass, legend.`]
};

/* ---------- state ---------- */
let S = null, paused = true, last = 0, raf = 0, holdKey = false, holdBtn = false;

function fresh() {
  return {
    t: 0, hour: 0, meter: 10, vel: 0, lotion: 100, bottles: 2, bottlesUsed: 0, wrist: 100, hyd: 100, shame: 0,
    tabs: 0, tabsTotal: 0, tabT: 0, tissues: 3, tissuesUsed: 0, listeners: 1000, pts: 0, close: 0,
    danger: false, sipT: 0, mom: null, nextMom: rnd(30, 42), nextSurge: rnd(14, 22), nextCall: rnd(8, 12),
    call: null, beatT: 0, quipT: 0, quip: '', zoneWas: false, surgeT: 0, monT: 0, ptsT: 0, over: null
  };
}

/* ---------- vitals UI ---------- */
const VITS = [
  { k: 'wrist', l: 'WRIST HEALTH', c: '#FFB020', bad: 25 },
  { k: 'lotion', l: 'LOTION', c: '#F2E9D8', bad: 15 },
  { k: 'hyd', l: 'HYDRATION', c: '#9CC7FF', bad: 25 },
  { k: 'shame', l: 'SHAME', c: '#FF3B30', bad: -75 }
];
$('vitals').innerHTML = VITS.map((v) => `<div class="vit" id="v-${v.k}"><div class="t"><span>${v.l}</span><span class="pct">0%</span></div><div class="b"><i style="background:${v.c}"></i></div></div>`).join('');
const vitEls = VITS.map((v) => { const el = $('v-' + v.k); return { v, el, pct: el.querySelector('.pct'), bar: el.querySelector('i') }; });

/* ---------- log & float ---------- */
function log(msg) {
  const box = $('log');
  const d = document.createElement('div');
  d.textContent = `${clockStr()}  ${msg}`;
  box.prepend(d);
  while (box.children.length > 9) box.lastChild.remove();
}
function float(msg, color = '#4ADE80') {
  const f = $('float');
  f.textContent = msg; f.style.color = color;
  f.classList.remove('on'); void f.offsetWidth; f.classList.add('on');
}
function clockStr() {
  if (!S) return '';
  const secs = Math.floor(S.t / HOUR_SEC * 3600);
  const h = Math.floor(secs / 3600), m = Math.floor(secs / 60) % 60, s = secs % 60;
  return [h, m, s].map((x) => String(x).padStart(2, '0')).join(':');
}

/* ---------- start / end ---------- */
function start() {
  SFX.init();
  S = fresh();
  $('log').innerHTML = '';
  $('alert').className = 'alert';
  $('call').className = 'card call';
  $('call-q').textContent = 'No callers right now. The line is quiet. Too quiet.';
  $('call-who').textContent = '—';
  $('b-pick').disabled = true;
  show('s-game');
  $('pause').classList.remove('on');
  paused = false;
  log('GOONATHON BEGINS. CURTAINS CLOSED.');
  log('DO NOT FINISH.');
  SFX.horn();
  last = performance.now();
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(loop);
}

function end(reason) {
  if (S.over) return;
  S.over = reason;
  paused = true;
  cancelAnimationFrame(raf);
  holdKey = holdBtn = false;
  reason === 'win' ? SFX.win() : (reason === 'finished' ? SFX.finish() : SFX.fail());
  const hrs = Math.min(24, S.t / HOUR_SEC);
  const hh = Math.floor(hrs), mm = Math.floor((hrs - hh) * 60);
  const [head, sub] = OVER[reason];
  const h1 = $('o-h');
  h1.textContent = head;
  h1.className = reason === 'win' ? 'win' : 'red';
  $('o-sub').textContent = sub(hh);
  const stats = [
    [`${hh}:${String(mm).padStart(2, '0')}`, 'HOURS GOONED', '#FFB020'],
    [fmt(S.tabsTotal), 'TABS OPENED', '#9CC7FF'],
    [S.bottlesUsed, 'LOTION BOTTLES USED', '#EDE6F2'],
    [S.close, 'CLOSE CALLS', '#4ADE80'],
    [S.tissuesUsed, 'TISSUES USED', '#FF3B30']
  ];
  $('o-stats').innerHTML = stats.map(([n, l, c]) => `<div><div class="n" style="color:${c}">${n}</div><div class="l">${l}</div></div>`).join('');
  const best = saveHall({ pts: Math.floor(S.pts), hours: `${hh}:${String(mm).padStart(2, '0')}`, reason: head });
  $('o-best').textContent = `${fmt(S.pts)} PTS` + (best ? ' · NEW PERSONAL BEST' : '');
  setTimeout(() => show('s-over'), reason === 'win' ? 300 : 700);
}

/* ---------- hall of gooners (local) ---------- */
function loadHall() { try { return JSON.parse(localStorage.getItem('goon_hall') || '[]'); } catch (e) { return []; } }
function saveHall(entry) {
  const list = loadHall();
  const top = list.length ? list[0].pts : -1;
  list.push(entry); list.sort((a, b) => b.pts - a.pts);
  try { localStorage.setItem('goon_hall', JSON.stringify(list.slice(0, 8))); } catch (e) {}
  return entry.pts > top;
}
function renderHall() {
  const list = loadHall();
  const box = $('hall-list');
  box.innerHTML = '';
  if (!list.length) { box.innerHTML = '<div><span class="dim">NO GOONERS YET. BE THE FIRST.</span></div>'; return; }
  list.forEach((e, i) => {
    const d = document.createElement('div');
    const a = document.createElement('span'); a.textContent = `#${i + 1}  ${e.reason}`;
    const b = document.createElement('span'); b.className = 'amb'; b.textContent = `${fmt(e.pts)} PTS · ${e.hours}`;
    d.append(a, b); box.append(d);
  });
}

/* ---------- actions ---------- */
function lotionUp() {
  if (!S || paused) return;
  if (S.bottles <= 0) { float('NO LOTION LEFT', '#FF3B30'); return; }
  if (S.lotion > 85) { float('ALREADY SLIPPERY', '#FFB020'); return; }
  S.bottles--; S.bottlesUsed++; S.lotion = 100;
  SFX.squirt(); float('LOTIONED UP', '#F2E9D8'); log('FRESH BOTTLE CRACKED.');
}
function sip() {
  if (!S || paused || S.sipT > 0) return;
  S.sipT = 1.2; S.hyd = clamp(S.hyd + 35, 0, 100);
  SFX.glug();
}
function panic() {
  if (!S || paused) return;
  if (S.tabs > 0) { log(`CLOSED ${S.tabs} TABS IN 0.2 SECONDS.`); SFX.tabs(); }
  S.tabs = 0;
  if (S.mom) S.mom.closed = true;
}
function pickUp() {
  if (!S || paused || !S.call || S.call.live) return;
  const c = S.call;
  c.live = true; c.liveT = 4.5;
  SFX.pick();
  const result = c.caller.fx(S);
  $('call').className = 'card call live';
  $('call-q').textContent = c.caller.q.replace('__H__', S.hour);
  $('b-pick').disabled = true;
  $('ring').style.width = '0';
  float(result, c.caller.bad ? '#FF3B30' : '#4ADE80');
  log(`${c.caller.who.toUpperCase()}: ${result}`);
}
function setPause(p) {
  if (!S || S.over) return;
  paused = p;
  $('pause').classList.toggle('on', p);
  holdKey = holdBtn = false;
  if (!p) { last = performance.now(); raf = requestAnimationFrame(loop); }
}

/* ---------- input ---------- */
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (e.code === 'Space') {
    e.preventDefault();
    if ($('s-game').classList.contains('on')) { holdKey = true; $('k-goon').classList.add('down'); }
    return;
  }
  if (e.repeat) return;
  if (k === 'l') lotionUp();
  else if (k === 'w') sip();
  else if (k === 'x') panic();
  else if (k === 'p') pickUp();
  else if (k === 'escape' && $('s-game').classList.contains('on')) setPause(!paused);
  else if (k === 'enter' && $('s-title').classList.contains('on')) start();
});
addEventListener('keyup', (e) => { if (e.code === 'Space') { holdKey = false; $('k-goon').classList.remove('down'); } });
addEventListener('blur', () => { holdKey = holdBtn = false; });
const goonBtn = $('k-goon');
goonBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); holdBtn = true; goonBtn.classList.add('down'); try { goonBtn.setPointerCapture(e.pointerId); } catch (x) {} });
['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => goonBtn.addEventListener(ev, () => { holdBtn = false; goonBtn.classList.remove('down'); }));
goonBtn.addEventListener('contextmenu', (e) => e.preventDefault());
$('k-lot').onclick = lotionUp;
$('k-wat').onclick = sip;
$('k-pan').onclick = panic;
$('b-pick').onclick = pickUp;
$('k-pause').onclick = () => setPause(!paused);
$('b-resume').onclick = () => setPause(false);
$('b-quit').onclick = () => { paused = true; cancelAnimationFrame(raf); $('pause').classList.remove('on'); S = null; show('s-title'); };
$('b-mute').onclick = () => { SFX.init(); $('b-mute').textContent = SFX.toggle() ? 'SOUND: OFF' : 'SOUND: ON'; };
$('b-mute').textContent = SFX.muted ? 'SOUND: OFF' : 'SOUND: ON';

/* ---------- main loop ---------- */
function loop(now) {
  if (paused) return;
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  if (!S.over) { render(); raf = requestAnimationFrame(loop); }
}

function zoneOf() {
  const h = S.hour;
  const w = Math.max(15, 36 - h * 0.85);
  const center = 56 + Math.sin(S.t * 0.12) * Math.min(10, h * 0.5);
  const lo = center - w / 2, hi = center + w / 2;
  const danger = hi + (100 - hi) * 0.5;
  return { lo, hi, danger };
}

function update(dt) {
  S.t += dt;
  const hour = Math.floor(S.t / HOUR_SEC);
  if (hour !== S.hour) {
    S.hour = hour;
    if (hour >= 24) return end('win');
    log(`HOUR ${hour}. ${pick(HOUR_LOG)}`);
    SFX.zone();
  }

  if (S.sipT > 0) S.sipT -= dt;
  const holding = (holdKey || holdBtn) && S.sipT <= 0;
  const dry = S.lotion <= 0;
  const Z = zoneOf();

  // edge meter physics (momentum = overshoot)
  const rate = (14 + S.tabs * 0.35 + S.hour * 0.25) * (dry ? 0.55 : 1) * (S.hyd < 20 ? 0.8 : 1);
  const target = holding ? rate : -17;
  S.vel += (target - S.vel) * Math.min(1, dt * 1.8);
  S.meter += S.vel * dt;
  if (S.meter <= 0) { S.meter = 0; S.vel = Math.max(0, S.vel); }

  // tabs pile up while gooning
  if (holding) {
    S.tabT += dt;
    if (S.tabT > 2.5) { S.tabT = 0; S.tabs = Math.min(99, S.tabs + 1); S.tabsTotal++; }
  }

  // body
  if (holding) {
    S.lotion = Math.max(0, S.lotion - 3.5 * dt);
    S.wrist -= (dry ? 3.6 : 1.0) * dt;
  } else {
    S.wrist = Math.min(100, S.wrist + 1.6 * dt);
  }
  S.hyd -= (0.42 + S.hour * 0.01) * dt;
  S.shame = Math.max(0, S.shame - 0.15 * dt);

  // scoring
  const inZone = S.meter >= Z.lo && S.meter <= Z.hi;
  if (inZone) {
    S.pts += dt * 10 * (1 + S.tabs * 0.04) * (1 + S.hour * 0.06);
    S.listeners += dt * (5 + S.tabs * 0.3 + S.hour * 0.4);
    S.ptsT += dt;
    if (S.ptsT > 1) { S.ptsT = 0; SFX.point(); }
  } else if (S.meter < Z.lo) {
    S.listeners -= dt * (9 + S.hour * 0.9) * (S.meter < Z.lo - 15 ? 1.6 : 1);
  }
  if (inZone && !S.zoneWas) SFX.zone();
  S.zoneWas = inZone;

  // close calls
  if (S.meter >= Z.danger) S.danger = true;
  if (S.danger && S.meter <= Z.hi) {
    S.danger = false; S.close++;
    const bonus = 150 + S.hour * 15;
    S.pts += bonus; SFX.close();
    float(`CLOSE CALL! +${bonus}`);
    log('CLOSE CALL. HANDS SHAKING.');
  }

  // finishing
  if (S.meter >= 100) {
    S.danger = false;
    if (S.tissues > 0) {
      S.tissues--; S.tissuesUsed++;
      S.meter = 18; S.vel = -10; S.shame += 12;
      SFX.tissue(); float('TISSUE DEPLOYED. THAT ONE DIDN\'T COUNT.', '#FF3B30');
      log(`TISSUE USED. ${S.tissues} LEFT.`);
    } else return end('finished');
  }

  // surges (autoplay)
  S.nextSurge -= dt;
  if (S.nextSurge <= 0) {
    S.nextSurge = rnd(16, 30) * (1 - S.hour / 60);
    if (S.tabs > 2) {
      S.vel += 14 + S.hour * 0.7;
      S.surgeT = 1.3;
      log(`AUTOPLAY ON TAB ${Math.ceil(Math.random() * S.tabs)}. UH OH.`);
      SFX.ring();
    }
  }
  if (S.surgeT > 0) S.surgeT -= dt;

  // mom
  S.nextMom -= dt;
  if (!S.mom && S.nextMom <= 0) {
    const win = Math.max(2.4, 3.8 - S.hour * 0.06);
    S.mom = { t: win, max: win, closed: false, knock2: false };
    SFX.knock();
    log('*KNOCK KNOCK KNOCK*');
  }
  if (S.mom) {
    S.mom.t -= dt;
    if (!S.mom.knock2 && S.mom.t < S.mom.max / 2) { S.mom.knock2 = true; SFX.knock(); }
    if (S.mom.closed && !holding) {
      S.meter = Math.max(0, S.meter - 25); S.shame += 4; S.pts += 150;
      float('ACTED NATURAL. +150', '#4ADE80');
      log(`MOM: ${pick(MOM_OK)}`);
      S.mom = null; S.nextMom = rnd(30, 52) * (1 - S.hour / 48);
    } else if (S.mom.t <= 0) {
      log(pick(MOM_BAD).replace('__T__', Math.max(1, S.tabs)));
      S.shame += 45; S.tabs = 0; S.meter = 0; S.vel = 0; S.listeners *= 0.8;
      SFX.fail(); float('CAUGHT. +45 SHAME', '#FF3B30');
      S.mom = null; S.nextMom = rnd(30, 52) * (1 - S.hour / 48);
    }
  }

  // phone
  if (!S.call) {
    S.nextCall -= dt;
    if (S.nextCall <= 0) {
      const pool = CALLERS.flatMap((c) => Array(c.w).fill(c));
      S.call = { caller: pick(pool), ring: 6, live: false };
      $('call').className = 'card call ringing';
      $('call-line').textContent = `LINE ${1 + Math.floor(Math.random() * 4)}`;
      $('call-who').textContent = 'RINGING...';
      $('call-q').textContent = 'Incoming caller. Pick up before they hang up.';
      $('b-pick').disabled = false;
    }
  } else {
    const c = S.call;
    if (!c.live) {
      c.ring -= dt;
      if (Math.floor(c.ring * 2) !== Math.floor((c.ring + dt) * 2)) SFX.ring();
      $('ring').style.width = `${(c.ring / 6) * 100}%`;
      if (c.ring <= 0) {
        S.listeners *= 0.94;
        log('MISSED A CALLER. GOONERS NOTICED.');
        endCall();
      }
    } else {
      $('call-who').textContent = c.caller.who;
      c.liveT -= dt;
      if (c.liveT <= 0) endCall();
    }
  }

  // fail states
  if (S.wrist <= 0) return end('wrist');
  if (S.hyd <= 0) return end('dehydrated');
  if (S.listeners <= 0) return end('deadair');
  if (S.shame >= 100) return end('shame');

  // heartbeat
  if (S.meter > 25) {
    S.beatT -= dt;
    if (S.beatT <= 0) { S.beatT = 1.25 - (S.meter / 100) * 0.9; SFX.beat(S.meter / 100); }
  }

  // quips
  S.quipT -= dt;
  const mode = dry && holding ? 'dry' : S.meter >= Z.danger ? 'danger' : S.meter > Z.hi ? 'over' : inZone ? 'zone' : 'low';
  if (S.quipT <= 0 || S.quipMode !== mode) { S.quip = pick(QUIPS[mode]); S.quipT = 3; S.quipMode = mode; }

  // monitors cycle
  S.monT -= dt;
  if (S.monT <= 0) { S.monT = holding ? 1.2 : 3; $('m1').textContent = pick(MONITOR); $('m2').textContent = pick(MONITOR); }
  S.holding = holding; S.Z = Z;
}

function endCall() {
  S.call = null;
  S.nextCall = rnd(14, 24);
  $('call').className = 'card call';
  $('call-who').textContent = '—';
  $('call-q').textContent = 'No callers right now. The line is quiet. Too quiet.';
  $('b-pick').disabled = true;
  $('ring').style.width = '0';
}

/* ---------- render ---------- */
function render() {
  const Z = S.Z || zoneOf();
  $('h-hour').textContent = S.hour;
  $('h-clock').textContent = clockStr();
  $('h-list').textContent = fmt(S.listeners);
  $('h-pts').textContent = fmt(S.pts);
  $('c-tabs').textContent = S.tabs;
  $('c-tiss').textContent = S.tissues;
  $('c-bot').textContent = S.bottles;
  $('c-close').textContent = S.close;
  $('m3').textContent = S.tabs ? `TAB ${S.tabs}/${S.tabs}` : 'NO TABS OPEN';
  ['m1', 'm2', 'm3'].forEach((id) => $(id).classList.toggle('off', S.tabs === 0 && id !== 'm3' ? true : false));

  vitEls.forEach(({ v, el, pct, bar }) => {
    const val = clamp(S[v.k], 0, 100);
    pct.textContent = Math.round(val) + '%';
    bar.style.width = val + '%';
    el.classList.toggle('warn', v.bad > 0 ? val < v.bad : val > -v.bad);
  });

  $('zone').style.left = Z.lo + '%';
  $('zone').style.width = (Z.hi - Z.lo) + '%';
  $('redz').style.left = Z.danger + '%';
  $('ndl').style.left = clamp(S.meter, 0, 100) + '%';
  const bar = $('bar');
  bar.classList.toggle('in', S.meter >= Z.lo && S.meter <= Z.hi);
  bar.classList.toggle('danger', S.meter >= Z.danger);
  $('cave').classList.toggle('hot', S.meter >= Z.danger);
  $('quip').textContent = S.quip;
  $('quip').style.color = S.meter >= Z.danger ? '#FF3B30' : '#FFB020';

  $('lot-fill').style.height = S.lotion + '%';
  document.querySelector('.tissues').classList.toggle('none', S.tissues === 0);
  $('sip').classList.toggle('on', S.sipT > 0);

  const al = $('alert');
  if (S.mom) {
    al.className = 'alert on';
    $('a-h').textContent = S.mom.closed ? 'HANDS OFF THE BUTTON!' : 'MOM IS KNOCKING';
    $('a-s').textContent = S.mom.closed ? 'LET GO OF [SPACE]. ACT NATURAL.' : `MASH [X] TO CLOSE ALL ${S.tabs} TABS. LET GO OF [SPACE].`;
    $('a-t').textContent = `0:0${Math.max(0, Math.ceil(S.mom.t))}`;
  } else if (S.surgeT > 0) {
    al.className = 'alert on amber';
    $('a-h').textContent = 'AUTOPLAY SURGE';
    $('a-s').textContent = 'A TAB STARTED PLAYING BY ITSELF. EASE OFF.';
    $('a-t').textContent = '!!';
  } else al.className = 'alert';
}

/* ---------- in-app update ---------- */
const ASSETS = ['index.html', 'css/style.css', 'js/audio.js', 'js/game.js', 'version.json'];
$('b-update').onclick = async () => {
  const b = $('b-update');
  b.textContent = 'UPDATING...';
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
