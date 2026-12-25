/* ============================================================
   Bubble Town: ice skating at the frozen swimming pool.

   In winter (December, January, February) the big pool is a rink.
     SKATE     push and glide. Ice is slippery: you keep going
     JUMP      tap again in the air for one more turn (360, 720, 1080)
     SPIN      then pull your arms in, and you spin faster
     SHOW      half a minute of music, and three judges
     NUMBERS   skate to the right answer
     HOCKEY    five goals past the goalie
     MACHINE   drive the ice machine until 100 percent is smooth
   Beginners can hold on to a penguin and cannot fall.
   Linked friends see each other on the ice (ik in myState).
   Plain Safari 12 JavaScript.
   ============================================================ */
(function(){
"use strict";
if(window.Rink) return;
var W = 760, H = 420, R = 115, CX = W/2, CY = H/2, TAU = Math.PI*2, LOW = !!window.LEGACY, GX = 676, GW = 36, HUT = [300, -52];
var API = window.Rink = {on:false}, S = null, pals = {}, MARINA = {name:'Coach Marina'};
var KIDS = [{n:'Mia', f:{kid:1, skin:'#f0cfb4', hair:'#b5532a', style:'pony', shirt:'#8a5fc4', beanie:1, hatC:'#8a5fc4'}, r:.86, s:.36, p:0}, {n:'Leo', f:{kid:1, skin:'#e2b48c', hair:'#2a1a12', style:'short', shirt:'#3f86c4', beanie:1, hatC:'#3f86c4'}, r:.7, s:.44, p:2.2},
  {n:'Zoe', f:{kid:1, skin:'#8a5a3a', hair:'#1a1a22', style:'curly', shirt:'#ffb02e', beanie:1, hatC:'#ffb02e'}, r:.9, s:.3, p:4.1}, {n:'Mr. Bell', f:{skin:'#f0cfb4', hair:'#d9d4cc', style:'short', shirt:'#4a6b52', beanie:1, hatC:'#4a6b52', glasses:1}, r:.78, s:.24, p:5.3}];
function $(x){ return document.getElementById(x); }
function el(t, css, x){ var e = document.createElement(t); if(css) e.style.cssText = css; if(x !== undefined) e.textContent = x; return e; }
function easy(){ return save.mode === 'easy'; }
function rn(n){ return Math.floor(Math.random()*n); }
function dist(a, b, c, d){ return Math.hypot(a - c, b - d); }
function data(){ var L = Life.saved(); if(!L.rink) L.rink = {d:{}, turns:0, spin:0, score:0}; return L.rink; }
function keep(){ try{ persist(); }catch(e){} }
function day(){ var d = Life.date || new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
/* the pool is frozen in these months */
function winter(){ var m = (Life.date || new Date()).getMonth(); return m === 11 || m < 2; }
function say(t, q){ if(!S) return; S.say = t; S.sayT = Math.max(2.6, t.length*.07); if(!q) sayEn(t, MARINA); }
function pop(t, c){ if(S) S.pop = {t:t, c:c || '#ffd479', k:0}; }

/* the ice is a rectangle with round corners. How far is a point from the edge (minus: on the ice), and which way is out? */
function edge(x, y){ var dx = x - CX, dy = y - CY, qx = Math.abs(dx) - (W/2 - R), qy = Math.abs(dy) - (H/2 - R), sx = dx < 0 ? -1 : 1, sy = dy < 0 ? -1 : 1, l; if(qx > 0 && qy > 0){ l = Math.hypot(qx, qy) || 1; return {d:l - R, x:qx/l*sx, y:qy/l*sy}; } return qx > qy ? {d:qx - R, x:sx, y:0} : {d:qy - R, x:0, y:sy}; }
function rim(o, n){ var P = [], i, j; o = o || 0; n = n || (LOW ? 6 : 10); [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(function(q){ for(j=0; j<=n; j++){ var a = (q[2] + j/n)*Math.PI/2; P.push([CX + q[0]*(W/2 - R) + Math.cos(a)*(R + o), CY + q[1]*(H/2 - R) + Math.sin(a)*(R + o)]); } }); return P; }

/* ============================ IN AND OUT ============================ */
function open(){
  var D = dv2, d; if(!D || scene !== 'drive') return; openLayer(null); D.v = 0; D.auto = D.goal = null; pals = {}; d = data();
  S = {t:0, x:CX, y:H - 46, a:-Math.PI/2, vx:0, vy:0, h:0, vh:0, push:0, ph:0, lean:0, mode:'', marks:[], md:0, rot:0, turns:0, want:0, spin:null, fall:0, swan:0, goal:null, cx:CX, cy:H - 60, fx:[], sayT:0, peng:d.peng === undefined ? easy() : d.peng, seen:{}, near:0};
  API.on = true; $('boatBar').dataset.key = ''; $('toast').style.top = '64%'; showPads(true); if(window.Town3D && Town3D.reset) Town3D.reset(); Audio_.sparkle(); Life.remember('skate', '⛸️', 'I went ice skating at the frozen pool');
  setTimeout(function(){ if(S && !overlay && !S.mode) say(S.peng ? 'Welcome to the ice! Hold on to your penguin. Push, and glide!' : 'Welcome to the ice! Push, and glide. Ice is slippery, so you keep going even when you stop pushing.'); }, 500); bar();
}
function close(){
  if(!API.on) return; API.on = false; S = null; $('toast').style.top = ''; if(window.Amb) Amb.end(); try{ speechSynthesis.cancel(); }catch(e){} if(window.Town3D && Town3D.reset) Town3D.reset(); $('boatBar').dataset.key = ''; keep();
  if(dv2 && scene === 'drive'){ dv2.v = 0; showPads(true); if(Life.pads) Life.pads(); driveBar(); toast('⛸️ Skates off, shoes on!'); }
}
/* from the town menu */
function go(){
  var C = City.city().lots, id = Object.keys(C).filter(function(k){ return C[k] === 'pool'; })[0]; if(id) return Menu.goIn({k:'lot', id:id});
  placeShow('⛸️ Ice skating', 'The frozen pool', null, 'In winter the swimming pool is an ice rink. Your town has no pool yet, so today you can try the ice as a guest. Then build a pool of your own!', function(b){ plBtn(b, '⛸️ Try the ice', open); plBtn(b, '🏗️ Build the town', function(){ placeLeave(); City.planner(); }, 'ghost'); });
}
function win(what, title, text, again, mem){
  var d = data(), first = d.d[what] !== day(), n = first ? 4 : 1; d.d[what] = day(); Life.biz().coins += n; if(mem) Life.remember(mem[0], mem[1], mem[2]); keep(); stop(); Audio_.great(); party(S.x, S.y);
  placeShow('⛸️ Ice skating', title, null, text + ' You earned ' + n + (n === 1 ? ' coin.' : ' coins.'), function(b){ plBtn(b, '🔄 Again', function(){ placeLeave(); again(); }); plBtn(b, '⛸️ Skate some more', placeLeave, 'ghost'); }, MARINA);
}
function stop(){ if(!S) return; if(S.mode === 'show' && window.Amb) Amb.end(); S.mode = ''; S.show = S.num = S.hoc = S.zam = null; S.goal = null; S.pop = null; $('boatBar').dataset.key = ''; bar(); }
function party(x, y){ for(var i=0; i<(LOW ? 12 : 26); i++) S.fx.push({x:x, y:y, h:20, vx:Math.random()*140 - 70, vy:Math.random()*140 - 70, vh:60 + Math.random()*90, t:0, c:['#ffd23f', '#ff7ab0', '#7fe6ff', '#6ee6a0'][i % 4]}); }
function chips(n){ for(var i=0; i<(LOW ? n/2 : n); i++) S.fx.push({x:S.x, y:S.y, h:1, vx:S.vx*.4 + Math.random()*70 - 35, vy:S.vy*.4 + Math.random()*70 - 35, vh:20 + Math.random()*50, t:.7, c:'#ffffff'}); }

/* ============================ MOVES ============================ */
function speed(){ return Math.hypot(S.vx, S.vy); }
function A(){
  if(!S || overlay) return true; if(S.zam){ Snd.horn([330, 415], .35, .1); return true; } if(S.hoc) return shoot(), true; if(S.fall > 0) return true;
  if(S.h > 0){ if(S.want < 3 && S.air < .75){ S.want++; Audio_.sweep(420 + S.want*120, 900 + S.want*160, .14, 'sine', .07); } return true; }
  if(S.peng){ S.vh = 70; S.h = .1; S.want = 0; S.rot = 0; S.air = 0; Audio_.sweep(300, 520, .14, 'sine', .07); if(!S.seen.pj){ S.seen.pj = 1; say('A little hop! For big jumps, let go of the penguin.'); } return true; }
  if(S.spin) endSpin(); S.vh = 140 + Math.min(200, speed())*.42; S.h = .1; S.air = 0; S.rot = 0; S.want = speed() > 45 ? 1 : 0; S.swan = 0; Audio_.sweep(300, 760, .18, 'sine', .09); n(.12, 3200, .1, 'highpass');
  if(!S.seen.j){ S.seen.j = 1; if(!easy()) say('Tap again in the air, and you turn one more time!'); } return true;
}
function B(){
  if(!S || overlay || S.zam || S.hoc || S.fall > 0 || S.h > 0) return true; if(S.peng){ say('Let go of the penguin first. It gets dizzy!'); return true; } var q = S.spin;
  if(!q){ S.spin = {w:8 + Math.min(3.5, speed()*.02), a:0, arms:1, n:0, t:0}; S.swan = 0; Audio_.sweep(260, 620, .4, 'sine', .07); if(!S.seen.s){ S.seen.s = 1; say('Now pull your arms in, and watch what happens!'); } }
  else if(q.arms){ q.arms = 0; q.w *= 2; q.fast = 1; Audio_.sweep(500, 1300, .4, 'sine', .07); if(!S.seen.f){ S.seen.f = 1; say(easy() ? 'Wow, so fast!' : 'Arms in, and you spin faster! Your feet did nothing. That is physics.'); } }
  else endSpin(); return true;
}
function endSpin(){ var q = S.spin, k, d = data(); if(!q) return; S.spin = null; S.a = wrapA(S.a + q.a); k = Math.floor(q.n); if(k > 1){ var best = k > d.spin; if(best) d.spin = k; pop('🌀 ' + k + ' turns!' + (best && k > 5 ? ' Your record!' : '')); move(q.fast ? 'fast' : 'spin', Math.min(20, k)); if(best && k > 5) Audio_.sparkle(); } }
function land(){
  var full = S.want*TAU, left = full - S.rot, d = data(), k = S.want; S.h = S.vh = 0; S.rot = 0; S.want = 0; n(.14, 2600, .14, 'bandpass'); chips(8); if(k && left > 1.2 && !easy()) return tumble('Almost! Jump faster for so many turns.'); if(!k) return;
  Audio_.good(); pop(k*360 + '°'); if(k > d.turns){ d.turns = k; keep(); say(['', 'One turn is 360 degrees. Beautiful!', 'Two turns! 360 and 360 is 720 degrees.', 'Three turns! That is 1080 degrees. Amazing!'][k]); } move('jump' + k, k*8);
}
function tumble(t){ S.fall = 1.5; S.spin = null; S.swan = 0; S.vx *= .5; S.vy *= .5; Audio_.thud(); Audio_.sweep(520, 160, .35, 'triangle', .08); chips(16); if(!S.seen.o){ S.seen.o = 1; say('Oops! Everybody falls on the ice. Get up and try again!'); } else if(t) say(t); }
function swan(){ if(!S || S.fall > 0 || S.h > 0 || S.spin) return; if(speed() < 40){ toast('🦢 Skate a little faster first'); return; } S.swan = 2.6; Audio_.tone(659, .5, 'sine', .06); Audio_.tone(880, .8, 'sine', .06, .2); }
function move(id, p){ var q = S.show; if(!q) return; q.done[id] = (q.done[id] || 0) + 1; q.pts += q.done[id] === 1 ? p : p*.3; if(q.done[id] === 1){ q.k++; Audio_.noise(1.1, 1300, .5, .1, 'bandpass'); } }
function n(d, f, g, ty){ Audio_.noise(d, f, .8, g, ty); }

/* ============================ WHAT TO DO ============================ */
function menu(){
  placeShow('⛸️ Ice skating', 'What do you want to do?', null, 'Skate around, or pick something!', function(b){ var g = el('div'); g.className = 'grid3'; b.appendChild(g);
    [['🎭', 'Skating show', show], ['🔢', 'Number skate', nums], ['🏒', 'Hockey', hockey], ['🚜', 'Ice machine', machine], ['🐧', S.peng ? 'Let the penguin go' : 'Skate with a penguin', function(){ S.peng = !S.peng; S.spin = null; data().peng = S.peng; keep(); toast(S.peng ? '🐧 Hold on to your penguin!' : '🐧 Bye bye, penguin!'); Audio_.sweep(700, 500, .1, 'square', .05); Audio_.sweep(700, 500, .1, 'square', .05, .16); }], ['☕', 'Hot chocolate', cocoa]].forEach(function(q){ var c = el('div'), i = el('span', '', q[0]); c.className = 'tile'; i.className = 'big'; c.appendChild(i); c.appendChild(document.createTextNode(q[1])); c.onclick = function(){ Audio_.blip(820); if(q[2] !== cocoa) placeLeave(); q[2](); }; g.appendChild(c); }); }, MARINA);
}
function cocoa(){
  var m = 0, need = 2 + rn(easy() ? 3 : 6); placeShow('☕ The warm hut', 'Hot chocolate', null, 'Cold hands? Here is a cup! Put ' + need + ' marshmallows in it.', function(b){ var c = el('div', 'font-size:70px;text-align:center;line-height:1.1', '☕'), l = el('div', 'font-size:34px;text-align:center;min-height:44px;letter-spacing:3px'); b.appendChild(l); b.appendChild(c);
    plBtn(b, '⚪ One marshmallow', function(){ if(m > 9) return; m++; l.textContent = new Array(m + 1).join('⚪'); Audio_.pop(); sayEn('' + m, MARINA); }); plBtn(b, '😋 Drink it', function(){ if(m !== need){ Audio_.nope(); placeSay('I asked for ' + need + ', and you have ' + m + '. Let us count again!'); m = 0; l.textContent = ''; return; } var i; for(i=0; i<3; i++) setTimeout(function(){ Amb.lick(0); }, i*420); setTimeout(function(){ Amb.lick(9); }, 1400); l.textContent = ''; placeSay('Mmm, warm all the way down to your toes!'); Life.remember('cocoa', '☕', 'I drank hot chocolate at the ice rink'); m = 99; setTimeout(function(){ if(S && overlay === 'lPlace') placeLeave(); }, 3000); }); }, MARINA);
}
/* ---- the show ---- */
function show(){ stop(); S.peng = false; S.mode = 'show'; S.show = {t:36, k:0, pts:0, done:{}, top:0, tip:0}; S.x = CX; S.y = CY; S.vx = S.vy = 0; S.a = Math.PI/2; Amb.waltz(); Audio_.noise(1.6, 1200, .5, .1, 'bandpass'); say('It is your show! Do many different things: jumps, spins, a swan. The judges are watching.'); bar(); }
function judges(){
  var q = S.show, d = data(), base = 6 + Math.min(3, q.k*.62) + Math.min(1, q.pts/70), J = [0, 1, 2].map(function(){ return Math.max(6, Math.min(10, Math.round(base + Math.random()*1.2 - .6))); }), sum = J[0] + J[1] + J[2], best = sum > d.score, tip = q.k > 4 ? 'You showed ' + q.k + ' different moves!' : 'Next time, show more different moves.'; if(best) d.score = sum; keep(); if(window.Amb) Amb.end(); S.mode = ''; S.show = null; $('boatBar').dataset.key = ''; bar();
  function done(){ win('show', '⭐ ' + sum + ' points!', tip + (best ? ' That is your best score!' : ' Your best score is ' + d.score + '.'), show, ['iceshow', '🎭', 'I skated in a show for three judges']); }
  placeShow('🎭 Skating show', 'The judges', null, easy() ? 'The judges loved it! Look at your numbers: ' + J.join(', ') + '.' : 'The judges say ' + J.join(', ') + '. How many points is that together?', function(b){
    var r = el('div', 'display:flex;justify-content:center'); b.appendChild(r); J.forEach(function(v, i){ var c = el('div', 'margin:8px;width:84px;padding:6px 0 10px;border-radius:16px;background:#fff7e0;color:#17324a;text-align:center;font:700 44px Comfortaa,sans-serif'); c.appendChild(el('div', 'font-size:34px;line-height:1.2', ['👩', '👴', '🐧'][i])); c.appendChild(document.createTextNode(v)); r.appendChild(c); });
    if(easy()){ plBtn(b, '🎉 Hooray!', done); return; } var g = el('div'), off; g.className = 'grid3'; b.appendChild(g); mixUp([sum, sum + 1, sum - 2]).forEach(function(v){ var c = el('div', 'font-size:24px', '' + v); c.className = 'tile'; c.onclick = function(){ if(off || c.no) return; if(v === sum){ off = 1; done(); } else { c.no = 1; c.style.opacity = .35; Audio_.nope(); placeSay('Not quite. First add ' + J[0] + ' and ' + J[1] + '. That is ' + (J[0] + J[1]) + '. Then add ' + J[2] + '.'); } }; g.appendChild(c); });
  }, MARINA);
}
function mixUp(a){ for(var i=a.length - 1; i>0; i--){ var k = rn(i + 1), t = a[i]; a[i] = a[k]; a[k] = t; } return a; }
/* ---- numbers on the ice ---- */
function nums(){ stop(); S.mode = 'num'; S.num = {i:0, of:5, miss:0}; ask(); bar(); }
function ask(){
  var q = S.num, a, b, c, L, k, P; if(easy()){ if(q.i < 2){ q.ok = 2 + rn(9); q.t = 'Find the ' + q.ok; } else { a = 1 + rn(5); b = 1 + rn(4); q.ok = a + b; q.t = a + ' + ' + b; } } else { k = rn(3); if(k === 0){ a = 2 + rn(8); b = 2 + rn(8); q.ok = a*b; q.t = a + ' × ' + b; } else if(k === 1){ a = 11 + rn(40); b = 6 + rn(30); q.ok = a + b; q.t = a + ' + ' + b; } else { b = 5 + rn(25); q.ok = 6 + rn(30); a = q.ok + b; q.t = a + ' − ' + b; } }
  L = [q.ok]; while(L.length < (easy() ? 3 : 4)){ c = q.ok + (easy() ? rn(9) - 4 : [-10, -2, -1, 1, 2, 3, 10][rn(7)]); if(c > 0 && L.indexOf(c) < 0) L.push(c); } mixUp(L);
  P = mixUp((VH > VW ? [[300, 90], [460, 90], [300, 210], [460, 210], [300, 330], [460, 330]] : [[190, 90], [380, 70], [570, 90], [235, 215], [500, 200], [360, 300]]).filter(function(p){ return dist(p[0], p[1], S.x, S.y) > 90; })); q.at = L.map(function(v, i){ return {v:v, x:P[i][0], y:P[i][1]}; }); q.wait = 0; say(q.t.replace('×', 'times').replace('−', 'minus').replace('+', 'plus') + (q.t[0] === 'F' ? '!' : '. Skate to the answer!')); S.sayT = 0;   // the sum is on the screen already
}
function numTick(dt){
  var q = S.num; if(q.wait > 0){ if((q.wait -= dt) <= 0){ if(++q.i >= q.of) return win('num', '⭐ Number skater!', 'You found all ' + q.of + ' answers' + (q.miss ? '.' : ' without a mistake!'), nums, ['numskate', '🔢', 'I skated to the right numbers']); ask(); } return; }
  q.at.forEach(function(p){ if(p.no || dist(p.x, p.y, S.x, S.y) > 26 || S.h > 12) return; S.goal = null; if(p.v === q.ok){ q.wait = 1.3; p.yes = 1; Audio_.good(); pop('⭐ ' + (q.t[0] === 'F' ? p.v : q.t + ' = ' + p.v)); party(p.x, p.y); } else { p.no = 1; q.miss++; Audio_.nope(); say('That is ' + p.v + '. Look for another one!'); } });
}
/* ---- hockey ---- */
function hockey(){ stop(); S.spin = null; S.swan = 0; S.mode = 'hoc'; S.hoc = {x:300, y:CY, vx:0, vy:0, gy:CY, gd:1, goals:0, shots:0, cool:0, wait:0, has:0}; S.x = 200; S.y = CY; S.vx = S.vy = 0; S.a = 0; Audio_.tone(330, .5, 'square', .06); say('Skate to the puck, and it stays on your stick. Get close, and shoot! Leo is the goalie.'); bar(); }
function shoot(){
  var q = S.hoc, a, ty, d; if(!q.has || q.wait > 0){ if(!q.has && !S.seen.p){ S.seen.p = 1; say('First skate to the puck.'); } return; } q.has = 0; q.cool = .7; q.shots++; ty = easy() ? (q.gy > CY ? CY - 22 : CY + 22) : CY + clamp(Math.tan(clamp(wrapA(S.a), -1.2, 1.2))*(GX - q.x) + q.y - CY, -60, 60); a = Math.cos(S.a) > -.1 ? Math.atan2(ty - q.y, GX + 8 - q.x) : S.a; d = 400;
  q.vx = Math.cos(a)*d; q.vy = Math.sin(a)*d; S.sw = .3; n(.05, 1500, .3, 'bandpass'); Audio_.tone(190, .07, 'square', .08);
}
function hocTick(dt){
  var q = S.hoc, sx = S.x + Math.cos(S.a)*15, sy = S.y + Math.sin(S.a)*15, e, vn, ox = q.x; if(q.cool > 0) q.cool -= dt; if(S.sw > 0) S.sw -= dt;
  var gt = q.has ? CY : clamp(q.y, CY - 26, CY + 26), gs = easy() ? 34 : 62; if(q.has || q.x < 420){ q.gy += q.gd*gs*.8*dt; if(q.gy > CY + 24) q.gd = -1; if(q.gy < CY - 24) q.gd = 1; } else q.gy += clamp(gt - q.gy, -gs*dt, gs*dt);
  if(q.wait > 0){ if((q.wait -= dt) <= 0){ if(q.goals >= 5) return win('hoc', '🏒 5 goals!', 'You needed ' + q.shots + ' shots for 5 goals.' + (easy() ? '' : ' That is ' + Math.round(500/q.shots) + ' percent.'), hockey, ['hockey', '🏒', 'I scored five goals in ice hockey']); q.x = 330; q.y = CY + rn(120) - 60; q.vx = q.vy = 0; q.inn = 0; } return; }
  if(q.has){ q.x += (sx - q.x)*Math.min(1, dt*16); q.y += (sy - q.y)*Math.min(1, dt*16); e = edge(q.x, q.y); if(e.d > -7){ q.x -= e.x*(e.d + 7); q.y -= e.y*(e.d + 7); } if(q.x > GX - 26){ q.has = 0; q.cool = .5; q.vx = -120; } return; }
  q.x += q.vx*dt; q.y += q.vy*dt; vn = Math.exp(-dt*.7); q.vx *= vn; q.vy *= vn;
  if(ox < GX - 12 && q.x >= GX - 12 && Math.abs(q.y - q.gy) < 11){ q.x = GX - 14; q.vx = -Math.abs(q.vx)*.45; q.vy += rn(100) - 50; Audio_.thud(); pop('🧤 Saved!', '#7fe6ff'); }
  else if(ox < GX && q.x >= GX && Math.abs(q.y - CY) < GW){ q.goals++; q.wait = 1.8; q.vx = q.vy = 0; q.x = GX + 9; pop('GOAL!'); Audio_.great(); Snd.horn([233, 294, 349], .9, .12); Audio_.noise(1.4, 1200, .5, .12, 'bandpass'); party(q.x, q.y); return; }
  else if(ox < GX && q.x >= GX && Math.abs(q.y - CY) < GW + 7){ q.vx *= -.5; q.x = GX - 2; Audio_.tone(1250, .4, 'triangle', .12); }
  e = edge(q.x, q.y); if(e.d > -5){ q.x -= e.x*(e.d + 5); q.y -= e.y*(e.d + 5); vn = q.vx*e.x + q.vy*e.y; if(vn > 0){ q.vx -= e.x*vn*1.6; q.vy -= e.y*vn*1.6; if(vn > 60) n(.06, 500, .2, 'lowpass'); } }
  if(q.cool <= 0 && (dist(sx, sy, q.x, q.y) < 20 || dist(S.x, S.y, q.x, q.y) < 18)){ q.has = 1; n(.04, 1800, .15, 'bandpass'); }
}
/* ---- the ice machine ---- */
var CELL = 48;
function machine(){ var x, y, c = []; stop(); S.spin = null; S.swan = 0; S.h = S.vh = 0; S.marks = []; for(y=CELL/2; y<H; y+=CELL) for(x=CELL/2; x<W; x+=CELL) if(edge(x, y).d < -14) c.push({x:x, y:y}); S.mode = 'zam'; S.zam = {c:c, tot:c.length, v:0, half:0}; S.x = 70; S.y = 210; S.a = -Math.PI/2; S.vx = S.vy = 0; say('The ice is full of scratches. Drive over all of it! The machine puts down warm water, and it freezes smooth.'); bar(); }
function zamTick(dt, want, mag){
  var q = S.zam, da, e, k = q.c.length, pc; if(mag){ da = wrapA(want - S.a); S.a = wrapA(S.a + clamp(da, -2.6*dt, 2.6*dt)); } q.v += ((mag ? 135*Math.max(.35, Math.cos(da || 0)) : 0) - q.v)*Math.min(1, dt*3); S.x += Math.cos(S.a)*q.v*dt; S.y += Math.sin(S.a)*q.v*dt; e = edge(S.x, S.y); if(e.d > -24){ S.x -= e.x*(e.d + 24); S.y -= e.y*(e.d + 24); }
  q.c = q.c.filter(function(c){ return dist(c.x, c.y, S.x, S.y) > 36; }); if(q.c.length < k) Audio_.tone(520 + (1 - q.c.length/q.tot)*500, .07, 'sine', .04); pc = 1 - q.c.length/q.tot; if(pc >= .5 && !q.half){ q.half = 1; say(easy() ? 'Half of the ice is done!' : 'Half of the ice is smooth. That is 50 percent!'); }
  if(!q.c.length) win('zam', '🚜 100 percent!', 'The ice is as smooth as glass. Everybody says thank you!', machine, ['icemachine', '🚜', 'I drove the ice machine']);
}

/* ============================ SKATING ============================ */
function tick(dt){
  if(!API.on) return false; if(!S || !dv2 || scene !== 'drive'){ close(); return true; } var s = S, v, mag = 0, want = 0, e, i, vn, sp, f, l, c, q, top, top2; s.t += dt; if($('pads').hidden) showPads(true); if(s.sayT > 0) s.sayT -= dt; if(s.pop && (s.pop.k += dt) > 1.8) s.pop = null;
  s.fx = s.fx.filter(function(p){ p.t += dt; p.x += p.vx*dt; p.y += p.vy*dt; p.vh -= 190*dt; p.h = Math.max(0, p.h + p.vh*dt); return p.t < 1.4; });
  if(!overlay){ v = stickVec(); mag = Math.min(1, Math.hypot(v.x, v.y)); if(mag > .2){ want = Math.atan2(v.y, v.x); s.goal = null; } else { mag = 0; if(s.goal){ l = dist(s.goal[0], s.goal[1], s.x, s.y); if(l < 14 || (s.goal[2] += dt) > 7) s.goal = null; else { want = Math.atan2(s.goal[1] - s.y, s.goal[0] - s.x); mag = clamp(l/70, .25, 1); } } } }
  if(s.zam) zamTick(dt, want, mag);
  else {
    if(s.fall > 0){ s.fall -= dt; mag = 0; } top = s.peng ? 95 : easy() ? 150 : 205; sp = speed(); s.push = Math.max(0, s.push - dt*3);
    if(s.spin){ q = s.spin; q.t += dt; q.a += q.w*dt; q.n = q.a/TAU; q.w *= Math.exp(-dt*(q.arms ? .24 : .17)); s.vx *= Math.exp(-dt*1.6); s.vy *= Math.exp(-dt*1.6); if(q.w < 2.6 || (mag > .6 && q.t > .8)) endSpin(); mag = 0; }
    if(s.h > 0 || s.vh){ s.air += dt; s.vh -= 420*dt; s.h += s.vh*dt; if(s.want) s.rot = Math.min(s.want*TAU, s.rot + (9.5 + 3.2*s.want)*dt); if(s.h <= 0) land(); mag = 0; }
    if(mag && s.swan <= 0){ f = wrapA(want - s.a); s.a = wrapA(s.a + clamp(f, -4.6*dt, 4.6*dt)); s.lean += (clamp(f*sp*.004, -.38, .38) - s.lean)*Math.min(1, dt*6); f = Math.max(0, Math.cos(f)); s.vx += Math.cos(s.a)*mag*f*(s.peng ? 130 : 185)*dt; s.vy += Math.sin(s.a)*mag*f*(s.peng ? 130 : 185)*dt; s.push = 1; s.ph += dt; if(!LOW || s.ph % .5 < dt) if(Math.sin(s.ph*6)*Math.sin((s.ph - dt)*6) < 0) n(.13, 3600, .035 + sp*.0003, 'highpass'); } else s.lean *= Math.exp(-dt*4);
    c = Math.cos(s.a); f = Math.sin(s.a); l = s.vx*c + s.vy*f; vn = -s.vx*f + s.vy*c; if(!s.h){ l *= Math.exp(-dt*(s.fall > 0 ? 2.4 : .42)); if(!s.spin) vn *= Math.exp(-dt*2.4); } sp = Math.hypot(l, vn); if(sp > top){ l *= top/sp; vn *= top/sp; } s.vx = c*l - f*vn; s.vy = f*l + c*vn; s.x += s.vx*dt; s.y += s.vy*dt;
    if(s.swan > 0){ s.swan -= dt; if(s.swan <= 0){ pop('🦢 Swan!'); move('swan', 10); } }
    e = edge(s.x, s.y); if(e.d > -13){ s.x -= e.x*(e.d + 13); s.y -= e.y*(e.d + 13); vn = s.vx*e.x + s.vy*e.y; if(vn > 0){ s.vx -= e.x*vn*1.35; s.vy -= e.y*vn*1.35; if(vn > 60) n(.12, 300, .25, 'lowpass'); if(vn > 165 && !easy() && !s.peng && !s.h && !s.hoc && s.fall <= 0) tumble('That was the wall! Turn a little earlier.'); } }
    // two lines in the ice behind you
    if(!s.h && s.fall <= 0){ s.md += speed()*dt; if(s.md > 9){ s.md = 0; s.marks.push([s.x, s.y, Math.atan2(s.vy, s.vx)]); if(s.marks.length > (LOW ? 36 : 110)) s.marks.shift(); } }
    if(!s.hoc) kidsAt(s.t).forEach(function(k){ var d = dist(k.x, k.y, s.x, s.y); if(d < 20 && s.h < 14){ s.x += (s.x - k.x)/(d || 1)*(20 - d); s.y += (s.y - k.y)/(d || 1)*(20 - d); if(!(s.bump > s.t)){ s.bump = s.t + 5; toast('👋 ' + k.n + ': Oops, hello!'); } } });
  }
  if(S && !overlay && S.mode){ if(s.num) numTick(dt); else if(s.hoc) hocTick(dt); else if(s.show){ s.show.t -= dt; if(speed() > (easy() ? 120 : 175) && !s.show.done.race) move('race', 6); if(s.show.t <= 0 && !s.h && !s.spin) judges(); } }
  if(!S) return true; s.cx = lerp(s.cx, s.x, Math.min(1, dt*3.4)); s.cy = lerp(s.cy, s.y, Math.min(1, dt*3.4)); pal(dt); labels(); bar(); return true;
}
function kidsAt(t){ if(S.zam || S.hoc) return []; return KIDS.slice(0, S.num || S.show ? 0 : LOW ? 3 : 4).map(function(k, i){ var u = -(t*k.s + k.p), x = CX + Math.cos(u)*(W/2 - 20)*k.r, y = CY + Math.sin(u)*(H/2 - 16)*k.r, vx = Math.sin(u)*(W/2 - 20)*k.r, vy = -Math.cos(u)*(H/2 - 16)*k.r; return {x:x, y:y, a:Math.atan2(vy, vx), f:k.f, n:k.n, ph:t*.8 + i, i:i}; }); }
function labels(){ var a = $('padA'), b = $('padB'), s = S, x = s.zam ? 'HORN' : s.hoc ? 'SHOOT' : s.h > 0 && !s.peng ? 'TURN' : 'JUMP', y = s.zam || s.hoc ? '' : s.spin ? s.spin.arms ? 'ARMS IN' : 'STOP' : 'SPIN'; if(a.hidden) a.hidden = false; if(a.textContent !== x) a.textContent = x; if(b.hidden !== !y) b.hidden = !y; if(y && b.textContent !== y) b.textContent = y; }
function bar(){
  if(!S) return; var L = S.mode ? [['stop', '✖ Stop']] : [['menu', '⛸️ What to do'], ['leave', '🚪 Leave the ice']], b = $('boatBar'), key; if(!S.zam && !S.hoc && !S.peng) L.splice(1, 0, ['swan', '🦢 Swan']); key = 'rink' + L.map(function(w){ return w[0]; }).join(); b.hidden = false; if(b.dataset.key === key) return; b.dataset.key = key; b.innerHTML = '';
  L.forEach(function(w){ var c = el('button', '', w[1]); c.className = 'chip'; c.type = 'button'; c.onclick = function(ev){ ev.stopPropagation(); if(!S) return; Audio_.blip(700); if(w[0] === 'stop') stop(); else if(w[0] === 'menu'){ S.goal = null; menu(); } else if(w[0] === 'swan') swan(); else close(); }; b.appendChild(c); });
}
function down(e){ if(!S) return; var p; if(S.three){ p = Town3D.hallAt(e.clientX, e.clientY); if(!p) return; } else p = [S.fx0 + (e.clientX - VW/2)/S.z, S.fy0 + (e.clientY - VH*.55)/S.z]; if(!S.zam && dist(p[0], p[1], HUT[0], HUT[1]) < 60) return cocoa(); var q = edge(p[0], p[1]); if(q.d > -16){ p[0] -= q.x*(q.d + 16); p[1] -= q.y*(q.d + 16); } S.goal = [p[0], p[1], 0]; }

/* ============================ FRIENDS ON THE OTHER IPAD ============================ */
function here(){ if(!API.on || !S) return 0; var s = S; return [Math.round(s.x), Math.round(s.y), +wrapA(s.a + (s.spin ? s.spin.a : s.rot)).toFixed(2), Math.round(s.h), s.zam ? 5 : s.fall > 0 ? 4 : s.spin ? s.spin.arms ? 2 : 3 : s.swan > 0 ? 1 : 0, s.peng && !s.hoc && !s.zam ? 1 : 0]; }
function ok(q){ return Array.isArray(q) && q.length === 6 && q.every(function(v){ return typeof v === 'number' && isFinite(v); }) ? q : null; }
function pal(dt){ if(Net.st !== 'on'){ pals = {}; return; } var seen = {}; peerList().forEach(function(p){ var q = ok(p.s.ik), o, k = Math.min(1, dt*8); if(!q) return; seen[p.role] = 1; o = pals[p.role]; if(!o || dist(o.x, o.y, q[0], q[1]) > 260){ if(!o) toast('⛸️ ' + tagName(p.s) + ' is on the ice!'); o = pals[p.role] = {x:q[0], y:q[1], a:q[2], h:0, ph:0}; } o.mv = dist(o.x, o.y, q[0], q[1]) > 3; o.x += (q[0] - o.x)*k; o.y += (q[1] - o.y)*k; o.h += (clamp(q[3], 0, 70) - o.h)*Math.min(1, dt*12); o.m = q[4]; o.pg = q[5]; if(q[4] === 2 || q[4] === 3) o.a = wrapA(o.a + (q[4] === 3 ? 15 : 7.5)*dt); else o.a = wrapA(o.a + wrapA(q[2] - o.a)*k); if(o.mv) o.ph += dt; o.s = p.s; }); Object.keys(pals).forEach(function(r){ if(!seen[r]) delete pals[r]; }); }

/* ============================ THE PICTURE ============================ */
function skater(P, T, B, x, y, h, a, f, o){
  P.push({x:x, y:y, h:h + 1.4, a:a, f:f, ph:o.ph, me:o.me, skate:1, leg:o.leg || 0, tilt:o.tilt || 0, roll:o.roll || 0, wave:o.wave, sit:o.sit, up:o.up}); B.push([x, y, 10/(1 + h*.02)]);
  if(o.pg) T.push({k:'rink:pen', x:x + Math.cos(a)*13, y:y + Math.sin(a)*13, a:a, s:.62});
  if(o.st){ var c = Math.cos(a), s = Math.sin(a); T.push({k:'rink:stick', x:x + s*-5, y:y + c*5, a:a - (o.sw > 0 ? Math.sin(o.sw/.3*Math.PI)*.9 : 0), h:0}); }
}
function draw(g, t){
  if(!S) return; var s = S, T = [], P = [], B = [], tall = VH > VW, dk = Life.dark(), i, q, white = Life.white(), low = innerHeight < 480, far = tall ? 300 : 215, up = tall ? 215 : 158;
  if(s.zam){ s.zam.c.forEach(function(c){ T.push({k:'rink:scr', x:c.x, y:c.y, a:(c.x*7 + c.y*3) % 6}); }); T.push({k:'rink:zam', x:s.x, y:s.y, a:s.a}); B.push([s.x, s.y, 26]); P.push({x:s.x - Math.cos(s.a)*8, y:s.y - Math.sin(s.a)*8, h:13, a:s.a, f:Life.me(), ph:t, me:1, sit:1, tilt:.001}); }
  else {
    s.marks.forEach(function(m){ T.push({k:'rink:mark', x:m[0], y:m[1], a:m[2]}); }); var sp = speed(), a = s.a + (s.spin ? s.spin.a : s.rot), sw = s.swan > 0 ? Math.min(1, Math.min(s.swan, 2.6 - s.swan)*3) : 0;
    skater(P, T, B, s.x, s.y, s.h, a, Life.me(), {me:1, ph:t, sit:s.fall > .35, leg:sw ? sw*1.15 : s.h > 0 || s.spin ? .25 : s.push > 0 ? Math.sin(s.ph*6)*.62 : .12, tilt:sw ? -.75*sw : s.fall > 0 ? .02 : s.peng ? -.1 : -Math.min(.16, sp*.0009), roll:s.lean, pg:s.peng && !s.hoc, st:s.hoc, sw:s.sw, wave:sw > .5 || !!(s.spin && !s.spin.arms) });
  }
  kidsAt(s.t).forEach(function(k){ skater(P, T, B, k.x, k.y, 0, k.a, k.f, {ph:t, leg:Math.sin(k.ph*5)*.5, tilt:-.08, roll:-.06, wave:dist(k.x, k.y, s.x, s.y) < 60, pg:k.i === 2}); });
  if(s.hoc){ q = s.hoc; T.push({k:'rink:goal', x:GX, y:CY, a:0}, {k:'rink:puck', x:q.x, y:q.y, a:0}); skater(P, T, B, GX - 12, q.gy, 0, Math.PI, KIDS[1].f, {ph:t, leg:Math.sin(t*8)*.25, st:1}); }
  if(s.num) s.num.at.forEach(function(p){ if(!p.no) T.push({k:'rink:tile', x:p.x, y:p.y, a:0, c:p.yes ? '#6ee6a0' : '#ffd479'}); });
  P.push({x:CX + 46, y:H + 30, h:0, a:-Math.PI/2 + Math.sin(t*.5)*.3, f:{skin:'#e8b896', hair:'#3a2418', style:'pony', shirt:'#2f9fc0', beanie:1, hatC:'#2f9fc0'}, ph:t, wave:s.t < 5 || !!(s.pop && s.pop.k < 1.5)}); if(s.show) [[-40, '#e86a8f'], [0, '#4a6b52'], [40, '#8a5fc4']].forEach(function(j, i){ P.push({x:CX + j[0], y:-30, h:0, a:Math.PI/2, f:{skin:['#f0cfb4', '#c68a5e', '#8d5a3b'][i], hair:['#b5532a', '#d9d4cc', '#1a1a22'][i], style:['bun', 'short', 'curly'][i], shirt:j[1]}, ph:t + i, wave:!!s.pop}); });
  Object.keys(pals).forEach(function(k){ var o = pals[k]; if(!o.s) return; if(o.m === 5){ T.push({k:'rink:zam', x:o.x, y:o.y, a:o.a}); return; } skater(P, T, B, o.x, o.y, o.h, o.a, Life.look(o.s), {ph:t, leg:o.m === 1 ? 1.1 : o.mv ? Math.sin(o.ph*6)*.6 : .1, tilt:o.m === 1 ? -.75 : -.05, sit:o.m === 4, pg:o.pg, wave:o.m === 1 || o.m === 3}); });
  // always looking north, so left stays left
  s.wide = (s.wide || 0) + ((s.num ? 1 : 0) - (s.wide || 0))*.05; var wd = s.wide, cam = {x:lerp(s.cx, CX, .28 + wd*.5), y:lerp(s.cy, CY, wd*.75) + far + wd*(tall ? 210 : 75), h:up + wd*(tall ? 250 : 170), a:-Math.PI/2, p:-.5 - wd*.2, tan:.5 + wd*.08}, day_ = white ? ['#dfeaf2', '#8fbce0'] : ['#d3ecf8', '#58aee8'], ni = ['#33447a', '#0a1030'];
  s.three = !!(window.Town3D && Town3D.era && Town3D.era(t, {ground:white ? 'rink:g1' : 'rink:g0', sky:[mixc(day_[0], ni[0], dk), mixc(day_[1], ni[1], dk)], cam:cam, things:T, people:P, cars:[], blobs:B, goal:s.goal, fog:1300, dk:dk*.62}));
  function at(x, y, h){ if(s.three) return Town3D.airProj(x, y, h); return {x:(x - s.fx0)*s.z + VW/2, y:(y - s.fy0)*s.z + VH*.55 - h*s.z, k:s.z}; }
  if(!s.three) flat(g, t, T, P, dk);
  s.fx.forEach(function(p){ var q = at(p.x, p.y, p.h); if(!q) return; g.globalAlpha = Math.max(0, 1 - p.t/1.4); g.fillStyle = p.c; g.beginPath(); g.arc(q.x, q.y, 2 + q.k*1.3, 0, 7); g.fill(); }); g.globalAlpha = 1;
  if(white){ g.fillStyle = 'rgba(255,255,255,.8)'; for(i=0; i<(LOW ? 18 : 46); i++){ g.beginPath(); g.arc((i*173 + Math.sin(t*.7 + i)*24 + VW) % VW, (i*97 + t*(26 + i % 5*7)) % VH, 1.4 + i % 3*.6, 0, 7); g.fill(); } }
  g.textAlign = 'center'; if(s.num) s.num.at.forEach(function(p){ if(p.no) return; var q = at(p.x, p.y, 30), z; if(!q) return; z = clamp(34*q.k, 24, 54); g.font = '700 ' + Math.round(z) + 'px Comfortaa, sans-serif'; var w = g.measureText(p.v).width + 26; q.x = clamp(q.x, w/2 + 8, VW - w/2 - 8); g.fillStyle = p.yes ? '#1f8a55' : 'rgba(3,24,43,.88)'; roundRect(g, q.x - w/2, q.y - z*.9, w, z*1.3, 14); g.fill(); g.strokeStyle = '#ffd479'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#fff'; g.fillText(p.v, q.x, q.y + z*.12); });
  Object.keys(pals).forEach(function(k){ var o = pals[k], q = o.s && at(o.x, o.y, 36 + o.h); if(q) drawFriendTag(g, q.x, q.y - 6, o.s); });
  if(s.hoc && !s.hoc.has && s.hoc.wait <= 0){ q = at(s.hoc.x, s.hoc.y, 16 + Math.sin(t*6)*3); if(q){ g.fillStyle = '#ffd479'; g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(q.x - 8, q.y - 13); g.lineTo(q.x + 8, q.y - 13); g.fill(); } }
  // one line at the top says what counts right now
  var top = '', y = low ? 86 : tall ? 176 : 118; if(s.num) top = s.num.t + (s.num.t[0] === 'F' ? '' : ' = ?') + '    ' + Math.min(s.num.of, s.num.i + 1) + '/' + s.num.of; else if(s.hoc) top = '🏒 ' + s.hoc.goals + ' of 5'; else if(s.show) top = '🎭 ' + Math.max(0, Math.ceil(s.show.t)) + ' s    ⭐ ' + s.show.k + (s.show.k === 1 ? ' move' : ' moves'); else if(s.zam) top = '🚜 ' + Math.floor((1 - s.zam.c.length/s.zam.tot)*100) + ' %';
  if(top){ g.font = '700 ' + (low ? 20 : 26) + 'px Comfortaa, sans-serif'; i = g.measureText(top).width + 40; g.fillStyle = 'rgba(3,24,43,.8)'; roundRect(g, VW/2 - i/2, y, i, low ? 34 : 44, 16); g.fill(); g.fillStyle = '#fff'; g.fillText(top, VW/2, y + (low ? 24 : 31)); if(s.zam){ g.fillStyle = 'rgba(255,255,255,.25)'; roundRect(g, VW/2 - 110, y + (low ? 38 : 50), 220, 10, 5); g.fill(); g.fillStyle = '#7fe6ff'; roundRect(g, VW/2 - 110, y + (low ? 38 : 50), Math.max(10, 220*(1 - s.zam.c.length/s.zam.tot)), 10, 5); g.fill(); } }
  if(s.sayT > 0 && !overlay) words(g, s.say, y + (top ? low ? 52 : 74 : 0), low);
  if(s.pop){ i = at(s.x, s.y, 58 + s.h); if(i){ g.globalAlpha = clamp((1.8 - s.pop.k)*2, 0, 1); shadowText(g, s.pop.t, clamp(i.x, 120, VW - 120), Math.max(y + 60, i.y - s.pop.k*22), low ? 24 : 32, s.pop.c); g.globalAlpha = 1; } }
}
function words(g, t, y, low){ var z = low ? 14 : 17, m = Math.min(VW - 40, 560), L = [], l = '', i; g.font = '700 ' + z + 'px Nunito, sans-serif'; t.split(' ').forEach(function(w){ if(g.measureText(l + ' ' + w).width > m - 30){ L.push(l); l = w; } else l = l ? l + ' ' + w : w; }); L.push(l); var w = 0; L.forEach(function(x){ w = Math.max(w, g.measureText(x).width); }); g.fillStyle = 'rgba(3,24,43,.72)'; roundRect(g, VW/2 - w/2 - 16, y, w + 32, L.length*(z + 6) + 12, 13); g.fill(); g.fillStyle = '#eaf9ff'; g.textAlign = 'center'; for(i=0; i<L.length; i++) g.fillText(L[i], VW/2, y + z + 5 + i*(z + 6)); }
function hex(c){ var v = parseInt(c.slice(1), 16); return [v >> 16, v >> 8 & 255, v & 255]; }
function mixc(a, b, k){ a = hex(a); b = hex(b); return '#' + a.map(function(v, i){ return ('0' + Math.round(v + (b[i] - v)*k).toString(16)).slice(-2); }).join(''); }
/* the simple picture from above, for an iPad without 3D */
function flat(g, t, T, P, dk){
  var s = S, z = s.z = s.num ? Math.min(VW/(VH > VW ? 300 : 800), VH/620) : clamp(Math.min(VW/560, VH/420), .72, 1.9), X, Y; s.fx0 = s.num ? CX : s.cx; s.fy0 = s.num ? CY - 10 : s.cy; X = function(x){ return (x - s.fx0)*z + VW/2; }; Y = function(y){ return (y - s.fy0)*z + VH*.55; }; g.fillStyle = Life.white() ? mixc('#eef4f8', '#4a5a86', dk) : mixc('#8cc474', '#33506a', dk); g.fillRect(0, 0, VW, VH);
  function rink(o, c){ g.fillStyle = c; g.beginPath(); rim(o, 8).forEach(function(p, i){ if(i) g.lineTo(X(p[0]), Y(p[1])); else g.moveTo(X(p[0]), Y(p[1])); }); g.closePath(); g.fill(); } rink(12, '#d9453f'); rink(8, '#ffffff'); rink(0, mixc('#d8effa', '#7f9fd0', dk)); g.strokeStyle = 'rgba(217,69,63,.5)'; g.lineWidth = 4*z; g.beginPath(); g.moveTo(X(CX), Y(0)); g.lineTo(X(CX), Y(H)); g.stroke(); g.strokeStyle = 'rgba(74,120,194,.5)'; g.beginPath(); g.arc(X(CX), Y(CY), 52*z, 0, 7); g.stroke();
  function ic(c, x, y, px){ g.fillStyle = '#000'; g.font = Math.round(px*z) + 'px serif'; g.textAlign = 'center'; g.fillText(c, X(x), Y(y)); } for(var i=0; i<8; i++) ic('🌲', 30 + i*100, -40 - (i % 2)*24, 40); ic('🏠', HUT[0], HUT[1], 54); ic('☕', HUT[0] + 34, HUT[1] + 6, 22);
  T.forEach(function(o){ var x = X(o.x), y = Y(o.y), c = Math.cos(o.a), q = Math.sin(o.a); if(o.k === 'rink:mark'){ g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.4*z; g.beginPath(); g.moveTo(x - c*5*z, y - q*5*z); g.lineTo(x + c*5*z, y + q*5*z); g.stroke(); } else if(o.k === 'rink:scr'){ g.strokeStyle = 'rgba(110,150,190,.55)'; g.lineWidth = 2*z; for(var k=-1; k<2; k++){ g.beginPath(); g.moveTo(x - c*18*z - q*k*10*z, y - q*18*z + c*k*10*z); g.lineTo(x + c*18*z - q*k*10*z, y + q*18*z + c*k*10*z); g.stroke(); } } else if(o.k === 'rink:zam'){ g.save(); g.translate(x, y); g.rotate(o.a); g.fillStyle = '#3f86c4'; roundRect(g, -28*z, -17*z, 56*z, 34*z, 6*z); g.fill(); g.fillStyle = '#fff'; g.fillRect(4*z, -13*z, 20*z, 26*z); g.restore(); } else if(o.k === 'rink:puck'){ g.fillStyle = '#1d232b'; g.beginPath(); g.arc(x, y, 5*z, 0, 7); g.fill(); } else if(o.k === 'rink:goal'){ g.strokeStyle = '#d9302f'; g.lineWidth = 4*z; g.strokeRect(x, y - GW*z, 22*z, GW*2*z); } });
  P.slice().sort(function(a, b){ return a.y - b.y; }).forEach(function(p){ Life.person(g, X(p.x), Y(p.y), z*1.15, p.f, {ph:p.ph, h:p.h, dir:Math.cos(p.a) >= 0 ? 1 : -1, wave:p.wave, mv:Math.abs(p.leg || 0) > .3}); }); T.forEach(function(o){ if(o.k === 'rink:pen') ic('🐧', o.x, o.y + 6, 26); else if(o.k === 'rink:stick') ic('🏒', o.x + Math.cos(o.a)*12, o.y - 2, 20); });
}

/* ============================ 3D THINGS ============================ */
function mesh(M, k){
  var i, j, P, Q, a, q;
  if(k === 'rink:g1' || k === 'rink:g0'){
    var w = k === 'rink:g1', gr = w ? '#eef4f8' : '#86bf6e', ice = '#d5edf9'; M.soft = 0; M.flat(-900, -800, 2560, 800 - 40, gr, -.6); M.flat(-900, H + 40, 2560, 560, gr, -.6); M.flat(-900, -40, 860, H + 80, gr, -.6); M.flat(W + 40, -40, 860, H + 80, gr, -.6);
    P = rim(40); Q = rim(0); for(i=0; i<P.length; i++){ j = (i + 1) % P.length; M.quad([P[i][0], -.3, P[i][1]], [P[j][0], -.3, P[j][1]], [Q[j][0], -.3, Q[j][1]], [Q[i][0], -.3, Q[i][1]], [0, 1, 0], M.col(w ? '#dbe6ee' : '#e9e2d2')); M.tri([CX, 0, CY], [Q[i][0], 0, Q[i][1]], [Q[j][0], 0, Q[j][1]], [0, 1, 0], M.col(ice)); } [[-40, -40], [W - 75, -40], [-40, H - 75], [W - 75, H - 75]].forEach(function(c){ M.flat(c[0], c[1], 115, 115, gr, -.9); });
    // the pool is still down there: blue tiles along the edge, and lines painted for the winter
    Q = rim(-6); P = rim(0); for(i=0; i<P.length; i++){ j = (i + 1) % P.length; M.quad([P[i][0], .25, P[i][1]], [P[j][0], .25, P[j][1]], [Q[j][0], .25, Q[j][1]], [Q[i][0], .25, Q[i][1]], [0, 1, 0], M.col(i % 2 ? '#4fb3d8' : '#8fd3ea')); } M.flat(CX - 2.5, 8, 5, H - 16, '#eba3a0', .2); [[-130], [130]].forEach(function(b){ M.flat(CX + b[0] - 2, 8, 4, H - 16, '#a3bfe6', .2); }); for(i=0; i<(LOW ? 18 : 36); i++){ a = i/(LOW ? 18 : 36)*TAU; q = (i + 1)/(LOW ? 18 : 36)*TAU; M.quad([CX + Math.cos(a)*50, .22, CY + Math.sin(a)*50], [CX + Math.cos(q)*50, .22, CY + Math.sin(q)*50], [CX + Math.cos(q)*53, .22, CY + Math.sin(q)*53], [CX + Math.cos(a)*53, .22, CY + Math.sin(a)*53], [0, 1, 0], M.col('#a3bfe6')); }
    // the boards all around, with a red rail
    P = rim(3); for(i=0; i<P.length; i++){ j = (i + 1) % P.length; if(Math.abs(P[i][0] - CX) < W/2 && P[i][1] > H && P[j][1] > H){ /* the long side near you, with a gate in the middle */ [[P[i][0], CX + 24], [CX - 24, P[j][0]]].forEach(function(e){ wall([e[0], P[i][1]], [e[1], P[j][1]]); }); } else wall(P[i], P[j]); }
    // lights on a string, all the way around
    var L = rim(30, 2), bc = ['#ff4d4d', '#ffd23f', '#4fd06a', '#4fa8ff', '#ff8ad0'], nb = 0; for(i=0; i<L.length; i++){ j = (i + 1) % L.length; var A_ = L[i], B_ = L[j], len = dist(A_[0], A_[1], B_[0], B_[1]); if(len < 20) continue; if(A_[1] > H && B_[1] > H) continue; var parts = Math.max(1, Math.round(len/130)), u; for(u=0; u<parts; u++){ var p0 = [lerp(A_[0], B_[0], u/parts), lerp(A_[1], B_[1], u/parts)], p1 = [lerp(A_[0], B_[0], (u + 1)/parts), lerp(A_[1], B_[1], (u + 1)/parts)], m = LOW ? 4 : 9, v; M.stick([p0[0], 0, p0[1]], [p0[0], 62, p0[1]], 1.5, '#6b4a32'); M.em = 0; for(v=0; v<m; v++){ var h0 = 61 - Math.sin(v/m*Math.PI)*13, h1 = 61 - Math.sin((v + 1)/m*Math.PI)*13; M.stick([lerp(p0[0], p1[0], v/m), h0, lerp(p0[1], p1[1], v/m)], [lerp(p0[0], p1[0], (v + 1)/m), h1, lerp(p0[1], p1[1], (v + 1)/m)], .35, '#3a4048'); M.em = 3; M.ball(lerp(p0[0], p1[0], v/m), h0 - 2.4, lerp(p0[1], p1[1], v/m), 2.2, bc[nb++ % 5], 6, 4); M.em = 0; } } }
    // the warm hut, the pool house, the yellow slide nobody uses in winter
    M.soft = 3; house(HUT[0] - 42, HUT[0] + 42, -100, -58, 40, '#b5704a', w ? '#ffffff' : '#7a4a2a'); M.em = 2; M.box(HUT[0] - 26, HUT[0] + 26, 14, 32, -58, -56.6, '#ffdf9a'); M.em = 0; M.box(HUT[0] - 32, HUT[0] + 32, 11, 14, -57, -48, '#7a4a2a'); [-16, 0, 16].forEach(function(x){ M.cone(HUT[0] + x, 14, 19, -52, 1.9, 2.4, '#ffffff', 8); });
    house(540, 690, -150, -84, 52, '#cfe9ff', w ? '#ffffff' : '#2f8f8a'); for(i=0; i<4; i++){ M.em = 2; M.box(556 + i*34, 576 + i*34, 18, 38, -84, -82.8, '#ffeab0'); M.em = 0; }
    M.stick([-46, 0, 120], [-46, 58, 120], 2, '#8d98a2'); M.stick([-46, 0, 144], [-46, 58, 144], 2, '#8d98a2'); for(i=1; i<7; i++) M.stick([-46, i*8, 120], [-46, i*8, 144], .9, '#8d98a2'); for(i=0; i<8; i++){ var x0 = -44 + i*5, x1 = x0 + 5, y0 = 54 - i*i*.8, y1 = 54 - (i + 1)*(i + 1)*.8; if(y1 < 8) break; M.quad([x0, y0, 122], [x1, y1, 122], [x1, y1, 142], [x0, y0, 142], [.6, .8, 0], M.col(w ? '#fffbe6' : '#ffd23f')); }
    // benches, trees and snowmen
    [[120, -34], [200, -34], [455, -34]].forEach(function(b){ M.box(b[0] - 24, b[0] + 24, 6, 9, b[1] - 5, b[1] + 5, '#a5714a'); M.box(b[0] - 20, b[0] - 16, 0, 6, b[1] - 4, b[1] + 4, '#6b4a32'); M.box(b[0] + 16, b[0] + 20, 0, 6, b[1] - 4, b[1] + 4, '#6b4a32'); });
    [[-90, -70, 1.2], [20, -140, 1.5], [130, -170, 1.3], [210, -130, 1.1], [420, -170, 1.6], [480, -120, 1], [760, -120, 1.4], [840, -40, 1.2], [860, 110, 1.4], [880, 260, 1.1], [850, 400, 1.3], [-110, 80, 1.3], [-120, 230, 1.5], [-90, 380, 1.1], [600, -230, 1.7], [300, -230, 1.8], [-10, -260, 1.7], [900, -200, 1.8]].forEach(function(t){ M.cone(t[0], 0, 12*t[2], t[1], 4*t[2], 3.4*t[2], '#6b4a32', 7, 0); for(j=0; j<3; j++) M.cone(t[0], (9 + j*17)*t[2], (38 + j*18)*t[2], t[1], (25 - j*6)*t[2], (j === 2 ? 0 : 7)*t[2], w && j === 2 ? '#ffffff' : ['#2f6b47', '#37784f', '#418759'][j], LOW ? 7 : 11, 0); });
    if(w){ [[66, -46, 1], [724, -46, 1.15]].forEach(function(s){ M.ball(s[0], 9*s[2], s[1], 11*s[2], '#ffffff'); M.ball(s[0], 24*s[2], s[1], 8*s[2], '#ffffff'); M.ball(s[0], 36*s[2], s[1], 6*s[2], '#ffffff'); M.cone(s[0], 41*s[2], 50*s[2], s[1], 4.4*s[2], 4.4*s[2], '#22262e', 9); M.cone(s[0], 41*s[2], 42*s[2], s[1], 6.6*s[2], 6.6*s[2], '#22262e', 9); [-2, 2].forEach(function(e){ M.ball(s[0] + e*s[2], 37.5*s[2], s[1] + 5.4*s[2], .9, '#22262e', 5, 4); }); M.stick([s[0], 35.5*s[2], s[1] + 5*s[2]], [s[0] + 1, 35*s[2], s[1] + 11*s[2]], 1, '#ff8a2f'); }); }
  }
  function wall(p, q){ var l = dist(p[0], p[1], q[0], q[1]), nx, nz; if(l < .5) return; nx = (q[1] - p[1])/l; nz = -(q[0] - p[0])/l; [[0, 13, '#ffffff', 0], [13, 15.5, '#d9453f', 0], [0, 2.5, '#ffd23f', .15]].forEach(function(b){ [[0, 1], [4, -1]].forEach(function(s){ var o = s[0] + b[3]*s[1]*-1, c = M.col(b[2]), ox = -nx*0 + (s[0] ? nx*o*-1 : nx*b[3]), oz = s[0] ? nz*o*-1 : nz*b[3]; M.quad([p[0] + ox, b[0], p[1] + oz], [q[0] + ox, b[0], q[1] + oz], [q[0] + ox, b[1], q[1] + oz], [p[0] + ox, b[1], p[1] + oz], [nx*s[1], 0, nz*s[1]], c); }); }); M.quad([p[0], 15.5, p[1]], [q[0], 15.5, q[1]], [q[0] - nx*4, 15.5, q[1] - nz*4], [p[0] - nx*4, 15.5, p[1] - nz*4], [0, 1, 0], M.col('#e8645e')); }
  function house(x0, x1, z0, z1, h, c, r){ M.box(x0, x1, 0, h, z0, z1, c); M.gable(x0 - 5, x1 + 5, h, 24, z0 - 5, z1 + 5, r, c); }
  if(k === 'rink:mark') M.flat(-5, -.5, 10, 1, '#ffffff', .35).flat(-5, -3.2, 10, .8, '#f4fbff', .35);
  if(k === 'rink:scr'){ M.soft = 0; [[-20, -14, .3], [-16, 2, -.2], [-18, 14, .1], [-12, -4, .5]].forEach(function(q){ M.at(0, 0, q[2]); M.flat(q[0], q[1], 38, 1.5, '#9dbdd8', .4); M.off(); }); M.disc(8, 6, 9, '#c3dcec', .3, 9); M.disc(-10, -8, 7, '#c3dcec', .3, 9); }
  if(k === 'rink:puck'){ M.soft = 0; M.cone(0, .4, 3.4, 0, 5, 5, '#1d232b', 12); M.disc(0, 0, 5, '#323a44', 3.4, 12); }
  if(k === 'rink:tile'){ M.disc(0, 0, 25, {s:0}, .5, 24); M.disc(0, 0, 20, '#fff7e0', .7, 24); }
  if(k === 'rink:goal'){ [-GW, GW].forEach(function(z){ M.stick([0, 0, z], [0, 30, z], 1.7, '#e0302f'); M.stick([0, 30, z], [20, 0, z], 1.1, '#e0302f'); }); M.stick([0, 30, -GW], [0, 30, GW], 1.7, '#e0302f'); M.stick([20, 1, -GW], [20, 1, GW], 1.1, '#e0302f'); for(i=0; i<=(LOW ? 6 : 12); i++){ a = -GW + i/(LOW ? 6 : 12)*GW*2; M.stick([0, 30, a], [20, 0, a], .3, '#ffffff'); } for(i=1; i<5; i++) M.stick([i*4, 30 - i*6, -GW], [i*4, 30 - i*6, GW], .3, '#ffffff'); }
  if(k === 'rink:stick'){ M.stick([3, 17, 0], [15, 1.5, 0], .8, '#c98a4b'); M.stick([14, 1.4, 0], [20, 1.4, 2.5], 1.1, '#2a2f38'); }
  if(k === 'rink:pen'){ M.ball(0, 11, 0, 7, '#22283a', 14, 10, 0, 1, 10.5, 7.5); M.ball(-2.4, 10, 0, 5.6, '#ffffff', 12, 9, 0, 1, 8.6, 6); M.ball(0, 23, 0, 5.8, '#22283a'); [-2.2, 2.2].forEach(function(z){ M.ball(-3.6, 24, z, 2.6, '#ffffff', 8, 6); M.ball(-5.6, 24.4, z*.95, 1, '#111111', 6, 4); M.ball(-1, 1.2, z*1.5, 3.4, '#ff9a2f', 8, 5, 0, 1, 1.3, 2); M.stick([2, 17, z*3], [7, 19, z*3.2], 1.5, '#22283a'); }); M.hull([[-9, 22, 22.6, .5], [-5.5, 21, 23.4, 1.6]], '#ff9a2f'); M.lathe(0, 0, [[5.6, 18], [6.2, 19], [5.4, 20.4]], '#d9302f', 10); }
  if(k === 'rink:zam'){ M.soft = 2.5; M.box(-28, 30, 6, 17, -16, 16, '#3f86c4'); M.box(2, 29, 17, 33, -14, 14, '#ffffff'); M.box(2.4, 29.4, 22, 26, -14.6, 14.6, '#d9453f'); M.box(-24, -20, 17, 29, -10, 10, '#2a2f38'); M.box(-20, -8, 15, 18, -9, 9, '#2a2f38'); M.box(-38, -27, .8, 8, -20, 20, '#f2b632'); M.box(-37, -28, .5, 1.5, -21, 21, '#7a858f'); [[-17, 17], [17, 17], [-17, -17], [17, -17]].forEach(function(p){ M.wheel(p[0], 7, p[1], 7, 2.4, '#23272d', '#dfe6ea'); }); M.stick([-2, 17, 0], [-6, 27, 0], .9, '#2a2f38'); M.wheel(-6, 27, 0, .1, .1, '#2a2f38'); M.em = 2; [-9, 9].forEach(function(z){ M.ball(30, 13, z, 2.3, '#fff6c8', 8, 6); }); M.em = 3; M.ball(16, 35, 0, 2.4, '#ffb02e', 8, 6); M.em = 0; }
  // in sizes of a person: these move with the legs
  if(k === 'rink:skates') for(i=-1; i<2; i+=2){ M.soft = 0; M.part = i < 0 ? 1 : 2; M.lathe(.004, i*.066, [[.05, .0], [.058, .05], [.056, .12], [.062, .165], [.05, .17]], '#ffffff', LOW ? 7 : 10); M.ball(.045, .035, i*.066, .07, '#ffffff', 8, 5, 0, 1, .04, .05); M.box(-.075, .125, -.062, -.03, i*.066 - .009, i*.066 + .009, '#aab8c4'); M.box(-.05, -.03, -.04, .01, i*.066 - .012, i*.066 + .012, '#8896a4'); M.box(.06, .08, -.04, .01, i*.066 - .012, i*.066 + .012, '#8896a4'); }
}

API.open = open; API.close = close; API.go = go; API.tick = tick; API.draw = draw; API.down = down; API.A = A; API.B = B; API.bar = bar; API.mesh = mesh; API.winter = winter; API.here = here; API.speed = function(){ return S ? S.zam ? S.zam.v : S.h > 0 || S.fall > 0 ? 0 : speed() : 0; }; API.machine = function(){ return !!(S && S.zam); };
API.together = function(){ return !!(S && Object.keys(pals).length); };
API._ = function(){ return {S:S, pals:pals, show:show, nums:nums, hockey:hockey, machine:machine, cocoa:cocoa, menu:menu, swan:swan, stop:stop, judges:judges, edge:edge, data:data}; };
})();
