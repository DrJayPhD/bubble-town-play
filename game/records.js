/* ============================================================
   Bubble Town: the record store.

     SHELF     four albums. Tap a cover to see the songs
     RECORD    a turntable: the arm swings over, the needle drops,
               and there is a little crackle under the music
     CD        a player with a window in the lid
   The songs are 90 second clips in music/, played by the page
   itself: no login, no ads, nothing sent to a music service.
   Favorites are saved in save.town.life.records.
   Plain Safari 12 JavaScript.
   ============================================================ */
(function(){
"use strict";
if(window.Disc) return;
var VINNIE = {name:'Vinnie', skin:'#e8b896', hair:'#6b4423', style:'short', shirt:'#c8553d', mustache:'#6b4423', glasses:1};
var ALB = [
  {id:'law',   n:'The Whole Law in Song', c:'#1d2f4a', s:['The Way to Live', 'Walk in Freedom', 'Always Good to Me', 'Sweeter Than Honey', 'Lamp for My Feet', 'I Choose the Good Road'], say:'This whole album comes from Psalm 119, the longest psalm of all.'},
  {id:'gates', n:'Open Gates', c:'#b8691f', s:['Open Gates of Gratitude', 'Majesty in My Song', 'Come and See', 'Harvest Home', 'Ashes Lifted', 'Every Breath Praises You'], say:'These are songs for saying thank you.'},
  {id:'king',  n:'King of Glory', c:'#7a4a1f', s:['Forever Kissed Me!', 'King of Glory, Lift the Gates', 'Sunrise over All', 'Rivers Clap Their Hands', 'Under His Wings', 'Where My Help Comes From'], say:'This one is for Christmas. The first song is about Mary and her baby.'},
  {id:'shep',  n:'You Are with Me', c:'#4f7a52', s:['The Lord Is My Shepherd', 'Shepherd of the Still Waters', 'Still Waters, Green Pastures', 'Still Waters, Quiet Soul'], say:'Four quiet songs from Psalm 23. They are good for resting.'}
];
var API = window.Disc = {on:false}, R = null, M = null, au = null, noise = null, pics = {}, mode = 'rec';
function el(id){ return document.getElementById(id); }
function lf(){ var L = Life.saved(); if(!L.records) L.records = {hi:0, fav:[]}; return L.records; }
function keep(){ try{ persist(); }catch(e){} }
function album(id){ return ALB.filter(function(a){ return a.id === id; })[0]; }
function key(){ return M ? M.a.id + (M.i + 1) : ''; }
function pic(a){ if(!pics[a.id]){ pics[a.id] = new Image(); pics[a.id].onerror = function(){ setTimeout(function(){ delete pics[a.id]; }, 3000); }; pics[a.id].src = 'music/' + a.id + '.jpg'; } var p = pics[a.id]; return p.complete && p.naturalWidth ? p : null; }

/* ============================ PLAYING ============================ */
function player(){
  if(au) return au; au = document.createElement('audio'); au.preload = 'auto'; au.setAttribute('playsinline', '');
  au.addEventListener('ended', function(){ if(M) next(); });
  au.addEventListener('error', function(){ if(!M || !au.getAttribute('src')) return; toast('🎵 This song could not load. Is the internet on?'); stop(); });
  return au;
}
/* every start comes from a button, so the iPad lets the sound play. The needle needs a moment, so the
   player is woken up now and really begins when the arm is there. at: seconds, to join a sister's song */
function start(a, i, at){
  var p = player(), old = M; if(typeof radioOn !== 'undefined' && radioOn >= 0) radioOn = -1; try{ Music.stop(); }catch(e){} try{ speechSynthesis.cancel(); }catch(e){}
  M = {a:a, i:i, st:'load', t:0, spin:old ? old.spin : 0, arm:old && mode === 'rec' ? .25 : 0, at:at || 0, born:Date.now()};
  p.src = 'music/' + a.id + (i + 1) + '.m4a'; wake(p.play()); p.pause(); crackle(false);
  if(mode === 'cd'){ Audio_.tone(1175, .08, 'square', .03); Audio_.sweep(120, 520, .9, 'triangle', .03, .15); } else Audio_.sweep(70, 110, .8, 'triangle', .05);
  R.sayT = 0; Life.remember('records', '🎵', 'I listened to music at the record store');
}
function wake(q){ if(q && q.catch) q.catch(function(){}); }
function go(){
  var m = M, q; if(!m) return; m.st = 'play'; m.arm = 1; if(m.at) join(m);
  if(mode === 'rec'){ Audio_.noise(.09, 900, .8, .12, 'bandpass'); crackle(true); }
  q = au.play(); if(q && q.catch) q.catch(function(e){ if(M === m && e && e.name === 'NotAllowedError'){ m.st = 'pause'; crackle(false); toast('Tap ▶ Play to hear the music'); } });
}
/* catch up with a sister's song: the file has to know its own length before it can skip ahead */
function join(m){
  var go = function(){ au.removeEventListener('loadedmetadata', go); if(M !== m || !m.at) return; var late = m.at + (Date.now() - m.born)/1000; m.at = 0; try{ if(late < 86) au.currentTime = late; }catch(e){} };
  if(au.readyState >= 1) go(); else au.addEventListener('loadedmetadata', go);
}
function toggle(){ if(!M) return; if(M.st === 'play'){ M.st = 'pause'; au.pause(); crackle(false); } else if(M.st === 'pause'){ M.st = 'play'; wake(au.play()); crackle(mode === 'rec'); } }
function next(){ if(M) start(M.a, (M.i + 1) % M.a.s.length); }
function stop(){ M = null; crackle(false); if(au){ au.pause(); au.removeAttribute('src'); try{ au.load(); }catch(e){} } }
/* dust in the groove: a soft hiss with small pops, made once and looped */
function crackle(on){
  if(noise){ try{ noise.stop(); }catch(e){} noise = null; } if(!on) return; Audio_.init(); var c = Audio_.ac; if(!c) return;
  if(!crackle.b){ var n = c.sampleRate*4, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0), i, k, p; for(i=0; i<n; i++) d[i] = (Math.random()*2 - 1)*.05; for(k=0; k<46; k++){ p = Math.floor(Math.random()*(n - 400)); var v = .15 + Math.random()*.6; for(i=0; i<90; i++) d[p + i] += (Math.random()*2 - 1)*v*Math.exp(-i/16); } crackle.b = b; }
  noise = c.createBufferSource(); noise.buffer = crackle.b; noise.loop = true; var g = c.createGain(); g.gain.value = .045; noise.connect(g); g.connect(c.destination); noise.start();
}
function swap(m){
  if(mode === m) return; mode = m; crackle(false); if(M && M.st === 'play'){ if(m === 'rec'){ Audio_.noise(.09, 900, .8, .12, 'bandpass'); crackle(true); } else Audio_.tone(1175, .08, 'square', .03); }
}
document.addEventListener('visibilitychange', function(){ if(document.hidden && M && M.st === 'play') toggle(); });

/* ============================ THE STORE ============================ */
function open(){
  if(!dv2) return; dv2.v = 0; dv2.goal = dv2.auto = null; openLayer(null); ALB.forEach(pic); API.on = true; R = {x:.3, gx:.3, dir:1, ph:0, then:null, say:'', sayT:0}; showPads(false);
  if(typeof radioOn !== 'undefined' && radioOn >= 0){ radioOn = -1; Music.stop(); } Audio_.tone(988, .16, 'sine', .08); Audio_.tone(1319, .3, 'sine', .08, .13); bar();
  var d = lf(); talk(d.hi ? 'Welcome back! What do you want to hear today?' : 'Welcome to the record store! I am Vinnie. Tap an album cover to see the songs. You can play them on the record player or the CD player.'); if(!d.hi){ d.hi = 1; keep(); }
}
function close(){ if(!API.on) return; API.on = false; stop(); R = null; try{ speechSynthesis.cancel(); }catch(e){} if(window.Town3D && Town3D.reset) Town3D.reset(); el('boatBar').dataset.key = ''; if(dv2 && scene === 'drive'){ showPads(true); if(Life.pads) Life.pads(); driveBar(); } }
function talk(t){ if(!R) return; R.say = t; R.sayT = 8; sayEn(t, VINNIE); }
function here(){ return API.on ? {k:M && M.st !== 'load' ? key() : '', t:M && au ? Math.round(au.currentTime) : 0, p:M && M.st === 'play' ? 1 : 0} : 0; }
function sister(){ if(Net.st !== 'on') return null; return peerList().filter(function(q){ return q.s.rs && q.s.rs.p && q.s.rs.k !== key() && find(q.s.rs.k); })[0] || null; }
function find(k){ var m = /^([a-z]+)(\d)$/.exec(String(k)), a = m && album(m[1]); return a && a.s[m[2] - 1] ? {a:a, i:m[2] - 1} : null; }
function bar(){
  var b = el('boatBar'), W = [['x', '🚪 Back to town']], F = lf().fav, s = sister(), k = key();
  if(M){ W.push(['tog', M.st === 'pause' ? '▶ Play' : '⏸ Pause'], ['next', '⏭ Next song'], ['fav', F.indexOf(k) >= 0 ? '❤️ My favorite' : '♡ I love this song']); }
  W.push(['swap', mode === 'rec' ? '💿 Use the CD player' : '🎵 Use the record player']); if(F.length) W.push(['favs', '❤️ My songs (' + F.length + ')']); if(s) W.unshift(['with', '🎧 Listen with ' + s.s.nm]);
  W.push(['grown', '👪 Grown-ups']);
  var q = 'disc' + W.join(); if(b.dataset.key === q && !b.hidden) return; b.dataset.key = q; b.hidden = false; b.innerHTML = '';
  W.forEach(function(w){ var c = document.createElement('button'); c.type = 'button'; c.className = 'chip'; c.textContent = w[1]; c.onclick = function(e){ e.stopPropagation(); act(w[0]); }; b.appendChild(c); });
}
/* the way to the full songs, for a grown-up: a sum first, then a plain link that opens Spotify outside the game.
   Spotify's rules do not allow its player inside a game or a service made for children, so it is only a link */
function grown(){
  var a = 12 + Math.floor(Math.random()*7), b = 6 + Math.floor(Math.random()*4), i;
  placeShow('👪 For grown-ups', 'Hear the full songs', null, 'Ask a grown-up to help with this one.', function(box){
    var p = document.createElement('p'); p.className = 'note'; p.textContent = 'Grown-up: what is ' + a + ' × ' + b + '?'; box.appendChild(p);
    i = document.createElement('input'); i.className = 'namein'; i.inputMode = 'numeric'; i.maxLength = 4; i.autocomplete = 'off'; i.setAttribute('aria-label', a + ' times ' + b); i.style.cssText = 'width:140px;font-size:22px;text-align:center;margin:6px 8px 0 0'; box.appendChild(i);
    plBtn(box, 'OK', function(){
      if(+i.value !== a*b){ Audio_.nope(); i.value = ''; return; }
      box.innerHTML = ''; var q = document.createElement('p'); q.className = 'note'; q.textContent = 'The store plays the first part of each song. You can hear Dr. Jay’s music in full on Spotify. This link leaves the game.'; box.appendChild(q);
      var l = document.createElement('a'); l.className = 'btn gold sm'; l.href = 'https://drjay.phd/spotify'; l.target = '_blank'; l.rel = 'noopener noreferrer'; l.textContent = '🎵 Open Spotify'; l.style.cssText = 'display:inline-block;text-decoration:none;margin-top:8px'; l.onclick = function(){ if(M && M.st !== 'pause') toggle(); }; box.appendChild(l);
    });
  });
}
function act(id){
  if(!R) return; Audio_.blip(700); var F = lf().fav, i, s;
  if(id === 'x') close(); else if(id === 'tog') toggle(); else if(id === 'next') next(); else if(id === 'swap') swap(mode === 'rec' ? 'cd' : 'rec'); else if(id === 'favs') favs(); else if(id === 'grown') grown();
  else if(id === 'fav' && M){ i = F.indexOf(key()); if(i >= 0) F.splice(i, 1); else { F.push(key()); toast('❤️ ' + M.a.s[M.i] + ' is one of your songs now'); } keep(); }
  else if(id === 'with'){ s = sister(); if(s){ var f = find(s.s.rs.k); start(f.a, f.i, s.s.rs.t + .3); } }
}
/* ============================ PANELS ============================ */
function songs(b, L){
  var row = document.createElement('div'); row.style.margin = '0 0 10px'; b.appendChild(row); var bs = [['rec', '🎵 Record player'], ['cd', '💿 CD player']].map(function(m){ return plBtn(row, m[1], function(){ Audio_.blip(700); swap(m[0]); paint(); }, 'ghost'); });
  function paint(){ bs.forEach(function(x, i){ x.className = 'btn ' + ((i ? 'cd' : 'rec') === mode ? 'gold' : 'ghost') + ' sm'; }); } paint();
  var g = document.createElement('div'); g.className = 'grid3'; b.appendChild(g);
  L.forEach(function(q){ var t = document.createElement('div'), k = q.a.id + (q.i + 1); t.className = 'tile' + (key() === k ? ' sel' : ''); var n = document.createElement('span'); n.className = 'big'; n.textContent = key() === k ? '🎶' : lf().fav.indexOf(k) >= 0 ? '❤️' : '▶'; t.appendChild(n); t.appendChild(document.createTextNode(q.a.s[q.i])); t.onclick = function(){ placeLeave(); start(q.a, q.i); }; g.appendChild(t); });
}
function sleeve(a){
  placeShow('🎶 Record store', a.n, null, a.say + ' Tap a song to play it.', function(b){
    var i = document.createElement('img'); i.src = 'music/' + a.id + '.jpg'; i.alt = a.n + ', by Dr. Jay'; i.style.cssText = 'width:150px;height:150px;border-radius:8px;box-shadow:0 6px 18px rgba(0,0,0,.4);display:block;margin:0 0 4px'; b.appendChild(i);
    var c = document.createElement('p'); c.className = 'note'; c.textContent = 'Music by Dr. Jay'; b.appendChild(c); songs(b, a.s.map(function(s, k){ return {a:a, i:k}; }));
  }, VINNIE);
}
function favs(){ placeShow('🎶 Record store', 'My songs', null, 'These are the songs you love.', function(b){ songs(b, lf().fav.map(find).filter(Boolean)); }, VINNIE); }

/* ============================ DRAWING ============================ */
function lay(){
  var land = VW > VH*1.1, top = Math.max(land ? 158 : 206, VH*.16), fl = VH*(land ? .76 : .74), h = fl - top, cs = Math.min(VW*.92/4 - 12, h*.4), gap = (VW - cs*4)/5 > 40 ? Math.min((VW - cs*4)/5, cs*.35) : (VW - cs*4)/5, x0 = (VW - cs*4 - gap*3)/2;
  var y1 = top + cs + Math.min(26, h*.07), ph = fl - y1 - 16, pw = Math.min(VW*.44, ph*1.7);
  return {land:land, top:top, fl:fl, cs:cs, cov:ALB.map(function(a, i){ return [x0 + i*(cs + gap), top, cs, cs]; }), y1:y1, rec:[VW*.5 - pw - VW*.02, fl - 14 - Math.min(ph, pw*.66), pw, Math.min(ph, pw*.66)], cd:[VW*.5 + VW*.02, fl - 14 - Math.min(ph, pw*.66), pw, Math.min(ph, pw*.66)]};
}
function E(g, x, y, rx, ry, c){ g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), 0, 0, 7); g.fill(); }
function label(g, a, r){ var p = a && pic(a); g.fillStyle = a ? a.c : '#c8553d'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); if(p){ g.save(); g.clip(); g.drawImage(p, -r, -r, r*2, r*2); g.restore(); } g.fillStyle = '#efe6d2'; g.beginPath(); g.arc(0, 0, r*.1, 0, 7); g.fill(); }
/* the turntable, seen a little from above */
function turntable(g, b, t){
  var on = M && mode === 'rec', x = b[0], y = b[1], w = b[2], h = b[3], cx = x + w*.39, cy = y + h*.45, r = Math.min(w*.335, h*.62), q = .62, i;
  g.fillStyle = 'rgba(0,0,0,.25)'; roundRect(g, x + 5, y + 8, w, h, h*.09); g.fill(); g.fillStyle = '#7b4524'; roundRect(g, x, y, w, h, h*.09); g.fill(); g.fillStyle = '#a4633a'; roundRect(g, x + w*.02, y + h*.03, w*.96, h*.8, h*.07); g.fill();
  g.strokeStyle = 'rgba(80,38,14,.35)'; g.lineWidth = 1.5; for(i=1; i<6; i++){ g.beginPath(); g.moveTo(x + w*.04, y + h*(.03 + i*.13)); g.bezierCurveTo(x + w*.3, y + h*(.06 + i*.13), x + w*.6, y + h*(i*.13), x + w*.96, y + h*(.04 + i*.13)); g.stroke(); }
  E(g, cx, cy + 4, r*1.07, r*1.07*q, '#3b3f45'); E(g, cx, cy, r*1.07, r*1.07*q, '#b9bec4'); g.save(); g.translate(cx, cy); g.scale(1, q);
  if(on){ g.rotate(M.spin); g.fillStyle = '#15161a'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.09)'; g.lineWidth = 1; for(i=0; i<7; i++){ g.beginPath(); g.arc(0, 0, r*(.46 + i*.077), 0, 7); g.stroke(); } g.rotate(-M.spin); g.fillStyle = 'rgba(255,255,255,.13)'; [.5, 3.64].forEach(function(a){ g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r*.98, a, a + .34); g.fill(); }); g.rotate(M.spin); label(g, M.a, r*.37); }
  else { g.fillStyle = '#4a4f57'; g.beginPath(); g.arc(0, 0, r*.97, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2; [.4, .65, .88].forEach(function(k){ g.beginPath(); g.arc(0, 0, r*k, 0, 7); g.stroke(); }); g.fillStyle = '#dfe3e7'; g.beginPath(); g.arc(0, 0, r*.05, 0, 7); g.fill(); }
  g.restore();
  // the arm: resting on the right, then over the record and slowly toward the middle
  var px = x + w*.85, py = y + h*.16, k = on ? M.arm : 0, far = on && au ? clamp(au.currentTime/90, 0, 1) : 0, a0 = 1.62, a1 = 2.27 + far*.3, a = lerp(a0, a1, k), len = Math.min(w*.47, h*.72), ex = px + Math.cos(a)*len, ey = py + Math.sin(a)*len*.86 - (on && M.st === 'load' ? 7 : 0);
  E(g, px, py, w*.05, w*.04, '#8f969d'); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = w*.018; g.lineCap = 'round'; g.beginPath(); g.moveTo(px + 3, py + 6); g.lineTo(ex + 3, ey + 7); g.stroke(); g.strokeStyle = '#e9edf0'; g.lineWidth = w*.016; g.beginPath(); g.moveTo(px - Math.cos(a)*w*.04, py - Math.sin(a)*w*.03); g.lineTo(ex, ey); g.stroke(); E(g, px, py, w*.026, w*.021, '#dfe3e7'); g.save(); g.translate(ex, ey); g.rotate(a); g.fillStyle = '#2a2c31'; g.fillRect(-w*.022, -w*.016, w*.05, w*.032); g.restore();
  E(g, x + w*.86, y + h*.72, w*.035, w*.03, '#efe6d2'); E(g, x + w*.95, y + h*.72, w*.012, w*.012, on ? '#ff5a3c' : '#5b2f18'); g.fillStyle = '#f5dfb4'; g.textAlign = 'center'; g.font = '700 ' + Math.round(clamp(h*.085, 10, 18)) + 'px Comfortaa, sans-serif'; g.fillText('RECORD PLAYER', x + w/2, y + h*.945);
}
/* the CD player: a silver boombox with a window in the lid */
function boombox(g, b, t){
  var on = M && mode === 'cd', x = b[0], y = b[1], w = b[2], h = b[3], cx = x + w*.5, cy = y + h*.4, r = Math.min(w*.2, h*.31), i, s, beat = on && M.st === 'play' ? 1 + Math.abs(Math.sin(t*6))*.05 : 1;
  g.strokeStyle = '#8c949c'; g.lineWidth = h*.05; g.beginPath(); g.moveTo(x + w*.16, y + 4); g.lineTo(x + w*.2, y - h*.09); g.lineTo(x + w*.8, y - h*.09); g.lineTo(x + w*.84, y + 4); g.stroke();
  g.fillStyle = 'rgba(0,0,0,.25)'; roundRect(g, x + 5, y + 8, w, h, h*.16); g.fill(); g.fillStyle = '#c9d0d6'; roundRect(g, x, y, w, h, h*.16); g.fill(); g.fillStyle = '#e6eaed'; roundRect(g, x + w*.02, y + h*.03, w*.96, h*.46, h*.13); g.fill();
  [.15, .85].forEach(function(k){ s = Math.min(w*.125, h*.29); E(g, x + w*k, y + h*.44, s*1.08, s*1.08, '#8c949c'); E(g, x + w*k, y + h*.44, s*beat, s*beat, '#25282d'); E(g, x + w*k, y + h*.44, s*.62*beat, s*.62*beat, '#3a3f47'); E(g, x + w*k, y + h*.44, s*.25, s*.25, '#6d757e'); });
  E(g, cx, cy, r*1.12, r*1.12, '#9aa2aa'); E(g, cx, cy, r*1.04, r*1.04, '#2b3037'); g.save(); g.translate(cx, cy);
  if(on){ g.rotate(M.spin*3); g.fillStyle = '#dfe6ee'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); ['#ff9ab8', '#ffe08a', '#9af0c0', '#8fd0ff', '#c9a6ff'].forEach(function(c, k){ g.globalAlpha = .55; g.fillStyle = c; [0, Math.PI].forEach(function(o){ g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, o + k*.22, o + k*.22 + .24); g.fill(); }); }); g.globalAlpha = 1; label(g, M.a, r*.42); g.rotate(-M.spin*3); }
  g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(0, 0, r, 3.5, 4.6); g.lineTo(r*.2, r*.1); g.fill(); g.restore();
  g.fillStyle = '#16321f'; roundRect(g, x + w*.3, y + h*.77, w*.4, h*.16, 5); g.fill(); g.fillStyle = '#7dff9a'; g.textAlign = 'center'; g.font = '700 ' + Math.round(clamp(h*.11, 9, 22)) + 'px monospace'; var sec = on && au ? Math.floor(au.currentTime) : 0; g.fillText(!on ? 'CD' : M.st === 'load' ? 'READING' : (M.i + 1) + '  ' + Math.floor(sec/60) + ':' + ('0' + sec % 60).slice(-2), cx, y + h*.89);
}
function draw(g, t){
  if(!R) return; var o = lay(), i, x, y, z, xm = Life.white && Life.white(), playing = M && M.st === 'play'; g.textBaseline = 'alphabetic'; g.lineCap = 'round';
  // seventies wallpaper and a wooden floor
  g.fillStyle = '#e9b44c'; g.fillRect(0, 0, VW, o.fl); var u = Math.max(70, VW/13); for(y=-1; y*u*.9<o.fl; y++) for(x=-1; x*u<VW + u; x++){ var X = x*u + (y % 2 ? u/2 : 0), Y = y*u*.9 + u/2; E(g, X, Y, u*.42, u*.42, '#d98e32'); E(g, X, Y, u*.29, u*.29, '#c8553d'); E(g, X, Y, u*.15, u*.15, '#f3d9a0'); } g.fillStyle = 'rgba(60,30,12,.42)'; g.fillRect(0, 0, VW, o.fl);
  g.fillStyle = '#8a5836'; g.fillRect(0, o.fl, VW, VH - o.fl); g.strokeStyle = 'rgba(50,25,8,.3)'; g.lineWidth = 2; for(i=1; i<6; i++){ y = o.fl + (VH - o.fl)*i*i/30; g.beginPath(); g.moveTo(0, y); g.lineTo(VW, y); g.stroke(); } for(i=-8; i<9; i++){ g.beginPath(); g.moveTo(VW/2 + i*VW*.09, o.fl); g.lineTo(VW/2 + i*VW*.17, VH); g.stroke(); }
  E(g, VW*.5, o.fl + (VH - o.fl)*.55, VW*.3, (VH - o.fl)*.3, '#b5485a'); E(g, VW*.5, o.fl + (VH - o.fl)*.55, VW*.25, (VH - o.fl)*.24, '#e9b44c'); E(g, VW*.5, o.fl + (VH - o.fl)*.55, VW*.19, (VH - o.fl)*.175, '#2f8f8a');
  for(i=0; i<16; i++){ x = VW*(i + .5)/16; y = o.top - 16 + Math.sin(i*Math.PI/2 + .8)*5; E(g, x, y, 4.5, 4.5, (xm ? ['#ff5a5a', '#6ee65a', '#ffd23f'] : ['#ffe08a', '#ffe08a', '#ffe08a'])[(i + (playing ? Math.floor(t*3) : 0)) % 3]); }
  // the shelf and the covers
  g.fillStyle = '#5a3018'; g.fillRect(0, o.top + o.cs + 2, VW, 12); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, o.top + o.cs + 14, VW, 5);
  ALB.forEach(function(a, k){ var c = o.cov[k], p = pic(a), up = M && M.a === a ? -5 - (playing ? Math.abs(Math.sin(t*4))*4 : 0) : 0; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(c[0] + 4, c[1] + 5, c[2], c[3] - 3); if(p) g.drawImage(p, c[0], c[1] + up, c[2], c[3]); else { g.fillStyle = a.c; g.fillRect(c[0], c[1] + up, c[2], c[3]); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '700 13px Nunito, sans-serif'; g.fillText(a.n, c[0] + c[2]/2, c[1] + c[3]/2, c[2] - 8); } g.strokeStyle = M && M.a === a ? '#ffe08a' : 'rgba(255,255,255,.35)'; g.lineWidth = M && M.a === a ? 4 : 1.5; g.strokeRect(c[0], c[1] + up, c[2], c[3]); });
  // the counter with both players
  g.fillStyle = '#6b3a1e'; g.fillRect(0, o.fl - 16, VW, 18); g.fillStyle = '#8d5230'; g.fillRect(0, o.fl - 18, VW, 6); turntable(g, o.rec, t); boombox(g, o.cd, t);
  // the people
  z = clamp(Math.min(VH - o.fl, 190)/52, 1.4, 3.2); y = VH - (VH - o.fl)*.3; var fx = VW*.88; Life.person(g, fx, o.fl + (VH - o.fl)*.34, z*.95, VINNIE, {ph:t, h:playing ? Math.abs(Math.sin(t*4.2))*2 : 0, dir:R.x*VW > fx ? 1 : -1, wave:R.sayT > 6});
  if(Net.st === 'on') peerList().filter(function(q){ return q.s.rs; }).forEach(function(q, k){ var qx = VW*(.18 + k*.16), h = q.s.rs.p ? Math.abs(Math.sin(t*4.6 + k))*5*z*.4 : 0; Life.peer(g, qx, y - h, z*.92, Object.assign({}, q.s, {fh:0, x:0, y:0, fx:0, fy:0, rd:''}), t); drawFriendTag(g, qx, y - 46*z - h, q.s); });
  x = VW*R.x; var dance = playing && !R.mv; Life.person(g, x + (dance ? Math.sin(t*2.3)*7*z*.5 : 0), y, z, Life.me(), {ph:dance ? t*.8 : R.ph, mv:R.mv || dance, h:dance ? Math.abs(Math.sin(t*4.6))*6 : 0, dir:dance ? (Math.sin(t*2.3) > 0 ? 1 : -1) : R.dir, wave:dance && Math.sin(t*1.1) > 0});
  if(playing){ var d = mode === 'rec' ? o.rec : o.cd; g.textAlign = 'center'; for(i=0; i<6; i++){ var k2 = (t*.22 + i/6) % 1; g.globalAlpha = Math.sin(k2*Math.PI); g.fillStyle = ['#ffe08a', '#ffffff', '#9af0e0'][i % 3]; g.font = '700 ' + Math.round(26 + i % 3*7) + 'px serif'; g.fillText(i % 2 ? '♪' : '♫', d[0] + d[2]*(.15 + i*.14) + Math.sin(t*2 + i)*12, d[1] + d[3]*.3 - k2*o.cs*1.1); } g.globalAlpha = 1; }
  if(M){ var tx = '🎶 ' + M.a.s[M.i]; g.font = '700 ' + (VW < 500 ? 15 : 20) + 'px Comfortaa, sans-serif'; g.textAlign = 'center'; var tw = Math.min(g.measureText(tx).width, VW - 60); g.fillStyle = 'rgba(18,30,44,.86)'; roundRect(g, VW/2 - tw/2 - 16, VH - 48, tw + 32, 36, 14); g.fill(); g.fillStyle = '#ffe08a'; g.fillText(tx, VW/2, VH - 23, VW - 60); }
  if(R.sayT > 0){ var W = Math.min(VW*.66, 520), bx = clamp(fx - W*.7, 12, VW - W - 12), ls = wrap(g, R.say, W - 32), H = ls.length*23 + 20, by = o.fl + (VH - o.fl)*.34 - z*42 - H; g.fillStyle = 'rgba(255,255,255,.97)'; roundRect(g, bx, by, W, H, 14); g.fill(); g.beginPath(); g.moveTo(fx - 10, by + H - 1); g.lineTo(fx, by + H + 13); g.lineTo(fx + 10, by + H - 1); g.fill(); g.fillStyle = '#12324a'; g.textAlign = 'center'; ls.forEach(function(q, n){ g.fillText(q, bx + W/2, by + 27 + n*23); }); }
}
function wrap(g, txt, w){ g.font = '700 17px Nunito, sans-serif'; var L = [], c = ''; txt.split(' ').forEach(function(q){ if(g.measureText(c + ' ' + q).width > w){ L.push(c); c = q; } else c = c ? c + ' ' + q : q; }); L.push(c); return L; }
function tick(dt){
  if(!R || !dv2 || scene !== 'drive') return close(); if(!el('pads').hidden) showPads(false); if(R.sayT > 0) R.sayT -= dt;
  if(M){ M.t += dt; if(M.st !== 'pause') M.spin = (M.spin + dt*3.5*Math.min(1, M.t*1.5)) % (Math.PI*2000); if(M.st === 'load'){ M.arm = Math.min(.98, Math.max(M.arm, (M.t - .3)/1.2)); if(M.t > (mode === 'rec' ? 1.7 : 1.3)) go(); } }
  var d = R.gx - R.x, sp = dt*Math.min(.6, 420/VW); R.mv = Math.abs(d) > .004; if(R.mv){ R.dir = d > 0 ? 1 : -1; R.x += clamp(d, -sp, sp); R.ph += dt; } else if(R.then){ var f = R.then; R.then = null; f(); } bar();
}
function down(e){
  if(!R) return; var x = e.clientX, y = e.clientY, o = lay(), i, c; function hit(b){ return x > b[0] && x < b[0] + b[2] && y > b[1] - 6 && y < b[1] + b[3]; }
  for(i=0; i<4; i++){ c = o.cov[i]; if(hit(c)){ Audio_.pop(); R.gx = clamp((c[0] + c[2]/2)/VW, .06, .8); R.then = (function(a){ return function(){ sleeve(a); }; })(ALB[i]); return; } }
  if(hit(o.rec)){ R.gx = clamp((o.rec[0] + o.rec[2]*.4)/VW, .06, .8); swap('rec'); Audio_.pop(); if(!M) talk('This is a record player. A record has one long, tiny groove that goes around and around. The needle wiggles in it, and the wiggles become music! Tap an album to try it.'); return; }
  if(hit(o.cd)){ R.gx = clamp((o.cd[0] + o.cd[2]*.4)/VW, .06, .8); swap('cd'); Audio_.pop(); if(!M) talk('This is a CD player. A CD has tiny bumps, too small to see. A little light called a laser reads them, and the player turns them into music! Tap an album to try it.'); return; }
  R.then = null; R.gx = clamp(x/VW, .05, .82);
}
API.open = open; API.close = close; API.draw = draw; API.tick = tick; API.down = down; API.here = here; API.ALB = ALB;
API.busy = function(){ return !!(API.on && M && M.st !== 'pause'); };       // nobody talks over the music
API._ = function(){ return {M:M, au:au, mode:mode, lay:lay, start:start, act:act, R:R, noise:noise}; };
})();
