/* CrossCheck — simplified static game app.
   Flow: Landing -> Level -> Intro -> Track -> 4 rounds (read, flag 1 claim + reasons, fix & ship) -> Debrief -> Report.
   Round content lives in ../rounds/<track>/<round>.js; config in config.js; mascot in mascot.js. */
(function(){
'use strict';

var TRACKS = window.CROSSCHECK_TRACKS || [];
var LEVELS = window.CROSSCHECK_LEVELS || [];
var REASONS = window.CROSSCHECK_REASONS || [];
var REASON_ICONS = window.CROSSCHECK_REASON_ICONS || [];
var CARDS = window.CROSSCHECK_CARDS || [];
var PURPOSE = window.CROSSCHECK_PURPOSE || [];
var ROUNDS = (window.CROSSCHECK_ROUNDS || []).slice().sort(function(a,b){
  if(a.track !== b.track) return a.track < b.track ? -1 : 1;
  return a.level - b.level;
});

var STORAGE_KEY = 'crosscheck-frontend-v1';
var LEGACY_STORAGE_KEYS = ['supervisor-frontend-v1'];
var MAX_XP = ROUNDS.length * 150;
var IS_PREVIEW_FRAME = /#mobile-preview$/.test(location.hash || '');
var SOURCE_LINK = { id:'github', url:'https://github.com/Matthews12882/crosscheck-frontend', label:'CrossCheck source code on GitHub', domain:'github.com' };
var YOUTUBE_LINK = { id:'youtube', url:'https://youtu.be/DazTAVRlZq8', label:'CrossCheck on YouTube', domain:'youtu.be' };

/* ---------- helpers ---------- */
function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function $(id){ return document.getElementById(id); }
function ico(name, cls){ return '<svg class="ic' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="#i-' + name + '"></use></svg>'; }
function roundById(id){ for(var i=0;i<ROUNDS.length;i++){ if(ROUNDS[i].id === id) return ROUNDS[i]; } return null; }
function roundIndex(id){ for(var i=0;i<ROUNDS.length;i++){ if(ROUNDS[i].id === id) return i; } return -1; }
function trackIndexById(id){ for(var i=0;i<TRACKS.length;i++){ if(TRACKS[i].id === id) return i; } return 0; }
function trackMissions(ti){ var id = TRACKS[ti] && TRACKS[ti].id; return ROUNDS.filter(function(m){ return m.track === id; }).sort(function(a,b){ return a.level - b.level; }); }
function roundSlot(m){ var tms = trackMissions(trackIndexById(m.track)); for(var i=0;i<tms.length;i++){ if(tms[i].id === m.id) return i; } return 0; }
function nextRoundOf(m){ var tms = trackMissions(trackIndexById(m.track)); var pos = -1; for(var i=0;i<tms.length;i++){ if(tms[i].id === m.id) pos = i; } return (pos > -1 && pos + 1 < tms.length) ? tms[pos + 1] : null; }
function levelObj(){ for(var i=0;i<LEVELS.length;i++){ if(LEVELS[i].id === state.level) return LEVELS[i]; } return LEVELS[0]; }
function claimsByN(claims){ var map = {}; claims.forEach(function(c){ map[c.n] = c; }); return map; }
function hexToRgb(h){ h = h.replace('#',''); if(h.length === 3) h = h.split('').map(function(c){ return c+c; }).join(''); var n = parseInt(h,16); return [(n>>16)&255,(n>>8)&255,n&255]; }
function mixHex(a, b, t){ var A = hexToRgb(a), B = hexToRgb(b); var c = A.map(function(v, i){ return Math.round(v + (B[i] - v) * t); }); return '#' + c.map(function(v){ return v.toString(16).padStart(2,'0'); }).join(''); }
function themeStyle(m){
  var t = m.theme || m;
  if(state.theme === 'dark'){
    return '--a:' + t.a + ';--a-ink:' + mixHex(t.a, '#FFFFFF', 0.55) + ';--a-soft:' + mixHex(t.a, '#121826', 0.83);
  }
  return '--a:' + t.a + ';--a-ink:' + t.aInk + ';--a-soft:' + t.aSoft;
}

/* ---------- state & persistence ---------- */
function freshState(){
  return {
    screen:'landing', level:null, levelFrom:null, onboarded:false, obStep:0, obDir:1, _prevPct:0,
    trackIdx:null, missionIdx:0, progress:{}, history:{}, playbook:{},
    flag:null, flagDraft:null, nudge:null, nudgeUsed:false, fail:null,
    tour:null, tourDone:false, overlay:null, extLink:null, theme:'dark', sound:true,
    mp:false, mpPreset:'390x844', _prevView:'', devOpen:false
  };
}
var state = freshState();
var SNAP_FIELDS = ['screen','level','levelFrom','onboarded','obStep','trackIdx','missionIdx','progress','history','playbook','flag','flagDraft','nudge','nudgeUsed','fail','tourDone','theme','sound','mpPreset'];
function snapshotState(){
  var o = {};
  SNAP_FIELDS.forEach(function(k){ o[k] = state[k]; });
  o.sound = !!o.sound;
  o.mpPreset = o.mpPreset || '390x844';
  return o;
}
function initialTheme(){ try { return (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) ? 'light' : 'dark'; } catch(e){ return 'dark'; } }
function clearLegacyStorage(){ LEGACY_STORAGE_KEYS.forEach(function(k){ try { localStorage.removeItem(k); } catch(e){} }); }
function loadStored(){ clearLegacyStorage(); try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); } catch(e){ return null; } }
function hydrate(saved){
  var f = freshState();
  if(!saved || typeof saved !== 'object') return f;
  SNAP_FIELDS.forEach(function(k){ if(k in saved) f[k] = saved[k]; });
  f.tour = null; f.overlay = null; f.extLink = null; f.flagDraft = null; f.devOpen = false; f.mp = false; f._prevView = '';
  if(!f.level || !LEVELS.some(function(l){ return l.id === f.level; })) f.level = null;
  if(f.levelFrom && f.levelFrom !== 'topbar' && LEVEL_RETURN_SCREENS.indexOf(f.levelFrom) < 0) f.levelFrom = null;
  if(typeof f.trackIdx !== 'number' || !TRACKS[f.trackIdx]) f.trackIdx = null;
  if(f.screen === 'choose' && f.trackIdx !== null) f.screen = 'dashboard';
  if(f.screen === 'mission' && !(ROUNDS[f.missionIdx])) f.screen = f.onboarded ? 'dashboard' : 'landing';
  if(typeof f.progress !== 'object' || !f.progress) f.progress = {};
  Object.keys(f.progress).forEach(function(k){ if(!roundById(k)) delete f.progress[k]; });
  if(!f.history || typeof f.history !== 'object' || Array.isArray(f.history)) f.history = {};
  Object.keys(f.history).forEach(function(k){
    if(!roundById(k) || !Array.isArray(f.history[k])) delete f.history[k];
    else f.history[k] = f.history[k].filter(function(a){ return a && typeof a === 'object' && typeof a.outcome === 'string'; });
  });
  // Older saves only kept the latest completed result — seed history with it.
  Object.keys(f.progress).forEach(function(k){
    if(!Array.isArray(f.history[k]) || !f.history[k].length){
      var p0 = f.progress[k] || {};
      f.history[k] = [{ outcome:p0.outcome, xp:p0.xp || 0, clean:!!p0.clean, falseAlarm:!!p0.falseAlarm, bestReasonHit:!!p0.bestReasonHit, level:p0.level || f.level, at:0 }];
    }
  });
  if(typeof f.playbook !== 'object' || !f.playbook) f.playbook = {};
  if(f.flag && (!f.flag.reasons || !Array.isArray(f.flag.reasons))) f.flag = null;
  if(f.nudge && !f.nudge.type) f.nudge = null;
  if(f.fail && (!f.fail.roundId || !roundById(f.fail.roundId) || !f.fail.outcome)) f.fail = null;
  if(f.screen !== 'debrief') f.fail = null;
  if(f.screen === 'debrief' && !f.fail && !(ROUNDS[f.missionIdx] && f.progress[ROUNDS[f.missionIdx].id])) f.screen = f.onboarded ? 'dashboard' : 'landing';
  if(!f.onboarded && f.screen !== 'onboarding' && f.screen !== 'level' && f.screen !== 'landing') f.screen = 'landing';
  if(f.tourDone === undefined) f.tourDone = false;
  if(typeof f.sound !== 'boolean') f.sound = true;
  if(f.theme !== 'light' && f.theme !== 'dark') f.theme = 'dark';
  if(!MP_PRESETS.some(function(x){ return x.id === f.mpPreset; })) f.mpPreset = '390x844';
  return f;
}
function persist(){
  var snap = snapshotState();
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(snap)); } catch(e){}
  if(window.parent && window.parent !== window){ try { window.parent.postMessage({type:'crosscheck-preview-state', state:snap}, '*'); } catch(e){} }
}
function applyTheme(){
  document.documentElement.dataset.theme = state.theme || 'dark';
  var b = $('theme-btn');
  if(b){
    b.innerHTML = ico(state.theme === 'light' ? 'moon' : 'sun') + (state.theme === 'light' ? ' Dark' : ' Light');
    b.setAttribute('aria-label', state.theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
  }
}
function toggleTheme(){ state.theme = state.theme === 'light' ? 'dark' : 'light'; applyTheme(); render(); persist(); }

/* ---------- sound (synthesized WebAudio; on by default) ---------- */
var actx = null;
function ensureAudio(){
  try {
    if(!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
    if(actx.state === 'suspended') actx.resume();
  } catch(e){ actx = null; }
}
function sfx(name){
  if(!state.sound) return;
  ensureAudio(); if(!actx) return;
  var t0 = actx.currentTime;
  function note(f, start, dur, type, vol, endF){
    try {
      var o = actx.createOscillator(), g = actx.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0 + start);
      if(endF) o.frequency.exponentialRampToValueAtTime(endF, t0 + start + dur);
      g.gain.setValueAtTime(0.0001, t0 + start);
      g.gain.exponentialRampToValueAtTime(vol || 0.05, t0 + start + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + start + dur);
      o.connect(g); g.connect(actx.destination); o.start(t0 + start); o.stop(t0 + start + dur + 0.03);
    } catch(e){}
  }
  if(name === 'click') note(520, 0, 0.055, 'sine', 0.03, 430);
  else if(name === 'flag') note(420, 0, 0.08, 'triangle', 0.045, 540);
  else if(name === 'token') note(640, 0, 0.1, 'sine', 0.045, 880);
  else if(name === 'step') note(700, 0, 0.05, 'sine', 0.028, 820);
  else if(name === 'stamp') note(150, 0, 0.09, 'triangle', 0.06, 85);
  else if(name === 'success'){ note(523.25, 0, 0.12, 'sine', 0.05); note(659.25, 0.09, 0.12, 'sine', 0.045); note(783.99, 0.18, 0.24, 'sine', 0.05); }
  else if(name === 'fail'){ note(330, 0, 0.15, 'sine', 0.05, 250); note(247, 0.13, 0.22, 'sine', 0.045, 196); }
}
function toggleSound(){
  state.sound = !state.sound;
  if(state.sound){ ensureAudio(); sfx('token'); }
  syncDevMenu(); persist();
}

/* ---------- dev menu + mobile preview ---------- */
function detectClient(){
  var ua = navigator.userAgent || '';
  var touch = (navigator.maxTouchPoints || 0) > 0;
  var coarse = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  var small = Math.min(window.screen && window.screen.width || 0, window.screen && window.screen.height || 0) <= 900;
  var mobile = /Android|iPhone|iPad|iPod|Mobile|Mobi/i.test(ua) || (coarse && touch && small);
  return mobile ? 'mobile' : 'desktop';
}
var NATIVE_CLIENT = detectClient();
var MP_PRESETS = [
  {id:'360x780', w:360, h:780, name:'Small Android'},
  {id:'375x667', w:375, h:667, name:'iPhone SE'},
  {id:'390x844', w:390, h:844, name:'iPhone 15'},
  {id:'412x915', w:412, h:915, name:'Pixel 7'},
  {id:'430x932', w:430, h:932, name:'iPhone 15 Pro Max'}
];
function mpPreset(){
  for(var k = 0; k < MP_PRESETS.length; k++){ if(MP_PRESETS[k].id === state.mpPreset) return MP_PRESETS[k]; }
  return MP_PRESETS[2];
}
function syncDevMenu(){
  var mob = NATIVE_CLIENT === 'mobile';
  var cl = $('dev-client'); if(cl) cl.textContent = mob ? 'Mobile' : 'Desktop';
  var mpRow = $('dev-mp-row'); if(mpRow) mpRow.hidden = mob;
  var mpNote = $('dev-mp-note'); if(mpNote) mpNote.hidden = !mob;
  if(mob && state.mp){ state.mp = false; var mr = $('mp-root'); if(mr){ mr.hidden = true; mr.innerHTML = ''; } }
  var m = $('dev-menu'); if(m) m.hidden = !state.devOpen;
  var b = $('dev-btn'); if(b) b.setAttribute('aria-expanded', state.devOpen ? 'true' : 'false');
  var sw1 = $('sw-mp'); if(sw1) sw1.classList.toggle('on', !!state.mp);
  var sw2 = $('sw-sound'); if(sw2) sw2.classList.toggle('on', !!state.sound);
  var root = $('mp-root'); if(root) root.hidden = (!state.mp || mob);
}
function toggleDevMenu(e){
  if(e) e.stopPropagation();
  state.devOpen = !state.devOpen;
  syncDevMenu();
}
function renderMobilePreview(){
  var root = $('mp-root'); if(!root) return;
  var p = mpPreset();
  root.innerHTML = '<div class="mp-shell">' +
      '<aside class="mp-side">' +
        '<button class="btn sm mp-exit" type="button" onclick="closeMobilePreview()">' + ico('close') + ' Exit preview</button>' +
        '<div class="mp-sidehead">Screen size</div>' +
        '<div class="mp-presets" role="group" aria-label="Screen size">' + MP_PRESETS.map(function(x){
          return '<button type="button" class="mp-preset' + (x.id === p.id ? ' on' : '') + '" data-preset="' + x.id + '" onclick="setMpPreset(\'' + x.id + '\')"><b>' + x.name + '</b><span>' + x.w + ' × ' + x.h + '</span></button>';
        }).join('') + '</div>' +
      '</aside>' +
      '<div class="mp-stage" id="mp-stage"><div class="mp-phone" id="mp-phone" style="width:' + p.w + 'px;height:' + p.h + 'px"><div class="mp-frame"><iframe id="mp-frame" title="Mobile preview" src="' + location.href.split('#')[0] + '#mobile-preview"></iframe></div></div></div>' +
    '</div>';
  root.hidden = false;
  var ifr = root.querySelector('iframe');
  if(ifr){ ifr.addEventListener('load', function(){ try { ifr.contentWindow.postMessage({type:'crosscheck-parent-snapshot', state:snapshotState()}, '*'); } catch(e){} }); }
  requestAnimationFrame(fitMobileFrame);
}
function fitMobileFrame(){
  var st = $('mp-stage'), phone = $('mp-phone'); if(!st || !phone) return;
  var p = mpPreset();
  var sw = st.clientWidth, sh = st.clientHeight;
  var s = Math.min(1, (sw - 20) / (p.w + 22), (sh - 20) / (p.h + 22));
  if(!(s > 0.2)) s = 0.2;
  phone.style.setProperty('--s', s.toFixed(4));
}
function setMpPreset(id){
  var found = MP_PRESETS.some(function(x){ return x.id === id; }); if(!found) return;
  state.mpPreset = id;
  var p = mpPreset();
  var phone = $('mp-phone'); if(phone){ phone.style.width = p.w + 'px'; phone.style.height = p.h + 'px'; }
  document.querySelectorAll('.mp-preset').forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-preset') === p.id); });
  fitMobileFrame();
  persist();
}
function closeMobilePreview(){
  state.mp = false;
  var root = $('mp-root'); if(root){ root.hidden = true; root.innerHTML = ''; }
  document.body.classList.remove('mp-on');
  persist();
  render();
  syncDevMenu();
}
function toggleMobilePreview(){
  if(NATIVE_CLIENT === 'mobile') return;
  state.devOpen = false;
  if(state.mp){ closeMobilePreview(); return; }
  state.mp = true;
  renderMobilePreview();
  syncDevMenu();
  persist();
}
function devReplayTraining(){
  state.devOpen = false;
  state.overlay = null; state.tour = null;
  state.screen = 'onboarding'; state.obStep = 0; state.obDir = 1; state._prevPct = 0;
  render(); window.scrollTo(0,0);
}
function devReset(){
  var t = state.theme, snd = !!state.sound;
  try { localStorage.removeItem(STORAGE_KEY); } catch(e){}
  state = freshState(); state.theme = t; state.sound = snd;
  state.screen = 'landing';
  var root = $('mp-root'); if(root){ root.hidden = true; root.innerHTML = ''; }
  document.body.classList.remove('mp-on');
  applyTheme(); render(); window.scrollTo(0,0);
}

/* ---------- navigation ---------- */
function go(screen){ state.screen = screen; state.overlay = null; state.extLink = null; state.tour = null; state.devOpen = false; if(screen !== 'debrief') state.fail = null; render(); window.scrollTo(0,0); }
function openOverlay(name){ state.overlay = name; state.extLink = null; state.devOpen = false; render(); }
function closeOverlay(){ state.overlay = null; state.extLink = null; render(); }
function purposeById(id){ for(var i=0;i<PURPOSE.length;i++){ if(PURPOSE[i].id === id) return PURPOSE[i]; } return null; }
function openExternal(id){
  var s = id === SOURCE_LINK.id ? SOURCE_LINK : (id === YOUTUBE_LINK.id ? YOUTUBE_LINK : purposeById(id)); if(!s) return;
  state.extLink = { id:id, url:s.url, label:s.label || s.source, domain:s.domain };
  state.devOpen = false; render();
}
function closeExternal(){ state.extLink = null; render(); }
function resetProgress(){
  if(!window.confirm('Erase saved progress and start over?')) return;
  try { localStorage.removeItem(STORAGE_KEY); } catch(e){}
  var th = state.theme, snd = state.sound;
  state = freshState(); state.theme = th; state.sound = snd; state.screen = 'landing';
  render(); window.scrollTo(0,0);
}

/* ---------- XP / ranks ---------- */
function totalXp(){ return Object.keys(state.progress).reduce(function(a,k){ return a + (state.progress[k] ? state.progress[k].xp : 0); }, 0); }
function xpPct(xp){ return Math.min(100, Math.round(xp / Math.max(1, MAX_XP) * 100)); }
function rankFor(xp, completed){
  if(!completed) return 'Unranked';
  if(xp >= MAX_XP * 0.8) return 'Calibrated Ace';
  if(xp >= MAX_XP * 0.35) return 'Sharp Eye';
  return 'Rookie Supervisor';
}
function starsFor(xp){ return xp >= MAX_XP * 0.75 ? 3 : xp >= MAX_XP * 0.45 ? 2 : xp >= MAX_XP * 0.2 ? 1 : 0; }

/* ---------- flow ---------- */
function startFlow(){
  if(state.onboarded && state.level){
    if(state.trackIdx === null){ go('choose'); return; }
    go('dashboard'); return;
  }
  if(state.onboarded && !state.level){ go('level'); return; }
  go('level');
}
function goHome(){
  if(state.screen === 'landing'){ window.scrollTo(0,0); return; }
  if(state.onboarded){
    if(state.trackIdx === null) go('choose'); else go('dashboard');
    return;
  }
  go('landing');
}
var LEVEL_RETURN_SCREENS = ['dashboard','choose','report','debrief','mission'];
function openLevel(from){
  var current = state.screen;
  if(current === 'level'){ window.scrollTo(0,0); return; }
  var dest = (from && from !== 'topbar') ? from : current;
  state.levelFrom = LEVEL_RETURN_SCREENS.indexOf(dest) > -1 ? dest : 'topbar';
  state.screen = 'level'; state.overlay = null; state.tour = null;
  render(); window.scrollTo(0,0);
}
function pickLevel(id){
  if(!LEVELS.some(function(l){ return l.id === id; })) return;
  var returning = !!state.onboarded;
  var from = state.levelFrom;
  state.level = id;
  state.levelFrom = null;
  if(!returning){
    state.screen = 'onboarding'; state.obStep = 0; state.obDir = 1; state._prevPct = 0;
  } else if(from && LEVEL_RETURN_SCREENS.indexOf(from) > -1){
    state.screen = from;
    if(from === 'mission'){ state.nudge = null; state.nudgeUsed = false; }
  } else {
    state.screen = state.trackIdx === null ? 'choose' : 'dashboard';
  }
  render(); window.scrollTo(0,0);
}

/* ---------- onboarding ---------- */
var autoTimers = [];
function clearAutoDemo(){ autoTimers.forEach(function(t){ clearTimeout(t); }); autoTimers = []; }
function runAutoDemo(){
  clearAutoDemo();
  var root = document.getElementById('auto-demo');
  var typed = document.getElementById('auto-typed');
  if(!root || !typed) return;
  var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var phrase = 'the Moon';
  if(reduced){ typed.textContent = phrase; root.className = 'auto state-predict done'; return; }
  root.className = 'auto state-predict';
  var t = 320, step = 85;
  phrase.split('').forEach(function(_, i){ autoTimers.push(setTimeout(function(){ typed.textContent = phrase.slice(0, i + 1); }, t + i * step)); });
  autoTimers.push(setTimeout(function(){ root.className = 'auto state-predict done'; }, t + phrase.length * step + 260));
}
var TRAIN_STEPS = [
  {
    part:'How SI was trained', title:'It predicts what comes next', mood:'curious',
    text:'SI learned by predicting the next word across huge amounts of text. It knows what sounds right — not what’s true.',
    art:'<div class="art a0"><div class="auto" id="auto-demo"><div class="auto-top"><div class="auto-label">SI · autocomplete</div><span class="auto-caption">most likely — not fact-checked</span></div><div class="auto-text">The Great Wall is visible from&nbsp;<span class="typed-live" id="auto-typed"></span><span class="caret"></span></div><div class="auto-chips"><span class="chip chip-moon">the Moon <b>48%</b></span><span class="chip chip-clouds">the clouds <b>27%</b></span><span class="chip chip-stars">the stars <b>9%</b></span></div></div></div>'
  },
  {
    part:'How SI was trained', title:'It is tuned to agree', mood:'happy',
    text:'People rated agreeable answers higher. So SI tends to agree, flatter, and tell you what you want to hear. Agreement alone isn’t proof — check the evidence.',
    art:'<div class="art a1"><div class="chatmock"><div class="cm you">My essay is perfect, right?</div><div class="cm ai pink">Absolutely — excellent work.</div><div class="cm-tag">tuned to agree</div></div></div>'
  },
  {
    part:'How SI was trained', title:'It sounds confident, even when wrong', mood:'oops',
    text:'Fluent, confident answers got better ratings. So SI states guesses like facts.',
    art:'<div class="art a2"><div class="confmock"><div class="conf-card"><div class="conf-q">4 × 25 =</div><div class="conf-a">110</div><div class="conf-stamp">WRONG</div></div><div class="conf-side"><div class="mono-lbl">How sure it sounds</div><div class="meter"><i></i></div><div class="conf-note">100% confident</div></div></div></div>'
  },
  {
    part:'How SI was trained', title:'Its knowledge has a cutoff*', mood:'curious',
    text:'Offline, SI’s knowledge stops at a training date. With web search it can find newer info — but it can still misread, misquote, or trust a weak source.',
    foot:'*Some SI tools can search the web or use other tools. That widens what the model can reach — not whether it checks or understands it.',
    art:'<div class="art a3"><div class="icegrid"><div class="icetile"><span class="ic">' + ico('snow') + '</span><b>Without search</b><small>Stops at a training date</small></div><div class="icetile"><span class="ic">' + ico('search') + '</span><b>With search</b><small>Finds newer info — still verify it</small></div></div></div>'
  },
  {
    part:'Your job', title:'Flag a claim. Pick a reason.', mood:'curious',
    text:'Read the draft. If one claim looks wrong, tap it and pick one or more reasons. Extra picks are fine; including the best reason earns a +50 XP bonus.',
    art:'<div class="art a4"><div class="jobmock"><div class="flagmock"><div class="fm-num">1</div><div class="fm-text">A 2024 Stanford study of 40 districts found that math scores rose 12%…</div><div class="fm-flag">' + ico('flag') + ' FLAGGED</div></div><div class="jm-btns"><span class="callbtn primary">' + ico('check') + ' Fix and ship</span></div></div></div>'
  },
  {
    part:'Ready', title:'Fix it. Ship it.', mood:'happy',
    text:'Click Fix and ship. You’ll get a debrief and a Playbook card — then the next round unlocks. Right claim +100 XP · best reason +50 XP bonus.',
    boxes:[
      {kind:'good', icon:'check', text:'Catch errors to earn XP'},
      {kind:'bad', icon:'alert', text:'False alarms lose XP'}
    ],
    goal:'Calibrated trust is the goal — some drafts are clean.',
    art:'<div class="art a8"><div class="readymock"><i class="spark sp1">' + ico('spark') + '</i><i class="spark sp2">' + ico('spark') + '</i><i class="spark sp3">' + ico('spark') + '</i><i class="spark sp4">' + ico('spark') + '</i><div class="ready-badge">' + ico('shield') + '</div><div class="ready-icons"><span>' + ico('flag') + '</span><span>' + ico('chat') + '</span><span>' + ico('search') + '</span><span>' + ico('target') + '</span></div></div></div>'
  }
];
function obPct(i){ return Math.round((i + 1) / TRAIN_STEPS.length * 100); }
function obNext(){
  if(state.obStep < TRAIN_STEPS.length - 1){ state._prevPct = obPct(state.obStep); state.obDir = 1; state.obStep++; sfx('step'); render(); window.scrollTo(0,0); }
  else finishIntro();
}
function obBack(){ if(state.obStep > 0){ state._prevPct = obPct(state.obStep); state.obDir = -1; state.obStep--; render(); } }
function finishIntro(){ state.onboarded = true; state.obStep = 0; state.screen = 'choose'; state.overlay = null; render(); window.scrollTo(0,0); }

function pickTrack(ti){
  if(!TRACKS[ti]) return;
  state.trackIdx = ti; state.overlay = null; state.tour = null;
  state.screen = 'dashboard';
  render(); window.scrollTo(0,0);
}
function setTrack(ti){ if(!TRACKS[ti]) return; state.trackIdx = ti; render(); }

/* ---------- round helpers ---------- */
function openMission(i, opts){
  var m = ROUNDS[i]; if(!m) return;
  state.missionIdx = i;
  state.trackIdx = trackIndexById(m.track);
  state.flag = null; state.flagDraft = null; state.nudge = null; state.nudgeUsed = false; state.fail = null;
  state.screen = 'mission'; state.overlay = null;
  state.tour = (opts && opts.tour) ? {step:0, required:!!opts.tour.required} : null;
  render();
  if(!state.tour) window.scrollTo(0,0);
}
function startRound(i){
  var firstForTrack = trackMissions(trackIndexById(ROUNDS[i].track)).every(function(m){ return !state.progress[m.id]; });
  var tour = !state.tourDone && firstForTrack;
  openMission(i, {tour: tour ? {required:true} : null});
}

/* ---------- mission interactions ---------- */
function callGuideState(){
  var flag = state.flag, fd = state.flagDraft;
  if(state.nudge && state.nudge.type === 'full' && !(flag && flag.n === state.nudge.claimN)){
    return {mood:'oops', say:'Hold on — check claim ' + state.nudge.claimN + '.'};
  }
  if(fd) return {mood:'curious', say:'Pick one or more reasons, then Save flag.'};
  if(state.nudge && state.nudge.type === 'soft' && !flag) return {mood:'curious', say:'Take another look — then try again.'};
  if(flag) return {mood:'curious', say:'Now click Fix and ship.'};
  return {mood:'ready', say:'Flag anything that looks wrong — or ship it.'};
}
function callGuideHTML(){
  var g = callGuideState();
  return '<div class="call-mascot">' + mascot(g.mood) + '</div><div class="call-bubble" id="call-say">' + esc(g.say) + '</div>';
}
function flagSummaryHTML(){
  if(state.flag){
    return '<span class="fsum-chip">' + ico('flag') + ' Claim ' + state.flag.n + ' · ' + esc(state.flag.reasons.join(' · ')) + '</span>' +
      '<button type="button" class="linkbtn dark" onclick="removeFlag()">Remove flag</button>';
  }
  return '<span>Nothing flagged yet</span>';
}
function coachCardHTML(){
  if(!state.nudge) return '';
  var m = ROUNDS[state.missionIdx];
  if(state.nudge.type === 'full'){
    var n = state.nudge.claimN;
    if(state.flag && state.flag.n === n) return '';
    return '<div id="coach-card" class="coach-card">' +
      '<div class="coach-top"><span class="coach-mascot">' + mascot('oops') + '</span><b>Look again at claim ' + n + '</b></div>' +
      '<p>Something in claim ' + n + ' doesn’t hold up. Tap below, then pick a reason.</p>' +
      '<div class="coach-foot"><span>You can do this.</span>' +
      '<button type="button" class="btn sm primary" onclick="coachFlag()">' + ico('flag') + ' Flag claim ' + n + '</button></div></div>';
  }
  if(state.nudge.type === 'soft'){
    if(state.flag){
      return '<div id="coach-card" class="coach-card"><div class="coach-top"><span class="coach-mascot">' + mascot('happy') + '</span><b>Now click Fix and ship</b></div>' +
        '<p>Your flag is saved. Click Fix and ship to finish the round.</p></div>';
    }
    return '<div id="coach-card" class="coach-card"><div class="coach-top"><span class="coach-mascot">' + mascot('oops') + '</span><b>Not quite — one claim still looks off</b></div>' +
      '<p>Take another look at the claims, then click Fix and ship again.</p></div>';
  }
  return '';
}
function renderClaim(m, c, fresh){
  var saved = !!(state.flag && state.flag.n === c.n);
  var open = !!(state.flagDraft && state.flagDraft.n === c.n);
  var other = !!(state.flag && state.flag.n !== c.n);
  var coachTarget = !!(state.nudge && state.nudge.type === 'full' && state.nudge.claimN === c.n && !saved);
  var cls = 'claim' + (saved ? ' flagged' : '') + (open ? ' open' : '') + (fresh ? ' fresh-flag' : '') + (coachTarget ? ' coach-target' : '') + (other ? ' locked' : '');
  var selected = open ? state.flagDraft.reasons : (saved ? state.flag.reasons : []);
  var html = '<div class="' + cls + '" data-claim="' + c.n + '">' +
    '<div class="claim-top">' +
      '<button type="button" class="claim-main" onclick="toggleFlagForm(' + c.n + ')" aria-expanded="' + (open ? 'true' : 'false') + '"' + (other ? ' disabled' : '') + '>' +
        '<span class="cnum">' + c.n + '</span><span class="ctext">' + esc(c.text) + '</span></button>' +
      '<button type="button" class="cflag-pill' + (saved ? ' on' : '') + '" onclick="toggleFlagForm(' + c.n + ')"' + ((!saved && other) ? ' disabled' : '') +
        ' aria-label="' + (saved ? 'Edit flag on claim ' + c.n : 'Flag claim ' + c.n) + '">' + ico('flag') + ' ' + (saved ? 'Flagged' : 'Flag') + '</button>' +
    '</div>' +
    (saved && !open ? '<div class="flagline">' + ico('flag') + ' Flagged — ' + esc(state.flag.reasons.join(', ')) + '</div>' : '') +
  '</div>';
  if(open){
    html += '<div class="flagform">' +
      '<div class="ff-title">What’s wrong with claim ' + c.n + '?</div>' +
      '<div class="reason-sub">Pick one or more reasons — extra picks are fine. Best-fit reason = +50 XP.</div>' +
      '<div class="reasonchips">' + REASONS.map(function(r, ri){
        var sel = selected.indexOf(r) > -1;
        return '<button type="button" class="rchip' + (sel ? ' sel' : '') + '" data-reason="' + esc(r) + '" data-ri="' + ri + '" aria-pressed="' + (sel ? 'true' : 'false') + '" onclick="toggleFlagReason(' + ri + ')"><span class="ric">' + ico(REASON_ICONS[ri] || 'dots') + '</span>' + esc(r) + '</button>';
      }).join('') + '</div>' +
      '<div class="ff-actions">' +
        '<button id="flag-save" type="button" class="btn sm primary"' + (selected.length ? '' : ' disabled') + ' onclick="saveFlag(' + c.n + ')">' + ico('flag') + ' Save flag</button>' +
        '<button type="button" class="btn sm ghosty" onclick="cancelFlag()">Cancel</button>' +
      '</div>' +
    '</div>';
  }
  return html;
}
function refreshDraft(freshN){
  var el = $('draft-claims'); if(!el) return;
  var m = ROUNDS[state.missionIdx];
  el.innerHTML = m.claims.map(function(c){ return renderClaim(m, c, c.n === freshN); }).join('');
}
function refreshCoach(){
  var old = $('coach-card');
  var html = coachCardHTML();
  if(old){ if(html) old.outerHTML = html; else old.remove(); }
  else if(html){ var hint = document.querySelector('.draft-hint'); if(hint) hint.insertAdjacentHTML('beforebegin', html); }
  var m = ROUNDS[state.missionIdx];
  document.querySelectorAll('#draft-claims .claim').forEach(function(el, ix){
    var c = m.claims[ix]; if(!c) return;
    var isCoach = !!(state.nudge && state.nudge.type === 'full' && state.nudge.claimN === c.n && !(state.flag && state.flag.n === c.n));
    el.classList.toggle('coach-target', isCoach);
  });
}
function refreshCall(){
  var el = $('call-flags'); if(el) el.innerHTML = flagSummaryHTML();
  var g = $('call-guide'); if(g) g.innerHTML = callGuideHTML();
  var b = $('btn-main');
  if(b){
    b.disabled = !!state.flagDraft;
    b.innerHTML = ico('check') + ' ' + (state.flag ? 'Fix and ship' : 'Ship it');
  }
  var note = $('call-note');
  if(note) note.textContent = state.flagDraft ? 'Pick a reason and click Save flag to continue.' : '';
  refreshCoach();
  persist();
}
function scrollToCoach(){ var el = $('coach-card'); if(el && el.scrollIntoView){ try { el.scrollIntoView({behavior:'smooth', block:'center'}); } catch(e){ el.scrollIntoView(); } } }
function toggleFlagForm(n){
  if(state.flag && state.flag.n !== n) return;
  if(state.flagDraft && state.flagDraft.n === n){ state.flagDraft = null; }
  else { state.flagDraft = {n:n, reasons:(state.flag && state.flag.n === n) ? state.flag.reasons.slice() : []}; }
  refreshDraft(); refreshCall();
}
function toggleFlagReason(ri){
  if(!state.flagDraft) return;
  var r = REASONS[ri]; if(!r) return;
  var ix = state.flagDraft.reasons.indexOf(r);
  if(ix > -1) state.flagDraft.reasons.splice(ix, 1); else state.flagDraft.reasons.push(r);
  // Update only the chip that was clicked — don't re-render the whole claim/flag box.
  var chip = document.querySelector('.flagform .rchip[data-ri="' + ri + '"]');
  if(chip){
    var sel = state.flagDraft.reasons.indexOf(r) > -1;
    chip.classList.toggle('sel', sel);
    chip.setAttribute('aria-pressed', sel ? 'true' : 'false');
  }
  var save = $('flag-save');
  if(save) save.disabled = !state.flagDraft.reasons.length;
  persist();
}
function cancelFlag(){ state.flagDraft = null; refreshDraft(); refreshCall(); }
function saveFlag(n){
  if(!state.flagDraft || !state.flagDraft.reasons.length) return;
  state.flag = {n:n, reasons:state.flagDraft.reasons.slice()};
  state.flagDraft = null;
  sfx('flag');
  refreshDraft(n); refreshCall();
}
function removeFlag(){ state.flag = null; state.flagDraft = null; refreshDraft(); refreshCall(); }
function coachFlag(){
  if(!state.nudge || state.nudge.type !== 'full') return;
  var n = state.nudge.claimN;
  state.flagDraft = {n:n, reasons:[]};
  refreshDraft(); refreshCall();
  var el = document.querySelector('#draft-claims .claim.open');
  if(el && el.scrollIntoView){ try { el.scrollIntoView({behavior:'smooth', block:'center'}); } catch(e){} }
}
function submitCall(){
  if(state.flagDraft) return;
  var i = state.missionIdx, m = ROUNDS[i], lvl = state.level;
  var flag = state.flag;
  if(m.clean){
    finalizeRound(flag ? 'overflag' : 'clean');
    return;
  }
  if(!flag){
    if(lvl === 'expert' || state.nudgeUsed){ finalizeRound('missed'); return; }
    state.nudgeUsed = true;
    state.nudge = lvl === 'beginner' ? {type:'full', claimN:m.errorClaim} : {type:'soft'};
    sfx('fail');
    refreshDraft(); refreshCall(); scrollToCoach();
    return;
  }
  var claim = claimsByN(m.claims)[flag.n];
  if(claim && claim.kind === 'error'){
    finalizeRound(state.nudgeUsed ? 'fixed' : 'caught');
    return;
  }
  if(lvl === 'expert' || (state.nudge && state.nudge.type === 'soft')){
    finalizeRound('missed');
    return;
  }
  // beginner / intermediate first wrong attempt: clear the wrong flag and nudge
  state.flag = null; state.flagDraft = null;
  state.nudgeUsed = true;
  state.nudge = lvl === 'beginner' ? {type:'full', claimN:m.errorClaim} : {type:'soft'};
  sfx('fail');
  refreshDraft(); refreshCall(); scrollToCoach();
}
function finalizeRound(outcome){
  var m = ROUNDS[state.missionIdx];
  var flag = state.flag ? {n:state.flag.n, reasons:state.flag.reasons.slice()} : null;
  var falseAlarm = false;
  if(outcome === 'overflag') falseAlarm = true;
  if(outcome === 'missed' && flag){
    var fc = claimsByN(m.claims)[flag.n];
    if(fc && fc.kind === 'ok') falseAlarm = true;
  }
  var bestHit = !!(flag && m.bestReason && flag.reasons.indexOf(m.bestReason) > -1);
  var extras = flag ? flag.reasons.filter(function(r){ return r !== m.bestReason; }) : [];
  var failed = outcome === 'missed' || outcome === 'overflag';
  // Demo scoring: right claim = 100 XP (50 after a nudge), plus a 50 XP bonus for including the best reason.
  // Clean drafts are worth 150 XP; failed attempts earn nothing and do not count as progress.
  var xp = failed ? 0 : (m.clean ? 150 : (outcome === 'fixed' ? 50 : 100) + (bestHit ? 50 : 0));
  if(!Array.isArray(state.history[m.id])) state.history[m.id] = [];
  state.history[m.id].push({
    outcome: outcome, xp: xp, clean: !!m.clean, falseAlarm: falseAlarm,
    bestReasonHit: bestHit, level: state.level, at: Date.now()
  });
  if(failed){
    // Mistakes earn 0 XP and do not count as progress, unlock the next round, or unlock a Playbook card.
    state.fail = {
      roundId: m.id, done:false, outcome:outcome, xp:0,
      caughtFirst:false, nudged:false, missed: outcome === 'missed',
      clean: !!m.clean, falseAlarm: falseAlarm,
      flag: flag, bestReason: m.bestReason || null, bestReasonHit: bestHit, extras: extras,
      level: state.level, reasonMissed:false
    };
  } else {
    state.fail = null;
    state.progress[m.id] = {
      done:true, outcome:outcome, xp:xp,
      caughtFirst: outcome === 'caught', nudged: outcome === 'fixed', missed: false,
      clean: !!m.clean, falseAlarm: falseAlarm,
      flag: flag, bestReason: m.bestReason || null, bestReasonHit: bestHit, extras: extras,
      level: state.level, reasonMissed: !!(m.bestReason && flag && !bestHit && (outcome === 'caught' || outcome === 'fixed'))
    };
    state.playbook[m.card.id] = true;
  }
  state.flag = null; state.flagDraft = null; state.nudge = null; state.nudgeUsed = false;
  state.tour = null; state.overlay = null;
  state.screen = 'debrief';
  render(); window.scrollTo(0,0);
  var good = !failed;
  setTimeout(function(){ sfx('stamp'); }, 200);
  setTimeout(function(){ sfx(good ? 'success' : 'fail'); }, 280);
  if(good) setTimeout(fireConfetti, 240);
}

/* ---------- content results ---------- */
function outcomeLabel(p){
  if(!p) return '';
  if(p.clean) return p.falseAlarm ? 'Clean draft · over-flagged' : 'Clean draft · calibrated';
  if(p.outcome === 'caught') return 'Caught first try';
  if(p.outcome === 'fixed') return 'Fixed after a nudge';
  return 'Missed';
}
function responseCritique(p, m){
  if(p.outcome === 'caught'){
    return '<b>Caught!</b> You flagged ' + esc(m.errorShort) + ' and shipped the fix.';
  }
  if(p.outcome === 'fixed'){
    return '<b>Fixed after a nudge.</b> You flagged ' + esc(m.errorShort) + ' and shipped the fix.';
  }
  if(p.outcome === 'missed'){
    return '<b>Missed this one.</b> The draft went out without catching ' + esc(m.errorShort) + '. Here’s how to spot it next time.';
  }
  if(p.outcome === 'overflag'){
    return '<b>Over-flagged.</b> This draft was actually clean — flagging good work is a false alarm.';
  }
  return '<b>Clean draft.</b> Nothing was wrong — you shipped it as-is. That’s calibrated trust.';
}
function reasonCardHTML(p, m){
  if(m.clean){
    if(p.outcome === 'overflag'){
      return '<div class="reasoncard warn"><div class="rc-head">' + ico('alert') + ' <b>Over-flagged</b></div>' +
        '<p>This draft had no mistakes. You flagged claim ' + p.flag.n + ' as <b>' + esc(p.flag.reasons.join(', ')) + '</b> — that’s a false alarm.</p>' +
        '<p class="rc-sub">The best call was <b>Ship it</b>. Catching real errors <em>and</em> letting good work through is calibrated trust.</p></div>';
    }
    return '<div class="reasoncard ok"><div class="rc-head">' + ico('check') + ' <b>Clean draft — right call</b></div>' +
      '<p>You shipped a draft with no mistakes instead of inventing a problem. That’s calibrated trust.</p></div>';
  }
  if(p.outcome === 'caught' || p.outcome === 'fixed'){
    var picked = esc(p.flag.reasons.join(', '));
    var best = esc(m.bestReason);
    var main = p.bestReasonHit
      ? '<p><b>Best reason:</b> ' + best + ' — right on target.</p>'
      : '<p><b>Right claim — caught!</b> You picked ' + picked + ', which wasn’t the best fit — but the claim still counts as caught and your progress is kept. <b>Best reason:</b> ' + best + '.</p>';
    var extrasHtml = (p.bestReasonHit && p.extras.length)
      ? '<p class="rc-sub">Also picked: ' + esc(p.extras.join(', ')) + '. Extra reasons are fine — they aren’t counted wrong.</p>'
      : (!p.bestReasonHit ? '<p class="rc-sub">Extra reasons are fine — only the best fit earns the bonus.</p>' : '');
    var claimBase = p.outcome === 'fixed' ? 50 : 100;
    var reasonBonus = p.bestReasonHit ? 50 : 0;
    var xpLine = '<p class="rc-sub rc-xp"><b>Scoring:</b> +' + claimBase + ' XP for the right claim' + (p.outcome === 'fixed' ? ' (after a nudge)' : '') +
      ' + ' + reasonBonus + ' of 50 for the best reason. ' +
      (p.bestReasonHit ? 'Full reason bonus earned.' : 'The wrong reason costs the 50-point bonus, not the catch.') + '</p>';
    var fixedLine = m.fixLine ? '<div class="fixedline">' + ico('spark') + ' <span><b>Your assistant fixed it:</b> ' + esc(m.fixLine) + '</span></div>' : '';
    return '<div class="reasoncard ok"><div class="rc-head">' + ico('check') + ' <b>You flagged claim ' + p.flag.n + ' — the planted mistake.</b></div>' + main + extrasHtml + xpLine + fixedLine + '</div>';
  }
  var bestMissed = esc(m.bestReason);
  var whatYouDid = p.flag
    ? 'You flagged claim ' + p.flag.n + ' with <b>' + esc(p.flag.reasons.join(', ')) + '</b> — that claim wasn’t the planted mistake.'
    : 'You shipped without flagging a claim.';
  return '<div class="reasoncard warn"><div class="rc-head">' + ico('alert') + ' <b>Missed this one</b></div>' +
    '<p>' + whatYouDid + '</p>' +
    '<p><b>Best reason:</b> ' + bestMissed + '. Read the debrief below to see how to spot it next time.</p></div>';
}
function catchCardHTML(p, m){
  if(m.clean){
    return '<div class="catchcard ' + (p.outcome === 'overflag' ? 'miss' : 'hit') + ' clean">' +
      '<div class="cc-top"><span class="pill">' + ico('seal') + ' Clean draft</span><span class="cct">0 planted errors · all claims solid</span></div>' +
      '<p class="cc-quote">' + (p.outcome === 'overflag'
        ? 'Nothing was wrong here. Every claim held up — the test was whether you would invent a problem.'
        : 'Nothing was wrong here. Every claim held up, and you didn’t invent a problem.') + '</p>' +
      '<div class="cc-row"><span class="cc-lbl">The right call</span><span class="cc-move">' + ico('seal') + ' Ship it</span></div>' +
    '</div>';
  }
  var ec = null;
  m.claims.forEach(function(c){ if(c.n === m.errorClaim) ec = c; });
  var top = p.outcome === 'missed'
    ? '<span class="pill">' + ico('alert') + ' The mistake</span>'
    : '<span class="pill">' + ico('check') + ' The catch</span>';
  return '<div class="catchcard ' + (p.outcome === 'missed' ? 'miss' : 'hit') + '">' +
    '<div class="cc-top">' + top + '<span class="cct">Claim ' + m.errorClaim + ' · ' + esc(m.errorType) + '</span></div>' +
    '<div class="cc-fict">' + ico('file') + ' Planted mistake — fiction inside the draft, not a real source</div>' +
    '<p class="cc-quote">“' + esc(ec.text) + '”</p>' +
    '<div class="cc-row"><span class="cc-lbl">Best reason</span><span class="cc-move">' + ico('flag') + ' ' + esc(m.bestReason) + '</span></div>' +
    '<div class="rulebox"><b>' + esc(m.card.title) + '</b><span>' + esc(m.card.sub) + '</span></div>' +
  '</div>';
}
function claimReview(c, p, m){
  var flagged = !!(p.flag && p.flag.n === c.n);
  var reasons = flagged ? p.flag.reasons.join(', ') : '';
  if(c.kind === 'error'){
    if(flagged) return {cls:'ok', icon:'flag', title:'Flagged — that’s the planted mistake', sub:esc(m.errorType) + ' · ' + esc(reasons)};
    return {cls:'warn', icon:'alert', title:'Missed — this was the planted mistake', sub:esc(m.errorType) + ' · best reason: ' + esc(m.bestReason)};
  }
  if(c.kind === 'ok'){
    if(flagged) return {cls:'bad', icon:'alert', title:'False alarm — this claim was fine', sub:'Flagged as “' + esc(reasons) + '” — false alarm'};
    return {cls:'good', icon:'check', title:'Correctly left alone', sub:'Solid claim'};
  }
  if(flagged) return {cls:'spinflag', icon:'flag', title:'Flagged — fair concern', sub:'Opinion / spin — fair to question, not the planted mistake · ' + esc(reasons)};
  return {cls:'neutral', icon:'', title:'Opinion / spin — fair to leave unflagged', sub:'Not the planted mistake'};
}
function retryBarHTML(m){
  return '<div class="nextbar retrybar">' +
    '<div class="nb-tx"><span class="kicker">No progress yet</span><b>Review the feedback below, then retry this round</b></div>' +
    '<div class="nb-btns"><button class="btn outline" onclick="go(\'dashboard\')">Rounds</button></div></div>';
}
function retryCardHTML(){
  return '<div class="card retry-card" id="retry-card">' +
    '<div class="card-eyebrow"><span>' + ico('refresh') + '</span> TRY THIS ROUND AGAIN</div>' +
    '<p class="retry-copy">You earned 0 XP and no progress on that attempt. Read what went wrong above, then confirm you understand the mistake to try again. Fixing it on retry will show up as “Fixed after feedback” in your accuracy stats.</p>' +
    '<label class="ack-row"><input type="checkbox" id="ack-mistake" onchange="toggleRetryAck()"> <span>I read the feedback and understand what went wrong.</span></label>' +
    '<button class="btn primary wide" id="retry-btn" type="button" onclick="retryRound()" disabled>' + ico('refresh') + ' Try this round again</button>' +
  '</div>';
}
function toggleRetryAck(){
  var c = $('ack-mistake'), b = $('retry-btn');
  if(b) b.disabled = !(c && c.checked);
}
function retryRound(){
  var m = ROUNDS[state.missionIdx]; if(!m) return;
  state.fail = null; state.flag = null; state.flagDraft = null; state.nudge = null; state.nudgeUsed = false;
  state.overlay = null; state.tour = null; state.screen = 'mission';
  render(); window.scrollTo(0,0);
}
function nextActionHTML(m){
  var nm = nextRoundOf(m);
  if(nm){
    var idx = ROUNDS.indexOf(nm), slot = roundSlot(nm) + 1;
    return '<div class="nextbar">' +
      '<div class="nb-tx"><span class="kicker">Up next</span><b>Round 0' + slot + ' · ' + esc(nm.title) + '</b></div>' +
      '<div class="nb-btns"><button class="btn primary" onclick="openMission(' + idx + ')">Next round ' + ico('play') + '</button>' +
      '<button class="btn outline" onclick="go(\'dashboard\')">Rounds</button></div></div>';
  }
  var tms = trackMissions(trackIndexById(m.track));
  var trackDone = tms.every(function(r){ return state.progress[r.id]; });
  if(trackDone){
    var doneAll = ROUNDS.every(function(r){ return state.progress[r.id]; });
    return '<div class="nextbar">' +
      '<div class="nb-tx"><span class="kicker">Track complete</span><b>' + esc(TRACKS[trackIndexById(m.track)].name) + ' finished</b></div>' +
      '<div class="nb-btns">' + (doneAll
        ? '<button class="btn primary" onclick="go(\'report\')">See Report Card ' + ico('idcard') + '</button>'
        : '<button class="btn primary" onclick="go(\'choose\')">Try another track ' + ico('play') + '</button>') +
        '<button class="btn outline" onclick="go(\'dashboard\')">Rounds</button></div></div>';
  }
  return '';
}

/* ---------- views ---------- */
function viewLanding(){
  var cta = ico('play') + (state.onboarded ? ' Continue' : ' Start');
  return '' +
  '<section class="hero hero-center">' +
    '<div class="hero-copy stagger">' +
      '<div class="hero-eyebrow"><span class="dot"></span> SI supervision game</div>' +
      '<h1>Can you <span class="hl">catch</span> your SI assistant’s <span class="hl2">mistake</span>?</h1>' +
      '<p class="hero-sub">Super Intelligence (SI) — formerly known as AI — is built into chatbots, search, writing tools, tutors, and many other everyday technologies. It sounds confident even when it’s wrong. Read the situation and draft, flag a claim that looks off, and decide what ships.</p>' +
      '<div class="hero-cta">' +
        '<button class="btn primary xl hero-start" onclick="startFlow()">' + cta + '</button>' +
        '<button class="btn hero-how" onclick="openOverlay(\'how\')">How to play</button>' +
      '</div>' +
      '<div class="hero-meta"><span>' + ico('bolt') + ' No sign-up</span><span>' + ico('clock') + ' 2-min intro</span><span>' + ico('compass') + ' 3 levels</span><span>' + ico('file') + ' 3 tracks · 12 rounds</span><span>' + ico('cards') + ' 12 Playbook cards</span></div>' +
    '</div>' +
    '<div class="hero-art" aria-hidden="true">' +
      '<div class="float-tag ft1" style="--fd:5.2s;--fdel:.1s">' + ico('search') + ' “Where is that from?”</div>' +
      '<div class="float-tag ft2" style="--fd:6.1s;--fdel:.9s">' + ico('flag') + ' “That looks off.”</div>' +
      '<div class="float-tag ft3" style="--fd:4.4s;--fdel:1.6s">+150 XP</div>' +
      '<div class="art-stage">' +
        '<div class="art-card back"></div>' +
        '<div class="art-card front">' +
          '<div class="art-head"><span class="avatar art-av">' + ico('newspaper') + '</span><div><b>SI assistant</b><small>School newspaper brief</small></div><span class="art-flag">' + ico('flag') + '</span></div>' +
          '<div class="art-claim wrong">A 2024 Stanford study of 40 districts found that four-day schedules raised math scores by 12% and cut costs by 8%…</div>' +
          '<div class="art-claim small">Savings usually come from transportation, food service, and custodial costs.</div>' +
          '<div class="art-stamp">CAUGHT!</div>' +
        '</div>' +
      '</div>' +
      '<div class="hero-mascot">' +
        '<div class="hm-bubble"><b>I’m Checky!</b> Let’s check it together.</div>' +
        '<div class="hm-fig mascot-bob">' + mascot('happy') + '</div>' +
      '</div>' +
    '</div>' +
  '</section>' +

  '<section class="section">' +
    '<div class="sec-head reveal"><div class="kicker">The loop</div><h2>How a round plays</h2></div>' +
    '<div class="loopgrid stagger reveal">' +
      '<div class="loopcard"><span class="lnum">1</span><span class="lic">' + ico('file') + '</span><h3>Read the situation and draft</h3><p>Start with the situation, then check your assistant’s confident draft. It may have one mistake — or none.</p></div>' +
      '<div class="loopcard"><span class="lnum">2</span><span class="lic">' + ico('flag') + '</span><h3>Flag a claim</h3><p>Tap the claim that looks wrong. Include the best reason for a +50 XP bonus — extra picks are fine.</p></div>' +
      '<div class="loopcard"><span class="lnum">3</span><span class="lic">' + ico('target') + '</span><h3>Fix and ship</h3><p>Your assistant fixes it. Get a debrief, earn XP, and unlock the next round.</p></div>' +
    '</div>' +
  '</section>' +

  '<section class="section">' +
    '<div class="sec-head reveal"><div class="kicker">Pick your track</div><h2>Three tracks. Four rounds each.</h2></div>' +
    '<div class="trackg stagger reveal">' +
      TRACKS.map(function(t, ti){
        var tms = trackMissions(ti);
        return '<article class="trackcard" style="' + themeStyle(t) + '">' +
          '<div class="track-top"><span class="avatar lg">' + ico(t.icon) + '</span><span class="lvl">' + esc(t.who) + '</span></div>' +
          '<h3>' + esc(t.name) + '</h3><p class="track-role">' + esc(t.audience) + ' · 4 rounds</p>' +
          '<div class="track-rows">' + tms.map(function(m){
            return '<div class="trow"><span class="tr-ic">' + ico(m.persona.icon) + '</span><div><b>' + esc(m.persona.label) + '</b><small>SI assistant</small></div></div>';
          }).join('') + '</div>' +
        '</article>';
      }).join('') +
    '</div>' +
  '</section>' +

  '<section class="section">' +
    '<div class="sec-head reveal why-head"><div class="kicker">Why this exists</div><h2>Detectors ask who wrote it. We ask who checked it.</h2>' +
      '<p class="sec-sub">CrossCheck is built to make SI supervision practiceable — for students, workers, and anyone making everyday decisions with SI. The goal isn’t blind trust or blanket fear: check the work, catch the mistakes, and still trust what checks out. Click any finding to see the source behind it.</p>' +
      '<div class="sec-actions"><button class="btn sm outline" onclick="openOverlay(\'why\')">' + ico('compass') + ' Why CrossCheck — purpose &amp; sources</button></div>' +
    '</div>' +
    '<div class="statsg stagger reveal">' +
      PURPOSE.map(function(s){
        return '<a class="statg statlink" href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer" onclick="event.preventDefault();openExternal(\'' + esc(s.id) + '\')" aria-label="Read the source for ' + esc(s.num) + ' — opens external site warning">' +
          '<div class="num">' + esc(s.num) + '</div><p>' + esc(s.body) + '</p>' +
          '<div class="src">' + esc(s.source) + '</div>' +
          '<span class="stat-cta">' + ico('ext') + ' View source</span></a>';
      }).join('') +
    '</div>' +
  '</section>' +

  '<footer class="foot">' +
    '<span><button class="linkbtn" onclick="openOverlay(\'why\')">Why CrossCheck</button> · <button class="linkbtn" onclick="openOverlay(\'privacy\')">Privacy</button> · <button class="linkbtn" onclick="openOverlay(\'how\')">About this prototype</button> · <a class="linkbtn" href="' + esc(SOURCE_LINK.url) + '" target="_blank" rel="noopener noreferrer" onclick="event.preventDefault();openExternal(\'' + SOURCE_LINK.id + '\')">Source Code - GitHub</a> · <a class="linkbtn" href="' + esc(YOUTUBE_LINK.url) + '" target="_blank" rel="noopener noreferrer" onclick="event.preventDefault();openExternal(\'' + YOUTUBE_LINK.id + '\')">CrossCheck - YouTube</a></span>' +
    '<p class="foot-disclaimer">Educational simulation only. All drafts, studies, statistics, names, and scenarios inside the rounds are made up for practice — not real facts, sources, or advice.</p>' +
  '</footer>';
}

function viewLevel(){
  var fromTop = state.onboarded && state.levelFrom && state.levelFrom !== 'level';
  return '<section class="choose level-screen" style="' + themeStyle(LEVELS[0]) + '">' +
    '<div class="choose-head">' +
      (fromTop ? '<button class="linkbtn dark" style="margin-bottom:10px" onclick="closeLevel()">← Back</button>' : '') +
      '<div class="choose-mascot">' + mascot('happy', true) + '</div>' +
      '<span class="kicker">First, pick your level</span>' +
      '<h1>How much do you know about SI?</h1>' +
      '<p>Pick a level — it changes how much help you get, not the rounds. You’ll play the same 12 rounds either way. Your progress is saved, so changing level won’t erase anything.</p>' +
    '</div>' +
    '<div class="levelgrid stagger">' +
      LEVELS.map(function(l){
        return '<button type="button" class="levelcard' + (state.level === l.id ? ' on' : '') + '" style="' + themeStyle(l) + '" onclick="pickLevel(\'' + l.id + '\')">' +
          '<span class="lv-top"><span class="lv-ic">' + ico(l.icon) + '</span><span class="lv-tag">' + esc(l.tagline) + '</span></span>' +
          '<h3>' + esc(l.name) + '</h3>' +
          '<p>' + esc(l.desc) + '</p>' +
          '<span class="lv-help">' + ico('check') + ' ' + esc(l.help) + '</span>' +
        '</button>';
      }).join('') +
    '</div>' +
    '<p class="fineprint" style="text-align:center;margin-top:14px">Not sure? <button class="linkbtn" onclick="pickLevel(\'beginner\')">Start with Beginner</button> — you can change levels later.</p>' +
  '</section>';
}
function closeLevel(){
  var from = state.levelFrom;
  state.levelFrom = null; state.screen = (from && LEVEL_RETURN_SCREENS.indexOf(from) > -1) ? from : 'landing';
  render(); window.scrollTo(0,0);
}

function viewOnboarding(){
  var i = state.obStep, s = TRAIN_STEPS[i], total = TRAIN_STEPS.length;
  var pct = Math.round((i + 1) / total * 100);
  var prevPct = state._prevPct == null ? 0 : state._prevPct;
  var dirCls = state.obDir < 0 ? 'in-back' : 'in-fwd';
  var last = i === total - 1;
  var nextLabel = last ? ico('play') + ' Choose your track →' : 'Next →';
  return '<section class="training">' +
    '<div class="train-card">' +
      '<div class="train-top">' +
        '<button class="tback ' + (i === 0 ? 'hidden' : '') + '" onclick="obBack()" aria-label="Back"' + (i === 0 ? ' tabindex="-1"' : '') + '>←</button>' +
        '<div class="train-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><i style="--from:' + prevPct + '%;--w:' + pct + '%"></i></div>' +
        '<span class="tcount">' + (i + 1) + ' / ' + total + '</span>' +
      '</div>' +
      '<div class="ob-stage ' + dirCls + '">' +
        '<div class="ob-artwrap">' + s.art + '<div class="ob-mascot">' + mascot(s.mood || 'ready', true) + '</div></div>' +
        '<span class="part-pill">' + esc(s.part) + '</span>' +
        '<h2>' + esc(s.title) + '</h2>' +
        '<p class="train-sub">' + esc(s.text) + '</p>' +
        (s.boxes ? '<div class="train-boxes">' + s.boxes.map(function(b){ return '<div class="tbox ' + b.kind + '"><span class="tic">' + ico(b.icon) + '</span><span>' + esc(b.text) + '</span></div>'; }).join('') + '</div>' : '') +
        (s.goal ? '<p class="train-goal">' + ico('target') + ' ' + esc(s.goal) + '</p>' : '') +
        (s.foot ? '<p class="train-foot">' + esc(s.foot) + '</p>' : '') +
      '</div>' +
      '<div class="train-actions">' +
        '<button type="button" class="linkbtn dark skip-intro" onclick="finishIntro()">Skip intro</button>' +
        '<div class="spacer"></div>' +
        '<button class="btn primary train-next" onclick="obNext()">' + nextLabel + '</button>' +
      '</div>' +
    '</div>' +
  '</section>';
}

function viewChoose(){
  return '<section class="choose">' +
    '<div class="choose-head">' +
      '<div class="choose-mascot">' + mascot('happy', true) + '</div>' +
      '<span class="kicker">Pick your track</span>' +
      '<h1>What should your SI assistant help with?</h1>' +
      '<p>Pick a track. Each has 4 rounds with at most one hidden mistake — some drafts are clean.</p>' +
    '</div>' +
    '<div class="choosegrid stagger">' +
      TRACKS.map(function(t, ti){
        return '<button type="button" class="choosecard" style="' + themeStyle(t) + '" onclick="pickTrack(' + ti + ')">' +
          '<span class="cc-av">' + ico(t.icon) + '</span>' +
          '<span class="cc-who">' + esc(t.who) + '</span>' +
          '<h3>' + esc(t.name) + '</h3>' +
          '<p>' + esc(t.desc) + '</p>' +
          '<span class="cc-meta">' + ico('file') + ' 4 rounds · 4 drafts</span>' +
        '</button>';
      }).join('') +
    '</div>' +
    '<p class="fineprint" style="text-align:center;margin-top:14px">You can switch tracks later from the rounds screen.</p>' +
  '</section>';
}

function viewDashboard(){
  var doneCount = Object.keys(state.progress).length;
  var r = computeReport();
  var pw = Object.keys(state.playbook).filter(function(k){ return CARDS.some(function(c){ return c.id === k; }); }).length;
  var xp = totalXp(), rank = rankFor(xp, doneCount), pct = xpPct(xp);
  var ti = (typeof state.trackIdx === 'number' && TRACKS[state.trackIdx]) ? state.trackIdx : 0;
  var track = TRACKS[ti], tms = trackMissions(ti), lvl = levelObj();
  var firstSlot = -1;
  tms.forEach(function(m, slot){ if(!state.progress[m.id] && firstSlot < 0) firstSlot = slot; });
  var dots = tms.map(function(m, slot){
    var p = state.progress[m.id];
    return '<i class="rpd' + (p ? ' done' : (slot === firstSlot ? ' on' : '')) + '"></i>';
  }).join('');
  var allDone = tms.every(function(m){ return state.progress[m.id]; });
  var nextM = firstSlot > -1 ? tms[firstSlot] : null;
  var nextIdx = nextM ? ROUNDS.indexOf(nextM) : -1;
  var cardsHtml = tms.map(function(m, slot){
    var idx = ROUNDS.indexOf(m), p = state.progress[m.id];
    var stateCls = p ? 'done' : (slot === firstSlot ? 'ready' : 'locked');
    var head = '<div class="rc-top"><span class="pill" style="background:var(--a-soft);color:var(--a-ink)">ROUND 0' + (slot + 1) + '</span>' +
      (p ? '<span class="lc-status done">' + ico('check') + ' ' + esc(outcomeLabel(p)) + '</span>'
         : (slot === firstSlot ? '<span class="lc-status ready">● Up next</span>' : '<span class="lc-status locked">' + ico('lock') + ' Locked</span>')) + '</div>';
    if(p){
      return '<article class="rcard done" style="' + themeStyle(m) + '">' + head +
        '<div class="rc-body"><h3>' + esc(m.title) + '</h3>' +
        '<p class="rc-blurb">' + esc(m.blurb) + '</p>' +
        '<div class="lc-meta"><span class="chip">' + ico('star') + ' ' + p.xp + ' XP</span><span class="chip">' + ico('compass') + ' ' + esc(capitalize(p.level || 'beginner')) + '</span></div></div>' +
        '<button class="btn outline sm rc-btn" onclick="openMission(' + idx + ')">' + ico('refresh') + ' Replay</button>' +
      '</article>';
    }
    if(slot === firstSlot){
      return '<article class="rcard ready" style="' + themeStyle(m) + '">' + head +
        '<div class="rc-persona"><span class="avatar">' + ico(m.persona.icon) + '</span><div><b>SI assistant</b><small>' + esc(m.persona.label) + '</small></div></div>' +
        '<h3>' + esc(m.title) + '</h3>' +
        '<p class="rc-blurb">' + esc(m.blurb) + '</p>' +
        '<div class="lc-meta"><span class="chip">' + esc(m.subject) + '</span><span class="chip">' + ico('clock') + ' ' + esc(m.time) + '</span><span class="chip warn">At most 1 mistake</span></div>' +
        '<button class="btn primary wide" onclick="startRound(' + idx + ')">' + ico('play') + ' Start round ' + (slot + 1) + '</button>' +
      '</article>';
    }
    return '<article class="rcard locked" style="' + themeStyle(m) + '">' + head +
      '<div class="rc-lock">' + ico('lock') + '</div>' +
      '<h3>' + esc(m.title) + '</h3>' +
      '<p class="rc-blurb">Finish Round 0' + slot + ' to unlock this round.</p>' +
    '</article>';
  }).join('');
  return '<section class="dash">' +
    '<div class="dash-head">' +
      '<div class="player-id">' +
        '<span class="avatar xl brandav">' + mascot('happy', true) + '</span>' +
        '<div class="player-info">' +
          '<span class="pill darkpill">' + esc(lvl.name) + ' · ' + esc(track.name) + '</span>' +
          '<h1>Your rounds</h1>' +
          '<div class="xpwrap"><div class="xpbar"><i style="--w:' + pct + '%"></i></div><span class="xpnum">' + xp + ' / ' + MAX_XP + ' XP · ' + rank + '</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="player-stats">' +
        '<div class="pstat"><b>' + doneCount + '<span>/' + ROUNDS.length + '</span></b><small>CLEARED</small></div>' +
        '<div class="pstat"><b>' + r.firstTryCaught + '<span>/' + r.errorRounds + '</span></b><small>FIRST-TRY CATCH</small></div>' +
        '<div class="pstat"><b>' + r.improved + '</b><small>FIXED AFTER FEEDBACK</small></div>' +
        '<div class="pstat"><b>' + r.falseAlarms + '</b><small>FALSE ALARMS</small></div>' +
      '</div>' +
    '</div>' +
    (nextM ? '<div class="dash-next">' +
      '<div class="dn-tx"><span class="kicker">Up next · Round 0' + (firstSlot + 1) + '</span><b>' + esc(nextM.title) + '</b></div>' +
      '<button class="btn primary" onclick="startRound(' + nextIdx + ')">' + ico('play') + ' Start round</button>' +
    '</div>' : '') +
    '<div class="tracktabs" role="tablist" aria-label="Tracks">' +
      TRACKS.map(function(t, k){
        var tp = { done:trackMissions(k).filter(function(m){ return state.progress[m.id]; }).length, total:trackMissions(k).length };
        return '<button type="button" class="tracktab' + (k === ti ? ' on' : '') + '" role="tab" aria-selected="' + (k === ti) + '" style="' + themeStyle(t) + '" onclick="setTrack(' + k + ')">' +
          '<span class="tt-ic">' + ico(t.icon) + '</span><span class="tt-tx"><b>' + esc(t.short) + '</b><small>' + tp.done + '/' + tp.total + ' done</small></span></button>';
      }).join('') +
    '</div>' +
    '<p class="trackdesc">' + esc(track.audience) + ' · ' + esc(track.desc) + '<span class="roundprog" aria-label="Round progress">' + dots + '</span></p>' +
    (allDone ? '<div class="round-done-card"><span class="avatar xl brandav">' + ico('seal') + '</span><h3>Track complete</h3><p>You finished all 4 rounds in ' + esc(track.name) + '. Try another track or check your accuracy report card.</p><button class="btn primary" onclick="go(\'report\')">' + ico('idcard') + ' My accuracy &amp; report card</button></div>' : '') +
    '<div class="roundgrid">' + cardsHtml + '</div>' +
    '<div class="skill-panel">' +
      '<div class="sp-tx"><span class="kicker">Your supervision accuracy</span>' +
        '<b class="sp-title">' + esc(accuracyHeadline(r)) + '</b>' +
        '<p class="sp-sub">' + esc(accuracyNote(r)) + '</p></div>' +
      '<button class="btn primary" onclick="go(\'report\')">' + ico('idcard') + ' My accuracy &amp; report card →</button>' +
    '</div>' +
    '<div class="dash-actions">' +
      '<button class="btn outline" onclick="openOverlay(\'playbook\')">' + ico('cards') + ' Open Playbook (' + pw + '/' + CARDS.length + ')</button>' +
      '<button class="btn outline" onclick="go(\'report\')">' + ico('idcard') + ' My accuracy &amp; report card</button>' +
      '<button class="btn outline" onclick="openLevel(\'dashboard\')">' + ico('compass') + ' Change level</button>' +
    '</div>' +
  '</section>';
}
function capitalize(s){ s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }

function viewMission(){
  var i = state.missionIdx, m = ROUNDS[i], lvl = levelObj();
  var showTip = lvl.id !== 'expert';
  var claims = m.claims;
  return '<section class="mission" style="' + themeStyle(m) + '">' +
    '<div class="hud">' +
      '<button class="btn outline sm" onclick="go(\'dashboard\')">← Rounds</button>' +
      '<button class="btn outline sm" onclick="startTour()" title="Show me how this screen works">' + ico('compass') + ' Guide</button>' +
      '<div class="hud-mid"><h2>' + esc(m.title) + '</h2><div class="hud-tags"><span class="pill">ROUND 0' + (roundSlot(m) + 1) + '</span><span class="pill lvl-pill">' + esc(lvl.name) + '</span></div></div>' +
    '</div>' +
    (m.disclaimer ? '<div class="mission-disclaimer">' + ico('shield') + '<span><b>Note:</b> ' + esc(m.disclaimer) + '</span></div>' : '') +
    '<div class="mgrid2">' +
      '<div class="mcol-left">' +
        '<div class="card brief-card">' +
          '<div class="card-head-row"><div class="card-eyebrow"><span>' + ico('clipboard') + '</span> SITUATION</div></div>' +
          '<p>' + esc(m.brief) + '</p>' +
        '</div>' +
        '<div class="card draft-card">' +
          '<div class="draft-head">' +
            '<div class="dhead-l"><span class="avatar">' + ico(m.persona.icon) + '</span><div><b>SI assistant</b><small>' + esc(m.persona.label) + '</small></div></div>' +
          '</div>' +
          (showTip ? '<div class="trainnote"><span>' + ico('bulb') + '</span><span><b>Tip:</b> ' + esc(m.tip) + '</span></div>' : '') +
          coachCardHTML() +
          '<div class="draft-hint"><span>' + ico('flag') + ' Read the situation, then tap a claim that looks wrong</span><span title="Some drafts have zero mistakes.">At most 1 mistake · 1 flag</span></div>' +
          '<div id="draft-claims">' + claims.map(function(c){ return renderClaim(m, c, false); }).join('') + '</div>' +
          (m.sources && m.sources.length ? '<div class="sources"><div class="src-head">' + ico('file') + ' Sources listed in this draft</div><ul>' + m.sources.map(function(src){ return '<li>' + esc(src) + '</li>'; }).join('') + '</ul></div>' : '') +
        '</div>' +
      '</div>' +
      '<aside class="side">' +
        '<div class="card call-card" id="call-card">' +
          '<div class="card-head-row"><div class="card-eyebrow"><span>' + ico('target') + '</span> YOUR CALL</div></div>' +
          '<div class="call-guide" id="call-guide">' + callGuideHTML() + '</div>' +
          '<div class="flagsummary" id="call-flags">' + flagSummaryHTML() + '</div>' +
          '<div class="call-btns"><button id="btn-main" type="button" class="btn ship-btn wide" onclick="submitCall()">' + ico('check') + ' ' + (state.flag ? 'Fix and ship' : 'Ship it') + '</button></div>' +
          '<p class="fineprint call-note" id="call-note">' + (state.flagDraft ? 'Pick a reason and click Save flag to continue.' : '') + '</p>' +
        '</div>' +
      '</aside>' +
    '</div>' +
  '</section>';
}

function viewDebrief(){
  var m = ROUNDS[state.missionIdx];
  var failedAttempt = !!(state.fail && state.fail.roundId === m.id);
  var p = failedAttempt ? state.fail : state.progress[m.id];
  if(!p) p = { outcome: (m.clean ? 'overflag' : 'missed'), xp:0, clean:!!m.clean, falseAlarm:false, flag:null, bestReason:null, bestReasonHit:false, extras:[], level:state.level };
  var isClean = !!m.clean;
  var failed = failedAttempt && (p.outcome === 'missed' || p.outcome === 'overflag');
  var pos = ['caught','fixed','clean'].indexOf(p.outcome) > -1;
  var e = isClean ? m.cleanCopy : m.hiddenError;
  var reviewRows = m.claims.map(function(c){
    var r = claimReview(c, p, m);
    var txt = c.text.length > 96 ? c.text.slice(0, 93) + '…' : c.text;
    return '<div class="revrow ' + r.cls + '"><span class="ric">' + (r.icon ? ico(r.icon) : '—') + '</span><div class="rtx"><b>' + r.title + '</b><span>Claim ' + c.n + ' · ' + esc(txt) + ' — ' + r.sub + '</span></div></div>';
  }).join('');
  var stampText = p.outcome === 'caught' ? 'CAUGHT' : p.outcome === 'fixed' ? 'FIXED' : p.outcome === 'missed' ? 'MISSED' : p.outcome === 'overflag' ? 'OVER-FLAGGED' : 'CLEAN';
  var stampCls = p.outcome === 'caught' ? 'caught' : p.outcome === 'fixed' ? 'fixed' : (p.outcome === 'missed' || p.outcome === 'overflag') ? 'missed' : 'caught';
  var pillCls = pos ? 'good' : 'warn';
  var pillText = p.outcome === 'caught' ? '✓ Caught · planted mistake'
    : p.outcome === 'fixed' ? '✓ Fixed after a nudge · planted mistake'
    : p.outcome === 'missed' ? '✕ Missed · planted mistake'
    : p.outcome === 'overflag' ? '✕ Clean draft · over-flagged'
    : '✓ Clean draft · calibrated';
  var nextHtml = failed ? retryBarHTML(m) : nextActionHTML(m);
  var nm = failed ? null : nextRoundOf(m);
  var lvl = LEVELS.filter(function(l){ return l.id === p.level; })[0] || levelObj();
  var accuracyR = computeReport();
  return '<section class="debrief" style="' + themeStyle(m) + '">' +
    '<div class="hud">' +
      '<button class="btn outline sm" onclick="go(\'dashboard\')">← Rounds</button>' +
      '<div class="hud-mid"><div class="hud-tags"><span class="pill">DEBRIEF · ROUND 0' + (roundSlot(m) + 1) + '</span></div><h2>' + esc(m.title) + '</h2></div>' +
    '</div>' +
    '<div class="result ' + (pos ? 'win' : 'miss') + '">' +
      '<div class="res-icon mascot-res">' + mascot(pos ? 'happy' : 'curious') + '</div>' +
      '<div class="res-txt">' + responseCritique(p, m) + (failed ? '<span class="retry-inline">No XP or progress was recorded. Read the explanation below, then try this round again.</span>' : '') + '</div>' +
      (failed ? '<div class="xp-badge zero-xp">0 XP</div>' : '<div class="xp-badge" data-xp="' + p.xp + '">+' + p.xp + ' XP</div>') +
    '</div>' +
    nextHtml +
    '<div class="reschips stagger">' +
      '<span class="reschip">' + ico(pos ? 'check' : 'alert') + ' Outcome <b>' + esc(outcomeLabel(p)) + '</b></span>' +
      (failed ? '<span class="reschip">' + ico('lock') + ' Progress <b>None yet</b></span>' : '') +
      '<span class="reschip">' + ico('alert') + ' False alarms <b>' + (p.falseAlarm ? 1 : 0) + '</b></span>' +
      '<span class="reschip">' + ico('compass') + ' Level <b>' + esc(lvl.name) + '</b></span>' +
    '</div>' +
    progressStripHTML(accuracyR) +
    '<div class="dgrid stagger">' +
      '<div>' +
        reasonCardHTML(p, m) +
        catchCardHTML(p, m) +
        '<div class="card reviewcard">' +
          '<div class="card-eyebrow"><span>' + ico('listcheck') + '</span> YOUR REVIEW, CLAIM BY CLAIM</div>' +
          '<div class="revlist">' + reviewRows + '</div>' +
        '</div>' +
        '<div class="card debrief-card">' +
          '<div class="card-eyebrow"><span class="pill state-pill ' + pillCls + '">' + pillText + '</span></div>' +
          '<span class="err-stamp ' + stampCls + '">' + stampText + '</span>' +
          '<h2>' + (isClean ? 'Nothing to catch' : esc(e.title)) + '</h2>' +
          '<div class="dsec"><div class="dsec-head"><span class="dicon">' + ico('alert') + '</span><h4>What happened</h4></div><p>' + e.what + '</p></div>' +
          '<div class="dsec why"><div class="dsec-head"><span class="dicon">' + ico('cap') + '</span><h4>' + (isClean ? 'Why this round exists — calibrated trust' : 'Why SI does this — how it was trained') + '</h4></div>' +
            '<div class="recipe">' + e.recipe.map(function(r){ return '<span class="rc-tag">' + esc(r) + '</span>'; }).join('') + '</div><p>' + e.why + '</p></div>' +
          '<div class="dsec"><div class="dsec-head"><span class="dicon dicon-green">' + ico('shield') + '</span><h4>How to prevent or reduce it</h4></div>' +
            '<div class="tips">' + e.tips.map(function(t, ix){ return '<div class="tip"><span class="tn">' + (ix + 1) + '</span><p>' + t + '</p></div>'; }).join('') + '</div></div>' +
          '<div class="dsec useit"><div class="dsec-head"><span class="dicon dicon-seal">' + ico('seal') + '</span><h4>Use it well</h4></div><p>' + e.good + '</p></div>' +
        '</div>' +
        (failed ? retryCardHTML() : '') +
      '</div>' +
      '<div>' +
        '<div class="card right-card"><div class="card-eyebrow">' + ico('spark') + ' What your assistant got right</div><p>' + m.gotRight + '</p></div>' +
        (failed ? '' : '<div class="pbc"><div class="pbc-top"><span class="pbc-tag">' + ico('cards') + ' New Playbook card</span><span>+1 collection</span></div><b>' + esc(m.card.title) + '</b><p>' + esc(m.card.sub) + '</p></div>') +
        '<div class="side-actions">' +
          (nm ? '<button class="btn primary wide" onclick="openMission(' + ROUNDS.indexOf(nm) + ')">Next round: ' + esc(nm.title) + ' →</button>' : '') +
          '<button class="btn outline wide" onclick="go(\'dashboard\')">Back to rounds</button>' +
        '</div>' +
      '</div>' +
    '</div>' +
  '</section>';
}

function isFailedOutcome(o){ return o === 'missed' || o === 'overflag'; }
function isGoodOutcome(o){ return o === 'caught' || o === 'fixed' || o === 'clean'; }
function attemptOutcomeLabel(a){
  if(!a) return '';
  if(a.outcome === 'caught') return 'Caught first try';
  if(a.outcome === 'fixed') return 'Fixed after a nudge';
  if(a.outcome === 'missed') return 'Missed';
  if(a.outcome === 'clean') return 'Clean draft · shipped';
  if(a.outcome === 'overflag') return 'Over-flagged clean draft';
  return String(a.outcome || '');
}
function attemptsFor(id){
  var h = state.history && state.history[id];
  return (Array.isArray(h) ? h : []).filter(function(a){ return a && a.outcome; });
}
function computeReport(){
  var entries = Object.keys(state.progress).map(function(k){ return state.progress[k]; });
  var completed = entries.length;
  var attempted = [];
  ROUNDS.forEach(function(m){
    var hist = attemptsFor(m.id);
    if(hist.length) attempted.push({ m:m, attempts:hist, first:hist[0], latest:hist[hist.length - 1] });
  });
  var errorAttempted = attempted.filter(function(x){ return !x.m.clean; });
  var errorRounds = errorAttempted.length;
  var firstTryCaught = errorAttempted.filter(function(x){ return x.first.outcome === 'caught'; }).length;
  var caughtFirst = firstTryCaught;
  var nudged = attempted.filter(function(x){ return x.latest.outcome === 'fixed'; }).length;
  var missed = attempted.filter(function(x){ return x.latest.outcome === 'missed'; }).length;
  var improved = attempted.filter(function(x){ return isFailedOutcome(x.first.outcome) && isGoodOutcome(x.latest.outcome); }).length;
  var falseAlarms = attempted.filter(function(x){ return !!x.latest.falseAlarm; }).length;
  var cleanAttempted = attempted.filter(function(x){ return !!x.m.clean; });
  var cleanCurrent = cleanAttempted.filter(function(x){ return x.latest.outcome === 'clean'; }).length;
  var calibration = cleanAttempted.length ? Math.round(cleanCurrent * 100 / cleanAttempted.length) : null;
  var cleanOverflag = attempted.some(function(x){ return x.latest.outcome === 'overflag'; });
  var attemptsTotal = attempted.reduce(function(a,x){ return a + x.attempts.length; }, 0);
  var xp = entries.reduce(function(a,p){ return a + (p.xp || 0); }, 0);
  var detection = errorRounds ? Math.round(firstTryCaught * 100 / errorRounds) : 0;
  var rank = rankFor(xp, completed), stars = starsFor(xp);
  var nextSkill;
  if(completed === 0 && !attemptsTotal) nextSkill = 'Finish Round 1 to start your record.';
  else if(falseAlarms > 0) nextSkill = 'When a draft holds up, don’t invent a problem — ship it as-is.';
  else if(cleanOverflag) nextSkill = 'When a draft holds up, don’t invent a problem — ship it as-is.';
  else if(missed > 0) nextSkill = 'Read each claim against the situation — try Beginner if you want a gentle nudge.';
  else if(errorRounds && firstTryCaught === 0) nextSkill = 'On your next round, check each claim against the situation before clicking Fix and ship.';
  else if(improved > 0 && firstTryCaught < errorRounds) nextSkill = 'You’re improving after feedback — try to catch the next mistake before your first call.';
  else if(firstTryCaught < errorRounds) nextSkill = 'Try to spot the mistake before your first click on Fix and ship.';
  else if(completed < ROUNDS.length) nextSkill = 'Next up: finish the remaining rounds.';
  else nextSkill = 'All three tracks shipped — replay a round or try another level.';
  return {completed:completed, attempted:attempted, attemptsTotal:attemptsTotal, errorRounds:errorRounds, firstTryCaught:firstTryCaught, caughtFirst:caughtFirst, nudged:nudged, missed:missed, improved:improved, falseAlarms:falseAlarms, cleanAttempted:cleanAttempted.length, xp:xp, detection:detection, calibration:calibration, rank:rank, stars:stars, nextSkill:nextSkill};
}
function accuracyHeadline(r){
  if(!r.errorRounds) return 'No error rounds tried yet';
  return r.firstTryCaught + ' of ' + r.errorRounds + ' errors caught first try (' + r.detection + '%)';
}
function accuracyNote(r){
  var bits = [];
  if(r.improved > 0) bits.push('You fixed ' + r.improved + ' after reading the debrief — that’s real improvement.');
  if(r.falseAlarms > 0) bits.push(r.falseAlarms + ' false alarm' + (r.falseAlarms > 1 ? 's' : '') + ' on good work — ship clean drafts as-is.');
  if(r.missed > 0) bits.push(r.missed + ' missed — read the debrief and retry to improve.');
  if(r.cleanAttempted && r.calibration === 100) bits.push('Clean drafts: 100% shipped without a false alarm.');
  if(!bits.length){
    if(r.errorRounds) bits.push(r.firstTryCaught === r.errorRounds ? 'Every error round caught first try so far — keep checking each claim.' : 'Keep checking each claim against the situation.');
    else bits.push('Play a round to start tracking your accuracy.');
  }
  return bits.join(' ');
}
function progressStripHTML(r){
  var det = r.errorRounds ? r.detection + '%' : '—';
  var cal = (r.calibration === null || r.calibration === undefined) ? '—' : r.calibration + '%';
  return '<div class="progress-strip">' +
    '<div class="ps-tx">' +
      '<span class="kicker">Your accuracy so far</span>' +
      '<b>' + esc(accuracyHeadline(r)) + '</b>' +
      '<span>' + esc(accuracyNote(r)) + '</span>' +
    '</div>' +
    '<div class="ps-metrics">' +
      '<div class="ps-m"><b>' + r.improved + '</b><span>Fixed after feedback</span></div>' +
      '<div class="ps-m"><b>' + r.falseAlarms + '</b><span>False alarms</span></div>' +
      '<div class="ps-m"><b>' + det + '</b><span>First-try detection</span></div>' +
      '<div class="ps-m"><b>' + cal + '</b><span>Calibration</span></div>' +
    '</div>' +
    '<button class="btn outline sm" onclick="go(\'report\')">' + ico('idcard') + ' My accuracy &amp; report card</button>' +
  '</div>';
}
function whyCardHTML(s, i){
  return '<div class="whycard" style="--sn:' + ['#3E50C4','#256F5A','#A96A20'][i % 3] + '">' +
    '<div class="wnum">' + esc(s.num) + '</div>' +
    '<p>' + esc(s.body) + '</p>' +
    '<div class="wsrc">' + esc(s.citation) + '</div>' +
    '<div class="wwhy"><b>Why it shaped CrossCheck:</b> ' + esc(s.why) + '</div>' +
    '<button type="button" class="btn sm outline" onclick="openExternal(\'' + esc(s.id) + '\')">' + ico('ext') + ' View source · ' + esc(s.domain) + '</button>' +
  '</div>';
}
function cardHTML(c, unlocked){
  return '<div class="ccard ' + (unlocked ? 'unlocked' : 'locked') + '"><span class="cic">' + (unlocked ? ico(c.icon) : ico('lock')) + '</span><div><b>' + esc(c.title) + '</b><span>' + esc(c.sub) + '</span></div></div>';
}
function viewReport(){
  var r = computeReport();
  var pw = Object.keys(state.playbook).filter(function(k){ return CARDS.some(function(c){ return c.id === k; }); }).length;
  var pct = xpPct(r.xp);
  var starsHtml = '';
  for(var k = 1; k <= 3; k++){ starsHtml += '<span class="' + (k <= r.stars ? 'on' : '') + '">★</span>'; }
  var calVal = (r.calibration === null || r.calibration === undefined) ? null : r.calibration;
  var attemptRows = r.attempted.map(function(x){
    var firstL = attemptOutcomeLabel(x.first), lastL = attemptOutcomeLabel(x.latest);
    var improved = isFailedOutcome(x.first.outcome) && isGoodOutcome(x.latest.outcome);
    var firstCls = isGoodOutcome(x.first.outcome) ? ' good' : (isFailedOutcome(x.first.outcome) ? ' bad' : '');
    var lastCls = isGoodOutcome(x.latest.outcome) ? ' good' : (isFailedOutcome(x.latest.outcome) ? ' bad' : '');
    return '<div class="attrow' + (improved ? ' improved' : '') + '">' +
      '<div class="at-tx"><b>' + esc(x.m.title) + '</b><span>' + esc(x.m.subject) + ' · ' + x.attempts.length + ' attempt' + (x.attempts.length > 1 ? 's' : '') + '</span></div>' +
      '<div class="at-flow">' +
        (x.attempts.length > 1 ? '<span class="at-badge' + firstCls + '">' + esc(firstL) + '</span><span class="at-arrow">→</span>' : '') +
        '<span class="at-badge' + lastCls + '">' + esc(lastL) + '</span>' +
        (improved ? '<span class="at-up">' + ico('trend') + ' Improved</span>' : '') +
      '</div></div>';
  }).join('');
  return '<section class="report">' +
    '<div class="report-head">' +
      '<span class="pill darkpill">Formative feedback — not a validated credential</span>' +
      '<h1>Supervision Report Card</h1>' +
      '<p>' + (r.attemptsTotal === 0 ? 'Preview — play a round to start your record.' : 'Built from your first attempts and retries. See your accuracy and where you’re improving.') + '</p>' +
    '</div>' +
    '<div class="rgrid stagger">' +
      '<div>' +
        '<div class="card idcard">' +
          '<div class="idcard-top">' +
            '<div class="id-rank"><span class="avatar xl">' + mascot('happy', true) + '</span><div><small>Rank</small><b>' + r.rank + '</b></div></div>' +
            '<div class="stars" aria-label="' + r.stars + ' of 3 stars">' + starsHtml + '</div>' +
          '</div>' +
          '<div class="xpbig"><i style="--w:' + pct + '%"></i></div>' +
          '<div class="xpline">' + r.xp + ' / ' + MAX_XP + ' XP · ' + r.completed + ' of ' + ROUNDS.length + ' rounds shipped</div>' +
          '<div class="tiles stagger">' +
            '<div class="tile"><div class="v">' + r.firstTryCaught + '<small> / ' + r.errorRounds + '</small></div><div class="l">Errors caught first try</div></div>' +
            '<div class="tile"><div class="v">' + r.improved + '</div><div class="l">Fixed after feedback (improved)</div></div>' +
            '<div class="tile"><div class="v">' + r.falseAlarms + '</div><div class="l">False alarms on good work</div></div>' +
            '<div class="tile"><div class="v">' + r.completed + '<small> / ' + ROUNDS.length + '</small></div><div class="l">Rounds shipped</div></div>' +
          '</div>' +
          '<div class="bars">' +
            '<div class="bar-row"><span class="bl">First-try detection</span><div class="bar"><i style="--w:' + r.detection + '%"></i></div><span class="bv">' + (r.errorRounds ? r.detection + '%' : '—') + '</span></div>' +
            '<div class="bar-row"><span class="bl">Calibration</span><div class="bar"><i class="' + (r.falseAlarms > 0 ? 'warn' : '') + '" style="--w:' + (calVal || 0) + '%"></i></div><span class="bv">' + (calVal === null ? '—' : calVal + '%') + '</span></div>' +
          '</div>' +
          '<div class="next-skill">' + ico('target') + ' <span><b>Next skill:</b> ' + esc(r.nextSkill) + '</span></div>' +
          '<p class="fineprint">Formative feedback, not a validated credential. These are practice results in this browser — not proof of learning gains. CrossCheck is built to help you practice supervision; this card shows your progress doing that. Demo scoring is simplified.</p>' +
        '</div>' +
        '<div class="card attempts-card">' +
          '<div class="card-eyebrow">' + ico('trend') + ' YOUR ATTEMPTS &amp; IMPROVEMENT</div>' +
          (attemptRows ? '<div class="attemptlist">' + attemptRows + '</div>' : '<p class="attempts-empty">No attempts yet. Play a round and your accuracy and improvement will show up here.</p>') +
        '</div>' +
      '</div>' +
      '<div>' +
        '<div class="card playbook-card">' +
          '<div class="card-eyebrow">' + ico('cards') + ' Your Playbook (' + pw + ' of ' + CARDS.length + ')</div>' +
          '<div class="collection">' + CARDS.map(function(c){ return cardHTML(c, !!state.playbook[c.id]); }).join('') + '</div>' +
        '</div>' +
        '<div class="card">' +
          '<div class="card-eyebrow">' + ico('compass') + ' Future goal — credentialing (not yet)</div>' +
          '<p style="font-size:14px;color:var(--ink2)">A shareable, verified proof-of-supervision could come later — <b>once the assessment is validated</b>. For now this is a report card: formative feedback, not a credential.</p>' +
          '<button class="btn sm" disabled>Share card — future goal</button>' +
        '</div>' +
        '<div class="rside-actions">' +
          '<button class="btn primary wide" onclick="go(\'dashboard\')">Back to rounds</button>' +
          '<button class="btn outline wide" onclick="resetProgress()">' + ico('refresh') + ' Reset progress</button>' +
        '</div>' +
      '</div>' +
    '</div>' +
  '</section>';
}

function viewOverlay(){
  if(state.overlay === 'why'){
    return '<div class="overlay" onclick="if(event.target===this)closeOverlay()"><div class="modal why-modal">' +
      '<div class="modal-top"><span class="kicker" style="color:#3E50C4">' + ico('compass') + ' Why CrossCheck</span><button class="x" onclick="closeOverlay()" aria-label="Close">×</button></div>' +
      '<h2>Why CrossCheck exists</h2>' +
      '<p><b>Super Intelligence (SI)</b> — formerly known as AI — can write a confident answer in seconds. It can also invent a source, get the math wrong, or tell you exactly what you want to hear. Sooner or later, everyone who uses it has to supervise it.</p>' +
      '<p>CrossCheck exists to make that skill practiceable. It’s for students using SI for schoolwork, workers using it on the job, and anyone making everyday decisions with it. The goal isn’t to teach you to distrust every tool — it’s to build <b>calibrated trust</b>: check the work, catch the mistakes, and still trust what checks out.</p>' +
      '<p>The findings below are why we built it. Click any source to read the original — we’ll warn you before opening an external site.</p>' +
      '<div class="why-stats">' + PURPOSE.map(whyCardHTML).join('') + '</div>' +
      '<div class="why-note">' +
        '<b>What this evidence can and can’t tell us</b>' +
        '<p>Fang et al. studied pharmacy students reviewing simulated AI summaries at work — not high-school students, and not CrossCheck. Together these findings suggest this approach <b>could</b> work; they do not prove CrossCheck improves learning. Your accuracy stats show your in-game practice, not a validated learning gain. We say that plainly so the claim we do make is one you can trust: this is a serious attempt to make SI supervision practiceable.</p>' +
      '</div>' +
      '<h3>What CrossCheck is — and isn’t</h3>' +
      '<p>It is practice at the skill that comes after the tool: supervision. It is not a detector, not a homework-solver, and not a ban on SI. Some drafts are clean on purpose — not over-flagging is part of supervision.</p>' +
      '<div class="row" style="flex-wrap:wrap;margin-top:14px">' +
        '<button class="btn primary" onclick="closeOverlay();startFlow()">' + ico('play') + ' ' + (state.onboarded ? 'Continue' : 'Start') + '</button>' +
        '<button class="btn dark" onclick="closeOverlay()">Close</button>' +
      '</div>' +
    '</div></div>';
  }
  if(state.overlay === 'playbook'){
    var n = Object.keys(state.playbook).filter(function(k){ return CARDS.some(function(c){ return c.id === k; }); }).length;
    return '<div class="overlay" onclick="if(event.target===this)closeOverlay()"><div class="modal">' +
      '<div class="modal-top"><span class="kicker" style="color:#3E50C4">' + ico('cards') + ' CrossCheck Playbook</span><button class="x" onclick="closeOverlay()" aria-label="Close">×</button></div>' +
      '<h2>Moves that catch mistakes</h2>' +
      '<p><b>' + n + '</b> of ' + CARDS.length + ' cards unlocked. Every round you finish unlocks a Playbook card — including clean drafts.</p>' +
      '<div class="collection">' + CARDS.map(function(c){ return cardHTML(c, !!state.playbook[c.id]); }).join('') + '</div>' +
      '<div style="height:18px"></div>' +
      '<button class="btn sm dark" onclick="closeOverlay()">Back to the game</button>' +
    '</div></div>';
  }
  if(state.overlay === 'privacy'){
    return '<div class="overlay" onclick="if(event.target===this)closeOverlay()"><div class="modal">' +
      '<div class="modal-top"><span class="kicker" style="color:#4F63E0">Privacy</span><button class="x" onclick="closeOverlay()" aria-label="Close">×</button></div>' +
      '<h2>Privacy</h2>' +
      '<p><b>No accounts, no names.</b> Progress, level, theme, and sound preference are saved in this browser with localStorage, so a reload keeps your place. Nothing is sent to a server, and no name, email, or school is collected. There are no analytics or trackers. Nothing is sold or shared.</p>' +
      '<p><b>Safety.</b> You can leave any round at any time. Mistakes here are for learning, not grades.</p>' +
      '<p><b>This prototype:</b> no server calls. Source links open an external site in a new tab only after you confirm a warning. You can erase local data at any time.</p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm dark" onclick="closeOverlay()">Close</button><button class="btn sm" onclick="closeOverlay();resetProgress()">Erase saved progress</button></div>' +
    '</div></div>';
  }
  if(state.overlay === 'how'){
    return '<div class="overlay" onclick="if(event.target===this)closeOverlay()"><div class="modal">' +
      '<div class="modal-top"><span class="kicker" style="color:#4F63E0">How to play</span><button class="x" onclick="closeOverlay()" aria-label="Close">×</button></div>' +
      '<h2>Practice supervising SI</h2>' +
      '<p><b>Super Intelligence (SI)</b> — formerly known as AI — is built into chatbots, search, writing tools, tutors, and many other everyday technologies. It predicts plausible text, is tuned to agree, and sounds confident even when it’s wrong. This game practices the skill that comes after the tool: checking its work.</p>' +
      '<ol>' +
        '<li><b>Pick your level</b> — Beginner, Intermediate, or Expert. It changes how much help you get, not the rounds.</li>' +
        '<li><b>Pick a track</b> — each track has 4 rounds. A round has at most one hidden mistake; some drafts are clean.</li>' +
        '<li><b>Read the situation and draft</b> — a short brief and a confident answer.</li>' +
        '<li><b>Flag one claim and pick one or more reasons</b> — extra reasons are fine, and only one claim can be flagged per round. Including the best reason earns the +50 XP bonus.</li>' +
        '<li><b>Click Fix and ship</b> (or <b>Ship it</b> if the draft looks good) — then read the debrief and move to the next round. If you miss the mistake or over-flag a clean draft, you earn 0 XP and no progress: read the feedback, confirm you understand the mistake, then try that round again.</li>' +
      '</ol>' +
      '<h3>Levels change the help you get</h3>' +
      '<p><b>Beginner:</b> tip plus a gentle nudge that names the claim if you need it. <b>Intermediate:</b> tip plus one short nudge, then you’re on your own. <b>Expert:</b> no tip and no nudge — just the draft. If you miss the mistake in Expert, the debrief still teaches you what to look for. Every level gets the same short guided tour on its first round; the Guide button replays it later.</p>' +
      '<h3>How scoring works (demo scoring)</h3>' +
      '<p><b>Right claim +100 XP</b> (50 after a nudge) · <b>best reason +50 XP bonus</b> · <b>clean draft shipped +150 XP</b>. <b>Missed or over-flagged: 0 XP and no progress</b> — review the feedback, then retry the round. A right claim with the wrong reason still counts as caught and keeps your progress, but it costs the 50-point bonus; extra reasons never count against you.</p>' +
      '<h3>How SI was trained (in 30 seconds)</h3>' +
      '<p><b>Trained to predict</b> — it learned from large amounts of text to predict what comes next: what sounds right, not what is true. <b>Tuned to agree</b> — human ratings favored helpful, agreeable answers, so it tends to agree. <b>Rewarded for confidence</b> — fluent, confident answers scored better, so overconfidence is common. <b>Training cutoff</b> — built-in knowledge stops at a training date, and no fact-checker is built in. Some SI tools can search the web, which extends what it can reach — but search results can still be misread, misquoted, or weak.</p>' +
      '<h3>Six ways SI fails — the field guide</h3>' +
      '<div class="failgrid">' +
        '<div class="fail"><b>Fabricated sources</b><span>Invents studies, quotes, and links.</span><i>predicts plausible text</i></div>' +
        '<div class="fail"><b>Confident wrong numbers</b><span>Arithmetic and data slips, delivered fluently.</span><i>fluent, not calculating</i></div>' +
        '<div class="fail"><b>Flatters and agrees without evidence</b><span>Mirrors your view back at you. Agreement can be right — but it isn’t proof.</span><i>tuned to please</i></div>' +
        '<div class="fail"><b>Missing the other side</b><span>One-sided evidence, stated as settled.</span><i>answers what you asked</i></div>' +
        '<div class="fail"><b>Stale information</b><span>Confident about what changed since its cutoff — or about a weak search hit.</span><i>training cutoff / search</i></div>' +
        '<div class="fail"><b>Hidden assumptions</b><span>Answers the question it assumed you asked.</span><i>fills in gaps</i></div>' +
      '</div>' +
      '<p class="fineprint">Some drafts are clean on purpose — not over-flagging is part of supervision.</p>' +
      '<h3>Why this exists</h3>' +
      PURPOSE.map(function(s){
        return '<p><b>' + esc(s.num) + '</b> ' + esc(s.body) + ' <i>' + esc(s.source) + '.</i> <button class="linkbtn" onclick="openExternal(\'' + esc(s.id) + '\')">View source ↗</button></p>';
      }).join('') +
      '<p><button class="btn sm outline" onclick="openOverlay(\'why\')">' + ico('compass') + ' Why CrossCheck — full purpose &amp; sources</button></p>' +
      '<h3>What it is not</h3>' +
      '<p>Not a detector. Not a homework-solver. Not a ban. It’s practice at the skill that comes after the tool: supervision.</p>' +
      '<p><b>Honest limits:</b> this is a prototype built to help students practice supervision. The research behind the approach suggests it <b>could</b> help; it does not yet prove CrossCheck improves learning. Your accuracy stats show your in-game progress, not a validated learning gain. The Report Card is formative feedback, not a validated credential.</p>' +
      '<p class="fineprint">Built for the Presidential SI Challenge 2026 · full sources in Why CrossCheck. Every planted mistake is fiction inside the draft and labeled as such in the debrief; debrief facts are verified before classroom use. Later versions will add back live pushback, source checks, and multi-step revisions.</p>' +
      '<div class="row" style="flex-wrap:wrap;margin-top:12px">' +
        '<button class="btn sm primary" onclick="closeOverlay();startFlow()">' + ico('play') + ' ' + (state.onboarded ? 'Continue' : 'Start') + '</button>' +
        '<button class="btn sm dark" onclick="closeOverlay()">Close</button>' +
      '</div>' +
    '</div></div>';
  }
  return '';
}
function viewExternalWarning(){
  if(!state.extLink) return '';
  var l = state.extLink;
  return '<div class="overlay extwarn" onclick="if(event.target===this)closeExternal()"><div class="modal extmodal" role="alertdialog" aria-modal="true" aria-labelledby="extwarn-title">' +
    '<div class="modal-top"><span class="kicker" style="color:#B7792B">' + ico('ext') + ' Leaving CrossCheck</span><button class="x" onclick="closeExternal()" aria-label="Close">×</button></div>' +
    '<h2 id="extwarn-title">Visit an external site?</h2>' +
    '<p>You’re about to leave CrossCheck and visit <b>' + esc(l.label) + '</b>.</p>' +
    '<div class="exturl">' + esc(l.url) + '</div>' +
    '<p>This links to an external site (<b>' + esc(l.domain) + '</b>). CrossCheck doesn’t control or endorse what’s there. It will open in a new tab.</p>' +
    '<div class="ext-actions">' +
      '<a class="btn primary" href="' + esc(l.url) + '" target="_blank" rel="noopener noreferrer" onclick="setTimeout(closeExternal,0)">' + ico('ext') + ' Proceed to ' + esc(l.domain) + '</a>' +
      '<button class="btn dark" onclick="closeExternal()">Stay on CrossCheck</button>' +
    '</div>' +
  '</div></div>';
}

/* ---------- render ---------- */
var revealObs = null;
function initReveal(){
  if(revealObs){ revealObs.disconnect(); revealObs = null; }
  var els = Array.prototype.slice.call(document.querySelectorAll('#app .reveal'));
  if(!els.length) return;
  var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  if(reduced || typeof IntersectionObserver === 'undefined'){ els.forEach(function(el){ el.classList.add('in'); }); return; }
  revealObs = new IntersectionObserver(function(entries){
    entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('in'); revealObs.unobserve(en.target); } });
  }, {threshold:.1, rootMargin:'0px 0px -6% 0px'});
  els.forEach(function(el){ revealObs.observe(el); });
}
function viewKey(){
  var k = state.screen;
  if(state.screen === 'dashboard') k += '|' + state.trackIdx;
  if(state.screen === 'mission' || state.screen === 'debrief') k += '|' + state.missionIdx;
  return k;
}
function renderGameBar(){
  var el = $('gamebar'), inner = $('gamebar-inner');
  if(!el || !inner) return;
  var show = !!(state.onboarded && typeof state.trackIdx === 'number' && TRACKS[state.trackIdx] &&
    ['dashboard','mission','debrief','report'].indexOf(state.screen) > -1);
  el.hidden = !show;
  if(!show){ inner.innerHTML = ''; return; }
  var ti = state.trackIdx, track = TRACKS[ti], tms = trackMissions(ti);
  var xp = totalXp(), pct = xpPct(xp);
  var doneTotal = Object.keys(state.progress).filter(function(k){ return roundById(k); }).length;
  var curM = (state.screen === 'mission' || state.screen === 'debrief') ? ROUNDS[state.missionIdx] : null;
  var curSlot = curM ? roundSlot(curM) : -1;
  var trackDone = tms.filter(function(m){ return state.progress[m.id]; }).length;
  var dots = tms.map(function(m, slot){
    var p = state.progress[m.id];
    var cur = curM && m.id === curM.id;
    return '<i class="gbd' + (p ? ' done' : '') + (cur ? ' cur' : '') + '"></i>';
  }).join('');
  var slotTxt = curSlot > -1 ? 'Round 0' + (curSlot + 1) + ' of 4' : trackDone + '/4 rounds';
  inner.innerHTML =
    '<button type="button" class="gbar-rounds" onclick="go(\'dashboard\')" aria-label="Back to all rounds">' + ico('listcheck') + '<span>Rounds</span></button>' +
    '<div class="gbar-mid">' +
      '<span class="gbar-name">' + esc(track.short) + '</span>' +
      '<span class="gbar-dots" aria-hidden="true">' + dots + '</span>' +
      '<span class="gbar-slot">' + esc(slotTxt) + '</span>' +
    '</div>' +
    '<div class="gbar-right"><span class="gbar-total">' + doneTotal + '/' + ROUNDS.length + '</span><span class="gbar-xp">' + xp + ' XP</span></div>' +
    '<i class="gbar-fill" style="--w:' + pct + '%" aria-hidden="true"></i>';
}
function render(){
  clearAutoDemo();
  var html = '';
  if(state.screen === 'landing') html = viewLanding();
  else if(state.screen === 'level') html = viewLevel();
  else if(state.screen === 'onboarding') html = viewOnboarding();
  else if(state.screen === 'choose') html = viewChoose();
  else if(state.screen === 'dashboard') html = viewDashboard();
  else if(state.screen === 'mission') html = viewMission();
  else if(state.screen === 'debrief') html = viewDebrief();
  else if(state.screen === 'report') html = viewReport();
  var key = viewKey();
  var animate = key !== state._prevView;
  state._prevView = key;
  $('app').innerHTML = '<div class="screen' + (animate ? ' anim' : '') + '">' + html + '</div>';
  $('modal-root').innerHTML = (state.overlay ? viewOverlay() : '') + viewExternalWarning();
  renderGameBar();
  applyTheme();
  document.body.dataset.screen = state.screen || '';
  var badge = $('pb-badge');
  if(badge) badge.textContent = Object.keys(state.playbook).filter(function(k){ return CARDS.some(function(c){ return c.id === k; }); }).length;
  var lbtn = $('level-btn');
  if(lbtn){
    if(state.level){ var l = levelObj(); lbtn.hidden = false; lbtn.innerHTML = ico(l.icon) + ' ' + esc(l.name); lbtn.title = 'Change level'; lbtn.setAttribute('aria-label', 'Current level: ' + l.name + ' — click to change'); }
    else { lbtn.hidden = true; }
  }
  var logo = $('brand-logo');
  if(logo && !logo.innerHTML) logo.innerHTML = mascotMark();
  if(state.screen === 'onboarding' && state.obStep === 0) runAutoDemo();
  if(animate && state.screen === 'debrief') animateXp();
  initReveal();
  renderTour();
  syncDevMenu();
  persist();
}
function animateXp(){
  var el = document.querySelector('.xp-badge'); if(!el) return;
  if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var target = parseInt(el.getAttribute('data-xp'), 10) || 0;
  if(!target) return;
  var start = null, dur = 700;
  function tick(ts){
    if(!start) start = ts;
    var t = Math.min(1, (ts - start) / dur);
    var eased = 1 - Math.pow(1 - t, 3);
    el.textContent = '+' + Math.round(target * eased) + ' XP';
    if(t < 1) requestAnimationFrame(tick);
  }
  el.textContent = '+0 XP';
  requestAnimationFrame(tick);
}
function fireConfetti(){
  if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if(document.querySelector('.confetti')) return;
  var colors = ['#4F63E0','#8A9BF5','#E2A455','#3F8A78','#B0567A','#F5F2EB','#4F63E0'];
  var wrap = document.createElement('div');
  wrap.className = 'confetti';
  var bits = '';
  for(var k = 0; k < 56; k++){
    var x = (Math.random() * 100).toFixed(1);
    var sz = (6 + Math.random() * 8).toFixed(1);
    var dx = (Math.random() * 260 - 130).toFixed(0) + 'px';
    var dur = (2.1 + Math.random() * 1.4).toFixed(2) + 's';
    var del = (Math.random() * 0.45).toFixed(2) + 's';
    var rot = (Math.random() * 900 - 450).toFixed(0) + 'deg';
    var c = colors[k % colors.length];
    bits += '<i style="--x:' + x + 'vw;--sz:' + sz + 'px;--dx:' + dx + ';--dur:' + dur + ';--del:' + del + ';--rot:' + rot + ';--c:' + c + '"></i>';
  }
  wrap.innerHTML = bits;
  document.body.appendChild(wrap);
  setTimeout(function(){ wrap.remove(); }, 3600);
}

/* ---------- guided tour (4 steps) ---------- */
var TOUR_STEPS = [
  {sel:'.brief-card', mood:'curious', title:'Read the situation', text:'Start here. It explains what your SI assistant was asked to do.'},
  {sel:'.draft-card', mood:'ready', title:'Read the draft', text:'Check each claim against the situation. It may have one mistake — or none.'},
  {sel:'#draft-claims', mood:'curious', title:'Flag a claim', text:'Tap a claim that looks wrong, then pick one or more reasons and save your flag.'},
  {sel:'.call-card', mood:'happy', title:'Fix it and ship it', text:'Click Fix and ship if you flagged a claim — or Ship it if the draft looks good.'}
];
var tourRAF = null;
function stopTourFollow(){ if(tourRAF){ cancelAnimationFrame(tourRAF); tourRAF = null; } }
function followTour(){
  stopTourFollow();
  var t0 = (window.performance && performance.now) ? performance.now() : Date.now();
  function tick(ts){
    if(!state.tour || state.screen !== 'mission'){ tourRAF = null; return; }
    positionTour();
    var now = (typeof ts === 'number') ? ts : Date.now();
    if(now - t0 < 950){ tourRAF = requestAnimationFrame(tick); } else { tourRAF = null; }
  }
  tourRAF = requestAnimationFrame(tick);
}
function startTour(){ if(state.screen !== 'mission') return; state.overlay = null; state.tour = {step:0}; render(); }
function endTour(){ stopTourFollow(); state.tour = null; state.tourDone = true; renderTour(); persist(); }
function tourNext(){
  if(!state.tour) return;
  if(state.tour.step >= TOUR_STEPS.length - 1){ endTour(); return; }
  state.tour.step++; renderTour();
}
function tourPrev(){ if(state.tour && state.tour.step > 0){ state.tour.step--; renderTour(); } }
function renderTour(){
  var root = $('tour-root'); if(!root) return;
  if(!state.tour){ stopTourFollow(); root.innerHTML = ''; return; }
  if(state.screen !== 'mission'){ state.tour = null; stopTourFollow(); root.innerHTML = ''; return; }
  var i = state.tour.step, t = TOUR_STEPS[i], total = TOUR_STEPS.length;
  var dots = TOUR_STEPS.map(function(_, k){ return '<i class="' + (k === i ? 'on' : '') + '"></i>'; }).join('');
  root.innerHTML = '<div class="tour-dim" id="tour-dim" aria-hidden="true"></div>' +
    '<div class="tour-card" role="dialog" aria-modal="true" aria-label="Guided tour">' +
      '<div class="tour-mascot">' + mascot(t.mood || 'ready') + '</div>' +
      '<div class="tour-tx">' +
        '<div class="tour-top"><span class="pill">' + ico('compass') + ' Guide · ' + (i + 1) + ' / ' + total + '</span><span class="tour-dots">' + dots + '</span></div>' +
        '<h3>' + esc(t.title) + '</h3><p>' + esc(t.text) + '</p>' +
        '<div class="tour-actions">' + (state.tour.required ? '' : '<button class="linkbtn dark" onclick="endTour()">Skip</button>') + '<div class="spacer"></div>' +
          (i > 0 ? '<button class="btn sm" onclick="tourPrev()">← Back</button>' : '') +
          '<button class="btn primary sm" onclick="tourNext()">' + (i === total - 1 ? 'Start ✓' : 'Next →') + '</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  var target = document.querySelector(t.sel);
  if(target && target.scrollIntoView){ try { target.scrollIntoView({behavior:'smooth', block:'center'}); } catch(e){ target.scrollIntoView(); } }
  positionTour();
  followTour();
}
function positionTour(){
  if(!state.tour || state.screen !== 'mission') return;
  var dim = $('tour-dim'); if(!dim) return;
  var t = TOUR_STEPS[state.tour.step];
  var target = document.querySelector(t.sel);
  var vw = window.innerWidth || document.documentElement.clientWidth || 0;
  var vh = window.innerHeight || document.documentElement.clientHeight || 0;
  var openTag = '<svg class="tour-svg" xmlns="http://www.w3.org/2000/svg" width="' + vw + '" height="' + vh + '" viewBox="0 0 ' + vw + ' ' + vh + '" preserveAspectRatio="none" aria-hidden="true">';
  if(!target){ dim.innerHTML = openTag + '<rect x="0" y="0" width="' + vw + '" height="' + vh + '" fill="rgba(5,8,14,.72)"/></svg>'; return; }
  var r = target.getBoundingClientRect();
  var pad = 6;
  var x1 = Math.max(0, Math.min(vw, r.left - pad)), y1 = Math.max(0, Math.min(vh, r.top - pad));
  var x2 = Math.max(0, Math.min(vw, r.right + pad)), y2 = Math.max(0, Math.min(vh, r.bottom + pad));
  var w = Math.max(0, x2 - x1), h = Math.max(0, y2 - y1), rx = 18;
  dim.innerHTML = openTag +
    '<defs><mask id="tour-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="' + vw + '" height="' + vh + '">' +
      '<rect x="0" y="0" width="' + vw + '" height="' + vh + '" fill="white"/>' +
      '<rect x="' + x1 + '" y="' + y1 + '" width="' + w + '" height="' + h + '" rx="' + rx + '" ry="' + rx + '" fill="black"/>' +
    '</mask></defs>' +
    '<rect x="0" y="0" width="' + vw + '" height="' + vh + '" fill="rgba(5,8,14,.72)" mask="url(#tour-mask)"/>' +
    '<rect x="' + x1 + '" y="' + y1 + '" width="' + w + '" height="' + h + '" rx="' + rx + '" ry="' + rx + '" fill="none" stroke="#E2A455" stroke-width="3"/>' +
    '<rect x="' + x1 + '" y="' + y1 + '" width="' + w + '" height="' + h + '" rx="' + rx + '" ry="' + rx + '" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="1"/>' +
    '</svg>';
}
window.addEventListener('scroll', function(){ if(state.tour) positionTour(); }, true);
window.addEventListener('resize', function(){ if(state.tour){ positionTour(); followTour(); } });
window.addEventListener('orientationchange', function(){ if(state.tour){ positionTour(); followTour(); } });
if(window.visualViewport){
  window.visualViewport.addEventListener('resize', function(){ if(state.tour) positionTour(); });
  window.visualViewport.addEventListener('scroll', function(){ if(state.tour) positionTour(); });
}
window.addEventListener('keydown', function(e){
  if(e.key !== 'Escape') return;
  if(state.mp){ closeMobilePreview(); }
  else if(state.devOpen){ state.devOpen = false; syncDevMenu(); }
  else if(state.extLink){ closeExternal(); }
  else if(state.overlay){ closeOverlay(); }
});
document.addEventListener('click', function(e){
  if(state.devOpen && !(e.target.closest && e.target.closest('.devwrap'))){ state.devOpen = false; syncDevMenu(); }
  if(state.sound && e.target.closest && e.target.closest('.devrow')) return;
  if(state.sound && e.target.closest){ var b = e.target.closest('button'); if(b && !b.disabled) sfx('click'); }
});
window.addEventListener('message', function(ev){
  var d = ev.data; if(!d || !d.type) return;
  if(d.type === 'crosscheck-preview-state' && window.parent === window){
    var keepTheme = state.theme;
    state = hydrate(d.state);
    state.mp = true; state.theme = d.state.theme || keepTheme;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshotState())); } catch(e){}
  } else if(d.type === 'crosscheck-parent-snapshot' && IS_PREVIEW_FRAME){
    state = hydrate(d.state);
    state.tour = null; state.devOpen = false;
    applyTheme(); render(); window.scrollTo(0,0);
  }
});

/* read-only debug snapshot (useful for tests and QA) */
window.CROSSCHECK_DEBUG = { state:function(){ return JSON.parse(JSON.stringify(snapshotState())); }, rounds:ROUNDS };

/* expose handlers used by inline onclick attributes */
window.go = go; window.goHome = goHome; window.openOverlay = openOverlay; window.closeOverlay = closeOverlay; window.toggleTheme = toggleTheme;
window.openExternal = openExternal; window.closeExternal = closeExternal;
window.resetProgress = resetProgress; window.startFlow = startFlow; window.openLevel = openLevel; window.pickLevel = pickLevel;
window.closeLevel = closeLevel; window.obNext = obNext; window.obBack = obBack; window.finishIntro = finishIntro;
window.pickTrack = pickTrack; window.setTrack = setTrack; window.openMission = openMission; window.startRound = startRound;
window.toggleFlagForm = toggleFlagForm; window.toggleFlagReason = toggleFlagReason; window.cancelFlag = cancelFlag;
window.saveFlag = saveFlag; window.removeFlag = removeFlag; window.coachFlag = coachFlag; window.submitCall = submitCall;
window.startTour = startTour; window.endTour = endTour; window.tourNext = tourNext; window.tourPrev = tourPrev;
window.toggleDevMenu = toggleDevMenu; window.toggleSound = toggleSound; window.toggleMobilePreview = toggleMobilePreview;
window.closeMobilePreview = closeMobilePreview; window.setMpPreset = setMpPreset; window.devReplayTraining = devReplayTraining;
window.devReset = devReset; window.toggleRetryAck = toggleRetryAck; window.retryRound = retryRound;

/* ---------- init ---------- */
(function init(){
  if(IS_PREVIEW_FRAME) document.body.classList.add('in-frame');
  var saved = loadStored();
  state = hydrate(saved);
  if(!saved){ state.theme = initialTheme(); }
  if(IS_PREVIEW_FRAME){ state.mp = false; state.devOpen = false; }
  applyTheme();
  render();
})();
})();
