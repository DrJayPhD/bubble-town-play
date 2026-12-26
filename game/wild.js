/* ============================================================
   WILD.JS - jump with the car, and drive in the fields and on the beach

   JUMP     a button that makes the car hop, like in an old cartoon
   LAND     dirt hills, the sea at the edge of the beach, and where the world ends
   TRAINS   nobody is hit: whoever is on the rails is moved off long before a train
   WAY HOME the helicopter, and cars that drive themselves back

   Plain Safari 12 JavaScript.
   ============================================================ */
(function(){
"use strict";
if(window.Wild) return;
var LOW = !!window.LEGACY, TAU = Math.PI*2, W = -70, E = 3740, N = -620, S_ = 1700, R = 180, G = 430;
var EDGE = [-1150, -1250, 4750, 1578], SEA = 1500;
/* dirt hills: x, y, how wide, how high */
var HILLS = [[-430, 250, 95, 21], [-640, 560, 120, 27], [-450, 960, 90, 20], [-800, 930, 110, 24], [-700, -120, 130, 29], [-330, -480, 90, 20], [330, -900, 110, 24], [720, -1060, 95, 21], [2230, -880, 120, 27], [2640, -1010, 95, 21], [3560, -900, 110, 24], [4060, -330, 130, 29], [4260, 250, 95, 21], [4030, 560, 105, 23], [4330, 1010, 120, 27], [420, 1470, 27, 6], [560, 1472, 27, 6], [2560, 1470, 27, 6], [2720, 1472, 27, 6], [-420, 1465, 34, 8], [4100, 1465, 34, 8]];
var STRAW = [[-560, 380], [-520, 1080], [-880, 620], [-930, 100], [560, -960], [2420, -960], [3980, 90], [4180, 760], [4480, 520]];
var fix_ = null, t0 = 0, splash = 0, splish = 0, dust = 0, moo = 0, warn = 0, stuck = 0, seen = {};
function easy(){ return save.mode === 'easy'; }
function on(x, y, m){ return x > W - m && x < E + m && y > N - m; }
/* out in the open: over the rails, in the north field, or on the sand */
function field(D){ return D.x < W - 40 || D.x > E + 40 || D.y < -60 || D.y > 1436 && !(D.x > 1975 && D.x < 2240); }
function out(x, y){ return x < EDGE[0] || x > EDGE[2] || y < EDGE[1] || y > EDGE[3]; }
function ground(x, y){ var h = 0, i, q, d; if(x > -60 && x < 3700 && y > -450 && y < 1430) return 0; for(i=0; i<HILLS.length; i++){ q = HILLS[i]; d = Math.hypot(x - q[0], y - q[1]); if(d < q[2]) h = Math.max(h, q[3]*(1 + Math.cos(Math.PI*d/q[2]))/2); } return h; }

/* ============================ SPEED ============================ */
function speed(D, onRoad, max){
  if(onRoad) return max; var big = window.Garage && !D.veh && Garage.rough(), v = field(D) ? big ? 320 : 265 : nearRoad(D.x, D.y) > 150 ? big ? 260 : 190 : max;
  if(D.y > SEA - 8) v = Math.min(v, (big ? 230 : 185) - (D.y - SEA)*1.1); return Math.max(v, 70);
}
function up(D){ return !!(D && !D.foot && (D.j || 0) > 1.5); }

/* ============================ JUMP ============================ */
function can(){ var D = dv2; return D && !D.foot && scene === 'drive' && !overlay && !D.slide && D.work === undefined && !D.held && !(window.Train && Train.on) && !(window.Sleigh && Sleigh.on) && !(window.Times && Times.on); }
function jump(k){ var D = dv2; if(!can()) return false; if(up(D)){ D.want = D.t + .18; return false; } D.vh = 200*(k || 1); D.h = (D.h || 0) + .5; D.hop = 1; D.t_up = 0; Audio_.sweep(170, 520, .22, 'triangle', .13); if(Audio_.noise) Audio_.noise(.16, 500, .8, .14, 'lowpass'); return true; }
function land(D, fall, G_){
  var a = D.t_up || 0; D.t_up = 0; if(fall < 40) return; Audio_.noise(.2, 190, .8, Math.min(.4, fall/420), 'lowpass'); if(D.y > SEA - 6) water(D, 16, 1); else if(nearRoad(D.x, D.y) > 60) Life.spray(D.x, D.y, 8, D.y > 1436 ? ['#ecd497', '#e0c27c'] : Life.white() ? ['#ffffff', '#e6eff4'] : ['#c9b98a', '#9a7a4a'], 2);
  if(a > 1.05){ Life.pop('🦅 ' + a.toFixed(1) + ' seconds in the air!', '#ffd479'); Audio_.sparkle && Audio_.sparkle(); }
  // on top of a parked car or a time machine: boing, and off again
  if(SOLID().some(function(h){ return h.low && h.show && D.x > h.x - 10 && D.x < h.x + h.w + 10 && D.y > h.y - 10 && D.y < h.y + h.h + 10; })){ D.vh = 170; D.h = G_ + 1; D.v = Math.max(Math.abs(D.v), 90)*(D.v < 0 ? -1 : 1); Audio_.sweep(200, 620, .25, 'sine', .14); Life.pop('Boing!', '#ffffff'); }
}
function water(D, n, big){ var c = Math.cos(D.a), s = Math.sin(D.a), k; for(k=-1; k<2; k+=2) Life.spray(D.x + c*8 - s*20*k, D.y + s*8 + c*20*k, Math.max(1, Math.round(n/2)), ['#ffffff', '#dff4ff', '#a8e2f3'], 1, .5); if(big && splash <= 0){ splash = .5; Audio_.noise(.5, 1100, .8, .26, 'lowpass'); } }

/* ============================ EVERY MOMENT ============================ */
function tick(D, dt){
  var g, v = Math.abs(D.v), i, q; if(D.foot){ D.h = D.vh = D.j = 0; trains(D, dt, 26); return; } t0 += dt; splash -= dt; dust -= dt; moo -= dt; warn -= dt;
  g = ground(D.x, D.y); D.vh = (D.vh || 0) - G*dt; D.h = (D.h || 0) + D.vh*dt;
  if(D.h <= g){ var was = D.t_up || 0, fall = -D.vh; D.h = g; D.vh = clamp((g - (D.g0 || 0))/dt, -200, 170); if(was > .1) land(D, fall, g); D.t_up = 0; D.hop = 0; if(D.want > D.t){ D.want = 0; jump(); } } else if(D.h > g + 1) D.t_up = (D.t_up || 0) + dt;
  D.g0 = g; D.j = D.h - g; if(D.j < 1.5 && !D.hop) D.j = 0;
  D.rough = D.j ? 0 : nearRoad(D.x, D.y) < 76 ? (D.rum ? .35 : .05) : D.y > 1436 ? .45 : 1; if(!D.j && rail(D.x, D.y) < 16 && Math.abs(D.y - 800) > 45) D.rough = 1.8;
  // sand, grass and the sea
  if(!D.j && v > 50){
    if(D.y > SEA - 6){ splish -= dt; if(splish <= 0){ splish = .06; water(D, LOW ? 1 : 2, splash <= 0); }; if(!seen.sea){ seen.sea = 1; toast('🌊 Splash! The water makes the car slower'); } }
    else if(field(D) && dust <= 0){ dust = LOW ? .16 : .07; Life.spray(D.x - Math.cos(D.a)*20, D.y - Math.sin(D.a)*20, 1, D.y > 1436 ? ['#ecd497', '#e0c27c'] : Life.white() ? ['#ffffff'] : ['#c9b98a', '#8fbf62'], 2); }
    for(i=0; i<STRAW.length; i++){ q = STRAW[i]; if(Math.hypot(q[0] - D.x, q[1] - D.y) < 34 && moo <= 0){ moo = .8; Life.spray(D.x, D.y, 22, ['#e6c35a', '#f3dc8a', '#c9a23c'], 10); Audio_.noise(.3, 2400, .8, .2, 'highpass'); D.v *= .8; } }
  }
  if(field(D) && !seen.field && Math.abs(D.y - 1470) > 50 && D.x < W - 60){ seen.field = 1; toast('🌾 The open field! Drive anywhere, and jump over the hills'); }
  // a car that drives itself hops over the fence, and is not left behind a barn
  if(D.auto || D.goal){ if(v > 40 && !D.j && fence(D.x + Math.cos(D.a)*46, D.y + Math.sin(D.a)*46) && !fence(D.x, D.y)){ D.v = Math.max(D.v, 190); jump(); } if(D.auto && field(D)){ stuck = v < 12 ? stuck + dt : 0; if(stuck > 2.5){ stuck = 0; home(); } } }
  trains(D, dt, 44);
}
/* the white fences beside the rails on the west side */
function fence(x, y){ return Math.abs(x - W) < 34 && y > -100 && y < 1590 && !(y > 760 && y < 840); }

/* ============================ TRAINS ============================ */
/* how far the middle of the rails is */
function rail(x, y){ var q = near_(x, y); return Math.hypot(q[0] - x, q[1] - y); }
function near_(x, y){
  var a = W + R, b = E - R, c = N + R, d = S_ - R, qx = clamp(x, a, b), qy = clamp(y, c, d), dx = x - qx, dy = y - qy, l = Math.hypot(dx, dy); if(l > .01) return [qx + dx/l*R, qy + dy/l*R];
  var m = [x - W, E - x, y - N, S_ - y], i = m.indexOf(Math.min.apply(null, m)); return i === 0 ? [W, y] : i === 1 ? [E, y] : i === 2 ? [x, N] : [x, S_];
}
function trains(D, dt, m){
  if(!window.Train || Train.on || D.y > 1600 || Math.abs(D.x - W) < 90 && D.y > 740 && D.y < 860) return; var q = near_(D.x, D.y), dx = D.x - q[0], dy = D.y - q[1], l = Math.hypot(dx, dy); if(l > m + 14) return;
  if(!Train.close_(q[0], q[1], l < m ? 330 : 90)) return; if(l < .5){ dx = -Math.sin(D.a); dy = Math.cos(D.a); l = 1; } dx /= l; dy /= l;
  var to = D.v*(Math.cos(D.a)*dx + Math.sin(D.a)*dy); if(l < m - 6 && to < -40 && l > 1 && Train.close_(q[0], q[1], 90) === 0){ dx = -dx; dy = -dy; }       // already going across: help her on
  if(l < m){ D.x += dx*230*dt; D.y += dy*230*dt; D.goal = null; if(!D.foot && !up(D)){ D.vh = 120; D.h = (D.h || 0) + .5; } if(warn <= 0){ warn = 4; toast('⚠️ Off the tracks! A train is coming'); Train.whistle(); sayEn('Off the tracks! A train is coming.'); } }
  else if(to < 0){ D.v *= .8; D.x += dx*60*dt; D.y += dy*60*dt; }
}

/* ============================ WHAT STANDS OUT THERE ============================ */
function solids(){
  if(!fix_){ fix_ = [{x:1500, y:-942, w:140, h:96}, {x:1666, y:-924, w:48, h:48}, {x:1080, y:-672, w:760, h:8, low:1}, {x:2960, y:-810, w:370, h:376}, {x:3790, y:820, w:70, h:110}, {x:1112, y:-233, w:36, h:36}]; }
  var L = fix_, i, n; if(dv2 && dv2.y < -600 && window.Train && Train.herd){ L = fix_.concat(Train.herd().map(function(c){ return {x:c[0] - 14, y:c[1] - 14, w:28, h:28, cow:1}; })); }
  return L;
}
function hit(h){ if(h.cow && moo <= 0){ moo = 1.6; Audio_.sweep(190, 120, .7, 'sawtooth', .07); Life.pop('🐄 Moo!', '#ffffff'); } }

/* ============================ THE WAY HOME ============================ */
function home(){
  var D = dv2, b = null, bd = 1e9, r, i; for(i=0; i<ROADS.length; i++){ r = ROADS[i]; if(!r.name) continue; var px = clamp(D.x, Math.min(r.x1, r.x2), Math.max(r.x1, r.x2)), py = clamp(D.y, Math.min(r.y1, r.y2), Math.max(r.y1, r.y2)), d = Math.hypot(D.x - px, D.y - py); if(d < bd){ bd = d; b = [px, py, r]; } }
  if(!b) return; var hor = b[2].y1 === b[2].y2; D.a = hor ? 0 : Math.PI/2; D.x = b[0] + (hor ? 0 : -City.lane(b[2], 1)); D.y = b[1] + (hor ? City.lane(b[2], 1) : 0); D.v = 0; D.h = 60; D.vh = 0; D.g0 = 0; D.hop = 1; D.auto = D.goal = null; Audio_.sweep(300, 700, .4, 'sine', .08); toast('🚁 Back on ' + b[2].name);
}
function chips(want, D){ if(!D.foot && field(D) && (D.x < W - 40 || D.x > E + 40 || D.y < -120)) want.unshift(['wildhome', '🚁 Back to town']); }
function act(id){ if(id !== 'wildhome') return false; home(); return true; }

/* ============================ MODELS ============================ */
function world(F, S, xm){
  var c1 = xm ? '#eef4f8' : '#b58a55', c2 = xm ? '#d9e6ee' : '#c79a62', n = LOW ? 5 : 8, m = LOW ? 12 : 22;
  HILLS.forEach(function(q){ var sand = q[1] > 1430, a1 = sand ? '#e6cc8c' : c1, a2 = sand ? '#efd9a2' : c2, i, j; F.disc(q[0], q[1], q[2] + 7, a2, 0, 18);
    function H(d){ return q[3]*(1 + Math.cos(Math.PI*d))/2; } function P(d, k){ var a = k/m*TAU; return [q[0] + Math.cos(a)*d*q[2], H(d) + .3, q[1] + Math.sin(a)*d*q[2]]; }
    for(i=0; i<n; i++) for(j=0; j<m; j++){ var d = (i + .5)/n, sl = q[3]*Math.PI/2*Math.sin(Math.PI*d)/q[2], a = (j + .5)/m*TAU, l = Math.hypot(sl, 1), N_ = [Math.cos(a)*sl/l, 1/l, Math.sin(a)*sl/l]; S.quad(P(i/n, j), P((i + 1)/n, j), P((i + 1)/n, j + 1), P(i/n, j + 1), N_, S.col(i % 2 ? a1 : a2)); } });
  STRAW.forEach(function(q){ S.cone(q[0], 0, 15, q[1], 19, 13, '#e6c35a', 9); S.cone(q[0], 15, 25, q[1], 13, 2, '#f0d47c', 9); });
  // tracks in the grass, and foam where the sea begins
  if(!xm) for(var k=0; k<(LOW ? 30 : 70); k++) F.disc(-1100 + (k*431) % 5800, -1200 + (k*k*37 + k*211) % 560, 16 + k*7 % 34, '#6cb54c', 0, 7);
}
function flat(g, sx, sy, z){ HILLS.forEach(function(q){ var x = sx(q[0]), y = sy(q[1]), r = q[2]*z, i; if(x < -r || y < -r || x > VW + r || y > VH + r) return; for(i=0; i<3; i++){ g.fillStyle = q[1] > 1430 ? ['#e0c27c', '#ead296', '#f3e2b4'][i] : ['#a87d4a', '#bd915c', '#d0a873'][i]; g.beginPath(); g.arc(x, y, r*(1 - i*.3), 0, 7); g.fill(); } }); STRAW.forEach(function(q){ g.fillStyle = '#e6c35a'; g.beginPath(); g.arc(sx(q[0]), sy(q[1]), 17*z, 0, 7); g.fill(); }); }

addEventListener('keydown', function(e){ if(e.repeat || scene !== 'drive' || overlay || String(e.key).toLowerCase() !== 'j') return; if(window.Race && Race.on){ Race.jump(); return; } jump(); });
window.Wild = {tick:tick, jump:jump, up:up, field:field, out:out, speed:speed, solids:solids, hit:hit, ground:ground, world:world, flat:flat, chips:chips, act:act, home:home, EDGE:EDGE, _:{HILLS:HILLS, STRAW:STRAW, rail:rail, near:near_}};
})();
