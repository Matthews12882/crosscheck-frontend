/* CrossCheck — "The Cross-Check Field" living background.
   Ported from ideas/background.html (reviewed demo), minus preview controls/embed code.
   Locked settings: cards 20 · grid on · network 100 @ 140. Zero dependencies, no network calls. */
(function(){
'use strict';

var canvas = document.getElementById('bg-canvas');
if(!canvas) return;
var ctx = canvas.getContext('2d');
if(!ctx) return;
var docEl = document.documentElement;
var bodyEl = document.body;
var TAU = Math.PI * 2;

var W = 1, H = 1, DPR = 1, unit = 1;
var time = 0, lastTs = 0, rafId = 0, running = false, motionOn = true;
var theme = 'dark', mode = 'landing';
var cardCount = 20, gridOn = true;
var networkOn = true, networkNodes = 100, networkReach = 140;
var sheets = [], motes = [], links = [], graphNodes = [];
var linkTimer = 0;
var par = { tx:0, ty:0, x:0, y:0 };

var PAL = {
  dark: {
    accents: ['#8A9BFF', '#4FC0A0', '#E9B266', '#EE8CAC'],
    flag: '#F07A62',
    paper: [255, 255, 255],
    ink: [238, 240, 245],
    sheetFillA: .055, sheetStrokeA: .16, sheetStrokeW: 1.25, sheetLineA: .22, sheetTopA: .68,
    moteA: .32, threadA: .62, pulseRgb: [238, 240, 245],
    netLine: [156, 163, 175], netLineA: .40, netDot: [176, 182, 194], netDotA: .76,
    badgeInk: '#0B0F17', glowA: .30
  },
  light: {
    accents: ['#4F63E0', '#2F8F6F', '#B7792B', '#B0567A'],
    flag: '#C0563F',
    paper: [255, 255, 255],
    ink: [23, 27, 36],
    sheetFillA: .46, sheetStrokeA: .30, sheetStrokeW: 2.0, sheetLineA: .15, sheetTopA: .72,
    moteA: .27, threadA: .54, pulseRgb: [23, 27, 36],
    netLine: [107, 114, 128], netLineA: .34, netDot: [75, 85, 99], netDotA: .60,
    badgeInk: '#FFFFFF', glowA: .16
  }
};
var MODES = {
  landing:    { density: 1.00, linkEvery: [0.70, 1.40], maxLinks: 5, motes: 1.00, alpha: 1.00, parallax: 15, drift: 1.00 },
  onboarding: { density: 0.78, linkEvery: [1.45, 2.70], maxLinks: 3, motes: 0.62, alpha: 0.88, parallax: 9,  drift: 0.72 },
  game:       { density: 0.68, linkEvery: [1.30, 2.45], maxLinks: 3, motes: 0.58, alpha: 0.74, parallax: 6,  drift: 0.78 }
};

var rgbCache = {};
function hexRgb(hex){
  if(rgbCache[hex]) return rgbCache[hex];
  var h = hex.replace('#', '');
  if(h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  var n = parseInt(h, 16);
  return (rgbCache[hex] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]);
}
function rgba(rgb, a){ return 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }
function hexA(hex, a){ return rgba(hexRgb(hex), a); }
function rand(a, b){ return a + Math.random() * (b - a); }
function clamp(v, a, b){ return v < a ? a : v > b ? b : v; }
function easeOutCubic(t){ t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }
function easeOutBack(t){ t = clamp(t, 0, 1); var c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
function easeInOut(t){ return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

function rr(x, y, w, h, r){
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function qpoint(a, c, b, t){
  var u = 1 - t;
  return { x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y };
}

function screenMode(){
  var s = bodyEl.getAttribute('data-screen') || '';
  if(s === 'landing') return 'landing';
  if(s === 'onboarding') return 'onboarding';
  return 'game';
}

function buildScene(){
  var m = MODES[mode];
  var area = W * H;
  unit = clamp(Math.min(W, H) / 900, 0.6, 1.12);
  buildSheets(m);
  buildNetwork();
  var mcount = Math.round(clamp(Math.round(area / 48000), 8, 42) * m.motes);
  motes = [];
  for(var j = 0; j < mcount; j++){
    var roll = Math.random();
    motes.push({
      x: Math.random(), y: Math.random(), s: rand(1.1, 2.6) * unit,
      kind: roll < .32 ? 'cross' : roll < .54 ? 'ring' : 'dot',
      ph: rand(0, TAU), tw: rand(0.35, 0.95),
      dx: rand(-0.0035, 0.0035) * m.drift, dy: rand(-0.006, -0.001) * m.drift
    });
  }
  links = [];
  linkTimer = rand(0.25, 0.7);
  var pre = Math.min(2, m.maxLinks);
  for(var q = 0; q < pre; q++){
    var l = makeLink();
    if(l){ l.start = time - l.dur * rand(0.1, 0.6); links.push(l); }
  }
  draw();
}

/* Loose clusters of draft cards. A single partial overlap is allowed, but
   no card can overlap two others and nothing overlaps heavily or fully. */
function buildSheets(m){
  sheets = [];
  /* On phones the cards are turned off entirely; only grid + network remain. */
  if(W <= 700 || cardCount <= 0) return;
  var n = cardCount;
  var clusterCount = clamp(Math.round(n / 3.6), 1, 9);
  var aspect = W / Math.max(1, H);
  var cols = Math.max(1, Math.round(Math.sqrt(clusterCount * aspect)));
  var rows = Math.max(1, Math.ceil(clusterCount / cols));
  var topPad = 84, sidePad = 28, botPad = 28;
  var clusters = [];
  for(var c = 0; c < clusterCount; c++){
    var col = c % cols, row = Math.floor(c / cols);
    var cw = (W - sidePad * 2) / cols;
    var ch = (H - topPad - botPad) / rows;
    var bx = sidePad + (col + 0.5) * cw + rand(-0.17, 0.17) * cw;
    var by = topPad + (row + 0.5) * ch + rand(-0.17, 0.17) * ch;
    clusters.push({
      bx: bx, by: by,
      ampX: rand(9, 20) * unit * m.drift,
      ampY: rand(7, 14) * unit * m.drift,
      spd: rand(0.14, 0.28),
      ph: rand(0, TAU)
    });
  }
  var assignment = [];
  for(var i = 0; i < n; i++) assignment.push(i % clusterCount);
  for(var sh = assignment.length - 1; sh > 0; sh--){
    var sj = (Math.random() * (sh + 1)) | 0;
    var tmp = assignment[sh]; assignment[sh] = assignment[sj]; assignment[sj] = tmp;
  }
  for(var idx = 0; idx < n; idx++){
    var cluster = clusters[assignment[idx]];
    var depth = rand(0.42, 1);
    var w = rand(62, 108) * unit * (0.75 + depth * 0.34);
    var h = w * rand(0.6, 0.74);
    var cr = Math.sqrt(w * w + h * h) * 0.41;
    var lines = 2 + (Math.random() * 2 | 0);
    var widths = [];
    for(var k = 0; k < lines; k++) widths.push(rand(0.42, 0.82));
    var placed = null;
    for(var attempt = 0; attempt < 90; attempt++){
      var spread = (56 + attempt * 2.3) * unit;
      var ang = rand(0, TAU);
      var rad = Math.sqrt(Math.random()) * spread;
      var px = cluster.bx + Math.cos(ang) * rad * 1.18;
      var py = cluster.by + Math.sin(ang) * rad * 0.78;
      px = clamp(px, w / 2 + 10, W - w / 2 - 10);
      py = clamp(py, Math.max(h / 2 + 10, 84), H - h / 2 - 10);
      var ox = px - cluster.bx, oy = py - cluster.by;
      var fits = true, partners = 0, partner = null;
      for(var q = 0; q < sheets.length; q++){
        var o = sheets[q];
        var bdx = (cluster.bx + ox) - (o.cluster.bx + o.ox);
        var bdy = (cluster.by + oy) - (o.cluster.by + o.oy);
        var dist = Math.sqrt(bdx * bdx + bdy * bdy);
        var touch = cr + o.r;
        if(dist >= touch) continue;
        if(dist < touch * 0.78){ fits = false; break; }
        if(o.ov > 0){ fits = false; break; }
        partners++;
        partner = o;
        if(partners > 1){ fits = false; break; }
      }
      if(fits){
        if(partners === 1){ partner.ov = 1; }
        placed = { ox: ox, oy: oy, ov: partners === 1 ? 1 : 0 };
        break;
      }
    }
    if(placed){
      sheets.push({
        cluster: cluster, ox: placed.ox, oy: placed.oy, ov: placed.ov,
        w: w, h: h, r: cr, depth: depth,
        rot: rand(-0.13, 0.13),
        wob: rand(0, TAU), wobSpd: rand(0.2, 0.48), wobAmp: rand(0.3, 1),
        accent: (Math.random() * 4) | 0,
        widths: widths,
        chip: Math.random() < 0.7
      });
    }
  }
}

/* ---------- network graph ---------- */
/* Scale the network down on smaller screens while keeping a similar web density. */
function screenAreaRatio(){
  return clamp((W * H) / (1440 * 900), 0.12, 1.12);
}
function effectiveReach(){
  return networkReach * clamp(Math.pow(screenAreaRatio(), 0.36), 0.5, 1.12);
}
function buildNetwork(){
  graphNodes = [];
  if(!networkOn) return;
  var ar = screenAreaRatio();
  var count = Math.max(8, Math.round(networkNodes * clamp(Math.pow(ar, 0.34), 0.5, 1.12)));
  var dotScale = Math.max(unit, 0.85);
  for(var i = 0; i < count; i++){
    var ang = rand(0, TAU), spd = rand(7, 19);
    graphNodes.push({
      x: rand(16, Math.max(17, W - 16)), y: rand(16, Math.max(17, H - 16)),
      vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
      r: rand(1.3, 2.6) * dotScale,
      ph: rand(0, TAU), tw: rand(0.4, 0.9)
    });
  }
}
function drawNetwork(pal, m, still){
  if(!networkOn || graphNodes.length < 1) return;
  var reach = effectiveReach();
  var ga = m.alpha;
  var lineRgb = pal.netLine;
  var fadeMin = W <= 700 ? 0.72 : 0.55;
  ctx.save();
  ctx.lineWidth = Math.max(W <= 700 ? 1.05 : 0.85, 1 * unit);
  for(var i = 0; i < graphNodes.length; i++){
    var a = graphNodes[i];
    for(var j = i + 1; j < graphNodes.length; j++){
      var b = graphNodes[j];
      var dx = b.x - a.x, dy = b.y - a.y;
      var d2 = dx * dx + dy * dy;
      if(d2 >= reach * reach) continue;
      var d = Math.sqrt(d2);
      var t = 1 - d / reach;
      var cv = centerVis((a.x + b.x) / 2, (a.y + b.y) / 2);
      var la = Math.pow(t, 1.4) * pal.netLineA * ga * (fadeMin + (1 - fadeMin) * cv);
      if(la < 0.012) continue;
      ctx.strokeStyle = rgba(lineRgb, la);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
  }
  for(var k = 0; k < graphNodes.length; k++){
    var n = graphNodes[k];
    var tw = still ? 0.85 : 0.62 + 0.38 * Math.sin(time * n.tw + n.ph);
    var da = pal.netDotA * tw * ga * (fadeMin + (1 - fadeMin) * centerVis(n.x, n.y));
    if(da < 0.015) continue;
    ctx.fillStyle = rgba(pal.netDot, da);
    ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

function makeLink(){
  if(sheets.length < 2) return null;
  var a = null, b = null, best = 1e9, tries = 0;
  var maxD = Math.min(640, Math.max(W, H) * 0.68);
  while(tries++ < 26){
    var i = (Math.random() * sheets.length) | 0;
    var j = (Math.random() * sheets.length) | 0;
    if(i === j) continue;
    var s1 = sheets[i], s2 = sheets[j];
    var dx = (s1.cluster.bx + s1.ox) - (s2.cluster.bx + s2.ox);
    var dy = (s1.cluster.by + s1.oy) - (s2.cluster.by + s2.oy);
    var d = Math.sqrt(dx * dx + dy * dy);
    if(d < 110 * unit || d > maxD) continue;
    var score = Math.abs(d - 280 * unit);
    if(score < best){ best = score; a = s1; b = s2; }
    if(score < 70) break;
  }
  if(!a){
    var idx = (Math.random() * sheets.length) | 0;
    a = sheets[idx];
    b = sheets[(idx + 1 + ((Math.random() * (sheets.length - 1)) | 0)) % sheets.length];
    if(a === b) return null;
  }
  return {
    a: a, b: b,
    bend: (Math.random() < .5 ? -1 : 1) * rand(0.14, 0.3),
    accentA: (Math.random() * 4) | 0,
    accentB: (Math.random() * 4) | 0,
    flag: Math.random() < 0.18,
    start: time,
    dur: rand(1.9, 2.9)
  };
}

function sheetCenter(s){
  var p = MODES[mode].parallax;
  var c = s.cluster;
  var cx = c.bx + Math.sin(time * c.spd + c.ph) * c.ampX;
  var cy = c.by + Math.cos(time * c.spd * 0.8 + c.ph) * c.ampY;
  return {
    x: cx + s.ox + Math.sin(time * s.wobSpd + s.wob) * s.wobAmp * 4 + par.x * s.depth * p,
    y: cy + s.oy + Math.cos(time * s.wobSpd * 0.8 + s.wob) * s.wobAmp * 3.4 + par.y * s.depth * p
  };
}
function sheetRot(s){
  return s.rot + Math.sin(time * s.wobSpd * 0.6 + s.wob) * 0.028;
}
/* Stronger at the edges, quieter behind the main content so text stays crisp. */
function centerVis(x, y){
  var sx = (x / W - 0.5) / 0.44, sy = (y / H - 0.42) / 0.46;
  return clamp((Math.sqrt(sx * sx + sy * sy) - 0.42) / 0.58, 0, 1);
}
function sheetAnchor(s){
  var c = sheetCenter(s);
  var ar = sheetRot(s);
  var cs = Math.cos(ar), sn = Math.sin(ar);
  var lx = s.w / 2, ly = -s.h / 2;
  return { x: c.x + lx * cs - ly * sn, y: c.y + lx * sn + ly * cs };
}

function drawMotes(pal, m, still){
  var ga = m.alpha;
  for(var i = 0; i < motes.length; i++){
    var mo = motes[i];
    var tw = still ? 0.65 : 0.55 + 0.45 * Math.sin(time * mo.tw + mo.ph);
    var a = pal.moteA * tw * ga;
    if(a < 0.02) continue;
    var x = mo.x * W + par.x * 4, y = mo.y * H + par.y * 4;
    if(mo.kind === 'cross'){
      var arm = mo.s * 2.3;
      ctx.strokeStyle = rgba(pal.ink, a); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x - arm, y); ctx.lineTo(x + arm, y); ctx.moveTo(x, y - arm); ctx.lineTo(x, y + arm); ctx.stroke();
    } else if(mo.kind === 'ring'){
      ctx.strokeStyle = rgba(pal.ink, a * .85); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(x, y, mo.s * 1.45, 0, TAU); ctx.stroke();
    } else {
      ctx.fillStyle = rgba(pal.ink, a);
      ctx.beginPath(); ctx.arc(x, y, mo.s * .62, 0, TAU); ctx.fill();
    }
  }
}

function drawSheet(s, pal, m){
  var c = sheetCenter(s);
  var w = s.w, h = s.h, r = w * 0.09;
  var sa = m.alpha * (0.55 + s.depth * 0.45) * (0.24 + 0.86 * centerVis(c.x, c.y));
  var accent = pal.accents[s.accent];
  var pad = 8 * unit, chip = 6.5 * unit;
  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.rotate(sheetRot(s));
  rr(-w / 2, -h / 2, w, h, r);
  ctx.fillStyle = rgba(pal.paper, pal.sheetFillA * sa);
  ctx.fill();
  ctx.save();
  rr(-w / 2, -h / 2, w, h, r);
  ctx.clip();
  ctx.fillStyle = hexA(accent, pal.sheetTopA * sa);
  ctx.fillRect(-w / 2, -h / 2, w, Math.max(2, 2.6 * unit));
  if(s.chip){
    rr(-w / 2 + pad, -h / 2 + pad * 1.55, chip, chip, 2 * unit);
    ctx.fillStyle = hexA(accent, 0.32 * sa); ctx.fill();
  }
  var tx = -w / 2 + pad + (s.chip ? chip + 4 * unit : 0);
  var ty = -h / 2 + pad * 1.55;
  ctx.fillStyle = rgba(pal.ink, 0.34 * sa);
  rr(tx, ty + chip * 0.22, w * 0.38, Math.max(1.6, 2.1 * unit), 1 * unit); ctx.fill();
  var startY = ty + Math.max(chip, 2.4 * unit) + 5 * unit;
  var gap = Math.max(3.4 * unit, h * 0.12);
  for(var k = 0; k < s.widths.length; k++){
    var ly = startY + k * gap;
    if(ly > h / 2 - pad) break;
    ctx.fillStyle = rgba(pal.ink, pal.sheetLineA * sa);
    rr(-w / 2 + pad, ly, (w - pad * 2) * s.widths[k], Math.max(1.2, 1.7 * unit), 1 * unit); ctx.fill();
  }
  ctx.restore();
  rr(-w / 2, -h / 2, w, h, r);
  ctx.lineWidth = Math.max(1.3, pal.sheetStrokeW * unit);
  ctx.strokeStyle = rgba(pal.ink, pal.sheetStrokeA * sa);
  ctx.stroke();
  ctx.restore();
}

function drawBadge(B, colB, pal, ga, R, flag, pop, alpha){
  ctx.save();
  ctx.translate(B.x, B.y);
  ctx.scale(pop, pop);
  ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU);
  ctx.fillStyle = hexA(colB, 0.96 * alpha * ga); ctx.fill();
  ctx.lineWidth = 1.2 * unit;
  ctx.strokeStyle = rgba([255, 255, 255], 0.45 * alpha * ga); ctx.stroke();
  ctx.strokeStyle = pal.badgeInk; ctx.fillStyle = pal.badgeInk;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(1.6, R * 0.22);
  ctx.globalAlpha = 0.95 * alpha * ga;
  if(flag){
    ctx.beginPath(); ctx.moveTo(0, -R * 0.44); ctx.lineTo(0, R * 0.1); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, R * 0.42, R * 0.12, 0, TAU); ctx.fill();
  } else {
    ctx.beginPath(); ctx.moveTo(-R * 0.42, R * 0.02); ctx.lineTo(-R * 0.1, R * 0.34); ctx.lineTo(R * 0.46, -R * 0.32); ctx.stroke();
  }
  ctx.restore();
}

function drawLink(link, pal, m){
  var t = (time - link.start) / link.dur;
  if(t < 0) return;
  var A = sheetAnchor(link.a), B = sheetAnchor(link.b);
  var dx = B.x - A.x, dy = B.y - A.y;
  var len = Math.sqrt(dx * dx + dy * dy) || 1;
  var C = { x: (A.x + B.x) / 2 + (-dy / len) * link.bend * len, y: (A.y + B.y) / 2 + (dx / len) * link.bend * len };
  var gaBadge = m.alpha * (0.66 + 0.34 * centerVis(B.x, B.y));
  var ga = m.alpha * (0.5 + 0.5 * centerVis((A.x + B.x) / 2, (A.y + B.y) / 2));
  var colA = pal.accents[link.accentA];
  var colB = link.flag ? pal.flag : pal.accents[link.accentB];
  var drawP = easeOutCubic(clamp(t / 0.34, 0, 1));
  var threadA = t < 0.34 ? clamp(t / 0.34, 0, 1) : (t < 0.78 ? 1 : clamp(1 - (t - 0.78) / 0.22, 0, 1));

  if(threadA > 0.01 && drawP > 0.01){
    var grad = ctx.createLinearGradient(A.x, A.y, B.x, B.y);
    grad.addColorStop(0, hexA(colA, pal.threadA * threadA * ga * .85));
    grad.addColorStop(0.55, hexA(link.flag ? colB : colA, pal.threadA * threadA * ga * .7));
    grad.addColorStop(1, hexA(colB, pal.threadA * threadA * ga));
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(1, 1.15 * unit);
    ctx.strokeStyle = grad;
    ctx.beginPath(); ctx.moveTo(A.x, A.y);
    for(var s = 1; s <= 26; s++){
      var q = qpoint(A, C, B, drawP * s / 26);
      ctx.lineTo(q.x, q.y);
    }
    ctx.stroke();
    if(drawP > 0.05){
      ctx.beginPath(); ctx.arc(A.x, A.y, 2.4 * unit, 0, TAU);
      ctx.fillStyle = hexA(colA, threadA * 0.72 * ga); ctx.fill();
    }
    ctx.restore();
  }

  if(t > 0.06 && t < 0.66){
    var pq = clamp((t - 0.08) / 0.54, 0, 1);
    var P = qpoint(A, C, B, easeInOut(pq));
    var pa = clamp(Math.min(pq / 0.12, (1 - pq) / 0.18), 0, 1);
    if(pa > 0.01){
      var glowR = 17 * unit;
      var pg = ctx.createRadialGradient(P.x, P.y, 0, P.x, P.y, glowR);
      pg.addColorStop(0, hexA(colB, pal.glowA * ga * pa));
      pg.addColorStop(1, hexA(colB, 0));
      ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(P.x, P.y, glowR, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(P.x, P.y, 5.6 * unit, 0, TAU);
      ctx.lineWidth = 1; ctx.strokeStyle = hexA(colB, 0.5 * pa * ga); ctx.stroke();
      ctx.beginPath(); ctx.arc(P.x, P.y, 2.7 * unit, 0, TAU);
      ctx.fillStyle = rgba(pal.pulseRgb, 0.86 * pa * ga); ctx.fill();
    }
  }

  if(t >= 0.6){
    var bt = clamp((t - 0.6) / 0.4, 0, 1);
    var pop = easeOutBack(clamp(bt / 0.28, 0, 1));
    var ba = clamp((1 - bt) / 0.18, 0, 1);
    if(ba > 0.01){
      var R = clamp(10.5 * unit, 8, 13);
      var bg = ctx.createRadialGradient(B.x, B.y, 0, B.x, B.y, R * 2.6);
      bg.addColorStop(0, hexA(colB, pal.glowA * 0.9 * ba * gaBadge));
      bg.addColorStop(1, hexA(colB, 0));
      ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(B.x, B.y, R * 2.6, 0, TAU); ctx.fill();
      var ringP = clamp(bt / 0.5, 0, 1);
      if(ringP < 1){
        ctx.beginPath(); ctx.arc(B.x, B.y, R * (1 + easeOutCubic(ringP) * 1.9), 0, TAU);
        ctx.lineWidth = 1.2 * unit; ctx.strokeStyle = hexA(colB, (1 - ringP) * 0.5 * gaBadge); ctx.stroke();
      }
      drawBadge(B, colB, pal, gaBadge, R, link.flag, pop, ba);
    }
  }
}

function drawStatic(){
  var pal = PAL[theme], m = MODES[mode];
  ctx.clearRect(0, 0, W, H);
  drawNetwork(pal, m, true);
  drawMotes(pal, m, true);
  for(var i = 0; i < sheets.length; i++) drawSheet(sheets[i], pal, m);
  while(links.length < m.maxLinks){
    var l = makeLink();
    if(!l) break;
    links.push(l);
  }
  for(var j = 0; j < links.length; j++){
    var lk = links[j];
    var A = sheetAnchor(lk.a), B = sheetAnchor(lk.b);
    var dx = B.x - A.x, dy = B.y - A.y;
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    var C = { x: (A.x + B.x) / 2 + (-dy / len) * lk.bend * len, y: (A.y + B.y) / 2 + (dx / len) * lk.bend * len };
    var colA = pal.accents[lk.accentA], colB = lk.flag ? pal.flag : pal.accents[lk.accentB];
    var lga = m.alpha * (0.5 + 0.5 * centerVis((A.x + B.x) / 2, (A.y + B.y) / 2));
    var grad = ctx.createLinearGradient(A.x, A.y, B.x, B.y);
    grad.addColorStop(0, hexA(colA, pal.threadA * lga * .85));
    grad.addColorStop(1, hexA(colB, pal.threadA * lga));
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineWidth = Math.max(1, 1.15 * unit); ctx.strokeStyle = grad;
    ctx.beginPath(); ctx.moveTo(A.x, A.y);
    for(var s = 1; s <= 24; s++){
      var q = qpoint(A, C, B, s / 24);
      ctx.lineTo(q.x, q.y);
    }
    ctx.stroke(); ctx.restore();
    drawBadge(B, colB, pal, m.alpha, clamp(10.5 * unit, 8, 13), lk.flag, 1, 1);
  }
}

function draw(){
  if(!motionOn){ drawStatic(); return; }
  var pal = PAL[theme], m = MODES[mode];
  ctx.clearRect(0, 0, W, H);
  drawNetwork(pal, m, false);
  drawMotes(pal, m, false);
  for(var i = 0; i < sheets.length; i++) drawSheet(sheets[i], pal, m);
  for(var k = 0; k < links.length; k++) drawLink(links[k], pal, m);
}

function update(dt){
  var m = MODES[mode];
  if(networkOn){
    var pad = 16;
    for(var g = 0; g < graphNodes.length; g++){
      var gn = graphNodes[g];
      gn.x += gn.vx * dt; gn.y += gn.vy * dt;
      if(gn.x < pad){ gn.x = pad; gn.vx = Math.abs(gn.vx); }
      else if(gn.x > W - pad){ gn.x = W - pad; gn.vx = -Math.abs(gn.vx); }
      if(gn.y < pad){ gn.y = pad; gn.vy = Math.abs(gn.vy); }
      else if(gn.y > H - pad){ gn.y = H - pad; gn.vy = -Math.abs(gn.vy); }
    }
  }
  for(var j = 0; j < motes.length; j++){
    var mo = motes[j];
    mo.x += mo.dx * dt; mo.y += mo.dy * dt;
    if(mo.y < -0.02){ mo.y = 1.02; mo.x = Math.random(); }
    else if(mo.y > 1.02){ mo.y = -0.02; mo.x = Math.random(); }
    if(mo.x < -0.02) mo.x = 1.02;
    else if(mo.x > 1.02) mo.x = -0.02;
  }
  var k = 1 - Math.exp(-dt * 3.4);
  par.x += (par.tx - par.x) * k;
  par.y += (par.ty - par.y) * k;
  linkTimer -= dt;
  if(linkTimer <= 0){
    if(links.length < m.maxLinks){
      var l = makeLink();
      if(l) links.push(l);
    }
    linkTimer = rand(m.linkEvery[0], m.linkEvery[1]);
  }
  if(links.length){
    var now = time;
    links = links.filter(function(l){ return (now - l.start) < l.dur + 0.12; });
  }
}

function frame(ts){
  if(!running) return;
  if(!lastTs) lastTs = ts;
  var dt = (ts - lastTs) / 1000;
  lastTs = ts;
  if(dt > 0.05) dt = 0.05;
  if(dt < 0) dt = 0;
  time += dt;
  update(dt);
  draw();
  rafId = requestAnimationFrame(frame);
}
function start(){
  if(running || !motionOn) return;
  running = true; lastTs = 0;
  rafId = requestAnimationFrame(frame);
}
function stop(){
  running = false;
  if(rafId) cancelAnimationFrame(rafId);
  rafId = 0;
}

function resize(){
  W = Math.max(1, window.innerWidth || docEl.clientWidth || 1);
  H = Math.max(1, window.innerHeight || docEl.clientHeight || 1);
  DPR = Math.min(window.devicePixelRatio || 1, W < 700 ? 1.5 : 1.6);
  canvas.width = Math.max(1, Math.round(W * DPR));
  canvas.height = Math.max(1, Math.round(H * DPR));
  canvas.style.width = W + 'px';
  canvas.style.height = H + 'px';
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  buildScene();
}
var resizeRaf = 0;
function onResize(){
  if(resizeRaf) cancelAnimationFrame(resizeRaf);
  resizeRaf = requestAnimationFrame(function(){ resizeRaf = 0; resize(); });
}

/* gentle pointer parallax (no spotlight/glow) */
window.addEventListener('pointermove', function(e){
  var x = clamp(e.clientX / W, 0, 1), y = clamp(e.clientY / H, 0, 1);
  par.tx = x * 2 - 1; par.ty = y * 2 - 1;
}, { passive: true });
document.addEventListener('pointerleave', function(){
  par.tx = 0; par.ty = 0;
});

window.addEventListener('resize', onResize, { passive: true });
window.addEventListener('orientationchange', onResize);
document.addEventListener('visibilitychange', function(){
  if(document.hidden){ stop(); }
  else if(motionOn){ lastTs = 0; start(); }
});

/* reduced motion: live preference changes */
var motionQuery = null;
function applyMotionPreference(){
  motionOn = !(motionQuery && motionQuery.matches);
  if(!motionOn){ stop(); drawStatic(); }
  else if(!document.hidden){ lastTs = 0; start(); }
}
try {
  motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  if(motionQuery){
    if(motionQuery.addEventListener) motionQuery.addEventListener('change', applyMotionPreference);
    else if(motionQuery.addListener) motionQuery.addListener(applyMotionPreference);
  }
} catch(e){}

/* theme updates without rebuilding the scene */
theme = docEl.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
if(window.MutationObserver){
  new MutationObserver(function(){
    var nt = docEl.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    if(nt === theme) return;
    theme = nt;
    if(!motionOn) drawStatic();
  }).observe(docEl, { attributes:true, attributeFilter:['data-theme'] });
}

/* screen mode changes rebuild the scene */
mode = screenMode();
if(window.MutationObserver){
  new MutationObserver(function(){
    var nm = screenMode();
    if(nm === mode) return;
    mode = nm;
    buildScene();
    if(motionOn && !document.hidden){ lastTs = 0; start(); }
  }).observe(bodyEl, { attributes:true, attributeFilter:['data-screen'] });
}

/* init */
motionOn = !(motionQuery && motionQuery.matches);
resize();
if(motionOn && !document.hidden) start(); else drawStatic();
})();
