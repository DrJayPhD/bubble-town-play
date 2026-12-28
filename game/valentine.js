/* ============================================================
   VALENTINE.JS - Valentine's Day, February 6 to 14

     YARDS   eight decorations, sold at Mrs. Holly's (holiday.js)
     TOWN    pink lights, paper hearts, arches
     HUNT    twelve hearts are hidden along the streets, new every day
     CARDS   make cards at the holiday shop and bring them to the
             neighbors. A linked friend gets the card on the other iPad
     STORY   Saint Valentine, and 1 John 4:19

   To see it on another day: add ?day=0210 to the address.
   A card travels as [role, 'seq:CM-k.x.y-k.x.y'] (vc). C color, M words,
   k sticker. Only numbers: the words come from the list here.
   Saved in save.town.life.val. Plain Safari 12 JavaScript.
   ============================================================ */
(function(){
"use strict";
if(window.Val || !window.Holi || !window.Kit) return;
var LOW = !!window.LEGACY, TAU = Math.PI*2, K = window.Kit, H = Holi._(), T = H.THINGS, HOLLY = {name:'Mrs. Holly'}, el = K.el, rn = K.rn, API = window.Val = {}, LB = [], PINK = ['#ff5a8a', '#ffffff', '#e8334a', '#ff9cc2', '#d86bd0'], told = 0;
function on(){ return Holi.val(); }
function data(){ var L = Life.saved(), d = L.val; if(!d || typeof d !== 'object' || Array.isArray(d)) d = L.val = {}; if(!Array.isArray(d.cards)) d.cards = []; if(!Array.isArray(d.got)) d.got = []; return d; }
function keep(){ try{ persist(); }catch(e){} }

/* ============================ SHAPES ============================ */
/* a puffy heart. ax 0 faces up and down the map, ax 1 faces left and right. r: half as wide */
function heart(S, x, y, z, r, c, ax, thick){
  var n = r < 4 ? 8 : LOW ? 12 : 20, i, p = [], d = r*(thick || .34), C = S.col(c); for(i=0; i<=n; i++){ var a = i/n*TAU; p.push([Math.pow(Math.sin(a), 3)*r, (13*Math.cos(a) - 5*Math.cos(2*a) - 2*Math.cos(3*a) - Math.cos(4*a))/16*r]); }
  function at(q, v, f){ return ax ? [x + v*d*f, y + q[1], z + q[0]] : [x + q[0], y + q[1], z + v*d*f]; }
  [-1, 1].forEach(function(v){ for(i=0; i<n; i++){ var A = p[i], B = p[i + 1], a = [A[0]*.6, A[1]*.6 + r*.04], b = [B[0]*.6, B[1]*.6 + r*.04], mx = (A[0] + B[0])/2/r, my = (A[1] + B[1])/2/r, nn = ax ? [v, my*.9, mx*.9] : [mx*.9, my*.9, v]; S.quad(at(A, v, 0), at(B, v, 0), at(b, v, .8), at(a, v, .8), nn, C); S.tri(at(a, v, .8), at(b, v, .8), at([0, r*.05], v, 1), ax ? [v, .15, 0] : [0, .15, v], C); } });
}
function rose(S, x, y, z, c){ S.stick([x, 0, z], [x, y, z], .5, '#3f8f45'); S.ball(x, y + 1.4, z, 2.6, c, 8, 6); S.ball(x, y + 3, z, 1.5, c, 6, 4); S.ball(x + 1.8, y*.55, z, 1.4, '#4fa055', 5, 4); }

/* ============================ THE YARDS ============================ */
T.h = {v:1, ic:'❤️', n:'Giant heart', c:3, at:[-58, 58], say:'It glows at night. Everybody can see that love lives here!'};
T.e = {v:1, ic:'💌', n:'LOVE letters', c:3, at:[66, 64], say:'Four letters, and the biggest word there is.'};
T.o = {v:1, ic:'🌹', n:'Rose arch', c:3, at:[0, 44], say:'Everybody who visits you walks under the roses.'};
T.b = {v:1, ic:'🎈', n:'Heart balloons', c:2, at:[-84, 34], say:'Hold them well, or they fly to the moon!'};
T.f = {v:1, ic:'🐦', n:'Two flamingos', c:2, at:[-34, 30], say:'Look closely: their two necks make a heart.'};
T.u = {v:1, ic:'🧸', n:'Teddy bear', c:2, at:[80, 32], say:'He gives hugs, and he never lets go first.'};
T.v = {v:1, ic:'💕', n:'Hearts along the path', c:1, at:[0, 0], say:'Little lights show the way to your door.'};
T.j = {v:1, ic:'📖', n:'Bible sign', c:1, at:[42, 24], say:'We love because he first loved us. That is 1 John, chapter 4, verse 19.'};
API.thing = function(S, id, x, z, s, cx, fy, w){
  var i, a; if(id === 'h'){ S.stick([x, 0, z], [x, 16, z], 1.6, '#ffffff'); S.em = 1; heart(S, x, 34, z, 20, '#ff2f5e', 0); S.em = 3; for(i=0; i<(LOW ? 12 : 24); i++){ a = i/(LOW ? 12 : 24)*TAU; S.ball(x + Math.pow(Math.sin(a), 3)*22.5, 34 + (13*Math.cos(a) - 5*Math.cos(2*a) - 2*Math.cos(3*a) - Math.cos(4*a))/16*22.5, z, 1.4, '#ffd0dc', 5, 4); } S.em = 0; }
  else if(id === 'e'){ var L = [[[-1, 1, -1, -1], [-1, -1, 1, -1]], 0, [[-1, 1, 0, -1], [0, -1, 1, 1]], [[-1, 1, -1, -1], [-1, 1, 1, 1], [-1, 0, .6, 0], [-1, -1, 1, -1]]], q = 15*Math.max(w, .7); for(i=0; i<4; i++){ var X = x + (i - 1.5)*q*s, c = PINK[[2, 0, 3, 4][i]]; if(!L[i]) heart(S, X, 9.4, z, 6.6, '#ff2f5e', 0); else L[i].forEach(function(p){ S.stick([X + p[0]*4*s, 9 + p[1]*7, z], [X + p[2]*4*s, 9 + p[3]*7, z], 1.7, c); }); } S.box(x - q*2.1, x + q*2.1, 0, 1.4, z - 3, z + 3, '#ffffff'); }
  else if(id === 'o'){ for(i=0; i<=(LOW ? 10 : 20); i++){ a = i/(LOW ? 10 : 20)*Math.PI; var up = 26, ax = x + Math.cos(a)*14, ay = up + Math.sin(a)*14; S.ball(ax, ay, z, 2.8, '#4a9d4c', 6, 5); S.ball(ax, ay + .6, z + s*2.4, 1.9, PINK[i % 4], 6, 5); } [-14, 14].forEach(function(o){ S.stick([x + o, 0, z], [x + o, 27, z], 1.2, '#ffffff'); for(i=0; i<6; i++){ S.ball(x + o + Math.cos(i*2)*1.4, 3 + i*4.4, z, 2.2, '#4a9d4c', 6, 4); S.ball(x + o, 4 + i*4.4, z + s*2.2, 1.5, PINK[(i + 1) % 4], 5, 4); } }); }
  else if(id === 'b'){ S.box(x - 3, x + 3, 0, 5, z - 3, z + 3, '#e8334a'); [[-9, 40, 0], [0, 50, 2], [9, 38, 0], [3, 34, 3]].forEach(function(q, n){ S.stick([x, 5, z], [x + q[0], q[1] - 6, z + q[2]], .25, '#ffffff'); heart(S, x + q[0], q[1], z + q[2], 7, PINK[[2, 0, 3, 4][n]], 0, .5); }); }
  else if(id === 'f') [-1, 1].forEach(function(v){ var X = x + v*9, c = '#ff8fb0', p = null; S.stick([X + 1, 0, z], [X + 1, 13, z], .6, '#e07a3a'); S.stick([X - 1.4, 0, z], [X - 1, 13, z], .6, '#e07a3a'); S.ball(X + v*1.5, 16, z, 5.4, c, 10, 7, 0, .8); S.ball(X + v*7, 17, z, 2.8, '#ff6f98', 7, 5); [[0, 17], [-5.4, 20], [-7.4, 25], [-5.6, 30], [-2.6, 31], [-1.4, 28]].forEach(function(q){ var P = [x + v*(9 + q[0] + 1.2), q[1], z]; if(p) S.stick(p, P, 1.2, c); p = P; }); S.ball(p[0], p[1], z, 2, c, 7, 5); });
  else if(id === 'u'){ var B = '#c98a54'; S.ball(x, 9, z, 8.6, B, 12, 9); S.ball(x, 22, z, 6.4, B, 12, 9); [-1, 1].forEach(function(v){ S.ball(x + v*5, 27.4, z, 2.6, B, 8, 6); S.ball(x + v*7, 3, z + s*6, 3.6, B, 8, 6); S.ball(x + v*7, 13, z + s*4, 3, B, 8, 6); S.ball(x + v*2.2, 23.4, z + s*5.8, .8, '#1c2026', 5, 4); }); S.ball(x, 20.6, z + s*5.4, 2.4, '#f0d2a8', 8, 6); S.ball(x, 21.6, z + s*7.4, .8, '#1c2026', 5, 4); heart(S, x, 12, z + s*9.4, 5, '#ff2f5e', 0); }
  else if(id === 'v') for(i=0; i<3; i++) [-13, 13].forEach(function(q){ var Z = fy + s*(26 + i*22); S.stick([cx + q, 0, Z], [cx + q, 7, Z], .4, '#ffffff'); S.em = 1; heart(S, cx + q, 9.6, Z, 3.4, i % 2 ? '#ff9cc2' : '#ff4d7a', 0); S.em = 0; });
  else if(id === 'j'){ var u = Math.max(w, .72)*20; [-u + 2, u - 2].forEach(function(o){ S.stick([x + o, 0, z], [x + o, 32, z], .9, '#8a5a2c'); }); S.box(x - u, x + u, 19, 34, z - .8, z + .8, '#fff6ea'); S.box(x - u - 1, x + u + 1, 33, 35, z - 1.2, z + 1.2, '#c2405f'); LB.push({x:x, y:z + s*1.2, h:28.8, sign:'WE LOVE BECAUSE', a:-s*Math.PI/2, m:420, sz:2.8, ink:'#a3123f'}, {x:x, y:z + s*1.2, h:23.4, sign:'HE FIRST LOVED US', a:-s*Math.PI/2, m:420, sz:2.8, ink:'#a3123f'}); }
};

/* ============================ THE TOWN ============================ */
var ARCH = [[612, 800], [1112, 440], [1880, 800]], STR = [250, 440, 740, 910, 1085, 1410, 1610, 2140], SAY = ['LOVE ONE ANOTHER', 'HAPPY VALENTINE’S DAY', 'GOD IS LOVE'];
API.world = function(F, S, labels, lamps, spots){
  var i, j; S.soft = 0; LB = labels; spots(function(id, x, y, s, cx, fy, w){ API.thing(S, id, x, y, s, cx, fy, w); });
  ARCH.forEach(function(q, n){ var x = q[0], y = q[1], h = 54; [y - h, y + h].forEach(function(z){ for(j=0; j<8; j++) S.box(x - 3, x + 3, j*11, j*11 + 11, z - 3, z + 3, j % 2 ? '#ffffff' : '#ff8fb0'); S.em = 1; heart(S, x, 116, z, 12, '#ff2f5e', 1); S.em = 0; }); S.box(x - 2.6, x + 2.6, 86, 104, y - h, y + h, '#c2305a'); S.em = 1; heart(S, x, 122, y, 18, '#ff4d7a', 1); S.em = 3; for(j=0; j<(LOW ? 10 : 20); j++) [84, 106].forEach(function(z, v){ S.ball(x, z, y - h + 5 + j*(LOW ? 11 : 5.2), 1.7, PINK[(j + v) % 5], 5, 4); }); S.em = 0;
    var t = SAY[n], sz = Math.min(11, 146/t.length); [0, Math.PI].forEach(function(a){ labels.push({x:x - Math.cos(a)*3.4, y:y, h:95, sign:t, a:a, m:900, big:1, sz:sz, ink:'#ffffff'}); }); });
  /* lights and paper hearts over Market Street */
  STR.forEach(function(x, n){ var a = 750, b = 850, m = LOW ? 8 : 14, p = null; [a, b].forEach(function(z){ S.cone(x, 0, 78, z, 1.7, 1.2, '#ffffff', 6, 0); heart(S, x, 82, z, 4.4, '#e8334a', 1); }); for(i=0; i<=m; i++){ var u = i/m, q = [x, 77 - Math.sin(u*Math.PI)*12, a + (b - a)*u]; if(p) S.stick(p, q, .4, '#ffd0dc'); p = q; if(!i || i === m) continue; if(i % 2){ S.em = 1; heart(S, q[0], q[1] - 5, q[2], 4.6, PINK[(i + n) % 4], 1); S.em = 0; } else { S.em = 3; S.ball(q[0], q[1] - 2, q[2], 1.8, '#ff8fb0', 6, 5); S.em = 0; } } });
  lamps.forEach(function(l, n){ if(LOW && n % 2) return; var x = l[0], z = l[1]; for(i=0; i<(LOW ? 5 : 9); i++) S.ball(x + Math.cos(i*1.1)*2.3, 12 + i*(LOW ? 6 : 3.4), z + Math.sin(i*1.1)*2.3, 1.6, i % 2 ? '#ffffff' : '#ff8fb0', 5, 4); heart(S, x, 48, z, 5.4, n % 2 ? '#ff5a8a' : '#e8334a', 1); });
  /* roses, or a heart tree, by the doors */
  PLACES.forEach(function(p, n){ if(p.metro || p.id === 'park' || p.id === 'gas' || p.id === 'race' || p.id === 'reef' || p.id === 'airport') return; var f = p.stop[1] > p.y ? 1 : -1, z = (f > 0 ? p.y + p.h : p.y) + f*9, c = p.x + p.w/2; [-1, 1].forEach(function(v){ var x = c + v*19; S.cone(x, 0, 7, z, 3.6, 4.8, n % 2 ? '#ffffff' : '#c2405f', 9, 0); if(n % 2){ S.stick([x, 6, z], [x, 16, z], .9, '#8a5a2c'); heart(S, x, 23, z, 8.4, '#3f9a4c', 0, .5); } else [[-2.4, 14], [0, 18], [2.4, 13]].forEach(function(o, k){ rose(S, x + o[0], o[1], z, PINK[[2, 0, 3][k]]); }); }); });
  /* a heart to take a picture in, at the park */
  S.em = 1; for(i=0; i<(LOW ? 18 : 40); i++){ var a = i/(LOW ? 18 : 40)*TAU; S.ball(2090 + Math.pow(Math.sin(a), 3)*34, 36 + (13*Math.cos(a) - 5*Math.cos(2*a) - 2*Math.cos(3*a) - Math.cos(4*a))/16*32, 880, 3.6, PINK[i % 4], 7, 5); } S.em = 0;
};
API.flat = function(g, sx, sy, z, t, spots){
  g.textAlign = 'center'; spots(function(id, x, y){ if(id === 'v') y += -30; g.fillStyle = '#000'; g.font = Math.round(24*z) + 'px serif'; g.fillText(T[id].ic, sx(x), sy(y)); });
  STR.concat([612, 1880]).forEach(function(x, n){ for(var i=0; i<9; i++){ g.fillStyle = PINK[(i + n) % 4]; g.globalAlpha = Math.sin(t*3 + i*2 + n) > -.4 ? 1 : .4; g.beginPath(); g.arc(sx(x), sy(752 + i*12), 3*z, 0, 7); g.fill(); } g.globalAlpha = 1; });
  left().forEach(function(q){ g.font = Math.round(22*z) + 'px serif'; g.fillStyle = '#000'; g.fillText('💗', sx(q[0]), sy(q[1]) + Math.sin(t*3 + q[0])*4); });
};

/* ============================ TWELVE HEARTS ============================ */
var SPOT = [], WORD = ['You are kind!', 'You are brave!', 'You are a good friend!', 'God loves you!', 'You make people smile!', 'You are never alone!', 'You can do it!', 'Somebody is thinking of you!', 'You are a good helper!', 'You are one of a kind!', 'Be kind to one another!', 'Love never gives up!'];
(function(){ for(var x=170; x<1180; x+=105) SPOT.push([x, x % 2 ? 418 : 462]); for(x=230; x<2200; x+=120) SPOT.push([x, x % 40 ? 778 : 822]); })();
function hunt(){ var d = data(), k = dayKey(); if(!d.h || d.h.k !== k) d.h = {k:k, g:[]}; return d.h; }
/* the same twelve for everybody on the same day */
function twelve(){ var k = dayKey(), s = 0, i, L = SPOT.slice(), o = []; if(twelve.k === k) return twelve.v; for(i=0; i<String(k).length; i++) s = (s*31 + String(k).charCodeAt(i)) % 99991; for(i=0; i<12; i++){ s = (s*137 + 71) % 99991; o.push(L.splice(s % L.length, 1)[0]); } twelve.k = k; return (twelve.v = o); }
function left(){ var h = hunt(); return twelve().filter(function(q, i){ return h.g.indexOf(i) < 0; }); }
API.tick = function(dt){
  if(!on() || !dv2 || !save || scene !== 'drive') return; pals(dt); if(overlay || Trip.on) return; var h = hunt(), D = dv2; if(!told){ told = 1; if(h.g.length < 12) setTimeout(function(){ if(dv2 && !overlay && on()) toast('💗 Twelve hearts are on Maple Lane and Market Street. Find them all!'); }, 5000); }
  if(h.g.length < 12) twelve().forEach(function(q, i){ if(h.g.indexOf(i) >= 0 || Math.hypot(D.x - q[0], D.y - q[1]) > 46) return; h.g.push(i); keep(); Audio_.sparkle(); K.pay(1, 0); puff(q[0], q[1], 14, PINK); if(h.g.length < 12) toast('💗 ' + h.g.length + ' of 12: ' + WORD[i]); else { K.pay(10, 12); keep(); Audio_.great(); Life.remember('hearts', '💗', 'I found all twelve hearts in town'); toast('💗 All twelve hearts! +10 🫧 +12 💰 Now tell somebody that you love them.'); sayEn('You found all twelve! Now tell somebody that you love them.', HOLLY); } });
};
API.over = function(g, t, P, see){
  if(!on() || !P || !dv2 || Trip.on) return; left().forEach(function(q){ var d = Math.hypot(q[0] - dv2.x, q[1] - dv2.y), h = 24 + Math.sin(t*2.4 + q[0])*4, s; if(d > 900 || d < 20) return; s = P(q[0], q[1], h); if(!s || !see(q[0], q[1], h)) return; var z = clamp(30*s.k, 9, 74); g.save(); g.translate(s.x, s.y); g.scale(Math.max(.25, Math.abs(Math.cos(t*1.6 + q[0]))), 1); g.globalAlpha = clamp((900 - d)/200, 0, 1); g.font = z + 'px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000'; g.fillText('💗', 0, 0); g.restore(); });
};

/* ============================ CARDS ============================ */
var COL = ['#ffd3e0', '#fff3cf', '#d9ecff', '#e2f6d8', '#f1ddff'], STK = ['❤️', '🌸', '⭐', '🐻', '🦋', '🍓', '🐬', '🌈'], MSG = ['You are a good friend!', 'Thank you for everything!', 'I love you!', 'God bless you!', 'You make me smile!', 'You are my sunshine!', 'I miss you!', 'Be my Valentine!'];
var TO = {
  rosa:[155, 440, '🌹', 'Oh, for me? You are a sweetheart! I will put it next to my roses.', 'I have 3 roses, and I pick 4 more for you. How many roses is that?', ['7', '6', '8'], 'Start at 3 and count four more.'],
  ivan:[1012, 440, '🎎', 'Спасибо! In Russia we give flowers and cards to the women on March 8. But a card for Grandpa is even better!', 'What does “спасибо” mean?', ['Thank you', 'Good night', 'Pancake'], 'He says it because you gave him something.'],
  kims:[335, 440, '🎒', 'A card for both of us? Yay! We made 12 cards for our class, and we share the work.', 'Two people make 12 cards. How many does each one make?', ['6', '4', '12'], 'Split 12 into two equal parts.'],
  tate:[830, 440, '🔭', 'Astronauts take letters from home into space, you know. This one goes on my wall!', 'What did God make that we can see at night?', ['The stars', 'The lamps', 'The windows'], 'Look up when it is dark.'],
  lily:['school', 0, '✏️', 'What a beautiful card! And every word is spelled right.', 'Which word has the same sound at the end as “love”?', ['Glove', 'Move', 'Stove'], 'Say them out loud. Two of them only look the same.'],
  james:['church', 0, '⛪', 'Thank you! You know, the best love letter is the Bible.', 'Who loved us first?', ['God', 'The mailman', 'A teddy bear'], 'We love because he first loved us.']};
function name(k){ return k === 'tate' ? 'Mr. Tate' : k.charAt(0) === '@' ? 'My friend' : FOLKS[k].name; }
function who(k){ return k === 'tate' ? {name:'Mr. Tate', skin:'#8d5a3b', hair:'#d9d4cc', style:'short', shirt:'#22345f', glasses:1, beard:'#d9d4cc'} : FOLKS[k]; }
function where(k){ var q = TO[k], p; if(typeof q[0] === 'number') return q; p = PLACES.filter(function(z){ return z.id === q[0]; })[0]; return p.stop; }
function paint(g, c, W, H_, t){
  var P = COL[c.c] || COL[0]; K.rr(g, 0, 0, W, H_, 0, '#7a2f4a'); K.rr(g, 14, 12, W - 28, H_ - 24, 16, P); g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.setLineDash([12, 8]); g.strokeRect(28, 26, W - 56, H_ - 52); g.setLineDash([]); c.s.forEach(function(q){ K.emo(g, STK[q[0]] || STK[0], q[1], q[2], 46); }); g.font = '700 27px Comfortaa, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; var m = MSG[c.m] || MSG[0], w = g.measureText(m).width + 34; K.rr(g, W/2 - w/2, H_ - 74, w, 42, 21, 'rgba(255,255,255,.88)'); g.fillStyle = '#a3123f'; g.fillText(m, W/2, H_ - 52); }
function cards(){
  var d = data(), n = d.cards.length, F = Net.st === 'on' ? peerList() : []; placeShow('💌 Card table', 'Who gets a card?', null, n ? 'You have ' + n + (n === 1 ? ' card' : ' cards') + ' in your bag. Make another one, or bring them to the neighbors!' : 'Somebody will be so happy today! Who is it for?', function(b){ var L = []; F.forEach(function(p){ L.push(['💝', String(p.s.nm || 'My friend').slice(0, 14), '@' + p.role]); }); Object.keys(TO).forEach(function(k){ if(!d.cards.some(function(c){ return c.to === k; })) L.push([TO[k][2], name(k), k]); });
    if(n < 6) K.tiles(b, L, function(q){ make(q[2], q[1]); }); if(n) plBtn(b, '📬 Bring ' + (n === 1 ? 'the card' : 'the ' + n + ' cards'), deliver); if(d.got.length) plBtn(b, '💝 Cards for me', function(){ mine(0); }, 'ghost'); plBtn(b, '◀ Back', Holi.open, 'ghost'); }, HOLLY); }
function make(to, nm){
  var c = {to:to, c:0, m:0, s:[]}, k = 0; placeShow('💌 Card table', 'A card for ' + nm, null, 'Choose a sticker, and tap the card. Then choose the paper and the words.', function(b){
    K.stage(b, 600, 270, {down:function(x, y){ if(c.s.length > 13){ Audio_.nope(); return placeSay('That is a lot of stickers! The card is full.'); } c.s.push([k, Math.round(clamp(x, 40, 560)), Math.round(clamp(y, 40, 180))]); Audio_.pop(); }, draw:function(g, t){ paint(g, c, 600, 270, t); }});
    var r = el('div', 'text-align:center;margin:8px 0;line-height:1.9'); b.appendChild(r); STK.forEach(function(s, i){ var q = el('button', 'width:48px;height:48px;font-size:26px;margin:0 3px;border-radius:14px;background:rgba(255,255,255,.12);border:3px solid ' + (i ? 'transparent' : '#ffd479'), s); q.type = 'button'; q.onclick = function(){ k = i; [].forEach.call(r.children, function(z, j){ z.style.borderColor = j === i ? '#ffd479' : 'transparent'; }); Audio_.blip(700 + i*40); }; r.appendChild(q); });
    plBtn(b, '🎨 Paper', function(){ c.c = (c.c + 1) % COL.length; Audio_.blip(600); }, 'ghost'); plBtn(b, '💬 Words', function(){ c.m = (c.m + 1) % MSG.length; Audio_.blip(640); sayEn(MSG[c.m]); }, 'ghost'); plBtn(b, '↩️ Undo', function(){ c.s.pop(); Audio_.blip(400); }, 'ghost');
    plBtn(b, '✅ Done', function(){ if(!c.s.length){ Audio_.nope(); return placeSay('It needs a sticker. Tap the card!'); } var d = data(); Audio_.great(); if(to.charAt(0) === '@'){ d.out = [to.slice(1), (Date.now() % 1000000) + ':' + c.c + c.m + c.s.map(function(q){ return '-' + q.join('.'); }).join('')]; keep(); Life.remember('valpal', '💝', 'I sent a Valentine’s card to ' + nm); return placeShow('💌 Card table', 'It is on the way!', null, nm + ' gets your card right now. Listen, maybe you can hear a happy scream!', function(b){ plBtn(b, '💌 Another card', cards); }, HOLLY); } d.cards.push(c); keep(); cards(); }); }, HOLLY);
}
function deliver(){
  var d = data(), L = d.cards.slice().filter(function(c){ return TO[c.to]; }); if(!L.length) return cards(); placeLeave(); L.sort(function(a, b){ return where(a.to)[0] - where(b.to)[0]; });
  Life.startJob({id:'valentine', n:'Valentine’s mail', ic:'💌', pay:6 + L.length*4, coins:4*L.length, thanks:'Everybody got a card!', mem:['valmail', '💌', 'I brought Valentine’s cards to the neighbors'], steps:L.map(function(c){ var q = TO[c.to], z = where(c.to); return {x:z[0], y:z[1], r:110, ic:q[2], txt:'A card for ' + name(c.to), q:mixq(q, c), done:function(){ var D = data(); D.cards = D.cards.filter(function(e){ return e.to !== c.to; }); keep(); if(FOLKS[c.to]) meet(c.to); }}; })});
  var z = where(L[0].to); driveTo(z[0], z[1], '💌 To ' + name(L[0].to)); dv2.auto = null;
}
function mixq(q, c){ var A = K.mix(q[5].map(function(t, i){ return {t:t, r:!i}; })), ok = 0; A.forEach(function(a, i){ if(a.r) ok = i; }); return {t:'“' + MSG[c.m] + '”', who:who(c.to), say:q[3] + ' ' + q[4], pic:'💌', c:A.map(function(a){ return {t:a.t}; }), ok:ok, hint:q[6], yes:'Yes! And thank you for the card!'}; }

/* cards from a linked friend */
var RE = /^\d{1,6}:\d\d(-\d\.\d{1,3}\.\d{1,3}){1,14}$/, pt = 0;
API.code = function(){ var o = save && on() && data().out; return o || 0; };
function read(s){ var a = s.split(':')[1].split('-'); return {c:+a[0].charAt(0) % COL.length, m:+a[0].charAt(1) % MSG.length, s:a.slice(1).map(function(q){ q = q.split('.'); return [+q[0] % STK.length, clamp(+q[1], 0, 600), clamp(+q[2], 0, 270)]; })}; }
function pals(dt){
  pt += dt; if(pt < 1) return; pt = 0; if(Net.st !== 'on' || overlay || Trip.on || Math.abs(dv2.v) > 40 || dv2.veh) return; var d = data();
  peerList().forEach(function(p){ var v = p.s.va; if(overlay || !Array.isArray(v) || v[0] !== String(P) || typeof v[1] !== 'string' || !RE.test(v[1]) || d.got.some(function(q){ return q.k === v[1]; })) return; d.got.unshift({k:v[1], n:String(p.s.nm || 'A friend').slice(0, 14)}); d.got = d.got.slice(0, 6); keep(); Audio_.great(); Life.remember('valgot', '💝', 'I got a Valentine’s card'); mine(0, 1); }); }
function mine(i, nw){ var d = data(), q = d.got[i]; if(!q) return cards(); var c = read(q.k); placeShow('💝 A card for you', 'From ' + q.n, null, MSG[c.m], function(b){ K.stage(b, 600, 270, {draw:function(g, t){ paint(g, c, 600, 270, t); }}); if(d.got[i + 1]) plBtn(b, '▶ The next one', function(){ mine(i + 1); }, 'ghost'); plBtn(b, nw ? '💗 Thank you!' : '◀ Back', nw ? placeLeave : cards); }, HOLLY); }

/* ============================ THE STORY ============================ */
var STORY = [['⛪', 'A long time ago, about 1,750 years, a man called Valentine lived in Italy. He told people about Jesus. We do not know much more about him for sure.'], ['🤝', 'But people told stories about him. They said that he helped others, even when it was dangerous for him.'], ['✉️', 'One old story says that he wrote a letter to a girl, and at the bottom he wrote: “From your Valentine.” Nobody knows if it is true, but it is a lovely story.'], ['💌', 'Hundreds of years later, people began to send cards on February 14, the day of Saint Valentine. Today we send millions of them!'], ['📖', 'And where does love come from? The Bible says it in one line: “We love because he first loved us.” That is 1 John, chapter 4, verse 19.']];
function ask(L, end){ var i = 0; (function next(){ var q = L[i], off = 0; placeShow('💝 Saint Valentine', 'Question ' + (i + 1) + ' of ' + L.length, null, q.say, function(b){ var h; b.appendChild(el('div', 'font-size:52px;text-align:center;margin:4px 0', q.pic)); K.tiles(b, K.mix(q.c.map(function(c, k){ return [c[0], c[1], !k]; })), function(c, k, t){ if(off) return; if(!c[2]){ Audio_.nope(); t.style.opacity = .35; h.textContent = '💡 ' + q.h; sayEn(q.h, HOLLY); return; } off = 1; t.className = 'tile sel'; Audio_.good(); h.textContent = '⭐ ' + q.yes; sayEn(q.yes, HOLLY); setTimeout(function(){ if(!K.live(b, h)) return; i++; if(i < L.length) next(); else end(); }, 3200); }); h = K.hint(b); }, HOLLY); })(); }
function story(i){ if(i >= STORY.length) return ask([{t:'Saint Valentine', say:'When is Valentine’s Day?', pic:'📅', c:[['💌', 'February 14'], ['🎄', 'December 25'], ['🎆', 'January 1']], h:'It is in the month after January.', yes:'Yes! The fourteenth of February.'}, {t:'Saint Valentine', say:'Why do we love, says the Bible?', pic:'📖', c:[['❤️', 'Because God loved us first'], ['🍬', 'Because of the candy'], ['📅', 'Because it is Tuesday']], h:'Who loved first?', yes:'Yes! We can give it away, because we got it first.'}], function(){ var d = data(), y = Holi.year(), f = d.st !== y; d.st = y; K.pay(f ? 6 : 2, f ? 4 : 0); keep(); Audio_.great(); Life.remember('valstory', '📖', 'I learned about Saint Valentine'); placeShow('💝 Saint Valentine', 'Well done!', null, 'Now do you know somebody who needs a card?', function(b){ plBtn(b, '💌 Make a card', cards); plBtn(b, '◀ Back', Holi.open, 'ghost'); }, HOLLY); });
  var q = STORY[i]; placeShow('💝 Saint Valentine', (i + 1) + ' of ' + STORY.length, null, q[1], function(b){ b.appendChild(el('div', 'font-size:64px;text-align:center;margin:4px 0', q[0])); plBtn(b, i === STORY.length - 1 ? '❓ Two questions' : '▶ Next', function(){ story(i + 1); }); plBtn(b, '◀ Back', function(){ if(i) story(i - 1); else Holi.open(); }, 'ghost'); }, HOLLY); }
API.tiles = function(tile, g){ var n = data().cards.length; tile(g, '💌', 'Make a card', cards, n ? n + ' in your bag' : 'For a neighbor or a friend'); tile(g, '📖', 'Saint Valentine', function(){ story(0); }); tile(g, '💗', 'The twelve hearts', function(){ var h = 12 - left().length; placeSay(h === 12 ? 'You found all twelve today! Tomorrow there are new ones.' : 'You have ' + h + ' of 12. They float over Maple Lane and Market Street. Walk or drive through them.'); }, 12 - left().length + ' of 12'); };
API.heart = heart; API._ = {cards:cards, make:make, deliver:deliver, story:story, mine:mine, twelve:twelve, left:left, hunt:hunt, data:data};
})();
