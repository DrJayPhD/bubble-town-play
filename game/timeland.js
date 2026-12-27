/* ============================================================
   Bubble Town: more to do long ago. Adds to the places in times.js.

     DINO   over the river is Stomper's valley. He is a T. rex who is
            awake. Hide in big ferns, a hollow log or the cave. If he
            finds you, he sniffs, and sneezes. Nobody gets hurt.
            In the cave: crystals that sing (remember the song), and a
            wall for hand prints. The prints stay there
     PAST   paddle a canoe to the nets, pull a net when there are enough
            fish, and find the animal inside a piece of wood
   About PAST, see the note in times.js: skilled people at work, no
   costumes, no invented words, and no copies of masks or holy things.
   Saved in save.town.life.time (wall). Plain Safari 12 JavaScript.
   ============================================================ */
(function(){
"use strict";
if(window.TimeLand) return;
var TAU = Math.PI*2, LOW = !!window.LEGACY, API = window.TimeLand = {}, E = Times.ERAS, D = E.dino, P_ = E.past;
var DOOR = [1560, 186], ROOM = [3000, 300], RIVER = [1040, 1120], BRIDGE = [445, 495];
var HIDE = [{x:1250, y:235, n:'ferns'}, {x:1400, y:520, n:'log'}, {x:1800, y:535, n:'ferns'}, {x:1910, y:200, n:'ferns'}, {x:1560, y:192, n:'cave', r:52}];
var WALK = [[1250, 400], [1480, 310], [1740, 320], [1920, 420], [1700, 440], [1450, 420]];
var GEM = [['#ff5a7a', 330], ['#ffd23f', 415], ['#5fe08a', 494], ['#5fb8ff', 587], ['#c58aff', 659]];
var STAMP = ['hand', 'dino', 'sun', 'fish', 'star'], PAINT = ['#b8432f', '#e8a02e', '#f7efe0', '#2b2420', '#7a4a9a'];
function $(x){ return document.getElementById(x); }
function el(t, css, x){ var e = document.createElement(t); if(css) e.style.cssText = css; if(x !== undefined) e.textContent = x; return e; }
function easy(){ return save.mode === 'easy'; }
function rn(n){ return Math.floor(Math.random()*n); }
function dist(a, b, c, d){ return Math.hypot(a - c, b - d); }
function mix(a){ for(var i=a.length - 1; i>0; i--){ var k = rn(i + 1), t = a[i]; a[i] = a[k]; a[k] = t; } return a; }
function wall(){ var d = Times._().d; if(!Array.isArray(d.wall)) d.wall = []; return d.wall; }
function gemAt(i){ return [3016 + i*29, 196 + i*3]; }

/* ============================ WHO AND WHAT ============================ */
D.w = 2050; D.room = {x:3000, g:'era:g:cave', sky:['#2a2030', '#120d1c']};
D.npc.push({id:'pip', k:'era:pip', x:1650, y:205, a:2, r:12, n:'Fuzzy', ic:'🍒', lh:26, sway:1}, {id:'cave', none:1, flat:1, x:DOOR[0], y:DOOR[1], a:0, r:1, n:'Cave', ic:'🔦', lh:92, chip:'🔦 Go into the cave', go:function(S){ door(S, 1); }},
  {id:'gems', none:1, flat:1, deck:1, x:3070, y:232, a:0, r:1, n:'Singing crystals', ic:'💎', lh:74}, {id:'wall', none:1, flat:1, deck:1, x:2900, y:206, a:0, r:1, n:'Rock wall', ic:'✋', lh:104}, {id:'out', none:1, flat:1, deck:1, x:3178, y:312, a:0, r:1, n:'Way out', ic:'🌤️', lh:56, chip:'🌤️ Go outside', go:function(S){ door(S, 0); }});
D.acts.push(
  {id:'berry', by:'pip', t:'bring', k:'era:berry', ic:'🍒', what:'berry', many:'red berries', at:[[1185, 200], [1310, 560], [1660, 545], [1965, 330]], ask:'This is Fuzzy. Fuzzy has fur, so Fuzzy is a mammal, like you! Small mammals lived beside the dinosaurs. Fuzzy loves red berries, but a T. rex named Stomper walks here. If he sees you, hide in the big ferns, the hollow log, or the cave. Can you find 4 berries?', end:'Fuzzy is so happy! You were very brave, and very good at hiding. A T. rex had a wonderful nose, so he could smell you from far away.'},
  {id:'song', by:'gems', t:'do', ic:'💎', yes:'🎵 Let me try', start:song, again:1, ask:'These crystals sing when you touch them! Watch the lights and listen. Then tap the crystals in the same order.', end:'What a good memory! Crystals grow very slowly under the ground. Some need thousands of years.'},
  {id:'paint', by:'wall', t:'panel', fn:'paint', ic:'✋', yes:'🎨 Let me paint', ask:'What a smooth wall! Nobody has ever painted here, because no people live in this time. You can be the very first artist. Shall we leave a hand print?', end:'Beautiful! It will still be here when you come back. Long ago, people in many countries left their hand prints on cave walls too.'});
P_.npc.push({id:'paddle', f:{skin:'#a56d47', hair:'#1a1416', style:'short', shirt:'#b8935a', pants:'#7a5c34', plain:1, kid:1}, x:186, y:446, a:1, r:13, n:'A young paddler', ic:'🛶'}, {id:'pull', f:{skin:'#8f5a38', hair:'#1a1416', style:'long', shirt:'#c4a26a', pants:'#8a6a3e', plain:1, kid:1}, x:782, y:232, a:2, r:13, n:'A net puller', ic:'🎣'}, {id:'carve', f:{skin:'#9c6440', hair:'#5a5450', style:'long', shirt:'#a57f49', pants:'#7a5c34', plain:1}, x:664, y:232, a:2, r:15, n:'A wood carver', ic:'🐢'});
P_.acts.push(
  {id:'float', by:'paddle', t:'do', ic:'🛶', yes:'🛶 I will paddle', start:paddle, ask:'Do you want to paddle all by yourself? We left 4 nets in the water. A piece of wood floats on top of each one, so we can find them again. Can you paddle to all 4?', end:'You paddle like one of us! The floats were made of light wood. They hold up the top of the net, and shells pull the bottom down.'},
  {id:'pull', by:'pull', t:'panel', fn:'net', ic:'🎣', yes:'🎣 I will help', ask:'Shh, the fish are swimming into the net. We must pull at the right moment. We only take as many fish as we need. Can you count them with me?', end:'That was just right! We only take what we need, so there will be fish tomorrow too. The Calusa also kept live fish in big pools by the shore.'},
  {id:'carve', by:'carve', t:'panel', fn:'carve', ic:'🐢', yes:'👍 I want to try', ask:'I look at a piece of wood, and I think about which animal is inside. Then I take away the wood around it. Rub this one with your finger. Which animal is hiding?', end:'You found them! On Marco Island in Florida, people found a little cat of wood that somebody carved long, long ago. It is only 6 inches tall, and today it lives in a museum.'});
/* a spring to swim in (reef.js), and three places where the gold of the mermaids can go under the sand.
   What is on the left here is on the left in the tunnel under the house too: see startTunnel in index.html */
var GOLD = [{x:236, y:400, n:'on the left side'}, {x:500, y:404, n:'in the middle, by the shell mound'}, {x:690, y:480, n:'on the right side'}];
P_.npc.push({id:'spring', none:1, flat:1, x:316, y:540, a:0, r:20, n:'Clear spring', ic:'🤿', lh:36, chip:'🤿 Swim in the spring', go:function(S){ if(!window.Reef) return; S.goal = null; var g = Life.saved().time; placeShow('🤿 Clear spring', 'Do you want to swim?', null, 'The water is as clear as glass, and it is always warm. You have your goggles and your air tank from Bubble Town!', function(b){ plBtn(b, '🤿 Dive in!', function(){ placeLeave(); Reef.spring(); }); plBtn(b, '🏖️ Not now', placeLeave, 'ghost'); var n = document.createElement('p'); n.className = 'note'; n.style.fontSize = '16px'; n.textContent = 'In real life, only swim where a grown-up is watching.'; b.appendChild(n); }); }});
P_.npc.forEach(function(n){ if(n.f) n.f.name = n.n; });
function golds(tell){
  var g = Life.saved().time, on = g && g.gold && g.gold.st === 1; P_.npc = P_.npc.filter(function(n){ return n.gold === undefined; }); if(on) GOLD.forEach(function(q, i){ P_.npc.push({id:'gold' + i, gold:i, none:1, flat:1, x:q.x, y:q.y, a:0, r:1, n:'Bury it here', ic:'🧰', lh:26, chip:'⛏️ Bury the gold here', go:bury}); }); if(on && tell) setTimeout(function(){ if(Times.on && !(window.Reef && Reef.on)) toast('🧰 Choose a red X, and bury the gold!'); }, 2400);
}
function bury(S){
  var g = Life.saved().time.gold, i = S.near.gold, q = GOLD[i]; S.goal = null; placeShow('🧰 The gold', 'Bury it here?', null, 'This place is ' + q.n + '. In 600 years, somebody will build a house here. Guess whose house!', function(b){ plBtn(b, '⛏️ Dig a hole', function(){ if(g.st !== 1) return; g.st = 2; g.at = i; try{ persist(); }catch(e){} S.near = null; golds(); $('boatBar').dataset.key = ''; Audio_.crunch(); Audio_.great(); placeShow('🧰 The gold', 'It is under the sand!', null, 'You buried it ' + q.n + '. Remember that! Now go home, and dig in your backyard. Old things are deep down, because every year puts a little new earth on top.', function(b2){ plBtn(b2, '👍 I will remember', placeLeave); }); }); plBtn(b, '👀 Another place', placeLeave, 'ghost'); });
}
E.future.acts.push({id:'sky', by:'', t:'do', ic:'🚀', again:1, start:function(){}, ask:'', end:'Eight rings! You are a wonderful pilot. Today, people are already building the first small flying cars.'});

/* ============================ RULES OF THE LAND ============================ */
function enter(S){ if(S.k === 'past') golds(); S.st = {x:WALK[2][0], y:WALK[2][1], a:Math.PI, i:3, m:'walk', t:0, sw:0, look:0}; S.runs = 0; }
function door(S, inn){
  S.deck = inn; S.goal = S.path = null; S.near = null; S.flash = .45; var m = S.me; m.x = inn ? 3140 : DOOR[0]; m.y = inn ? 306 : DOOR[1] + 18; m.a = inn ? Math.PI : Math.PI/2; m.h = m.vh = 0; S.cx = m.x; S.cy = m.y; if(window.Town3D && Town3D.reset) Town3D.reset(); $('boatBar').dataset.key = ''; Audio_.noise(.4, 300, .7, .1, 'lowpass');
  if(inn){ S.snout = S.st.m === 'chase' ? 5.5 : 0; if(S.snout){ S.st.m = 'walk'; S.runs = 0; talk('We are safe! Stomper is much too big for this door.'); } else if(!S.seenC){ S.seenC = 1; toast('🔦 A secret cave!'); } }
}
function talk(t){ toast('🦖 ' + t); sayEn(t, null); }
function blocked(S, x, y){
  if(S.k === 'dino'){ if(S.deck){ if(dist(x, (y - 300)*1.35 + 300, 3000, 300) > 186) return true; return false; }
    if(x > RIVER[0] - 6 && x < RIVER[1] + 6 && (y < BRIDGE[0] || y > BRIDGE[1])) return true; if(x > 1385 && x < 1735 && y < 172) return true; if(S.st && S.gone !== 'stomper' && dist(x, y, S.st.x, S.st.y) < 26) return true; }
  return undefined;
}
function empty(x, z){ return !(x > 1000 && x < 1160) && !WALK.some(function(w, i){ var n = WALK[(i + 1) % WALK.length], u, k; for(k=0; k<=4; k++){ u = k/4; if(dist(x, z, lerp(w[0], n[0], u), lerp(w[1], n[1], u)) < 62) return true; } return false; }) && !HIDE.some(function(h){ return dist(x, z, h.x, h.y) < 60; }) && !(x > 1370 && x < 1750 && z < 250); }
/* a tap on the other side of the river goes over the logs */
function route(S, X, Y){
  if(S.k !== 'dino') return false; if(S.deck){ var d = Math.hypot(X - 3000, (Y - 300)*1.35) || 1, k = Math.min(1, 178/d); S.path = null; S.goal = [3000 + (X - 3000)*k, 300 + (Y - 300)*k]; return true; }
  var mid = (RIVER[0] + RIVER[1])/2, a = S.me.x < mid, b = X < mid; if(a === b) return false; S.goal = [a ? 1022 : 1138, 470]; S.path = [[a ? 1138 : 1022, 470], [clamp(X, 42, D.w - 42), clamp(Y, 42, D.h - 32)]]; return true;
}
function hidden(S){ var m = S.me, i; if(S.deck) return true; for(i=0; i<HIDE.length; i++) if(dist(m.x, m.y, HIDE[i].x, HIDE[i].y) < (HIDE[i].r || 34)) return HIDE[i]; return null; }
function tick(S, dt){
  if(S.boat) boat(S, dt); if(S.gem) gems(S, dt); if(S.k !== 'dino' || !S.st) return; if(S.snout > 0){ var o = S.snout; S.snout -= dt; if(Math.floor(o/1.4) !== Math.floor(S.snout/1.4)) sniff(); }
  var q = S.st, m = S.me, d = dist(q.x, q.y, m.x, m.y), hid = hidden(S), near = !S.deck && !S.beast && m.x > RIVER[1], e = easy(), a, sp = 0, tx, ty; q.t += dt; S.hid = near && hid && !S.deck ? 1 : 0; if(S.blow){ blow(S, dt); return; }
  if(near && !S.met){ S.met = 1; talk('This is Stomper’s valley. If he sees you, run and hide!'); }
  if(q.m === 'walk'){ tx = WALK[q.i][0]; ty = WALK[q.i][1]; sp = 44; if(dist(q.x, q.y, tx, ty) < 20) q.i = (q.i + 1) % WALK.length;
    a = Math.abs(wrapA(Math.atan2(m.y - q.y, m.x - q.x) - q.a)); if(near && !hid && !S.near && q.t > 2.5 && (d < (S.slow ? 90 : 120) || d < (S.slow ? 150 : e ? 210 : 260) && a < 1.05)){ q.m = 'see'; q.t = 0; S.runs = 1; roar(); talk('Stomper sees you! Run and hide!'); } }
  else if(q.m === 'see'){ tx = m.x; ty = m.y; if(q.t > (e ? 1.6 : 1)){ q.m = 'chase'; q.t = 0; } }
  else if(q.m === 'chase'){ tx = m.x; ty = m.y; sp = e ? 78 : 112; if(!near){ q.m = 'walk'; q.t = 0; S.runs = 0; if(!S.deck) toast('🦖 Stomper goes home'); }
    else if(hid){ if(d < 120 || q.t > 1.5){ q.m = 'look'; q.t = 0; sniff(); } } else if(d < 82){ q.m = 'sneeze'; q.t = 0; sniff(); S.blow = {t:0}; S.goal = S.path = null; m.a = Math.atan2(q.y - m.y, q.x - m.x); talk('Sniff, sniff. Your hair tickles his nose!'); } }
  else if(q.m === 'look'){ q.look = Math.sin(q.t*2.2)*.6; if(!hid && near && q.t > .4){ q.m = 'chase'; q.t = 0; q.look = 0; } else if(q.t > 3.2 || !near){ q.m = 'walk'; q.t = 0; q.look = 0; S.runs = 0; if(near){ S.safe = (S.safe || 0) + 1; Audio_.good(); toast(['🤫 He did not find you!', '🦖 “Hmm. Nobody here.” He walks away', '⭐ Great hiding!'][S.safe % 3]); } } }
  if(tx !== undefined){ q.a = wrapA(q.a + clamp(wrapA(Math.atan2(ty - q.y, tx - q.x) - q.a), -1.7*dt, 1.7*dt)); } if(sp && !(q.m === 'chase' && d < 76)){ q.x = clamp(q.x + Math.cos(q.a)*sp*dt, 1190, 1985); q.y = clamp(q.y + Math.sin(q.a)*sp*dt, 232, 560); q.sw += dt*(1.6 + sp*.045); if(near || d < 700){ var b = Math.floor(q.sw/Math.PI); if(b !== q.b){ q.b = b; var g = clamp(1 - d/900, 0, 1)*.3; if(g > .03) Audio_.behind(function(){ Audio_.noise(.2, 85, .8, g, 'lowpass'); }); } } }
}
function roar(){ Audio_.noise(1, 260, .8, .24, 'lowpass'); Audio_.sweep(210, 80, 1, 'sawtooth', .08); }
function sniff(){ Audio_.noise(.16, 1300, .9, .1, 'bandpass'); setTimeout(function(){ if(Times.on) Audio_.noise(.2, 1700, .9, .12, 'bandpass'); }, 260); }
/* he sneezes, and you fly all the way to the cave */
function blow(S, dt){
  var b = S.blow, m = S.me, q = S.st, k; b.t += dt; if(b.t < 1.5) return; if(!b.did){ b.did = 1; b.x = m.x; b.y = m.y; Audio_.noise(.5, 900, .6, .3, 'lowpass'); Audio_.sweep(500, 90, .5, 'sawtooth', .1); talk('Achoo!'); for(k=0; k<14; k++) S.fx.push({x:m.x, y:m.y, h:24, vx:rn(200) - 100, vy:rn(200) - 100, vh:60 + rn(90), t:0, c:'#dff4ff'}); }
  k = Math.min(1, (b.t - 1.5)/1.3); m.x = lerp(b.x, DOOR[0], k); m.y = lerp(b.y, DOOR[1] + 14, k); m.h = Math.sin(k*Math.PI)*150; m.a += dt*7; if(k >= 1){ S.blow = null; m.h = m.vh = 0; m.a = Math.PI/2; q.m = 'walk'; q.t = 0; q.look = 0; S.runs = 0; toast('😂 A flying lesson! Back at the cave'); Audio_.pop(); }
}

/* ============================ THE CRYSTALS ============================ */
function song(S){ S.goal = S.path = null; S.me.x = 3078; S.me.y = 280; S.me.a = -Math.PI/2; S.gem = {n:easy() ? 2 : 3, of:easy() ? 4 : 5, L:[], show:1, i:0, t:-.7, lit:-1, lt:0}; grow(S.gem); $('boatBar').dataset.key = ''; }
function grow(g){ g.L = []; while(g.L.length < g.n){ var k = rn(GEM.length); if(k !== g.L[g.L.length - 1]) g.L.push(k); } g.show = 1; g.i = 0; g.t = -.8; }
function ring(g, i){ g.lit = i; g.lt = .45; Audio_.tone(GEM[i][1], .5, 'sine', .13); Audio_.tone(GEM[i][1]*2, .35, 'triangle', .05); }
function gems(S, dt){
  var g = S.gem; if(g.lt > 0 && (g.lt -= dt) <= 0) g.lit = -1; if(!g.show) return; g.t += dt; if(g.t < .62) return; g.t = 0; if(g.won){ S.gem = null; Times._().finish(D.acts.filter(function(a){ return a.id === 'song'; })[0]); return; } if(g.i < g.L.length) ring(g, g.L[g.i++]); else { g.show = 0; g.i = 0; } }
function tapGem(S, i){
  var g = S.gem; if(g.show) return; ring(g, i); if(i === g.L[g.i]){ g.i++; if(g.i >= g.L.length){ if(g.n >= g.of){ g.won = 1; g.show = 1; g.t = -.6; Audio_.great(); return; } g.n++; grow(g); g.t = -1.3; Audio_.good(); toast('⭐ Yes! One more note'); } return; }
  Audio_.nope(); toast('💡 Almost! Listen again'); g.show = 1; g.i = 0; g.t = -1.3;
}
function tap(S, px, py){
  if(S.blow) return true; if(S.boat) return false; if(!S.gem) return false; var b = -1, bd = 1e9; GEM.forEach(function(q, i){ var p = gemAt(i), s = S.at && S.at(p[0], p[1], 22); if(!s) return; var d = Math.hypot(s.x - px, s.y - py); if(d < bd){ bd = d; b = i; } }); if(b >= 0 && bd < Math.max(70, VW*.09)) tapGem(S, b); return true;
}

/* ============================ PADDLE A CANOE ============================ */
var NETS = [[72, 250], [270, 34], [660, 16], [930, 210]];
function paddle(S, a){ S.goal = S.path = null; S.boat = {act:a, x:100, y:410, a:-Math.PI/2, v:0, got:{}, n:0, p:0}; S.me.x = 100; S.me.y = 410; toast('🛶 Point the stick where you want to go'); $('boatBar').dataset.key = ''; }
function water(x, y){ if(x < -40 || x > 1040 || y < -70 || y > 450) return false; if(x > 108 && x < 892 && y > 380) return false; var u = (x - 500)/392, v = (y - 350)/274; return u*u + v*v > 1; }
function boat(S, dt){
  var b = S.boat, v = stickVec(), g = Math.hypot(v.x, v.y), m = S.me, want = null, i, d; if(g > .2){ want = Math.atan2(v.y, v.x); S.goal = null; } else if(S.goal){ d = dist(S.goal[0], S.goal[1], b.x, b.y); if(d < 42) S.goal = null; else { want = Math.atan2(S.goal[1] - b.y, S.goal[0] - b.x); g = 1; } }
  if(want !== null){ b.a = wrapA(b.a + clamp(wrapA(want - b.a), -2.3*dt, 2.3*dt)); b.v += ((Math.abs(wrapA(want - b.a)) > 1.3 ? 45 : 132)*Math.min(1, g) - b.v)*Math.min(1, dt*2); b.p += dt; if(b.p > .8){ b.p = 0; Audio_.noise(.25, 1200, .7, .06, 'lowpass'); } } else b.v *= Math.exp(-dt*1.1);
  var x = b.x + Math.cos(b.a)*b.v*dt, y = b.y + Math.sin(b.a)*b.v*dt; if(water(x, y)){ b.x = x; b.y = y; } else if(water(x, b.y)) b.x = x; else if(water(b.x, y)) b.y = y; else b.v *= .8; m.x = b.x; m.y = b.y; m.a = b.a; m.h = 0;
  for(i=0; i<NETS.length; i++) if(!b.got[i] && dist(NETS[i][0], NETS[i][1], b.x, b.y) < 44){ b.got[i] = 1; b.n++; Audio_.pop(); Audio_.tone(600 + b.n*120, .2, 'triangle', .1); toast('🎣 Net ' + b.n + ' of 4' + (b.n < 4 ? '' : '! Well done')); if(b.n === 4) b.end = .9; }
  if(b.end && (b.end -= dt) <= 0){ var a = b.act; ashore(S); Times._().finish(a); }
}
function ashore(S){ S.boat = null; S.goal = null; S.me.x = 216; S.me.y = 478; S.me.a = Math.PI/2; $('boatBar').dataset.key = ''; }
function chips(S){ return S.boat ? [['shore', '🏝️ Back to the beach']] : S.gem ? [['nogem', '✖ Stop']] : S.blow ? [['', '🦖 Sniff, sniff']] : null; }
function act(S, id){ if(id === 'shore'){ if(S.on.float === 1) S.on.float = 0; ashore(S); } else if(id === 'nogem') S.gem = null; $('boatBar').dataset.key = ''; }

/* ============================ PANELS ============================ */
/* one painted mark, about 2 wide, at 0,0 */
function mark(g, k, c, seed){
  var i, a; g.fillStyle = g.strokeStyle = c; g.lineCap = 'round'; g.lineWidth = .26; function E_(x, y, r, q, t){ g.beginPath(); g.ellipse(x, y, r, q, t || 0, 0, 7); g.fill(); }
  if(k === 0){ E_(0, .3, .42, .46); [[-.3, -.55, -.42], [-.1, -.8, -.16], [.12, -.8, .08], [.32, -.6, .34]].forEach(function(f){ g.beginPath(); g.moveTo(f[0]*.9, .1); g.lineTo(f[0]*1.1, f[1]); g.stroke(); }); g.beginPath(); g.moveTo(.28, .42); g.lineTo(.74, .02); g.stroke(); }
  else if(k === 1){ E_(0, .1, .55, .32); g.beginPath(); g.moveTo(.4, 0); g.quadraticCurveTo(.62, -.5, .72, -.74); g.moveTo(-.45, .1); g.lineTo(-1, .3); g.moveTo(-.25, .3); g.lineTo(-.25, .8); g.moveTo(.25, .3); g.lineTo(.25, .8); g.stroke(); E_(.82, -.78, .22, .15); }
  else if(k === 2){ E_(0, 0, .42, .42); g.lineWidth = .14; for(i=0; i<8; i++){ a = i/8*TAU; g.beginPath(); g.moveTo(Math.cos(a)*.6, Math.sin(a)*.6); g.lineTo(Math.cos(a)*.9, Math.sin(a)*.9); g.stroke(); } }
  else if(k === 3){ E_(.1, 0, .6, .32); g.beginPath(); g.moveTo(-.4, 0); g.lineTo(-.95, -.4); g.lineTo(-.95, .4); g.fill(); }
  else { g.beginPath(); for(i=0; i<10; i++){ a = -Math.PI/2 + i/10*TAU; g[i ? 'lineTo' : 'moveTo'](Math.cos(a)*(i % 2 ? .38 : .9), Math.sin(a)*(i % 2 ? .38 : .9)); } g.fill(); }
}
function rock(g, w, h){ g.fillStyle = '#b59a7a'; g.fillRect(0, 0, w, h); for(var i=0; i<60; i++){ g.fillStyle = i % 2 ? 'rgba(90,64,44,.10)' : 'rgba(255,240,214,.12)'; g.beginPath(); g.ellipse((i*137) % w, (i*71) % h, 16 + i*7 % 26, 7 + i*3 % 12, i, 0, 7); g.fill(); } }
Times.PANEL.paint = function(a, f, v){
  var W = wall(), k = 0, c = 0, made = 0, done; placeShow('✋ The cave wall', 'You are the first artist', null, 'Pick a color, and tap the wall.', function(b){
    var cv = el('canvas', 'display:block;width:100%;max-width:560px;border-radius:14px;margin:0 auto 8px;touch-action:none;cursor:pointer'), g = cv.getContext('2d'), r1 = el('div', 'text-align:center'), r2 = el('div', 'text-align:center'); cv.width = 640; cv.height = 320; b.appendChild(cv); b.appendChild(r1); b.appendChild(r2);
    function paint(){ rock(g, 640, 320); W.forEach(function(q){ g.save(); g.translate(q[1]*640, q[2]*320); g.rotate(q[4] || 0); g.scale(44, 44); mark(g, q[0], PAINT[q[3]]); g.restore(); }); }
    cv.addEventListener('pointerdown', function(e){ var r = cv.getBoundingClientRect(), x = clamp((e.clientX - r.left)/r.width, .06, .94), y = clamp((e.clientY - r.top)/r.height, .12, .88); W.push([k, +x.toFixed(3), +y.toFixed(3), c, +(Math.random()*.5 - .25).toFixed(2)]); while(W.length > 24) W.shift(); made++; Audio_.noise(.08, 700, .8, .14, 'lowpass'); Audio_.tone(300 + made*30, .1, 'sine', .07); paint(); done.disabled = false; done.style.opacity = 1; });
    function pick(){ r1.innerHTML = r2.innerHTML = ''; STAMP.forEach(function(n, i){ var q = el('canvas', 'width:50px;height:50px;border-radius:12px;margin:3px;cursor:pointer;background:#b59a7a;border:3px solid ' + (i === k ? '#ffd479' : 'transparent')), h = q.getContext('2d'); q.width = q.height = 100; h.translate(50, 52); h.scale(38, 38); mark(h, i, PAINT[c]); q.setAttribute('aria-label', n); q.onclick = function(){ k = i; Audio_.blip(700); pick(); }; r1.appendChild(q); }); PAINT.forEach(function(p, i){ var q = el('div', 'display:inline-block;width:42px;height:42px;border-radius:50%;margin:4px;cursor:pointer;background:' + p + ';border:4px solid ' + (i === c ? '#ffd479' : 'rgba(255,255,255,.3)')); q.onclick = function(){ c = i; Audio_.blip(600 + i*60); pick(); }; r2.appendChild(q); }); }
    paint(); pick(); done = plBtn(b, '👍 Done', function(){ if(!made) return; try{ persist(); }catch(e){} Times._().finish(a); }); done.disabled = true; done.style.opacity = .5; if(W.length) plBtn(b, '💧 Wash the wall', function(){ W.length = 0; paint(); Audio_.noise(.4, 1200, .7, .1, 'lowpass'); }, 'ghost');
  }, v);
};
/* the net: count the fish, and pull at the right moment */
Times.PANEL.net = function(a, f, v){
  var R = 0, need, n, hist; (function round(){
    need = easy() ? 3 + R : 5 + R*2; n = 0; hist = 0; var say = 'Pull when there are ' + need + ' fish in the net.'; placeShow('🎣 The net', need + ' fish, please', f, say, function(b){
      var box = el('div', 'min-height:112px;border-radius:16px;background:#3f9fc0;border:4px dashed #e8dcc0;font-size:34px;line-height:46px;padding:8px;text-align:center;margin-bottom:8px'), hint = el('p', 'font-size:17px;color:#ffd479;min-height:24px;margin:4px 0'), stop = 0; b.appendChild(box); b.appendChild(hint);
      function paint(){ box.textContent = n ? new Array(n + 1).join('🐟') : '🌊'; } paint(); function here(){ return b.contains(box) && overlay && !stop; }
      (function swim(){ setTimeout(function(){ if(!here()) return; hist++; if(!easy() && hist % 4 === 3 && n > 1){ n--; hint.textContent = 'One fish swam away!'; Audio_.tone(330, .12, 'sine', .07); } else { n++; hint.textContent = ''; Audio_.pop(); } if(n > need + 3){ n = Math.max(0, need - 3); hint.textContent = 'Some fish swam away again.'; } paint(); swim(); }, easy() ? 1500 : 1150); })();
      plBtn(b, '💪 Pull!', function(){ if(stop) return; if(n === need){ stop = 1; Audio_.good(); hint.textContent = '⭐ ' + n + ' fish. Just right!'; R++; setTimeout(function(){ if(!b.contains(box) || !Times.on) return; if(R < 3) round(); else Times._().finish(a); }, 1300); } else { Audio_.nope(); hint.textContent = '💡 There ' + (n === 1 ? 'is 1' : 'are ' + n) + '. We need ' + (n < need ? need - n + ' more.' : n - need + ' less. Wait a little.'); } });
    }, v); })();
};
/* rub the wood away */
var SHAPES = [['🐢', 'Turtle'], ['🐬', 'Dolphin'], ['🐈', 'Cat'], ['🐊', 'Alligator'], ['🐟', 'Fish'], ['🦅', 'Eagle'], ['🦀', 'Crab'], ['🦌', 'Deer']];
Times.PANEL.carve = function(a, f, v){
  var Q = mix(SHAPES.slice()), R = 0; (function one(){
    var it = Q[R], L = mix([it, Q[(R + 2) % 8], Q[(R + 4) % 8]]); placeShow('🐢 The wood carver', 'Which animal is inside?', f, R ? 'Here is another one. Rub the wood, and look.' : 'Rub the wood with your finger, and look.', function(b){
      var cv = el('canvas', 'display:block;width:100%;max-width:420px;border-radius:14px;margin:0 auto 8px;touch-action:none;cursor:pointer'), g, un = document.createElement('canvas'), top = document.createElement('canvas'), h, t, i, hint = el('p', 'font-size:17px;color:#ffd479;min-height:22px;margin:4px 0'), row = el('div'), on = 0, last, over_ = 0; cv.width = un.width = top.width = 420; cv.height = un.height = top.height = 250; g = cv.getContext('2d'); h = un.getContext('2d'); t = top.getContext('2d'); b.appendChild(cv); b.appendChild(hint); b.appendChild(row); row.className = 'grid3';
      // the animal, the color of dark wood, on light wood
      h.font = '190px serif'; h.textAlign = 'center'; h.textBaseline = 'middle'; h.fillText(it[0], 210, 132); h.globalCompositeOperation = 'source-in'; h.fillStyle = '#7a4a26'; h.fillRect(0, 0, 420, 250); h.globalCompositeOperation = 'destination-over'; h.fillStyle = '#e2bd86'; h.fillRect(0, 0, 420, 250); t.fillStyle = '#a8743f'; t.fillRect(0, 0, 420, 250); for(i=0; i<16; i++){ t.strokeStyle = i % 2 ? 'rgba(70,40,16,.35)' : 'rgba(255,220,170,.22)'; t.lineWidth = 3; t.beginPath(); t.moveTo(0, i*17); t.bezierCurveTo(140, i*17 + 16, 260, i*17 - 18, 420, i*17 + 6); t.stroke(); } t.globalCompositeOperation = 'destination-out'; t.lineCap = 'round'; t.lineWidth = 46;
      function show(){ g.drawImage(un, 0, 0); g.drawImage(top, 0, 0); } show(); function pt(e){ var r = cv.getBoundingClientRect(); return [(e.clientX - r.left)/r.width*420, (e.clientY - r.top)/r.height*250]; }
      cv.addEventListener('pointerdown', function(e){ on = 1; last = pt(e); rub(e); }); cv.addEventListener('pointermove', function(e){ if(on) rub(e); }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(function(n){ cv.addEventListener(n, function(){ on = 0; }); });
      function rub(e){ var p = pt(e); t.beginPath(); t.moveTo(last[0], last[1]); t.lineTo(p[0] + .1, p[1]); t.stroke(); last = p; show(); if(Math.random() < .3) Audio_.noise(.05, 2400, .8, .05, 'bandpass'); }
      L.forEach(function(q){ var c = el('div', 'font-size:19px', q[1]); c.className = 'tile'; c.onclick = function(){ if(over_) return; if(q !== it){ c.style.opacity = .35; Audio_.nope(); hint.textContent = '💡 Rub a little more, and look again.'; return; } over_ = 1; Audio_.good(); t.fillRect(0, 0, 420, 250); show(); hint.textContent = '⭐ Yes, the ' + it[1].toLowerCase() + '!'; setTimeout(function(){ if(!b.contains(cv) || !Times.on) return; if(++R < 3) one(); else Times._().finish(a); }, 1500); }; row.appendChild(c); });
    }, v); })();
};

/* ============================ THE PICTURE ============================ */
function things(s, t, T, P, C, B){
  if(s.k === 'dino'){ if(s.deck){ GEM.forEach(function(q, i){ var p = gemAt(i), on = s.gem && s.gem.lit === i; T.push({k:on ? 'era:gemlit' : 'era:gem', x:p[0], y:p[1], a:i, s:(on ? 1.25 : 1) + (i % 2)*.12, c:q[0]}); }); if(s.snout > 0){ var u = Math.min(1, Math.min(s.snout, 5.5 - s.snout)*1.6); T.push({k:'era:stomp', x:3410 - u*122, y:312, a:Math.PI, h:-44, p:Math.sin(t*5)*.03}); } }
    else if(s.st && s.gone !== 'stomper'){ var q = s.st, sw = Math.sin(q.sw)*(q.m === 'walk' || q.m === 'chase' ? 1 : 0), p = q.m === 'see' ? .13 : q.m === 'sneeze' ? s.blow && s.blow.t > 1.2 && s.blow.t < 1.7 ? -.2 : .1 + Math.sin(t*9)*.03 : q.m === 'look' ? -.1 : 0; TimeRoad.rex(T, B, {x:q.x, y:q.y, a:q.a + (q.look || 0)*.5}, sw, p); } }
  if(s.k === 'past'){ T.push({k:'reef:pool', x:316, y:540, a:0}); P_.npc.forEach(function(n){ if(n.gold !== undefined) T.push({k:'reef:cross', x:n.x, y:n.y, a:.4, h:Math.sin(t*3)*.4}); }); var b = s.boat; NETS.forEach(function(n, i){ if(b && !b.got[i] || !b) T.push({k:'era:float', x:n[0], y:n[1], a:i, h:Math.sin(t*2 + i)*1.2, s:b ? 1.4 + Math.sin(t*4)*.1 : 1}); });
    if(b){ var c = Math.cos(b.a), n = Math.sin(b.a), f = P_.npc.filter(function(o){ return o.id === 'paddle'; })[0].f; T.push({k:'era:canoe', x:b.x, y:b.y, a:b.a, h:1 + Math.sin(t*2)*.6}); P.push({x:b.x - c*20, y:b.y - n*20, h:1, a:b.a, f:Life.me(), ph:t*.6, mv:b.v > 20, me:1}, {x:b.x + c*14, y:b.y + n*14, h:1, a:b.a, f:f, ph:t}); } else if(!s.ride) T.push({k:'era:canoe', x:96, y:404, a:1.5, h:1 + Math.sin(t*2 + 1)*.6}); }
}
function tag(g, q, x, c){ if(!q) return; g.font = '700 15px Comfortaa, sans-serif'; g.textAlign = 'center'; var w = g.measureText(x).width + 22; g.fillStyle = c || 'rgba(3,24,43,.75)'; roundRect(g, q.x - w/2, q.y - 20, w, 27, 13); g.fill(); g.fillStyle = '#fff'; g.fillText(x, q.x, q.y - 1); }
function over(s, g, t, at){
  var W, q, i; if(s.k === 'dino' && s.deck){ W = wall(); W.forEach(function(m){ var p = at(2852 + m[1]*104, 172, 86 - m[2]*64); if(!p) return; g.save(); g.translate(p.x, p.y); g.rotate(m[4] || 0); g.scale(6.6*p.k, 6.6*p.k); g.globalAlpha = .9; mark(g, m[0], PAINT[m[3]]); g.restore(); });
    if(s.gem){ var e = s.gem; g.font = '700 24px Comfortaa, sans-serif'; g.textAlign = 'center'; tagBig(g, e.show ? e.won ? '⭐ Beautiful!' : '👀 Watch and listen' : '👆 Your turn: ' + e.i + '/' + e.L.length); if(!e.show) GEM.forEach(function(c, i){ var p = gemAt(i), z = at(p[0], p[1], 58); if(z){ g.font = '22px serif'; g.fillText('👇', z.x, z.y + Math.sin(t*5 + i)*3); } }); } if(s.snout > 0) tag(g, at(3215, 300, 104), '🦖 Sniff, sniff...'); }
  else if(s.k === 'dino'){ if(Math.abs(s.me.x - 1080) < 420) tag(g, at(1080, 440, 34), s.me.x < 1080 ? 'Stomper’s valley ➡️' : '⬅️ Home of the duckbill'); if(s.st && s.me.x > 900){ q = at(s.st.x, s.st.y, 128); if(q) tag(g, q, {walk:'🦖 Stomper', see:'🦖 !', chase:'🦖 !!', look:'🦖 ?', sneeze:'🦖 Ah... ah...'}[s.st.m], s.st.m === 'walk' ? '' : 'rgba(150,50,20,.85)'); }
    if(s.st && s.runs && (!q || q.x < 10 || q.x > VW - 10)) edge(g, s.st.x - s.me.x, s.st.y - s.me.y, '🦖');
    if(s.runs || s.hid) HIDE.forEach(function(h){ if(h.n === 'cave' || dist(h.x, h.y, s.me.x, s.me.y) > 700) return; q = at(h.x, h.y, 50); var on = dist(h.x, h.y, s.me.x, s.me.y) < 34; if(q && q.x > 20 && q.x < VW - 20) tag(g, q, on ? '🤫 Hidden!' : '👇 Hide', on ? 'rgba(20,100,60,.85)' : ''); }); }
  if(s.boat) NETS.forEach(function(n, i){ if(s.boat.got[i]) return; q = at(n[0], n[1], 20); if(q && q.x > 40 && q.x < VW - 40 && q.y > 70 && q.y < VH - 40) tag(g, q, '🎣'); else edge(g, n[0] - s.me.x, n[1] - s.me.y, '🎣'); });
  if(window.Beast) Beast.over(s, g, t, at, tag, edge);
}
function edge(g, dx, dy, ic){ var a = Math.atan2(dy, dx), k = Math.min((VW/2 - 56)/Math.abs(Math.cos(a) || .001), (VH*.36)/Math.abs(Math.sin(a) || .001)), x = VW/2 + Math.cos(a)*k, y = VH*.52 + Math.sin(a)*k; g.fillStyle = 'rgba(3,24,43,.7)'; g.beginPath(); g.arc(x, y, 21, 0, 7); g.fill(); g.font = '20px serif'; g.textAlign = 'center'; g.fillText(ic, x, y + 7); g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#ffd479'; g.beginPath(); g.moveTo(36, 0); g.lineTo(25, -8); g.lineTo(25, 8); g.fill(); g.restore(); }
function tagBig(g, x){ var w = g.measureText(x).width + 40; Race.h.pill(g, VW/2 - w/2, VH*.14, w, 44); g.fillStyle = '#fff'; g.fillText(x, VW/2, VH*.14 + 30); }
function icons(I){ I['era:stomp'] = ['🦖', 96]; I['era:pip'] = ['🐿️', 26]; I['era:berry'] = ['🍒', 24]; I['era:float'] = ['🎣', 26]; I['era:gem'] = ['💎', 30]; I['era:gemlit'] = ['🌟', 44]; I['era:egg'] = ['🥚', 24]; I['era:fern'] = ['🌿', 28]; I['era:tooth'] = ['🦷', 24]; I['era:shell'] = ['🐚', 24]; I['era:batt'] = ['🔋', 24]; I['reef:pool'] = ['🤿', 50]; I['reef:cross'] = ['❌', 24]; }
/* without 3D */
function flat(s, g, X, Y, z, E_, ic){
  if(s.k !== 'dino') return false; var i; if(s.deck){ g.fillStyle = '#1c1524'; g.fillRect(0, 0, VW, VH); E_(3000, 300, 216, '#3a3030', 168); E_(3000, 300, 196, '#6a5c50', 148); g.fillStyle = '#b59a7a'; g.fillRect(X(2848), Y(172) - 92*z, 112*z, 88*z); ic('🌤️', 3196, 306, 40); GEM.forEach(function(c, i){ var p = gemAt(i); E_(p[0], p[1], 14, c[0]); }); return true; }
  if(s.me.x < 700) return false; g.fillStyle = D.floor; g.fillRect(0, 0, VW, VH); g.fillStyle = '#5fb8dc'; g.fillRect(X(RIVER[0]), 0, (RIVER[1] - RIVER[0])*z, VH); g.fillStyle = '#8a6242'; g.fillRect(X(1028), Y(BRIDGE[0]), 104*z, (BRIDGE[1] - BRIDGE[0])*z); E_(1560, 90, 190, '#8f9490', 90); E_(1560, 160, 36, '#1c1524', 30); HIDE.forEach(function(h){ if(h.n !== 'cave'){ if(h.n === 'log') E_(h.x, h.y, 40, '#7a5538', 22); else { E_(h.x, h.y, 38, '#3f8a42', 32); ic('🌿', h.x, h.y, 60); } } }); for(i=0; i<14; i++){ var x = 1160 + (i*263) % 860, y = 60 + (i*151) % 540; if(empty(x, y)) ic(i % 3 ? '🌿' : '🌴', x, y, 34); } return true;
}

/* ============================ MODELS ============================ */
/* Stomper's valley, a part of the land in times.js */
function valley(M, fern){
  var i, a, x, z; M.disc(1500, 340, 640, '#8fae5a', -.1, 36, 330); M.flat(1000, 0, 60, 640, '#8fae5a', -.15); M.flat(RIVER[0] - 14, -2600, RIVER[1] - RIVER[0] + 28, 3300, '#b59a62', .3); M.flat(RIVER[0], -2600, RIVER[1] - RIVER[0], 3300, '#5fb8dc', .6); for(i=0; i<14; i++) M.flat(1052 + i*17 % 50, -60 + i*52, 14, 3, '#bfe6f5', .9); [452, 466, 480].forEach(function(y, n){ M.box(1026 - n*3, 1134 + n*3, 0, 2.6, y - 6, y + 7, n % 2 ? '#9a7048' : '#8a6242'); });
  WALK.forEach(function(w, i){ var n = WALK[(i + 1) % WALK.length]; for(var k=0; k<4; k++) M.disc(lerp(w[0], n[0], k/4), lerp(w[1], n[1], k/4), 44, '#a7995c', .5, 14, 26); });
  // the hill with the cave
  [[1440, 70, 88, 120], [1680, 70, 92, 130], [1560, 40, 118, 185], [1390, 40, 60, 70], [1745, 30, 66, 84], [1480, -30, 120, 160], [1640, -40, 130, 176]].forEach(function(q, i){ M.ball(q[0], -6, q[1], q[2], ['#8f9490', '#99968c', '#868b88'][i % 3], 14, 8, 0, .5, q[3], q[2]*.9); }); M.box(1518, 1602, -2, 84, 100, 164, '#7f8480'); var C = M.col('#17111e'); for(i=0; i<14; i++){ a = i/14*Math.PI; x = (i + 1)/14*Math.PI; M.tri([1560, 0, 165], [1560 + Math.cos(a)*35, Math.sin(a)*72, 165], [1560 + Math.cos(x)*35, Math.sin(x)*72, 165], [0, 0, 1], C); } for(i=0; i<=8; i++){ a = i/8*Math.PI; M.ball(1560 + Math.cos(a)*42, Math.sin(a)*78 + 2, 163, 13, i % 2 ? '#9a978d' : '#8a8f8b', 8, 6); }
  M.disc(1560, 190, 60, '#b59a62', .6, 20, 26); HIDE.forEach(function(h){ if(h.n !== 'ferns') return; M.disc(h.x, h.y, 34, '#6f9048', .6, 16); for(i=0; i<(LOW ? 5 : 8); i++){ a = i/(LOW ? 5 : 8)*TAU; fern(h.x + Math.cos(a)*22, h.y + Math.sin(a)*22, 2.3, '#3f8a42'); } });
  // a hollow log, open at the front so you can see her
  x = 1400; z = 520; for(i=0; i<7; i++){ a = Math.PI*(.02 + i/7*.62); var b = Math.PI*(.02 + (i + 1)/7*.62), R = 42; function p(q, u){ return [u, 6 + Math.sin(q)*R, z - Math.cos(q)*R]; } M.quad(p(a, x - 52), p(b, x - 52), p(b, x + 52), p(a, x + 52), [0, Math.sin(a), -Math.cos(a)], M.col(i % 2 ? '#7a5538' : '#86603f')); } M.ball(x - 40, 45, z - 14, 9, '#6fa04a', 7, 5, 0, 1, 4); M.ball(x + 26, 48, z - 4, 8, '#6fa04a', 7, 5, 0, 1, 4);
}
function mesh(M, k, low, fern, palm){
  var i, a, r;
  if(k === 'era:stomp'){ M.hull([[-116, 60, 65, 1], [-84, 55, 71, 5], [-48, 47, 85, 13], [-14, 42, 94, 18], [16, 50, 95, 15.5], [36, 64, 100, 10.5]], '#a0633f'); M.hull([[-48, 46, 60, 10], [-14, 41, 62, 15.5], [16, 49, 68, 13], [34, 63, 76, 8]], '#dcb98a'); M.hull([[30, 74, 104, 10], [46, 75, 109, 12.4], [64, 77, 103, 10.4], [82, 79, 95, 7.8], [90, 81, 90, 4.4]], '#ab6d47'); M.hull([[40, 68, 76, 8.4], [62, 70, 77, 8.4], [82, 73, 78, 5.8]], '#c98d62'); for(i=0; i<7; i++) [-1, 1].forEach(function(z){ M.cone(56 + i*4.6, 74, 79, z*(9.8 - i*.7), .3, 1.3, '#fffdf0', 6); });
    [-1, 1].forEach(function(z){ M.ball(52, 99, z*9.6, 4, '#ffffff', 9, 7); M.ball(54, 99, z*11.6, 2.4, '#2a1c12', 8, 6); M.stick([46, 105, z*9], [59, 103.4, z*10.4], 1.3, '#8f5636'); M.ball(86, 89, z*3, 1.1, '#5a3420', 6, 4); M.stick([24, 60, z*13], [34, 52, z*16], 2.3, '#935a39'); M.stick([34, 52, z*16], [40, 54, z*15], 1.4, '#935a39'); }); for(i=0; i<9; i++) M.ball(-90 + i*14, [66, 73, 82, 89, 93.5, 95, 95, 96, 100][i], 0, 3.6, '#6e4027', 7, 5, 0, 1, 2.8, 4.4); }
  else if(k === 'era:stompleg'){ M.hull([[-15, -20, 4, 5], [-6, -26, 12, 8.6], [6, -24, 10, 8.6], [14, -16, 2, 5]], '#935a39'); M.stick([5, -20, 0], [-8, -40, 0], 5.4, '#935a39'); M.stick([-8, -40, 0], [0, -54, 0], 4, '#8a5334'); M.ball(5, -55, 0, 9, '#8a5334', 9, 6, 0, 1, 3.4, 7); [-5, 0, 5].forEach(function(z){ M.cone(14, -58, -53, z, 1.6, .4, '#f3ecd2', 6); }); }
  else if(k === 'era:orni'){ M.hull([[-36, 21, 25, .8], [-18, 18, 29, 4.2], [0, 16, 31, 6.6], [12, 19, 31, 4.6], [18, 28, 41, 2.6], [22, 40, 50, 2.3]], '#c98d4a'); M.hull([[19, 46, 53, 2.7], [27, 47, 52.4, 2.4], [35, 47.6, 50, 1.1]], '#d9a262'); [-1, 1].forEach(function(z){ M.ball(25, 51, z*2.3, 1.3, '#1c2026', 6, 5); for(i=0; i<3; i++) M.tri([2, 27 - i*2, z*6], [-14 - i*4, 25 - i*3, z*11], [-6, 18, z*7], [0, .5, z], M.col(i % 2 ? '#8a5a2c' : '#e8c07a')); }); for(i=0; i<4; i++) M.tri([-30, 23, 0], [-52, 27 - i*2, i*4 - 6], [-34, 21, 0], [0, 1, 0], M.col('#8a5a2c')); }
  else if(k === 'era:ornileg'){ M.stick([0, 2, 3], [4, -8, 3], 2.4, '#b87c3c'); M.stick([4, -8, 3], [-3, -15, 3], 1.4, '#d9a262'); M.stick([-3, -15, 3], [5, -18, 3], 1.2, '#d9a262'); }
  else if(k === 'era:pip'){ M.hull([[-13, 3, 9, 2.4], [-6, 1.4, 13, 5.6], [3, 1.6, 13, 5.2], [9, 5, 15, 4], [15, 7, 11.4, 1.8]], '#a5754a'); M.hull([[-6, 1.2, 5, 4.2], [4, 1.4, 6, 4]], '#f0dcc0'); [-1, 1].forEach(function(z){ M.ball(6, 15.4, z*3.6, 2.8, '#c98d62', 9, 6); M.ball(11.4, 11.6, z*2.7, 1.2, '#1c2026', 7, 5); M.stick([5, 3, z*3], [8, 0, z*3.4], 1.1, '#8a5f3a'); M.stick([-7, 3, z*3.6], [-4, 0, z*4], 1.4, '#8a5f3a'); }); M.ball(15.4, 9.4, 0, 1.2, '#3a2418', 6, 5); M.stick([-12, 6, 0], [-22, 12, 2], 1.3, '#8a5f3a'); M.stick([-22, 12, 2], [-26, 20, 2], 1, '#8a5f3a'); }
  else if(k === 'era:berry'){ [[0, 6, 0], [6, 5, 3], [2, 5, -6]].forEach(function(p){ M.ball(p[0], p[1], p[2], 4.6, '#d9203a', 10, 7); }); M.stick([0, 9, 0], [2, 17, 0], .6, '#4f8a3a'); M.stick([6, 8, 3], [2, 17, 0], .5, '#4f8a3a'); M.tri([2, 17, 0], [12, 20, 3], [8, 15, -4], [0, 1, 0], M.col('#5fae4a')); }
  else if(k === 'era:float'){ M.stick([-9, 2, 0], [9, 2, 0], 3.4, '#c99a5f'); M.stick([0, 5, 0], [0, 17, 0], .7, '#8a6236'); M.tri([0, 17, 0], [0, 11, 0], [10, 14, 0], [0, 0, 1], M.col('#e8dcc0')); }
  else if(k === 'era:gem' || k === 'era:gemlit'){ M.soft = 0; M.em = k === 'era:gemlit' ? 1 : 0; [[0, 0, 6.4, 34, 0], [7, 3, 4, 20, .3], [-6, 4, 4.4, 23, -.25], [1, -6, 3.6, 17, 0]].forEach(function(q){ M.cone(q[0], 0, q[3]*.7, q[1], q[2], q[2]*.9, {s:0}, 6, 0); M.cone(q[0], q[3]*.7, q[3], q[1], q[2]*.9, 0, {s:0}, 6, 0); }); M.em = 0; }
  else if(k === 'era:dolphin'){ M.hull([[-30, 0, 4, 1], [-16, -4, 8, 5], [2, -7, 10, 8], [18, -5, 8, 6.4], [28, -2, 5, 3.4], [37, -1, 2, 1.4]], '#7f9db5'); M.hull([[-10, -6, 0, 4], [6, -8, 0, 6], [22, -5, 0, 4.4]], '#dfe8ee'); M.tri([-4, 9, 0], [-14, 19, 0], [-12, 7, 0], [0, 0, 1], M.col('#6f8ca4')); [-1, 1].forEach(function(z){ M.tri([-28, 2, 0], [-40, 3, z*12], [-34, 2, 0], [0, 1, 0], M.col('#6f8ca4')); M.tri([10, -2, z*7], [0, -8, z*15], [2, -3, z*7], [0, 1, 0], M.col('#6f8ca4')); M.ball(24, 3, z*4.6, 1.1, '#1c2026', 6, 4); }); }
  else if(k === 'era:gull'){ M.hull([[-10, 0, 2, .8], [0, -2, 3, 2.6], [8, 0, 4, 1.8], [12, 1, 2.4, .5]], '#ffffff'); [-1, 1].forEach(function(z){ M.quad([4, 1, z*2], [-3, 1, z*2], [-7, 5, z*15], [-1, 6, z*16], [0, 1, 0], M.col('#c9d1d8')); M.tri([-7, 5, z*15], [-1, 6, z*16], [-11, 2, z*26], [0, 1, 0], M.col('#59626a')); }); }
  else if(k === 'era:g:cave'){ M.flat(2300, -400, 1400, 1500, '#241b2c', -2); M.disc(3000, 300, 214, '#5f5248', 0, 34, 162); M.disc(3000, 306, 150, '#6a5c50', .3, 30, 108); for(i=0; i<=(LOW ? 14 : 22); i++){ a = Math.PI*(.98 + i/(LOW ? 14 : 22)*1.06); if(a > TAU - .22 || a > Math.PI*1.13 && a < Math.PI*1.44) continue; r = 34 + i*7 % 16; M.ball(3000 + Math.cos(a)*236, 18, 300 + Math.sin(a)*176, r + 14, ['#5a4c48', '#6a5a54', '#50444a'][i % 3], 10, 7, 0, 1, 92 + i*13 % 40, r + 10); }
    // the smooth wall for painting
    M.box(2846, 2962, 0, 98, 150, 170, '#b59a7a'); M.ball(2838, 20, 164, 26, '#6a5a54', 9, 6, 0, 1, 80); M.ball(2974, 10, 158, 26, '#5a4c48', 9, 6, 0, 1, 96); for(i=0; i<9; i++) M.ball(2846 + i*14.6, 100, 160, 13, i % 2 ? '#6a5a54' : '#5a4c48', 8, 6);
    for(i=0; i<(LOW ? 8 : 18); i++){ a = Math.PI*(1.04 + i/(LOW ? 8 : 18)*.92); M.cone(3000 + Math.cos(a)*200, 128 - i*17 % 34, 178, 296 + Math.sin(a)*146, 1, 9, '#6f5f58', 8); } M.box(2740, 3260, 176, 184, 90, 170, '#40353f');
    // light from outside, a small pool, mushrooms that glow
    M.em = 1; M.quad([3236, 0, 268], [3236, 0, 352], [3236, 86, 344], [3236, 86, 276], [-1, 0, 0], M.col('#ffe9b0')); M.em = 0; M.disc(3178, 310, 44, '#a08a68', .6, 18, 34); [262, 358].forEach(function(z, n){ M.ball(3226, 10, z, 24, '#5a4c48', 9, 7, 0, 1, 80); }); M.disc(2900, 372, 46, '#3f7f9a', .8, 20, 24); M.disc(2900, 372, 38, '#5fc6d8', 1, 20, 18); M.em = 1; [[2848, 330], [2858, 340], [2960, 390], [3060, 392], [3070, 384], [3150, 236]].forEach(function(p, n){ M.cone(p[0], 0, 9, p[1], 1.4, 1.2, '#dff4ff', 7); M.ball(p[0], 9, p[1], 5, n % 2 ? '#7fe6ff' : '#b9ffcf', 9, 5, 0, .5, 4); }); M.em = 0; }
  else return false; return true;
}
API.golds = golds; API.GOLD = GOLD; API.enter = enter; API.blocked = blocked; API.empty = empty; API.route = route; API.tick = tick; API.tap = tap; API.chips = chips; API.act = act; API.things = things; API.over = over; API.icons = icons; API.flat = flat; API.valley = valley; API.mesh = mesh; API._ = {door:door, HIDE:HIDE, NETS:NETS, WALK:WALK, water:water, tapGem:tapGem, gemAt:gemAt, hidden:hidden, wall:wall};
})();
