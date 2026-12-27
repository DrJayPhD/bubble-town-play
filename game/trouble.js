/* ============================================================
   TROUBLE.JS - what happens after bad driving

   CRASH    walls, cars, trains, long falls. The car gets dents, never the people
   ROLL     a hard turn at high speed: first two wheels, then over she goes
   TOW      the tow truck comes and takes the car to the repair shop
   SHOP     bolts in the star order, dents, oil and the battery
   TRAIN    a train that hit something needs a repair too
   BARN     drive through it, and then build it again

   Kit      little helpers for things to do on a canvas (lab.js uses them too)
   Plain Safari 12 JavaScript.
   ============================================================ */
(function(){
"use strict";
if(window.Trouble) return;
var LOW = !!window.LEGACY, TAU = Math.PI*2;
function easy(){ return save.mode === 'easy'; }
function rn(n){ return Math.floor(Math.random()*n); }
function mix(L){ L = L.slice(); for(var i=L.length - 1; i>0; i--){ var j = rn(i + 1), t = L[i]; L[i] = L[j]; L[j] = t; } return L; }
function el(t, css, x){ var e = document.createElement(t); if(css) e.style.cssText = css; if(x !== undefined) e.textContent = x; return e; }
function live(b, x){ return overlay === 'lPlace' && b.contains(x); }
function hint(b, t){ var h = el('p', 'font-size:18px;color:#ffd479;min-height:26px;margin:6px 0', t || ''); b.appendChild(h); return h; }
/* a picture that moves and can be touched. o: draw(g, t, dt), down(x, y), move(x, y), up() */
var lp = document.getElementById('lPlace'); (function(){ var c = document.createElement('style'); c.textContent = '@media (max-height:480px){#lPlace.stg .port{padding-top:8px;padding-bottom:10px}#lPlace.stg #plFace,#lPlace.stg .steps{display:none}#lPlace.stg .plHead{display:block;margin:0;min-height:0}#lPlace.stg #plSay{margin:0 0 4px;font-size:14px;line-height:1.25}}'; document.head.appendChild(c); })();
function stage(b, w, h, o){
  var cv = el('canvas', 'display:block;width:100%;max-width:' + w + 'px;border-radius:20px;margin:0 auto;touch-action:none;cursor:pointer'), g = cv.getContext('2d'), r = Math.min(2, window.devicePixelRatio || 1), last = Date.now(), t0 = last, h_ = 205; if(LOW) r = 1; cv.width = w*r; cv.height = h*r; cv.className = 'stg'; if(!o.down){ cv.style.touchAction = 'pan-y'; cv.style.cursor = ''; if(innerHeight < 480) h_ = 245; } b.appendChild(cv); lp.classList.add('stg'); if(innerHeight < 480) cv.style.maxWidth = Math.round(Math.min(w, Math.max(120, innerHeight - h_)*w/h)) + 'px';
  function at(e){ var q = cv.getBoundingClientRect(); return [(e.clientX - q.left)/q.width*w, (e.clientY - q.top)/q.height*h]; } function on(n, f){ if(f) cv.addEventListener(n, function(e){ if(e.preventDefault) e.preventDefault(); var p = at(e); f(p[0], p[1]); }); }
  on('pointerdown', function(x, y){ cv.dn = 1; if(o.down) o.down(x, y); }); on('pointermove', function(x, y){ if(o.move && (cv.dn || o.hover)) o.move(x, y); }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(function(n){ on(n, function(){ if(cv.dn){ cv.dn = 0; if(o.up) o.up(); } }); });
  setTimeout(function run(){ if(!live(b, cv)){ if(!document.querySelector('#plBody canvas.stg') || overlay !== 'lPlace') lp.classList.remove('stg'); return; } var n = Date.now(), dt = Math.min(.1, (n - last)/1000); last = n; g.setTransform(r, 0, 0, r, 0, 0); g.lineCap = g.lineJoin = 'round'; o.draw(g, (n - t0)/1000, dt); setTimeout(run, LOW ? 60 : 33); }, 0); return cv;
}
function emo(g, s, x, y, z){ g.font = z + 'px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000'; g.fillText(s, x, y); }
function txt(g, s, x, y, z, c, al){ g.font = '700 ' + z + 'px Nunito, sans-serif'; g.textAlign = al || 'center'; g.textBaseline = 'middle'; g.fillStyle = c || '#ffffff'; g.fillText(s, x, y); }
function rr(g, x, y, w, h, r, c){ g.fillStyle = c; roundRect(g, x, y, w, h, Math.min(r, w/2, h/2)); g.fill(); }
/* tiles to choose from. L: [picture, word, right?] */
function tiles(b, L, fn){ var g = el('div'); g.className = 'grid3'; b.appendChild(g); L.forEach(function(q, k){ var t = el('div'), i = el('span', '', q[0]); t.className = 'tile'; i.className = 'big'; t.appendChild(i); if(q[1]) t.appendChild(document.createTextNode(q[1])); t.onclick = function(){ fn(q, k, t); }; g.appendChild(t); }); return g; }
function pay(p, c){ save.pearls += p; if(c) Life.biz().coins += c; persist(); updateHud(); }
window.Kit = {el:el, rn:rn, mix:mix, live:live, hint:hint, stage:stage, emo:emo, txt:txt, rr:rr, tiles:tiles, pay:pay, easy:easy};

/* ============================ HOW THE CAR IS ============================ */
var RUSTY = {name:'Rusty', skin:'#d9a47c', hair:'#7a4a2a', style:'short', shirt:'#2f5fa8', beard:'#7a4a2a', hatC:'#d9302f'};
var R = null, cool = 0, risk = 0, la = null, tow = null, bits = [], smokeT = 0, lastVh = 0, okT = -99, clack = 0, warned = 0, job = null;
function rec(){ var L = Life.saved(); if(!L.car) L.car = {dmg:0, fixed:0}; return L.car; }
function dmg(){ return dv2 && dv2.veh && !(R || tow) ? Math.min(95, rec().dmg) : rec().dmg; }
function hurt(n){ var c = rec(), was = c.dmg; if(easy()) n *= .5; c.dmg = Math.min(100, c.dmg + n); if(was < 40 && c.dmg >= 40) toast('💨 The car is smoking a little. Rusty’s Repair Shop can fix it'); if(was < 100 && c.dmg >= 100){ toast('🛑 The car stopped. Call the tow truck!'); sayEn('Oh dear, the car will not go any more. Call the tow truck!'); } persist(); }
function slow(D){ var d = D.foot ? 0 : dmg(); return d >= 100 ? .02 : d >= 75 ? .6 : d >= 45 ? .85 : 1; }
var FUN = ['CRUNCH!', 'BONK!', 'OOF!', 'KA-THUNK!', 'WHOOPS!'];
function debris(D, n){ var i, C = ['#c9d1d8', '#8a939b', window.Garage ? Garage.color() : '#d9534f']; for(i=0; i<n; i++){ var a = Math.random()*TAU, v = 60 + Math.random()*170; bits.push({k:i % 4 === 0 ? 'trb:cap' : 'trb:bit', x:D.x, y:D.y, h:(D.h || 0) + 12, g:D.g0 || 0, vx:Math.cos(a)*v + Math.cos(D.a)*D.v*.3, vy:Math.sin(a)*v + Math.sin(D.a)*D.v*.3, vh:90 + Math.random()*150, a:a, p:0, w:rn(12) - 6, t:0, s:1, c:[C[i % 3]]}); } if(bits.length > 70) bits.splice(0, bits.length - 70); }
function fine(D){ if(D.t - okT < 45 && D.t > okT) return; okT = D.t; sayEn('Is everybody okay? Yes! The seat belts worked.'); }
/* v: how hard. 10 is one mile per hour */
function crash(D, v, kind){
  if(D.foot || R) return; if(window.Rig) Rig.bump(v); if(v < 150 || D.t < cool && D.t > cool - 3){ if(v > 110 && !(D.t < cool)) Audio_.thud(); return; } cool = D.t + .9; if(window.Story) Story.crash(D, v, kind); Audio_.thud(); Audio_.noise(.4, 1700, .7, Math.min(.4, v/1400), 'bandpass'); Audio_.noise(.25, 300, 1, .3, 'lowpass');
  Life.spray(D.x, D.y, LOW ? 6 : 14, ['#ffffff', '#ffd23f', '#c9b98a'], (D.h || 0) + 10); debris(D, Math.min(LOW ? 4 : 9, Math.round(v/110))); Life.pop(FUN[rn(FUN.length)], '#ffd479'); hurt(v < 230 ? 4 : (v - 170)/(kind === 'car' ? 16 : 12)); D.rum = 1; D.auto = D.goal = null;
  if(kind === 'wall') D.v *= .5; if(v > (easy() ? 900 : 560)) roll(D, Math.random() < .5 ? 1 : -1, v); else if(v > 330) fine(D);
}
function scrape(D, hard){ Life.pop('SCREECH!', '#ffd479'); hurt(Math.min(8, hard/45)); }
/* hit by a train: off the rails she flies */
function trainHit(D, v, a, i){
  var side = Math.sin(a - D.a) > 0 ? 1 : -1; cool = 0; if(D.foot) return; Audio_.thud(); D.v = 0; if(v < 70){ D.x += Math.cos(a)*14; D.y += Math.sin(a)*14; crash(D, 160, 'side'); return; }
  crash(D, 240 + v*2, 'train'); D.vh = 190; D.h = (D.h || 0) + 2; D.hop = 1; roll(D, side, 600, {x:-Math.sin(a)*side*150 + Math.cos(a)*90, y:Math.cos(a)*side*150 + Math.sin(a)*90}); toast('🚂 BONK! The train bumped the car. Trains cannot stop quickly!'); sayEn('Bonk! The train bumped you. Never stop on the train tracks!'); Life.remember('trainbonk', '🚂', 'A train bumped my car, and we fixed them both');
}

/* ============================ OVER SHE GOES ============================ */
function roll(D, dir, v, push){ if(R) return; var n = clamp(Math.round(v/330), 1, 4), up = Math.random() < (easy() ? .8 : .4) ? 0 : 1; R = {D:D, dir:dir, r:D.roll || 0, to:(n*TAU - (up ? Math.PI : 0))*dir, w:7.5, t:0, x:push ? push.x : Math.cos(D.a)*D.v*.55, y:push ? push.y : Math.sin(D.a)*D.v*.55, st:'go', b:0}; D.v = 0; D.auto = D.goal = null; risk = 0; Audio_.sweep(700, 180, .5, 'sawtooth', .05); }
function rolling(D, dt){
  R.t += dt; if(R.st === 'go'){ var left = R.to - R.r, s = Math.sign(left) || 1, step = Math.max(2.2, Math.min(9, Math.abs(left)*2.2 + 1.5))*dt; if(Math.abs(left) <= step){ R.r = R.to; } else R.r += s*step; var k = Math.floor(Math.abs(R.r)/(Math.PI/2)); if(k !== R.b){ R.b = k; Audio_.thud(); Audio_.noise(.12, 1300, .8, .2, 'bandpass'); Life.spray(D.x, D.y, LOW ? 3 : 7, ['#c9b98a', '#ffffff'], (D.h || 0) + 4); debris(D, 1); }
    var f = Math.max(0, 1 - dt*1.3), nx = D.x + R.x*dt, ny = D.y + R.y*dt, bad = SOLID().some(function(h){ return !(h.low) && nx > h.x - 12 && nx < h.x + h.w + 12 && ny > h.y - 12 && ny < h.y + h.h + 12 && !(D.deck && D.h > 30); }); R.x *= f; R.y *= f; if(!bad){ var ox = D.x, oy = D.y; D.x = clamp(nx, Metro.LIM[0], Metro.LIM[2]); D.y = clamp(ny, Metro.LIM[1], D.deck ? Metro.LIM[3] : 1560); if(window.Metro) Metro.wall(D, ox, oy); } else R.x = R.y = 0;
    if(R.r === R.to){ R.st = 'stop'; R.t = 0; R.up = Math.abs(Math.round(R.to/Math.PI)) % 2 === 1; fine(D); if(R.up){ toast('🙃 Upside down! Tap: Flip it back'); } else { over(D); toast('😅 Lucky! Back on the wheels. Slow down before you turn'); return; } } }
  else if(R.st === 'stop'){ if(easy() && R.t > 6) flip(D); }
  else if(R.st === 'flip'){ R.r += R.dir*4*dt; D.vh = Math.max(D.vh || 0, 0); if(Math.abs(R.r - R.to) >= Math.PI){ over(D); Audio_.thud(); Life.pop('Back on the wheels!', '#9be07a'); return; } }
  pose(D, R.r);
}
function over(D){ R = null; D.roll = 0; D.lift = 0; if(!seenRoll){ seenRoll = 1; Life.remember('rolled', '🙃', 'I turned too fast and the car rolled over. Now I slow down first'); } } var seenRoll = 0;
function pose(D, r){ D.roll = wrapA(r); D.lift = Math.abs(Math.sin(r))*11 + (1 - Math.cos(r))/2*25; }
function flip(D){ if(R && R.st === 'stop'){ R.st = 'flip'; R.t = 0; Audio_.sweep(200, 700, .5, 'sine', .1); } }
/* how much the car leans in a hard turn. Too long, and it goes over */
var TIP = {sport:540, time:540, car:450, jeep:390, truck:390, van:380, rig:330};
function lean(D, dt){
  var v = Math.abs(D.v), w = la === null || !dt ? 0 : wrapA(D.a - la)/dt, k = TIP[D.veh || (window.Garage ? Garage.kind() : 'car')] || 620, lat = Math.abs(w)*v, on = Math.abs(D.steer || 0) > .66 && lat > 330; la = D.a; if(!D.deck && nearRoad(D.x, D.y) > 90) k = k > 420 ? 300 : 325; if(easy()) k *= 1.5; if(D.mq && D.mq.r.trk === 1) k *= 1.5;
  if(on && v > k && !D.j) risk += dt*(.95 + (v - k)/320); else risk = Math.max(0, risk - dt*2.4); if(risk > .35){ if(D.t - warned > 5 || D.t < warned){ warned = D.t; Life.pop('Two wheels!', '#ff9a5c'); Audio_.noise(.6, 2300, 3, .12, 'bandpass'); if(!warned.said) toast('⚠️ Too fast for this turn! Let go of the gas'); } } var s = w > 0 ? 1 : -1; if(risk > .3) pose(D, -s*Math.min(.55, (risk - .3)*.75)); else if(D.roll){ D.roll *= Math.max(0, 1 - dt*8); if(Math.abs(D.roll) < .02) D.roll = 0; D.lift = Math.abs(Math.sin(D.roll))*11; }
  if(risk > .9){ risk = 0; if(easy()){ D.v *= .5; toast('😮 Phew! Slow down before you turn'); return; } hurt(22); roll(D, -s, v); toast('🙃 Whoa! That was too fast for a turn'); }
}

/* ============================ EVERY MOMENT ============================ */
function hold(D, dt){
  if(tow && tow.D === D) return true; if(R && R.D === D){ rolling(D, dt); return true; } if(R) R = null; return false;
}
function tick(D, dt){
  var i, b; step(dt); if(D.foot) return; if(!R && !tow) lean(D, dt); else la = D.a;
  // a long fall hurts the springs
  if(!D.j && lastVh < -330 && !D.roof){ var f = -lastVh; if(f > 350 && !easy() || f > 460){ crash(D, 120 + (f - 300)*1.6, 'fall'); } } lastVh = D.j ? D.vh || 0 : 0;
  // into the deep sea
  if(D.y > 1584 && !D.deck && (D.h || 0) < 2 && !tow){ Life.spray(D.x, D.y, 26, ['#ffffff', '#9fe0f2'], 8); Audio_.sploosh(); R = null; D.roll = D.lift = 0; hurt(18); toast('🚁 SPLASH! The coast guard lifted you out of the sea'); sayEn('Splash! The coast guard lifted you out of the sea.'); D.y = 1380; Wild.home(); Life.remember('splash', '🌊', 'My car fell into the sea, and the coast guard helped me'); }
  // the rails: ta-dum, ta-dum
  if(D.rough > 2 && Math.abs(D.v) > 20){ if((clack -= dt*Math.abs(D.v)/34) <= 0){ clack = 1; var g = Math.min(.24, .07 + Math.abs(D.v)*.0005); Audio_.noise(.05, 900, 1.6, g, 'bandpass'); Audio_.noise(.07, 170, 1, g*1.5, 'lowpass'); Audio_.tone(74, .05, 'square', .03); if(Math.random() < .3) Audio_.tone(1500 + Math.random()*900, .05, 'triangle', .018); } }
  if(dmg() >= 45 && !D.j){ smokeT -= dt; if(smokeT <= 0){ smokeT = dmg() > 74 ? .15 : .28; if(LOW) smokeT *= 2; bits.push({k:'rail:puff', x:D.x + Math.cos(D.a)*20, y:D.y + Math.sin(D.a)*20, h:(D.h || 0) + 24, vx:26, vy:-14, vh:26, up:1, a:0, p:0, w:0, t:0, s:2, c:[dmg() > 74 ? '#6d757d' : '#b9c0c6']}); } if(dmg() >= 75 && !easy() && Math.abs(D.v) > 60) D.a += dt*.07; }
  if(tow) towing(D, dt); if(barnT > 0 && (barnT -= dt) <= 0){ barnT = 0; }
}
function step(dt){ for(var i=bits.length - 1; i>=0; i--){ var b = bits[i]; b.t += dt; b.x += b.vx*dt; b.y += b.vy*dt; b.h += b.vh*dt; if(b.up){ b.s += dt*4; if(b.t > 1.15) bits.splice(i, 1); continue; } b.vh -= 430*dt; b.p += b.w*dt; if(b.h < (b.g || 0) + 2){ b.h = (b.g || 0) + 2; b.vh = Math.abs(b.vh) > 40 ? -b.vh*.45 : 0; b.vx *= .7; b.vy *= .7; b.w *= .6; } if(b.t > 7) bits.splice(i, 1); } }

/* ============================ THE BARN ============================ */
var barnT = 0, BX = 1570, BY = -894;
function hit(D, s, nx, ny, okX, okY){
  var v = Math.abs(D.v), n = okX ? v*Math.abs(Math.sin(D.a)) : okY ? v*Math.abs(Math.cos(D.a)) : v; if(s && s.cow) return false; if(!s){ if(v > 130) Audio_.thud(); return false; }
  if(s.id === 'barn' && v > 210){ barnT = 420; Audio_.thud(); Audio_.noise(.8, 700, .7, .4, 'lowpass'); Audio_.crunch(); for(var i=0; i<(LOW ? 10 : 26); i++){ var a = Math.random()*TAU, u = 60 + Math.random()*200; bits.push({k:'trb:plank', x:BX + rn(120) - 60, y:BY + rn(80) - 40, h:10 + rn(50), vx:Math.cos(a)*u, vy:Math.sin(a)*u, vh:120 + rn(170), a:a, p:0, w:rn(14) - 7, t:0, s:1, c:['#b8322a']}); } for(i=0; i<4; i++) bits.push({k:'trb:hen', x:BX + rn(60) - 30, y:BY + 30, h:20, vx:rn(160) - 80, vy:90 + rn(80), vh:170 + rn(80), a:Math.random()*6, p:0, w:0, t:0, s:1, c:['#ffffff']}); Life.spray(BX, BY, LOW ? 12 : 34, ['#e6c35a', '#f3dc8a', '#b8322a'], 24); D.v *= .6; hurt(12); Life.pop('CRASH! Bok bok bok!', '#ffd479'); toast('🐔 You drove through the barn! Everybody is fine. Come and build it again'); Life.remember('barn', '🐔', 'I drove right through the barn, and the hens flew out'); return true; }
  if(n > 150) crash(D, n, 'wall'); else if(n > 90 && D.t > cool) { Audio_.thud(); cool = D.t + .4; } return false;
}
function nearBarn(D){ return barnT > 0 && Math.hypot(D.x - BX, D.y - BY) < 230; }
function buildBarn(){
  var i = 0, of = 4, U = easy() ? [3, 4, 5, 6] : [6, 8, 9, 12]; (function next(){ var need = U[(i*3 + rn(2)) % 4] + (easy() ? 0 : rn(3)), L = mix([need, need + 1, need > 2 ? need - 1 : need + 2]), two = !easy() && i % 2 === 1, a = Math.max(1, Math.floor(need*.4)), say = two ? 'One board is ' + a + ' feet long. The gap is ' + need + ' feet. How long must the other board be?' : 'The gap is ' + need + ' feet long. Which board fits?'; if(two){ var o = need - a; L = mix([o, o + 1, o + 2]); need = o; }
    placeShow('🔨 The barn', 'Board ' + (i + 1) + ' of ' + of, null, say, function(b){ var k = i, up = 0, fixed = 0; stage(b, 560, 170, {draw:function(g, t, dt){ rr(g, 0, 0, 560, 170, 0, '#9fd4ee'); rr(g, 0, 140, 560, 30, 0, '#79c258'); rr(g, 130, 60, 300, 90, 0, '#5a2a1e'); for(var j=0; j<of; j++) if(j < k || fixed && j === k) rr(g, 130, 128 - j*22, 300, 20, 2, '#b8322a'); g.fillStyle = '#6a6f78'; g.beginPath(); g.moveTo(112, 62); g.lineTo(280, 12); g.lineTo(448, 62); g.fill(); emo(g, '🐔', 70 + Math.sin(t)*20, 138, 32); emo(g, '🐔', 490 + Math.cos(t*1.3)*20, 142, 28); if(!fixed){ g.strokeStyle = '#ffd479'; g.lineWidth = 3; g.setLineDash([7, 7]); g.strokeRect(132, 129 - k*22, 296, 18); g.setLineDash([]); } }});
      var h = hint(b); L.forEach(function(q){ var c = el('div', 'display:inline-block;vertical-align:middle;margin:6px;height:46px;line-height:46px;border-radius:6px;background:#c98a4a;color:#3a2010;font-weight:800;font-size:20px;text-align:center;cursor:pointer;width:' + (46 + q*13) + 'px', q + ' ft'); c.onclick = function(){ if(fixed) return; if(q !== need){ Audio_.nope(); h.textContent = q > need ? '💡 That one is too long.' : '💡 That one is too short.'; c.style.opacity = .4; return; } fixed = 1; Audio_.thud(); Audio_.good(); h.textContent = '⭐ It fits!'; setTimeout(function(){ if(!live(b, c)) return; if(++i < of) return next(); barnT = 0; pay(12, 4); Audio_.great(); placeLeave(); toast('🐔 The barn is as good as new! +12 🫧 +4 💰'); Life.remember('barnfix', '🔨', 'I built the barn again'); }, 1000); }; b.appendChild(c); }); }); })();
}

/* ============================ THE TOW TRUCK ============================ */
function call(){ var D = dv2; if(!D || D.foot || tow) return; D.v = 0; D.auto = D.goal = null; tow = {D:D, t:0, x:D.x - Math.cos(D.a)*560 - Math.sin(D.a)*46, y:D.y - Math.sin(D.a)*560 + Math.cos(D.a)*46, a:D.a}; toast('🚨 The tow truck is on its way!'); Snd.horn([330, 415], .2, .05); }
function towing(D, dt){
  var c = Math.cos(tow.a), s = Math.sin(tow.a), k; tow.t += dt; k = tow.t; D.v = 0; if(k < 2.4){ var u = k/2.4; u = 1 - (1 - u)*(1 - u); var f = lerp(-560, 84, u), o = u < .75 ? 46 : lerp(46, 0, (u - .75)*4); tow.x = D.x + c*f - s*o; tow.y = D.y + s*f + c*o; }
  else if(k < 3.6){ if(R){ R = null; } D.roll = (D.roll || 0)*Math.max(0, 1 - dt*5); D.lift = (k - 2.4)/1.2*7; if(!tow.h){ tow.h = 1; Audio_.sweep(120, 260, 1, 'sawtooth', .05); } D.towp = (k - 2.4)/1.2*.2; }
  else if(k < 5.4){ D.roll = 0; f = (k - 3.6)*150; D.x += c*150*dt; D.y += s*150*dt; tow.x += c*150*dt; tow.y += s*150*dt; }
  else { tow = null; D.roll = D.lift = D.towp = 0; D.x = -425; D.y = 780; D.a = 0; D.h = 0; D.vh = 0; D.g0 = 0; D.deck = ''; if(window.Town3D) Town3D.reset(); shop(1); }
}
function cars(C){ if(tow){ var D = tow.D; C.push({x:tow.x, y:tow.y, h:D.g0 || 0, a:tow.a, kind:'truck', col:'#ffc21a', key2:1}); } if(job) { if(job.st === 0) C.push({x:job.x, y:job.y, h:0, a:job.a, kind:'car', col:'#7f6ac2', still:1}); else if(job.st === 1 && dv2 && !dv2.foot) C.push({x:job.bx, y:job.by, h:3, a:job.ba, kind:'car', col:'#7f6ac2', still:1}); } }
/* a mission: somebody else needs help */
var LOST = [['Mrs. Plum', 'the college', 4279, -300], ['Mr. Finn', 'Canyon Road', -2500, 279], ['Coach Bea', 'Northside School', 200, -1229], ['Dr. Orbit', 'Rocket Road', 5000, 221], ['Farmer Joe', 'Track Road', 2121, -1500]];
function towJob(){
  var q = LOST[rn(LOST.length)], D = dv2; placeLeave(); job = {st:0, x:q[2], y:q[3], a:Math.abs(q[3]) < 260 || q[3] < -1200 ? 0 : Math.PI/2, bx:q[2], by:q[3], ba:0}; if(D.foot) Life.toCar();
  Life.startJob({id:'tow', veh:'truck', n:'Tow truck', ic:'🚨', pay:18, coins:18, thanks:'Thank you! You saved my day!', mem:['tow', '🚨', 'I drove the tow truck and helped ' + q[0]], end:function(){ job = null; }, quit:function(){ job = null; }, steps:[{x:q[2], y:q[3], r:110, ic:'🚨', txt:q[0] + ' has a flat tire at ' + q[1] + '. Go and help!', done:function(){ if(job){ job.st = 1; job.bx = q[2]; job.by = q[3]; } Audio_.sweep(120, 260, .8, 'sawtooth', .05); }}, {x:-425, y:780, r:90, ic:'🔧', txt:'The car is on the hook. Bring it to Rusty’s Repair Shop. Drive gently!'}]}); driveTo(q[2], q[3], '🚨 On the way to ' + q[0]);
}
function hook(D){ if(!job || job.st !== 1 || D.foot) return; var tx = D.x - Math.cos(D.a)*66, ty = D.y - Math.sin(D.a)*66, a = Math.atan2(D.y - job.by, D.x - job.bx), d = Math.hypot(D.x - job.bx, D.y - job.by); if(d > 66){ job.bx = D.x - Math.cos(a)*66; job.by = D.y - Math.sin(a)*66; } job.ba = a; }

/* ============================ THE REPAIR SHOP ============================ */
function shop(towed){
  var c = rec(), d = Math.round(c.dmg), w = []; if(d > 0) w.push('🛞 loose wheel'); if(d > 25) w.push('🔨 dents'); if(d > 50) w.push('🛢️ oil'); if(d > 75) w.push('🔋 battery');
  placeShow('🔧 Rusty’s Repair Shop', d ? 'Damage: ' + d + '%' : 'Your car is perfect', RUSTY, towed ? 'Well, look at that! Nobody is hurt, and that is what matters. Shall we fix it together?' : d ? 'Hmm, I hear a rattle. Shall we fix it together?' : 'Not one scratch! You are a careful driver. Do you want to help me today?', function(b){
    if(d){ b.appendChild(el('p', 'font-size:18px;margin:4px 0 8px', 'To fix: ' + w.join('   '))); plBtn(b, '🔧 Fix it with Rusty', function(){ fixAll(d); }); if(Life.biz().coins >= 8) plBtn(b, '💰 Rusty fixes it (8 coins)', function(){ Life.biz().coins -= 8; mended(0); }, 'ghost'); }
    plBtn(b, '🚨 Drive the tow truck', towJob, d ? 'ghost' : 'gold'); if(!d) plBtn(b, '🛞 Practice with the bolts', function(){ fixAll(1); }, 'ghost'); plBtn(b, '❓ How do cars stay on the road?', function(){ tips(0); }, 'ghost'); });
}
var TIPS = [['🐢', 'Slow down before the turn, not in it. A fast car wants to go straight.'], ['📏', 'Leave room in front of you. At 60 miles per hour a car needs a long way to stop.'], ['🚙', 'Tall cars like a jeep or a van tip over more easily than a low sports car.'], ['🌾', 'Grass and mud are slippery. Turn gently there.'], ['🚂', 'A train needs a mile to stop. Never race a train, and never stop on the tracks.'], ['💺', 'Seat belts on, every time, for everybody.']];
function tips(i){ placeShow('🔧 Rusty says', TIPS[i][0] + ' Tip ' + (i + 1) + ' of ' + TIPS.length, RUSTY, TIPS[i][1], function(b){ plBtn(b, i + 1 < TIPS.length ? 'Next tip' : 'Back to Rusty', function(){ if(i + 1 < TIPS.length) tips(i + 1); else shop(); }); }); }
function mended(p){ var c = rec(); c.dmg = 0; c.fixed++; if(town().fuel < .6) town().fuel = 1; if(p) pay(p, 3); else persist(); Audio_.great(); if(dv2){ dv2.roll = dv2.lift = 0; } R = null; placeShow('🔧 Rusty’s Repair Shop', 'As good as new!', RUSTY, 'There she goes. Now slow down before you turn, all right?', function(b){ if(p) b.appendChild(el('p', 'font-size:20px;color:#ffd479', '+' + p + ' 🫧   +3 💰')); Life.remember('rusty', '🔧', 'I fixed my car with Rusty'); plBtn(b, '🚗 Back on the road', placeLeave); }); }
function fixAll(d){ var S = [bolts]; if(d > 25) S.push(dents); if(d > 50) S.push(oil); if(d > 75) S.push(battery); var i = 0; (function next(){ if(i >= S.length) return mended(6 + S.length*4); S[i++](RUSTY, '🔧 Job ' + i + ' of ' + S.length, next); })(); }
/* five bolts, always across to the far one, so the wheel sits straight */
function bolts(f, eye, done, what){
  var n = 0, B = [], i, t0 = 0; for(i=0; i<5; i++){ var a = -Math.PI/2 + i*TAU/5; B.push({x:280 + Math.cos(a)*62, y:125 + Math.sin(a)*62, r:0, on:0, no:[1, 4, 2, 5, 3][i]}); }
  placeShow(eye, what || 'Tighten the wheel', f, 'Tighten the bolts in the star order: 1, 2, 3, 4, 5. Going across keeps the wheel straight.', function(b){ var h; stage(b, 560, 250, {down:function(x, y){ B.forEach(function(q){ if(Math.hypot(q.x - x, q.y - y) > 26 || q.on) return; if(q.no !== n + 1){ Audio_.nope(); h.textContent = '💡 Find number ' + (n + 1) + '. It is across the wheel.'; return; } q.on = 1; n++; for(var k=0; k<5; k++) Audio_.tone(700 + k*60, .03, 'square', .04, k*.06); h.textContent = n < 5 ? '👍 Now number ' + (n + 1) : '⭐ All five are tight!'; if(n === 5){ Audio_.good(); setTimeout(function(){ if(live(b, h)) done(); }, 1100); } }); },
    draw:function(g, t, dt){ rr(g, 0, 0, 560, 250, 0, '#35424c'); g.fillStyle = '#1d232b'; g.beginPath(); g.arc(280, 125, 118, 0, 7); g.fill(); g.fillStyle = '#c9d1d8'; g.beginPath(); g.arc(280, 125, 92, 0, 7); g.fill(); g.fillStyle = '#9aa5ad'; g.beginPath(); g.arc(280, 125, 24, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,210,63,.55)'; g.lineWidth = 3; g.beginPath(); var P = B.slice().sort(function(a, b){ return a.no - b.no; }); P.concat([P[0]]).forEach(function(q, k){ if(k) g.lineTo(q.x, q.y); else g.moveTo(q.x, q.y); }); g.stroke();
      B.forEach(function(q){ if(q.on && q.r < 6) q.r += dt*14; var nx = q.no === n + 1 && !q.on; if(nx){ g.fillStyle = 'rgba(255,210,63,' + (.4 + .3*Math.sin(t*6)) + ')'; g.beginPath(); g.arc(q.x, q.y, 27, 0, 7); g.fill(); } g.save(); g.translate(q.x, q.y); g.rotate(q.r); g.fillStyle = q.on ? '#4fbf6a' : '#5d666d'; g.beginPath(); for(var k=0; k<6; k++) g.lineTo(Math.cos(k*TAU/6)*18, Math.sin(k*TAU/6)*18); g.fill(); g.restore(); txt(g, '' + q.no, q.x, q.y + 1, 19); }); emo(g, '🔧', 480 + Math.sin(t*3)*6, 130, 54); }}); h = hint(b); });
}
function dents(f, eye, done){
  var D_ = [[170, 118], [285, 78], [390, 122], [235, 140]].slice(0, easy() ? 3 : 4).map(function(q){ return {x:q[0], y:q[1], n:3}; }), hx = 470, hy = 60, sw = 0;
  placeShow(eye, 'Pop out the dents', f, 'Tap every dent with the little hammer until it is gone.', function(b){ var h, off = 0, col = window.Garage ? Garage.color() : '#d9534f'; stage(b, 560, 220, {down:function(x, y){ hx = x + 18; hy = y - 22; sw = 1; D_.forEach(function(q){ if(q.n > 0 && Math.hypot(q.x - x, q.y - y) < 34){ q.n--; Audio_.tone(q.n ? 420 : 760, .08, 'triangle', .12); Audio_.noise(.05, 2200, 1, .14, 'bandpass'); } }); var left = D_.filter(function(q){ return q.n > 0; }).length; h.textContent = left ? left + (left === 1 ? ' dent left' : ' dents left') : '⭐ Smooth and shiny!'; if(!left && !off){ off = 1; Audio_.good(); setTimeout(function(){ if(live(b, h)) done(); }, 1000); } },
    draw:function(g, t, dt){ sw = Math.max(0, sw - dt*5); rr(g, 0, 0, 560, 220, 0, '#35424c'); rr(g, 90, 82, 380, 82, 26, col); rr(g, 170, 36, 210, 66, 30, col); rr(g, 190, 48, 78, 40, 10, '#9fd4ee'); rr(g, 282, 48, 78, 40, 10, '#9fd4ee'); [165, 395].forEach(function(x){ g.fillStyle = '#1d232b'; g.beginPath(); g.arc(x, 166, 32, 0, 7); g.fill(); g.fillStyle = '#c9d1d8'; g.beginPath(); g.arc(x, 166, 15, 0, 7); g.fill(); }); D_.forEach(function(q){ if(q.n <= 0) return; var r = 9 + q.n*5; g.fillStyle = 'rgba(0,0,0,.38)'; g.beginPath(); g.ellipse(q.x, q.y, r, r*.75, .3, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2; g.beginPath(); g.arc(q.x, q.y, r*.8, .4, 2.2); g.stroke(); }); g.save(); g.translate(hx, hy); g.rotate(-sw*.8); emo(g, '🔨', 0, 0, 44); g.restore(); }}); h = hint(b); });
}
function oil(f, eye, done){
  var full = easy() ? 5 : 6 + rn(3), now = 1 + rn(3), need = full - now, L = mix([need, need + 1, need > 1 ? need - 1 : need + 2]), on = 0, lvl = now;
  placeShow(eye, 'Fill up the oil', f, 'This engine holds ' + full + ' quarts of oil. There ' + (now === 1 ? 'is 1 quart' : 'are ' + now + ' quarts') + ' in it now. How many more does it need?', function(b){ var h; stage(b, 560, 190, {draw:function(g, t, dt){ rr(g, 0, 0, 560, 190, 0, '#35424c'); if(on) lvl = Math.min(full, lvl + dt*1.8); rr(g, 210, 20, 140, 154, 14, '#1d232b'); var H = 142/full; rr(g, 216, 26 + (full - lvl)*H, 128, lvl*H, 8, '#c98a1a'); for(var k=1; k<=full; k++){ g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(216, 168 - k*H); g.lineTo(236, 168 - k*H); g.stroke(); txt(g, '' + k, 372, 168 - k*H, 15); } emo(g, '🛢️', on ? 180 : 110, on ? 46 : 100, 60); }}); h = hint(b); L.forEach(function(q){ var bt = plBtn(b, q + (q === 1 ? ' quart' : ' quarts'), function(){ if(on) return; if(q !== need){ Audio_.nope(); h.textContent = '💡 ' + now + ' + ' + q + ' = ' + (now + q) + '. It must be ' + full + '.'; bt.style.opacity = .4; return; } on = 1; Audio_.noise(1.4, 500, .8, .12, 'lowpass'); h.textContent = '⭐ ' + now + ' + ' + need + ' = ' + full; setTimeout(function(){ if(live(b, h)){ Audio_.good(); done(); } }, 2200); }, 'ghost'); }); });
}
function battery(f, eye, done){
  var P = [{x:120, y:60, c:'#e03a2f', s:'+'}, {x:120, y:140, c:'#22262e', s:'−'}], Q = mix([{x:430, c:'#e03a2f', s:'+'}, {x:430, c:'#22262e', s:'−'}]), hold_ = null, mx = 0, my = 0, ok = 0; Q[0].y = 60; Q[1].y = 140;
  placeShow(eye, 'Connect the battery', f, 'Slide each cable to its match. Red goes to red, and black goes to black.', function(b){ var h; stage(b, 560, 200, {down:function(x, y){ hold_ = P.filter(function(p){ return !p.to && Math.hypot(p.x - x, p.y - y) < 44; })[0] || null; mx = x; my = y; }, move:function(x, y){ mx = x; my = y; }, up:function(){ if(!hold_) return; var p = hold_, q = Q.filter(function(q){ return Math.hypot(q.x - mx, q.y - my) < 56; })[0]; hold_ = null; if(!q) return; if(q.s !== p.s){ Audio_.nope(); h.textContent = '⚡ Bzzt! Match the colors.'; return; } p.to = q; ok++; Audio_.sweep(300, 900, .2, 'square', .05); h.textContent = '👍 Good!'; if(ok === 2){ Audio_.good(); h.textContent = '⭐ Vroom! It starts!'; setTimeout(function(){ if(live(b, h)) done(); }, 1100); } },
    draw:function(g, t){ rr(g, 0, 0, 560, 200, 0, '#35424c'); rr(g, 30, 20, 60, 160, 10, '#6fb0e0'); txt(g, 'CAR', 60, 100, 16); rr(g, 460, 24, 76, 152, 10, '#22303c'); emo(g, '🔋', 498, 100, 46); P.forEach(function(p){ var to = p.to || (hold_ === p ? {x:mx, y:my} : null); if(to){ g.strokeStyle = p.c === '#22262e' ? '#000' : p.c; g.lineWidth = 12; g.beginPath(); g.moveTo(p.x, p.y); g.quadraticCurveTo((p.x + to.x)/2, (p.y + to.y)/2 + 40, to.x, to.y); g.stroke(); } }); P.concat(Q).forEach(function(p){ g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, 24, 0, 7); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.stroke(); txt(g, p.s, p.x, p.y, 26); }); }}); h = hint(b); });
}
/* the engine of a train: a big wheel, and then steam in the green */
function fixTrain(fn, name){
  var ENG = {name:'Casey', skin:'#8a5a3a', hair:'#1a1a22', style:'short', shirt:'#3b5f8a'}; bolts(ENG, '🚂 ' + name, function(){ steam(ENG, name, function(){ fn(); pay(10, 4); placeLeave(); Audio_.great(); toast('🚂 ' + name + ' runs again! +10 🫧 +4 💰'); Life.remember('trainfix', '🔧', 'I fixed a train'); }); }, 'The big wheel is loose');
}
function steam(f, name, done){
  var p = 10, t_ = 0, off = 0; placeShow('🚂 ' + name, 'Make steam', f, 'Tap the shovel to put coal in the fire. Keep the steam in the green until the clock is full.', function(b){ var h, sh = 0; stage(b, 560, 220, {down:function(){ if(off) return; p = Math.min(100, p + 9); sh = 1; Audio_.noise(.15, 400, .8, .16, 'lowpass'); }, draw:function(g, t, dt){ if(!off){ p = Math.max(0, p - dt*(easy() ? 8 : 13)); if(p > 45 && p < 78) t_ += dt/(easy() ? 3 : 5); else if(p >= 78) h.textContent = '♨️ Too much steam! Wait a little.'; else h.textContent = '🔥 More coal!'; if(p > 45 && p < 78) h.textContent = '👍 Just right. Keep it there!'; if(t_ >= 1){ off = 1; Audio_.good(); Snd.whistle && Snd.whistle(.07); h.textContent = '⭐ Toot toot!'; setTimeout(function(){ if(live(b, h)) done(); }, 1300); } } sh = Math.max(0, sh - dt*3);
      rr(g, 0, 0, 560, 220, 0, '#35424c'); [['#4fb0e8', 0, 45], ['#4fcf7a', 45, 78], ['#e8503a', 78, 100]].forEach(function(z){ g.strokeStyle = z[0]; g.lineWidth = 20; g.lineCap = 'butt'; g.beginPath(); g.arc(150, 130, 80, Math.PI*(.85 + z[1]*.013), Math.PI*(.85 + z[2]*.013)); g.stroke(); }); var a = Math.PI*(.85 + p*.013); g.lineCap = 'round'; g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.beginPath(); g.moveTo(150, 130); g.lineTo(150 + Math.cos(a)*66, 130 + Math.sin(a)*66); g.stroke(); rr(g, 300, 60, 120, 120, 16, '#1d232b'); emo(g, '🔥', 360, 122, 30 + p*.5 + Math.sin(t*9)*3); g.save(); g.translate(490 - sh*70, 130); g.rotate(-.5 + sh*.6); emo(g, '⛏️', 0, 0, 54); g.restore(); rr(g, 60, 200, 440, 12, 6, 'rgba(255,255,255,.2)'); rr(g, 60, 200, Math.max(12, 440*Math.min(1, t_)), 12, 6, '#ffd479'); }}); h = hint(b); });
}

/* ============================ BUTTONS AND MODELS ============================ */
function chips(want, D){
  if(nearBarn(D)) want.unshift(['barnfix', '🔨 Build the barn again']); if(D.foot) return; var d = dmg(); if(tow){ want.length = 0; want.push(['', '🚨 The tow truck is here']); return; }
  if(d >= 60 || R && R.st === 'stop') want.unshift(['tow', '🚨 Call the tow truck']); if(R && R.st === 'stop') want.unshift(['flip', '🙃 Flip it back']);
}
function act(id){ if(id === 'flip'){ flip(dv2); return true; } if(id === 'tow'){ call(); return true; } if(id === 'barnfix'){ buildBarn(); return true; } return false; }
function parts(t){
  var L = bits.slice(), xm = Life.white(); L.push({k:barnT > 0 ? 'trb:ruin' : xm ? 'trb:barn1' : 'trb:barn', x:1500, y:-940, h:0, a:0, p:0, s:1, c:['#ffffff']}); if(tow) L.push({k:'trb:beacon', x:tow.x - Math.cos(tow.a)*2, y:tow.y - Math.sin(tow.a)*2, h:(tow.D.g0 || 0) + 27, a:tow.a, p:0, s:1, c:[Math.sin(t*12) > 0 ? '#ffb02e' : '#7a4a10']}); if(dv2 && job){ hook(dv2); } return L;
}
function mesh(M, k){
  var A = {s:0}, i; M.soft = 0; if(k === 'trb:bit') M.box(-3, 3, -1.4, 1.4, -2, 2, A); else if(k === 'trb:cap') M.wheel(0, 0, 0, 5, 1.2, '#c9d1d8'); else if(k === 'trb:plank') M.box(-13, 13, -1, 1, -2.6, 2.6, A); else if(k === 'trb:beacon'){ M.em = 1; M.ball(0, 2, 0, 3, A, 8, 6); M.em = 0; M.box(-14, -8, -8, 8, -1, 1, '#5d666d'); M.stick([-10, 6, 0], [-26, 10, 0], 1.2, '#5d666d'); }
  else if(k === 'trb:hen'){ M.ball(0, 6, 0, 5, '#ffffff', 8, 6); M.ball(4, 11, 0, 3, '#ffffff', 7, 5); M.ball(4, 14, 0, 1.4, '#e03a2f', 5, 4); M.box(6.6, 9, 10, 11, -.8, .8, '#ffb02e'); M.box(-5, 3, 6, 7, -8, 8, '#f0f0ea'); }
  else if(k === 'trb:ruin'){ M.box(0, 140, 0, 1.5, 0, 90, '#7a5a3a'); [[0, 0, 30], [70, 0, 14], [128, 0, 34], [0, 82, 20], [128, 82, 26]].forEach(function(q){ M.box(q[0], q[0] + 12, 0, q[2], q[1], q[1] + 8, '#b8322a'); }); for(i=0; i<14; i++) M.stick([10 + (i*53) % 120, 2 + i % 4*2, 8 + (i*37) % 74], [10 + (i*53) % 120 + 20 - i % 5*9, 4 + i % 3*4, 8 + (i*37) % 74 + i % 7*4 - 12], 1.8, i % 3 ? '#b8322a' : '#e8d7c0'); M.cone(60, 0, 14, 45, 26, 10, '#e6c35a', 9); }
  else { var xm = k === 'trb:barn1'; M.box(0, 140, 0, 50, 0, 90, '#b8322a'); M.gable(0, 140, 50, 40, 0, 90, xm ? '#ffffff' : '#6a6f78', '#b8322a'); M.box(50, 90, 0, 34, 90, 92, '#ffffff'); M.box(53, 87, 0, 31, 92, 93, '#8f241e'); M.stick([54, 1, 93.4], [86, 30, 93.4], .9, '#ffffff'); M.stick([86, 1, 93.4], [54, 30, 93.4], .9, '#ffffff'); }
}
window.Trouble = {crash:crash, towJob:towJob, scrape:scrape, train:trainHit, slow:slow, hold:hold, hit:hit, tick:tick, tunnel:function(D){ return !D.foot && D.x > 2900 && D.x < 3390 && Math.abs(D.y + 620) < 34; }, barn:function(){ return barnT > 0; }, buildBarn:buildBarn, parts:parts, mesh:mesh, cars:cars, chips:chips, act:act, shop:shop, call:call, fixTrain:fixTrain, dmg:dmg, enter:function(){ R = tow = job = null; bits = []; risk = 0; la = null; cool = 0; }, _:function(){ return {R:R, tow:tow, risk:risk, bits:bits, job:job}; }, roll:roll, set:function(d){ rec().dmg = d; persist(); }};
})();
