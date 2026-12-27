/* ============================================================
   Bubble Town: the city. Roads, rules, and room to grow.

   ROADS    how wide each road is, its lanes, stripes and speed limit
   SIGNALS  traffic lights, stop signs and crosswalks
   DRIVING  what good driving earns, and the rumble when you drift
   BUILDING lots at the edge of town, new roads, and a city planner
            who explains why (THE PLANNER)

   No drawing of the world here: town3d.js draws it in 3D, and
   index.html has a flat drawing for iPads that cannot do 3D.
   Plain Safari 12 JavaScript, like the other town files.
   ============================================================ */
(function(){
"use strict";
if(window.City) return;

var clock = 0;
/* ============================ ROADS ============================
   k: 2 = one lane each way, 4 = two lanes each way,
      5 = two lanes each way and a turn lane in the middle.
   n lanes each way, w lane width, m the middle lane, b the bike lane, half = half the road. */
var SPEC = {2:{n:1, w:30, m:0, b:14}, 4:{n:2, w:29, m:0, b:13}, 5:{n:2, w:28, m:26, b:12}};
function setKind(r, k){ var s = SPEC[k]; r.k = k; r.n = s.n; r.w = s.w; r.m = s.m; r.b = s.b; r.half = s.m/2 + s.n*s.w + s.b; r.hor = r.y1 === r.y2; return r; }
function byName(n){ return ROADS.filter(function(r){ return r.name === n; })[0]; }
ROADS.forEach(function(r){ setKind(r, 2); r.stub = !r.name; });
setKind(byName('Coast Road'), 5).lim = 30; setKind(byName('Main Street'), 4).lim = 25;
byName('Maple Lane').lim = 15; byName('Market Street').lim = 20; byName('Bell Lane').lim = 15; byName('Sunset Lane').lim = 15;
byName('Maple Lane').line = 'dash'; byName('Bell Lane').line = 'dash'; byName('Sunset Lane').line = 'dash';      // quiet streets: a dashed line, the others get a double yellow line
var BASE = ROADS.slice(), COAST = byName('Coast Road'), MAIN = byName('Main Street');
var SCHOOL_X = 1610;                                         // the school crossing on Market Street

/* roads the children can build. need: one of these must be there first */
var NEW_ROADS = {
  coast: {name:'Coast Road East',   x1:2340, y1:1200, x2:3560, y2:1200, k:5, cost:14, lim:30, say:'It goes along the sea, so people can drive to the new side of town.'},
  market:{name:'Market Street East',x1:2300, y1:800,  x2:3560, y2:800,  k:0, cost:10, lim:25, say:'It makes Market Street longer. There is room for buildings on both sides.'},
  a24:   {name:'Park Avenue',       x1:2460, y1:800,  x2:2460, y2:1200, k:0, cost:8,  lim:20, need:['coast', 'market'], say:'It goes right behind the park and joins two big roads. Then drivers have more than one way to go!'},
  a30:   {name:'Rainbow Avenue',    x1:3000, y1:800,  x2:3000, y2:1200, k:0, cost:8,  lim:20, need:['coast', 'market'], say:'It cuts the big block in two, so walks are shorter.'},
  a35:   {name:'Sunrise Avenue',    x1:3560, y1:800,  x2:3560, y2:1200, k:0, cost:8,  lim:20, need:['coast', 'market'], say:'It joins the ends of the roads, so nobody gets stuck at a dead end.'},
  hill:  {name:'Hill Road',         x1:1200, y1:240,  x2:2460, y2:240,  k:0, cost:10, lim:20, say:'It opens the quiet hills north of town. A nice place for homes.'},
  north: {name:'Park Avenue North', x1:2460, y1:240,  x2:2460, y2:800,  k:0, cost:8,  lim:20, need:['hill', 'market'], say:'It joins the hills with the shops.'}
};
/* empty lots. rd: the roads that touch it, and the spot where you stand to use it */
var LOTS = {
  A:{x:2545, y:885,  w:370, h:222, big:1, rd:{market:[2730, 800], coast:[2730, 1200], a24:[2460, 1000], a30:[3000, 1000]}},
  B:{x:3085, y:885,  w:390, h:222, big:1, rd:{market:[3280, 800], coast:[3280, 1200], a30:[3000, 1000], a35:[3560, 1000]}},
  C:{x:2545, y:500,  w:370, h:215, big:1, rd:{market:[2730, 800], north:[2460, 610]}},
  D:{x:3085, y:500,  w:390, h:215, big:1, rd:{market:[3280, 800]}},
  E:{x:1300, y:325,  w:270, h:135, rd:{hill:[1435, 240]}},
  F:{x:1670, y:325,  w:270, h:135, rd:{hill:[1805, 240]}},
  G:{x:2070, y:325,  w:290, h:135, rd:{hill:[2215, 240], north:[2460, 390]}},
  H:{x:1300, y:22,   w:300, h:133, rd:{hill:[1450, 240]}},
  I:{x:1760, y:22,   w:300, h:133, rd:{hill:[1910, 240]}}
};
/* what can go on a lot. trips: how many cars it brings. likes: the road it wants */
var KINDS = {
  stadium:{ic:'🏟️', n:'Stadium',      cost:40, big:1, trips:5, likes:4, why:'Many cars come at the same time, so a stadium needs a wide road with 4 lanes.', visit:'The crowd cheers for you! Go outside and kick the ball into the goal.'},
  zoo:    {ic:'🦁', n:'Zoo',          cost:35, big:1, trips:4, likes:4, why:'Families come from everywhere. Animals need lots of space, so it takes a big lot.', visit:'The lion yawned, and the giraffe said hello with her long tongue!'},
  hospital:{ic:'🏥', n:'Hospital',    cost:30, big:0, trips:3, likes:4, why:'Ambulances must get there fast. A wide road lets other cars move over.', visit:'The doctors are kind here. Everybody gets a sticker.'},
  fire:   {ic:'🚒', n:'Fire station', cost:20, big:0, trips:1, likes:0, why:'Firefighters should be close to the houses, so they can come quickly.', visit:'You slid down the pole! Wheee!'},
  library:{ic:'📚', n:'Library',      cost:18, big:0, trips:1, likes:2, why:'Reading needs quiet, so a calm 2-lane street is best.', visit:'Shhh! You found a book about whales.'},
  homes:  {ic:'🏘️', n:'New homes',    cost:16, big:0, trips:1, likes:2, why:'Families like slow, quiet streets with 2 lanes. It is safer for children.', visit:'Your new neighbors wave from the window. They baked bread for you!'},
  pool:   {ic:'🏊', n:'Swimming pool',cost:22, big:0, trips:2, likes:0, why:'A good place to swim near homes, so children can walk there.', visit:'Splash! You swam all the way across.'},
  pets:   {ic:'🐾', n:'Pet shop',     cost:12, big:0, trips:1, likes:0, why:'Families come here to find a new friend. Pets like a place near homes and a park.', visit:'So many pets!'},
  bakery: {ic:'🍞', n:'Bakery',       cost:14, big:0, trips:1, likes:0, why:'People buy bread every day, so it should be easy to walk to.', visit:'Warm bread! It smells so good in here.'},
  garden: {ic:'🌻', n:'Garden park',  cost:8,  big:0, trips:0, likes:2, why:'Trees keep the air clean and cool. Every town needs green places.', visit:'You watered the sunflowers. They are taller than you!'}
};

function lf(){ var T = town(); T.life = T.life || {}; return T.life; }
function city(){ var L = lf(); if(!L.city) L.city = {br:30, good:0, roads:{}, lots:{}}; return L.city; }
function keep(){ try{ persist(); }catch(e){} }
function each(o, f){ Object.keys(o).forEach(function(k){ f(o[k], k); }); }

/* ---------------- one city for the whole family ----------------
   Each road and lot is an entry in C.e: [what is there, when, who built it]. The newest entry wins, so
   iPads can build apart and agree later. C.roads and C.lots are made from the entries. Every player on
   this iPad shares them (localStorage), and linked iPads send them to each other (see index.html).
   Bricks stay with the girl who earned them. A visiting friend keeps a city of her own. */
var FAM = ['diver1', 'diver2', 'papa', 'mama'], STORE = 'btplay.city';
function own(o, k){ return Object.prototype.hasOwnProperty.call(o, k); }
function family(id){ return FAM.indexOf(id) >= 0; }
function okEntry(key, v){
  if(!Array.isArray(v) || typeof v[1] !== 'number' || !isFinite(v[1]) || v[1] < 1 || !family(v[2])) return false; var id = key.slice(2);
  return key.slice(0, 2) === 'r:' ? own(NEW_ROADS, id) && typeof v[0] === 'number' && own(SPEC, v[0]) : key.slice(0, 2) === 'l:' && own(LOTS, id) && (v[0] === 0 || own(KINDS, v[0]));
}
function entries(){ var C = city(); if(!C.e){ C.e = {}; each(C.roads, function(k, id){ C.e['r:' + id] = [k, 1, P]; }); each(C.lots, function(k, id){ C.e['l:' + id] = [k, 1, P]; }); } return C.e; }
function apply(){ var C = city(); C.roads = {}; C.lots = {}; each(C.e, function(v, key){ if(v[0]) C[key.charAt(0) === 'r' ? 'roads' : 'lots'][key.slice(2)] = v[0]; }); }
function put(key, v){ var e = entries(), one = {}; e[key] = one[key] = [v, Math.max(Date.now(), (e[key] ? e[key][1] : 0) + 1), P]; apply(); if(family(P)){ stash(); try{ netBroadcast({k:'city', e:one}); }catch(x){} } }
function stash(){ try{ localStorage.setItem(STORE, JSON.stringify(city().e)); }catch(x){} }
/* take in somebody else's entries. If two people built on the same spot, the one who loses it gets the bricks back */
function merge(inc){
  var e = entries(), news = [], C = city(), back = 0;
  if(inc && typeof inc === 'object') each(inc, function(v, key){ var o = e[key], id = key.slice(2); if(!okEntry(key, v)) return;
    if(o && !(v[1] > o[1] || (v[1] === o[1] && v[0] + '|' + v[2] > o[0] + '|' + o[2]))) return;
    if(o && o[0] && o[2] === P && v[2] !== P){ if(key.charAt(0) === 'l') back += KINDS[o[0]].cost; else if(o[1] === 1 && v[1] === 1) back += cost(id, o[0]); }
    e[key] = [v[0], v[1], v[2]]; if(!o || o[0] !== v[0]) news.push({key:key, id:id, v:v[0], by:v[2]}); });
  C.br += back; if(back) toast('+' + back + ' 🧱 back. Two people built on the same spot!'); return news;
}
function load(){ entries(); if(family(P)){ var s = null; try{ s = JSON.parse(localStorage.getItem(STORE) || 'null'); }catch(x){} merge(s); stash(); } apply(); rebuild(); }
function send(){ try{ if(save && family(P)){ if(!dv2) load(); netBroadcast({k:'city', e:entries()}); } }catch(x){ console.error('city', x); } }
function got(role, inc){
  if(!save || !family(P) || !family(role)) return; var news = merge(inc); apply(); stash(); keep(); if(!news.length) return;
  if(typeof scene === 'undefined' || scene !== 'drive' || !dv2) return; changed(); var n = news.filter(function(x){ return x.v; }), x = n[0]; clear();
  if(n.length === 1){ var nm = window.Tags ? Tags.who(x.by) : diverName(playerDef(x.by)); if(x.key.charAt(0) === 'l'){ grow = {id:x.id, t:0}; toast(KINDS[x.v].ic + ' ' + nm + ' built a ' + KINDS[x.v].n.toLowerCase() + '!'); } else toast('🛣️ ' + nm + ' built ' + NEW_ROADS[x.id].name + '!'); Audio_.great(); }
  else if(n.length) toast('🏙️ Your cities are one city now!');
}
/* never leave a car or a person inside a building that just went up */
function clear(){ [dv2, dv2 && dv2.foot && dv2.foot.car].forEach(function(o){ if(o) each(city().lots, function(k, id){ var l = LOTS[id], s; if(o.x > l.x - 14 && o.x < l.x + l.w + 14 && o.y > l.y - 14 && o.y < l.y + l.h + 14 && (s = stop(id))){ o.x = s[0]; o.y = s[1]; if(o === dv2){ o.v = 0; o.auto = null; o.goal = null; } } }); }); }
function by(id){ var v = entries()['l:' + id]; return v && v[0] ? v[2] : ''; }
function stop(id){ var r = mainRoad(id); return r ? LOTS[id].rd[r.id] : null; }

/* put the saved roads on the map */
var rev = 0;
function rebuild(){
  var C = city(); ROADS.length = 0; BASE.forEach(function(r){ ROADS.push(r); });
  MAIN.y1 = 70;
  each(NEW_ROADS, function(d, id){ var k = C.roads[id]; if(!k) return; var r = setKind({x1:d.x1, y1:d.y1, x2:d.x2, y2:d.y2, name:d.name, id:id, lim:d.lim}, k); if(k === 2 && id !== 'market') r.line = 'dash'; ROADS.push(r); });
  TOWN.w = 3700; jams(); cross = null; trees_ = null; solids_ = null; marks_ = null; rev++;
}
/* a lot sends its cars to the widest road beside it. Too many for that road, and it jams */
function lotRoads(id){ var L = LOTS[id]; return ROADS.filter(function(r){ return r.id && L.rd[r.id]; }); }
function mainRoad(id){ return lotRoads(id).sort(function(a, b){ return b.k - a.k; })[0]; }
function jams(){
  ROADS.forEach(function(r){ r.trips = 0; });
  each(city().lots, function(k, id){ var r = mainRoad(id); if(r) r.trips += KINDS[k].trips; });
  ROADS.forEach(function(r){ r.jam = r.trips > (r.k === 2 ? 4 : 11); });
}

/* ---------------- where am I on the road? ---------------- */
function roadAt(x, y, pad){
  var b = null, bd = 1e9, i, r, d, u; for(i=0; i<ROADS.length; i++){ r = ROADS[i]; d = r.hor ? Math.abs(y - r.y1) : Math.abs(x - r.x1); u = r.hor ? x : y;
    if(d > r.half + (pad || 0) || u < (r.hor ? r.x1 : r.y1) - 40 || u > (r.hor ? r.x2 : r.y2) + 40) continue; if(d - r.half < bd){ bd = d - r.half; b = r; } }
  return b;
}
/* like the old nearRoad, where 40 is always the edge of the pavement, however wide the road is */
window.nearRoad = function(x, y){
  var best = 1e9, i, r, px, py; for(i=0; i<ROADS.length; i++){ r = ROADS[i]; px = clamp(x, r.x1, r.x2); py = clamp(y, r.y1, r.y2); best = Math.min(best, Math.hypot(x - px, y - py) - (r.half - 40)); }
  if(x > LOT.x1 && x < LOT.x2 && y > LOT.y1 && y < LOT.y2) best = 0;
  if(x > GAS_PAD.x1 && x < GAS_PAD.x2 && y > GAS_PAD.y1 && y < GAS_PAD.y2) best = 0; if(best && window.Park && Park.on(x, y)) best = 0; return Math.max(0, best);
};
/* lane i (0 is beside the middle) as a distance right of the center line */
function lane(r, i){ return r.m/2 + r.w*(Math.min(i, r.n - 1) + .5); }

/* ============================ SIGNALS ============================ */
var cross = null;
function crossings(){
  if(cross) return cross; cross = [];
  var R = ROADS.filter(function(r){ return !r.stub; });
  R.forEach(function(a){ if(!a.hor) return; R.forEach(function(b){ if(b.hor || b.x1 < a.x1 || b.x1 > a.x2 || a.y1 < b.y1 || a.y1 > b.y2) return;
    var x = b.x1, y = a.y1, c = null, i; for(i=0; i<cross.length; i++) if(cross[i].x === x && cross[i].y === y) c = cross[i];
    if(!c){ c = {x:x, y:y, h:a, v:b, arm:{}}; cross.push(c); }
    if(a.half > c.h.half) c.h = a; if(b.half > c.v.half) c.v = b;
    if(a.x1 < x) c.arm.w = a; if(a.x2 > x) c.arm.e = a; if(b.y1 < y) c.arm.n = b; if(b.y2 > y) c.arm.s = b; }); });
  cross.forEach(function(c, i){ var A = c.arm, n = Object.keys(A).length, big = c.h.k > 2 || c.v.k > 2; c.off = (i*7) % 24;
    c.light = n > 2 && big && c.h.name !== 'Maple Lane';
    c.sh = !c.light && n > 2 && !(A.w && A.e && !(A.n && A.s)); c.sv = !c.light && n > 2 && !(A.n && A.s && !(A.w && A.e)); });
  return cross;
}
/* g, y or r for cars going across ('h') or up and down ('v') */
function light(c, ax){ var t = (clock + c.off) % 24; if(ax === 'v') t = (t + 12) % 24; return t < 8.6 ? 'g' : t < 11 ? 'y' : 'r'; }
function untilGreen(c, ax){ var t = (clock + c.off) % 24; if(ax === 'v') t = (t + 12) % 24; return t < 8.6 ? 0 : 24 - t; }
function left(c, ax){ var t = (clock + c.off) % 24; if(ax === 'v') t = (t + 12) % 24; return 8.6 - t; }
/* may somebody walk across road r here? Cars on it must have a red light, with time enough to get over */
function walkOk(c, r){ if(!c.light) return true; return light(c, r.hor ? 'h' : 'v') === 'r' && left(c, r.hor ? 'v' : 'h') > 3; }
/* the next crossing in front: how far to its white line, and what it tells you */
function next(x, y, dx, dy, max){
  var h = Math.abs(dx) > Math.abs(dy), sx = h ? (dx > 0 ? 1 : -1) : 0, sy = h ? 0 : (dy > 0 ? 1 : -1), b = null, L = crossings(), i, c, d, side, me, ot;
  for(i=0; i<L.length; i++){ c = L[i]; me = h ? c.h : c.v; ot = h ? c.v : c.h; side = h ? y - c.y : x - c.x; if(Math.abs(side) > me.half) continue;
    if(!c.arm[h ? (sx > 0 ? 'w' : 'e') : (sy > 0 ? 'n' : 's')]) continue;                     // no road on this side
    d = (c.x - x)*sx + (c.y - y)*sy - ot.half - 34; if(d < -60 || d > max || (b && d > b.d)) continue;
    b = {c:c, d:d, ax:h ? 'h' : 'v', st:c.light ? light(c, h ? 'h' : 'v') : (h ? c.sh : c.sv) ? 'stop' : ''}; }
  return b;
}
/* is this spot on a crosswalk, and which road does it cross? */
function onPave(x, y){ var r = roadAt(x, y, -2); return r && !r.stub ? r : null; }
function crossNear(x, y, m){ var L = crossings(), i, b = null, bd = m || 170, d; for(i=0; i<L.length; i++){ d = Math.hypot(L[i].x - x, L[i].y - y); if(d < bd){ bd = d; b = L[i]; } } return b; }

/* ---------------- the paint on the road: flat rectangles, [x, y, w, h, color] ---------------- */
var marks_ = null;
/* the houses in town without a road of their own to the garage get a driveway */
function HOMES(){ var o = [], R = ROADS.filter(function(r){ return r.name === 'Maple Lane'; })[0], h = R ? R.half : 40; TOWN_HOUSES.forEach(function(q){ if(q.ours || q.kid) return; var up = q.y < 440, x = q.x + q.w - 40, a = up ? q.y + q.h : 440 + h, b = up ? 440 - h : q.y; o.push([x - 2, a, 34, b - a, '#9a958a'], [x, a, 30, b - a, '#c9c3b6']); for(var y=a + 20; y<b; y+=24) o.push([x, y, 30, 1, '#a9a396']); }); return o; }
function marks(){
  if(marks_) return marks_; arrows_ = []; var M = (window.Park ? Park.marks() : []).concat(HOMES()), Y = '#ffcf33', W = '#f4f6f8', X = crossings();
  function rect(r, u, s, len, wid, c){ if(r.hor) M.push([u, r.y1 + s - wid/2, len, wid, c]); else M.push([r.x1 + s - wid/2, u, wid, len, c]); }
  ROADS.forEach(function(r){
    if(r.stub) return;
    // the pieces of road between crossings
    var a = r.hor ? r.x1 : r.y1, b = r.hor ? r.x2 : r.y2, cut = X.filter(function(c){ return r.hor ? c.y === r.y1 && c.x >= a && c.x <= b : c.x === r.x1 && c.y >= a && c.y <= b; }).map(function(c){ var o = r.hor ? c.v : c.h; return {u:r.hor ? c.x : c.y, h:o.half, c:c}; }).sort(function(p, q){ return p.u - q.u; });
    var segs = [], u = a; cut.forEach(function(k){ if(k.u - k.h - 30 > u) segs.push([u, k.u - k.h - 30, k]); u = k.u + k.h + 30; }); if(b > u) segs.push([u, b, null]);
    segs.forEach(function(s){ var s0 = s[0], L = s[1] - s[0], q, d;
      if(r.k === 5){ [-1, 1].forEach(function(q){ rect(r, s0, q*(r.m/2 + 1), L, 2.4, Y); for(d=0; d<L - 20; d+=44) rect(r, s0 + d, q*(r.m/2 - 5), 22, 2.4, Y); }); }
      else if(r.line === 'dash') for(d=6; d<L - 20; d+=44) rect(r, s0 + d, 0, 24, 3, Y);
      else { rect(r, s0, -3, L, 2.4, Y); rect(r, s0, 3, L, 2.4, Y); }
      if(r.n > 1) [-1, 1].forEach(function(q){ for(d=6; d<L - 20; d+=48) rect(r, s0 + d, q*(r.m/2 + r.w), 24, 2.6, W); });
      [-1, 1].forEach(function(q){ rect(r, s0, q*(r.half - r.b/2 - .5), L, r.b - 1, '#5b9a72'); rect(r, s0, q*(r.half - r.b), L, 2.4, W); if(r.k > 2 || r.line !== 'dash') for(d=0; d<L - 4; d+=11) rect(r, s0 + d, q*(r.half - 2), 5, 4, '#4d545b'); });   // the green bike lane with its white line, and a rumble strip outside it
    });
    // crosswalks and stop lines
    cut.forEach(function(k){ [-1, 1].forEach(function(side){ var A = k.c.arm, has = r.hor ? (side < 0 ? A.w : A.e) : (side < 0 ? A.n : A.s); if(has !== r) return;
      var c0 = k.u + side*(k.h + 14), st; if(Object.keys(A).length > 2) for(st=-r.half + 5; st<r.half - 6; st+=13) rect(r, c0 - 9, st + 3.5, 18, 7, W);
      var must = k.c.light || (r.hor ? k.c.sh : k.c.sv); if(must) rect(r, k.u + side*(k.h + 31) - 2.5, (r.half + r.m/2)/2*(r.hor ? -side : side), 5, r.half - r.m/2 - 6, W);
      if(r.n > 1 && Object.keys(A).length > 2) arrows(r, k, side, A); }); });
  });
  // the school crossing
  (function(){ var r = byName('Market Street'), st; for(st=-r.half + 5; st<r.half - 6; st+=13) rect(r, SCHOOL_X - 10, st + 3.5, 20, 7, '#ffe14d'); })();
  return marks_ = M;
}
/* which way each lane may go: painted arrows, for wide roads */
var arrows_ = [];
function arrows(r, k, side, A){
  // driving toward the crossing on this arm means heading -side
  var h = -side, L = r.hor ? (h > 0 ? A.n : A.s) : (h > 0 ? A.e : A.w), R = r.hor ? (h > 0 ? A.s : A.n) : (h > 0 ? A.w : A.e), F = r.hor ? (h > 0 ? A.e : A.w) : (h > 0 ? A.s : A.n);
  function put(s, t){ var u = k.u + side*(k.h + 78), v = s*(r.hor ? h : -h); arrows_.push(r.hor ? [u, r.y1 + v, h > 0 ? 0 : Math.PI, t] : [r.x1 + v, u, h > 0 ? Math.PI/2 : -Math.PI/2, t]); }
  if(r.m && L) put(0, 'l');
  put(lane(r, 0), (L && !r.m ? 'l' : '') + (F ? 'f' : '') || (L ? 'l' : 'r')); put(lane(r, 1), (F ? 'f' : '') + (R ? 'r' : '') || 'l');
}
function getArrows(){ marks(); return arrows_; }

/* ============================ DRIVING ============================ */
var LEVEL = [[0, 'Learner', '🔰'], [8, 'Driver', '🚗'], [25, 'Safe driver', '🏅'], [60, 'Road star', '🌟']];
function level(){ var g = city().good, b = 0, i; for(i=0; i<LEVEL.length; i++) if(g >= LEVEL[i][0]) b = i; return b; }
var stat = {red:0, stop:0, walk:0, lane:0, sig:0, miss:0};      // this drive, for the driving school
function good(n, txt){
  if(window.Cop) Cop.clean(txt); var C = city(), was = level(); C.br += n; C.good++; streak++; if(window.Life && Life.pop) Life.pop('+' + n + ' 🧱 ' + txt, '#b8ffcf'); Audio_.good();
  if(level() > was){ var L = LEVEL[level()]; C.br += 10; setTimeout(function(){ toast(L[2] + ' You are a ' + L[1] + ' now! +10 🧱'); Audio_.great(); }, 900); if(window.Life && Life.remember) Life.remember('drive' + level(), L[2], 'My driving license says ' + L[1]); }
  keep();
}
var streak = 0, tipT = {};
function tip(id, txt, gap){ if(clock < (tipT[id] || 0)) return; tipT[id] = clock + (gap || 7); toast(txt); if(save.mode === 'easy') sayEn(txt); }
function miss(id, txt){ if(window.Cop) Cop.saw(id); streak = 0; stat.miss++; Audio_.tone(1900, .12, 'square', .05); Audio_.tone(1900, .3, 'square', .05, .17); tipT[id] = 0; tip(id, txt, 3); }
function kph(D){ return Math.abs(D.v)/10; }
function heading(D){ var h = Math.abs(Math.cos(D.a)) > Math.abs(Math.sin(D.a)); return h ? [Math.cos(D.a) > 0 ? 1 : -1, 0] : [0, Math.sin(D.a) > 0 ? 1 : -1]; }

/* called while you drive yourself: watches the lane, lights, signs, people and speed */
function grade(D, dt){
  var r = roadAt(D.x, D.y, 12), d = heading(D), off = Math.abs(wrapA(D.a - Math.atan2(d[1], d[0]))), v = Math.abs(D.v), inX = crossNear(D.x, D.y, 400), G = D.g = D.g || {min:999};
  var inside = inX && Math.abs(D.x - inX.x) < inX.v.half + 34 && Math.abs(D.y - inX.y) < inX.h.half + 34;
  var along = r && !r.stub && off < .6 && (r.hor === (d[0] !== 0)), rum = 0; D.road = r && !r.stub ? r : null;
  // the lane
  if(along && !inside && v > 40 && D.v > 0){
    var s = r.hor ? (D.y - r.y1)*d[0] : -(D.x - r.x1)*d[1], nx = next(D.x, D.y, d[0], d[1], 300);
    if(s < -8){ rum = 1; tip('side', 'Drive on the right side of the yellow line ➡️'); }
    else if(r.m ? (s < r.m/2 - 1 && !nx) : s < 4){ rum = .6; tip('mid', r.m ? 'The middle lane is only for turning left' : 'Rumble! You are touching the yellow line'); }
    else if(s > r.half - r.b + 5 && s <= r.half - 5){ if(!nx || nx.d > 120 || nx.d < -30) tip('bikes', '🚲 The green lane is for bicycles. Come back a little ⬅️', 12); }
    else if(s > r.half - 5){ rum = 1; tip('edge', 'Rumble! Come back into your lane ⬅️'); }
    if(rum){ G.ok = 0; streak = 0; } else { G.ok = (G.ok || 0) + dt; stat.lane += dt; if(G.ok > 9){ G.ok = 0; good(1, 'Nice lane!'); } }
  }
  D.rum = rum; if(rum){ G.rt = (G.rt || 0) - dt; if(G.rt <= 0){ G.rt = .085; Audio_.tone(62, .07, 'square', .09); Audio_.tone(93, .06, 'sawtooth', .04); } }
  // lights and stop signs: judged once you are past the white line and the crosswalk
  var n = next(D.x, D.y, d[0], d[1], 200);
  if(n && off < .7 && n.d > -36){ if(G.c !== n.c){ G.c = n.c; G.min = 999; G.red = 0; G.sig = ''; G.in = d; G.past = 0; G.at = ''; }
    if(n.d <= 0 && !G.at) G.at = n.st;      // what the light said at the white line is what counts
    if(n.d < 75){ G.min = Math.min(G.min, v); if(n.st === 'r' && v < 12) G.red = 1; if(D.blink) G.sig = D.blink; }
    if(window.Cop); else if(n.d < 150 && n.st === 'r' && v > 120) tip('red', '🔴 Red light! Slow down and stop', 9); else if(n.d < 150 && n.st === 'stop' && v > 110) tip('ss', '🛑 A stop sign! Get ready to stop', 9); }
  else if(G.c && !G.past && inside && n && n.d <= -36){ G.past = 1;
    if(n.st === 'r' && D.v > 0 && (G.at === 'y' || G.at === 'g')) tip('yel', '💛 Yellow means get ready to stop', 20); else if(n.st === 'r' && D.v > 0 && G.red && G.sig === 'r') tip('ror', '➡️ You stopped, looked and turned right. Careful!', 20); else if(n.st === 'r' && D.v > 0) miss('ran', '🔴 Oops! Red means stop'); else if(n.st === 'stop'){ if(G.min < 16){ stat.stop++; good(2, 'Good stop!'); } else miss('ranS', '🛑 Oops! Stop all the way at a stop sign'); }
    else if(G.red){ stat.red++; good(2, 'You waited for green!'); } else if(n.st === 'g') good(1, 'Green means go!'); else if(n.st === 'y') tip('yel', '💛 Yellow means get ready to stop', 20); }
  // did you signal your turn?
  if(G.c && G.past && !inside && Math.hypot(D.x - G.c.x, D.y - G.c.y) < 420){ var turn = G['in'][0]*d[1] - G['in'][1]*d[0], want = turn > 0 ? 'r' : turn < 0 ? 'l' : '';
    if(want && G.sig === want){ stat.sig++; good(1, 'Nice turn signal!'); } else if(want && save.mode !== 'easy') tip('sig', want === 'r' ? 'Next time tap ▶ before you turn right' : 'Next time tap ◀ before you turn left', 45);
    if(want) D.blink = ''; G.c = null; }
  if(G.c && Math.hypot(D.x - G.c.x, D.y - G.c.y) > 430) G.c = null;
  // people
  var ped = window.Life && Life.pedAhead ? Life.pedAhead(D.x, D.y, D.a, 130, 30) : null;
  if(ped){ if(v < 16) G.yield = (G.yield || 0) + dt; else if(v > 90) tip('ped', '🚶 Somebody is crossing. Let them go first', 8); }
  else if(G['yield'] > .5){ G['yield'] = 0; stat.walk++; good(2, 'You let them cross!'); } else G['yield'] = 0;
  // speed
  if(window.Cop) Cop.speed(D, dt); if(D.road && kph(D) > D.road.lim*1.12){ G.fast = (G.fast || 0) + dt; if(G.fast > 1.1){ G.fast = 0; G.ok = 0; streak = 0; tip('fast', 'Slow down! The sign says ' + D.road.lim, 9); } } else G.fast = 0;
}
function bumped(){ if(dv2 && (dv2.auto || dv2.slide)) return; miss('bump', '🚶 Always stop for people'); }        // not her fault when the car drives itself

/* steering in the 3D views: up is gas, down is brake, left and right turn the wheel */
function steer(D, v, dt, maxV){
  var gas = -v.y, side = v.x, tgt, rate, d; if(gas > -.25 && Math.abs(side) > .4) gas = Math.max(gas, .32);
  D.steer = lerp(D.steer || 0, side, Math.min(1, dt*10));
  if(gas > .12){ tgt = gas*maxV*(1 - (maxV > 350 && save.mode !== 'easy' ? .12 : .42)*clamp((Math.abs(side) - .45)/.5, 0, 1)); /* slower around a corner, by itself */ rate = D.v < 0 ? 5 : D.help && D.v > tgt*1.06 ? 4.5 : 1.5; D.brake = rate === 4.5 ? 1 : 0; } else if(gas < -.15){ if(D.v > 6){ tgt = 0; rate = 5; D.brake = 1; } else { tgt = -75; rate = 1.6; D.brake = 0; } } else { tgt = 0; rate = 1.7; D.brake = D.v > 30 ? 1 : 0; }
  D.v = lerp(D.v, tgt, Math.min(1, dt*rate)); if(!gas && Math.abs(D.v) < 3) D.v = 0;
  D.a += Math.sign(D.steer)*Math.pow(Math.abs(D.steer), 1.4)*dt*(3.5 - Math.min(1.6, Math.abs(D.v)/210))*clamp(D.v/50, -1, 1)*Math.min(1, 420/Math.max(1, Math.abs(D.v)));      // a small turning circle: she stays in her lane around a corner
  // a little help: with the wheel nearly straight the car lines itself up with the road, and for the littlest driver it finds the lane too
  // and finds the middle of the lane. Turning the wheel far always wins
  if(Math.abs(side) < .62 && D.v > 25){ var r = roadAt(D.x, D.y, 16); d = heading(D); if(r && !r.stub && r.hor === (d[0] !== 0)){ var da = wrapA(Math.atan2(d[1], d[0]) - D.a), easy = save.mode === 'easy', s = r.hor ? (D.y - r.y1)*d[0] : -(D.x - r.x1)*d[1];
    if(Math.abs(side) < .28){
      if(easy || s > (r.m ? r.m/2 - 5 : -6)){ var w = r.n > 1 && s > r.m/2 + r.w ? 1 : 0; da += clamp((lane(r, w) - s)*(easy ? .014 : .011), -.32, .32); }
      if(Math.abs(da) < .8) D.a += da*Math.min(1, dt*(easy ? 3.8 : 3)); }
    else if(da < 0 && da > -.6 && s > r.half - r.b - 4){ var c = crossNear(D.x, D.y, 400);      // drifting over the bike lane with a light touch: hold her on the road, except where she may want to turn
      if(!c || Math.max(Math.abs(D.x - c.x) - c.v.half, Math.abs(D.y - c.y) - c.h.half) > 80) D.a += da*Math.min(1, dt*6); } } }
}

/* the way there, in the right lane (or on the sidewalk when walking) */
function lanePath(P, foot){
  if(!P || P.length < 2) return P; var out = [], i, off = [], n = P.length;
  function legRoad(a, b){ var h = Math.abs(a[1] - b[1]) < 1, v = Math.abs(a[0] - b[0]) < 1, i, r; if(h === v) return null; for(i=0; i<ROADS.length; i++){ r = ROADS[i]; if(r.hor === h && (h ? Math.abs(r.y1 - a[1]) < 1 && Math.min(a[0], b[0]) >= r.x1 - 2 && Math.max(a[0], b[0]) <= r.x2 + 2 : Math.abs(r.x1 - a[0]) < 1 && Math.min(a[1], b[1]) >= r.y1 - 2 && Math.max(a[1], b[1]) <= r.y2 + 2)) return r; }
    for(i=0; i<ROADS.length; i++){ r = ROADS[i]; if(!r.stub && r.hor === h && Math.abs((h ? r.y1 - a[1] : r.x1 - a[0])) < 1) return r; } return null; }
  for(i=0; i + 1<n; i++){ var a = P[i], b = P[i+1], r = legRoad(a, b), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = [(b[0] - a[0])/L, (b[1] - a[1])/L], o = 0;
    if(r && !r.stub){ var c = P[i+2], t = 0; if(c) t = d[0]*(c[1] - b[1]) - d[1]*(c[0] - b[0]); o = foot === 2 ? r.half - r.b/2 : foot ? r.half + 10 : lane(r, t < -1 ? 0 : 1); }
    off.push([-d[1]*o, d[0]*o]); }
  out.push([P[0][0] + off[0][0], P[0][1] + off[0][1]]);
  for(i=1; i<n - 1; i++) out.push([P[i][0] + off[i-1][0] + off[i][0], P[i][1] + off[i-1][1] + off[i][1]]);
  out.push([P[n-1][0] + off[n-2][0], P[n-1][1] + off[n-2][1]]);
  return out;
}
/* when the car drives itself it shows how it is done: right lane, speed limit, red lights, people */
function autoMax(D, maxV){
  var r = roadAt(D.x, D.y, 10), d = heading(D), n = next(D.x, D.y, d[0], d[1], 170), v = r && r.lim ? Math.min(maxV, r.lim*9.6) : maxV; D.road = r && !r.stub ? r : null; D.rum = 0; D.brake = 0;
  if(n){ if(n.st === 'stop' && D.did !== n.c){ v = Math.min(v, Math.max(0, n.d - 28)*1.9 + 6); if(n.d < 34){ D.wt = (D.wt || 0) + .016; v = 0; if(D.wt > .7){ D.did = n.c; D.wt = 0; } } }
    if((n.st === 'r' || (n.st === 'y' && n.d > 70)) && n.d > 6) v = Math.min(v, Math.max(0, n.d - 28)*1.9); } else D.did = null;
  if(window.Life && Life.pedAhead){ var p = Life.pedAhead(D.x, D.y, D.a, 95, 24); if(p) v = 0; var c = Life.carAhead(D.x, D.y, D.a, 95); if(c !== null) v = Math.min(v, Math.max(0, c - 52)*2); }
  if(v < 4){ D.stuck = (D.stuck || 0) + .016; if(D.stuck > 16) v = 60; } else if(Math.abs(D.v) > 30) D.stuck = 0;
  if(v < Math.abs(D.v) - 20) D.brake = 1; return v;
}

/* ============================ THE PLANNER ============================ */
var PLANNER = {name:'Ms. Nadia', skin:'#c68a5e', hair:'#1a1a22', style:'bob', shirt:'#2f8f8a', glasses:1};
function reachable(id){ var d = NEW_ROADS[id], C = city(); return !d.need || d.need.some(function(n){ return C.roads[n]; }); }
function open(id){ return lotRoads(id).length > 0; }
function has(k){ var n = 0; each(city().lots, function(v){ if(v === k) n++; }); return n; }
function advice(){
  var C = city(), jam = ROADS.filter(function(r){ return r.jam; })[0], nR = Object.keys(C.roads).length, nL = Object.keys(C.lots).length, free = Object.keys(LOTS).filter(function(id){ return open(id) && !C.lots[id]; });
  if(jam) return {t:'Oh no, a traffic jam on ' + jam.name + '! ' + (jam.k === 2 ? 'It has only 2 lanes. If we make it 4 lanes, twice as many cars can go.' : 'Even 4 lanes are full. Try moving one busy building to another road.'), road:jam.id};
  if(!nR) return {t:'I am Ms. Nadia, the city planner. First we need a road, so people can get there. Let us make Market Street longer, past the park!', road:'market'};
  if(!nL) return {t:'You have a road! Now pick an empty lot and build something. How about a pet shop?', lot:free[0], kind:'pets'};
  if(!has('pets') && free.length) return {t:'The children keep asking me for a pet shop! It costs ' + KINDS.pets.cost + ' bricks. Shall we build one?', lot:free[0], kind:'pets'};
  if(!C.roads.coast && !C.roads.a24) return {t:'All the cars use one road. A good city has more than one way to go. Let us build another road!', road:'coast'};
  if(C.roads.coast && C.roads.market && !C.roads.a24) return {t:'We have two long roads. A short road between them makes a loop, so nobody has to turn around.', road:'a24'};
  if(!has('homes') && free.length) return {t:'People work and play here now. They need homes too! Choose a quiet street.', lot:free[0]};
  if(has('homes') && !has('fire') && free.length) return {t:'There are more houses now. A fire station close by keeps them safe.', lot:free[0]};
  if(!has('garden') && nL > 2 && free.length) return {t:'So many buildings! Let us keep a green place with trees, too.', lot:free[0]};
  if(!C.roads.hill) return {t:'The hills north of town are quiet. That would be a good place for homes and a library.', road:'hill'};
  if(free.length) return {t:'You have ' + free.length + ' empty ' + (free.length === 1 ? 'lot' : 'lots') + '. What will you build next?', lot:free[0]};
  var more = Object.keys(NEW_ROADS).filter(function(id){ return !C.roads[id] && reachable(id); })[0];
  if(more) return {t:'Every lot is full! A new road opens new places.', road:more};
  return {t:'What a beautiful city! You planned it so well. You can still change anything you like.'};
}
function el(t, c, txt){ var e = document.createElement(t); if(c) e.className = c; if(txt !== undefined) e.textContent = txt; return e; }
function tile(g, ic, t, s, fn, sel){ var c = el('div', 'tile' + (sel ? ' sel' : '')); c.appendChild(el('span', 'big', ic)); c.appendChild(document.createTextNode(t)); if(s) c.appendChild(el('span', 'cost', s)); c.onclick = fn; g.appendChild(c); return c; }
function bricks(b){ var p = el('p', 'stat', '🧱 ' + city().br + ' bricks     Safe driving earns more!'); p.style.cssText = 'font-size:18px;margin:4px 0 10px;white-space:pre-wrap'; b.appendChild(p); }
function afford(c){ if(city().br >= c) return true; placeSay('You need ' + c + ' bricks and you have ' + city().br + '. Drive safely to earn more! Stop at red lights and stay in your lane.'); Audio_.nope(); return false; }

function planner(){
  var A = advice();
  placeShow('🏗️ City planning', 'Build the city', PLANNER, A.t, function(b){
    bricks(b);
    var c = el('canvas'); c.width = 900; c.height = 400; c.style.cssText = 'width:100%;max-width:640px;border-radius:14px;display:block;cursor:pointer'; b.appendChild(c); map(c.getContext('2d'), A);
    b.appendChild(el('p', 'note', 'Tap a road or a lot on the map. Dashed gray lines are roads you can build. The gold one is Ms. Nadia’s idea.'));
    c.addEventListener('click', function(e){ var q = c.getBoundingClientRect(), x = X0 + (e.clientX - q.left)/q.width*900/K, y = Y0 + (e.clientY - q.top)/q.height*400/K, L = null, R = null, bd = 60;
      each(LOTS, function(l, id){ if(x > l.x - 10 && x < l.x + l.w + 10 && y > l.y - 10 && y < l.y + l.h + 10) L = id; });
      if(L) return lotPanel(L); each(NEW_ROADS, function(r, id){ var d = Math.hypot(x - clamp(x, r.x1, r.x2), y - clamp(y, r.y1, r.y2)); if(d < bd){ bd = d; R = id; } }); if(R) roadPanel(R); });
    if(A.road) plBtn(b, '🛣️ ' + (city().roads[A.road] ? 'Fix ' : 'Build ') + NEW_ROADS[A.road].name, function(){ roadPanel(A.road); });
    if(A.kind) plBtn(b, KINDS[A.kind].ic + ' Build the ' + KINDS[A.kind].n.toLowerCase(), function(){ if(afford(KINDS[A.kind].cost)) confirmBuild(A.lot, A.kind); });
    if(A.lot) plBtn(b, '🏗️ Build on this lot', function(){ lotPanel(A.lot); });
  });
}
var X0 = 1130, Y0 = -30, K = 900/2590;
function map(g, A){
  var C = city(), s = function(x){ return (x - X0)*K; }, q = function(y){ return (y - Y0)*K; };
  g.fillStyle = '#86c767'; g.fillRect(0, 0, 900, 400); g.fillStyle = '#ecd497'; g.fillRect(0, q(1100), 0, 0);
  g.lineCap = 'butt'; g.setLineDash([12, 9]);
  each(NEW_ROADS, function(r, id){ if(C.roads[id]) return; var ok = reachable(id), hot = A && A.road === id; g.strokeStyle = hot ? '#ffd23f' : ok ? 'rgba(70,80,88,.75)' : 'rgba(70,80,88,.28)'; g.lineWidth = hot ? 13 : 9; g.beginPath(); g.moveTo(s(r.x1), q(Math.min(r.y1, 1080))); g.lineTo(s(r.x2), q(Math.min(r.y2, 1080))); g.stroke(); });
  g.setLineDash([]);
  ROADS.forEach(function(r){ if(r.stub) return; g.strokeStyle = r.jam ? '#d9534f' : '#5d666d'; g.lineWidth = r.half*2*K; g.beginPath(); g.moveTo(s(r.x1), q(Math.min(r.y1, 1080))); g.lineTo(s(r.x2), q(Math.min(r.y2, 1080))); g.stroke(); g.strokeStyle = '#ffcf33'; g.lineWidth = 1.5; g.stroke(); });
  g.textAlign = 'center'; g.textBaseline = 'middle';
  if(window.Park) Park.all().forEach(function(l){ var b = l.box; if(b[1] > 1080) return; g.fillStyle = '#8b939a'; g.fillRect(s(b[0]), q(b[1]), (b[2] - b[0])*K, (b[3] - b[1])*K); g.fillStyle = '#fff'; g.font = '700 15px sans-serif'; g.fillText('P', s((b[0] + b[2])/2), q((b[1] + b[3])/2)); });
  PLACES.forEach(function(p){ if(p.y > 1100 || p.metro) return; g.fillStyle = p.roof; g.fillRect(s(p.x), q(p.y), p.w*K, p.h*K); g.font = '24px serif'; g.fillText(p.ic, s(p.x + p.w/2), q(p.y + p.h/2)); });
  each(LOTS, function(l, id){ var k = C.lots[id], ok = open(id), hot = A && A.lot === id; g.fillStyle = k ? '#dfe9d5' : ok ? '#f3e2b3' : 'rgba(255,255,255,.22)'; g.fillRect(s(l.x), q(l.y), l.w*K, l.h*K); g.strokeStyle = hot ? '#ffd23f' : ok ? '#8a6a3a' : 'rgba(255,255,255,.5)'; g.lineWidth = hot ? 5 : 2; g.strokeRect(s(l.x), q(l.y), l.w*K, l.h*K);
    g.fillStyle = '#12324a'; g.font = (k ? 34 : 24) + 'px serif'; g.fillText(k ? KINDS[k].ic : ok ? '🏗️' : '🌱', s(l.x + l.w/2), q(l.y + l.h/2)); });
  if(dv2){ g.font = '26px serif'; g.fillText('📍', clamp(s(dv2.x), 14, 886), clamp(q(dv2.y), 20, 385)); } g.textBaseline = 'alphabetic';
}
function roadPanel(id){
  var d = NEW_ROADS[id], C = city(), now_ = C.roads[id];
  if(!reachable(id)){ placeSay('Not yet! This road would not join any other road. First build a road next to it.'); Audio_.nope(); return; }
  var busy = 0; each(C.lots, function(k, l){ if(LOTS[l].rd[id]) busy += KINDS[k].trips; });
  placeShow('🛣️ ' + (now_ ? 'Change a road' : 'A new road'), d.name, PLANNER, now_ ? 'This road has ' + (now_ === 5 ? '4 lanes and a turn lane' : now_ + ' lanes') + '.' : d.say + (d.k ? ' It gets 4 lanes and a turn lane in the middle, like the rest of Coast Road.' : ' How many lanes should it have?'), function(b){
    bricks(b); var g = el('div', 'grid3'); b.appendChild(g);
    function opt(k, ic, t, s){ var c = now_ ? Math.max(0, cost(id, k) - cost(id, now_)) : cost(id, k); if(now_ === k) return tile(g, ic, t, 'You have this', function(){}, true); tile(g, ic, t, c + ' 🧱. ' + s, function(){ if(C.roads[id] !== now_) return roadPanel(id); if(!afford(c)) return; C.br -= c; put('r:' + id, k); changed(); keep(); placeLeave(); Audio_.great(); toast('🛣️ ' + d.name + (now_ ? ' has new lanes!' : ' is open!')); if(!now_ && Life.remember) Life.remember('road1', '🛣️', 'I built my first road'); if(jamOn(id) && k === 2) setTimeout(function(){ toast('Hmm, there are a lot of cars here…'); }, 2500); }); }
    if(d.k) opt(5, '🛣️', '4 lanes and a turn lane', 'Good for busy roads');
    else { opt(2, '🚗', '2 lanes', 'Quiet and slow. Good for homes'); opt(4, '🚗🚗', '4 lanes', 'Many cars can go. Good for a stadium'); }
    if(busy) b.appendChild(el('p', 'note', 'Buildings beside this road bring ' + busy + ' groups of cars. 2 lanes can take 4. 4 lanes can take 11.'));
    plBtn(b, '‹ Map', planner, 'ghost'); });
}
function cost(id, k){ var c = NEW_ROADS[id].cost; return k === 4 ? c + 7 : c; }
function jamOn(id){ return ROADS.some(function(r){ return r.id === id && r.jam; }); }
function changed(){ rebuild(); if(window.Life && Life.remap) Life.remap(); }
function lotPanel(id){
  var L = LOTS[id], C = city(), k = C.lots[id];
  if(!open(id)){ placeSay('This lot has no road yet. How would people get here? Build a road next to it first.'); Audio_.nope(); return; }
  if(k){ var q = KINDS[k]; return placeShow('🏙️ Your city', q.n, PLANNER, (by(id) === P ? 'You built this. ' : diverName(playerDef(by(id))) + ' built this. ') + q.why, function(b){ bricks(b); plBtn(b, '🚗 Go there', function(){ placeLeave(); goLot(id); });
    if(by(id) === P) plBtn(b, 'Take it down (+' + q.cost + ' 🧱)', function(){ if(by(id) !== P) return lotPanel(id); put('l:' + id, 0); C.br += q.cost; changed(); keep(); lotPanel(id); }, 'ghost'); plBtn(b, '‹ Map', planner, 'ghost'); }); }
  var r = mainRoad(id);
  placeShow('🏗️ An empty lot', 'What will you build here?', PLANNER, 'This lot is ' + (L.big ? 'big' : 'small') + ', and ' + r.name + ' has ' + (r.k === 2 ? '2 lanes, so it is a quiet road.' : '4 lanes, so many cars can come.'), function(b){
    bricks(b); var g = el('div', 'grid3'); b.appendChild(g);
    each(KINDS, function(q, kind){ if(q.big && !L.big) return; tile(g, q.ic, q.n, q.cost + ' 🧱' + (has(kind) ? ' · you have ' + has(kind) : ''), function(){ if(!afford(q.cost)) return; confirmBuild(id, kind); }); });
    if(!L.big) b.appendChild(el('p', 'note', 'A stadium and a zoo need a big lot, out past the park.')); plBtn(b, '‹ Map', planner, 'ghost'); });
}
function confirmBuild(id, kind){
  var q = KINDS[kind], r = mainRoad(id), full = r.trips + q.trips > (r.k === 2 ? 4 : 11), fits = !q.likes || (q.likes === 4 ? r.k > 2 : r.k === 2);
  placeShow('🏗️ Ms. Nadia says', q.n, PLANNER, q.why + (full ? ' Careful! ' + r.name + ' would be too full of cars. You could make it 4 lanes first.' : fits ? ' This is a great place for it!' : q.likes === 4 ? ' ' + r.name + ' has only 2 lanes, but it will work for now.' : ' ' + r.name + ' is a bit busy for it, but you can still do it.'), function(b){
    bricks(b); plBtn(b, '✅ Build it (' + q.cost + ' 🧱)', function(){ var C = city(); if(C.lots[id]) return lotPanel(id); if(!afford(q.cost)) return; C.br -= q.cost; put('l:' + id, kind); if(fits && !full) C.br += 3; changed(); grow = {id:id, t:0}; keep(); placeLeave(); Audio_.great(); toast(q.ic + ' ' + q.n + ' is going up!' + (fits && !full ? ' Smart planning: +3 🧱' : '')); if(Life.remember) Life.remember('build_' + kind, q.ic, 'I built a ' + q.n.toLowerCase() + ' in the city'); if(r.jam) setTimeout(function(){ toast('🚗🚗🚗 Uh-oh, a traffic jam on ' + r.name + '!'); }, 3000); });
    if(full && r.id && r.k === 2) plBtn(b, '🛣️ Make the road wider', function(){ roadPanel(r.id); }); plBtn(b, '‹ Pick something else', function(){ lotPanel(id); }, 'ghost'); });
}
var grow = null;
function goLot(id){ var r = mainRoad(id); if(r) driveTo(LOTS[id].rd[r.id][0], LOTS[id].rd[r.id][1], KINDS[city().lots[id]].ic + ' Driving there'); }
/* the lots beside her, the closest first. A road can have one on each side */
function lotsNear(D){ var o = []; each(LOTS, function(l, id){ if(!open(id)) return; var d = Math.hypot(D.x - clamp(D.x, l.x, l.x + l.w), D.y - clamp(D.y, l.y, l.y + l.h)); if(d < 95) o.push([d, id]); }); return o.sort(function(a, b){ return a[0] - b[0]; }).map(function(q){ return q[1]; }); }
function lotNear(D){ return lotsNear(D)[0] || null; }
/* the place where the town stops, with a sign */
function edges(){ var C = city(), o = []; if(!C.roads.market) o.push([2362, 760, 2330, 800]); if(!C.roads.coast) o.push([2400, 1110, 2370, 1200]); if(!C.roads.hill) o.push([1290, 190, 1200, 210]); return o; }
function edgeNear(D){ return edges().some(function(e){ return Math.hypot(e[0] - D.x, e[1] - D.y) < 150; }); }
function visit(id){
  var k = city().lots[id], q = KINDS[k], C = city(), day = dayKey(), first; C.seen = C.seen || {}; first = C.seen[id] !== day; if(first){ C.seen[id] = day; C.br += 2; keep(); }
  if(k === 'pets' && window.Pets){ if(first) toast('+2 🧱 The people say thank you!'); return Pets.open(); }
  if(window.Desk && Desk.has(k)){ if(first) toast('+2 🧱 The people say thank you!'); if(window.Amb) Amb.door(); return Desk.open(k, '', function(b){ plBtn(b, '🏗️ Change this lot', function(){ lotPanel(id); }, 'ghost'); }); }
  placeShow('🏙️ Your city', q.n, null, q.visit + (first ? ' The people gave you 2 bricks to say thank you.' : ''), function(b){ bricks(b); plBtn(b, '🏗️ Change this lot', function(){ lotPanel(id); }, 'ghost'); });
}

/* ---------------- what a building is made of: boxes ----------------
   x, y, w, h on the ground; z0 to z1 up; c wall; t 'gable', 'flat', 'none' or 'dome' with r its color. s: you cannot walk through it */
function parts(kind, L){
  var x = L.x, y = L.y, w = L.w, h = L.h, cx = x + w/2, cy = y + h/2, P = [];
  function b(bx, by, bw, bh, z0, z1, c, t, r, o){ P.push(Object.assign({x:bx, y:by, w:bw, h:bh, z0:z0, z1:z1, c:c, t:t || 'flat', r:r || c, s:z0 < 20}, o || {})); }
  if(kind === 'stadium'){ b(x + 40, y + 34, w - 80, h - 68, 0, 1, '#58b04a', 'none', 0, {s:0, flat:1});
    [0, 1, 2].forEach(function(i){ var c = ['#4a78c2', '#ffd23f', '#e8564f'][i]; b(x + i*11, y + 12, 11, h - 24, 0, 46 - i*13, c); b(x + w - (i + 1)*11, y + 12, 11, h - 24, 0, 46 - i*13, c); b(x + 34, y + i*10, w - 68, 10, 0, 46 - i*13, c); });
    [[x + 4, y + 4], [x + w - 12, y + 4], [x + 4, y + h - 12], [x + w - 12, y + h - 12]].forEach(function(p){ b(p[0], p[1], 8, 8, 0, 92, '#8d98a2'); b(p[0] - 6, p[1] - 1, 20, 8, 84, 98, '#fff7cf', 'flat', 0, {em:2}); }); }
  else if(kind === 'zoo'){ [[x + 20, y + 20], [x + w/2 + 10, y + 20], [x + 20, y + h/2 + 12]].forEach(function(p, i){ b(p[0], p[1], w/2 - 40, h/2 - 34, 0, 1, ['#d9c27a', '#79c15a', '#8fd0e8'][i], 'none', 0, {s:0, flat:1}); fence(p[0], p[1], w/2 - 40, h/2 - 34); }); b(x + w/2 + 30, y + h - 70, 100, 50, 0, 34, '#f3e0b8', 'gable', '#c2703a'); }
  else if(kind === 'hospital'){ b(x + 30, y + 14, w - 60, h - 50, 0, 72, '#f4f7fa', 'flat', '#cfd8e0', {win:1}); b(cx - 34, y + h - 48, 68, 26, 0, 26, '#dfe7ee', 'flat', '#e84a4a'); b(cx - 5, y + h - 37, 10, 3, 44, 70, '#e84a4a', 'none', 0, {s:0}); b(cx - 13, y + h - 37, 26, 3, 52, 62, '#e84a4a', 'none', 0, {s:0}); }
  else if(kind === 'fire'){ b(x + 30, y + 14, w - 110, h - 44, 0, 44, '#c8402f', 'flat', '#8f2b20', {win:0}); b(x + w - 76, y + 20, 34, 34, 0, 92, '#b53628', 'gable', '#5a2018'); [0, 1].forEach(function(i){ b(x + 44 + i*62, y + h - 32, 48, 3, 0, 32, '#f0f0f0', 'none', 0, {s:0}); }); }
  else if(kind === 'library'){ b(x + 34, y + 12, w - 68, h - 46, 0, 50, '#e9ddc4', 'gable', '#4c6f9e', {win:1}); for(var i=0; i<5; i++) b(x + 50 + i*(w - 108)/4, y + h - 30, 8, 8, 0, 46, '#ffffff', 'none'); b(x + 40, y + h - 36, w - 80, 18, 46, 54, '#f7f1e2'); }
  else if(kind === 'homes'){ var n = Math.floor(w/125), cs = ['#ffd9e4', '#cfe9ff', '#e3f4cf', '#ffe8b8'], rs = ['#c2405f', '#4c6f9e', '#5d8a4a', '#b06a3a']; for(var j=0; j<n; j++) b(x + 14 + j*(w/n), y + 20, w/n - 34, Math.min(86, h - 40), 0, 36, cs[j % 4], 'gable', rs[j % 4], {win:1, door:1}); }
  else if(kind === 'pool'){ b(x + 20, y + 24, w - 130, h - 48, 0, 3, '#f4f0e6', 'none', 0, {s:0, flat:1}); b(x + 30, y + 34, w - 150, h - 68, 0, 4, window.Rink && Rink.winter() ? '#dff2fb' : '#37b6e0', 'none', 0, {flat:2, s:1}); b(x + w - 84, y + 18, 66, h - 50, 0, 30, '#cfe9ff', 'gable', '#2f8f8a', {win:1}); b(x + 34, y + 26, 12, 12, 0, 40, '#ffcf3f'); }
  else if(kind === 'bakery'){ b(cx - 80, y + 16, 160, h - 54, 0, 40, '#ffe3c2', 'gable', '#b5703a', {win:1, door:1}); b(cx + 42, y + 26, 18, 18, 40, 78, '#a5523a'); }
  else if(kind === 'pets'){ b(cx - 62, y + 12, 150, h - 46, 0, 42, '#bfe8e4', 'gable', '#e8784f', {win:1, door:1}); b(cx + 96, y + h - 62, 30, 34, 0, 26, '#37b6e0', 'flat', '#5b4636'); b(x + 10, y + 20, cx - 84 - x, h - 44, 0, 1, '#79c15a', 'none', 0, {s:0, flat:1}); fence(x + 10, y + 20, cx - 84 - x, h - 44); }
  else if(kind === 'garden'){ b(cx - 24, cy - 24, 48, 48, 0, 8, '#cfd8e0', 'flat', '#4fb3d6'); b(cx - 5, cy - 5, 10, 10, 8, 26, '#e8eef2'); }
  function fence(fx, fy, fw, fh){ b(fx, fy, fw, 2, 0, 14, '#a9835a', 'none'); b(fx, fy + fh, fw, 2, 0, 14, '#a9835a', 'none'); b(fx, fy, 2, fh, 0, 14, '#a9835a', 'none'); b(fx + fw, fy, 2, fh, 0, 14, '#a9835a', 'none'); }
  return P;
}
var solids_ = null;
function solids(){ if(solids_) return solids_; solids_ = []; each(city().lots, function(k, id){ parts(k, LOTS[id]).forEach(function(p){ if(p.s) solids_.push({x:p.x, y:p.y, w:p.w, h:p.h, top:p.t === 'flat' && p.z1 > 18 && p.z1 < 80 ? p.z1 + (p.r !== p.c ? 5 : 0) : 0}); }); }); return solids_; }
function stadium(){ var r = null; each(city().lots, function(k, id){ if(k === 'stadium') r = LOTS[id]; }); return r; }

/* trees, never on a road, a building or a lot */
var trees_ = null;
function trees(){
  if(trees_) return trees_; trees_ = []; var S = TOWN_HOUSES.concat(PLACES, window.Garage ? Garage.spots().concat([Garage.YARD]) : []), i, C = city();
  for(i=0; i<(window.LEGACY ? 80 : 130); i++){ var x = 60 + (i*331) % 3590, y = 40 + (i*197 + Math.floor(i/11)*53) % 1380; if(nearRoad(x, y) < 92 || y > 1290 && x > 1250 && x < 2200) continue;
    if(window.Park && Park.on(x, y, 30)) continue;
    if(S.some(function(h){ return x > h.x - 34 && x < h.x + h.w + 34 && y > h.y - (h.ours ? 180 : 34) && y < h.y + h.h + 34; })) continue;
    if(Object.keys(LOTS).some(function(id){ var l = LOTS[id], m = C.lots[id] ? 24 : -40; return (open(id) || C.lots[id]) && x > l.x - m && x < l.x + l.w + m && y > l.y - m && y < l.y + l.h + m; })) continue;
    if(Math.hypot(x - 1690, y - 1066) < 130 || Math.hypot(x - 1300, y - 1000) < 90 || x > 1560 && x < 1625 && y > 690 && y < 770) continue; trees_.push([x, y, .8 + (i*37 % 10)/18]); }
  each(C.lots, function(k, id){ var l = LOTS[id]; if(k === 'garden') for(i=0; i<9; i++){ var a = i*.7; trees_.push([l.x + l.w/2 + Math.cos(a)*l.w*.4, l.y + l.h/2 + Math.sin(a)*l.h*.36, .7]); } });
  return trees_;
}

/* ============================ BUTTONS ============================ */
var VIEWS = ['chase', 'fp', 'up'], VN = {chase:['🚗', 'Behind'], fp:['👀', 'My eyes'], up:['🦅', 'From above']};
function view(){ var v; try{ v = localStorage.getItem('btplay.view'); }catch(e){} v = VIEWS.indexOf(v) < 0 ? 'chase' : v; return dv2 && dv2.placing ? 'up' : v; }
function nextView(){ var v = VIEWS[(VIEWS.indexOf(view()) + 1) % 3]; try{ localStorage.setItem('btplay.view', v); }catch(e){} toast(VN[v][0] + ' ' + (v === 'fp' ? 'Through your own eyes' : v === 'up' ? 'Like a bird, from above' : dv2 && dv2.foot ? 'Behind you' : 'Behind the car')); }
function toolKey(){ var D = dv2; return D ? [view(), D.foot ? 1 : 0, D.blink, D.work, window.Town3D && Town3D.ok()].join() : ''; }
function tools(bar){
  var D = dv2; if(!D || D.work !== undefined || D.placing) return; var box = el('div', 'cityTools'); bar.appendChild(box);
  function b(ic, t, fn, on){ var x = el('button', 'chip' + (on ? ' on' : '')); x.type = 'button'; x.appendChild(el('span', 'i', ic)); x.appendChild(el('span', 't', t)); x.onclick = function(e){ e.stopPropagation(); Audio_.blip(700); fn(); if(dv2){ bar.dataset.key = ''; driveBar(); } }; box.appendChild(x); }
  if(window.Town3D && Town3D.ok()) b(VN[view()][0], VN[view()][1], nextView); else if(window.Town3D) b('🎥', '3D', Town3D.retry);
  b('🏗️', 'Build', planner);
  if(!D.foot){ b('◀', 'Left', function(){ D.blink = D.blink === 'l' ? '' : 'l'; }, D.blink === 'l'); b('▶', 'Right', function(){ D.blink = D.blink === 'r' ? '' : 'r'; }, D.blink === 'r'); }
}
function bar(want, D){
  if(D.work !== undefined || D.placing) return; var N = lotsNear(D), l = N[0], C = city().lots, B = N.filter(function(id){ return C[id]; }).slice(0, 2);
  if(l && Math.abs(D.v) < 90){ if(B.length) want.unshift.apply(want, B.map(function(id){ return ['cvisit:' + id, KINDS[C[id]].ic + ' Visit the ' + KINDS[C[id]].n.toLowerCase()]; })); else want.unshift(['clot', '🏗️ Build on this lot']); if(B.length && !C[l]) want.unshift(['clot', '🏗️ Build on this lot']); }
  else if(edgeNear(D)) want.unshift(['cplan', '🏗️ Build past the edge of town']);
}
function act(id){ if(id === 'cplan'){ planner(); return true; } var l = dv2 && lotNear(dv2); if(id === 'clot' && l){ lotPanel(l); return true; } if(id.indexOf('cvisit:') === 0){ visit(id.slice(7)); return true; } return false; }

function tick(dt){
  clock += dt; if(grow){ grow.t += dt; if(grow.t < 3 && Math.random() < dt*5) Audio_.thud(); if(grow.t > 3.4){ grow = null; rev++; Audio_.great(); } }
  var D = dv2; if(D && D.blink){ D.bt = (D.bt || 0) + dt; if(D.bt > .42){ D.bt = 0; D.bon = !D.bon; Audio_.tone(D.bon ? 1500 : 1100, .015, 'square', .02); } }
}
/* everything the driver should know, along the bottom */
function hud(g, t){
  var D = dv2, C = city(), L = LEVEL[level()], s = '', i; g.textAlign = 'left';
  if(!window.Menu || Menu.fresh('bricks', C.br + L[1])){ g.fillStyle = 'rgba(3,24,43,.6)'; roundRect(g, 70, VH - 136, 178, 30, 12); g.fill(); g.fillStyle = '#b8ffcf'; g.font = '700 13px Comfortaa, sans-serif'; g.fillText('🧱 ' + C.br + '   ' + L[2] + ' ' + L[1], 80, VH - 116); }
  if(D.foot) return;
  if(D.road){ g.fillStyle = '#fff'; roundRect(g, 14, VH - 136, 48, 68, 8); g.fill(); g.strokeStyle = '#1c2430'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#1c2430'; g.textAlign = 'center'; g.font = '700 10px Nunito, sans-serif'; g.fillText('SPEED', 38, VH - 121); g.fillText('LIMIT', 38, VH - 110); g.font = '700 26px Nunito, sans-serif'; g.fillStyle = kph(D) > D.road.lim*1.12 ? '#d9302f' : '#1c2430'; g.fillText(D.road.lim, 38, VH - 82); }
  // a big copy of the light or sign ahead
  var d = heading(D), n = next(D.x, D.y, d[0], d[1], 300); if(!n || !n.st || n.d < -16) return; var x = VW/2, y = Math.max(96, VH*.13);
  if(n.st === 'stop'){ g.fillStyle = '#d9302f'; g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); for(i=0; i<8; i++) g.lineTo(x + Math.cos(i*.785 + .393)*32, y + Math.sin(i*.785 + .393)*32); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.font = '700 18px Nunito, sans-serif'; g.textAlign = 'center'; g.fillText('STOP', x, y + 6); return; }
  g.fillStyle = '#1c2430'; roundRect(g, x - 58, y - 22, 116, 44, 22); g.fill(); g.strokeStyle = '#ffcf33'; g.lineWidth = 2; g.stroke();
  [['r', '#ff4040'], ['y', '#ffd23f'], ['g', '#3fe07a']].forEach(function(q, i){ g.globalAlpha = n.st === q[0] ? 1 : .18; g.fillStyle = q[1]; g.beginPath(); g.arc(x - 36 + i*36, y, 14, 0, 7); g.fill(); }); g.globalAlpha = 1;
}
var css = el('style'); css.textContent = '.cityTools{position:fixed;right:12px;right:max(12px,env(safe-area-inset-right));top:62px;top:calc(max(10px,env(safe-area-inset-top)) + 52px);display:flex;pointer-events:none}.cityTools .chip{display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:58px;border-radius:16px!important;padding:6px 8px!important;margin-left:8px}.cityTools .chip>*{margin:0!important}.cityTools .i{font-size:22px;line-height:26px}.cityTools .t{font-size:11px;line-height:14px}.cityTools .chip.on{background:#ffb02e;color:#12324a}@media(max-width:700px){.cityTools{flex-direction:column}.cityTools .chip{margin:0 0 8px 8px}}';
document.head.appendChild(css);

/* the same lots, seen from above, for the simple town */
function flat(g, sx, sy, z){
  var C = city(), snow = window.Life && Life.white(); each(LOTS, function(l, id){ var k = C.lots[id], x = sx(l.x), y = sy(l.y); if((!k && !open(id)) || x > VW + 60 || y > VH + 60 || x + l.w*z < -60 || y + l.h*z < -60) return;
    g.fillStyle = k ? (snow ? '#e9f0f3' : '#a9cf8a') : snow ? '#e9e2d2' : '#cdb487'; g.fillRect(x, y, l.w*z, l.h*z); if(!k){ g.strokeStyle = '#ff7a2f'; g.lineWidth = 3*z; g.strokeRect(x, y, l.w*z, l.h*z); if(window.Tags) Tags.draw(g, x + l.w*z/2, y + l.h*z/2, '🏗️', 'edge'); return; }
    parts(k, l).slice().sort(function(a, b){ return a.z1 - b.z1; }).forEach(function(p){ if(p.z1 > 24 && !p.flat){ g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(sx(p.x) + 5*z, sy(p.y) + 5*z, p.w*z, p.h*z); } g.fillStyle = p.t === 'none' ? p.c : p.r; g.fillRect(sx(p.x), sy(p.y), p.w*z, p.h*z); });
    if(window.Tags) Tags.draw(g, x + l.w*z/2, y + l.h*z/2, KINDS[k].ic, 'lot:' + id); });
  edges().forEach(function(e){ if(window.Tags) Tags.draw(g, sx(e[0]), sy(e[1]), '🏗️', 'edge'); });
}
window.City = {rebuild:load, flat:flat, send:send, got:got, by:by, stop:stop, _merge:merge, entries:entries, rev:function(){ return rev; }, clock:function(){ return clock; }, setClock:function(c){ clock = c; }, crossings:crossings, light:light, untilGreen:untilGreen, walkOk:walkOk, next:next, roadAt:roadAt, onPave:onPave, crossNear:crossNear, lane:lane, marks:marks, arrows:getArrows,
  grade:grade, steer:steer, lanePath:lanePath, autoMax:autoMax, bumped:bumped, good:good, stat:stat, city:city, LOTS:LOTS, KINDS:KINDS, NEW:NEW_ROADS, parts:parts, solids:solids, trees:trees, edges:edges, open:open, stadium:stadium, growing:function(){ return grow; }, SCHOOL_X:SCHOOL_X,
  view:view, tools:tools, toolKey:toolKey, bar:bar, act:act, tick:tick, hud:hud, planner:planner, lot:lotPanel, road:roadPanel, advice:advice, changed:changed, heading:heading, level:level};
})();
