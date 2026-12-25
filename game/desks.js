/* ============================================================
   Bubble Town: inside the buildings the children build.

   Every one has a room with a front desk, somebody who works
   there, and two things to do:
     hospital  be the doctor, and a check-up
     fire      get dressed in the right order, put out a fire
     library   a story with a choice, put the books in order
     zoo       feed the animals, bring them home
     bakery    bake bread, work in the shop
     pool      a swimming race, dive for rings
     stadium   penalty kicks, a running race
     homes     a memory game, help a family move in
     garden    a plant that grows a little every day, butterflies
   Plain Safari 12 JavaScript, and no Emoji newer than 2018.
   ============================================================ */
(function(){
"use strict";
if(window.Desk) return;
var id = '', gen = 0;
function easy(){ return save.mode === 'easy'; }
function el(t, css, x){ var e = document.createElement(t); if(css) e.style.cssText = css; if(x !== undefined) e.textContent = x; return e; }
function r(n){ return Math.floor(Math.random()*n); }
function mix(a){ a = a.slice(); for(var i=a.length - 1; i>0; i--){ var k = r(i + 1), t = a[i]; a[i] = a[k]; a[k] = t; } return a; }
function data(){ var L = Life.saved(); L.desk = L.desk || {}; return L.desk; }
function today(){ var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }

/* ============================ WHO WORKS THERE ============================ */
var W = {
  hospital:{f:{name:'Dr. Ruth', skin:'#8d5a3b', hair:'#2a1a12', style:'bun', shirt:'#ffffff', glasses:1}, wall:'#d9f0f2', desk:'#4fb3bf', on:['❤️','🌡️','💊','🧸'], hi:'Welcome to the hospital! We help people feel better. Can you help me with the patients today?', a:[['👩‍⚕️','Be the doctor',doctor],['📏','My check-up',checkup]]},
  fire:{f:{name:'Chief Marco', skin:'#e9c39e', hair:'#1a1a22', style:'short', shirt:'#d9302f'}, wall:'#f2ddd6', desk:'#c9382f', on:['🧯','🚒','👢','🔔'], hi:'Hello, firefighter! When the bell rings, we have to be fast and careful.', a:[['👢','Get dressed!',dress],['🔥','Put out the fire',flames]]},
  library:{f:{name:'Mr. Finn', skin:'#f0cfb4', hair:'#b5532b', style:'short', shirt:'#4a6b52', glasses:1}, wall:'#ead9bd', desk:'#8a5a34', on:['📚','📖','🌍','📚'], hi:'Shhh! Hello. Would you like to hear a story? Or help me with the books?', a:[['📖','Hear a story',story],['📚','Put the books in order',books]]},
  zoo:{f:{name:'Ranger Kofi', skin:'#6e4429', hair:'#1a1a22', style:'short', shirt:'#8a9a4c', hat:'cap', hatC:'#5d6b2e'}, wall:'#d6ecc4', desk:'#8a6a3a', on:['🦁','🐘','🐧','🐒'], hi:'Welcome to the zoo! The animals are hungry, and some of them need help to find their home.', a:[['🍌','Feed the animals',feed],['🏠','Bring them home',habitat]]},
  bakery:{f:{name:'Baker Elsa', skin:'#f7dcc6', hair:'#f3d27a', style:'braids', shirt:'#ff9a5c', apron:'#ffffff'}, wall:'#fbe6c8', desk:'#c98a4b', on:['🍞','🥐','🧁','🍪'], hi:'Good morning! Can you smell the bread? Come and bake with me, or help me in the shop.', a:[['🍞','Bake bread',bake],['💰','Work in the shop',shop]]},
  pool:{f:{name:'Coach Marina', skin:'#e8b896', hair:'#3a2418', style:'pony', shirt:'#2f9fc0'}, wall:'#cfeffa', desk:'#2f9fc0', on:['🏊','🏅','🏐','⏱️'], hi:'Hello, swimmer! Walk, do not run, next to the pool. Are you ready to swim?', a:[['🏊','Swimming race',function(){ race('swim'); }],['💍','Dive for rings',rings]]},
  stadium:{f:{name:'Coach Diego', skin:'#c68a5e', hair:'#2a1a12', style:'curly', shirt:'#2f7d46'}, wall:'#cfe6c8', desk:'#2f7d46', on:['🏆','⚽','🥇','📣'], hi:'The crowd is waiting for you! Do you want to kick, or do you want to run?', a:[['⚽','Penalty kicks',kicks],['🏃','Running race',function(){ race('run'); }]]},
  homes:{f:{name:'Mrs. Vera', skin:'#f7dcc6', hair:'#d9d4cc', style:'bun', shirt:'#9d8cff', glasses:1}, wall:'#f3e2ee', desk:'#a5714a', on:['🔑','📬','🌷','🍞'], hi:'Hello, neighbor! A new family is moving in today. Can you help?', a:[['🛋️','Help them move in',movein],['🃏','Memory game',memory]]},
  garden:{f:{name:'Mr. Moss', skin:'#c68a5e', hair:'#ececec', style:'short', shirt:'#5b8a3a', hat:'cap', hatC:'#c9a45a'}, wall:'#d8f0c8', desk:'#6b8a3a', on:['🌻','🌷','🐝','🍓'], hi:'Hello! Plants need water, sun and time. Shall we look at your garden bed?', a:[['🌱','My garden bed',plant],['🦋','Count the butterflies',butterflies]]}
};
function has(k){ return !!W[k]; }

/* ============================ THE ROOM ============================ */
/* a phone on its side has little room from top to bottom */
function low(){ return innerHeight < 480; }
/* a picture you can tap. draw(g, t, dt) runs until the panel changes; tap(x, y) in its own size */
function stage(b, w, h, draw, tap){
  var top = low() ? Math.min(w, Math.round((tap ? innerHeight - 178 : innerHeight*.36)*w/h)) : w, c = el('canvas', 'display:block;width:100%;max-width:' + top + 'px;margin:4px auto 8px;border-radius:18px;' + (tap ? 'touch-action:none;cursor:pointer' : '')), g = c.getContext('2d'), my = ++gen, last = 0, t0 = 0; c.width = w*1.5; c.height = h*1.5; b.appendChild(c);
  function loop(t){ if(my !== gen || overlay !== 'lPlace' || !document.body.contains(c)) return; requestAnimationFrame(loop); if(window.LEGACY && t - last < 30) return; if(!t0) t0 = t; var dt = Math.min(.05, last ? (t - last)/1000 : .016); last = t; g.setTransform(1.5, 0, 0, 1.5, 0, 0); g.lineCap = 'round'; try{ draw(g, (t - t0)/1000, dt); }catch(e){ gen++; console.error('desk', e); } }
  if(tap) c.addEventListener('pointerdown', function(e){ e.preventDefault(); e.stopPropagation(); var q = c.getBoundingClientRect(); if(my === gen) tap((e.clientX - q.left)*w/q.width, (e.clientY - q.top)*h/q.height); });
  requestAnimationFrame(loop); return c;
}
function em(g, s, x, y, z){ g.fillStyle = '#000'; g.font = z + 'px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); g.textBaseline = 'alphabetic'; }
function txt(g, s, x, y, z, c, al){ g.font = '700 ' + z + 'px Comfortaa, sans-serif'; g.textAlign = al || 'center'; g.fillStyle = c || '#fff'; g.fillText(s, x, y); }
function rr(g, x, y, w, h, q, c){ g.fillStyle = c; roundRect(g, x, y, w, h, q); g.fill(); }
function lobby(b, w){
  stage(b, 640, 190, function(g, t){
    g.fillStyle = w.wall; g.fillRect(0, 0, 640, 190); g.fillStyle = '#cdb99a'; g.fillRect(0, 140, 640, 50); g.fillStyle = 'rgba(255,255,255,.35)'; for(var i=0; i<8; i++) g.fillRect(i*84, 140, 2, 50);
    [70, 500].forEach(function(x){ rr(g, x, 22, 76, 60, 6, '#ffffff'); rr(g, x + 5, 27, 66, 50, 4, dark() ? '#26365e' : '#a9dcf5'); g.fillStyle = '#fff'; g.fillRect(x + 36, 27, 4, 50); });
    rr(g, 205, 16, 230, 34, 10, w.desk); txt(g, City.KINDS[id].n, 320, 40, 19); g.fillStyle = 'rgba(90,60,30,.55)'; g.fillRect(170, 92, 300, 5); w.on.forEach(function(e, i){ em(g, e, 200 + i*80, 76, 26); });
    if(Life.person){ Life.person(g, 320, 152, 1.55, w.f, {ph:t, wave:t < 2.5, dir:1}); } rr(g, 235, 128, 170, 46, 8, w.desk); rr(g, 228, 122, 184, 10, 5, '#ffffff'); em(g, '🔔', 262, 114, 18); em(g, '📋', 380, 114, 18);
    var k = Math.min(1, t/1.3); if(Life.person) Life.person(g, 40 + k*100, 182, 1.6, Life.me(), {ph:t, mv:k < 1, dir:1, wave:k === 1 && t < 3}); em(g, '🌿', 596, 128, 46);
  });
}
function dark(){ return Life.dark() > .5; }
function open(kind, note, extra){
  id = kind; var w = W[kind], ice = kind === 'pool' && Rink.winter(), acts = ice ? [['⛸️', 'Ice skating', Rink.open]].concat(w.a) : w.a; placeShow(City.KINDS[kind].ic + ' ' + City.KINDS[kind].n, w.f.name, null, (ice ? 'Brr! The big pool outside is frozen, so now it is an ice rink. Get your skates! The small pool in here is still warm.' : w.hi) + (note || ''), function(b){ lobby(b, w); var q = el('div', 'display:flex;flex-wrap:wrap;justify-content:center'); b.appendChild(q); acts.forEach(function(a){ var x = plBtn(q, a[0] + ' ' + a[1], a[2]); x.style.fontSize = '19px'; }); if(extra) extra(b); }, w.f);
}
/* a page of an activity: no face, so there is room */
function page(title, say, body){ gen++; var w = W[id]; placeShow(City.KINDS[id].ic + ' ' + City.KINDS[id].n, title, null, say, function(b){ body(b); }, w.f); }
function row(b){ var q = el('div', 'display:flex;flex-wrap:wrap;justify-content:center;margin-top:4px'); b.appendChild(q); return q; }
/* coins: more the first time every day */
function win(what, say, again, mem){
  var d = data(), k = id + ':' + what, first = d[k] !== today(), n = first ? 4 : 1; d[k] = today(); d.n = (d.n || 0) + 1; Life.biz().coins += n; if(mem) Life.remember(mem[0], mem[1], mem[2]); persist(); Audio_.great();
  page('⭐ ' + say.split('!')[0] + '!', say + ' You earned ' + n + (n === 1 ? ' coin.' : ' coins.'), function(b){ stage(b, 640, 130, function(g, t){ g.clearRect(0, 0, 640, 130); for(var i=0; i<14; i++){ var x = 40 + i*43, y = 110 - Math.abs(Math.sin(t*2.4 + i*.7))*80; em(g, i % 3 ? '⭐' : W[id].on[i % 4], x, y, 28); } }); var q = row(b); plBtn(q, '🔄 Again', again); plBtn(q, '🔔 Front desk', function(){ open(id); }, 'ghost'); });
}
/* questions with picture answers. L: {pic, ask, o:[[picture, word]], ok, y} */
function quiz(title, L, done){
  var n = 0; function next(){ if(n >= L.length) return done(); var q = L[n], miss = 0; page(title + ' ' + (n + 1) + '/' + L.length, q.ask, function(b){
      if(q.draw) stage(b, 640, 200, q.draw); else b.appendChild(el('div', 'font-size:74px;text-align:center;line-height:1.15', q.pic)); var g = el('div'); g.className = 'grid3'; b.appendChild(g);
      mix(q.o).forEach(function(o){ var c = el('div'); c.className = 'tile'; if(o[0]){ var s = el('span', '', o[0]); s.className = 'big'; c.appendChild(s); } c.appendChild(document.createTextNode(o[1])); c.style.fontSize = '18px'; c.onclick = function(){ if(g.off || c.off) return; if(o[1] === q.ok){ g.off = 1; c.style.borderColor = '#6ee6a0'; c.style.background = 'rgba(80,220,140,.25)'; Audio_.good(); if(q.fx) q.fx(); placeSay(q.y || 'Yes!'); n++; setTimeout(function(){ if(overlay === 'lPlace' && document.body.contains(g)) next(); }, q.y ? 2400 : 1100); } else { c.off = 1; miss++; c.style.opacity = .35; Audio_.nope(); placeSay(q.no || 'Not quite. Try another one!'); } }; g.appendChild(c); }); }); }
  next();
}
/* tap things in the right order */
function order(title, say, L, done, big){
  page(title, say, function(b){ var n = 0, show = el('div', 'min-height:62px;font-size:' + (big ? 34 : 44) + 'px;text-align:center;letter-spacing:6px'), q = row(b); b.insertBefore(show, q); mix(L).forEach(function(o){ var c = el('button', 'min-width:104px;margin:6px;padding:10px 12px;border-radius:18px;border:2px solid rgba(125,240,255,.3);background:rgba(4,28,46,.55);color:#eaf9ff;font:700 17px Comfortaa,sans-serif;cursor:pointer'); c.type = 'button'; c.appendChild(el('span', 'display:block;font-size:40px;line-height:1.2', o[0])); c.appendChild(document.createTextNode(o[1])); c.onclick = function(){ if(c.off) return; if(L[n] === o || L[n][1] === o[1]){ c.off = 1; c.style.opacity = .25; show.textContent += o[0]; n++; Audio_.tone(420 + n*80, .2, 'triangle', .1); if(o[2]) sayEn(o[2]); if(n === L.length) setTimeout(done, 900); } else { Audio_.nope(); c.style.transform = 'rotate(4deg)'; setTimeout(function(){ c.style.transform = ''; }, 180); placeSay(L[n][3] || 'Something else comes first.'); } }; q.appendChild(c); }); });
}

/* ============================ HOSPITAL ============================ */
function doctor(){
  var e = easy(), beats = 4 + r(4), bone = r(3), fever = Math.random() < .5, deg = fever ? 101 + r(3) : 98, kid = [{kid:1, skin:'#f0cfb4', hair:'#6b4423', style:'curly', shirt:'#ffd23f'}, {kid:1, skin:'#8d5a3b', hair:'#1a1a22', style:'pony', shirt:'#e86a8f'}, {kid:1, skin:'#e9c39e', hair:'#1a1a22', style:'short', shirt:'#4caf6a'}];
  function bed(g, f, t, sad){ g.fillStyle = '#d9f0f2'; g.fillRect(0, 0, 640, 200); g.fillStyle = '#b9d9dc'; g.fillRect(0, 165, 640, 35); rr(g, 60, 120, 190, 46, 10, '#ffffff'); rr(g, 60, 104, 50, 30, 10, '#cfe2ff'); if(Life.person) Life.person(g, 160, 126, 2, f, {ph:t, h:sad ? 0 : Math.abs(Math.sin(t*4))*3, dir:1}); }
  var L = [
    {ask:'My head feels hot. Look at the thermometer. ' + (e ? 'Is the red line up in the hot part?' : 'A normal temperature is about 98 degrees. What is this?'), draw:function(g, t){ bed(g, kid[0], t, 1); rr(g, 330, 70, 270, 34, 17, '#fff'); var k = (deg - 95)/10; rr(g, 346, 80, 238*Math.min(k, t*.6), 14, 7, '#e8334a'); g.fillStyle = 'rgba(232,51,74,.16)'; g.fillRect(346 + 238*.5, 72, 238*.5, 30); [96, 98, 100, 102, 104].forEach(function(d){ var x = 346 + (d - 95)/10*238; g.fillStyle = '#456'; g.fillRect(x, 98, 2, 9); txt(g, d, x, 126, 16, '#24506a'); }); },
      o:e ? [['🔥', 'Yes, a fever'], ['🙂', 'No, it is normal']] : [['', '98 degrees'], ['', '100 degrees'], ['', deg === 98 ? '103 degrees' : deg + ' degrees']], ok:e ? (fever ? 'Yes, a fever' : 'No, it is normal') : deg + ' degrees', y:fever ? 'Right, that is a fever. Rest and lots of water!' : 'Right, that is normal. Only a warm hat!'},
    {ask:'Listen to the heart. Count the beats! How many do you hear?', draw:function(g, t){ bed(g, kid[1], t, 1); var u = t % (beats*.62 + 2.4), k = Math.floor(u/.62), on = k < beats && u - k*.62 < .2; if(on && draw_.k !== k){ draw_.k = k; Audio_.tone(70, .16, 'sine', .3); Audio_.tone(58, .2, 'sine', .26, .16); } if(k >= beats) draw_.k = -1; g.save(); g.translate(430, 92); g.scale(on ? 1.25 : 1, on ? 1.25 : 1); em(g, '❤️', 0, 0, 76); g.restore(); if(k >= beats) txt(g, 'Again…', 430, 170, 17, '#24506a'); },
      o:[['', '' + beats], ['', '' + (beats + 1)], ['', '' + (beats - 1)]], ok:'' + beats, y:e ? 'Yes! A strong, happy heart.' : 'Yes! Your heart beats about 90 times in one minute when you sit still.'},
    {ask:'This is an X-ray of an arm. Which bone is broken?', draw:function(g, t){ g.fillStyle = '#0e1a2a'; g.fillRect(0, 0, 640, 200); ['1', '2', '3'].forEach(function(s, i){ var x = 130 + i*190; g.strokeStyle = '#cfe6f5'; g.lineWidth = 15; g.beginPath(); if(i === bone){ g.moveTo(x, 30); g.lineTo(x + 3, 86); g.moveTo(x + 14, 98); g.lineTo(x + 2, 160); } else { g.moveTo(x, 30); g.lineTo(x, 160); } g.stroke(); g.fillStyle = '#cfe6f5'; [[-8, 26], [8, 26], [-8, 164], [8, 164]].forEach(function(q){ g.beginPath(); g.arc(x + q[0], q[1], 11, 0, 7); g.fill(); }); txt(g, s, x + 42, 104, 24, '#ffd479'); }); },
      o:[['', 'Bone 1'], ['', 'Bone 2'], ['', 'Bone 3']], ok:'Bone ' + (bone + 1), y:'You found it! We put on a cast, and the bone grows back together.'},
    {ask:'Ouch! I fell off my scooter, and my knee is bleeding a little. What do we do first?', draw:function(g, t){ bed(g, kid[2], t, 1); em(g, '🛴', 400, 110, 80); }, o:[['💧', 'Wash it with clean water'], ['🎵', 'Sing a song'], ['🏃', 'Run around']], ok:'Wash it with clean water', y:'Right! First clean, then a bandage. And a helmet next time!'}];
  var draw_ = {k:-1}; quiz('Patient', mix(L).slice(0, 3), function(){ win('doc', 'Thank you, Doctor! Everybody feels better.', doctor, ['doctor', '👩‍⚕️', 'I was a doctor at the hospital']); });
}
function checkup(){
  var e = easy(), h = (e ? 38 : 45) + r(9), S = ['🦁', '🚀', '🌈', '🦄', '🐳', '⚽'];
  quiz('Check-up', [{ask:'Stand up straight! How tall are you today? Read the ruler where the arrow points.', draw:function(g, t){ g.fillStyle = '#d9f0f2'; g.fillRect(0, 0, 640, 200); g.fillStyle = '#b9d9dc'; g.fillRect(0, 178, 640, 22); rr(g, 330, 6, 74, 172, 4, '#ffe9a8'); for(var i=0; i<=12; i++){ var n = h - 6 + i, y = 172 - i*13.4; g.fillStyle = '#6b4a1a'; g.fillRect(330, y, n % 5 ? 14 : 26, 2); if(n % 5 === 0 || n === h && e) txt(g, n, 380, y + 6, 15, '#6b4a1a'); } var ya = 172 - 6*13.4; g.strokeStyle = '#e8334a'; g.lineWidth = 4; g.beginPath(); g.moveTo(230, ya); g.lineTo(326, ya); g.lineTo(314, ya - 7); g.moveTo(326, ya); g.lineTo(314, ya + 7); g.stroke(); if(Life.person) Life.person(g, 220, 180, 2.05, Life.me(), {ph:t, dir:1}); }, o:[['', h + ' inches'], ['', (h + 3) + ' inches'], ['', (h - 2) + ' inches']], ok:h + ' inches', y:'Yes, ' + h + ' inches! ' + (e ? 'You are growing!' : 'That is ' + Math.floor(h/12) + (h < 24 ? ' foot ' : ' feet ') + (h % 12) + '.')},
    {pic:'👀', ask:'Now your eyes. Which picture is the smallest?', o:[['🐘', 'Elephant'], ['🐞', 'Ladybug'], ['🚌', 'Bus']], ok:'Ladybug', y:'Your eyes work very well!'}], function(){
      page('🎁 Pick a sticker', 'You were so brave! Pick a sticker.', function(b){ var q = row(b); S.forEach(function(s){ var x = plBtn(q, s, function(){ data().sticker = s; win('check', 'You are healthy! ' + s, checkup, ['checkup', '📏', 'I had a check-up and got a sticker']); }, 'ghost'); x.style.fontSize = '40px'; }); }); });
}

/* ============================ FIRE STATION ============================ */
function dress(){
  if(window.Snd) Snd.bell(880, .07, .6); order('Get dressed!', 'The bell is ringing! What do firefighters put on first? Feet, legs, body, head, hands.', [['👢', 'Boots', '', 'The boots are first. The pants are already around them!'], ['👖', 'Pants', '', 'Now pull up the pants.'], ['🧥', 'Coat', '', 'Now the thick coat.'], ['⛑️', 'Helmet', '', 'Now the helmet.'], ['🧤', 'Gloves', '', 'The gloves are last.']], function(){
    quiz('One question', [{pic:'📞', ask:'If there is a real fire, you go outside first. Then who do you call?', o:[['🚒', 'The emergency number'], ['🍕', 'The pizza shop'], ['🤫', 'Nobody']], ok:'The emergency number', y:'Right! It is 911 in America, 000 in Australia, and 112 in most of Europe.'}], function(){ win('dress', 'Dressed and ready! That was fast.', dress, ['fire1', '👢', 'I got dressed like a firefighter']); }); });
}
function flames(){
  page('Put out the fire', 'Tap the flames, and the water puts them out. Hurry, but be careful!', function(b){
    var F = [], need = easy() ? 12 : 20, out = 0, wait = 0, drops = [], over = 0, X = [150, 250, 350, 450], Y = [66, 132, 198];
    stage(b, 640, 300, function(g, t, dt){
      g.fillStyle = '#20304e'; g.fillRect(0, 0, 640, 300); g.fillStyle = '#5a6270'; g.fillRect(0, 262, 640, 38); rr(g, 100, 24, 400, 240, 6, '#a9533b'); X.forEach(function(x){ Y.forEach(function(y){ rr(g, x - 27, y - 26, 54, 48, 4, '#2b1c26'); g.strokeStyle = '#e8d6c0'; g.lineWidth = 4; g.strokeRect(x - 27, y - 26, 54, 48); }); });
      if((wait -= dt) <= 0 && F.length < (easy() ? 3 : 6) && out + F.length < need){ wait = easy() ? 1 : .55; var x = X[r(4)], y = Y[r(3)]; if(!F.some(function(f){ return f.x === x && f.y === y; })) F.push({x:x, y:y, s:.5}); }
      F.forEach(function(f){ f.s = Math.min(1.35, f.s + dt*.16); em(g, '🔥', f.x + Math.sin(t*9 + f.x)*2, f.y - 4, 44*f.s); });
      drops.forEach(function(d){ d.t += dt*2.6; for(var i=0; i<7; i++){ var k = d.t - i*.05; if(k < 0 || k > 1) continue; g.fillStyle = '#8fdcff'; g.beginPath(); g.arc(570 + (d.x - 570)*k, 236 + (d.y - 236)*k - Math.sin(k*Math.PI)*70, 6, 0, 7); g.fill(); } }); drops = drops.filter(function(d){ return d.t < 1.4; });
      em(g, '🚒', 580, 250, 74); if(Life.person) Life.person(g, 536, 284, 1.4, Object.assign({}, Life.me(), {hat:'cap', hatC:'#d9302f', beanie:0}), {ph:t, dir:-1}); rr(g, 14, 12, 74, 34, 12, 'rgba(0,0,0,.4)'); txt(g, '💧 ' + out + '/' + need, 51, 35, 15); if(out >= need && !over){ over = 1; setTimeout(function(){ if(overlay === 'lPlace') win('fire', 'The fire is out! Everybody is safe.', flames, ['fire2', '🔥', 'I put out a fire']); }, 900); }
    }, function(x, y){ var hit = null, bd = 46; F.forEach(function(f){ var d = Math.hypot(f.x - x, f.y - y); if(d < bd){ bd = d; hit = f; } }); drops.push({x:x, y:y, t:0}); Audio_.noise(.3, 2600, .6, .1, 'bandpass', 0, 900); if(hit){ F.splice(F.indexOf(hit), 1); out++; Audio_.pop(); } });
  });
}

/* ============================ LIBRARY ============================ */
var TALES = [
  {t:'The whale who hummed', ic:'🐳', p:[['🐳🌊', 'Wilma was a big whale with a very small voice. When the other whales sang, she only hummed.'], ['🌫️⛵', 'One night the fog came down. A little boat could not find the harbor.'], ['🐳🎵', 'The big songs were too loud. They came from everywhere at once. But Wilma hummed, very softly, right next to the boat.'], ['⛵🏠', 'The captain followed the hum, all the way home.']], q:'What should the captain do now?', o:[['🎵', 'Hum back to say thank you', 'The captain hummed the same song. And every foggy night, Wilma was the light of the harbor.'], ['🎁', 'Bring her a present', 'The captain made her a bell with her name on it. When it rings, Wilma comes to visit.']]},
  {t:'The snowman’s hat', ic:'⛄', p:[['⛄🎩', 'Boris the snowman had the finest hat in town. He never let anyone touch it.'], ['🐦❄️', 'One cold morning a small bird sat in the snow. Her nest had blown away.'], ['⛄🤔', 'Boris looked at the bird. Then he looked at his hat, and he thought for a long time.'], ['🐦🎩', 'He put the hat upside down on the ground. It was exactly as big as a nest.']], q:'How does the story end?', o:[['🐣', 'With baby birds', 'In spring there were three baby birds in the hat. Boris was only a puddle by then, but a very proud puddle.'], ['🎩', 'With a new hat', 'The children saw what he did, and they brought him a new hat. It was pink. He loved it.']]},
  {t:'The slowest race car', ic:'🏎️', p:[['🏎️🐌', 'Dot was a race car, and she was slow. Snails waved when they passed her.'], ['🏁🌧️', 'On the day of the big race it rained and rained. The fast cars slid left. The fast cars slid right.'], ['🏎️😊', 'Dot did not slide. She was careful in every turn, the way she always was.'], ['🏆🏎️', 'And when the clouds went away, only one car was still on the road.']], q:'Dot won! What does she do with the cup?', o:[['🌻', 'Plant a flower in it', 'Dot put a sunflower in the cup. The snails come to sit in its shade.'], ['🤝', 'Share it with everybody', 'Everybody drank lemonade from the cup, and Dot showed them how to drive in the rain.']]},
  {t:'Grandpa’s star', ic:'⭐', p:[['👴🌙', 'Every night Grandpa pointed at the sky. That one is ours, he said, and he never said why.'], ['👧🔭', 'Mia looked at it through her telescope. It looked like all the others.'], ['👧❓', 'So she asked: Grandpa, what makes it ours?'], ['👴💛', 'Grandpa smiled. You are the first one who asked, he said. It is ours because we look at it together.']], q:'What does Mia do the next night?', o:[['🔭', 'She looks again, with Grandpa', 'They sat on the roof with a blanket. And the star was a little brighter than before.'], ['✏️', 'She draws it', 'Mia drew the star, and Grandpa and herself under it. The picture hangs in the kitchen.']]}];
function story(){
  page('📖 Which story?', 'Which book would you like?', function(b){ var g = el('div'); g.className = 'grid3'; b.appendChild(g); TALES.forEach(function(s){ var c = el('div'), i = el('span', '', s.ic); c.className = 'tile'; i.className = 'big'; c.appendChild(i); c.appendChild(document.createTextNode(s.t)); c.onclick = function(){ tell(s, 0); }; g.appendChild(c); }); });
}
function tell(s, n){
  if(n < s.p.length) return page(s.t, s.p[n][1], function(b){ b.appendChild(el('div', 'font-size:84px;text-align:center;line-height:1.25;background:rgba(255,255,255,.08);border-radius:22px;margin:4px 0 8px;padding:12px', s.p[n][0])); var q = row(b); if(n) plBtn(q, '◀ Back', function(){ tell(s, n - 1); }, 'ghost'); plBtn(q, 'Next page ▶', function(){ Audio_.noise(.16, 2400, .7, .06, 'bandpass', 0, 900); tell(s, n + 1); }); });
  page(s.t, s.q, function(b){ var g = el('div'); g.className = 'grid3'; b.appendChild(g); s.o.forEach(function(o){ var c = el('div', 'font-size:18px'), i = el('span', '', o[0]); c.className = 'tile'; i.className = 'big'; c.appendChild(i); c.appendChild(document.createTextNode(o[1])); c.onclick = function(){ page(s.t, o[2], function(b2){ b2.appendChild(el('div', 'font-size:84px;text-align:center', s.ic + o[0])); plBtn(row(b2), 'The end 💛', function(){ win('story:' + s.ic, 'What a good story! And you made the ending.', story, ['story', '📖', 'I heard a story at the library']); }); }); }; g.appendChild(c); }); });
}
function books(){
  var A = easy() ? ['A', 'B', 'C', 'D', 'E', 'F'] : ['Apple', 'Bear', 'Castle', 'Dog', 'Elephant', 'Forest', 'Garden', 'Honey', 'Island', 'Jungle', 'Kite', 'Lion', 'Moon', 'Night'], s = easy() ? r(2) : 0, L = easy() ? A.slice(s, s + 4) : mix(A).slice(0, 5).sort();
  order('Put the books in order', easy() ? 'Which letter comes first in the alphabet? Tap the books in order.' : 'Tap the books in alphabet order. Look at the first letter.', L.map(function(x, i){ return [['📕', '📗', '📘', '📙', '📓'][i], x, '', 'Say the alphabet: which one comes before the others?']; }), function(){ win('books', 'All the books are home! Thank you.', books, ['books', '📚', 'I helped at the library']); });
}

/* ============================ ZOO ============================ */
function feed(){
  var A = [['🦁', 'lion', '🥩', 'Meat', 'Lions eat meat. They sleep up to 20 hours a day!'], ['🦒', 'giraffe', '🍃', 'Leaves', 'Giraffes eat leaves from the tops of the trees.'], ['🐒', 'monkey', '🍌', 'Fruit', 'Monkeys love fruit.'], ['🐼', 'panda', '🎋', 'Bamboo', 'Pandas eat bamboo almost all day long.'], ['🐧', 'penguin', '🐟', 'Fish', 'Penguins catch fish under water.'], ['🐰', 'rabbit', '🥕', 'Vegetables', 'Rabbits like greens most of all. A carrot is a treat.'], ['🐝', 'bee', '🌸', 'Flowers', 'Bees drink from flowers and make honey.']], S = mix(A).slice(0, easy() ? 3 : 5);
  quiz('Feed the animals', S.map(function(a){ return {pic:a[0], ask:'The ' + a[1] + ' is hungry! What does it eat?', o:[[a[2], a[3]]].concat(mix(A.filter(function(q){ return q !== a; })).slice(0, easy() ? 2 : 3).map(function(q){ return [q[2], q[3]]; })), ok:a[3], y:a[4], no:'No, thank you! It would like something else.', fx:function(){ window.Amb && Amb.lick(4); }}; }), function(){ win('feed', 'Every tummy is full! The animals say thank you.', feed, ['zoofeed', '🍌', 'I fed the animals at the zoo']); });
}
function habitat(){
  var H = [['❄️', 'Ice and snow'], ['🌴', 'Jungle'], ['🌊', 'Ocean'], ['🏜️', 'Desert']], A = [['🐧', 'penguin', 0], ['🐳', 'whale', 2], ['🐪', 'camel', 3], ['🐒', 'monkey', 1], ['🐙', 'octopus', 2], ['🦂', 'scorpion', 3], ['🐅', 'tiger', 1], ['🦈', 'shark', 2]], Y = ['It is cold there, and it has thick feathers.', 'So many trees to climb and hide in!', 'Salt water everywhere, exactly right.', 'Hot, dry and sandy. Perfect.'], S = mix(A).slice(0, easy() ? 3 : 5);
  quiz('Bring them home', S.map(function(a){ return {pic:a[0], ask:'This ' + a[1] + ' is lost. Where does it live?', o:easy() ? mix(H.filter(function(h){ return h !== H[a[2]]; })).slice(0, 2).concat([H[a[2]]]) : H, ok:H[a[2]][1], y:Y[a[2]]}; }), function(){ win('home', 'Everybody is home! Good work, ranger.', habitat, ['zoohome', '🏠', 'I helped lost animals find their home']); });
}

/* ============================ BAKERY ============================ */
function bake(){
  var e = easy(), cups = e ? 2 + r(3) : 1 + r(3), half = !e;
  function flour(){ var n = 0, need = half ? cups*2 : cups; page('1. The flour', half ? 'We need ' + cups + (cups === 1 ? ' cup' : ' cups') + ' of flour. This scoop is half a cup. How many scoops?' : 'We need ' + cups + ' scoops of flour. Count them!', function(b){
      stage(b, 640, 190, function(g, t){ g.fillStyle = '#fbe6c8'; g.fillRect(0, 0, 640, 190); g.fillStyle = '#c98a4b'; g.fillRect(0, 150, 640, 40); rr(g, 220, 70, 200, 90, 40, '#eef3f6'); g.fillStyle = '#fffaf0'; g.beginPath(); g.ellipse(320, 80, 88, 6 + n*7, 0, Math.PI, 0); g.fill(); g.fillRect(232, 78, 176, 10); txt(g, half ? n + ' × ½ cup' : '' + n, 520, 100, 28, '#7a4a1a'); em(g, '🥄', 130, 100 + Math.sin(t*3)*4, 60); });
      var q = row(b); plBtn(q, '🥄 One scoop', function(){ if(n >= 9) return; n++; Audio_.noise(.25, 1800, .6, .1, 'bandpass'); sayEn('' + n); }); plBtn(q, '✅ That is enough', function(){ if(n === need){ Audio_.good(); knead(); } else { Audio_.nope(); placeSay(n < need ? 'Not enough yet. ' + (half ? 'Two halves make one whole cup.' : 'We need ' + cups + '.') : 'Oh, too much! Let us start again.'); if(n > need) n = 0; } }); }); }
  function knead(){ var n = 0; page('2. Push the dough', 'Tap the dough to push and fold it, twelve times!', function(b){ var sq = 0; stage(b, 640, 210, function(g, t, dt){ sq *= Math.exp(-dt*7); g.fillStyle = '#fbe6c8'; g.fillRect(0, 0, 640, 210); g.fillStyle = '#c98a4b'; g.fillRect(0, 150, 640, 60); g.fillStyle = '#f0d4a4'; g.beginPath(); g.ellipse(320, 140 + sq*14, 90 + n*2 + sq*46, 52 + n - sq*26, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(292, 118 + sq*20, 26, 12, -.4, 0, 7); g.fill(); txt(g, n + '/12', 560, 60, 26, '#7a4a1a'); }, function(){ if(n >= 12) return; n++; sq = 1; Audio_.noise(.14, 380, .9, .2, 'lowpass'); if(n === 12){ Audio_.good(); setTimeout(oven, 700); } }); }); }
  function oven(){ var k = 0, st = 0; page('3. The oven', 'Watch the bread! Take it out when it is golden brown.', function(b){ stage(b, 640, 210, function(g, t, dt){ if(!st) k = Math.min(1.25, k + dt*(easy() ? .13 : .19)); g.fillStyle = '#e9d2b2'; g.fillRect(0, 0, 640, 210); rr(g, 170, 14, 300, 182, 14, '#5c6670'); rr(g, 194, 36, 252, 120, 10, '#2a1510'); g.fillStyle = 'rgba(255,140,40,' + (.3 + Math.sin(t*8)*.06) + ')'; g.fillRect(200, 136, 240, 16); var c = k < .5 ? [250 - k*30, 232 - k*50, 190 - k*110] : k < 1 ? [235 - (k - .5)*100, 207 - (k - .5)*160, 135 - (k - .5)*170] : [90, 60, 40]; g.fillStyle = 'rgb(' + c.map(Math.round).join() + ')'; g.beginPath(); g.ellipse(320, 130, 70 + k*10, 26 + k*16, 0, Math.PI, 0); g.fill(); g.fillRect(250 - k*10, 126, 140 + k*20, 12); rr(g, 500, 60, 116, 22, 11, '#fff'); rr(g, 500 + 116*.62, 60, 116*.2, 22, 4, '#e8a83a'); g.fillStyle = '#24506a'; g.fillRect(500 + 116*Math.min(1, k/1.25), 52, 4, 38); txt(g, '⏱️', 558, 46, 24); if(k > 1.05){ em(g, '💨', 320, 60 + Math.sin(t*4)*5, 40); } });
      plBtn(row(b), '🧤 Take it out!', function(){ if(st) return; st = 1; var f = k/1.25; if(f > .56 && f < .87){ setTimeout(function(){ win('bake', 'Golden and crunchy! That is perfect bread.', bake, ['bake', '🍞', 'I baked my own bread']); }, 500); } else { Audio_.nope(); placeSay(f <= .56 ? 'It is still white inside. A little longer!' : 'Oh, a bit too dark! We put in a new one.'); setTimeout(function(){ if(f > .56) k = 0; st = 0; }, 900); } }); }); }
  flour();
}
function shop(){
  var e = easy(), I = [['🥐', 'croissant', 2], ['🍪', 'cookie', 1], ['🧁', 'cupcake', 3], ['🍞', 'loaf of bread', 4], ['🥨', 'pretzel', 2]], n = 0;
  function next(){ if(n >= 3) return win('shop', 'The shop is empty! Everybody was hungry.', shop, ['bakeshop', '💰', 'I worked in the bakery']); var a = I[r(5)], k = 2 + r(e ? 4 : 3), sum = a[2]*k, bill = sum <= 5 && Math.random() < .5 ? 5 : sum <= 10 ? 10 : 20, got = 0;
    function plural(m){ return m === 1 ? a[1] : a[1] === 'loaf of bread' ? 'loaves of bread' : a[1] + 's'; }
    page('Customer ' + (n + 1) + ' of 3', 'I would like ' + k + ' ' + plural(k) + ', please.', function(b){ var s = el('div', 'font-size:44px;min-height:62px;text-align:center'); b.appendChild(s); var q = row(b); plBtn(q, a[0] + ' Put one in the bag', function(){ if(got >= 9) return; got++; s.textContent = new Array(got + 1).join(a[0]); Audio_.pop(); sayEn('' + got); }); plBtn(q, '🛍️ Here you are', function(){ if(got !== k){ Audio_.nope(); placeSay('I asked for ' + k + '. This is ' + got + '.'); got = 0; s.textContent = ''; return; } Audio_.good(); if(e){ n++; placeSay('Thank you!'); setTimeout(next, 1200); return; }
        quiz('The money', [{pic:a[0] + ' = ' + a[2] + ' 💰', ask:k + ' ' + plural(k) + ' cost ' + a[2] + ' coins each. How much is that?', o:[['', sum + ' coins'], ['', (sum + a[2]) + ' coins'], ['', (sum + 1) + ' coins']], ok:sum + ' coins', y:'Yes, ' + k + ' times ' + a[2] + ' is ' + sum + '.'}].concat(bill > sum ? [{pic:'💵', ask:'The customer gives you ' + bill + ' coins. How much do you give back?', o:[['', (bill - sum) + ' back'], ['', (bill - sum + 1) + ' back'], ['', (bill - sum + 2) + ' back']], ok:(bill - sum) + ' back', y:'Right! ' + bill + ' minus ' + sum + ' is ' + (bill - sum) + '.'}] : []), function(){ n++; next(); }); }); }); }
  next();
}

/* ============================ THE RACES ============================ */
/* left, right, left, right. The other two are fast, but not too fast */
function race(kind){
  var swim = kind === 'swim', e = easy(), me = 0, v = 0, foot = -1, st = 0, cnt = 3.2, O = [{x:0, s:e ? .062 : .083}, {x:0, s:e ? .052 : .074}], said = 4, place = 0, tm = 0;
  page(swim ? 'Swimming race' : 'Running race', 'Tap left, then right, then left, then right! Do not tap the same side two times.', function(b){
    function tap(s){ if(st !== 1) return; if(s === foot){ v *= .7; return; } foot = s; v = Math.min(.17, v + (e ? .034 : .027)); if(swim) Audio_.noise(.16, 900, .7, .1, 'lowpass'); else window.Amb && Amb.foot(); }
    stage(b, 640, 270, function(g, t, dt){
      if(!st){ cnt -= dt; var c = Math.ceil(cnt); if(c !== said && c > 0 && c < 4){ said = c; Audio_.tone(440, .2, 'square', .06); } if(cnt <= 0){ st = 1; Audio_.tone(880, .5, 'square', .08); } } else if(st === 1){ tm += dt; v *= Math.exp(-dt*1.35); me += v*dt; O.forEach(function(o, i){ o.x += o.s*(1 + Math.sin(t*1.3 + i*2)*.18)*dt; }); if(me >= 1){ st = 2; place = 1 + O.filter(function(o){ return o.x >= 1; }).length; setTimeout(end, 900); Audio_.great(); } }
      g.fillStyle = swim ? '#8fdcf2' : '#c9573a'; g.fillRect(0, 0, 640, 270); for(var i=0; i<=3; i++){ g.fillStyle = '#fff'; if(swim) for(var k=0; k<22; k++){ g.fillStyle = k % 2 ? '#e8334a' : '#fff'; g.fillRect(k*30, 8 + i*68, 24, 5); } else g.fillRect(0, 8 + i*68, 640, 4); } if(swim){ g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2; for(i=0; i<16; i++){ g.beginPath(); g.arc((i*97) % 640, 30 + (i*53) % 190 + Math.sin(t*2 + i)*3, 10, .4, 2.7); g.stroke(); } } for(i=0; i<9; i++){ g.fillStyle = i % 2 ? '#111' : '#fff'; g.fillRect(588, 13 + i*22, 12, 22); }
      [{x:O[0].x, f:{kid:1, skin:'#f0cfb4', hair:'#b5532b', style:'curly', shirt:'#4caf6a', plain:1}}, {x:me, f:Object.assign({plain:1}, Life.me(), {hat:'', beanie:0}), me:1}, {x:O[1].x, f:{kid:1, skin:'#8d5a3b', hair:'#1a1a22', style:'short', shirt:'#ffb02e', plain:1}}].forEach(function(q, i){ var x = 36 + Math.min(1.03, q.x)*550, y = 64 + i*68, go = st === 1; g.save(); if(swim){ g.beginPath(); g.rect(0, y - 58, 640, 46); g.clip(); y += 10 + Math.sin(t*6 + i)*2; } if(Life.person) Life.person(g, x, y, 1.3, q.f, {ph:t + i, mv:go, dir:1, h:swim ? 0 : go ? Math.abs(Math.sin(t*9 + i))*5 : 0, wave:swim && go}); g.restore(); if(swim && go) em(g, '💦', x - 24, y - 24, 18); if(q.me) txt(g, '▼', x, y - 52, 16, '#ffd479'); });
      if(!st) txt(g, cnt > 0 ? '' + Math.ceil(cnt) : '', 320, 160, 92, '#ffffff'); if(st) txt(g, tm.toFixed(1) + ' s', 60, 258, 20); if(st === 1) txt(g, foot === 0 ? 'RIGHT ▶' : '◀ LEFT', 320, 258, 22, '#ffd479');
    }, function(x){ tap(x < 320 ? 0 : 1); });
    if(!low()){ var q = row(b), css = 'min-width:150px;font-size:24px;padding:16px 20px;touch-action:manipulation'; [['◀ Left', 0], ['Right ▶', 1]].forEach(function(z){ var x = plBtn(q, z[0], function(){}, 'gold'); x.style.cssText += ';' + css; x.addEventListener('pointerdown', function(ev){ ev.preventDefault(); tap(z[1]); }); }); }
    function end(){ if(overlay !== 'lPlace') return; var d = data(), k = kind + '100', best = !d[k] || tm < d[k]; if(best) d[k] = +tm.toFixed(1); win(kind, (place === 1 ? 'You won the race!' : 'What a race!') + ' Your time is ' + tm.toFixed(1) + ' seconds.' + (best ? ' That is your best time!' : ' Your best time is ' + d[k] + '.'), function(){ race(kind); }, [kind + 'race', swim ? '🏊' : '🏃', swim ? 'I swam in a race' : 'I ran a race in the stadium']); }
  });
}
function rings(){
  var e = easy(), by = e ? 1 : [2, 3, 5, 10][r(4)], N = e ? 5 : 7, R = [], next = 1, over = 0, bub = [], i; for(i=0; i<N; i++) R.push({n:(i + 1)*by, x:0, y:0}); mix(R).forEach(function(o, k){ o.x = 70 + (k % 4)*165 + r(40) - 20; o.y = 110 + Math.floor(k/4)*88 + r(24); });
  page('Dive for rings', e ? 'Get the rings in order: one, two, three!' : 'Get the rings in order. Count by ' + by + 's!', function(b){ var me = {x:320, y:40, tx:320, ty:40}; stage(b, 640, 270, function(g, t, dt){ g.fillStyle = '#3fb4d8'; g.fillRect(0, 0, 640, 270); g.fillStyle = 'rgba(255,255,255,.14)'; for(var i=0; i<9; i++) for(var k=0; k<4; k++) g.fillRect(i*74 + 3, 14 + k*66, 68, 60); g.fillStyle = '#d8f6ff'; g.fillRect(0, 0, 640, 12); me.x += (me.tx - me.x)*Math.min(1, dt*5); me.y += (me.ty - me.y)*Math.min(1, dt*5);
      R.forEach(function(o){ if(o.got) return; g.strokeStyle = ['#ff5a7a', '#ffd23f', '#6ee6a0', '#b58cff'][o.n/by % 4]; g.lineWidth = 9; g.beginPath(); g.ellipse(o.x, o.y, 27, 23 + Math.sin(t*2 + o.x)*2, 0, 0, 7); g.stroke(); txt(g, o.n, o.x, o.y + 8, 22); }); if(Math.random() < dt*6) bub.push({x:me.x, y:me.y}); bub.forEach(function(q){ q.y -= dt*70; g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(q.x, q.y, 4, 0, 7); g.fill(); }); bub = bub.filter(function(q){ return q.y > 8; }); em(g, '🏊', me.x, me.y, 46); }, function(x, y){ var h = null; R.forEach(function(o){ if(!o.got && Math.hypot(o.x - x, o.y - y) < 40) h = o; }); if(!h || over) return; me.tx = h.x; me.ty = h.y - 14; if(h.n === next*by){ h.got = 1; next++; Audio_.tone(500 + next*70, .3, 'sine', .12); sayEn('' + h.n); if(next > N){ over = 1; setTimeout(function(){ if(overlay === 'lPlace') win('rings', 'All the rings! You can hold your breath very well.', rings, ['rings', '💍', 'I dived for rings in the pool']); }, 1000); } } else { Audio_.nope(); placeSay('Look for ' + next*by + ' first.'); } }); });
}

/* ============================ PENALTY KICKS ============================ */
function kicks(){
  page('Penalty kicks', 'Tap in the goal where you want to shoot. Look where the goalkeeper is!', function(b){
    var K = {x:320, d:1}, ball = null, n = 0, goals = 0, wait = 0, note = '', sp = easy() ? 95 : 190;
    stage(b, 640, 300, function(g, t, dt){ g.fillStyle = '#7fb8e8'; g.fillRect(0, 0, 640, 60); for(var i=0; i<60; i++){ g.fillStyle = ['#ff6f9c', '#ffd479', '#57e0f0', '#9d8cff', '#6ee6a0'][i % 5]; g.beginPath(); g.arc(12 + (i % 30)*21.5, 20 + Math.floor(i/30)*22 - (note === 'GOAL!' ? Math.abs(Math.sin(t*9 + i))*8 : 0), 8, 0, 7); g.fill(); } for(i=0; i<6; i++){ g.fillStyle = i % 2 ? '#4fae4f' : '#58ba58'; g.fillRect(0, 60 + i*40, 640, 40); }
      g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1; for(i=0; i<=20; i++){ g.beginPath(); g.moveTo(140 + i*18, 72); g.lineTo(140 + i*18, 180); g.stroke(); } for(i=0; i<6; i++){ g.beginPath(); g.moveTo(140, 74 + i*21); g.lineTo(500, 74 + i*21); g.stroke(); } g.strokeStyle = '#fff'; g.lineWidth = 7; g.beginPath(); g.moveTo(140, 182); g.lineTo(140, 70); g.lineTo(500, 70); g.lineTo(500, 182); g.stroke();
      if(!ball || !ball.save){ K.x += K.d*sp*dt; if(K.x > 440){ K.x = 440; K.d = -1; } if(K.x < 200){ K.x = 200; K.d = 1; } } Life.person && Life.person(g, K.x, 184, 1.75, {skin:'#c68a5e', hair:'#1a1a22', style:'short', shirt:'#ffd23f', plain:1}, {ph:t, mv:1, dir:K.d, wave:1, h:ball && ball.save ? 16 : 0});
      if(ball){ ball.t += dt*1.7; var k = Math.min(1, ball.t), bx = 320 + (ball.x - 320)*k, by = 270 + (ball.y - 270)*k - Math.sin(k*Math.PI)*26; em(g, '⚽', bx, by, 40 - k*16); if(k >= 1 && !ball.done){ ball.done = 1; n++; ball.save = Math.abs(K.x - ball.x) < 36; if(ball.save){ note = 'Saved!'; Audio_.thud(); } else { note = 'GOAL!'; goals++; Audio_.great(); Audio_.noise(1.4, 1100, .5, .12, 'bandpass'); } wait = 1.5; } } else em(g, '⚽', 320, 270, 40);
      if(wait > 0 && (wait -= dt) <= 0){ ball = null; note = ''; if(n >= 5) return win('kick', (goals > 2 ? 'What a player!' : 'Good try!') + ' You made ' + goals + ' of 5 goals.' + (easy() ? '' : ' That is ' + goals*20 + ' percent.'), kicks, ['kicks', '⚽', 'I kicked penalties in the stadium']); } if(note) txt(g, note, 320, 140, 48, '#ffd479'); rr(g, 12, 256, 150, 34, 12, 'rgba(0,0,0,.4)'); txt(g, '⚽ ' + goals + '   ' + Math.min(5, n + 1) + '/5', 87, 279, 17); }, function(x, y){ if(ball || wait > 0) return; ball = {x:clamp(x, 160, 480), y:clamp(y, 90, 172), t:0}; Audio_.noise(.09, 420, 1, .35, 'lowpass'); });
  });
}

/* ============================ NEW HOMES ============================ */
function movein(){
  var R = [['🛏️', 'Bedroom'], ['🍳', 'Kitchen'], ['🛁', 'Bathroom'], ['🛋️', 'Living room']], T = [['🧸', 'teddy bear', 0], ['⏰', 'alarm clock', 0], ['🍽️', 'plate', 1], ['🥄', 'spoon', 1], ['🚽', 'toilet', 2], ['🚿', 'shower', 2], ['📺', 'television', 3], ['🎹', 'piano', 3]], S = mix(T).slice(0, easy() ? 4 : 6);
  quiz('Help them move in', S.map(function(q){ return {pic:q[0], ask:'Where do we put the ' + q[1] + '?', o:easy() ? mix(R.filter(function(x){ return x !== R[q[2]]; })).slice(0, 2).concat([R[q[2]]]) : R, ok:R[q[2]][1], y:'', no:'Hmm, that would be funny! Another room?', fx:function(){ Audio_.thud(); }}; }), function(){ win('move', 'The house is ready! The new family bakes you a cake.', movein, ['movein', '🛋️', 'I helped a new family move in']); });
}
function memory(){
  var n = easy() ? 4 : 8, L = mix(['🐱', '🚗', '🌻', '🍓', '⚽', '🎹', '🐳', '⭐', '🦋', '🍕']).slice(0, n), C = mix(L.concat(L)), up = [], got = 0, turns = 0;
  page('Memory game', 'Turn over two cards. Find the same two!', function(b){ var g = el('div', 'display:flex;flex-wrap:wrap;justify-content:center;max-width:460px;margin:0 auto'); b.appendChild(g); C.forEach(function(e){ var c = el('button', 'width:96px;height:' + (n > 4 ? 72 : 96) + 'px;margin:6px;border-radius:16px;border:3px solid #fff7e0;background:#2f7d9c;font-size:42px;line-height:1;cursor:pointer;padding:0', ''); c.type = 'button'; c.setAttribute('aria-label', 'card'); c.onclick = function(){ if(c.up || up.length > 1) return; c.up = 1; c.textContent = e; c.style.background = '#fff7e0'; Audio_.pop(); up.push({c:c, e:e}); if(up.length < 2) return; turns++; if(up[0].e === up[1].e){ got++; up.forEach(function(q){ q.c.style.borderColor = '#6ee6a0'; }); up = []; Audio_.good(); if(got === n) setTimeout(function(){ if(overlay === 'lPlace') win('mem', 'You found them all! It took you ' + turns + ' turns.', memory, ['memgame', '🃏', 'I played a memory game with the neighbors']); }, 900); } else setTimeout(function(){ up.forEach(function(q){ q.c.up = 0; q.c.textContent = ''; q.c.style.background = '#2f7d9c'; }); up = []; }, 1000); }; g.appendChild(c); }); });
}

/* ============================ GARDEN ============================ */
/* one step every day. After four days it is ready. A plant never dies: it waits */
var SEED = [['🌻', 'Sunflower', 8], ['🍓', 'Strawberries', 10], ['🥕', 'Carrots', 9], ['🎃', 'Pumpkin', 12], ['🌷', 'Tulips', 8]];
function plant(){
  var d = data(), p = d.plant; if(!p) return page('My garden bed', 'Your bed is empty. What do you want to grow?', function(b){ var g = el('div'); g.className = 'grid3'; b.appendChild(g); SEED.forEach(function(s, i){ var c = el('div'), e = el('span', '', s[0]); c.className = 'tile'; e.className = 'big'; c.appendChild(e); c.appendChild(document.createTextNode(s[1])); c.onclick = function(){ d.plant = {k:i, n:0, d:''}; persist(); Audio_.crunch(); plant(); }; g.appendChild(c); }); });
  var s = SEED[p.k] || SEED[0], ripe = p.n >= 4, wet = p.d === today(), drops = 0;
  page('My garden bed', ripe ? 'Look! It is ready. You took such good care of it.' : wet ? 'You watered it today. Now the sun does the work. Come back tomorrow, and it will be bigger!' : p.n ? 'It has grown! Give it some water again.' : 'The seed is in the ground. Now it needs water.', function(b){
    stage(b, 640, 220, function(g, t, dt){ g.fillStyle = dark() ? '#33456e' : '#bfe6f7'; g.fillRect(0, 0, 640, 160); em(g, dark() ? '🌙' : '☀️', 560, 44, 52); g.fillStyle = '#7cc35a'; g.fillRect(0, 150, 640, 70); rr(g, 170, 150, 300, 48, 16, wet || drops > 0 ? '#5a3a22' : '#7a5232'); for(var i=0; i<3; i++){ var x = 230 + i*90, h = [6, 26, 52, 76, 84][Math.min(4, p.n)], sw = Math.sin(t*1.6 + i)*2; if(!p.n){ g.fillStyle = '#d9b98a'; g.beginPath(); g.ellipse(x, 164, 7, 5, 0, 0, 7); g.fill(); continue; } g.strokeStyle = '#3f8a3a'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, 162); g.quadraticCurveTo(x + sw, 162 - h*.5, x + sw*2, 162 - h); g.stroke(); g.fillStyle = '#4fae4f'; for(var k=1; k<=Math.min(3, p.n); k++){ g.beginPath(); g.ellipse(x + (k % 2 ? 13 : -13), 162 - h*k/4, 13, 6, k % 2 ? -.4 : .4, 0, 7); g.fill(); } if(p.n >= 3) em(g, ripe ? s[0] : '🌱', x + sw*2, 162 - h - 8, ripe ? 50 : 26); } if(drops > 0){ drops -= dt; em(g, '🚿', 320 + Math.sin(t*2)*90, 40, 50); g.fillStyle = '#4fb8ec'; for(i=0; i<24; i++){ g.beginPath(); g.arc(200 + (i*41) % 240, 60 + ((t*170 + i*37) % 96), 3.5, 0, 7); g.fill(); } } });
    var q = row(b); if(ripe) plBtn(q, s[0] + ' Pick them', function(){ d.plant = null; Life.biz().coins += s[2]; Life.remember('garden', s[0], 'I grew ' + s[1].toLowerCase() + ' in my own garden bed'); win('pick', 'What a harvest! You sold them for ' + s[2] + ' coins, too.', plant); }); else if(!wet) plBtn(q, '💧 Water it', function(){ if(drops > 0) return; drops = 2.4; Audio_.noise(2.2, 2400, .5, .08, 'bandpass'); p.d = today(); p.n++; persist(); setTimeout(function(){ if(overlay === 'lPlace') plant(); }, 2500); }); plBtn(q, '🔔 Front desk', function(){ open(id); }, 'ghost'); });
}
function butterflies(){
  var e = easy(), n = (e ? 3 : 7) + r(e ? 4 : 7), B = [], i, bees = e ? 0 : 2 + r(4); for(i=0; i<n + bees; i++) B.push({x:60 + r(520), y:40 + r(130), p:r(7), k:i < n ? '🦋' : '🐝'}); 
  quiz('In the garden', [{ask:'How many butterflies do you see?' + (e ? '' : ' Do not count the bees!'), draw:function(g, t){ g.fillStyle = '#bfe6f7'; g.fillRect(0, 0, 640, 140); g.fillStyle = '#7cc35a'; g.fillRect(0, 130, 640, 70); for(var i=0; i<12; i++) em(g, ['🌷', '🌻', '🌼'][i % 3], 30 + i*53, 168, 34); B.forEach(function(q){ em(g, q.k, q.x + Math.sin(t*.9 + q.p)*26, q.y + Math.sin(t*1.7 + q.p*2)*14, 32); }); }, o:[['', '' + n], ['', '' + (n + 1)], ['', '' + (n - 1)]], ok:'' + n, y:'Yes, ' + n + '! They carry pollen from flower to flower.'}, {pic:'🐛', ask:'What does a caterpillar turn into?', o:[['🦋', 'A butterfly'], ['🐝', 'A bee'], ['🐦', 'A bird']], ok:'A butterfly', y:'Yes! It sleeps in a chrysalis first.'}], function(){ win('fly', 'Good eyes! The garden is full of life.', butterflies, ['butterfly', '🦋', 'I counted butterflies in the garden']); });
}

window.Desk = {has:has, open:open, W:W, _:function(){ return {TALES:TALES, SEED:SEED, data:data, kind:id}; }};
})();
