/* ============================================================
   Bubble Town: the highway. Loop 1 goes all the way around town.

     LOOP    four lanes, always clockwise, so the town is on the right
             and every exit is on the right too
     EXITS   four go to town. Exit 4 climbs a round ramp, crosses over
             the highway and becomes Ocean Drive
     OCEAN   a slow road along the sea, with five things to photograph.
             Another round ramp brings you back to the loop
     GAMES   find the exit, highway lesson, count the buses

   The gas is automatic and keeps to the speed limit. The car stays in
   its lane; the stick changes lanes. It slows down behind other cars,
   and it does not move over when somebody is there. Nobody crashes.
   Linked friends drive on the same roads (hw in myState).
   Saved in save.town.life.hwy. Plain Safari 12 JavaScript.
   ============================================================ */
(function(){
"use strict";
if(window.Hwy) return;
var TAU = Math.PI*2, LOW = !!window.LEGACY, API = window.Hwy = {on:false}, S = null, pals = {}, NAVI = {name:'Navi'}, H = Race.h, pend = null, built = null;
var KINDS = ['car', 'jeep', 'truck', 'van', 'sport', 'time'], MPH = 5.5, STEP = 50, UP = 46;
/* gore: where the exit leaves. x: the street under the bridge. join: where the on-ramp comes in. t: where that is in town */
var EX = [
  {no:1, n:'Raceway', ic:'🏁', gore:1000, x:1850, join:2700, st:'Sunset Lane', t:[90, 250], a:Math.PI/2, back:[75, 250], post:[28, 268]},
  {no:2, n:'Airport', ic:'✈️', gore:4500, x:5350, join:6200, st:'Airport Road', t:[1200, 200], a:Math.PI/2, back:[1185, 200], post:[1262, 236]},
  {no:3, n:'School', ic:'🏫', gore:8500, x:9350, join:10200, st:'Market Street', t:[2190, 800], a:Math.PI, back:[2190, 785], post:[2160, 742]},
  {no:4, n:'Ocean Drive', ic:'🌊', gore:15162, join:12262, sea:1, st:'Scenic route'},
  {no:5, n:'Gym', ic:'🥋', gore:18000, x:18850, join:19700, st:'Coast Road', t:[190, 1200], a:0, back:[190, 1228], post:[170, 1100]}
];
var GOALS = [['race', 0], ['airport', 1], ['school', 2], ['church', 2], ['grocery', 2], ['gym', 4], ['cars', 4], ['police', 4], ['', 3]];
var SEE = [
  {id:'whale', n:'whale', ic:'🐋', p:[-1820, 3900], say:'A whale! She comes up to breathe, and blows water into the air.'},
  {id:'arch', n:'rock arch', ic:'⛰️', p:[-1250, 4600], say:'The waves made a hole in this rock. That took thousands of years!'},
  {id:'light', n:'lighthouse', ic:'🗼', p:[0, 4900], say:'A lighthouse. Its light tells ships where the rocks are.'},
  {id:'seal', n:'seals', ic:'🐟', p:[850, 4850], say:'Seals! They swim to catch fish, and rest on the warm rocks.'},
  {id:'sail', n:'sailboat', ic:'⛵', p:[1820, 4000], say:'A sailboat. The wind pushes the sail, so it needs no motor.'}
];
function $(x){ return document.getElementById(x); }
function el(t, css, x){ var e = document.createElement(t); if(css) e.style.cssText = css; if(x !== undefined) e.textContent = x; return e; }
function easy(){ return save.mode === 'easy'; }
function rn(n){ return Math.floor(Math.random()*n); }
function pick_(L){ return L[rn(L.length)]; }
function mod(a, n){ return ((a % n) + n) % n; }
function smooth(u){ u = clamp(u, 0, 1); return u*u*(3 - 2*u); }
function data(){ var L = Life.saved(), d = L.hwy; if(!d || typeof d !== 'object') d = L.hwy = {}; d.d = d.d || {}; d.pic = d.pic || {}; return d; }
function keep(){ try{ persist(); }catch(e){} }
function day(){ var d = Life.date || new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function say(t){ if(!S) return; S.say = t; S.sayT = Math.max(2.4, t.length*.066); sayEn(t, NAVI); }
function once(k, t){ if(S.seen[k]) return; S.seen[k] = 1; say(t); }
function pop(t, c){ if(S) S.pop = {t:t, c:c || '#ffd479', k:0}; }

/* ============================ THE ROADS ============================
   a road is a list of points. s: how far along. lat: how far to the right of the middle. z: how high */
var R = null;
function road(C, closed){
  var L = 0, acc = [0], i, j = 0, m, P = [], q, d, u; for(i=0; i<C.length - (closed ? 0 : 1); i++){ q = C[(i + 1) % C.length]; L += Math.hypot(q[0] - C[i][0], q[1] - C[i][1]); acc.push(L); } m = Math.round(L/STEP);
  for(i=0; i<m + (closed ? 0 : 1); i++){ d = i/m*L; while(j < acc.length - 2 && acc[j + 1] < d) j++; q = C[(j + 1) % C.length]; u = clamp((d - acc[j])/(acc[j + 1] - acc[j] || 1), 0, 1); P.push({x:lerp(C[j][0], q[0], u), y:lerp(C[j][1], q[1], u), z:lerp(C[j][2], q[2], u)}); }
  var n = P.length; P.forEach(function(p, i){ var a = P[closed ? (i + n - 1) % n : Math.max(0, i - 1)], b = P[closed ? (i + 1) % n : Math.min(n - 1, i + 1)]; p.a = Math.atan2(b.y - a.y, b.x - a.x); }); return {P:P, n:n, D:L/m, L:L, closed:closed};
}
function at(r, s, lat){ s = r.closed ? mod(s, r.L) : clamp(s, 0, r.L - .01); var i = Math.floor(s/r.D), u = s/r.D - i, p = r.P[i % r.n], q = r.P[r.closed ? (i + 1) % r.n : Math.min(r.n - 1, i + 1)], a = p.a + wrapA(q.a - p.a)*u; return {x:lerp(p.x, q.x, u) - Math.sin(a)*lat, y:lerp(p.y, q.y, u) + Math.cos(a)*lat, z:lerp(p.z, q.z, u), a:wrapA(a), g:(q.z - p.z)/r.D}; }
function lift_(s){ var z = 0; EX.forEach(function(e){ if(e.x) z = Math.max(z, UP*smooth(1 - (Math.abs(s - e.x) - 150)/480)); }); return z; }
function roads(){
  if(R) return R; var C = [], i, j, X = 2600, Y = 600, r = 1500, m = 36, T = X*2, Q = Math.PI*r/2, V = Y*2; R = {};
  function add(x, y, s){ C.push([x, y, lift_(s)]); }
  for(i=0; i<100; i++) add(-X + i/100*T, -Y - r, i/100*T); for(i=0; i<m; i++) add(X + Math.sin(i/m*Math.PI/2)*r, -Y - Math.cos(i/m*Math.PI/2)*r, T + i/m*Q); for(i=0; i<24; i++) add(X + r, -Y + i/24*V, T + Q + i/24*V); for(i=0; i<m; i++) add(X + Math.cos(i/m*Math.PI/2)*r, Y + Math.sin(i/m*Math.PI/2)*r, T + Q + V + i/m*Q);
  for(i=0; i<100; i++) add(X - i/100*T, Y + r, T + 2*Q + V + i/100*T); for(i=0; i<m; i++) add(-X - Math.sin(i/m*Math.PI/2)*r, Y + Math.cos(i/m*Math.PI/2)*r, 2*T + 2*Q + V + i/m*Q); for(i=0; i<24; i++) add(-X - r, Y - i/24*V, 2*T + 3*Q + V + i/24*V); for(i=0; i<m; i++) add(-X - Math.cos(i/m*Math.PI/2)*r, -Y - Math.sin(i/m*Math.PI/2)*r, 2*T + 3*Q + 2*V + i/m*Q);
  R.m = road(C, 1);
  // down to the street, and up again
  EX.forEach(function(e, k){ if(!e.x) return; var A = [], B = [], p, u, l = e.x - 40 - e.gore; for(j=0; j<=34; j++){ u = j/34; p = at(R.m, e.gore + l*u, 85 + 250*smooth(u)); A.push([p.x, p.y, p.z*(1 - smooth(u*1.5))]); p = at(R.m, e.join - l*(1 - u), 85 + 250*smooth(1 - u)); B.push([p.x, p.y, p.z*(1 - smooth((1 - u)*1.5))]); } R['x' + k] = road(A); R['n' + k] = road(B); });
  // Ocean Drive: a round ramp up and over the highway, the coast, and a round ramp back
  C = []; for(i=0; i<20; i++) C.push([-1450 - i/20*600, 2015 - 115*smooth(i/20), 0]); for(i=0; i<=60; i++){ var f = i/60*Math.PI*1.5; C.push([-2050 - 380*Math.sin(f), 1520 + 380*Math.cos(f), 110*smooth(i/56)]); }
  var K = [[-1670, 1900, 110], [-1670, 2400, 110], [-1690, 2800, 74], [-1760, 3150, 52], [-1620, 3500, 60], [-1820, 3900, 52], [-1640, 4320, 64], [-1250, 4600, 54], [-850, 4480, 66], [-480, 4740, 56], [0, 4900, 60], [480, 4720, 68], [850, 4850, 52], [1250, 4640, 60], [1520, 4300, 66], [1820, 4000, 52], [1640, 3550, 62], [1800, 3150, 54], [1690, 2800, 74], [1670, 2400, 110], [1670, 1900, 110]];
  for(i=1; i<K.length - 2; i++) for(j=0; j<12; j++){ var u = j/12, h = function(k){ var a = K[i - 1][k], b = K[i][k], c = K[i + 1][k], d = K[i + 2][k]; return .5*(2*b + (c - a)*u + (2*a - 5*b + 4*c - d)*u*u + (3*b - a - 3*c + d)*u*u*u); }; C.push([h(0), h(1), h(2)]); } C.push([1670, 2400, 110], [1670, 1900, 110]);
  for(i=0; i<=60; i++){ f = i/60*Math.PI*1.5; C.push([2050 - 380*Math.cos(f), 1520 - 380*Math.sin(f), 110*(1 - smooth((i - 4)/56))]); } for(i=1; i<=20; i++) C.push([2050 - i/20*600, 1900 + 115*smooth(i/20), 0]);
  R.o = road(C); R.o.c0 = 1e9; R.o.c1 = 0; R.o.P.forEach(function(p, i){ if(p.y > 3000){ R.o.c0 = Math.min(R.o.c0, i); R.o.c1 = Math.max(R.o.c1, i); } });
  SEE.forEach(function(q){ var b = 1e9; R.o.P.forEach(function(p, i){ var d = Math.hypot(p.x - q.p[0], p.y - q.p[1]); if(d < b){ b = d; q.s = i*R.o.D; } }); });
  // the big stack: a second highway and four long curves above the loop. Only to look at
  R.d = []; C = []; for(i=0; i<=44; i++){ var y = -4300 + i*70; C.push([900, y, 104*smooth(1 - (Math.abs(y + 2100) - 560)/620)]); } R.d.push(road(C));
  [[-1, -1, 150], [1, -1, 196], [1, 1, 150], [-1, 1, 196]].forEach(function(q){ var r_ = 860, cx = 900 + q[0]*(r_ + 60), cy = -2100 + q[1]*(r_ + 60); C = []; for(var i=0; i<=30; i++){ var f = i/30*Math.PI/2, z = 24 + (q[2] - 24)*smooth(Math.sin(i/30*Math.PI)*1.5); C.push([cx - q[0]*Math.sin(f)*r_, cy - q[1]*Math.cos(f)*r_, z]); } R.d.push(road(C)); });
  R.ids = Object.keys(R).filter(function(k){ return k !== 'd' && k !== 'ids'; }); return R;
}
/* nothing may stand here if a road is close */
function clear(x, y, r, not, i0){
  var ok = true, k = roads(); k.m.P.forEach(function(p){ var dx = x - p.x, dy = y - p.y; if(ok && Math.abs(dx*Math.cos(p.a) + dy*Math.sin(p.a)) < 40){ var l = -dx*Math.sin(p.a) + dy*Math.cos(p.a); if(l > -272 - r && l < 116 + r) ok = false; } }); if(!ok) return false;
  k.ids.concat([0, 1, 2, 3, 4]).forEach(function(id){ if(id === 'm') return; var w = typeof id === 'number' ? k.d[id] : k[id]; if(!not && typeof id === 'number' && 0) return; w.P.forEach(function(p, i){ if(w === not && Math.abs(i - i0) < 7) return; if(not && p.z > 80) return; if(Math.hypot(x - p.x, y - p.y) < r + (id === 'o' ? 60 : 34)) ok = false; }); });
  if(ok) EX.forEach(function(e){ if(!e.x) return; var c = at(k.m, e.x, 0), dx = x - c.x, dy = y - c.y, l = dx*Math.cos(c.a) + dy*Math.sin(c.a), q = -dx*Math.sin(c.a) + dy*Math.cos(c.a); if(Math.abs(l) < 46 + r && Math.abs(q) < 900 || Math.abs(l) < 540 && q > 290 - r && q < 380 + r) ok = false; }); return ok;
}

/* ============================ IN AND OUT ============================ */
function near(){ var D = dv2, b = -1, bd = 130; if(!D || D.foot || D.veh) return -1; EX.forEach(function(e, k){ if(!e.t) return; var d = Math.hypot(D.x - e.t[0], D.y - e.t[1]); if(d < bd){ bd = d; b = k; } }); return b; }
function chips(want){ if(near() >= 0 && !dv2.auto) want.unshift(['hwy', '🛣️ Highway']); }
function act(id){ if(id !== 'hwy') return false; var k = near(); if(k >= 0) enter(k); return true; }
/* from the menu: drive to the closest on-ramp, then go up */
function go(){
  var D = dv2, F, b = 0, bd = 1e9; if(!D || D.veh) return; if(D.foot){ F = D.foot; D.x = F.car.x; D.y = F.car.y; Life.act('getin'); if(D.foot) return; } EX.forEach(function(e, k){ if(!e.t) return; var d = Math.hypot(D.x - e.t[0], D.y - e.t[1]); if(d < bd){ bd = d; b = k; } });
  if(bd < 130) return enter(b); driveTo(EX[b].t[0], EX[b].t[1], '🛣️ To the highway'); pend = {k:b, t:0};
}
function idle(dt){ var D = dv2; if(!pend || !D) return; pend.t += dt; if(overlay || D.foot || pend.t > 90 || (!D.auto && pend.t > 1 && near() !== pend.k)){ if(pend.t > 1) pend = null; return; } if(pend.t > .5 && !D.auto && near() === pend.k){ var k = pend.k; pend = null; enter(k); } }
function enter(k){
  var D = dv2; if(!D || scene !== 'drive') return; if(!EX[k] || !EX[k].t) k = 0; roads(); if(overlay) openLayer(null); D.v = 0; D.auto = D.goal = null; pend = null; pals = {}; if(window.Amb) Amb.end();
  S = {t:0, P:'n' + k, s:20, lat:0, v:90, steer:0, from:k, bots:[], seen:{}, fx:[], sayT:0, bt:0, cool:0, view:data().view || 0, flash:0, ms:0, kind:KINDS.indexOf(Garage.kind()) >= 0 ? Garage.kind() : 'car', col:Garage.color()}; S.ms = mainS(); fill();
  API.on = true; $('boatBar').dataset.key = ''; $('toast').style.top = '64%'; showPads(true); if(window.Town3D && Town3D.reset) Town3D.reset(); Life.remember('highway', '🛣️', 'I drove on the highway'); labels(); bar();
  setTimeout(function(){ if(S && !overlay) once('in', 'This is the on-ramp. The car speeds up here, so it is as fast as the others. Then move left into a gap.'); }, 300);
}
/* back in town, at exit k */
function leave(k, goal){
  if(!API.on) return; var e = EX[k], D = dv2; if(!e || !e.t) e = EX[S.from]; API.on = false; S = null; $('toast').style.top = ''; try{ speechSynthesis.cancel(); }catch(x){} if(window.Town3D && Town3D.reset) Town3D.reset(); $('boatBar').dataset.key = ''; keep(); if(!D || scene !== 'drive') return;
  D.x = e.back[0]; D.y = e.back[1]; D.a = e.a; D.v = 0; D.auto = D.goal = null; D.at = null; showPads(true); if(Life.pads) Life.pads(); driveBar(); if(!goal) toast('🚗 Exit ' + e.no + ': ' + e.st + '. Slow down for the town!');
}
function close(){ if(API.on) leave(S.from); }
/* away to another time, and back again on the same spot. See times.js */
function nap(){ API.on = false; $('toast').style.top = ''; }
function wake(){ if(!S) return false; API.on = true; $('toast').style.top = '64%'; S.v = 55*MPH; S.cam = null; S.sayT = 0; pals = {}; fill(); showPads(true); labels(); $('boatBar').dataset.key = ''; bar(); return true; }
function stop(){ if(!S) return; S.goal = S.les = S.ct = null; $('boatBar').dataset.key = ''; bar(); }
function menu(){
  if(!S) return; var d = data(), got = SEE.filter(function(q){ return d.pic[q.id]; }).length; placeShow('🛣️ Loop 1', 'What do you want to do?', null, 'Loop 1 goes all the way around town. If you miss your exit, just go around again!', function(b){ var g = el('div'); g.className = 'grid3'; b.appendChild(g);
    H.tile(g, '🧭', 'Find the exit', function(){ placeLeave(); find(); }, 'Read the signs'); H.tile(g, '🎓', 'Highway lesson', function(){ placeLeave(); lesson(); }, d.d.les ? 'Done ✅' : '4 steps'); H.tile(g, '🚌', 'Count the buses', function(){ placeLeave(); count(); }, 'Look left!');
    H.tile(g, '🌊', 'Ocean Drive', function(){ placeLeave(); goal(8); }, got + ' of 5 photos'); H.tile(g, '🚗', 'Just drive', function(){ placeLeave(); stop(); }); H.tile(g, '🏘️', 'Back to town', function(){ placeLeave(); close(); }); }, NAVI);
}
/* coins: more the first time each day */
function pay(k, a, b){ var d = data(), c = d.d[k] === day() ? b : a; d.d[k] = day(); Life.biz().coins += c; keep(); return c; }

/* ============================ GAMES ============================ */
function name(i){ var g = GOALS[i], p = PLACES.filter(function(q){ return q.id === g[0]; })[0]; return p ? {n:p.name, ic:p.ic, stop:p.stop} : {n:'Ocean Drive', ic:'🌊'}; }
function goal(i){
  if(!S) return; stop(); var q = name(i), e = EX[GOALS[i][1]]; S.goal = {i:i, k:GOALS[i][1], n:q.n, ic:q.ic, stop:q.stop, miss:0}; if(S.P === 'o' && e.sea) return say('You are on Ocean Drive already!'), stop();
  say('Let us find ' + (e.sea ? 'Ocean Drive' : 'the ' + q.n.toLowerCase()) + '. ' + (easy() ? 'It is exit ' + e.no + '. Look for the number ' + e.no + '!' : 'Read the green signs, and take the right exit.')); bar();
}
/* a place whose exit is not right in front of you */
function find(){ if(!S) return; var L = GOALS.map(function(g, i){ return i; }).filter(function(i){ var d = mod(EX[GOALS[i][1]].gore - S.ms, R.m.L); return i !== S.last && d > 2400 && d < 15000; }), i = pick_(L.length ? L : [1]); S.last = i; goal(i); }
function lesson(){ if(!S) return; stop(); S.les = {i:0, t:0}; if(S.P !== 'n' + S.from || S.s > 300){ S.P = 'n0'; S.s = 20; S.lat = 0; S.v = 90; S.ms = mainS(); S.cam = null; fill(); } step(); bar(); }
var STEPS = [['Speed up, then move left into a gap', 'Step one. Speed up on the ramp. Look over your shoulder. Is there a gap? Then move left.'], ['Pass on the left', 'Step two. To pass a slow car, move left again. We always pass on the left.'], ['Go back to the right', 'Step three. Now go back to the right lane, so faster cars can pass you.'], ['Take any exit', 'Step four. Pick an exit. Move into the exit lane early, and slow down on the ramp, not before.']];
function step(){ var l = S.les; if(l.i < STEPS.length) say(STEPS[l.i][1]); }
function next(i){ var l = S.les; if(!l || l.i !== i) return; l.i++; Audio_.good(); pop('⭐ ' + ['Good merge!', 'Good pass!', 'Very polite!', 'Perfect exit!'][i]); if(l.i < STEPS.length) setTimeout(function(){ if(S && S.les === l) step(); }, 900); }
function count(){ if(!S) return; stop(); if(S.P !== 'm'){ return say('We can count buses on the big highway. Drive onto Loop 1 first.'); } S.ct = {n:0, of:easy() ? 2 + rn(3) : 4 + rn(5), wait:3}; say('Look at the other side of the highway. How many yellow school buses drive by? Count them!'); bar(); }
function asked(){
  var c = S.ct, L = [c.of], a, i; stop(); while(L.length < 3){ a = Math.max(1, c.of + pick_([-2, -1, 1, 2])); if(L.indexOf(a) < 0) L.push(a); } L.sort(function(a, b){ return a - b; });
  placeShow('🚌 Count the buses', 'How many school buses?', null, 'How many yellow school buses did you see?', function(b){ L.forEach(function(v){ plBtn(b, String(v), function(){ if(v === c.of){ i = pay('bus', 4, 1); Audio_.great(); placeShow('🚌 Count the buses', 'Yes, ' + v + '!', null, 'You have sharp eyes! You earned ' + i + (i === 1 ? ' coin.' : ' coins.'), function(b){ plBtn(b, '🔄 Again', function(){ placeLeave(); count(); }); plBtn(b, '🚗 Keep driving', placeLeave, 'ghost'); }, NAVI); } else { Audio_.nope(); placeSay('Almost! It was ' + (v < c.of ? 'more' : 'fewer') + ' than ' + v + '. Try again.'); } }, 'gold'); }); }, NAVI);
}

/* ============================ DRIVING ============================ */
function mainS(){ var p = S.P, k = +p.slice(1); return p === 'm' ? S.s : p === 'o' ? (S.s < R.o.L/2 ? EX[3].gore : EX[3].join) : p.charAt(0) === 'x' ? EX[k].gore + S.s : EX[k].join - R[p].L + S.s; }
function sight(){ if(!S || S.P !== 'o') return null; return SEE.filter(function(q){ return S.s > q.s - 420 && S.s < q.s + 60; })[0] || null; }
function coast(){ return S.P === 'o' && S.s > R.o.c0*R.o.D - 300 && S.s < R.o.c1*R.o.D; }
function A(){
  if(!S || overlay) return true; if(S.P === 'o'){ var q = sight(), d = data(); if(S.flash > .2) return true; S.flash = 1; Audio_.noise(.05, 3200, 1, .2, 'highpass'); Audio_.noise(.07, 1800, 1, .16, 'highpass'); if(!q){ pop('📸 Click!'); return true; }
      var fresh = !d.pic[q.id], got; d.pic[q.id] = 1; got = SEE.filter(function(p){ return d.pic[p.id]; }).length; pop('📸 ' + q.ic + '  ' + got + ' of 5'); say(q.say); keep(); if(fresh && got === 5){ Life.biz().coins += 8; Life.remember('ocean', '🌊', 'I took five photos on Ocean Drive'); Audio_.great(); setTimeout(function(){ if(S) pop('🌟 All 5 photos! +8 coins'); }, 1800); } return true; }
  if(S.P === 'm' && S.bt <= 0){ S.bt = 5; Audio_.sweep(120, 320, .7, 'sawtooth', .05); once('pass', 'We go a little faster to pass, and never over the speed limit.'); } return true;
}
function B(){ if(!S || overlay) return true; Snd.horn([466, 587], .42, .1); return true; }
/* how fast this road wants you to go */
function want(){
  var r = R[S.P], c = S.P.charAt(0), u = S.s/r.L; if(c === 'm') return S.bt > 0 ? 70*MPH : 60*MPH; if(c === 'x') return lerp(58, 18, smooth(u*1.1))*MPH; if(c === 'n') return lerp(20, 58, smooth(u*1.2))*MPH;
  var d0 = S.s, d1 = r.L - S.s; if(d0 < 700) return lerp(58, 36, smooth(d0/650))*MPH; if(d1 < 800) return lerp(58, 36, smooth(d1/800))*MPH; return 35*MPH;
}
function zone(){ var o = null; EX.forEach(function(e, k){ var a = e.gore - S.s, b = S.s - e.join; if(a > 0 && a < (e.sea ? 1200 : 900)) o = {k:k, out:1, left:a}; else if(b >= 0 && b < (e.sea ? 1000 : 800)) o = {k:k, left:(e.sea ? 1000 : 800) - b}; }); return o; }
function tick(dt){
  if(!API.on){ idle(dt); return false; } if(!S || !dv2 || scene !== 'drive'){ API.on = false; S = null; return true; } var s = S; s.t += dt; if($('pads').hidden) showPads(true); if(s.sayT > 0) s.sayT -= dt; if(s.pop && (s.pop.k += dt) > 1.9) s.pop = null; if(s.cool > 0) s.cool -= dt; if(s.bt > 0) s.bt -= dt; s.flash = Math.max(0, s.flash - dt*2.4); pal(dt);
  if(!overlay){ move(dt); if(!S || !API.on) return true; bots(dt); guide(dt); if(!S) return true; } labels(); bar(); return true;
}
function move(dt){
  var s = S, r = R[s.P], v = stickVec(), brake = v.y > .55 && Math.abs(v.x) < .8, st = Math.abs(v.x) > .28 ? v.x : 0, tp = want(), main = s.P === 'm', z = main ? zone() : null, lo, hi, g, a, nl;
  if(!s.three && Math.hypot(v.x, v.y) > .3 && s.drawn){ a = wrapA(Math.atan2(v.y, v.x) - at(r, s.s, 0).a); st = Math.abs(Math.sin(a)) > .4 ? Math.sin(a) : 0; brake = Math.cos(a) < -.8; }
  s.brake = 0; if(brake){ var mn = main ? 45*MPH : s.P === 'o' && coast() ? 0 : 60; if(main && s.v < 50*MPH) once('stop', 'We do not stop on a highway. The cars behind us are fast! Take an exit to stop.'); tp = Math.min(tp, mn); s.brake = s.v > tp + 4; }
  // somebody in front: keep a safe space
  g = ahead(s.P, s.s, s.lat, s); s.slow = 0; if(g){ var sp = g.d - g.l - 60 - s.v*.16; if(sp < 140){ var q = Math.max(0, g.v + sp*.7); if(q < tp){ tp = q; s.slow = 1; if(s.v > tp + 14) s.brake = 1; } } }
  s.v += clamp(tp - s.v, -(brake || s.slow ? 260 : 150)*dt, (s.P.charAt(0) === 'n' ? 120 : 80)*dt);
  if(s.slow && main && s.t - (s.tip || -20) > 22){ s.tip = s.t; say(s.lat > -40 ? 'This car is slower. We keep our space. Look, then pass on the left!' : 'We keep a safe space behind this car.'); }
  // sideways: the stick changes lanes, and the car finds the middle of the lane by itself
  s.steer += (st - s.steer)*Math.min(1, dt*8); if(main){ lo = -51; hi = z ? 85 : 51; if(z && !z.out && z.left < 260) hi = Math.max(51, 51 + (z.left - 60)/200*34); if(z && z.out && z.left < 90 && s.lat < 66) hi = 51; if(s.lat > hi && !z) hi = Math.max(hi, s.lat - 60*dt); } else { lo = -7; hi = 7; }
  var lane = main ? clamp(Math.round((s.lat + 51)/34), 0, 4)*34 - 51 : 0, dl; if(st){ dl = s.steer*(main ? 92 : 40)*dt; s.moved = .25; } else { if(s.moved > 0) s.moved -= dt; dl = clamp((lane - s.lat)*2.4, -46, 46)*dt; if(z && z.out && z.left < 110 && s.lat > 51 && s.lat < 68) dl = 40*dt; }
  nl = s.lat + dl; if(nl > hi) nl = Math.max(hi, s.lat - 70*dt); if(nl < lo) nl = lo;
  if(main && Math.abs(nl - s.lat) > .01){ var side = nl > s.lat ? 1 : -1, b = s.bots.filter(function(b){ if(b.P !== 'm' || b.dir < 0) return false; var e = mod(b.s - s.s + r.L/2, r.L) - r.L/2, w = (b.lat - nl)*side; return Math.abs(e) < 34 + b.l && w > 0 && w < 29; })[0]; if(b){ nl = s.lat; if(z && !z.out && s.lat > 60) b.yield_ = 1.4; if(st && s.cool <= 0){ s.cool = 1.6; Audio_.tone(620, .09, 'square', .05); Audio_.tone(620, .09, 'square', .05, .14); pop('✋ A car is there. Wait!', '#ffffff'); if(!s.seen.blind) once('blind', 'Wait! A car is next to us. Look first, then move over.'); } } }
  s.lv = (nl - s.lat)/(dt || 1); s.lat = nl; s.blink = s.lv > 14 ? 1 : s.lv < -14 ? -1 : 0; if(s.blink && Math.floor(s.t*2.6) !== s.bk){ s.bk = Math.floor(s.t*2.6); Audio_.tone(s.bk % 2 ? 900 : 760, .025, 'square', .025); }
  s.s += s.v*dt; if(main && s.kind === 'time' && window.Times && !s.goal && !s.les && !s.ct && Times.drive(dt, s.v/MPH, easy() ? 45 : 50, 'hwy')){ nap(); return; }
  if(main) mainRoad(z); else if(s.s >= r.L - 2) ends(); if(S) s.ms = mainS();
}
function mainRoad(z){
  var s = S, L = R.m.L, k; EX.forEach(function(e, i){ if(s.s >= e.gore && s.s - s.v*.2 < e.gore && s.gone !== i){ s.gone = i; if(s.lat > 64){ k = i; } else if(s.goal && s.goal.k === i){ s.goal.miss++; say('We missed exit ' + e.no + '. That is okay! We never turn back on a highway. This road is a loop, so we go around and try again.'); pop('🔄 Around again!'); } } });
  if(k !== undefined){ var e = EX[k]; s.lat -= 85; s.s -= e.gore; s.P = e.sea ? 'o' : 'x' + k; s.gone = null; s.ex = k; next(3); if(s.goal && s.goal.k !== k) say('This is exit ' + e.no + ', ' + e.n + '. We wanted ' + s.goal.n + ', exit ' + EX[s.goal.k].no + '. That happens to grown-ups too!'); else if(e.sea){ if(s.goal){ var c = pay('goal', 4, 2); Audio_.great(); pop('🌊 Ocean Drive! +' + c + ' coins'); s.goal = null; } once('up', 'Hold on! This ramp goes around like a snail shell, up over the highway, and down to the sea.'); } else if(s.goal){ Audio_.good(); pop('⭐ Exit ' + e.no + '!'); } else once('off', 'Now we slow down. The street in town is not a highway.'); return; }
  if(s.s >= L){ s.s -= L; if(s.gone === 4) s.gone = null; if(++s.laps_ === 1) pop('🔄 All the way around!'); }
  if(!s.merged && s.lat < 56 && s.fromN){ s.merged = 1; s.fromN = 0; next(0); if(!s.les){ Audio_.good(); once('mg', 'Good merge! The right lane is for driving. The left lanes are for passing.'); } }
  var l = s.les; if(l && l.i === 1 && s.lat < 22) next(1); if(l && l.i === 2 && s.lat > 40 && s.lat < 60) next(2);
}
/* the end of a ramp */
function ends(){
  var s = S, c = s.P.charAt(0), k = +s.P.slice(1); if(c === 'n' || c === 'o'){ s.s = (c === 'o' ? EX[3] : EX[k]).join + 1; s.lat += 85; s.P = 'm'; s.gone = null; s.fromN = 1; s.merged = 0; s.laps_ = s.laps_ || 0; if(c === 'o'){ s.from = 4; s.seen.sea = 0; once('back', 'Here is the loop again. Speed up, look, and move left.'); } return; }
  var g = s.goal && s.goal.k === k ? s.goal : null, l = s.les && s.les.i >= 4, m; if(l){ m = pay('les', 6, 1); Life.remember('hwyles', '🎓', 'I learned to drive on the highway'); } else if(g) m = pay('goal', 4, 2); leave(k, g || l);
  if(l){ Audio_.great(); placeShow('🎓 Highway lesson', 'You did it!', null, 'You can merge, pass on the left, go back to the right, and take an exit. You earned ' + m + (m === 1 ? ' coin.' : ' coins.'), function(b){ plBtn(b, '👍 Back to town', placeLeave); }, NAVI); }
  else if(g){ Audio_.great(); Life.remember('exit' + k, '🧭', 'I found my exit on the highway'); driveTo(g.stop[0], g.stop[1], '⭐ Right exit! +' + m + ' coins. Driving to ' + g.n); }
}
/* the closest car in front, in the same lane */
function ahead(P, s, lat, me){
  var r = R[P], b = null; function see(o){ if(o === me || o.P !== P || o.dir < 0) return; var e = r.closed ? mod(o.s - s, r.L) : o.s - s; if(e <= 0 || e > 700 || Math.abs(o.lat - lat) > 25) return; if(!b || e < b.d) b = {d:e, v:o.v, l:o.l || 28}; } S.bots.forEach(see); if(me !== S) see(S); return b;
}
var PAINT = ['#e8334a', '#4a78c2', '#ffffff', '#2f9a55', '#23272d', '#ffb02e', '#9d8cff', '#b9c2ca', '#ff8fb8', '#7a4a2a'];
function bot(o){ o.lat = o.dir < 0 ? -127 - o.ln*34 : -51 + o.ln*34; if(o.k === undefined){ var f = rn(12); o.k = f < 3 && (o.ln > 1 || o.dir < 0) ? 'semi' : Cars.kind('fast', rn(20)); if(o.k === 'bus' || o.k === 'semi' && f > 2) o.k = 'suv'; } o.c = o.k === 'bus' ? '#ffc23a' : Cars.paint(o.k, rn(18)); o.l = o.k === 'semi' ? 74 : o.k === 'bus' ? 44 : 28; o.tv = (o.dir < 0 ? 58 + rn(8) : [66, 61, 57, 52][o.ln] + rn(3) - (o.k === 'semi' ? 2 : 0))*MPH; o.v = o.tv; return o; }
function free(o, L){ return S.bots.every(function(b){ if(b === o || b.P !== o.P || b.dir !== o.dir || Math.abs(b.lat - o.lat) > 20) return true; var e = Math.abs(mod(b.s - o.s + L/2, L) - L/2); return e > 190 + b.l + o.l; }); }
function fill(){
  var i, j, o, L = R.m.L, n = LOW ? 6 : 11; S.bots = []; for(i=0; i<n; i++) for(j=0; j<12; j++){ o = bot({P:'m', dir:1, ln:rn(4), s:mod(S.ms - 900 + Math.random()*2900, L)}); if(free(o, L) && Math.abs(mod(o.s - S.ms + L/2, L) - L/2) > 260){ S.bots.push(o); break; } } n = LOW ? 4 : 8; for(i=0; i<n; i++) for(j=0; j<12; j++){ o = bot({P:'m', dir:-1, ln:rn(4), s:mod(S.ms - 500 + Math.random()*3300, L)}); if(free(o, L)){ S.bots.push(o); break; } }
  for(i=0; i<(LOW ? 2 : 4); i++){ o = bot({P:'o', dir:i % 2 ? 1 : -1, ln:0, k:['car', 'jeep', 'van', 'sport'][i], s:R.o.c0*R.o.D + 500 + i*1400}); o.lat = i % 2 ? 0 : -34; o.tv = o.v = (i % 2 ? 31 : 34)*MPH; S.bots.push(o); }
}
function bots(dt){
  var s = S, L = R.m.L; s.bots.forEach(function(b){
    if(b.P === 'o'){ var g0 = R.o.c0*R.o.D, g1 = R.o.c1*R.o.D; if(b.dir > 0){ var f = ahead('o', b.s, b.lat, b), t = f ? Math.min(b.tv, Math.max(0, f.v + (f.d - f.l - 95)*.8)) : b.tv; b.v += clamp(t - b.v, -260*dt, 70*dt); } b.s += b.v*b.dir*dt; if(b.s > g1){ b.s = g0; if(s.P === 'o' && Math.abs(s.s - g0) < 900) b.s = g0 + 1200; } if(b.s < g0) b.s = g1; return; }
    var e = mod(b.s - s.ms + L/2, L) - L/2; if(b.dir > 0){ var q = ahead('m', b.s, b.lat, b), tp = b.tv; if(q) tp = Math.min(tp, Math.max(0, q.v + (q.d - q.l - b.l - 60 - b.v*.14)*.7)); if(b.yield_ > 0){ b.yield_ -= dt; tp = Math.min(tp, e > 0 ? b.tv*1.15 : Math.max(120, s.v - 90)); if(e > 0) tp = Math.max(tp, s.v + 70); } b.v += clamp(tp - b.v, -260*dt, 80*dt); b.s = mod(b.s + b.v*dt, L);
      if(e > 2500 || e < -1300){ var was = b.s; b.s = mod(s.ms + (e > 0 ? -1200 : 2400), L); b.ln = rn(4); b.k = undefined; bot(b); if(!free(b, L)){ b.s = was; } } }
    else { b.s = mod(b.s - b.v*dt, L); e = mod(b.s - s.ms + L/2, L) - L/2; if(b.k === 'bus' && s.ct && b.ct === s.ct && e <= 0){ b.ct = null; s.ct.n++; if(easy()) Audio_.tone(500 + s.ct.n*70, .1, 'triangle', .06); } if(e < -700){ b.s = mod(s.ms + 2500 + rn(500), L); b.ln = rn(4); b.k = undefined; if(s.ct && s.ct.out_ !== s.ct.of && s.ct.wait <= 0){ b.k = 'bus'; b.ct = s.ct; b.ln = rn(2); s.ct.out_ = (s.ct.out_ || 0) + 1; s.ct.wait = 1.2 + Math.random()*2.5; } bot(b); } } });
  var c = s.ct; if(c){ c.wait -= dt; if(c.n >= c.of){ if((c.end = (c.end || 0) + dt) > 1.6) asked(); } }
}
/* the voice that reads the signs */
function guide(dt){
  var s = S, z; if(s.P === 'o'){ var q = sight(); if(coast()) once('sea', 'Ocean Drive! This road is slow, and that is the point. Look at the sea, and take photos with the camera button.'); if(q && s.sq !== q.id){ s.sq = q.id; if(!data().pic[q.id]) pop(q.ic + ' Look right!'); } return; }
  if(s.P !== 'm') return; z = zone(); EX.forEach(function(e, i){ var d = mod(e.gore - s.s, R.m.L); if(d < 1500 && d > 1300 && s.read !== i){ s.read = i; if(s.goal && s.goal.k === i) say('Exit ' + e.no + ' is next. That is ours! Get into the right lane.'); else if(!s.goal && easy() && s.sayT <= 0) say('Exit ' + e.no + ', ' + e.n + '.'); } });
  if(z && z.out && s.goal && s.goal.k === z.k && s.lat < 64 && s.cue !== z.k){ s.cue = z.k; say('Now! Move right into the exit lane.'); } if(!z) s.cue = null;
}
function labels(){ var a = $('padA'), b = $('padB'), x = S.P === 'o' ? 'PHOTO' : S.bt > 0 ? '💨' : 'PASS'; if(a.hidden) a.hidden = false; if(b.hidden) b.hidden = false; if(a.textContent !== x) a.textContent = x; if(b.textContent !== 'HONK') b.textContent = 'HONK'; }
function bar(){
  if(!S) return; var busy = S.goal || S.les || S.ct, L = [['view', '👀 View'], busy ? ['stop', '✖ Stop'] : ['menu', '🛣️ What to do']], b = $('boatBar'), key; if(!busy) L.push(['town', '🏘️ Town']); if(!busy && S.kind === 'time' && window.Times) L.unshift(['time', Times.set() ? '⏰ Going to: ' + Times.ERAS[Times.set()].ic : '⏰ Set the time']); key = 'hwy' + L.map(function(w){ return w[1]; }).join(); b.hidden = false; if(b.dataset.key === key) return; b.dataset.key = key; b.innerHTML = '';
  L.forEach(function(w){ var c = el('button', '', w[1]); c.className = 'chip'; c.type = 'button'; c.onclick = function(ev){ ev.stopPropagation(); if(!S) return; Audio_.blip(700); if(w[0] === 'stop') stop(); else if(w[0] === 'menu') menu(); else if(w[0] === 'time') Times.panel('hwy'); else if(w[0] === 'view'){ S.view = 1 - S.view; S.cam = null; data().view = S.view; keep(); } else close(); }; b.appendChild(c); });
}

/* ============================ FRIENDS ON THE OTHER IPAD ============================ */
function here(){ if(!API.on || !S) return 0; return [R.ids.indexOf(S.P), Math.round(S.s), Math.round(S.lat), Math.round(S.v), KINDS.indexOf(S.kind), S.col]; }
function ok(q){ return Array.isArray(q) && q.length === 6 && q.slice(0, 5).every(function(v){ return typeof v === 'number' && isFinite(v); }) && R.ids[q[0]] && KINDS[q[4]] && typeof q[5] === 'string' && /^#[0-9a-f]{6}$/i.test(q[5]) ? q : null; }
function pal(dt){
  if(Net.st !== 'on'){ pals = {}; return; } var seen = {}; peerList().forEach(function(p){ var q = ok(p.s.hw), o, key, r, e; if(!q) return; seen[p.role] = 1; o = pals[p.role]; if(!o){ toast('🛣️ ' + tagName(p.s) + ' is on the highway too!'); o = pals[p.role] = {s:q[1], lat:q[2], P:R.ids[q[0]]}; } if(o.P !== R.ids[q[0]]){ o.P = R.ids[q[0]]; o.s = q[1]; o.lat = q[2]; } key = q.join(); if(key !== o.key){ o.key = key; o.ts = q[1]; o.age = 0; } o.age += dt; r = R[o.P]; e = o.ts + Math.min(.5, o.age)*q[3] - o.s; if(r.closed) e = mod(e + r.L/2, r.L) - r.L/2; o.s += Math.abs(e) > 600 ? e : e*Math.min(1, dt*7); if(r.closed) o.s = mod(o.s, r.L); o.lat += (q[2] - o.lat)*Math.min(1, dt*7); o.v = q[3]; o.kind = KINDS[q[4]]; o.col = q[5]; o.f = p.s; }); Object.keys(pals).forEach(function(k){ if(!seen[k]) delete pals[k]; });
}

/* ============================ THE PICTURE ============================ */
function draw(g, t_){
  if(!S) return; var s = S, r = R[s.P], white = Life.white(), dk = Life.dark(), C = [], Th = [], Bl = [], tall = VH > VW, low = innerHeight < 480, vv = clamp(s.v/385, 0, 1), me = at(r, s.s, s.lat), w = white ? 1 : 0, far = LOW ? 1500 : 3000, i; s.drawn = 1;
  function car(P, q, lat, k, col, o){ o = o || {}; var p = at(R[P], q, lat), a = p.a + (o.dir < 0 ? Math.PI : 0) + (o.yaw || 0); if(!o.me && Math.hypot(p.x - me.x, p.y - me.y) > far) return p; C.push({x:p.x, y:p.y, h:p.z + .6, a:a, p:Math.atan(p.g)*(o.dir < 0 ? -1 : 1), r:o.roll || 0, kind:k, col:col, brake:o.brake, me:o.me}); Bl.push([p.x, p.y, k === 'semi' ? 44 : 30, p.z + 1.6]); return p; }
  s.bots.forEach(function(b){ car(b.P, b.s, b.lat, b.k, b.c, {dir:b.dir}); }); Object.keys(pals).forEach(function(k){ var o = pals[k]; if(o.kind) o.at = car(o.P, o.s, o.lat, o.kind, o.col); });
  s.yw = (s.yw || 0) + (clamp((s.lv || 0)/Math.max(90, s.v), -.3, .3) - (s.yw || 0))*.2; if(!s.view) car(s.P, s.s, s.lat, s.kind, s.col, {me:1, yaw:s.yw, roll:-s.yw*.25, brake:s.brake});
  var cm = s.cam || (s.cam = {a:me.a, z:me.z}); cm.a = wrapA(cm.a + wrapA(me.a - cm.a)*.14); cm.z += (me.z - cm.z)*.25; var bk = s.view ? 4 : (tall ? 150 : 124) + vv*14, up = s.view ? 21 : tall ? 74 : 60, ca = s.view ? me.a + s.yw : cm.a, cx = me.x - Math.cos(ca)*bk, cy = me.y - Math.sin(ca)*bk, sea = coast() && !s.view ? .1 : 0;
  var cam = {x:cx, y:cy, h:(s.view ? me.z : cm.z) + up, a:ca + sea, p:s.view ? Math.atan(me.g)*.7 - .04 : low ? -.16 : -.23, r:0, tan:(tall ? .74 : .52) + vv*.06}; s.fov = (s.fov || cam.tan) + (cam.tan - (s.fov || cam.tan))*.1; cam.tan = s.fov;
  function sees(x, y, m){ var dx = x - cx, dy = y - cy; return dx*dx + dy*dy < (far + m)*(far + m) && dx*Math.cos(cam.a) + dy*Math.sin(cam.a) > -m; }
  parts().forEach(function(p){ if(sees(p.x, p.y, p.r)) Th.push({k:p.k + w, x:0, y:0, h:0, a:0}); });
  EX.forEach(function(e){ gant(e).forEach(function(q){ if(sees(q.x, q.y, 100)) Th.push({k:'hwy:sign', x:q.x, y:q.y, h:q.z, a:q.a, c:e.sea ? '#2f6fb8' : '#1f7a45'}); }); });
  if(s.P === 'o' || Math.abs(me.y - 2100) < 900) SEE.forEach(function(q, n){ var p = at(R.o, q.s, q.id === 'light' ? 135 : q.id === 'arch' ? 210 : q.id === 'seal' ? 190 : 330); if(!sees(p.x, p.y, 200)) return; var h = -14, a = p.a; if(q.id === 'whale'){ h += Math.sin(t_*.7)*9 - 8; a += t_*.05; } if(q.id === 'sail'){ h += Math.sin(t_*1.3); a += .5; } if(q.id === 'light') h = -14; Th.push({k:'hwy:' + q.id, x:p.x, y:p.y, h:h, a:a, s:1}); });
  var dy_ = white ? ['#dfeaf2', '#8fbce0'] : ['#d3ecf8', '#58aee8'], ni = ['#33447a', '#0a1030']; if(coast() && dk > .1 && dk < .8) dy_ = ['#ffc38a', '#7f8fd0'];
  C = C.filter(function(c){ return c.me || (c.x - cx)*Math.cos(ca) + (c.y - cy)*Math.sin(ca) > (c.kind === 'semi' ? 130 : s.view ? 34 : 74); });
  s.three = !!(window.Town3D && Town3D.era && Town3D.era(t_, {ground:'hwy:land' + w, sky:[H.mixc(dy_[0], ni[0], dk), H.mixc(dy_[1], ni[1], dk)], cam:cam, things:Th, people:[], cars:C, blobs:Bl, goal:null, fog:LOW ? 1300 : 2500, dk:dk*.55}));
  function spot(x, y, h){ if(s.three) return Town3D.airProj(x, y, h); return {x:(x - me.x)*.5 + VW/2, y:(y - me.y)*.5 + VH*.55, k:.5}; } if(!s.three) flat(g, me, C, dk, white);
  if(white){ g.fillStyle = 'rgba(255,255,255,.7)'; for(i=0; i<(LOW ? 12 : 30); i++){ var z = 1 + (t_*(.4 + vv) + i*.37) % 1*2.2, an = i*2.4; g.beginPath(); g.arc(VW/2 + Math.cos(an)*z*z*VW*.09, VH*.4 + Math.sin(an)*z*z*VH*.11, z*.8, 0, 7); g.fill(); } }
  hud(g, t_, spot, me, low, tall); if(s.flash > 0){ g.fillStyle = 'rgba(255,255,255,' + (s.flash*.8).toFixed(2) + ')'; g.fillRect(0, 0, VW, VH); }
}
/* the two green signs before an exit */
function gant(e){ return e.gs || (e.gs = [1750, 650].map(function(d, i){ var p = at(roads().m, e.gore - d, 0); p.i = i; p.s = mod(e.gore - d, R.m.L); var c = at(R.m, p.s, 40); p.cx = c.x; p.cy = c.y; return p; })); }
function hud(g, t_, spot, me, low, tall){
  var s = S, y = low ? 60 : tall ? 142 : 66, tx = tall ? (VW - 116)/2 : VW/2, z = low ? 17 : 22, w, q, i, top_ = '', main = s.P === 'm'; g.textAlign = 'center';
  EX.forEach(function(e){ gant(e).forEach(function(p){ var d = main ? mod(p.s - s.s, R.m.L) : s.P.charAt(0) === 'n' ? mod(p.s - s.ms, R.m.L) : 1e9; if(d > 1500 || d < 8) return; q = spot(p.cx, p.cy, p.z + 112); if(!q || (s.three ? 15*q.k < 5 : d > 700)) return; var f = s.three ? clamp(15*q.k, 5, 90) : 13, mw = f*8; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.font = '800 ' + f.toFixed(1) + 'px Nunito, sans-serif'; if(!s.three){ H.pill(g, q.x - 70, q.y - 22, 140, 44, e.sea ? '#2f6fb8' : '#1f7a45'); g.fillStyle = '#fff'; } g.fillText('EXIT ' + e.no + (p.i ? '  ↗' : ''), q.x, q.y - f*.68, mw); g.fillText(e.ic + ' ' + e.n, q.x, q.y + f*.62, mw); g.textBaseline = 'alphabetic'; }); });
  Object.keys(pals).forEach(function(k){ var o = pals[k]; if(!o.at || !o.f || Math.hypot(o.at.x - me.x, o.at.y - me.y) > 1800) return; q = spot(o.at.x, o.at.y, o.at.z + 40); if(q) drawFriendTag(g, q.x, q.y, o.f); });
  var zn = main ? zone() : null, nx = null; if(main) EX.forEach(function(e, k){ var d = mod(e.gore - s.s, R.m.L); if(!nx || d < nx.d) nx = {e:e, d:d, k:k}; });
  if(s.les) top_ = '🎓 ' + (Math.min(4, s.les.i + 1)) + '/4  ' + (STEPS[s.les.i] || ['Slow down now'])[0]; else if(s.ct) top_ = '🚌 Count the yellow buses' + (easy() ? '  ' + s.ct.n : ''); else if(s.goal) top_ = s.goal.ic + ' ' + s.goal.n + (easy() ? '  → Exit ' + EX[s.goal.k].no : ''); else if(s.P === 'o') top_ = '🌊 Ocean Drive  📸 ' + SEE.filter(function(p){ return data().pic[p.id]; }).length + '/5'; else if(nx) top_ = 'Next: Exit ' + nx.e.no + '  ' + nx.e.ic + ' ' + nx.e.n;
  if(top_){ g.font = '700 ' + z + 'px Comfortaa, sans-serif'; while(g.measureText(top_).width > VW - (tall ? 165 : 330) && z > 11){ z--; g.font = '700 ' + z + 'px Comfortaa, sans-serif'; } w = g.measureText(top_).width + 34; H.pill(g, tx - w/2, y, w, z + 17); g.fillStyle = '#fff'; g.fillText(top_, tx, y + z + 3); }
  // move over: which way?
  var arrow = 0; if(zn && zn.out && s.lat < 64 && (s.goal && s.goal.k === zn.k || s.les && s.les.i === 3)) arrow = 1; if(main && zn && !zn.out && s.lat > 58) arrow = -1; if(arrow){ var ax = VW/2 + arrow*Math.min(VW*.3, 260), ay = VH*.5, p = 1 + Math.sin(t_*7)*.12; g.fillStyle = 'rgba(3,24,43,.7)'; g.beginPath(); g.arc(ax, ay, 38*p, 0, 7); g.fill(); g.fillStyle = '#ffd479'; g.beginPath(); g.moveTo(ax + arrow*22*p, ay); g.lineTo(ax - arrow*12*p, ay - 20*p); g.lineTo(ax - arrow*12*p, ay + 20*p); g.fill(); }
  // speed, and the speed limit
  var lim = main || s.P.charAt(0) === 'n' && s.s > R[s.P].L*.6 ? 70 : s.P === 'o' ? s.s < 700 || s.s > R.o.L - 700 ? 45 : 35 : 30, sx = VW < 700 ? 92 : VW/2, sy = VH - (low ? 16 : 26), mph = Math.round(s.v/MPH); H.pill(g, sx - 74, sy - 52, 148, 62); g.fillStyle = '#fff'; g.font = '700 32px Comfortaa, sans-serif'; g.fillText(mph, sx - 18, sy - 19); g.font = '700 14px Nunito, sans-serif'; g.fillStyle = '#a9d3e6'; g.fillText('mph', sx + 40, sy - 20); H.pill(g, sx - 60, sy - 8, 120, 8, 'rgba(255,255,255,.2)'); H.pill(g, sx - 60, sy - 8, Math.max(8, 120*clamp(mph/70, 0, 1)), 8, s.slow ? '#ffd23f' : '#6ee6a0');
  var lx = VW < 700 ? sx - 74 : sx + 82, ly = VW < 700 ? sy - 126 : sy - 56; g.fillStyle = '#fff'; g.strokeStyle = '#1c2430'; g.lineWidth = 2; roundRect(g, lx, ly, 48, 66, 6); g.fill(); g.stroke(); g.fillStyle = '#1c2430'; g.font = '800 10px Nunito, sans-serif'; g.fillText('SPEED', lx + 24, ly + 15); g.fillText('LIMIT', lx + 24, ly + 26); g.font = '800 27px Nunito, sans-serif'; g.fillText(lim, lx + 24, ly + 53);
  if(main && s.kind === 'time' && window.Times && !s.goal && !s.les && !s.ct) Times.gauge(g, s.v/MPH, easy() ? 45 : 50, VH*(tall ? .47 : .3));
  // the little map
  var m = low ? 84 : tall ? 100 : 122, mx = VW - m - 16, my = low ? 60 : tall ? 122 : 70, sc = m/8400, X = function(x){ return mx + m/2 + x*sc; }, Y = function(v){ return my + 26 + (v + 1500)*sc + m*.12; }; g.lineJoin = 'round'; [['rgba(3,24,43,.78)', 8], ['#ffffff', 3.4]].forEach(function(l){ [R.o, R.m].forEach(function(r, n){ g.strokeStyle = l[1] < 5 && !n ? '#7fd0ff' : l[0]; g.lineWidth = l[1]; g.beginPath(); for(i=0; i<r.n; i+=3){ if(i) g.lineTo(X(r.P[i].x), Y(r.P[i].y)); else g.moveTo(X(r.P[i].x), Y(r.P[i].y)); } if(n) g.closePath(); g.stroke(); }); });
  g.textBaseline = 'middle'; EX.forEach(function(e, k){ var p = at(R.m, e.gore, 520), on = s.goal && (easy() || s.goal.miss) && s.goal.k === k; g.fillStyle = on ? '#ffd23f' : e.sea ? '#2f6fb8' : '#1f7a45'; g.beginPath(); g.arc(X(p.x), Y(p.y), on ? 9 : 7.5, 0, 7); g.fill(); g.fillStyle = on ? '#17324a' : '#fff'; g.font = '800 11px Nunito, sans-serif'; g.fillText(e.no, X(p.x), Y(p.y) + .5); }); g.textBaseline = 'alphabetic';
  function dot(x, y, r, c){ g.fillStyle = c; g.strokeStyle = '#03182b'; g.lineWidth = 1.5; g.beginPath(); g.arc(X(x), Y(y), r, 0, 7); g.fill(); g.stroke(); } Object.keys(pals).forEach(function(k){ if(pals[k].at) dot(pals[k].at.x, pals[k].at.y, 4.5, '#ff7ab0'); }); dot(me.x, me.y, 5.5, '#ffd23f');
  if(s.sayT > 0 && !overlay) H.words(g, s.say, tall ? 250 : y + (top_ ? z + 27 : 0), low, tall ? VW - (Net.st === 'on' ? 150 : 40) : VW - 2*(m + 40)); if(s.pop){ g.globalAlpha = clamp((1.9 - s.pop.k)*2, 0, 1); shadowText(g, s.pop.t, VW/2, VH*.42 - s.pop.k*20, low || tall ? 23 : 34, s.pop.c); g.globalAlpha = 1; }
}
/* from above, for an iPad without 3D */
function flat(g, me, C, dk, white){
  var z = .5, X = function(x){ return (x - me.x)*z + VW/2; }, Y = function(y){ return (y - me.y)*z + VH*.55; }; g.fillStyle = H.mixc(white ? '#eef4f8' : '#8cc474', white ? '#4a5a86' : '#33506a', dk); g.fillRect(0, 0, VW, VH); g.fillStyle = H.mixc('#5fb8dc', '#1d3f6a', dk); g.fillRect(0, Y(2560), VW, Math.max(0, VH - Y(2560))); g.lineJoin = 'round'; g.lineCap = 'butt';
  function path(r, lat, w, c, dash){ g.strokeStyle = c; g.lineWidth = w*z; g.setLineDash(dash ? [30*z, 30*z] : []); g.beginPath(); var on = 0; for(var i=0; i<=r.n - (r.closed ? 0 : 1); i++){ var p = r.P[i % r.n], x = X(p.x - Math.sin(p.a)*lat), y = Y(p.y + Math.cos(p.a)*lat); if(x < -400 || x > VW + 400 || y < -400 || y > VH + 400){ on = 0; continue; } if(on) g.lineTo(x, y); else g.moveTo(x, y); on = 1; } g.stroke(); g.setLineDash([]); }
  g.fillStyle = H.mixc(white ? '#eef4f8' : '#8cc474', '#33506a', dk); g.beginPath(); for(var i=R.o.c0 - 4; i<=R.o.c1 + 4; i++){ var p = at(R.o, i*R.o.D, 60); g[i === R.o.c0 - 4 ? 'moveTo' : 'lineTo'](X(p.x), Y(p.y)); } g.fill();
  R.ids.forEach(function(k){ if(k !== 'm') { path(R[k], k === 'o' ? -8 : 0, k === 'o' ? 74 : 56, '#ffffff'); path(R[k], k === 'o' ? -8 : 0, k === 'o' ? 68 : 50, '#6b737b'); } }); path(R.m, -178, 174, '#6b737b'); path(R.m, 11, 194, '#6b737b'); path(R.m, -89, 6, '#d9c9a0'); [-34, 0, 34, 68].forEach(function(l){ path(R.m, l, 3, '#ffffff', 1); }); path(R.o, -17, 3, '#ffcf33', 1); if(me.z > 60) path(R.o, 0, 50, '#6b737b');
  g.textAlign = 'center'; SEE.forEach(function(q){ var p = at(R.o, q.s, 200); g.font = '34px serif'; g.fillStyle = '#000'; g.fillText(q.ic, X(p.x), Y(p.y)); });
  C.forEach(function(c){ var l = c.kind === 'semi' ? 64 : c.kind === 'bus' ? 40 : 25; g.save(); g.translate(X(c.x), Y(c.y)); g.rotate(c.a); g.scale(z*1.3, z*1.3); g.fillStyle = c.col; roundRect(g, -l, -11, l*2, 22, 7); g.fill(); g.fillStyle = '#33485a'; roundRect(g, l - 22, -8, 10, 16, 3); g.fill(); g.restore(); });
}

/* ============================ 3D THINGS ============================
   the roads are cut into pieces, so far ones need not be drawn */
var CUT = 24;
function parts(){
  if(built) return built; built = []; function cut(id, r){ for(var i=0; i<r.n - (r.closed ? 0 : 1); i+=CUT){ var p = r.P[Math.min(r.n - 1, i + CUT/2)]; built.push({k:'hwy:p:' + id + ':' + i + ':', x:p.x, y:p.y, r:CUT*STEP/2 + 420}); } } roads(); R.ids.forEach(function(id){ cut(id, R[id]); }); R.d.forEach(function(r, i){ cut('d' + i, r); }); return built;
}
function strip(M, r, i, a, b, c, up, up2, N){ // one piece of a band along the road
  var p = r.P[i], q = r.P[r.closed ? (i + 1) % r.n : Math.min(r.n - 1, i + 1)]; up = up || 0; if(up2 === undefined) up2 = up; function f(o, l, u){ return [o.x - Math.sin(o.a)*l, typeof u === 'string' ? +u : o.z + u, o.y + Math.cos(o.a)*l]; } var n = N ? [-Math.sin(p.a)*N, 0, Math.cos(p.a)*N] : [0, 1, 0]; M.quad(f(p, a, up), f(p, b, up2), f(q, b, up2), f(q, a, up), n, M.col(c));
}
function pillar(M, x, y, z, c){ M.soft = 0; M.cone(x, -4, z - 26, y, 13, 11, c, LOW ? 6 : 8, 0); M.cone(x, z - 26, z - 8, y, 11, 24, c, LOW ? 6 : 8, 0); }
function piece(M, id, i0, w){
  var r = id.charAt(0) === 'd' ? R.d[+id.slice(1)] : R[id], end = Math.min(i0 + CUT, r.closed ? r.n : r.n - 1), i, A1 = '#868d93', A2 = '#7f868c', WL = '#cdb98f', WL2 = '#bda87c', s; M.soft = 0;
  for(i=i0; i<end; i++){ s = (i + .5)*r.D; var c = i % 2 ? A1 : A2, z = r.P[i].z;
    if(id === 'm'){ var br = EX.some(function(e){ return e.x && Math.abs(s - e.x) < 105; }), ez = EX.some(function(e){ var L = e.sea ? [1200, 1000] : [900, 800]; return s > e.gore - L[0] && s < e.gore || s > e.join && s < e.join + L[1]; }), gap = EX.some(function(e){ return s > e.gore - 60 && s < e.gore + 420 || s > e.join - 420 && s < e.join + 60; });
      strip(M, r, i, -264, 108, c); strip(M, r, i, -71, -68, '#ffcf33', .5); strip(M, r, i, -110, -107, '#ffcf33', .5); strip(M, r, i, -248, -245, '#f4f6f8', .5); if(i % 2) [-34, 0, 34, -144, -178, -212].forEach(function(l){ strip(M, r, i, l - 1.4, l + 1.4, '#f4f6f8', .5); }); if(!ez || i % 2) strip(M, r, i, 66.5, 69.5, '#f4f6f8', .5); if(ez) strip(M, r, i, 102, 105, '#f4f6f8', .5);
      strip(M, r, i, -86, -86, '#d8d2c2', 0, 13, 1); strip(M, r, i, -92, -92, '#d8d2c2', 0, 13, -1); strip(M, r, i, -92, -86, '#e6e0d0', 13); if(z > 4 || !gap){ strip(M, r, i, -262, -262, '#d8d2c2', 0, 11, 1); strip(M, r, i, -264, -262, '#e6e0d0', 11); if(!gap){ strip(M, r, i, 106, 106, '#d8d2c2', 0, 11, -1); strip(M, r, i, 106, 108, '#e6e0d0', 11); } }
      if(br){ strip(M, r, i, -264, 108, '#59626a', -10); [[-264, -1], [108, 1]].forEach(function(l){ strip(M, r, i, l[0], l[0], i % 2 ? WL : WL2, -12, 11, l[1]); }); } else [[-264, -1], [108, 1]].forEach(function(l){ strip(M, r, i, l[0], l[0], i % 4 < 2 ? WL : WL2, '-4', gap && l[1] > 0 ? 0 : 11, l[1]); });
    } else {
      var fly = id === 'o' || id.charAt(0) === 'd', sea = id === 'o' && i >= r.c0 && i < r.c1, wide = id === 'o' ? 30*Math.min(smooth((i - r.c0 + 10)/8), smooth((r.c1 + 10 - i)/8)) : 0, lf = -26 - wide, col = id.charAt(0) === 'd' ? (id === 'd0' ? '#9aa1a7' : '#a5a093') : c;
      strip(M, r, i, lf, 26, col, .3); strip(M, r, i, 21, 23, '#f4f6f8', .8); strip(M, r, i, lf + 3, lf + 5, wide > 5 ? '#f4f6f8' : '#ffcf33', .8); if(wide > 20){ strip(M, r, i, -18.4, -16.8, '#ffcf33', .8); strip(M, r, i, -15.8, -14.2, '#ffcf33', .8); }
      if(sea){ // the coast: a low stone wall, grass, then the cliff
        strip(M, r, i, 28, 28, '#b9a88a', -2, 7, -1); strip(M, r, i, 33, 33, '#b9a88a', -2, 7, 1); strip(M, r, i, 28, 33, '#d8c9a8', 7); strip(M, r, i, 24, 52, w ? '#f2f6f9' : i % 2 ? '#8fbf62' : '#86b65a', -1.5, -3); strip(M, r, i, 52, 70, '#c9a878', -3, '20', 1); strip(M, r, i, 70, 96, i % 2 ? '#b08f62' : '#a68558', '20', '-6', 1); strip(M, r, i, 96, 150, '#ecd9a6', '-6', '-15'); strip(M, r, i, -200, lf, w ? '#f2f6f9' : i % 2 ? '#8fbf62' : '#86b65a', 2, -1.5); continue; }
      if(z > 7 && fly){ [[lf, -1], [26, 1]].forEach(function(l){ strip(M, r, i, l[0], l[0], '#d8cba6', -9, 9, l[1]); strip(M, r, i, l[0] - 3*l[1], l[0] - 3*l[1], '#e6dcc0', 0, 9, -l[1]); }); strip(M, r, i, lf, 26, '#6b7076', -9); if(i % 5 === 2 && z > 30){ var p = r.P[i], ok_ = clear(p.x, p.y, 16, r, i); if(ok_) pillar(M, p.x, p.y, z, id.charAt(0) === 'd' ? '#cf9f7a' : '#d8cba6'); } }
      else [[lf, -1], [26, 1]].forEach(function(l){ strip(M, r, i, l[0], l[0], WL, '-4', .3, l[1]); });
    } }
}
function tree(M, x, z, y, s, w){ M.cone(x, y - 4, y + 14*s, z, 4*s, 3*s, '#6b4a32', 6, 0); if(LOW){ M.cone(x, y + 10*s, y + 48*s, z, 22*s, 0, w ? '#e8f0f4' : '#3f8a4f', 6, 0); return; } M.ball(x, y + 28*s, z, 19*s, w ? '#eef4f8' : ['#4f9a4a', '#5aa653', '#448f52'][Math.round(x) % 3 ? 1 : 0], 7, 5); M.ball(x + 9*s, y + 22*s, z + 6*s, 13*s, '#478f49', 6, 4); }
function inPoly(P, x, y){ var c = false, i, j; for(i=0, j=P.length - 1; i<P.length; j=i++) if((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0])*(y - P[i][1])/(P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; }
function land(M, w){
  var i, j, g1 = w ? '#eaf1f6' : '#8cc26c', g2 = w ? '#e0eaf1' : '#84ba65', G = 700, x, y; M.soft = 0; roads(); for(x=-6300; x<6300; x+=G) for(y=-5600; y<2100; y+=G) M.flat(x, y, G, Math.min(G, 2460 - y), (Math.round(x/G) + Math.round(y/G)) % 2 ? g1 : g2, -4); M.flat(-6300, 2100, 12600, 370, g1, -4.4); M.flat(-6300, 2460, 12600, 110, w ? '#f4efe2' : '#ecd9a6', -6); M.flat(-7500, 2560, 15000, 5600, '#4fa9d2', -16); for(i=0; i<26; i++) M.flat(-3600 + (i*877) % 7200, 2700 + (i*613) % 3200, 190, 7, '#bfe6f5', -15.4);
  // the hills inside Ocean Drive
  var P = R.o.P.slice(R.o.c0 - 8, R.o.c1 + 9), poly = P.map(function(p){ return [p.x, p.y]; }), q = LOW ? 150 : 100, V = {}; function ht(x, y){ var k = x + ',' + y, b = 1e9, z = 0; if(V[k]) return V[k]; P.forEach(function(p){ var d = Math.hypot(p.x - x, p.y - y); if(d < b){ b = d; z = p.z; } }); var in_ = inPoly(poly, x, y), h = (Math.min(z, 60) - 5 + smooth((b - 120)/620)*(120 + 50*Math.sin(x*.004)*Math.cos(y*.005))); return V[k] = {i:in_ && b > 70, z:lerp(-17, h, smooth((y - 2700)/420)), b:b}; }
  for(x=-2000; x<2000; x+=q) for(y=2700; y<5000; y+=q){ var a = ht(x, y), b = ht(x + q, y), c = ht(x + q, y + q), d = ht(x, y + q); if(!(a.i && b.i && c.i && d.i)) continue; M.quad([x, a.z, y], [x + q, b.z, y], [x + q, c.z, y + q], [x, d.z, y + q], [(a.z - b.z)/q*1.4, 1, (a.z - d.z)/q*1.4], M.col(w ? '#eef4f8' : (Math.round(x/q) + Math.round(y/q)) % 2 ? '#8fbf62' : '#86b65a')); if((x*7 + y*3)/q % 5 === 0 && a.b > 190) tree(M, x + 30, y + 20, a.z, 1.1 + (x + y)/q % 3*.2, w); }
  // downtown
  var TW = [[0, -420, 150, 620, '#7fa9c9'], [-230, -300, 130, 470, '#c9b79a'], [210, -260, 140, 540, '#5f8fb5'], [-90, -120, 120, 380, '#d9d2c2'], [420, -420, 130, 420, '#9fb7c4'], [-440, -440, 140, 520, '#6f9f9a'], [330, -40, 120, 330, '#cf9f7a'], [-340, 0, 130, 360, '#a9bccb'], [90, 90, 120, 420, '#7f93b5'], [-150, 190, 110, 290, '#d8c39a'], [560, -190, 110, 300, '#b5c2a5'], [-590, -170, 110, 330, '#c2a5a5'], [250, 260, 110, 250, '#9fc0c9'], [-420, 260, 110, 240, '#d9d2c2'], [640, 90, 100, 210, '#c9b79a'], [-690, 110, 100, 220, '#8fa9b9']];
  TW.forEach(function(t, n){ var r = t[2]/2, k = n % 4; M.box(t[0] - r, t[0] + r, -4, t[3], t[1] - r, t[1] + r, t[4]); if(k === 0){ M.pyramid(t[0] - r, t[0] + r, t[3], 90, t[1] - r, t[1] + r, t[4]); } else if(k === 1) M.box(t[0] - r*.6, t[0] + r*.6, t[3], t[3] + 50, t[1] - r*.6, t[1] + r*.6, t[4]); else if(k === 2) M.stick([t[0], t[3], t[1]], [t[0], t[3] + 90, t[1]], 3, '#e8ecef'); M.em = 2; for(j=30; j<t[3] - 20; j+=LOW ? 90 : 46) [-1, 1].forEach(function(e){ var o = r + .8; M.quad([t[0] - r*.86, j, t[1] + e*o], [t[0] + r*.86, j, t[1] + e*o], [t[0] + r*.86, j + (LOW ? 40 : 22), t[1] + e*o], [t[0] - r*.86, j + (LOW ? 40 : 22), t[1] + e*o], [0, 0, e], M.col('#bfe0f2')); M.quad([t[0] + e*o, j, t[1] - r*.86], [t[0] + e*o, j, t[1] + r*.86], [t[0] + e*o, j + (LOW ? 40 : 22), t[1] + r*.86], [t[0] + e*o, j + (LOW ? 40 : 22), t[1] - r*.86], [e, 0, 0], M.col('#bfe0f2')); }); M.em = 0; });
  // the tower with the ball
  [[-14, -8], [14, -8], [0, 14]].forEach(function(o){ M.stick([-720 + o[0], -4, -470 + o[1]], [-720 + o[0], 380, -470 + o[1]], 6, '#d8d2c2'); }); M.ball(-720, 420, -470, 62, '#8fa9c2', LOW ? 10 : 16, LOW ? 7 : 10); M.em = 3; for(i=0; i<(LOW ? 16 : 40); i++){ var f = i*2.4, h = -.9 + i/(LOW ? 16 : 40)*1.8, rr = Math.sqrt(1 - h*h*.98); M.ball(-720 + Math.cos(f)*rr*64, 420 + h*64, -470 + Math.sin(f)*rr*64, 3.4, i % 3 ? '#ffe27a' : '#7fe6ff', 5, 4); } M.em = 0;
  // the streets under the bridges, with shops at the corners
  EX.forEach(function(e, k){ if(!e.x) return; var c = at(R.m, e.x, 0), u = Math.cos(c.a), v = Math.sin(c.a); M.at(c.x, c.y, c.a); M.flat(-38, -900, 76, 1800, '#747b82', -2.6); for(j=-14; j<14; j++) M.flat(-1.5, j*64 + 8, 3, 34, '#ffcf33', -2); M.flat(-520, 305, 1040, 60, '#7c838a', -2.8); for(j=0; j<8; j++) M.flat(-500 + j*130, 334, 60, 2, '#ffffff', -2);
    M.soft = 2; [[-190, 470, '#ff8a5c'], [120, 460, '#5fc6c0'], [-180, -440, '#ffd23f'], [130, -430, '#9d8cff']].forEach(function(b, n){ M.box(b[0], b[0] + 110, -4, 44, b[1], b[1] + 80, '#fff7e8'); M.box(b[0] - 5, b[0] + 115, 44, 56, b[1] - 5, b[1] + 85, w ? '#ffffff' : b[2]); M.em = 2; M.box(b[0] + 12, b[0] + 98, 10, 30, b[1] + (n < 2 ? -1 : 80), b[1] + (n < 2 ? 0 : 81), '#a9d8f2'); M.em = 0; M.stick([b[0] - 20, -4, b[1] + 40], [b[0] - 20, 110, b[1] + 40], 3, '#8d98a2'); M.ball(b[0] - 20, 118, b[1] + 40, 15, b[2], 10, 7, 0, 1, 15, 6); }); M.soft = 0;
    // the traffic light at the end of the ramp
    M.stick([52, -4, 372], [52, 84, 372], 2.4, '#3a4450'); M.stick([52, 82, 372], [52, 82, 326], 2, '#3a4450'); M.box(49, 55, 58, 84, 322, 332, '#23272d'); M.em = 1; [['#ff3b30', 79], ['#ffcf33', 71], ['#38d06a', 63]].forEach(function(q){ M.ball(48.6, q[1], 327, 3, q[0], 7, 5); }); M.em = 0; M.off(); });
  // houses and trees
  var n = 0, HC = ['#ffc7ae', '#c4e8c6', '#cdb7e8', '#ffe1a0', '#a9d4ee', '#f7b8cc']; for(i=0; i<700 && n<(LOW ? 90 : 250); i++){ x = -5600 + (i*1973.3) % 11200; y = -4600 + (i*1377.7 + i*i*7.1) % 6900; if(Math.hypot(x + 20, (y + 120)*1.2) < 1000 || !clear(x, y, 100)) continue; n++; if(i % 5 === 0 && Math.abs(x) < 3500 && Math.abs(y) < 1900 && clear(x, y, 100)){ M.box(x - 34, x + 34, -4, 36, y - 26, y + 26, HC[i % 6]); M.gable(x - 34, x + 34, 36, 26, y - 26, y + 26, w ? '#ffffff' : ['#8a4b3a', '#4a5a72', '#7a5230'][i % 3], HC[i % 6], 5); } else tree(M, x, y, -4, 1.5 + (i % 5)*.3, w); }
}
function mesh(M, k){
  var i, j, q = k.split(':'); if(k.indexOf('hwy:land') === 0) return land(M, k.slice(-1) === '1'); if(q[1] === 'p') return piece(M, q[2], +q[3], q[4] === '1');
  M.soft = 0; if(k === 'hwy:sign'){ M.stick([0, -4, 122], [0, 140, 122], 4, '#8d98a2'); M.stick([0, 138, 122], [0, 138, -34], 3, '#8d98a2'); M.stick([0, 124, 122], [0, 124, -34], 2.4, '#8d98a2'); M.box(-5, -2, 86, 138, -30, 110, '#ffffff'); M.box(-6, -5, 89, 135, -27, 107, {s:0}); }
  else if(k === 'hwy:light'){ M.ball(0, 0, 0, 74, '#8f7a5c', 10, 6, 0, .6, 40); M.ball(34, 4, 30, 40, '#7f6c52', 8, 5, 0, .7, 30); for(i=0; i<6; i++) M.cone(0, 34 + i*24, 58 + i*24, 0, 22 - i*2, 20 - i*2, i % 2 ? '#e8334a' : '#ffffff', LOW ? 9 : 16, 0); M.cone(0, 178, 184, 0, 17, 17, '#3a4450', 12, 1); M.em = 1; M.cone(0, 184, 202, 0, 9, 9, '#fff2a8', 10, 1); M.em = 0; M.cone(0, 202, 218, 0, 14, 0, '#e8334a', 12, 0); }
  else if(k === 'hwy:whale'){ M.hull([[-64, -6, 4, 4], [-44, -10, 12, 14], [-8, -14, 24, 26], [30, -14, 25, 26], [52, -10, 18, 18], [62, -4, 10, 8]], '#4f6f96'); M.tri([-60, 2, 0], [-92, 18, -30], [-80, 8, 0], [0, 1, 0], M.col('#44618a')); M.tri([-60, 2, 0], [-92, 18, 30], [-80, 8, 0], [0, 1, 0], M.col('#44618a')); [-1, 1].forEach(function(z){ M.ball(46, 8, z*17, 2.4, '#ffffff', 7, 5); M.ball(47.4, 8, z*18.4, 1.4, '#1d232b', 6, 4); }); for(i=0; i<7; i++) M.stick([26, 24, 0], [26 + Math.cos(i*.9)*22, 66 + (i % 3)*8, Math.sin(i*.9)*22], 1.4, '#e6f7ff'); }
  else if(k === 'hwy:seal'){ M.ball(0, 0, 0, 58, '#8f8374', 9, 6, 0, .6, 22, 42); M.ball(60, -2, 26, 34, '#83786a', 8, 5, 0, .6, 18); [[-20, 19, -8, 0], [18, 20, 10, 1], [58, 14, 24, 0]].forEach(function(p){ M.hull([[p[0] - 22, p[1] - 2, p[1] + 4, 3], [p[0] - 6, p[1] - 2, p[1] + 11, 7], [p[0] + 10, p[1], p[1] + 14, 6.5], [p[0] + 17, p[1] + 8, p[1] + 18, 4]].map(function(h){ return h; }), p[3] ? '#6f6a72' : '#85797a'); M.ball(p[0] + 17, p[1] + 17, 0, 6, p[3] ? '#6f6a72' : '#85797a', 9, 6); M.ball(p[0] + 22.6, p[1] + 17, 0, 1.6, '#1d232b', 6, 4); }); }
  else if(k === 'hwy:sail'){ M.hull([[-34, 0, 13, 7], [-10, -3, 14, 12], [16, -3, 14, 10], [36, 4, 16, 2]], '#ffffff'); M.stick([4, 12, 0], [4, 96, 0], 1.4, '#7a5230'); [-.6, .6].forEach(function(z){ M.tri([1, 20, z], [1, 94, z], [-34, 20, z], [0, .3, z*1.6], M.col('#ff7a5c')); M.tri([7, 18, z], [7, 86, z], [34, 18, z], [0, .3, z*1.6], M.col('#fff7e0')); }); }
  else if(k === 'hwy:arch'){ var P = []; for(i=0; i<=12; i++){ var a = i/12*Math.PI; P.push([Math.cos(a)*74, Math.sin(a)*86]); } for(i=0; i<12; i++){ M.stick([P[i][0], P[i][1] - 6, (i % 3)*4], [P[i + 1][0], P[i + 1][1] - 6, (i % 3)*4], i < 3 || i > 8 ? 27 : 20, i % 2 ? '#a58a66' : '#b59a74'); } M.ball(130, 0, 20, 30, '#a58a66', 8, 5, 0, .6, 46); M.ball(-120, -4, -14, 26, '#b59a74', 8, 5, 0, .6, 30); }
  else if(k === 'hwy:post'){ M.stick([0, 0, 0], [0, 74, 0], 2, '#8d98a2'); M.box(-30, 30, 44, 76, -1.6, 1.6, '#ffffff'); M.box(-28.5, 28.5, 45.5, 74.5, -2.2, 2.2, '#1f7a45'); }
}
/* a big truck, facing x */
function truck(M, B){
  M.box(-66, 14, 12, 46, -13, 13, '#f4f6f8'); M.box(-66, 14, 24, 29, -13.4, 13.4, B); M.box(18, 34, 6, 40, -12, 12, B); M.box(34, 44, 6, 24, -11, 11, B); M.box(27, 34.6, 26, 37, -11, 11, '#9fd4ee'); M.box(-60, 40, 7, 11, -6, 6, '#3a4450'); [-1, 1].forEach(function(z){ M.stick([17, 10, z*11], [17, 52, z*11], 1.2, '#dfe6ea'); [-56, -44, 6, 36].forEach(function(x){ M.wheel(x, 5.6, z*11, 5.6, 2.4, '#23272d'); }); M.em = 1; M.ball(44, 13, z*8, 2, '#fff6c8', 7, 5); M.box(-67, -66, 14, 18, z*9 - 2, z*9 + 2, {s:1}); M.em = 0; });
}
/* the green signs in town */
function world(S_, labels){ EX.forEach(function(e){
  if(!e.post) return; var x = e.post[0], y = e.post[1], ew = Math.abs(Math.sin(e.a)) < .5; S_.soft = 0; S_.stick([x, 0, y], [x, 46, y], 1.4, '#8d98a2'); if(ew) S_.box(x - 1.4, x + 1.4, 44, 66, y - 27, y + 27, '#1f7a45'); else S_.box(x - 27, x + 27, 44, 66, y - 1.4, y + 1.4, '#1f7a45');
  (ew ? [0, Math.PI] : [Math.PI/2, -Math.PI/2]).forEach(function(a){ labels.push({x:x - Math.cos(a)*2.6, y:y - Math.sin(a)*2.6, h:55, sign:'HIGHWAY ↗', a:a, m:700, big:1, sz:7.6, ink:'#ffffff'}); }); }); }
function flatTown(g, sx, sy, z){ g.textAlign = 'center'; EX.forEach(function(e){ if(!e.post) return; var x = sx(e.post[0]), y = sy(e.post[1]); if(x < -60 || x > VW + 60 || y < -60 || y > VH + 60) return; H.pill(g, x - 44, y - 13, 88, 26, '#1f7a45'); g.fillStyle = '#fff'; g.font = '800 13px Nunito, sans-serif'; g.fillText('🛣️ Highway', x, y + 5); }); }

API.wake = wake; API.go = go; API.enter = enter; API.close = close; API.tick = tick; API.draw = draw; API.A = A; API.B = B; API.bar = bar; API.mesh = mesh; API.truck = truck; API.here = here; API.chips = chips; API.act = act; API.world = world; API.flat = flatTown; API.EX = EX;
API.info = function(){ return S ? {g:1, k:S.v/MPH/70*.72, bt:S.bt > 0, air:false, idle:false, crowd:S.P === 'o' && coast() ? .8 : 0, near:S.bots.reduce(function(m, b){ if(b.P !== S.P) return m; var r = R[b.P], e = b.s - S.s; if(r.closed) e = mod(e + r.L/2, r.L) - r.L/2; return Math.min(m, Math.hypot(e, b.lat - S.lat)); }, 1e9)} : null; };
API.together = function(){ return !!(S && Object.keys(pals).length); };
API._ = function(){ return {S:S, R:roads(), pals:pals, at:at, goal:goal, find:find, lesson:lesson, count:count, menu:menu, stop:stop, zone:zone, SEE:SEE, data:data, clear:clear, parts:parts}; };
})();
