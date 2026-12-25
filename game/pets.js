/* ============================================================
   Bubble Town: the pet shop, and pets to take home.

     KINDS   the animals in the shop. `sea` ones live in water
     ART     each animal drawn flat (art) and as a 3D model (mesh)
     SHOP    the room: a big aquarium, six pens, and Mr. Finn. The
             aquarium also holds what the children drew themselves
     PAYING  put down the right coins (smaller numbers on easy)
     CARING  food, brushing, play and tricks. Pets never get sick
             or leave. They are only happy to see you
     WITH ME one pet comes along. On land a sea pet rides in a
             bubble, and under the sea a land pet does
   The shop is a building in the city planner (city.js, 'pets').
   Pets are saved in save.town.life.pets and sent to linked iPads.
   Plain Safari 12 JavaScript, like the other town files.
   ============================================================ */
(function(){
"use strict";
if(window.Pets) return;
var MAX = 8, TAU = Math.PI*2;
var KINDS = {
  puppy:  {n:'Puppy',    cost:18, c:['#d9a066', '#f4efe6', '#6b4a35'], eat:'🦴', eats:'a dog bone', say:'Puppies love to run and play. They need a walk every day.', no:'🍫', why:'Chocolate makes dogs very sick.', snd:[330, 262]},
  kitten: {n:'Kitten',   cost:18, c:['#f0a04b', '#8d95a0', '#f7f2ea'], eat:'🐟', eats:'fish', say:'Kittens sleep a lot. They purr when they are happy.', no:'🍇', why:'Grapes can hurt a cat.', snd:[880, 1040]},
  bunny:  {n:'Bunny',    cost:15, c:['#f7f4ef', '#b98d66', '#9aa2ad'], eat:'🥕', eats:'a carrot', say:'Bunnies hop, and they eat hay and greens. Hold them gently.', no:'🍪', why:'Cookies have too much sugar for a bunny.', snd:[1200, 1500]},
  hamster:{n:'Hamster',  cost:10, c:['#e8b06a', '#cfc7bd', '#a9713f'], eat:'🌻', eats:'sunflower seeds', say:'Hamsters keep food in their cheeks. They wake up at night.', no:'🍭', why:'Candy sticks in their cheeks.', snd:[1600, 1800]},
  turtle: {n:'Turtle',   cost:12, c:['#5fae62', '#7a9a4a', '#4aa39a'], eat:'🍓', eats:'a strawberry', say:'Turtles are slow, and they can live longer than people!', no:'🍞', why:'Bread is not good for turtles.', snd:[196, 220]},
  parrot: {n:'Parrot',   cost:16, c:['#e8453c', '#3d8fe0', '#4db95a'], eat:'🍎', eats:'a piece of apple', say:'Parrots are clever. Some of them learn to say words!', no:'🧂', why:'Salty food is bad for birds.', snd:[1400, 1000]},
  gold:   {n:'Goldfish', cost:6,  sea:1, c:['#ff9a2e', '#ffd23f', '#f25a3c'], eat:'🥣', eats:'fish flakes', say:'Goldfish can learn who feeds them. Just a little food each day!', no:'🍕', why:'Pizza makes the water dirty.', snd:[700, 900]},
  clown:  {n:'Clownfish',cost:8,  sea:1, c:['#ff7a2a', '#2f3440', '#e84a6a'], eat:'🥣', eats:'fish flakes', say:'Clownfish live with sea anemones, and they keep each other safe.', no:'🍔', why:'Fish cannot eat a hamburger.', snd:[740, 980]},
  angel:  {n:'Angelfish',cost:8,  sea:1, c:['#ffd84a', '#6fc3ff', '#c79bff'], eat:'🥣', eats:'fish flakes', say:'Angelfish are tall and flat, so they can hide in the plants.', no:'🍩', why:'Donuts are not for fish.', snd:[660, 990]},
  horse:  {n:'Seahorse', cost:9,  sea:1, c:['#ffb347', '#ff8fb3', '#7fd6c2'], eat:'🍤', eats:'tiny shrimp', say:'A seahorse is a fish! It holds on to plants with its tail.', no:'🌽', why:'Seahorses eat tiny animals, not corn.', snd:[590, 780]},
  octo:   {n:'Octopus',  cost:10, sea:1, c:['#c86be0', '#ff7d6b', '#4fa8e8'], eat:'🍤', eats:'shrimp', say:'An octopus has eight arms and three hearts!', no:'🍦', why:'Ice cream melts in the sea!', snd:[300, 420]}};
var OWN = {n:'My drawing', cost:3, sea:1, eat:'🥣', eats:'magic flakes', say:'', no:'🧦', why:'Nobody eats socks!', snd:[520, 780]};
var LAND = ['puppy', 'kitten', 'bunny', 'hamster', 'turtle', 'parrot'], SEA = ['gold', 'clown', 'angel', 'horse', 'octo'];
var NAMES = ['Biscuit', 'Bubbles', 'Luna', 'Peanut', 'Coco', 'Sunny', 'Mochi', 'Pickle', 'Daisy', 'Pepper', 'Star', 'Waffle', 'Olive', 'Teddy', 'Berry', 'Noodle'];
var KEEPER = {name:'Mr. Finn', skin:'#8d5a3b', hair:'#2a2a30', style:'short', shirt:'#2f8f8a', glasses:1};

/* ============================ SAVED ============================ */
function kd(p){ return KINDS[p.k] || OWN; }
function data(){ var L = Life.saved(); if(!L.pets) L.pets = {own:[], out:0, next:1}; return L.pets; }
function mine(id){ return data().own.filter(function(p){ return p.id === id; })[0] || null; }
function easy(){ return save.mode === 'easy'; }
function price(k){ var c = (KINDS[k] || OWN).cost; return easy() ? Math.max(2, Math.ceil(c/3)) : c; }
function keep(){ persist(); send(); }
function hungry(p){ return Date.now() - (p.fed || 0) > 6*3600e3; }
function hearts(p){ return Math.min(5, 1 + Math.floor((p.love || 0)/3)); }
function rnd1(a){ return a[Math.floor(Math.random()*a.length)]; }
/* a drawing with fewer points, so it saves and travels fast */
function thin(s){ var n = 0, L = s.slice(0, 40), st; L.forEach(function(q){ n += q.p.length/2; }); st = Math.max(1, Math.ceil(n/300)); return L.map(function(q){ var p = [], i, m = q.p.length; for(i=0; i<m; i+=2) if((i/2) % st === 0 || i >= m - 2) p.push(q.p[i], q.p[i+1]); return {c:q.c, w:q.w, p:p}; }); }

/* ---- linked iPads: what the others have ---- */
var theirs = {};
function num(v, a, b){ return typeof v === 'number' && isFinite(v) ? Math.max(a, Math.min(b, v)) : a; }
function okDraw(s){ if(!Array.isArray(s) || !s.length) return null; var L = []; s.slice(0, 40).forEach(function(q){ if(q && Array.isArray(q.p) && q.p.length < 700 && /^#[0-9a-f]{3,8}$/i.test(q.c)) L.push({c:q.c, w:num(q.w, 1, 200), p:q.p.map(function(v){ return num(v, 0, 1000); })}); }); return L.length ? L : null; }
function okPet(p){ if(!p || typeof p !== 'object') return null; var o = {id:num(p.id, 0, 1e6), k:typeof p.k === 'string' && Object.prototype.hasOwnProperty.call(KINDS, p.k) ? p.k : 'draw', c:Math.floor(num(p.c, 0, 2)), n:String(p.n || '').slice(0, 10), love:num(p.love, 0, 999), ph:num(p.ph, 0, 9), fed:Date.now()}; if(o.k === 'draw' && !(o.s = okDraw(p.s))) return null; return o; }
function pack(){ return {k:'pets', own:data().own.map(function(p){ return {id:p.id, k:p.k, c:p.c, n:p.n, love:p.love, ph:p.ph, s:p.s}; }), tank:save.creatures.map(function(c){ return {id:1, k:'draw', ph:c.ph, s:thin(c.s)}; })}; }
function send(){ try{ if(save) netBroadcast(pack()); }catch(e){ console.error('pets', e); } }
function got(role, d){ var o = {own:[], tank:[]}; ['own', 'tank'].forEach(function(k){ if(Array.isArray(d[k])) d[k].slice(0, MAX).forEach(function(p){ p = okPet(p); if(p) o[k].push(p); }); }); theirs[role] = o; try{ localStorage.setItem('btplay.pets.' + role, JSON.stringify(o)); }catch(e){} if(API.on) stock(); }
function other(role){ if(!theirs[role]){ theirs[role] = {own:[], tank:[]}; try{ var o = JSON.parse(localStorage.getItem('btplay.pets.' + role) || 'null'); if(o && o.own){ theirs[role] = {own:o.own.map(okPet).filter(Boolean), tank:(o.tank || []).map(okPet).filter(Boolean)}; } }catch(e){} } return theirs[role]; }
function of(role){ return role === P ? data().own : other(role).own; }

/* ============================ ART ============================
   Every animal looks to the right. Land pets stand on y = 0, sea
   pets are around the middle. One unit is about as tall as a puppy */
function shade(c, k){ var n = parseInt(c.slice(1), 16), f = function(v){ v = k < 0 ? v*(1 + k) : v + (255 - v)*k; return Math.round(v); }; return 'rgb(' + f(n >> 16) + ',' + f(n >> 8 & 255) + ',' + f(n & 255) + ')'; }
function art(g, p, x, y, s, t, o){
  o = o || {}; var k = p.k, q = kd(p), ph = p.ph || 0;
  if(k === 'draw'){ g.save(); g.translate(x, y); if(o.flip) g.rotate(o.flip); if(o.dir < 0) g.scale(-1, 1); drawCreature(g, {s:p.s, ph:ph}, 0, 0, s*1.7, t + ph); g.restore(); return; }
  var c = q.c[p.c || 0], dk = shade(c, -.25), lt = shade(c, .45), bl = Math.sin(t*.9 + ph) > .97 ? .12 : 1, w = o.mv ? Math.sin(t*11 + ph) : 0, br = Math.sin(t*2.4 + ph)*.012;
  function E(ex, ey, rx, ry, col, r){ g.fillStyle = col; g.beginPath(); g.ellipse(ex, ey, Math.abs(rx), Math.abs(ry), r || 0, 0, 7); g.fill(); }
  function L(x0, y0, x1, y1, wd, col){ g.strokeStyle = col; g.lineWidth = wd; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
  function T(pts, col){ g.fillStyle = col; g.beginPath(); pts.forEach(function(v, i){ i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1]); }); g.closePath(); g.fill(); }
  function Q(pts, col, wd){ g.beginPath(); g.moveTo(pts[0], pts[1]); for(var i=2; i<pts.length; i+=4) g.quadraticCurveTo(pts[i], pts[i+1], pts[i+2], pts[i+3]); if(wd){ g.strokeStyle = col; g.lineWidth = wd; g.lineCap = 'round'; g.stroke(); } else { g.fillStyle = col; g.fill(); } }
  function eye(ex, ey, r){ if(o.happy){ g.strokeStyle = '#23262e'; g.lineWidth = r*.5; g.lineCap = 'round'; g.beginPath(); g.arc(ex, ey + r*.4, r*.9, Math.PI*1.1, Math.PI*1.9); g.stroke(); return; } E(ex, ey, r, r*bl, '#23262e'); if(bl > .5) E(ex + r*.3, ey - r*.35, r*.35, r*.35, '#ffffff'); }
  g.save(); g.translate(x, y - (o.h || 0)*s); if(o.flip){ g.translate(0, q.sea ? 0 : -s*.4); g.rotate(o.flip); g.translate(0, q.sea ? 0 : s*.4); } g.scale(s*(o.dir < 0 ? -1 : 1), s); g.lineJoin = 'round';
  if(k === 'puppy' || k === 'kitten'){
    var cat = k === 'kitten', wag = Math.sin(t*(o.happy ? 16 : 7) + ph)*.12; if(cat) Q([-.36, -.36, -.72, -.34, -.62, -.72 + wag*.6], dk, .085); else Q([-.36, -.42, -.52, -.5, -.6 + wag, -.72], dk, .1);
    [[-.27, w], [.2, -w]].forEach(function(l){ L(l[0], -.24, l[0] + l[1]*.1, -.05, .11, dk); }); E(-.03, -.38, .38, .215 + br, c); E(.02, -.29, .25, .1, lt); [[-.2, -w], [.27, w]].forEach(function(l){ L(l[0], -.24, l[0] + l[1]*.1, -.05, .12, c); E(l[0] + l[1]*.1 + .025, -.035, .075, .045, lt); });
    if(cat){ [-.17, -.04, .09].forEach(function(z){ Q([z, -.585, z + .03, -.5, z, -.44], dk, .04); }); T([[.18, -.82], [.2, -1.08], [.36, -.92]], c); T([[.42, -.93], [.58, -1.08], [.58, -.8]], c); T([[.22, -.87], [.235, -1], [.32, -.91]], '#ffb3b8'); T([[.47, -.92], [.55, -1], [.55, -.86]], '#ffb3b8'); }
    E(.38, -.72, .265, .235, c); if(!cat) E(.29, -.8, .1, .1, dk); E(cat ? .45 : .5, -.63, cat ? .13 : .165, .1, lt); eye(.33, -.74, .042); eye(.54, -.74, .042);
    if(cat){ T([[.43, -.68], [.5, -.68], [.465, -.64]], '#ff7f8c'); [[-1, 0], [-1, .04], [1, 0], [1, .04]].forEach(function(v){ L(.465 + v[0]*.12, -.63 + v[1], .465 + v[0]*.27, -.645 + v[1]*1.7, .01, 'rgba(40,40,50,.55)'); }); }
    else { E(.57, -.685, .052, .04, '#23262e'); if(o.happy || Math.sin(t*.7 + ph) > .2) E(.55, -.545, .045, .07, '#ff7f8c'); Q([.2, -.92, .02, -.86, .12, -.56, .26, -.62, .26, -.86], dk); }
    L(.24, -.53, .46, -.5, .055, '#e8453c'); E(.36, -.475, .04, .04, '#ffd23f'); }
  else if(k === 'bunny'){ E(-.36, -.26, .11, .11, '#ffffff'); E(-.06, -.27, .33, .25 + br, c); E(-.13, -.12, .2, .12, dk); E(-.1, -.12, .18, .1, c); E(-.02, -.035, .17, .05, lt); E(.2, -.05, .09, .05, lt); [[.16, -.18], [.3, .06]].forEach(function(e){ var r = e[1] + Math.sin(t*1.6 + ph + e[0]*9)*.05; g.save(); g.translate(e[0] + .02, -.6); g.rotate(r); E(0, -.24, .068, .25, c); E(0, -.23, .035, .18, '#ffb9c2'); g.restore(); }); E(.24, -.48, .2, .185, c); E(.36, -.42, .09, .07, lt); eye(.27, -.51, .038); T([[.38, -.475], [.44, -.475], [.41, -.445]], '#ff7f8c'); L(.41, -.44, .41, -.4, .012, '#7a6058'); }
  else if(k === 'hamster'){ E(-.02, -.27, .34, .265 + br, c); E(.04, -.18, .24, .16, '#fff6e8'); E(-.02, -.53, .075, .075, dk); E(-.015, -.525, .042, .042, '#ffb9c2'); E(.2, -.53, .075, .075, dk); E(.2, -.525, .042, .042, '#ffb9c2'); E(.27, -.28, .1 + Math.sin(t*3 + ph)*.012, .09, '#fff6e8'); eye(.09, -.36, .04); eye(.27, -.37, .04); E(.225, -.305, .028, .022, '#ff7f8c'); E(.14, -.15, .055, .035, '#ffb9c2'); E(.26, -.15, .055, .035, '#ffb9c2'); E(-.12 + w*.04, -.02, .08, .03, '#ffb9c2'); E(.13 - w*.04, -.02, .08, .03, '#ffb9c2'); }
  else if(k === 'turtle'){ E(-.24 + w*.05, -.06, .1, .065, c); E(.2 - w*.05, -.06, .1, .065, c); T([[-.36, -.14], [-.52, -.09], [-.36, -.08]], c); L(.3, -.17, .44, -.33, .13, c); E(.48, -.37, .125, .105, c); eye(.52, -.4, .033); L(.52, -.325, .585, -.34, .014, dk); g.fillStyle = '#8a5f35'; g.beginPath(); g.arc(-.02, -.12, .37, Math.PI, 0); g.fill(); [[-.2, -.24], [-.02, -.36], [.16, -.24], [-.02, -.18]].forEach(function(v){ E(v[0], v[1], .085, .075, '#b98a4e'); }); L(-.38, -.115, .34, -.115, .06, '#d9b070'); }
  else if(k === 'parrot'){ T([[-.16, -.2], [-.3, .02], [-.12, -.02]], shade(c, -.35)); T([[-.12, -.2], [-.2, .06], [-.03, -.04]], '#ffd23f'); L(-.02, -.12, -.02, -.01, .035, '#8a7a6a'); L(.09, -.12, .09, -.01, .035, '#8a7a6a'); E(0, -.4, .2, .3 + br, c, .12); E(.08, -.34, .11, .2, lt, .1); var fl = o.mv ? Math.abs(Math.sin(t*14))*.9 : Math.sin(t*1.5 + ph)*.05; g.save(); g.translate(-.06, -.52); g.rotate(fl); E(-.03, .16, .1, .21, dk, .15); E(-.05, .25, .06, .13, '#ffd23f', .2); g.restore(); E(.08, -.76, .175, .165, c); E(.14, -.74, .09, .085, '#ffffff'); eye(.14, -.76, .036); Q([.21, -.82, .4, -.82, .33, -.62, .27, -.7, .2, -.7], '#3a3f48'); T([[-.02, -.88], [-.12, -1.02], [.06, -.92]], '#ffd23f'); }
  else if(k === 'gold' || k === 'clown'){ var tl = Math.sin(t*6 + ph)*.1, cl = k === 'clown', fc = cl ? c : lt; Q([-.26, 0, -.5, -.3 + tl, -.62, -.24 + tl, -.5, tl, -.62, .26 + tl, -.46, .26 + tl, -.26, 0], fc); Q([-.12, -.2, 0, -.42, .2, -.2], fc); Q([-.05, .2, -.02, .38, .12, .2], fc); E(0, 0, .37, .25 + br, c); if(cl){ g.save(); g.beginPath(); g.ellipse(0, 0, .37, .25, 0, 0, 7); g.clip(); [[.13, .055], [-.12, .06], [-.31, .035]].forEach(function(v){ L(v[0], -.3, v[0], .3, v[1]*2 + .025, '#23262e'); L(v[0], -.3, v[0], .3, v[1]*2, '#ffffff'); }); g.restore(); } else { E(-.03, -.07, .24, .09, lt); } g.save(); g.translate(.02, .06); g.rotate(.5 + Math.sin(t*5 + ph)*.3); E(-.07, 0, .1, .05, cl ? dk : lt); g.restore(); eye(.24, -.05, .045); g.strokeStyle = '#8a3a2a'; g.lineWidth = .018; g.beginPath(); g.arc(.31, .05, .05, .4, 2); g.stroke(); E(.2, .06, .035, .025, 'rgba(255,110,120,.6)'); }
  else if(k === 'angel'){ var a2 = Math.sin(t*4 + ph)*.05; T([[-.2, 0], [-.46, -.2 + a2], [-.4, a2], [-.46, .2 + a2]], lt); Q([.12, -.2, -.1, -.4, -.3 + a2, -.72, -.22, -.3, -.2, -.05], c); Q([.12, .2, -.1, .4, -.3 + a2, .72, -.22, .3, -.2, .05], c); T([[.38, 0], [.05, -.33], [-.24, 0], [.05, .33]], c); E(.02, 0, .25, .24, c); L(.15, -.24, .15, .24, .05, dk); L(-.03, -.4, -.03, .4, .06, dk); E(.05, .5, .02, .2, lt, -.3); eye(.24, -.04, .042); E(.35, .03, .03, .022, dk); }
  else if(k === 'horse'){ Q([.0, -.3, .2, -.1, .06, .12, -.06, .34, .04, .46, .16, .5, .15, .38, .1, .32, .06, .38], c, .13); E(.04, -.06, .15, .2, c); E(.08, -.03, .09, .14, lt); for(var i=0; i<4; i++) L(.0, -.16 + i*.075, .15, -.16 + i*.075, .014, dk); g.save(); g.translate(-.1, -.06); g.rotate(Math.sin(t*12 + ph)*.3); T([[0, -.08], [-.17, -.1], [-.17, .08], [0, .08]], lt); g.restore(); E(.03, -.4, .145, .13, c); L(.12, -.37, .31, -.32, .075, c); [[-.08, -.5], [0, -.56], [.08, -.53]].forEach(function(v){ T([[v[0] - .035, v[1] + .06], [v[0], v[1] - .08], [v[0] + .04, v[1] + .05]], dk); }); eye(.07, -.42, .038); }
  else if(k === 'octo'){ for(i=0; i<8; i++){ var u = (i - 3.5)/3.5, sw = Math.sin(t*3 + i*.9 + ph)*.07; Q([u*.17, .05, u*.3 + sw, .25, u*.38 - sw, .42 - Math.abs(u)*.08], i % 2 ? c : dk, .085); } E(0, -.14, .3, .3 + br*2, c); E(-.1, -.27, .1, .07, lt, -.5); eye(.0, -.1, .05); eye(.2, -.1, .05); g.strokeStyle = '#5a2a5a'; g.lineWidth = .02; g.beginPath(); g.arc(.1, -.02, .06, .3, 2.8); g.stroke(); E(-.07, -.02, .04, .028, 'rgba(255,120,140,.7)'); E(.255, -.02, .035, .026, 'rgba(255,120,140,.7)'); }
  g.restore();
}
/* a pet away from home air (or water) rides in a bubble */
function bubble(g, p, x, y, r, t, o){
  g.save(); g.fillStyle = 'rgba(120,215,245,.28)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore();
  var sea = kd(p).sea; art(g, p, x, sea ? y : y + r*.55, r*(sea ? 1.25 : 1.12), t, o); g.save(); g.strokeStyle = 'rgba(235,252,255,.9)'; g.lineWidth = Math.max(1.2, r*.06); g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.lineWidth = Math.max(1.5, r*.1); g.lineCap = 'round'; g.beginPath(); g.arc(x, y, r*.78, 3.5, 4.3); g.stroke(); g.restore();
}
/* the same land animals as little models. x is forward */
function mesh(M, k, ci){
  var c = KINDS[k].c[ci || 0], dk = hex(c, -.25), lt = hex(c, .45), I = '#22262e';
  function legs(x0, x1, z, h, w, col){ [[x0, -z], [x1, -z], [x0, z], [x1, z]].forEach(function(p){ M.box(p[0] - w/2, p[0] + w/2, 0, h, p[1] - w/2, p[1] + w/2, col); }); }
  function eyes(x, y, z){ [-1, 1].forEach(function(s){ M.ball(x, y, z*s, .85, I, 6, 4); }); }
  if(k === 'puppy' || k === 'kitten'){ legs(-6, 5, 2.5, 6, 2.5, dk); M.ball(-1, 9, 0, 4.6, c, 0, 0, 0, 1, 4.3, 0); M.ball(-5, 9, 0, 4.2, c); M.ball(4, 9.4, 0, 4.2, c); M.ball(9.5, 15.4, 0, 5, c); eyes(13.4, 16.6, 2.3); M.cone(7.4, 10.4, 11.8, 0, 3.6, 3.4, '#e8453c', 10);
    if(k === 'puppy'){ M.ball(13.4, 13.8, 0, 2.6, lt); M.ball(15.8, 14.6, 0, 1, I, 6, 4); [-1, 1].forEach(function(s){ M.ball(8.6, 15.4, s*4.8, 2, dk, 8, 6, 0, 1, 4, 1.4); }); M.stick([-8, 10, 0], [-13, 17, 0], 1.3, dk); }
    else { M.ball(13.2, 14, 0, 1.9, lt); M.ball(14.9, 14.7, 0, .7, '#ff7f8c', 5, 4); [-1, 1].forEach(function(s){ M.stick([9, 18.4, s*2.9], [8.8, 23, s*3.6], 1.5, c); }); M.stick([-8, 10, 0], [-13, 13, 0], 1.1, dk); M.stick([-13, 13, 0], [-12, 20, 0], 1.1, dk); } }
  else if(k === 'bunny'){ M.ball(-2, 6.4, 0, 6, c); M.ball(-8, 6.4, 0, 2.6, '#ffffff'); M.ball(5, 11.4, 0, 4.4, c); eyes(8.2, 12.4, 2.4); M.ball(9, 10.4, 0, 1.5, lt); M.ball(10.4, 10.9, 0, .6, '#ff7f8c', 5, 4); [-1, 1].forEach(function(s){ M.ball(3.4, 19.4, s*2.2, 1.4, c, 8, 6, 0, 1, 5.6, 1.6); M.ball(4, 19.4, s*2.2, .9, '#ffb9c2', 6, 5, 0, 1, 4, 1); M.ball(1, 1.4, s*3.2, 3.4, lt, 8, 5, 0, 1, 1.5, 1.6); }); }
  else if(k === 'hamster'){ M.ball(0, 6, 0, 6, c); M.ball(2.4, 4.8, 0, 4.8, '#fff6e8'); eyes(5.2, 8, 2.4); M.ball(6.6, 6.4, 0, .7, '#ff7f8c', 5, 4); [-1, 1].forEach(function(s){ M.ball(.6, 11.4, s*3.2, 1.6, dk); M.ball(4.4, 5.6, s*3, 1.9, '#fff6e8'); }); }
  else if(k === 'turtle'){ legs(-5, 5, 4.4, 3.4, 3, c); M.ball(0, 3, 0, 8, '#8a5f35', 0, 0, 0, .5, 7, 7); M.cone(0, 2.4, 4, 0, 8.4, 8.2, '#d9b070', 16); [[0, 9.6, 0], [-4, 7.6, 3], [4, 7.6, 3], [-4, 7.6, -3], [4, 7.6, -3]].forEach(function(p){ M.ball(p[0], p[1], p[2], 1.8, '#b98a4e', 7, 5, 0, 1, .9, 1.8); }); M.ball(10.4, 7, 0, 3.2, c); eyes(12.6, 8, 1.7); }
  else if(k === 'parrot'){ M.ball(0, 9, 0, 4, c, 0, 0, 0, 1, 6, 4); M.ball(1.8, 8.4, 0, 3, lt, 0, 0, 0, 1, 4.4, 2.8); M.ball(1.4, 16, 0, 3.6, c); eyes(4.2, 16.6, 1.9); M.stick([4.4, 15.6, 0], [6.6, 13.8, 0], 1.3, '#3a3f48'); M.stick([-2.5, 5.5, 0], [-6.5, .8, 0], 1.6, dk); [-1, 1].forEach(function(s){ M.ball(-.6, 9.4, s*3.8, 2.6, dk, 8, 6, 0, 1, 4.8, 1.1); M.stick([.4, 3.4, s*1.4], [.6, 0, s*1.4], .5, '#8a7a6a'); }); M.stick([.4, 19, 0], [-1.6, 21.6, 0], .9, '#ffd23f'); }
}
function hex(c, k){ var m = shade(c, k).match(/\d+/g); return '#' + m.map(function(v){ return ('0' + (+v).toString(16)).slice(-2); }).join(''); }

/* ============================ THE SHOP ============================ */
var R = null;                                                // the room, while she is inside
function el(id){ return document.getElementById(id); }
function open(){
  if(!dv2) return; dv2.v = 0; dv2.goal = dv2.auto = null; openLayer(null); API.on = true; R = {x:.5, gx:.5, dir:1, ph:0, then:null, fish:[], pens:[], pops:[]}; stock(); showPads(false); Audio_.tone(1318, .18, 'sine', .09); Audio_.tone(1568, .3, 'sine', .09, .14); Life.remember('petshop', '🐾', 'I went to the pet shop'); bar();
  if(!data().hi){ data().hi = 1; keep(); talk('Welcome to the pet shop! I am Mr. Finn. Tap an animal to meet it. And look in the aquarium: the creatures you draw come and swim in it!'); }
}
function talk(t){ R.say = t; R.sayT = 7; sayEn(t, KEEPER); }
function close(){ if(!API.on) return; API.on = false; R = null; try{ speechSynthesis.cancel(); }catch(e){} if(window.Town3D && Town3D.reset) Town3D.reset(); el('boatBar').dataset.key = ''; if(dv2 && scene === 'drive'){ showPads(true); if(Life.pads) Life.pads(); driveBar(); } }
/* what swims in the aquarium: the shop's fish, what she drew, and what a linked sister drew */
function stock(){
  if(!R) return; var L = SEA.map(function(k, i){ return {p:{k:k, c:i % 3, ph:i*1.7}}; });
  save.creatures.forEach(function(c, i){ L.push({p:{k:'draw', s:c.s, ph:c.ph || i}, me:c, by:P}); }); if(Net.st === 'on') peerList().forEach(function(q){ other(q.role).tank.forEach(function(c){ L.push({p:c, by:q.role}); }); });
  R.fish = L.slice(0, 14).map(function(f, i){ f.i = i; return f; });
}
function bar(){
  var b = el('boatBar'), W = [['x', '🚪 Back to town'], ['draw', '🎨 Draw a new pet']], n = data().own.length; if(n) W.push(['mine', '🐾 My pets (' + n + ')']); var key = 'pets' + W.join(); if(b.dataset.key === key && !b.hidden) return; b.dataset.key = key; b.hidden = false; b.innerHTML = '';
  W.forEach(function(w){ var c = document.createElement('button'); c.type = 'button'; c.className = 'chip'; c.textContent = w[1]; c.onclick = function(e){ e.stopPropagation(); Audio_.blip(700); if(w[0] === 'x') close(); else if(w[0] === 'draw') easel(); else list(); }; b.appendChild(c); });
}
function easel(){ R.easel = 1; openDraw(); }
/* the drawing screen is closed, or a new drawing is alive. Both come from index.html */
function drawOut(){ if(!API.on || !R || !R.easel) return false; R.easel = 0; openLayer(null); showHud(true); showPads(false); stock(); return true; }
function made(){ if(!drawOut()){ send(); return false; } var f = R.fish.filter(function(q){ return q.by === P; }).pop(); if(f){ f.born = 1.6; R.gx = .25; } keep(); Audio_.splash ? Audio_.splash() : Audio_.pop(); toast('✨ Your creature is swimming in the aquarium!'); return true; }

function lay(){
  var land = VW > VH*1.1, top = Math.max(land ? 112 : 158, VH*.17), fl = VH*(land ? .73 : .76), o = {land:land, fl:fl};
  if(land){ o.tank = [VW*.035, top, VW*.5, fl - top - 14]; o.pen = [VW*.565, top, VW*.4, fl - top - 8]; } else { var h = (fl - top)*.5; o.tank = [VW*.05, top, VW*.9, h - 14]; o.pen = [VW*.05, top + h + 4, VW*.9, h - 12]; }
  o.s = Math.min(o.tank[3]/300, o.tank[2]/440); return o;
}
function swim(f, t, B){ var i = f.i, v = .16 + (i % 5)*.035, a = t*v + i*2.1, s = Math.min(B[3]*.2, B[2]*.12)*(f.p.k === 'draw' ? 1.15 : 1), mx = B[2]/2 - s*.8, my = B[3]/2 - s*.75, x = B[0] + B[2]/2 + Math.sin(a)*mx, row = ((i*3) % 7)/6*2 - 1, y = B[1] + B[3]*.48 + row*my*.72 + Math.sin(t*.8 + i)*my*.16; if(f.born > 0){ y = lerp(y, B[1] - s, ease(clamp(f.born, 0, 1))); } return {x:x, y:y, s:s, d:Math.cos(a) >= 0 ? 1 : -1}; }
function penAt(i, B){ var w = B[2]/3, h = B[3]/2; return [B[0] + (i % 3)*w + 4, B[1] + Math.floor(i/3)*h + 4, w - 8, h - 8]; }
function draw(g, t){
  if(!R) return; R.t = t; var o = lay(), B = o.tank, i, k, p, x, y, z, xm = Life.white && Life.white(); g.textBaseline = 'alphabetic';
  // the wall and the floor
  g.fillStyle = '#ffe9c9'; g.fillRect(0, 0, VW, o.fl); g.fillStyle = '#ffdfb0'; for(x=0; x<VW; x+=88) g.fillRect(x, 0, 44, o.fl); g.fillStyle = '#c98f5a'; g.fillRect(0, o.fl, VW, VH - o.fl); g.strokeStyle = 'rgba(90,50,20,.22)'; g.lineWidth = 2; for(i=1; i<6; i++){ y = o.fl + (VH - o.fl)*i*i/30; g.beginPath(); g.moveTo(0, y); g.lineTo(VW, y); g.stroke(); } g.fillStyle = '#8f5f38'; g.fillRect(0, o.fl - 7, VW, 9);
  // the aquarium
  g.fillStyle = '#5b4636'; roundRect(g, B[0] - 10, B[1] - 10, B[2] + 20, o.fl - B[1] + 4, 14); g.fill(); g.save(); roundRect(g, B[0], B[1], B[2], B[3], 10); g.clip(); var w = g.createLinearGradient(0, B[1], 0, B[1] + B[3]); w.addColorStop(0, '#7fe0f2'); w.addColorStop(.6, '#2d9fcb'); w.addColorStop(1, '#1b6f9e'); g.fillStyle = w; g.fillRect(B[0], B[1], B[2], B[3]);
  g.fillStyle = 'rgba(255,255,255,.1)'; for(i=0; i<4; i++){ x = B[0] + B[2]*(i*.27 + .05 + Math.sin(t*.3 + i)*.02); g.beginPath(); g.moveTo(x, B[1]); g.lineTo(x + B[2]*.09, B[1]); g.lineTo(x - B[2]*.03, B[1] + B[3]); g.lineTo(x - B[2]*.17, B[1] + B[3]); g.fill(); }
  y = B[1] + B[3]; g.fillStyle = '#f0d7a0'; g.beginPath(); g.moveTo(B[0], y); for(i=0; i<=12; i++) g.lineTo(B[0] + B[2]*i/12, y - B[3]*(.08 + Math.sin(i*1.3)*.022)); g.lineTo(B[0] + B[2], y); g.fill();
  for(i=0; i<9; i++){ x = B[0] + B[2]*(.05 + i*.112); var ht = B[3]*(.2 + (i*37 % 10)*.022); g.strokeStyle = ['#3fae6a', '#58c98a', '#2f9a7a'][i % 3]; g.lineWidth = Math.max(4, B[2]*.011); g.lineCap = 'round'; if(i % 4 === 2){ g.fillStyle = ['#ff8fa8', '#ffb35c'][i % 8 === 2 ? 0 : 1]; for(k=0; k<5; k++){ g.beginPath(); g.arc(x + (k - 2)*B[2]*.014, y - B[3]*(.09 + (k % 2)*.045), B[2]*.016, 0, 7); g.fill(); } continue; } for(k=0; k<3; k++){ g.beginPath(); g.moveTo(x + k*7, y); g.quadraticCurveTo(x + k*7 + Math.sin(t + i + k)*16, y - ht*.6, x + k*9 - 6 + Math.sin(t*1.2 + i)*14, y - ht*(1 - k*.17)); g.stroke(); } }
  // a little castle
  x = B[0] + B[2]*.8; z = B[3]*.0021; g.fillStyle = '#d6a6c8'; g.fillRect(x - 34*z, y - 90*z, 68*z, 70*z); [-40, 24].forEach(function(q){ g.fillRect(x + q*z, y - 120*z, 18*z, 100*z); g.fillStyle = '#a56a9a'; g.beginPath(); g.moveTo(x + (q - 4)*z, y - 120*z); g.lineTo(x + (q + 9)*z, y - 148*z); g.lineTo(x + (q + 22)*z, y - 120*z); g.fill(); g.fillStyle = '#d6a6c8'; }); g.fillStyle = '#5a3a5a'; g.beginPath(); g.arc(x, y - 44*z, 14*z, Math.PI, 0); g.fill(); g.fillRect(x - 14*z, y - 44*z, 28*z, 24*z);
  for(i=0; i<12; i++){ k = (t*.13 + i*.083) % 1; g.strokeStyle = 'rgba(255,255,255,' + (.7 - k*.5) + ')'; g.lineWidth = 1.6; g.beginPath(); g.arc(B[0] + B[2]*(.12 + (i % 3)*.36) + Math.sin(t*2 + i)*7, y - k*B[3], 3 + i % 4, 0, 7); g.stroke(); }
  R.fish.forEach(function(f){ p = swim(f, t, B); f.q = p; art(g, f.p, p.x, p.y, p.s*(R.over === f ? 1.2 : 1), t, {dir:p.d}); if(f.by){ g.font = Math.round(clamp(p.s*.4, 14, 24)) + 'px serif'; g.textAlign = 'center'; g.fillText(f.by === P ? '⭐' : '💛', p.x, p.y - p.s*.72); } });
  g.fillStyle = 'rgba(255,255,255,.13)'; g.beginPath(); g.moveTo(B[0] + B[2]*.06, B[1]); g.lineTo(B[0] + B[2]*.2, B[1]); g.lineTo(B[0] + B[2]*.08, B[1] + B[3]); g.lineTo(B[0] - B[2]*.06, B[1] + B[3]); g.fill(); g.restore();
  // the pens
  g.fillStyle = '#a8703f'; roundRect(g, o.pen[0] - 4, o.pen[1] - 6, o.pen[2] + 8, o.pen[3] + 10, 12); g.fill();
  LAND.forEach(function(k, i){ var b = penAt(i, o.pen), s = Math.min(b[2]*.62, b[3]*.56), hop = k === 'bunny' ? Math.max(0, Math.sin(t*2.1 + i))*.1 : 0; g.fillStyle = ['#cfeef0', '#ffe0e6', '#e2f3d0', '#fdeabf', '#d5ebf7', '#eadcf7'][i]; roundRect(g, b[0], b[1], b[2], b[3], 10); g.fill(); g.fillStyle = '#ecc873'; g.beginPath(); g.ellipse(b[0] + b[2]/2, b[1] + b[3]*.8, b[2]*.42, b[3]*.1, 0, 0, 7); g.fill(); g.strokeStyle = '#d9ad4e'; g.lineWidth = 2; for(x=0; x<7; x++){ g.beginPath(); g.moveTo(b[0] + b[2]*(.16 + x*.11), b[1] + b[3]*.84); g.lineTo(b[0] + b[2]*(.2 + x*.11), b[1] + b[3]*.78); g.stroke(); }
    art(g, {k:k, c:0, ph:i*2}, b[0] + b[2]*.48 + Math.sin(t*.5 + i*2)*b[2]*.05, b[1] + b[3]*.81, s*(k === 'hamster' || k === 'turtle' ? 1.25 : 1), t, {dir:Math.cos(t*.5 + i*2) > -.3 ? 1 : -1, h:hop}); var tx = price(k) + ' 💰', fs = clamp(b[2]*.14, 12, 19); g.font = '700 ' + fs + 'px Comfortaa, sans-serif'; g.textAlign = 'right'; var tw = g.measureText(tx).width; g.fillStyle = 'rgba(18,50,74,.82)'; roundRect(g, b[0] + b[2] - tw - 16, b[1] + 5, tw + 12, fs + 9, 9); g.fill(); g.fillStyle = '#fff'; g.fillText(tx, b[0] + b[2] - 10, b[1] + 9 + fs*.86); });
  // the people: Mr. Finn, a linked sister, and me with my pet
  z = clamp(Math.min(VH - o.fl, 190)/52, 1.5, 3.4); y = VH - (VH - o.fl)*.32; var fx_ = o.land ? VW*.545 : VW*.86; Life.person(g, fx_, o.fl + (VH - o.fl)*.2, z*.95, KEEPER, {ph:t, dir:R.x*VW > fx_ ? 1 : -1, wave:R.sayT > 5});
  if(Net.st === 'on') peerList().filter(function(q){ return q.s.ps; }).forEach(function(q, i){ var X = VW*(.2 + i*.16); Life.peer(g, X, y, z*.92, Object.assign({}, q.s, {fh:0, x:0, y:0, fx:0, fy:0, rd:''}), t); drawFriendTag(g, X, y - 46*z, q.s); });
  x = VW*R.x; Life.person(g, x, y, z, Life.me(), {ph:R.ph, mv:R.mv, dir:R.dir}); p = data().out && mine(data().out); if(p){ var px = x - R.dir*z*26; if(kd(p).sea) bubble(g, p, px, y - z*17 + Math.sin(t*2)*4, z*10, t, {dir:R.dir}); else art(g, p, px, y + 2, z*17, t, {dir:R.dir, mv:R.mv}); }
  if(R.sayT > 0){ var W = Math.min(VW*.62, 520), bx = clamp(fx_ - W/2, 12, VW - W - 12), ls = wrap(g, R.say, W - 32), H = ls.length*23 + 20, by = o.fl - z*26 - H; g.fillStyle = 'rgba(255,255,255,.96)'; roundRect(g, bx, by, W, H, 14); g.fill(); g.beginPath(); g.moveTo(fx_ - 10, by + H - 1); g.lineTo(fx_, by + H + 13); g.lineTo(fx_ + 10, by + H - 1); g.fill(); g.fillStyle = '#12324a'; g.textAlign = 'center'; ls.forEach(function(q, i){ g.fillText(q, bx + W/2, by + 27 + i*23); }); }
  var ct = '💰 ' + Life.biz().coins; g.font = '700 20px Comfortaa, sans-serif'; g.textAlign = 'left'; var cw = g.measureText(ct).width; g.fillStyle = 'rgba(18,50,74,.82)'; roundRect(g, 14, VH - 50, cw + 26, 36, 14); g.fill(); g.fillStyle = '#fff'; g.fillText(ct, 27, VH - 25);
}
function wrap(g, txt, w){ g.font = '700 17px Nunito, sans-serif'; var L = [], c = ''; txt.split(' ').forEach(function(q){ if(g.measureText(c + ' ' + q).width > w){ L.push(c); c = q; } else c = c ? c + ' ' + q : q; }); L.push(c); return L; }
function tick(dt){
  if(!R || !dv2 || scene !== 'drive') return close(); if(!el('pads').hidden) showPads(false); R.easel = 0; if(R.sayT > 0) R.sayT -= dt; R.fish.forEach(function(f){ if(f.born > 0) f.born -= dt; });
  var d = R.gx - R.x, sp = dt*Math.min(.6, 420/VW); R.mv = Math.abs(d) > .004; if(R.mv){ R.dir = d > 0 ? 1 : -1; R.x += clamp(d, -sp, sp); R.ph += dt; } else if(R.then){ var f = R.then; R.then = null; f(); } bar();
}
function down(e){
  if(!R) return; var x = e.clientX, y = e.clientY, o = lay(), b = null, bd = 1e9, i; R.fish.forEach(function(f){ if(!f.q) return; var d = Math.hypot(f.q.x - x, f.q.y - y); if(d < Math.max(34, f.q.s*.8) && d < bd){ bd = d; b = f; } });
  if(b){ Audio_.pop(); R.over = b; R.gx = clamp(x/VW, .06, .94); R.then = function(){ R.over = null; meet(b.p, b); }; return; }
  for(i=0; i<6; i++){ var q = penAt(i, o.pen); if(x > q[0] && x < q[0] + q[2] && y > q[1] && y < q[1] + q[3]){ sound(LAND[i]); R.gx = clamp(x/VW, .06, .94); R.then = (function(k){ return function(){ meet({k:k, c:0, ph:1}); }; })(LAND[i]); return; } }
  R.then = null; R.gx = clamp(x/VW, .05, .95);
}
function sound(k){ var s = (KINDS[k] || OWN).snd; Audio_.sweep(s[0], s[1], .14, 'triangle', .09); setTimeout(function(){ Audio_.sweep(s[0]*1.05, s[1]*1.05, .14, 'triangle', .08); }, 190); }

/* ============================ PANELS ============================ */
/* a small moving picture of one pet, inside a card */
function stage(box, p, h, ctr){
  var c = document.createElement('canvas'), A = {act:'', t:0, p:p}, W = 360, H = h || 190; c.width = W*2; c.height = H*2; c.style.cssText = 'display:block;width:100%;max-width:' + W + 'px;border-radius:16px;margin:6px ' + (ctr ? 'auto' : '0'); box.appendChild(c); var g = c.getContext('2d'), last = 0, sea = kd(p).sea;
  function frame(){ if(!document.body.contains(c) || !c.offsetParent) return; requestAnimationFrame(frame); var t = performance.now()/1000, dt = Math.min(.1, t - last), k, i, dir = 1, o = {}, x = W*.5, y = sea ? H*.52 : H*.84, s = sea ? H*.5 : H*.62; if(dt < .03) return; last = t; g.setTransform(2, 0, 0, 2, 0, 0); g.fillStyle = sea ? '#2d9fcb' : '#e2f3d0'; g.fillRect(0, 0, W, H); if(sea){ g.fillStyle = '#f0d7a0'; g.fillRect(0, H*.9, W, H*.1); } else { g.fillStyle = '#9ed07a'; g.fillRect(0, H*.74, W, H*.26); }
    if(A.act){ A.t += dt; k = A.t/(A.act === 'eat' ? 2.4 : 1.6); if(k >= 1){ A.act = ''; } else { o.happy = 1; if(A.act === 'hop') o.h = Math.abs(Math.sin(k*Math.PI*3))*.3; if(A.act === 'spin') dir = Math.floor(k*10) % 2 ? -1 : 1; if(A.act === 'flip'){ o.h = Math.sin(k*Math.PI)*.45; o.flip = k*TAU; } if(A.act === 'brush') x += Math.sin(k*18)*4; } }
    x += Math.sin(t*.7)*14; if(sea) y += Math.sin(t*1.6)*6; o.dir = dir; art(g, A.p, x, y, s, t, o); g.textAlign = 'center';
    if(A.act === 'eat'){ g.font = '34px serif'; g.globalAlpha = 1 - k; g.fillText(A.food, x + s*.62, y - (sea ? -8 : s*.35)); g.globalAlpha = 1; } if(A.act === 'brush') for(i=0; i<5; i++){ g.font = '20px serif'; g.fillText('✨', x + Math.cos(i*1.3 + k*5)*s*.6, y - (sea ? 0 : s*.4) + Math.sin(i*2 + k*5)*s*.4); }
    if(A.act) for(i=0; i<4; i++){ var u = (k*1.4 + i*.25) % 1; g.globalAlpha = 1 - u; g.font = '22px serif'; g.fillText('❤️', x + (i - 1.5)*30, y - s*.7 - u*40 + (sea ? s*.3 : 0)); } g.globalAlpha = 1; }
  requestAnimationFrame(frame); A.go = function(a, food){ A.act = a; A.t = 0; A.food = food; sound(p.k); }; return A;
}
function note(b, t){ var p = document.createElement('p'); p.className = 'note'; p.textContent = t; b.appendChild(p); return p; }
function meet(p, f){
  var q = kd(p), cost = price(p.k), D = data(), dw = p.k === 'draw', own = dw && f && f.by === P, nm = dw ? own ? 'Your own creature' : 'A creature by ' + diverName(playerDef(f.by)) : q.n;
  placeShow('🐾 Pet shop', nm, KEEPER, dw ? (own ? 'You drew this one! It would love to live at your house.' : diverName(playerDef(f.by)) + ' drew this one. Isn’t it wonderful?') + ' It costs ' + cost + ' coins.' : q.say + ' It costs ' + cost + ' coins.', function(b){
    var pet = {k:p.k, c:p.c || 0, ph:p.ph, s:p.s}, A = stage(b, pet), row; if(q.c){ row = document.createElement('div'); row.style.cssText = 'margin:4px 0 8px'; b.appendChild(row); q.c.forEach(function(c, i){ var s = document.createElement('button'); s.type = 'button'; s.setAttribute('aria-label', 'Color ' + (i + 1)); s.style.cssText = 'width:46px;height:46px;border-radius:23px;margin-right:12px;background:' + c + ';border:4px solid ' + (i === pet.c ? '#ffd23f' : 'rgba(255,255,255,.35)'); s.onclick = function(){ pet.c = i; Audio_.blip(600 + i*120); Array.prototype.forEach.call(row.children, function(x, j){ x.style.borderColor = j === i ? '#ffd23f' : 'rgba(255,255,255,.35)'; }); }; row.appendChild(s); }); }
    if(D.own.length >= MAX) note(b, 'You have ' + MAX + ' pets, and your house is full. Take good care of them!');
    else if(Life.biz().coins < cost) note(b, 'You have ' + Life.biz().coins + ' coins. ' + cost + ' − ' + Life.biz().coins + ' = ' + (cost - Life.biz().coins) + ' more to go. Lemonade and missions earn coins!');
    else plBtn(b, '💛 Take it home (' + cost + ' 💰)', function(){ pay(pet, f, cost); });
    plBtn(b, '👋 Pet it', function(){ A.go('hop'); }, 'ghost'); });
}
/* put the right coins on the counter */
function pay(pet, f, cost){
  var on = [], e = easy(), C = e ? [1, 2] : cost > 9 ? [1, 5, 10] : [1, 2, 5], done = false;
  placeShow('💰 Pay Mr. Finn', cost + ' coins, please', KEEPER, 'It costs ' + cost + ' coins. ' + (e ? 'Tap the coins and count with me!' : 'Which coins make ' + cost + '?'), function(b){
    var pile = document.createElement('div'), row = document.createElement('div'); pile.style.cssText = 'min-height:64px;padding:8px;border-radius:14px;background:rgba(255,255,255,.1);margin:6px 0 10px;font:700 26px Comfortaa,sans-serif'; b.appendChild(pile); b.appendChild(row);
    function coin(v, fn){ var c = document.createElement('button'); c.type = 'button'; c.textContent = v; var s = v === 10 ? 64 : v === 5 ? 58 : v === 2 ? 54 : 50; c.style.cssText = 'width:' + s + 'px;height:' + s + 'px;border-radius:50%;margin:3px 6px 3px 0;border:4px solid #d99a1c;background:#ffd23f;color:#7a4a08;font:700 22px Comfortaa,sans-serif;vertical-align:middle'; c.onclick = fn; return c; }
    function sum(){ return on.reduce(function(a, v){ return a + v; }, 0); }
    function show(){ pile.innerHTML = ''; on.forEach(function(v, i){ pile.appendChild(coin(v, function(){ if(done) return; on.splice(i, 1); Audio_.blip(400); show(); })); }); var s = document.createElement('span'); s.textContent = on.length ? ' = ' + sum() : 'Tap coins to put them here'; if(!on.length) s.style.cssText = 'font-size:17px;opacity:.8;line-height:48px'; pile.appendChild(s); }
    C.forEach(function(v){ row.appendChild(coin(v, function(){ if(done) return; if(sum() + v > cost){ Audio_.nope(); placeSay(sum() + ' and ' + v + ' is ' + (sum() + v) + '. That is too many. You need ' + (cost - sum()) + ' more.'); return; } on.push(v); Audio_.pop(); show(); var s = sum(); if(s < cost){ if(e) sayEn(String(s), KEEPER); return; } done = true; Audio_.great(); sayEn(e ? s + '! That is right!' : on.join(' plus ') + ' is ' + s + '. Perfect!', KEEPER); setTimeout(function(){ buy(pet, f, cost); }, 900); })); });
    show(); });
}
function buy(pet, f, cost){
  var D = data(); if(Life.biz().coins < cost || D.own.length >= MAX) return; Life.biz().coins -= cost; var o = {id:D.next++, k:pet.k, c:pet.c, ph:pet.ph || Math.random()*9, love:0, fed:Date.now(), n:''}; if(pet.k === 'draw'){ o.s = thin(pet.s); if(f && f.me){ var i = save.creatures.indexOf(f.me); if(i >= 0) save.creatures.splice(i, 1); } }
  var used = D.own.map(function(p){ return p.n; }), L = NAMES.filter(function(n){ return used.indexOf(n) < 0; }); o.n = rnd1(L); D.own.push(o); D.out = o.id; keep(); stock(); Life.remember('pet1', '🐾', 'I got my first pet, a ' + (o.k === 'draw' ? 'creature I drew' : kd(o).n.toLowerCase())); name(o, true);
}
/* a pet from the art shop moves in */
function adopt(s, n){ var D = data(); if(D.own.length >= MAX) return false; var o = {id:D.next++, k:'draw', ph:Math.random()*9, love:0, fed:Date.now(), n:String(n).slice(0, 10), s:thin(s)}; D.own.push(o); D.out = o.id; keep(); return true; }
function name(o, first){
  placeShow('🐾 ' + (first ? 'Welcome home!' : 'A new name'), 'What is its name?', first ? KEEPER : null, 'What will you call your ' + (o.k === 'draw' ? 'creature' : kd(o).n.toLowerCase()) + '? Pick a name, or type one.', function(b){
    stage(b, o, 150).go('hop'); var L = [o.n], q = document.createElement('input'), n; while(L.length < 6){ n = rnd1(NAMES); if(L.indexOf(n) < 0) L.push(n); }
    function pick(v){ v = String(v || '').replace(/\s+/g, ' ').trim().slice(0, 10); if(v) o.n = v; keep(); placeLeave(); Audio_.great(); toast('💛 ' + o.n + (first ? ' is coming with you!' : '! What a good name')); sayEn('Hello, ' + o.n + '!'); }
    L.forEach(function(v){ plBtn(b, v, function(){ pick(v); }); }); var r = document.createElement('div'); r.style.marginTop = '10px'; q.type = 'text'; q.maxLength = 10; q.placeholder = 'Type a name'; q.setAttribute('aria-label', 'Pet name'); q.style.cssText = 'font:700 18px Nunito,sans-serif;padding:10px 12px;border-radius:12px;border:2px solid rgba(125,240,255,.5);background:#fff;color:#12324a;width:170px;margin-right:8px'; r.appendChild(q); b.appendChild(r); plBtn(r, 'OK', function(){ pick(q.value); }); });
}
function list(){
  var D = data(); placeShow('🐾 My pets', 'My pets', null, D.own.length ? 'Tap a pet to feed it, brush it and play.' : 'You have no pets yet. Go to the pet shop!', function(b){
    var gr = document.createElement('div'); gr.className = 'grid3'; b.appendChild(gr); D.own.forEach(function(p){ var t = document.createElement('div'), c = document.createElement('canvas'), g = c.getContext('2d'); t.className = 'tile'; c.width = c.height = 180; c.style.cssText = 'width:90px;height:90px'; g.scale(2, 2); art(g, p, kd(p).sea ? 45 : 41, kd(p).sea ? 46 : 78, kd(p).sea ? 56 : 58, 1); t.appendChild(c); t.appendChild(document.createElement('br')); t.appendChild(document.createTextNode(p.n)); var s = document.createElement('span'); s.className = 'cost'; s.textContent = hungry(p) ? kd(p).eat + ' Hungry' : D.out === p.id ? '👟 With you' : '🏡 At home'; t.appendChild(s); t.onclick = function(){ Audio_.blip(700); townCare(p); }; gr.appendChild(t); }); });
}
function townCare(p){ placeShow('🐾 ' + (p.k === 'draw' ? 'My creature' : kd(p).n), p.n, null, hello(p), function(b){ care(p, b, {btn:plBtn, say:placeSay, again:function(){ townCare(p); }, name:function(){ name(p); }}); plBtn(b, '‹ My pets', list, 'ghost'); }); }
function hello(p){ return hungry(p) ? p.n + ' is hungry. What does it eat?' : p.n + ' is so happy to see you!'; }
/* the caring part of a card: in town and in the house */
function care(p, b, ui){
  var D = data(), q = kd(p), A = stage(b, p, 170, ui.mid), h = note(b, ''), foods = null, fr, n = hearts(p); h.style.fontSize = '20px';
  function hs(){ var s = '', i; for(i=0; i<5; i++) s += i < hearts(p) ? '❤️' : '♡'; h.textContent = s; }
  function love(a){ var was = hearts(p), d = dayKey(); p.at = p.at || {}; if(!(Date.now() - (p.at[a] || 0) < 60000)){ p.at[a] = Date.now(); p.love = (p.love || 0) + 1; } if(D.day !== d){ D.day = d; save.pearls += 3; updateHud(); toast('💛 You took care of your pet today. +3 pearls'); } keep(); hs(); if(hearts(p) > was){ var m = hearts(p) === 2 ? p.n + ' learned to spin!' : hearts(p) === 4 ? p.n + ' learned to do a flip!' : p.n + ' loves you even more!'; ui.say(m); Audio_.great(); setTimeout(function(){ if(document.body.contains(h) && h.offsetParent && (hearts(p) === 2 || hearts(p) === 4)) ui.again(); }, 2600); return true; } return false; }
  hs();
  fr = document.createElement('div'); b.appendChild(fr);
  ui.btn(b, '🥣 Feed', function(){ if(foods) return; foods = 1; ui.say('What does ' + p.n + ' eat?'); var F = [q.eat, q.no, rnd1(['🎈', '⚽', '🧦', '🎩'])], j = Math.floor(Math.random()*3), w = F[0]; F[0] = F[j]; F[j] = w; F.forEach(function(f){ var x = ui.btn(fr, f, function(){ if(f === q.eat){ fr.innerHTML = ''; foods = null; p.fed = Date.now(); A.go('eat', f); if(!love('eat')) ui.say('Yum! ' + p.n + ' loves ' + q.eats + '.'); } else { Audio_.nope(); ui.say(f === q.no ? 'Not that one. ' + q.why : 'That is not food! Try another one.'); } }); x.style.fontSize = '30px'; }); });
  ui.btn(b, '✨ Brush', function(){ A.go('brush'); if(!love('brush')) ui.say('So clean and shiny!'); }); ui.btn(b, '🎾 Play', function(){ A.go('hop'); if(!love('play')) ui.say(rnd1(['Wheee! Again!', p.n + ' is jumping for joy!', 'What fun!'])); });
  if(n > 1) ui.btn(b, '🌀 Spin', function(){ A.go('spin'); }); if(n > 3) ui.btn(b, '🤸 Flip', function(){ A.go('flip'); });
  ui.btn(b, D.out === p.id ? '🏡 Stay home' : '👟 Come with me', function(){ D.out = D.out === p.id ? 0 : p.id; keep(); sound(p.k); toast(D.out ? '👟 ' + p.n + ' comes with you' : '🏡 ' + p.n + ' stays home'); ui.again(); }, 'ghost'); ui.btn(b, '✏️ New name', ui.name, 'ghost');
}

/* ============================ COMING ALONG ============================ */
var trail = {}, sea = {};
function outOf(role){ var id = role === P ? data().out : (Net.peers[role] && Net.peers[role].s && Net.peers[role].s.pt) || 0; return id ? of(role).filter(function(p){ return p.id === id; })[0] || null : null; }
/* everybody's pet in town: it trots beside its person, so it is never in front of the camera */
function walkers(t){
  var L = [], D = dv2; if(!D) return L; function add(role, x, y, a){ var p = outOf(role); if(!p) return; var q = trail[role], dt, d, st; x += -Math.sin(a)*21 - Math.cos(a)*3; y += Math.cos(a)*21 - Math.sin(a)*3; if(!q || Math.hypot(q.x - x, q.y - y) > 260) q = trail[role] = {x:x, y:y, a:a, t:t}; dt = clamp(t - q.t, 0, .1); q.t = t; d = Math.hypot(x - q.x, y - q.y); q.mv = false; if(d > (q.go ? 2 : 14)){ q.go = 1; st = Math.min(d, Math.max(70, d*4)*dt); q.a = Math.atan2(y - q.y, x - q.x); q.x += Math.cos(q.a)*st; q.y += Math.sin(q.a)*st; q.mv = true; } else q.go = 0; L.push({p:p, x:q.x, y:q.y, a:q.a, mv:q.mv, role:role}); }
  var pw = window.Play && Play.wait(Play.state()); if(D.foot && D.work === undefined){ if(pw) add(P, pw[0], pw[1], 1.57); else add(P, D.x, D.y, D.a); } else delete trail[P]; if(Net.st === 'on') peerList().forEach(function(q){ var f = q.s; if(f.sc === 'drive' && f.wk && f.fx !== null && !f.ga && !f.hs && !f.ps && !f.gy){ pw = window.Play && Play.wait(f.py); if(pw) add(q.role, pw[0] + 24, pw[1] + 8, 1.57); else add(q.role, f.fx, f.fy, f.fh || 0); } }); return L;
}
var now3 = [];
function things(O, t){ now3 = walkers(t); now3.forEach(function(w){ var k = w.p.k; if(kd(w.p).sea) return; O.push({k:'pet:' + k + ':' + (w.p.c || 0), x:w.x, y:w.y, a:w.a, s:k === 'hamster' || k === 'parrot' ? .5 : .56, h:w.mv ? Math.abs(Math.sin(t*(k === 'bunny' ? 7 : 11)))*(k === 'bunny' ? 5 : k === 'turtle' ? .3 : k === 'parrot' ? 9 : 1.2) : 0}); }); }
function over(g, t, PJ, see){ now3.forEach(function(w){ if(!kd(w.p).sea) return; var h = 17 + Math.sin(t*2)*2, q = PJ(w.x, w.y, h); if(!q || q.f > 700 || !see(w.x, w.y, h)) return; bubble(g, w.p, q.x, q.y, clamp(9.5*q.k, 5, 90), t, {dir:Math.cos(w.a - (dv2.foot && dv2.foot.look !== undefined ? dv2.foot.look + Math.PI/2 : 0)) >= 0 ? 1 : -1}); }); }
function flat(g, sx, sy, z, t){ walkers(t).forEach(function(w){ var x = sx(w.x), y = sy(w.y), d = Math.cos(w.a) >= 0 ? 1 : -1; if(kd(w.p).sea) bubble(g, w.p, x, y - 16*z + Math.sin(t*2)*2, 13*z, t, {dir:d}); else art(g, w.p, x, y + 4*z, 23*z, t, {dir:d, mv:w.mv}); }); }
/* under the sea: every drawing she owns swims with her, and the pet that came along */
function ocean(g, t){
  function group(role, x0, y0, L){ L.forEach(function(p, i){ var key = role + p.id, q = sea[key], a = t*.6 + i*1.9 + 1, x = x0 + Math.cos(a)*(82 + i*22), y = y0 + Math.sin(a)*(66 + i*8); if(!q || Math.hypot(q.x - x, q.y - y) > 700) q = sea[key] = {x:x, y:y}; var ox = q.x; q.x = lerp(q.x, x, .05); q.y = lerp(q.y, y, .05); q.d = q.x - ox > .1 ? 1 : q.x - ox < -.1 ? -1 : q.d || 1; if(kd(p).sea) art(g, p, q.x, q.y, p.k === 'draw' ? 44 : 46, t, {dir:p.k === 'draw' ? 1 : q.d}); else bubble(g, p, q.x, q.y, 27, t, {dir:q.d}); }); }
  var o = outOf(P); group(P, player.x, player.y, data().own.filter(function(p){ return p.k === 'draw' || p === o; }).slice(0, 5)); if(Net.st === 'on') peerList().forEach(function(q){ var f = q.s, p; if(f.sc === 'ocean' && f.fx !== null && (p = outOf(q.role))) group(q.role, f.fx, f.fy, [p]); });
}
/* a look around town now and then: a first hint, and a pet that would like dinner */
var hT = 9;
function idle(dt){ hT -= dt; if(hT > 0) return; hT = 240; var D = data(), has = shopStop(); if(!D.hint && !has){ D.hint = 1; persist(); toast('🐾 New: you can build a pet shop! Tap 🏗️ Build'); return; } var p = D.out && mine(D.out); if(p && hungry(p)) toast(kd(p).eat + ' ' + p.n + ' is hungry. Tap 🐾 My pets'); }
function shopStop(){ var C = City.city().lots, s = null; Object.keys(C).forEach(function(id){ if(C[id] === 'pets') s = City.stop(id); }); return s; }
function townBar(want, D){ if(data().own.length && D.work === undefined && !D.placing) want.push(['mypets', '🐾 My pets']); }
function act(id){ if(id !== 'mypets') return false; list(); return true; }

var API = window.Pets = {on:false, KINDS:KINDS, KEEPER:KEEPER, open:open, close:close, tick:tick, draw:draw, down:down, art:art, bubble:bubble, mesh:mesh, sea:function(p){ return !!kd(p).sea; }, drawOut:drawOut, made:made, adopt:adopt, send:send, got:got, of:of, out:function(){ return data().out; }, things:things, over:over, flat:flat, ocean:ocean, idle:idle, stop:shopStop, bar:townBar, act:act, care:care, hello:hello, sound:sound, rename:function(p, v){ v = String(v || '').trim().slice(0, 10); if(v){ p.n = v; keep(); } }, names:NAMES, _:function(){ return {R:R, data:data, meet:meet, pay:pay, buy:buy, lay:lay, trail:trail, theirs:theirs, penAt:penAt, list:list, townCare:townCare, stock:stock}; }};
})();
