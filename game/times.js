/* ============================================================
   Bubble Town: driving to other times.

   The Comet, a silver car from Mr. Omar's shop, goes to another time
   when it is set and drives fast enough: 30 miles per hour in town (Coast
   Road allows 30), or on the highway (highway.js) or a racetrack (race.js).
     DINO      67 million years ago
     PAST      600 years ago, with the Calusa people of southwest Florida
     FUTURE    a city that nobody has built yet
   Each place has several things to do. All of them make a stamp.
   The cave, the T. rex valley and more for PAST are in timeland.js. Racing
   home, and flying in the future, are in timeroad.js.
   A phone booth in town reaches a sister who is in another time.

   About PAST: the Calusa fished with nets, dug canals for their canoes
   and built with shells (Florida Museum of Natural History). They are
   shown as skilled people at work, without costumes or invented words,
   and the game says that Native people live in Florida today.
   Saved in save.town.life.time. Plain Safari 12 JavaScript.
   ============================================================ */
(function(){
"use strict";
if(window.Times) return;
var MPH = 30, BOOTH = {x:1078, y:1078}, TAU = Math.PI*2;
var WEAVE = '#b8935a', SKIN = '#9c6440';
var ERAS = {
  dino:{n:'Dinosaurs', ic:'🦕', year:'67,000,000 years ago', w:1000, h:620, start:[500, 540], sky:['#f7d9a8', '#6fb7c9'], floor:'#8fae5a', pin:['dino', '🦕', 'I drove the Comet to the time of the dinosaurs'],
    hi:'Welcome to the time of the dinosaurs! Florida was under a warm sea back then, so the Comet landed out west.',
    npc:[{id:'duck', k:'era:duck', x:210, y:330, a:.5, r:46, n:'Mother duckbill', ic:'🦕'}, {id:'trike', k:'era:trike', x:800, y:400, a:Math.PI*.85, r:52, n:'Triceratops', ic:'🌿'}, {id:'rex', k:'era:rex', x:560, y:140, a:.15, r:74, n:'T. rex', ic:'💤'}],
    acts:[
      {id:'eggs', by:'duck', t:'bring', k:'era:egg', ic:'🥚', what:'egg', at:[[90, 520], [380, 250], [330, 560], [70, 170]], ask:'A mother dinosaur is looking for her eggs. They rolled away! Can you find 4 eggs and bring them back to her nest?', end:'Look, a baby is coming out! She is so happy. This is Edmontosaurus, a dinosaur with a beak like a duck. She ate plants.'},
      {id:'fern', by:'trike', t:'bring', k:'era:fern', ic:'🌿', what:'fern', at:[[690, 560], [930, 560], [650, 330]], ask:'This Triceratops looks hungry. Triceratops ate only plants. Can you bring 3 big ferns?', end:'Munch, munch! The name Triceratops means three-horned face. Count the horns: one, two, three!'},
      {id:'tooth', by:'rex', t:'sneak', k:'era:tooth', ic:'🦷', what:'tooth', at:[[668, 178]], ask:'Shh! That is a Tyrannosaurus rex, and it is fast asleep. It lost a tooth, right beside its nose. Can you tiptoe there and pick it up?', end:'You did it, so quietly! A T. rex lost its teeth again and again, and new ones grew. A tooth could be as long as a banana.'}]},
  past:{n:'Long ago in Florida', ic:'🛶', year:'600 years ago', w:1000, h:620, start:[500, 540], sky:['#dff3f5', '#59b4dc'], floor:'#cdbf8a', pin:['past', '🛶', 'I visited the Calusa people of long ago'],
    hi:'We are still in Florida, but 600 years ago. This town belongs to the Calusa people. They are great fishers and builders. We are guests here, so let us say hello.',
    npc:[{id:'net', f:{skin:SKIN, hair:'#1a1416', style:'long', shirt:WEAVE, pants:'#8a6a3e', plain:1}, x:270, y:330, a:1.2, r:16, n:'A net maker', ic:'🐚'}, {id:'fish', f:{skin:'#8f5a38', hair:'#1a1416', style:'long', shirt:'#a57f49', pants:'#7a5c34', plain:1}, x:720, y:330, a:1.9, r:16, n:'A fisher', ic:'🐟'}, {id:'boat', f:{skin:'#a56d47', hair:'#1a1416', style:'long', shirt:'#c4a26a', pants:'#8a6a3e', plain:1}, x:830, y:470, a:2.6, r:16, n:'A canoe guide', ic:'🛶'}],
    acts:[
      {id:'shell', by:'net', t:'bring', k:'era:shell', ic:'🐚', what:'shell', at:[[110, 470], [400, 470], [180, 560], [610, 550]], ask:'Hello! I am making a net from palm fibers. I tie shells along the bottom, so the net sinks. Could you find 4 shells for me?', end:'Thank you! The shells pull the net down, and pieces of wood hold up the top. Now it stands in the water like a wall, and the fish swim in.'},
      {id:'share', by:'fish', t:'panel', fn:'share', ic:'🐟', ask:'Look how many fish we caught! We share them, so every family has enough. Can you help me share them fairly?', end:'Every family has the same. The Calusa did not need big farms, because the sea gave them so much food.'},
      {id:'canoe', by:'boat', t:'ride', ic:'🛶', ask:'Our canoes go everywhere. We even dig canals by hand, so a canoe can go straight across an island! Would you like a ride around ours?', end:'What a ride! A canoe like this was made from one big tree trunk. You can still see the old shell mounds in Florida today.'}],
    bye:'Native people are not only in stories from long ago. The Seminole and Miccosukee people live in Florida today. They go to school, run businesses, and keep their languages and traditions.'},
  future:{n:'The far future', ic:'🚀', year:'500 years from now', w:1000, h:620, start:[500, 540], sky:['#ffd9ec', '#6a6fd8'], floor:'#a9dcb8', pin:['future', '🚀', 'I visited a city of the future'],
    hi:'This is 500 years from now! Nobody knows what the future will be like. This is one that we imagined. What would you put in it?',
    npc:[{id:'beep', k:'era:robot', x:240, y:340, a:1.1, r:16, n:'Beep', ic:'🔋', sway:1}, {id:'bolt', k:'era:robot2', x:720, y:300, a:1.9, r:16, n:'Bolt', ic:'🤖', sway:1}, {id:'pad', k:'era:pad', x:880, y:480, a:0, r:1, n:'Beam pad', ic:'✨', flat:1}, {id:'cap', f:{skin:'#5e3b26', hair:'#1a1416', style:'curly', shirt:'#c2405f', pants:'#22345f', plain:1}, x:1690, y:250, a:1.7, r:16, n:'Captain Zuri', ic:'⭐', deck:1}, {id:'down', k:'era:pad', x:1600, y:400, a:0, r:1, n:'Beam pad', ic:'✨', flat:1, deck:1}],
    acts:[
      {id:'batt', by:'beep', t:'bring', k:'era:batt', ic:'🔋', what:'battery', many:'batteries', at:[[90, 540], [340, 170], [610, 560]], ask:'Beep boop! My lights are getting dim. Could you find 3 batteries for me?', end:'Beep! I feel great! My energy comes from the sun. The big panels on the roofs fill the batteries all day.'},
      {id:'code', by:'bolt', t:'panel', fn:'code', ic:'🤖', ask:'I want to water the flower, but I need a program. A program is a list of steps. Can you tell me which way to go?', end:'It works! You wrote a program. Every robot and every game needs somebody who thinks about the steps, one at a time.'},
      {id:'deck', by:'cap', t:'panel', fn:'stars', ic:'⭐', ask:'Welcome to the star deck! From here we can see the planets. Let us see what you know.', end:'You would be a wonderful explorer. We travel to learn, and we are kind to everybody we meet.'}]}
};
var JOKES = ['Hello? You have the wrong century. Please hang up, and try again in 300 years.', 'Hello! This is you, from tomorrow. Do not forget to brush your teeth. Okay, bye!', 'Hello? Did somebody order forty pizzas for the dinosaurs? They want no meat, please.', 'Hello! You have reached the year 3000. We are all outside playing. Leave a message after the beep. Beep!', 'Hello? Shh, I am hiding from a T. rex. Can you call back in a million years?'];
var API = window.Times = {on:false}, S = null, charge = 0, buzz = 0, joke = Math.floor(Math.random()*5), pals = {};

function el(t, c, x){ var e = document.createElement(t); if(c) e.className = c; if(x !== undefined) e.textContent = x; return e; }
function $(x){ return document.getElementById(x); }
function easy(){ return save.mode === 'easy'; }
function lf(){ var L = Life.saved(); if(!L.time || typeof L.time !== 'object') L.time = {}; var d = L.time; d.did = d.did || {}; d.stamp = d.stamp || {}; if(d.set && !ERAS[d.set]) d.set = ''; return d; }
function keep(){ try{ persist(); }catch(e){} }
function comet(){ var D = dv2; return !!(D && !D.foot && !D.veh && window.Garage && Garage.kind() === 'time' && !Garage.trying()); }
function actOf(npc){ return S.e.acts.filter(function(a){ return a.by === npc; })[0]; }
function who(id){ return S.e.npc.filter(function(n){ return n.id === id; })[0]; }
function dist(a, b, c, d){ return Math.hypot(a - c, b - d); }

/* ============================ IN TOWN: SETTING THE TIME ============================ */
function chips(want, D){
  if(comet()){ var d = lf(); want.unshift(['timeset', d.set ? '⏰ Going to: ' + ERAS[d.set].ic : '⏰ Set the time']); }
  if(D.foot && dist(D.x, D.y, BOOTH.x, BOOTH.y) < 75) want.unshift(['booth', '☎️ Phone booth']);
}
function act(id){ if(id === 'timeset'){ dv2.v = 0; panel(); return true; } if(id === 'booth'){ booth(); return true; } return false; }
/* where: '' in town, or 'hwy' or 'race' */
function panel(where){
  var d = lf(); placeShow('⏰ The Comet', 'Where in time?', null, 'Choose a time. Then drive ' + (where ? 'fast' : MPH + ' miles per hour') + '!', function(b){
    var g = el('div', 'grid3'); b.appendChild(g); Object.keys(ERAS).forEach(function(k){ var e = ERAS[k], n = e.acts.filter(function(a){ return d.did[k + a.id]; }).length, c = el('div', 'tile' + (d.set === k ? ' sel' : '')); c.appendChild(el('span', 'big', e.ic)); c.appendChild(document.createTextNode(e.n)); c.appendChild(el('span', 'cost', e.year)); c.appendChild(el('span', 'cost', d.stamp[k] ? '🏅 All done!' : '⭐'.repeat(n) + '☆'.repeat(e.acts.length - n)));
      c.onclick = function(){ d.set = k; keep(); Audio_.tone(880, .1, 'square', .05); Audio_.tone(1175, .16, 'square', .05, .1); if(where){ placeLeave(); toast('⏰ The clock is set! Now go fast'); } else ready(k); }; g.appendChild(c); });
    if(d.set) plBtn(b, '✖ Stay in our time', function(){ d.set = ''; keep(); placeLeave(); toast('⏰ The clock is off'); }, 'ghost');
  });
}
function ready(k){
  var e = ERAS[k]; placeShow('⏰ The Comet', e.ic + ' ' + e.year, null, 'The clock is set! Now drive ' + MPH + ' miles per hour. Coast Road is the only street here where you may go that fast. The highway and the raceway work too!', function(b){
    plBtn(b, '🛣️ Take me to Coast Road', function(){ placeLeave(); if(dv2) driveTo(330, 1200, '🛣️ Driving to Coast Road'); }); if(window.Hwy) plBtn(b, '🛣️ Highway', function(){ placeLeave(); Hwy.go(); }); if(window.Race) plBtn(b, '🏁 Raceway', function(){ placeLeave(); Menu.goIn({k:'place', id:'race'}); }); plBtn(b, '🚗 I will drive', placeLeave, 'ghost');
    if(town().fuel < .15){ var p = el('p', 'note', '⛽ The car is low on gas. It cannot go fast enough. Fill it up at Gus’s Gas first!'); p.style.fontSize = '17px'; b.appendChild(p); } });
}
/* the clock charges while you are fast enough. true: we are leaving! */
function drive(dt, v, need, where, D){
  var d = save && dv2 ? lf() : null, k; if(!d || !d.set || overlay){ charge = 0; return false; } if(v < need){ charge = Math.max(0, charge - dt*1.5); return false; }
  charge += dt/1.7; buzz -= dt; if(buzz <= 0){ buzz = .1; Audio_.tone(220 + charge*900, .1, 'sawtooth', .03); if(D) Life.puff(D.x - Math.cos(D.a)*22, D.y - Math.sin(D.a)*22); }
  if(charge < 1) return false; charge = 0; k = d.set; d.set = ''; keep(); open(k, 'car', where); return true;
}
function townTick(dt){
  if(window.Hwy && Hwy.on || window.Race && Race.on) return; var D = dv2, d = save && D ? lf() : null; if(!d) return; if(!d.set || !comet() || overlay || (window.Cop && Cop.busy())){ charge = 0; return; }
  drive(dt, Math.abs(D.v)/10, easy() ? 25 : MPH, '', D);
}
function hud(g, t){ if(save && dv2 && comet()) gauge(g, Math.abs(dv2.v)/10, easy() ? 25 : MPH, VH*(VW > VH ? .2 : .3)); }
function gauge(g, v, need, y){ var d = lf(); if(!d.set) return; dial(g, v, need, y, ERAS[d.set].year, charge); }
function dial(g, v, need, y, words, charge){
  v = Math.round(v); var W = Math.min(330, VW*.6), x = VW/2 - W/2, k = clamp(v/need, 0, 1);
  g.fillStyle = 'rgba(10,14,24,.85)'; roundRect(g, x, y, W, 58, 12); g.fill(); g.strokeStyle = '#7fe6ff'; g.lineWidth = 2; g.stroke(); g.textAlign = 'left'; g.font = '700 17px monospace'; g.fillStyle = '#ffb84d'; g.fillText(words, x + 14, y + 23, W - 28); g.fillStyle = '#26303c'; roundRect(g, x + 14, y + 34, W - 100, 12, 6); g.fill(); g.fillStyle = charge > 0 ? '#7fe6ff' : '#6ee6a0'; roundRect(g, x + 14, y + 34, Math.max(12, (W - 100)*k), 12, 6); g.fill(); g.fillStyle = '#7fe6ff'; g.textAlign = 'right'; g.fillText(v + '/' + need, x + W - 14, y + 46);
  if(charge > 0){ g.strokeStyle = 'rgba(160,240,255,' + (.3 + charge*.6) + ')'; g.lineWidth = 3; for(var i=0; i<5; i++){ var X = Math.random()*VW, Y = Math.random()*VH; g.beginPath(); g.moveTo(X, Y); for(var j=0; j<4; j++) g.lineTo(X += (Math.random() - .5)*90, Y += (Math.random() - .5)*90); g.stroke(); } g.fillStyle = 'rgba(210,248,255,' + charge*charge*.7 + ')'; g.fillRect(0, 0, VW, VH); }
}
/* the phone booth */
function traveler(){ if(Net.st !== 'on') return null; return peerList().filter(function(p){ return tm(p.s.tm); })[0] || null; }
/* the last two, when driving or flying there: 1 fly, 2 road, and the paint */
function tm(q){ return Array.isArray(q) && (q.length === 5 || q.length === 7 && /^#[0-9a-f]{6}$/i.test(q[6])) && Object.prototype.hasOwnProperty.call(ERAS, q[0]) && q.slice(1, 6).every(function(n){ return typeof n === 'number' && isFinite(n); }) ? q : null; }
function booth(){
  var p = traveler(); Audio_.tone(440, .4, 'sine', .07); Audio_.tone(480, .4, 'sine', .07); Audio_.tone(440, .4, 'sine', .07, .6); Audio_.tone(480, .4, 'sine', .07, .6);
  if(p){ var k = p.s.tm[0]; placeShow('☎️ Phone booth', 'Ring, ring!', null, 'Hello! It is ' + p.s.nm + '. I am with ' + (k === 'dino' ? 'the dinosaurs' : k === 'past' ? 'the Calusa people, long ago' : 'the robots, in the future') + '! Come here!', function(b){ plBtn(b, '✨ Go to ' + tagName(p.s), function(){ placeLeave(); open(k, 'booth'); }); }, 'The phone'); return; }
  joke = (joke + 1) % JOKES.length; placeShow('☎️ Phone booth', 'Ring, ring!', null, JOKES[joke], function(b){ plBtn(b, '☎️ Call again', booth); var n = el('p', 'note', 'When somebody you play with is in another time, this phone can take you there.'); n.style.fontSize = '16px'; b.appendChild(n); }, 'The phone');
}

/* ============================ IN ANOTHER TIME ============================ */
function open(k, how, from){
  var e = ERAS[k], D = dv2; if(!e || !D) return; openLayer(null); D.v = 0; D.auto = D.goal = null; pals = {};
  S = {k:k, e:e, how:how, from:from || '', road:null, t:0, flash:1, me:{x:e.start[0] + 46, y:e.start[1], a:-Math.PI/2, h:0, vh:0, ph:0, v:0}, goal:null, on:{}, got:{}, items:[], fx:[], cx:e.start[0], cy:e.start[1], deck:0, wake:0, slow:0, near:null, did:{}};
  API.on = true; $('boatBar').dataset.key = ''; showPads(true); $('padA').textContent = 'JUMP'; $('padB').hidden = true;
  Audio_.sweep(200, 1800, .5, 'sawtooth', .05); Audio_.noise(.35, 700, .6, .12, 'lowpass'); Audio_.great(); Life.remember(e.pin[0], e.pin[1], e.pin[2]); if(window.TimeLand) TimeLand.enter(S); if(window.Beast) Beast.enter(S); if(how === 'car' && k === 'future' && window.TimeRoad) TimeRoad.fly(1);
  setTimeout(function(){ if(S && S.e === e && !overlay) placeShow('⏰ ' + e.year, e.ic + ' ' + e.n, null, e.hi + (S.road ? ' And look, the Comet can fly!' : ''), function(b){ if(S) stamps(b); plBtn(b, S && S.road ? '🚀 Let us fly!' : '👣 Let us look around', placeLeave); }); }, 1500); bar();
}
function stamps(b){ var d = lf(), p = el('p', 'stat', S.e.acts.map(function(a){ return (d.did[S.k + a.id] ? '⭐ ' : '☆ ') + a.ic; }).join('    ')); p.style.cssText = 'font-size:24px;white-space:pre-wrap;margin:6px 0'; b.appendChild(p); }
function close(){
  if(!API.on) return; API.on = false; var how = S && S.how, from = S && S.from; S = null; $('toast').style.top = ''; try{ speechSynthesis.cancel(); }catch(e){} if(window.Town3D && Town3D.reset) Town3D.reset(); $('boatBar').dataset.key = '';
  if(dv2 && scene === 'drive' && (from === 'hwy' && window.Hwy && Hwy.wake() || from === 'race' && window.Race && Race.wake())){ Audio_.sweep(1800, 200, .5, 'sawtooth', .05); toast('⏰ Welcome back! You were away for one second'); return; }
  if(dv2 && scene === 'drive'){ dv2.v = 0; showPads(true); if(Life.pads) Life.pads(); driveBar(); Audio_.sweep(1800, 200, .5, 'sawtooth', .05); toast(how === 'booth' ? '☎️ Click! Back in Bubble Town' : '⏰ Welcome back! You were away for one second'); }
}
function home(){ if(S && S.how === 'car' && window.TimeRoad) TimeRoad.home(); else close(); }
function bye(){ if(!S) return; var e = S.e; if(e.bye && !S.said){ S.said = 1; placeShow('⏰ ' + e.year, 'Before we go', null, e.bye, function(b){ plBtn(b, S.how === 'car' ? '⏰ Race home!' : '☎️ Back to Bubble Town', function(){ placeLeave(); home(); }); }); return; } home(); }
function bar(){
  if(!S) return; var L = [], b = $('boatBar'), n = S.near, a = n && actOf(n.id), key; if(S.road) L = TimeRoad.chips(); else if(window.TimeLand && TimeLand.chips(S)) L = TimeLand.chips(S); else if(window.Beast && Beast.chips(S)) L = Beast.chips(S); else if(S.ride) L.push(['', '🛶 Enjoy the ride']);
  else { if(n) L.push(['talk', n.chip ? n.chip : n.id === 'pad' ? '✨ Beam up' : n.id === 'down' ? '✨ Beam down' : S.k === 'dino' ? '👀 Look closer' : '👋 Say hi to ' + n.n.replace(/^A /, 'the ')]); if(S.k === 'future' && S.how === 'car' && window.TimeRoad && !S.deck) L.push(['fly', '🚀 Fly the Comet']);
    if(S.on.tooth === 1) L.push(['tip', S.slow ? '👟 Walk normally' : '🤫 Tiptoe']); if(window.Beast) Beast.extra(S, L); L.push(['x', S.how === 'booth' ? '☎️ Back to Bubble Town' : '⏰ Race home']); }
  key = 'time' + L.map(function(w){ return w[1]; }).join(); if(b.dataset.key === key) return; b.dataset.key = key; b.hidden = false; b.innerHTML = '';
  L.forEach(function(w){ var c = el('button', 'chip', w[1]); c.type = 'button'; c.onclick = function(ev){ ev.stopPropagation(); if(!S) return; Audio_.blip(700); if(w[0] === 'x') bye(); else if(w[0] === 'tip'){ S.slow = S.slow ? 0 : 1; bar(); } else if(w[0] === 'talk' && S.near) talk(S.near); else if(w[0] === 'fly') TimeRoad.fly(0); else if(S.road) TimeRoad.act(w[0]); else if(window.Beast && Beast.act(S, w[0])); else if(window.TimeLand) TimeLand.act(S, w[0]); }; b.appendChild(c); });
}
function talk(n){
  var a = actOf(n.id), e = S.e, f = n.f || null, name = n.n, voice = S.k === 'dino' ? null : {name:n.n}; S.goal = null;
  if(n.go) return n.go(S); if(n.id === 'pad' || n.id === 'down') return beam(n.id === 'pad'); if(!a) return; var st = S.on[a.id];
  if(st === 2){ placeShow(a.ic + ' ' + e.n, name, f, a.end, null, voice || undefined); return; }
  if(st === 1 && (a.t === 'bring' || a.t === 'sneak')){ if(S.got[a.id] >= a.at.length) return finish(a); placeShow(a.ic + ' ' + e.n, name, f, 'You have ' + (S.got[a.id] || 0) + ' of ' + a.at.length + '. Keep looking!', function(b){ plBtn(b, '👀 Okay!', placeLeave); }, voice || undefined); return; }
  placeShow(a.ic + ' ' + e.n, name, f, a.ask, function(b){
    plBtn(b, a.yes ? a.yes : a.t === 'ride' ? '🛶 Yes, please!' : a.t === 'sneak' ? '🤫 I will tiptoe' : a.fn === 'stars' ? '👍 I am ready' : '👍 I will help', function(){ if(!S) return; S.on[a.id] = 1;
      if(a.t === 'panel') return PANEL[a.fn](a, f, voice); placeLeave(); if(a.t === 'do') return a.start(S, a); if(a.t === 'ride') return ride(a); S.got[a.id] = 0; if(a.t === 'sneak') S.slow = 1; a.at.forEach(function(p, i){ S.items.push({a:a, k:a.k, x:p[0], y:p[1], ic:a.ic, i:i}); }); toast(a.ic + ' Look for the ' + (a.at.length > 1 ? (a.many || a.what + 's') : a.what)); });
  }, voice || undefined);
}
function finish(a){
  if(!S || S.on[a.id] === 2 && !a.again) return; S.on[a.id] = 2; var d = lf(), id = S.k + a.id, first = !d.did[id], n = who(a.by) || {n:'The Comet', x:S.me.x, y:S.me.y}, pay = first ? 4 : 1, all; d.did[id] = (d.did[id] || 0) + 1; Life.biz().coins += pay; S.slow = 0;
  all = S.e.acts.every(function(q){ return d.did[S.k + q.id]; }); var stamp = all && !d.stamp[S.k]; if(stamp){ d.stamp[S.k] = 1; Life.biz().coins += 10; } keep(); Audio_.great(); party(n.x, n.y);
  placeShow(a.ic + ' ' + S.e.n, 'You did it! +' + pay + ' 💰', n.f || null, a.end, function(b){ stamps(b); if(stamp){ var p = el('p', 'stat', '🏅 You did everything here! +10 💰'); p.style.fontSize = '20px'; b.appendChild(p); } plBtn(b, '😊 Hooray!', placeLeave); }, S.k === 'dino' ? undefined : {name:n.n});
}
function party(x, y){ if(!S) return; for(var i=0; i<(window.LEGACY ? 14 : 26); i++) S.fx.push({x:x, y:y, h:20, vx:Math.random()*140 - 70, vy:Math.random()*140 - 70, vh:60 + Math.random()*90, t:0, c:['#ffd23f', '#ff7ab0', '#7fe6ff', '#6ee6a0'][i % 4]}); }
function beam(up){
  var s = S; s.beam = {t:0, up:up}; Audio_.sweep(400, 1600, .9, 'sine', .08); Audio_.sweep(600, 2200, .9, 'sine', .05, .15);
}
function ride(a){ S.ride = {act:a, x:898, y:425, a:-1.5, t:0, i:0, P:[[898, 425], [905, 350], [896, 210], [820, 96], [500, 72], [180, 80], [96, 210], [94, 400]], say:[[1, 'Hold on! The trees with long legs are mangroves. Baby fish hide between their roots.'], [6, 'Look at the tall mound. It is made of shells, millions of them!'], [12, 'The house on top has a roof of palm leaves. It stays cool and dry.']]}; Audio_.noise(.4, 900, .7, .06, 'lowpass'); }

/* ---------------- small games in a panel ---------------- */
var PANEL = {
  share:function(a, f, v){
    var N = easy() ? 2 : 3, each = easy() ? 3 : 4, left = N*each, B = [], i; for(i=0; i<N; i++) B.push(0);
    placeShow('🐟 Sharing', 'A fair share', f, 'There are ' + left + ' fish and ' + N + ' families. Tap a basket to put in a fish. Everybody gets the same!', function(b){ var top = el('p', 'stat'), g = el('div', 'grid3'), hint = el('p', 'note'); hint.style.cssText = 'font-size:17px;color:#ffd479'; b.appendChild(top); b.appendChild(g); b.appendChild(hint); top.style.fontSize = '26px';
      function paint(){ top.textContent = left ? '🐟'.repeat(left) : 'All shared!'; g.innerHTML = ''; B.forEach(function(n, i){ var c = el('div', 'tile'); c.appendChild(el('span', 'big', '🧺')); c.appendChild(document.createTextNode(n ? '🐟'.repeat(n) : 'empty')); c.appendChild(el('span', 'cost', String(n))); c.onclick = function(){ if(!left) return; left--; B[i]++; Audio_.pop(); paint(); check(); }; g.appendChild(c); }); }
      function check(){ if(left) return; if(B.every(function(n){ return n === each; })){ hint.textContent = '⭐ ' + N*each + ' ÷ ' + N + ' = ' + each; Audio_.good(); setTimeout(function(){ if(S && b.contains(g)) finish(a); }, 1200); } else { hint.textContent = '💡 ' + B.join(', ') + '. Is that the same for everybody? Let us try again.'; Audio_.nope(); setTimeout(function(){ if(!b.contains(g)) return; left = N*each; B = B.map(function(){ return 0; }); paint(); }, 2200); } }
      paint(); }, v); },
  code:function(a, f, v){
    var W = easy() ? 3 : 5, H = easy() ? 2 : 4, wall = easy() ? {} : {'1,2':1, '1,3':1, '3,0':1, '3,1':1}, goal = easy() ? [2, 0] : [4, 0], at, prog = [], busy = false, DIR = {u:[0, -1, '⬆️'], d:[0, 1, '⬇️'], l:[-1, 0, '⬅️'], r:[1, 0, '➡️']};
    placeShow('🤖 Robot code', 'Write a program', null, 'Tap the arrows to make a list of steps. Then press Go! Bring Bolt to the flower.', function(b){
      var g = el('div'), p = el('p', 'stat'), row = el('div'), hint = el('p', 'note'); hint.style.cssText = 'font-size:17px;color:#ffd479;min-height:22px'; p.style.cssText = 'font-size:24px;min-height:34px;margin:8px 0;word-break:break-all'; g.style.cssText = 'display:inline-block;background:rgba(10,20,40,.5);border-radius:12px;padding:6px'; b.appendChild(g); b.appendChild(p); b.appendChild(row); b.appendChild(hint);
      function reset(){ at = [0, H - 1]; } function paint(k){ g.innerHTML = ''; for(var y=0; y<H; y++){ var r = el('div'); r.style.display = 'flex'; for(var x=0; x<W; x++){ var c = el('div', '', at[0] === x && at[1] === y ? '🤖' : goal[0] === x && goal[1] === y ? '🌼' : wall[x + ',' + y] ? '🌳' : ''); c.style.cssText = 'width:54px;height:46px;margin:2px;border-radius:8px;font-size:30px;line-height:46px;text-align:center;background:' + (wall[x + ',' + y] ? '#3b6a48' : '#dfe8f2'); r.appendChild(c); } g.appendChild(r); } p.textContent = prog.length ? prog.map(function(q, i){ return i === k ? '👉' + DIR[q][2] : DIR[q][2]; }).join(' ') : 'Your program is empty.'; }
      ['l', 'u', 'd', 'r'].forEach(function(k){ plBtn(row, DIR[k][2], function(){ if(busy || prog.length >= 14) return; prog.push(k); Audio_.blip(500 + prog.length*40); paint(); }, 'ghost'); }); plBtn(row, '↩️ Undo', function(){ if(!busy){ prog.pop(); paint(); } }, 'ghost');
      plBtn(row, '▶️ Go!', function(){ if(busy || !prog.length) return; busy = true; reset(); hint.textContent = ''; var i = 0; (function step(){ if(!b.contains(g)) return; if(i >= prog.length){ busy = false; hint.textContent = '💡 Bolt stopped here. Which steps are missing?'; Audio_.nope(); return; }
        var q = DIR[prog[i]], x = at[0] + q[0], y = at[1] + q[1]; if(x < 0 || y < 0 || x >= W || y >= H || wall[x + ',' + y]){ paint(i); busy = false; hint.textContent = '💡 Bump! Step ' + (i + 1) + ' does not work. Fix it, and try again. Fixing a program is called debugging.'; Audio_.bonk(); return; }
        at = [x, y]; paint(i); Audio_.tone(600 + i*40, .08, 'square', .04); i++; if(x === goal[0] && y === goal[1]){ hint.textContent = '⭐ Splash! The flower is happy.'; Audio_.good(); setTimeout(function(){ if(S && b.contains(g)) finish(a); }, 1300); return; } setTimeout(step, 420); })(); });
      reset(); paint(); }, v); },
  stars:function(a, f, v){
    var Q = [{q:'Which planet has big, bright rings?', c:['Saturn', 'Earth', 'Mars'], ok:0, h:'It is the one that looks like it wears a hat.'}, {q:'Which planet is called the red planet?', c:['Earth', 'Mars', 'Saturn'], ok:1, h:'Look for the red one.'}, {q:'Which planet has oceans, trees, and you?', c:['Saturn', 'Mars', 'Earth'], ok:2, h:'It is blue and green. It is our home!'}], i = 0;
    (function ask(){ var q = Q[i]; placeShow('⭐ The star deck', q.q, f, q.q, function(b){ var g = el('div', 'grid3'), hint = el('p', 'note'); hint.style.cssText = 'font-size:17px;color:#ffd479'; b.appendChild(g); b.appendChild(hint); q.c.forEach(function(n, k){ var t = el('div', 'tile'); t.appendChild(planet(n)); t.appendChild(document.createTextNode(n)); t.onclick = function(){ if(g.done) return; if(k !== q.ok){ t.style.opacity = .35; Audio_.nope(); hint.textContent = '💡 ' + q.h; return; } g.done = 1; t.className = 'tile sel'; Audio_.good(); setTimeout(function(){ if(!S || !b.contains(g)) return; if(++i < Q.length) ask(); else finish(a); }, 900); }; g.appendChild(t); }); }, v); })(); }
};
function planet(n){ var c = document.createElement('canvas'), g; c.width = 120; c.height = 90; c.style.cssText = 'display:block;margin:0 auto 4px;width:90px;height:68px'; g = c.getContext('2d'); drawPlanet(g, n, 60, 45, 28); return c; }
function drawPlanet(g, n, x, y, r){
  g.save(); g.translate(x, y); var ring = function(a, b){ g.strokeStyle = '#e8d3a0'; g.lineWidth = r*.2; g.beginPath(); g.ellipse(0, 0, r*1.75, r*.5, -.25, a, b); g.stroke(); }; if(n === 'Saturn') ring(Math.PI, TAU);
  g.fillStyle = n === 'Earth' ? '#3f8fd8' : n === 'Mars' ? '#d0633a' : '#e6c07a'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.save(); g.clip(); if(n === 'Earth'){ g.fillStyle = '#4fae5a'; [[-.4, -.3, .42], [.3, .25, .36], [-.25, .55, .22], [.6, -.5, .25]].forEach(function(q){ g.beginPath(); g.arc(q[0]*r, q[1]*r, q[2]*r, 0, 7); g.fill(); }); } else if(n === 'Mars'){ g.fillStyle = 'rgba(120,40,20,.4)'; [[-.3, -.2, .22], [.4, .2, .16], [0, .5, .13]].forEach(function(q){ g.beginPath(); g.arc(q[0]*r, q[1]*r, q[2]*r, 0, 7); g.fill(); }); } else { g.fillStyle = 'rgba(190,130,60,.45)'; g.fillRect(-r, -r*.35, r*2, r*.18); g.fillRect(-r, r*.2, r*2, r*.14); } g.restore(); if(n === 'Saturn') ring(0, Math.PI); g.restore();
}

/* ============================ MOVING ============================ */
var ROCKS = {dino:[[455, 330, 26], [120, 250, 22], [900, 250, 30]], past:[[500, 250, 118]], future:[[500, 250, 70], [80, 330, 34]]};
function blocked(x, y){
  var e = S.e, i, q; var o = window.TimeLand ? TimeLand.blocked(S, x, y) : undefined; if(o !== undefined) return o; if(S.deck) return x < 1530 || x > 1770 || y < 200 || y > 440; if(x < 40 || y < 40 || x > e.w - 40 || y > e.h - 30) return true; if(S.k === 'past' && (y < 130 || x < 132 && y < 440 || x > 868 && y < 440)) return true; if(S.k === 'dino' && y < 90) return true;
  for(i=0; i<ROCKS[S.k].length; i++){ q = ROCKS[S.k][i]; if(dist(x, y, q[0], q[1]) < q[2]) return true; } for(i=0; i<e.npc.length; i++){ q = e.npc[i]; if(!q.flat && q.id !== S.gone && dist(x, y, q.x, q.y) < q.r) return true; } return dist(x, y, e.start[0], e.start[1]) < 26;
}
/* something in the way: find a way along it. (S.st belongs to Stomper in timeland.js, never use that name here) */
function around(m, d){
  var k, j, q, x, y; for(j=0; j<2; j++) for(k=1; k<6; k++){ q = (S.side || 1)*(j ? -1 : 1); x = m.x + Math.cos(m.a + q*k*.36)*d; y = m.y + Math.sin(m.a + q*k*.36)*d; if(!blocked(x, y)){ m.x = x; m.y = y; m.a += q*k*.36; S.side = q; return; } }
}
function tick(dt){
  if(!API.on){ townTick(dt); return false; } if(!S || !dv2 || scene !== 'drive'){ close(); return true; }
  var s = S, m = s.me, v, n, i, a, sp = 0, top = s.beast ? 185 : s.slow ? 48 : 150; s.t += dt; s.flash = Math.max(0, s.flash - dt/1.4); if($('pads').hidden) showPads(true); $('padA').textContent = 'JUMP'; $('padB').hidden = true;
  s.fx = s.fx.filter(function(p){ p.t += dt; p.x += p.vx*dt; p.y += p.vy*dt; p.vh -= 190*dt; p.h = Math.max(0, p.h + p.vh*dt); return p.t < 1.4; });
  if(s.road){ TimeRoad.tick(dt); if(S) pal(dt); if(S) bar(); return true; } if(!overlay && window.TimeLand) TimeLand.tick(s, dt);
  if(m.h > 0 || m.vh){ m.vh -= 420*dt; m.h += m.vh*dt; if(m.h <= 0) m.h = m.vh = 0; }
  if(s.beam){ s.beam.t += dt; if(s.beam.t > 1 && !s.beam.did){ s.beam.did = 1; s.deck = s.beam.up ? 1 : 0; m.x = s.deck ? 1600 : 880; m.y = s.deck ? 382 : 508; m.a = Math.PI/2; s.cx = m.x; s.cy = m.y; if(s.deck) toast('⭐ The star deck'); } if(s.beam.t > 2) s.beam = null; pal(dt); bar(); return true; }
  if(s.ride) rideTick(dt);
  else if(s.boat || s.gem || s.blow){ m.v = 0; s.near = null; }
  else if(!overlay){
    v = stickVec(); var mag = Math.hypot(v.x, v.y); if(mag > .2){ m.a = Math.atan2(v.y, v.x); sp = Math.min(1, mag)*top; s.goal = null; } else if(s.goal){ if(dist(s.goal[0], s.goal[1], m.x, m.y) < 8) s.goal = s.path && s.path.length ? s.path.shift() : null; else { m.a = Math.atan2(s.goal[1] - m.y, s.goal[0] - m.x); sp = top; var gd = dist(s.goal[0], s.goal[1], m.x, m.y); if(s.gk !== s.goal || gd < s.gd - 3){ s.gk = s.goal; s.gd = gd; s.gt = 0; } else if((s.gt += dt) > 1.6){ s.goal = s.path = null; s.gt = 0; sp = 0; } } }
    m.v = sp; if(sp){ m.ph += dt*(s.slow ? .6 : 1); var x = m.x + Math.cos(m.a)*sp*dt, y = m.y + Math.sin(m.a)*sp*dt, h = 0, stuck = blocked(m.x, m.y), ox = m.x, oy = m.y; if(!blocked(x, m.y) || stuck) m.x = x; else h++; if(!blocked(m.x, y) || stuck) m.y = y; else h++; if(h && s.goal && !stuck){ m.x = ox; m.y = oy; around(m, sp*dt); if((s.held = (s.held || 0) + dt) > 2.6){ s.goal = s.path = null; s.held = 0; } } else if(sp) s.held = Math.max(0, (s.held || 0) - dt*.4); }
    // things to pick up
    for(i=s.items.length - 1; i>=0; i--){ a = s.items[i]; if(dist(a.x, a.y, m.x, m.y) > 28) continue; s.items.splice(i, 1); s.got[a.a.id]++; Audio_.pop(); Audio_.tone(700 + s.got[a.a.id]*120, .15, 'triangle', .1); var left = a.a.at.length - s.got[a.a.id];
      if(left) toast(a.ic + ' ' + s.got[a.a.id] + ' of ' + a.a.at.length); else if(a.a.t === 'sneak') finish(a.a); else toast(a.ic + ' You have them all! Bring them to ' + who(a.a.by).n.replace(/^A /, 'the ').replace(/^Mother/, 'the mother')); }
    // shh! running wakes the T. rex, and it only wants to sleep
    if(s.on.tooth === 1 && s.k === 'dino'){ n = who('rex'); if(dist(n.x + 40, n.y, m.x, m.y) < 175 && sp > 75) s.wake += dt; else s.wake = Math.max(0, s.wake - dt*.6); if(s.wake > .7){ s.wake = 0; s.roar = 1.6; Audio_.noise(.9, 240, .8, .25, 'lowpass'); Audio_.sweep(180, 70, .9, 'sawtooth', .08); toast('🦖 Yawn! Too loud. Try again on tiptoe'); m.x = 520; m.y = 330; s.goal = null; s.slow = 1; } }
    s.near = null; var bd = 1e9; s.e.npc.forEach(function(q){ if(!!q.deck !== !!s.deck) return; var d = dist(q.x, q.y, m.x, m.y) - q.r; if(d < (q.id === 'rex' ? 85 : 42) && d < bd){ bd = d; s.near = q; } });
    if(s.near && (a = actOf(s.near.id)) && a.t === 'bring' && s.on[a.id] === 1 && s.got[a.id] >= a.at.length) finish(a);
  }
  if(s.roar > 0) s.roar -= dt; s.cx = lerp(s.cx, m.x, Math.min(1, dt*4)); s.cy = lerp(s.cy, m.y, Math.min(1, dt*4)); if(window.Beast && !overlay) Beast.tick(s, dt); if(!S) return true; pal(dt); bar(); return true;
}
function rideTick(dt){
  var s = S, r = s.ride, m = s.me, P = r.P, q = P[r.i + 1]; r.t += dt; if(r.say.length && r.t > r.say[0][0]){ q = r.say.shift()[1]; toast('🛶 ' + q); sayEn(q, 'A canoe guide'); q = P[r.i + 1]; }
  if(!q){ s.ride = null; m.x = 170; m.y = 470; finish(r.act); return; }
  var a = Math.atan2(q[1] - r.y, q[0] - r.x), d = dist(q[0], q[1], r.x, r.y), v = 96; r.a += clamp(wrapA(a - r.a), -1.5*dt, 1.5*dt); r.x += Math.cos(a)*Math.min(d, v*dt); r.y += Math.sin(a)*Math.min(d, v*dt); if(d < 6) r.i++; m.x = r.x; m.y = r.y; m.a = r.a; m.h = 0; r.p = (r.p || 0) - dt; if(r.p <= 0){ r.p = 1.5; Audio_.noise(.25, 1200, .7, .04, 'lowpass'); }
}
function jump(){ if(S && S.road) return TimeRoad.A(); var m = S && S.me; if(!m || m.h > 0 || S.ride || overlay) return; m.vh = 150; m.h = .1; Audio_.sweep(300, 620, .16, 'sine', .09); }
function pal(dt){ if(Net.st !== 'on') return; var seen = {}; peerList().forEach(function(p){ var q = tm(p.s.tm), o; if(!q || q[0] !== S.k) return; seen[p.role] = 1; o = pals[p.role]; if(!o) o = pals[p.role] = {x:q[1], y:q[2], a:q[3], h:0, ph:0}; if(dist(o.x, o.y, q[1], q[2]) > 260){ o.x = q[1]; o.y = q[2]; } var k = Math.min(1, dt*7); o.mv = dist(o.x, o.y, q[1], q[2]) > 3; o.x += (q[1] - o.x)*k; o.y += (q[2] - o.y)*k; o.m = q[5] || 0; o.col = q[6]; o.h += (clamp(q[4], 0, 640) - o.h)*Math.min(1, dt*12); o.a += wrapA(q[3] - o.a)*k; if(o.mv) o.ph += dt; o.s = p.s; }); Object.keys(pals).forEach(function(r){ if(!seen[r]) delete pals[r]; }); }
function down(e){
  if(!S || S.ride || S.beam || S.road) return; if(window.TimeLand && TimeLand.tap(S, e.clientX, e.clientY)) return; var p = null, X, Y, i, q; if(S.three){ p = Town3D.hallAt(e.clientX, e.clientY); if(!p) return; X = p[0]; Y = p[1]; } else { var z = S.z || 1; X = S.cx + (e.clientX - VW/2)/z; Y = S.cy + (e.clientY - VH*.55)/z; }
  for(i=0; i<S.e.npc.length; i++){ q = S.e.npc[i]; if(!!q.deck === !!S.deck && dist(q.x, q.y, X, Y) < Math.max(34, q.r + 8)){ if(S.near === q) return talk(q); var a = Math.atan2(S.me.y - q.y, S.me.x - q.x), r = q.flat ? 0 : q.r + 18; X = q.x + Math.cos(a)*r; Y = q.y + Math.sin(a)*r; break; } }
  if(window.TimeLand && TimeLand.route(S, X, Y)) return; S.path = null;
  S.goal = S.deck ? [clamp(X, 1535, 1765), clamp(Y, 205, 435)] : [clamp(X, 42, S.e.w - 42), clamp(Y, 42, S.e.h - 32)];
}

/* ============================ DRAWING ============================ */
function draw(g, t){
  if(!S) return; if(S.road){ TimeRoad.draw(g, t, pals); white(g); return; } var s = S, e = s.e, m = s.me, T = [], P = [], C = [], B = [], tall = VH > VW, i, x;
  if(s.how === 'car') C.push({x:e.start[0], y:e.start[1], a:-Math.PI/2 + .25, kind:'timeo', col:Garage.colorOf('time')}); else T.push({k:'era:booth', x:e.start[0], y:e.start[1], a:0, s:.72});
  e.npc.forEach(function(n){ if(!!n.deck !== !!s.deck || n.none || n.id === s.gone || s.boat && n.id === 'paddle') return; var o; if(n.f){ P.push({x:n.x, y:n.y, h:0, a:s.near === n ? Math.atan2(m.y - n.y, m.x - n.x) : n.a, f:n.f, ph:t, wave:dist(n.x, n.y, m.x, m.y) < 90 && !overlay}); B.push([n.x, n.y, 13]); return; }
    o = {k:n.k, x:n.x, y:n.y, a:n.a, h:n.sway ? 1.5 + Math.sin(t*2.4)*1.5 : 0}; if(n.id === 'rex'){ o.p = s.roar > 0 ? .1*Math.sin(s.roar*8) : 0; o.sy = 1 + Math.sin(t*1.3)*.025; } else if(n.id === 'duck' || n.id === 'trike') o.p = Math.sin(t*(n.id === 'trike' ? 1.1 : .8))*.045; T.push(o); if(!n.flat) B.push([n.x, n.y, n.r*1.05]); });
  if(window.TimeLand) TimeLand.things(s, t, T, P, C, B); if(window.Beast) Beast.things(s, t, T, P, C, B); s.items.forEach(function(o){ if(s.deck) return; T.push({k:o.k, x:o.x, y:o.y, a:t*.8 + o.i, h:3 + Math.sin(t*3 + o.i)*2.5}); B.push([o.x, o.y, 9]); });
  if(s.k === 'dino' && s.deck); else if(s.k === 'dino'){ T.push({k:'era:long', x:250 + Math.sin(t*.03)*60, y:-120, a:.1, p:Math.sin(t*.5)*.02}, {k:'era:long', x:860, y:-210, a:2.9, p:Math.sin(t*.5 + 2)*.02, s:.8}); if(s.on.eggs === 2) for(i=0; i<2; i++) T.push({k:'era:duck', x:170 + i*70, y:392 + i*16, a:.8 + Math.sin(t + i)*.4, s:.3, h:Math.abs(Math.sin(t*4 + i))*2}); for(i=0; i<3; i++) T.push({k:'era:ptero', x:500 + Math.cos(t*.22 + i*2.1)*(300 + i*60), y:80 + Math.sin(t*.22 + i*2.1)*150, a:t*.22 + i*2.1 + Math.PI/2, h:190 + i*26, p:Math.sin(t*3 + i)*.08}); }
  else if(s.k === 'past'){ if(s.ride){ T.push({k:'era:canoe', x:s.ride.x, y:s.ride.y, a:s.ride.a, h:1 + Math.sin(t*2)*.6}); } else T.push({k:'era:canoe', x:898, y:420, a:Math.PI/2 + .05, h:1 + Math.sin(t*2)*.6}); T.push({k:'era:canoe', x:300 + (t*9) % 420, y:84, a:0, h:1}); for(i=0; i<3; i++){ x = (t*.5 + i*.33) % 1; if(x < .3) T.push({k:'era:fish', x:380 + i*150 + x*120, y:92, a:0, h:Math.sin(x/.3*Math.PI)*26, p:.9 - x*6}); } }
  else if(!s.deck){ for(i=0; i<4; i++) T.push({k:'era:hover', x:(i*340 + t*(60 + i*16)) % 1500 - 250, y:60 - i*30, a:0, h:66 + i*22 + Math.sin(t*2 + i)*3, c:['#ff7ab0', '#7fe6ff', '#ffd23f', '#6ee6a0'][i]}); T.push({k:'era:drone', x:330 + Math.sin(t*.6)*90, y:440 + Math.cos(t*.5)*40, a:t, h:52 + Math.sin(t*3)*2}); }
  if(s.beam && s.beam.t < 1) m.fade = 1 - s.beam.t; else m.fade = 1; var spin = s.beam ? s.beam.t*14 : 0;
  if(s.boat || s.beast); else if(!s.ride) P.push({x:m.x, y:m.y, h:m.h, a:m.a + spin, f:Life.me(), ph:m.ph, mv:m.v > 5, me:1, sz:s.slow ? .97 : 1}); else { var r = s.ride, ca = Math.cos(r.a), sa = Math.sin(r.a); { P.push({x:m.x + ca*10, y:m.y + sa*10, h:1, a:r.a, f:Life.me(), ph:t, wave:r.t % 7 < 1.6, me:1}, {x:m.x - ca*24, y:m.y - sa*24, h:1, a:r.a, f:who('boat').f, ph:t*.4, mv:1}); for(i=P.length - 1; i>=0; i--) if(P[i].f === who('boat').f && P[i].x === who('boat').x) P.splice(i, 1); } }
  B.push([m.x, m.y, 10]); Object.keys(pals).forEach(function(k){ var o = pals[k]; if(!!(o.x > (s.k === 'dino' ? 2700 : 1300)) !== !!s.deck || !o.s) return; if(o.m){ if(o.m === 1 && o.col) C.push({x:o.x, y:o.y, h:o.h, a:o.a, p:0, r:0, kind:'time', col:o.col}); return; } P.push({x:o.x, y:o.y, h:o.h, a:o.a, f:Life.look(o.s), ph:o.ph, mv:o.mv}); B.push([o.x, o.y, 10]); });
  // the camera: behind her, always looking north, a little closer on the deck
  var far = tall ? 285 : 205, up = tall ? 165 : 118; if(s.deck){ far *= .82; } if(s.beast){ far *= 1.3; up *= 1.35; } var cam = {x:lerp(s.cx, s.deck ? e.room ? e.room.x : 1650 : clamp(s.cx, 500, e.w - 500), .12), y:s.cy + far, h:up, a:-Math.PI/2, p:-.36, tan:.5};
  s.three = !!(window.Town3D && Town3D.era && Town3D.era(t, {ground:s.deck ? e.room ? e.room.g : 'era:g:deck' : 'era:g:' + s.k, sky:s.deck ? e.room ? e.room.sky : ['#1a1f4a', '#070a20'] : e.sky, cam:cam, things:T, people:P, cars:C, blobs:B, goal:s.goal, fog:s.deck ? 4000 : 900}));
  function at(x, y, h){ if(s.three) return Town3D.airProj(x, y, h); return {x:(x - s.cx)*s.z + VW/2, y:(y - s.cy)*s.z + VH*.55 - h*s.z, k:s.z}; }
  s.at = at; if(!s.three) flatScene(g, t, T, P, C);
  s.fx.forEach(function(p){ var q = at(p.x, p.y, p.h); if(!q) return; g.globalAlpha = 1 - p.t/1.4; g.fillStyle = p.c; g.beginPath(); g.arc(q.x, q.y, 3 + q.k*1.6, 0, 7); g.fill(); }); g.globalAlpha = 1;
  if(window.TimeLand) TimeLand.over(s, g, t, at); if(s.deck && !e.room){ var sat = at(1545, 60, 86), ea = at(1690, 20, 112), ma = at(1800, 90, 84); if(sat) drawPlanet(g, 'Saturn', sat.x, sat.y, 34*sat.k); if(ea) drawPlanet(g, 'Earth', ea.x, ea.y, 24*ea.k); if(ma) drawPlanet(g, 'Mars', ma.x, ma.y, 16*ma.k); }
  // who needs something, and what is where
  e.npc.forEach(function(n){ if(!!n.deck !== !!s.deck || s.ride || s.boat || s.gem || s.beast) return; var a = actOf(n.id), h = n.lh ? n.lh : n.k === 'era:trike' ? 66 : n.k === 'era:duck' ? 82 : n.k === 'era:rex' ? 58 : n.flat ? 34 : 42, q = at(n.x, n.y, h), st = a && s.on[a.id]; if((a && st !== 2 || n.go && s.runs) && dist(n.x, n.y, m.x, m.y) < 640) arrow(g, q, a ? a.ic : n.ic, t); if(!q || q.x < 40 || q.x > VW - 40) return; var tx = a ? (st === 2 ? '⭐' : st === 1 && a.at ? a.ic + ' ' + (s.got[a.id] || 0) + '/' + a.at.length : '❗ ' + n.n) : n.ic + ' ' + n.n; g.font = '700 15px Comfortaa, sans-serif'; g.textAlign = 'center'; var w = g.measureText(tx).width + 22, bob = st ? 0 : Math.sin(t*4)*3; g.fillStyle = st === 2 ? 'rgba(20,80,60,.75)' : 'rgba(3,24,43,.75)'; roundRect(g, q.x - w/2, q.y - 26 + bob, w, 27, 13); g.fill(); g.fillStyle = st === 1 || !st && a ? '#ffd479' : '#ffffff'; g.fillText(tx, q.x, q.y - 7 + bob); });
  s.items.forEach(function(o){ var q = at(o.x, o.y, 26); if(q && !s.three){ g.font = '30px serif'; g.textAlign = 'center'; g.fillText(o.ic, q.x, q.y + 20); } arrow(g, at(o.x, o.y, 8), o.ic, t); });
  if(Net.st === 'on') Object.keys(pals).forEach(function(k){ var o = pals[k], q = o.s && !!(o.x > 1300) === !!s.deck ? at(o.x, o.y, 34) : null; if(q) drawFriendTag(g, q.x, q.y - 6, o.s); });
  if(s.beam){ var bq = at(m.x, m.y, 0), k = Math.sin(clamp(s.beam.t/2, 0, 1)*Math.PI); if(bq){ var bw = 34*bq.k, gr = g.createLinearGradient(bq.x - bw, 0, bq.x + bw, 0); gr.addColorStop(0, 'rgba(127,230,255,0)'); gr.addColorStop(.5, 'rgba(220,250,255,' + .85*k + ')'); gr.addColorStop(1, 'rgba(127,230,255,0)'); g.fillStyle = gr; g.fillRect(bq.x - bw, 0, bw*2, bq.y + 8); for(i=0; i<16; i++){ g.fillStyle = 'rgba(255,255,255,' + k + ')'; g.beginPath(); g.arc(bq.x + Math.sin(i*2.4 + t*3)*bw*.5, bq.y - ((t*160 + i*37) % 260), 2.4, 0, 7); g.fill(); } } }
  // two lines of fire where the Comet arrived, and the bright flash
  if(s.t < 4 && s.how === 'car'){ g.textAlign = 'center'; for(i=0; i<9; i++) [-11, 11].forEach(function(o){ var q = at(e.start[0] + o, e.start[1] + 34 + i*13, 0); if(!q) return; g.globalAlpha = clamp((4 - s.t)/2, 0, 1); g.font = Math.round(clamp(13*q.k*(.8 + Math.sin(t*20 + i + o)*.2), 8, 46)) + 'px serif'; g.fillText('🔥', q.x, q.y); }); g.globalAlpha = 1; }
  if(s.t < 4.5){ g.globalAlpha = clamp(4.5 - s.t, 0, 1); shadowText(g, e.year, VW/2, VH*.3, Math.min(46, VW*.06), '#ffe08a'); g.globalAlpha = 1; }
  white(g);
}
function white(g){ if(S && S.flash > 0){ g.fillStyle = 'rgba(235,252,255,' + S.flash + ')'; g.fillRect(0, 0, VW, VH); } }
/* a small arrow at the edge of the screen for things that are not in view */
function arrow(g, q, ic, t){ var m = 54; if(q && q.x > m && q.x < VW - m && q.y > m && q.y < VH - m) return; if(!q) q = {x:VW/2, y:VH + 400}; var cx = VW/2, cy = VH*.55, a = Math.atan2(q.y - cy, q.x - cx), k = Math.min((VW/2 - m)/Math.abs(Math.cos(a) || .001), (VH*.4 - m)/Math.abs(Math.sin(a) || .001)), x = cx + Math.cos(a)*k, y = cy + Math.sin(a)*k; g.fillStyle = 'rgba(3,24,43,.7)'; g.beginPath(); g.arc(x, y, 21, 0, 7); g.fill(); g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#ffd479'; g.beginPath(); g.moveTo(36, 0); g.lineTo(25, -8); g.lineTo(25, 8); g.fill(); g.restore(); g.font = '20px serif'; g.textAlign = 'center'; g.fillText(ic, x, y + 7); }
/* the simple picture, for an iPad without 3D: seen from above */
function flatScene(g, t, T, P, C){
  var s = S, z = s.z = clamp(Math.min(VW, VH)/520, .8, 1.7), X = function(x){ return (x - s.cx)*z + VW/2; }, Y = function(y){ return (y - s.cy)*z + VH*.55; }, i, e = s.e; function E(x, y, r, c, ry){ g.fillStyle = c; g.beginPath(); g.ellipse(X(x), Y(y), r*z, (ry || r)*z, 0, 0, 7); g.fill(); } function ic(c, x, y, px){ g.font = Math.round(px*z) + 'px serif'; g.textAlign = 'center'; g.fillText(c, X(x), Y(y) + px*z*.35); }
  if(window.TimeLand && TimeLand.flat(s, g, X, Y, z, E, ic)); else if(s.deck){ g.fillStyle = '#0b0f2c'; g.fillRect(0, 0, VW, VH); for(i=0; i<60; i++){ g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect((i*137) % VW, (i*89) % VH, 2, 2); } E(1650, 320, 150, '#59658f'); E(1650, 320, 138, '#8d9bc4'); }
  else { g.fillStyle = e.floor; g.fillRect(0, 0, VW, VH); if(s.k === 'past'){ g.fillStyle = '#3f9fc0'; g.fillRect(0, 0, VW, Math.max(0, Y(480))); E(500, 350, 392, e.floor, 274); g.fillStyle = e.floor; g.fillRect(X(108), Y(380), 784*z, 110*z); E(500, 250, 130, '#e8dcc0', 110); E(500, 245, 84, '#d8c79e', 70); g.fillStyle = '#9a7a44'; g.fillRect(X(445), Y(205), 110*z, 74*z); g.fillStyle = '#7d6236'; g.fillRect(X(445), Y(240), 110*z, 4*z); }
    else if(s.k === 'dino'){ E(500, 20, 300, '#7f8f4c', 60); ic('🌋', 480, 20, 90); for(i=0; i<16; i++) ic(i % 3 ? '🌿' : '🌴', (i*263) % 1000, 60 + (i*151) % 540, 34); }
    else { E(500, 250, 80, '#8fd0ff'); E(500, 250, 62, '#dff4ff'); ic('🚀', 80, 320, 70); for(i=0; i<7; i++) ic('🌳', 60 + i*150, 600, 30); } }
  var IC = {'era:duck':['🦕', 90], 'era:trike':['🦏', 78], 'era:rex':['🦖', 110], 'era:robot':['🤖', 40], 'era:robot2':['🤖', 40], 'era:pad':['✨', 34], 'era:canoe':['🛶', 54], 'era:booth':['☎️', 34], 'era:hover':['🚙', 34], 'era:fish':['🐟', 24]}; if(window.TimeLand) TimeLand.icons(IC); if(window.Beast) Beast.icons(IC); T.forEach(function(o){ var q = IC[o.k]; if(q) ic(q[0], o.x, o.y, q[1]*(o.s || 1)); });
  C.forEach(function(c){ carTop(g, X(c.x), Y(c.y), c.a, z*.8, c.col); }); P.sort(function(a, b){ return a.y - b.y; }).forEach(function(p){ Life.person(g, X(p.x), Y(p.y), z*1.15, p.f, {ph:p.ph, mv:p.mv, h:Math.max(0, p.h), wave:p.wave, dir:Math.cos(p.a) >= 0 ? 1 : -1}); });
  if(s.goal){ g.strokeStyle = '#ffd479'; g.lineWidth = 3; g.beginPath(); g.arc(X(s.goal[0]), Y(s.goal[1]), 14, 0, 7); g.stroke(); }
}

/* ============================ MODELS ============================ */
/* everything looks toward +x and stands on 0. LOW is the oldest iPad */
function mesh(M, k, LOW){
  var i, s, a, r; M.soft = 2; if(window.TimeRoad && TimeRoad.mesh(M, k, fern, palm)) return;
  var bare = /^era:(trike|duck|long)0$/.test(k); if(bare) k = k.slice(0, -1); function legs(L, h, r0, r1, c){ if(bare) return; L.forEach(function(p){ M.cone(p[0], 0, h, p[1], r0, r1, c, 10); }); } function eye(x, y, z, r){ [-1, 1].forEach(function(q){ M.ball(x, y, q*z, r, '#ffffff', 8, 6); M.ball(x + r*.35, y, q*(z + r*.5), r*.62, '#1c2026', 7, 5); }); }
  function palm(x, z, h, sc, c){ var lean = Math.sin(x*3.1 + z)*7; M.stick([x, 0, z], [x + lean, h, z], 3*sc, '#9a7b52'); for(var q=0; q<(LOW ? 6 : 9); q++){ var b = q/(LOW ? 6 : 9)*TAU + x, l = 27*sc, X = x + lean, dx = Math.cos(b), dz = Math.sin(b), nx = -dz*4.2*sc, nz = dx*4.2*sc, P1 = [X + dx*l*.55, h + 7*sc, z + dz*l*.55], P2 = [X + dx*l, h - 8*sc, z + dz*l]; M.quad([X - nx*.3, h, z - nz*.3], [X + nx*.3, h, z + nz*.3], [P1[0] + nx, P1[1], P1[2] + nz], [P1[0] - nx, P1[1], P1[2] - nz], [0, 1, 0], M.col(c || '#4f9a4a')); M.tri([P1[0] + nx, P1[1], P1[2] + nz], [P1[0] - nx, P1[1], P1[2] - nz], P2, [dx*.4, .9, dz*.4], M.col(c || '#3f8a42')); } }
  function fern(x, z, sc, c){ for(var q=0; q<(LOW ? 5 : 8); q++){ var b = q/(LOW ? 5 : 8)*TAU + z, l = 15*sc, dx = Math.cos(b), dz = Math.sin(b), nx = -dz*2.6*sc, nz = dx*2.6*sc; M.quad([x, 1, z], [x + dx*l*.5 + nx, 11*sc, z + dz*l*.5 + nz], [x + dx*l, 7*sc, z + dz*l], [x + dx*l*.5 - nx, 11*sc, z + dz*l*.5 - nz], [0, 1, 0], M.col(q % 2 ? c || '#4a9a45' : '#63b352')); } }
  function free(x, z, m){ return !blockedFor(k, x, z, m); }
  if(window.TimeLand && TimeLand.mesh(M, k, LOW, fern, palm)) return;
  if(k === 'era:trike'){ M.hull([[-62, 26, 28, .6], [-47, 21, 32, 4], [-30, 15, 45, 12.5], [-10, 11, 53, 18], [12, 12, 51, 18.5], [27, 17, 47, 13.5], [35, 21, 42, 9]], '#7f9a58'); M.hull([[-26, 13, 24, 9], [-8, 10, 24, 14], [12, 11, 24, 14], [26, 17, 26, 9]], '#c9c48f'); M.hull([[29, 14, 42, 9], [43, 12, 38, 10.5], [54, 11, 27, 6.5], [61, 10, 19, 2.8]], '#8ba862'); M.ball(29, 41, 0, 5, '#c77b4a', 16, 10, 0, 1, 19, 22); M.ball(31, 41, 0, 5, '#a9bf74', 16, 10, 0, 1, 14, 16.5); for(i=0; i<9; i++){ a = i/8*Math.PI; M.ball(28.5, 41 + Math.sin(a)*19, Math.cos(a)*22, 2.4, '#e9dfb8', 6, 5); }
    [-6.5, 6.5].forEach(function(z){ M.at(0, z); M.hull([[43, 33, 39, 2.8], [55, 39, 43, 1.8], [68, 46, 47.6, .3]], '#f3ecd2'); M.off(); }); M.cone(57, 20, 30, 0, 2.6, .3, '#f3ecd2', 8); eye(45, 28, 8.6, 2.6); legs([[-20, -12], [-20, 12], [18, -12], [18, 12]], 26, 6.4, 7.6, '#748e50'); }
  else if(k === 'era:rex'){ M.hull([[-104, 2, 7, 1], [-78, 1, 15, 5], [-44, 0, 34, 14], [-12, 0, 44, 18.5], [18, 2, 40, 15], [35, 5, 31, 10]], '#a0633f'); M.hull([[-40, 0, 12, 13], [-10, 0, 14, 17.6], [18, 1, 14, 14]], '#dcb98a'); M.hull([[31, 4, 32, 9.6], [45, 3, 34, 12], [62, 2, 27, 10], [80, 2, 18, 7.4], [86, 4, 13, 4]], '#ab6d47'); for(i=0; i<7; i++) [-1, 1].forEach(function(z){ M.cone(54 + i*4.6, 3.6, 9, z*(11.2 - i*.75), .3, 1.4, '#fffdf0', 6); }); M.stick([48, 9.6, 12.2], [83, 9.4, 6.6], .5, '#6e4027'); M.stick([48, 9.6, -12.2], [83, 9.4, -6.6], .5, '#6e4027');
    [-1, 1].forEach(function(z){ M.stick([50, 24, z*11.2], [56, 23, z*11], .9, '#3a2418'); M.ball(53, 28, z*9, 3.6, '#8f5636', 8, 6, 0, 1, 2.4, 3); M.ball(-22, 14, z*17, 17, '#935a39', 14, 9, 0, 1, 15, 8); M.ball(2, 4, z*20, 11, '#935a39', 10, 7, 0, 1, 4, 5); M.stick([22, 14, z*14], [33, 6, z*17], 2, '#935a39'); }); for(i=0; i<8; i++) M.ball(-80 + i*13, [14, 23, 32, 38, 43, 43.5, 42, 38][i], 0, 3.4, '#6e4027', 7, 5, 0, 1, 2.6, 4); }
  else if(k === 'era:duck'){ M.hull([[-78, 24, 27, 1], [-46, 20, 37, 5.5], [-18, 17, 51, 12.5], [6, 21, 53, 13.5], [22, 35, 58, 8.4], [34, 51, 69, 5.6]], '#5f8fa3'); M.hull([[-16, 15, 28, 9], [4, 18, 30, 10], [16, 26, 38, 7]], '#d9e2c4'); M.hull([[26, 53, 72, 6], [40, 55, 71, 6.8], [52, 55, 64, 5.4], [61, 54, 60, 7], [65, 55, 58, 5.6]], '#6b9cb0'); M.hull([[54, 54.4, 60.6, 7], [66, 54.8, 58.4, 6]], '#e0b46a'); eye(42, 66, 5.4, 2.4); legs([[-12, -10], [-12, 10]], 27, 5.4, 8, '#527f92'); legs([[17, -8], [17, 8]], 32, 2.8, 4, '#527f92'); for(i=0; i<7; i++) M.ball(-42 + i*10, [36, 42, 48, 52, 53.6, 54, 57][i], 0, 3, '#e08a5a', 6, 5, 0, 1, 2.8, 2.4); }
  else if(k === 'era:long'){ M.hull([[-190, 20, 24, 1], [-140, 32, 42, 4], [-92, 38, 64, 10], [-50, 36, 88, 21], [0, 32, 96, 27], [42, 40, 92, 20], [68, 62, 96, 11], [94, 90, 114, 7.5], [116, 114, 134, 6], [130, 126, 142, 6.5], [150, 126, 137, 4.6]], '#7d8f9c'); M.hull([[-48, 34, 56, 16], [0, 30, 56, 21], [40, 38, 60, 15]], '#c5ccc4'); eye(136, 137, 5.4, 2.2); legs([[-38, -15], [-38, 15], [30, -14], [30, 14]], 50, 8.5, 10, '#71828f'); }
  else if(k === 'era:ptero'){ M.hull([[-12, -2, 2, .8], [0, -3, 3, 3], [12, -1, 3, 1.6], [26, 0, 1.4, .4]], '#8a5a3c'); M.stick([10, 2, 0], [0, 7, 0], 1.1, '#c2603a'); [-1, 1].forEach(function(z){ M.quad([8, 1, z*2], [-6, 0, z*2], [-12, 5, z*36], [2, 6, z*38], [0, 1, 0], M.col('#b07a52')); }); }
  else if(k === 'era:egg'){ M.ball(0, 7, 0, 5.4, '#f4ead0', 12, 9, 0, 1, 7.4, 5.4); for(i=0; i<7; i++) M.ball(Math.cos(i*2.4)*4.6, 5 + i, Math.sin(i*2.4)*4.6, 1.2, '#7fb0a0', 5, 4); }
  else if(k === 'era:fern') fern(0, 0, 1.3);
  else if(k === 'era:tooth'){ M.hull([[-9, 3, 4, .3], [-3, 2, 6, 1.8], [4, 1.6, 8, 2.8], [9, 2, 8, 2.8]], '#fffdf0'); M.hull([[8, 2, 8, 2.9], [12, 3, 7.4, 2.2]], '#d9c49a'); }
  else if(k === 'era:shell'){ M.ball(0, 3.4, 0, 7.4, '#f6d9c4', 14, 7, 0, .6, 5, 6.4); for(i=-2; i<3; i++) M.stick([-6, 3, 0], [5.6 - Math.abs(i), 5.4 - Math.abs(i)*.7, i*2.6], .7, '#e59a7a'); }
  else if(k === 'era:fish'){ M.hull([[-7, -1, 1, .4], [-3, -2, 2, 1], [3, -3, 3, 1.8], [8, -1, 1, .6]], '#a9bcc9'); M.tri([-6, 0, 0], [-12, 4, 0], [-12, -4, 0], [0, 0, 1], M.col('#8aa0b0')); }
  else if(k === 'era:canoe'){ M.hull([[-46, 3, 9, .8], [-36, 0, 8, 6], [-12, -1, 7.4, 9], [14, -1, 7.4, 9], [36, 0, 8, 6], [47, 4, 11, .8]], '#8a5a34'); M.hull([[-38, 6, 8.4, 4.4], [-12, 5, 8, 7.2], [14, 5, 8, 7.2], [38, 6, 8.4, 4.4]], '#5a3820'); M.stick([-20, 26, 12], [-26, 0, 14], .7, '#b98a52'); M.box(-28, -25, 0, 7, 12.6, 15.2, '#b98a52'); }
  else if(k === 'era:robot' || k === 'era:robot2'){ var c = k === 'era:robot' ? '#ffb84d' : '#6ec8a0', d = k === 'era:robot' ? '#e8862a' : '#3f9a78'; M.wheel(-4, 4, 6, 4, 1.6, '#2b3036'); M.wheel(-4, 4, -6, 4, 1.6, '#2b3036'); M.wheel(5, 3, 0, 3, 1.6, '#2b3036'); M.rbox(-8, 8, 6, 22, -8, 8, 3, M.col(c)); M.rbox(7.4, 9, 10, 18, -4.6, 4.6, .6, M.col('#eef3f6')); M.em = 3; M.ball(9.2, 14, -2, 1.1, '#ff5a5a', 6, 5); M.ball(9.2, 14, 2, 1.1, '#5affa0', 6, 5); M.em = 0; M.cone(0, 22, 25, 0, 2.4, 2.4, '#7d8a94', 8); M.rbox(-7, 7.6, 25, 38, -9, 9, 4, M.col(c)); M.rbox(6.6, 8.6, 27, 36, -7, 7, .9, M.col('#1c2430')); M.em = 1; [-3.2, 3.2].forEach(function(z){ M.ball(8.8, 32, z, 1.8, '#7fe6ff', 9, 7); }); M.stick([9, 29, -2.4], [9, 28.4, 2.4], .5, '#7fe6ff'); M.em = 0; M.stick([0, 38, 0], [0, 44, 0], .6, '#7d8a94'); M.em = 3; M.ball(0, 45, 0, 1.8, '#ff7ab0', 8, 6); M.em = 0; [-1, 1].forEach(function(z){ M.stick([0, 18, z*8], [7, 12, z*12], 1.6, d); M.ball(8, 11, z*12, 2.4, '#7d8a94', 8, 6); }); if(k === 'era:robot2'){ M.box(9, 17, 7, 13, 9, 15, '#4a90d9'); M.stick([17, 11, 12], [22, 15, 12], .9, '#4a90d9'); } }
  else if(k === 'era:batt'){ M.cone(0, 0, 13, 0, 4.6, 4.6, '#3fae5a', 12); M.cone(0, 13, 15, 0, 4.7, 4.7, '#ffd23f', 12); M.cone(0, 15, 17, 0, 1.8, 1.8, '#c9d1d8', 9); M.em = 1; M.box(4.2, 5, 4, 10, -1, 1, '#fff6a8'); M.em = 0; }
  else if(k === 'era:pad'){ M.cone(0, 0, 3, 0, 26, 23, '#59658f', 20); M.em = 1; M.cone(0, 3, 3.4, 0, 19, 19, '#7fe6ff', 20); M.em = 0; M.cone(0, 3.3, 3.9, 0, 14, 14, '#dff8ff', 20); }
  else if(k === 'era:hover'){ M.hull([[-24, 0, 8, 7], [-10, -2, 11, 11], [12, -2, 9, 10], [26, 1, 5, 4]], {s:0}); M.hull([[-10, 8, 11, 6], [-2, 8, 17, 7], [6, 8, 15, 6.4], [13, 6, 9, 5]], '#bfe6ff'); M.em = 1; [-1, 1].forEach(function(z){ M.ball(-8, -3, z*8, 4, '#7fe6ff', 8, 5, 0, 1, 1.4, 3); }); M.ball(-25, 4, 0, 2.6, '#ffb84d', 8, 5); M.em = 0; }
  else if(k === 'era:drone'){ M.rbox(-6, 6, 0, 5, -6, 6, 2, M.col('#ffffff')); [[-9, -9], [9, -9], [-9, 9], [9, 9]].forEach(function(q){ M.stick([0, 3, 0], [q[0], 5, q[1]], .8, '#7d8a94'); M.cone(q[0], 6, 6.6, q[1], 5, 5, '#c9d6e2', 10); }); M.box(-4, 4, -8, 0, -4, 4, '#ff7ab0'); }
  else if(k === 'era:booth'){ [[-10, -10], [10, -10], [-10, 10], [10, 10]].forEach(function(p){ M.box(p[0] - 1.4, p[0] + 1.4, 0, 48, p[1] - 1.4, p[1] + 1.4, '#c9302f'); }); M.box(-12.4, 12.4, 0, 3, -12.4, 12.4, '#a82424'); M.box(-13, 13, 45, 53, -13, 13, '#c9302f'); M.ball(0, 53, 0, 12, '#c9302f', 14, 8, 0, .5, 4, 12); M.box(-10, 10, 3, 45, -11, -10, '#bfe6ff'); M.box(-11, -10, 3, 45, -10, 10, '#bfe6ff'); M.box(10, 11, 3, 45, -10, 10, '#bfe6ff'); M.box(-4, 4, 18, 32, -10, -7, '#2b3036'); M.box(-6, 6, 32, 34.5, -9, -5.6, '#17181c'); M.box(-9, 9, 46.4, 51.4, 13, 13.6, '#fffbe9'); M.stick([12, 53, -10], [15, 66, -13], .5, '#c9d1d8'); M.stick([-12, 53, -10], [-15, 66, -13], .5, '#c9d1d8'); M.em = 3; M.ball(15, 67, -13, 1.5, '#7fe6ff', 6, 5); M.ball(-15, 67, -13, 1.5, '#ffd23f', 6, 5); M.em = 0; }
  else if(k === 'era:g:dino'){ M.flat(-2600, -3000, 6200, 5200, '#9ab163', -.5); M.disc(500, 330, 560, '#8fae5a', 0, 36, 330); M.disc(210, 340, 92, '#b59a62', .5, 22, 62); M.cone(210, 0, 9, 392, 34, 30, '#a5814c', 16, 0); M.cone(210, 0, 5, 392, 26, 24, '#7a5c34', 16); [[-9, -4], [6, 5], [10, -7]].forEach(function(p){ M.ball(210 + p[0], 9, 392 + p[1], 5.4, '#f4ead0', 9, 7, 0, 1, 7, 5.4); }); M.disc(560, 155, 130, '#a7995c', .5, 24, 62); M.disc(780, 520, 90, '#7ec3cf', .6, 24, 42); M.disc(455, 330, 30, '#7f9a50', .6, 14); M.ball(455, 6, 330, 24, '#8f9490', 9, 6, 0, .62, 18, 20); M.ball(120, 4, 250, 20, '#9aa09a', 9, 6, 0, .62, 16, 18); M.ball(900, 6, 250, 27, '#8f9490', 9, 6, 0, .62, 22, 22); if(window.TimeLand) TimeLand.valley(M, fern);
    M.cone(470, 0, 330, -900, 460, 90, '#7c6a5c', 18, 0); M.em = 1; M.cone(470, 322, 331, -900, 84, 84, '#ff7a2f', 18); [[-60, 470], [20, 520], [90, 440]].forEach(function(q){ M.quad([470 + q[0] - 14, 330, -812], [470 + q[0] + 14, 330, -812], [470 + q[0]*2 + 30, 330 - q[1]*.5, -812 + q[1]*.62], [470 + q[0]*2 - 24, 330 - q[1]*.5, -812 + q[1]*.62], [0, 0, 1], M.col('#ff8a3c')); }); M.em = 0; for(i=0; i<5; i++) M.ball(470 + i*34, 380 + i*46, -900, 52 + i*15, i % 2 ? '#d9d2cc' : '#c9c1bb', 9, 7);
    [[-400, -620, 300, 130], [1100, -700, 380, 170], [1700, -420, 340, 140], [-900, -300, 330, 150]].forEach(function(q){ M.ball(q[0], 0, q[1], q[2], '#86a058', 14, 7, 0, .5, q[3], q[2]*.7); }); for(i=0; i<(LOW ? 40 : 92); i++){ var x = -260 + (i*347) % 2560, z = -170 + (i*211) % 860; if(x > 40 && x < 2010 && z > 60 && z < 600 && (!free(x, z, 60) || window.TimeLand && !TimeLand.empty(x, z))) continue; if(z <= 60 && x > 1380 && x < 1740) continue; if(z > 600) continue; if(i % 3 === 0 && (x < 60 || x > 2000 || z < 40)) palm(x, z, 62 + i % 5*9, 1.2, '#5b9a48'); else fern(x, z, 1 + i % 4*.3, '#4f9440'); } }
  else if(k === 'era:g:past'){ M.flat(-2600, -3000, 6200, 5200, '#4aa6c4', -2); M.disc(500, 350, 372, '#e9d9a6', -.6, 40, 258); M.flat(120, 440, 760, 330, '#e9d9a6', -.7); M.flat(-600, 520, 2200, 900, '#e9d9a6', -.8); M.disc(500, 350, 340, '#cbbf86', 0, 40, 226); M.flat(140, 440, 720, 180, '#cbbf86', -.1); M.lathe(500, 250, [[128, 0], [120, 14], [98, 30], [90, 38], [0, 39]], '#efe6d3', LOW ? 14 : 26, 1, .84); for(i=0; i<(LOW ? 40 : 110); i++){ a = i*2.4; r = 98 + (i*7) % 28; M.ball(500 + Math.cos(a)*r, 30 - (r - 98)*1.02, 250 + Math.sin(a)*r*.84, 2.6, ['#fff8ea', '#e8c8b0', '#d9d2c2'][i % 3], 5, 4, 0, .6); }
    // the big house on the mound: posts, a raised floor and a roof of palm leaves
    [[-46, -26], [0, -26], [46, -26], [-46, 26], [0, 26], [46, 26]].forEach(function(p){ M.cone(500 + p[0], 38, 84, 246 + p[1], 2.6, 2.4, '#8a6236', 8); }); M.box(448, 552, 46, 49, 216, 276, '#a97c46'); M.gable(440, 560, 80, 46, 210, 282, '#b7a05c', '#8a7440', 10); for(i=0; i<6; i++) M.box(442 + i*22, 444 + i*22, 78, 81, 207, 285, '#9a8448');
    [[330, 210], [660, 200]].forEach(function(q){ [[-18, -12], [18, -12], [-18, 12], [18, 12]].forEach(function(p){ M.cone(q[0] + p[0], 0, 30, q[1] + p[1], 1.8, 1.6, '#8a6236', 7); }); M.gable(q[0] - 26, q[0] + 26, 28, 24, q[1] - 18, q[1] + 18, '#b7a05c', '#8a7440', 6); }); [[215, 300], [290, 290]].forEach(function(p){ M.cone(p[0], 0, 30, p[1], 1.6, 1.4, '#8a6236', 7); }); for(i=0; i<8; i++){ M.stick([215 + i*10.7, 28 - Math.sin(i/7*Math.PI)*4, 300 - i*1.4], [215 + i*10.7, 6, 300 - i*1.4], .3, '#e8dcc0'); if(i < 5) M.stick([215, 26 - i*4.6, 300], [290, 26 - i*4.6, 290], .3, '#e8dcc0'); }
    M.cone(745, 0, 9, 318, 9, 11, '#b98a52', 12); for(i=0; i<6; i++) M.at(745 + Math.cos(i)*5, 318 + Math.sin(i)*5, i, 11).hull([[-7, -1, 1, .4], [0, -2, 2, 1.6], [7, -1, 1, .5]], '#a9bcc9').off(); for(i=0; i<(LOW ? 14 : 26); i++){ x = -420 + (i*389) % 1840; z = -330 + (i*173) % 330; if(x > 100 && x < 900 && z > -110) z -= 190; M.disc(x, z, 34, '#5f8f4a', -1, 10, 24); [0, 1, 2].forEach(function(q){ M.stick([x + q*9 - 9, 16, z], [x + q*14 - 14, -2, z + 8], 1.2, '#7a5a3a'); }); M.ball(x, 26, z, 24, i % 2 ? '#4f9048' : '#5fa050', 9, 6, 0, 1, 15, 20); } [[150, 250], [215, 175], [842, 250], [830, 390], [390, 390], [620, 410], [90, 560], [930, 560], [380, 170], [600, 160], [760, 560]].forEach(function(p, n){ palm(p[0], p[1], 56 + n % 4*10, 1.15); }); }
  else if(k === 'era:g:future'){ M.flat(-2600, -3000, 6200, 5200, '#9ccfb0', -.6); M.disc(500, 340, 560, '#a9dcb8', 0, 40, 320); M.flat(466, 330, 68, 320, '#e6ecf5', .15); M.flat(150, 372, 740, 44, '#e6ecf5', .15); M.disc(500, 545, 92, '#e6ecf5', .2, 28, 62); M.disc(240, 352, 52, '#e6ecf5', .2, 22, 38); M.disc(728, 318, 62, '#e6ecf5', .2, 22, 40); M.flat(700, 330, 40, 50, '#e6ecf5', .15); M.flat(860, 394, 40, 80, '#e6ecf5', .15); M.disc(500, 250, 132, '#dfe8f2', .4, 30, 104); M.disc(500, 250, 84, '#6fc6e8', .8, 28, 66); for(i=0; i<16; i++){ a = i/16*TAU; M.ball(500 + Math.cos(a)*108, 6, 250 + Math.sin(a)*85, 7, ['#ff7ab0', '#ffd23f', '#ffffff', '#b28cff'][i % 4], 7, 5); M.ball(500 + Math.cos(a)*108, 2, 250 + Math.sin(a)*85, 9, '#4fa05a', 7, 5, 0, .6, 6); } M.cone(500, 0, 26, 250, 9, 5, '#ffffff', 12); M.em = 3; M.ball(500, 34, 250, 12, '#7fe6ff', 14, 9); M.em = 0;
    [[-160, -260, 60, 300, '#eef3fb'], [30, -320, 74, 420, '#dfe9ff'], [250, -260, 54, 260, '#fff0f8'], [470, -420, 90, 560, '#eaf4ff'], [720, -280, 62, 350, '#f3eaff'], [930, -340, 80, 470, '#e6fbf4'], [1160, -240, 58, 290, '#fff6e2']].forEach(function(q, n){ M.lathe(q[0], q[1], [[q[2], 0], [q[2]*.86, q[3]*.3], [q[2]*.62, q[3]*.7], [q[2]*.7, q[3]*.8], [q[2]*.3, q[3]*.94], [2, q[3]*1.12]], q[4], LOW ? 10 : 18); M.em = 1; for(i=1; i<(LOW ? 4 : 7); i++){ var y = q[3]*i/8, w = q[2]*(1 - .55*i/8) + 1.5; M.cone(q[0], y, y + 5, q[1], w, w, n % 2 ? '#7fe6ff' : '#ffc4e4', LOW ? 10 : 18, 0); } M.em = 0; M.cone(q[0], q[3]*.74, q[3]*.77, q[1], q[2]*1.25, q[2]*1.25, '#c9d6e8', 18); });
    [[180, 190, 44], [830, 180, 50]].forEach(function(q, n){ M.cone(q[0], 0, 10, q[1], q[2], q[2], '#eef3fb', 20); M.ball(q[0], 10, q[1], q[2]*.96, n ? '#ffd9ec' : '#bfe6ff', 18, 9, 0, .5); M.rbox(q[0] - 9, q[0] + 9, 0, 24, q[1] + q[2]*.72, q[1] + q[2] + 5, 2, M.col('#59658f')); [-1, 1].forEach(function(o){ M.quad([q[0] + o*8, 60, q[1] - 12], [q[0] + o*36, 60, q[1] - 12], [q[0] + o*36, 50, q[1] + 10], [q[0] + o*8, 50, q[1] + 10], [0, .9, .4], M.col('#2f4a8f')); }); M.stick([q[0], 48, q[1]], [q[0], 58, q[1]], 1.4, '#7d8a94'); });
    M.lathe(80, 320, [[16, 14], [24, 40], [24, 80], [15, 112], [1, 140]], '#ffffff', 16); M.cone(80, 60, 68, 320, 24.6, 24.6, '#ff7ab0', 16, 0); [0, 1, 2].forEach(function(q){ a = q/3*TAU + .5; M.tri([80 + Math.cos(a)*20, 50, 320 + Math.sin(a)*20], [80 + Math.cos(a)*42, 0, 320 + Math.sin(a)*42], [80 + Math.cos(a)*16, 16, 320 + Math.sin(a)*16], [-Math.sin(a), 0, Math.cos(a)], M.col('#ff7ab0')); }); M.ball(80, 88, 342, 7, '#7fc6ff', 12, 8, 0, 1, 7, 3); M.disc(80, 320, 50, '#8d9bc4', .5, 20); [[640, 240], [660, 270], [800, 250], [330, 520], [900, 330], [60, 480], [720, 560], [950, 580]].forEach(function(p, n){ M.cone(p[0], 0, 16, p[1], 2, 1.6, '#c9d6e8', 7); M.ball(p[0], 26, p[1], 13, ['#6ee6c0', '#ff9ed0', '#b9a2ff'][n % 3], 12, 8); }); M.disc(745, 322, 12, '#7a5c34', .5, 12); M.stick([745, 0, 322], [745, 14, 322], 1, '#4fa05a'); for(i=0; i<6; i++) M.ball(745 + Math.cos(i)*4, 16, 322 + Math.sin(i)*4, 3, '#ffffff', 6, 5); M.ball(745, 16.6, 322, 2.6, '#ffd23f', 6, 5); }
  else if(k === 'era:g:deck'){ M.cone(1650, -14, 0, 320, 120, 158, '#59658f', 30); M.disc(1650, 320, 158, '#7785b3', .2, 34); M.disc(1650, 320, 146, '#94a2cc', .5, 34); M.em = 1; for(i=0; i<20; i++){ a = i/20*TAU; M.ball(1650 + Math.cos(a)*152, 1.6, 320 + Math.sin(a)*152, 2.4, i % 2 ? '#7fe6ff' : '#ffc4e4', 7, 5); } for(i=0; i<(LOW ? 90 : 220); i++){ a = i*2.399; var up = 40 + (i*53) % 560; M.ball(1650 + Math.cos(a)*900, up, 320 - Math.abs(Math.sin(a))*900, 1.6 + i % 3, '#ffffff', 4, 3); } M.em = 0; for(i=0; i<14; i++){ a = Math.PI + i/13*Math.PI; M.cone(1650 + Math.cos(a)*150, 0, 17, 320 + Math.sin(a)*150, 1, 1, '#dfe8f2', 7); if(i){ r = Math.PI + (i - 1)/13*Math.PI; M.stick([1650 + Math.cos(a)*150, 17, 320 + Math.sin(a)*150], [1650 + Math.cos(r)*150, 17, 320 + Math.sin(r)*150], 1, '#dfe8f2'); } }
    M.stick([1570, 0, 250], [1570, 20, 250], 2, '#59658f'); M.stick([1562, 19, 262], [1580, 34, 232], 4, '#ffd23f'); M.ball(1580, 34, 232, 5, '#ffffff', 9, 7); }
}
function blockedFor(k, x, z, m){ var e = ERAS[k.split(':')[2]], i, q; if(!e) return false; for(i=0; i<e.npc.length; i++){ q = e.npc[i]; if(dist(x, z, q.x, q.y) < q.r + m) return true; } return dist(x, z, e.start[0], e.start[1]) < 70 || e.acts.some(function(a){ return (a.at || []).some(function(p){ return dist(x, z, p[0], p[1]) < 34; }); }); }

/* ============================ IN TOWN ============================ */
function scene3(O){ O.push({k:'era:booth', x:BOOTH.x, y:BOOTH.y, a:0, s:.68}); }
function flat(g, sx, sy, z){ g.fillStyle = '#c9302f'; roundRect(g, sx(BOOTH.x) - 13*z, sy(BOOTH.y) - 13*z, 26*z, 26*z, 5*z); g.fill(); g.font = Math.round(17*z) + 'px serif'; g.textAlign = 'center'; g.fillText('☎️', sx(BOOTH.x), sy(BOOTH.y) + 6*z); }
API.open = open; API.close = close; API.tick = tick; API.draw = draw; API.down = down; API.jump = jump; API.bar = chips; API.act = act; API.hud = hud; API.scene = scene3; API.flat = flat; API.mesh = mesh; API.ERAS = ERAS;
API.solids = function(){ return [{x:BOOTH.x - 9, y:BOOTH.y - 9, w:18, h:18, low:1, show:1}]; };
API.here = function(){ if(!API.on || !S) return 0; var m = S.me; if(S.road) return TimeRoad.here(S.k); return [S.k, Math.round(m.x), Math.round(m.y), +m.a.toFixed(2), Math.round(m.h)]; };
API.together = function(){ return !!(S && Object.keys(pals).length); };
API.PANEL = PANEL; API.drive = drive; API.gauge = gauge; API.dial = dial; API.panel = panel; API.set = function(){ return save ? lf().set : ''; }; API.party = party;
API.info = function(){ return S && S.road && !overlay ? TimeRoad.info() : null; };
API._ = function(){ return {S:S, d:lf(), charge:charge, talk:talk, finish:finish, pals:pals, home:home, close:close, bar:bar}; };
})();
