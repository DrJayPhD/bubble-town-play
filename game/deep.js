/* ============================================================
   Bubble Town: secret ways between the town and the sea.

     DREAMS     lie down in a bed and choose a dream: an underwater
                game. When it ends you wake up in the same bed
     TUB        a very deep bathtub
     HOLES      manhole covers and the duck pond. Each one has a pipe
                under the sea, so they are shortcuts too
   One trip at a time is kept in `trip`: how she left, and what she
   left behind (the car, the house, the bed), so she always comes
   back to the same spot. index.html asks here before it sends
   anybody home. Found ways are saved in save.town.life.deep.
   Plain Safari 12 JavaScript.
   ============================================================ */
(function(){
"use strict";
if(window.Deep) return;
/* x, y in town; stop: the road next to it; px, py: its pipe in the sea; out: where she pops up, off the road; look: the way she faces */
var HOLES = [
  {id:'maple',  n:'Maple Lane',  x:838,  y:512,  stop:[838, 440],   px:930,  py:940, out:[868, 512], look:1.57},
  {id:'main',   n:'Main Street', x:1120, y:728,  stop:[1200, 728],  px:1560, py:1330, out:[1120, 750], look:3.14},
  {id:'market', n:'Market Street', x:1885, y:715, stop:[1885, 800], px:2600, py:1080, out:[1885, 747], look:-1.57},
  {id:'coast',  n:'Coast Road',  x:658,  y:1110, stop:[658, 1200],  px:250,  py:1030, out:[692, 1112], look:-1.57},
  {id:'pond',   n:'Duck pond',   x:2240, y:1065, stop:[2000, 1010], px:940,  py:330, pond:1, out:[2240, 1020], look:1.57}];
/* the pipe between the domes and Lantern Reef: see reef.js. It is not one of the secret ways into town */
var REEF = {id:'reef', n:'Lantern Reef', px:1820, py:1590, reef:1}; REEF.pipe = {id:'pipe', hole:REEF, x:REEF.px, y:REEF.py, r:64, label:REEF.n};
HOLES.forEach(function(h){ h.pipe = {id:'pipe', hole:h, x:h.px, y:h.py, r:64, label:h.n}; });
var DREAMS = [
  {id:'sea',    ic:'🐠', n:'Swim in the sea'}, {id:'build', ic:'🦀', n:'Coral Run'}, {id:'maze', ic:'✨', n:'The Glow Maze'},
  {id:'blocks', ic:'❄️', n:'The Snow Palace'}, {id:'dance', ic:'💃', n:'A dance show'}];
var SAFE = 'This cover is only for Bubble Town. Never touch or open a real one.';
var trip = null, slide = null, busy = false;
function hole(id){ return HOLES.filter(function(h){ return h.id === id; })[0]; }
function found(){ var s = Life.saved(); if(!s.deep) s.deep = {}; return s.deep; }
/* a trip ends by itself when she goes home, sails away or drives off some other way */
function on(){ if(trip && trip.go && !busy && !slide && /^(yard|title|boat|drive|tunnel)$/.test(scene)) trip = null; return trip; }
function dreaming(){ var q = on(); return !!(q && q.k === 'bed' && q.go); }
function indoors(){ var q = on(); return !!(q && q.go && q.house); }
function plain(){ swimTo = null; charging = null; chargeT = 0; player.ride = false; race = null; player.vx = player.vy = 0; }
function el(id){ return document.getElementById(id); }

/* ============================ SLIDING ============================ */
function go(to, txt, look, then){ busy = false; slide = {to:to, txt:txt, look:look, then:then}; scene = 'dive'; dv.t = 0; dv.bub = []; openLayer(null); showHud(false); el('boatBar').hidden = true; setSkip(null); if(look === 'dream') Audio_.sparkle(); else Audio_.sploosh(); }
function land(){ var s = slide; slide = null; try{ s.then(); }catch(e){ console.error('deep', e); trip = null; arriveOcean(); } }
function drawSlide(g, t){
  if(scene !== 'dive') return true; if(!slide) return false; var k = clamp(dv.t/2.3, 0, 1), S = clamp(Math.min(VW, VH*1.3)/820, .5, 1.7), cx = VW/2, cy = VH*.45, i, a, r, R = Math.hypot(VW, VH)*.62;
  if(slide.look === 'dream'){
    var bg = g.createLinearGradient(0, 0, 0, VH); bg.addColorStop(0, '#1c1450'); bg.addColorStop(.6, '#46308f'); bg.addColorStop(1, '#1f7fa6'); g.fillStyle = bg; g.fillRect(0, 0, VW, VH);
    for(i=0; i<46; i++){ g.fillStyle = 'rgba(255,246,205,' + (.35 + .5*Math.abs(Math.sin(t*2 + i))) + ')'; g.beginPath(); g.arc((i*197) % VW, ((i*131 + dv.t*40) % (VH*.8)), 1 + i % 3, 0, 7); g.fill(); }
    g.fillStyle = '#ffeeb0'; g.beginPath(); g.arc(VW*.8, VH*.2, 46*S, 0, 7); g.fill(); g.fillStyle = '#33237a'; g.beginPath(); g.arc(VW*.8 - 20*S, VH*.2 - 10*S, 40*S, 0, 7); g.fill();
    var bob = Math.sin(t*2)*10*S; g.fillStyle = '#ffffff'; [[-80, 30, 40], [-34, 16, 48], [18, 14, 52], [68, 28, 42], [0, 42, 52]].forEach(function(q){ g.beginPath(); g.arc(cx + q[0]*S, cy + (q[1] + 40)*S + bob, q[2]*S, 0, 7); g.fill(); });
  } else {
    // looking along a big pipe: rings that grow as you slide
    g.fillStyle = '#062b3f'; g.fillRect(0, 0, VW, VH); var dir = slide.to === 'town' ? -1 : 1;
    for(i=13; i>=0; i--){ a = ((i + 1 - dir*(dv.t*3.2 % 1))/14); if(a <= 0) continue; r = R*Math.pow(a, 2.1); var c = Math.round(26 + a*70), odd = (i + Math.floor(dv.t*3.2)*dir + 1000) % 2; g.fillStyle = 'rgb(' + Math.round(c*.45) + ',' + (c + (odd ? 46 : 26)) + ',' + (c + (odd ? 60 : 74)) + ')'; g.beginPath(); g.arc(cx + Math.sin(t*1.7)*30*(1 - a)*S, cy + Math.cos(t*1.3)*18*(1 - a)*S, r, 0, 7); g.fill(); }
  }
  dv.bub.forEach(function(b){ g.strokeStyle = 'rgba(220,252,255,.6)'; g.lineWidth = 1.2; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.stroke(); });
  g.save(); g.translate(cx + Math.sin(dv.t*2.4)*VW*.03, cy); g.rotate(slide.look === 'dream' ? Math.sin(t*1.4)*.12 : (slide.to === 'town' ? 0 : Math.PI) + Math.sin(dv.t*1.7)*.35); drawDiver(g, 0, 0, 2.5*S, SUITS[save.suit], HAIRS[save.hair], dv.t*3, 1, 1, null, wetLook()); g.restore();
  if(k > .8){ g.fillStyle = 'rgba(210,250,255,' + (k - .8)*4.2 + ')'; g.fillRect(0, 0, VW, VH); }
  shadowText(g, slide.txt, cx, VH*.84, Math.min(VW*.05, 28), '#eaf9ff'); return true;
}

/* ============================ TOWN TO SEA ============================ */
function free(D){ return D && scene === 'drive' && !overlay && !busy && !fadeT && D.work === undefined && !D.placing; }
function near(D){ var b = null, bd = 1e9; HOLES.forEach(function(h){ var d = Math.hypot(D.x - h.x, D.y - h.y); if(d < (h.pond ? 100 : 95) && d < bd){ bd = d; b = h; } }); return b; }
function bar(want, D){ if(D.work !== undefined || D.placing || (!D.foot && Math.abs(D.v) > 60)) return; var h = near(D); if(h) want.unshift(['deep', h.pond ? '🦆 Dive into the pond' : '🕳️ Jump in']); }
function act(id){ if(id !== 'deep') return false; var h = dv2 && near(dv2); if(h) jumpIn(h); return true; }
function jumpIn(h, sure){
  var D = dv2; if(!free(D) && !(sure && D)) return; D.v = 0; D.auto = D.goal = null;
  if(!h.pond && !Life.saved().deepOk){ var say = 'Bubbles are coming out! This is a secret way down to the sea. ' + SAFE; placeShow('🕳️ ' + h.n, 'A secret way', null, say, function(b){ plBtn(b, '🌊 Jump in!', function(){ Life.saved().deepOk = 1; placeLeave(); jumpIn(h, true); }); }); return; }
  if(!D.foot) Life.act('out'); if(!D.foot) return; D.x = h.x; D.y = h.y; D.foot.ride = ''; D.foot.h = D.foot.vh = 0; D.foot.j = 0; busy = true;
  Life.puff(h.x, h.y); fadeTo(function(){ el('boatBar').hidden = true; dv2 = null; trip = {k:'hole', from:h.id, D:D, base:'drive', go:1}; go('sea', h.pond ? 'Under the ducks…' : 'Down the pipe…', 'pipe', function(){ intoSea(h); }); });
}
function intoSea(h){
  arriveOcean(); plain(); var p = h.pipe; player.x = p.x; player.y = p.y - 60; player.vy = -190; rearm = p; look();
  var f = found(), n; if(!f[h.id]){ f[h.id] = 1; n = Object.keys(f).length; if(n === HOLES.length){ save.pearls += 10; updateHud(); toast('🎉 You found all ' + n + ' secret ways! +10 pearls'); } else toast('Secret way ' + n + ' of ' + HOLES.length + '! Every pipe goes to a different place'); persist(); } else toast('Every pipe goes to a different place in town');
  Life.remember('deep', '🌊', 'I found a secret way from the town to the sea');
}
function look(){ cam.x = clamp(player.x - VW/2, 0, Math.max(0, WORLD.w - VW)); cam.y = clamp(player.y - VH/2, 0, Math.max(0, WORLD.h - VH)); }
/* somebody jumped up and came down right on a cover */
function tick(D){ var F = D.foot; if(!F) return; var up = F.h > 0; if(F.deepUp && !up && !F.deepNo){ HOLES.forEach(function(h){ if(!h.pond && Math.hypot(D.x - h.x, D.y - h.y) < 22) jumpIn(h); }); } if(!up) F.deepNo = 0; F.deepUp = up; }

/* ============================ SEA TO TOWN ============================ */
function nearPipe(x, y){ if(indoors() && trip.k === 'bed') return null; var L = HOLES.concat(REEF); for(var i=0; i<L.length; i++){ var p = L[i].pipe; if(p !== rearm && Math.hypot(x - p.x, y - p.y) < 58) return p; } return null; }
function upPipe(h){ plain(); var D = trip && trip.D; if(h.reef) return toReef(D); if(!trip) trip = {k:'hole'}; trip.go = 1; found()[h.id] = 1; persist(); go('town', h.pond ? 'Up to the ducks…' : 'Up to ' + h.n + '…', 'pipe', function(){ comeUp(h, D); }); }
/* the sea with the domes, and the town at the bottom */
function toReef(D){ persist(); go('reef', 'Down to ' + REEF.n + '…', 'pipe', function(){ trip = null; if(D){ scene = 'drive'; dv2 = D; openLayer(null); sparks = []; showHud(true); setSkip(null); } else startDrive('garage'); dv2.at = null; el('boatBar').hidden = false; Reef.go('sea'); }); }
function fromReef(){ var D = dv2; if(!D || scene !== 'drive') return; D.v = 0; D.auto = D.goal = null; el('boatBar').hidden = true; dv2 = null; trip = {k:'hole', from:'coast', D:D, base:'drive', go:1}; go('sea', 'To the domes…', 'pipe', function(){ arriveOcean(); plain(); player.x = REEF.px; player.y = REEF.py - 70; player.vy = -190; rearm = REEF.pipe; look(); toast('🫧 The domes! Swim back into the pipe for ' + REEF.n); }); }
function comeUp(h, D){
  trip = null; if(D){ scene = 'drive'; dv2 = D; openLayer(null); sparks = []; showHud(true); setSkip(null); } else startDrive('garage');
  if(!dv2.foot) Life.act('out'); D = dv2; var o = h.out; D.x = o[0]; D.y = o[1]; D.v = 0; D.auto = D.goal = null; D.at = null; D.foot.ride = ''; D.foot.h = .1; D.foot.vh = 240; D.foot.j = 1; D.foot.deepNo = 1; D.foot.x = null; D.a = D.foot.look = h.look; Life.pads();
  el('boatBar').dataset.key = ''; el('boatBar').hidden = false; driveBar(); if(window.Town3D) Town3D.reset(); Life.puff(o[0], o[1]); Audio_.pop(); toast((h.pond ? '🦆 Splash! The duck pond' : '🕳️ Pop! ' + h.n));
}

/* ============================ BEDS AND TUBS ============================ */
/* the house tells us where she is lying, so she can come back to it */
function leaveHouse(k, spot){ trip = {k:k, D:scene === 'drive' ? dv2 : null, base:scene, house:spot.id, it:spot.it, go:0}; busy = true; House.shut(); if(scene === 'drive') el('boatBar').hidden = true; }
function dream(id, spot){
  if(busy || slide) return; if(id === 'any') id = DREAMS[Math.floor(Math.random()*DREAMS.length)].id; var d = DREAMS.filter(function(q){ return q.id === id; })[0];
  leaveHouse('bed', spot); trip.dest = id; fadeTo(function(){ dv2 = null; trip.go = 1; go('dream', 'Dreaming of ' + (id === 'sea' ? 'the sea' : d.n.charAt(0).toLowerCase() + d.n.slice(1)) + '…', 'dream', function(){ startDream(id); }); });
}
function startDream(id){
  Life.remember('dream', '💤', 'I had a dream under the sea'); setSkip(null);
  if(id === 'maze'){ enterMaze(); setSkip('☀️ Wake up', mazeExit); return; }
  if(id === 'sea'){ arriveOcean(); plain(); player.x = 1400; player.y = 560; rearm = UP; look(); toast('You are dreaming! Swim anywhere. Tap ☀️ to wake up'); return; }
  scene = 'ocean'; sparks = []; pendingDome = DOMES.filter(function(q){ return q.id === id; })[0]; putOutside(pendingDome); look(); showHud(true); runDome(id);
}
function tub(spot){ if(busy || slide) return; leaveHouse('tub', spot); fadeTo(function(){ dv2 = null; trip.go = 1; go('sea', 'Down the drain…', 'pipe', function(){ arriveOcean(); plain(); player.x = 1130; player.y = 620; look(); toast('The tub goes all the way to the sea!'); Life.remember('tub', '🛁', 'I dived from the bathtub into the sea'); }); }); }
function back(){
  var q = trip; if(!q || busy) return; busy = true; plain(); setSkip(null); if(scene !== 'ocean'){ scene = 'ocean'; if(pendingDome) putOutside(pendingDome); look(); } openLayer(null); showHud(false); persist();
  fadeTo(function(){
    busy = false; trip = null; scene = q.base; sparks = [];
    if(scene === 'drive' && q.D){ dv2 = q.D; if(window.Town3D) Town3D.reset(); showHud(true); el('boatBar').dataset.key = ''; driveBar(); } else if(scene === 'drive') startDrive('garage'); else { showHud(true); if(scene === 'yard') setSkip('Jump in ›', yardJump); else if(scene === 'boat') setSkip('Dive in ⤓', boatDive); }
    House.open(q.house); House.backTo(q.it, q.k === 'bed' ? '☀️' : '💦'); Audio_.chirp(); toast(q.k === 'bed' ? '☀️ Good morning! What a dream!' : '🛁 Back in the bathroom, dripping wet!');
  });
}

/* ============================ ASKED BY index.html ============================ */
/* a dome or a game is over. In a dream about that game, it is time to wake up */
function leave(){ if(busy) return !!trip; if(!dreaming() || trip.dest === 'sea') return false; back(); return true; }
/* the button at the top of the sea screen */
function up(){ if(busy) return true; var q = on(); if(!q || !q.go) return false; if(q.house) back(); else upPipe(hole(q.from)); return true; }
/* the daylight at the top of the sea: from a dream or a tub it goes home too, otherwise it is the backyard as always */
function daylight(){ if(busy) return true; if(indoors()){ back(); return true; } trip = null; return false; }
function enter(d){ if(busy) return true; if(d.id === 'pipe'){ upPipe(d.hole); return true; } if(d.id === 'boat' && dreaming()){ rearm = d; toast('💤 The boat is asleep too. Swim on!'); return true; } return false; }
function upText(){ var q = on(); return !q || !q.go ? '⬆ Backyard' : q.k === 'bed' ? '☀️ Wake up' : q.k === 'tub' ? '🛁 Back to the tub' : '⬆ Back to town'; }
function holeText(){ var q = on(); return q && q.k === 'bed' ? '☀️ Wake up' : q && q.k === 'tub' ? '🛁 Back to the tub' : '⬆ Up to the backyard'; }
function asleep(){ var q = trip; if(!q || q.k !== 'bed' || !q.house || !(busy || slide || dreaming())) return null; return {id:q.house, x:q.it.x + .5, y:q.it.y + .5, m:'play', n:0, e:'', a:[q.it.x, q.it.y, q.it.k], p:'sleep', sl:0}; }

/* ============================ PICTURES ============================ */
function drawPipes(g, t){
  if(dreaming()) return;
  HOLES.concat(REEF).forEach(function(h){ var x = h.px, y = h.py, i; if(x < cam.x - 160 || x > cam.x + VW + 160 || y < cam.y - 160 || y > cam.y + VH + 200) return;
    g.fillStyle = '#4a5a63'; g.beginPath(); g.ellipse(x, y + 88, 92, 26, 0, 0, 7); g.fill(); g.fillStyle = '#5f727c'; g.beginPath(); g.ellipse(x - 10, y + 82, 70, 17, 0, 0, 7); g.fill();
    [['#ff8fb0', -72, 70], ['#ffb35c', 74, 72], ['#b59aff', -54, 80]].forEach(function(c){ g.fillStyle = c[0]; for(i=0; i<3; i++){ g.beginPath(); g.arc(x + c[1] + i*7 - 7, y + c[2] - (i % 2)*9, 7, 0, 7); g.fill(); } });
    var b = g.createLinearGradient(x - 44, 0, x + 44, 0); b.addColorStop(0, '#1f8a5f'); b.addColorStop(.35, '#6fe0a8'); b.addColorStop(1, '#176a4c'); g.fillStyle = b; g.fillRect(x - 38, y, 76, 84); roundRect(g, x - 48, y - 18, 96, 26, 8); g.fill();
    g.fillStyle = '#06283a'; g.beginPath(); g.ellipse(x, y - 17, 40, 9, 0, 0, 7); g.fill();
    for(i=0; i<4; i++){ var k = (t*.45 + i*.25) % 1; g.strokeStyle = 'rgba(215,250,255,' + (1 - k)*.8 + ')'; g.lineWidth = 2; g.beginPath(); g.arc(x + Math.sin(t*2 + i*2)*14, y - 22 - k*90, 4 + i, 0, 7); g.stroke(); }
    g.font = '700 16px Comfortaa, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; var s = (h.pond ? '🦆 ' : h.reef ? '🏮 ' : '⬆ ') + h.n, w = g.measureText(s).width + 20; g.fillStyle = 'rgba(3,24,43,.72)'; roundRect(g, x - w/2, y + 28, w, 26, 13); g.fill(); g.fillStyle = '#fff'; g.fillText(s, x, y + 42); });
}
/* the simple town seen from above */
function top(g, sx, sy, z, t){ HOLES.forEach(function(h){ var x = sx(h.x), y = sy(h.y); if(x < -60 || y < -60 || x > VW + 60 || y > VH + 60) return; if(!h.pond){ g.fillStyle = '#4b565e'; g.beginPath(); g.arc(x, y, 18*z, 0, 7); g.fill(); g.strokeStyle = '#8b98a1'; g.lineWidth = 2*z; g.beginPath(); g.arc(x, y, 13*z, 0, 7); g.moveTo(x - 9*z, y - 4*z); g.lineTo(x + 9*z, y - 4*z); g.moveTo(x - 9*z, y + 4*z); g.lineTo(x + 9*z, y + 4*z); g.stroke(); }
  for(var i=0; i<3; i++){ var k = (t*.5 + i/3) % 1; g.strokeStyle = 'rgba(120,215,245,' + (1 - k) + ')'; g.lineWidth = 2; g.beginPath(); g.arc(x + (i - 1)*8*z, y - k*34*z, (3 + i)*z, 0, 7); g.stroke(); } if(!h.pond) placeLabel(g, x, y - 48*z, '🕳️', z, 'deep:' + h.id); }); }
function tellTag(id, card){ var h = hole(id); card('🕳️', 'A secret way', null, 'This manhole on ' + h.n + ' goes down to the sea. ' + SAFE, h.stop[0], h.stop[1], '🕳️ Driving to ' + h.n, function(b){ if(dv2 && near(dv2) === h) plBtn(b, '🌊 Jump in!', function(){ Life.saved().deepOk = 1; placeLeave(); jumpIn(h, true); }); }); }
function closest(){ var b = null, bd = 1e9; HOLES.forEach(function(h){ if(h.pond) return; var d = Math.hypot(dv2.x - h.x, dv2.y - h.y); if(d < bd){ bd = d; b = h; } }); return b; }

window.Deep = {fromReef:fromReef, holes:HOLES, dreams:DREAMS, on:on, sliding:function(){ return !!slide; }, land:land, drawSlide:drawSlide, bar:bar, act:act, tick:tick, near:nearPipe, enter:enter, leave:leave, up:up, daylight:daylight, upText:upText, holeText:holeText, dream:dream, tub:tub, dreaming:function(){ return dreaming() || !!(trip && trip.k === 'bed' && (busy || slide)); }, asleep:asleep, drawPipes:drawPipes, top:top, tell:tellTag, closest:closest, _:function(){ return {trip:trip, slide:slide, busy:busy, jumpIn:jumpIn, hole:hole}; }};
})();
