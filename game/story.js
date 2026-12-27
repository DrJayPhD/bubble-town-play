/* ============================================================
   STORY.JS - films about what really happened in the game

   The drive-in shows a film about it after she did it: the giant in
   Town Smash, the flight to the moon, Santa's visit, the time car, a
   crash (a real replay), a linked friend's race, and more. A film that
   is not made yet says where to go, so every part of the game leads to
   another one. She can also think of a title, and the film is made.

   Story.add(k, d)  something happened (truck, rocket, mars, race...)
   Story.mem(k)     the same, from Life.remember
   Story.tick(D)    keeps the last seconds of driving for the replay
   Story.code()     the last big thing she did, for linked friends (ev)
   A scene is [words, seconds, fn(u, t, o)]: u goes from 0 to 1, and fn
   fills o: g ground and sky (or town), cam, T models, P people, C cars,
   B shadows. The big view (host) is in trip.js. The Calusa film says
   only what is known about them. Saved in save.town.life.story.
   Plain Safari 12 JavaScript.
   ============================================================ */
(function(){
"use strict";
if(window.Story || !window.Trip || !Trip.host || !window.Kit) return;
var LOW = !!window.LEGACY, TAU = Math.PI*2, K = window.Kit, L_ = Lab._, el = K.el, rn = K.rn, mix = K.mix, easy = K.easy, WHO = L_.WHO, API = window.Story = {};
var REEL = WHO.movies, W1 = ['#ffffff'];
function data(){ var L = Life.saved(), d = L.story; if(!d || typeof d !== 'object' || Array.isArray(d)) d = L.story = {}; if(!Array.isArray(d.made)) d.made = []; if(!Array.isArray(d.pals)) d.pals = []; if(!Array.isArray(d.clip)) d.clip = []; if(!d.seen) d.seen = {}; if(!d.did) d.did = {}; return d; }
function keep(){ try{ persist(); }catch(e){} }
function has(k){ return Life.saved().mem.some(function(m){ return m.k === k; }) || !!data().did[k]; }
function me(){ return Life.me(); }
function star(){ return diverName(playerDef(P)); }
function lerp2(a, b, u){ return a + (b - a)*u; }
function sm(u){ u = clamp(u, 0, 1); return u*u*(3 - 2*u); }

/* ============================ THE STAGE ============================ */
/* the camera stands at one place and looks at another one */
function look(o, x, y, h, tx, ty, th, tan){ o.cam = {x:x, y:y, h:h, a:Math.atan2(ty - y, tx - x), p:Math.atan2(th - h, Math.hypot(tx - x, ty - y)), r:0, tan:(tan || .5)*(VH > VW ? 1.45 : 1)}; }
function town(o, dk){ o.town = 1; o.dk = dk; }
function set(o, g, a, b, fog, dk){ o.g = g; o.sky = [a, b]; o.fog = fog || 1400; o.dk = dk || 0; }
function th(o, k, x, y, h, a, p, r, s, c){ var q = {k:k, x:x, y:y, h:h || 0, a:a || 0, s:s || 1}; if(p) q.p = p; if(r) q.r = r; if(c) q.c = c; o.T.push(q); return q; }
function man(o, f, x, y, a, e){ var q = {x:x, y:y, h:0, a:a, f:f, ph:o.t, mv:0}, i; for(i in e || {}) q[i] = e[i]; o.P.push(q); o.B.push([x, y, 11]); return q; }
function car(o, x, y, a, kind, col, e){ var q = {x:x, y:y, h:0, a:a, kind:kind, col:col, p:0, r:0, still:1}, i; for(i in e || {}) q[i] = e[i]; o.C.push(q); o.B.push([x, y, 26]); return q; }
var CREW = [{skin:'#8d5a3b', hair:'#1f1a1a', style:'curly', shirt:'#3f8f5a', pants:'#33415c'}, {skin:'#f0cfb4', hair:'#7a4a2a', style:'short', shirt:'#2f8fd0', pants:'#44506a'}, {skin:'#c98f64', hair:'#2a2020', style:'long', shirt:'#e07a3a', pants:'#3a3f5a'}, {skin:'#5e3b26', hair:'#1a1416', style:'short', shirt:'#8f5ac4', pants:'#2f3646'}];
function paint(g, t, o){
  var ok = false; if(window.Town3D && o.cam){
    if(o.town) ok = Town3D.fly(t, {cam:o.cam, cars:o.C, papi:[], gates:[], planes:o.S || [], people:o.P, parts:o.T.map(function(q){ var c = q.c || '#ffffff'; return {k:q.k, x:q.x, y:q.y, h:q.h, a:q.a, p:q.p || 0, r:q.r || 0, s:q.s, c:Array.isArray(c) ? c : [c]}; }), dk:o.dk});
    else if(o.g) ok = Town3D.era(t, {ground:o.g, sky:o.sky, cam:o.cam, things:o.T.map(function(q){ if(Array.isArray(q.c)) q.c = q.c[0]; return q; }), people:o.P, cars:o.C, blobs:o.B, goal:null, glass:o.G || [], dk:o.dk || 0, fog:o.fog}); }
  if(!ok){ var G = g.createLinearGradient(0, 0, 0, VH); G.addColorStop(0, o.sky ? o.sky[1] : '#58aee8'); G.addColorStop(1, o.sky ? o.sky[0] : '#cdeaf6'); g.fillStyle = G; g.fillRect(0, 0, VW, VH); g.fillStyle = 'rgba(40,90,50,.6)'; g.fillRect(0, VH*.68, VW, VH); K.emo(g, o.ic || '🎬', VW*(.25 + .5*o.u), VH*.6 + Math.sin(t*5)*8, 110); }
  return ok;
}

/* ============================ SHOWING A FILM ============================ */
/* f: {id, n (title), S (scenes), q (question), by} */
function show(f, after){
  var i = -1, k = 0, end = 0, s = null, last = 0, o = {ic:f.ic, a:'NEXT', b:'', exit:'👋 Stop the film', _:{i:function(x){ if(x !== undefined){ i = x; k = 0; s = f.S[i]; } return i; }, k:function(x){ k = x; }}};
  function next(){ if(o.gone) return; if(i < f.S.length - 1){ i++; k = 0; last = 0; s = f.S[i]; Trip.say(s[0], REEL); o.sayT = 0; } else if(!end){ end = .01; i = f.S.length; Audio_.great(); sayEn('The end!', REEL); } else done(); }
  function done(){ if(o.gone) return; var d = data(), nw = !d.seen[f.id]; d.seen[f.id] = 1; keep(); Trip.leave(function(){ if(after) return after(); quizz(f, nw); }); }
  o.begin = function(){ k = 0; Audio_.tone(392, .3, 'triangle', .08); setTimeout(function(){ Audio_.tone(523, .5, 'triangle', .08); }, 280); };
  o.end = function(){}; o.A = function(){ Audio_.blip(700); next(); }; o.down = function(){};
  o.tick = function(dt){ k += dt; if(i < 0){ if(k > 3.4) next(); } else if(end){ end += dt; if(end > 5) done(); } else if(k > s[1]) next(); };
  o.draw = function(g, t){
    var bar = Math.round(VH*(VH > VW ? .16 : .115)), q, c, u; g.textAlign = 'center'; g.textBaseline = 'middle';
    if(i < 0 || end){
      if(window.Town3D && Town3D.hide) Town3D.hide(); g.fillStyle = '#0b0d18'; g.fillRect(0, 0, VW, VH); u = end ? Math.min(1, end) : Math.min(1, k*1.4); g.globalAlpha = u; g.strokeStyle = '#ffd479'; g.lineWidth = 3; roundRect(g, VW*.08, VH*.16, VW*.84, VH*.62, 18); g.stroke();
      if(!end){ fit(g, f.n, VH*.4, 52, '#fff3d6'); fit(g, f.by || 'A film from Bubble Town', VH*.56, 24, '#ffd479'); K.emo(g, f.ic, VW/2, VH*.26, 54); } else { fit(g, 'The end', VH*.32, 54, '#fff3d6'); fit(g, 'With: ' + (f.cast || star()), VH*.48, 26, '#ffd479'); fit(g, 'Music: the crickets behind the drive-in', VH*.57, 19, '#c9d6e6'); fit(g, 'No giants were hurt in this film', VH*.65, 19, '#c9d6e6'); } g.globalAlpha = 1; return;
    }
    u = clamp(k/s[1], 0, 1); q = {t:t, k:k, u:u, T:[], P:[], C:[], B:[], ic:f.ic, dk:0}; s[2](u, t, q, k); paint(g, t, q); if(q.over) q.over(g);
    g.fillStyle = '#05070f'; g.fillRect(0, 0, VW, bar*.62); g.fillRect(0, VH - bar*1.25, VW, bar*1.25); c = wrap(g, s[0]); g.fillStyle = '#ffffff'; c.forEach(function(w, n){ g.fillText(w, VW/2, VH - bar*.63 + (n - (c.length - 1)/2)*25); });
    if(k < .45){ g.fillStyle = 'rgba(0,0,0,' + (1 - k/.45) + ')'; g.fillRect(0, 0, VW, VH); }
  };
  Trip.host(o); return o;
}
function wrap(g, t){ g.font = '700 19px Nunito, sans-serif'; var L = [], a = '', w = Math.min(VW - 440, 640); if(VW < 600) w = VW - 40; t.split(' ').forEach(function(q){ if(a && g.measureText(a + ' ' + q).width > w){ L.push(a); a = q; } else a = a ? a + ' ' + q : q; }); L.push(a); return L; }
function fit(g, t, y, px, c){ g.font = '700 ' + px + 'px Comfortaa, sans-serif'; var w = g.measureText(t).width, m = VW*.76; if(w > m) g.font = '700 ' + Math.floor(px*m/w) + 'px Comfortaa, sans-serif'; g.fillStyle = c; g.fillText(t, VW/2, y); }
function quizz(f, nw){ function fin(){ L_.won('movies', nw ? 10 : 4, nw ? 3 : 1, ['film', '🎬', 'I saw a film at the drive-in'], nw ? 'Thank you for watching! Every new film has a little reward.' : 'Thank you for watching. Drive home carefully!', menu); } if(!f.q) return fin(); L_.quiz('movies', [{t:'What happened?', say:f.q[0], c:f.q[1], h:f.q[2], yes:f.q[3]}], fin); }

/* ============================ THE FILMS ============================ */
var GIANT = {'🦖':'rex', '🌿':'trike', '🦆':'duck', '🦕':'long', '🦍':'ape'};
function giant(){ var m = Life.saved().mem.filter(function(x){ return x.k === 'smash'; })[0]; return m && GIANT[m.ic] || 'ape'; }
function beast(o, k, x, y, a, e){ e = e || {}; Beast.body(o.T, k, {x:x, y:y, a:a, h:e.h || 0}, {sw:o.t*(e.w || 5), mv:e.mv === undefined ? 1 : e.mv, t:o.t, act:e.act || '', u:e.u || 0, s:e.s || 1}); o.B.push([x, y, 40*(e.s || 1)]); }
function big(){ return {rex:1.7, ape:1.65, long:1.35, duck:2.3, trike:2.5}[giant()]; }
function chest(o, x, y, h, a, open){ th(o, open ? 'sto:open' : 'sto:chest', x, y, h, a); }
var STREET = 440;
var FILMS = [
  {id:'giant', ic:'🦍', n:'The Giant of Bubble Town', need:['smash'], how:'Play Town Smash at the arcade first. Then I can film it!', to:'arcade', S:[
    ['It was a quiet day in Bubble Town. The birds were singing.', 6, function(u, t, o){ town(o, 0); look(o, 300 + u*260, 640, 150, 760 + u*160, 330, 30); man(o, CREW[0], 700, 478, Math.PI, {mv:1}); man(o, CREW[1], 640 + u*60, 402, 0, {mv:1}); }],
    ['Then the ground shook. Boom! Boom! Something very big came down the road.', 7, function(u, t, o){ town(o, 0); var j = Math.abs(Math.sin(t*5))*4; look(o, 1010, STREET + 16, 26 + j, 500, STREET, 120, .55); beast(o, giant(), 330 + u*330, STREET, 0, {s:big(), w:5}); }],
    ['ROAR! Everybody ran to the beach. Even the policeman!', 6, function(u, t, o){ town(o, 0); look(o, 1090 + u*100, 590, 66, 850, 425, 80, .62); beast(o, giant(), 760, STREET, 0, {s:big(), mv:0, act:'roar', u:(u*2) % 1}); [0, 1, 2, 3].forEach(function(i){ man(o, CREW[i], 900 + i*26 + u*210, 415 + i*16, 0, {mv:1, ph:t*1.8 + i}); }); }],
    ['But one kid did not run. “Hello,” said ' + '{me}' + '. “Are you lost?”', 6, function(u, t, o){ town(o, 0); look(o, 1090 - u*30, 560, 40, 868, 442, 78, .62); beast(o, giant(), 790, STREET, 0, {s:big(), mv:0}); man(o, me(), 938, STREET, Math.PI, {wave:1, me:1}); }],
    ['The giant only wanted somebody to play with. And they danced until the sun went down.', 7, function(u, t, o){ town(o, u*.7); look(o, 1000 + Math.cos(u*1.6)*250, 440 + Math.sin(u*1.6 + .6)*190, 110, 850, 440, 70, .6); beast(o, giant(), 810, STREET, Math.sin(t*3)*.6, {s:big(), mv:1, w:7}); man(o, me(), 930, STREET, Math.PI + Math.sin(t*4), {wave:1, me:1, h:Math.abs(Math.sin(t*6))*9}); [0, 1, 2].forEach(function(i){ man(o, CREW[i], 920 + i*20, 470 + i*12, -2.4, {wave:1, h:Math.abs(Math.sin(t*6 + i))*7}); }); }]],
    q:['Why did the giant come to town?', [['💛', 'To find a friend'], ['🍕', 'To buy a pizza'], ['🚿', 'To take a bath']], 'What did he want at the end?', 'Yes! Sometimes a person who looks scary is only lonely.']},

  {id:'shell', ic:'🐚', n:'The People of the Shells', by:'A documentary', need:0, cast:'the sea, the wind, and the birds', S:[
    ['Six hundred years ago, this part of Florida belonged to the Calusa people.', 7, function(u, t, o){ past(o); look(o, 1000 - u*260, 1150, 330 - u*80, 500, 300, 30); }],
    ['They lived from the sea. They knew the fish, the tides and the wind.', 7, function(u, t, o){ past(o); look(o, 330 + u*60, 520, 50, 640, 340, 20); }],
    ['They made nets from palm fibers, and tied shells along the bottom to make them sink.', 7, function(u, t, o){ past(o); look(o, 400 - u*50, 400, 40, 262, 322, 18, .45); }],
    ['They built high hills out of shells. On one of them stood the house of their king. It was dry up there, even in a big storm.', 8, function(u, t, o){ past(o); var a = 1.1 + u*1.1; look(o, 500 + Math.cos(a)*330, 250 + Math.sin(a)*330, 120, 500, 250, 50); }],
    ['With shell tools they dug long canals, and their canoes went from island to island.', 7, function(u, t, o){ past(o); var x = 975, y = 420 - u*220; th(o, 'era:canoe', x, y, 0, -Math.PI/2); man(o, SHELL[2], x, y - 2, -Math.PI/2, {h:3, sit:1}); look(o, x + 170, y + 90, 50, x - 20, y, 12); }],
    ['Then ships came from Spain. The strangers brought sickness and war, and the Calusa lost their home.', 8, function(u, t, o){ past(o, .45); look(o, 900, 330, 34, 1200, 60, 34); th(o, 'sto:ship', 1420 - u*120, -170 + u*90, 0, 2.5, Math.sin(t)*.03, Math.sin(t*.7)*.04, 1); }],
    ['Their shell hills still stand in Florida. The Seminole and the Miccosukee people live here today, and they tell their own stories.', 9, function(u, t, o){ past(o, .3 + u*.2, 1); look(o, 500 + 420*Math.cos(1.4 + u*.4), 250 + 520*Math.sin(1.4 + u*.4), 150 + u*50, 500, 250, 34); }]],
    q:['What did the Calusa build their hills from?', [['🐚', 'Shells'], ['🧱', 'Bricks'], ['🧊', 'Ice']], 'You can find them on the beach.', 'Yes! Some of those hills are thirty feet high, and you can still walk up on them today.']},

  {id:'moon', ic:'🌙', n:'Three, Two, One, Moon!', need:['moon'], how:'Fly to the moon first. The rocket is at the launch pad, exit 5.', to:'pad', S:[
    ['One morning, {me} looked up and said: “I want to go there.”', 6, function(u, t, o){ town(o, .5); look(o, 760, 560, 16, 706, 478, 34 + u*10, .5); man(o, me(), 706, 478, .8, {me:1, wave:u > .5}); o.over = function(g){ K.emo(g, '🌙', VW*.7, VH*.26, 70); }; }],
    ['The Earth became small, and smaller. All the people and all the oceans, on one blue ball.', 7, function(u, t, o){ space(o); th(o, 'moon:earth', 0, -900, -320 - u*500, .4 + t*.02, 0, 0, 560*(1 - u*.5)); th(o, 'moon:ship', 0, 0, 0, -Math.PI/2, -1.2, 0, .42); th(o, 'moon:fire', 0, 8, -2, -Math.PI/2, -1.2, 0, .42*(1 + Math.sin(t*40)*.2)); look(o, 150 - u*90, 190, 60, 0, -60, 0); }],
    ['And there it was: Silver Crater, a little town on the moon.', 7, function(u, t, o){ moon(o); var h = 170*(1 - sm(u*1.15)); th(o, 'moon:ship', 1000, 640, h, 0); if(h > 1) th(o, 'moon:fire', 1000, 640, h, 0, 0, 0, 1 + Math.sin(t*40)*.2); look(o, 1230, 900, 90, 1000, 600, 50 + h*.5); }],
    ['On the moon you are six times lighter. So one little jump becomes a big one!', 7, function(u, t, o){ moon(o); var x = 780 + u*300, h = Math.abs(Math.sin(u*Math.PI*3))*44; man(o, me(), x, 520, 0, {h:h, me:1, mv:h > 2 ? 0 : 1}); look(o, x + 60, 700, 40, x, 520, 30); }],
    ['Then {me} sat down, and looked at home. It was very far away, and very beautiful.', 8, function(u, t, o){ moon(o); man(o, me(), 760, 520, -Math.PI/2, {me:1}); look(o, 772 + u*8, 625, 36, 800, 0, 60 + u*50, .55); }]],
    q:['Why can you jump so high on the moon?', [['🪶', 'You are lighter there'], ['👟', 'You get new shoes'], ['💨', 'The wind helps you']], 'Think about how much you weigh there.', 'Yes! The moon is smaller than the Earth, so it pulls you down much more softly.']},

  {id:'santa', ic:'🎅', n:'The Night of the Sleigh', need:['sleigh', 'santafly'], how:'Santa comes at Christmas. Fly with him, and I will make a film about it!', S:[
    ['It was Christmas Eve, and the whole town was asleep.', 6, function(u, t, o){ town(o, 1); look(o, 200 + u*300, 700, 190, 760, 300, 30); }],
    ['Then came bells, from far away. Ho ho ho!', 7, function(u, t, o){ town(o, 1); sleigh(o, 200 + u*900, 300, 190 - u*30, 0); look(o, 620 + u*200, 640, 120, 200 + u*900, 300, 180, .55); }],
    ['{me} climbed in, and up they went, over the roofs and over the bay.', 7, function(u, t, o){ town(o, 1); var a = u*2.4, x = 900 + Math.cos(a)*420, y = 900 + Math.sin(a)*420; sleigh(o, x, y, 230 + u*60, a + Math.PI/2, .1); look(o, 900, 900, 300, x, y, 235 + u*60, .55); }],
    ['Every child got a present. And do you know who is the biggest present of Christmas? The baby Jesus, who was born that night in Bethlehem.', 9, function(u, t, o){ town(o, 1); look(o, 640, 560 - u*20, 60 + u*110, 640, 200, 60 + u*240, .5); o.over = function(g){ var p = window.Town3D && Town3D.airProj ? null : null; K.emo(g, '⭐', VW/2, VH*.32, 50 + Math.sin(t*3)*6); }; }]],
    q:['What is the biggest present of Christmas?', [['👶', 'The baby Jesus'], ['🚲', 'A bike'], ['🍪', 'A cookie']], 'Who was born in Bethlehem?', 'Yes! That is why we give each other presents.']},

  {id:'time', ic:'⏰', n:'The Car That Was Late by a Million Years', need:['racehome', 'past', 'future', 'dino'], how:'Drive the time machine car, or find the time machine, and visit another time.', S:[
    ['{me} only wanted to drive to school.', 6, function(u, t, o){ town(o, 0); var x = 300 + u*420; car(o, x, STREET - 14, 0, 'time', '#b9c4cc'); look(o, x + 170, STREET + 130, 50, x, STREET - 10, 14); }],
    ['But the speed was just right… and FLASH!', 5, function(u, t, o){ town(o, 0); var x = 500 + u*u*900; if(u < .8) car(o, x, STREET - 14, 0, 'time', '#b9c4cc'); look(o, x + 190, STREET + 22, 26, x, STREET - 14, 18); if(u < .8){ for(var i=0; i<6; i++) th(o, 'cube', x - 30 - i*14, STREET - 14 + (i % 2 ? 9 : -9), 2 + Math.sin(t*20 + i)*2, i, 0, 0, 3, i % 2 ? '#ffb43f' : '#6fd3ff'); } o.over = function(g){ var f = clamp(1 - Math.abs(u - .82)*7, 0, 1); g.fillStyle = 'rgba(235,252,255,' + f + ')'; g.fillRect(0, 0, VW, VH); }; }],
    ['“Oh,” said {me}. “This is not the school.”', 7, function(u, t, o){ dino(o); car(o, 500, 470, -.5, 'time', '#b9c4cc'); man(o, me(), 540, 500, -1.2, {me:1}); beast(o, 'duck', 640 - u*40, 340, 2.2, {s:1, w:2}); beast(o, 'trike', 380, 300, .6, {mv:0}); look(o, 480 + u*90, 640, 54, 560, 380, 34, .6); }],
    ['A very big dinosaur came to look at the car. He thought it was an egg!', 7, function(u, t, o){ dino(o); car(o, 500, 470, -.5, 'time', '#b9c4cc'); beast(o, 'rex', 690 - u*90, 420, 2.9, {s:1, w:4, mv:u < .85 ? 1 : 0}); look(o, 420, 600, 30, 570, 440, 50, .6); }],
    ['Foot down, straight ahead! And {me} was home again, one second after leaving.', 7, function(u, t, o){ town(o, 0); var x = 420 + sm(u*1.3)*330; car(o, x, STREET - 14, 0, 'time', '#b9c4cc'); look(o, 980, STREET + 90, 60, x, STREET - 14, 14); o.over = function(g){ var f = clamp(1 - u*7, 0, 1); g.fillStyle = 'rgba(235,252,255,' + f + ')'; g.fillRect(0, 0, VW, VH); }; }]],
    q:['What did the dinosaur think the car was?', [['🥚', 'An egg'], ['🍎', 'An apple'], ['🪨', 'A stone']], 'Dinosaur babies come out of one.', 'Yes! Dinosaurs laid eggs, just like birds do today.']},

  {id:'crash', ic:'💥', n:'CRUNCH!', by:'A true story, in slow motion', need:0, ok:function(){ return data().clip.length > 0; }, how:'I need a real crash for this one. But I will not ask you to have one! If it happens, my camera is ready.', S:null, q:['What keeps you safe in a crash?', [['🦺', 'The seat belt'], ['🍀', 'Luck'], ['🧸', 'A teddy bear']], 'You click it before you drive.', 'Yes! Every time, on every road, also in the back.']},

  {id:'pal', ic:'💛', n:'My Friend, the Hero', need:0, ok:function(){ return data().pals.length > 0; }, how:'Play together with a linked friend. When your friend wins a race or helps somebody, I will film it!', S:null},

  {id:'shark', ic:'🦈', n:'The Shark Who Smiled', need:['reef', 'deep', 'spring', 'tub'], how:'Go under the sea first. There are secret ways down there from the town!', S:[
    ['There was a rumor in the reef: “A shark is coming! Look at all those teeth!”', 7, function(u, t, o){ sea(o); shark(o, 1500 - u*560, 200, 96, Math.PI); look(o, 860 - u*90, 330, 80, 1320 - u*420, 212, 96, .45); fishes(o, 930, 270, 74, u*170); }],
    ['The fish hid behind the seaweed. The turtle pulled in her head.', 6, function(u, t, o){ sea(o); shark(o, 1000 - u*300, 250, 86, Math.PI); th(o, 'reef:turtle', 760, 420, 40, .5, Math.sin(t)*.08 + .01, 0, 1); look(o, 690 + u*30, 500, 62, 820 - u*30, 330, 66, .55); }],
    ['“Please wait,” said the shark. “A fishing line is stuck on my fin. Can somebody help me?”', 8, function(u, t, o){ sea(o); shark(o, 860, 330, 74, 2.6 + Math.sin(t)*.1); look(o, 770, 412 + u*14, 84, 855, 330, 76, .5); }],
    ['{me} swam up, and very slowly, very carefully, took it off.', 7, function(u, t, o){ sea(o); shark(o, 860, 330, 74, 2.6); man(o, me(), 846, 366, -1.2, {h:64 + Math.sin(t*2)*3, me:1, tilt:-.6, wave:1}); look(o, 770, 442, 92, 853, 344, 76, .5); }],
    ['From that day on, the shark was the night guard of the whole reef. And yes, he still has a lot of teeth.', 8, function(u, t, o){ sea(o, .5); var a = u*2; shark(o, 950 + Math.cos(a)*230, 320 + Math.sin(a)*130, 90, a + Math.PI/2); fishes(o, 950 + Math.cos(a - .5)*230, 320 + Math.sin(a - .5)*130, 86, 0); look(o, 950 + Math.cos(a)*90, 320 + Math.sin(a)*40, 104, 950 + Math.cos(a)*230, 320 + Math.sin(a)*130, 88, .6); }]],
    q:['What did the shark need?', [['🤝', 'Some help'], ['🦷', 'A toothbrush'], ['🍔', 'A burger']], 'Something was stuck on the fin.', 'Yes! Most sharks never hurt anybody, and the sea needs them.']},

  {id:'gold', ic:'🧰', n:'The Secret of the Chest', by:'It is only a rumor…', need:0, S:[
    ['They say there is gold under this town. Somebody hid it, a very long time ago.', 7, function(u, t, o){ town(o, .75); look(o, 1000 - u*200, 720, 160 - u*60, 700, 400, 10); }],
    ['It came from a ship that sank in a storm.', 7, function(u, t, o){ set(o, 'era:g:past', '#5a6a80', '#1d2738', 1300, .55); th(o, 'sto:ship', 1500, -300, -u*46, -.3, -.12 - u*.35, Math.sin(t*1.6)*.16, 1); look(o, 1330, -60, 60, 1500, -290, 36, .55); rain(o, t); }],
    ['Two mermaids found the chest. “This is not ours,” they said. “We need somebody we can trust.”', 8, function(u, t, o){ set(o, 'reef:g4', '#7fd6d2', '#e9fffb', 620); chest(o, 6980, 430, 0, 1.6, 1); [[6935, 415, .4, '#2fb6a8', '#c2405f'], [7030, 425, 2.7, '#3f86c4', '#3a2a20']].forEach(function(q, i){ var h = 16 + Math.sin(t*1.4 + i)*3; th(o, 'reef:tail', q[0], q[1], h, q[2], .01, 0, 1, q[3]); man(o, {skin:'#e9c39e', hair:q[4], style:i ? 'short' : 'long', shirt:'#e9c39e', pants:'#e9c39e', plain:1}, q[0], q[1], q[2], {h:h - 4}); }); look(o, 6985 + u*20, 610, 60, 6985, 420, 24, .5); }],
    ['And they gave it to a kid who came from another time. On the beach, the kid buried it: left, middle or right?', 9, function(u, t, o){ past(o, .2); chest(o, 500, 590, 2 - u*20, .3); man(o, me(), 536, 600, Math.PI, {me:1, mv:1}); look(o, 640, 760, 60, 505, 590, 8, .5); }],
    [ '{gold}', 9, function(u, t, o){ if(!has('gold')){ town(o, .8); look(o, 500 + u*300, 700, 90, 900 + u*100, 380, 20); return; } town(o, 0); chest(o, 640, 480, 0, 1.6, 1); man(o, me(), 606, 482, .1, {me:1, wave:1, h:Math.abs(Math.sin(t*6))*8}); look(o, 700, 620, 40, 632, 476, 18, .5); }]],
    q:['Who found the chest first?', [['🧜', 'Two mermaids'], ['🐕', 'A dog'], ['👮', 'The police']], 'They live under the sea.', 'Yes! And they looked for somebody honest.']},

  {id:'truck', ic:'🚛', n:'Eighteen Wheels and One Bottle', need:['haul', 'truck'], how:'Drive the big truck from the bottling plant, exit 4.', to:'bottles', S:[
    ['Before the sun came up, the truck was full. Boxes and boxes of bottles!', 6, function(u, t, o){ town(o, .55); rig(o, 460, STREET - 14, 0); look(o, 640, STREET + 170 - u*30, 60, 420, STREET, 26); }],
    ['A big truck needs a big turn. Slowly, slowly…', 6, function(u, t, o){ town(o, .3); var x = 400 + u*160; rig(o, x, STREET - 14, 0); look(o, x + 260, STREET - 40, 26, x, STREET - 14, 24); }],
    ['On the road, one little bottle rolled and rolled. Clink, clink, clink!', 6, function(u, t, o){ town(o, .1); var x = 500 + u*420; rig(o, x, STREET - 14, 0); look(o, x - 60, STREET + 210, 90, x - 40, STREET, 26); o.over = function(g){ K.emo(g, '🥤', VW*(.3 + .4*Math.abs(Math.sin(t*1.1))), VH*.3 + Math.abs(Math.sin(t*5))*8, 56); }; }],
    ['And {me} brought them all to the store. That is why there is something to drink on the shelf.', 7, function(u, t, o){ town(o, 0); rig(o, 760, STREET - 14, 0); man(o, me(), 860, 470, 1.2, {me:1, wave:1}); look(o, 1010 - u*50, 620, 50, 830, 440, 24); }]],
    q:['How does a truck driver take a turn?', [['🐢', 'Slowly'], ['🚀', 'Very fast'], ['🙈', 'With closed eyes']], 'The trailer can lean, and the bottles can break.', 'Yes! A full truck needs a lot more road to stop, too. Leave it some room.']},

  {id:'rocket', ic:'🚀', n:'Five Miles in One Second', need:['orbit', 'rocket'], how:'Fly in the rocket, and dock at the space station.', to:'pad', S:[
    ['Three, two, one… lift off!', 7, function(u, t, o){ town(o, 0); var h = u*u*620; stack(o, 6900, 120, h, t); look(o, 7180, 360, 40, 6900, 120, 80 + h*.85, .6); }],
    ['The big boosters did their work, and fell away. Goodbye, and thank you!', 7, function(u, t, o){ space(o); th(o, 'moon:earth', 0, -300, -1500, t*.02, 0, 0, 1100); th(o, 'spc:core', 0, 0, 0, 0); th(o, 'spc:fire', 0, 0, 0, 0, 0, 0, 1 + Math.sin(t*50)*.1); [-1, 1].forEach(function(e){ th(o, 'spc:boost', e*(25 + u*110), 0, -u*u*190, 0, 0, e*u*1.6); }); look(o, 40, 420, 60, 0, 0, 60, .5); }],
    ['And there was the station, flying five miles in one second. {me} came closer, softly, softly…', 8, function(u, t, o){ space(o); th(o, 'spc:station', 0, 0, 0, 0); th(o, 'spc:cap', 0, 300 - u*190, 0, -Math.PI/2, -Math.PI/2 + .001); look(o, 330 - u*60, 470, 90, 0, 60, 0, .5); }],
    ['Click! The door opened. “Come in,” said the crew. “We made you floating pancakes.”', 7, function(u, t, o){ space(o); th(o, 'spc:station', 0, 0, 0, 0); look(o, 420*Math.cos(1 + u*.5), 420*Math.sin(1 + u*.5), 120, 0, 0, 0, .5); o.over = function(g){ K.emo(g, '🥞', VW*.3 + Math.sin(t*.8)*30, VH*.3 + Math.cos(t*.6)*22, 60); }; }]],
    q:['Why did the boosters fall away?', [['🪶', 'To make the rocket lighter'], ['🎈', 'For fun'], ['🌧️', 'It was raining']], 'They were empty.', 'Yes! Nobody carries an empty bag up a mountain.']},

  {id:'mars', ic:'🔴', n:'The Little Rover', need:['mars', 'marsheli', 'marsall'], how:'Drive the rover on Mars. Go to the space lab, exit 6.', to:'lab', S:[
    ['On a red, quiet planet lived a little rover with six wheels.', 7, function(u, t, o){ mars(o); var x = 650 + u*150, y = 1330; rover(o, x, y, 0, u*60); look(o, x + 130, y + 170, gh(x + 130, y + 170) + 50, x, y, gh(x, y) + 20); }],
    ['A message from the Earth needs many minutes to get there. So the rover had to be patient.', 8, function(u, t, o){ mars(o); rover(o, 800, 1330, 0, 0); look(o, 690, 1420, gh(690, 1420) + 26, 800, 1330, gh(800, 1330) + 42, .5); }],
    ['One day it found a stone with thin layers, like a book. There was a lake here, long ago!', 8, function(u, t, o){ mars(o); rover(o, 1470, 1810, .4, 0); th(o, 'spc:rock', 1530, 1840, gh(1530, 1840), 0, 0, 0, 1, '#b98a6a'); look(o, 1400 - u*30, 1960, gh(1400, 1960) + 60, 1500, 1825, gh(1500, 1825) + 14, .5); }],
    ['And a little helicopter flew ahead, to see what was behind the next hill.', 7, function(u, t, o){ mars(o); var x = 900 + u*380, h = gh(x, 1300) + 40 + Math.sin(t*2)*4; th(o, 'spc:heli', x, 1300, h, 0, -.12); th(o, 'spc:blade', x, 1300, h + 26, t*30); rover(o, x - 170, 1330, 0, u*150); look(o, x + 160, 1480, h + 20, x - 40, 1310, h - 16, .55); }]],
    q:['What do the thin layers in the stone tell us?', [['💧', 'There was a lake'], ['🏙️', 'There was a city'], ['🍰', 'It is a cake']], 'Mud sinks down in still water, year after year.', 'Yes! Now the scientists look for signs of tiny living things from that time.']}
];
/* places for the camera */
var SHELL = [{skin:'#a9714b', hair:'#1a1416', style:'long', shirt:'#b8925a', pants:'#8a6a3e', plain:1}, {skin:'#8f5a38', hair:'#1a1416', style:'long', shirt:'#a57f49', pants:'#7a5c34', plain:1}, {skin:'#a56d47', hair:'#1a1416', style:'long', shirt:'#c4a26a', pants:'#8a6a3e', plain:1}];
function past(o, dk, now){ set(o, 'era:g:past', '#dff3f5', '#59b4dc', 1500, dk || 0); if(now) return; man(o, SHELL[0], 270, 330, 1.2); man(o, SHELL[1], 700, 340, 2.4, {mv:0, wave:Math.sin(o.t) > .3}); man(o, SHELL[2], 620 + Math.sin(o.t*.3)*60, 430, Math.cos(o.t*.3) > 0 ? 0 : Math.PI, {mv:1}); if(!easy()) man(o, SHELL[0], 420, 470, .4, {f:{kid:1, skin:'#a9714b', hair:'#1a1416', style:'long', shirt:'#c4a26a', pants:'#8a6a3e', plain:1}, mv:1}); th(o, 'era:canoe', 860, 560, 0, .5); }
function dino(o){ set(o, 'era:g:dino', '#f6efc8', '#8fc6d8', 1100); }
function space(o){ set(o, 'moon:none', '#05060d', '#010206', 9000); th(o, 'moon:stars', 0, 0, 0); }
function moon(o){ set(o, 'moon:g0', '#0a0c16', '#010206', 9000); th(o, 'moon:stars', 1000, 500, 0); th(o, 'moon:earth', 1080, -1400, 560, o.t*.03, 0, 0, 120); }
function sea(o, dk){ set(o, 'reef:g0', '#2b86a8', '#0f4a78', LOW ? 460 : 720, .15 + (dk || 0)); }
function mars(o){ set(o, 'spc:mars', '#e9b58c', '#b9765a', 1500); }
function gh(x, y){ return window.Space ? Space._.gh(x, y) : 0; }
function rain(o, t){ for(var i=0; i<(LOW ? 14 : 40); i++) th(o, 'cube', 1330 + (i*97) % 300, -330 + (i*61) % 240, 190 - ((t*260 + i*53) % 190), 0, 0, 0, .8, '#bcd6e8'); }
function shark(o, x, y, h, a){ var w = Math.sin(o.t*4)*.16; th(o, 'sto:shark', x, y, h + Math.sin(o.t)*3, a + w*.3); th(o, 'sto:tail', x - Math.cos(a)*30, y - Math.sin(a)*30, h + Math.sin(o.t)*3, a - w*2.2); o.B.push([x, y, 26, .3]); }
function fishes(o, x, y, h, dx){ for(var i=0; i<6; i++) th(o, i % 2 ? 'reef:fish' : 'reef:fish2', x - dx + (i % 3)*22, y + i*9, h + (i % 2)*13 + Math.sin(o.t*3 + i)*3, Math.PI + Math.sin(o.t*5 + i)*.15, .01, 0, 1, ['#ff9a3c', '#ffd23f', '#6fd3ff'][i % 3]); }
function sleigh(o, x, y, h, a, r){ o.S = [{k:'sleigh', x:x, y:y, h:h, a:a, p:Math.sin(o.t*1.4)*.05, r:r || 0, f:me(), run:true}]; }
function stack(o, x, y, h, t){ th(o, 'spc:core', x, y, h, 0); th(o, 'spc:boost', x + 25, y, h, 0); th(o, 'spc:boost', x - 25, y, h, 0); [0, 25, -25].forEach(function(d){ th(o, 'spc:fire', x + d, y, h, 0, 0, 0, 1 + Math.sin(t*50 + d)*.1); }); }
function rover(o, x, y, a, roll){ var h = gh(x, y), c = Math.cos(a), s = Math.sin(a); th(o, 'spc:rover', x, y, h, a); [[17, 18], [-2, 18], [-20, 18], [17, -18], [-2, -18], [-20, -18]].forEach(function(q){ var X = x + c*q[0] - s*q[1], Y = y + s*q[0] + c*q[1]; th(o, 'spc:wheel', X, Y, gh(X, Y) + 7, a, -roll/7 + .001); }); [-1, 1].forEach(function(e){ th(o, 'spc:wing', x - s*e*12, y + c*e*12, h + 24, a + (e < 0 ? Math.PI : 0), .001, -.12); }); o.B.push([x, y, 30]); }
function rig(o, x, y, a){ car(o, x, y, a, 'rig', '#d9302f'); car(o, x - Math.cos(a)*30, y - Math.sin(a)*30, a, 'trail', '#d9302f'); }

/* ============================ A CRASH, FILMED ============================ */
/* the last seven seconds of driving in the town: x, y, height, way, roll, lift. Twelve pictures a second */
var buf = [], bt = 0, hit = null, prev = 0;
API.tick = function(D, dt){
  pals(dt); if(!D || D.foot || D.veh || overlay || Trip.on){ if(!hit) buf = []; return; }
  bt += dt; if(bt > .083){ bt = 0; buf.push([Math.round(D.x), Math.round(D.y), Math.round((D.h || 0) + (D.lift || 0)), +D.a.toFixed(2), +(D.roll || 0).toFixed(2)]); if(buf.length > 84) buf.shift(); }
  if(hit){ hit.t += dt; if(hit.t > 3.1){ var d = data(); if(buf.length > 40){ d.clip.unshift({k:hit.k, c:window.Garage ? Garage.kind() : 'car', col:window.Garage ? Garage.color() : '#d9534f', n:hit.n, b:buf.slice()}); d.clip = d.clip.slice(0, 2); keep(); made('crash'); } hit = null; } }
};
API.crash = function(D, v, kind){ if(hit || v < 330 || !buf.length || window.Race && Race.on || window.Hwy && Hwy.on) return; hit = {t:0, k:kind || 'wall', n:Math.round(v/10)}; };
function crashFilm(c){
  var b = c.b, n = b.length, at = b[Math.max(0, n - 38)], best = null, i, a, S = SOLID(); for(i=0; i<16; i++){ a = i/16*TAU; var x = at[0] + Math.cos(a)*230, y = at[1] + Math.sin(a)*230, bad = 0; for(var q=1; q<8; q++) S.forEach(function(h){ var X = at[0] + Math.cos(a)*q*33, Y = at[1] + Math.sin(a)*q*33; if(X > h.x - 10 && X < h.x + h.w + 10 && Y > h.y - 10 && Y < h.y + h.h + 10) bad++; }); if(!best || bad < best[2]) best = [x, y, bad, a]; }
  function pose(o, f){ f = clamp(f, 0, n - 1.001); var i = Math.floor(f), k = f - i, p = b[i], q = b[Math.min(n - 1, i + 1)], w = wrapA(q[3] - p[3]), r = wrapA(q[4] - p[4]), C = {x:lerp2(p[0], q[0], k), y:lerp2(p[1], q[1], k), h:lerp2(p[2], q[2], k), a:p[3] + w*k, p:0, r:p[4] + r*k, kind:c.c, col:c.col}; o.C.push(C); return C; }
  var lead = Math.max(0, n - 40), why = {train:'A train cannot stop quickly.', wall:'And there was a wall.', car:'And there was another car.', fall:'The car came down, hard.', side:'And there was a train.'}[c.k] || 'And then it happened.';
  return [
    ['It was a day like any other. {me} was driving at about ' + Math.max(20, c.n) + ' miles an hour.', 6, function(u, t, o){ town(o, 0); var C = pose(o, u*lead); look(o, C.x - Math.cos(C.a)*170, C.y - Math.sin(C.a)*170, C.h + 74, C.x + Math.cos(C.a)*60, C.y + Math.sin(C.a)*60, C.h + 12, .55); }],
    [why, 6, function(u, t, o){ town(o, 0); var C = pose(o, Math.max(0, lead - 10) + u*30); look(o, best[0], best[1], at[2] + 80, C.x, C.y, C.h + 14, .5); if(u > .33 && u < .6) o.over = function(g){ g.save(); g.translate(VW/2, VH*.28); g.rotate(-.06); fit2(g, 'CRUNCH!', 62); g.restore(); }; }],
    ['Again, very slowly.', 8, function(u, t, o){ town(o, 0); var C = pose(o, lead - 4 + u*17); look(o, lerp2(at[0], best[0], .62), lerp2(at[1], best[1], .62), at[2] + 34, C.x, C.y, C.h + 14, .45); }],
    ['Everybody was okay. The seat belt held, and Rusty fixed the car.', 6, function(u, t, o){ town(o, 0); var C = pose(o, n - 1); C.r = 0; look(o, C.x + Math.cos(best[3] + u*.5)*190, C.y + Math.sin(best[3] + u*.5)*190, C.h + 90, C.x, C.y, C.h + 10, .5); man(o, me(), C.x + Math.cos(best[3])*52, C.y + Math.sin(best[3])*52, best[3], {me:1, wave:1, h:C.h}); }]];
}
function fit2(g, t, px){ g.font = '700 ' + px + 'px Comfortaa, sans-serif'; g.lineWidth = 8; g.strokeStyle = '#5a1c1c'; g.strokeText(t, 0, 0); g.fillStyle = '#ffd23f'; g.fillText(t, 0, 0); }

/* ============================ A LINKED FRIEND ============================ */
/* what a friend can be in a film for. The number is all that is sent */
var DEED = {race:1, help:1, truck:1, rocket:1, mars:1, gold:1}, last = null, seq = 0, seenP = {}, pt = 0;
API.code = function(){ return last || 0; };
function deed(k){ if(DEED[k]){ seq++; last = [seq, k]; } }
function pals(dt){
  pt += dt; if(pt < 1) return; pt = 0; if(Net.st !== 'on') return;
  peerList().forEach(function(p){ var e = p.s && p.s.sv, k; if(!Array.isArray(e) || typeof e[0] !== 'number' || typeof e[1] !== 'string' || !DEED.hasOwnProperty(e[1])){ if(seenP[p.role] === undefined) seenP[p.role] = 0; return; } k = e[0]; if(seenP[p.role] === undefined){ seenP[p.role] = k; return; } if(seenP[p.role] === k) return; seenP[p.role] = k;
    var d = data(), f = null, nm = String(p.s.nm || 'A friend').slice(0, 14); try{ f = Life.look(p.s); f = {kid:f.kid ? 1 : 0, skin:f.skin, hair:f.hair, style:f.style, shirt:f.shirt, pants:f.pants}; }catch(x){} d.pals = d.pals.filter(function(q){ return q.n !== nm || q.k !== e[1]; }); d.pals.unshift({n:nm, k:e[1], f:f}); d.pals = d.pals.slice(0, 4); keep(); delete d.did.pal; made('pal', nm + ({race:' won a race!', help:' helped somebody in town!', truck:' drove the big truck!', rocket:' flew in the rocket!', mars:' drove on Mars!', gold:' found the gold!'}[e[1]])); });
}
/* the gap between the houses is a better place for the camera */
function side(f){ return function(u, t, o){ f(u, t, o); [o.P, o.T, o.C, [o.cam]].forEach(function(L){ L.forEach(function(q){ q.x += 104; }); }); o.B = []; }; }
function palFilm(q){
  var F = q.f && q.f.skin ? q.f : CREW[2], N = q.n, end = ['And the whole town cheered: “Hooray for ' + N + '!”', 7, side(function(u, t, o){ town(o, 0); man(o, F, 700, 446, 1.57, {wave:1, h:Math.abs(Math.sin(t*5))*12}); man(o, me(), 740, 452, 1.7, {me:1, wave:1, h:Math.abs(Math.sin(t*5 + 1))*8}); CREW.forEach(function(f, i){ man(o, f, 640 - i*20 + (i > 1 ? 190 : 0), 470 + (i % 2)*20, 1.4, {wave:1, h:Math.abs(Math.sin(t*6 + i*2))*7}); }); look(o, 712 + Math.sin(u*2)*40, 640, 56, 708, 450, 22, .5); for(var i=0; i<(LOW ? 12 : 34); i++) th(o, 'cube', 580 + (i*47) % 260, 400 + (i*31) % 120, 130 - ((t*40 + i*29) % 130), t*3 + i, t + i, 0, 2.2, ['#ff6fa3', '#ffd23f', '#6fd3ff', '#9be07a'][i % 4]); })], S;
  if(q.k === 'race') S = [['Four cars at the start. In one of them sat ' + N + '.', 6, function(u, t, o){ town(o, 0); for(var i=0; i<4; i++) car(o, 420 - (i >> 1)*70, 426 + (i % 2)*28, 0, ['sport', 'car', 'jeep', 'sport'][i], ['#e8334a', '#2f8fd0', '#3f8f5a', '#ffb43f'][i]); look(o, 620 - u*60, 520, 40, 400, 440, 14); }], ['The flag went down, and off they went!', 6, function(u, t, o){ town(o, 0); var i; for(i=0; i<4; i++) car(o, 420 + u*(560 + (i ? -i*60 : 40)), 426 + (i % 2)*28, 0, ['sport', 'car', 'jeep', 'sport'][i], ['#e8334a', '#2f8fd0', '#3f8f5a', '#ffb43f'][i]); look(o, 560 + u*560, 580, 46, 440 + u*540, 440, 12, .6); }], ['In the last turn, ' + N + ' was in front, and stayed in front. What a race!', 6, function(u, t, o){ town(o, 0); car(o, 600 + u*420, 430, 0, 'sport', '#e8334a'); car(o, 520 + u*400, 452, 0, 'car', '#2f8fd0'); look(o, 1190, 452, 20, 620 + u*420, 436, 14, .5); }]];
  else if(q.k === 'help') S = [['Somebody in town needed help. Who had time?', 6, side(function(u, t, o){ town(o, 0); man(o, CREW[1], 640, 478, Math.sin(t)*1.2, {}); look(o, 720 - u*30, 590, 40, 640, 470, 20, .45); })], ['“I do!” said ' + N + ', and came as fast as possible.', 6, side(function(u, t, o){ town(o, 0); var x = 900 - sm(u)*220; man(o, CREW[1], 640, 478, 0, {wave:1}); man(o, F, x, 478, Math.PI, {mv:u < .95 ? 1 : 0}); look(o, 700, 620, 50, 700, 470, 18, .55); })], ['It took some time and some work. But together it was easy.', 6, side(function(u, t, o){ town(o, 0); th(o, 'box', 655, 486, Math.abs(Math.sin(t*2))*14, 0); man(o, CREW[1], 640, 478, .3, {}); man(o, F, 678, 480, 3, {wave:1}); look(o, 720, 590, 40, 658, 480, 18, .45); })]];
  else S = [['This is a film about ' + N + '.', 5, function(u, t, o){ town(o, 0); man(o, F, 640, 478, 1.2, {wave:u > .4}); look(o, 690 - u*20, 560, 30, 640, 476, 22, .45); }], [{truck:N + ' drove the big truck, all the way to the store.', rocket:N + ' flew up, up, up, and docked at the space station.', mars:N + ' drove a rover over the hills of Mars.', gold:N + ' dug, and dug… and found the gold!'}[q.k], 8, function(u, t, o){ if(q.k === 'truck'){ town(o, 0); var x = 460 + u*420; rig(o, x, STREET - 14, 0); look(o, x + 190, STREET + 180, 60, x, STREET, 24); } else if(q.k === 'rocket'){ town(o, 0); stack(o, 6900, 120, u*u*620, t); look(o, 7180, 360, 40, 6900, 120, 80 + u*u*520, .6); } else if(q.k === 'mars'){ mars(o); rover(o, 650 + u*200, 1330, 0, u*200); look(o, 860 + u*150, 1500, gh(860, 1500) + 60, 660 + u*200, 1330, gh(700, 1330) + 20); } else { town(o, 0); chest(o, 640, 480, 0, 1.6, 1); man(o, F, 606, 482, .1, {wave:1, h:Math.abs(Math.sin(t*6))*8}); look(o, 700, 620, 40, 632, 476, 18, .5); } }]];
  S.push(end); return {id:'pal' + q.k, ic:q.k === 'race' ? '🏆' : '💛', n:q.k === 'race' ? 'The Great Race' : q.k === 'help' ? 'Help Is on the Way' : N + ' the Brave', by:'Starring ' + N, cast:N + ' and ' + star(), S:S, q:['What makes a real hero?', [['🤝', 'Helping other people'], ['👑', 'A golden hat'], ['📺', 'Being on TV']], 'What would you like a friend to do for you?', 'Yes! And you can tell ' + N + ' today: well done!']};
}

/* ============================ HER OWN FILM ============================ */
/* WHO can be in it, WHERE, and WHAT happens. re finds the words in her title */
var HERO = [
  {k:'me', ic:'🙂', n:'Me', re:/\b(me|my|i)\b/i, z:1, d:function(o, x, y, h, a, mv){ man(o, me(), x, y, a, {h:h, mv:mv, me:1, wave:!mv}); }},
  {k:'ape', ic:'🦍', n:'Mango', re:/ape|monkey|gorilla|kong|giant|mango/i, z:2.6, d:function(o, x, y, h, a, mv){ beast(o, 'ape', x, y, a, {h:h, mv:mv, s:.8}); }},
  {k:'rex', ic:'🦖', n:'Rex', re:/rex|dino|dragon|monster/i, z:2.6, d:function(o, x, y, h, a, mv){ beast(o, 'rex', x, y, a, {h:h, mv:mv, s:.75}); }},
  {k:'shark', ic:'🦈', n:'Finn the shark', re:/shark|fish|whale|finn/i, z:1.2, d:function(o, x, y, h, a){ shark(o, x, y, h + 34, a); }},
  {k:'turtle', ic:'🐢', n:'Tilly the turtle', re:/turtle|slow|tilly/i, z:1.2, d:function(o, x, y, h, a){ th(o, 'reef:turtle', x, y, h + 16 + Math.sin(o.t*2)*3, a, Math.sin(o.t*3)*.08 + .001); o.B.push([x, y, 18]); }},
  {k:'bot', ic:'🤖', n:'Beep the robot', re:/robot|machine|beep|computer/i, z:1, d:function(o, x, y, h, a, mv){ th(o, 'era:robot', x, y, h + (mv ? Math.abs(Math.sin(o.t*8))*3 : 0), a); o.B.push([x, y, 12]); }},
  {k:'car', ic:'🏎️', n:'My car', re:/car|race|drive|wheel|truck/i, z:1.5, d:function(o, x, y, h, a){ car(o, x, y, a, window.Garage ? Garage.kind() : 'car', window.Garage ? Garage.color() : '#e8334a', {h:h}); }},
  {k:'snow', ic:'⛄', n:'Mr. Snow', re:/snow|winter|cold|ice/i, z:1, d:function(o, x, y, h, a, mv){ th(o, 'snow', x, y, h + (mv ? Math.abs(Math.sin(o.t*7))*8 : 0), a); o.B.push([x, y, 11]); }},
  {k:'ghosty', ic:'👽', n:'Zib from space', re:/alien|space|star|ufo|zib/i, z:1, d:function(o, x, y, h, a, mv){ man(o, {kid:1, skin:'#8fe08a', hair:'#8fe08a', style:'short', shirt:'#6a5ad0', pants:'#6a5ad0', plain:1}, x, y, a, {h:h + (mv ? Math.abs(Math.sin(o.t*6))*8 : 0), mv:mv, wave:!mv}); }}];
var PLACE = [
  {k:'town', ic:'🏘️', n:'in Bubble Town', re:/town|school|home|house|street|city/i, x:785, y:446, d:function(o){ town(o, 0); }},
  {k:'moon', ic:'🌙', n:'on the moon', re:/moon|crater/i, x:1000, y:500, d:moon},
  {k:'mars', ic:'🔴', n:'on Mars', re:/mars|planet|red/i, x:900, y:1360, d:mars, gh:1},
  {k:'sea', ic:'🌊', n:'under the sea', re:/sea|ocean|water|under|reef|mermaid/i, x:950, y:440, d:sea},
  {k:'dino', ic:'🌋', n:'in the land of the dinosaurs', re:/dino|volcano|jungle|lost/i, x:560, y:460, d:dino},
  {k:'past', ic:'🛶', n:'long ago in Florida', re:/long ago|island|beach|past|canoe|pirate/i, x:560, y:480, d:function(o){ past(o, 0, 1); }}];
var PLOT = [
  {k:'gold', ic:'🧰', n:'A treasure', re:/treasure|gold|secret|chest|pirate|map|hidden|lost/i, S:['{H} found an old map {p}.', 'X marks the spot! So {h} dug, and dug, and dug.', 'And there was a chest! What was inside? Only a little note.', 'It said: “The best treasure is a friend who digs with you.” And there stood {r}, with a shovel.'], q:['What did the note say?', [['🤝', 'A friend is the best treasure'], ['💰', 'Take all the gold'], ['🚪', 'Go away']], 'Who was standing there at the end?', 'Yes! Jesus told a story about a hidden treasure, too. You can read it in Matthew 13.']},
  {k:'race', ic:'🏁', n:'A race', re:/race|fast|run|speed|win|car/i, S:['{H} was the fastest one {p}. Everybody knew it.', '“I will race you,” said {r}. Three, two, one, go!', '{H} was so far in front that it was time for a nap. Zzzz…', '{R} just went on, step by step, and won. “Well done,” said {h}, and shook hands.'], q:['Why did {r} win?', [['👣', 'By not giving up'], ['🚀', 'With a rocket'], ['🍌', 'With a banana peel']], 'Step by step…', 'Yes! That is a very old story. Aesop told it more than two thousand years ago.']},
  {k:'star', ic:'⭐', n:'A rescue', re:/rescue|save|help|star|hero|storm/i, S:['One night, {h} heard somebody crying {p}.', 'It was a little star. “I fell down,” it said, “and I cannot get home.”', '{H} thought, and thought. Then {h} called {r}, and they made a plan.', 'One, two, three, up! The star flew home. And every night it winks at them.'], q:['Who did {h} call for help?', [['🤝', '{R}'], ['🍕', 'The pizza man'], ['🌙', 'Nobody']], 'They made the plan together.', 'Yes! It is smart to ask for help.']},
  {k:'dance', ic:'🎵', n:'A party', re:/dance|party|birthday|music|song|sing|disco/i, S:['{H} loved music. But it was very quiet {p}.', 'So {h} began to dance, all alone. Left, right, left, right!', 'Then {r} came to look. And then came more, and more, and more.', 'And that was the biggest party that anybody ever saw {p}.'], q:['How did the party begin?', [['💃', 'One of them began to dance'], ['📱', 'With a phone call'], ['🌧️', 'With the rain']], 'Somebody was brave, all alone.', 'Yes! Somebody has to go first.']},
  {k:'pal', ic:'💛', n:'A new friend', re:/friend|love|alone|lonely|new|kind/i, S:['{H} was new {p}, and did not know anybody.', '“Nobody will like me,” said {h}. “I look so different.”', 'Then {r} came and said: “You look different! That is great. Do you want to play?”', 'They played all day long. And now nobody is alone {p}.'], q:['What did {r} say about looking different?', [['👍', 'That is great'], ['🙈', 'Please hide'], ['🧢', 'Wear a hat']], '{R} wanted to play.', 'Yes! God made everybody different, on purpose.']}];
function of(L, k){ return L.filter(function(q){ return q.k === k; })[0] || L[0]; }
function own(m){
  var H = of(HERO, m.h), A = of(PLACE, m.p), Q = of(PLOT, m.w), R = H.k === 'turtle' ? of(HERO, 'bot') : of(HERO, 'turtle'), hn = H.k === 'me' ? star() : H.n; if(H.k === 'car') hn = 'the little car';
  function cap1(s){ return s.charAt(0).toUpperCase() + s.slice(1); } function T(s){ return s.replace(/\{H\}/g, cap1(hn)).replace(/\{h\}/g, hn).replace(/\{R\}/g, cap1(R.n)).replace(/\{r\}/g, R.n).replace(/\{p\}/g, A.n); }
  var X = A.x, Y = A.y, z = H.z; function G(x, y){ return A.gh ? gh(x, y) : 0; } function put(o, Z, x, y, a, mv, j){ Z.d(o, x, y, G(x, y) + (j || 0), a, mv ? 1 : 0); } function eye(o, x, y, h, tx, ty, th_){ look(o, x, y, G(x, y) + h, tx, ty, G(tx, ty) + th_, .5); }
  function crowd(o, t){ [of(HERO, 'bot'), of(HERO, 'snow'), of(HERO, 'ghosty')].forEach(function(q, i){ if(q !== H) put(o, q, X - 70 + i*46, Y - 48, 1.5 + Math.sin(t*3 + i), 1, Math.abs(Math.sin(t*6 + i))*9); }); }
  var V = {
    gold:[function(u, t, o){ put(o, H, X - 60 + u*60, Y, 0, 1); eye(o, X + 60, Y + 150*z, 44*z, X - 10, Y, 20*z); }, function(u, t, o){ put(o, H, X, Y, .4 + Math.sin(t*8)*.2, 1); for(var i=0; i<8; i++) th(o, 'cube', X + 34 + Math.cos(i*2)*14, Y + 6 + Math.sin(i*2)*9, G(X, Y) + Math.abs(Math.sin(t*5 + i))*24, i, 0, 0, 4, '#8a6236'); eye(o, X + 90, Y + 140*z, 50*z, X + 10, Y, 16*z); }, function(u, t, o){ chest(o, X + 44*z, Y + 8, G(X + 44, Y), 1.9, u > .35); put(o, H, X, Y, .2, 0); eye(o, X + 80, Y + 130*z, 60*z, X + 22*z, Y, 14*z); }, function(u, t, o){ chest(o, X + 30*z, Y + 14, G(X + 30, Y), 1.7, 1); put(o, H, X, Y, .2, 0); put(o, R, X + 64*z, Y - 6, Math.PI, 0); eye(o, X + 30*z, Y + (170 - u*30)*z, 46*z, X + 30*z, Y, 18*z); }],
    race:[function(u, t, o){ put(o, H, X - 160 + u*320, Y, 0, 1); eye(o, X, Y + 230*z, 60*z, X - 120 + u*240, Y, 18*z); }, function(u, t, o){ var q = Math.max(0, u - .35); put(o, H, X - 80 + q*q*700, Y, 0, q > 0); put(o, R, X - 80 + q*90, Y + 44*z, 0, q > 0); eye(o, X + 90, Y + 210*z, 60*z, X - 30 + q*160, Y + 16, 16*z); }, function(u, t, o){ put(o, H, X, Y, .5, 0); eye(o, X + 70, Y + 130*z, 40*z, X, Y, 16*z); o.over = function(g){ K.emo(g, '💤', VW*.58 + Math.sin(t)*12, VH*.3 - (t*14) % 30, 60); }; }, function(u, t, o){ put(o, R, X - 90 + u*150, Y + 36, 0, 1); put(o, H, X + 100*z, Y, Math.PI, u < .9); th(o, 'cone', X + 74, Y - 40, G(X + 74, Y - 40), 0, 0, 0, 1.6); th(o, 'cone', X + 74, Y + 84, G(X + 74, Y + 84), 0, 0, 0, 1.6); eye(o, X + 20, Y + 200*z, 66*z, X + 20, Y + 10, 16*z); }],
    star:[function(u, t, o){ o.dk = .75; put(o, H, X, Y, Math.sin(t*.8)*.9, 0); eye(o, X + 80 - u*30, Y + 150*z, 46*z, X, Y, 20*z); }, function(u, t, o){ o.dk = .6; put(o, H, X, Y, .2, 0); th(o, 'moon:star', X + 54*z, Y + 14, G(X + 54, Y) + 12 + Math.abs(Math.sin(t*3))*5, t, .01, 0, 1.6); eye(o, X + 60, Y + 130*z, 40*z, X + 26*z, Y, 15*z); }, function(u, t, o){ o.dk = .5; put(o, H, X, Y, .1, 0); put(o, R, X + 80*z - u*20, Y + 6, Math.PI, 0); th(o, 'moon:star', X + 36*z, Y + 34, G(X + 36, Y) + 12, t, .01, 0, 1.6); eye(o, X + 40, Y + 170*z, 50*z, X + 34*z, Y, 18*z); }, function(u, t, o){ o.dk = .7; put(o, H, X, Y, .6, 0, Math.abs(Math.sin(t*5))*8); put(o, R, X + 60*z, Y + 6, 2.4, 0); var h = G(X, Y) + 20 + sm(u)*230; th(o, 'moon:star', X + 30*z, Y, h, t*2, .01, 0, 1.6 + u); eye(o, X + 30, Y + 220*z, 30*z, X + 30*z, Y, 20*z + u*110); }],
    dance:[function(u, t, o){ put(o, H, X, Y, 1.2, 0); eye(o, X + 40 - u*60, Y + 170*z, 60*z, X, Y, 18*z); }, function(u, t, o){ put(o, H, X + Math.sin(t*3)*26, Y, 1.57 + Math.sin(t*3)*.9, 1, Math.abs(Math.sin(t*6))*8); eye(o, X, Y + 150*z, 44*z, X, Y, 20*z); }, function(u, t, o){ put(o, H, X + Math.sin(t*3)*16, Y, 1.57 + Math.sin(t*3)*.9, 1, Math.abs(Math.sin(t*6))*8); put(o, R, X + 130*z - sm(u)*60*z, Y + 10, Math.PI, 1); if(u > .5) crowd(o, t); eye(o, X + 30, Y + 190*z, 56*z, X + 20, Y, 18*z); }, function(u, t, o){ var a = 1.57 + Math.sin(u*2 - 1)*.5; put(o, H, X, Y, t*2, 1, Math.abs(Math.sin(t*6))*14); put(o, R, X + 66*z, Y + 6, 1.57 + Math.sin(t*4), 1, Math.abs(Math.sin(t*6 + 1))*10); crowd(o, t); eye(o, X + Math.cos(a)*220*z, Y + Math.sin(a)*220*z, 80*z, X + 10, Y, 18*z); for(var i=0; i<(LOW ? 10 : 30); i++) th(o, 'cube', X - 110 + (i*47) % 240, Y - 60 + (i*31) % 120, G(X, Y) + 120 - ((t*40 + i*29) % 120), t*3 + i, t + i, 0, 2, ['#ff6fa3', '#ffd23f', '#6fd3ff', '#9be07a'][i % 4]); }],
    pal:[function(u, t, o){ put(o, H, X - 40 + u*40, Y, 0, 1); eye(o, X + 60, Y + 210*z, 90*z, X, Y, 14*z); }, function(u, t, o){ put(o, H, X, Y, 1.9, 0); eye(o, X - 40 + u*20, Y + 120*z, 34*z, X, Y, 18*z); }, function(u, t, o){ put(o, H, X, Y, 0, 0); put(o, R, X + 170*z - sm(u*1.3)*100*z, Y, Math.PI, u < .75); eye(o, X + 40, Y + 170*z, 46*z, X + 30*z, Y, 18*z); }, function(u, t, o){ var a = t*1.4; put(o, H, X + Math.cos(a)*46*z, Y + Math.sin(a)*34*z, a + 1.57, 1); put(o, R, X - Math.cos(a)*46*z, Y - Math.sin(a)*34*z, a - 1.57, 1); crowd(o, t); eye(o, X, Y + 220*z, 90*z, X, Y, 14*z); }]};
  return {id:'own' + m.h + m.p + m.w, ic:H.ic, n:m.t, by:'Written by ' + star(), cast:cap1(hn) + ' and ' + R.n, S:Q.S.map(function(s, i){ return [T(s), 7, function(u, t, o){ A.d(o); V[Q.k][i](u, t, o); }]; }), q:[T(Q.q[0]), Q.q[1].map(function(c){ return [c[0], T(c[1])]; }), T(Q.q[2]), T(Q.q[3])]};
}
var IDEA = ['The Shark on the Moon', 'Rex and the Secret Map', 'The Robot Who Loved to Dance', 'A Snowman Under the Sea', 'The Fastest Turtle on Mars', 'Mango Finds a Friend', 'My Car and the Lost Star', 'The Alien Party', 'The Dinosaur Race', 'The Star That Fell in the Sea'];
function find(t){ var m = {}; function f(L, k){ L.forEach(function(q){ if(!m[k] && q.re.test(t)) m[k] = q.k; }); } f(HERO.slice(1), 'h'); if(!m.h && HERO[0].re.test(t)) m.h = 'me'; f(PLACE, 'p'); f(PLOT, 'w'); return m; }
function maker(m0){
  var m = m0 || {t:''}, inp, B; placeShow('🎬 The film studio', 'What should the film be called?', REEL, 'Tell me a title, any title! Then I will make the film. Or roll the dice.', function(b){
    inp = document.createElement('input'); inp.className = 'namein'; inp.maxLength = 34; inp.autocomplete = 'off'; inp.placeholder = 'The Shark on the Moon'; inp.setAttribute('aria-label', 'The title of the film'); inp.value = m.t || ''; b.appendChild(inp); inp.oninput = function(){ read(); draw_(); }; inp.onkeydown = function(e){ e.stopPropagation(); if(e.key === 'Enter') inp.blur(); };
    B = el('div', 'margin:10px 0 4px'); b.appendChild(B); if(!m.h){ m.h = 'me'; m.p = 'town'; m.w = 'pal'; read(); } draw_();
    plBtn(b, '🎲 Give me an idea', function(){ var n = IDEA[rn(IDEA.length)]; if(n === inp.value) n = IDEA[(IDEA.indexOf(n) + 1) % IDEA.length]; inp.value = n; read(1); draw_(); sayEn(n, REEL); }, 'ghost'); plBtn(b, '🎬 Make the film!', go);
  }, REEL);
  function read(all){ var q = find(inp.value); if(all){ m.h = m.p = m.w = ''; } ['h', 'p', 'w'].forEach(function(k, i){ if(q[k]) m[k] = q[k]; else if(!m[k]) m[k] = [HERO, PLACE, PLOT][i][rn([HERO, PLACE, PLOT][i].length)].k; }); }
  function draw_(){ B.innerHTML = ''; [['Who?', HERO, 'h'], ['Where?', PLACE, 'p'], ['What happens?', PLOT, 'w']].forEach(function(r){ var d = el('div', 'margin:6px 0;display:flex;flex-wrap:wrap;align-items:center;justify-content:center'); d.appendChild(el('span', 'font-weight:700;min-width:118px;font-size:16px', r[0])); r[1].forEach(function(q){ var on = m[r[2]] === q.k, c = el('button', 'font-size:25px;width:44px;height:44px;margin:2px;border-radius:12px;padding:0;line-height:1;cursor:pointer;background:rgba(255,255,255,' + (on ? '.32' : '.08') + ');border:3px solid ' + (on ? '#ffd479' : 'transparent'), q.ic); c.type = 'button'; c.setAttribute('aria-label', q.n); c.title = q.n; c.onclick = function(){ m[r[2]] = q.k; Audio_.blip(760); sayEn(q.n, REEL); draw_(); }; d.appendChild(c); }); B.appendChild(d); }); }
  function go(){ var t = inp.value.replace(/[<>]/g, '').trim(), d = data(); if(!t) t = of(HERO, m.h).n + ' ' + of(PLACE, m.p).n; m = {t:t.slice(0, 48), h:m.h, p:m.p, w:m.w}; d.made = d.made.filter(function(q){ return q.t !== m.t; }); d.made.unshift(m); d.made = d.made.slice(0, 8); keep(); Life.remember('film_own', '🎥', 'I made my own film: ' + m.t); play(own(m)); }
}

/* ============================ WHAT IS PLAYING ============================ */
function open_(f){ return f.ok ? f.ok() : !f.need || f.need.some(has); }
function made(id, txt){ var d = data(), f = FILMS.filter(function(q){ return q.id === id; })[0]; if(!f || d.did['f' + id] && id !== 'crash' && id !== 'pal') return; d.did['f' + id] = 1; keep(); setTimeout(function(){ if(scene === 'drive') toast('🎬 ' + (txt ? txt + ' ' : '') + 'There is a new film at the drive-in: ' + (id === 'pal' ? 'a film about your friend' : f.n)); }, 5200); }
API.mem = function(k){ FILMS.forEach(function(f){ if(f.need && f.need.indexOf(k) >= 0) made(f.id); }); if(k === 'gold') deed('gold'); };
API.add = function(k, d){ var s = data(); s.did[k] = 1; keep(); deed(k); FILMS.forEach(function(f){ if(f.need && f.need.indexOf(k) >= 0) made(f.id); }); };
function fill(f){
  var g = has('gold') ? 'And one day, 600 years later, {me} dug it up. The rumor was true!' : 'Is it still there? Nobody has found it yet. Maybe you know where to dig?', q = {}, i; for(i in f) q[i] = f[i]; if(f.id === 'giant') for(i in GIANT) if(GIANT[i] === giant()) q.ic = i;
  if(f.id === 'crash') q.S = crashFilm(data().clip[0]); q.S = q.S.map(function(s){ return [s[0].replace('{gold}', g).replace(/\{me\}/g, star()), s[1], s[2]]; }); return q;
}
function play(f){ var o; try{ o = show(f); }catch(e){ console.error('film', e); } return o; }
function start(f){ if(f.id === 'pal') return pick(); return play(fill(f)); }
function pick(){ var L = data().pals; if(L.length === 1) return play(palFilm(L[0])); L_.menu('movies', 'Which friend?', 'Your friends did great things. Who should we watch?', L.map(function(q){ return [{race:'🏆', help:'💛', truck:'🚛', rocket:'🚀', mars:'🔴', gold:'🧰'}[q.k], q.n, function(){ play(palFilm(q)); }]; })); }
function locked(f){ var p = f.to && PLACES.filter(function(q){ return q.id === f.to; })[0]; placeShow('🎬 Not filmed yet', f.n, REEL, f.how, function(b){ if(p) plBtn(b, '🧭 Show me the way', function(){ var z = p.stop || [p.x + p.w/2, p.y + p.h + 20]; placeLeave(); driveTo(z[0], z[1], p.ic + ' ' + p.name); }); plBtn(b, '🎬 Other films', menu, 'ghost'); }, REEL); }
function tiles(b, L){ var g = el('div'); g.className = 'grid3'; b.appendChild(g); L.forEach(function(q){ var t = el('div'), i = el('span', '', q[0]); t.className = 'tile'; i.className = 'big'; t.appendChild(i); t.appendChild(document.createTextNode(q[1])); if(q[3]) t.style.opacity = .55; t.onclick = function(){ Audio_.blip(760); q[2](); }; g.appendChild(t); }); }
function menu(){
  var d = data(); placeShow(L_.eye('movies'), 'Films about our town', REEL, 'I make films about what really happens here. Do something exciting, and you can see it on the big screen!', function(b){
    tiles(b, [['✍️', 'Make your own film', function(){ maker(); }]].concat(d.made.map(function(m){ return [of(HERO, m.h).ic, m.t, function(){ play(own(m)); }]; })).concat(FILMS.slice().sort(function(x, y){ return (open_(y) ? 1 : 0) - (open_(x) ? 1 : 0); }).map(function(f){ var o = open_(f); return [o ? f.ic : '🔒', f.n + (o && !d.seen[f.id] && f.id !== 'pal' ? ' ✨' : ''), function(){ if(o) start(f); else locked(f); }, !o]; })));
  }, REEL); return true;
}

/* ============================ MODELS ============================ */
API.mesh = function(M, k){
  var i; M.soft = 2;
  if(k === 'sto:shark'){ M.hull([[-34, -3, 6, 3], [-20, -8, 10, 8], [0, -12, 13, 12.5], [22, -10, 12, 11], [38, -4, 9, 7.5], [47, 1, 5, 3]], '#6f8aa0', .8); M.hull([[-26, -5.5, 0, 5], [0, -12.6, -2, 10.5], [24, -10.6, -2, 9], [38, -4.8, 0, 5.4]], '#eef4f7', .8); M.tri([-6, 11, .9], [10, 12, .9], [-10, 27, 0], [0, .2, 1], M.col('#5f788c')); M.tri([-6, 11, -.9], [10, 12, -.9], [-10, 27, 0], [0, .2, -1], M.col('#5f788c')); [-1, 1].forEach(function(s){ M.quad([10, -4, s*9], [22, -4, s*9], [4, -9, s*30], [-2, -9, s*29], [0, 1, 0], M.col('#5f788c')); M.ball(36, 4, s*6.6, 2.1, '#ffffff', 10, 8); M.ball(37, 4.2, s*7.6, 1.3, '#15181c', 8, 6); for(i=0; i<3; i++) M.box(18 + i*3.4, 19 + i*3.4, -2, 5, s*10.9 - .3, s*10.9 + .3, '#4f6678'); }); M.stick([42, -3.4, -4.6], [45.4, -2, 0], .6, '#7a2f3a'); M.stick([42, -3.4, 4.6], [45.4, -2, 0], .6, '#7a2f3a'); for(i=-2; i<3; i++) M.cone(43.6 - Math.abs(i)*.8, -4, -2.2, i*1.9, .1, .8, '#ffffff', 5); }
  else if(k === 'sto:tail'){ M.hull([[-14, -1, 3, .9], [0, -3, 6, 3]], '#6f8aa0', .8); [-1, 1].forEach(function(s){ M.tri([-10, 1, s*.8], [-28, 21, 0], [-16, 3, s*.5], [0, 0, s], M.col('#5f788c')); M.tri([-10, 1, s*.8], [-23, -12, 0], [-16, 1, s*.5], [0, 0, s], M.col('#5f788c')); }); }
  else if(k === 'sto:chest' || k === 'sto:open'){ M.rbox(-10, 10, 0, 11, -15, 15, 1.4, M.col('#8a5a2c')); [-11, 11].forEach(function(z){ M.box(-10.6, 10.6, 0, 11.4, z - 1.2, z + 1.2, '#e0b23f'); }); if(k === 'sto:chest'){ M.rbox(-10, 10, 11, 18, -15, 15, 3, M.col('#9a6836')); M.box(10, 11.4, 8, 14, -2.4, 2.4, '#ffd23f'); [-11, 11].forEach(function(z){ M.box(-10.4, 10.4, 11, 18.4, z - 1.2, z + 1.2, '#e0b23f'); }); } else { M.box(-14, -10, 11, 29, -15, 15, '#9a6836'); M.em = 1; for(i=0; i<16; i++) M.ball(-6 + (i*5) % 13, 11 + i % 3*1.4, -11 + (i*7) % 23, 2.6, i % 4 ? '#ffd23f' : '#ffe98a', 8, 5); M.em = 0; } }
  else if(k === 'sto:ship'){ M.hull([[-70, 14, 46, 14], [-50, 0, 40, 22], [0, -6, 30, 26], [46, -2, 34, 18], [74, 16, 42, 3]], '#7a5230', .6); M.box(-66, -40, 40, 54, -14, 14, '#8a6236'); [-34, 8, 44].forEach(function(x, n){ var h = [96, 124, 90][n]; M.cone(x, 26, h, 0, 2.2, 1.4, '#5a3d22', 8); M.quad([x + 3, h - 12, -26], [x + 3, h - 12, 26], [x + 11, h - 56, 30], [x + 11, h - 56, -30], [1, .1, 0], M.col('#f3ead2')); M.quad([x + 3, h - 12, -26], [x + 3, h - 12, 26], [x + 11, h - 56, 30], [x + 11, h - 56, -30], [-1, .1, 0], M.col('#e2d6b8')); M.stick([x + 2, h - 12, -28], [x + 2, h - 12, 28], 1, '#5a3d22'); }); M.stick([70, 38, 0], [98, 54, 0], 1.5, '#5a3d22'); }
};
API.menu = menu; API.maker = maker; API._ = {FILMS:FILMS, play:play, start:start, own:own, palFilm:palFilm, fill:fill, find:find, HERO:HERO, PLACE:PLACE, PLOT:PLOT, data:data, buf:function(){ return buf; }, made:made};
})();
