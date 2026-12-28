/* ============================================================
   SMASH.JS - Town Smash, and the arcade

   SMASH    you are a dinosaur (or Mango the giant ape) in the middle of
            Bubble Town. Hit the buildings until they fall down, throw cars,
            trees and the train, and roar at the police.
            It is a game in a machine: nobody gets hurt. Everybody is at
            the beach, all the drivers are robots, and the churches stay up.
            The real town is never changed
   ARCADE   a store with game machines: Town Smash, and the games that
            hide all over Bubble Town. When a game is over, you are back
            in front of the machine

   Town3D.smash draws it. Saved in save.town.life.arcade.
   Plain Safari 12 JavaScript.
   ============================================================ */
(function(){
"use strict";
if(window.Smash) return;
var TAU = Math.PI*2, LOW = !!window.LEGACY, API = window.Smash = {on:false}, S = null, CHIEF = {name:'Chief Bolt'};
var K = Beast.K, CARC = ['#d9534f', '#4a78c2', '#f3c36a', '#4caf6a', '#ffffff', '#7f6ac2', '#2f8f8a', '#ff9a5c'];
function $(x){ return document.getElementById(x); }
function el(t, css, x){ var e = document.createElement(t); if(css) e.style.cssText = css; if(x !== undefined) e.textContent = x; return e; }
function easy(){ return save.mode === 'easy'; }
function rn(n){ return Math.floor(Math.random()*n); }
function rr(a, b){ return a + Math.random()*(b - a); }
function dist(a, b, c, d){ return Math.hypot(a - c, b - d); }
function gap(b, x, y){ return Math.hypot(Math.max(b.x - x, 0, x - b.x - b.w), Math.max(b.y - y, 0, y - b.y - b.h)); }
function num(n){ return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function data(){ var L = Life.saved(), d = L.arcade; if(!d || typeof d !== 'object') d = L.arcade = {}; if(!Array.isArray(d.smash)) d.smash = []; d.best = d.best || {}; return d; }
function keep(){ try{ persist(); }catch(e){} }

/* ============================ THE BUILDINGS ============================ */
function buildings(){
  var L = [], own = [], C = City.city().lots; function add(q, n, ic, z, c, o){ var b = {n:n, ic:ic, x:q.x, y:q.y, w:q.w, h:q.h, z:z, c:c || '#e8d9c0', fall:0, shake:0, gone:0, tp:0, tr:0, holes:[], core:1}, k; for(k in o || {}) b[k] = o[k]; var v = q.w*q.h*z; b.max = v < 700000 ? 2 : v < 1500000 ? 3 : v < 3200000 ? 4 : 6; if(easy()) b.max = Math.ceil(b.max/2); b.hp = b.max; L.push(b); return b; }
  var Z = {school:108, church:160, grocery:60, dentist:88, icecream:140, cars:84, gym:82, records:120, salon:70, police:68, airport:115, race:90, reef:104, holiday:74, gas:66, arcade:112}, W = {school:'#d9826b', church:'#f7f3ea', grocery:'#f2ead8', records:'#a8523c', arcade:'#5a4a9a'};
  PLACES.forEach(function(p){ if(p.metro || p.id === 'park') return; add(p, p.name, p.ic, Z[p.id] || 60, W[p.id] || '#eef1f4', {roof:p.roof, safe:p.id === 'church', id:p.id}); });
  TOWN_HOUSES.forEach(function(h){ add(h, 'House', '🏡', 72, h.wall || h.c || '#ffe3c4', {roof:h.roof}); });
  Garage.spots().forEach(function(q){ add(q, 'Garage', '🔧', 58, q.c, {roof:q.roof}); });
  Object.keys(C).forEach(function(id){ var l = City.LOTS[id], z = 0, c = '#e8d9c0'; if(!l || !City.KINDS[C[id]]) return; City.parts(C[id], l).forEach(function(p){ if(!p.flat && p.z1 > z){ z = p.z1; c = p.c; } }); if(z >= 30) add(l, City.KINDS[C[id]].n, City.KINDS[C[id]].ic, Math.min(150, z), c); });
  (window.Train ? Train.solids() : []).forEach(function(q){ if(q.w > 40 && q.h > 40) add(q, 'Station', '🚂', 58, '#c98a5a', {roof:'#7a3b2e'}); });
  if(window.Wild){ add({x:1666, y:-924, w:48, h:48}, 'Silo', '🌽', 110, '#c9d1d8'); }
  if(window.Trouble) add({x:1500, y:-940, w:140, h:90}, 'Barn', '🐮', 90, '#b8322a', {far:1, core:0, fs:[function(M, xm){ M.at(1500, -940, 0); Trouble.mesh(M, xm ? 'trb:barn1' : 'trb:barn'); M.off(); }]});
  if(window.Power) add(Power.smash(), 'Transformer station', '⚡', 78, '#7f9a8c', {far:1, core:0, pow:1, fs:[Power.smashMesh]});
  if(window.Metro){ Metro.chunks().forEach(function(c){ c.L.forEach(function(f){ if(!f.own) return; var i = own.indexOf(f.own); if(i < 0){ own.push(f.own); var b = f.own; i = own.length - 1; f.own.sb = add(b, b.name || 'House', b.ic || '🏠', (b.z || 40) + (b.g ? 22 : 6), b.c, {roof:b.r || b.rc, far:1, core:0, fs:[], safe:b.k === 'church' || b.k === 'onion'}); } f.own.sb.fs.push(f); }); }); own.forEach(function(b){ delete b.sb; }); }
  L.forEach(function(b){ if(!/^#[0-9a-f]{6}$/i.test(b.c)) b.c = '#e8d9c0'; if(!/^#[0-9a-f]{6}$/i.test(b.roof || '')) b.roof = '#8a5a4a'; }); return L;
}
function rubble(b){
  var L = [], nx = clamp(Math.round(b.w/74), 1, 5), ny = clamp(Math.round(b.h/74), 1, 4), i, j; for(i=0; i<nx; i++) for(j=0; j<ny; j++) L.push({k:'rmp:rub' + (i*3 + j + (b.w|0)) % 3, x:b.x + (i + .5)*b.w/nx, y:b.y + (j + .5)*b.h/ny, h:0, a:rn(7), p:0, s:.7 + Math.max(b.w/nx, b.h/ny)/110, c:[b.c, b.roof, '#9aa0a6']}); return L;
}

/* ============================ START AND STOP ============================ */
function open(k, from){
  var D = dv2; if(!D || scene !== 'drive') return; openLayer(null); D.v = 0; D.auto = D.goal = null; if(window.Menu) Menu.stop();
  S = {k:k, kd:K[k], s:K[k].s, from:from || 'arcade', t:0, x:1080, y:800, a:0, v:0, h:0, vh:0, sw:0, act:'', u:0, cd:0, hold:null, goal:null, B:buildings(), cars:[], cops:[], cl:null, hel:null, T:[], blobs:[], glass:[], people:[], tree:{}, lamp:{}, parts:[], puffs:[], fires:[], fly:[], rub:[], food:[], pops:[], tr:[0, 0], score:0, combo:1, ct:0, down:0, all:0, pct:0, bonus:0, en:100, yaw:0, cam:null, flash:1, say:'', sayT:0, siren:0, next:9, msg:0, over:0, idle:0, stat:{car:0, train:0, tree:0, cop:0, heli:0}};
  S.all = S.B.filter(function(b){ return b.core && !b.safe; }).length; traffic(); folk(); API.on = true; document.body.classList.add('smash'); $('boatBar').dataset.key = ''; $('toast').style.top = '64%'; showPads(true); if(window.Town3D && Town3D.reset) Town3D.reset(); if(window.Amb) Amb.end();
  Audio_.sweep(1800, 200, .5, 'sawtooth', .05); Audio_.noise(.8, 200, .7, .3, 'lowpass'); setTimeout(function(){ if(S) Beast.voice(k); }, 500); bar();
  setTimeout(function(){ if(S && !S.over) say('Attention, please! A giant ' + K[k].n.replace('Mango', 'ape') + ' is in Bubble Town! Everybody, go to the beach!'); }, 1500); if(Life.remember) Life.remember('smash', K[k].ic, 'I was a giant in the Town Smash game');
}
function traffic(){
  var L = [], R = ROADS.filter(function(r){ return !r.stub && !r.drive; }), i; if(window.Park) Park.cars().forEach(function(c){ L.push({x:c.x, y:c.y, a:c.a, kind:'car', col:c.col, v:0}); });
  for(i=0; i<(LOW ? 8 : 16) && R.length; i++){ var r = R[i % R.length], u = Math.random(), d = i % 2 ? 1 : -1, hor = !!r.hor, l = Math.min(20, r.half*.5)*d; L.push({x:hor ? lerp(r.x1, r.x2, u) : r.x1 - l, y:hor ? r.y1 + l : lerp(r.y1, r.y2, u), a:hor ? (d > 0 ? 0 : Math.PI) : d > 0 ? Math.PI/2 : -Math.PI/2, kind:['car', 'van', 'truck', 'jeep', 'car', 'bus'][i % 6], col:i % 6 === 5 ? '#ffc23a' : CARC[i % 8], v:90 + rn(60), r1:r, d:d}); } S.cars = L;
}
function folk(){ var L = Object.keys(FOLKS).filter(function(k){ return !FOLKS[k].twins; }).slice(0, LOW ? 7 : 14); L.forEach(function(k, i){ S.people.push({x:1120 + i*58 + i % 3*9, y:1462 + i % 4*8, h:0, a:-Math.PI/2, f:FOLKS[k], ph:i, wave:i % 2 === 0}); }); }
function close(){
  if(!API.on) return; API.on = false; S = null; document.body.classList.remove('smash'); $('toast').style.top = ''; $('padC').hidden = true; try{ speechSynthesis.cancel(); }catch(e){} if(window.Town3D){ if(Town3D.smashOff) Town3D.smashOff(); Town3D.reset(); } $('boatBar').dataset.key = '';
  if(dv2 && scene === 'drive'){ dv2.v = 0; showPads(true); if(Life.pads) Life.pads(); driveBar(); }
}
/* the game is over: you wake up in front of the machine */
function finish(why){
  if(!S || S.over) return; S.over = 1; S.why = why; S.goal = null; S.act = ''; if(why === 'all'){ Audio_.great(); pop('🏆 THE WHOLE TOWN!', '#ffd23f'); addTo(5000); } else Audio_.sweep(500, 90, 1, 'square', .06);
}
function done(){
  var q = {k:S.k, s:S.score, p:S.pct, b:S.bonus, st:S.stat, why:S.why, from:S.from}, d = data(), n = kidName(), D = dv2, row = {n:String(n || 'You').slice(0, 14), k:q.k, s:q.s}, pay = Math.min(S.from === 'time' ? 20 : 4, 2 + Math.floor(q.s/4000)); d.smash.push(row); d.smash.sort(function(a, b){ return b.s - a.s; }); d.smash = d.smash.slice(0, 5); q.row = row; q.first = d.smash[0] === row; q.pay = pay; Life.biz().coins += pay;
  close(); at(D); keep(); Arcade.over(q);
}
/* beside the arcade door */
function at(D){ var p = PLACES.filter(function(q){ return q.id === 'arcade'; })[0]; if(!D || !p) return; D.v = 0; D.auto = D.goal = null; D.at = null; D.h = D.vh = D.j = 0; if(D.foot){ D.x = p.x + p.w/2; D.y = p.y - 20; D.a = D.foot.look = Math.PI/2; D.foot.h = D.foot.vh = 0; } else { D.x = p.stop[0]; D.y = p.stop[1] + 16; D.a = 0; } if(window.Town3D) Town3D.reset(); }

/* ============================ WORDS AND POINTS ============================ */
function say(t){ if(!S) return; S.say = t; S.sayT = Math.max(2.8, t.length*.07); sayEn(t, CHIEF); }
function pop(t, c, x, y, h){ if(S.pops.length > 9) S.pops.shift(); S.pops.push({t:t, c:c || '#ffffff', x:x, y:y, h:h, k:0}); }
function addTo(n){ S.score += n; }
function points(n, x, y, h, big){ S.combo = S.ct > 0 ? Math.min(5, S.combo + (big ? 1 : .25)) : 1; S.ct = 3.4; var c = Math.floor(S.combo); addTo(n*c); if(big || Math.random() < .5) pop('+' + num(n*c), big ? '#ffd23f' : '#ffffff', x, y, h); }

/* ============================ BREAKING THINGS ============================ */
function chunks(x, y, h, n, c, f){ n = LOW ? Math.ceil(n*.4) : n; for(var i=0; i<n; i++){ if(S.parts.length > (LOW ? 36 : 110)) S.parts.shift(); var a = Math.random()*TAU, v = rr(40, 190)*(f || 1); S.parts.push({x:x + Math.cos(a)*12, y:y + Math.sin(a)*12, h:h + rr(-14, 22), vx:Math.cos(a)*v, vy:Math.sin(a)*v, vh:rr(80, 270)*(f || 1), a:a, p:a, w:rr(-9, 9), s:rr(4, 13), c:Array.isArray(c) ? c[i % c.length] : c, t:0}); } }
function dust(x, y, h, n, s, c, up){ n = LOW ? Math.ceil(n*.4) : n; for(var i=0; i<n; i++){ if(S.puffs.length > (LOW ? 18 : 60)) S.puffs.shift(); var a = Math.random()*TAU; S.puffs.push({x:x + Math.cos(a)*s*rr(.2, 1.2), y:y + Math.sin(a)*s*rr(.2, 1.2), h:Math.max(8, h + rr(-10, 20)), vx:Math.cos(a)*34, vy:Math.sin(a)*34, vh:up || rr(12, 38), s:s*rr(.5, .9), g:s*.55, t:0, l:rr(1.4, 2.6), c:c || '#d8cdbb'}); } }
function hitB(b, n, x, y){
  if(b.gone || b.fall) return; var cx = clamp(x, b.x, b.x + b.w), cy = clamp(y, b.y, b.y + b.h), h = Math.min(b.z*.55, 60); b.shake = 1;
  if(b.safe){ if((S.bell || 0) < S.t){ S.bell = S.t + 3; if(window.Snd) Snd.bell(520, .1, 1.6); Audio_.sparkle(); pop('🔔 The church stays up', '#fff3c4', b.x + b.w/2, b.y + b.h/2, b.z); S.en = Math.min(100, S.en + 15); } return; }
  b.hp -= n; Audio_.thud(); Audio_.noise(.3, 420, .8, .26, 'lowpass'); Audio_.noise(.22, 2600, .7, .09, 'highpass'); chunks(cx, cy, h, 9, [b.c, b.roof, '#c9ced2']); dust(cx, cy, h, 4, 26); S.rum = .3;
  if(b.holes.length < 7){ var e = [[Math.abs(x - b.x), -1, 0], [Math.abs(x - b.x - b.w), 1, 0], [Math.abs(y - b.y), 0, -1], [Math.abs(y - b.y - b.h), 0, 1]].sort(function(p, q){ return p[0] - q[0]; })[0]; b.holes.push({x:e[1] ? (e[1] < 0 ? b.x - 1.5 : b.x + b.w + 1.5) : clamp(x + rr(-14, 14), b.x + 12, b.x + b.w - 12), y:e[2] ? (e[2] < 0 ? b.y - 1.5 : b.y + b.h + 1.5) : clamp(y + rr(-14, 14), b.y + 12, b.y + b.h - 12), h:rr(18, Math.max(24, b.z*.45)), a:Math.atan2(e[2], e[1]), s:rr(.8, 1.35)}); }
  if(b.hp <= 0) collapse(b, x, y); else points(50, cx, cy, h + 40);
}
/* the electricity goes out with fireworks: sparks in rounds, a flash, and the whole town counts */
var ZC = ['#ffe27a', '#7ae0ff', '#ff8ac8', '#ffffff', '#9dff9a', '#ffb02e'];
function zap(x, y, first){ var n = 0; if(first){ pop('⚡ ZZZAP! ⚡', '#ffe27a', x, y, 150); addTo(1500); say('The transformers! Look at those sparks. It is better than New Year!'); } (function go(){ if(!S || S.over || n++ > (LOW ? 7 : 14)) return; var i, c = ZC[n % 6], a, v, m = LOW ? 7 : 16, X = x + rr(-60, 60), Y = y + rr(-40, 40), h = n % 3 ? rr(20, 60) : rr(110, 190); for(i=0; i<m; i++){ if(S.parts.length > (LOW ? 36 : 150)) S.parts.shift(); a = i/m*TAU; v = rr(120, 230); S.parts.push({x:X, y:Y, h:h, vx:Math.cos(a)*v, vy:Math.sin(a)*v, vh:rr(60, 260), a:a, p:a, w:9, s:rr(1.2, 2.2), c:c, t:0, zz:1}); } S.flash = n % 2 ? .35 : .1; Audio_.noise(.12, 3400, 1, .16, 'highpass'); Audio_.sweep(rr(900, 2200), 90, .16, 'sawtooth', .05); if(n % 3 === 0) Audio_.noise(.5, 200, .8, .24, 'lowpass'); setTimeout(go, 210 + Math.random()*170); })(); }
function collapse(b, x, y){
  var cx = b.x + b.w/2, cy = b.y + b.h/2, v = b.max, a = Math.atan2(cy - y, cx - x), n = b.core ? 1 : 0, big = Math.min(140, Math.max(b.w, b.h)*.5); b.fall = .001; b.holes = []; b.tp = -Math.cos(a)*.34*rr(.5, 1); b.tr = Math.sin(a)*.34*rr(.5, 1); S.down += n; if(!n) S.bonus++; S.pct = Math.floor(S.down/S.all*100); if(S.down >= S.all) S.pct = 100;
  points(b.core ? 400 + v*100 : 300 + v*100, cx, cy, b.z + 40, 1); pop(b.ic + ' ' + b.n + '!', '#ffffff', cx, cy, b.z + 80); Audio_.noise(1.5, 170, .8, .4, 'lowpass'); Audio_.noise(.9, 900, .7, .14, 'bandpass'); Audio_.sweep(140, 34, 1.3, 'sawtooth', .09); chunks(cx, cy, b.z*.5, 24, [b.c, b.roof, '#c9ced2', '#8a5a3a'], 1.25); dust(cx, cy, 14, 12, big*.55); S.rum = .8; S.rub = S.rub.concat(rubble(b));
  if(S.down % 3 === 1 || b.id === 'gas') S.fires.push({x:cx + rr(-20, 20), y:cy + rr(-20, 20), t:0, l:b.id === 'gas' ? 30 : 14}); if(S.fires.length > (LOW ? 2 : 5)) S.fires.shift(); if(b.id === 'gas'){ dust(cx, cy, 60, 10, 60, '#5a5450', 90); S.flash = .5; }
  if(b.pow || b.id === 'tide') zap(cx, cy, 1);
  if(b.id === 'grocery' || b.id === 'icecream' || Math.random() < .42) S.food.push({x:cx, y:cy, t:0}); if(b.id === 'police') say('Hey! That was my police station!'); else if(b.id === 'icecream') say('Oh no, not the ice cream shop!'); else if(b.id === 'arcade') say('Not the arcade! Wait a minute. Are we inside the arcade?'); else if(S.down === 10) say('Send the helicopter!'); else if(S.down === Math.ceil(S.all/2) && n) say('Half of the town is rubble! Does anybody have a broom?');
  if(S.pct === 100 && !S.over) setTimeout(function(){ if(S) finish('all'); }, 2200);
}
function crush(c, x, y, how){ // a car
  if(c.dead) return; c.dead = 1; S.stat.car++; if(c.cop){ S.stat.cop++; points(300, c.x, c.y, 50, 1); robot(c.x, c.y, 30); if(S.stat.cop % 3 === 1) say(['My car! I just washed it!', 'Beep! I want my mommy board!', 'That is coming out of my allowance!'][rn(3)]); } else points(100, c.x, c.y, 40); chunks(c.x, c.y, 12, 7, [c.col || '#ffffff', '#3a3f45', '#c9d1d8']); dust(c.x, c.y, 12, 3, 22, '#8a8580'); Audio_.noise(.35, 1500, .8, .2, 'bandpass'); Audio_.thud(); var a = Math.atan2(c.y - y, c.x - x); S.fly.push({t:0, o:{car:c}, x:c.x, y:c.y, h:10, a:c.a, p:0, r:0, vx:Math.cos(a)*(how || 170), vy:Math.sin(a)*(how || 170), vh:how ? 260 : 190, w:rr(-7, 7), soft:1});
}
function robot(x, y, h){ if(S.fly.length > 12) return; S.fly.push({t:0, o:{k:'rmp:bot', c:['#ffffff']}, x:x, y:y, h:h + 20, a:0, p:0, r:0, vx:rr(-50, 50), vy:rr(-50, 50), vh:230, w:0, para:1}); Audio_.sweep(500, 1200, .3, 'sine', .06); }
function fell(set, i, x, y){ if(set[i]) return false; set[i] = {p:.01, a:Math.atan2(y - S.y, x - S.x), t:0}; return true; }
/* everything close to x, y */
function blow(x, y, r, n, all){
  var i, c, P = props(), hit = 0, L = S.B.filter(function(b){ return !b.gone && !b.fall && gap(b, x, y) < r; }).sort(function(a, b){ return gap(a, x, y) - gap(b, x, y); }); if(!all) L = L.slice(0, 2); L.forEach(function(b){ hitB(b, n, x, y); hit++; });
  for(i=S.cars.length - 1; i>=0; i--){ c = S.cars[i]; if(!c.dead && dist(c.x, c.y, x, y) < r + 16){ crush(c, S.x, S.y, 230); S.cars.splice(i, 1); hit++; } } for(i=S.cops.length - 1; i>=0; i--){ c = S.cops[i]; if(dist(c.x, c.y, x, y) < r + 16){ crush(c, S.x, S.y, 260); S.cops.splice(i, 1); hit++; } }
  P.trees.forEach(function(q, k){ if(dist(q[0], q[1], x, y) < r && fell(S.tree, k, q[0], q[1])){ S.stat.tree++; points(20, q[0], q[1], 60); hit++; Audio_.noise(.16, 700, .8, .12, 'bandpass'); } }); P.lamps.forEach(function(q, k){ if(dist(q[0], q[1], x, y) < r && fell(S.lamp, k, q[0], q[1])){ points(20, q[0], q[1], 50); hit++; Audio_.tone(900, .12, 'triangle', .08); } });
  [0, 1].forEach(function(k){ if(!S.tr[k] && train(k).some(function(o){ return o.h < 60 && dist(o.x, o.y, x, y) < r + 26; })) derail(k); }); return hit;
}
function props(){ return window.Town3D && Town3D.props ? Town3D.props() : {trees:[], lamps:[]}; }
/* train k: the engine and its three cars */
function raw(k){ var n = 10 + (LOW ? 4 : 8), L = Train.parts(S.t); return L.slice(k*n, k*n + n); }
function train(k){ if(!window.Train) return []; if(S.tr[k]) return S.tr[k]; return raw(k).filter(function(o){ return o.k === 'rail:eng' || o.k === 'rail:car'; }); }
function derail(k){
  if(S.tr[k]) return; var L = train(k).map(function(o){ return {k:o.k, c:o.c, x:o.x, y:o.y, h:o.h, a:o.a, p:o.p, r:0, s:1, rail:1}; }); S.tr[k] = L; S.stat.train++; points(1000, L[0].x, L[0].y, 90, 1); pop('🚂 TRAIN CRASH!', '#ffd23f', L[0].x, L[0].y, 130); if(window.Snd) Snd.whistle(); Audio_.noise(1.2, 300, .8, .34, 'lowpass'); Audio_.noise(.8, 2200, .6, .12, 'bandpass'); S.rum = .7; robot(L[0].x, L[0].y, 40);
  L.forEach(function(o, i){ var b = o.a + (i % 2 ? 1 : -1)*rr(.9, 1.7), v = rr(40, 110); o.vx = Math.cos(b)*v; o.vy = Math.sin(b)*v; o.vh = rr(90, 180); o.to = (i % 2 ? 1 : -1)*rr(.3, 1.2); o.mv = 1; });
}

/* ============================ WHAT THE BUTTONS DO ============================ */
function front(m){ var r = S.kd.reach*S.s*(m || .75); return [S.x + Math.cos(S.a)*r, S.y + Math.sin(S.a)*r]; }
function busy(){ return !S || overlay || S.over || S.act; }
function A(){ if(busy()) return true; S.act = 'smash'; S.u = 0; S.did = 0; Audio_.noise(.2, 500, .7, .1, 'bandpass'); return true; }
function B(){ if(busy() || S.cd > 0) return true; S.act = 'roar'; S.u = 0; S.did = 0; S.cd = 1.8; Beast.voice(S.k, 1.2); return true; }
/* what could it pick up? */
function near(){
  var f = front(.8), b = null, bd = 74; function see(x, y, o){ var d = Math.min(dist(x, y, f[0], f[1]), dist(x, y, S.x, S.y) - 16); if(d < bd){ bd = d; b = o; } }
  [0, 1].forEach(function(k){ train(k).forEach(function(o, i){ if(o.h < 70 && !o.out) see(o.x, o.y, {tr:k, i:i}); }); }); S.cops.forEach(function(c, i){ see(c.x, c.y, {cop:i}); }); S.cars.forEach(function(c, i){ see(c.x, c.y, {car:i}); }); if(!b){ bd = 60; props().trees.forEach(function(q, i){ if(!S.tree[i] || !S.tree[i].out) see(q[0], q[1], {tree:i}); }); } return b;
}
function C(){
  if(busy()) return; if(S.hold) return toss(); var n = S.h > 0 ? null : S.can; if(n){ var o, c; if(n.tr !== undefined){ if(!S.tr[n.tr]) derail(n.tr); o = S.tr[n.tr].splice(n.i, 1)[0]; S.hold = {k:o.k, c:o.c, rail:1}; pop('🚂 You have the train!', '#ffd23f'); } else if(n.cop !== undefined){ c = S.cops.splice(n.cop, 1)[0]; S.hold = {car:c}; robot(c.x, c.y, 40); S.stat.cop++; points(200, c.x, c.y, 60); } else if(n.car !== undefined){ c = S.cars.splice(n.car, 1)[0]; S.hold = {car:c}; } else { var P = props().trees[n.tree]; S.tree[n.tree] = {p:9, a:0, out:1, t:9}; S.hold = {k:Life.white() ? 'tree1' : 'tree0', c:['#ffffff'], s:P[2]}; dust(P[0], P[1], 8, 3, 18, '#a98a66'); }
    Audio_.sweep(180, 420, .2, 'triangle', .1); S.can = null; return; }
  if(S.h <= 0){ S.vh = 350; S.h = .1; Audio_.sweep(120, 320, .3, 'sine', .1); }
}
function toss(){ var o = S.hold, g = Beast.grip(S.k, S, S.s), v = S.k === 'ape' ? 760 : 620, a = S.a, b = null, bd = .5; S.B.forEach(function(q){ if(q.gone || q.fall || q.safe) return; var x = q.x + q.w/2 - S.x, y = q.y + q.h/2 - S.y, d = Math.hypot(x, y), e = Math.abs(wrapA(Math.atan2(y, x) - S.a)); if(d < 800 && e < bd){ bd = e; b = Math.atan2(y, x); } }); if(b !== null) a = b; S.hold = null; S.act = 'throw'; S.u = 0; S.did = 1; S.fly.push({t:0, o:o, x:g.x, y:g.y, h:g.h, a:S.a, p:0, r:0, vx:Math.cos(a)*v, vy:Math.sin(a)*v, vh:120, w:rr(4, 8)}); Audio_.sweep(700, 200, .4, 'sine', .1); }

/* ============================ EVERY MOMENT ============================ */
function tick(dt){
  if(!API.on) return false; if(!S || !dv2 || scene !== 'drive'){ close(); return true; } var s = S, i, c, v, mag = 0, want = s.a, top = s.kd.sp, b, d, q; s.t += dt; if($('pads').hidden) showPads(true); s.flash = Math.max(0, s.flash - dt); if(overlay) return true;
  if(s.over){ s.over += dt; if(s.over > (s.why === 'all' ? 4.4 : 3.4) && !s.out){ s.out = 1; fadeTo(function(){ if(S) done(); }); } }
  s.cd -= dt; if(s.sayT > 0) s.sayT -= dt; if((s.ct -= dt) <= 0) s.combo = 1; s.rum = Math.max(0, (s.rum || 0) - dt); s.pops = s.pops.filter(function(p){ return (p.k += dt) < 1.7; });
  // walking: the stick is how you see it on the screen
  if(!s.over){ v = stickVec(); mag = Math.min(1, Math.hypot(v.x, v.y)); if(mag > .2){ want = s.yaw + Math.atan2(v.x, -v.y); s.goal = null; } else { mag = 0; if(s.goal){ q = s.goal; if(q.way){ want = Math.atan2(q.way[1] - s.y, q.way[0] - s.x); mag = 1; if(dist(q.way[0], q.way[1], s.x, s.y) < 34 || (q.t += dt) > 6){ q.way = null; q.t = 0; } } else { d = q.b ? gap(q.b, s.x, s.y) : dist(q.x, q.y, s.x, s.y); want = Math.atan2(q.y - s.y, q.x - s.x); if(q.b && (q.b.gone || q.b.fall)) s.goal = null; else if(q.b && d < 58 + s.kd.r*.3){ if(!s.act){ s.a += clamp(wrapA(want - s.a), -5*dt, 5*dt); if(Math.abs(wrapA(want - s.a)) < .4) A(); } } else if(!q.b && d < 24 || (q.t += dt) > 9) s.goal = null; else mag = 1; } } } }
  if(s.act === 'smash') mag *= .25; else if(s.act === 'roar') mag *= .4; if(mag) s.a = wrapA(s.a + clamp(wrapA(want - s.a), -4.6*dt, 4.6*dt)); s.v += (mag*top*(Math.abs(wrapA(want - s.a)) > 1.2 ? .4 : 1) - s.v)*Math.min(1, dt*6); s.yaw = wrapA(s.yaw + clamp(wrapA(s.a - s.yaw), -1, 1)*(mag && Math.abs(wrapA(s.a - s.yaw)) < 2.5 ? 1 : .15)*dt*1.35);
  var ox = s.x, oy = s.y; s.x = clamp(s.x + Math.cos(s.a)*s.v*dt, -900, 5200); s.y = clamp(s.y + Math.sin(s.a)*s.v*dt, -1900, 1476); var R = 30, bump = null; for(i=0; i<s.B.length; i++){ b = s.B[i]; if(b.gone || b.fall > .3 || s.x < b.x - R || s.x > b.x + b.w + R || s.y < b.y - R || s.y > b.y + b.h + R) continue; d = gap(b, s.x, s.y); if(d >= R) continue; bump = b; if(gap(b, ox, oy) > 0){ if(gap(b, s.x, oy) >= R) s.y = oy; else if(gap(b, ox, s.y) >= R) s.x = ox; else { s.x = ox; s.y = oy; } } else { q = Math.atan2(s.y - b.y - b.h/2, s.x - b.x - b.w/2); s.x += Math.cos(q)*200*dt; s.y += Math.sin(q)*200*dt; } }
  if(bump && mag && !s.act && (easy() || s.goal && bump !== s.goal.b)){
    if(!bump.safe) A(); else if(s.goal && !s.goal.way){ q = null; d = 1e9; [[-70, -70], [70, -70], [-70, 70], [70, 70]].forEach(function(o){ var X = o[0] < 0 ? bump.x + o[0] : bump.x + bump.w + o[0], Y = o[1] < 0 ? bump.y + o[1] : bump.y + bump.h + o[1], l = dist(X, Y, s.x, s.y) + dist(X, Y, s.goal.x, s.goal.y)*1.2; if(l < d){ d = l; q = [X, Y]; } }); s.goal.way = q; s.goal.t = 0; }
  }
  if(s.v > 20){ s.sw += dt*(2.6 + s.v*.022); i = Math.floor(s.sw/Math.PI); if(i !== s.foot && s.h <= 0){ s.foot = i; s.rum = Math.max(s.rum, .1); Audio_.behind(function(){ Audio_.noise(.2, 85, .8, .24, 'lowpass'); }); dust(s.x, s.y, 4, 1, 15, '#c9bda6'); step(); } }
  if(s.h > 0 || s.vh){ s.vh -= 720*dt; s.h += s.vh*dt; if(s.h <= 0){ s.h = s.vh = 0; s.rum = .5; Audio_.noise(.7, 90, .8, .4, 'lowpass'); Audio_.thud(); dust(s.x, s.y, 6, 10, 40); s.wave = .01; blow(s.x, s.y, 128, 1, 1); s.cops.forEach(function(c){ if(dist(c.x, c.y, s.x, s.y) < 300) c.hop = 150; }); } } if(s.wave && (s.wave += dt) > .7) s.wave = 0;
  if(s.act){ s.u += dt/(s.act === 'smash' ? .46 : s.act === 'roar' ? 1 : .4); if(!s.did && s.u > (s.act === 'smash' ? .5 : .25)){ s.did = 1; if(s.act === 'smash') strike(); else roar(); } if(s.u >= 1){ s.act = ''; s.u = 0; } }
  s.can = s.hold || s.act ? null : near(); var n = s.hold ? 'THROW' : s.can ? 'GRAB' : 'JUMP', pc = $('padC'); if(pc.hidden) pc.hidden = false; if(pc.textContent !== n) pc.textContent = n; pc = $('padA'); if(pc.textContent !== 'SMASH') pc.textContent = 'SMASH'; pc = $('padB'); if(pc.hidden) pc.hidden = false; if(pc.textContent !== 'ROAR') pc.textContent = 'ROAR';
  world(dt); police(dt); if(!s.over && !easy() && s.en <= 0){ s.en = 0; finish('tired'); say('It is getting sleepy! Good night, giant.'); } bar(); return true;
}
/* small things under its feet */
function step(){ var i, c, P = props(); for(i=S.cars.length - 1; i>=0; i--){ c = S.cars[i]; if(dist(c.x, c.y, S.x, S.y) < 40){ S.cars.splice(i, 1); crush(c, S.x, S.y); } } for(i=S.cops.length - 1; i>=0; i--){ c = S.cops[i]; if(dist(c.x, c.y, S.x, S.y) < 40){ S.cops.splice(i, 1); crush(c, S.x, S.y); } } P.trees.forEach(function(q, k){ if(Math.abs(q[0] - S.x) < 36 && Math.abs(q[1] - S.y) < 36 && fell(S.tree, k, q[0], q[1])){ S.stat.tree++; points(10, q[0], q[1], 50); } }); P.lamps.forEach(function(q, k){ if(Math.abs(q[0] - S.x) < 34 && Math.abs(q[1] - S.y) < 34 && fell(S.lamp, k, q[0], q[1])) points(10, q[0], q[1], 50); }); [0, 1].forEach(function(k){ if(!S.tr[k] && train(k).some(function(o){ return o.h < 60 && dist(o.x, o.y, S.x, S.y) < 62; })) derail(k); }); }
function strike(){ var s = S, f = front(), p = s.kd.pow*(s.hold ? 1.6 : 1), n = 0, H = s.hel; if(H && !H.hit && dist(H.x, H.y, s.x, s.y) < 170 && H.h < s.kd.top*s.s + s.h + 60){ heliDown(); n++; } n += s.k === 'long' ? blow(s.x, s.y, 128, p, 1) : blow(f[0], f[1], 50, p); if(!n) n = blow(s.x, s.y, 58, p); if(!n) Audio_.noise(.2, 300, .7, .1, 'lowpass'); }
function roar(){ var s = S, n = 0; s.wave = .01; s.cops.forEach(function(c){ if(dist(c.x, c.y, s.x, s.y) < 560){ c.flee = 3.4; n++; } }); s.B.forEach(function(b){ if(!b.gone && !b.fall && gap(b, s.x, s.y) < 170){ b.shake = .8; chunks(clamp(s.x, b.x, b.x + b.w), clamp(s.y, b.y, b.y + b.h), b.z*.5, 3, ['#bfe6ff', '#ffffff']); addTo(10); } }); if(n) points(50*n, s.x, s.y, 190, 1); s.rum = .5; }
function world(dt){
  var s = S, i, p, c, b;
  s.parts = s.parts.filter(function(p){ p.t += dt; p.vh -= 520*dt; p.x += p.vx*dt; p.y += p.vy*dt; p.h += p.vh*dt; p.a += p.w*dt; p.p += p.w*dt*.7; if(p.h < 1){ p.h = 1; p.vh *= -.32; p.vx *= .6; p.vy *= .6; p.w *= .5; } if(p.zz) p.s *= 1 - dt*.55; return p.t < (p.zz ? 2.1 : 3.2); });
  s.puffs = s.puffs.filter(function(p){ p.t += dt; p.x += p.vx*dt; p.y += p.vy*dt; p.h += p.vh*dt; p.vx *= 1 - dt; p.vy *= 1 - dt; p.s += p.g*dt; return p.t < p.l; });
  s.fires = s.fires.filter(function(f){ f.t += dt; if((f.n = (f.n || 0) - dt) < 0){ f.n = LOW ? .5 : .24; dust(f.x, f.y, 34, 1, 17, '#8b8683', 74); } return f.t < f.l; });
  s.B.forEach(function(b){ if(b.shake > 0) b.shake = Math.max(0, b.shake - dt*2.4); if(b.fall > 0 && !b.gone){ b.fall += dt/1.5; if(Math.random() < dt*16) dust(rr(b.x, b.x + b.w), rr(b.y, b.y + b.h), 12, 1, 34); if(b.fall >= 1){ b.gone = 1; b.fall = 1; } } });
  [s.tree, s.lamp].forEach(function(L){ for(var k in L){ var f = L[k]; if(f.p < 1.5){ f.t += dt; f.p = Math.min(1.5, f.p + f.t*7*dt + dt*.5); } } });
  s.cars.forEach(function(c){ if(!c.v) return; var r = c.r1, m = dist(c.x, c.y, s.x, s.y) < 420 ? 2.2 : 1; c.x += Math.cos(c.a)*c.v*m*dt; c.y += Math.sin(c.a)*c.v*m*dt; if(r.hor ? c.x < r.x1 + 20 && c.d < 0 || c.x > r.x2 - 20 && c.d > 0 : c.y < r.y1 + 20 && c.d < 0 || c.y > r.y2 - 20 && c.d > 0){ c.d *= -1; c.a = wrapA(c.a + Math.PI); var l = Math.min(20, r.half*.5)*c.d; if(r.hor) c.y = r.y1 + l; else c.x = r.x1 - l; } });
  s.tr.forEach(function(L){ if(L) L.forEach(function(o){ if(!o.mv) return; o.vh -= 400*dt; o.x += o.vx*dt; o.y += o.vy*dt; o.h += o.vh*dt; o.r += (o.to - o.r)*Math.min(1, dt*4); o.p *= 1 - dt*2; if(o.h <= 0){ o.h = 0; o.mv = 0; Audio_.thud(); dust(o.x, o.y, 8, 4, 30); } }); });
  s.food = s.food.filter(function(f){ f.t += dt; if(f.t > 1.6 && dist(f.x, f.y, s.x, s.y) < 84){ Audio_.crunch(); Audio_.good(); s.en = Math.min(100, s.en + 25); points(200, f.x, f.y, 60, 1); pop('🍕 Yum!', '#ffb84d', s.x, s.y, 200); return false; } return true; });
  for(i=s.fly.length - 1; i>=0; i--){ p = s.fly[i]; p.t += dt; p.vh -= (p.para && p.vh < -30 ? 0 : 620)*dt; if(p.para && p.vh < -46) p.vh = -46; p.x += p.vx*dt; p.y += p.vy*dt; p.h += p.vh*dt; p.p += p.w*dt; if(!p.para && !p.soft && !p.bang){ if(s.hel && !s.hel.hit && Math.hypot(dist(p.x, p.y, s.hel.x, s.hel.y), p.h - s.hel.h) < 80){ heliDown(); p.bang = 1; }
      for(var j=0; j<s.B.length; j++){ b = s.B[j]; if(!b.gone && !b.fall && p.h < b.z && gap(b, p.x, p.y) < 16){ p.bang = 1; hitB(b, p.o.rail ? 5 : p.o.car ? 3 : 2, p.x, p.y); points(p.o.rail ? 500 : 200, p.x, p.y, 70, 1); p.vx *= -.2; p.vy *= -.2; p.vh = 120; chunks(p.x, p.y, 40, 8, ['#c9d1d8', '#3a3f45', '#ffb02e']); break; } } }
    if(p.h <= 0){ p.h = 0; if(p.para || p.done || p.vh > -90){ if(!p.para) dust(p.x, p.y, 8, 3, 24, '#8a8580'); s.fly.splice(i, 1); continue; } p.done = 1; p.vh *= -.35; p.vx *= .5; p.vy *= .5; Audio_.thud(); if(!p.soft && !p.bang){ p.bang = 1; blow(p.x, p.y, 40, 1); } } }
}
/* ============================ THE POLICE, THE FIRE TRUCKS, THE HELICOPTER ============================ */
function police(dt){
  var s = S, i, c, d, want, P, q, H = s.hel; if(s.over) return; s.next -= dt; var most = Math.min(LOW ? 2 : 4, 1 + Math.floor(s.down/5));
  if(s.next <= 0 && s.down > 0){ s.next = 5.5; if(s.cops.length < most){ var f = s.cops.filter(function(q){ return q.kind === 'fire'; }).length < 1 && s.down > 3, e = [[-60, 800], [2330, 800], [1200, 60], [1200, 1190], [2100, 1190]].sort(function(a, b){ return Math.abs(dist(a[0], a[1], s.x, s.y) - 800) - Math.abs(dist(b[0], b[1], s.x, s.y) - 800); })[rn(2)]; s.cops.push({cop:1, lit:1, kind:f ? 'fire' : 'cop', col:f ? '#d9302f' : '#22345f', x:e[0], y:e[1], a:Math.atan2(s.y - e[1], s.x - e[0]), v:0, t:0, w:0, h:0}); if(s.cops.length === 1 && !s.met){ s.met = 1; say('This is Chief Bolt! We are all robots here. Beep! Please stop stepping on things!'); } } }
  s.siren -= dt; if(s.siren <= 0 && s.cops.length){ s.siren = 2.6; var near_ = Math.min.apply(null, s.cops.map(function(c){ return dist(c.x, c.y, s.x, s.y); })); if(window.Snd) Snd.siren(.05*clamp(1.2 - near_/1300, .2, 1), 2.4); }
  for(i=s.cops.length - 1; i>=0; i--){ c = s.cops[i]; d = dist(c.x, c.y, s.x, s.y); c.t += dt; c.flee = Math.max(0, (c.flee || 0) - dt); if(c.hop){ c.vh = c.hop; c.hop = 0; c.h = .1; } if(c.h > 0){ c.vh -= 400*dt; c.h = Math.max(0, c.h + c.vh*dt); }
    if(!c.P || (c.w -= dt) <= 0){ c.w = 2.4 + Math.random(); c.P = roadPath(c.x, c.y, c.flee ? c.x*2 - s.x : s.x, c.flee ? c.y*2 - s.y : s.y).slice(1); c.i = 0; } q = c.P[Math.min(c.i, c.P.length - 1)]; if(q && dist(q[0], q[1], c.x, c.y) < 34 && c.i < c.P.length - 1) q = c.P[++c.i]; var stop = !c.flee && d < (c.kind === 'fire' ? 230 : 190) || !q || dist(q[0], q[1], c.x, c.y) < 20;
    if(q && !stop){ want = Math.atan2(q[1] - c.y, q[0] - c.x); c.a = wrapA(c.a + clamp(wrapA(want - c.a), -3.4*dt, 3.4*dt)); } c.v += ((stop ? 0 : 250) - c.v)*Math.min(1, dt*3); c.x += Math.cos(c.a)*c.v*dt; c.y += Math.sin(c.a)*c.v*dt;
    if(!c.flee && d < 330){ if(c.kind === 'fire'){ c.n = (c.n || 0) - dt; if(c.n <= 0){ c.n = LOW ? .14 : .06; P = d/1.05; s.parts.push({water:1, x:c.x, y:c.y, h:32, vx:(s.x - c.x)/1.05, vy:(s.y - c.y)/1.05, vh:360 + rr(-20, 20), a:0, p:0, w:0, s:rr(5, 8), c:'#8fdcff', t:2.1}); } if(!easy()) s.en -= 3.4*dt; } else if(!easy()) s.en -= 1.6*dt; if(!s.wet && c.kind === 'fire' && c.t > 3){ s.wet = 1; pop('💦 That tickles!', '#8fdcff', s.x, s.y, 200); } } }
  if(!H && s.down >= 10 && (s.hn = (s.hn === undefined ? 1 : s.hn) - dt) <= 0) s.hel = H = {x:s.x + 700, y:s.y - 500, h:330, a:0, t:0, u:rr(0, 6)};
  if(H){ H.t += dt; if(H.hit){ H.hit += dt; H.vh -= 260*dt; H.h += H.vh*dt; H.a += dt*9; H.x += H.vx*dt; H.y += H.vy*dt; if(H.h <= 0){ dust(H.x, H.y, 20, 10, 40, '#6a6460'); chunks(H.x, H.y, 16, 14, ['#2f62d0', '#c9d1d8', '#22262e']); Audio_.noise(1, 200, .8, .35, 'lowpass'); s.hel = null; s.hn = 22; } }
    else { H.u += dt*.55; var low_ = H.t % 13 > 8, hu = s.yaw + Math.sin(H.u)*1.15, tx = s.x + Math.cos(hu)*(low_ ? 125 : 330), ty = s.y + Math.sin(hu)*(low_ ? 125 : 330); H.a = Math.atan2(ty - H.y, tx - H.x); H.x += (tx - H.x)*Math.min(1, dt*1.3); H.y += (ty - H.y)*Math.min(1, dt*1.3); H.h += ((low_ ? s.kd.top*s.s*.8 + 10 : 235) - H.h)*Math.min(1, dt*1.4); if(!easy()) s.en -= .8*dt; if((H.b = (H.b || 0) - dt) < 0){ H.b = .16; Audio_.behind(function(){ Audio_.noise(.08, 130, .9, .05, 'lowpass'); }); } } }
}
function heliDown(){ var H = S.hel; if(!H || H.hit) return; H.hit = .01; H.vh = 40; H.vx = Math.cos(S.a)*160; H.vy = Math.sin(S.a)*160; S.stat.heli++; points(1500, H.x, H.y, H.h, 1); pop('🚁 GOT IT!', '#ffd23f', H.x, H.y, H.h + 40); Audio_.thud(); Audio_.sweep(900, 100, 1.2, 'sawtooth', .06); robot(H.x, H.y, H.h); if(!S.hs){ S.hs = 1; say('Mayday! It is all right, I have a parachute!'); } }

/* ============================ SCREEN AND FINGERS ============================ */
function bar(){
  if(!S) return; var b = $('boatBar'), L = S.over ? [] : [['done', '🏁 I am done']], key = 'smash' + L.length; b.hidden = !L.length; if(b.dataset.key === key) return; b.dataset.key = key; b.innerHTML = ''; L.forEach(function(w){ var c = el('button', '', w[1]); c.className = 'chip'; c.type = 'button'; c.onclick = function(e){ e.stopPropagation(); Audio_.blip(700); finish('done'); }; b.appendChild(c); });
}
function down(e){
  if(!S || S.over) return; var p, b = null, i, h, q; if(S.three){ for(h=70; h>=0 && !b; h-=14){ q = Town3D.roomAtH ? Town3D.roomAtH(e.clientX, e.clientY, h) : null; if(!q) continue; S.B.forEach(function(o){ if(!o.gone && !o.fall && o.z >= h && gap(o, q[0], q[1]) < 1) b = b || o; }); } p = Town3D.roomAt(e.clientX, e.clientY); } else p = [S.x + (e.clientX - VW/2)/S.z, S.y + (e.clientY - VH*.55)/S.z];
  if(!b && p) S.B.forEach(function(o){ if(!o.gone && !o.fall && gap(o, p[0], p[1]) < 14) b = o; }); if(b){ S.goal = {b:b, x:b.x + b.w/2, y:b.y + b.h/2, t:0}; if(gap(b, S.x, S.y) > 0){ S.goal.x = clamp(S.x, b.x + Math.min(20, b.w*.3), b.x + b.w - Math.min(20, b.w*.3)); S.goal.y = clamp(S.y, b.y + Math.min(20, b.h*.3), b.y + b.h - Math.min(20, b.h*.3)); } } else if(p && dist(p[0], p[1], S.x, S.y) < 1600) S.goal = {x:p[0], y:p[1], t:0};
}
function draw(g, t){
  var s = S; if(!s) return; var T = [], G = [], B = [], C = [], tall = VH > VW, m = {x:s.x, y:s.y, a:s.a, h:s.h}, i, q, back = (tall ? 520 : 440) + s.s*24, up = tall ? 400 : 320, x = s.x - Math.cos(s.yaw)*back + Math.cos(s.yaw)*70, y = s.y - Math.sin(s.yaw)*back + Math.sin(s.yaw)*70, sk = s.rum*7;
  if(!s.cam) s.cam = {x:x, y:y, h:up, tan:.52}; s.cam.x += (x - s.cam.x)*.2; s.cam.y += (y - s.cam.y)*.2; s.cam.h = up + s.h*.3 + (Math.random() - .5)*sk; s.cam.a = s.yaw + (Math.random() - .5)*sk*.002; s.cam.p = tall ? -.52 : -.44;
  Beast.body(T, s.k, m, {sw:s.sw, mv:clamp(s.v/150, 0, 1), t:t, act:s.act, u:s.u, s:s.s, hold:s.hold}); B.push([s.x, s.y, s.kd.r*s.s*1.25, .42]);
  if(s.hold){ q = Beast.grip(s.k, m, s.s); if(s.hold.car) C.push({x:q.x, y:q.y, h:q.h, a:s.a + 1.57, p:.12, r:0, kind:s.hold.car.kind, col:s.hold.car.col}); else T.push({k:s.hold.k, x:q.x, y:q.y, h:q.h, a:s.a + 1.57, p:s.hold.rail ? .1 : 1.2, c:s.hold.c, s:s.hold.s || 1}); }
  s.B.forEach(function(b){ if(b.gone) return; b.holes.forEach(function(h){ T.push({k:'rmp:hit', x:h.x, y:h.y, h:h.h, a:h.a, p:0, s:h.s, c:['#ffffff']}); }); });
  s.rub.forEach(function(r){ T.push(r); }); s.fires.forEach(function(f){ var k = Math.min(1, f.t*2, (f.l - f.t)); T.push({k:'rmp:fire', x:f.x, y:f.y, h:16, a:t*3, p:0, s:k*(1.1 + Math.sin(t*17 + f.x)*.16), c:['#ffffff']}); }); s.parts.forEach(function(p){ T.push({k:p.zz ? 'spc:hot' : p.water ? 'rmp:drop' : 'cube', x:p.x, y:p.y, h:p.h, a:p.a, p:p.p, s:p.s, c:[p.c]}); });
  s.food.forEach(function(f){ if(f.t > 1.4){ T.push({k:'rmp:pizza', x:f.x, y:f.y, h:52 + Math.sin(t*3)*6, a:t*1.6, p:.5, s:1.5, c:['#ffffff']}); G.push({k:'rmp:puff', x:f.x, y:f.y, h:58, s:34, c:'#ffe27a', al:.2}); } });
  if(window.Train){ [0, 1].forEach(function(k){ if(s.tr[k]) s.tr[k].forEach(function(o){ T.push(o); }); else raw(k).forEach(function(o){ T.push(o); }); }); Train.parts(t).slice(2*(10 + (LOW ? 4 : 8))).forEach(function(o){ if(o.k !== 'rail:cow') T.push(o); }); }
  s.fly.forEach(function(p){ if(p.o.car) C.push({x:p.x, y:p.y, h:p.h + 6, a:p.a, p:p.p, r:p.p*.4, kind:p.o.car.kind, col:p.o.car.col}); else T.push({k:p.o.k, x:p.x, y:p.y, h:p.h, a:p.a, p:p.para ? Math.sin(t*2 + p.t)*.1 : p.p, c:p.o.c, s:p.o.s || 1}); if(p.para && p.vh < 0) T.push({k:'rmp:para', x:p.x, y:p.y, h:p.h, a:0, p:Math.sin(t*2 + p.t)*.1, s:1, c:['#ffffff']}); B.push([p.x, p.y, 16]); });
  if(s.hel){ var H = s.hel; T.push({k:'rmp:heli', x:H.x, y:H.y, h:H.h, a:H.a, p:-.12, r:0, s:1.15, c:['#ffffff']}, {k:'rmp:rotor', x:H.x, y:H.y, h:H.h + 26, a:t*26, p:0, s:1.15, c:['#ffffff']}); B.push([H.x, H.y, 40, .25]); }
  s.puffs.forEach(function(p){ var q = Math.hypot(p.x - s.cam.x, p.y - s.cam.y, p.h - s.cam.h) - p.s; if(q > 150) G.push({k:'rmp:puff', x:p.x, y:p.y, h:p.h, s:p.s, c:p.c, al:.42*Math.min(1, (q - 150)/160)*Math.min(1, (p.l - p.t)*1.2)}); }); if(s.wave) B.push([s.x, s.y, 60 + s.wave*420, .5*(1 - s.wave/.7), '#fff3c4']); if(s.goal && !s.goal.b) B.push([s.goal.x, s.goal.y, 22 + Math.sin(t*6)*3, .8, '#ffd23f']);
  s.cars.concat(s.cops).forEach(function(c){ C.push(c); if(dist(c.x, c.y, s.x, s.y) < 900) B.push([c.x, c.y, 26, .3]); }); s.people.forEach(function(p){ p.ph = t + p.x; p.a = Math.atan2(s.y - p.y, s.x - p.x); });
  s.three = !!(window.Town3D && Town3D.smash && Town3D.smash(t, {cam:s.cam, B:s.B, T:T, cars:C, blobs:B, glass:G, people:s.people, tree:s.tree, lamp:s.lamp})); if(!s.three) flat(g, t, T, C); hud(g, t);
}
function where(x, y, h){ if(S.three) return Town3D.airProj(x, y, h); return {x:(x - S.x)*S.z + VW/2, y:(y - S.y)*S.z + VH*.55 - h*S.z*.4, k:S.z}; }
function hud(g, t){
  var s = S, low = VH < 480, W = Math.min(300, VW*.5), x = VW/2 - W/2, y = low ? 8 : VW < 520 ? 62 : 16, q, n; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; Race.h.pill(g, x, y, W, 62); g.fillStyle = '#ffd23f'; g.font = '700 25px Comfortaa, sans-serif'; g.fillText(num(s.score), VW/2, y + 27);
  g.fillStyle = '#26303c'; roundRect(g, x + 16, y + 37, W - 78, 14, 7); g.fill(); g.fillStyle = '#ff7a3f'; roundRect(g, x + 16, y + 37, Math.max(14, (W - 78)*s.pct/100), 14, 7); g.fill(); g.fillStyle = '#fff'; g.font = '700 15px Comfortaa, sans-serif'; g.textAlign = 'right'; g.fillText('🏚️ ' + s.pct + '%', x + W - 10, y + 50); g.textAlign = 'center';
  if(!easy()){ Race.h.pill(g, x, y + 66, W, 20); g.fillStyle = '#26303c'; roundRect(g, x + 34, y + 71, W - 48, 10, 5); g.fill(); g.fillStyle = s.en < 30 ? Math.sin(t*9) > 0 ? '#ff5a4a' : '#ffb84d' : '#6ee6a0'; roundRect(g, x + 34, y + 71, Math.max(10, (W - 48)*s.en/100), 10, 5); g.fill(); g.font = '14px serif'; g.fillText('🍕', x + 19, y + 81); }
  if(s.combo >= 2){ g.save(); g.translate(VW/2 + W/2 + (VW > 620 ? 44 : -26), y + (VW > 620 ? 36 : 104)); g.rotate(-.12); g.font = '700 ' + Math.round(26 + Math.sin(t*12)*2) + 'px Comfortaa, sans-serif'; g.lineWidth = 6; g.strokeStyle = '#7a1f2a'; g.strokeText('x' + Math.floor(s.combo), 0, 0); g.fillStyle = '#ffe33f'; g.fillText('x' + Math.floor(s.combo), 0, 0); g.restore(); }
  s.pops.forEach(function(p){ if(p.x === undefined) q = {x:VW/2, y:VH*.36, k:1}; else q = where(p.x, p.y, p.h + p.k*36); if(!q || q.x < 0 || q.x > VW || q.y < 0) return; g.globalAlpha = clamp((1.7 - p.k)*2, 0, 1); g.font = '700 ' + (p.x === undefined ? 30 : 21) + 'px Comfortaa, sans-serif'; g.lineWidth = 5; g.strokeStyle = 'rgba(3,24,43,.8)'; g.strokeText(p.t, q.x, q.y); g.fillStyle = p.c; g.fillText(p.t, q.x, q.y); g.globalAlpha = 1; });
  if(s.sayT > 0) bubble(g, '📢 ' + s.say, y + (easy() ? 74 : 98)); if(s.t < 9 && s.sayT <= 0 && !s.over) bubble(g, 'SMASH the buildings, ROAR at the police, GRAB cars and trees and throw them!', y + 98);
  // where is the next building?
  if(!s.over && s.down < s.all){ var b = null, bd = 1e9; s.B.forEach(function(o){ if(!o.core || o.safe || o.gone || o.fall) return; var d = gap(o, s.x, s.y); if(d < bd){ bd = d; b = o; } }); if(b && bd > 330){ var a = wrapA(Math.atan2(b.y + b.h/2 - s.y, b.x + b.w/2 - s.x) - s.yaw), X = VW/2 + Math.sin(a)*Math.min(VW/2 - 60, 260), Y = VH*.5 - Math.cos(a)*Math.min(VH*.26, 170); g.fillStyle = 'rgba(3,24,43,.72)'; g.beginPath(); g.arc(X, Y, 22, 0, 7); g.fill(); g.save(); g.translate(X, Y); g.rotate(a); g.fillStyle = '#ff7a3f'; g.beginPath(); g.moveTo(0, -38); g.lineTo(-9, -26); g.lineTo(9, -26); g.fill(); g.restore(); g.font = '20px serif'; g.fillText(b.ic, X, Y + 7); } }
  if(s.over){ n = s.over; g.fillStyle = 'rgba(8,4,24,' + Math.min(.62, n*.4) + ')'; g.fillRect(0, 0, VW, VH); g.fillStyle = 'rgba(0,0,0,.22)'; for(var i=0; i<VH; i+=4) g.fillRect(0, i, VW, 1.4); g.font = '700 ' + Math.round(Math.min(VW*.12, 74)) + 'px monospace'; g.lineWidth = 10; g.strokeStyle = '#7a1f7a'; g.strokeText('GAME OVER', VW/2, VH*.44); g.fillStyle = Math.sin(t*8) > -.4 ? '#ffe33f' : '#ff5ab0'; g.fillText('GAME OVER', VW/2, VH*.44); g.font = '700 26px monospace'; g.fillStyle = '#fff'; g.fillText(num(s.score) + ' POINTS', VW/2, VH*.44 + 48); }
  if(s.flash > 0){ g.fillStyle = 'rgba(235,252,255,' + Math.min(1, s.flash) + ')'; g.fillRect(0, 0, VW, VH); }
}
function bubble(g, t, y){ var L = [], w = Math.min(VW - 40, 520), a = '', W; g.font = '700 16px Comfortaa, sans-serif'; t.split(' ').forEach(function(q){ if(g.measureText(a + ' ' + q).width > w - 30){ L.push(a); a = q; } else a = a ? a + ' ' + q : q; }); L.push(a); W = Math.max.apply(null, L.map(function(q){ return g.measureText(q).width; })) + 30; Race.h.pill(g, VW/2 - W/2, y, W, L.length*21 + 14); g.fillStyle = '#fff'; g.textAlign = 'center'; L.forEach(function(q, i){ g.fillText(q, VW/2, y + 23 + i*21); }); }
/* without 3D: the town from above */
function flat(g, t, T, C){
  var s = S, z = s.z = clamp(Math.min(VW, VH)/820, .5, 1.1), X = function(x){ return (x - s.x)*z + VW/2; }, Y = function(y){ return (y - s.y)*z + VH*.55; }, IC = {'rail:eng':'🚂', 'rail:car':'🚃', 'rmp:heli':'🚁', 'rmp:fire':'🔥', 'rmp:pizza':'🍕', 'rmp:bot':'🤖', 'rmp:para':'🚁', 'tree0':'🌳', 'tree1':'🌳'}; function ic(c, x, y, p){ g.font = Math.round(p*z) + 'px serif'; g.textAlign = 'center'; g.fillText(c, X(x), Y(y) + p*z*.35); }
  g.fillStyle = '#79c258'; g.fillRect(0, 0, VW, VH); g.fillStyle = '#ecd497'; g.fillRect(0, Y(1440), VW, VH); g.fillStyle = '#2f9fc0'; g.fillRect(0, Y(1500), VW, VH); g.fillStyle = '#646c74'; ROADS.forEach(function(r){ var h = r.stub ? 30 : r.half; if(r.hor) g.fillRect(X(r.x1), Y(r.y1 - h), (r.x2 - r.x1)*z, h*2*z); else g.fillRect(X(r.x1 - h), Y(r.y1), h*2*z, (r.y2 - r.y1)*z); });
  s.B.forEach(function(b){ var j = b.shake*4*Math.sin(t*60), x = X(b.x) + j, y = Y(b.y), w = b.w*z, h = b.h*z; if(x > VW || y > VH || x + w < 0 || y + h < 0) return; if(b.gone || b.fall){ g.fillStyle = '#8d857b'; g.fillRect(x, y, w, h); for(var i=0; i<12; i++){ g.fillStyle = [b.c, b.roof, '#6a645e'][i % 3]; g.fillRect(x + (i*37 % 100)/110*w, y + (i*61 % 100)/110*h, 16*z, 12*z); } return; } g.fillStyle = b.c; g.fillRect(x, y, w, h); g.fillStyle = b.roof; g.fillRect(x + 5*z, y + 5*z, w - 10*z, h - 10*z); ic(b.ic, b.x + b.w/2, b.y + b.h/2, 44); if(b.hp < b.max){ g.fillStyle = 'rgba(20,14,10,.55)'; for(i=0; i<(b.max - b.hp)*2; i++){ g.beginPath(); g.arc(x + (i*47 % 90 + 5)/100*w, y + (i*29 % 90 + 5)/100*h, 11*z, 0, 7); g.fill(); } } });
  T.forEach(function(o){ if(IC[o.k]) ic(IC[o.k], o.x, o.y, o.k === 'rmp:heli' ? 80 : 46); else if(o.k === 'cube' || o.k === 'rmp:drop'){ g.fillStyle = o.c[0]; g.fillRect(X(o.x), Y(o.y) - o.h*z*.4, o.s*z, o.s*z); } }); C.forEach(function(c){ carTop(g, X(c.x), Y(c.y) - (c.h || 0)*z*.4, c.a, z*.8, c.col || '#fff'); }); s.puffs.forEach(function(p){ g.globalAlpha = .4; g.fillStyle = p.c; g.beginPath(); g.arc(X(p.x), Y(p.y) - p.h*z*.4, p.s*z, 0, 7); g.fill(); g.globalAlpha = 1; });
  g.save(); g.translate(X(s.x), Y(s.y) - s.h*z*.5); if(Math.cos(s.a) > 0) g.scale(-1, 1); g.rotate(s.act === 'smash' ? -Math.sin(s.u*Math.PI)*.5 : Math.sin(s.sw)*.06); g.font = Math.round(150*z) + 'px serif'; g.textAlign = 'center'; g.fillText(s.kd.ic, 0, 50*z); g.restore();
}
function mesh(M, k){
  var i, a; if(k === 'rmp:floor') M.flat(-.5, -.5, 1, 1, '#000000', .1);
  else if(k === 'rmp:lamp'){ M.cone(0, 0, 54, 0, 2, 1.4, '#3a4450', 6, 0); M.em = 2; M.ball(0, 57, 0, 5, '#f2f5f0', 7, 5); M.em = 0; }
  else if(k === 'rmp:puff') M.ball(0, 0, 0, 1, {s:0}, LOW ? 8 : 16, LOW ? 6 : 11);
  else if(k === 'rmp:drop') M.ball(0, 0, 0, .6, {s:0}, 6, 4);
  else if(k === 'rmp:fire'){ M.em = 1; [[0, 0, 13, 46, '#ff7a1f'], [9, 5, 8, 30, '#ff9a2f'], [-9, 4, 8, 34, '#ff5a1f'], [2, -9, 7, 28, '#ff9a2f'], [1, 1, 7, 28, '#ffe24a']].forEach(function(q, i){ M.cone(q[0]*(i === 4 ? 1 : 1), 0, q[3], q[1] + (i === 4 ? 8 : 0), q[2], .3, q[4], 7); }); M.em = 0; }
  else if(k === 'rmp:hit'){ var P = []; for(i=0; i<11; i++){ a = i/11*TAU; var r = i % 2 ? 9 : 15; P.push([Math.cos(a)*r, Math.sin(a)*r]); } for(i=0; i<11; i++){ var q = P[i], w = P[(i + 1) % 11]; M.tri([.6, 0, 0], [.6, q[1], q[0]], [.6, w[1], w[0]], [1, 0, 0], M.col('#1d1814')); M.tri([.3, 0, 0], [.3, q[1]*1.25, q[0]*1.25], [.3, w[1]*1.25, w[0]*1.25], [1, 0, 0], M.col('#6b5a4a')); } }
  else if(k.slice(0, 7) === 'rmp:rub'){ var n = +k.slice(7), N = LOW ? 10 : 22; M.ball(0, 0, 0, 40, '#8f867b', 11, 5, 0, .5, 12, 36); for(i=0; i<N; i++){ a = i*2.4 + n*1.3; r = 8 + (i*13 + n*7) % 38; var s = 5 + (i*5 + n*3) % 11, h = Math.max(0, 14 - r*.28); M.at(Math.cos(a)*r, Math.sin(a)*r, a*1.7, h); M.box(-s, s, -2, s*(i % 3 ? .7 : 1.3), -s*.6, s*.6, i % 4 === 3 ? {s:1} : i % 4 === 1 ? {s:2} : {s:0}); M.off(); } for(i=0; i<4; i++){ a = i*1.7 + n; M.stick([Math.cos(a)*14, 6, Math.sin(a)*14], [Math.cos(a)*34, 26 + i*4, Math.sin(a)*30], 1.7, '#7a5a3a'); } }
  else if(k === 'rmp:pizza'){ M.tri([18, 0, 0], [-14, 0, -13], [-14, 0, 13], [0, 1, 0], M.col('#ffd24a')); M.tri([18, -3, 0], [-14, -3, -13], [-14, -3, 13], [0, -1, 0], M.col('#d99a4a')); M.stick([-14, -1, -13], [-14, -1, 13], 3.4, '#c9853a'); [[-6, -5], [-5, 5], [4, 0]].forEach(function(q){ M.cone(q[0], 0, 1.4, q[1], 3, 3, '#d9402f', 9); }); }
  else if(k === 'rmp:bot'){ M.rbox(-7, 7, 4, 20, -7, 7, 2, M.col('#9fb4c4')); M.rbox(-6, 6, 21, 32, -7, 7, 2, M.col('#c9d6e0')); M.em = 1; M.ball(6, 27, -3, 1.6, '#7fe6ff', 7, 5); M.ball(6, 27, 3, 1.6, '#7fe6ff', 7, 5); M.em = 0; M.box(-7, 7, 31, 35, -8, 8, '#22345f'); [-1, 1].forEach(function(z){ M.stick([0, 17, z*7], [0, 30, z*13], 1.5, '#7d8a94'); M.stick([0, 4, z*3], [0, -3, z*3], 1.7, '#7d8a94'); }); }
  else if(k === 'rmp:para'){ for(i=0; i<10; i++){ a = i/10*TAU; var b = (i + 1)/10*TAU, c = i % 2 ? '#ffffff' : '#ff5a4a'; M.quad([Math.cos(a)*30, 66, Math.sin(a)*30], [Math.cos(b)*30, 66, Math.sin(b)*30], [Math.cos(b)*18, 82, Math.sin(b)*18], [Math.cos(a)*18, 82, Math.sin(a)*18], [Math.cos(a)*.6, .7, Math.sin(a)*.6], M.col(c)); M.tri([Math.cos(a)*18, 82, Math.sin(a)*18], [Math.cos(b)*18, 82, Math.sin(b)*18], [0, 88, 0], [0, 1, 0], M.col(c)); if(i % 2) M.stick([Math.cos(a)*29, 66, Math.sin(a)*29], [0, 30, 0], .4, '#dfe6ea'); } }
  else if(k === 'rmp:heli'){ M.hull([[-20, 6, 24, 6], [-10, 1, 28, 12], [8, 0, 28, 13], [22, 3, 20, 9], [28, 7, 13, 4]], '#2f62d0'); M.hull([[6, 11, 28.6, 12.6], [20, 10, 21.4, 10], [27, 10, 14, 5]], '#bfe6ff'); M.stick([-18, 18, 0], [-62, 24, 0], 2.8, '#2f62d0'); M.box(-66, -56, 20, 40, -1, 1, '#ffd23f'); M.stick([-60, 26, 3], [-60, 38, 3], .9, '#c9d1d8'); M.cone(0, 27, 34, 0, 2, 2, '#8a939b', 8); [-1, 1].forEach(function(z){ M.stick([-16, -6, z*12], [20, -6, z*12], 1.2, '#c9d1d8'); M.stick([-8, 2, z*8], [-8, -6, z*12], .9, '#c9d1d8'); M.stick([12, 2, z*8], [12, -6, z*12], .9, '#c9d1d8'); }); M.em = 3; M.ball(4, -1, 0, 2.6, '#ff3a3a', 7, 5); M.em = 0; }
  else if(k === 'rmp:rotor'){ M.box(-54, 54, 0, 1, -2.4, 2.4, '#3a4450'); M.box(-2.4, 2.4, 0, 1, -54, 54, '#3a4450'); M.ball(0, 1, 0, 3.4, '#8a939b', 8, 5); }
}
API.open = open; API.close = close; API.tick = tick; API.draw = draw; API.down = down; API.A = A; API.B = B; API.C = C; API.bar = bar; API.mesh = mesh; API.stop = function(){ if(S && !S.over) finish('done'); }; API.together = function(){ return false; }; API._ = {S:function(){ return S; }, buildings:buildings, hitB:hitB, blow:blow, derail:derail, finish:finish, done:done, heliDown:heliDown, data:data};

(function(){ var c = document.createElement('style'); c.textContent = 'body.smash #chipBack,body.smash #chipChart,body.smash #chipPearls,body.smash #togetherBar,body.smash #toast{display:none!important}body.smash #boatBar{top:10px;top:max(10px,env(safe-area-inset-top))}'; document.head.appendChild(c); })();

/* ============================ THE ARCADE ============================ */
var ZIGGY = {name:'Ziggy', skin:'#c68a5e', hair:'#2a1a12', style:'curly', shirt:'#7a4fd0', glasses:1};
var GAMES = [
  {id:'smash', n:'Town Smash', c:'#d9302f', say:'You are the giant!'},
  {id:'maze', n:'Glow Maze', c:'#2f62d0', say:'Eat the glowing pearls. Watch out for the puffers!'},
  {id:'dig', n:'Dig Down', c:'#8a5a2f', say:'Dig tunnels, and bubble the mud bugs'},
  {id:'blocks', n:'Snow Palace', c:'#2f8f8a', say:'Fill the rows with falling ice blocks'},
  {id:'run', n:'Coral Run', c:'#e8862a', say:'Run, jump, and pick up pearls'}];
var ARC = window.Arcade = {run:null};
/* a game machine, with a little picture of its game on the screen */
function cabinet(q){
  var c = el('canvas', 'display:block;width:100%;max-width:132px;height:auto;margin:0 auto 4px'), g, i, j; c.width = 220; c.height = 260; g = c.getContext('2d'); function R(x, y, w, h, f, r){ g.fillStyle = f; roundRect(g, x, y, w, h, r || 4); g.fill(); } function O(x, y, r, f){ g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  R(24, 6, 172, 250, '#17181c', 12); R(30, 10, 160, 242, q.c, 10); R(38, 16, 144, 34, '#fff3c4', 6); g.fillStyle = '#1c1638'; g.font = '700 ' + (q.n.length > 10 ? 18 : 21) + 'px Comfortaa, sans-serif'; g.textAlign = 'center'; g.fillText(q.n, 110, 40); R(40, 58, 140, 112, '#0a0c1c', 8); g.save(); g.beginPath(); g.rect(44, 62, 132, 104); g.clip();
  if(q.id === 'smash'){ g.fillStyle = '#ff9a5c'; g.fillRect(44, 62, 132, 104); O(150, 88, 14, '#ffe27a'); [[48, 110, 26, 60], [78, 96, 24, 74], [146, 118, 30, 50]].forEach(function(b){ R(b[0], b[1], b[2], b[3], '#4a3f6a', 1); for(i=0; i<2; i++) for(j=0; j<3; j++) R(b[0] + 5 + i*10, b[1] + 7 + j*14, 6, 7, '#ffe27a', 1); }); g.font = '62px serif'; g.fillText('🦖', 122, 158); }
  else if(q.id === 'maze'){ g.strokeStyle = '#3f7fff'; g.lineWidth = 5; g.strokeRect(52, 70, 116, 88); g.strokeRect(76, 90, 26, 22); g.strokeRect(120, 90, 26, 22); g.strokeRect(76, 126, 70, 14); for(i=0; i<5; i++) O(64 + i*23, 80, 3, '#ffe9a8'); g.font = '24px serif'; g.fillText('🐡', 111, 122); g.fillText('🤿', 66, 124); }
  else if(q.id === 'dig'){ g.fillStyle = '#7a5230'; g.fillRect(44, 62, 132, 104); R(56, 62, 18, 60, '#2a1a10', 6); R(56, 106, 90, 18, '#2a1a10', 6); R(130, 106, 18, 50, '#2a1a10', 6); g.font = '24px serif'; g.fillText('🐛', 138, 152); g.fillText('⛏️', 68, 124); g.fillText('💎', 100, 96); g.fillText('🧱', 160, 92); }
  else if(q.id === 'blocks'){ [['#7fe6ff', [[0, 5], [1, 5], [1, 4], [2, 5]]], ['#ffd23f', [[4, 5], [5, 5], [4, 4], [5, 4]]], ['#ff7ab0', [[6, 5], [6, 4], [6, 3], [7, 5]]], ['#9d8cff', [[3, 1], [3, 2], [4, 1], [2, 1]]]].forEach(function(p){ p[1].forEach(function(b){ R(46 + b[0]*16, 66 + b[1]*16, 15, 15, p[0], 3); }); }); }
  else { g.fillStyle = '#1f7fa8'; g.fillRect(44, 62, 132, 104); R(44, 146, 60, 20, '#ff9a5c', 3); R(124, 146, 60, 20, '#ff9a5c', 3); R(96, 112, 36, 10, '#ff7ab0', 3); for(i=0; i<3; i++) O(102 + i*12, 102, 4, '#fff3c4'); g.font = '30px serif'; g.fillText('🤿', 74, 142); g.fillText('🦀', 152, 142); }
  g.fillStyle = 'rgba(255,255,255,.08)'; for(i=62; i<166; i+=4) g.fillRect(44, i, 132, 1.4); g.restore(); R(34, 176, 152, 34, '#22262e', 6); g.strokeStyle = '#c9d1d8'; g.lineWidth = 5; g.beginPath(); g.moveTo(66, 196); g.lineTo(60, 180); g.stroke(); O(59, 178, 8, '#ff3b4a'); O(124, 194, 7, '#ffe33f'); O(144, 190, 7, '#7fe6ff'); O(164, 194, 7, '#6ee6a0'); R(88, 220, 44, 22, '#17181c', 4); R(105, 224, 10, 13, '#ff5a4a', 2); return c;
}
/* the games cost coins here. No coins? Ziggy always has work */
var COST = {smash:3, maze:2, dig:2, blocks:2, run:2};
function broke(id){ var n = Life.biz().coins, c = COST[id]; Audio_.nope(); placeShow('🕹️ Arcade', 'Not enough coins', ZIGGY, 'This game costs ' + c + ' coins, and you have ' + n + '. You need ' + (c - n) + ' more. Do you want to earn some?', function(b){ plBtn(b, '🧽 Clean my machines: +' + Jobs.PAY + ' 💰', function(){ Jobs.clean(); }); plBtn(b, '💼 Other jobs', Jobs.open, 'ghost'); plBtn(b, '🕹️ Back', function(){ openA('Take your pick!'); }, 'ghost'); }); }
function pays(id){ if(Life.biz().coins < COST[id]){ broke(id); return false; } Life.biz().coins -= COST[id]; keep(); Audio_.tone(1200, .09, 'square', .05); Audio_.tone(1600, .16, 'square', .05, .09); return true; }
function best(q){ var d = data(); if(q.id === 'smash') return d.smash[0] ? '🏆 ' + num(d.smash[0].s) + ' ' + d.smash[0].n : ''; if(q.id === 'blocks') return save.bestBlocks ? '🏆 ' + save.bestBlocks + ' rows' : ''; return d.best[q.id] ? '🏆 ' + d.best[q.id] + ' pearls' : ''; }
function openA(hello){
  Life.remember('arcade', '🕹️', 'I played at the arcade'); placeShow('🕹️ Arcade', 'Which game?', ZIGGY, hello || 'Welcome to the arcade! I am Ziggy. All the games of Bubble Town are here. Put in your coins, and play!', function(b){ b.appendChild(el('p', 'font-size:18px;font-weight:700;color:#ffd479;margin:0 0 8px;text-align:center', 'You have ' + Life.biz().coins + ' 💰'));
    var g = el('div'); g.className = 'grid3'; b.appendChild(g); GAMES.forEach(function(q){ var t = el('div'), n = best(q); t.className = 'tile'; t.appendChild(cabinet(q)); t.appendChild(document.createTextNode(q.n)); var s = el('span', '', n || q.say); s.className = 'cost'; t.appendChild(s); t.appendChild(el('span', 'display:block;font-weight:800;color:#ffd479;font-size:17px', COST[q.id] + ' 💰')); t.onclick = function(){ Audio_.blip(760); Audio_.tone(990, .1, 'square', .05, .08); Audio_.tone(1320, .2, 'square', .05, .16); play(q.id); }; g.appendChild(t); }); plBtn(b, '🧽 Clean the machines: +' + Jobs.PAY + ' 💰', function(){ Jobs.clean(); }, 'ghost');
  });
}
function play(id){
  if(!dv2 || scene !== 'drive') return; if(Life.biz().coins < COST[id]) return broke(id); if(id === 'smash'){ if(!Beast.owns() && !data().smash.length) return go_('rex'); return Beast.choose('🕹️ Town Smash', 'Who do you want to be?', 'Pick your giant!', go_, function(k){ return k === 'rex' || Beast.owns() && Beast.has(k); }); }
  if(!pays(id)) return; var D = dv2; placeLeave(); D.v = 0; D.auto = D.goal = null; fadeTo(function(){ ARC.run = {id:id, D:D}; $('boatBar').hidden = true; dv2 = null; sparks = []; openLayer(null); showHud(true); setSkip('🕹️ Back to the arcade', quit); if(id === 'maze') enterMaze(); else if(id === 'dig') startTunnel(); else if(id === 'blocks') startBlocks(); else startRun(); setSkip('🕹️ Back to the arcade', quit); });
}
/* the button at the top: stop playing */
function quit(){ if(scene === 'maze' && mz && ARC.run && ARC.run.id === 'maze') mazeExit(); else if(scene === 'blocks' && bk) leaveBlocks(); else ARC.back(); }
function go_(k){ if(!pays('smash')) return; placeLeave(); fadeTo(function(){ if(dv2 && scene === 'drive') open(k, 'arcade'); }); }
/* asked when a game is over or left. only: just for this game */
ARC.back = function(only, got){
  var q = ARC.run; if(!q) return false; if(only && q.id !== only) return false; if(q.out) return true; q.out = 1; var d = data(), rec = 0; if(got === undefined) got = q.id === 'dig' && tun ? tun.got : q.id === 'run' && run ? run.got : 0; if(got && q.id !== 'blocks' && got > (d.best[q.id] || 0)){ rec = d.best[q.id]; d.best[q.id] = got; } keep();
  setSkip(null); try{ Music.stop(); }catch(e){} $('bkPads').hidden = true; ARC.run = null; scene = 'drive'; dv2 = q.D; sparks = []; openLayer(null); showHud(true); showPads(true); if(Life.pads) Life.pads(); if(window.Town3D) Town3D.reset(); $('boatBar').hidden = false; $('boatBar').dataset.key = ''; at(dv2); driveBar(); openA((rec ? 'A new record! ' : '') + 'That was fun to watch! Do you want to play again?'); return true;
};
ARC.on = function(id){ return !!ARC.run && (!id || ARC.run.id === id); };
ARC.open = function(){ openA(); };
/* after Town Smash */
ARC.over = function(q){
  var t = q.why === 'all' ? 'You smashed the whole town!' : 'You smashed ' + q.p + '% of the town!', say_ = q.from === 'time' ? 'Hello! Are you all right? You are you again! You were standing at this game machine the whole time. It was only a game, and Bubble Town is safe. ' + t : 'Welcome back! It was only a game, and Bubble Town is safe. ' + t; Audio_.great();
  placeShow('🕹️ Arcade', 'GAME OVER: ' + num(q.s) + ' points', ZIGGY, say_, function(b){ var p = el('p', 'font-size:19px;margin:6px 0', '🏚️ ' + q.p + '%' + (q.b ? ' + ' + q.b + ' more' : '') + '   🚗 ' + q.st.car + '   🚂 ' + q.st.train + '   🌳 ' + q.st.tree + '   🚁 ' + q.st.heli + '   💰 +' + q.pay), L = el('div', 'text-align:left;max-width:360px;margin:8px auto;background:#0a0c1c;border-radius:12px;padding:10px 16px;font:700 17px monospace;color:#7fe6ff'); p.className = 'stat'; b.appendChild(p); L.appendChild(el('div', 'color:#ff5ab0;text-align:center', 'HIGH SCORES')); data().smash.forEach(function(r, i){ var w = el('div', 'display:flex;justify-content:space-between' + (r === q.row ? ';color:#ffe33f' : '')); w.appendChild(el('span', '', (i + 1) + '. ' + (K[r.k] ? K[r.k].ic + ' ' : '') + r.n)); w.appendChild(el('span', '', num(r.s))); L.appendChild(w); }); b.appendChild(L); plBtn(b, '🔁 Play again (' + COST.smash + ' 💰)', function(){ play('smash'); }); plBtn(b, '🕹️ Other games', function(){ openA('Take your pick!'); }, 'ghost'); });
};
})();
