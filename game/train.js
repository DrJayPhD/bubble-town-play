/* ============================================================
   Bubble Town: the train around the town.

   LINE     one loop outside every road, with three stations
   CLOCK    where both trains are, worked out from the time of day.
            Linked iPads see the same trains without sending anything
   CROSSING lights, a bell and gates on Station Road
   STATION  tickets, waiting and getting on
   RIDE     the views, the questions and getting off
   MODELS   the engine, the cars, the farm, the bridge, the tunnel

   Nobody can be hit: closed gates cannot be passed, and whoever is
   still on the tracks is moved off long before the train comes.
   Saved in save.town.life.rail. Plain Safari 12 JavaScript.
   ============================================================ */
(function(){
"use strict";
if(window.Train) return;
var TAU = Math.PI*2, W = -70, E = 3740, N = -620, S_ = 1700, R = 180, X0 = -290;
var LV = S_ - N - 2*R, LH = E - W - 2*R, AR = Math.PI*R/2, LEN = 2*(LV + LH) + 4*AR, TAIL = 345;
var VMAX = 250, ACC = 75, STAY = 11, CROSS = {x:W, y:800, s:S_ - R - 800};
/* s: where the front of the train stops.  at: where you stand to get on.  stop: where the map takes you */
var ST = [
  {id:'sunset', n:'Sunset Station',  ic:'🌅', s:S_ - R - 860, at:[-118, 985],  stop:[-175, 800], pin:[-125, 940], off:[-150, 1040], face:-Math.PI/2, say:'It is on the west side of town, where the sun goes down.'},
  {id:'meadow', n:'Meadow Station',  ic:'🌼', s:LV + LH + 2*AR + 1090 - N - R, at:[3664, 890], stop:[3640, 900], pin:[3690, 890], off:[3600, 900], face:Math.PI, say:'It is on the east side, in the quiet meadow.'},
  {id:'harbor', n:'Harbor Station',  ic:'⚓', s:2*LV + LH + 3*AR + E - R - 1890, at:[2060, 1664], stop:[2060, 1440], pin:[2060, 1520], off:[2060, 1560], face:-Math.PI/2, say:'It is at the end of the pier, over the sea.'}
];
var NAMES = [{n:'Rosie', c:['#c9302f', '#ffd23f']}, {n:'Blueberry', c:['#2f62b8', '#ffffff']}];
var MAN = {skin:'#e0b08c', hair:'#e8e4dc', style:'short', shirt:'#22345f', pants:'#22345f', hat:'cap', hatC:'#22345f', mustache:1, plain:1}, MV = {name:'Mr. Whistler'};
var API = window.Train = {on:false}, S = null, tk = null, shift = 0, last = null, shut = false, blink = 0, ding = 0, waited = 0, warn = 0, chug = 0, tooted = [0, 0], X0_ = null;

function el(t, c, x){ var e = document.createElement(t); if(c) e.className = c; if(x !== undefined) e.textContent = x; return e; }
function $(x){ return document.getElementById(x); }
function easy(){ return save.mode === 'easy'; }
function lf(){ var L = Life.saved(); if(!L.rail || typeof L.rail !== 'object') L.rail = {}; L.rail.st = L.rail.st || {}; return L.rail; }
function keep(){ try{ persist(); }catch(e){} }
function mod(a, n){ return ((a % n) + n) % n; }
function dist(a, b, c, d){ return Math.hypot(a - c, b - d); }

/* ============================ LINE ============================ */
/* s steps along the loop, starting low on the west side and going north */
function rise(x, y){ var k = clamp((y - 1360)/180, 0, 1); return 16*k*k*(3 - 2*k); }
function at(s){
  s = mod(s, LEN); var x, y, a, k;
  function arc(cx, cy, a0){ var u = s/R; x = cx + Math.cos(a0 + u)*R; y = cy + Math.sin(a0 + u)*R; a = a0 + u + Math.PI/2; }
  if(s < LV){ x = W; y = S_ - R - s; a = -Math.PI/2; } else { s -= LV; if(s < AR) arc(W + R, N + R, Math.PI); else { s -= AR; if(s < LH){ x = W + R + s; y = N; a = 0; } else { s -= LH; if(s < AR) arc(E - R, N + R, -Math.PI/2); else { s -= AR; if(s < LV){ x = E; y = N + R + s; a = Math.PI/2; } else { s -= LV; if(s < AR) arc(E - R, S_ - R, 0); else { s -= AR; if(s < LH){ x = E - R - s; y = S_; a = Math.PI; } else { s -= LH; arc(W + R, S_ - R, Math.PI/2); } } } } } } }
  k = rise(x, y); return {x:x, y:y, a:a, h:k};
}
/* a car sits on two points of the rail, so it turns and climbs like a real one */
function body(s, half){ var f = at(s + half), b = at(s - half); return {x:(f.x + b.x)/2, y:(f.y + b.y)/2, h:(f.h + b.h)/2, a:Math.atan2(f.y - b.y, f.x - b.x), p:Math.atan2(f.h - b.h, half*2)}; }

/* ============================ CLOCK ============================ */
var LEG = ST.map(function(q, i){ var d = mod(ST[(i + 1) % 3].s - q.s, LEN), ta = VMAX/ACC; return {d:d, t:d/VMAX + ta, ta:ta}; }), LOOP = LEG.reduce(function(n, l){ return n + l.t + STAY; }, 0);
function now_(){ return Date.now()/1000 + shift; }
/* how far train i has gone at time T. It only grows. leg: which station it left (or stands at) */
function run(i, T){
  T += i*LOOP/2 - lag[i]; var n = Math.floor(T/LOOP), u = T - n*LOOP, d = ST[0].s, k, l, m; for(k=0; k<3; k++){ l = LEG[k]; if(u < STAY) return {s:n*LEN + d, st:k, leg:k, left:STAY - u, v:0, k:0};
    u -= STAY; if(u < l.t){ m = u < l.ta ? ACC*u*u/2 : u > l.t - l.ta ? l.d - ACC*(l.t - u)*(l.t - u)/2 : ACC*l.ta*l.ta/2 + (u - l.ta)*VMAX; return {s:n*LEN + d + m, st:-1, leg:k, left:l.t - u, v:Math.min(VMAX, ACC*Math.min(u, l.t - u))*rate[i], k:m/l.d}; } u -= l.t; d += l.d; }
  return {s:n*LEN + d, st:0, leg:0, left:STAY, v:0, k:0};
}
/* how late each train is, how fast it goes (1 is normal), and whether it needs a repair */
var lag = [0, 0], rate = [1, 1], broke = [0, 0], calm = 0, pass = 0, gateT = 0;
/* the opposite of at(): how far along the loop a place on the rails is */
function sOf(x, y){
  function arc(cx, cy, a0, s0){ return s0 + clamp(mod(Math.atan2(y - cy, x - cx) - a0, TAU), 0, Math.PI/2)*R; } if(y > S_ - R) return x > E - R ? arc(E - R, S_ - R, 0, 2*LV + LH + 2*AR) : x < W + R ? arc(W + R, S_ - R, Math.PI/2, 2*LV + 2*LH + 3*AR) : 2*LV + LH + 3*AR + E - R - x;
  if(y < N + R) return x < W + R ? arc(W + R, N + R, Math.PI, LV) : x > E - R ? arc(E - R, N + R, 1.5*Math.PI, LV + LH + AR) : LV + AR + x - W - R; return x < (W + E)/2 ? S_ - R - y : LV + LH + 2*AR + y - N - R;
}
/* the driver looks ahead. A car on the rails: whistle and brake. A train is heavy, so it needs a long way to stop */
function brakes(dt, D){
  var car = D.foot ? D.foot.car : D, T = now_(), i, q = car && window.Wild ? Wild._.near(car.x, car.y) : null, l = q ? dist(q[0], q[1], car.x, car.y) : 999, on = l < 30 && Math.abs((car.h || 0) - rise(q[0], q[1])) < 18, s = l < 60 ? sOf(q[0], q[1]) : 0; calm -= dt;
  for(i=0; i<2; i++){
    var r = run(i, T), d = l < 60 ? mod(s - r.s, LEN) : 1e9, want = 1, k = easy() ? .95 : .42; if(on && d < (easy() ? 850 : 640)) want = 0;
    if(broke[i]){ want = 0; broke[i] -= dt; if(broke[i] <= 0){ broke[i] = 0; if(dist(at(r.s).x, at(r.s).y, D.x, D.y) < 900) toast('🚂 The crew fixed ' + NAMES[i].n + '. Off it goes!'); whistle(.05); } }
    if(want === 0 && rate[i] > .9 && !broke[i] && on){ whistle(.09, 1); if(!D.foot) toast('🚂 The train sees you and it is braking. Get off the tracks!'); } else if(on && want === 0 && rate[i] < .05 && !broke[i] && calm <= 0){ calm = 6; whistle(.06); toast('🚂 The train waits for you. Drive off the tracks'); }
    rate[i] += clamp(want - rate[i], -k*dt, .3*dt); if(want === 0 && rate[i] < .02) rate[i] = 0; lag[i] += (1 - rate[i])*dt; if(want && rate[i] >= .999 && lag[i] > 0) lag[i] = Math.max(0, lag[i] - .12*dt);
    if(!on || broke[i] || r.st >= 0 && d > 20 && d < LEN - TAIL) continue; var n = at(s), front = d < 24 || d > LEN - 24, sp = r.v;
    if(front && sp > 30){ if(car === D && window.Trouble) Trouble.train(D, sp, n.a, i); else { car.x -= Math.sin(n.a)*70; car.y += Math.cos(n.a)*70; Audio_.thud(); } if(sp > 90){ broke[i] = 45; rate[i] = Math.min(rate[i], .25); } }
    else if(d > LEN - TAIL && car === D && l < 27){ var nx = l > .5 ? (D.x - q[0])/l : -Math.sin(n.a), ny = l > .5 ? (D.y - q[1])/l : Math.cos(n.a), v = Math.abs(D.v*(Math.cos(D.a)*nx + Math.sin(D.a)*ny)); D.x = q[0] + nx*31; D.y = q[1] + ny*31; D.v *= .4; if(v > 160 && window.Trouble) Trouble.crash(D, v + sp*.4, 'side'); }
  }
}
function broken(D){ for(var i=0; i<2; i++) if(broke[i]){ var p = at(run(i, now_()).s); if(dist(p.x, p.y, D.x, D.y) < 300) return i; } return -1; }
/* seconds until the next train stands at station k, and which train it is */
function next(k){
  var T = now_(), b = null, i, j, off = 0; for(j=0; j<k; j++) off += STAY + LEG[j].t;
  for(i=0; i<2; i++){ var u = mod(T + i*LOOP/2 - lag[i], LOOP), w = mod(off - u, LOOP); if(u >= off && u < off + STAY - 1.5) w = 0; if(!b || w < b.t) b = {t:w, i:i}; } return b;
}
function clockOf(sec){ sec = Math.max(0, Math.ceil(sec)); return Math.floor(sec/60) + ':' + ('0' + sec % 60).slice(-2); }

/* ============================ CROSSING ============================ */
/* the gates close when a train is 6 seconds away, and open when the last car is over */
function coming(sec){ var T = now_(), i; for(i=0; i<2; i++) if(Math.floor((run(i, T + sec).s + 45 - CROSS.s)/LEN) > Math.floor((run(i, T).s - TAIL - 45 - CROSS.s)/LEN)) return true; return false; }
function inZone(x, y, g){ return y > 750 && y < 850 && Math.abs(x - W) < g; }
function crossTick(dt, D){
  var was = shut, g = D.foot ? 38 : 74, side = D.x < W ? -1 : 1, d = Math.abs(D.x - W) - g, close = dist(D.x, D.y, W, 800); shut = coming(6); API.arm = lerp(API.arm === undefined ? 0 : API.arm, shut ? 1 : 0, Math.min(1, dt*2.2)); blink += dt;
  if(shut && close < 700 && (ding -= dt) <= 0){ ding = .42; Audio_.behind(function(){ Audio_.tone(1320, .16, 'triangle', .05*clamp(1 - close/750, .15, 1)); }); }
  if(!shut) pass = gateT = 0; if(shut){
    var wild_ = !D.foot && !easy(); if(wild_ && !pass && d < 60 && d > 0 && y_(D) && Math.cos(D.a)*side < -.4 && stickVec().y < -.5){ gateT += dt; if(gateT > 1.5){ pass = 1; toast('😬 You drove past the gate! A train cannot stop quickly'); sayEn('Oh no! You drove past the closed gate. A train cannot stop quickly!'); } }
    var o = D.foot && D.foot.car; if(o && inZone(o.x, o.y, 74)) o.x = W + (o.x < W ? -1 : 1)*84;                         // a car left on the tracks
    if(!wild_ && last && last.D === D && inZone(D.x, D.y, g)){
      if(!inZone(last.x, last.y, g)){ D.x = last.x; D.y = last.y; D.v = 0; hold(); }
      else if(coming(3.2)){ if(Math.abs(D.v) > 60) side = Math.cos(D.a)*D.v > 0 ? 1 : -1; D.x += side*190*dt; D.goal = null; if(warn <= 0){ warn = 4; toast('⚠️ Off the tracks! A train is coming'); sayEn('Off the tracks! A train is coming.'); } } }
    else if(!pass && d >= 0 && d < 150 && y_(D) && Math.cos(D.a)*side < -.4){ if(D.v > d*2.2 + 8) D.v = d*2.2 + 8; if(d < 26){ D.v = 0; hold(); } }
  }
  if(warn > 0) warn -= dt; if(was && !shut && waited){ waited = 0; if(close < 330) City.good(2, 'You waited for the train!'); }
  last = {D:D, x:D.x, y:D.y};
}
function y_(D){ return D.y > 750 && D.y < 850; }
function hold(){ if(waited) return; waited = 1; toast('🚂 Red lights flash and the gate is down. Stop and wait'); sayEn(easy() ? 'Stop! A train is coming.' : 'Stop! Red lights mean a train is coming. We wait until the gates go up.'); }

/* ============================ IN TOWN ============================ */
function pier(x, y){ return x > 2042 && x < 2078 && y < 1678 || y > 1650 && y < 1678 && x > 1978 && x < 2236; }
function here(D){ return D.x < -84 && D.y > 700 && D.y < 1260 ? 0 : D.x > 3585 && D.y > 700 && D.y < 1110 ? 1 : D.y > 1405 && D.x > 1975 && D.x < 2240 ? 2 : -1; }
function chips(want, D){
  if(D.work !== undefined || D.placing) return; if(broken(D) >= 0) want.unshift(['railfix', '🔧 Help fix the train']); var k = here(D); if(k < 0) return; var q = next(k);
  if(tk) want.unshift(['railin', q.t < .05 ? '🚂 All aboard!' : '🎟️ Train in ' + clockOf(q.t)]); else want.unshift(['rail', '🚂 Take the train']);
}
function act(id){ if(id === 'railfix'){ var bi = broken(dv2); if(bi >= 0 && window.Trouble) Trouble.fixTrain(function(){ broke[bi] = .01; }, NAMES[bi].n); return true; } if(id === 'rail'){ station(); return true; } if(id === 'railin'){ var k = here(dv2); if(k >= 0 && next(k).t < .05) board(k); else wait(k); return true; } return false; }
function station(){
  var k = here(dv2), q; if(k < 0) return; dv2.v = 0; q = next(k);
  placeShow('🚂 ' + ST[k].n, 'Mr. Whistler', MAN, 'Hello! Welcome to ' + ST[k].n + '. Where would you like to go?', function(b){
    var p = el('p', 'stat', '🕐 Next train: ' + clockOf(q.t)), g = el('div', 'grid3'), iv; p.style.cssText = 'font-size:22px;margin:4px 0 8px'; b.appendChild(p); b.appendChild(g);
    iv = setInterval(function(){ if(!b.contains(p) || overlay !== 'lPlace'){ clearInterval(iv); return; } var n = next(k).t; p.textContent = n < .05 ? '🚂 The train is here!' : '🕐 Next train: ' + clockOf(n); }, 500);
    [1, 2, 3].forEach(function(n){ var j = (k + n) % 3, t = el('div', 'tile'), c = n; t.appendChild(el('span', 'big', n === 3 ? '🔄' : ST[j].ic)); t.appendChild(document.createTextNode(n === 3 ? 'All the way around' : ST[j].n)); t.appendChild(el('span', 'cost', n === 3 ? 'back to here' : n === 1 ? 'the next stop' : '2 stops')); t.appendChild(el('span', 'cost', c + ' 💰')); t.onclick = function(){ Audio_.blip(820); buy(k, j, n, c); }; g.appendChild(t); });
  }, MV);
}
function buy(k, j, n, c){
  var have = Life.biz().coins, free = have < c, goal = n === 3 ? 'all the way around' : 'to ' + ST[j].n;
  placeShow('🎟️ Ticket', 'One ticket ' + goal, MAN, free ? 'You do not have enough coins today. That is okay. You can be my helper, and helpers ride for free!' : 'A ticket ' + goal + ' costs ' + c + (c === 1 ? ' coin.' : ' coins.') + (n === 3 ? '' : ' ' + ST[j].say), function(b){
    var p = el('p', 'stat', free ? '🧢 Helper: 0 💰' : '💰 ' + have + ' − ' + c + ' = ' + (have - c)); p.style.cssText = 'font-size:26px;margin:8px 0'; b.appendChild(p);
    plBtn(b, free ? '🧢 I will help!' : '🎟️ Buy the ticket', function(){ if(!free){ if(Life.biz().coins < c) return; Life.biz().coins -= c; } keep(); tk = {from:k, to:j, n:n}; Audio_.tone(880, .08, 'square', .05); Audio_.tone(1175, .12, 'square', .05, .09); placeLeave(); wait(k); });
    plBtn(b, '↩️ Another stop', station, 'ghost');
  }, MV);
}
/* walk to the platform. The train takes her along when it stops */
function wait(k){
  var D = dv2; if(k < 0 || !D) return; if(D.veh){ toast('Leave this car first, then come to the train'); return; } if(!D.foot) Life.act('out'); if(!D.foot) return; D.foot.ride = ''; D.goal = {x:ST[k].at[0], y:ST[k].at[1]}; if(k === 2 && D.y < 1480) D.auto = [[2060, 1450], [2060, 1664]], D.ai = 0, D.goal = null;
  if(k === 0 && D.x > W) D.auto = [[-30, 800], [-150, 800], ST[0].at], D.ai = 0, D.goal = null;
  tk.w = 1; toast(next(k).t < .05 ? '🚂 All aboard!' : '🎟️ Wait behind the yellow line'); if(next(k).t > 3) sayEn('Stand behind the yellow line. The train comes in ' + Math.ceil(next(k).t) + ' seconds.');
}
function board(k){
  var q = next(k), D = dv2; if(!D || q.t >= .05) return; if(!D.foot){ if(D.veh) return; Life.act('out'); } if(!D.foot) return;
  if(!tk) return station(); S = {i:q.i, from:k, t:0, yaw:0, pit:0, idle:9, asked:{}, q:null, seat:seatOf(Net.role || P), stops:0, view:0, was:k, to:tk.to, n:tk.n}; tk = null; D.auto = D.goal = null; D.v = 0; D.foot.ride = ''; D.foot.h = D.foot.vh = 0; API.on = true;
  showPads(true); $('padA').hidden = false; $('padA').textContent = 'WHISTLE'; $('padB').hidden = true; $('boatBar').dataset.key = ''; Audio_.great(); say('All aboard ' + NAMES[S.i].n + '! Please sit down. ' + (easy() ? '' : 'Your stop is ' + ST[S.to].n + '. ') + 'Push the stick to look around.'); var d = lf(); d.rides = (d.rides || 0) + 1; keep(); Life.remember('train', '🚂', 'I rode the train around the whole town'); bar();
}
function seatOf(r){ var h = 0, i; r = String(r || ''); for(i=0; i<r.length; i++) h = (h*31 + r.charCodeAt(i)) % 997; return h % 12; }
function say(t){ if(S){ S.say = t; S.sayT = 7; } sayEn(t, MV); }
/* two longs, a short and a long: what a real engine blows before a road */
function whistle(v, road){ Snd.whistle((v || .09)*1.1, road ? [[0, .9], [1.35, .9], [2.7, .3], [3.4, 1.5]] : v ? [[0, .35], [.65, 1]] : null); }

/* ============================ RIDE ============================ */
/* where the seat is: 3 cars, 2 rows on each side */
function seatAt(i, n){ var r = run(i, now_()), car = n % 3, b = body(r.s - 125 - car*90, 30), q = (n % 4) < 2 ? 1 : -1, l = Math.floor(n/3) % 2 ? 14 : -16; return {x:b.x + Math.cos(b.a)*l - Math.sin(b.a)*q*7, y:b.y + Math.sin(b.a)*l + Math.cos(b.a)*q*7, h:b.h + 11, a:b.a, r:r}; }
/* the things to see, by how far along the loop: [from, to, which way to look, id] */
var NW = LV + AR, SE = 2*LV + LH + 3*AR, FARM = NW + 1450 - W - R, SEE = [[FARM - 850, FARM + 400, -.85, 'farm'], [NW + 1770, NW + 2500, 1.2, 'air'], [LV + LH + 2*AR + 1700, LV + LH + 2*AR + 1960, -.5, 'sea'], [SE - 100, SE + LH + AR, 1.15, 'bridge']];
function cows(){ return 2 + Math.floor(mod(Math.floor(now_()/LOOP)*7, 4)); }
var QUIZ = {
  0:[{at:FARM - 800, id:'look', say:'Look, a farm! Count the cows. How many do you see?'}, {at:FARM + 400, id:'cows', q:'How many cows did you see?', make:function(){ var n = S.cows; return {c:[n - 1, n, n + 1].map(String), ok:1, y:'Yes! There were ' + n + ' cows. Moo!', n:'Good try! There were ' + n + ' cows. You can count again next time.'}; }}, {at:NW + 2480, id:'tun', say:'Here comes a tunnel! People dug it right through the hill, so the train does not have to climb.'}],
  1:[{at:LV + LH + 2*AR + 1560, id:'steam', q:'The fire makes water very hot, and it turns into steam. The steam pushes the wheels. What does our engine need?', make:function(){ return {c:['💧 Water', '🥛 Milk', '🧃 Juice'], ok:0, y:'Yes! Water turns into steam, and steam is strong.', n:'That would be funny! It needs water. Hot water makes the steam.'}; }}, {at:SE + 330, id:'brg', say:'We are on a bridge over the sea! Long ago in Florida, a real train crossed the sea like this, all the way to Key West.'}],
  2:[{at:SE + 2300, id:'dir', q:'We are riding west, and the town is north of us. Is north on your left or on your right?', make:function(){ return {c:['👈 Left', '👉 Right'], ok:1, y:'Yes! When you face west, north is on your right.', n:'Look for the town. It is on the right side. When you face west, north is on your right.'}; }}, {at:LEN + 250, id:'gate', say:'After the next stop we cross Station Road. The gates close, so the cars wait for us.'}]
};
function ride(dt){
  var D = dv2; if(!D || !D.foot || scene !== 'drive'){ API.on = false; S = null; return false; }
  var q = seatAt(S.i, S.seat), r = q.r, v = stickVec(), m = Math.hypot(v.x, v.y), s = mod(r.s - 125, LEN), i, want = .5, L; S.t += dt; D.t += dt; D.foot.ph += dt; D.x = q.x; D.y = q.y; D.a = q.a; D.foot.look = q.a; D.v = 0; D.auto = D.goal = D.at = D.park = null; S.r = r;
  if(m > .2){ S.idle = 0; S.yaw += v.x*1.7*dt; S.pit = clamp(S.pit - v.y*.8*dt, -.5, .4); } else { S.idle += dt; if(S.idle > 3.5){ for(i=0; i<SEE.length; i++) if(s > SEE[i][0] && s < SEE[i][1]) want = SEE[i][2]; S.yaw += wrapA(want - S.yaw)*Math.min(1, dt*1.1); S.pit = lerp(S.pit, -.04, Math.min(1, dt)); } }
  S.yaw = wrapA(S.yaw); if(S.sayT > 0) S.sayT -= dt; if(r.v > 20 && (chug -= dt*r.v/VMAX) <= 0){ chug = .24; Audio_.noise(.07, 420, .8, .035, 'lowpass'); }
  // stations: say the name when the train slows down, and count the stops
  if(r.st < 0 && r.left < 6.5 && S.told !== r.leg){ S.told = r.leg; var to = ST[(r.leg + 1) % 3]; say('Next stop: ' + to.n + '.' + (easy() && to === ST[S.to] && S.stops + 1 >= S.n ? ' This is your stop!' : '')); S.q = null; }
  if(r.st >= 0 && S.was !== r.st){ S.was = r.st; S.stops++; Audio_.tone(880, .2, 'sine', .08); Audio_.tone(660, .4, 'sine', .08, .2); visit(r.st); }
  if(r.st < 0 && S.was >= 0){ S.was = -1; S.asked = {}; S.cows = cows(); whistle(.05); }
  if(r.st < 0){ L = QUIZ[r.leg]; for(i=0; i<L.length; i++){ var d = mod(r.s - 125 - L[i].at, LEN); if(d < 260 && !S.asked[L[i].id]){ S.asked[L[i].id] = 1; if(L[i].q){ S.q = L[i].make(); S.q.t = L[i].q; } say(L[i].q || L[i].say); } } }
  Life.tick(dt); if(!API.on || !dv2) return true; bar(); return true;
}
function visit(k){ var d = lf(); if(!d.st[ST[k].id]){ d.st[ST[k].id] = 1; if(ST.every(function(q){ return d.st[q.id]; })){ Life.biz().coins += 10; Audio_.great(); toast('🏅 You have seen every station! +10 💰'); Life.remember('rail3', '🏅', 'I visited every train station'); } keep(); } }
function answer(k){ var q = S && S.q; if(!q) return; S.q = null; if(k === q.ok){ Life.biz().coins += 1; keep(); Audio_.good(); say(q.y); S.say += '  ⭐ +1 💰'; } else { Audio_.nope(); say(q.n); } bar(); }
function bar(){
  if(!S) return; var b = $('boatBar'), r = S.r || run(S.i, now_()), L = [], key; if(S.q) S.q.c.forEach(function(c, i){ L.push(['a' + i, c]); }); else { if(r.st >= 0) L.push(['off', '🚪 Get off at ' + ST[r.st].n]); L.push(['view', ['👀 See the train', '🦅 From above', '💺 From my seat'][vi()]]); if(r.st < 0) L.push(['skip', '⏩ Go to the next stop']); }
  key = 'rail' + L.map(function(w){ return w[1]; }).join(); b.hidden = false; if(b.dataset.key === key) return; b.dataset.key = key; b.innerHTML = '';
  L.forEach(function(w){ var c = el('button', 'chip', w[1]); c.type = 'button'; if(S.q){ c.style.fontSize = '22px'; c.style.padding = '14px 22px'; } c.onclick = function(e){ e.stopPropagation(); if(!S) return; Audio_.blip(700); if(w[0] === 'off') leave(S.r.st); else if(w[0] === 'skip') close(); else if(w[0] === 'view'){ S.view = (vi() + 1) % 3; bar(); } else answer(+w[0].slice(1)); }; b.appendChild(c); });
}
function vi(){ return S ? S.view : 0; }
function leave(k){
  if(!S || k < 0 || k === undefined) return; var st = ST[k], mine = k === S.to, D = dv2; API.on = false; S = null; last = null; if(window.Town3D && Town3D.reset) Town3D.reset(); $('boatBar').dataset.key = ''; if(!D || scene !== 'drive') return; D.x = st.off[0]; D.y = st.off[1]; D.a = st.face; D.v = 0; D.auto = D.goal = null; if(D.foot) D.foot.look = D.a; showPads(true); if(Life.pads) Life.pads(); driveBar();
  toast(st.ic + ' ' + st.n); sayEn((mine ? 'Here we are, ' : 'This is ') + st.n + '. Goodbye!', MV);
}
/* the way out of everything: straight to the next station */
function close(){ if(!S) return; var r = S.r || run(S.i, now_()), k = r.st >= 0 ? r.st : (r.leg + 1) % 3; visit(k); fadeTo(function(){ leave(k); }); }
function tick(dt){
  var D = dv2, T, i; if(!D || !save) return false; if(API.on) return ride(dt); crossTick(dt, D); brakes(dt, D); T = now_();
  for(i=0; i<2; i++){ var r = run(i, T), d = Math.floor((r.s + 420 - CROSS.s)/LEN); if(tooted[i] && d > tooted[i] && dist(D.x, D.y, W, 800) < 900) Audio_.behind(function(){ whistle(.045, 1); }); tooted[i] = d; }
  if(tk){ var k = here(D); if(k >= 0 && tk.w && D.foot && next(k).t < .05 && dist(D.x, D.y, ST[k].at[0], ST[k].at[1]) < 70 && !overlay){ board(k); return true; } }
  return false;
}
/* the camera on the train. Null means the usual one, from above */
function cam(tan){
  if(!S || S.view === 2) return null; var q = seatAt(S.i, S.seat), a, b, d, h; if(S.view === 0 || inTunnel(mod(q.r.s - 125, LEN))) return {x:q.x, y:q.y, h:q.h + 21, a:q.a + S.yaw, p:S.pit, tan:tan};
  b = body(q.r.s - 170, 40); a = b.a + S.yaw - .5; d = 330; h = 150 - S.pit*160; return {x:b.x - Math.cos(a + .35)*d, y:b.y - Math.sin(a + .35)*d, h:b.h + h, a:a + .35, p:-Math.atan2(h - 26, d), tan:tan};
}
function up(x, y){ return S ? seatAt(S.i, S.seat).h : y > 1424 && pier(x, y) ? 8 : 0; }
function net(){ return S ? [S.i, S.seat] : 0; }
function trip(q){ return Array.isArray(q) && q.length === 2 && (q[0] === 0 || q[0] === 1) && q[1] >= 0 && q[1] < 12 && Math.floor(q[1]) === q[1] ? q : null; }

/* ============================ WHAT TO DRAW ============================ */
var TX0 = 2960, TX1 = 3330; function inTunnel(s){ return s > NW + TX0 - W - R - 60 && s < NW + TX1 - W - R + 20; }
/* every moving piece: k model, c colors */
function parts(t){
  var L = [], T = now_(), i, j, r, b, n, k; for(i=0; i<2; i++){ r = run(i, T); n = NAMES[i]; b = body(r.s - 40, 28); L.push({k:'rail:eng', x:b.x, y:b.y, h:b.h, a:b.a, p:b.p, c:n.c});
    var ph = r.s/7; [-20, 0, 20].forEach(function(o){ [-1, 1].forEach(function(z){ L.push({k:'rail:rod', x:b.x + Math.cos(b.a)*(o + Math.cos(ph)*2.6) - Math.sin(b.a)*z*13.4, y:b.y + Math.sin(b.a)*(o + Math.cos(ph)*2.6) + Math.cos(b.a)*z*13.4, h:b.h + 7 + Math.sin(ph)*2.6, a:b.a, p:0, c:['#dfe6ea'], tiny:1}); }); });
    for(j=0; j<3; j++){ b = body(r.s - 125 - j*90, 30); L.push({k:'rail:car', x:b.x, y:b.y, h:b.h, a:b.a, p:b.p, c:[n.c[0], n.c[1]]}); }
    for(j=0; j<(window.LEGACY ? 4 : 8); j++){ k = (T*(r.v > 5 ? 1.2 : .4) + j/(window.LEGACY ? 4 : 8)) % 1; b = at(r.s - 14 - k*r.v*.55); L.push({k:'rail:puff', x:b.x + Math.sin(j*2.4)*4*k, y:b.y + Math.cos(j*2.4)*4*k, h:b.h + 50 + k*46, a:0, p:0, s:4 + k*11, c:[Life.dark && Life.dark() > .5 ? '#8f9ab8' : '#f4f6f8']}); } }
  n = cows(); for(j=0; j<n; j++) L.push({k:'rail:cow', x:1240 + j*92 + (j % 2)*20, y:-748 - (j*37 % 60), h:0, a:Math.sin(T*.07 + j*2.1)*2.4 + j, p:0, c:[j % 2 ? '#8a5a34' : '#2b2f36']});
  k = (API.arm || 0); [[-1, 0], [1, Math.PI]].forEach(function(q){ var x = W + q[0]*44, y = 800 + q[0]*46; L.push({k:'rail:post', x:x, y:y, h:0, a:q[1], p:0, c:['#ffffff', shut && Math.sin(blink*9) > 0 ? '#ff2a2a' : '#4a1616', shut && Math.sin(blink*9) <= 0 ? '#ff2a2a' : '#4a1616']}); L.push({k:'rail:arm', x:x, y:y, h:15, a:-q[0]*Math.PI/2, p:(1 - k)*1.42, c:['#ffffff']}); });
  return L;
}
/* people: Mr. Whistler at each station, and friends on the train */
function scene_(man, t){
  var D = dv2; ST.forEach(function(q, k){ var x = [-150, 3672, 2110][k], y = [960, 960, 1660][k]; if(dist(D.x, D.y, x, y) < 1200) man(x, y, k === 2 ? 8 : 0, Math.atan2(D.y - y, D.x - x), MAN, {ph:t, wave:!!tk && dist(D.x, D.y, x, y) < 160}); });
  if(Net.st === 'on') peerList().forEach(function(p){ var q = trip(p.s.tr), s; if(!q || p.s.sc !== 'drive') return; s = seatAt(q[0], S && q[0] === S.i && q[1] === S.seat ? (q[1] + 1) % 12 : q[1]); man(s.x, s.y, s.h, s.a, Life.look(p.s), {ph:t}); });
}
function friend(f){ var q = trip(f.tr); return q ? seatAt(q[0], q[1]) : null; }
function hud(g, t){
  var D = dv2; if(!D) return; if(!S){ return; } var r = S.r || run(S.i, now_()), top = VW > VH ? VH*.17 : VH*.2, w = Math.min(380, VW*.62), x = VW/2 - w/2, i, k; g.fillStyle = 'rgba(3,24,43,.78)'; roundRect(g, x, top, w, 62, 14); g.fill(); g.textAlign = 'center'; g.fillStyle = '#ffd479'; g.font = '700 16px Comfortaa, sans-serif'; g.fillText(r.st >= 0 ? ST[r.st].ic + ' ' + ST[r.st].n + '  ·  leaves in ' + clockOf(r.left) : 'Next: ' + ST[(r.leg + 1) % 3].n + '  ·  ' + clockOf(r.left), VW/2, top + 23, w - 20);
  // the little line with the three stops
  function X(q){ return x + 34 + q*(w - 68)/3; } g.strokeStyle = '#8fb3c9'; g.lineWidth = 4; g.beginPath(); g.moveTo(X(0), top + 43); g.lineTo(X(3), top + 43); g.stroke(); for(i=0; i<4; i++){ g.fillStyle = i % 3 === S.to ? '#ffd23f' : '#ffffff'; g.beginPath(); g.arc(X(i), top + 43, 7, 0, 7); g.fill(); } k = r.leg + r.k; g.save(); g.translate(X(k), top + 50); g.scale(-1, 1); g.font = '22px serif'; g.fillText('🚂', 0, 0); g.restore();
  if(S.sayT > 0 || S.q){ var tx = S.sayT > 0 && !S.q ? S.say : S.q.t, W_ = Math.min(VW*.72, 560), Ls = [], c = ''; g.font = '700 18px Nunito, sans-serif'; tx.split(' ').forEach(function(q){ if(g.measureText(c + ' ' + q).width > W_ - 30){ Ls.push(c); c = q; } else c = c ? c + ' ' + q : q; }); Ls.push(c); g.fillStyle = 'rgba(255,255,255,.95)'; roundRect(g, VW/2 - W_/2, top + 72, W_, Ls.length*24 + 18, 14); g.fill(); g.fillStyle = '#12324a'; Ls.forEach(function(q, n){ g.fillText(q, VW/2, top + 98 + n*24); }); }
}
/* the simple town, seen from above */
function flat(g, sx, sy, z, t){
  function trace(){ g.beginPath(); for(var s=0; s<=LEN; s+=60){ var p = at(s); g[s ? 'lineTo' : 'moveTo'](sx(p.x), sy(p.y)); } g.closePath(); g.stroke(); } g.lineCap = 'butt'; g.strokeStyle = '#a99a85'; g.lineWidth = 34*z; trace(); g.setLineDash([5*z, 13*z]); g.strokeStyle = '#6b4a2c'; g.lineWidth = 26*z; trace(); g.setLineDash([]); g.strokeStyle = '#59626a'; g.lineWidth = 17*z; trace(); g.strokeStyle = '#8b7a62'; g.lineWidth = 12*z; trace();
  g.fillStyle = '#6f777e'; g.fillRect(sx(-250), sy(762), 340*z, 76*z); g.fillStyle = '#dfd3bd'; g.fillRect(sx(W - 58), sy(930), 26*z, 270*z); g.fillRect(sx(3692), sy(740), 26*z, 270*z); g.fillStyle = '#9b6a3c'; g.fillRect(sx(1978), sy(1650), 258*z, 32*z); g.fillRect(sx(2040), sy(1600), 40*z, 60*z);
  g.fillStyle = '#c2603a'; g.fillRect(sx(-250), sy(900), 85*z, 120*z);
  var P = parts(t); P.forEach(function(o){ if(o.k !== 'rail:eng' && o.k !== 'rail:car') return; g.save(); g.translate(sx(o.x), sy(o.y)); g.rotate(o.a); g.fillStyle = o.c[0]; roundRect(g, -39*z, -14*z, 78*z, 28*z, 6*z); g.fill(); g.fillStyle = o.k === 'rail:eng' ? '#2b3036' : o.c[1]; g.fillRect(-30*z, -6*z, (o.k === 'rail:eng' ? 40 : 60)*z, 12*z); g.restore(); }); g.fillStyle = '#6f9a5c'; g.beginPath(); g.ellipse(sx((TX0 + TX1)/2), sy(N), 185*z, 120*z, 0, 0, 7); g.fill();
  P.forEach(function(o){ if(o.k === 'rail:cow'){ g.font = Math.round(24*z) + 'px serif'; g.textAlign = 'center'; g.fillText('🐄', sx(o.x), sy(o.y)); } if(o.k === 'rail:puff'){ g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(sx(o.x), sy(o.y), o.s*z, 0, 7); g.fill(); } });
  [-1, 1].forEach(function(q){ var x = sx(W + q*44); g.strokeStyle = shut ? '#e8334a' : '#ffffff'; g.lineWidth = 6*z; g.beginPath(); g.moveTo(x, sy(800 + q*46)); if(shut) g.lineTo(x, sy(800 - q*40)); else g.lineTo(x, sy(800 + q*62)); g.stroke(); g.fillStyle = shut && Math.sin(blink*9 + q) > 0 ? '#ff2a2a' : '#4a1616'; g.beginPath(); g.arc(x, sy(800 + q*50), 7*z, 0, 7); g.fill(); });
  ST.forEach(function(q){ placeLabel(g, sx(q.pin[0]), sy(q.pin[1]), '🚂', z, 'rail:' + q.id); });
}
/* for the town map */
function onMap(line, dot){ var L = [], s; for(s=0; s<=LEN; s+=120){ var p = at(s); L.push([p.x, p.y]); } line(L); [0, 1].forEach(function(i){ var p = at(run(i, now_()).s - 150); dot(p.x, p.y, NAMES[i].c[0]); }); }
function solids(){ return X0_ || (X0_ = [{x:W - 27, y:-60, w:3, h:812, low:1}, {x:W + 24, y:-60, w:3, h:812, low:1}, {x:W - 27, y:1205, w:3, h:295, low:1}, {x:W + 24, y:848, w:3, h:652, low:1}, {x:-250, y:900, w:85, h:120}]); }

/* ============================ MODELS ============================ */
/* the line and everything beside it, painted into the big town model */
function world(F, S, xm, LOW, trees, labels){
  var i, s, p, st = LOW ? 40 : 20, G = xm ? '#dbe6ec' : '#b5a68f', wood = '#6b4a2c', rail = '#7d868e';
  // Station Road: an open place to turn, stop lines and the big X
  F.flat(-275, 735, 130, 130, '#6f777e'); [[-1, W - 84], [1, W + 80]].forEach(function(q){ F.flat(q[1], q[0] < 0 ? 802 : 764, 5, 34, '#f4f6f8'); }); F.flat(-100, 799, -40 + 100 - 60, 2, '#ffcf33');
  // stones under the rails, then ties and rails
  for(s=0; s<LEN; s+=60){ p = body(s + 30, 30); if(p.h < 1){ F.at(p.x, p.y, p.a); F.flat(-33, -19, 66, 38, G); F.off(); } }
  F.flat(W - 24, 762, 48, 76, '#8a6f52');
  for(s=0; s<LEN; s+=st){ p = body(s, 6); S.at(p.x, p.y, p.a); S.box(-3.4, 3.4, p.h, p.h + 1.6, -15, 15, wood); S.off(); }
  for(s=0; s<LEN;){ var str = at(s), q = at(s + 60), len = Math.abs(wrapA(str.a - at(s + 59).a)) < .001 && Math.abs(q.h - str.h) < .01 ? 60 : 20; q = at(s + len); [-10, 10].forEach(function(z){ S.stick([str.x - Math.sin(str.a)*z, str.h + 2.6, str.y + Math.cos(str.a)*z], [q.x - Math.sin(q.a)*z, q.h + 2.6, q.y + Math.cos(q.a)*z], 1.1, rail); }); s += len; }
  // the bridge over the sea
  for(s=0; s<LEN; s+=60){ p = body(s + 30, 30); if(p.h < 3) continue; S.at(p.x, p.y, p.a); S.box(-31, 31, p.h - 3, p.h, -18, 18, '#c2b49c'); if(!(p.y > 1690 && p.x > 1960 && p.x < 2250)) S.box(-31, 31, p.h + 7, p.h + 8.4, -18.6, -17.6, '#e8dfce'); S.box(-31, 31, p.h + 7, p.h + 8.4, 17.6, 18.6, '#e8dfce'); [-29, 0].forEach(function(x){ S.box(x, x + 1.6, p.h, p.h + 7, 17.4, 18.8, '#e8dfce'); }); S.box(-4, 4, -2, p.h - 3, -16, -9, '#a99a85'); S.box(-4, 4, -2, p.h - 3, 9, 16, '#a99a85'); S.off(); }
  // white fences on both sides, where people could walk
  [[-60, 752], [848, 1500]].forEach(function(q){ [W - 25, W + 25].forEach(function(x){ if(x < W && q[0] > 800){ fence(x, 848, 925); fence(x, 1205, 1500); } else fence(x, q[0], q[1]); }); });
  function fence(x, a, b){ [6, 12].forEach(function(h){ S.box(x - .6, x + .6, h, h + 1.6, a, b, '#ffffff'); }); for(var y=a; y<=b; y+=LOW ? 60 : 30) S.box(x - 1.1, x + 1.1, 0, 16, y - 1.1, y + 1.1, '#ffffff'); }
  // the X signs for drivers
  [[-1, 0], [1, Math.PI]].forEach(function(q){ S.at(W + q[0]*150, 800 + q[0]*50, q[1]); S.cone(0, 0, 40, 0, 1.3, 1.3, '#8d98a2', 6, 0); S.stick([-1.4, 34, -9], [-1.4, 48, 9], 1.8, '#ffffff'); S.stick([-1.6, 48, -9], [-1.6, 34, 9], 1.8, '#ffffff'); S.off(); });
  // the stations: a yellow line, a roof, a clock and a sign
  function plat(x0, x1, y0, y1, h0, ln){ S.box(x0, x1, h0, h0 + 5, y0, y1, '#dfd3bd'); if(ln[0] === 'x') S.box(ln[1], ln[1] + 3, h0 + 5, h0 + 5.3, y0, y1, '#ffcf33'); else S.box(x0, x1, h0 + 5, h0 + 5.3, ln[1], ln[1] + 3, '#ffcf33'); }
  function roof(x0, x1, y0, y1, h0, c){ [[x0 + 3, y0 + 3], [x1 - 5, y0 + 3], [x0 + 3, y1 - 5], [x1 - 5, y1 - 5]].forEach(function(p){ S.box(p[0], p[0] + 2, h0, h0 + 42, p[1], p[1] + 2, '#7a5230'); }); S.gable(x0 - 3, x1 + 3, h0 + 42, 12, y0 - 3, y1 + 3, xm ? '#ffffff' : c, '#e8d9bd', 3); }
  plat(W - 58, W - 32, 930, 1200, -4.4, ['x', W - 37]); roof(W - 60, W - 34, 1060, 1180, 0, '#c2405f'); S.box(-250, -165, 0, 46, 900, 1020, '#f0dcb8'); S.gable(-250, -165, 46, 30, 900, 1020, xm ? '#ffffff' : '#c2603a', '#f0dcb8'); S.em = 2; [925, 985].forEach(function(y){ S.box(-165.5, -164, 16, 34, y - 10, y + 10, '#ffe3a8'); }); S.em = 0; S.box(-165.5, -163.6, 0, 26, 947, 965, '#7a4a2a'); clockAt(-163, 41, 956);
  function clockAt(x, h, y){ S.ball(x, h, y, 6, '#ffffff', 12, 8, 0, 1, 6, 6); S.stick([x + 6, h, y], [x + 6, h + 4, y], .5, '#22262e'); S.stick([x + 6, h, y], [x + 6, h, y + 3], .5, '#22262e'); }
  plat(3692, 3718, 740, 1010, -4.4, ['x', 3713]); roof(3694, 3720, 760, 850, 0, '#4f9a5a'); S.box(3790, 3860, 0, 40, 820, 930, '#e8f0d8'); S.gable(3790, 3860, 40, 28, 820, 930, xm ? '#ffffff' : '#4f9a5a', '#e8f0d8'); for(i=0; i<(LOW ? 14 : 44); i++) S.ball(3600 + (i*53) % 85, 3, 640 + (i*97) % 90 + (i % 2)*400, 3, ['#ffd23f', '#ff8ad0', '#ffffff'][i % 3], 6, 4);
  S.box(2040, 2080, 0, 8, 1640, 1652, '#9b6a3c'); S.box(1978, 2236, 3, 8, 1650, 1682, '#9b6a3c'); S.box(1978, 2236, 8, 8.4, 1677, 1680, '#ffcf33'); for(i=0; i<6; i++) S.box(1984 + i*48, 1988 + i*48, -2, 6, 1654, 1658, '#7a5230'); roof(2120, 2220, 1651, 1675, 8, '#3f7dc0');
  ST.forEach(function(q){ labels.push({x:q.id === 'sunset' ? -110 : q.id === 'meadow' ? 3705 : 2170, y:q.id === 'sunset' ? 1120 : q.id === 'meadow' ? 805 : 1663, h:78, t:'🚂 ' + q.n, key:'rail:' + q.id}); });
  // the farm, beside the north side
  F.flat(1080, -960, 760, 300, xm ? '#e6eff4' : '#8fcf62'); for(i=0; i<9; i++) F.flat(860 + i*22, -950, 11, 270, xm ? '#cfdde4' : i % 2 ? '#8a6236' : '#6fae4a');   S.cone(1690, 0, 96, -900, 24, 24, '#cfd6db', 14); S.ball(1690, 96, -900, 24, '#9aa4ae', 14, 8, 0, .5); [[1420, -880], [1445, -872], [1432, -900]].forEach(function(b){ S.ball(b[0], 8, b[1], 10, '#e6c35a', 10, 7); }); [[1080, 1840, -668]].forEach(function(f){ [7, 13].forEach(function(h){ S.box(f[0], f[1], h, h + 1.6, f[2] - .6, f[2] + .6, '#c9a46a'); }); for(i=f[0]; i<=f[1]; i+=LOW ? 76 : 38) S.box(i, i + 2, 0, 17, f[2] - 1, f[2] + 1, '#a97c46'); });
  // the hill with the tunnel. Nothing solid stands where the train goes
  var P = [[-190, 0], [-150, 46], [-96, 92], [-36, 116], [30, 118], [92, 94], [148, 48], [186, 0]], g1 = xm ? '#e2edf3' : '#6faa52', j, a, b, stone = '#a7a196'; for(j=0; j<P.length - 1; j++){ a = P[j]; b = P[j + 1]; var nl = Math.hypot(b[1] - a[1], b[0] - a[0]), n = [0, (b[0] - a[0])/nl, -(b[1] - a[1])/nl]; S.quad([TX0, a[1], N + a[0]], [TX1, a[1], N + a[0]], [TX1, b[1], N + b[0]], [TX0, b[1], N + b[0]], n, S.col(g1)); }
  [[TX0, -1], [TX1, 1]].forEach(function(e){ var x = e[0], nn = [e[1], 0, 0]; for(j=0; j<P.length - 1; j++){ a = P[j]; b = P[j + 1]; [[a[0], b[0], a[1], b[1]]].forEach(function(q){ var L = [[q[0], Math.min(q[1], -25)], [Math.max(q[0], -25), Math.min(q[1], 25)], [Math.max(q[0], 25), q[1]]]; L.forEach(function(w, m){ if(w[1] <= w[0]) return; var h0 = m === 1 ? 66 : 0, k0 = (w[0] - q[0])/(q[1] - q[0]), k1 = (w[1] - q[0])/(q[1] - q[0]), ha = q[2] + (q[3] - q[2])*k0, hb = q[2] + (q[3] - q[2])*k1; S.quad([x, Math.min(h0, ha), N + w[0]], [x, Math.min(h0, hb), N + w[1]], [x, hb, N + w[1]], [x, ha, N + w[0]], nn, S.col(stone)); }); }); }
    S.box(Math.min(x, x + e[1]*5), Math.max(x, x + e[1]*5), 64, 74, N - 32, N + 32, '#8f887c'); S.box(Math.min(x, x + e[1]*5), Math.max(x, x + e[1]*5), 0, 66, N - 32, N - 25, '#8f887c'); S.box(Math.min(x, x + e[1]*5), Math.max(x, x + e[1]*5), 0, 66, N + 25, N + 32, '#8f887c'); });
  S.quad([TX0, 0, N - 25], [TX1, 0, N - 25], [TX1, 66, N - 25], [TX0, 66, N - 25], [0, 0, 1], S.col('#4a4640')); S.quad([TX0, 0, N + 25], [TX1, 0, N + 25], [TX1, 66, N + 25], [TX0, 66, N + 25], [0, 0, -1], S.col('#4a4640')); S.quad([TX0, 66, N - 25], [TX1, 66, N - 25], [TX1, 66, N + 25], [TX0, 66, N + 25], [0, -1, 0], S.col('#3a3732')); S.em = 3; for(i=TX0 + 30; i<TX1; i+=60) S.ball(i, 50, N - 24, 2.4, '#ffe08a', 7, 5); S.em = 0;
  // trees along the way, outside the loop and in the empty corners
  for(i=0; i<(LOW ? 22 : 46); i++){ var k = i*(LOW ? 2 : 1); p = at(NW - 900 + k*118); if(p.x > 760 && p.x < 1900 && p.y < -560 || p.y > 1300 || p.x > TX0 - 60 && p.x < TX1 + 60 && p.y < -560) continue; var o = 70 + (k*53) % 120; trees.push([p.x + Math.sin(p.a)*o, p.y - Math.cos(p.a)*o, .9 + (k*37 % 10)/16]); }
}
/* every model looks toward +x and stands on the rails, 3.6 up */
function mesh(M, k, LOW){
  var A = {s:0}, B = {s:1}, K = '#23272d', G = '#e0b13f', n = LOW ? 10 : 18, i, z;
  if(k === 'rail:eng'){
    M.box(-40, 33, 9, 12.6, -11, 11, K); M.wheel(-20, 9, 12, 5.6, 1.4, '#2b3036', G); M.wheel(0, 9, 12, 5.6, 1.4, '#2b3036', G); M.wheel(20, 9, 12, 5.6, 1.4, '#2b3036', G); M.wheel(-20, 9, -12, 5.6, 1.4, '#2b3036', G); M.wheel(0, 9, -12, 5.6, 1.4, '#2b3036', G); M.wheel(20, 9, -12, 5.6, 1.4, '#2b3036', G);
    M.hull([[-14, 13, 33, 10], [32, 13, 33, 10]], A, 1); [-8, 8, 24].forEach(function(x){ M.hull([[x, 12.6, 33.4, 10.4], [x + 1.6, 12.6, 33.4, 10.4]], G, 1); }); M.hull([[31.6, 12.4, 33.6, 10.6], [34.6, 13.4, 32.6, 9.6]], K, 1); M.em = 3; M.ball(35.4, 26.5, 0, 3, '#fff2b8', 10, 7); M.em = 0; [-1, 1].forEach(function(q){ M.ball(35.4, 21, q*4.4, 1.6, '#ffffff', 9, 6); M.ball(36.4, 21, q*4.2, .9, K, 7, 5); }); M.stick([35.2, 17.6, -3], [35.8, 16.4, 0], .6, G); M.stick([35.8, 16.4, 0], [35.2, 17.6, 3], .6, G);
    M.cone(25, 32, 45, 0, 3.4, 4, K, n); M.cone(25, 45, 50, 0, 4, 7, K, n); M.ball(9, 33, 0, 5, G, 12, 8, 0, .55, 5, 5); M.cone(-4, 32, 38, 0, 2, 2, G, 10); M.prism([[33, 3.8], [42, 3.8], [33, 12]], 10, B);
    M.box(-40, -14, 12.6, 30, -12, 12, A); M.box(-40, -14, 30, 31.6, -12.4, 12.4, B); [[-39.6, -11.6], [-16, -11.6], [-39.6, 10], [-16, 10]].forEach(function(p){ M.box(p[0], p[0] + 1.6, 31, 47, p[1], p[1] + 1.6, A); }); M.box(-43, -11, 47, 50, -14, 14, B); M.box(-43, -40, 9, 10.4, -3, 3, K); M.ball(-22, 38, -3, 4.2, '#f0cfb4', 10, 8); M.box(-25, -19, 28, 34, -7, 1, '#4a78c2'); M.ball(-22, 41.4, -3, 4.6, '#3f5f9a', 10, 6, 0, .5); }
  else if(k === 'rail:rod') M.box(-11, 11, -1, 1, -.7, .7, A);
  else if(k === 'rail:car'){
    M.box(-39, 39, 8.6, 11, -14, 14, K); [-24, 24].forEach(function(x){ [-12, 12].forEach(function(z){ M.wheel(x - 6, 6.6, z, 3.4, 1.2, '#2b3036', G); M.wheel(x + 6, 6.6, z, 3.4, 1.2, '#2b3036', G); }); }); M.box(39, 46, 9, 10.4, -1.6, 1.6, K);
    [-1, 1].forEach(function(q){ M.box(-38, 38, 11, 21, q > 0 ? 13 : -14.2, q > 0 ? 14.2 : -13, A); M.box(-38.4, 38.4, 21, 22.2, q > 0 ? 12.8 : -14.6, q > 0 ? 14.6 : -12.8, B); [-38, -1, 36.6].forEach(function(x){ M.box(x, x + 1.4, 22, 47, q > 0 ? 12.8 : -14, q > 0 ? 14 : -12.8, B); }); }); M.box(-38, -36.8, 11, 24, -13, 13, A); M.box(36.8, 38, 11, 24, -13, 13, A); M.hull([[-41, 46.6, 52, 15.6], [41, 46.6, 52, 15.6]], A, .7);
    [-22, 8].forEach(function(x){ [-1, 1].forEach(function(q){ M.box(x - 5, x + 4, 11, 15.4, q*7.4 - 5, q*7.4 + 5, '#b98a52'); M.box(x - 6.6, x - 5, 11, 26, q*7.4 - 5, q*7.4 + 5, '#a97c46'); }); }); if(!LOW){ M.em = 2; [-20, 20].forEach(function(x){ M.ball(x, 45, 0, 1.8, '#ffe9a8', 8, 6); }); M.em = 0; } }
  else if(k === 'rail:puff') M.ball(0, 0, 0, 1, A, LOW ? 7 : 12, LOW ? 5 : 8);
  else if(k === 'rail:cow'){ M.hull([[-15, 13, 24, 5], [-9, 11, 26, 7.4], [8, 11, 26, 7.4], [14, 14, 26, 5]], '#fbf7ee', .8); M.ball(-4, 22, 5.4, 4.6, A, 8, 6, 0, 1, 4, 2.6); M.ball(5, 20, -5.4, 4.6, A, 8, 6, 0, 1, 4, 2.6); M.ball(-10, 23, -3, 4, A, 8, 6, 0, 1, 3, 3.6); M.hull([[12, 20, 29, 3.4], [18, 20, 30, 4], [23, 19, 26, 3.4]], '#fbf7ee', .9); M.ball(24, 21.6, 0, 3, '#f2b0a8', 8, 6, 0, 1, 2.6, 3.4); [-1, 1].forEach(function(q){ M.ball(16, 28, q*5.6, 2.4, A, 7, 5, 0, 1, 1.2, 2.6); M.ball(20.6, 26.4, q*3.2, .8, K, 6, 4); M.cone(-10, 0, 13, q*4, 1.6, 2, '#e9e2d2', 7); M.cone(9, 0, 13, q*4, 1.6, 2, '#e9e2d2', 7); }); M.stick([-15, 23, 0], [-18, 12, 0], .6, '#e9e2d2'); }
  else if(k === 'rail:post'){ M.cone(0, 0, 44, 0, 1.6, 1.6, '#d9dfe4', 8); M.stick([-1.8, 34, -8], [-1.8, 44, 8], 1.4, A); M.stick([-2, 44, -8], [-2, 34, 8], 1.4, A); M.box(-1.4, .4, 27, 28.4, -8, 8, '#2b3036'); M.em = 1; M.ball(-2, 27.6, -7, 3, B, 9, 6); M.ball(-2, 27.6, 7, 3, {s:2}, 9, 6); M.em = 0; M.box(-3, 3, 0, 18, -3, 3, '#8d98a2'); }
  else if(k === 'rail:arm'){ for(i=0; i<8; i++) M.box(i*10, i*10 + 10, -1, 1, -.8, .8, i % 2 ? '#ffffff' : '#e8334a'); M.box(-9, 0, -2.4, 2.4, -1.6, 1.6, '#59626a'); }
}
API.x0 = X0; API.rise = rise;
/* the points of the bridge, from the east side over the sea to the west side */
API.rails = function(y0){ var L = [], s, p, a = LV + LH + 2*AR + y0 - N - R, b = LEN + S_ - R - y0; for(s=a; s<=b; s+=15){ p = at(s); L.push({x:p.x, y:p.y}); } return L; };
/* is a train close to the crossing in front of a car that drives itself? */
API.near = function(x, y, c, s){ var q = Wild._.near(x + c*70, y + s*70), l = dist(q[0], q[1], x, y); return l > 40 && l < 150 && (q[0] - x)*c + (q[1] - y)*s > 0 && API.close_(q[0], q[1], 470) !== 0; }; API.herd = function(){ var n = cows(), L = [], j; for(j=0; j<n; j++) L.push([1240 + j*92 + (j % 2)*20, -748 - (j*37 % 60)]); return L; };
/* is a train here, or here soon? 0: no. m: how far ahead of the engine we look */
API.close_ = function(x, y, m){ var T = now_(), i, s, p, u; for(i=0; i<2; i++){ u = run(i, T); for(s=(u.v > 5 ? m : 50); s>-TAIL - 40; s-=55){ p = at(u.s + s); if(dist(p.x, p.y, x, y) < 42) return s > 0 ? 2 : 1; } } return 0; }; API.arm = 0; API.ST = ST; API.MAN = MAN;
API.tick = tick; API.bar = bar; API.chips = chips; API.act = act; API.hud = hud; API.flat = flat; API.solids = solids; API.world = world; API.mesh = mesh; API.parts = parts; API.scene = scene_; API.cam = cam; API.up = up; API.pier = pier; API.here = net; API.friend = friend; API.onMap = onMap; API.close = close; API.whistle = function(){ whistle(); };
API.view = function(){ return S ? S.view : -1; }; API.quit = function(){ if(!S) return; API.on = false; S = null; if(window.Town3D && Town3D.reset) Town3D.reset(); $('boatBar').dataset.key = ''; };
API._ = function(){ return {S:S, tk:tk, shut:shut, run:run, at:at, next:next, now:now_, LEN:LEN, LOOP:LOOP, LEG:LEG, cross:CROSS, coming:coming, seatAt:seatAt, sOf:sOf, lag:lag, rate:rate, broke:broke, jump:function(d){ shift += d; }, board:function(k, to){ tk = {from:k, to:to, n:mod(to - k, 3) || 3, w:1}; shift += next(k).t + .2; board(k); }}; };
})();
