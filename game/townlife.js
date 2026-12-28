/* ============================================================
   Bubble Town: a town that is alive.

   Get out of the car and walk, jump three times, ride a bicycle or a
   scooter. Take on missions with a bit of learning in them (MISSIONS).
   People stroll, chat and remember what you did. Cars drive the
   roads. Things happen: carolers, a fire truck, a lost puppy, a
   parade when the town has five kindness stars.
   From December 1 it is Christmas: snow, lights, and Santa, who
   lands on the roofs and goes down the chimneys.
   And a lemonade business that grows from one stand you run
   yourself to several with helpers (see LEMONADE below).

   Plain 2D canvas, nothing newer than Safari 12 understands.
   Kept apart from index.html, like house.js: every entry point is
   wrapped, so if something here breaks the town still drives.
   ============================================================ */
(function(){
"use strict";
if(window.Life) return;

var LOW = !!window.LEGACY, TAU = Math.PI*2;
var N_PED = LOW ? 12 : 32, N_CAR = LOW ? 4 : 8;
var DAY = 480;                              // seconds in one town day
var clock = .60;                            // where the day starts: late afternoon, so the lights soon come on
var peds = [], cars = [], items = [], fx = [], balls = [], nodes = [], adj = [], ready = false;
var santa = null, ev = null, evT = 25, askT = 12, job = null, parade = null, dog = null, dirtyT = 0, askN = 0;

/* ---------------- the season ---------------- */
function today(){ return Life.date || new Date(); }
function holiday(){ var d = today(), m = d.getMonth(), n = d.getDate(); return m === 11 || (m === 0 && n <= 7); }   // to January 7, Christmas in Russia
function santaTime(){ return today().getMonth() === 11; }
function dark(){ var c = clock; return c < .2 ? 1 : c < .28 ? 1 - (c - .2)/.08 : c < .68 ? 0 : c < .78 ? (c - .68)/.1 : 1; }

/* ---------------- what is saved ---------------- */
function lf(){
  var T = town(), L = T.life = T.life || {};
  L.mem = L.mem || []; L.stars = L.stars || 0; L.fav = L.fav || {}; L.orn = L.orn || {d:'', g:[]}; L.gift = L.gift || {}; L.jobs = L.jobs || 0; L.done = L.done || {};
  return L;
}
/* who is waiting at a stand. It must never be saved: people point back at the stand, and a loop like that makes the whole save fail */
function line(s){ Object.defineProperty(s, 'wait', {value:[], writable:true, enumerable:false, configurable:true}); }
function dirty(){ if(!dirtyT) dirtyT = 3; }
function pay(n){ save.pearls += n; updateHud(); dirty(); }

/* ---------------- memories ---------------- */
/* k: once each. SAY is what people in town say when they remember it. */
var SAY = {
  walk:'I remember the day you first came walking down our street!',
  santa:'Did you really see Santa on the roof? The whole town is talking about it!',
  gift:'I heard Santa left something for you. What a lovely surprise!',
  carol:'You sang so nicely with the carolers.',
  manger:'I saw you at the manger by the church. So peaceful there.',
  puppy:'You are the one who found the lost puppy!',
  pizza:'Your pizza delivery was right on time. Still hot!',
  helpsanta:'You helped Santa with his lost presents? Wow!',
  goal:'What a kick! I saw your goal in the park.',
  parade:'That parade was the best day. And it was all because of you.',
  stand1:'I remember your very first lemonade stand.',
  cups12:'Your lemonade is delicious. I tell everybody!',
  helper:'You hired a helper! You are a real boss now.',
  stand2:'Two lemonade stands! Your business is growing.',
  picker:'I saw your friend picking lemons for you.',
  stand3:'Three stands! You are a lemonade queen.',
  orn:'You found every single one up in the air? You must jump so high!',
  ice:'I saw you at the ice cream truck. Yum!',
  stranger:'You are so kind to people. I noticed.',
  bike:'I saw you ride by on your bicycle. So fast!',
  bus:'You drove the school bus! And you counted every single child.',
  cones:'You sold ice cream from the truck. You are so good with money!',
  fire:'You are the one who helped the firefighters save the cat!',
  paper:'My newspaper came right to my door. Was that you on the bicycle?',
  hunt:'I heard you can read Russian words. Молодец! That means well done.',
  detective:'You solved the cookie mystery! What a clever detective.',
  school:'You went to driving school. I feel so safe on the crosswalk now!',
  road1:'You built a whole new road! Our town is growing.',
  goal2:'I was in the stadium when you scored! What a goal!',
  build_stadium:'A real stadium! And you built it.',
  build_homes:'My cousin moved into the new homes you built.',
  build_garden:'I love to sit in the garden you made.'
};
function remember(k, ic, text){
  var L = lf(), i; for(i=0; i<L.mem.length; i++) if(L.mem[i].k === k) return false;
  L.mem.push({k:k, ic:ic, t:text, d:dayKey()}); if(L.mem.length > 60) L.mem.shift();
  if(window.Story) Story.mem(k); dirty(); setTimeout(function(){ if(scene === 'drive') toast('📔 New memory: ' + text); }, 1900);
  return true;
}
function memoryLine(){
  var m = lf().mem.filter(function(x){ return SAY[x.k]; }); if(!m.length) return null;
  return SAY[(Math.random() < .5 ? m[m.length - 1] : pick(m)).k];
}
function memoryBook(){
  var m = lf().mem;
  placeShow('📔 Memories', 'My memory book', null, m.length ? 'Things you did in town. People remember them too!' : 'Nothing here yet. Get out of the car and see what happens!', function(b){
    var grid = el('div', 'grid3'); b.appendChild(grid);
    m.slice().reverse().forEach(function(x){ var c = el('div', 'tile'); big(c, x.ic); c.appendChild(document.createTextNode(x.t)); sub(c, niceDate(x.d)); grid.appendChild(c); });
  });
}
function niceDate(k){ var p = k.split('-'); return ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][p[1] - 1] + ' ' + (+p[2]) + ', ' + p[0]; }
function star(){
  var L = lf(); L.stars++; dirty();
  if(L.stars >= 5){ L.stars = 0; setTimeout(function(){ pay(30); remember('parade', '🎉', 'The town made a parade because I was kind'); startParade(); }, 2600); }
}

/* ---------------- small helpers ---------------- */
function el(t, c, txt){ var e = document.createElement(t); if(c) e.className = c; if(txt !== undefined) e.textContent = txt; return e; }
function big(p, ic){ p.appendChild(el('span', 'big', ic)); }
function sub(p, t){ p.appendChild(el('span', 'cost', t)); }
function dist(a, b, c, d){ return Math.hypot(a - c, b - d); }
/* the park stops cars but not people */
function inSolid(x, y, m, up){ return SOLID().some(function(h){ return h.id !== 'park' && !(up > 13 && h.low) && !(h.top && up > h.top - 10) && x > h.x - m && x < h.x + h.w + m && y > h.y - m && y < h.y + h.h + m; }); }
function say(o, txt, t){ o.say = txt; o.sayT = t || 2.4; }
function pop(x, y, txt, c){ fx.push({k:'t', x:x, y:y, txt:txt, c:c || '#fff', t:0, life:1.4}); }
function puff(x, y, n, c, h){ for(var i=0; i<(LOW ? n/2 : n); i++){ var a = Math.random()*TAU, s = 20 + Math.random()*90; fx.push({k:'p', x:x, y:y, h:h || 8, vx:Math.cos(a)*s, vy:Math.sin(a)*s*.6, vh:40 + Math.random()*90, c:Array.isArray(c) ? pick(c) : c, r:2 + Math.random()*3, t:0, life:.5 + Math.random()*.6}); } }
var PARTY = ['#ff6f9c', '#ffd479', '#57e0f0', '#9d8cff', '#6ee6a0', '#ffffff'];

/* ---------------- the streets, as a map people and cars can follow ---------------- */
function buildGraph(){
  nodes = []; adj = []; var R = ROADS.filter(function(r){ return r.name; }), on = R.map(function(){ return []; });
  function add(x, y){ for(var i=0; i<nodes.length; i++) if(nodes[i].x === x && nodes[i].y === y) return i; nodes.push({x:x, y:y}); adj.push([]); return nodes.length - 1; }
  R.forEach(function(r, i){ on[i].push(add(r.x1, r.y1), add(r.x2, r.y2)); });
  R.forEach(function(a, i){ R.forEach(function(b, j){
    if(a.y1 !== a.y2 || b.x1 !== b.x2) return;            // a runs across, b runs up and down
    if(b.x1 < Math.min(a.x1, a.x2) || b.x1 > Math.max(a.x1, a.x2) || a.y1 < Math.min(b.y1, b.y2) || a.y1 > Math.max(b.y1, b.y2)) return;
    var k = add(b.x1, a.y1); on[i].push(k); on[j].push(k); }); });
  on.forEach(function(L){
    var u = L.filter(function(v, i){ return L.indexOf(v) === i; }).sort(function(p, q){ return nodes[p].x - nodes[q].x || nodes[p].y - nodes[q].y; });
    for(var k=0; k + 1<u.length; k++){ adj[u[k]].push(u[k+1]); adj[u[k+1]].push(u[k]); } });
}
function dir(a, b){ var dx = nodes[b].x - nodes[a].x, dy = nodes[b].y - nodes[a].y, d = Math.hypot(dx, dy) || 1; return [dx/d, dy/d]; }
/* walk the map keeping `o` to the right of the middle of the road (a lane, or a sidewalk) */
function nextLeg(a){
  var opts = adj[a.n].filter(function(k){ return k !== a.p; }), m = opts.length ? pick(opts) : a.p;
  var d1 = dir(a.p, a.n), d2 = dir(a.n, m), N = nodes[a.n], R1 = roadOf(a.p, a.n), R2 = roadOf(a.n, m), o, o2, trn = d1[0]*d2[1] - d1[1]*d2[0];
  if(a.car){ if(trn < -.1) a.ln = 0; else if(trn > .1) a.ln = 1; o = City.lane(R1, a.ln); o2 = City.lane(R2, a.ln); a.road = R1; } else { o = walkSide(a, R1); o2 = walkSide(a, R2); }
  var r1 = [-d1[1]*o, d1[0]*o], r2 = [-d2[1]*o2, d2[0]*o2];
  // changing lanes happens at the start of a block, not slowly all the way along it
  if(a.car && R1.n > 1){ var al = (a.x - N.x)*-d1[0] + (a.y - N.y)*-d1[1]; if(al > 260) a.q.push([N.x + r1[0] - d1[0]*(al - 130), N.y + r1[1] - d1[1]*(al - 130)]); }
  if(a.car && Math.abs(trn) > .1){ a.q.push([N.x + r1[0] + r2[0] - d1[0]*24, N.y + r1[1] + r2[1] - d1[1]*24], [N.x + r1[0] + r2[0] + d2[0]*24, N.y + r1[1] + r2[1] + d2[1]*24]); a.turn = trn > 0 ? 'r' : 'l'; a.tn = N; a.p = a.n; a.n = m; return; }
  if(d1[0]*d2[0] + d1[1]*d2[1] > .9) a.q.push([N.x + r1[0], N.y + r1[1]]);
  else if(d1[0]*d2[0] + d1[1]*d2[1] < -.9) a.q.push([N.x + r1[0], N.y + r1[1]], [N.x + r2[0], N.y + r2[1]]);
  else a.q.push([N.x + r1[0] + r2[0], N.y + r1[1] + r2[1]]);
  a.p = a.n; a.n = m;
}
/* which road joins two corners, and where on it somebody walks */
function roadOf(p, n){ var a = nodes[p], b = nodes[n], h = a.y === b.y, x = (a.x + b.x)/2, y = (a.y + b.y)/2, i, r; for(i=0; i<ROADS.length; i++){ r = ROADS[i]; if(r.name && r.hor === h && (h ? r.y1 === a.y && x >= r.x1 && x <= r.x2 : r.x1 === a.x && y >= r.y1 && y <= r.y2)) return r; } return ROADS[0]; }
function walkSide(a, r){ return a.bike ? r.half - r.b/2 : (a.o > 0 ? 1 : -1)*(r.half + (Math.abs(a.o) % 8 > 4 ? 12 : 9)); }      // bicycles ride in the green lane, with the traffic
function placeOn(a){
  a.p = Math.floor(Math.random()*nodes.length); a.n = pick(adj[a.p]); a.q = [];
  var d = dir(a.p, a.n), k = Math.random(), r = roadOf(a.p, a.n), o = a.car ? City.lane(r, a.ln) : walkSide(a, r); a.road = r; a.x = lerp(nodes[a.p].x, nodes[a.n].x, k) - d[1]*o; a.y = lerp(nodes[a.p].y, nodes[a.n].y, k) + d[0]*o; a.a = Math.atan2(d[1], d[0]);
}

/* ---------------- the people ---------------- */
var NAMES = ['Anna','Theo','Nora','Ben','Lucy','Omar','Mei','Jack','Sasha','Ruth','Leo','Grace','Diego','Hannah','Sam','Vera','Noah','Ella','Max','Ivy','Peter','Zoe','Misha','Clara','Hugo','Ada','Felix','Rosie','Joel','Katya','Will','June'];
var SKIN = ['#f7dcc6','#f0cfb4','#e9c39e','#c68a5e','#8d5a3b','#6e4429'], HAIR = ['#2a1a12','#1a1a22','#6b4423','#b5532b','#f3d27a','#ececec','#3a2418'];
var SHIRT = ['#e86a8f','#5b7db8','#4caf6a','#9d8cff','#ff9a5c','#2f8f8a','#d9534f','#f3c36a','#7f6ac2','#4a78c2'], STYLE = ['short','long','pony','bun','curly','bob'];
var CHAT = ['What a lovely day for a walk!','I like your outfit.','I am on my way to the store.','Have you been to the park today?','My feet are tired. I walked all over town!','Watch out for puddles!','Do you know every street in town? I do!','I am looking for the best lemonade in town.'];
var XCHAT = ['Merry Christmas!','I am wrapping presents today.','Keep your eyes on the roofs!','С Рождеством! That means Merry Christmas.','We are putting a star on our tree.','Hot cocoa time!','Brrr! I love the snow.'];
function makePed(i){
  var a = {name:NAMES[i % NAMES.length], skin:SKIN[(i*5 + 1) % SKIN.length], hair:HAIR[(i*3) % HAIR.length], style:STYLE[(i*7) % STYLE.length], shirt:SHIRT[(i*3 + 2) % SHIRT.length],
    hatC:SHIRT[(i*7 + 5) % SHIRT.length], kid:i % 3 === 0, beanie:i % 4 !== 1, dog:i % 9 === 4, gift:i % 6 === 2, glasses:i % 7 === 3 ? 1 : 0,
    o:(i % 2 ? 1 : -1)*(51 + (i % 3)*4), sp:30 + (i*13 % 22), ph:i*.7, st:'walk', t:0, h:0, vh:0, dirx:1, i:i};
  if(a.kid) a.sp += 12;
  if(i % 8 === 5){ a.bike = 1; a.dog = a.gift = false; a.sp = 88; a.bikeC = SHIRT[(i + 3) % SHIRT.length]; }       // some people are out on bicycles
  placeOn(a); return a;
}
/* look both ways: is anything coming along this road, close and fast? */
function carComing(p, r){
  function bad(x, y, a, v){ if(v < 30) return false; var dx = p.x - x, dy = p.y - y, f = dx*Math.cos(a) + dy*Math.sin(a), s = Math.abs(-dx*Math.sin(a) + dy*Math.cos(a)); return f > 0 && f < v*1.5 + 20 && s < r.half*2 + 10; }
  for(var i=0; i<cars.length; i++) if(bad(cars[i].x, cars[i].y, cars[i].a, cars[i].v)) return true;
  var D = dv2; return !D.foot && bad(D.x, D.y, D.a, Math.abs(D.v));
}
function goTo(p, x, y, sp, dt){
  var dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy); if(d < 3) return true;
  var s = Math.min(d, sp*dt); p.x += dx/d*s; p.y += dy/d*s; p.mv = 1; p.a = Math.atan2(dy, dx); if(Math.abs(dx) > 2) p.dirx = dx > 0 ? 1 : -1; p.back = dy < -Math.abs(dx); return d - s < 3;
}
function seen(x, y, m){ var D = dv2; if(!D) return false; var z = zoom(); return Math.abs(x - D.x) < VW/2/z + (m || 60) && Math.abs(y - D.y) < VH/2/z + (m || 60); }
function zoom(){ return clamp(Math.min(VW, VH)/760, .6, 1.25); }
/* it only counts when somebody is crossing the street, or when the car is really out of its lane */
function atFault(p, D){
  var r = City.roadAt(D.x, D.y, 0), out = r && !r.stub ? Math.abs(r.hor ? D.y - r.y1 : D.x - r.x1) : 999;
  return !r || r.stub || (p.bike ? out > r.half - r.b + 2 : City.onPave(p.x, p.y) || out > r.half - 4);
}
function pedTick(p, dt, D){
  p.ph += dt; p.mv = 0; if(p.sayT > 0) p.sayT -= dt;
  if(p.h > 0 || p.vh){ p.vh -= 620*dt; p.h += p.vh*dt; if(p.h <= 0){ p.h = 0; p.vh = 0; } }
  if(p.dvx || p.dvy){ p.x += p.dvx*dt; p.y += p.dvy*dt; p.dvx *= .9; p.dvy *= .9; if(Math.abs(p.dvx) + Math.abs(p.dvy) < 4) p.dvx = p.dvy = 0; }
  // nobody ever gets bumped: they hop out of the way
  var d = dist(p.x, p.y, D.x, D.y);
  // only somebody in the way of the car, not everybody on the sidewalk beside it
  if(!D.foot && !(D.h > 14) && d < 62 && Math.abs(D.v) > 50 && p.h === 0 && ((p.x - D.x)*Math.cos(D.a) + (p.y - D.y)*Math.sin(D.a))*(D.v > 0 ? 1 : -1) > -10 && Math.abs((p.y - D.y)*Math.cos(D.a) - (p.x - D.x)*Math.sin(D.a)) < 17){
    var s = (p.x - D.x)*-Math.sin(D.a) + (p.y - D.y)*Math.cos(D.a) >= 0 ? 1 : -1;
    p.vh = 170; p.h = .1; say(p, pick(['Whoa!', 'Hop!', 'Careful!']), 1.2);
    if(atFault(p, D)){ p.dvx = -Math.sin(D.a)*s*260; p.dvy = Math.cos(D.a)*s*260; D.v *= .55; City.bumped(); } else { p.dvx = -Math.sin(D.a)*s*110; p.dvy = Math.cos(D.a)*s*110; }
  }
  if(p.st === 'walk'){
    // at night half the town goes home, but only while you are not looking
    if(p.i % 2 && dark() > .7 && !p.ask){ if(!p.home && !seen(p.x, p.y)) p.home = 1; } else if(p.home && !seen(p.x, p.y)) p.home = 0;
    if(p.home) return;
    if(!p.q.length) nextLeg(p);
    if(d < 70 && D.foot && Math.random() < dt*.25 && !p.sayT){ p.wave = 1.6; say(p, pick(['Hi!', 'Hello!', holiday() ? 'Merry Christmas!' : 'Nice day!']), 1.6); }
    if(p.wave > 0) p.wave -= dt;
    if(p.t > 0){ p.t -= dt; return; }
    // stop at the curb until it is safe to cross
    var at = City.onPave(p.x, p.y), hdg = Math.atan2(p.q[0][1] - p.y, p.q[0][0] - p.x), to = at ? null : City.onPave(p.x + Math.cos(hdg)*9, p.y + Math.sin(hdg)*9); p.wait = 0;
    if(p.bike){ var nb = City.next(p.x, p.y, Math.cos(hdg), Math.sin(hdg), 40); if(nb && nb.d > 0 && nb.d < 16){ if(nb.st === 'r' || nb.st === 'y'){ p.wait = 1; p.a = hdg; return; } if(nb.st === 'stop' && p.did !== nb.c){ p.wait = 1; p.a = hdg; p.bt = (p.bt || 0) + dt; if(p.bt < .9) return; p.bt = 0; p.did = nb.c; } } else if(!nb) p.did = null; }
    if(to){ var cr = City.crossNear(p.x, p.y); if(cr && !City.walkOk(cr, to)){ p.wait = 1; p.a = hdg; return; } if(carComing(p, to)){ p.wait = 1; p.a = hdg; return; } }
    if(goTo(p, p.q[0][0], p.q[0][1], at ? Math.max(p.sp, 62) : p.sp, dt)) p.q.shift();
    if(p.kid && !p.bike && Math.random() < dt*.35 && !p.h){ p.vh = 110; p.h = .1; }
    // two friends meet and have a chat
    if(!p.bike && Math.random() < dt*.12) for(var i=0; i<peds.length; i++){ var o = peds[i];
      if(o !== p && !o.bike && o.st === 'walk' && !o.t && !o.home && dist(o.x, o.y, p.x, p.y) < 40){ p.t = o.t = 4 + Math.random()*3; p.dirx = o.x > p.x ? 1 : -1; o.dirx = -p.dirx; p.back = o.back = false; say(p, pick(['😄', '💬', '❄️', '🎵', '👋']), 2); say(o, pick(['😂', '💬', '👍', '💛']), 3.4); break; } }
  } else if(p.st === 'buy') customerTick(p, dt);
  else if(p.st === 'follow'){ if(!D.foot){ p.x = D.x; p.y = D.y; p.hide = 1; } else { p.hide = 0; if(d > 34) goTo(p, D.x, D.y, Math.max(100, d*1.7), dt); } }
}

/* people drawn standing up, a little like paper dolls, so you can see who they are */
function person(g, x, y, z, f, o){
  o = o || {};
  var s = z*(f.kid ? .95 : 1.2), h = (o.h || 0)*z, sw = o.mv ? Math.sin((o.ph || 0)*11) : 0, xm = holiday() && !f.plain;
  g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(x, y, 9*s/(1 + h*.012), 4*s/(1 + h*.012), 0, 0, 7); g.fill();
  g.save(); g.translate(x, y - h); g.scale(s*(o.dir < 0 ? -1 : 1), s);
  if(o.ride === 'bike'){                                        // a bicycle, seen from the side
    var w = (o.ph || 0)*(o.mv ? 9 : 0), k;
    g.strokeStyle = '#2a2f38'; g.lineWidth = 1.8; g.beginPath(); g.arc(-11, -7, 7, 0, 7); g.moveTo(18, -7); g.arc(11, -7, 7, 0, 7); g.stroke();
    g.strokeStyle = 'rgba(210,220,230,.9)'; g.lineWidth = .7; g.beginPath(); for(k=0; k<3; k++){ var cx = Math.cos(w + k*1.05)*6.4, cy = Math.sin(w + k*1.05)*6.4; g.moveTo(-11 - cx, -7 - cy); g.lineTo(-11 + cx, -7 + cy); g.moveTo(11 - cx, -7 - cy); g.lineTo(11 + cx, -7 + cy); } g.stroke();
    g.strokeStyle = f.bikeC || '#ff4d6d'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-11, -7); g.lineTo(-1, -7); g.lineTo(8, -17); g.lineTo(-5, -17); g.lineTo(-11, -7); g.moveTo(-1, -7); g.lineTo(-6, -20); g.moveTo(11, -7); g.lineTo(7, -23); g.lineTo(11, -25); g.stroke();
    g.fillStyle = '#2a2f38'; g.fillRect(-10, -21.5, 8, 2.4);
    g.translate(-3, -12); sw = o.mv ? Math.sin(w) : .3;
  }
  if(o.ride === 'scoot'){ g.strokeStyle = f.bikeC || '#4a78c2'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-11, -2); g.lineTo(9, -2); g.lineTo(11, -20); g.lineTo(7, -20); g.stroke(); g.fillStyle = '#222'; g.beginPath(); g.arc(-10, -1, 3, 0, 7); g.arc(10, -1, 3, 0, 7); g.fill(); }
  g.fillStyle = '#3b4663'; g.fillRect(-4.5 + sw*1.6, -9, 3.6, 9 - Math.max(0, sw)*2); g.fillRect(1 - sw*1.6, -9, 3.6, 9 - Math.max(0, -sw)*2);
  if(f.style === 'long' || f.style === 'bob'){ g.fillStyle = f.hair; roundRect(g, -8, -35, 16, f.style === 'long' ? 19 : 14, 6); g.fill(); }
  if(f.style === 'braids'){ g.fillStyle = f.hair; [-7, 7].forEach(function(bx){ for(var b=0; b<4; b++){ g.beginPath(); g.arc(bx, -25 + b*3.2, 2.3 - b*.15, 0, 7); g.fill(); } }); }
  if(f.style === 'curly'){ g.fillStyle = f.hair; [[-7, -26], [-8, -31], [-5, -35.5], [0, -37], [5, -35.5], [8, -31], [7, -26]].forEach(function(q){ g.beginPath(); g.arc(q[0], q[1], 3.3, 0, 7); g.fill(); }); }
  if(f.style === 'pony'){ g.fillStyle = f.hair; g.beginPath(); g.ellipse(-8, -25 + Math.abs(sw), 3, 7, .3, 0, 7); g.fill(); }
  g.fillStyle = f.shirt; if(f.man){ g.beginPath(); g.moveTo(-7.4, -22); g.quadraticCurveTo(-9.6, -21.6, -9, -17.5); g.lineTo(-5.8, -7); g.lineTo(5.8, -7); g.lineTo(9, -17.5); g.quadraticCurveTo(9.6, -21.6, 7.4, -22); g.fill(); g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = .8; g.beginPath(); g.moveTo(-5.4, -15); g.lineTo(-1.2, -14.4); g.moveTo(1.2, -14.4); g.lineTo(5.4, -15); g.stroke(); } else { roundRect(g, -6.5, -22, 13, 15, f.boy ? 3 : 4.5); g.fill(); }
  if(f.apron){ g.fillStyle = f.apron; g.fillRect(-4, -17, 8, 9); }
  var ax = f.man ? 2 : 0; g.strokeStyle = f.shirt; g.lineWidth = f.man ? 4.8 : 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-6 - ax, -19); g.lineTo(-8 - ax - sw, -11 + sw);
  if(o.wave){ g.moveTo(6 + ax, -19); g.lineTo(11 + ax, -28 + Math.sin((o.ph || 0)*12)*2); } else { g.moveTo(6 + ax, -19); g.lineTo(8 + ax - sw, -11 - sw); } g.stroke();
  g.fillStyle = f.skin; g.beginPath(); g.arc(0, -28, 7, 0, 7); g.fill();
  if(f.style !== 'bald'){ g.fillStyle = f.hair; g.beginPath();
    if(o.back) g.arc(0, -28.5, 7.4, 0, 7); else g.arc(0, -29.5, 7.3, Math.PI*.98, Math.PI*2.02); g.fill();
    if(f.style === 'spiky'){ g.beginPath(); g.moveTo(-7.2, -29); [[-9, -36, -4.6, -34.6], [-4.4, -41, -.6, -36.4], [2, -42, 3.4, -36], [8, -39.4, 7.2, -29]].forEach(function(q){ g.lineTo(q[0], q[1]); g.lineTo(q[2], q[3]); }); g.fill(); }
    if(f.style === 'flat'){ g.beginPath(); g.moveTo(-7.3, -28.6); g.lineTo(-7.3, -36.6); g.lineTo(7.3, -36.6); g.lineTo(7.3, -28.6); g.lineTo(6, -32); g.lineTo(-6, -32); g.fill(); }
    if(f.style === 'side'){ g.beginPath(); g.moveTo(-6.6, -32); g.quadraticCurveTo(-5, -39.4, 3, -38.6); g.quadraticCurveTo(9.4, -37.6, 8, -29.6); g.quadraticCurveTo(4, -33, -6.6, -32); g.fill(); }
    if(f.style === 'bun'){ g.beginPath(); g.arc(0, -37, 3.4, 0, 7); g.fill(); } }
  if(!o.back){ g.fillStyle = '#2a1f2e'; g.beginPath(); g.arc(-1, -27.4, 1.1, 0, 7); g.arc(4, -27.4, 1.1, 0, 7); g.fill();
    if(f.beard){ g.fillStyle = f.beard; g.beginPath(); g.arc(1, -24, 5, 0, Math.PI); g.fill(); }
    if(f.glasses){ g.strokeStyle = '#333'; g.lineWidth = .8; g.beginPath(); g.arc(-1, -27.4, 2.2, 0, 7); g.moveTo(6.2, -27.4); g.arc(4, -27.4, 2.2, 0, 7); g.stroke(); } }
  if(f.hat){ g.fillStyle = f.hatC || '#fff'; g.beginPath(); g.arc(0, -31, 7, Math.PI, 0); g.fill(); g.fillRect(0, -32, 10, 2); }
  else if(f.santaHat || (xm && f.beanie)){ g.fillStyle = f.santaHat ? '#d9302f' : (f.hatC || '#d9534f'); g.beginPath();
    if(f.santaHat){ g.moveTo(-7.5, -32); g.quadraticCurveTo(-2, -46, 8, -40); g.lineTo(7.5, -32); } else g.arc(0, -31.5, 7.4, Math.PI, 0); g.fill();
    g.fillStyle = '#fff'; g.fillRect(-7.8, -33, 15.6, 2.6); g.beginPath(); g.arc(f.santaHat ? 8 : 0, f.santaHat ? -40 : -39.5, 2.3, 0, 7); g.fill(); }
  if(xm && !f.apron){ g.fillStyle = f.scarf || '#d9302f'; g.fillRect(-5.5, -22.5, 11, 3); g.fillRect(-5, -21, 3, 7); }
  g.restore();
  if(o.carry){ g.font = Math.round(15*z) + 'px serif'; g.textAlign = 'center'; g.fillText(o.carry, x + (o.dir < 0 ? -9 : 9)*s, y - h - 8*s); }
}
function talkBubble(g, x, y, txt, z){
  g.font = '700 ' + Math.round(10*z + 4) + 'px Nunito, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  var w = g.measureText(txt).width + 16; g.fillStyle = 'rgba(255,255,255,.95)'; roundRect(g, x - w/2, y - 24, w, 22, 11); g.fill();
  g.beginPath(); g.moveTo(x - 4, y - 3); g.lineTo(x + 4, y - 3); g.lineTo(x, y + 3); g.fill(); g.fillStyle = '#12324a'; g.fillText(txt, x, y - 12); g.textBaseline = 'alphabetic';
}
function me(){ var f = Looks.town(save.lk, playerDef(P).look, save.hair, save.suit); f.bikeC = rideOf().col; f.up = rideOf().up; return f; }
function look3(f){ return Looks.town(f.lk || '', f.kind, f.ha, f.su); }
function rideOf(){ var F = dv2 && dv2.foot; return F && F.ride && window.Garage ? Garage.ride(F.ride) : {}; }

/* ---------------- traffic ---------------- */
var PAINT = ['#d9534f','#4a78c2','#f3c36a','#6fb074','#ffffff','#9d86d6','#2f8f8a','#ff9a5c'];
function makeCar(i, kind){ var c = {car:1, ln:i % 2, gas:.72 + (i*17 % 25)/100, o:20, v:0, top:0, col:PAINT[i % PAINT.length], wait:0, pass:0, shift:0, kind:kind || (window.Cars ? Cars.kind('town', i) : i % 5 === 3 ? 'bus' : 'car')}; if(window.Cars && !kind) c.col = Cars.paint(c.kind, i); placeOn(c); return c; }
function carPos(c){ return [c.x + Math.sin(c.a)*c.shift, c.y - Math.cos(c.a)*c.shift]; }
function ahead(p, a, x, y, len, half){ var dx = x - p[0], dy = y - p[1], f = dx*Math.cos(a) + dy*Math.sin(a), s = -dx*Math.sin(a) + dy*Math.cos(a); return f > 4 && f < len && Math.abs(s) < half; }
function trafficTick(c, dt, D){
  if(!c.q.length) nextLeg(c);
  var q = c.q[0], dx = q[0] - c.x, dy = q[1] - c.y, d = Math.hypot(dx, dy), rd = c.road || {lim:20}, want = c.top || rd.lim*10*c.gas*(rd.jam ? .35 : 1), i, stop = 0, pos = carPos(c), len = 52 + c.v*.35;
  var tc = c.tn ? dist(c.x, c.y, c.tn.x, c.tn.y) : 999; if(tc < 230) want = Math.min(want, 62 + Math.max(0, tc - 90)*.8); c.sig = tc < 260 ? c.turn : '';
  c.hold = 0; var nx = d > 1 ? City.next(c.x, c.y, dx, dy, 60 + c.v*.9) : null;
  if(nx && nx.d > 6){
    if(nx.st === 'r' || (nx.st === 'y' && nx.d > c.v*.3)){ want = Math.min(want, Math.max(0, nx.d - 28)*2); c.hold = 1; }
    else if(nx.st === 'stop' && c.did !== nx.c){ want = Math.min(want, Math.max(0, nx.d - 28)*2 + 5); if(nx.d < 33){ want = 0; c.hold = 1; c.st = (c.st || 0) + dt; if(c.st > 1){ c.did = nx.c; c.st = 0; } } }
  } else if(!nx) c.did = null;
  for(i=0; i<peds.length; i++) if(!peds[i].home && !peds[i].hide && ahead(pos, c.a, peds[i].x, peds[i].y, len, peds[i].bike ? 13 : 19)){ stop = 1; break; }
  if(c.pass <= 0){
    if(ahead(pos, c.a, D.x, D.y, len + 8, D.foot ? 22 : 24)){ stop = 2; var dh = City.heading(D), dn = D.foot ? null : City.next(D.x, D.y, dh[0], dh[1], 150); if(dn && (dn.st === 'r' || dn.st === 'y' || dn.st === 'stop')) c.hold = 1; }
    if(D.foot && D.foot.car && ahead(pos, c.a, D.foot.car.x, D.foot.car.y, len + 8, 24)) stop = 2;
    for(i=0; i<cars.length; i++) if(cars[i] !== c){ var o = carPos(cars[i]); if(ahead(pos, c.a, o[0], o[1], len + 10, 18)){ stop = stop || 3; if(cars[i].hold) c.hold = 1; break; } }
  } else { c.pass -= dt; if(D.foot && ahead(pos, c.a, D.x, D.y, len, 20)) stop = 1; }
  if(stop){ want = 0; if(!c.hold) c.wait += dt;
    if(c.wait > 2.6 && stop > 1){ c.pass = 2.4; c.wait = 0; if(stop === 2 && seen(c.x, c.y, 0)){ Snd.horn([415, 523], .14, .03); Snd.horn([415, 523], .16, .03, .26); } } }
  else c.wait = 0;
  c.shift += ((c.pass > .5 ? 40 : 0) - c.shift)*Math.min(1, dt*3);        // pull out around whatever is stopped there
  c.v += (want - c.v)*Math.min(1, dt*(want < c.v ? 7 : 1.6));
  if(d > 2){ var s = Math.min(d, c.v*dt); c.x += dx/d*s; c.y += dy/d*s; c.a += wrapA(Math.atan2(dy, dx) - c.a)*Math.min(1, dt*7); }
  c.brake = want < c.v - 8 || c.v < 4; if(d < 4){ c.q.shift(); if(c.tn && dist(c.x, c.y, c.tn.x, c.tn.y) < 140 && !c.q.length){ c.tn = null; c.turn = ''; } }
  // your car and theirs: a soft bump, never a crash
  if(!D.foot){ var p2 = carPos(c), ex = p2[0] - D.x, ey = p2[1] - D.y, ca = Math.cos(D.a), sa = Math.sin(D.a), fw = ex*ca + ey*sa, sd = -ex*sa + ey*ca;      // how far ahead of her it is, and how far to the side
    if(Math.abs(fw) < 48 && Math.abs(sd) < 21 && !(!D.foot && D.h > 18)){ if(Math.abs(fw) > 29){ if(D.v*fw > 0){ if(Math.abs(D.v) > 90){ if(window.Trouble) Trouble.crash(D, Math.abs(D.v), 'car'); else Audio_.thud(); pop(D.x, D.y - 30, 'Oops! Sorry!'); } D.v = 0; } if(fw > 0 && Math.abs(fw) < 45){ var bx = D.x - ca*20*dt, by = D.y - sa*20*dt; if(!inSolid(bx, by, 12)){ D.x = bx; D.y = by; } } }
      else { var sg = sd > 0 ? 1 : -1, qx = D.x + sa*sg*50*dt, qy = D.y - ca*sg*50*dt; D.v *= .96; if(!inSolid(qx, qy, 12)){ D.x = qx; D.y = qy; } } } }
}
function drawCar(g, x, y, c, z, t){ z *= .8;      // small enough for the lanes, like in 3D
  if(c.kind === 'car' || window.Cars && Cars.has(c.kind) && c.kind !== 'rig'){ carTop(g, x, y, c.a, z, c.col);
    if(holiday() && c.col === '#d9534f'){ g.save(); g.translate(x, y); g.rotate(c.a); g.fillStyle = '#7a4a2a'; g.fillRect(-20*z, -3*z, 30*z, 6*z); g.fillStyle = '#2f8f4e'; g.beginPath(); g.moveTo(16*z, 0); g.lineTo(-14*z, -10*z); g.lineTo(-14*z, 10*z); g.fill(); g.restore(); }   // a tree on the roof
    return; }
  g.save(); g.translate(x, y); g.rotate(c.a); var L = c.kind === 'fire' ? 40 : 36;
  g.fillStyle = 'rgba(0,0,0,.25)'; roundRect(g, -L*z + 3, -15*z + 4, L*2*z, 30*z, 6*z); g.fill();
  g.fillStyle = c.kind === 'fire' ? '#d9302f' : c.kind === 'ice' ? '#ffe3ef' : '#ffc94f'; roundRect(g, -L*z, -15*z, L*2*z, 30*z, 6*z); g.fill();
  g.fillStyle = '#bfe6ff'; g.fillRect((L - 10)*z, -12*z, 7*z, 24*z);
  if(c.kind === 'fire'){ g.fillStyle = '#e8e8ee'; g.fillRect(-32*z, -4*z, 48*z, 3*z); g.fillRect(-32*z, 2*z, 48*z, 3*z); for(var k=0; k<6; k++) g.fillRect((-30 + k*8)*z, -4*z, 2*z, 8*z);
    g.fillStyle = Math.sin(t*14) > 0 ? '#ff4040' : '#4f8dff'; g.fillRect(20*z, -9*z, 6*z, 18*z); }
  else if(c.kind === 'ice'){ for(var j=0; j<5; j++){ g.fillStyle = j % 2 ? '#fff' : '#ff9cc2'; g.fillRect((-30 + j*10)*z, -15*z, 10*z, 6*z); } }
  else { g.fillStyle = '#3a3f4a'; g.fillRect(-28*z, -15*z, 50*z, 3*z); g.fillRect(-28*z, 12*z, 50*z, 3*z); }
  g.restore();
  if(c.kind === 'ice'){ g.font = Math.round(18*z) + 'px serif'; g.textAlign = 'center'; g.fillText('🍦', x, y + 6*z); }
}

/* ---------------- things to knock over (they always pop back up) ---------------- */
var BALL0 = [2140, 1015], GOAL = {x:2290, y1:965, y2:1045};
function makeItems(){
  var want = [['cone',1282,860],['cone',1296,872],['cone',1288,900],['box',2290,770],['box',2312,762],['box',2300,740],['can',1060,560],['can',720,560],['can',1590,860],['box',1690,1290],['box',1670,1310],['cone',1960,900],['cone',1945,925],['can',1278,752]];
  if(holiday()) want = want.concat([['snow',690,410],['snow',172,566],['snow',940,560],['snow',1420,752],['snow',1310,1100],['snow',2030,1100],['snow',2305,1085]]);
  items = want.filter(function(w){ return !inSolid(w[1], w[2], 4); }).map(function(w){ return {k:w[0], x:w[1], y:w[2], hx:w[1], hy:w[2], h:0, vx:0, vy:0, vh:0, r:0, vr:0, t:0}; });
  var S = City.stadium(); if(S) items.push({k:'ball', big:1, x:S.x + S.w/2, y:S.y + S.h/2 + 20, hx:S.x + S.w/2, hy:S.y + S.h/2 + 20, h:0, vx:0, vy:0, vh:0, r:0, vr:0, t:0});
  items.push({k:'ball', x:BALL0[0], y:BALL0[1], hx:BALL0[0], hy:BALL0[1], h:0, vx:0, vy:0, vh:0, r:0, vr:0, t:0});
}
function kick(o, a, pw){ o.vx = Math.cos(a)*pw; o.vy = Math.sin(a)*pw; o.vh = o.k === 'ball' ? 90 : 170; o.h = .1; o.vr = (Math.random() - .5)*14; o.t = .01; Audio_.bonk(); if(o.k === 'snow') puff(o.x, o.y, 16, '#fff', 20); }
function itemTick(o, dt, D){
  if(o.h < 20 && dist(o.x, o.y, D.x, D.y) < (D.foot ? 24 : 36) && Math.abs(D.v) > 25 && (!D.foot || D.foot.h < 18) && (o.k === 'ball' || !o.t)) kick(o, D.a + clamp(wrapA(Math.atan2(o.y - D.y, o.x - D.x) - D.a), -1, 1)*.5, D.foot ? 210 : 330);
  if(!o.t) return;
  o.t += dt; o.vh -= 620*dt; o.h += o.vh*dt; if(o.h <= 0){ o.h = 0; o.vh = Math.abs(o.vh) > 60 ? Math.abs(o.vh)*.45 : 0; }
  var f = Math.pow(o.k === 'ball' ? .45 : .12, dt), nx = o.x + o.vx*dt, ny = o.y + o.vy*dt;
  if(inSolid(nx, o.y, 6)) o.vx *= -.6; else o.x = nx; if(inSolid(o.x, ny, 6)) o.vy *= -.6; else o.y = ny;
  // the ball never leaves town: it bounces off the edges, and comes back out of the sea
  if(o.x < 30 || o.x > TOWN.w - 30){ o.x = clamp(o.x, 30, TOWN.w - 30); o.vx *= -.6; } if(o.y < -30 || o.y > 1430){ o.y = clamp(o.y, -30, 1430); o.vy *= -.6; }
  if(o.k === 'ball' && o.call){ o.call -= dt; var cd = dist(o.x, o.y, D.x, D.y); if(cd < 40 || o.call <= 0){ o.call = 0; o.vx *= .1; o.vy *= .1; } else { var ca = Math.atan2(D.y - o.y, D.x - o.x), cs = Math.max(200, cd*2.4); o.x += Math.cos(ca)*Math.min(cd - 34, cs*dt); o.y += Math.sin(ca)*Math.min(cd - 34, cs*dt); if(o.h === 0) o.vh = 130; } }
  o.vx *= f; o.vy *= f; o.r += o.vr*dt; if(o.h === 0) o.vr *= Math.pow(.05, dt);
  if(o.k === 'ball'){
    if(o.x > GOAL.x && o.x < GOAL.x + 34 && o.y > GOAL.y1 && o.y < GOAL.y2 && o.vx > 0){ toast('⚽ GOAL!!!'); Audio_.great(); puff(o.x, o.y, 26, PARTY, 20); pay(1); remember('goal', '⚽', 'I scored a goal in the park'); home(o); return; }
    var S = City.stadium(); if(S && o.x > S.x + 40 && o.x < S.x + S.w - 40 && o.y > S.y + 30 && o.y < S.y + S.h - 10 && (o.x < S.x + 58 || o.x > S.x + S.w - 58) && Math.abs(o.y - S.y - S.h/2 - 12) < 34 && Math.abs(o.vx) > 20){ toast('⚽ GOOOAL! The whole stadium cheers!'); Audio_.great(); puff(o.x, o.y, 40, PARTY, 30); pay(2); remember('goal2', '🏟️', 'I scored in my own stadium'); home(o); return; }
    if(o.t > 60 && dist(o.x, o.y, o.hx, o.hy) > 150 && !seen(o.x, o.y)) home(o);
  } else if(o.t > 5){ home(o); puff(o.x, o.y, 8, ['#fff', '#ffd479']); Audio_.pop(.05); }
}
/* tap the ball, or the button, and it comes hopping back to you */
function farBall(){ var b = null, bd = 1e9; items.forEach(function(o){ if(o.k !== 'ball') return; var d = dist(o.x, o.y, dv2.x, dv2.y); if(d < bd){ bd = d; b = o; } }); return b && b.t && bd > 60 && bd < 1500 ? b : null; }
function callBall(o){ o = o || farBall(); if(!o) return; o.t = Math.max(o.t, .01); o.call = 4; o.vx = o.vy = 0; Audio_.sweep(500, 900, .18, 'sine', .08); toast('⚽ Here it comes!'); }
function home(o){ o.x = o.hx; o.y = o.hy; o.h = o.r = o.t = o.vx = o.vy = o.vh = o.vr = 0; }
function drawItem(g, x, y, o, z){
  g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(x, y, 9*z, 4*z, 0, 0, 7); g.fill();
  g.save(); g.translate(x, y - o.h*z - (o.k === 'ball' ? 8*z : o.t ? 6*z : 0)); g.rotate(o.r); g.scale(z, z);
  if(o.k === 'cone'){ g.fillStyle = '#ff7a2f'; g.beginPath(); g.moveTo(-8, 0); g.lineTo(8, 0); g.lineTo(2, -20); g.lineTo(-2, -20); g.fill(); g.fillStyle = '#fff'; g.fillRect(-5, -11, 10, 4); }
  else if(o.k === 'box'){ g.fillStyle = '#c99a5f'; g.fillRect(-10, -18, 20, 18); g.fillStyle = '#e6c897'; g.fillRect(-2, -18, 4, 18); }
  else if(o.k === 'can'){ g.fillStyle = '#7d8a94'; g.fillRect(-7, -20, 14, 20); g.fillStyle = '#a9b4bc'; g.fillRect(-9, -23, 18, 4); }
  else if(o.k === 'snow'){ g.fillStyle = '#fff'; g.strokeStyle = '#c9dbe6'; g.lineWidth = 1; [[0,-8,11],[0,-24,8],[0,-36,6]].forEach(function(b){ g.beginPath(); g.arc(b[0], b[1], b[2], 0, 7); g.fill(); g.stroke(); });
    g.fillStyle = '#ff8a2f'; g.beginPath(); g.moveTo(0, -36); g.lineTo(9, -34); g.lineTo(0, -33); g.fill(); g.fillStyle = '#222'; g.fillRect(-7, -43, 14, 2); g.fillRect(-4, -51, 8, 9); g.beginPath(); g.arc(-2, -38, 1, 0, 7); g.arc(3, -38, 1, 0, 7); g.fill(); }
  else { g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 8, 0, 7); g.fill(); g.fillStyle = '#222'; for(var k=0; k<5; k++){ g.beginPath(); g.arc(Math.cos(k*1.257)*5.5, Math.sin(k*1.257)*5.5, 1.8, 0, 7); g.fill(); } }
  g.restore();
}

/* ---------------- floating ornaments: the high ones need a triple jump ---------------- */
var ORN = [[640,495,1],[330,385,2],[1020,495,3],[1282,640,1],[1400,855,3],[1720,860,2],[1930,745,3],[2060,745,1],[2100,960,2],[1800,1108,3],[1118,1000,2],[600,1108,1]];
function ornH(n){ return save.mode === 'easy' ? 26 + (n - 1)*20 : [0, 30, 82, 140][n]; }
function ornTick(D){
  var L = lf(), F = D.foot; if(L.orn.d !== dayKey()) L.orn = {d:dayKey(), g:[]};
  if(!F) return;
  ORN.forEach(function(o, i){ if(L.orn.g.indexOf(i) >= 0 || dist(o[0], o[1], D.x, D.y) > 30 || Math.abs(F.h + 14 - ornH(o[2])) > 24) return;
    L.orn.g.push(i); pay(o[2]); Audio_.sparkle(); puff(o[0], o[1], 14, PARTY, ornH(o[2])); pop(o[0], o[1] - 60, '+' + o[2] + ' 🫧');
    if(L.orn.g.length === ORN.length){ pay(20); toast('All ' + ORN.length + ' found! +20 🫧'); Audio_.great(); remember('orn', holiday() ? '🎄' : '⭐', 'I found everything floating over the town'); }
    else toast((holiday() ? 'Ornament ' : 'Star ') + L.orn.g.length + ' of ' + ORN.length); });
}

/* ---------------- on foot ---------------- */
function getOut(){
  var D = dv2, s, i, o = null;
  for(i=0; i<8 && !o; i++){ s = D.a + Math.PI/2 + i*Math.PI/4; var x = D.x + Math.cos(s)*38, y = D.y + Math.sin(s)*38; if(!inSolid(x, y, 8)) o = [x, y]; }
  var up_ = D.roof && !D.j ? D.roof : null; D.foot = {car:{x:D.x, y:D.y, a:D.a, h:up_ ? up_.top : 0}, h:up_ ? up_.top : 0, vh:0, j:0, ph:0, roof:up_};
  if(up_){ for(i=0, o=null; i<8 && !o; i++){ s = D.a + Math.PI/2 + i*Math.PI/4; x = D.x + Math.cos(s)*26; y = D.y + Math.sin(s)*26; if(Wild.roof(x, y, up_.top)) o = [x, y]; } if(!o) o = [D.x, D.y]; }
  D.roof = null; if(o){ D.x = o[0]; D.y = o[1]; } else { D.x = 570; D.y = 346; }   // in the garage: step out onto the driveway
  D.v = 0; D.auto = D.goal = null; pads(); Audio_.thud(); remember('walk', '👟', 'I got out of the car and explored the town');
  if(!lf().hint){ lf().hint = 1; toast('Tap JUMP three times for a triple jump!'); }
}
function mount(k){
  var F = dv2.foot; if(!F) return; F.ride = k; pads(); Audio_.pop();
  if(k === 'bike'){ bell(); toast('🚲 Ring ring! Ride in the green lane'); remember('bike', '🚲', 'I rode my bicycle around town'); }
}
function getIn(){ var D = dv2, c = D.foot.car; D.x = c.x; D.y = c.y; D.a = c.a; D.foot = null; D.h = D.g0 = c.h || 0; D.vh = D.j = D.hops = 0; D.v = 0; D.auto = D.goal = null; pads(); Audio_.thud(); Amb.starter(); }
function callCar(){
  var D = dv2, c = D.foot.car, best = null, bd = 1e9;
  ROADS.forEach(function(r){ var px = clamp(D.x, Math.min(r.x1, r.x2), Math.max(r.x1, r.x2)), py = clamp(D.y, Math.min(r.y1, r.y2), Math.max(r.y1, r.y2)), d = dist(D.x, D.y, px, py); if(r.name && d < bd){ bd = d; best = [px, py, r]; } });
  c.h = 0; c.a = best[2].y1 === best[2].y2 ? 0 : Math.PI/2; c.x = best[0] + (c.a ? -City.lane(best[2], 1) : 0); c.y = best[1] + (c.a ? 0 : City.lane(best[2], 1)); puff(c.x, c.y, 16, '#fff'); Garage.honk(1); toast('🚗 Beep beep! Here I am');
}
function footTick(dt){
  var D = dv2, F = D && D.foot; if(!F) return false;
  if(window.Play && Play.on){ D.t += dt; F.ph += dt; Play.step(D, dt); townTick(D, dt); Life.tick(dt); if(dv2) driveBar(); return true; }
  D.t += dt; F.ph += dt; D.door = lerp(D.door, dist(D.x, D.y, 570, 310) < 120 ? 1 : 0, Math.min(1, dt*3));
  var v = stickVec(), m = Math.hypot(v.x, v.y), top = (F.ride === 'bike' ? 340 : F.ride ? 290 : 170) + (F.ride && window.Garage ? Garage.fast(F.ride) : 0), want = null, sp = 0;
  if(D.work === undefined){
    if(m > .2){ want = window.Town3D && Town3D.ok() ? Town3D.walk(v, dt) : Math.atan2(v.y, v.x); sp = want === null ? 0 : Math.min(1, m)*top; D.auto = D.goal = null; }
    else if(D.goal){ if(dist(D.goal.x, D.goal.y, D.x, D.y) < 10) D.goal = null; else { want = Math.atan2(D.goal.y - D.y, D.goal.x - D.x); sp = top; } }
    else if(D.auto){ var p = D.auto[D.ai]; if(!p || dist(p[0], p[1], D.x, D.y) < 14){ D.ai++; if(D.ai >= D.auto.length){ D.auto = D.auto.then || null; D.ai = 0; } } else { want = Math.atan2(p[1] - D.y, p[0] - D.x); sp = top; } }
  }
  if(want !== null) D.a = want;
  D.v = lerp(D.v, sp, Math.min(1, dt*(F.ride === 'bike' ? 4 : 10))); if(D.v < 4 && !sp) D.v = 0;      // a bicycle rolls a little
  if(D.v){
    var RR = window.Train, nx = clamp(D.x + Math.cos(D.a)*D.v*dt, window.Wild ? Wild.EDGE[0] : RR ? RR.x0 : 20, window.Wild ? Wild.EDGE[2] : TOWN.w - 20), ny = clamp(D.y + Math.sin(D.a)*D.v*dt, window.Wild ? Wild.EDGE[1] : -30, RR && (D.y > 1490 || RR.pier(nx, 1500)) ? 1677 : 1490), hit = 0; if(RR && (D.y > 1490 || ny > 1490)){ if(!RR.pier(nx, D.y) && D.y > 1490){ nx = D.x; hit++; } if(!RR.pier(nx, ny) && ny > 1490){ ny = D.y; hit++; } } footRules(D);
    if(inSolid(D.x, D.y, 5, F.h) || !inSolid(nx, D.y, 5, F.h)) D.x = nx; else hit++; if(inSolid(D.x, D.y, 5, F.h) || !inSolid(D.x, ny, 5, F.h)) D.y = ny; else hit++;
    if(hit && D.goal && (F.stuck = (F.stuck || 0) + dt) > .6){ D.goal = null; F.stuck = 0; }
    if(Math.abs(Math.cos(D.a)) > .2) F.dir = Math.cos(D.a) > 0 ? 1 : -1; F.back = Math.sin(D.a) < -.8;
  }
  var rf = window.Wild && F.h > 7 ? Wild.roof(D.x, D.y, F.h) : null, fl = rf ? rf.top : 0;       // a flat roof is a floor too
  if(F.h !== fl || F.vh){ F.vh -= 620*dt; F.h += F.vh*dt; if(F.h <= fl){ F.h = fl; F.vh = 0; F.j = 0; if(rf && F.roof !== rf) Wild.onTop(rf); F.roof = rf; puff(D.x, D.y, 5, holiday() ? '#fff' : '#e8d7a8', fl + 1); } } if(!rf) F.roof = null;
  D.park = D.x > GARAGE.x1 - 30 && D.x < GARAGE.x2 + 30 && D.y > GARAGE.y1 && D.y < GARAGE.y2 + 50 ? 'garage' : D.x > 1990 && D.x < 2130 && D.y > 1400 ? 'lot' : null;
  townTick(D, dt); Life.tick(dt); if(dv2) driveBar();
  return true;
}
/* crossing the street on foot has rules too */
function footRules(D){
  if(D.foot.ride === 'bike' && City.onPave(D.x, D.y)){ var nb = City.next(D.x, D.y, Math.cos(D.a), Math.sin(D.a), 40); D.foot.x = null; D.foot.xok = 0; if(nb && nb.st === 'r' && nb.d < 12 && nb.d > -10 && D.v > 60 && !(D.foot.xt > D.t)){ D.foot.xt = D.t + 9; toast('🚲 Red light. Bicycles stop too!'); if(easy()) sayEn('Red light. Bicycles stop too.'); } return; }
  var F = D.foot, r = City.onPave(D.x, D.y), c = r && City.crossNear(D.x, D.y, 190); if(!r){ if(F.xok){ F.xok = 0; City.stat.walk++; City.good(1, 'Safe crossing!'); } F.x = null; return; }
  if(F.x === r) return; F.x = r; F.xok = 0; if(!c || !c.light || D.auto) return;
  if(City.walkOk(c, r) || City.light(c, r.hor ? 'h' : 'v') === 'r') F.xok = 1; else if(!(F.xt > D.t)){ F.xt = D.t + 9; toast('✋ Wait for the walking light, then cross'); if(easy()) sayEn('Wait for the walking light, then cross.'); }
}
function jump(){
  var D = dv2, F = D.foot; if(F.j >= 3) return; F.j++; F.vh = [0, 230, 230, 300][F.j]; if(!F.h) F.h = .1;
  Audio_.sweep(260 + F.j*110, 520 + F.j*200, .16, 'sine', .1); if(F.j === 3){ toast('TRIPLE JUMP!'); puff(D.x, D.y, 18, PARTY, F.h); Audio_.sparkle(); }
}
function bell(){
  Snd.bell(2100, .05, .7); Snd.bell(2100, .05, .9, .17);
  peds.forEach(function(p){ if(!p.home && !p.hide && p.st === 'walk' && dist(p.x, p.y, dv2.x, dv2.y) < 150){ p.wave = 1.6; say(p, pick(['Hi!', 'Nice bike!', 'Ring ring!']), 1.6); } });
}
function throwIt(){
  var D = dv2, F = D.foot; if(D.work !== undefined || F.cool > D.t) return; F.cool = D.t + .3;
  if(F.ride === 'bike') return bell();
  if(!holiday()){ puff(D.x, D.y, 16, '#ff6f9c'); Audio_.bonk(); items.forEach(function(o){ if(dist(o.x, o.y, D.x, D.y) < 80) kick(o, Math.atan2(o.y - D.y, o.x - D.x), 240); }); return; }
  // aim a little at whoever is in front, so small hands hit things too
  var a = D.a, bd = 260; peds.concat(items).forEach(function(o){ if(o.home) return; var d = dist(o.x, o.y, D.x, D.y), b = Math.atan2(o.y - D.y, o.x - D.x); if(d < bd && Math.abs(wrapA(b - D.a)) < .6){ bd = d; a = b; } });
  balls.push({x:D.x, y:D.y, h:22 + F.h, vh:70, vx:Math.cos(a)*380, vy:Math.sin(a)*380, me:1}); Audio_.sweep(500, 300, .1, 'sine', .06);
}
function ballTick(dt){
  var D = dv2; balls = balls.filter(function(b){
    b.x += b.vx*dt; b.y += b.vy*dt; b.vh -= 260*dt; b.h += b.vh*dt; if(b.h < 0){ puff(b.x, b.y, 5, '#fff', 1); return false; }
    var i, o;
    if(b.me){
      for(i=0; i<items.length; i++){ o = items[i]; if(!o.t && dist(o.x, o.y, b.x, b.y) < 18){ kick(o, Math.atan2(b.vy, b.vx), 200); return false; } }
      for(i=0; i<peds.length; i++){ o = peds[i]; if(!o.home && !o.hide && dist(o.x, o.y, b.x, b.y) < 18){ puff(b.x, b.y, 12, '#fff', 18); Audio_.pop(.08); say(o, pick(['Hee hee!', 'You got me!', 'Snowball fight!', 'Brrr!']), 2); o.vh = 120; o.h = .1;
        if(o.st === 'walk'){ o.t = 1.6; (function(q){ setTimeout(function(){ if(!dv2) return; var A = Math.atan2(dv2.y - q.y, dv2.x - q.x); balls.push({x:q.x, y:q.y, h:22, vh:60, vx:Math.cos(A)*300, vy:Math.sin(A)*300}); }, 900); })(o); } return false; } }
      if(santa && santa.h < 60 && dist(santa.x, santa.y, b.x, b.y) < 40){ puff(b.x, b.y, 12, '#fff', 18); santaSays('Ho ho ho! Good throw!'); return false; }
    } else if(dist(D.x, D.y, b.x, b.y) < 18 && (!D.foot || D.foot.h < 20)){ puff(b.x, b.y, 12, '#fff', 18); toast(pick(['Splat!', 'They got you!', 'Brrr!'])); return false; }
    return true; });
}

/* ---------------- Santa ---------------- */
function chim(h){ var c = h.kid && window.House && House.chimAt ? House.chimAt(h) : null; return c || [h.x + h.w*.74, h.y + h.h*.3]; }
function santaSays(t){ if(santa){ santa.say = t; santa.sayT = 3; } }
function santaTick(dt){
  if(!santaTime()){ santa = null; return; }
  if(!santa) santa = {x:-250, y:120, h:120, st:'fly', t:0, dir:1, last:-1, n:0, tr:0, gifts:{}, man:0};
  var S = santa, D = dv2, h, c, d; if(S.sayT > 0) S.sayT -= dt;
  if(S.st === 'fly'){
    if(S.to === undefined){ if(!S.n) S.to = 0; else do { S.to = Math.floor(Math.random()*TOWN_HOUSES.length); } while(S.to === S.last); S.n++; }   // our house first
    h = TOWN_HOUSES[S.to]; c = chim(h); var tx = c[0] - 40, ty = c[1] + 12, dx = tx - S.x, dy = ty - S.y; d = Math.hypot(dx, dy);
    var sp = Math.min(200, 45 + d*.8); if(d > 3){ S.x += dx/d*Math.min(d, sp*dt); S.y += dy/d*Math.min(d, sp*dt); if(d > 30) S.dir = dx > 0 ? 1 : -1; }
    S.h = lerp(S.h, clamp(d*.55, 6, 125), Math.min(1, dt*2)); S.tr -= dt;
    if(S.tr < 0 && seen(S.x, S.y, 100)){ S.tr = LOW ? .16 : .06; fx.push({k:'p', x:S.x - S.dir*30, y:S.y, h:S.h + Math.random()*10, vx:-S.dir*30, vy:Math.random()*20 - 10, vh:0, c:pick(['#ffe9a8', '#fff', '#ffd479']), r:2 + Math.random()*2, t:0, life:1.1, fl:1}); }
    if(seen(S.x, S.y, 0) && (S.jt = (S.jt || 0) - dt) < 0){ S.jt = .5; Audio_.tone(2100 + Math.random()*500, .08, 'sine', .012); Audio_.tone(2600, .07, 'sine', .01, .12); }
    if(d < 4){ S.st = 'roof'; S.t = 0; S.dir = 1; S.last = S.to; Audio_.thud();
      if(seen(S.x, S.y, 0)){ toast('🎅 Shh… Santa is on the roof!'); if(remember('santa', '🎅', 'I saw Santa land on a roof')) pay(5); } }
  } else {
    var p = S.t; S.t += dt; h = TOWN_HOUSES[S.last]; c = chim(h); S.h = 6;
    var on = function(a){ return p < a && S.t >= a; }, vis = seen(c[0], c[1], 0);
    if(on(3.2) && vis){ Audio_.sweep(700, 180, .5, 'sine', .08); puff(c[0], c[1], 12, '#d8d8de', 20); }
    if(on(4.6) && vis){ Audio_.sparkle(); puff(c[0], c[1], 14, PARTY, 24); }
    if(on(6.2)){ S.gifts[S.last] = 1; if(vis){ Audio_.pop(); puff(c[0], c[1], 10, '#d8d8de', 20); santaSays('Ho ho ho!'); } }
    if(S.t > 9){ S.st = 'fly'; S.to = undefined; if(vis){ Audio_.sweep(300, 900, .6, 'triangle', .05); } }
  }
}
function deer(g, x, y, t, i, red){
  var r = Math.sin(t*12 + i*1.7)*3; g.strokeStyle = '#7a4a2a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 6, y - 7); g.lineTo(x - 7 - r, y); g.moveTo(x - 4, y - 7); g.lineTo(x - 4 + r, y); g.moveTo(x + 5, y - 7); g.lineTo(x + 6 + r, y); g.moveTo(x + 7, y - 7); g.lineTo(x + 8 - r, y); g.stroke();
  g.fillStyle = '#a0683c'; g.beginPath(); g.ellipse(x, y - 9, 10, 4.6, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(x + 5, y - 10); g.lineTo(x + 11, y - 19); g.lineTo(x + 14, y - 16); g.lineTo(x + 9, y - 7); g.fill();
  g.beginPath(); g.ellipse(x + 15, y - 18, 5, 3, .2, 0, 7); g.fill(); g.strokeStyle = '#6b4423'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + 12, y - 20); g.lineTo(x + 9, y - 28); g.moveTo(x + 11, y - 24); g.lineTo(x + 14, y - 28); g.stroke();
  g.fillStyle = red ? '#ff3030' : '#2a1a12'; g.beginPath(); g.arc(x + 20, y - 18, red ? 2.4 : 1.2, 0, 7); g.fill();
}
function drawSanta(g, t, sx, sy, z){
  var S = santa; if(!S) return;
  var x = sx(S.x), y = sy(S.y), h = S.h*z, SN = {skin:'#f7dcc6', hair:'#fff', style:'short', shirt:'#d9302f', beard:'#fff', santaHat:1, scarf:'#fff'};
  if(S.st === 'roof'){                                       // to the chimney, down it, and back
    var c = chim(TOWN_HOUSES[S.last]), a = S.t, k = a < 1 ? 0 : a < 2.4 ? (a - 1)/1.4 : a < 7 ? 1 : a < 8.3 ? 1 - (a - 7)/1.3 : 0, px = sx(lerp(S.x, c[0], k)), py = sy(lerp(S.y, c[1], k)), up = a < 2.4 || a > 7 ? 0 : 16;
    var down = a < 2.6 ? 0 : a < 3.6 ? (a - 2.6) : a < 6.2 ? 1 : a < 7 ? 1 - (a - 6.2)/.8 : 0, moving = (a > 1 && a < 2.4) || (a > 7 && a < 8.3);
    if(a > .8 && a < 8.4 && down < 1){ g.save(); if(up){ g.beginPath(); g.rect(px - 60*z, py - 120*z, 120*z, 120*z - 15*z); g.clip(); }
      person(g, px, py - up*z + down*46*z, z*1.15, SN, {ph:t, mv:moving, dir:a > 7 ? -1 : 1, carry:a < 6 ? '🎁' : ''}); g.restore(); }
    if(down === 1){ g.font = Math.round(13*z) + 'px serif'; g.textAlign = 'center'; g.fillText('✨', px, py - (24 + Math.sin(t*8)*3)*z); }
  }
  g.fillStyle = 'rgba(0,0,0,' + (.22 - S.h*.0009) + ')'; g.beginPath(); g.ellipse(x + S.dir*40*z, y + 6*z, 70*z, 8*z, 0, 0, 7); g.fill();
  if(x < -200 || x > VW + 200 || y - h < -120 || y - h > VH + 120) return;
  g.save(); g.translate(x, y - h + Math.sin(t*3)*3*z*(S.st === 'fly' ? 1 : 0)); g.scale(z*1.1*S.dir, z*1.1);
  g.strokeStyle = 'rgba(120,70,30,.8)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(20, -12); g.lineTo(136, -12); g.stroke();
  for(var i=0; i<4; i++) deer(g, 44 + i*28, S.st === 'fly' ? Math.sin(t*5 + i)*3 : 0, S.st === 'fly' ? t : 0, i, i === 3);
  g.fillStyle = '#8a5a2f'; g.beginPath(); g.arc(-14, -20, 11, 0, 7); g.fill(); g.font = '11px serif'; g.textAlign = 'center'; g.fillText('🎁', -15, -28);
  g.fillStyle = '#c22a2a'; g.beginPath(); g.moveTo(-26, -24); g.quadraticCurveTo(-26, -4, -12, -4); g.lineTo(16, -4); g.quadraticCurveTo(26, -8, 22, -18); g.quadraticCurveTo(14, -10, 4, -13); g.lineTo(-18, -13); g.fill();
  g.strokeStyle = '#ffd479'; g.lineWidth = 2; g.beginPath(); g.moveTo(-26, 1); g.lineTo(20, 1); g.quadraticCurveTo(28, 0, 27, -7); g.moveTo(-14, -4); g.lineTo(-14, 1); g.moveTo(10, -4); g.lineTo(10, 1); g.stroke();
  g.restore();
  if(S.st === 'fly' || S.t < .8 || S.t > 8.4){ g.save(); g.beginPath(); g.rect(x - 60*z, y - h - 90*z, 120*z, 78*z); g.clip(); person(g, x + 3*S.dir*z, y - h - 1*z + (S.st === 'fly' ? Math.sin(t*3)*3*z : 0), z, SN, {ph:t, dir:S.dir, wave:S.sayT > 0}); g.restore(); }
  if(S.sayT > 0) talkBubble(g, x, y - h - 52*z, S.say, z);
}
function openGift(i){
  var L = lf(); L.gift[i] = dayKey(); var r = pick([['15 pearls', '🫧', function(){ pay(15); }], ['10 lemons for your lemonade', '🍋', function(){ biz().lemons += 10; }], ['12 coins for your piggy bank', '💰', function(){ biz().coins += 12; }]]);
  r[2](); dirty(); Audio_.great(); puff(dv2.x, dv2.y, 30, PARTY, 20); remember('gift', '🎁', 'Santa left me a present');
  placeShow('🎁 From Santa', r[1] + ' For you!', null, 'You got ' + r[0] + '! Santa will come again tomorrow.', function(){});
}
function myHouse(i){ var h = TOWN_HOUSES[i]; return h.ours || h.kid === P; }

/* ---------------- things that happen in town ---------------- */
var JOY = [[523,.5],[494,.38],[440,.13],[392,.75],[349,.25],[330,.5],[294,.5],[262,.75],[392,.25],[440,.75],[440,.25],[494,.75],[494,.25],[523,1]];
var BELLS = [[330,.25],[330,.25],[330,.5],[330,.25],[330,.25],[330,.5],[330,.25],[392,.25],[262,.38],[294,.13],[330,1]];
var TWINK = [[262,.4],[262,.4],[392,.4],[392,.4],[440,.4],[440,.4],[392,.8],[349,.4],[349,.4],[330,.4],[330,.4],[294,.4],[294,.4],[262,.8]];
function tune(T, g){ var w = 0; T.forEach(function(n){ Audio_.tone(n[0], n[1]*1.1, 'triangle', g, w); if(!LOW) Audio_.tone(n[0]*1.5, n[1], 'sine', g*.3, w); w += n[1]; }); return w; }
var CAROL = [1735, 762];
function startEvent(){
  var o = ['carol', 'fire', 'ice', 'puppy'], k = pick(o.filter(function(x){ return !(ev && ev.k === x) && !(x === 'puppy' && (dog || job)); }));
  if(k === 'carol'){ ev = {k:k, t:0, life:55, m:0}; toast(holiday() ? '🎶 Carolers are singing at the church!' : '🎶 The choir is singing at the church!'); }
  else if(k === 'fire' || k === 'ice'){ var c = makeCar(1, k); c.top = k === 'fire' ? 190 : 70; for(var i=0; i<20 && seen(c.x, c.y, 80); i++) placeOn(c); cars.push(c); ev = {k:k, t:0, life:k === 'fire' ? 30 : 70, c:c, m:0}; toast(k === 'fire' ? '🚒 The fire truck is going to rescue a cat!' : '🍦 The ice cream truck is in town!'); }
  else { var s = pick([[1700, 1100], [250, 1000], [1080, 1000], [2220, 1300], [590, 1108]]); dog = {x:s[0], y:s[1], hx:s[0], hy:s[1], tx:s[0], ty:s[1], follow:0, d:1}; ev = {k:k, t:0, life:5};
    startJob({n:'Find the puppy', ic:'🐶', pay:12, mem:['puppy', '🐶', 'I found a lost puppy'], steps:[{at:function(){ return [dog.x, dog.y]; }, r:44, ic:'🐶', txt:'A puppy is lost! Follow the arrow', done:function(){ dog.follow = 1; Audio_.chirp(); }}, {x:335, y:410, r:80, ic:'🏠', txt:'Take him home to the Kim twins on Maple Lane'}], end:function(){ dog = null; }, quit:function(){ dog = null; }}); }
}
function eventTick(dt){
  var D = dv2; evT -= dt; if(evT <= 0 && !parade){ evT = 55 + Math.random()*35; if(!ev) startEvent(); }
  if(ev){ ev.t += dt; ev.m -= dt;
    if(ev.k === 'carol' && ev.m <= 0){ var near = dist(D.x, D.y, CAROL[0], CAROL[1]) < 520; ev.n = (ev.n || 0) + 1; ev.m = near ? Amb.choir(holiday()) + 1.5 : 1; if(near) ev.life = Math.max(ev.life, ev.t + ev.m); }
    if(ev.c && ev.m <= 0 && dist(D.x, D.y, ev.c.x, ev.c.y) < 500){ if(ev.k === 'fire'){ Audio_.sweep(500, 800, .4, 'sine', .035); Audio_.sweep(800, 500, .4, 'sine', .035, .42); ev.m = .9; } else ev.m = tune(TWINK.slice(0, 7), .035) + 2; }
    if(ev.t > ev.life){ if(!ev.c){ ev = null; if(!parade) Amb.end(); } else if(!seen(ev.c.x, ev.c.y, 60)){ cars.splice(cars.indexOf(ev.c), 1); ev = null; } } }
  if(dog){ var d = dist(dog.x, dog.y, D.x, D.y);
    if(dog.follow){ if(d > 30){ var s = Math.min(d - 28, Math.max(120, d*2)*dt); dog.d = D.x > dog.x ? 1 : -1; dog.x += (D.x - dog.x)/d*s; dog.y += (D.y - dog.y)/d*s; dog.mv = 1; } else dog.mv = 0; }
    else { if(dist(dog.x, dog.y, dog.tx, dog.ty) < 6){ dog.tx = dog.hx + Math.random()*180 - 90; dog.ty = dog.hy + Math.random()*90 - 45; } var a = Math.atan2(dog.ty - dog.y, dog.tx - dog.x); dog.x += Math.cos(a)*50*dt; dog.y += Math.sin(a)*50*dt; dog.d = Math.cos(a) > 0 ? 1 : -1; dog.mv = 1; } }
  // somebody in the street needs a hand
  askT -= dt; if(askT <= 0){ askT = 35; if(!job && !peds.some(function(p){ return p.ask; })){ var q = peds.filter(function(p){ return p.st === 'walk' && !p.home && !p.kid && dist(p.x, p.y, D.x, D.y) < 900; }); if(q.length){ var w = pick(q); askN = (askN + 1 + Math.floor(Math.random()*(ASKS.length - 1))) % ASKS.length; w.ask = ASKS[askN]; w.t = 60; } } }
  peds.forEach(function(p){ if(p.ask && !job && p.t < 1) p.ask = null; });
  if(parade){ parade.t += dt; parade.m -= dt; if(parade.m <= 0){ var pn = paradeNear(D.x, D.y); parade.m = pn < 1300 || parade.t < PWAIT && D.y > 500 ? Amb.band(holiday()) + .1 : 1; }
    if(paradeNear(D.x, D.y) < 420 && Math.random() < dt*14) fx.push({k:'p', x:D.x + Math.random()*700 - 350, y:D.y + Math.random()*300 - 150, h:160, vx:Math.random()*30 - 15, vy:0, vh:-30, c:pick(PARTY), r:3, t:0, life:3, fl:1}); if(parade.t > PEND){ parade = null; pdOff = D.t + 45; toast('🎉 What a parade! Thank you for coming'); } else paradeFun(D, dt); }
  else if(Net.st === 'on' && !(pdOff > D.t)) peerList().forEach(function(q){ if(!parade && q.s && q.s.sc === 'drive' && q.s.pd > 0 && q.s.pd < PEND - 12) startParade(q.s.pd, q.s.nm); });
}
/* Two times along the whole of Market Street: there and back. It waits a little at the start, so
   everybody can come, and linked iPads see the same parade at the same time. */
var PN = 36, PV = 40, PGAP = 44, PWAIT = 25, PLEN = 2200, PEND = PWAIT + (PLEN*2 + PN*PGAP)/PV, pdOff = 0, FLOAT = ['🎂', '🐳', '🚀', '🍋', '🐧', '🦄', '🎁'], candyT = 0;
/* where number k is now: [x, y, which way, what] */
function paradeAt(k){
  if(!parade) return null; var u = Math.max(0, parade.t - PWAIT)*PV - k*PGAP + 60, side = k % 2 ? 11 : -11, kind = k % 5 === 2 ? 'float' : k % 9 === 7 ? 'big' : 'walk'; if(u < 0 || u > PLEN*2) return null; if(kind !== 'walk') side = 0;
  return u < PLEN ? [2300 - u, 780 + side, Math.PI, kind] : [100 + u - PLEN, 820 + side, 0, kind];
}
function paradeNear(x, y){ var b = 1e9, k, p; if(!parade) return b; for(k=0; k<PN; k+=2){ p = paradeAt(k); if(p) b = Math.min(b, dist(x, y, p[0], p[1])); } return b; }
/* the people in the parade throw candy to everybody who comes to watch */
function paradeFun(D, dt){
  if(!parade.told && parade.t > PWAIT){ parade.told = 1; toast('🥁 Here comes the parade!'); } var n = paradeNear(D.x, D.y); if(n > 170 || D.veh) return;
  if(!parade.saw){ parade.saw = 1; sayEn('Here comes the parade! Catch the candy!'); remember('sawparade', '🥁', 'I watched the big parade on Market Street'); }
  candyT -= dt; if(candyT <= 0){ candyT = 4; biz().coins++; pop(D.x, D.y - 40, '🍬 +1 💰', '#ffe27a'); Audio_.pop(); }
}
function startParade(at, who){
  if(!dv2 || scene !== 'drive' || parade) return; parade = {t:typeof at === 'number' ? at : 0, m:0}; Audio_.great(); if(who){ toast('🎉 ' + who + ' has a parade! Come to Market Street'); sayEn('There is a parade on Market Street! Come and see!'); return; }
  toast('🎉 The town is having a parade!'); sayEn('The town is having a parade! Come to Market Street. It starts soon.');
}
/* the closest good place to watch from */
function watchParade(){ Menu.goIn({k:'spot', x:1345, y:744, stop:[1340, 800], n:'the parade', ic:'🎉'}); }

/* ---------------- jobs and errands ---------------- */
/* A job is a list of steps. A step has a place to go to (x, y), a question (q), or both: the
   question waits until you get there. Wrong answers cost nothing; you just try again. */
function startJob(j){ job = j; j.i = 0; j.wait = .9; j.skip = 0; if(j.veh) drive(j.veh); toast(j.ic + ' ' + (j.steps[0].txt || j.n)); }
function stepAt(){ var s = job.steps[job.i]; return s.at ? s.at() : [s.x, s.y]; }
function jobTick(dt){
  if(!job) return; var s = job.steps[job.i], D = dv2;
  if(s.until){ if(!s.until()) return; jobNext(); return; }
  if(s.at || s.x){ var a = stepAt(); if((dist(a[0], a[1], D.x, D.y) > (s.r || 75) && !(window.Park && Park.reach(D, a[0], a[1]))) || Math.abs(D.v) > 240) return; }
  if(s.q){ job.wait -= dt; if(job.wait <= 0 && !job.skip && !overlay) openQ(); return; }
  jobNext();
}
function jobNext(){
  var s = job.steps[job.i], D = dv2; if(s.done) s.done(); job.i++; job.wait = .5; job.skip = 0;
  if(job.i < job.steps.length){ Audio_.good(); puff(D.x, D.y, 12, PARTY); var n = job.steps[job.i]; if(n.txt) toast(n.ic + ' ' + n.txt); return; }
  var j = job; job = null; if(j.end) j.end(); if(j.veh) D.veh = null; lf().jobs++; if(j.id) lf().done[j.id] = (lf().done[j.id] || 0) + 1; pay(j.pay); if(j.coins) biz().coins += j.coins; Audio_.great(); puff(D.x, D.y, 30, PARTY, 20);
  toast('💛 ' + (j.thanks || 'You did it!') + ' +' + j.pay + ' 🫧' + (j.coins ? ' +' + j.coins + ' 💰' : '')); if(j.mem) remember(j.mem[0], j.mem[1], j.mem[2]); if(window.Story && j.id !== 'haul') Story.add('help'); star();
}
function stopJob(){ var j = job; if(!j) return; job = null; if(j.quit) j.quit(); if(j.ped) freePed(j.ped); if(j.veh) dv2.veh = null; }
function openQ(){
  var j = job, q = j.steps[j.i].q; D_stop(); j.skip = 1;                         // leaving the question keeps the mission: a button brings it back
  placeShow(j.ic + ' ' + j.n, q.t, q.who || null, q.say, function(b){
    if(q.pic){ var p = el('div', 'wordpic', q.pic); p.style.fontSize = q.ps || '40px'; b.appendChild(p); }
    if(q.ru) plBtn(b, '🔊 Hear it', function(){ Audio_.say(q.ru); }, 'ghost');
    var grid = el('div', 'grid3'), hint = el('p', 'note'); hint.style.fontSize = '17px'; hint.style.color = '#ffd479'; b.appendChild(grid); b.appendChild(hint);
    q.c.forEach(function(c, k){ var t = el('div', 'tile'); big(t, String(c.ic === undefined ? c.t : c.ic)); if(c.ic !== undefined) t.appendChild(document.createTextNode(c.t));
      t.onclick = function(){ if(job !== j || t.used) return;
        if(k === q.ok){ Help.clear(); t.used = 1; t.className = 'tile sel'; Audio_.good(); hint.textContent = '⭐ ' + (q.yes || 'Yes! That is right.'); setTimeout(function(){ if(job !== j || !dv2) return; if(overlay === 'lPlace') placeLeave(); jobNext(); }, 1300); [].forEach.call(grid.children, function(x){ x.used = 1; }); }
        else { t.used = 1; t.style.opacity = .35; Audio_.nope(); hint.textContent = '💡 ' + q.hint; sayEn(q.hint, q.who); } };
      grid.appendChild(t); });
    if(q.ru){ var right = function(){ return job === j && overlay === 'lPlace' && !grid.children[q.ok].used ? grid.children[q.ok] : null; }; Help.watch(right);
      var hb = plBtn(b, '🙋 Help me', function(){ hb.hidden = true; if(Help.glow(right)){ hint.textContent = '💡 ' + q.hint; sayEn('Here is some help. This word is ' + q.ru + '. Tap the glowing picture.', q.who); } }); }
  });
  if(q.ru) setTimeout(function(){ if(overlay === 'lPlace') Audio_.say(q.ru); }, 1500);
}
function D_stop(){ var D = dv2; D.v = 0; D.auto = D.goal = null; }
/* get into something else to drive; the car changes into it and back again */
function drive(k){
  var D = dv2; if(D.foot){ D.foot.ride = ''; callCar(); getIn(); } D.veh = k; puff(D.x, D.y, 20, '#fff'); if(k) horn(); $q('#boatBar').dataset.key = '';
}
function $q(x){ return document.querySelector(x); }
function door(i){ var h = TOWN_HOUSES[i]; return {x:h.x + h.w/2, y:440}; }
var HOUSE_NO = [3, 1, 5, 7, 2, 4, 6];
function doorNo(n){ return door(HOUSE_NO.indexOf(n)); }
function someDoors(n){ var a = TOWN_HOUSES.map(function(h, i){ return i; }).sort(function(){ return Math.random() - .5; }); return a.slice(0, n).map(door); }
function pizza(){ var ds = someDoors(3); startJob({n:'Pizza delivery', ic:'🍕', pay:10, coins:14, thanks:'Hot and yummy!', mem:['pizza', '🍕', 'I delivered pizza all over town'],
  steps:[{x:2095, y:800, ic:'🛒', txt:'Pick up 3 pizzas at the grocery store'}].concat(ds.map(function(d, i){ return {x:d.x, y:d.y, ic:'🍕', txt:['First', 'Second', 'Last'][i] + ' pizza: follow the arrow to the house'}; }))}); }
function helpSanta(){ var ds = someDoors(2), sp = [[1500, 1108], [700, 1108], [1284, 620], [1950, 1000], [1480, 852]].sort(function(){ return Math.random() - .5; });
  startJob({n:'Help Santa', ic:'🎁', pay:15, thanks:'Santa says thank you!', mem:['helpsanta', '🎁', 'I helped Santa deliver lost presents'], steps:[{x:sp[0][0], y:sp[0][1], r:50, ic:'🎁', txt:'A present fell off the sleigh! Go and get it'}, {x:ds[0].x, y:ds[0].y, ic:'🏠', txt:'Take it to this house'}, {x:sp[1][0], y:sp[1][1], r:50, ic:'🎁', txt:'There is one more! Get it'}, {x:ds[1].x, y:ds[1].y, ic:'🏠', txt:'Take it to this house'}]}); }
function jobsMenu(){
  if(job) return placeShow('⭐ Missions', job.ic + ' ' + job.n, null, (job.steps[job.i].txt || 'There is a question waiting for you') + '.', function(b){ if(job.steps[job.i].q && !job.steps[job.i].x) plBtn(b, '❓ Go to the question', function(){ placeLeave(); openQ(); }); plBtn(b, '✖ Stop this mission', function(){ stopJob(); placeLeave(); }, 'ghost'); });
  placeShow('⭐ Missions', 'What would you like to do?', null, 'Every mission helps somebody. Five kindness stars and the town has a parade!', function(b){
    var grid = el('div', 'grid3'); b.appendChild(grid);
    function add(ic, t, s, fn){ var c = el('div', 'tile'); big(c, ic); c.appendChild(document.createTextNode(t)); sub(c, s); c.onclick = function(){ placeLeave(); fn(); }; grid.appendChild(c); }
    function m(id, ic, t, s, fn){ var n = lf().done[id]; add(ic, t, (n ? '⭐ done ' + n + (n === 1 ? ' time' : ' times') : s), fn); }
    if(window.Jobs) add('💼', 'Job center', 'Work, and earn coins', Jobs.open); m('school', '🚦', 'Driving school', 'Learn the rules of the road', schoolJob); m('bus', '🚌', 'Bus driver', 'Drive the bus and count', busJob); m('cones', '🍦', 'Ice cream truck', 'Sell cones, count money', coneJob);
    if(window.Lab) m('deliver', '🥤', 'Bottle delivery', 'Drive bottles to the store', Lab.deliver); if(window.Trouble && Trouble.towJob) m('tow', '🚨', 'Tow truck', 'Help cars that broke down', Trouble.towJob);
    m('fire', '🚒', 'Save the cat', 'Drive the fire truck', fireJob); m('paper', '🚲', 'Paper route', 'Ride and find numbers', paperJob);
    m('detective', '🔍', 'Cookie mystery', 'Find the clues', detectiveJob); if(!Help.off()) m('hunt', '🔤', 'Russian words', 'Read and find the place', huntJob);
    add('🏗️', 'Build the city', 'Roads, homes, a stadium', City.planner); if(parade) add('🎉', 'See the parade', 'It is on Market Street now', watchParade); else add('🎉', 'Start a parade', 'For the whole town, 10 coins', function(){ if(biz().coins < 10) return toast('A parade costs 10 coins 💰'); biz().coins -= 10; startParade(); }); add('🍕', 'Pizza delivery', '10 pearls and 14 coins', pizza); if(santaTime()) add('🎁', 'Help Santa', '15 pearls', helpSanta); if(santaTime() && window.Sleigh) add('🛷', 'Ride with Santa', 'Fly in the sleigh', Sleigh.open);
    b.appendChild(el('p', 'eyebrow', 'Just for fun: what do you want to drive?')); var g2 = el('div', 'grid3'); b.appendChild(g2);
    [['', '🚗', 'My car'], ['bus', '🚌', 'Bus'], ['fire', '🚒', 'Fire truck'], ['ice', '🍦', 'Ice cream truck']].forEach(function(v){ var c = el('div', 'tile' + ((dv2.veh || '') === v[0] ? ' sel' : '')); big(c, v[1]); c.appendChild(document.createTextNode(v[2])); c.onclick = function(){ placeLeave(); drive(v[0]); }; g2.appendChild(c); });
    b.appendChild(el('p', 'note', 'People with a ❗ need help too. Walk up to them and say hi. The neighbors on Maple Lane have more favors once you know them.'));
  });
}
/* ============================ MISSIONS ============================
   Each one is something fun to do in town with a little learning tucked
   inside, set by how hard the diver's game is (save.mode):
     bus        counting on and off            fire       adding up a house number
     cones      money and change               paper      odd and even, what comes next
     detective  ruling things out              hunt       reading Russian words
   ================================================================= */
function easy(){ return save.mode === 'easy'; }
function ri(a, b){ return a + Math.floor(Math.random()*(b - a + 1)); }
function mix(a){ a = a.slice(); for(var i=a.length - 1; i>0; i--){ var j = ri(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function rep(ic, n){ var o = ''; for(var i=0; i<n; i++) o += ic; return o; }
/* a number question: the right answer and two near ones */
function numQ(o, n){ var c = [n], d; while(c.length < 3){ d = n + pick([-3, -2, -1, 1, 2, 3]); if(d >= 0 && c.indexOf(d) < 0) c.push(d); } c = mix(c); o.c = c.map(function(x){ return {t:x}; }); o.ok = c.indexOf(n); return o; }
function pickQ(o, list, right){ var c = mix(list); o.c = c; o.ok = c.indexOf(right); return o; }

function busJob(){
  var e = easy(), a = e ? ri(1, 2) : ri(4, 8), b = e ? ri(1, 2) : ri(3, 7), c = e ? 1 : ri(2, a + b - 2), left = a + b - c, k = '🧒';
  startJob({id:'bus', veh:'bus', n:'Bus driver', ic:'🚌', pay:14, coins:16, thanks:'Everybody got there safely!', mem:['bus', '🚌', 'I drove the bus'], steps:[
    {x:935, y:440, ic:'🚏', txt:'Drive to the first bus stop, on Maple Lane', q:numQ({t:'First stop!', say:a + (a === 1 ? ' child gets' : ' children get') + ' on the bus. How many children are on the bus?', pic:rep(k, a), hint:'Count the children, one by one.', yes:'Yes, ' + a + '! Off we go.'}, a)},
    {x:1495, y:800, ic:'🚏', txt:'Next stop: by the dentist', q:numQ({t:'More children!', say:a + ' on the bus, and ' + b + ' more get on. How many now?', pic:rep(k, a) + ' + ' + rep(k, b), ps:e ? '40px' : '26px', hint:'Start at ' + a + ' and count ' + b + ' more.', yes:a + ' + ' + b + ' = ' + (a + b)}, a + b)},
    {x:2000, y:1010, ic:'🌳', txt:'Next stop: the park', q:numQ({t:'Park stop', say:c + (c === 1 ? ' child gets' : ' children get') + ' off to play. ' + (a + b) + ' take away ' + c + '. How many are still on the bus?', pic:rep(k, a + b), ps:e ? '40px' : '26px', hint:'Start at ' + (a + b) + ' and count back ' + c + '.', yes:(a + b) + ' − ' + c + ' = ' + left}, left)},
    {x:1340, y:800, ic:'🏫', txt:'Last stop: take everybody to school'}]});
}
function coneJob(){
  var e = easy(), p1 = e ? 2 : ri(3, 5), n1 = e ? 1 : ri(2, 4), n2 = e ? 2 : ri(3, 5), p2 = e ? 1 : ri(2, 4), pay_ = p2*n2 <= 9 ? 10 : 20, cost = p2*n2, ch = pay_ - cost;
  var big3 = [{ic:'1 💰', t:'one coin'}, {ic:'3 💰', t:'three coins'}, {ic:'2 💰', t:'two coins'}];
  var deals = [{ic:'4 💰', t:'for 1 cone'}, {ic:'6 💰', t:'for 2 cones'}, {ic:'12 💰', t:'for 3 cones'}];
  startJob({id:'cones', veh:'ice', n:'Ice cream truck', ic:'🍦', pay:14, coins:16, thanks:'Everybody loved the ice cream!', mem:['cones', '🍦', 'I drove the ice cream truck and sold cones'], steps:[
    {x:1865, y:800, ic:'🍦', txt:'Load the truck at the ice cream shop'},
    {x:1250, y:1000, ic:'🙋', txt:'Somebody wants ice cream! Follow the arrow', q:numQ({t:'First customer', say:e ? 'One cone costs 2 coins. How many coins do they give you?' : 'They want ' + n1 + ' cones. Each cone costs ' + p1 + ' coins. How many coins is that?', pic:e ? '💰💰' : rep('🍦', n1), hint:e ? 'Count the money bags.' : 'Add ' + p1 + ', ' + n1 + ' times.', yes:e ? 'Yes, 2 coins!' : n1 + ' × ' + p1 + ' = ' + n1*p1}, e ? 2 : n1*p1)},
    {x:635, y:440, ic:'🙋', txt:'Another customer on Maple Lane!', q:e ? numQ({t:'Two friends', say:'Two friends want one cone each. How many cones do you make?', pic:'🧒🧒', hint:'One cone for each friend.', yes:'Yes, 2 cones!'}, 2)
      : numQ({t:'Can you give change?', say:n2 + ' cones at ' + p2 + ' coins each is ' + cost + ' coins. They give you ' + pay_ + '. How many coins do you give back?', pic:rep('🍦', n2), hint:'Count up from ' + cost + ' to ' + pay_ + '.', yes:pay_ + ' − ' + cost + ' = ' + ch}, ch)},
    {x:2000, y:1010, ic:'🌳', txt:'One more, at the park!', q:e ? pickQ({t:'What is the best deal?', say:'Which one costs the least? You save money when you pay less.', hint:'Which number is the smallest?', yes:'Yes, one coin is the least!'}, big3, big3[0]) : pickQ({t:'What is the best deal?', say:'Which one is the best deal? Think about how much each cone costs.', pic:'🍦', hint:'2 cones for 6 coins is 3 coins for each cone.', yes:'Yes! 3 coins for each cone. The others cost 4 each.'}, deals, deals[1])}]});
}
function schoolJob(){
  var e = easy(), S = City.stat, b = {}, L = [{ic:'❤️', t:'Red'}, {ic:'💛', t:'Yellow'}, {ic:'💚', t:'Green'}];
  function mark(){ b = {red:S.red, stop:S.stop, lane:S.lane, sig:S.sig}; } mark(); if(dv2.foot){ callCar(); getIn(); } dv2.veh = null;
  var steps = [
    {ic:'🚦', txt:'Welcome to driving school!', q:pickQ({t:'Traffic lights', say:'Which color means stop?', pic:'🚦', hint:'It is the color of a fire truck.', yes:'Red means stop, and wait behind the white line.'}, L, L[0]), done:mark},
    {ic:'➡️', txt:'Drive on the right side of the yellow line', until:function(){ return S.lane - b.lane > (e ? 4 : 7); }},
    {ic:'🚦', q:pickQ({t:'Yellow light', say:'The light turns yellow. What do you do?', pic:'💛', hint:'Yellow comes just before red.', yes:'Yes! Slow down and get ready to stop.'}, [{ic:'🐢', t:'Slow down'}, {ic:'🚀', t:'Go faster'}], null), done:mark},
    {ic:'🚦', txt:'Find a red light on Main Street or Coast Road. Stop, and wait for green', until:function(){ return S.red > b.red; }},
    {ic:'🛑', q:pickQ({t:'A sign with eight sides', say:'You see a red sign with eight sides. What does it mean?', pic:'🛑', hint:'Your wheels must not move at all.', yes:'Stop all the way, look both ways, then go.'}, [{ic:'✋', t:'Stop all the way'}, {ic:'👋', t:'Wave and drive by'}, {ic:'📯', t:'Honk'}], null), done:mark},
    {ic:'🛑', txt:'Find a stop sign, at the end of Maple Lane or Bell Lane, and stop all the way', until:function(){ return S.stop > b.stop; }},
    {ic:'🚶', q:pickQ({t:'White stripes', say:'Somebody is waiting at the white stripes on the road. Who goes first?', pic:'🚶', hint:'Cars are big and strong. People are not.', yes:'People go first. Always.'}, [{ic:'🚶', t:'The person'}, {ic:'🚗', t:'The car'}], null)}];
  if(!e) steps.push({ic:'🛣️', q:pickQ({t:'Yellow lines', say:'Two solid yellow lines are in the middle of the road. May you drive over them to pass a slow car?', pic:'🚗 🚙', hint:'A dashed line means you may pass. A solid line is like a wall.', yes:'Right. Two solid yellow lines mean no passing.'}, [{ic:'🙅', t:'No, stay in my lane'}, {ic:'🏎️', t:'Yes, go around'}], null), done:mark},
    {ic:'◀', txt:'Tap ◀ or ▶ before you turn at a corner', until:function(){ return S.sig > b.sig; }});
  steps.push({x:1340, y:800, ic:'🏫', txt:'Drive to the school to get your license'});
  steps.forEach(function(s){ if(s.q && s.q.ok < 0) s.q.ok = s.q.c.map(function(c){ return c.t; }).indexOf({'Yellow light':'Slow down', 'A sign with eight sides':'Stop all the way', 'White stripes':'The person', 'Yellow lines':'No, stay in my lane'}[s.q.t]); });
  startJob({id:'school', n:'Driving school', ic:'🚦', pay:20, coins:6, thanks:'You know the rules of the road!', mem:['school', '🚦', 'I finished driving school'], steps:steps, end:function(){ City.city().br += 15; toast('+15 🧱'); }});
}
function fireJob(){
  var e = easy(), n = ri(e ? 2 : 4, 7), a = e ? 1 : ri(1, n - 1), rungs = e ? 4 : ri(10, 15), up = e ? 3 : ri(4, 8), d = doorNo(n);
  startJob({id:'fire', veh:'fire', n:'Save the cat', ic:'🚒', pay:16, coins:12, thanks:'The cat is safe! Meow!', mem:['fire', '🚒', 'I drove the fire truck and saved a cat'], steps:[
    {ic:'🐱', txt:'A cat is stuck on a roof!', q:numQ({t:'Which house?', say:'The cat is at house number ' + (n - a) + ' plus ' + a + '. Which house is that?', pic:e ? rep('🏠', n - a) + ' + ' + rep('🏠', a) : (n - a) + ' + ' + a, hint:'Start at ' + (n - a) + ' and count ' + a + ' more.', yes:'House number ' + n + '! Hurry!'}, n)},
    {x:d.x, y:d.y, ic:'🐱', txt:'Drive to house number ' + n + ' on Maple Lane', q:numQ({t:'Up the ladder!', say:'The ladder has ' + rungs + ' steps. You climbed ' + up + '. How many steps are left?', pic:'🐱', hint:'Start at ' + up + ' and count up to ' + rungs + '.', yes:'You reached the cat! ' + rungs + ' − ' + up + ' = ' + (rungs - up)}, rungs - up)},
    {x:155, y:440, ic:'🐱', txt:'Bring the cat to Mrs. Rosa for warm milk'}]});
}
function paperJob(){
  var e = easy(), odd = Math.random() < .5, set = odd ? [1, 3, 5, 7] : [2, 4, 6], other = odd ? [2, 4, 6] : [1, 3, 5, 7], go = e ? [1, 2, 3] : mix(set).slice(0, 3).sort(function(a, b){ return a - b; });
  var steps = [{x:300, y:440, ic:'📰', txt:'Get the newspapers on Maple Lane'}];
  if(!e) steps.push({ic:'📰', q:(function(){ var w = pick(set), o = mix(other).slice(0, 2), l = [w].concat(o).map(function(x){ return {t:x}; }); return pickQ({t:odd ? 'Odd houses only' : 'Even houses only', say:'Today only the ' + (odd ? 'odd' : 'even') + ' house numbers get a paper. Which one is ' + (odd ? 'odd' : 'even') + '?', hint:'Even numbers can make pairs with nobody left over: 2, 4, 6. Odd numbers have one left over.', yes:w + ' is ' + (odd ? 'odd' : 'even') + '!'}, l, l[0]); })()});
  go.forEach(function(n, i){ var d = doorNo(n), q = i === 0 ? null : numQ({t:'What number is next?', say:e ? 'You were at house ' + (n - 1) + '. What number comes next?' : 'After house ' + go[i - 1] + ' you go to a house that is ' + (n - go[i - 1]) + ' more. Which number is it?', pic:e ? rep('🏠', n - 1) + ' + 🏠' : '🏠 ' + go[i - 1] + ' + ' + (n - go[i - 1]), hint:'Start at ' + go[i - 1] + ' and count ' + (n - go[i - 1]) + ' more.', yes:'House number ' + n + '!'}, n);
    if(q) steps.push({ic:'📰', q:q}); steps.push({x:d.x, y:d.y, r:60, ic:'📰', txt:'Take a paper to house number ' + n, done:function(){ Audio_.thud(); pop(dv2.x, dv2.y - 50, '📰 Plop!'); }}); });
  startJob({id:'paper', n:'Paper route', ic:'📰', pay:12, coins:12, thanks:'Everybody has something to read!', mem:['paper', '📰', 'I did the paper route on my bicycle'], steps:steps});
  if(!dv2.foot) getOut(); mount('bike');
}
function detectiveJob(){
  var A = {sq:{ic:'🐿️', t:'Squirrel'}, cat:{ic:'🐈', t:'Cat'}, dog:{ic:'🐕', t:'Dog'}, duck:{ic:'🦆', t:'Duck'}}, cat = Math.random() < .5, who = cat ? A.cat : A.sq, sp = mix([[620, 1108], [1285, 930], [1950, 1050], [900, 500]]);
  startJob({id:'detective', n:'Cookie mystery', ic:'🔍', pay:16, thanks:'Mystery solved!', mem:['detective', '🔍', 'I solved the cookie mystery'], steps:[
    {x:155, y:440, ic:'🍪', txt:'Mrs. Rosa’s cookies are gone! Go and see her'},
    {x:sp[0][0], y:sp[0][1], r:55, ic:'🔍', txt:'Look for the first clue', q:pickQ({t:'Clue 1: footprints', say:'These footprints were made by four feet! Who can it not be?', pic:'🐾🐾', hint:'Who has only two feet?', yes:'Right! A duck has two feet. It was not the duck.'}, [A.sq, A.cat, A.dog, A.duck], A.duck)},
    {x:sp[1][0], y:sp[1][1], r:55, ic:'🔍', txt:'Look for the second clue', q:pickQ({t:'Clue 2: up a tree', say:'There are crumbs high up in the tree! Who can it not be?', pic:'🌳🍪', hint:'Who cannot climb trees?', yes:'Right! Dogs do not climb trees. It was not the dog.'}, [A.sq, A.cat, A.dog], A.dog)},
    {x:sp[2][0], y:sp[2][1], r:55, ic:'🔍', txt:'One more clue!', q:pickQ({t:'Clue 3: who was it?', say:cat ? 'You hear a little sound: meow! Who took the cookies?' : 'You find nut shells and a big bushy tail behind a box! Who took the cookies?', pic:cat ? '👂' : '🌰', hint:cat ? 'Who says meow?' : 'Who loves nuts and has a bushy tail?', yes:'You solved it! It was the ' + who.t.toLowerCase() + '.'}, [A.sq, A.cat], who)},
    {x:155, y:440, ic:who.ic, txt:'Tell Mrs. Rosa', q:pickQ({t:'What now?', say:'The ' + who.t.toLowerCase() + ' is sorry, and was only hungry. What should we do?', pic:who.ic, hint:'Everybody makes mistakes. How can we be kind?', yes:'Mrs. Rosa forgives, and bakes enough cookies for everybody.'}, [{ic:'💛', t:'Forgive and share'}, {ic:'😠', t:'Stay angry'}], null)}]});
  var q = job.steps[4].q; q.ok = q.c[0].t === 'Forgive and share' ? 0 : 1;
}
function huntJob(){
  var W = [{ru:'парк', tr:'park', ic:'🌳', t:'Park', x:2000, y:1010}, {ru:'школа', tr:'shkola', ic:'🏫', t:'School', x:1340, y:800}, {ru:'церковь', tr:'tserkov’', ic:'⛪', t:'Church', x:1700, y:800}, {ru:'магазин', tr:'magazin', ic:'🛒', t:'Store', x:2095, y:800}, {ru:'дом', tr:'dom', ic:'🏠', t:'Home', x:570, y:440}, {ru:'порт', tr:'port', ic:'⚓', t:'Harbor', x:1900, y:1370}];
  var steps = []; mix(W).slice(0, easy() ? 2 : 3).forEach(function(w){ var o = mix(W.filter(function(x){ return x !== w; })).slice(0, easy() ? 1 : 2);
    steps.push({ic:'🔤', txt:'Read the Russian word', q:pickQ({t:'Where do we go?', say:'Read this word. Which place is it?', pic:w.ru.toUpperCase(), ps:'58px', ru:w.ru, hint:'It sounds like: ' + w.tr + '.', yes:w.ru + ' (' + w.tr + ') means ' + w.t.toLowerCase() + '!'}, [w].concat(o), w)}, {x:w.x, y:w.y, r:80, ic:w.ic, txt:'Go to the place: ' + w.ru}); });
  startJob({id:'hunt', n:'Russian words', ic:'🔤', pay:14, thanks:'Молодец! Well done!', mem:['hunt', '🔤', 'I found places by reading Russian words'], steps:steps});
}
/* strangers with a small problem */
var SPOTS = [[1500, 1108], [620, 1108], [1285, 930], [1950, 1050], [2250, 745], [900, 500]];
var ASKS = [
  {t:'Oh no, I dropped my red mitten somewhere. Could you look for it?', b:'🧤 I will find it!', f:'🧤', find:'Look for the mitten', back:'Bring the mitten back'},
  {t:'My hat blew away in the wind! Can you help me?', b:'🎩 I will catch it!', f:'🎩', find:'Find the hat', back:'Bring the hat back'},
  {t:'My little brother left his teddy bear outside. He is so sad.', b:'🧸 I will get it!', f:'🧸', find:'Find the teddy bear', back:'Bring the teddy bear back'},
  {t:'I am new in town. Can you walk with me to the church?', b:'⛪ Follow me!', to:[1700, 775], f:'⛪', find:'Walk to the church together'},
  {t:'I am new in town. Can you show me where the park is?', b:'🌳 Follow me!', to:[2010, 1000], f:'🌳', find:'Walk to the park together'}
];
function freePed(p){ p.st = 'walk'; p.t = 0; p.ask = null; p.hide = 0; p.q = []; var b = 0, bd = 1e9; nodes.forEach(function(n, i){ var d = dist(n.x, n.y, p.x, p.y); if(d < bd){ bd = d; b = i; } }); p.n = b; p.p = pick(adj[b]); }
function talkPed(p){
  p.back = false; p.t = Math.max(p.t, 3);
  if(p.ask && !job){ var a = p.ask;
    return placeShow('In town · ' + p.name, p.name, p, a.t, function(b){ plBtn(b, a.b, function(){ placeLeave(); p.ask = null;
      if(a.to){ p.st = 'follow'; startJob({n:'Show ' + p.name + ' around', ic:a.f, pay:10, ped:p, thanks:'Thank you for showing me!', mem:['stranger', '💛', 'I helped ' + p.name + ' in the street'], steps:[{x:a.to[0], y:a.to[1], r:70, ic:a.f, txt:a.find}], end:function(){ say(p, 'Thank you!', 3); freePed(p); }}); }
      else { p.st = 'stay'; var s = SPOTS.slice().sort(function(){ return Math.random() - .5; })[0]; startJob({n:a.find, ic:a.f, pay:10, ped:p, thanks:p.name + ' is so happy!', mem:['stranger', '💛', 'I helped ' + p.name + ' in the street'], steps:[{x:s[0], y:s[1], r:46, ic:a.f, txt:a.find}, {at:function(){ return [p.x, p.y]; }, r:60, ic:'💛', txt:a.back}], end:function(){ say(p, 'Thank you!', 3); freePed(p); }}); }
    }); }); }
  var m = Math.random() < .65 ? memoryLine() : null;
  placeShow('In town · ' + p.name, p.name, p, m || pick(holiday() ? CHAT.concat(XCHAT, XCHAT, window.Holi && Holi.party() ? ['Happy New Year!', 'Will you watch the fireworks?', 'С Новым годом! That means Happy New Year.'] : [], window.Holi && Holi.russia() ? ['С Рождеством! Christmas in Russia is on January 7.', 'I am looking for the first star.'] : []) : CHAT), function(){});
}
/* the neighbors, after their first favor: they remember, and have something new */
var FAV = {
  rosa:[{ask:'My winter roses are blooming! Could you take some to Ms. Lily at the school?', b:'🌹 Yes!', ic:'🌹', to:[1340, 800], txt:'Take the roses to the school', mem:'You took my roses to Ms. Lily. She put them on her desk!'},
        {ask:'I baked too many cookies. Could you take some to Mr. Gus at the gas station?', b:'🍪 Yum, yes!', ic:'🍪', to:[1440, 1335], txt:'Take the cookies to Gus’s Gas', mem:'Mr. Gus called me. He ate all the cookies in one minute!'}],
  ivan:[{ask:'Pastor James likes my tea with jam. Could you bring him some while it is hot?', b:'🍵 Right away!', ic:'🍵', to:[1700, 800], txt:'Bring the tea to the church', mem:'Pastor James said the tea was still hot. You are fast!'},
        {ask:'I have a book for the children at school. Can you take it?', b:'📚 Of course!', ic:'📚', to:[1340, 800], txt:'Take the book to the school', mem:'The children read my book in class. Спасибо!'}],
  kims:[{ask:'We are having a party! Can you bring this invitation to Sunny at the ice cream shop?', b:'💌 Yes!', ic:'💌', to:[1865, 800], txt:'Take the invitation to the ice cream shop', mem:'Sunny came to our party with ten flavors!'},
        {ask:'Our kite is stuck by the park! Can you get it?', b:'🎏 Let’s go!', ic:'🎏', to:[2000, 1010], txt:'Get the kite at the park', mem:'You saved our kite! It flies higher than the church now.'}],
  mo:[{ask:'My bag is so heavy today. Could you take this parcel to Dr. Penny?', b:'📦 I can!', ic:'📦', to:[1495, 800], txt:'Take the parcel to the dentist', mem:'You carried that parcel like a real mail carrier.'}]
};
function talk(id){
  var T = town(), L = lf(), f = FOLKS[id]; if(!FAV[id] || T.q[id] !== 3 || (id === 'mo' && T.post !== dayKey())) return false;
  var n = L.fav[id] || 0, v = FAV[id][n % FAV[id].length], last = n ? FAV[id][(n - 1) % FAV[id].length].mem + ' ' : '';
  if(job) { placeShow('Neighbors · ' + f.name, f.name, f, last || pick(f.hi), function(){}); return true; }
  placeShow('Neighbors · ' + f.name, f.name, f, last + v.ask, function(b){ plBtn(b, v.b, function(){ placeLeave(); startJob({n:'A favor for ' + f.name, ic:v.ic, pay:8, thanks:f.name + ' will be so glad!', steps:[{x:v.to[0], y:v.to[1], ic:v.ic, txt:v.txt}], end:function(){ L.fav[id] = n + 1; }}); }); });
  return true;
}

/* ============================ LEMONADE ============================
   A real little business. One town hour is one real minute.
   - A stand only sells while somebody is behind it: you, or a helper.
   - Each cup uses one lemon. Buy them (1 coin each) or pick your own.
   - A higher price earns more per cup but fewer people buy.
   - Helpers cost wages by the hour whether they sell a lot or a little.
   - Stands whose circles overlap share the same customers, so two
     stands side by side earn less than one stand in a good spot.
   - Profit is what is left: money in, less lemons, wages and stands.
   ================================================================= */
var HOUR = 60, REACH = 520;                   // seconds in a town hour; closer than this and two stands share customers
var PRICE = {1:1.3, 2:1, 3:.72, 4:.42, 5:.2};
var GREEN = {x:1690, y:1070};                 // the lemon greenhouse
var CREW = [
  {id:'theo',  name:'Theo',  wage:6, sp:1.15, note:'very quick'},
  {id:'nora',  name:'Nora',  wage:5, sp:1,    note:'steady and friendly'},
  {id:'ben',   name:'Ben',   wage:3, sp:.7,   note:'a bit slow, but costs less'},
  {id:'lucy',  name:'Lucy',  wage:5, sp:1,    note:'always smiling'},
  {id:'omar',  name:'Omar',  wage:6, sp:1.15, note:'very quick'}
];
var PICKER = {name:'Mei', wage:6, rate:14};
var LOOK = {theo:{skin:'#e9c39e', hair:'#6b4423', style:'short'}, nora:{skin:'#8d5a3b', hair:'#1a1a22', style:'curly'}, ben:{skin:'#f7dcc6', hair:'#f3d27a', style:'short', glasses:1}, lucy:{skin:'#f7dcc6', hair:'#b5532b', style:'pony'}, omar:{skin:'#c68a5e', hair:'#1a1a22', style:'short'}};
var COSTS = [10, 30, 50, 80, 120];
var DRAW = {school:1.1, church:.8, grocery:1.3, dentist:.4, icecream:1.1, park:1.4, gas:.5, gym:1.2, airport:.9, reef:.6, race:.9, holiday:1.1, records:1, police:.4};

function biz(){
  var L = lf(); if(!L.biz) L.biz = {coins:20, lemons:10, price:2, stands:[], picker:0, cups:0, tree:12, last:Date.now(), led:{'in':0, lem:0, wage:0, stand:0}};
  if(!L.biz.yard){ L.biz.yard = 1; L.biz.stands.forEach(function(s){ if(s.x < 1150 && s.y > 370 && s.y < 600) s.y -= 60; }); }      // Maple Lane moved up, and the stands on it came along
  return L.biz;
}
function crew(id){ for(var i=0; i<CREW.length; i++) if(CREW[i].id === id) return CREW[i]; return null; }
function profit(b){ return b.led['in'] - b.led.lem - b.led.wage - b.led.stand; }
function standCost(){ return COSTS[Math.min(biz().stands.length, COSTS.length - 1)]; }
/* how many cups an hour this spot could sell at 2 coins, with no other stand near */
function traffic(x, y){
  var n = .3; PLACES.forEach(function(p){ n += (DRAW[p.id] || 0)*Math.max(0, 1 - dist(x, y, p.x + p.w/2, p.y + p.h/2)/330); });
  n += Math.max(0, 1 - dist(x, y, 1900, 1350)/330)*.9; TOWN_HOUSES.forEach(function(h){ n += .3*Math.max(0, 1 - dist(x, y, h.x + h.w/2, h.y + h.h/2)/300); });
  return clamp(4 + n*6, 5, 18);
}
function overlap(a, b){ return Math.max(0, 1 - dist(a.x, a.y, b.x, b.y)/REACH); }
function share(s, all){ var n = 1; all.forEach(function(o){ if(o !== s) n += overlap(s, o); }); return 1/n; }
function demand(s, all){ return traffic(s.x, s.y)*share(s, all || biz().stands)*PRICE[biz().price]; }
function perHour(s){ var c = crew(s.helper), b = biz(), cups = demand(s)*(c ? c.sp : 1); return {cups:cups, money:cups*(b.price - (b.picker ? 0 : 1)) - (c ? c.wage : 0)}; }

function sell(s, n){ var b = biz(); n = Math.min(n || 1, b.lemons); if(n < 1) return 0; b.lemons -= n; b.coins += n*b.price; b.led['in'] += n*b.price; s.sold += n; b.cups += n; dirty(); milestones(); return n; }
function wage(o, w, h){ var b = biz(); o.owe = (o.owe || 0) + w*h; var n = Math.floor(o.owe); if(!n) return true; if(b.coins < n) return false; o.owe -= n; b.coins -= n; b.led.wage += n; dirty(); return true; }
function milestones(){
  var b = biz();
  if(b.cups >= 12 && remember('cups12', '🥤', 'I sold my first 12 cups of lemonade')) setTimeout(function(){ if(dv2) toast('You can hire a helper now! Tap 🍋 Lemonade'); }, 4200);
}
function atWork(s){ return dv2 && dv2.work !== undefined && biz().stands[dv2.work] === s; }

/* hours that pass with nobody watching: plain sums */
function simHours(h){
  var b = biz(), was = {c:b.coins, l:b.lemons, s:b.cups}, step = .25, w = 0;
  for(var t=0; t<h; t+=step){
    b.tree = Math.min(20, b.tree + step*4);
    if(b.picker && wage(b, PICKER.wage, step)){ b.pk = (b.pk || 0) + PICKER.rate*step; var n = Math.floor(b.pk); b.pk -= n; b.lemons = Math.min(99, b.lemons + n); }
    b.stands.forEach(function(s){ var c = crew(s.helper); if(!c || b.lemons < 1) return; if(!wage(s, c.wage, step)) return; w += c.wage*step; s.acc = (s.acc || 0) + demand(s)*c.sp*step; var k = Math.floor(s.acc); s.acc -= k; if(k) sell(s, k); });
  }
  return {coins:b.coins - was.c, cups:b.cups - was.s, lemons:b.lemons - was.l};
}
function bizEnter(){
  var b = biz(), h = Math.min(8, (Date.now() - b.last)/1000/HOUR), run = b.stands.some(function(s){ return s.helper; }); b.last = Date.now();
  b.stands.forEach(function(s){ line(s); }); if(h < 1 || !run) return;
  var r = simHours(h); dirty(); if(!r.cups) return;
  setTimeout(function(){ if(dv2 && scene === 'drive') toast('🍋 While you were away your helpers sold ' + r.cups + ' cups! ' + (r.coins >= 0 ? '+' : '') + r.coins + ' 💰'); }, 2200);
}
var custs = [];
function bizTick(dt){
  var b = biz(), h = dt/HOUR; b.last = Date.now(); b.tree = Math.min(20, b.tree + h*4);
  if(b.picker){ b.pkOff = !wage(b, PICKER.wage, h); if(!b.pkOff){ b.pk = (b.pk || 0) + PICKER.rate*h; if(b.pk >= 1){ b.pk--; b.lemons = Math.min(99, b.lemons + 1); if(seen(GREEN.x, GREEN.y, 0)) pop(GREEN.x, GREEN.y - 50, '+1 🍋'); } } }
  b.stands.forEach(function(s){
    var c = crew(s.helper), mine = atWork(s); if(!s.wait) line(s); s.wait = s.wait.filter(function(p){ return p.st === 'buy' && p.at === s; });
    s.off = 0; if(!c && !mine) return;
    if(b.lemons < 1){ s.off = 1; return; }                    // no lemons: the helper takes a break, and is not paid
    if(c && !mine && !wage(s, c.wage, h)){ s.off = 2; return; }
    s.acc = (s.acc || 0) + demand(s)*(mine ? 1.6 : c.sp)*h*(s.wait.length < 5 ? 1 : 0);
    if(s.acc >= 1){ s.acc--; summon(s); }
  });
  var D = dv2; if(D.work !== undefined){ D.shift = (D.shift || 0) + dt; if(D.shift > 45 && !D.tired){ D.tired = 1; toast(b.cups >= 12 ? '😮 Stuck here all day? A helper could do this!' : '😮 Selling is hard work!'); } }
}
/* the next customer is a real person from the street, who walks over */
function summon(s){
  var best = null, bd = 1e9; peds.forEach(function(p){ if(p.st !== 'walk' || p.ask || p.home) return; var d = dist(p.x, p.y, s.x, s.y); if(p.last > dv2.t - 25) d += 600; if(d < bd){ bd = d; best = p; } });
  if(!best) return; var p = best;
  if(bd > 420){ if(seen(p.x, p.y) || !seen(s.x, s.y, 200)){ sell(s); return; } var hor = Math.abs(p.o); p.x = s.x + (Math.random() < .5 ? -1 : 1)*(VW/2/zoom() + 120 + hor); p.x = clamp(p.x, 30, TOWN.w - 30); p.y = s.y; }
  p.st = 'buy'; p.at = s; p.bt = 0; p.q = []; p.t = 0; s.wait.push(p);
}
function customerTick(p, dt){
  var s = p.at, b = biz(), i = s.wait ? s.wait.indexOf(p) : -1; p.bt += dt;
  if(i < 0 || b.stands.indexOf(s) < 0 || (!s.helper && !atWork(s)) || p.bt > 45){ freePed(p); return; }
  if(goTo(p, s.x + 4 + i*22, s.y + 24, 78, dt)){ p.dirx = -1; p.back = !i; p.ready = 1;
    if(!i && crew(s.helper) && !atWork(s)){ p.pt = (p.pt || 0) + dt; if(p.pt > 1){ p.pt = 0; served(s); } } } else p.ready = 0;
}
function served(s){
  var p = s.wait[0], b = biz(); if(!p || !p.ready) return false; if(!sell(s)){ say(p, 'No lemons?', 2); return false; }
  s.wait.shift(); p.ready = 0; p.last = dv2.t; p.cup = holiday() ? '☕' : '🥤'; say(p, pick(['Yum!', 'So good!', 'Thank you!', '💛']), 2); freePed(p); setTimeout(function(){ p.cup = ''; }, 14000);
  pop(s.x, s.y - 58, '+' + b.price + ' 💰', '#ffe27a'); if(seen(s.x, s.y, 0)) Audio_.tone(1200, .08, 'sine', .04); return true;
}
function pour(){
  var D = dv2, s = biz().stands[D.work]; if(!s) return;
  if(biz().lemons < 1){ toast('Out of lemons! Buy some or pick some 🍋'); Audio_.nope(); return; }
  if(!s.wait.length || !s.wait[0].ready){ toast(s.wait.length ? 'Here comes a customer…' : 'Waiting for a customer…'); return; }
  Audio_.sweep(300, 900, .25, 'sine', .07); puff(s.x, s.y, 6, '#ffe45c', 30); served(s);
}

function standNear(){ var D = dv2, b = -1, bd = 62; biz().stands.forEach(function(s, i){ var d = dist(D.x, D.y, s.x, s.y); if(d < bd){ bd = d; b = i; } }); return b; }
/* small hands: the stand slides to the nearest good bit of sidewalk */
function spot(){
  var D = dv2, r, a; if(!badSpot(D.x, D.y)) return {x:D.x, y:D.y};
  for(r=8; r<=72; r+=8) for(a=0; a<16; a++){ var x = D.x + Math.cos(a*TAU/16)*r, y = D.y + Math.sin(a*TAU/16)*r; if(!badSpot(x, y)) return {x:x, y:y}; }
  return null;
}
function badSpot(x, y){
  var D = {x:x, y:y}, r = nearRoad(x, y); if(r < 44) return 'Too close to the cars! Step onto the sidewalk';
  if(r > 130) return 'Nobody walks here. Go closer to a road'; if(inSolid(D.x, D.y, 3)) return 'Too close to the building';
  if(biz().stands.some(function(s){ return dist(s.x, s.y, D.x, D.y) < 60; })) return 'There is a stand here already'; return '';
}
function bizAct(id){
  var D = dv2, b = biz(), i;
  if(id === 'work'){ i = standNear(); if(i < 0) return; D.work = i; b.stands[i].acc = .95; D.shift = 0; D.tired = 0; D.v = 0; D.auto = D.goal = null; D.x = b.stands[i].x; D.y = b.stands[i].y; pads(); toast('Tap POUR when a customer comes!'); }
  else if(id === 'leave'){ D.work = undefined; D.y += 30; pads(); toast('You closed the stand. Nobody is selling now'); }
  else if(id === 'pick'){ if(b.tree < 1){ toast('No ripe lemons left. They grow back!'); return; } b.tree--; b.lemons = Math.min(99, b.lemons + 1); dirty(); Audio_.pop(.08); pop(D.x, D.y - 50, '+1 🍋 (' + b.lemons + ')'); }
  else if(id === 'nobuild') D.placing = false;
  else if(id === 'build'){
    var at = spot(), c = standCost(); if(!at){ toast(badSpot(D.x, D.y)); Audio_.nope(); return; } if(b.coins < c){ toast('You need ' + c + ' coins'); Audio_.nope(); return; }
    D.x = at.x; D.y = at.y; b.coins -= c; b.led.stand += c; var nm = 'Town', bd = 1e9; PLACES.forEach(function(p){ var d = dist(D.x, D.y, p.x + p.w/2, p.y + p.h/2); if(d < bd){ bd = d; nm = p.name; } }); if(D.y < 620 && D.x < 1100) nm = 'Maple Lane'; else if(D.x > 1700 && D.y > 1240) nm = 'Harbor';
    b.stands.push({x:Math.round(D.x), y:Math.round(D.y), name:nm, helper:'', sold:0, cost:c}); line(b.stands[b.stands.length - 1]); D.placing = false; D.y += 30; if(inSolid(D.x, D.y, 5)) D.y -= 60; dirty(); Audio_.great(); puff(D.x, D.y - 30, 30, ['#ffe45c', '#fff'], 20);
    if(b.stands.length === 1){ toast('🍋 Your first lemonade stand!'); remember('stand1', '🍋', 'I opened my first lemonade stand'); }
    else { toast('🍋 Stand number ' + b.stands.length + '! It needs a helper'); if(b.stands.length === 2) remember('stand2', '🍋', 'I opened a second lemonade stand'); if(b.stands.length === 3) remember('stand3', '👑', 'I have three lemonade stands'); }
  }
}
function nextStep(){
  var b = biz(), n = b.stands.length, h = b.stands.filter(function(s){ return s.helper; }).length;
  if(b.stands.some(function(s){ return share(s, b.stands) < .75; })) return 'Look at the red part on the map. Those stands are sharing the same customers. Try moving one far away.';
  if(!n) return 'Find a busy place, like the park or the store. Build your first stand there.';
  if(b.lemons < 1) return 'You are out of lemons! Buy some, or pick some at the greenhouse.';
  if(b.cups < 12) return 'Stand behind your stand and pour. Sell 12 cups and you can hire a helper.';
  if(!h) return 'You can’t be everywhere. Hire a helper, and the stand sells while you play!';
  if(n < 2) return 'Your helper is selling without you. Save up for a second stand, far from the first.';
  if(!b.picker) return 'Two stands need a lot of lemons. A friend could pick them for you.';
  return 'Try a new price and watch what happens to your profit.';
}
function bizPanel(quiet){
  var b = biz(), txt = nextStep();
  function again(){ bizPanel(true); }
  var draw_ = function(box){
    var can = b.coins, st = b.stands;
    var top = el('p', 'stat', '💰 ' + b.coins + ' coins     🍋 ' + b.lemons + ' lemons     🥤 ' + b.cups + ' cups sold'); top.style.cssText = 'font-size:18px;margin:4px 0 10px;white-space:pre-wrap'; box.appendChild(top);
    if(st.length < 5) plBtn(box, '🍋 Build a stand (' + standCost() + ' 💰)', function(){
      if(st.length && !st.some(function(s){ return s.helper; })){ placeSay('First hire a helper. You can’t stand in two places at once!'); Audio_.nope(); return; }
      if(can < standCost()){ placeSay('You need ' + standCost() + ' coins. Keep selling!'); Audio_.nope(); return; }
      placeLeave(); if(!dv2.foot) getOut(); dv2.placing = true; toast('Walk to a good spot. Watch the circles!'); });
    plBtn(box, 'Buy 10 lemons (10 💰)', function(){ if(b.coins < 10 || b.lemons > 89){ placeSay(b.coins < 10 ? 'Not enough coins. You can pick lemons for free at the greenhouse.' : 'You have plenty of lemons!'); return; } b.coins -= 10; b.led.lem += 10; b.lemons += 10; dirty(); Audio_.pop(); again(); }, 'ghost');
    if(b.coins >= 30) plBtn(box, 'Take home 20 💰 → 10 🫧', function(){ b.coins -= 20; pay(10); Audio_.great(); again(); }, 'ghost');
    // the price
    head(box, 'Price of one cup'); var row = el('div'); box.appendChild(row);
    [1, 2, 3, 4, 5].forEach(function(p){ plBtn(row, p + ' 💰', function(){ b.price = p; dirty(); Audio_.blip(600 + p*80); again(); }, p === b.price ? 'gold' : 'ghost'); });
    box.appendChild(el('p', 'note', ['', 'Very cheap: lots of people buy, but you earn little on each cup.', 'A fair price: most people buy.', 'A bit more: fewer people buy, but each cup earns more.', 'Expensive: many people walk past.', 'Too expensive for almost everybody!'][b.price]));
    if(st.length){
      head(box, 'Your stands'); var c = el('canvas'); c.width = 640; c.height = 350; c.style.cssText = 'width:100%;max-width:420px;border-radius:14px;display:block'; box.appendChild(c); map(c.getContext('2d'));
      st.forEach(function(s, i){
        var e = perHour(s), w = crew(s.helper), sh = share(s, st), t = el('div', 'tile'); t.style.cssText = 'margin:10px 0;max-width:420px;cursor:default;text-align:left'; box.appendChild(t);
        t.appendChild(el('b', '', (i + 1) + '. ' + s.name + ' stand')); sub(t, s.sold + ' cups sold' + (w ? '. Now about ' + Math.round(e.cups) + ' cups an hour' : '. Closed, nobody is working here'));
        if(w) sub(t, w.name + ' earns ' + w.wage + ' 💰 an hour. Left for you: about ' + (e.money >= 0 ? '+' : '') + Math.round(e.money) + ' 💰 an hour');
        if(sh < .97) sub(t, '⚠️ Shares customers. It would sell about ' + Math.round(e.cups/sh) + ' cups an hour if it stood alone');
        if(w) plBtn(t, 'Say goodbye to ' + w.name, function(){ s.helper = ''; dirty(); again(); }, 'ghost');
        else if(b.cups >= 12) plBtn(t, '🙋 Hire a helper', function(){ hire(s); });
        plBtn(t, 'Pack up (+' + Math.floor(s.cost/2) + ' 💰)', function(){ st.splice(i, 1); b.coins += Math.floor(s.cost/2); b.led.stand -= Math.floor(s.cost/2); dirty(); again(); }, 'ghost'); });
      if(b.cups >= 12){ head(box, 'Lemon picker'); if(b.picker) plBtn(box, 'Say goodbye to ' + PICKER.name, function(){ b.picker = 0; dirty(); again(); }, 'ghost');
        else plBtn(box, '🍋 Hire ' + PICKER.name + ' to pick lemons (' + PICKER.wage + ' 💰 an hour)', function(){ b.picker = 1; dirty(); Audio_.great(); remember('picker', '🧺', 'I hired a friend to pick lemons'); again(); });
        box.appendChild(el('p', 'note', PICKER.name + ' picks ' + PICKER.rate + ' lemons an hour. Buying that many costs ' + PICKER.rate + ' coins. Do you use that many?')); }
    }
    // the sums
    head(box, 'Where the money went'); var L = b.led, mx = Math.max(L['in'], L.lem + L.wage + L.stand, 1), pr = profit(b);
    [['Money in', L['in'], '#6ee6a0'], ['Lemons', -L.lem, '#ffd479'], ['Wages', -L.wage, '#9d8cff'], ['Stands', -L.stand, '#57e0f0'], [pr >= 0 ? 'Profit (yours!)' : 'Not earned back yet', pr, pr >= 0 ? '#ffd479' : '#ff8a8a']].forEach(function(r, i){
      var d = el('div'); d.style.cssText = 'display:flex;align-items:center;max-width:420px;margin:5px 0;font-weight:700;color:#eaf9ff' + (i === 4 ? ';border-top:1px solid rgba(255,255,255,.3);padding-top:6px' : ''); var a = el('span', '', r[0]); a.style.cssText = 'width:150px'; var w = el('span'); w.style.cssText = 'height:12px;border-radius:6px;margin-right:8px;background:' + r[2] + ';width:' + Math.round(Math.abs(r[1])/mx*150) + 'px'; d.appendChild(a); d.appendChild(w); d.appendChild(el('span', '', (r[1] > 0 && i ? '+' : '') + r[1])); box.appendChild(d); });
  };
  if(quiet){ var B = document.querySelector('#plBody'), P0 = B.parentNode, y = P0.scrollTop; document.querySelector('#plSay').textContent = txt; B.innerHTML = ''; draw_(B); P0.scrollTop = y; }
  else placeShow('🍋 Lemonade', 'My lemonade business', null, txt, draw_);
}
function head(b, t){ var h = el('p', '', t); h.style.cssText = 'font-weight:800;margin:16px 0 4px;color:#ffd479'; b.appendChild(h); }
function hire(s){
  var b = biz(); placeShow('🙋 Hire a helper', 'Who will run the ' + s.name + ' stand?', null, 'A quick helper costs more. A slower helper costs less. Which is better for this stand?', function(box){
    var grid = el('div', 'grid3'); box.appendChild(grid);
    CREW.forEach(function(c){ if(b.stands.some(function(o){ return o.helper === c.id; })) return; var t = el('div', 'tile'), k = el('canvas'); k.width = 160; k.height = 130; k.style.width = '80px'; drawFolk(k.getContext('2d'), 80, 56, .82, Object.assign({shirt:'#ffd23f'}, LOOK[c.id]), 1); t.appendChild(k);
      t.appendChild(el('div', '', c.name)); sub(t, c.note); var e = demand(s)*c.sp; sub(t, c.wage + ' 💰 an hour'); sub(t, 'Sells about ' + Math.round(e) + ' cups');
      t.onclick = function(){ s.helper = c.id; s.owe = 0; dirty(); Audio_.great(); remember('helper', '🙋', 'I hired ' + c.name + ' to run my stand'); if(dv2.work !== undefined && b.stands[dv2.work] === s){ dv2.work = undefined; dv2.y += 30; } bizPanel(); }; grid.appendChild(t); });
    plBtn(box, '‹ Back', function(){ bizPanel(); }, 'ghost'); });
}
function map(g){
  var k = 640/TOWN.w, oy = -36; g.fillStyle = holiday() ? '#cfe0e8' : '#7cc35a'; g.fillRect(0, 0, 640, 350); g.strokeStyle = '#6f777e'; g.lineWidth = 12; g.lineCap = 'round'; ROADS.forEach(function(r){ g.beginPath(); g.moveTo(r.x1*k, r.y1*k + oy); g.lineTo(r.x2*k, r.y2*k + oy); g.stroke(); });
  PLACES.forEach(function(p){ if(p.metro) return; g.fillStyle = p.roof; g.fillRect(p.x*k, p.y*k + oy, p.w*k, p.h*k); g.font = '20px serif'; g.textAlign = 'center'; g.fillText(p.ic, (p.x + p.w/2)*k, (p.y + p.h/2)*k + oy + 7); }); TOWN_HOUSES.forEach(function(h){ g.fillStyle = h.roof; g.fillRect(h.x*k, h.y*k + oy, h.w*k, h.h*k); });
  biz().stands.forEach(function(s, i){ var x = s.x*k, y = s.y*k + oy, r = REACH/2*k, bad = share(s, biz().stands) < .97; g.fillStyle = bad ? 'rgba(255,80,80,.3)' : 'rgba(255,228,92,.4)'; g.strokeStyle = bad ? '#ff5050' : '#ffd23f'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); g.font = '24px serif'; g.fillText('🍋', x, y + 6); g.font = '700 15px sans-serif'; g.fillStyle = '#12324a'; g.fillText(i + 1, x, y + 24); });
}

function drawGreen(g, sx, sy, z){
  var x = sx(GREEN.x), y = sy(GREEN.y); if(x < -160 || x > VW + 160 || y < -160 || y > VH + 160) return; var b = biz(), n = Math.floor(b.tree), i;
  g.fillStyle = '#8fb574'; g.fillRect(x - 92*z, y - 46*z, 184*z, 66*z);
  for(i=0; i<4; i++){ var tx = x + (-66 + i*44)*z, ty = y - 4*z; g.fillStyle = '#7a5230'; g.fillRect(tx - 3*z, ty - 8*z, 6*z, 14*z); g.fillStyle = '#3f8f45'; g.beginPath(); g.arc(tx, ty - 22*z, 18*z, 0, 7); g.fill(); g.fillStyle = '#5fb15a'; g.beginPath(); g.arc(tx - 5*z, ty - 27*z, 10*z, 0, 7); g.fill(); }
  g.fillStyle = '#ffe033'; for(i=0; i<n; i++){ g.beginPath(); g.arc(x + (-66 + (i % 4)*44 + Math.cos(i*2.4)*11)*z, y + (-26 + Math.sin(i*2.4)*11)*z, 4*z, 0, 7); g.fill(); }
  if(b.picker) person(g, x + Math.sin(now()*.4)*70*z, y + 14*z, z, {kid:1, skin:'#f0cfb4', hair:'#1a1a22', style:'bob', shirt:'#6fb074'}, {ph:now(), mv:!b.pkOff, dir:Math.cos(now()*.4) > 0 ? 1 : -1, carry:'🍋'});
  g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3*z; g.strokeRect(x - 92*z, y - 46*z, 184*z, 66*z); for(i=1; i<4; i++){ g.beginPath(); g.moveTo(x + (-92 + i*46)*z, y - 46*z); g.lineTo(x + (-92 + i*46)*z, y + 20*z); g.stroke(); } g.fillStyle = 'rgba(200,240,255,.16)'; g.fillRect(x - 92*z, y - 46*z, 184*z, 66*z);
  placeLabel(g, x, y + 36*z, '🍋', z, 'lemons');
}
function drawStands(g, add, z, t){
  biz().stands.forEach(function(s){ add(s.x, s.y, function(x, y){
    var c = crew(s.helper), mine = atWork(s), i; g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(x, y, 34*z, 9*z, 0, 0, 7); g.fill();
    if(mine) person(g, x, y - 5*z, z, me(), {ph:t, dir:1, wave:s.wait && s.wait.length > 1}); else if(c && s.off !== 2) person(g, x, y - 5*z, z, Object.assign({kid:1, shirt:'#ffd23f', beanie:1, hatC:'#ffb02e'}, LOOK[c.id]), {ph:t, dir:1});
    g.fillStyle = '#b98850'; g.fillRect(x - 27*z, y - 17*z, 54*z, 17*z); g.fillStyle = '#ffe45c'; g.fillRect(x - 30*z, y - 21*z, 60*z, 6*z); g.fillStyle = '#7a5230'; g.fillRect(x - 29*z, y - 58*z, 3*z, 58*z); g.fillRect(x + 26*z, y - 58*z, 3*z, 58*z);
    for(i=0; i<6; i++){ g.fillStyle = i % 2 ? '#fff' : '#ffd23f'; g.beginPath(); g.moveTo(x + (-33 + i*11)*z, y - 66*z); g.lineTo(x + (-22 + i*11)*z, y - 66*z); g.lineTo(x + (-22 + i*11)*z, y - 54*z); g.arc(x + (-27.5 + i*11)*z, y - 54*z, 5.5*z, 0, Math.PI); g.fill(); }
    g.font = Math.round(14*z) + 'px serif'; g.textAlign = 'center'; g.fillText('🍋', x - 15*z, y - 20*z); g.fillText(holiday() ? '☕' : '🥤', x + 16*z, y - 20*z);
    g.font = '700 ' + Math.round(9*z + 3) + 'px Comfortaa, sans-serif'; g.fillStyle = '#5a3a10'; g.fillText(s.off === 1 ? 'No lemons!' : s.off === 2 ? 'Pay day?' : c || mine ? (holiday() ? 'Hot lemonade' : 'Lemonade') : 'Closed', x, y - 5*z);
  }); });
}
function drawPlacing(g, sx, sy, z, t){
  var D = dv2, me_ = spot() || {x:D.x, y:D.y}, all = biz().stands.concat([me_]); all.forEach(function(s){ var bad = share(s, all) < .97, mine = s === me_; g.fillStyle = bad ? 'rgba(255,80,80,.2)' : 'rgba(255,228,92,.24)'; g.strokeStyle = bad ? '#ff5050' : '#ffd23f'; g.lineWidth = mine ? 5 : 3; g.beginPath(); g.arc(sx(s.x), sy(s.y), REACH/2*z, 0, 7); g.fill(); g.stroke(); }); g.font = Math.round(34*z) + 'px serif'; g.textAlign = 'center'; g.fillText('🍋', sx(me_.x), sy(me_.y));
}
function placingText(g){
  var D = dv2, s = spot(), bad = s ? '' : badSpot(D.x, D.y); s = s || {x:D.x, y:D.y}; var all = biz().stands.concat([s]), tr = traffic(s.x, s.y), sh = share(s, all), cups = Math.round(tr*sh*PRICE[biz().price]);
  shadowText(g, bad || ((tr > 13 ? '👣👣👣 Very busy spot' : tr > 9 ? '👣👣 Some people pass here' : '👣 Quiet spot') + ': about ' + cups + ' cups an hour'), VW/2, VH*.22, 21, bad ? '#ffb0b0' : '#ffffff');
  if(!bad && sh < .97) shadowText(g, '⚠️ Too close! It would take customers from your other stand', VW/2, VH*.22 + 30, 18, '#ff9a9a');
}
function workText(g){ var s = biz().stands[dv2.work], b = biz(); if(!s) return; shadowText(g, b.lemons < 1 ? 'Out of lemons!' : s.wait && s.wait[0] && s.wait[0].ready ? 'Tap POUR!' : 'Waiting for a customer…', VW/2, VH*.24, 24, '#ffe45c'); shadowText(g, '🍋 ' + b.lemons + '   🥤 ' + s.sold + ' sold   💰 ' + b.coins, VW/2, VH*.24 + 30, 18, '#ffffff'); }


/* ---------------- buttons ---------------- */
function nearPed(){ var D = dv2, b = null, bd = 46; peds.forEach(function(p){ if(p.home || p.hide || p.st === 'buy' || p.st === 'follow') return; var d = dist(p.x, p.y, D.x, D.y); if(d < bd){ bd = d; b = p; } }); return b; }
function giftNear(){ if(!santa) return -1; for(var i=0; i<TOWN_HOUSES.length; i++) if(santa.gifts[i] && myHouse(i) && lf().gift[i] !== dayKey()){ var g = giftAt(i); if(dist(g[0], g[1], dv2.x, dv2.y) < 70) return i; } return -1; }
function giftAt(i){ var h = TOWN_HOUSES[i]; return h.y < 500 ? [h.x + h.w*.2, h.y + h.h + 12] : [h.x + h.w*.2, h.y - 8]; }
function bar(want, D){
  var F = D.foot, i, take = function(id){ for(i=0; i<want.length; i++) if(want[i][0] === id){ want.splice(i, 1); return; } }, top = [];
  take('honk');
  if(D.work !== undefined){ want.length = 0; want.push(['leave', '👋 Close up and go']); return; }
  if(D.placing){ want.length = 0; want.push(['build', '✅ Build here (' + standCost() + ' 💰)'], ['nobuild', '✖ Not now']); return; }
  if(F){
    for(i=0; i<want.length; i++){ if(want[i][0] === 'garage') want[i][1] = '🏠 Go inside'; }
    take('home'); take('harbor');                              // both are in Places
    if(giftNear() >= 0) top.push(['gift', '🎁 Open your present']);
    if(santa && santa.h < 90 && dist(santa.x, santa.y, D.x, D.y) < 330) top.push(['wave', '🎅 Wave to Santa']);
    var s = standNear(); if(s >= 0) top.push(!biz().stands[s].helper ? ['work', '🥤 Sell lemonade'] : ['biz', '🍋 Check this stand']);
    if(farBall()) top.push(['ball', '⚽ Get the ball']);
    if(dist(D.x, D.y, GREEN.x, GREEN.y) < 95) top.push(['pick', '🍋 Pick a lemon (' + Math.floor(biz().tree) + ')']);
    if(holiday() && dist(D.x, D.y, MANGER[0], MANGER[1]) < 75) top.push(['manger', '✨ Visit the manger']);
    if(ev && ev.k === 'carol' && dist(D.x, D.y, CAROL[0], CAROL[1]) < 150) top.push(['sing', '🎶 Sing along']);
    if(ev && ev.k === 'ice' && dist(D.x, D.y, ev.c.x, ev.c.y) < 100) top.push(['cone', '🍦 Get an ice cream']);
    if(window.Play && !F.ride) Play.chips(top, D);
    var p = nearPed(); if(p && !(D.at && D.at.k === 'folk')) top.push(['ped', p.ask && !job ? '❗ Help' : '👋 Say hi']);
    want.unshift.apply(want, top);
    want.push(dist(D.x, D.y, F.car.x, F.car.y) < 75 ? ['getin', '🚗 Get in'] : ['call', '🚗 Call the car'], F.ride ? ['walk', '👟 Walk'] : ['bike', '🚲 Bicycle']);
    if(!F.ride) want.push(['scoot', '🛴 Scooter']);
  } else if(Math.abs(D.v) < 60) want.push(['out', '🚶 Get out']);
  if(santaTime() && window.Sleigh && !job && !D.veh && Math.abs(D.v) < 60) want.unshift(['sleigh', '🎅 Ride with Santa']);
  if(job && job.steps[job.i].q && job.skip) want.unshift(['quiz', '❓ ' + job.n]);
  if(parade && Math.abs(D.y - 780) > 150) want.unshift(['parade', '🎉 See the parade']);
  if(window.Holi) Holi.chips(want); if(window.Hwy) Hwy.chips(want);
  want.push(['jobs', '⭐ Missions'], window.Art ? ['shops', '💰 My shops ' + biz().coins] : ['biz', '🍋 Lemonade ' + biz().coins + ' 💰'], ['mem', '📔 Memories']);
}
function act(id){
  var D = dv2, i;
  if(window.Holi && Holi.act(id)) return; if(window.Hwy && Hwy.act(id)) return;
  if(window.Play && Play.act(id)) return;
  if(id === 'sleigh') return Sleigh.open(); if(id === 'parade') return watchParade();
  if(id === 'ball') callBall(); else if(id === 'out') getOut(); else if(id === 'getin') getIn(); else if(id === 'call') callCar();
  else if(id === 'bike' || id === 'scoot' || id === 'walk') mount(id === 'walk' ? '' : id);
  else if(id === 'quiz'){ if(job && job.steps[job.i].q) openQ(); }
  else if(id === 'gift'){ i = giftNear(); if(i >= 0) openGift(i); }
  else if(id === 'wave'){ D.foot.wave = D.t + 2; var s = 'Ho ho ho! Merry Christmas, ' + kidName() + '!'; santaSays(s); sayEn(s, 'Santa'); }
  else if(id === 'jobs') jobsMenu(); else if(id === 'mem') memoryBook(); else if(id === 'biz') bizPanel();
  else if(id === 'ped'){ i = nearPed(); if(i) talkPed(i); }
  else if(id === 'sing'){ if(!ev || ev.sang) return toast('🎵 La la la!'); ev.sang = 1; D.foot.wave = D.t + 3; toast('🎵 Beautiful! +3 🫧'); pay(3); remember('carol', '🎶', holiday() ? 'I sang with the carolers' : 'I sang with the choir'); }
  else if(id === 'cone'){ if(ev && !ev.ate){ ev.ate = 1; [0, 1, 2, 3, 4, 5].forEach(function(k){ setTimeout(function(){ Amb.lick(k); }, 300 + k*520); }); pay(2); toast('🍦 Yum! +2 🫧'); remember('ice', '🍦', 'I got a cone from the ice cream truck'); } else toast('One is enough for today!'); }
  else if(id === 'manger') placeShow('✨ By the church', 'The manger', null, '“For unto you is born this day in the city of David a Saviour, which is Christ the Lord.” Luke 2:11', function(){ remember('manger', '✨', 'I visited the manger by the church'); });
  else bizAct(id);
}
function pads(){
  var D = dv2, a = document.querySelector('#padA'), b = document.querySelector('#padB'), c = document.querySelector('#padC'); if(c) c.hidden = true; if(!D) return;
  a.textContent = D.work !== undefined ? 'POUR' : D.foot ? 'JUMP' : 'HONK'; b.hidden = D.work !== undefined; b.textContent = !D.foot ? 'JUMP' : D.foot && D.foot.ride === 'bike' ? 'BELL' : holiday() ? 'THROW' : 'BONK';
}
function tap(x, y){
  var D = dv2; if(!D.foot) return false; if(D.work !== undefined || D.placing) return D.work !== undefined;
  if(santa && dist(x, y, santa.x, santa.y - santa.h) < 50){ act('wave'); return true; }
  var bl = null; items.forEach(function(o){ if(o.k === 'ball' && dist(x, y, o.x, o.y) < 34) bl = o; }); if(bl){ callBall(bl); return true; }
  var b = null; peds.forEach(function(p){ if(!p.home && !p.hide && p.st !== 'buy' && p.st !== 'follow' && Math.abs(x - p.x) < 20 && y < p.y + 10 && y > p.y - 45) b = p; });
  if(b && dist(b.x, b.y, D.x, D.y) < 170){ talkPed(b); return true; }
  return false;
}

/* ---------------- drawing ---------------- */
var glow = document.createElement('canvas'); glow.width = glow.height = 64;
(function(){ var c = glow.getContext('2d'), r = c.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,225,150,.9)'); r.addColorStop(.4, 'rgba(255,200,110,.32)'); r.addColorStop(1, 'rgba(255,190,90,0)'); c.fillStyle = r; c.fillRect(0, 0, 64, 64); })();
var LAMPS = [], TREE = [1300, 1000], MANGER = [1592, 735], BULB = ['#ff4d4d', '#ffd23f', '#4fd06a', '#4fa8ff', '#ff8ad0'];
function lights(g, x, y, w, h, z, t){ var st = 18*z, n = 0, i; for(i=0; i<=w; i+=st){ dot(x + i, y + h); dot(x + i, y); } for(i=st; i<h; i+=st){ dot(x, y + i); dot(x + w, y + i); }
  function dot(a, b){ g.fillStyle = BULB[n % 5]; g.globalAlpha = Math.sin(t*3 + n*1.9) > -.3 ? 1 : .35; g.beginPath(); g.arc(a, b, 2.6*z, 0, 7); g.fill(); n++; } g.globalAlpha = 1; }
function draw(g, t, sx, sy, z){
  var D = dv2, xm = holiday(), dk = dark(), list = [], i, L = lf();
  var vis = function(x, y, m){ return x > -m && x < VW + m && y > -m && y < VH + m; };
  if(xm) TOWN_HOUSES.concat(PLACES).forEach(function(h){ if(h.id === 'park' || h.id === 'gas') return; var x = sx(h.x), y = sy(h.y), w = h.w*z, hh = h.h*z; if(x > VW + 20 || x + w < -20 || y > VH + 20 || y + hh < -20) return;
    if(!h.kid){ g.fillStyle = 'rgba(255,255,255,.88)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); for(var k=8; k>=0; k--) g.lineTo(x + w*k/8, y + hh*(.2 + (k % 2)*.09)); g.fill(); } });
  TOWN_HOUSES.forEach(function(h){ if(h.kid && window.House && House.chimAt && House.chimAt(h)) return; var c = chim(h), x = sx(c[0]), y = sy(c[1]); if(!vis(x, y, 60)) return;
    g.fillStyle = '#8a4a38'; g.fillRect(x - 11*z, y - 15*z, 22*z, 20*z); g.fillStyle = '#6b3527'; g.fillRect(x - 13*z, y - 19*z, 26*z, 6*z); g.fillStyle = '#2a1a16'; g.fillRect(x - 8*z, y - 18*z, 16*z, 3*z); if(xm){ g.fillStyle = '#fff'; g.fillRect(x - 13*z, y - 21*z, 26*z, 3*z); } });
  if(santa) TOWN_HOUSES.forEach(function(h, k){ if(!santa.gifts[k] || (myHouse(k) && L.gift[k] === dayKey())) return; var a = giftAt(k); g.font = Math.round(22*z) + 'px serif'; g.textAlign = 'center'; g.fillText('🎁', sx(a[0]), sy(a[1]) - (myHouse(k) ? Math.abs(Math.sin(t*4))*8*z : 0)); });
  TOWN_HOUSES.forEach(function(h, k){ var x = sx(h.x + h.w/2), y = sy(h.y < 500 ? h.y + h.h - 6 : h.y + 6); if(!vis(x, y, 40)) return;
    g.fillStyle = '#12324a'; g.beginPath(); g.arc(x, y, 14*z, 0, 7); g.fill(); g.strokeStyle = '#ffd479'; g.lineWidth = 2*z; g.stroke(); g.fillStyle = '#fff'; g.font = '700 ' + Math.round(17*z) + 'px Comfortaa, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(HOUSE_NO[k], x, y + 1); g.textBaseline = 'alphabetic'; });
  // the goal in the park
  g.strokeStyle = '#fff'; g.lineWidth = 4*z; g.strokeRect(sx(GOAL.x), sy(GOAL.y1), 26*z, (GOAL.y2 - GOAL.y1)*z); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(sx(GOAL.x), sy(GOAL.y1), 26*z, (GOAL.y2 - GOAL.y1)*z);
  drawGreen(g, sx, sy, z);
  function add(x, y, fn){ var a = sx(x), b = sy(y); if(vis(a, b, 160)) list.push({y:y, f:function(){ fn(a, b); }}); }
  if(xm){ add(TREE[0], TREE[1], function(x, y){ g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(x, y, 48*z, 14*z, 0, 0, 7); g.fill(); g.fillStyle = '#6b4423'; g.fillRect(x - 7*z, y - 14*z, 14*z, 14*z);
      for(var k=0; k<4; k++){ g.fillStyle = k % 2 ? '#2f7f45' : '#256b39'; var w = (52 - k*11)*z, b = y - (12 + k*28)*z; g.beginPath(); g.moveTo(x - w, b); g.lineTo(x + w, b); g.lineTo(x, b - 48*z); g.fill(); }
      for(k=0; k<18; k++){ var q = k/18, r = (1 - q)*42; g.fillStyle = BULB[k % 5]; g.globalAlpha = Math.sin(t*3 + k) > -.3 ? 1 : .4; g.beginPath(); g.arc(x + Math.sin(k*2.4)*r*z, y - (18 + q*108)*z, 3.2*z, 0, 7); g.fill(); } g.globalAlpha = 1;
      g.font = Math.round(26*z) + 'px serif'; g.textAlign = 'center'; g.fillText('⭐', x, y - 136*z); });
    add(MANGER[0], MANGER[1], function(x, y){ g.fillStyle = '#7a5230'; g.fillRect(x - 28*z, y - 30*z, 4*z, 30*z); g.fillRect(x + 24*z, y - 30*z, 4*z, 30*z); g.fillStyle = '#9a6a40'; g.beginPath(); g.moveTo(x - 36*z, y - 28*z); g.lineTo(x, y - 48*z); g.lineTo(x + 36*z, y - 28*z); g.fill();
      person(g, x - 13*z, y, z*.72, {skin:'#e9c39e', hair:'#4f8dff', style:'long', shirt:'#4f8dff', scarf:'#4f8dff'}, {dir:1}); person(g, x + 14*z, y, z*.76, {skin:'#e9c39e', hair:'#3a2418', style:'short', shirt:'#8a6a4a', beard:'#3a2418', scarf:'#8a6a4a'}, {dir:-1});
      g.fillStyle = '#e8c35a'; g.fillRect(x - 6*z, y - 6*z, 13*z, 6*z); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y - 7*z, 5*z, 2.6*z, 0, 0, 7); g.fill(); g.font = Math.round((17 + Math.sin(t*2)*2)*z) + 'px serif'; g.textAlign = 'center'; g.fillText('🌟', x, y - 52*z); }); }
  items.forEach(function(o){ add(o.x, o.y, function(x, y){ drawItem(g, x, y, o, z); }); });
  drawStands(g, add, z, t);
  peds.forEach(function(p){ if(p.home || p.hide) return; add(p.x, p.y, function(x, y){
    if(p.dog){ g.font = Math.round(15*z) + 'px serif'; g.textAlign = 'center'; g.save(); g.translate(x - p.dirx*24*z, y - (p.mv ? Math.abs(Math.sin(p.ph*9))*2 : 0)); g.scale(-p.dirx, 1); g.fillText('🐕', 0, 0); g.restore(); g.strokeStyle = 'rgba(90,60,40,.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - p.dirx*7*z, y - 12*z); g.lineTo(x - p.dirx*18*z, y - 7*z); g.stroke(); }
    person(g, x, y, z, p, {ph:p.ph, mv:p.mv, ride:p.bike && p.st === 'walk' ? 'bike' : '', dir:p.dirx, back:p.back && !p.bike, h:p.h, wave:p.wave > 0 || p.ask, carry:p.cup || (xm && p.gift ? '🎁' : '')});
    if(p.ask && !job){ g.font = Math.round(24*z) + 'px serif'; g.textAlign = 'center'; g.fillText('❗', x, y - (48 + Math.sin(t*5)*4)*z); } else if(p.sayT > 0) talkBubble(g, x, y - 44*z - p.h*z, p.say, z); }); });
  if(ev && ev.k === 'carol') for(i=0; i<5; i++) (function(k){ add(CAROL[0] - 44 + k*22, CAROL[1], function(x, y){ person(g, x, y, z, peds[k*2 + 1], {ph:t, h:Math.abs(Math.sin(t*3 + k))*3, dir:k < 3 ? 1 : -1, carry:'📖'}); if(k % 2 === 0){ g.font = Math.round(16*z) + 'px serif'; g.fillStyle = '#ffe9a8'; g.textAlign = 'center'; var u = (t*.6 + k*.31) % 1; g.globalAlpha = 1 - u; g.fillText('🎵', x + Math.sin(u*6)*8*z, y - (46 + u*46)*z); g.globalAlpha = 1; } }); })(i);
  if(dog && !(dog.follow && !D.foot)) add(dog.x, dog.y, function(x, y){ g.font = Math.round(24*z) + 'px serif'; g.textAlign = 'center'; g.save(); g.translate(x, y - (dog.mv ? Math.abs(Math.sin(t*10))*4*z : 0)); g.scale(-dog.d, 1); g.fillText('🐕', 0, 0); g.restore(); });
  if(!parade) cars.forEach(function(c){ var p = carPos(c); add(p[0], p[1], function(x, y){ drawCar(g, x, y, c, z, t); }); });
  if(D.foot && !(window.Cop && !D.veh && Cop.mineGone())) add(D.foot.car.x, D.foot.car.y, function(x, y){ if(D.veh) drawCar(g, x, y, {kind:D.veh, a:D.foot.car.a}, z, t); else carTop(g, x, y, D.foot.car.a, z, SUITS[save.suit]); });
  if(parade) for(i=0; i<PN; i++) (function(k){ var q = paradeAt(k); if(!q) return; add(q[0], q[1], function(x, y){ var dr = q[2] ? -1 : 1;
      if(q[3] === 'float'){ g.fillStyle = PARTY[k % 5]; roundRect(g, x - 34*z, y - 22*z, 68*z, 24*z, 8*z); g.fill(); g.fillStyle = '#333'; g.beginPath(); g.arc(x - 20*z, y + 2*z, 5*z, 0, 7); g.arc(x + 20*z, y + 2*z, 5*z, 0, 7); g.fill(); g.font = Math.round(38*z) + 'px serif'; g.textAlign = 'center'; g.fillText(k > PN - 5 && holiday() ? '🎅' : FLOAT[Math.floor(k/5) % FLOAT.length], x, y - (20 + Math.abs(Math.sin(t*4))*5)*z); }
      else { person(g, x, y, z, peds[k % peds.length], {ph:t + k, mv:parade.t > PWAIT, dir:dr, wave:1, h:Math.abs(Math.sin(t*6 + k))*4, carry:q[3] === 'big' ? '🎈' : k < 8 ? '🥁' : k % 3 ? '🎈' : '🎺'}); } }); })(i);
  if(job){ var s = job.steps[job.i]; if(!s.at && s.x) add(s.x, s.y, function(x, y){ g.strokeStyle = 'rgba(255,212,121,' + (.5 + Math.sin(t*5)*.3) + ')'; g.lineWidth = 4*z; g.beginPath(); g.ellipse(x, y, 30*z, 16*z, 0, 0, 7); g.stroke(); g.font = Math.round(28*z) + 'px serif'; g.textAlign = 'center'; g.fillText(s.ic, x, y - (10 + Math.abs(Math.sin(t*4))*10)*z); }); }
  list.sort(function(a, b){ return a.y - b.y; }).forEach(function(o){ o.f(); });
  // floating ornaments, each on a thread down to its shadow
  if(D.foot) ORN.forEach(function(o, k){ if(L.orn.d === dayKey() && L.orn.g.indexOf(k) >= 0) return; var x = sx(o[0]), y = sy(o[1]), h = (ornH(o[2]) + Math.sin(t*2 + k)*3)*z; if(!vis(x, y, 160)) return;
    g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(x, y, 7*z, 3*z, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h); g.stroke();
    if(xm){ g.fillStyle = BULB[k % 5]; g.beginPath(); g.arc(x, y - h, 9*z, 0, 7); g.fill(); g.fillStyle = '#ffe9a8'; g.fillRect(x - 3*z, y - h - 12*z, 6*z, 4*z); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(x - 3*z, y - h - 3*z, 2.4*z, 0, 7); g.fill(); } else { g.font = Math.round(20*z) + 'px serif'; g.textAlign = 'center'; g.fillText('⭐', x, y - h + 6*z); } });
  balls.forEach(function(b){ var x = sx(b.x), y = sy(b.y) - b.h*z; g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 5*z, 0, 7); g.fill(); });
  // evening
  if(dk > .02){ g.fillStyle = 'rgba(12,18,62,' + (.5*dk) + ')'; g.fillRect(0, 0, VW, VH);
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = dk*.85; var gl = function(x, y, r){ if(vis(x, y, r)) g.drawImage(glow, x - r, y - r, r*2, r*2); };
    LAMPS.forEach(function(l){ if(biz().stands.some(function(s){ return dist(s.x, s.y, l[0], l[1]) < 45; })) return; gl(sx(l[0]), sy(l[1]) - 34*z, 90*z); }); if(xm) gl(sx(TREE[0]), sy(TREE[1]) - 60*z, 150*z); if(xm) gl(sx(MANGER[0]), sy(MANGER[1]) - 30*z, 80*z);
    biz().stands.forEach(function(s){ g.globalAlpha = dk*.4; gl(sx(s.x), sy(s.y) - 30*z, 70*z); }); g.globalAlpha = dk*.85;
    if(!parade) cars.forEach(function(c){ var p = carPos(c); gl(sx(p[0] + Math.cos(c.a)*48), sy(p[1] + Math.sin(c.a)*48), 40*z); }); if(!D.foot) gl(VW/2 + Math.cos(D.a)*52*z, VH/2 + Math.sin(D.a)*52*z, 52*z);
    g.restore(); }
  LAMPS.forEach(function(l){ var x = sx(l[0]), y = sy(l[1]); if(!vis(x, y, 50)) return; g.strokeStyle = '#3a4450'; g.lineWidth = 3*z; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 34*z); g.stroke(); g.fillStyle = dk > .3 ? '#ffe9a8' : '#dfe6ea'; g.beginPath(); g.arc(x, y - 36*z, 5*z, 0, 7); g.fill(); });
  if(xm) TOWN_HOUSES.concat(PLACES).forEach(function(h){ if(h.id === 'park' || h.id === 'gas') return; var x = sx(h.x), y = sy(h.y); if(x < VW + 20 && x + h.w*z > -20 && y < VH + 20 && y + h.h*z > -20) lights(g, x, y, h.w*z, h.h*z, z, t); });
  if(window.Holi) Holi.flat(g, sx, sy, z, t); if(window.Hwy) Hwy.flat(g, sx, sy, z);
  if(D.placing) drawPlacing(g, sx, sy, z, t);
}
function myCar(g, z, t){ var D = dv2; if(!D.veh) return false; drawCar(g, VW/2, VH/2, {kind:D.veh, a:D.a}, z, t); return true; }
function horn(){ var D = dv2; if(!D.veh && !D.foot && window.Garage){ Garage.honk(); return true; } if(D.veh === 'rig' && window.Rig) return Rig.horn(); if(D.veh === 'fire'){ Snd.siren(.06, 2.4); return true; } if(D.veh === 'bus'){ Snd.horn([233, 294, 349], .7, .12, 0, 1); return true; } if(D.veh === 'ice'){ tune(TWINK.slice(0, 7), .06); return true; } return false; }
function drawMe(g, z, t){
  var D = dv2, F = D.foot; if(!F) return false;
  if(D.work !== undefined) return true;                        // drawn behind her stand
  person(g, VW/2, VH/2, z, me(), {ph:F.ph, mv:D.v > 10 && F.ride !== 'scoot', dir:F.dir || 1, back:F.back && F.ride !== 'bike', h:F.h, ride:F.ride, wave:F.wave > D.t}); return true;
}
var flakes = []; for(var fi=0; fi<(LOW ? 22 : 70); fi++) flakes.push([Math.random(), Math.random(), .4 + Math.random()*.9]);
function sky(g, t, sx, sy, z){
  var D = dv2, i;
  fx.forEach(function(p){ var x = sx(p.x), y = sy(p.y), a = 1 - p.t/p.life; g.globalAlpha = Math.max(0, a); if(p.k === 't'){ shadowText(g, p.txt, x, y - p.t*30, 17, p.c); } else { g.fillStyle = p.c; g.beginPath(); g.arc(x, y - p.h*z, p.r*z, 0, 7); g.fill(); } }); g.globalAlpha = 1;
  drawSanta(g, t, sx, sy, z); if(window.Holi) Holi.over(g, t);
  if(holiday()){ g.fillStyle = 'rgba(255,255,255,.85)'; flakes.forEach(function(f, k){ var x = ((f[0]*VW + Math.sin(t*.8 + k)*18 - D.x*z*.6*f[2]) % VW + VW) % VW, y = ((f[1]*VH + t*46*f[2] - D.y*z*.6*f[2]) % VH + VH) % VH; g.beginPath(); g.arc(x, y, 1.2 + f[2]*1.7, 0, 7); g.fill(); }); }
  // which way: the job, and a peek at where Santa is
  if(job && (job.steps[job.i].at || job.steps[job.i].x)){ var a = stepAt(); arrow(g, sx(a[0]), sy(a[1]), job.steps[job.i].ic, '#ffd479', t); }
  if(santa && !job) arrow(g, sx(santa.x), sy(santa.y) - santa.h*z, '🎅', '#ff6b6b', t);
  hudTown(g);
}
function hudTown(g){
  if(window.Play && Play.on) Play.hud(g);
  // kindness stars
  var i, D = dv2, s = '', L = lf(); for(i=0; i<5; i++) s += i < L.stars ? '★' : '☆'; if(!window.Menu || Menu.fresh('kind', L.stars)){ g.fillStyle = 'rgba(3,24,43,.6)'; roundRect(g, 70, VH - 98, 178, 30, 12); g.fill(); g.font = '700 13px Comfortaa, sans-serif'; g.textAlign = 'left'; g.fillStyle = '#ffd479'; g.fillText('Kindness ' + s, 82, VH - 78); }
  if(D.placing) placingText(g); if(D.work !== undefined) workText(g);
}
function arrow(g, x, y, ic, col, t){
  var m = 58; if(x > m && x < VW - m && y > m && y < VH - m) return; var cx = VW/2, cy = VH/2, a = Math.atan2(y - cy, x - cx), k = Math.min((VW/2 - m)/Math.abs(Math.cos(a) || .001), (VH/2 - m)/Math.abs(Math.sin(a) || .001)), px = cx + Math.cos(a)*k, py = cy + Math.sin(a)*k;
  g.save(); g.translate(px, py); g.fillStyle = 'rgba(3,24,43,.7)'; g.beginPath(); g.arc(0, 0, 22, 0, 7); g.fill(); g.rotate(a); g.fillStyle = col; var b = 26 + Math.sin(t*6)*3; g.beginPath(); g.moveTo(b + 12, 0); g.lineTo(b, -9); g.lineTo(b, 9); g.fill(); g.restore(); g.font = '22px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ic, px, py + 1); g.textBaseline = 'alphabetic';
}


/* ---------------- the same town for the 3D view: who and what is where ---------------- */
var SANTA = {skin:'#f7dcc6', hair:'#ffffff', style:'short', shirt:'#d9302f', beard:'#ffffff', santaHat:1, scarf:'#ffffff', pants:'#d9302f'};
function gave(i){ if(santa) santa.gifts[i] = 1; }
function roofH(h){ return h.ours ? 74 : h.kid ? 66 : 70; }
function santaAt(){          // how high he is above the ground: over the roofs, then down onto one
  var S = santa, h = TOWN_HOUSES[S.st === 'fly' ? S.to || 0 : S.last]; return S.st === 'fly' ? roofH(h) + S.h*1.15 : roofH(h);
}
function scene3(t){
  var D = dv2, P = [], C = [], O = [], v = City.view(), xm = holiday(), i, L = lf();
  function man(x, y, h, a, f, o){ o = o || {}; o.x = x; o.y = y; o.h = h; o.a = a; o.f = f; P.push(o); return o; }
  function toMe(x, y){ return Math.atan2(D.y - y, D.x - x); }
  peds.forEach(function(p){ if(p.home || p.hide || (parade && p.i < 0)) return; var near = dist(p.x, p.y, D.x, D.y) < 80 && !p.mv, a = near ? toMe(p.x, p.y) : p.a || 0; if(p.st === 'buy' && p.ready) a = -Math.PI/2; p.fa = p.fa === undefined ? a : p.fa + wrapA(a - p.fa)*.2; a = p.fa;          // turn around like a person does, not in one jump
   
    man(p.x, p.y, p.h, a, p, {ph:p.ph, mv:p.mv, ride:p.bike && p.st === 'walk' ? 'bike' : '', wave:p.wave > 0 || (p.ask && !job)}); if(p.dog) O.push({k:'dog', x:p.x + Math.cos(a)*22 - Math.sin(a)*9, y:p.y + Math.sin(a)*22 + Math.cos(a)*9, h:p.mv ? Math.abs(Math.sin(p.ph*9))*1.5 : 0, a:a, s:.8}); });
  Object.keys(FOLKS).forEach(function(id){ var f = FOLKS[id]; if(!f.at && !f.walk) return; var p = folkPos(id, t), near = dist(D.x, D.y, p[0], p[1]) < 220, w = near && (D.t - D.honk < 2 || Math.abs(D.v) < 40), a = f.walk ? (p[2] > 0 ? 0 : Math.PI) : near ? toMe(p[0], p[1]) : p[1] < 500 ? Math.PI/2 : -Math.PI/2;
    if(f.twins){ var k = Object.assign({}, f, {kid:1}); man(p[0] - 10, p[1], 0, a, k, {ph:t, wave:w}); man(p[0] + 10, p[1] + 2, 0, a, Object.assign({}, k, {shirt:f.shirt2}), {ph:t + .5, wave:w}); } else man(p[0], p[1], 0, a, f, {ph:t, wave:w, mv:!!f.walk}); });
  if(ev && ev.k === 'carol') for(i=0; i<5; i++) man(CAROL[0] - 44 + i*22, CAROL[1], Math.abs(Math.sin(t*3 + i))*2, Math.PI/2, peds[i*2 + 1], {ph:t});
  if(xm){ man(MANGER[0] - 13, MANGER[1] + 1, 0, .3, {skin:'#e9c39e', hair:'#4f8dff', style:'long', shirt:'#4f8dff', scarf:'#4f8dff'}, {sz:.8}); man(MANGER[0] + 14, MANGER[1] + 1, 0, Math.PI - .3, {skin:'#e9c39e', hair:'#3a2418', style:'short', shirt:'#8a6a4a', beard:'#3a2418', scarf:'#8a6a4a'}, {sz:.85}); }
  if(biz().picker) man(GREEN.x + (biz().pkOff ? 20 : Math.sin(t*.4)*70), GREEN.y + 26, 0, biz().pkOff ? Math.PI/2 : Math.cos(t*.4) > 0 ? 0 : Math.PI, {kid:1, skin:'#f0cfb4', hair:'#1a1a22', style:'bob', shirt:'#6fb074'}, {ph:t, mv:!biz().pkOff});
  biz().stands.forEach(function(s){ var c = crew(s.helper), mine = atWork(s); O.push({k:'stand', x:s.x, y:s.y}); if(mine) man(s.x, s.y - 16, 0, Math.PI/2, me(), {ph:t, wave:s.wait && s.wait.length > 1}); else if(c && s.off !== 2) man(s.x, s.y - 16, 0, Math.PI/2, Object.assign({kid:1, shirt:'#ffd23f', beanie:1, hatC:'#ffb02e'}, LOOK[c.id]), {ph:t}); });
  items.forEach(function(o){ O.push({k:o.k, x:o.x, y:o.y, h:o.h, a:o.r}); });
  if(dog && !(dog.follow && !D.foot)) O.push({k:'dog', x:dog.x, y:dog.y, h:dog.mv ? Math.abs(Math.sin(t*10))*2 : 0, a:dog.follow ? toMe(dog.x, dog.y) : Math.atan2(dog.ty - dog.y, dog.tx - dog.x)});
  if(window.Pets) Pets.things(O, t);
  if(window.Art) Art.scene(man, O, t);
  if(window.Rides) Rides.people(P, D, t);
  if(santa){ var S = santa, c = chim(TOWN_HOUSES[S.last < 0 ? 0 : S.last]), b = S.t, H = santaAt(); if(S.st === 'fly') S.yaw = S.yaw === undefined ? 0 : S.yaw; if(S.px !== undefined && Math.abs(S.x - S.px) + Math.abs(S.y - S.py) > .05 && S.st === 'fly'){ S.yaw += wrapA(Math.atan2(S.y - S.py, S.x - S.px) - S.yaw)*.05; } S.px = S.x; S.py = S.y;
    O.push({k:'sleigh', x:S.x, y:S.y, h:H + (S.st === 'fly' ? Math.sin(t*3)*3 : 0), a:S.yaw || 0}); TOWN_HOUSES.forEach(function(h, k){ if(!S.gifts[k] || (myHouse(k) && L.gift[k] === dayKey())) return; var g = giftAt(k); O.push({k:'gift', x:g[0], y:g[1], h:myHouse(k) ? Math.abs(Math.sin(t*4))*6 : 0, a:t}); });
    if(S.st === 'roof' && b > .8 && b < 8.4){ var k = b < 1 ? 0 : b < 2.4 ? (b - 1)/1.4 : b < 7 ? 1 : b < 8.3 ? 1 - (b - 7)/1.3 : 0, dn = b < 2.6 ? 0 : b < 3.6 ? b - 2.6 : b < 6.2 ? 1 : b < 7 ? 1 - (b - 6.2)/.8 : 0; if(dn < 1) man(lerp(S.x, c[0], k), lerp(S.y, c[1], k), H + 14*k - dn*34, Math.atan2(c[1] - S.y, c[0] - S.x) + (b > 7 ? Math.PI : 0), SANTA, {ph:t, mv:(b > 1 && b < 2.4) || (b > 7 && b < 8.3), sz:1.1}); }
    else man(S.x - Math.cos(S.yaw || 0)*4, S.y - Math.sin(S.yaw || 0)*4, H + 7 + (S.st === 'fly' ? Math.sin(t*3)*3 : 0), S.yaw || 0, SANTA, {ph:t, wave:S.sayT > 0, sz:1.1}); }
  if(window.Park) Park.cars().forEach(function(c){ C.push(c); });
  if(!parade) cars.forEach(function(c){ var p = carPos(c); C.push({x:p[0], y:p[1], a:c.a, kind:c.kind === 'car' && xm && c.col === '#d9534f' ? 'tree' : c.kind, col:c.col, brake:c.brake, sig:c.sig || (c.pass > .5 ? 'l' : '')}); });
  else for(i=0; i<PN; i++){ var q = paradeAt(i); if(!q) continue; if(q[3] === 'float'){ C.push({x:q[0], y:q[1], a:q[2], kind:['ice', 'bus', 'fire'][Math.floor(i/5) % 3], col:'#fff'}); if(i > PN - 5 && xm) man(q[0], q[1], 33, q[2] - Math.PI/2, SANTA, {ph:t, wave:1}); } else man(q[0], q[1], Math.abs(Math.sin(t*6 + i))*3, q[2], peds[i % peds.length], {ph:t + i, mv:parade.t > PWAIT ? 1 : 0, wave:1}); }
  var mine_ = D.foot ? D.foot.car : D; if(window.Cop) Cop.scene(man, C, t); if(window.Trouble) Trouble.cars(C); if(window.Rig) Rig.cars(C); if(window.Times) Times.scene(O, t); if(window.Train) Train.scene(man, t); if(!(D.foot && !D.veh && window.Cop && Cop.mineGone())) C.push({x:mine_.x, y:mine_.y, a:mine_.a, kind:D.veh || (window.Garage ? Garage.kind() : 'car'), col:window.Garage ? Garage.color() : SUITS[save.suit], brake:!D.foot && D.brake, sig:D.foot ? '' : D.blink, me:!D.foot, h:D.foot ? mine_.h || 0 : (D.h || 0) + (D.lift || 0), j:D.foot ? 0 : D.j || 0, rough:D.foot ? 0 : D.rough || 0, p:!D.foot && (D.slope || D.roll || D.towp) ? (D.slope || 0) + (D.towp || 0) : undefined, r:!D.foot && D.roll ? D.roll : D.slope ? 0 : undefined, st:D.foot ? 0 : (D.steer || 0)*.5});
  if(window.Play) Play.people(man, t);
  if(D.foot && !(window.Play && Play.on) && D.work === undefined && (window.Train && Train.on ? Train.view() !== 0 : v !== 'fp')) man(D.x, D.y, D.foot.h + (window.Train ? Train.up(D.x, D.y) : 0), v === 'fp' ? D.foot.look : D.a, me(), {ph:D.foot.ph, mv:D.v > 10 && D.foot.ride !== 'scoot', ride:D.foot.ride, wave:D.foot.wave > D.t, me:1});
  if(Net.st === 'on') peerList().forEach(function(pp){ var f = pp.s; if(f.sc !== 'drive' || f.fx === null || f.ga || f.ik || f.rk || f.rf || f.mn || f.mr || (window.Play && f.py) || (window.Train && Train.friend(f))) return; if(f.wk) man(f.fx, f.fy, f.jh || 0, f.fh, look3(f), {ph:t, ride:f.rd || '', mv:Math.abs(f.x - f.fx) + Math.abs(f.y - f.fy) > 2}); else C.push({x:f.fx, y:f.fy, h:f.jh || 0, j:f.jh || 0, a:f.fh, kind:window.Garage && Garage.CARS[f.vk] ? f.vk : 'car', col:/^#[0-9a-f]{6}$/i.test(f.vc) ? f.vc : SUITS[f.su] || SUITS[0]}); }); if(window.Garage) C.push.apply(C, Garage.onShow());
  return {people:P, cars:C, things:O};
}
/* words, bubbles and little pictures on top of the 3D view. P turns a place into pixels, see says if a wall hides it */
function over3(g, t, P, see, cam, v){
  var D = dv2, xm = holiday(), L = lf(), T = town(), i, F = D.foot;
  function ic(s, x, y, h, size, far){ var p = P(x, y, h); if(!p || p.f > (far || 900) || !see(x, y, h)) return null; g.font = Math.round(clamp(size*p.k, 9, 90)) + 'px serif'; g.textAlign = 'center'; g.fillText(s, p.x, p.y); return p; }
  function bubble(s, x, y, h, far){ var p = P(x, y, h); if(!p || p.f > (far || 520) || p.x < -50 || p.x > VW + 50 || !see(x, y, h)) return; talkBubble(g, p.x, p.y, s, clamp(p.k*.62, .55, 1.1)); }
  peds.forEach(function(p){ if(p.home || p.hide) return; var top = (p.kid ? 25 : 33) + p.h; if(p.ask && !job) ic('❗', p.x, p.y, top + 5 + Math.sin(t*5)*3, 17, 1200); else if(p.sayT > 0) bubble(p.say, p.x, p.y, top + 4); if(p.cup || (xm && p.gift)) ic(p.cup || '🎁', p.x + 9*Math.cos((p.a || 0) + .6), p.y + 9*Math.sin((p.a || 0) + .6), 13, 8, 500); });
  Object.keys(FOLKS).forEach(function(id){ var f = FOLKS[id]; if(!f.at && !f.walk) return; var q = folkPos(id, t); if(dist(D.x, D.y, q[0], q[1]) > 260) return; var p = P(q[0], q[1], 40); if(!p || !see(q[0], q[1], 40)) return; placeLabel(g, p.x, p.y, window.Tags ? Tags.folk(id) : f.name, 1, 'folk:' + id); });
  if(T.q.rosa === 1 && T.cat) ic('🐈', T.cat[0], T.cat[1], 4 + Math.sin(t*3), 20, 1200); if(T.q.kims === 1) ic('⚽', BALL_AT[0], BALL_AT[1], 4, 15, 1200);
  if(ev && ev.k === 'carol') for(i=0; i<3; i++){ var u = (t*.6 + i*.31) % 1; g.globalAlpha = 1 - u; ic('🎵', CAROL[0] - 40 + i*40, CAROL[1], 36 + u*36, 13); g.globalAlpha = 1; }
  biz().stands.forEach(function(s, i){ var c = crew(s.helper), mine = atWork(s), p = P(s.x, s.y, 66); if(!p || p.f > 700 || !see(s.x, s.y, 60)) return; placeLabel(g, p.x, p.y, '🍋' + (s.off === 1 ? '❗' : s.off === 2 ? '💰' : c || mine ? '' : '💤'), .8, 'stand:' + i); });
  if(santa){ var sp = P(santa.x, santa.y, santaAt() + 50); if(santa.sayT > 0 && sp) talkBubble(g, sp.x, sp.y, santa.say, 1); }
  if(parade) for(i=0; i<PN; i++){ var q = paradeAt(i); if(!q) continue; if(q[3] === 'float'){ if(!(i > PN - 5 && xm)) ic(FLOAT[Math.floor(i/5) % FLOAT.length], q[0], q[1], 60, 36); } else if(q[3] === 'big') ic(['🐳', '🎈', '⭐', '🐻'][Math.floor(i/9) % 4], q[0], q[1], 92 + Math.sin(t*1.5 + i)*5, 52); else ic(i < 8 ? '🥁' : i % 3 ? '🎈' : '🎺', q[0], q[1], i < 8 ? 18 : 36, 14); }
  if(F) ORN.forEach(function(o, k){ if(L.orn.d === dayKey() && L.orn.g.indexOf(k) >= 0) return; var h = ornH(o[2])*.8 + 14 + Math.sin(t*2 + k)*2, p = P(o[0], o[1], h), q = P(o[0], o[1], 0); if(!p || !q || p.f > 700 || !see(o[0], o[1], h)) return; g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 1; g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(p.x, p.y); g.stroke(); if(xm){ var r = 5.5*p.k; g.fillStyle = BULB[k % 5]; g.beginPath(); g.arc(p.x, p.y, r, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(p.x - r*.35, p.y - r*.35, r*.26, 0, 7); g.fill(); } else ic('⭐', o[0], o[1], h, 13, 700); });
  balls.forEach(function(b){ var p = P(b.x, b.y, b.h); if(p){ g.fillStyle = '#fff'; g.beginPath(); g.arc(p.x, p.y, Math.max(2, 3.4*p.k), 0, 7); g.fill(); } });
  fx.forEach(function(p){ var q = P(p.x, p.k === 't' ? p.y + 46 : p.y, p.k === 't' ? 36 + p.t*16 : p.h); if(!q || q.f > 1200) return; g.globalAlpha = Math.max(0, 1 - p.t/p.life); if(p.k === 't'){ if(v === 'fp' && !F) shadowText(g, p.txt, VW/2, VH*.4 - p.t*30, 24, p.c); else shadowText(g, p.txt, q.x, q.y - 20, 22, p.c); } else { g.fillStyle = p.c; g.beginPath(); g.arc(q.x, q.y, Math.max(1, p.r*q.k*.8), 0, 7); g.fill(); } }); g.globalAlpha = 1;
  // where to go: a light over the place, and an arrow at the edge when it is behind you
  function ring(x, y, r, col){ g.beginPath(); for(var a=0, n=0; a<=16; a++){ var p = P(x + Math.cos(a/16*TAU)*r, y + Math.sin(a/16*TAU)*r, .5); if(p) n++ ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); } g.strokeStyle = col; g.lineWidth = 4; g.stroke(); }
  function point(x, y, h, s, col){ var p = P(x, y, h); if(p){ arrow(g, p.x, p.y, s, col, t); return; } var a = Math.atan2(y - cam.y, x - cam.x) - cam.yawNow; arrow(g, VW/2 + Math.sin(a)*VW*3, VH/2 + VH*3*Math.max(.2, -Math.cos(a)), s, col, t); }
  var s = job && job.steps[job.i]; if(s && (s.at || s.x)){ var A = stepAt(); ring(A[0], A[1], 26 + Math.sin(t*5)*4, 'rgba(255,212,121,.9)'); var q = P(A[0], A[1], 40 + Math.abs(Math.sin(t*4))*10); if(q){ g.font = Math.round(clamp(30*q.k, 22, 60)) + 'px serif'; g.textAlign = 'center'; g.fillText(s.ic, q.x, q.y); } point(A[0], A[1], 20, s.ic, '#ffd479'); } else if(santa && !job) point(santa.x, santa.y, santaAt(), '🎅', '#ff6b6b');
  var go = D.auto ? D.auto[D.auto.length - 1] : D.goal ? [D.goal.x, D.goal.y] : null; if(go) ring(go[0], go[1], 14 + Math.sin(t*6)*3, 'rgba(255,255,255,.85)');
  if(window.Holi) Holi.over(g, t, City.view() === 'up' ? null : P, see, cam);
  if(window.Pets) Pets.over(g, t, P, see);
  if(window.Art) Art.over(g, t, P, see);
  if(D.placing){ var m = spot() || {x:D.x, y:D.y}, all = biz().stands.concat([m]); all.forEach(function(s){ ring(s.x, s.y, REACH/2, share(s, all) < .97 ? '#ff5050' : '#ffd23f'); }); ic('🍋', m.x, m.y, 10, 40, 2000); }
  var fb = F && farBall(); if(fb){ var bp = P(fb.x, fb.y, 26); if(bp && bp.f < 1500) shadowText(g, 'Tap me!', bp.x, bp.y - 6, 16, '#ffffff'); }
  if(xm){ g.fillStyle = 'rgba(255,255,255,.85)'; flakes.forEach(function(f, k){ var x = ((f[0]*VW + Math.sin(t*.8 + k)*18 - (cam.yawNow || 0)*VW*.8) % VW + VW) % VW, y = ((f[1]*VH + t*70*f[2]) % VH + VH) % VH; g.beginPath(); g.arc(x, y, 1 + f[2]*1.9, 0, 7); g.fill(); }); }
  if(Net.st === 'on') peerList().forEach(function(pp){ var f = pp.s; if(f.sc !== 'drive' || f.fx === null) return; var tq = window.Train && Train.friend(f), p = tq ? P(tq.x, tq.y, tq.h + 34) : P(f.fx, f.fy, 44); if(p) drawFriendTag(g, p.x, p.y, f); });
  hudTown(g);
}
/* a finger on somebody or something in the 3D view */
function touch3(px, py, P, see){
  var D = dv2, F = D.foot, b = null, bd = 1e9; function hit(x, y, h, r){ var p = P(x, y, h); if(!p || !see(x, y, h)) return 1e9; var d = Math.hypot(p.x - px, p.y - py); return d < Math.max(26, r*p.k) ? p.f : 1e9; }
  if(D.placing) return false; if(window.Play && F && !F.ride && Play.tap(px, py, P)) return true; if(window.Play && Play.on) return true; var bl = null; items.forEach(function(o){ if(o.k === 'ball' && hit(o.x, o.y, o.h + 7, 14) < 1e9) bl = o; }); if(bl && F){ callBall(bl); return true; }
  if(F && santa && hit(santa.x, santa.y, santaAt() + 20, 50) < 1e9 && santa.h < 90){ act('wave'); return true; }
  if(F) peds.forEach(function(p){ if(p.home || p.hide || p.st === 'buy' || p.st === 'follow') return; var d = hit(p.x, p.y, 14, 15); if(d < bd){ bd = d; b = p; } }); if(b && dist(b.x, b.y, D.x, D.y) < 190){ talkPed(b); return true; }
  for(var id in FOLKS){ var f = FOLKS[id]; if(!f.stop) continue; if(hit(f.at[0], f.at[1], 14, 16) < 1e9){ driveTo(f.stop[0], f.stop[1], '🏡 Driving to ' + f.name); return true; } }
  return false;
}

/* ---------------- running it ---------------- */
function setup(){
  if(ready) return; ready = true; if(window.Park) Park.tidy(biz().stands, inSolid); buildGraph(); makeItems(); var i;
  for(i=0; i<N_PED; i++) peds.push(makePed(i)); for(i=0; i<N_CAR; i++) cars.push(makeCar(i)); lamps(); mapRev = City.rev();
}
var mapRev = -1;
/* after a road or a building is added: a new street map, with everybody somewhere on it */
function remap(){
  if(!ready || mapRev === City.rev()) return; mapRev = City.rev(); buildGraph(); makeItems(); lamps(); var want = N_CAR + (LOW ? 0 : Object.keys(City.city().roads).length);
  while(cars.length < want) cars.push(makeCar(cars.length)); cars.forEach(function(c){ c.tn = null; c.turn = ''; placeOn(c); }); peds.forEach(function(p){ if(p.st === 'walk') placeOn(p); });
}
function lamps(){
  LAMPS = []; ROADS.forEach(function(r){ if(!r.name) return; var hor = r.y1 === r.y2, L = hor ? r.x2 - r.x1 : r.y2 - r.y1; for(var d=130, k=0; d<L - 60; d+=260, k++){ var x = hor ? r.x1 + d : r.x1 + (k % 2 ? 1 : -1)*(r.half + 14), y = hor ? r.y1 + (k % 2 ? 1 : -1)*(r.half + 14) : r.y1 + d; if(!inSolid(x, y, 2) && nearRoad(x, y) > 46 && dist(x, y, MANGER[0], MANGER[1]) > 60) LAMPS.push([x, y]); } });
}
function tick(dt){
  var D = dv2; if(!D || !save) return; setup(); clock = (clock + dt/DAY) % 1; City.tick(dt); if(window.Play) Play.tick(dt); if(window.Holi) Holi.tick(dt);
  peds.forEach(function(p){ pedTick(p, dt, D); }); if(!parade) cars.forEach(function(c){ trafficTick(c, dt, D); });
  items.forEach(function(o){ itemTick(o, dt, D); }); ballTick(dt); ornTick(D); santaTick(dt); eventTick(dt); jobTick(dt); bizTick(dt);
  fx = fx.filter(function(p){ p.t += dt; if(p.k === 'p'){ p.x += p.vx*dt; p.y += p.vy*dt; p.h += p.vh*dt; if(!p.fl){ p.vh -= 260*dt; if(p.h < 0) p.h = 0; } } return p.t < p.life; }); if(fx.length > 300) fx.splice(0, fx.length - 300);
  if(dirtyT){ dirtyT -= dt; if(dirtyT <= 0){ dirtyT = 0; persist(); } }
}
var errs = 0;
function safe(fn, back){ return function(){ if(errs > 20) return back; try{ var r = fn.apply(null, arguments); return r === undefined ? back : r; }catch(e){ errs++; console.error('town life', e); return back; } }; }

window.Life = {
  startJob:startJob, job:function(){ return job; }, aim:function(){ return job && (job.steps[job.i].at || job.steps[job.i].x) ? stepAt() : null; }, missions:function(){ jobsMenu(); }, work:function(k){ placeLeave(); ({pizza:pizza, bus:busJob, cones:coneJob, paper:paperJob, fire:fireJob})[k](); },
  me:me, chim:chim, roofH:roofH, gave:gave, santaTime:santaTime, person:person, look:look3,
  date:null, parade:function(){ return parade ? Math.round(parade.t*10)/10 : 0; }, foot:safe(footTick, false), tick:safe(tick), draw:safe(draw), drawMe:safe(drawMe, false), myCar:safe(myCar, false), horn:safe(horn, false), sky:safe(sky), bar:safe(bar), act:safe(act), pads:safe(pads), tap:safe(tap, false), talk:safe(talk, false),
  enter:safe(function(){ setup(); remap(); job = null; dog = null; parade = null; balls = []; if(window.Play) Play.leave(); peds.forEach(function(p){ if(p.st !== 'walk') freePed(p); }); bizEnter(); if(window.Art) Art.enter(); }),
  A:safe(function(){ var D = dv2; if(!D || !D.foot) return false; if(window.Play && Play.A()) return true; if(D.work !== undefined) pour(); else jump(); return true; }, false), B:safe(function(){ if(window.Play && Play.B()) return; if(dv2 && dv2.foot) throwIt(); else if(window.Wild) Wild.jump(); }),
  saved:lf, biz:biz, toCar:safe(function(){ callCar(); getIn(); }), scene:scene3, over:over3, touch:touch3, houseNo:function(k){ return HOUSE_NO[k]; }, chim:chim, lamps:function(){ return LAMPS; }, puff:function(x, y){ puff(x, y, 5, ['#e8d7a8', '#ffffff'], 10); }, spray:function(x, y, n, c, h, k){ var i = fx.length; puff(x, y, n, c, h); if(k) for(; i<fx.length; i++){ fx[i].r *= .7; fx[i].vx *= k; fx[i].vy *= k; fx[i].vh *= .8; } },
  drive:safe(function(dt, D){ cars.forEach(function(c){ trafficTick(c, dt, D || dv2); }); }),                 // only the traffic: what you see from an airplane
  remap:safe(remap), pop:function(txt, c){ if(dv2) pop(dv2.x, dv2.y - 46, txt, c); }, remember:remember, dark:dark, zoom:zoom,
  pedAhead:function(x, y, a, len, half){ for(var i=0; i<peds.length; i++){ var p = peds[i]; if(!p.home && !p.hide && ahead([x, y], a, p.x, p.y, len, p.bike ? Math.min(half, 13) : half) && City.onPave(p.x, p.y)) return p; } return null; },
  carAhead:function(x, y, a, len){ var b = null; cars.forEach(function(c){ var p = carPos(c); if(ahead([x, y], a, p[0], p[1], len, 20)){ var d = dist(x, y, p[0], p[1]); if(b === null || d < b) b = d; } }); return b; },
  white:holiday, pass:function(dt){ clock = (clock + dt/DAY) % 1; }, ground:function(c){ return holiday() ? '#e6eff4' : c; },
  peer:safe(function(g, x, y, z, f, t){ person(g, x, y, z, look3(f), {ph:t, ride:f.rd || '', h:f.jh || 0, dir:Math.cos(f.fh) >= 0 ? 1 : -1, mv:Math.abs(f.x - f.fx) + Math.abs(f.y - f.fy) > 2}); }),
  _:function(){ return {peds:peds, cars:cars, items:items, santa:santa, ev:ev, job:job, parade:parade, errs:errs, clock:clock, dog:dog, setClock:function(c){ clock = c; }, event:startEvent, parade_:startParade, paradeAt:paradeAt, PEND:PEND, near:paradeNear, biz:biz, sim:simHours, demand:demand, share:share, places:function(){ return ORN.concat(SPOTS, [[GREEN.x, GREEN.y], TREE, MANGER, CAROL, BALL0]).filter(function(p){ return inSolid(p[0], p[1], 5); }); }}; }
};
// the neighbors get the same standing-up look as everybody else
window.drawFolkTop = function(g, x, y, z, f, t, wave, color){ person(g, x, y, z, color ? Object.assign({}, f, {shirt:color}) : f, {ph:t, wave:wave, mv:!!f.walk, dir:1}); };
})();
