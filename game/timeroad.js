/* ============================================================
   Bubble Town: the Comet in other times.

     HOME   she has to race home. A dusty trail with a T. rex who wants
            to play chase, or the beach of long ago with dolphins.
            Fast driving fills the clock; it never empties, so everybody
            gets home, even with hands off the stick
     FLY    in the future the Comet flies: stick up is up, eight rings
            in the sky, BOOST is fast enough to go home
   The state is S.road inside times.js. Linked friends see each other
   (tm in myState, with 1 for flying and 2 for the road).
   Plain Safari 12 JavaScript.
   ============================================================ */
(function(){
"use strict";
if(window.TimeRoad) return;
var TAU = Math.PI*2, LOW = !!window.LEGACY, API = window.TimeRoad = {}, L = 4800, HALF = 95, CAR = {name:'The Comet'}, MID = [500, -40];
var RINGS = [[880, 500, 130], [1330, 150, 190], [1380, -420, 250], [830, -770, 330], [250, -790, 360], [-330, -520, 280], [-420, 60, 200], [120, 520, 150]];
/* towers: x, y, how wide, how high. The first seven are in the city of times.js */
var TOWERS = [[-160, -260, 60, 300], [30, -320, 74, 420], [250, -260, 54, 260], [470, -420, 90, 560], [720, -280, 62, 350], [930, -340, 80, 470], [1160, -240, 58, 290]], FAR = [];
(function(){ for(var i=0; i<(LOW ? 14 : 24); i++){ var a = i/(LOW ? 14 : 24)*TAU + .1, r = 1290 + (i*173) % 400; FAR.push([MID[0] + Math.cos(a)*r, MID[1] + Math.sin(a)*r, 62 + i*37 % 50, 240 + i*97 % 330]); } })();
var ERA = {
  dino:{sky:['#f7d9a8', '#6fb7c9'], ask:'Hold on tight! T. rex sees the Comet, and he wants to play chase. Go fast to fill the clock!', bump:['era:rlog', 'era:rrock'], tx:function(k){ var y = 67e6*(1 - k); return y > 1e6 ? Math.round(y/1e5)/10 + ' million years to go' : comma(Math.round(y/1e4)*1e4) + ' years to go'; },
    see:[[.18, '🐴 The first horses! As small as a dog'], [.5, '🌾 Now grass grows everywhere'], [.93, '🐘 Here come the mammoths!']]},
  past:{sky:['#dff3f5', '#59b4dc'], ask:'Nobody is on this long beach, so we can go fast. Fill the clock, and look at the dolphins!', bump:['era:rlog', 'era:rpool'], tx:function(k){ var y = (Life.date || new Date()).getFullYear(); return 'The year ' + Math.round(y - 600*(1 - k)); },
    see:[[.31, '🔭 1609: Galileo looks at the moon'], [.6, '🎈 1783: the first balloon ride'], [.8, '✈️ 1903: the first airplane!'], [.905, '🌙 1969: people walk on the moon']]}
};
function $(x){ return document.getElementById(x); }
function easy(){ return save.mode === 'easy'; }
function S_(){ return Times._().S; }
function mod(a, n){ return ((a % n) + n) % n; }
function comma(n){ return String(n).replace(/\B(?=(\d{3})+$)/g, ','); }
function say(r, t){ r.say = t; r.sayT = Math.max(2.4, t.length*.066); sayEn(t, CAR); }
function pop(r, t, c){ r.pop = {t:t, c:c || '#ffd479', k:0}; }
/* the middle of the road. It repeats every L */
function cy(s){ var q = s/L*TAU; return 110*Math.sin(q*2) + 40*Math.sin(q*5 + 1); }
function at(s, lat){ var a = Math.atan2(cy(s + 6) - cy(s - 6), 12); return {x:s - Math.sin(a)*lat, y:cy(s) + Math.cos(a)*lat, a:a}; }

/* ============================ START ============================ */
function fresh(r){ var S = S_(); S.goal = null; S.path = null; S.near = null; S.flash = Math.max(S.flash, .5); S.road = r; $('toast').style.top = '64%'; $('boatBar').dataset.key = ''; if(window.Town3D && Town3D.reset) Town3D.reset(); return r; }
function home(){
  var S = S_(), r; if(!S) return; if(S.k === 'future'){ if(!S.road) fly(0); return act('home'); }
  r = fresh({m:'road', k:S.k, s:300, lat:0, v:70, ch:0, t:0, bt:0, turbo:1, steer:0, hit:0, got:{}, seen:0, col:Garage.colorOf('time'), sayT:0}); r.things = plan(S.k); setTimeout(function(){ if(S_() === S && S.road === r) say(r, ERA[S.k].ask); }, 500);
}
/* what lies on the road: easy has less, and never in the middle */
function plan(k){
  var A = [], LT = [-55, 52, -18, 60, -60, 14, 46, -46, 8, 58, -58, 26, -30], i, e = easy(); for(i=0; i<13; i++){ var s = 430 + i*340; if(k === 'dino' && (Math.abs(s - 1500) < 150 || Math.abs(s - 3700) < 150)) continue; if(!(e && (Math.abs(LT[i]) < 32 || i % 2))) A.push({t:'bump', s:s, l:LT[i], k:ERA[k].bump[i % 2], r:15}); }
  for(i=0; i<10; i++) A.push({t:'bolt', s:260 + i*470, l:[40, -40, 0, 55, -55][i % 5], i:i, r:22}); if(k === 'dino') [1500, 3700].forEach(function(s){ [-72, 72].forEach(function(l){ A.push({t:'leg', s:s, l:l, r:11}); }); }); return A;
}
/* up: 1 when she comes out of the sky from another time, 0 when she takes off */
function fly(up){
  var S = S_(), e = S.e, r; if(!S || S.k !== 'future') return; r = fresh({m:'fly', k:S.k, x:up ? 250 : e.start[0], y:up ? 960 : e.start[1], h:up ? 190 : 2, a:up ? -.63 : -Math.PI/2 + .25, p:0, r:0, v:up ? 420 : 60, up:up ? 0 : 1.6, t:0, bt:0, turbo:1, n:0, ch:0, sx:0, sy:0, col:Garage.colorOf('time'), sayT:0, set:0}); S.deck = 0;
  if(!up){ Audio_.sweep(160, 700, 1.2, 'sine', .08); say(r, 'Up we go! Fly through the gold rings.'); }
}
function chips(){ var r = S_().road; if(r.m === 'road') return [['quit', '✖ Go home now']]; if(r.land !== undefined) return [['', '🛬 Landing']]; return r.set ? [['quit', '✖ Go home now'], ['stay', '🚀 Stay here']] : [['land', '🛬 Land'], ['home', '⏰ Race home']]; }
function act(id){
  var S = S_(), r = S && S.road; if(!r) return; if(id === 'quit') Times.close(); else if(id === 'land'){ r.land = 0; r.from = [r.x, r.y, r.h, r.a]; r.bt = 0; }
  else if(id === 'home'){ r.set = 1; r.ch = 0; say(r, 'The clock is set for home! Now tap BOOST, to go fast enough.'); } else if(id === 'stay'){ r.set = 0; }
}
function A(){
  var S = S_(), r = S && S.road; if(!r || overlay || r.land !== undefined) return; if(r.bt > 0 || r.turbo < 1){ if(r.bt <= 0) Audio_.tone(200, .08, 'square', .04); return; }
  r.turbo = 0; r.bt = 2.4; Audio_.sweep(180, 900, .7, 'sawtooth', .07); Audio_.noise(.8, 900, .8, .18, 'bandpass');
}

/* ============================ MOVING ============================ */
function tick(dt){
  var S = S_(), r = S.road; r.t += dt; if(r.sayT > 0) r.sayT -= dt; if(r.pop && (r.pop.k += dt) > 2) r.pop = null; if($('pads').hidden) showPads(true); $('padB').hidden = true; var x = r.bt > 0 ? '🔥' : r.turbo < 1 ? Math.floor(r.turbo*100) + '%' : 'BOOST'; if($('padA').textContent !== x) $('padA').textContent = x;
  if(overlay) return; if(r.bt > 0) r.bt -= dt; else r.turbo = Math.min(1, r.turbo + dt/(easy() ? 3 : 4.5)); if(r.m === 'road') road(S, r, dt); else air(S, r, dt);
}
function buzz(r, dt){ r.bz = (r.bz || 0) - dt; if(r.bz <= 0){ r.bz = .16; Audio_.tone(200 + r.ch*900, .1, 'sawtooth', .016); } }
function gone(){ Life.remember('racehome', '⏰', 'I raced the Comet home through time'); Times.close(); }
function road(S, r, dt){
  var v = stickVec(), need = easy() ? 25 : 30, tp = (easy() ? 320 : 360) + (r.bt > 0 ? 90 : 0), E = ERA[r.k], i, o, e, q; r.steer += ((Math.abs(v.x) > .2 ? v.x : 0) - r.steer)*Math.min(1, dt*9); if(v.y > .6 && Math.abs(v.x) < .6) tp = 130;
  if(r.hit > 0) r.hit -= dt; r.v += clamp(tp - r.v, -260*dt, (r.bt > 0 ? 300 : 150)*dt); r.s += r.v*dt; r.lat = clamp(r.lat + r.steer*190*dt, -HALF + 14, HALF - 14);
  for(i=0; i<r.things.length; i++){ o = r.things[i]; e = mod(o.s - r.s + L/2, L) - L/2; if(Math.abs(e) > 30 || Math.abs(o.l - r.lat) > o.r + 11) continue; q = Math.floor((r.s + e)/L + .01); if(o.t === 'bolt'){ if(r.got[o.i + '_' + q]) continue; r.got[o.i + '_' + q] = 1; r.ch = Math.min(1, r.ch + .05); Audio_.tone(900, .1, 'triangle', .1); Audio_.tone(1350, .16, 'triangle', .09, .07); pop(r, '⚡ More power!'); continue; }
    if(r.hit > 0) continue; r.hit = 1.5; r.v *= .35; Audio_.thud(); Audio_.noise(.3, 500, .8, .2, 'lowpass'); pop(r, o.t === 'leg' ? '🦕 Oops, a leg! Drive under the tummy' : o.k === 'era:rpool' ? '💦 Splash!' : 'Bump! Steer around it', '#ffffff'); }
  if(r.v/10 >= need){ r.ch += dt/(easy() ? 15 : 19); buzz(r, dt); } while(E.see[r.seen] && r.ch > E.see[r.seen][0]){ pop(r, E.see[r.seen][1]); r.seen++; }
  if(r.k === 'dino'){ r.st = (r.st || 0) - dt; if(r.st <= 0){ r.st = .42; Audio_.behind(function(){ Audio_.noise(.16, 90, .8, .16, 'lowpass'); }); } if(!r.ro && r.t > 7){ r.ro = 1; Audio_.noise(1, 240, .8, .2, 'lowpass'); Audio_.sweep(190, 80, 1, 'sawtooth', .07); } }
  if(r.ch >= 1) gone();
}
function air(S, r, dt){
  var v = stickVec(), e = S.e, k, i, tx = Math.abs(v.x) > .15 ? v.x : 0, ty = Math.abs(v.y) > .15 ? -v.y : 0, G = RINGS[r.n % RINGS.length], a;
  if(r.land !== undefined){ r.land += dt/1.7; k = Math.min(1, r.land); k = k*k*(3 - 2*k); r.x = lerp(r.from[0], e.start[0], k); r.y = lerp(r.from[1], e.start[1], k); r.h = lerp(r.from[2], 0, k*k); r.a = wrapA(r.from[3] + wrapA(-Math.PI/2 + .25 - r.from[3])*k); r.p = r.r = 0; if(r.land >= 1){ S.road = null; S.me.x = e.start[0] + 46; S.me.y = e.start[1]; S.me.a = -Math.PI/2; S.cx = S.me.x; S.cy = S.me.y; $('toast').style.top = ''; $('boatBar').dataset.key = ''; if(window.Town3D && Town3D.reset) Town3D.reset(); toast('🛬 A soft landing!'); } return; }
  // easy: with no hand on the stick, the car flies to the next ring by itself
  if(easy() && !tx && !ty && !(r.up > 0)){ a = wrapA(Math.atan2(G[1] - r.y, G[0] - r.x) - r.a); tx = clamp(a*1.6, -.9, .9); ty = clamp((G[2] - r.h)/60, -.9, .9); }
  if(r.up > 0){ r.up -= dt; ty = 1; tx = 0; } var dx = MID[0] - r.x, dy = MID[1] - r.y, far = Math.hypot(dx, dy); if(far > 1650){ a = wrapA(Math.atan2(dy, dx) - r.a); tx = clamp(a*1.4, -1, 1); }
  r.sx += (tx - r.sx)*Math.min(1, dt*5); r.sy += (ty - r.sy)*Math.min(1, dt*5); r.v += clamp((r.bt > 0 ? 470 : 250) - r.v, -200*dt, 330*dt); r.a = wrapA(r.a + r.sx*1.15*dt); r.p = r.sy*.34; r.r = r.sx*.42; r.x += Math.cos(r.a)*r.v*dt; r.y += Math.sin(r.a)*r.v*dt; r.h += r.sy*135*dt;
  var low = Math.abs(r.x - 500) < 560 && Math.abs(r.y - 320) < 400 && !(r.up > 0) ? 92 : r.up > 0 ? 2 : 40; if(r.h < low) r.h += Math.min(low - r.h, 170*dt); r.h = Math.min(r.h, 620);
  TOWERS.concat(FAR).forEach(function(q){ var x = r.x - q[0], y = r.y - q[1], d = Math.hypot(x, y) || 1, w = q[2]*(1 - .5*Math.min(1, r.h/q[3])) + 24; if(r.h > q[3]*1.12 + 12 || d > w) return; r.x = q[0] + x/d*w; r.y = q[1] + y/d*w; var side = Math.cos(r.a)*y - Math.sin(r.a)*x; r.a = wrapA(r.a + (side > 0 ? 1 : -1)*1.9*dt); r.v = Math.max(140, r.v - 300*dt); if(!(r.hit > r.t)){ r.hit = r.t + 1.5; Audio_.bonk(); pop(r, '✨ Boing! Fly around the tower', '#ffffff'); } });
  if(Math.hypot(r.x - G[0], r.y - G[1], r.h - G[2]) < (easy() ? 78 : 56)){ r.n++; Audio_.tone(660 + r.n*70, .14, 'triangle', .1); Audio_.tone(990 + r.n*70, .2, 'triangle', .08, .08); r.turbo = 1; pop(r, '⭐ ' + ((r.n - 1) % 8 + 1) + ' of 8'); if(r.n % 8 === 0){ a = e.acts.filter(function(q){ return q.id === 'sky'; })[0]; if(a) Times._().finish(a); } }
  if(r.set){ if(r.v/10 >= (easy() ? 25.5 : 30)){ r.ch += dt/(easy() ? 2.6 : 4); buzz(r, dt); } if(r.ch >= 1) gone(); }
}
function here(k){ var r = S_().road; return r.m === 'fly' ? [k, Math.round(r.x), Math.round(r.y), +r.a.toFixed(2), Math.round(r.h), 1, r.col] : [k, Math.round(mod(r.s, L)), Math.round(r.lat), 0, 0, 2, r.col]; }
function info(){ var r = S_().road; return {g:r.m === 'road' ? 1 : 0, k:r.v/520, bt:r.bt > 0, air:r.m === 'fly', idle:false, crowd:0, near:1e9}; }

/* ============================ THE PICTURE ============================ */
function draw(g, t, pals){ var r = S_().road; if(r.m === 'road') drawRoad(g, t, r, pals); else drawFly(g, t, r, pals); }
function drawRoad(g, t, r, pals){
  var E = ERA[r.k], T = [], C = [], B = [], tall = VH > VW, low = innerHeight < 480, base = Math.floor(r.s/L)*L, s = r.s - base, i, n, me = at(s, r.lat), F = []; function put(k, e, lat, o){ var p = at(s + e, lat); o = o || {}; T.push({k:k, x:p.x, y:p.y, a:p.a + (o.a || 0), h:o.h || 0, s:o.s || 1, p:o.p || 0}); if(o.b) B.push([p.x, p.y, o.b]); return p; }
  for(n=-1; n<5; n++) if((n + 1)*(L/2) > s - 500 && n*L/2 < s + (LOW ? 1500 : 2700)) T.push({k:'era:r:' + r.k + ':' + mod(n, 2), x:Math.floor(n/2)*L, y:0, a:0});
  if(r.k === 'dino') T.push({k:'era:rfar', x:me.x + 1900, y:-760, a:0});
  r.things.forEach(function(o){ var e = mod(o.s - r.s + 600, L) - 600; if(e < -90 || e > (LOW ? 1300 : 2300) || o.t === 'leg') return; if(o.t === 'bolt'){ if(r.got[o.i + '_' + Math.floor((r.s + e)/L + .01)]) return; put('era:bolt', e, o.l, {h:13 + Math.sin(t*4 + o.s)*3, a:t*2, b:9}); } else put(o.k, e, o.l, {a:.5 + o.s % 3*.3, b:16}); F.push([o, e]); });
  if(r.k === 'dino'){
    [1500, 3700].forEach(function(q){ var e = mod(q - r.s + 600, L) - 600; if(e > -260 && e < 2300) put('era:long', e, 0, {a:Math.PI/2, s:2.4, p:Math.sin(t*.6)*.015}); });
    var ro = 40 + 130*Math.sin(r.t*.32), sw = Math.sin(r.t*8.2); rex(T, B, at(s + ro, -176), sw, r.ro && r.t < 9 ? .12 : 0); r.rx = ro;
    for(i=0; i<(LOW ? 2 : 3); i++){ var p = at(s + 120 + i*70 + 60*Math.sin(r.t*.4 + i), 158 + i*30), w = Math.sin(r.t*15 + i*2); T.push({k:'era:orni', x:p.x, y:p.y, a:p.a, h:Math.abs(w)*3}); T.push({k:'era:ornileg', x:p.x, y:p.y, a:p.a, h:19 + Math.abs(w)*3, p:w*.8}, {k:'era:ornileg', x:p.x, y:p.y, a:p.a, h:19 + Math.abs(w)*3, p:-w*.8}); B.push([p.x, p.y, 14]); }
    for(i=0; i<2; i++) T.push({k:'era:ptero', x:me.x + 560 + i*190 + Math.sin(t*.4 + i)*90, y:me.y - 180 + i*330, a:Math.sin(t*.4)*.3, h:210 + i*34, p:Math.sin(t*3 + i)*.08});
  } else { for(i=0; i<4; i++){ var u = (r.t*.42 + i*.25) % 1; if(u < .6) put('era:dolphin', 150 + i*150, -255 - i*36, {h:Math.sin(u/.6*Math.PI)*52 - 8, p:.9 - u*3}); } for(i=0; i<3; i++) put('era:gull', 330 + i*120, 70 - i*110, {h:120 + i*18 + Math.sin(t*2 + i)*8, p:Math.sin(t*4 + i)*.06}); }
  r.yw = (r.yw || 0) + (r.steer*.3 - (r.yw || 0))*.2; C.push({x:me.x, y:me.y, h:.6 + (r.hit > 1.1 ? Math.sin((1.5 - r.hit)*8)*5 : 0), a:me.a + r.yw, p:0, r:-r.yw*.2, kind:'time', col:r.col, me:1}); B.push([me.x, me.y, 30]);
  Object.keys(pals).forEach(function(k){ var o = pals[k], e; if(o.m !== 2 || !o.s) return; e = mod(o.x - s + L/2, L) - L/2; if(e < -80 || e > 1800) return; var p = at(s + e, clamp(o.y, -90, 90)); C.push({x:p.x, y:p.y, h:.6, a:p.a, p:0, r:0, kind:'time', col:o.col}); B.push([p.x, p.y, 30]); o.w = [p.x, p.y, 40, e]; });
  var c0 = at(s - 128, r.lat*.7), ca = Math.atan2(at(s + 170, 0).y - c0.y, at(s + 170, r.lat*.5).x - c0.x), cam = {x:c0.x, y:c0.y, h:tall ? 78 : 62, a:ca, p:low ? -.17 : -.24, r:0, tan:(tall ? .76 : .54) + (r.bt > 0 ? .07 : 0)};
  r.three = !!(window.Town3D && Town3D.era && Town3D.era(t, {ground:'era:none', sky:E.sky, cam:cam, things:T, people:[], cars:C, blobs:B, goal:null, fog:LOW ? 1000 : 1600}));
  if(!r.three) flatRoad(g, t, r, F, pals); Object.keys(pals).forEach(function(k){ var o = pals[k], q; if(o.m !== 2 || !o.w || !o.s) return; q = r.three ? Town3D.airProj(o.w[0], o.w[1], o.w[2]) : null; if(q) drawFriendTag(g, q.x, q.y, o.s); });
  hud(g, t, r, E.tx(r.ch), easy() ? 25 : 30, r.v/10, 1, tall, low);
}
/* T. rex on two legs. sw swings them */
function rex(T, B, p, sw, roar){ T.push({k:'era:stomp', x:p.x, y:p.y, a:p.a, h:Math.abs(sw)*3, p:roar || 0}); [-1, 1].forEach(function(z){ T.push({k:'era:stompleg', x:p.x - Math.sin(p.a)*14*z, y:p.y + Math.cos(p.a)*14*z, a:p.a, h:58 + Math.abs(sw)*3, p:sw*z*.55}); }); B.push([p.x, p.y, 60]); }
function drawFly(g, t, r, pals){
  var T = [{k:'era:g:future', x:0, y:0, a:0}, {k:'era:g:sky', x:0, y:0, a:0}], C = [], B = [[r.x, r.y, 26]], i, tall = VH > VW, low = innerHeight < 480, S = S_(), nx = r.n % RINGS.length;
  RINGS.forEach(function(q, i){ var b = RINGS[(i + 7) % 8], c = RINGS[(i + 1) % 8], on = i === nx; T.push({k:'era:ring', x:q[0], y:q[1], h:q[2] + Math.sin(t*1.6 + i)*4, a:Math.atan2(c[1] - b[1], c[0] - b[0]), s:on ? 1.15 + Math.sin(t*5)*.06 : .9, c:on ? '#ffd23f' : '#ffffff'}); });
  for(i=0; i<(LOW ? 5 : 11); i++){ var u = t*(.05 + i*.006) + i*1.7, R0 = 620 + i*62; T.push({k:'era:hover', x:MID[0] + Math.cos(u)*R0, y:MID[1] + Math.sin(u)*R0, a:u + Math.PI/2, h:120 + i*37 % 260, c:['#ff7ab0', '#7fe6ff', '#ffd23f', '#6ee6a0'][i % 4]}); }
  C.push({x:r.x, y:r.y, h:r.h, a:r.a, p:r.p, r:r.r, kind:'time', col:r.col, me:1}); if(r.h > 8) T.push({k:'era:jet', x:r.x, y:r.y, h:r.h - 1, a:r.a, s:1.2, p:r.p || .001});
  Object.keys(pals).forEach(function(k){ var o = pals[k]; if(o.m === 1 && o.s) C.push({x:o.x, y:o.y, h:o.h, a:o.a, p:0, r:0, kind:'time', col:o.col}); });
  var cm = r.cam || (r.cam = {a:r.a, h:r.h}); cm.a = wrapA(cm.a + wrapA(r.a - cm.a)*.1); cm.h += (r.h - cm.h)*.16; var bk = (tall ? 165 : 140) + (r.bt > 0 ? 16 : 0), cam = {x:r.x - Math.cos(cm.a)*bk, y:r.y - Math.sin(cm.a)*bk, h:cm.h + 52, a:cm.a, p:-.2 + r.sy*.1, r:r.r*.18, tan:(tall ? .78 : .56) + (r.bt > 0 ? .08 : 0)};
  r.three = !!(window.Town3D && Town3D.era && Town3D.era(t, {ground:'era:none', sky:S.e.sky, cam:cam, things:T, people:[], cars:C, blobs:B, goal:null, fog:LOW ? 1500 : 2300}));
  if(!r.three) flatFly(g, t, r, C); if(r.three){ Object.keys(pals).forEach(function(k){ var o = pals[k], q; if(o.m !== 1 || !o.s) return; q = Town3D.airProj(o.x, o.y, o.h + 34); if(q) drawFriendTag(g, q.x, q.y, o.s); }); }
  // where is the next ring?
  if(r.land === undefined && !r.set){ var G = RINGS[nx], p = r.three ? Town3D.airProj(G[0], G[1], G[2]) : {x:VW/2 + (G[0] - r.x)*.3, y:VH*.55 + (G[1] - r.y)*.3}; if(!p || p.x < 50 || p.x > VW - 50 || p.y < 60 || p.y > VH - 60){ var a = r.three ? wrapA(Math.atan2(G[1] - r.y, G[0] - r.x) - cm.a) : Math.atan2(G[0] - r.x, r.y - G[1]), ax = VW/2 + Math.sin(a)*Math.min(VW*.36, 330), ay = VH*.5 - Math.cos(a)*VH*.16; g.save(); g.translate(ax, ay); g.rotate(a); g.fillStyle = 'rgba(3,24,43,.7)'; g.beginPath(); g.arc(0, 0, 32, 0, 7); g.fill(); g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(0, -19); g.lineTo(16, 12); g.lineTo(-16, 12); g.fill(); g.restore(); } }
  hud(g, t, r, 'Next stop: home', easy() ? 25 : 30, r.v/10, r.set, tall, low);
}
function hud(g, t, r, words, need, v, clock, tall, low){
  var y = VH*(tall ? .2 : low ? .15 : .1), i; if(clock){ Times.dial(g, v, need, y, words, 0); var W = Math.min(330, VW*.6), x = VW/2 - W/2; g.fillStyle = 'rgba(10,14,24,.85)'; roundRect(g, x, y + 64, W, 24, 12); g.fill(); g.fillStyle = '#7fe6ff'; roundRect(g, x + 4, y + 68, Math.max(16, (W - 8)*Math.min(1, r.ch)), 16, 8); g.fill(); g.font = '700 13px Nunito, sans-serif'; g.textAlign = 'center'; g.fillStyle = r.ch > .5 ? '#0a2233' : '#ffffff'; g.fillText('⏰ ' + Math.floor(Math.min(1, r.ch)*100) + '%', VW/2, y + 81); }
  else { Race.h.pill(g, VW/2 - 104, y, 208, 38); g.fillStyle = '#fff'; g.font = '700 18px Comfortaa, sans-serif'; g.textAlign = 'center'; g.fillText('⭐ ' + r.n % 8 + '/8    ☁️ ' + Math.round(r.h/3)*10 + ' ft', VW/2, y + 25); }
  if(r.bt > 0 || r.ch > .75){ g.strokeStyle = 'rgba(200,245,255,.45)'; g.lineWidth = 2; for(i=0; i<(LOW ? 8 : 18); i++){ var an = Math.random()*TAU, r0 = Math.max(VW, VH)*(.34 + Math.random()*.2); g.beginPath(); g.moveTo(VW/2 + Math.cos(an)*r0, VH*.45 + Math.sin(an)*r0); g.lineTo(VW/2 + Math.cos(an)*r0*1.35, VH*.45 + Math.sin(an)*r0*1.35); g.stroke(); } } if(clock && r.ch > .85){ g.fillStyle = 'rgba(210,248,255,' + ((r.ch - .85)*4).toFixed(2) + ')'; g.fillRect(0, 0, VW, VH); }
  if(r.sayT > 0 && !overlay) Race.h.words(g, r.say, y + (clock ? 98 : 48), low, VW - 60); if(r.pop){ g.globalAlpha = clamp((2 - r.pop.k)*2, 0, 1); g.textAlign = 'center'; shadowText(g, r.pop.t, VW/2, VH*(low ? .9 : .47) - r.pop.k*16, low || tall ? 20 : 30, r.pop.c); g.globalAlpha = 1; }
}
/* without 3D: the road from above, going up */
function flatRoad(g, t, r, F, pals){
  var z = clamp(VW/420, .8, 1.5), X = function(l){ return VW/2 + l*z; }, Y = function(e){ return VH*.72 - e*z*.62; }, i, d = r.k === 'dino', IC = {'era:rlog':'🌴', 'era:rrock':'🌑', 'era:rpool':'💧'}; g.fillStyle = d ? '#8fae5a' : '#e9d9a6'; g.fillRect(0, 0, VW, VH); if(!d){ g.fillStyle = '#4aa6c4'; g.fillRect(0, 0, X(-125), VH); } g.fillStyle = d ? '#c2935a' : '#dcc88e'; g.fillRect(X(-HALF), 0, HALF*2*z, VH); g.textAlign = 'center'; g.font = Math.round(34*z) + 'px serif'; g.fillStyle = '#000';
  for(i=0; i<9; i++){ var e = i*170 - r.s % 170 - 200; g.fillText(d ? i % 2 ? '🌿' : '🌴' : '🌴', X(150), Y(e)); if(d) g.fillText('🌿', X(-150), Y(e + 60)); } if(d) [1500, 3700].forEach(function(q){ var e = mod(q - r.s + 600, L) - 600; g.font = Math.round(110*z) + 'px serif'; g.fillText('🦕', X(0), Y(e) + 30); });
  F.forEach(function(q){ g.font = Math.round(34*z) + 'px serif'; g.fillText(q[0].t === 'bolt' ? '⚡' : IC[q[0].k] || '🌑', X(q[0].l), Y(q[1]) + 12); }); g.font = Math.round(80*z) + 'px serif'; if(d) g.fillText('🦖', X(-165), Y(r.rx || 0)); else { g.font = Math.round(40*z) + 'px serif'; g.fillText('🐬', X(-165), Y(120 + 60*Math.sin(t))); }
  Object.keys(pals).forEach(function(k){ var o = pals[k]; if(o.m === 2) carTop(g, X(o.y), Y(mod(o.x - mod(r.s, L) + L/2, L) - L/2), -Math.PI/2, z*.8, o.col); }); carTop(g, X(r.lat), Y(0), -Math.PI/2 + r.steer*.3, z*.9, r.col);
}
function flatFly(g, t, r, C){
  var z = .3, X = function(x){ return VW/2 + (x - r.x)*z; }, Y = function(y){ return VH*.55 + (y - r.y)*z; }; g.fillStyle = '#9ccfb0'; g.fillRect(0, 0, VW, VH); TOWERS.concat(FAR).forEach(function(q){ g.fillStyle = q[3] > r.h ? '#c9b8e8' : '#dfe8f4'; g.beginPath(); g.arc(X(q[0]), Y(q[1]), q[2]*z, 0, 7); g.fill(); g.strokeStyle = '#8d9bc4'; g.lineWidth = 2; g.stroke(); });
  RINGS.forEach(function(q, i){ var on = i === r.n % 8; g.strokeStyle = on ? '#ffb000' : '#ffffff'; g.lineWidth = on ? 6 : 3; g.beginPath(); g.arc(X(q[0]), Y(q[1]), on ? 20 : 14, 0, 7); g.stroke(); if(on){ g.fillStyle = '#17324a'; g.font = '700 15px Nunito, sans-serif'; g.textAlign = 'center'; g.fillText(r.h < q[2] - 45 ? '⬆ up' : r.h > q[2] + 45 ? '⬇ down' : '✔', X(q[0]), Y(q[1]) + 40); } }); C.forEach(function(c){ carTop(g, X(c.x), Y(c.y), c.a, c.me ? 1 : .7, c.col); });
}

/* ============================ MODELS ============================ */
function mesh(M, k, fern, palm){
  var i, j, a, s;
  if(k === 'era:none') M.tri([0, -900, 0], [.1, -900, 0], [0, -900, .1], [0, 1, 0], M.col('#000000'));
  else if(k.indexOf('era:r:') === 0) land(M, k.split(':')[2], +k.split(':')[3], fern, palm);
  else if(k === 'era:rfar'){ M.cone(0, -20, 380, 0, 470, 80, '#8a7566', 18, 0); M.em = 1; M.cone(0, 372, 381, 0, 76, 76, '#ff7a2f', 16); M.em = 0; for(i=0; i<5; i++) M.ball(i*34, 430 + i*46, 0, 52 + i*15, i % 2 ? '#d9d2cc' : '#c9c1bb', 9, 7); M.ball(-250, -20, 900, 420, '#9aa86a', 12, 6, 0, .5, 170, 420); M.ball(250, -20, 1700, 460, '#8fa062', 12, 6, 0, .5, 150, 420); }
  else if(k === 'era:rlog'){ M.stick([-4, 7, -22], [4, 7, 22], 7, '#8a6242'); M.ball(4, 7, 22, 6.6, '#d9b98a', 10, 5, 0, 1, 6.6, 1.6); M.stick([0, 10, 4], [-8, 19, 9], 2, '#7a5538'); }
  else if(k === 'era:rrock'){ M.ball(0, 4, 0, 17, '#9a938a', 9, 6, 0, .65, 14, 15); M.ball(9, 2, 9, 9, '#8a837a', 8, 5, 0, .65, 8, 8); }
  else if(k === 'era:rpool'){ M.disc(0, 0, 21, '#c9b070', .9, 16, 17); M.disc(0, 0, 17, '#5fb8dc', 1.2, 16, 13); M.ball(3, 2, -4, 3.4, '#ff8a5c', 7, 4, 0, .6, 2, 3.4); }
  else if(k === 'era:bolt'){ M.em = 1; [-1, 1].forEach(function(z){ var c = M.col('#ffe14d'); M.tri([5, 24, z*2], [-7, 9, z*2], [2, 11, z*2], [0, 0, z], c); M.tri([-5, 0, z*2], [7, 14, z*2], [-2, 13, z*2], [0, 0, z], c); }); M.em = 0; }
  else if(k === 'era:ring'){ M.em = 1; M.soft = 0; for(i=0; i<(LOW ? 14 : 28); i++){ a = i/(LOW ? 14 : 28)*TAU; s = (i + 1)/(LOW ? 14 : 28)*TAU; M.stick([0, Math.sin(a)*44, Math.cos(a)*44], [0, Math.sin(s)*44, Math.cos(s)*44], 4, {s:0}); } M.em = 0; }
  else if(k === 'era:jet'){ M.em = 1; [[-19, 11], [18, 11], [-19, -11], [18, -11]].forEach(function(q){ M.cone(q[0], 0, 3.4, q[1], 3, 5.4, '#7fe6ff', 12); }); M.ball(-34, 9, -6, 3, '#ffb84d', 8, 5, 0, 1, 2, 2.4); M.ball(-34, 9, 6, 3, '#ffb84d', 8, 5, 0, 1, 2, 2.4); M.em = 0; }
  else if(k === 'era:g:sky'){ M.flat(-5200, -5200, 11400, 11400, '#93c8a8', -3); FAR.forEach(function(q, n){ var c = ['#eef3fb', '#dfe9ff', '#fff0f8', '#f3eaff', '#e6fbf4'][n % 5]; if(n % 3 === 2){ M.cone(q[0], 0, q[3], q[1], q[2]*.7, q[2]*.5, c, 14); M.ball(q[0], q[3], q[1], q[2]*.86, c, 14, 9); } else M.lathe(q[0], q[1], [[q[2], 0], [q[2]*.86, q[3]*.3], [q[2]*.62, q[3]*.7], [q[2]*.7, q[3]*.8], [q[2]*.3, q[3]*.94], [2, q[3]*1.12]], c, LOW ? 8 : 14); M.em = 1; for(i=1; i<(LOW ? 3 : 6); i++){ var y = q[3]*i/7, w = q[2]*(n % 3 === 2 ? .7 : 1 - .5*i/7) + 2; M.cone(q[0], y, y + 7, q[1], w, w, n % 2 ? '#7fe6ff' : '#ffc4e4', LOW ? 8 : 14, 0); } M.em = 0; });
    for(i=0; i<(LOW ? 24 : 70); i++){ a = i*2.399; s = 640 + (i*211) % 1500; var x = MID[0] + Math.cos(a)*s, z = MID[1] + Math.sin(a)*s; if(x > -60 && x < 1060 && z > -60 && z < 700) continue; if(i % 4 === 0){ M.ball(x, 0, z, 46, ['#bfe6ff', '#ffd9ec', '#fff6e2'][i % 3], 12, 6, 0, .5); } else { M.cone(x, 0, 16, z, 3, 2, '#c9d6e8', 6); M.ball(x, 32, z, 20, ['#6ee6c0', '#ff9ed0', '#b9a2ff'][i % 3], 8, 6); } } M.disc(1080, 620, 210, '#6fc6e8', -1, 24, 130); M.disc(-260, 380, 170, '#6fc6e8', -1, 22, 120); }
  else return false; return true;
}
function land(M, k, half, fern, palm){
  var x0 = half*L/2, d = k === 'dino', i, s, st = LOW ? 100 : 50, n = L/2/st, B = d ? [[-300, -175, '#8fae5a', '#88a754'], [-175, -HALF, '#a3a55c', '#9da058'], [-HALF, -36, '#c79a62', '#c2935a'], [-36, -22, '#a67a45', '#a67a45'], [-22, 22, '#c79a62', '#c2935a'], [22, 36, '#a67a45', '#a67a45'], [36, HALF, '#c79a62', '#c2935a'], [HALF, 175, '#a3a55c', '#9da058'], [175, 300, '#8fae5a', '#88a754']] : [[-190, -140, '#6fc0d8', '#79c8de'], [-140, -118, '#f4f8f6', '#eaf4f4'], [-118, -HALF, '#d3bd86', '#cfb880'], [-HALF, HALF, '#e2cf98', '#dec992'], [HALF, 190, '#ecdcac', '#e9d8a6'], [190, 320, '#cbbf86', '#c4b87e']]; M.soft = 0;
  M.flat(x0, -3200, L/2, 6400, d ? '#9ab163' : '#b7b276', -2); if(!d) for(i=0; i<n; i++){ var p0 = at(x0 + i*st, -180), p1 = at(x0 + (i + 1)*st, -180); M.quad([p0.x, -.6, p0.y], [p1.x, -.6, p1.y], [p1.x, -.6, -3200], [p0.x, -.6, -3200], [0, 1, 0], M.col('#4aa6c4')); }
  B.forEach(function(b){ for(i=0; i<n; i++){ var A = at(x0 + i*st, b[0]), C = at(x0 + i*st, b[1]), D = at(x0 + (i + 1)*st, b[1]), F = at(x0 + (i + 1)*st, b[0]); M.quad([A.x, .2, A.y], [C.x, .2, C.y], [D.x, .2, D.y], [F.x, .2, F.y], [0, 1, 0], M.col(b[2 + i % 2])); } });
  for(i=0; i<(LOW ? 16 : 46); i++){ s = x0 + (i*347) % (L/2); var side = d && i % 2 ? -1 : 1, q = at(s, side*(d ? 260 + (i*131) % 620 : 215 + (i*131) % 560)); if(d && i % 3) fern(q.x, q.y, 1.3 + i % 4*.4, '#4f9440'); else palm(q.x, q.y, 64 + i % 5*11, 1.3, d ? '#5b9a48' : ''); } if(d) for(i=0; i<(LOW ? 5 : 12); i++){ q = at(x0 + (i*719) % (L/2), (i % 2 ? 1 : -1)*(330 + i*53 % 400)); M.ball(q.x, 4, q.y, 26 + i % 3*10, i % 2 ? '#9a938a' : '#8f9490', 9, 6, 0, .62); } else for(i=0; i<(LOW ? 6 : 16); i++){ q = at(x0 + (i*613) % (L/2), 110 + i*37 % 60); M.ball(q.x, 1, q.y, 3.4, ['#fff8ea', '#e8c8b0', '#f0a890'][i % 3], 6, 4, 0, .6); }
}
API.home = home; API.fly = fly; API.chips = chips; API.act = act; API.A = A; API.tick = tick; API.draw = draw; API.mesh = mesh; API.here = here; API.info = info; API.rex = rex; API._ = {RINGS:RINGS, TOWERS:TOWERS, FAR:FAR, at:at, L:L};
})();
