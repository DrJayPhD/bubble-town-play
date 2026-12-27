/* ============================================================
   Bubble Town: parking lots, so nobody has to stop in the road.

   LOTS     where each lot is, its driveway, and who it is for
   DRIVING  the way in and out when the car drives itself
   PARKING  stopping between the lines earns bricks
   TALKING  what a tap on a P sign says

   A lot is only rectangles: city.js paints them, town3d.js and
   index.html draw what stands on them. Plain Safari 12 JavaScript.
   ============================================================ */
(function(){
"use strict";
if(window.Park) return;

/* ============================ LOTS ============================
   box   the pavement, [x1, y1, x2, y2]
   gate  driveways across the sidewalk. The first one is the way in
   road  the spot on the road where you turn in
   mid   the middle of the driving aisle: {y:..} runs across, {x:..} runs up and down
   rows  [first stall x, y, how many, which way the nose points, stall width]
   for_  the places you can go into from here;  city: lots the children build on;  need: a road that must be there first
   blue  which stall is the wheelchair one, counted from 0 */
var D54 = 54, L = [
  {id:'airport', n:'Airport parking', box:[744, -16, 1112, 154], gate:[[1112, -16, 1262, 90], [1112, 90, 1136, 152]], road:[1200, 90], mid:{y:69}, rows:[[752, -14, 9, 'n', 40], [752, 98, 9, 's', 40]], blue:8, for_:['airport'], post:[1122, -24]},
  {id:'race',    n:'Raceway parking', box:[152, 62, 276, 172], gate:[[122, 64, 152, 110]], road:[90, 87], mid:{y:87}, rows:[[154, 114, 3, 's', 40]], blue:2, for_:['race'], post:[146, 54]},
  {id:'school',  n:'School parking',  box:[1290, 632, 1560, 742], gate:[[1316, 742, 1362, 762], [1500, 742, 1546, 762]], road:[1339, 800], mid:{y:714}, rows:[[1294, 634, 3, 'n', 36], [1448, 634, 3, 'n', 36]], blue:2, for_:['school'], post:[1284, 750]},
  {id:'grocery', n:'Grocery parking', box:[1930, 624, 2260, 742], gate:[[1950, 742, 1996, 762], [2196, 742, 2242, 762]], road:[1973, 800], mid:{y:711}, rows:[[1935, 626, 8, 'n', 40]], blue:3, for_:['grocery', 'salon'], post:[1922, 750]},
  {id:'market',  n:'Market Street parking', box:[1588, 858, 1782, 1006], gate:[[1662, 838, 1708, 858]], road:[1685, 800], mid:{x:1685}, rows:[[1590, 878, 3, 'w', 40], [1726, 878, 3, 'e', 40]], blue:0, for_:['church', 'dentist', 'icecream'], post:[1722, 850]},
  {id:'park',    n:'Park parking',    box:[1790, 1000, 1942, 1104], gate:[[1942, 1002, 1962, 1048]], road:[2000, 1025], mid:{y:1025}, rows:[[1796, 1050, 3, 's', 40]], blue:2, for_:['park', 'icecream'], post:[1950, 1058]},
  {id:'gym',     n:'Gym and record store parking', box:[300, 858, 550, 966], gate:[[320, 838, 366, 858], [484, 838, 530, 858]], road:[343, 800], mid:{y:884}, rows:[[305, 910, 6, 's', 40]], blue:3, for_:['gym', 'records'], post:[290, 852]},
  {id:'cars',    n:'Car shop parking', box:[776, 858, 1036, 966], gate:[[800, 838, 846, 858], [966, 838, 1012, 858]], road:[823, 800], mid:{y:884}, rows:[[786, 910, 6, 's', 40]], blue:3, for_:['cars'], post:[764, 852]},
  {id:'harbor',  n:'Harbor parking',  box:[LOT.x1, LOT.y1, LOT.x2, LOT.y2], gate:[], road:[1900, 1200], mid:{y:1390}, by:1900, rows:[[1746, 1302, 3, 'n', 40], [1942, 1302, 3, 'n', 40]], blue:3, for_:[], also:[[1900, 1370], [1880, 1370]], post:[1928, 1296]},
  {id:'beach',   n:'Beach parking',   box:[2560, 1296, 2880, 1404], gate:[[2582, 1275, 2628, 1296], [2812, 1275, 2858, 1296]], road:[2605, 1200], mid:{y:1323}, rows:[[2580, 1350, 7, 's', 40]], blue:3, for_:[], city:['A', 'B'], need:'coast', post:[2642, 1286]},
  {id:'east',    n:'Market Street East parking', box:[2924, 500, 3076, 712], gate:[[3005, 712, 3051, 764]], road:[3028, 800], mid:{x:3028}, rows:[[2926, 506, 5, 'w', 40]], blue:4, for_:[], city:['C', 'D'], need:'market', post:[2996, 720]},
  {id:'hill',    n:'Hilltop parking', box:[1610, 46, 1750, 152], gate:[[1657, 152, 1703, 202]], road:[1680, 240], mid:{y:126}, rows:[[1620, 48, 3, 'n', 40]], blue:1, for_:[], city:['E', 'F', 'H', 'I'], need:'hill', post:[1714, 160]},
  {id:'hill2',   n:'Hill Road parking', box:[2080, 46, 2356, 152], gate:[[2096, 152, 2142, 202]], road:[2119, 240], mid:{y:126}, rows:[[2092, 48, 6, 'n', 40]], blue:1, for_:[], city:['G', 'I'], need:'hill', post:[2154, 160]}
];
var NOSE = {n:-Math.PI/2, s:Math.PI/2, w:Math.PI, e:0}, PAINT = ['#4a78c2', '#f3c36a', '#6fb074', '#ffffff', '#9d86d6', '#2f8f8a', '#ff9a5c', '#d9534f'];
L.forEach(function(l, li){
  l.st = []; l.rows.forEach(function(r){ for(var i=0; i<r[2]; i++){ var up = r[3] === 'n' || r[3] === 's', w = r[4]; l.st.push({x:up ? r[0] + i*w + w/2 : r[0] + D54/2, y:up ? r[1] + D54/2 : r[1] + i*w + w/2, w:up ? w : D54, h:up ? D54 : w, a:NOSE[r[3]], up:up}); } });
  // some stalls have a car already, the same ones on every iPad. Never more than four out of ten, never the blue one
  var n = 0, max = Math.floor(l.st.length*.4); l.st.forEach(function(s, i){ s.i = i; s.lot = l; s.blue = i === l.blue; if(!s.blue && n < max && (i*7 + li*5) % 11 < 5){ s.car = PAINT[(i*3 + li*2) % PAINT.length]; n++; } });
});
var cache = null, crev = -1;
function all(){ if(cache && crev === City.rev()) return cache; crev = City.rev(); var C = City.city(); solid_ = null;
  L[0].road = [1200, ROADS.filter(function(r){ return r.name === 'Main Street'; })[0].y1];      // Main Street gets a little shorter when Hill Road is built
  return cache = L.filter(function(l){ return !l.need || C.roads[l.need]; }); }
var solid_ = null;
function solids(){ all(); if(solid_) return solid_; solid_ = []; cache.forEach(function(l){ l.st.forEach(function(s){ if(s.car) solid_.push({x:s.x - (s.up ? 11 : 22), y:s.y - (s.up ? 22 : 11), w:s.up ? 22 : 44, h:s.up ? 44 : 22, low:1, show:1}); }); }); return solid_; }
function within(x, y, b, m){ return x > b[0] - m && x < b[2] + m && y > b[1] - m && y < b[3] + m; }
function lotAt(x, y, m){ var A = all(), i; for(i=0; i<A.length; i++) if(within(x, y, A[i].box, m || 0)) return A[i]; return null; }
/* on any parking pavement, driveways too */
function on(x, y, m){ var A = all(), i, j; m = m || 0; for(i=0; i<A.length; i++){ if(within(x, y, A[i].box, m)) return true; for(j=0; j<A[i].gate.length; j++) if(within(x, y, A[i].gate[j], m)) return true; } return false; }
function stallAt(l, x, y){ return l.st.filter(function(s){ return Math.abs(x - s.x) < s.w/2 && Math.abs(y - s.y) < s.h/2; })[0] || null; }

/* the paint: flat rectangles, [x, y, w, h, color]. Goes under the lines on the road */
function marks(){
  var M = [], W = '#f4f6f8', T = '#7d858c'; function r(x1, y1, x2, y2, c){ M.push([x1, y1, x2 - x1, y2 - y1, c]); }
  all().forEach(function(l){ var b = l.box;
    r(b[0] - 5, b[1] - 5, b[2] + 5, b[3] + 5, '#c8ccd0'); l.gate.forEach(function(q){ r(q[0], q[1], q[2], q[3], '#6f777e'); }); r(b[0], b[1], b[2], b[3], T);
    l.rows.forEach(function(q){ var up = q[3] === 'n' || q[3] === 's', i, e = q[2]*q[4]; for(i=0; i<=q[2]; i++) if(up) r(q[0] + i*q[4] - 1.2, q[1], q[0] + i*q[4] + 1.2, q[1] + D54, W); else r(q[0], q[1] + i*q[4] - 1.2, q[0] + D54, q[1] + i*q[4] + 1.2, W);
      if(q[3] === 'n') r(q[0], q[1], q[0] + e, q[1] + 2.4, W); else if(q[3] === 's') r(q[0], q[1] + D54 - 2.4, q[0] + e, q[1] + D54, W); else if(q[3] === 'w') r(q[0], q[1], q[0] + 2.4, q[1] + e, W); else r(q[0] + D54 - 2.4, q[1], q[0] + D54, q[1] + e, W); });
    var s = l.st[l.blue]; r(s.x - s.w/2 + 3, s.y - s.h/2 + 4, s.x + s.w/2 - 3, s.y + s.h/2 - 4, '#2f62d0'); });
  // the drop-off lane at the airport door: stop, say goodbye, drive on
  r(1150, -18, 1258, -15, '#ffd23f'); r(1150, 2, 1258, 4.4, '#ffd23f');
  return M;
}

/* ============================ DRIVING ============================ */
/* which lot belongs to this spot on the road? Two lots can share a place: the first one in the list wins */
function lotFor(x, y){
  var A = all(), i, l; function same(p){ return p && Math.abs(p[0] - x) < 3 && Math.abs(p[1] - y) < 3; }
  for(i=0; i<A.length; i++) if(same(at(A[i])) || (A[i].also || []).some(same)) return A[i];
  var p = PLACES.filter(function(q){ return same(q.stop); })[0]; if(p) return A.filter(function(q){ return q.for_.indexOf(p.id) >= 0; })[0] || null;
  for(var id in City.LOTS){ if(City.city().lots[id] && same(City.stop(id))) return A.filter(function(q){ return (q.city || []).indexOf(id) >= 0; })[0] || null; }
  return null;
}
/* a spot in the aisle that means "this lot" */
function at(l){ var s = l.st[0]; return l.mid.y ? [l.by || (l.gate[0][0] + l.gate[0][2])/2, l.mid.y] : [l.mid.x, s.y]; }
function taken(s, me){
  if(s.car) return true; var o = [], D = dv2; if(D && D.foot && !me) o.push([D.foot.car.x, D.foot.car.y]);
  if(Net.st === 'on') peerList().forEach(function(p){ var f = p.s; if(f.sc === 'drive' && f.fx !== null && !f.wk) o.push([f.fx, f.fy]); });
  return o.some(function(p){ return Math.abs(p[0] - s.x) < 34 && Math.abs(p[1] - s.y) < 34; });
}
/* the free stall closest to the door */
function pickStall(l, x, y){
  var g = PLACES.filter(function(p){ return Math.abs(p.stop[0] - x) < 3 && Math.abs(p.stop[1] - y) < 3; })[0], to = g ? [clamp(l.st[0].x, g.x, g.x + g.w), clamp(l.st[0].y, g.y, g.y + g.h)] : at(l), b = null, bd = 1e9;
  l.st.forEach(function(s){ if(s.blue || taken(s)) return; var d = Math.hypot(s.x - (g ? clamp(s.x, g.x, g.x + g.w) : to[0]), s.y - (g ? clamp(s.y, g.y, g.y + g.h) : to[1])) + Math.hypot(s.x - at(l)[0], s.y - at(l)[1])*.1; if(d < bd){ bd = d; b = s; } }); return b;
}
function aisle(l, s){ return l.mid.y ? [s.x, l.mid.y] : [l.mid.x, s.y]; }
/* from the road to the aisle: straight in through the driveway */
function door(l){ return l.id === 'airport' ? [[1200, 69]] : l.mid.y ? (Math.abs(l.road[1] - l.mid.y) < 3 ? [] : [[l.by || l.road[0], l.mid.y]]) : []; }
/* the whole way for a car that drives itself, or null when no parking lot is part of it */
function route(D, x, y){
  if(D.foot || D.work !== undefined) return null; var a = lotAt(D.x, D.y), b = lotFor(x, y), s = b && !D.veh ? pickStall(b, x, y) : null; if(!s) b = null; if(!a && !b) return null;
  var P = [], from = [D.x, D.y], here = a && stallAt(a, D.x, D.y);
  if(here && a === b && !here.car) return [];                    // parked here already
  if(a){ if(here && !here.car) D.slide = {out:1, t:0, x0:D.x, y0:D.y, a0:D.a, x:aisle(a, here)[0], y:aisle(a, here)[1], a:null}; }
  if(a && a === b){ P = [aisle(a, s), [s.x, s.y]]; }
  else {
    if(a){ var w = [here ? aisle(a, here) : a.mid.y ? [D.x, a.mid.y] : [a.mid.x, D.y]].concat(door(a)); w.push(a.road); if(D.slide) w.shift(); P = w; from = a.road; }
    var end = b ? b.road : [x, y], R = City.lanePath(roadPath(from[0], from[1], end[0], end[1]), false); if(a && R.length > 1) P.pop(); P = P.concat(R);
    if(b){ if(R.length > 1 || a) P = P.concat(door(b)); P.push(aisle(b, s), [s.x, s.y]); }
  }
  // drop points that sit on top of each other
  P = P.filter(function(p, i){ return i === P.length - 1 || Math.hypot(p[0] - P[i+1][0], p[1] - P[i+1][1]) > 4; });
  D.aim = b ? s : null; if(D.slide){ var q = P[0]; D.slide.a = Math.atan2(q[1] - D.slide.y, q[0] - D.slide.x); }
  return P;
}
/* the last bit into a stall, and backing out of one. While this is true the car is not steered in any other way */
function slide(D, dt, mine){
  var S = D.slide, k, e; if(!S){
    if(D.aim && !D.auto) D.aim = null;
    if(!D.aim || mine || D.ai < D.auto.length - 1 || Math.hypot(D.x - D.aim.x, D.y - D.aim.y) > 58) return false;
    S = D.slide = {t:0, x0:D.x, y0:D.y, a0:D.a, x:D.aim.x, y:D.aim.y, a:D.aim.a, st:D.aim}; D.aim = null; D.auto = null; D.goal = null;
  }
  if(mine){ D.slide = null; return false; }
  S.t += dt/(S.out ? 1.5 : 1.1); k = Math.min(1, S.t); e = k*k*(3 - 2*k); D.x = lerp(S.x0, S.x, e); D.y = lerp(S.y0, S.y, e); var turn = S.out ? Math.max(0, (e - .45)/.55) : Math.min(1, e*1.25); D.a = S.a0 + wrapA(S.a - S.a0)*turn; D.v = 0; D.brake = k > .6 ? 1 : 0;
  if(k >= 1){ D.slide = null; D.a = wrapA(S.a); if(S.st){ Audio_.good(); D.pk = {lot:S.st.lot, done:1, t:0}; if(window.Menu) Menu.parked(); } }
  return true;
}

/* ============================ PARKING ============================ */
var tipT = 0, blueT = 0;
function tick(D, dt){
  tipT -= dt; blueT -= dt; if(!D || D.foot || D.slide || D.auto) return; var l = lotAt(D.x, D.y), K = D.pk; if(!l){ D.pk = null; return; } if(!K || K.lot !== l) K = D.pk = {lot:l, done:0, t:0};
  if(Math.abs(D.v) > 5){ K.t = 0; return; } K.t += dt; if(K.t < .6 || K.done) return; var s = stallAt(l, D.x, D.y); if(!s || s.car) return;
  if(s.blue){ if(blueT <= 0){ blueT = 14; toast('♿ The blue spot is for people who use a wheelchair. Find another one!'); if(save.mode === 'easy') sayEn('The blue spot is for people who use a wheelchair. Let us find another one.'); } return; }
  var da = wrapA(D.a - s.a); if(Math.abs(da) > Math.PI/2) da = wrapA(da + Math.PI); var side = Math.abs(s.up ? D.x - s.x : D.y - s.y), deep = Math.abs(s.up ? D.y - s.y : D.x - s.x), easy = save.mode === 'easy';
  if(Math.abs(da) < .24 && side < 8 && deep < 14 || easy && Math.abs(da) < .8){ K.done = 1; if(window.Menu) Menu.parked(); if(easy) D.slide = {t:0, x0:D.x, y0:D.y, a0:D.a, x:s.x, y:s.y, a:D.a - da}; City.good(2, 'Perfect parking!'); if(window.Life && Life.remember) Life.remember('parked', '🅿️', 'I parked right between the lines'); }
  else if(tipT <= 0){ tipT = 12; toast('🅿️ Almost! ' + (Math.abs(da) >= .24 ? 'Point the car the same way as the white lines' : side >= 8 ? 'Get in the middle, between the two lines' : 'Pull all the way in')); }
}
/* can she go into this place from where she is? A small number means yes, and the smallest wins */
function near(D, p){
  if(p.open) return 1e9; var d = Math.hypot(D.x - clamp(D.x, p.x, p.x + p.w), D.y - clamp(D.y, p.y, p.y + p.h)); if(D.foot && p.id !== 'park' && d < 34) return d;
  var l = D.foot ? null : lotAt(D.x, D.y); return l && l.for_.indexOf(p.id) >= 0 ? 30 + d*.1 : 1e9;
}
/* a mission that says "go to the school" is also happy when she parks at the school */
function reach(D, x, y){ var l = D.foot ? null : lotAt(D.x, D.y); return !!l && Math.abs(D.v) < 60 && l.for_.some(function(id){ var p = PLACES.filter(function(q){ return q.id === id; })[0]; return p && Math.hypot(p.stop[0] - x, p.stop[1] - y) < 3; }); }
/* lots can have more than one door close by: a button for each */
function bar(want, D){
  if(D.foot || D.slide || Math.abs(D.v) > 70) return; var l = lotAt(D.x, D.y); if(!l) return; var C = City.city().lots;
  (l.city || []).slice().reverse().forEach(function(id){ if(C[id]) want.unshift(['cvisit:' + id, City.KINDS[C[id]].ic + ' Visit the ' + City.KINDS[C[id]].n.toLowerCase()]); });
  if(l.for_.length > 1){ for(var i=want.length - 1; i>=0; i--) if(want[i][0] === 'enter') want.splice(i, 1); l.for_.slice().reverse().forEach(function(id){ var p = PLACES.filter(function(q){ return q.id === id; })[0]; want.unshift(['pin:' + id, p.ic + ' ' + p.name]); }); }
}
function act(id){ if(id.indexOf('pin:') !== 0) return false; dv2.v = 0; enterPlace(id.slice(4)); return true; }
/* a lemonade stand that was here before the lot: move it to the closest sidewalk */
function tidy(stands, solid){
  (stands || []).forEach(function(s){ if(!on(s.x, s.y, 14) && nearRoad(s.x, s.y) >= 44) return; for(var r=10; r<400; r+=10) for(var a=0; a<16; a++){ var x = s.x + Math.cos(a*Math.PI/8)*r, y = s.y + Math.sin(a*Math.PI/8)*r, n = nearRoad(x, y); if(x > 40 && y > 40 && y < 1420 && n >= 46 && n < 126 && !on(x, y, 14) && !solid(x, y, 6)){ s.x = Math.round(x); s.y = Math.round(y); return; } } });
}

/* ============================ DRAWING ============================ */
function cars(){ var o = []; all().forEach(function(l){ l.st.forEach(function(s){ if(s.car) o.push({x:s.x, y:s.y, a:s.a, kind:window.Cars ? Cars.kind('lane', Math.round(s.x + s.y)) : 'car', col:s.car, brake:0, sig:''}); }); }); return o; }
/* on the flat map: the parked cars, the blue sign and the P */
function flat(g, sx, sy, z){
  all().forEach(function(l){ var b = l.box; if(sx(b[2]) < -40 || sx(b[0]) > VW + 40 || sy(b[3]) < -40 || sy(b[1]) > VH + 40) return;
    l.st.forEach(function(s){ if(s.car) carTop(g, sx(s.x), sy(s.y), s.a, z*.8, s.car); }); var s = l.st[l.blue]; g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = Math.round(24*z) + 'px sans-serif'; g.fillText('♿', sx(s.x), sy(s.y) + 8*z);
    placeLabel(g, sx(l.post[0]), sy(l.post[1]), '🅿️', z*.8, 'parking:' + l.id); });
}
/* ============================ TALKING ============================ */
function tell(id, card){
  var l = L.filter(function(q){ return q.id === id; })[0], a = at(l), free = l.st.filter(function(s){ return !s.blue && !taken(s); }).length;
  return card('🅿️', l.n, null, 'This is a parking lot. Cars wait here, so the road stays clear for everybody. Drive in slowly, and stop between two white lines. There ' + (free === 1 ? 'is 1 free spot.' : 'are ' + free + ' free spots.'), a[0], a[1], '🅿️ Driving to the parking lot');
}
window.Park = {all:all, solids:solids, on:on, lotAt:lotAt, marks:marks, route:route, slide:slide, tick:tick, near:near, reach:reach, bar:bar, act:act, tidy:tidy, cars:cars, flat:flat, tell:tell, at:at, lotFor:lotFor, _L:L};
})();
