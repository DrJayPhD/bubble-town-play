/* ============================================================
   Bubble Town: the playground in the park.

     SLIDE    climb the ladder, sit down, and GO
     SWINGS   pump at the right moment to go higher, or jump off
     SEESAW   push when you are down. Count along: by ones, or by
              twos, threes, fives or tens
     MERRY    a merry-go-round to spin
     DUCKS    oats for the ducks, and how many came?
   Where a child sits is one small list: [what, seat, value]. The
   other iPad gets that list and can draw the same thing (pose).
   A few town children play here in the daytime.
   Plain Safari 12 JavaScript.
   ============================================================ */
(function(){
"use strict";
if(window.Play) return;
var SW = {y:902, h:46, L:34, xs:[2094, 2124, 2154]}, SL = {y:893, x0:2194, x1:2208, x2:2226, x3:2296, h:48}, SE = {x:2140, y:1075, h:13, r:31}, ME = {x:2232, y:946, r:17, h:6}, PO = {x:2240, y:1065}, OM = 2.15, UP = .27, FT = 6;
var S = null, pend = null, turn = {seesaw:{a:UP, v:0}, merry:{a:0, v:0}}, got = {}, crumbs = [], nd = 0, API;
var KIDS = [['Leo', {kid:1, skin:'#e2b48c', hair:'#2a1a12', style:'short', shirt:'#3f86c4', beanie:1, hatC:'#3f86c4'}], ['Mia', {kid:1, skin:'#f0cfb4', hair:'#b5532a', style:'pony', shirt:'#8a5fc4', beanie:1, hatC:'#8a5fc4'}], ['Zoe', {kid:1, skin:'#8a5a3a', hair:'#1a1a22', style:'curly', shirt:'#ffb02e', beanie:1, hatC:'#ffb02e'}]];
var KIND = {slide:['🛝', 'Go down the slide', [2184, 893]], swing:['🌳', 'Swing', [2124, 936]], seesaw:['⚖️', 'Seesaw', [2140, 1050]], merry:['🎠', 'Merry-go-round', [2232, 982]], ducks:['🦆', 'Feed the ducks', [2180, 1048]]}, ORDER = ['slide', 'swing', 'seesaw', 'merry', 'ducks'];
if(window.LEGACY) KIND.slide[0] = '🌈';                       // the old iPad has no picture of a slide
function $(q){ return document.getElementById(q); }
function el(t, c, x){ var e = document.createElement(t); if(c) e.className = c; if(x !== undefined) e.textContent = x; return e; }
function mix(a, b, k){ return a + (b - a)*k; }
function easy(){ return save.mode === 'easy'; }
function now_(){ return Date.now()/1000 % 1e6; }
function data(){ var L = Life.saved(); if(!L.play) L.play = {did:{}, jump:0, high:0}; return L.play; }
function say(t, q){ if(S){ S.say = t; S.sayT = Math.max(2.6, t.length*.07); } if(!q) sayEn(t); }
function pay(n){ save.pearls += n; updateHud(); }

/* ============================ WHERE YOU ARE ON IT ============================ */
function chute(u){ return 5 + (SL.h - 5)*Math.pow(1 - u, 1.12) + 3.4*Math.sin(u*Math.PI*4)*(1 - u)*Math.min(1, u*5); }
function pose(k, seat, v){
  var c, s, q; if(k === 'swing'){ c = Math.cos(v); s = Math.sin(v); return {x:SW.xs[seat], y:SW.y + (SW.L + 7.5)*s, h:SW.h - (SW.L + 7.5)*c, a:Math.PI/2, tilt:v, sit:1}; }
  if(k === 'slide'){ if(v < 1) return {x:mix(SL.x0, SL.x1 - 1, v), y:SL.y, h:v*SL.h, a:0, tilt:0, sit:0, mv:1}; q = clamp(v - 1, 0, 1); if(q < .001) return {x:SL.x2 - 5, y:SL.y, h:SL.h - 6.6, a:0, tilt:0, sit:1}; s = (chute(Math.min(1, q + .02)) - chute(Math.max(0, q - .02)))/((SL.x3 - SL.x2)*(Math.min(1, q + .02) - Math.max(0, q - .02))); return {x:mix(SL.x2 - 5, SL.x3 - 3, q), y:SL.y, h:chute(q) - 6.6, a:0, tilt:Math.atan(s), sit:1}; }
  if(k === 'seesaw'){ s = seat ? -1 : 1; return {x:SE.x + s*Math.cos(v)*SE.r, y:SE.y, h:SE.h + s*Math.sin(v)*SE.r - 5.6, a:seat ? 0 : Math.PI, tilt:-s*v, sit:1}; }
  c = v + seat*Math.PI/2; return {x:ME.x + Math.cos(c)*ME.r, y:ME.y + Math.sin(c)*ME.r, h:ME.h - 4, a:c + Math.PI, tilt:0, sit:1};
}
function peers(k){ var L = []; if(Net.st === 'on') peerList().forEach(function(p){ var q = p.s && p.s.py; if(q && p.s.sc === 'drive' && (!k || q[0] === k)) L.push({r:p.role || p.s.id || p.s.nm, q:q, s:p.s}); }); return L; }
function taken(k, seat){ return peers(k).some(function(p){ return p.q[1] === seat; }); }
function smooth(p){ var g = got[p.r]; if(!g || g.k !== p.q[0]) g = got[p.r] = {k:p.q[0], v:p.q[2]}; var d = p.q[2] - g.v; if(p.q[0] === 'merry') d = wrapA(d); g.v += d*.16; return g.v; }
/* two children on one seesaw: one iPad does the moving, the other sends its pushes */
function boss(k){ var L = peers(k), me = String(Net.role || ''); return !L.some(function(p){ return String(p.r) < me; }); }

/* ============================ ON AND OFF ============================ */
function start(k){
  var D = dv2, seat = 0, i, d; if(!D || !D.foot || S) return; pend = null; if(k === 'ducks') return feed(); d = data(); D.auto = D.goal = null; D.v = 0; D.foot.ride = ''; D.foot.h = D.foot.vh = 0;
  if(k === 'swing'){ var b = 1e9; for(i=0; i<3; i++) if(!taken(k, i) && Math.abs(SW.xs[i] - D.x) < b){ b = Math.abs(SW.xs[i] - D.x); seat = i; } if(b > 1e8) return toast('Every swing is full. Wait for your turn'); }
  if(k === 'seesaw') seat = taken(k, 0) ? 1 : 0; if(k === 'merry') for(i=0; i<4; i++) if(!taken(k, i)){ seat = i; break; } if(k === 'slide' && peers(k).some(function(p){ return p.q[2] < 1.5; })) return toast('Somebody is on the ladder. You are next!');
  S = {k:k, seat:seat, t:0, v:0, w:0, st:k === 'slide' ? 'climb' : 'on', n:0, yaw:0, view:S0.view, sayT:0, push:0, seen:{}, by:easy() ? 1 : pick([2, 3, 5, 10]), hi:0, far:0}; if(k === 'swing' && easy()) S.w = .7; API.on = true; Audio_.pop(); $('boatBar').dataset.key = ''; if(window.Town3D && Town3D.reset) Town3D.reset();
  if(k === 'seesaw' && boss(k) && !taken(k, 1 - seat)) turn.seesaw = {a:seat ? UP : -UP, v:0, wait:.8};
  var F = !d.did[k]; say({slide:F ? 'Up the ladder, one step at a time!' : 'Up you go!', swing:F ? 'Tap PUMP each time you swing forward. Pump at the right moment, and you go higher!' : 'Tap PUMP when you swing forward!', seesaw:'Push when you are down!' + (S.by > 1 ? ' We count by ' + S.by + 's.' : ' We count together.'), merry:F ? 'Tap SPIN! Hold on tight.' : 'Tap SPIN!'}[k]);
  if(F){ d.did[k] = 1; pay(2); persist(); Life.remember('play_' + k, KIND[k][0], {slide:'I went down the big slide', swing:'I learned to pump on the swings', seesaw:'I played on the seesaw', merry:'I rode the merry-go-round'}[k]); all(); }
}
var S0 = {view:0};
function all(){ var d = data(); if(!d.star && ORDER.every(function(k){ return d.did[k]; })){ d.star = 1; pay(10); persist(); Audio_.great(); toast('⭐ You tried the whole playground! +10 🫧'); } }
function off(fly){
  if(!S) return; var D = dv2, p = S.p || pose(S.k, S.seat, S.v), k = S.k; S = null; API.on = false; $('boatBar').dataset.key = ''; if(window.Town3D && Town3D.reset) Town3D.reset(); if(!D || !D.foot) return; D.foot.h = 0; D.foot.vh = 0;
  if(!fly){ if(k === 'swing'){ D.x = p.x; D.y = SW.y + 30; } if(k === 'slide'){ D.x = SL.x0 - 10; D.y = SL.y + 6; if(p.x > SL.x2){ D.x = SL.x3 + 6; D.y = SL.y; } } if(k === 'seesaw'){ D.x = p.x; D.y = SE.y - 18; } if(k === 'merry'){ D.x = ME.x; D.y = ME.y + 38; } }
  D.a = D.foot.look = k === 'slide' && p.x > SL.x2 ? Math.PI/2 : Math.PI/2; D.v = 0; showPads(true); Life.pads(); driveBar();
}
/* from anywhere near: get out of the car, walk there, and start */
function go(k){ var D = dv2; if(!D) return; if(D.veh){ toast('Leave this car first, then come and play'); return; } if(!D.foot) Life.act('out'); if(!D.foot) return; var p = KIND[k][2]; if(S) off(); if(dist_(D.x, D.y, p[0], p[1]) < 34) return start(k); pend = k; D.goal = null; D.auto = [[p[0], p[1]]]; D.ai = 0; toast(KIND[k][0] + ' Here we go!'); }
function dist_(a, b, c, d){ return Math.hypot(a - c, b - d); }

/* ============================ PLAYING ============================ */
function A(){
  if(!S) return false; var T_ = turn[S.k], d;
  if(S.k === 'slide'){ if(S.st === 'top') slideGo(); else if(S.st === 'end'){ S.st = 'climb'; S.v = 0; } }
  else if(S.k === 'swing' && S.st === 'on'){ var go_ = S.w >= -.05 && S.v < .35, still = Math.abs(S.v) < .12 && Math.abs(S.w) < .3; d = still ? .55 : go_ ? .44 : easy() ? .26 : .05; S.w += (S.w < 0 && !still ? -1 : 1)*d; S.n++; Audio_.sweep(go_ ? 330 : 240, go_ ? 520 : 230, .16, 'sine', .06); if(go_ || still){ S.good = .35; S.miss = 0; } else if(!easy() && ++S.miss === 3){ S.miss = 0; say('Wait until you swing forward. Then pump!'); } }
  else if(S.k === 'seesaw'){ S.push++; if(boss('seesaw')) shove(S.seat); }
  else if(S.k === 'merry'){ S.push++; if(boss('merry')) spin(.75); Audio_.sweep(300, 480, .14, 'sine', .06); }
  return true;
}
function B(){ if(!S) return false; if(S.k === 'swing' && S.st === 'on') leap(); else if(S.k === 'merry'){ if(boss('merry')) turn.merry.v *= .45; Audio_.sweep(420, 220, .2, 'sine', .05); } else off(); return true; }
function spin(d){ var m = turn.merry; m.v = Math.min(3.4, m.v + d); }
function shove(seat){ var m = turn.seesaw, down = seat ? m.a > UP*.7 : m.a < -UP*.7; if(!down || Math.abs(m.v) > .1) return; m.v = seat ? -1.05 : 1.05; m.wait = .5; Audio_.sweep(240, 480, .2, 'sine', .08); }
function slideGo(){ S.st = 'down'; S.w = .25; Audio_.sweep(980, 320, 1, 'sine', .08); if(!S.seen.g){ S.seen.g = 1; say('Wheee! Gravity pulls you down.'); } else say('Wheee!'); }
function leap(){ var c = Math.cos(S.v), s = Math.sin(S.v), p = pose('swing', S.seat, S.v), v = SW.L*S.w; S.st = 'fly'; S.fx = {x:p.x, y:p.y, h:Math.max(1, p.h), vy:v*c, vh:Math.max(20, v*s + 18), y0:p.y}; Audio_.sweep(300, 900, .4, 'sine', .09); }
function sim(k, dt){
  var m = turn[k], L = peers(k), i; if(S && S.k === k && boss(k)) L.forEach(function(p){ var g = got['p' + p.r]; if(g !== undefined && p.q[3] > g){ if(k === 'seesaw') shove(p.q[1]); else spin(.75); } got['p' + p.r] = p.q[3]; });
  if(k === 'merry'){ if(S && S.k === k && !boss(k)){ L.forEach(function(p){ if(String(p.r) < String(Net.role)){ m.a += wrapA(p.q[2] - m.a)*.16; m.v = p.q[4] || 0; } }); m.a += m.v*dt; return; } m.v *= Math.exp(-dt*.28); if(m.v < .03) m.v = 0; m.a = wrapA(m.a + m.v*dt); return; }
  if(S && S.k === k && !boss(k)){ L.forEach(function(p){ if(String(p.r) < String(Net.role)) m.a = mix(m.a, p.q[2], .2); }); return; }
  m.a += m.v*dt; if(Math.abs(m.a) >= UP && m.v*m.a > 0){ m.a = UP*(m.a > 0 ? 1 : -1); m.v = 0; m.hit = 1; m.wait = .55; }
  if(S && S.k === k && !taken(k, 1 - S.seat)){ var his = S.seat ? m.a < -UP*.9 : m.a > UP*.9; if(his && !m.v && (m.wait -= dt) <= 0) shove(1 - S.seat); }                // a town child sits across from you, and pushes too
  if(easy() && S && S.k === k && !m.v){ m.lazy = (m.lazy || 0) + dt; if(m.lazy > 4){ m.lazy = 0; shove(S.seat); } } else m.lazy = 0;
}
function step(D, dt){
  var F = D.foot, v = stickVec(), p, d = data(), m; if(!S) return; S.t += dt; if(S.sayT > 0) S.sayT -= dt; if(S.good > 0) S.good -= dt; if(Math.abs(v.x) > .2) S.yaw = clamp(S.yaw + v.x*dt*1.6, -2.6, 2.6);
  if(S.k === 'slide'){
    if(S.st === 'climb'){ var o = Math.floor(S.v*6); S.v += dt*.52; if(Math.floor(S.v*6) !== o) Audio_.tone(280 + o*55, .09, 'triangle', .06); if(S.v >= 1){ S.v = 1; S.st = 'top'; S.t = 0; say(easy() ? 'Three, two, one!' : 'You are at the top! Tap GO.'); } }
    else if(S.st === 'top'){ if(S.t > (easy() ? 2.4 : 14)) slideGo(); }
    else if(S.st === 'down'){ var u = S.v - 1, sl = (chute(Math.max(0, u - .02)) - chute(Math.min(1, u + .02)))/.04/(SL.x3 - SL.x2); S.w = Math.max(.22, S.w + (sl*1.75 - .3 - S.w*.22)*dt); S.v += S.w*dt; if(S.v >= 2){ S.v = 2; S.st = 'end'; S.t = 0; S.n++; Audio_.pop(); Life.puff(SL.x3 + 4, SL.y); if(S.n % 3 === 0) say(S.n + ' times! You are a slide star.'); } }
    else if(S.t > 9) return off();
  } else if(S.k === 'swing'){
    if(S.st === 'fly'){ var f = S.fx; f.vh -= 160*dt; f.y += f.vy*dt; f.h += f.vh*dt; if(f.h <= 0) return landed(D); S.p = {x:f.x, y:f.y, h:f.h, a:Math.PI/2, tilt:0, sit:0}; }
    else { if(-v.y > .5 && S.w > 0 && S.v < .3) S.w += dt*.5; if(easy() && S.hi < .5 && S.w > 0) S.w += dt*.3; S.w += (-OM*OM*Math.sin(S.v) - S.w*.045)*dt; S.v += S.w*dt; var E = S.w*S.w/2 + OM*OM*(1 - Math.cos(S.v)), cap = OM*OM*(1 - Math.cos(1.22)); if(E > cap) S.w *= Math.sqrt(Math.max(0, (cap - OM*OM*(1 - Math.cos(S.v)))*2))/Math.max(.01, Math.abs(S.w));
      S.hi = Math.acos(clamp(1 - Math.min(E, cap)/OM/OM, -1, 1)); m = Math.round(SW.L*(1 - Math.cos(S.hi))/FT*10)/10; S.ft = m; if(m > d.high + .05){ d.high = m; if(m >= 3 && !S.seen.h){ S.seen.h = 1; persist(); say('Wow, so high! A new record for you.'); Audio_.sparkle(); } }
      if(S.lw !== undefined && S.lw > 0 !== S.w > 0 && S.hi > .4) Audio_.noise(.35, 500, .7, .02 + S.hi*.02, 'bandpass'); S.lw = S.w; if(S.hi > 1.05 && !S.seen.j){ S.seen.j = 1; if(!easy()) say('You are flying! Tap JUMP when you swing forward, and see how far you go.'); } }
  } else { m = turn[S.k]; S.v = m.a;
    if(S.k === 'seesaw'){ if(m.a*m.a > UP*UP*.7){ var up = S.seat ? m.a < 0 : m.a > 0; if(up !== S.up){ S.up = up; Audio_.thud ? Audio_.tone(up ? 520 : 200, .12, 'triangle', .08) : 0; if(up){ S.n++; var c = S.n*S.by; if(S.n <= 12) say(String(c)); if(S.n === 10){ pay(3); persist(); Audio_.great(); say(c + '! Ten times up. You counted by ' + S.by + 's. 3 pearls!'); } } } } }
    else if(m.v > 2.4 && !S.seen.d){ S.seen.d = 1; say(easy() ? 'So fast! Hold on!' : 'So fast! The outside of the circle moves faster than the middle.'); } }
  if(S.st !== 'fly') S.p = pose(S.k, S.seat, S.v); p = S.p; D.x = p.x; D.y = p.y; D.a = F.look = p.a; F.h = Math.max(0, p.h); D.v = 0; D.auto = D.goal = D.at = D.park = null; labels();
}
function landed(D){ var f = S.fx, far = Math.max(0, Math.round((f.y - f.y0)/FT*10)/10), d = data(), best = far > d.jump + .05; D.x = f.x; D.y = Math.min(f.y, 1090); Life.puff(D.x, D.y); Audio_.thud(); if(best) d.jump = far; persist(); off(true); toast('🦘 You jumped ' + far + ' feet!' + (best ? ' A new record!' : ' Your best is ' + d.jump)); if(best && far > 1) Audio_.great(); sayEn('You jumped ' + far + ' feet!'); }
function labels(){
  var a = $('padA'), b = $('padB'), k = S.k, x, y = ''; if(k === 'slide') x = S.st === 'top' ? 'GO!' : S.st === 'end' ? 'AGAIN' : S.st === 'climb' ? 'CLIMB' : 'WHEE'; else if(k === 'swing'){ x = S.st === 'fly' ? 'WHEE' : 'PUMP'; y = 'JUMP'; } else if(k === 'seesaw') x = (S.seat ? S.v > 0 : S.v < 0) ? 'PUSH' : 'WHEE'; else { x = 'SPIN'; y = 'SLOW'; }
  if(a.hidden) a.hidden = false; if(a.textContent !== x) a.textContent = x; if(b.hidden !== !y) b.hidden = !y; if(y && b.textContent !== y) b.textContent = y;
}
/* every step of the town: things that move by themselves */
function tick(dt){ sim('seesaw', dt); sim('merry', dt); var D = dv2; if(pend && D){ var p = KIND[pend][2]; if(!D.foot || (!D.auto && dist_(D.x, D.y, p[0], p[1]) > 40)) pend = null; else if(dist_(D.x, D.y, p[0], p[1]) < 22){ var k = pend; pend = null; start(k); } } crumbs = crumbs.filter(function(c){ c.t += dt; return c.t < 9; }); }

/* ============================ DUCKS ============================ */
function count(){ if(!nd) nd = 3 + Math.floor(Math.random()*4); return nd; }
function duckAt(i){ var t = now_(), a = i*2.4 + t*(.12 + i*.013), r = .45 + .4*Math.sin(i*1.7 + t*.09), x = PO.x + Math.cos(a)*40*r, y = PO.y + Math.sin(a)*20*r, h = a + Math.PI/2, c = crumbs[0]; if(c){ var k = clamp(Math.min(c.t, 9 - c.t)/1.6, 0, 1), tx = PO.x - 30 + (i % 3)*11, ty = PO.y - 11 + (i - i % 3)/3*13; x = mix(x, tx, k); y = mix(y, ty, k); if(k > .1) h = Math.atan2(c.y - y, c.x - x); } return [x, y, h]; }
function feed(){
  var D = dv2, d = data(); if(!D || crumbs.length) return; nd = 0; crumbs = [{x:D.x, y:D.y, t:0}]; count(); D.foot.wave = D.t + 1.5; Audio_.noise(.12, 2400, .8, .05, 'highpass'); [1.3, 1.9, 2.3].forEach(function(w, i){ quack(w, i); });
  if(!d.did.ducks){ d.did.ducks = 1; pay(2); persist(); Life.remember('play_ducks', '🦆', 'I fed the ducks in the park'); all(); } toast('🦆 Oats for the ducks!'); sayEn('Here come the ducks! Oats are good for them. Bread is not.');
  setTimeout(function(){ if(!dv2 || dv2 !== D || !D.foot || overlay || S || scene !== 'drive' || dist_(D.x, D.y, PO.x, PO.y) > 120) return; API.ask = true; $('boatBar').dataset.key = ''; sayEn('How many ducks are there?'); driveBar(); }, 5200);
}
function quack(w, i){ setTimeout(function(){ if(scene !== 'drive') return; Audio_.sweep(620 - i*50, 380, .13, 'sawtooth', .035); Audio_.sweep(560 - i*50, 340, .15, 'sawtooth', .03, .17); }, w*1000); }
function answer(n){ API.ask = false; crumbs = crumbs.length ? [{x:crumbs[0].x, y:crumbs[0].y, t:Math.max(crumbs[0].t, 6)}] : []; if(n === nd){ pay(1); persist(); Audio_.good(); toast('⭐ Yes, ' + nd + ' ducks! +1 🫧'); sayEn('Yes! ' + nd + ' ducks.'); } else { Audio_.nope(); toast('Good try! There are ' + nd); sayEn('Good try! There are ' + nd + ' ducks.'); } $('boatBar').dataset.key = ''; driveBar(); }

/* ============================ BUTTONS ============================ */
function chips(top, D){
  if(API.ask){ if(dist_(D.x, D.y, PO.x, PO.y) > 140) API.ask = false; else { var L = [nd - 1, nd, nd + 1]; L.forEach(function(n){ top.push(['duck' + n, '🦆 ' + n]); }); return; } }
  var b = null, bd = 48; ORDER.forEach(function(k){ var p = KIND[k][2], d = dist_(D.x, D.y, p[0], p[1]); if(k === 'swing') d = Math.max(0, Math.abs(D.x - 2124) - 40) + Math.abs(D.y - 915)*.7; if(k === 'ducks') d = Math.max(0, dist_(D.x, D.y, PO.x, PO.y) - 48); if(k === 'merry') d = Math.max(0, dist_(D.x, D.y, ME.x, ME.y) - 24); if(d < bd){ bd = d; b = k; } }); if(b) top.push(['play_' + b, KIND[b][0] + ' ' + KIND[b][1]]);
  else if(D.x > 1960 && D.x < 2340 && D.y > 850 && D.y < 1120) top.push(['play_slide', KIND.slide[0] + ' Playground']);
}
function act(id){ if(id.slice(0, 5) === 'play_'){ go(id.slice(5)); return true; } if(/^duck\d+$/.test(id)){ answer(+id.slice(4)); return true; } return false; }
function bar(){
  if(!S) return; var b = $('boatBar'), L = [['off', '🚶 Get off'], ['view', S.view ? '👧 See me' : '👀 My eyes']], key = 'play' + S.k + S.view; b.hidden = false; if(b.dataset.key === key) return; b.dataset.key = key; b.innerHTML = '';
  ORDER.slice(0, 4).forEach(function(k){ if(k !== S.k) L.push([k, KIND[k][0] + ' ' + (k === 'slide' ? 'Slide' : k === 'swing' ? 'Swings' : KIND[k][1])]); });
  L.forEach(function(w){ var c = el('button', 'chip', w[1]); c.type = 'button'; c.onclick = function(e){ e.stopPropagation(); if(!S) return; Audio_.blip(700); if(w[0] === 'off') off(); else if(w[0] === 'view'){ S0.view = S.view = 1 - S.view; bar(); } else { off(); go(w[0]); } }; b.appendChild(c); });
}
/* the park's card: everything there is to play on */
function card(b){ var g = el('div', 'grid3'); b.appendChild(g); ORDER.forEach(function(k){ var c = el('div', 'tile'); c.appendChild(el('span', 'big', KIND[k][0])); c.appendChild(document.createTextNode(KIND[k][1])); if(data().did[k]) c.appendChild(el('span', 'cost', '⭐')); c.onclick = function(){ Audio_.blip(820); placeLeave(); go(k); }; g.appendChild(c); }); }
/* a tap on the slide or a swing itself */
function tap(px, py, P){ var b = null, bd = 60; if(!dv2 || S) return false; [['slide', 2240, 893, 26], ['slide', 2212, 893, 40], ['swing', 2124, 902, 24], ['swing', 2094, 902, 20], ['swing', 2154, 902, 20], ['seesaw', 2140, 1075, 12], ['merry', 2232, 946, 8], ['ducks', 2240, 1065, 0]].forEach(function(q){ var p = P(q[1], q[2], q[3]); if(!p || p.f > 620) return; var d = Math.hypot(p.x - px, p.y - py)/clamp(p.k/2, .5, 1.6); if(d < bd){ bd = d; b = q[0]; } }); if(!b || !dv2.foot) return false; go(b); return true; }

/* ============================ THE PICTURE ============================ */
var CAM = {swing:[74, 98, 48, 24], slide:[104, 78, 62, 26], seesaw:[20, 104, 50, 18], merry:[34, 108, 66, 8]};
function cam(tan){
  if(!S || !S.p) return null; var p = S.p; if(S.view && S.st !== 'fly') return {x:p.x - Math.cos(p.a)*2, y:p.y - Math.sin(p.a)*2, h:p.h + 21 + (p.sit ? 0 : 1), a:p.a + S.yaw*.6, p:p.tilt*.75 - (S.k === 'slide' ? .12 : .05), tan:tan};
  var q = CAM[S.k], cx = S.k === 'swing' ? SW.xs[S.seat] : S.k === 'slide' ? 2240 : S.k === 'seesaw' ? SE.x : ME.x, cy = S.k === 'swing' ? 912 : S.k === 'slide' ? 893 : S.k === 'seesaw' ? SE.y : ME.y, c = Math.cos(S.yaw), s = Math.sin(S.yaw), k = VH > VW ? 1.25 : 1, x = (q[0]*c - q[1]*s)*k, y = (q[0]*s + q[1]*c)*k; if(S.st === 'fly') cy = Math.max(cy, p.y - 20);
  return {x:cx + x, y:cy + y, h:q[2]*k, a:Math.atan2(-y, -x), p:-Math.atan2(q[2]*k - q[3], Math.hypot(x, y)), tan:tan};
}
function kidSwing(){ return .78*Math.sin(now_()*OM*.96); }
function people(man, t){
  var day = Life.dark() < .6, busy = function(k, s){ return S && S.k === k && (s === undefined || S.seat === s) || peers(k).some(function(p){ return s === undefined || p.q[1] === s; }); }, p, T_ = now_();
  function put(p, f, w){ man(p.x, p.y, p.h, p.a, f, {sit:p.sit, tilt:p.tilt, mv:p.mv, ph:t, wave:w}); }
  peers().forEach(function(q){ if(q.q[0] === 'seesaw' && S && S.k === 'seesaw') put(pose('seesaw', q.q[1], turn.seesaw.a), Life.look(q.s)); else if(q.q[0] === 'merry' && S && S.k === 'merry') put(pose('merry', q.q[1], turn.merry.a), Life.look(q.s)); else put(pose(q.q[0], q.q[1], smooth(q)), Life.look(q.s)); });
  if(S && S.p && !(S.view && S.st !== 'fly' && City.view() !== 'up')) man(S.p.x, S.p.y, S.p.h, S.p.a, Life.me(), {sit:S.p.sit, tilt:S.p.tilt, mv:S.k === 'slide' && S.st === 'climb', ph:S.t*1.2, wave:S.st === 'down' || S.st === 'fly', me:1});
  if(day){ if(!busy('swing', 2)) put(pose('swing', 2, kidSwing()), KIDS[0][1]); else man(2176, 926, 0, Math.PI, KIDS[0][1], {ph:t, wave:1});
    if(busy('slide')) man(2186, 916, 0, -.6, KIDS[1][1], {ph:t, wave:1}); else { var u = T_ % 15; if(u < 2.4) put(pose('slide', 0, u/2.4), KIDS[1][1]); else if(u < 3.6) put(pose('slide', 0, 1), KIDS[1][1], 1); else if(u < 5) put(pose('slide', 0, 1 + Math.pow((u - 3.6)/1.4, 1.5)), KIDS[1][1], 1); else if(u < 9){ var k = (u - 5)/4; man(mix(SL.x3 + 6, SL.x0 - 8, k), SL.y + 27*Math.sin(Math.min(1, k*4)*Math.PI/2)*(k > .85 ? (1 - k)/.15 : 1), 0, k > .85 ? -Math.PI/2 : Math.PI, KIDS[1][1], {ph:t, mv:1}); } else man(SL.x0 - 8, SL.y, Math.abs(Math.sin(T_*5))*3, 0, KIDS[1][1], {ph:t}); } }
  if(S && S.k === 'seesaw' && !taken('seesaw', 1 - S.seat)) put(pose('seesaw', 1 - S.seat, turn.seesaw.a), KIDS[2][1], 0); else if(day && !busy('seesaw')) man(SE.x + 8, SE.y - 26, 0, dv2 && dist_(dv2.x, dv2.y, SE.x, SE.y) < 190 ? Math.atan2(dv2.y - SE.y + 26, dv2.x - SE.x - 8) : Math.PI/2, KIDS[2][1], {ph:t, wave:dv2 && dist_(dv2.x, dv2.y, SE.x, SE.y) < 190});
}
/* the pieces that move */
function parts(){
  var L = [], i, th; for(i=0; i<3; i++){ th = .05*Math.sin(now_()*1.3 + i); if(i === 2 && Life.dark() < .6 && !(S && S.k === 'swing' && S.seat === 2)) th = kidSwing(); if(S && S.k === 'swing' && S.seat === i) th = S.st === 'fly' ? .5*Math.sin(now_()*OM) : S.v; peers('swing').forEach(function(p){ if(p.q[1] === i) th = got[p.r] ? got[p.r].v : p.q[2]; }); L.push({k:'swing', x:SW.xs[i], y:SW.y, h:SW.h, a:Math.PI/2, p:th, c:[]}); }
  var se = turn.seesaw.a, me = turn.merry.a; if(!(S && S.k === 'seesaw')) peers('seesaw').forEach(function(p){ se = got[p.r] ? got[p.r].v : p.q[2]; }); if(!(S && S.k === 'merry')) peers('merry').forEach(function(p){ me = got[p.r] ? got[p.r].v : p.q[2]; });
  L.push({k:'plank', x:SE.x, y:SE.y, h:SE.h, a:0, p:se, c:[]}, {k:'merry', x:ME.x, y:ME.y, h:0, a:me, p:0, c:[]}); for(i=0; i<count(); i++){ th = duckAt(i); L.push({k:'duck', x:th[0], y:th[1], h:.4 + Math.sin(now_()*2 + i)*.3, a:th[2], p:crumbs.length && crumbs[0].t > 2 && Math.sin(now_()*7 + i*2) > .4 ? -.35 : 0, s:i > 3 ? .7 : 1, c:[]}); } return L;
}
function hud(g){
  if(!S) return; g.textAlign = 'center'; var y = VH*(VH < 560 ? .44 : .22), T1 = '', T2 = '', d = data(), i;
  if(S.k === 'swing' && S.st === 'on'){ T1 = (S.ft || 0).toFixed(1) + ' feet high'; T2 = 'Best ' + d.high.toFixed(1) + ' feet   🦘 Best jump ' + d.jump + ' feet'; var a = $('padA').getBoundingClientRect(), on = S.w >= -.05 && S.v < .35; if(on || S.good > 0){ g.strokeStyle = S.good > 0 ? '#7dff9a' : '#ffd23f'; g.lineWidth = 7; g.beginPath(); g.arc(a.left + a.width/2, a.top + a.height/2, a.width/2 + 9, 0, 7); g.stroke(); } }
  else if(S.k === 'seesaw' && S.n) T1 = String(S.n*S.by); else if(S.k === 'slide' && S.st === 'top' && easy()) T1 = String(Math.max(1, Math.ceil(2.4 - S.t + .2)));
  function w(s, y, z, c){ g.font = '700 ' + z + 'px Comfortaa, sans-serif'; g.lineWidth = z*.2; g.strokeStyle = 'rgba(3,24,43,.75)'; g.lineJoin = 'round'; g.strokeText(s, VW/2, y); g.fillStyle = c; g.fillText(s, VW/2, y); } if(T1) w(T1, y, S.k === 'swing' ? 30 : 54, '#ffe45c'); if(T2) w(T2, y + 28, 17, '#ffffff');
}
/* the simple town from above */
function flat(g, sx, sy, z, t){
  function L(a, b, c, d, w, col){ g.strokeStyle = col; g.lineWidth = w*z; g.beginPath(); g.moveTo(sx(a), sy(b)); g.lineTo(sx(c), sy(d)); g.stroke(); } L(2078, SW.y, 2170, SW.y, 5, '#c0504d'); parts().forEach(function(p){ if(p.k === 'swing'){ var y = p.y + Math.sin(p.p)*SW.L; L(p.x - 6, p.y, p.x - 6, y, 1.5, '#555'); L(p.x + 6, p.y, p.x + 6, y, 1.5, '#555'); L(p.x - 7, y, p.x + 7, y, 6, '#ffcf3f'); } else if(p.k === 'plank'){ L(p.x - 34*Math.cos(p.p), p.y, p.x + 34*Math.cos(p.p), p.y, 7, '#ff8a3c'); L(p.x, p.y - 8, p.x, p.y + 8, 5, '#4a78c2'); } else if(p.k === 'merry'){ g.fillStyle = '#e8334a'; g.beginPath(); g.arc(sx(p.x), sy(p.y), 24*z, 0, 7); g.fill(); for(var i=0; i<4; i++) L(p.x, p.y, p.x + Math.cos(p.a + i*1.5708)*23, p.y + Math.sin(p.a + i*1.5708)*23, 3, '#ffe27a'); } else { g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(sx(p.x), sy(p.y), 6*z, 4*z, p.a, 0, 7); g.fill(); } });
  g.fillStyle = '#4a78c2'; g.fillRect(sx(SL.x1), sy(SL.y - 10), 18*z, 20*z); g.fillStyle = '#ffcf3f'; g.fillRect(sx(SL.x2), sy(SL.y - 8), (SL.x3 - SL.x2)*z, 16*z); L(SL.x0, SL.y - 6, SL.x1, SL.y - 6, 2, '#4a78c2'); L(SL.x0, SL.y + 6, SL.x1, SL.y + 6, 2, '#4a78c2');
}
function state(){ return S && S.p && S.st !== 'fly' ? [S.k, S.seat, +S.v.toFixed(3), S.push, S.k === 'merry' ? +turn.merry.v.toFixed(2) : 0] : 0; }
API = window.Play = {wait:function(q){ return !q ? null : q[0] === 'slide' ? [2196, 965] : [2292, 985]; }, on:false, ask:false, leave:function(){ S = null; pend = null; crumbs = []; API.on = API.ask = false; }, SW:SW, SL:SL, SE:SE, ME:ME, chute:chute, go:go, off:off, A:A, B:B, step:step, tick:tick, chips:chips, act:act, bar:bar, card:card, tap:tap, cam:cam, people:people, parts:parts, hud:hud, flat:flat, state:state, _:function(){ return {S:S, turn:turn, data:data, nd:nd, start:start, pose:pose, pend:pend}; }};
})();
