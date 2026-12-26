/* ============================================================
   WILD.JS - jump with the car, and drive in the fields and on the beach

   JUMP     a button that makes the car hop, like in an old cartoon
   LAND     dirt hills, the sea at the edge of the beach, and where the world ends
   RUNWAY   the one place in town to drive as fast as the car can
   ROOFS    two jumps reach the top of the flat buildings
   RACEWAY  drive through the gate: left is the trail, right is the speedway
   TRAINS   nobody is hit: whoever is on the rails is moved off long before a train
   WAY HOME the helicopter, and cars that drive themselves back

   Plain Safari 12 JavaScript.
   ============================================================ */
(function(){
"use strict";
if(window.Wild) return;
var LOW = !!window.LEGACY, TAU = Math.PI*2, W = -70, E = 3740, N = -620, S_ = 1700, R = 180, G = 430;
var EDGE = [-3300, -4750, 7200, 1578], SEA = 1500;
/* dirt hills: x, y, how wide, how high */
var HILLS = [[-330, -480, 90, 20], [330, -900, 110, 24], [720, -1060, 95, 21], [2230, -880, 120, 27], [2640, -1010, 95, 21], [3560, -900, 110, 24], [-1500, 980, 150, 34], [-1290, 760, 110, 25], [-1240, 1130, 130, 30], [-1620, 1290, 120, 27], [-2380, 930, 160, 36], [-2230, 1260, 120, 27], [-2560, 1200, 95, 21], [1450, -1840, 130, 30], [-1400, -560, 140, 32], [-1330, -960, 110, 24], [4850, -1500, 120, 27], [5150, 1180, 95, 21], [6230, 820, 150, 34], [6300, -350, 130, 29], [500, -2780, 150, 34], [1150, -2700, 130, 30], [3400, -2700, 150, 34], [4100, -3100, 130, 29], [420, 1470, 27, 6], [560, 1472, 27, 6], [1240, 1470, 27, 6], [1390, 1472, 27, 6], [-420, 1465, 34, 8], [4100, 1465, 34, 8]];
var STRAW = [[-1200, 940], [-1180, 560], [-2480, 760], [-1480, -300], [560, -960], [2420, -960], [3980, 90], [1250, -1700], [4650, -1450], [6330, 560], [1000, -2980]];
var fix_ = null, t0 = 0, splash = 0, splish = 0, dust = 0, moo = 0, warn = 0, stuck = 0, seen = {};
function easy(){ return save.mode === 'easy'; }
function on(x, y, m){ return x > W - m && x < E + m && y > N - m; }
/* out in the open: over the rails, in the north field, or on the sand */
function field(D){ return D.x < W - 40 || D.x > E + 40 || D.y < -60 || D.y > 1436 && !(D.x > 1975 && D.x < 2240); }
function out(x, y){ return x < EDGE[0] || x > EDGE[2] || y < EDGE[1] || y > EDGE[3] && !(window.Metro && Metro.dry(x, y)); }
function ground(x, y){ var h = 0, i, q, d; if(x > -60 && x < 3700 && y > -450 && y < 1430) return 0; for(i=0; i<HILLS.length; i++){ q = HILLS[i]; d = Math.hypot(x - q[0], y - q[1]); if(d < q[2]) h = Math.max(h, q[3]*(1 + Math.cos(Math.PI*d/q[2]))/2); } return h; }

/* ============================ SPEED ============================ */
var TOPV = {sport:1250, time:1210, car:1090, jeep:1010, truck:1010, van:1010}, LEN = [170, 2540], run = 0, said = 0;
/* on the runway and pointing along it */
function strip(D){ return !D.foot && !(D.j > 60) && Math.abs(D.y + 420) < 58 && D.x > LEN[0] && D.x < LEN[1] && Math.abs(Math.sin(D.a)) < .5; }
/* as fast as the car can go, and still stop before the grass */
function fast(D){ var e = Math.cos(D.a)*(D.v < 0 ? -1 : 1) > 0 ? LEN[1] - D.x : D.x - LEN[0]; return Math.min(D.veh ? 900 : TOPV[window.Garage ? Garage.kind() : 'car'] || 900, Math.sqrt(300*300 + 2*560*Math.max(0, e - 60))); }
function speed(D, onRoad, max){
  if(D.roof) return 130; var mt = window.Metro ? Metro.speed(D) : 0; if(mt && !strip(D)) return mt; if(strip(D)) return Math.max(fast(D), 320); if(onRoad) return max; var big = window.Garage && !D.veh && Garage.rough(), v = field(D) ? big ? 460 : 370 : nearRoad(D.x, D.y) > 150 ? big ? 320 : 240 : max;
  if(D.y > SEA - 8) v = Math.min(v, (big ? 230 : 185) - (D.y - SEA)*1.1); return Math.max(v, 70);
}
/* after the pedals: a long strong pull on the runway, and good brakes at its end and on a roof */
function pull(D, v0, max, dt){
  if(D.roof && !D.j){ if(D.v > max) D.v = Math.max(max, v0 - 800*dt); return; } if(!strip(D)){ if(run > 420) done(D); run = 0; if(window.Metro && Metro.speed(D) > 330){ if(D.v > 200 && D.v > v0) D.v = Math.min(D.v, v0 + (easy() ? 300 : 340)*dt); if(D.v > max && !D.j) D.v = Math.max(max, v0 - 480*dt); return; } if(D.v > 480 && !D.j) D.v = Math.min(D.v, v0 - 620*dt); return; }
  if(D.v > 200 && D.v > v0) D.v = Math.min(D.v, v0 + (easy() ? 400 : 440)*dt); if(D.v > max) D.v = Math.max(max, v0 - 900*dt); run = Math.max(run, D.v);
  if(Math.abs(D.steer || 0) < .3 && D.v > 60) D.a = wrapA(D.a + wrapA((Math.cos(D.a) > 0 ? 0 : Math.PI) + clamp((D.y + 420)*(Math.cos(D.a) > 0 ? -1 : 1)*.004, -.12, .12) - D.a)*Math.min(1, dt*2.4));
  if(D.v > 630 && !said){ said = 1; toast('🛩️ 63 miles per hour! This is when the Cessna lifts off'); } if(run > 420 && D.v < run*.55) done(D);
}
function done(D){ var m = Math.round(run/10), L = Life.saved(), old = L.runway || 0; run = 0; said = 0; Life.pop('🏁 ' + m + ' mph!', '#ffd479'); Audio_.sparkle && Audio_.sparkle(); if(m > old){ L.runway = m; try{ persist(); }catch(e){} toast(old ? '🏁 ' + m + ' mph! That is ' + (m - old) + ' more than before' : '🏁 ' + m + ' miles per hour on the runway!'); Life.remember('runway', '🏁', 'I drove ' + m + ' miles per hour on the runway'); } }

/* ============================ ROOFS ============================ */
/* how high the flat roofs are. The other places have pointed roofs */
var TOPS = {airport:47, police:53, salon:49, records:53, grocery:60, icecream:52, cars:58}, CANOPY = null;
function tops(){ if(CANOPY) return; PLACES.forEach(function(p){ if(TOPS[p.id]) p.top = TOPS[p.id]; if(p.id === 'gas') CANOPY = {id:'gas', name:p.name, x:p.x + 14, y:p.y + 6, w:190, h:112, top:66}; }); }
/* the roof under somebody who is at height h, or null */
function roof(x, y, h){ if(!(h > 7)) return null; tops(); var L = SOLID(), i, q, b = null; for(i=-1; i<L.length; i++){ q = i < 0 ? CANOPY : L[i]; if(!q || !q.top || h < q.top - 12 || b && b.top >= q.top) continue; if(x > q.x - 10 && x < q.x + q.w + 10 && y > q.y - 10 && y < q.y + q.h + 10) b = q; } return b; }
/* somebody landed on a roof, with a car or on foot */
function onTop(q){
  if(!q.id || !TOPS[q.id] && q.id !== 'gas'){ if(!seen.top){ seen.top = 1; toast('🏙️ You are on the roof!'); } return; } var L = Life.saved(), R = L.roofs = L.roofs || {}, n, all = Object.keys(TOPS).length + 1; if(R[q.id]){ if(!seen['r' + q.id]){ seen['r' + q.id] = 1; toast('🏙️ On the roof: ' + q.name); } return; }
  R[q.id] = 1; seen['r' + q.id] = 1; n = Object.keys(R).length; Life.biz().coins += n === all ? 10 : 1; try{ persist(); }catch(e){} Life.pop('⭐ Roof ' + n + ' of ' + all + '!', '#ffd479'); Audio_.great(); toast(n === all ? '🏙️ You have been on every flat roof! 10 coins' : '🏙️ The roof of the ' + q.name.toLowerCase() + '! That is ' + n + ' of ' + all + ' flat roofs'); Life.remember('roof', '🏙️', 'I jumped onto the roof of the ' + q.name.toLowerCase());
}

/* ============================ THE GATE OF THE RACEWAY ============================ */
var FORK = [[0, 'dirt', '⛰️ Off-road trail'], [180, 'oval', '🏁 Speedway']];
var gateT = -99;
function fork(D){
  if(!window.Race || !Race.roll || Race.on || overlay) return; if(D.y < -40 && D.y > -150 && D.x > 50 && D.x < 130) gateT = t0; if(D.auto || D.j > 30 || Math.abs(D.v) < 20) return;
  var just = t0 - gateT < 7; if(D.y > (just ? -178 : -205) || D.y < (just ? -300 : -262) || !just && Math.sin(D.a) > -.2) return;      // straight through the gate she may turn as sharply as she likes
  FORK.forEach(function(f){ if(Math.abs(D.x - f[0]) < (just ? 62 : 46) && !Race.on) Race.roll(f[1]); });
}

function up(D){ return !!(D && !D.foot && (D.j || 0) > 1.5); }

/* ============================ JUMP ============================ */
function can(){ var D = dv2; return D && !D.foot && scene === 'drive' && !overlay && !D.slide && D.work === undefined && !D.held && !(window.Train && Train.on) && !(window.Sleigh && Sleigh.on) && !(window.Times && Times.on); }
function jump(k){ var D = dv2; if(!can()) return false; if(up(D)){ if(D.hops >= 2 || !D.hops){ D.want = D.t + .18; return false; } D.hops = 2; D.vh = 215*(k || 1); D.hop = 1; Audio_.sweep(300, 860, .24, 'triangle', .13); Life.spray(D.x, D.y, LOW ? 5 : 12, ['#ffffff', '#ffd479', '#7fe6ff'], D.h); return true; } D.hops = 1; D.vh = 200*(k || 1); D.h = (D.h || 0) + .5; D.hop = 1; D.t_up = 0; Audio_.sweep(170, 520, .22, 'triangle', .13); if(Audio_.noise) Audio_.noise(.16, 500, .8, .14, 'lowpass'); return true; }
function land(D, fall, G_){
  var a = D.t_up || 0; D.t_up = 0; if(fall < 40) return; Audio_.noise(.2, 190, .8, Math.min(.4, fall/420), 'lowpass'); if(D.y > SEA - 6) water(D, 16, 1); else if(nearRoad(D.x, D.y) > 60) Life.spray(D.x, D.y, 8, D.y > 1436 ? ['#ecd497', '#e0c27c'] : Life.white() ? ['#ffffff', '#e6eff4'] : ['#c9b98a', '#9a7a4a'], 2);
  if(D.roof){ onTop(D.roof); D.v *= .6; return; }
  if(a > 1.05){ Life.pop('🦅 ' + a.toFixed(1) + ' seconds in the air!', '#ffd479'); Audio_.sparkle && Audio_.sparkle(); }
  // on top of a parked car or a time machine: boing, and off again
  if(SOLID().some(function(h){ return h.low && h.show && D.x > h.x - 10 && D.x < h.x + h.w + 10 && D.y > h.y - 10 && D.y < h.y + h.h + 10; })){ D.vh = 170; D.h = G_ + 1; D.v = Math.max(Math.abs(D.v), 90)*(D.v < 0 ? -1 : 1); Audio_.sweep(200, 620, .25, 'sine', .14); Life.pop('Boing!', '#ffffff'); }
}
function water(D, n, big){ var c = Math.cos(D.a), s = Math.sin(D.a), k; for(k=-1; k<2; k+=2) Life.spray(D.x + c*8 - s*20*k, D.y + s*8 + c*20*k, Math.max(1, Math.round(n/2)), ['#ffffff', '#dff4ff', '#a8e2f3'], 1, .5); if(big && splash <= 0){ splash = .5; Audio_.noise(.5, 1100, .8, .26, 'lowpass'); } }

/* ============================ EVERY MOMENT ============================ */
function tick(D, dt){
  var g, v = Math.abs(D.v), i, q; if(D.foot){ D.h = D.vh = D.j = 0; trains(D, dt, 26); return; } t0 += dt; splash -= dt; dust -= dt; moo -= dt; warn -= dt;
  D.vh = (D.vh || 0) - G*dt; D.h = (D.h || 0) + D.vh*dt; q = roof(D.x, D.y, Math.max(D.h, D.h - D.vh*dt)); g = q ? q.top : ground(D.x, D.y); D.roof = q && D.h < q.top + 60 ? q : null;
  // a high road: the freeway, a ramp or the train bridge. The wheels stay on it unless she jumps
  var dk = !q && window.Metro ? Metro.deck(D.x, D.y, Math.max(D.h, D.h - D.vh*dt)) : null; if(dk && dk.h >= g){ g = dk.h; D.deck = dk.r.id; D.slope = Math.atan(dk.m)*(Math.cos(D.a - dk.a) > 0 ? 1 : -1); if(!D.hop && D.h - g < 14 && D.h > g){ D.h = g; D.vh = 0; } } else { D.deck = ''; D.slope = 0; }
  if(D.h <= g){ var was = D.t_up || 0, fall = -D.vh; D.h = g; D.vh = q || D.deck || Math.abs(g - (D.g0 || 0)) > 12 ? 0 : clamp((g - (D.g0 || 0))/dt, -200, 170); D.hops = 0; if(was > .1) land(D, fall, g); D.t_up = 0; D.hop = 0; if(D.want > D.t){ D.want = 0; jump(); } } else if(D.h > g + 1) D.t_up = (D.t_up || 0) + dt;
  if(q && D.h > g + 2 && D.hops === 2 && v > 90) D.v -= (D.v < 0 ? -1 : 1)*460*dt;      // over a roof the second jump floats, so she comes down on it
  D.g0 = g; D.j = D.h - g; if(D.j < 1.5 && !D.hop) D.j = 0;
  D.rough = D.j ? 0 : D.roof ? .15 : D.deck && D.deck !== 'rail' ? .05 : nearRoad(D.x, D.y) < 76 ? (D.rum ? .35 : .05) : D.y > 1436 ? .45 : 1; if(!D.j && !(D.g0 > 30) && rail(D.x, D.y) < 22 && !(D.x < 0 && Math.abs(D.y - 800) < 45)) D.rough = 3;      // over the wooden ties
  // sand, grass and the sea
  if(!D.j && !D.roof && !D.deck && v > 50){
    if(D.y > SEA - 6){ splish -= dt; if(splish <= 0){ splish = .06; water(D, LOW ? 1 : 2, splash <= 0); }; if(!seen.sea){ seen.sea = 1; toast('🌊 Splash! The water makes the car slower'); } }
    else if(field(D) && dust <= 0){ dust = LOW ? .16 : .07; Life.spray(D.x - Math.cos(D.a)*20, D.y - Math.sin(D.a)*20, 1, D.y > 1436 ? ['#ecd497', '#e0c27c'] : Life.white() ? ['#ffffff'] : ['#c9b98a', '#8fbf62'], 2); }
    for(i=0; i<STRAW.length; i++){ q = STRAW[i]; if(Math.hypot(q[0] - D.x, q[1] - D.y) < 34 && moo <= 0){ moo = .8; Life.spray(D.x, D.y, 22, ['#e6c35a', '#f3dc8a', '#c9a23c'], 10); Audio_.noise(.3, 2400, .8, .2, 'highpass'); D.v *= .8; } }
  }
  fork(D); if(window.Race && Race.on) return;
  if(field(D) && !strip(D) && !seen.field && !D.mq && !D.deck && Math.abs(D.y - 1470) > 50 && D.x < W - 60){ seen.field = 1; toast('🌾 The open field! Drive anywhere, and jump over the hills'); }
  // a car that drives itself hops over the fence, and is not left behind a barn
  if(D.auto || D.goal){ if(v > 40 && !D.j && fence(D.x + Math.cos(D.a)*46, D.y + Math.sin(D.a)*46) && !fence(D.x, D.y)){ D.v = Math.max(D.v, 190); jump(); } if(D.auto && field(D)){ stuck = v < 12 ? stuck + dt : 0; if(stuck > 2.5){ stuck = 0; home(); } } }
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
/* somebody on foot is moved off. For cars the train slows down by itself: see train.js */
function trains(D, dt, m){
  if(!window.Train || Train.on || D.y > 1600 || Math.abs(D.x - W) < 90 && D.y > 740 && D.y < 860) return; var q = near_(D.x, D.y), dx = D.x - q[0], dy = D.y - q[1], l = Math.hypot(dx, dy); if(l > m + 14) return;
  if(!Train.close_(q[0], q[1], l < m ? 330 : 90)) return; if(l < .5){ dx = -Math.sin(D.a); dy = Math.cos(D.a); l = 1; } dx /= l; dy /= l;
  var to = D.v*(Math.cos(D.a)*dx + Math.sin(D.a)*dy); if(l < m - 6 && to < -40 && l > 1 && Train.close_(q[0], q[1], 90) === 0){ dx = -dx; dy = -dy; }       // already going across: help her on
  if(l < m){ D.x += dx*230*dt; D.y += dy*230*dt; D.goal = null; if(!D.foot && !up(D)){ D.vh = 120; D.h = (D.h || 0) + .5; } if(warn <= 0){ warn = 4; toast('⚠️ Off the tracks! A train is coming'); Train.whistle(); sayEn('Off the tracks! A train is coming.'); } }
  else if(to < 0){ D.v *= .8; D.x += dx*60*dt; D.y += dy*60*dt; }
}

/* ============================ WHAT STANDS OUT THERE ============================ */
function solids(){
  tops();
  if(!fix_){ fix_ = [{id:'barn', x:1500, y:-942, w:140, h:96}, {x:1666, y:-924, w:48, h:48}, {x:1080, y:-672, w:760, h:8, low:1}, {x:2960, y:-810, w:370, h:164}, {x:2960, y:-594, w:370, h:160}, {x:3790, y:820, w:70, h:110}, {x:1112, y:-233, w:36, h:36}, {id:'gate', name:'Raceway', x:0, y:-90, w:50, h:120, top:60}, {id:'gate', name:'Raceway', x:130, y:-90, w:50, h:120, top:60}]; }
  var L = window.Trouble && Trouble.barn() ? fix_.slice(1) : fix_, i, n; if(window.Metro) L = L.concat(Metro.solids()); if(dv2 && dv2.y < -600 && window.Train && Train.herd){ L = L.concat(Train.herd().map(function(c){ return {x:c[0] - 14, y:c[1] - 14, w:28, h:28, cow:1}; })); }
  return L;
}
function hit(h){ if(h.cow && moo <= 0){ moo = 1.6; Audio_.sweep(190, 120, .7, 'sawtooth', .07); Life.pop('🐄 Moo!', '#ffffff'); } }

/* ============================ THE WAY HOME ============================ */
function home(){
  var D = dv2, b = null, bd = 1e9, r, i, mh = window.Metro && Metro.far(D.x, D.y) && Metro.home(D); if(mh){ D.x = mh.p.x; D.y = mh.p.y; D.a = mh.a; D.v = 0; D.h = 60; D.vh = D.g0 = 0; D.deck = ''; D.hop = 1; D.auto = D.goal = null; Audio_.sweep(300, 700, .4, 'sine', .08); toast('🚁 Back on ' + mh.n); return; } for(i=0; i<ROADS.length; i++){ r = ROADS[i]; if(!r.name) continue; var px = clamp(D.x, Math.min(r.x1, r.x2), Math.max(r.x1, r.x2)), py = clamp(D.y, Math.min(r.y1, r.y2), Math.max(r.y1, r.y2)), d = Math.hypot(D.x - px, D.y - py); if(d < bd){ bd = d; b = [px, py, r]; } }
  if(!b) return; var hor = b[2].y1 === b[2].y2; D.a = hor ? 0 : Math.PI/2; D.x = b[0] + (hor ? 0 : -City.lane(b[2], 1)); D.y = b[1] + (hor ? City.lane(b[2], 1) : 0); D.v = 0; D.h = 60; D.vh = 0; D.g0 = 0; D.hop = 1; D.auto = D.goal = null; Audio_.sweep(300, 700, .4, 'sine', .08); toast('🚁 Back on ' + b[2].name);
}
function chips(want, D){ if(!D.foot && field(D) && !D.mq && (D.x < W - 40 || D.x > E + 40 || D.y < -120)) want.unshift(['wildhome', '🚁 Back to the road']); }
function act(id){ if(id !== 'wildhome') return false; home(); return true; }

/* ============================ MODELS ============================ */
function world(F, S, xm, labels){
  // behind the gate of the raceway the road splits in two
  [[90, -140, 90, -170], [90, -170, 0, -235], [90, -170, 180, -235], [90, -170, 90, -345]].forEach(function(q, n){ var l = Math.hypot(q[2] - q[0], q[3] - q[1]), m = Math.ceil(l/9), i; for(i=0; i<=m; i++) F.disc(lerp(q[0], q[2], i/m), lerp(q[1], q[3], i/m), n === 3 ? 20 : 33, n === 3 ? xm ? '#cfd6da' : '#9a938a' : '#5a626b', 0, 12); });
  FORK.forEach(function(f, n){ var x = f[0], c = n ? '#d9302f' : '#c2703a', i; S.box(x - 44, x - 38, 0, 62, -246, -240, '#e8ecef'); S.box(x + 38, x + 44, 0, 62, -246, -240, '#e8ecef'); S.box(x - 46, x + 46, 48, 70, -247, -239, c); for(i=0; i<10; i++) S.box(x - 45 + i*9, x - 36 + i*9, 70, 76, -247, -239, i % 2 ? '#1d232b' : '#ffffff'); if(labels) labels.push({x:x, y:-240, h:84, t:f[2], m:620}); });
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
window.Wild = {tick:tick, jump:jump, up:up, field:field, out:out, speed:speed, solids:solids, hit:hit, ground:ground, world:world, flat:flat, chips:chips, act:act, home:home, pull:pull, roof:roof, onTop:onTop, strip:strip, EDGE:EDGE, _:{TOPS:TOPS, fast:fast, HILLS:HILLS, STRAW:STRAW, rail:rail, near:near_}};
})();
