/* ============================================================
   METRO.JS - the big land around the town

   RING      a real freeway on pillars, all the way around, with a bay bridge
   LOOPS     three cloverleafs: every ramp can be driven
   ROADS     parkways to the new neighborhoods, campuses and factories
   DECKS     how high the road is under the car, and walls at its edges
   WAY       finding the way out there, and driving there by itself
   MODELS    built in pieces, and only the close ones are drawn

   x is east, y is south, h is up. 10 speed = 1 mile per hour.
   Plain Safari 12 JavaScript.
   ============================================================ */
(function(){
"use strict";
if(window.Metro) return;
var LOW = !!window.LEGACY, TAU = Math.PI*2, H = 80, CELL = 200;
var RW = -1900, RE = 5600, RN = -2100, RS = 2250, RR = 1100, LIM = [-3400, -4850, 7300, 2500];
var ROAD = [], GRID = {}, X = [], ringLen = 0;
function hyp(a, b){ return Math.sqrt(a*a + b*b); }
function white(){ return window.Life && Life.white(); }

/* ============================ LINES ============================ */
/* round the corners of a list of points */
function soft(P, r, ends){ var o = [P[0]], i, k, n = P.length; for(i=1; i<P.length - 1; i++){ var a = P[i - 1], b = P[i], c = P[i + 1], la = hyp(b[0] - a[0], b[1] - a[1]), lc = hyp(c[0] - b[0], c[1] - b[1]), q = Math.min(r, la*(ends && i === 1 ? .98 : .48), lc*(ends && i === n - 2 ? .98 : .48)), u = [b[0] + (a[0] - b[0])/la*q, b[1] + (a[1] - b[1])/la*q], w = [b[0] + (c[0] - b[0])/lc*q, b[1] + (c[1] - b[1])/lc*q]; for(k=0; k<=8; k++){ var t = k/8, m = 1 - t; o.push([m*m*u[0] + 2*m*t*b[0] + t*t*w[0], m*m*u[1] + 2*m*t*b[1] + t*t*w[1]]); } } o.push(P[P.length - 1]); return o; }
/* a road: points STEP apart with a direction and a height. hf(u) is the height, u from 0 to 1 */
function road(id, C, o, hf){
  var L = [0], i, n, P = [], j = 0, r = {id:id, P:P, i:ROAD.length}, k; for(k in o) r[k] = o[k]; if(r.closed) C = C.concat([C[0]]); for(i=1; i<C.length; i++) L.push(L[i - 1] + hyp(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1])); r.L = L[L.length - 1]; n = Math.max(2, Math.round(r.L/(r.step || 40))); r.D = r.L/n;
  for(i=0; i<(r.closed ? n : n + 1); i++){ var s = i*r.D; while(j < L.length - 2 && L[j + 1] < s) j++; var u = (s - L[j])/((L[j + 1] - L[j]) || 1); P.push({x:lerp(C[j][0], C[j + 1][0], u), y:lerp(C[j][1], C[j + 1][1], u), h:hf ? hf(s/r.L) : 0, s:s}); }
  n = P.length; for(i=0; i<n; i++){ var a = P[r.closed ? (i + n - 1) % n : Math.max(0, i - 1)], b = P[r.closed ? (i + 1) % n : Math.min(n - 1, i + 1)], d = hyp(b.x - a.x, b.y - a.y) || 1; P[i].a = Math.atan2(b.y - a.y, b.x - a.x); P[i].m = (b.h - a.h)/d; } for(i=0; i<n; i++){ a = P[r.closed ? (i + n - 1) % n : Math.max(0, i - 1)]; b = P[r.closed ? (i + 1) % n : Math.min(n - 1, i + 1)]; P[i].k = wrapA(b.a - a.a)/(2*r.D); var key = Math.floor(P[i].x/CELL) + ',' + Math.floor(P[i].y/CELL); (GRID[key] = GRID[key] || []).push([r, i]); }
  ROAD.push(r); return r;
}
/* every road under this spot: {r, i, s, lat, h, a, k, m} */
var memo = {};
function seek(x, y){
  if(memo.x === x && memo.y === y) return memo.L; var cx = Math.floor(x/CELL), cy = Math.floor(y/CELL), B = {}, i, j, q, L = [], k, d; for(i=-1; i<2; i++) for(j=-1; j<2; j++){ q = GRID[(cx + i) + ',' + (cy + j)]; if(q) for(k=0; k<q.length; k++){ var p = q[k][0].P[q[k][1]], b = B[q[k][0].i]; d = (p.x - x)*(p.x - x) + (p.y - y)*(p.y - y); if(!b || d < b[2]) B[q[k][0].i] = [q[k][0], q[k][1], d]; } }
  for(k in B){ var r = B[k][0]; p = r.P[B[k][1]]; var dx = x - p.x, dy = y - p.y, c = Math.cos(p.a), s = Math.sin(p.a), al = dx*c + dy*s; if(Math.abs(al) > r.D*.8 + 4) continue; L.push({r:r, i:B[k][1], s:p.s + al, lat:dy*c - dx*s, h:Math.max(0, p.h + p.m*al), a:p.a + p.k*al, k:p.k, m:p.m}); }
  memo = {x:x, y:y, L:L}; return L;
}
function on(x, y, pad){ var L = seek(x, y), i, b = null; for(i=0; i<L.length; i++) if(Math.abs(L[i].lat) < L[i].r.half + (pad || 0) && L[i].h < 6 && (!b || Math.abs(L[i].lat) - L[i].r.half < Math.abs(b.lat) - b.r.half)) b = L[i]; return b; }
/* like nearRoad: 40 is the edge of the pavement */
function near_(x, y){ var L = seek(x, y), i, b = 1e9; for(i=0; i<L.length; i++) if(L[i].h < 6 && !L[i].r.rail) b = Math.min(b, Math.max(0, Math.abs(L[i].lat) - (L[i].r.half - 40))); return b; }
/* the highest road surface somebody at height h stands on, or null */
function deck(x, y, h, pad){ var L = seek(x, y), i, b = null; for(i=0; i<L.length; i++){ var q = L[i]; if(q.h > .4 && Math.abs(q.lat) <= q.r.half + (pad || 0) && h >= q.h - 16 && (!b || q.h > b.h)) b = q; } return b; }

/* ============================ THE PLAN ============================ */
(function(){
  var C = [], i, a, q; function arc(cx, cy, a0){ for(var i=0; i<=24; i++){ var a = a0 + i/24*Math.PI/2; C.push([cx + Math.cos(a)*RR, cy + Math.sin(a)*RR]); } }
  // clockwise, starting at the north west corner
  arc(RW + RR, RN + RR, Math.PI); arc(RE - RR, RN + RR, -Math.PI/2); arc(RE - RR, RS - RR, 0); arc(RW + RR, RS - RR, Math.PI/2);
  var r = road('ring', C, {n:'Loop Freeway', half:108, closed:1, ring:1, deck:1, step:50}, function(){ return H; }); ringLen = r.L;
  // the middle of the bay bridge is higher, so ships can go under it
  r.P.forEach(function(p){ if(p.y > RS - 5){ var u = clamp((p.x - (RW + RR + 500))/(RE - RW - 2*RR - 1000), 0, 1); p.h = H + 45*Math.pow(Math.sin(u*Math.PI), 2); } }); r.P.forEach(function(p, i){ var a = r.P[(i + r.P.length - 1) % r.P.length], b = r.P[(i + 1) % r.P.length]; p.m = (b.h - a.h)/hyp(b.x - a.x, b.y - a.y); });
  /* the roads on the ground */
  [['station', 'Station Road West', 45, [[-240, 800], [-960, 800]]], ['leaf', 'Willow Parkway', 45, [[-960, 800], [-960, -1250], [4300, -1250]]], ['west', 'Canyon Road', 45, [[-960, 300], [-2950, 300]]], ['bay', 'Bay Road', 40, [[2340, 1200], [2430, 1452], [2930, 1452], [3080, 1370], [4300, 1370]]], ['disc', 'Discovery Avenue', 40, [[4300, 1370], [4300, -1250]]], ['rocket', 'Rocket Road', 45, [[4300, 200], [6640, 200]]], ['track', 'Track Road', 45, [[2100, -1250], [2100, -3270]]], ['fair', 'Fairground Road', 45, [[2100, -3080], [5350, -3080], [6560, -2250], [6560, 200]]], ['mount', 'Mountain Road', 45, [[-2950, 300], [-2950, -1950], [-2350, -2640], [290, -2640], [290, -3080]]], ['dirt', 'Dusty Road', 40, [[2100, -3080], [60, -3080]]], ['gate', 'Raceway Road', 40, [[90, 60], [90, -1250]]],
   ['willow', 'Willow Lane', 25, [[-960, -120], [-190, -120]]], ['dune', 'Dune Lane', 25, [[-790, 800], [-790, 1380]]], ['orch', 'Orchard Lane', 25, [[4300, -500], [3880, -500]]], ['pine', 'Pine Lane', 25, [[-500, -1250], [-500, -800]]], ['ridge', 'Coyote Ridge', 25, [[-2950, 300], [-2950, 1250]]]].forEach(function(q){ road(q[0], soft(q[3], 130), {n:q[1], lim:q[2], half:q[2] < 30 ? 42 : 50, step:40}); });
  /* the cloverleafs. u is along the freeway, v across it to the right */
  function leaf(id, cx, cy, A, n, near){
    var c = Math.cos(A), s = Math.sin(A); X.push({id:id, x:cx, y:cy, a:A, n:n, t:near}); function T(P, q){ return P.map(function(p){ var u = p[0], v = p[1], t; if(q){ u = -u; v = -v; } return [cx + u*c - v*s, cy + u*s + v*c]; }); }
    var R = 150, L1 = [], L2 = [], k, O1, O2, V = 122, ring = get('ring'), s0 = seek(cx, cy).filter(function(z){ return z.r.ring; })[0].s;
    /* a lane of its own beside the freeway: from u0 to u1, and it melts into the right lane at one end. It follows the bends of the freeway */
    function lane(q, side, u0, u1, melt){ var o = [], n = Math.round(Math.abs(u1 - u0)/50), k, u, w, p, f = q ? -1 : 1; for(k=0; k<=n; k++){ u = lerp(u0, u1, k/n); w = clamp((melt < 0 ? k : n - k)*50/300, 0, 1); w = w*w*(3 - 2*w); p = pos(ring, s0 + f*u, f*side*lerp(84, V, w)); o.push([p.x, p.y]); } return o; } for(k=0; k<=36; k++){ var a = -Math.PI/2 + k/36*1.5*Math.PI; L1.push([202 + Math.cos(a)*R, V + R + Math.sin(a)*R]); a = Math.PI + k/36*1.5*Math.PI; L2.push([202 + Math.cos(a)*R, -V - R + Math.sin(a)*R]); } L1.push([52, 180]); L2.unshift([52, -180]);   // it must not reach under its own lane
    O1 = soft([[52, 860], [52, 715], [700, V], [1000, V]], 300, 1); O2 = soft([[1000, -V], [700, -V], [52, -715], [52, -860]], 300, 1);
    function len(P){ for(var i=1, n=0; i<P.length; i++) n += hyp(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return n; }
    /* id, the bend, the lane, off the freeway (1) or onto it (0), from where to where it climbs */
    function mk(id, q, bend, ln, off, w0, w1, o){ var B = T(bend, q), P = off ? ln.concat(B) : B.concat(ln), nb = len(B), nl = len(ln), L = len(P), r; r = road(id + q, P, {n:o, half:27, deck:1, ramp:1, off:off, gore:off ? nl : nb, step:o === 'loop' ? 20 : 25}, function(u){ var s = u*L, k = clamp(((off ? s - nl : nb - s) - w0)/(w1 - w0), 0, 1); return H*(1 - k*k*(3 - 2*k)); }); r.P.forEach(function(p){ p.par = off ? p.s < nl : p.s > nb; }); }
    [0, 1].forEach(function(q){ mk(id + 'a', q, L1, lane(q, 1, -640, 170, -1), 1, 30, 690, 'loop'); mk(id + 'b', q, L2, lane(q, -1, 170, -640, 1), 0, 30, 690, 'loop'); mk(id + 'c', q, O1, lane(q, 1, 1040, 1800, 1), 0, 120, 960, 'ramp'); mk(id + 'd', q, O2, lane(q, -1, 1800, 1040, -1), 1, 120, 960, 'ramp'); });
  }
  leaf('W', RW, 300, -Math.PI/2, 'CANYON RD', 'CAMP FARM'); leaf('N', 2100, RN, 0, 'TRACK RD', 'FAIR MOVIES'); leaf('E', RE, 200, Math.PI/2, 'ROCKET RD', 'REST AREA LAB');
  /* the rails over the sea can be driven too */
  if(window.Train && Train.rails){ var B = Train.rails(1392); road('rail', B.map(function(p){ return [p.x, p.y]; }), {n:'Train bridge', half:25, deck:1, rail:1, step:30}); q = ROAD[ROAD.length - 1]; q.P.forEach(function(p){ p.h = Train.rise(p.x, p.y) + (p.y > 1425 ? 1.2 : 0); }); q.P.forEach(function(p, i){ var a = q.P[Math.max(0, i - 1)], b = q.P[Math.min(q.P.length - 1, i + 1)]; p.m = (b.h - a.h)/(hyp(b.x - a.x, b.y - a.y) || 1); }); }
  /* the two race tracks lie where they can be seen from the air, six tenths as big */
  if(window.Race && Race.track) [['oval', 2100, -3900], ['trail', -760, -3380]].forEach(function(q){ var t = Race.track(q[0] === 'oval' ? 'oval' : 'dirt'); road(q[0], t.P.filter(function(p, i){ return i % 2 === 0; }).map(function(p){ return [q[1] + p.x*.6, q[2] + p.y*.6]; }), {n:q[0] === 'oval' ? 'Speedway' : 'Off-road trail', half:q[0] === 'oval' ? 92 : 58, closed:1, trk:q[0] === 'oval' ? 1 : 2, step:40}); });
})();
/* the exits. One number for one place, whichever way she drives. In [inside the ring, outside], so clockwise she passes the inside one first */
var EXITS = {
  1:{ic:'⛺🐄', t:['CAMP', 'FARM'], n:'the camp and the farm', r:'Canyon Road', at:[-2300, 300]}, 2:{ic:'🏘️🔧', t:['TOWN', 'REPAIR SHOP'], n:'the town', r:'Canyon Road', at:[-1300, 300]},
  3:{ic:'🎡🎬', t:['FAIR', 'MOVIES'], n:'the fair and the movies', r:'Track Road', at:[2100, -2700]}, 4:{ic:'🥤🧸', t:['STORES', 'BOTTLE PLANT'], n:'the stores and the bottling plant', r:'Track Road', at:[2100, -1500]},
  5:{ic:'🚀⛽', t:['ROCKET PAD', 'REST STOP'], n:'the launch pad and the rest stop', r:'Rocket Road', at:[6200, 200]}, 6:{ic:'🤖📚', t:['SPACE LAB', 'COLLEGE'], n:'the space lab and the college', r:'Rocket Road', at:[5000, 200]}};
X.forEach(function(q, i){ q.s = seek(q.x, q.y).filter(function(z){ return z.r.ring; })[0].s; q.ex = [[2, 1], [4, 3], [6, 5]][i]; });
/* the exits in front of her: [{n, left, x}], the closest first. left: how far to the place where the ramp turns away */
function nextExit(D){
  var q = D.mq, r = get('ring'), d, s, o = []; if(!q) return o; if(q.r.ring){ d = Math.cos(D.a - q.a) > 0 ? 1 : -1; s = q.s; } else { var z = seek(D.x, D.y).filter(function(z){ return z.r.ring; })[0]; if(!z || !q.r.ramp || !q.r.P[q.i].par) return o; d = Math.cos(q.a - z.a) > 0 ? 1 : -1; s = z.s; }
  X.forEach(function(x){ [0, 1].forEach(function(k){ var e = x.s + d*(k ? 170 : -1040), l = (((e - s)*d) % r.L + r.L) % r.L; o.push({n:x.ex[d > 0 ? k : 1 - k], left:l, open:k ? 700 : 660}); }); }); return o.sort(function(a, b){ return a.left - b.left; });
}
/* which exit is good for this place? */
var bm = {};
function bestExit(x, y){ var k = Math.round(x) + ',' + Math.round(y), n, b = 1e9; if(bm[k]) return bm[k]; for(n in EXITS){ var w = way(EXITS[n].at[0], EXITS[n].at[1], x, y), l = 0, i; if(!w) w = [EXITS[n].at, [x, y]]; for(i=1; i<w.length; i++) l += hyp(w[i][0] - w[i - 1][0], w[i][1] - w[i - 1][1]); if(l < b){ b = l; bm[k] = +n; } } return bm[k]; }
var tell = {};
/* a short message on the screen moves below the green sign */
var low_ = 0; function hud(g, t){ var y = hud_(g, t) || 0, e; if(y !== low_){ low_ = y; e = document.getElementById('toast'); if(e) e.style.top = y ? 'max(16%, ' + Math.round(y + 16) + 'px)' : ''; if(e && y && !e.style.top) e.style.top = Math.max(innerHeight*.16, y + 16) + 'px'; } }
function hud_(g, t){
  var D = dv2, L, e, q, want = null, y, low = innerHeight < 480, tall = VH > VW, on_, ours, w, s1, s2, z; if(!D || D.foot || !D.mq || D.auto || overlay) return; L = nextExit(D); if(!L.length) return; e = L[0]; if(D.mq.r.ramp && e.left > 700) return; q = EXITS[e.n]; var a = window.Life && Life.aim ? Life.aim() : null; if(!a && D.want && hyp(D.want[0] - D.x, D.want[1] - D.y) > 500) a = D.want; if(a) want = bestExit(a[0], a[1]); ours = want === e.n; on_ = D.mq.r.off;
  if(D.t - (tell.t || -99) > 4 && tell.n !== e.n && e.left < 1500){ tell = {n:e.n, t:D.t}; if(ours) sayEn('This is our exit. Move to the right lane.', window.NAVI); else if(!want && save.mode === 'easy') sayEn('Exit ' + e.n + ', ' + q.n + '.'); }
  s1 = 'Exit ' + e.n + '  ' + q.ic; s2 = on_ ? '✅ Follow the ramp to ' + q.n : e.left < e.open ? (ours ? '➡️ This is yours! Move right' : '➡️ Move right for ' + q.n) : (want && !ours ? 'Keep going. Yours is exit ' + want + ' ' + EXITS[want].ic : 'Next: ' + q.n);
  z = low || tall ? 15 : 19; g.textAlign = 'center'; g.font = '700 ' + (z - 3) + 'px Nunito, sans-serif'; w = g.measureText(s2).width; g.font = '700 ' + z + 'px Comfortaa, sans-serif'; w = Math.min(VW - 24, Math.max(w, g.measureText(s1).width) + 36); y = low ? 58 : tall ? 178 : 74; g.fillStyle = on_ || e.left < e.open ? 'rgba(31,122,69,.95)' : 'rgba(31,122,69,.78)'; roundRect(g, VW/2 - w/2, y, w, z*2 + 24, 12); g.fill(); g.strokeStyle = ours ? '#ffd23f' : '#ffffff'; g.lineWidth = ours ? 4 : 2; g.stroke(); g.fillStyle = '#ffffff'; g.fillText(s1, VW/2, y + z + 7); g.font = '700 ' + (z - 3) + 'px Nunito, sans-serif'; g.fillStyle = '#ffe9a8'; g.fillText(s2, VW/2, y + z*2 + 11, w - 16); return y + z*2 + 24;
}
function get(id){ return ROAD.filter(function(r){ return r.id === id; })[0]; }

/* ============================ DRIVING ON IT ============================ */
var FAST = {rig:880, sport:1250, time:1210, car:1090, jeep:1010, truck:1010, van:1010};
function kind(D){ return D.veh || (window.Garage ? Garage.kind() : 'car'); }
/* which road is she following? She stays with it until another one is clearly hers */
function mine(D){
  var L = seek(D.x, D.y), i, q, b = null, bs = 1e9, main = D.g0 > 60 && L.some(function(z){ return z.r.ring && Math.abs(z.lat) < 98; }), came = L.some(function(z){ return z.r.id === D.mr && z.r.ramp && !z.r.off; }), lv = L.some(function(z){ return z.r.off && z.r.id === D.mr && Math.abs(z.lat) < 30; }); for(i=0; i<L.length; i++){ q = L[i]; if(main && q.r.ramp && q.r.id !== D.mr && q.r.P[q.i].par || came && q.r.off || lv && q.r.ramp && !q.r.off) continue; if(Math.abs(q.lat) > q.r.half + 3 || Math.abs(q.h - (D.g0 || 0)) > 16) continue; var w = Math.abs(q.lat)/q.r.half + (q.r.id === D.mr ? -.55 : 0) + (q.r.ramp && Math.abs(wrapA(q.a - D.a)) > 1 ? 2 : 0); if(w < bs){ bs = w; b = q; } }
  // the right edge of the freeway beside a ramp: she is leaving
  if(b && b.r.ring && !D.auto){ var d = Math.cos(D.a - b.a) > 0 ? 1 : -1; if(b.lat*d > 92) for(i=0; i<L.length; i++) if(L[i].r.off && Math.abs(L[i].lat) < 33 && Math.abs(L[i].h - D.g0) < 14 && Math.abs(wrapA(L[i].a - D.a)) < .7 && L[i].s < L[i].r.gore + 60) b = L[i]; }
  D.mr = b ? b.r.id : ''; return b;
}
function speed(D){
  var q = D.mq, r = q && q.r, k = kind(D), f = FAST[k] || 1010, big = window.Garage && !D.veh && Garage.rough(); if(!r) return 0; if(save.mode === 'easy') f = Math.min(f, 1010);
  if(r.ring || r.trk === 1) return f; if(r.ramp){ var P_ = r.P[q.i]; if(P_.par) return r.off ? Math.min(f, 700 + Math.max(0, r.gore - q.s - 120)*1.1) : f; return q.h > 40 ? 620 : 460; } if(r.trk === 2) return big ? 560 : 470; if(r.rail) return 300; return near_(D.x, D.y) < 42 ? r.half > 45 ? 640 : 340 : 0;
}
/* the road turns the car a little, so nobody needs to be perfect at 100 miles per hour */
function steer(D, dt, side){
  var q = D.mq, r = q && q.r, v = Math.abs(D.v), d, e, o, lanes, m; if(!r || r.trk === 2 && Math.abs(side) > .3 || v < 40 || D.j > 2) return; d = Math.cos(D.a - q.a) > 0 ? 1 : -1; if(r.off && d > 0 && q.s > r.gore - 520 && D.v > 470){ var top_ = (r.n === 'loop' ? 480 : 600) + Math.max(0, r.gore - q.s)*.9; if(D.v > top_) D.v = Math.max(top_, D.v - 1500*dt); } e = wrapA(q.a + (d < 0 ? Math.PI : 0) - D.a); if(Math.abs(e) > 1) return;
  D.a = wrapA(D.a + q.k*d*D.v*dt); if(r.ramp && !r.P[q.i].par && Math.abs(q.lat) > 6){ var in_ = -q.lat*d; if(side*in_ <= .3) D.a = wrapA(D.a + clamp(in_*.05, -1, 1)*Math.min(1.6, v/260)*dt + e*Math.min(1, dt*4)); } if(Math.abs(side) > .3){ if(r.deck && Math.abs(e) > .5 && v > 400) D.a = wrapA(D.a + e*dt*3); return; }
  o = q.lat*d; m = o; if(r.ring){ lanes = [23, 53, 83]; m = lanes.sort(function(a, b){ return Math.abs(a - o) - Math.abs(b - o); })[0]; } else if(r.ramp || r.rail) m = 0; else if(!r.trk && o > -8) m = 20;
  e += clamp((m - o)*(-1)*-.006, -.16, .16); D.a = wrapA(D.a + e*Math.min(1, dt*3.4)*(1 - Math.abs(side)));
}
/* the walls at the sides. ox, oy: where she was before */
var wallT = 0;
function wall(D, ox, oy){
  var g = D.g0 || 0; if(D.foot || g < 5 || !D.deck || (D.j || 0) > 9) return; if(deck(D.x, D.y, D.h + 4, -9)) return; if(seek(D.x, D.y).filter(function(q){ return q.r.deck && Math.abs(q.h - g) < 8 && Math.abs(q.lat) < q.r.half + 1; }).length > 1) return; var L = seek(ox, oy), i, b = null; for(i=0; i<L.length; i++) if(L[i].r.deck && Math.abs(L[i].h - g) < 14 && (!b || Math.abs(L[i].lat) - L[i].r.half < Math.abs(b.lat) - b.r.half)) b = L[i]; if(!b) return;
  L = seek(D.x, D.y).filter(function(q){ return q.r === b.r; })[0]; if(!L){ D.x = ox; D.y = oy; D.v *= .5; return; } var lim = b.r.half - 10, w = clamp(L.lat, -lim, lim) - L.lat, s = Math.sin(L.a), c = Math.cos(L.a); D.x -= s*w; D.y += c*w;
  var d = Math.cos(D.a - L.a) > 0 ? 1 : -1, e = wrapA(L.a + (d < 0 ? Math.PI : 0) - D.a), hard = Math.abs(D.v*Math.sin(e)); if(b.r.ramp){ D.a = wrapA(D.a + e*.16); return; } D.a = wrapA(D.a + e*.3); D.v *= .985; if(hard > 60 && window.Life){ Life.spray(D.x, D.y, LOW ? 2 : 5, ['#ffd23f', '#ffffff', '#ff9a3f'], D.h + 6); if(D.t - wallT > .5){ wallT = D.t; Audio_.noise(.25, 1500, .8, .2, 'bandpass'); Audio_.thud(); if(window.Trouble) Trouble.scrape(D, hard); } }
}
/* over the sea there is only the bridge */
function dry(x, y){ var D = dv2; if(y <= 1578) return true; if(!D || D.foot) return false; return !!deck(x, y, (D.h || 0) + 6, 4) || (D.j || 0) > 6 || (D.h || 0) > 6; }
function tick(D, dt){
  if(D.foot){ D.mq = null; D.deck = 0; return; } D.mq = mine(D); var q = D.mq, i; if(!q){ D.told = ''; return; }
  if(D.told !== q.r.id && Math.abs(D.v) > 30){ var o = D.told; D.told = q.r.id; if(q.r.ring && !String(o).match(/ring/)) toast('🛣️ Loop Freeway. Stay on the right side, and go as fast as you like!'); else if(q.r.rail) toast('🌉 The train bridge! Listen for the train'); else if(q.r.trk) toast(q.r.trk === 1 ? '🏁 The speedway! Full speed' : '⛰️ The off-road trail! Hold on'); else if(!q.r.ramp && !String(o).match(/^[WNE][abcd]/) || q.r.lim && String(o).match(/^[WNE]/)) toast('🛣️ ' + q.r.n); }
  if(q.r.ring && Life.saved && !seen.ring){ seen.ring = 1; Life.remember('ring', '🛣️', 'I drove on the Loop Freeway'); } if(q.r.ring && D.v > 1000 && !seen.hund){ seen.hund = 1; Life.pop('💨 100 mph!', '#ffd479'); Audio_.great(); }
}
var seen = {};

/* ============================ OTHER CARS ON THE FREEWAY ============================ */
var bots = [];
function pos(r, s, lat){ s = ((s % r.L) + r.L) % r.L; var i = Math.min(r.P.length - 1, Math.floor(s/r.D)), p = r.P[i], q = r.P[(i + 1) % r.P.length], u = s/r.D - i, a = p.a + wrapA(q.a - p.a)*u; return {x:lerp(p.x, q.x, u) - Math.sin(a)*lat, y:lerp(p.y, q.y, u) + Math.cos(a)*lat, h:lerp(p.h, q.h, u), a:a, m:p.m}; }
/* hers and theirs: a bump, and a dent if it was hard */
function touch(D, b){
  if(D.foot || Math.abs((D.h || 0) - b.h) > 15) return; var ca = Math.cos(b.a), sa = Math.sin(b.a), dx = D.x - b.x, dy = D.y - b.y, f = dx*ca + dy*sa, l = dy*ca - dx*sa, n = 32 + (b.l || 14);
  if(Math.abs(f) < n && Math.abs(l) < 21){ var rel = Math.abs(D.v*Math.cos(D.a - b.a) - b.v); if(b.t <= 0){ b.t = 1; if(window.Trouble && rel > 160) Trouble.crash(D, rel, 'car'); else Audio_.thud(); } if(f < 0){ D.v = Math.min(D.v, b.v*.9); b.v += 60; if(b.ln !== undefined) b.ln = (b.ln + 1) % 3; } else D.v = Math.max(D.v, b.v); D.x += ca*(f < 0 ? -1 : 1)*3 - sa*(l < 0 ? -1 : 1)*1.5; D.y += sa*(f < 0 ? -1 : 1)*3 + ca*(l < 0 ? -1 : 1)*1.5; }
  else if(b.ln !== undefined && f < 0 && f > -190 - Math.max(0, D.v - b.v)*.9 && Math.abs(l) < 26 && D.v > b.v + 30 && b.t <= 0){ b.t = 1.2; b.ln = b.ln === 2 ? 1 : b.ln + 1; }
}
var veh = [], LEN = Cars.LEN;
var paintOf = Cars.paint;
/* the freeway. d: 1 clockwise, -1 the other side. ln: 0 is the fast lane */
function traffic(D, dt){
  streets(D, dt); parked().forEach(function(b){ if(Math.abs(b.x - D.x) < 60 && Math.abs(b.y - D.y) < 60){ touch(D, b); b.v = 0; b.t -= dt; } }); var r = get('ring'), n = LOW ? 9 : 24, W_ = LOW ? 1500 : 2100, i, b, c = null, L; L = seek(D.x, D.y); for(i=0; i<L.length; i++) if(L[i].r.ring) c = L[i]; if(!c){ var bd = 1e9; if(D.x > RW - 1700 && D.x < RE + 1700 && D.y > RN - 1700 && D.y < RS + 900){ for(i=0; i<r.P.length; i+=8){ var d = hyp(r.P[i].x - D.x, r.P[i].y - D.y); if(d < bd){ bd = d; c = {s:r.P[i].s, r:r}; } } if(bd > 1900) c = null; } } if(!c){ bots = []; return; }
  while(bots.length < n){ i = bots.length; var k = Cars.kind('fast', i), q = i % 2 ? 1 : -1, z = Math.floor(i/2), ln = k === 'semi' || k === 'bus' ? 2 : (z*2 + (q > 0 ? 1 : 0)) % 3; bots.push({s:c.s + (z - n/4 + .5)*(W_*2/(n/2)) + (i*53) % 90, d:q, ln:ln, v:[690, 590, 500][ln] + (i*37) % 50, l:LEN[k] || 14, col:paintOf(k, i), kind:k}); }
  for(i=0; i<bots.length; i++){ b = bots[i]; var e = ((b.s - c.s + r.L*1.5) % r.L) - r.L/2; if(e > W_) b.s -= W_*2 - 60; else if(e < -W_) b.s += W_*2 - 60; b.go = b.go === undefined ? b.v : b.go; var t = b.go; bots.forEach(function(o){ if(o === b || o.d !== b.d || o.ln !== b.ln) return; var g = ((o.s - b.s)*b.d + r.L*1.5) % r.L - r.L/2; if(g > 0 && g < 120 + (o.l || 14)*2) t = Math.min(t, o.v*(g < 90 + (o.l || 14) ? .8 : 1)); }); b.v += clamp(t - b.v, -200*dt, 90*dt);
    b.s += b.d*b.v*dt; b.lat = b.lat === undefined ? b.d*(23 + b.ln*30) : b.lat + clamp(b.d*(23 + b.ln*30) - b.lat, -95*dt, 95*dt); var p = pos(r, b.s, b.lat); b.x = p.x; b.y = p.y; b.h = p.h; b.a = b.d > 0 ? p.a : p.a + Math.PI; b.p = Math.atan(p.m)*b.d; b.t = (b.t || 0) - dt; touch(D, b); }
}
/* everybody else, on all the big roads. They choose a new way at every corner */
function streets(D, dt){
  var N_ = nodes(), n = LOW ? 5 : 14, i, j, k, b, e, p, d; veh = veh.filter(function(b){ return hyp(b.x - D.x, b.y - D.y) < 1900; });
  for(k=0; k<14 && veh.length < n; k++){ i = Math.floor(Math.random()*N_.length); if(!N_[i].e.length) continue; e = N_[i].e[Math.floor(Math.random()*N_[i].e.length)]; if(e[1].lim < 30 && Math.random() < .7) continue; var s = lerp(e[2], e[3], .08 + Math.random()*.84), w = e[3] > e[2] ? 1 : -1; p = pos_(e[1], s, w*21); d = hyp(p.x - D.x, p.y - D.y); if(d > 1700 || d < (veh.fill ? 800 : 260) || veh.some(function(o){ return hyp(o.x - p.x, o.y - p.y) < 170; })) continue; j = veh.id = (veh.id || 0) + 1; var kind_ = e[1].lim < 30 ? Cars.kind('lane', j) : Cars.kind('fast', j*7), P = e[1].P[clamp(Math.round(s/e[1].D), 0, e[1].P.length - 1)]; veh.push({e:e, from:i, s:s, x:p.x, y:p.y, h:0, p:0, a:P.a + (w < 0 ? Math.PI : 0), v:200, t:0, l:LEN[kind_] || 14, kind:kind_, col:paintOf(kind_, j)}); }
  if(veh.length >= n - 1) veh.fill = 1;
  veh.forEach(function(b){
    var e = b.e, r = e[1], w = e[3] > e[2] ? 1 : -1; b.go = Math.max(0, (b.go || 0) - dt); if(!b.go) b.me = 0; b.lt = b.lt === undefined ? 21 : b.lt + clamp((b.go && b.me ? -24 : 21) - b.lt, -34*dt, 34*dt); var q = pos_(r, b.s, w*b.lt), far_ = hyp(q.x - b.x, q.y - b.y), want = Math.atan2(q.y - b.y, q.x - b.x), t = r.lim*8.6, ca = Math.cos(b.a), sa = Math.sin(b.a), turn; b.t -= dt;
    if(far_ < 64){ b.s += w*Math.max(60, b.v)*1.25*dt; if((e[3] - b.s)*w <= 24){ var E = N_[e[0]].e.filter(function(o){ return o[0] !== b.from; }); if(!E.length) E = N_[e[0]].e; b.from = e[0]; e = b.e = E[Math.floor(Math.random()*E.length)]; b.s = e[2] + (e[3] > e[2] ? 40 : -40); } }
    turn = wrapA(want - b.a); if(far_ > 8) b.a = wrapA(b.a + clamp(turn, -2.7*dt, 2.7*dt)); if(Math.abs(turn) > .35) t = Math.min(t, 130); if((e[3] - b.s)*w < 200 && N_[e[0]].e.length > 1) t = Math.min(t, 230);
    veh.concat([{x:D.x, y:D.y, v:D.foot ? 0 : Math.max(0, D.v*Math.cos(D.a - b.a)), l:14, up:D.h > 14, me:1, a:D.foot ? b.a : D.a}]).forEach(function(o){ if(o === b || o.up || b.go || Math.cos(o.a - b.a) < -.5 && !o.me) return; var dx = o.x - b.x, dy = o.y - b.y, f = dx*ca + dy*sa, l = Math.abs(dy*ca - dx*sa); if(f > 0 && l < 24 && f < b.l + o.l + 40 + b.v*.42) { var z = f < b.l + o.l + 30 ? 0 : o.v*.95; if(z < t) t = z; if(z < 20 && b.v < 25){ b.w = (b.w || 0) + dt; if(o.me) b.me = 1; } } });
    if(b.w > (b.me ? 2.2 : 1.2 + b.l*.02)){ b.w = 0; b.go = b.me ? 4 : 2; } if(b.v > 60) b.w = 0;
    if(window.Train && Train.near && Train.near(b.x, b.y, ca, sa)) t = 0; b.v += clamp(t - b.v, -420*dt, 130*dt); b.brake = t < b.v - 20; b.x += Math.cos(b.a)*b.v*dt; b.y += Math.sin(b.a)*b.v*dt; touch(D, b);
  });
}
function cars(C){ var D = dv2; if(D) parked().forEach(function(b){ if(Math.abs(b.x - D.x) < 1100 && Math.abs(b.y - D.y) < 1100) C.push({x:b.x, y:b.y, h:0, a:b.a, p:0, kind:b.kind, col:b.col, key2:1}); }); bots.concat(veh).forEach(function(b){ C.push({x:b.x, y:b.y, h:b.h, a:b.a, p:b.p, kind:b.kind, col:b.col, brake:b.brake, key2:1}); }); }

/* ============================ THE WAY ============================ */
/* corners where the roads on the ground meet */
var NODE = null, GATE = [[-240, 800], [2340, 1200], [90, 60]];
function nodes(){
  if(NODE) return NODE; NODE = []; var R = ROAD.filter(function(r){ return !r.deck && !r.trk; }), J = R.map(function(r){ return [[r.P[0].x, r.P[0].y, 0], [r.P[r.P.length - 1].x, r.P[r.P.length - 1].y, r.L]]; }); R.forEach(function(r, i){ [r.P[0], r.P[r.P.length - 1]].forEach(function(e){ R.forEach(function(q, j){ if(q === r) return; seek(e.x, e.y).forEach(function(z){ if(z.r === q && Math.abs(z.lat) < 60) J[j].push([e.x, e.y, z.s]); }); }); }); });
  function add(x, y){ for(var i=0; i<NODE.length; i++) if(hyp(NODE[i].x - x, NODE[i].y - y) < 70) return i; NODE.push({x:x, y:y, e:[]}); return NODE.length - 1; }
  R.forEach(function(r, i){ var L = J[i].sort(function(a, b){ return a[2] - b[2]; }), k, a, b; for(k=0; k + 1<L.length; k++){ a = add(L[k][0], L[k][1]); b = add(L[k + 1][0], L[k + 1][1]); if(a === b) continue; NODE[a].e.push([b, r, L[k][2], L[k + 1][2]]); NODE[b].e.push([a, r, L[k + 1][2], L[k][2]]); } }); return NODE;
}
function gnd(x, y, m){ var L = seek(x, y), i, b = null; for(i=0; i<L.length; i++) if(!L[i].r.deck && !L[i].r.trk && (!b || Math.abs(L[i].lat) < Math.abs(b.lat))) b = L[i]; if(b && Math.abs(b.lat) < 400) return b; var bd = 1e9; ROAD.forEach(function(r){ if(r.deck || r.trk) return; r.P.forEach(function(p, i){ var d = hyp(p.x - x, p.y - y); if(d < bd){ bd = d; b = {r:r, i:i, s:p.s, lat:0, d:d}; } }); }); return b; }
/* is this place part of the big land, and not of the old town? */
function far(x, y){ if(y > 1310 && x > 2420 && on(x, y, 30)) return true; if(x > -70 && x < 3740 && y > -420) return false; return !(x < 0 && x > -260 && y > 700 && y < 1300); }
/* from a to b along the big roads: points in the right lane */
function run(a, b){
  var N_ = nodes(), A = gnd(a[0], a[1]), B = gnd(b[0], b[1]), D = N_.map(function(){ return 1e12; }), pr = [], done = [], i, m, best = null; if(!A || !B) return null; function ends(q){ var L = []; N_.forEach(function(n, i){ n.e.forEach(function(e){ if(e[1] === q.r && q.s >= Math.min(e[2], e[3]) - 1 && q.s <= Math.max(e[2], e[3]) + 1) L.push([i, e[2]]); }); }); return L; }
  ends(A).forEach(function(q){ D[q[0]] = Math.abs(q[1] - A.s); pr[q[0]] = [-1, A.r, A.s, q[1]]; }); var E = ends(B); for(;;){ m = -1; for(i=0; i<N_.length; i++) if(!done[i] && D[i] < 1e12 && (m < 0 || D[i] < D[m])) m = i; if(m < 0) break; done[m] = 1; N_[m].e.forEach(function(e){ var d = D[m] + Math.abs(e[3] - e[2]); if(d < D[e[0]]){ D[e[0]] = d; pr[e[0]] = [m, e[1], e[2], e[3]]; } }); }
  if(A.r === B.r) best = {d:Math.abs(A.s - B.s), S:[[A.r, A.s, B.s]]}; E.forEach(function(q){ var d = D[q[0]] + Math.abs(q[1] - B.s); if(best && best.d <= d) return; var S = [[B.r, q[1], B.s]], k = q[0]; while(k >= 0){ var p = pr[k]; S.unshift([p[1], p[2], p[3]]); k = p[0]; } best = {d:d, S:S}; }); if(!best) return null;
  var P = [[a[0], a[1]]]; best.S.forEach(function(q){ var r = q[0], d = q[2] > q[1] ? 1 : -1, L = Math.abs(q[2] - q[1]), s, z; if(L < 30) return; for(s=Math.min(40, L/2); s<=L - Math.min(30, L/3); s+=45){ z = pos_(r, q[1] + d*s, d*21); P.push([z.x, z.y]); } }); P.push([b[0], b[1]]); P.m = 1; P.len = best.d; return P;
}
function pos_(r, s, lat){ var i = clamp(Math.round(s/r.D), 0, r.P.length - 1), p = r.P[i], u = s - p.s; return {x:p.x + Math.cos(p.a)*u - Math.sin(p.a)*lat, y:p.y + Math.sin(p.a)*u + Math.cos(p.a)*lat}; }
function plan(D, x, y){
  if(D.g0 > 6 && D.deck){ D.x = clamp(D.x, LIM[0], LIM[2]); } var a = [D.x, D.y], b = [x, y], fa = far(D.x, D.y), fb = far(x, y), best = null; if(!fa && !fb) return null; if(fa && fb) return run(a, b);
  GATE.forEach(function(g){ var c = fa ? [g, b] : [a, g], P = roadPath(c[0][0], c[0][1], c[1][0], c[1][1]), n = 0, i, M = fa ? run(a, g) : run(g, b); if(!M) return; for(i=1; i<P.length; i++) n += hyp(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if(!best || n + M.len < best.d) best = {d:n + M.len, P:P, M:M}; }); if(!best) return null;
  var T = window.City ? City.lanePath(best.P, D.foot ? D.foot.ride === 'bike' ? 2 : 1 : 0) : best.P, F = fa ? best.M : T; F.then = fa ? T : best.M; F.len = best.d; return F;
}
/* all of it in one line, for the map */
function way(ax, ay, bx, by){ var D = {x:ax, y:ay}, P = plan(D, bx, by); if(!P) return null; return P.then ? P.concat(P.then) : P; }
/* the car drives itself. Gives [the way to turn to, how fast] */
function follow(D, max){
  var P = D.auto, i = D.ai, d, v = Math.abs(D.v), look = 46 + v*.2, e; while(i < P.length - 1 && hyp(P[i][0] - D.x, P[i][1] - D.y) < look) i++; D.ai = i; d = hyp(P[P.length - 1][0] - D.x, P[P.length - 1][1] - D.y);
  if(i >= P.length - 1 && d < 34){ if(P.then){ D.auto = P.then; D.ai = 0; var b = 1e9; D.auto.forEach(function(q, k){ var z = hyp(q[0] - D.x, q[1] - D.y); if(z < b && k < 6){ b = z; D.ai = Math.min(k + (z < 60 ? 1 : 0), D.auto.length - 1); } }); } else D.auto = null; return null; }
  var want = Math.atan2(P[i][1] - D.y, P[i][0] - D.x), q = P[Math.min(P.length - 1, i + 3)], t = D.foot ? max : Math.min(max, 430); e = Math.abs(wrapA(Math.atan2(q[1] - D.y, q[0] - D.x) - D.a)); if(!D.foot) t = Math.min(t, 430 - Math.min(300, e*420), 60 + d*1.6);
  if(!D.foot && window.Train && Train.near && Train.near(D.x, D.y, Math.cos(D.a), Math.sin(D.a))) t = 0; return [want, t];
}

/* ============================ PLACES ============================ */
/* z: how high, k: how it is drawn, face: which side the door is on */
var MP = [
  {id:'repair', name:'Rusty’s Repair Shop', ic:'🔧', x:-500, y:640, w:150, h:92, z:44, top:44, k:'repair', stop:[-425, 780]},
  {id:'willow', name:'Willow Creek School', ic:'🏫', x:-830, y:330, w:130, h:250, z:46, top:46, k:'school', face:'w', stop:[-938, 440]},
  {id:'chapel', name:'Shepherd Chapel', ic:'⛪', x:-600, y:930, w:110, h:170, z:44, k:'church', face:'n', c:'#fbf3e4', rc:'#7a4a3a', stop:[-545, 822]},
  {id:'north', name:'Northside School', ic:'🎓', x:330, y:-1520, w:360, h:120, z:60, top:60, k:'school', face:'s', stop:[510, -1272]},
  {id:'nicholas', name:'Saint Nicholas Church', ic:'⛪', x:1030, y:-1540, w:120, h:140, z:58, k:'onion', face:'s', stop:[1090, -1272]},
  {id:'bottles', name:'Bubble Bottling Plant', ic:'🥤', x:2560, y:-1610, w:440, h:220, z:62, top:62, k:'factory', c:'#dfe8ee', rc:'#2f7fc0', stop:[2780, -1272]},
  {id:'cookies', name:'Cookie Factory', ic:'🍪', x:3120, y:-1590, w:230, h:180, z:56, top:56, k:'factory', c:'#f3dcc0', rc:'#b5652f', stop:[3235, -1272]},
  {id:'barrel', name:'Big Barrel Warehouse', ic:'📦', x:3540, y:-1640, w:460, h:230, z:58, top:58, k:'store', c:'#e9e4da', rc:'#c22a2a', stop:[3770, -1272]},
  {id:'diner', name:'Starlight Diner', ic:'🍔', x:2560, y:-1170, w:150, h:80, z:34, top:34, k:'shop', face:'n', c:'#d9f0f3', rc:'#e84a6a', stop:[2635, -1228]},
  {id:'toys', name:'Toy Box Store', ic:'🧸', x:2780, y:-1170, w:150, h:80, z:40, top:40, k:'shop', face:'n', c:'#ffe9b8', rc:'#7a4fd0', stop:[2855, -1228]},
  {id:'hardware', name:'Hammer and Nail', ic:'🔨', x:3000, y:-1170, w:150, h:80, z:40, top:40, k:'shop', face:'n', c:'#e4e9d6', rc:'#3f7a4a', stop:[3075, -1228]},
  {id:'bank', name:'Penny Bank', ic:'💰', x:3220, y:-1170, w:130, h:80, z:46, top:46, k:'shop', face:'n', c:'#f0ece0', rc:'#3b5f8a', stop:[3285, -1228]},
  {id:'college', name:'Bayview College', ic:'📚', x:4450, y:-820, w:150, h:300, z:62, top:62, k:'college', face:'w', c:'#e6cfae', rc:'#7a3b2e', stop:[4278, -670]},
  {id:'lab', name:'Star Canyon Space Lab', ic:'🚀', x:4450, y:560, w:170, h:260, z:58, top:58, k:'lab', face:'w', c:'#eef3f6', rc:'#1f4e8c', stop:[4278, 690]},
  {id:'pad', name:'Launch Pad', ic:'🚀', x:6760, y:330, w:110, h:70, z:26, top:26, k:'shop', face:'n', c:'#dfe5ea', rc:'#1f4e8c', stop:[6610, 220], sign:'LAUNCH CONTROL'},
  {id:'tide', name:'Moonlight Tide Station', ic:'🌊', x:3860, y:1462, w:170, h:84, z:46, top:46, k:'shop', face:'n', c:'#dfeef5', rc:'#1f6f9a', stop:[3945, 1392], sign:'TIDE POWER'},
  {id:'fair', name:'Sunny Fairground', ic:'🎡', x:3890, y:-2975, w:170, h:56, z:38, top:38, k:'shop', face:'n', c:'#fff3c4', rc:'#d9302f', stop:[3975, -3058], sign:'FAIRGROUND'},
  {id:'movies', name:'Moonlight Drive-In', ic:'🎬', x:4690, y:-3280, w:140, h:70, z:36, top:36, k:'shop', face:'s', c:'#dfe3f3', rc:'#3a2f6a', stop:[4760, -3102], sign:'DRIVE-IN'},
  {id:'rest', name:'Sunrise Rest Stop', ic:'⛽', x:6720, y:-1520, w:110, h:190, z:40, top:40, k:'shop', face:'w', c:'#f4f1e6', rc:'#2f8f8a', stop:[6538, -1425], sign:'REST STOP'},
  {id:'camp', name:'Pine Mountain Camp', ic:'🏕️', x:-2090, y:-2830, w:120, h:76, z:36, top:36, k:'shop', face:'s', c:'#b98a5c', rc:'#3f6a3a', stop:[-2030, -2662], sign:'CAMP'},
  {id:'farm', name:'Green Hill Farm', ic:'🐄', x:-2800, y:-1500, w:110, h:150, z:40, top:40, k:'shop', face:'w', c:'#fbf3e4', rc:'#b8322a', stop:[-2972, -1425], sign:'FARM'}
];
MP.forEach(function(p){ p.metro = 1; p.roof = p.rc || '#8a939b'; PLACES.push(p); });
var SIGN = {repair:'REPAIR SHOP', willow:'WILLOW CREEK SCHOOL', chapel:'', north:'NORTHSIDE SCHOOL', nicholas:'', bottles:'BUBBLE BOTTLING PLANT', cookies:'COOKIE FACTORY', barrel:'BIG BARREL', diner:'DINER', toys:'TOY BOX', hardware:'HAMMER & NAIL', bank:'PENNY BANK', college:'BAYVIEW COLLEGE', lab:'STAR CANYON SPACE LAB', pad:'LAUNCH CONTROL'};
/* more buildings: x, y, w, h, high, color, roof color, pointed? */
var BLD = [], HC = ['#ffd9b8', '#cfe3f5', '#f6e6a8', '#d8efd0', '#f3cfdc', '#e4dcf3', '#fff1dc', '#cfe9e6'], HR = ['#8a4b3a', '#4c6f9e', '#5f7a4a', '#7a5a8a', '#a0523d', '#3f6a78'];
function house(x, y, w, h, n){ BLD.push({x:x, y:y, w:w, h:h, z:36, c:HC[n % 8], r:HR[n % 6], g:1, d:n}); }
(function(){ var i, n = 0;
  for(i=0; i<6; i++){ house(-890 + i*118, -262, 84, 70, n++); house(-890 + i*118, -50, 84, 70, n++); }                    // Willow Lane
  for(i=0; i<4; i++){ house(-935, 890 + i*122, 74, 84, n++); if(i > 1) house(-718, 890 + i*122, 74, 84, n++); }          // Dune Lane
  for(i=0; i<4; i++){ house(-650, -1150 + i*110, 76, 78, n++); house(-430, -1150 + i*110, 76, 78, n++); }               // Pine Lane
  for(i=0; i<4; i++){ house(3880 + i*98, -640, 72, 74, n++); house(3880 + i*98, -434, 72, 74, n++); }                   // Orchard Lane
  for(i=0; i<5; i++){ house(4142, -120 + i*230, 78, 84, n++); } for(i=0; i<3; i++) house(4142, -1130 + i*140, 78, 84, n++);  // along the avenue
  for(i=0; i<6; i++){ house(-3110, 420 + i*130, 78, 84, n++); house(-2870, 420 + i*130, 78, 84, n++); }                 // Coyote Ridge
  // the campuses
  [[770, -1660, 190, 150, 62, '#c9b08a', '#7a3b2e'], [-820, 620, 110, 70, 40, '#e8c79a', '#b5523b'], [4450, -1130, 130, 170, 52, '#d9b48a', '#7a3b2e'], [4650, -1130, 130, 170, 52, '#d9b48a', '#7a3b2e'], [4700, -480, 120, 180, 56, '#d9b48a', '#7a3b2e'],
   [4720, 600, 130, 150, 190, '#f4f7f9', '#1f4e8c'], [4450, 890, 190, 110, 50, '#dfe8ee', '#2f8f8a'], [4720, 890, 170, 110, 54, '#cfe4f2', '#5b4fb0'], [3420, -1500, 70, 70, 40, '#e9e4da', '#8a939b'], [1960, -3700, 280, 60, 30, '#e8ecef', '#d9302f'], [2300, -3700, 110, 60, 38, '#e8ecef', '#2f62d0']].forEach(function(q){ BLD.push({x:q[0], y:q[1], w:q[2], h:q[3], z:q[4], c:q[5], r:q[6], top:q[4]}); });
})();
/* a driveway from every house to its street, beside the front door: x, y, w, h, and a car on every second one */
var DRIVES = null, PK = null;
function drives(){
  if(DRIVES) return DRIVES; DRIVES = []; BLD.forEach(function(b){
    if(b.d === undefined) return; var cx = b.x + b.w/2, cy = b.y + b.h/2, n = null, q; [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(function(v){ var k, x, y, L; if(b.w >= b.h ? v[0] : v[1]) return; for(k=30; k<230; k+=6){ x = cx + v[0]*k; y = cy + v[1]*k; L = near_(x, y); if(L < 40){ if(!n || k < n.k) n = {k:k, v:v}; return; } } }); if(!n) return;
    var v = n.v, o = 24, len = n.k + 8; if(v[1]) q = {x:cx + o - 13, y:v[1] > 0 ? b.y + b.h : cy - len, w:26, h:len - b.h/2, a:v[1] > 0 ? Math.PI/2 : -Math.PI/2}; else q = {x:v[0] > 0 ? b.x + b.w : cx - len, y:cy + o - 13, w:len - b.w/2, h:26, a:v[0] > 0 ? 0 : Math.PI}; if(q.w < 8 || q.h < 8) return; q.v = v; q.b = b; DRIVES.push(q);
  }); return DRIVES;
}
function parked(){ if(PK) return PK; PK = []; drives().forEach(function(q, i){ var L = q.v[1] ? q.h : q.w; if(i % 5 > 2 || L < 46) return; var k = Cars.kind('lane', i*5 + 1); if(k === 'truck' && L < 60) k = 'mini'; PK.push({x:q.v[1] ? q.x + 13 : q.v[0] > 0 ? q.x + 25 : q.x + q.w - 25, y:q.v[0] ? q.y + 13 : q.v[1] > 0 ? q.y + 25 : q.y + q.h - 25, h:0, v:0, t:0, l:12, a:q.a, kind:k, col:Cars.paint(k, i*5)}); }); return PK; }
/* round things to drive around: x, y, half as wide */
var POST = [[2470, -1560, 28], [2470, -1480, 28], [2500, -1640, 22], [4960, 640, 26], [4960, 760, 26], [4600, -620, 14], [6900, 120, 34], [6960, 120, 12], [3390, -1560, 16]];
var solid_ = null, cell_ = {}, ck = '';
function solids(){
  if(!solid_) solid_ = BLD.map(function(b){ return {x:b.x, y:b.y, w:b.w, h:b.h, top:b.top || 0}; }).concat(POST.map(function(p){ return {x:p[0] - p[2], y:p[1] - p[2], w:p[2]*2, h:p[2]*2}; }));
  var D = dv2, k = D ? Math.round(D.x/200) + ',' + Math.round(D.y/200) : ''; if(k !== ck){ ck = k; cell_ = D ? solid_.filter(function(b){ return Math.abs(b.x + b.w/2 - D.x) < 900 && Math.abs(b.y + b.h/2 - D.y) < 900; }) : []; } return cell_;
}
/* nothing stands here, so a tree may */
function free(x, y, m){ var i; if(near_(x, y) < 40 + m) return false; var L = seek(x, y); for(i=0; i<L.length; i++) if(Math.abs(L[i].lat) < L[i].r.half + m) return false; function hit(b){ return x > b.x - m && x < b.x + b.w + m && y > b.y - m && y < b.y + b.h + m; } return !BLD.some(hit) && !MP.some(hit) && !LAWN.some(function(b){ return b[5] && hit({x:b[0], y:b[1], w:b[2], h:b[3]}); }) && !POST.some(function(p){ return hyp(p[0] - x, p[1] - y) < p[2] + m; }) && !(x > 800 && x < 1880 && y > -980 && y < -640) && !(x > 2920 && x < 3370 && y > -850 && y < -400) && Math.abs(x - W_(x, y)) > 60; }
function W_(x, y){ return x > -110 && x < -30 ? -70 : x > 3700 && x < 3780 ? 3740 : -9999; }
/* painted on the ground: x, y, w, h, color, 1 = no trees here */
var LAWN = [[-680, 340, 190, 130, '#d8b06a', 1], [-470, 330, 270, 250, '#5fae48', 1], [-560, 750, 270, 14, '#9aa2a9', 1], [-520, 734, 200, 40, '#9aa2a9', 1], [-910, 325, 80, 270, '#c8ccd0', 1], [-640, 850, 200, 80, '#8f969c', 1],
  [250, -1400, 520, 100, '#8f969c', 1], [-420, -1800, 560, 340, '#b5523b', 1], [-370, -1750, 460, 240, '#4fa33f', 1], [980, -1400, 220, 100, '#8f969c', 1], [2520, -1390, 520, 90, '#8f969c', 1], [3080, -1410, 310, 110, '#8f969c', 1], [3500, -1410, 560, 110, '#8f969c', 1], [2540, -1200, 840, 30, '#c8ccd0', 1],
  [4350, -860, 100, 380, '#c8ccd0', 1], [4600, -900, 260, 420, '#6fbf52', 1], [4350, 500, 640, 540, '#c9cfd4', 1], [4380, 1070, 560, 270, '#c4683a', 1], [6600, 0, 420, 420, '#aab1b6', 1], [1930, -3640, 560, 60, '#8f969c', 1]];

/* ============================ THE GROUND ============================ */
function paint(F, xm){
  var W = '#f4f6f8', Y = '#ffcf33', tar = '#5f6870', walk = '#c8ccd0', i;
  LAWN.forEach(function(q){ F.flat(q[0], q[1], q[2], q[3], xm && /^#(4f|5f|6f)/.test(q[4]) && q[4] !== '#5f6870' ? '#dbe8ee' : q[4]); });
  // stalls
  [[-630, 855, 9], [260, -1392, 23], [990, -1392, 9], [2530, -1382, 22], [3510, -1402, 24], [4356, -850, 0]].forEach(function(q){ for(i=0; i<=q[2]; i++) F.flat(q[0] + i*22, q[1], 1.6, 44, W); });
  drives().forEach(function(q){ F.flat(q.x - 1.5, q.y - 1.5, q.w + 3, q.h + 3, '#9a958a'); F.flat(q.x, q.y, q.w, q.h, '#c9c3b6'); if(q.v[1]) for(i=18; i<q.h; i+=22) F.flat(q.x, q.y + i, q.w, 1, '#a9a396'); else for(i=18; i<q.w; i+=22) F.flat(q.x + i, q.y, 1, q.h, '#a9a396'); });
  // the football field and the running track, the soccer field, the college green
  for(i=0; i<=10; i++) F.flat(-370 + i*46, -1750, 2, 240, W); for(i=0; i<6; i++){ F.flat(-416 + i*8, -1796 + i*8, 552 - i*16, 1, '#f3d9c0'); F.flat(-416 + i*8, -1465 - i*8, 552 - i*16, 1, '#f3d9c0'); } [[-460, 340, 250, 2], [-460, 568, 250, 2], [-460, 340, 2, 230], [-212, 340, 2, 230], [-336, 340, 2, 230]].forEach(function(q){ F.flat(q[0], q[1], q[2], q[3], W); }); F.disc(-335, 455, 34, xm ? '#e6eff4' : '#6cc052', 0, 20);
  F.flat(4600, -700, 260, 12, '#ddd3bd'); F.flat(4724, -900, 12, 420, '#ddd3bd'); F.disc(4730, -694, 34, '#ddd3bd', 0, 18);
  // the Mars yard
  for(i=0; i<14; i++) F.disc(4410 + (i*137) % 500, 1095 + (i*89) % 220, 10 + i*7 % 22, i % 2 ? '#b0582e' : '#d57a48', 0, 12); F.disc(6900, 120, 110, '#8b9298', 0, 28); F.disc(6900, 120, 60, '#5b6268', 0, 24); F.flat(6790, 118, 60, 4, Y);
  // all sidewalks, then all roads, then the lines
  ROAD.forEach(function(r){ if(r.deck) return; strip(F, r, r.half + (r.trk ? 14 : 12), r.trk === 2 ? xm ? '#e9eef0' : '#8f7a4a' : r.trk ? '#d9dde0' : r.lim > 30 ? xm ? '#eef2f4' : '#a9b59a' : walk); }); ROAD.forEach(function(r){ if(!r.deck) strip(F, r, r.half, r.trk === 2 ? xm ? '#d9c7a8' : '#b98a55' : tar); });
  ROAD.forEach(function(r){ if(r.deck) return; if(r.trk === 2){ [-20, 20].forEach(function(o){ line(F, r, o, 7, '#a0733f', 0, 1); }); return; } if(r.trk){ line(F, r, -r.half + 5, 5, W, 0); line(F, r, r.half - 5, 5, '#d9302f', 1); line(F, r, r.half - 5, 5, W, 2); return; } line(F, r, -2.6, 2.2, Y, 0); line(F, r, 2.6, 2.2, Y, 0); if(r.lim > 30) [-1, 1].forEach(function(q){ line(F, r, q*(r.half - 8), 2.4, W, 0); }); });
  // where roads meet there are no lines
  nodes().forEach(function(n){ if(n.e.length > 1) F.disc(n.x, n.y, 52, tar, 0, 18); else F.disc(n.x, n.y, 60, tar, 0, 18); }); var o = get('oval'); if(o){ F.at(o.P[0].x, o.P[0].y, o.P[0].a); for(i=0; i<18; i++) for(var k=0; k<2; k++) F.flat(k*9, -90 + i*10, 9, 10, (i + k) % 2 ? '#ffffff' : '#1d232b'); F.off(); }
  // shadows of the freeway and the buildings
  ROAD.forEach(function(r){ if(r.deck && !r.rail) strip(F, r, r.half, xm ? '#cbd6dc' : '#66a14a', 1); }); ROAD.forEach(function(r){ if(!r.deck && !r.trk) r.P.forEach(function(p){ if(seek(p.x, p.y).some(function(z){ return z.r.ring && Math.abs(z.lat) < z.r.half + 40; })){ F.at(p.x, p.y, p.a); F.flat(-21, -r.half, 42, r.half*2, '#4a525a'); F.off(); } }); });
  BLD.concat(MP).forEach(function(b){ var d = Math.min(26, b.z*.4); F.flat(b.x - d, b.y - d*.6, b.w + d, b.h + d*.6, xm ? '#c9d6de' : '#5f9a48'); });
}
function edge(r, i, o){ var p = r.P[i]; return [p.x - Math.sin(p.a)*o, 0, p.y + Math.cos(p.a)*o]; }
function strip(F, r, w, c, low){ var n = r.P.length, i, j; c = F.col(c); for(i=0; i<(r.closed ? n : n - 1); i++){ j = (i + 1) % n; if(low && (r.P[i].y > 1480 || r.P[i].h < 1)) continue; F.quad(edge(r, i, -w), edge(r, j, -w), edge(r, j, w), edge(r, i, w), [0, 1, 0], c); } }
/* dash: 0 all along, 1 every other piece, 2 the pieces between */
function line(F, r, o, w, c, dash){ var n = r.P.length, i, j; c = F.col(c); for(i=0; i<(r.closed ? n : n - 1); i++){ if(dash && i % 2 === dash - 1) continue; j = (i + 1) % n; F.quad(edge(r, i, o - w/2), edge(r, j, o - w/2), edge(r, j, o + w/2), edge(r, i, o + w/2), [0, 1, 0], c); } }

/* ============================ THE PIECES ============================ */
var CH = null, CS = 1300;
/* what goes into each square of land. Every job is a function that paints into a mesh */
function chunks(){
  if(CH) return CH; var G = {}; CH = []; function put(x, y, f){ var k = Math.floor(x/CS) + ',' + Math.floor(y/CS); if(!G[k]){ G[k] = {id:k, x:(Math.floor(x/CS) + .5)*CS, y:(Math.floor(y/CS) + .5)*CS, L:[]}; CH.push(G[k]); } G[k].L.push(f); return f; }
  function mine_(x, y){ return MP.filter(function(p){ return x > p.x - 6 && x < p.x + p.w + 6 && y > p.y - 40 && y < p.y + p.h + 40; })[0] || null; }
  ROAD.forEach(function(r){ if(!r.deck || r.rail) return; var n = r.P.length, st = r.ring && LOW ? 2 : 1, i; for(i=0; i<(r.closed ? n : n - 1); i+=st) (function(i){ put(r.P[i].x, r.P[i].y, function(M){ slab(M, r, i, Math.min(i + st, r.closed ? 1e9 : n - 1) % n); }); })(i); });
  BLD.forEach(function(b){ put(b.x, b.y, function(M, xm){ box(M, b, xm); }).own = b; }); MP.forEach(function(p){ put(p.x, p.y, function(M, xm){ place(M, p, xm); }).own = p; }); extras(function(x, y, f){ put(x, y, f).own = mine_(x, y); }); if(window.Trip) Trip.world(function(x, y, f){ put(x, y, f); }); return CH;
}
function near2(r, i, o, h, no){ var e = edge(r, i, o); return seek(e[0], e[2]).some(function(q){ return q.r !== r && q.r.deck && (no || 1) && Math.abs(q.lat) < q.r.half - 2 && Math.abs(q.h - h) < 7; }); }
function slab(M, r, i, j){
  var p = r.P[i], q = r.P[j], w = r.half, c = '#6a737b', s = '#b9bfc4', T = 5, y = '#ffcf33', wh = '#f4f6f8', k, nn = [0, 1, 0]; if(r.ramp && !r.off && p.par && seek(p.x, p.y).some(function(z){ return z.r.off && Math.abs(z.lat) < 9; })) return; if(p.h < .3 && q.h < .3 && r.ramp) { flatp(-w, w, c, .15); return; }
  function P(z, o, dh){ return [z.x - Math.sin(z.a)*o, z.h + (dh || 0), z.y + Math.cos(z.a)*o]; } function flatp(a, b, col, dh){ M.quad(P(p, a, dh), P(q, a, dh), P(q, b, dh), P(p, b, dh), nn, M.col(col)); }
  flatp(-w, w, c, r.ramp ? p.par ? .7 : .25 : 0); if(p.h > 3){ M.quad(P(p, -w, -T), P(q, -w, -T), P(q, w, -T), P(p, w, -T), [0, -1, 0], M.col('#8f979d')); }
  [-1, 1].forEach(function(z){ var n = [-Math.sin(p.a)*z, 0, Math.cos(p.a)*z], gap = near2(r, i, z*(w + 3), p.h) || near2(r, j, z*(w + 3), q.h); if(p.h > 1) M.quad(P(p, z*w, -Math.min(T, p.h)), P(q, z*w, -Math.min(T, q.h)), P(q, z*w, 0), P(p, z*w, 0), n, M.col('#a4abb1')); if(gap || p.h < 5) return; M.quad(P(p, z*w, 0), P(q, z*w, 0), P(q, z*w, 9), P(p, z*w, 9), n, M.col(s)); M.quad(P(p, z*(w - 3), 0), P(q, z*(w - 3), 0), P(q, z*(w - 3), 9), P(p, z*(w - 3), 9), [-n[0], 0, -n[2]], M.col(s)); M.quad(P(p, z*(w - 3), 9), P(q, z*(w - 3), 9), P(q, z*w, 9), P(p, z*w, 9), nn, M.col('#d5dadd')); });
  if(r.ring){ flatp(-7, 7, '#8f979d', .4); flatp(-9.5, -7.5, y, .5); flatp(7.5, 9.5, y, .5); flatp(-99.5, -97.5, wh, .5); flatp(97.5, 99.5, wh, .5); if(i % 2 === 0 || LOW) [-68, -38, 38, 68].forEach(function(o){ var m = {x:lerp(p.x, q.x, .55), y:lerp(p.y, q.y, .55), a:p.a, h:lerp(p.h, q.h, .55)}; M.quad(P(p, o - 1.2, .5), P(m, o - 1.2, .5), P(m, o + 1.2, .5), P(p, o + 1.2, .5), nn, M.col(wh)); }); }
  else if(p.par){ flatp(w - 8, w - 6, wh, .95); if(i % 2) flatp(-w + 1, -w + 4.4, wh, .95); if(r.off && i % 9 === 4){ var ax = P(p, 0, 1), cx_ = Math.cos(p.a), sx_ = Math.sin(p.a), A_ = function(f, l){ return [ax[0] + cx_*f - sx_*l, p.h + 1, ax[2] + sx_*f + cx_*l]; }; M.quad(A_(-16, -2), A_(6, -2), A_(6, 2), A_(-16, 2), nn, M.col(wh)); M.tri(A_(6, -8), A_(22, 3), A_(6, 8), nn, M.col(wh)); } }
  else { flatp(-w + 6, -w + 8, y, .6); flatp(w - 8, w - 6, wh, .6); }
  // pillars, never on a road below
  if(p.h > 16 && i % (r.ring ? 4 : 7) === 0) (r.ring ? [-62, 62] : [0]).forEach(function(o){ var e = edge(r, i, o); if(near_(e[0], e[2]) < 58 || seek(e[0], e[2]).some(function(z){ return z.r !== r && z.r.deck && z.h < p.h - 8 && Math.abs(z.lat) < z.r.half + 10; })) return; M.cone(e[0], p.y > 1480 ? -6 : 0, p.h - T - 5, e[2], 8, 8, '#a9b0b5', LOW ? 6 : 10, 0); M.at(e[0], e[2], p.a, p.h - T - 6); M.box(-8, 8, 0, 6, r.ring ? -34 : -20, r.ring ? 34 : 20, '#9da5ab'); M.off(); });
  if(r.ring && i % 6 === 0){ [-1, 1].forEach(function(z){ var e = P(p, z*2, 0), f = P(p, z*30, 44); M.stick([e[0], p.h, e[2]], [e[0], p.h + 46, e[2]], 1.2, '#7d868e'); M.stick([e[0], p.h + 46, e[2]], f.map(function(v, k){ return k === 1 ? p.h + 47 : v; }), .9, '#7d868e'); M.em = 2; M.ball(f[0], p.h + 45, f[2], 3, '#fff3cf', 7, 5); M.em = 0; }); }
}
function wins(M, x, y, w, h, z, n){ var i, m = LOW ? 60 : 36, f, k; M.em = 2; for(f=0; f<Math.max(1, Math.floor((z - 8)/26)); f++){ var z0 = 12 + f*26, z1 = z0 + 13; if(z1 > z - 4) break; k = Math.max(1, Math.floor(w/m)); for(i=0; i<k; i++){ var c = x + w*(i + .5)/k; M.quad([c - 8, z0, y - .8], [c + 8, z0, y - .8], [c + 8, z1, y - .8], [c - 8, z1, y - .8], [0, 0, -1], M.col('#a9d8f2')); M.quad([c - 8, z0, y + h + .8], [c + 8, z0, y + h + .8], [c + 8, z1, y + h + .8], [c - 8, z1, y + h + .8], [0, 0, 1], M.col('#a9d8f2')); } k = Math.max(1, Math.floor(h/m)); for(i=0; i<k; i++){ c = y + h*(i + .5)/k; M.quad([x - .8, z0, c - 8], [x - .8, z0, c + 8], [x - .8, z1, c + 8], [x - .8, z1, c - 8], [-1, 0, 0], M.col('#a9d8f2')); M.quad([x + w + .8, z0, c - 8], [x + w + .8, z0, c + 8], [x + w + .8, z1, c + 8], [x + w + .8, z1, c - 8], [1, 0, 0], M.col('#a9d8f2')); } } M.em = 0; }
function snow(c, xm){ return xm ? '#f4f8fa' : c; }
function box(M, b, xm){
  M.box(b.x, b.x + b.w, 0, b.z, b.y, b.y + b.h, b.c); wins(M, b.x, b.y, b.w, b.h, b.z); if(b.g){ M.gable(b.x, b.x + b.w, b.z, 24, b.y, b.y + b.h, snow(b.r, xm), b.c); var c = b.x + b.w/2, d = b.y + b.h/2; M.box(b.x + b.w - 20, b.x + b.w - 10, b.z, b.z + 26, b.y + 12, b.y + 22, '#a0523d'); if(b.w >= b.h){ M.box(c - 23, c - 9, 0, 22, b.y - 1.4, b.y + b.h + 1.4, '#7a4a2a'); } else M.box(b.x - 1.4, b.x + b.w + 1.4, 0, 22, d - 23, d - 9, '#7a4a2a'); drives().forEach(function(q){ if(q.b !== b) return; var u = q.v[1] ? q.x + 13 : q.y + 13, e = q.v[1] ? q.v[1] > 0 ? b.y + b.h : b.y : q.v[0] > 0 ? b.x + b.w : b.x, s = q.v[0] + q.v[1], k; if(q.v[1]) M.box(u - 11.5, u + 11.5, 0, 21, Math.min(e, e + s*1.2), Math.max(e, e + s*1.2), '#ffffff'); else M.box(Math.min(e, e + s*1.2), Math.max(e, e + s*1.2), 0, 21, u - 11.5, u + 11.5, '#ffffff'); for(k=5; k<21; k+=5){ if(q.v[1]) M.box(u - 11.5, u + 11.5, k, k + .7, Math.min(e, e + s*1.7), Math.max(e, e + s*1.7), '#b4bac0'); else M.box(Math.min(e, e + s*1.7), Math.max(e, e + s*1.7), k, k + .7, u - 11.5, u + 11.5, '#b4bac0'); } }); if(b.d % 3 === 0){ M.cone(b.x - 12, 0, 8, b.y + b.h + 10, 7, 9, xm ? '#ffffff' : '#4a9d4c', 7); } }
  else { M.box(b.x - 3, b.x + b.w + 3, b.z, b.z + 4, b.y - 3, b.y + b.h + 3, snow(b.r, xm)); }
}
/* the words on the front: face n, s or w */
function name_(M, p, t, z, size){ var f = p.face || 's', w = t.length*size*.93 + 14, cx = p.x + p.w/2, cy = p.y + p.h/2, a = f === 's' ? -Math.PI/2 : f === 'n' ? Math.PI/2 : 0, X_ = f === 'w' ? p.x - 4 : cx, Y_ = f === 's' ? p.y + p.h + 4 : f === 'n' ? p.y - 4 : cy; if(!t) return; M.at(X_, Y_, a); M.box(-1, 2.5, z, z + size*1.9, -w/2, w/2, p.rc || '#2d4a86'); M.off(); M.text(t, X_, z + size*.95, Y_, a, size, '#ffffff', 1.6); }
function door(M, p, c){ var f = p.face || 's', cx = p.x + p.w/2, cy = p.y + p.h/2; if(f === 'w') M.box(p.x - 2.4, p.x, 0, 27, cy - 14, cy + 14, c); else M.box(cx - 14, cx + 14, 0, 27, f === 's' ? p.y + p.h : p.y - 2.4, f === 's' ? p.y + p.h + 2.4 : p.y, c); }
function place(M, p, xm){
  var x = p.x, y = p.y, w = p.w, h = p.h, z = p.z, cx = x + w/2, cy = y + h/2, c = p.c || '#e8c79a', r = p.rc || '#b5523b', i, k = p.k, t = p.sign || SIGN[p.id]; M.wall = 1;
  if(k === 'church'){ M.box(x, x + w, 0, z, y, y + h, c); wins(M, x, y, w, h, z); M.gable(x, x + w, z, 44, y, y + h, snow(r, xm), c); M.box(cx - 17, cx + 17, 0, 92, y - 26, y + 8, c); M.cone(cx, 92, 146, y - 9, 24, 1, snow(r, xm), 4); M.box(cx - 1.4, cx + 1.4, 144, 166, y - 10.4, y - 7.6, '#ffd479'); M.box(cx - 7, cx + 7, 155, 158, y - 10.4, y - 7.6, '#ffd479'); M.box(cx - 9, cx + 9, 0, 28, y - 28, y - 26, '#7a4a2a'); M.em = 2; M.ball(cx, 62, y - 26, 9, '#ffb84f', 12, 8, 0, 1, 9, 1.5); M.em = 0; return; }
  if(k === 'onion'){ M.box(x, x + w, 0, z, y, y + h, '#ffffff'); wins(M, x, y, w, h, z); M.box(x - 3, x + w + 3, z, z + 5, y - 3, y + h + 3, snow('#3f8f6a', xm)); [[cx, cy, 24, 74, 1.5], [x + 22, y + 22, 13, 46, 1], [x + w - 22, y + 22, 13, 46, 1], [x + 22, y + h - 22, 13, 46, 1], [x + w - 22, y + h - 22, 13, 46, 1]].forEach(function(q, n){ var b = z + q[3], g = n ? '#2f6fc0' : '#f0bd3f', s = q[2]; M.cone(q[0], z, b, q[1], s*.72, s*.72, '#ffffff', 12); M.lathe(q[0], q[1], [[s*.72, b], [s*1.05, b + s*.5], [s*1.0, b + s], [s*.6, b + s*1.6], [s*.18, b + s*2.1], [0, b + s*2.4]], g); var e = b + s*2.35; M.box(q[0] - .9, q[0] + .9, e, e + 15*q[4], q[1] - .9, q[1] + .9, '#ffd479'); M.box(q[0] - 5*q[4], q[0] + 5*q[4], e + 9*q[4], e + 9*q[4] + 1.8, q[1] - .9, q[1] + .9, '#ffd479'); M.box(q[0] - 3*q[4], q[0] + 3*q[4], e + 12*q[4], e + 12*q[4] + 1.4, q[1] - .9, q[1] + .9, '#ffd479'); }); door(M, p, '#7a4a2a'); return; }
  M.box(x, x + w, 0, z, y, y + h, c); M.box(x - 3, x + w + 3, z, z + 5, y - 3, y + h + 3, snow(r, xm));
  if(k === 'factory'){ for(i=0; i<Math.floor(w/70); i++){ var a = x + 14 + i*70; M.box(a, a + 46, z + 5, z + 20, y + 14, y + h - 14, '#cfd8de'); M.em = 2; M.quad([a, z + 7, y + h - 13], [a + 46, z + 7, y + h - 13], [a + 46, z + 18, y + h - 13], [a, z + 18, y + h - 13], [0, 0, 1], M.col('#a9d8f2')); M.em = 0; } [30, 66].forEach(function(o, n){ M.cone(x + w - o, z, z + 92 - n*18, y + 34, 11, 8, '#c9653f', 14); M.cone(x + w - o, z + 76 - n*18, z + 84 - n*18, y + 34, 9.4, 9.2, '#ffffff', 14, 0); });
    for(i=0; i<4; i++){ a = x + w*(i + .5)/4; if(Math.abs(a - cx) > 40) M.box(a - 22, a + 22, 6, 36, y + h, y + h + 2, '#7d8a94'); } wins(M, x, y, w, 4, z); }
  else wins(M, x, y, w, h, z);
  if(k === 'store'){ M.box(cx - 70, cx + 70, 0, z + 30, y + h, y + h + 8, r); M.em = 2; M.box(cx - 52, cx + 52, 0, 34, y + h + 8, y + h + 9, '#cfeaf7'); M.em = 0; M.text(t, cx, z + 8, y + h + 9, -Math.PI/2, 15, '#ffffff', .8); M.text('EVERYTHING BY THE BOX', cx, z - 14, y + h + 9, -Math.PI/2, 5.4, '#ffe9a8', .8); }
  else name_(M, p, t, z - (k === 'repair' ? 13 : 17), k === 'shop' || k === 'repair' ? 8 : 9.5); if(k !== 'store') door(M, p, k === 'lab' ? '#8fc6e6' : '#5a3d2e');
  if(k === 'repair'){ [x + 28, x + w - 28].forEach(function(o){ M.box(o - 20, o + 20, 0, 28, y + h, y + h + 1.4, '#cfd6db'); for(i=1; i<4; i++) M.box(o - 20, o + 20, i*7 - .4, i*7 + .4, y + h + 1.4, y + h + 2, '#8a939b'); }); for(i=0; i<4; i++) M.wheel(x + w + 14, 5 + i*5, y + 70, 9, 2.4, '#23272d'); M.wheel(x + w + 14, 9, y + 70, 9, 3, '#23272d'); }
  if(k === 'school'){ var fx = p.face === 'w' ? x - 34 : x + w + 24, fy = p.face === 'w' ? y + 20 : y + h - 10; M.cone(fx, 0, 86, fy, 1.4, 1, '#e8ecef', 8); M.box(fx, fx + 26, 70, 84, fy - .6, fy + .6, '#d9302f'); M.box(fx, fx + 11, 77, 84, fy - .8, fy + .8, '#2f4f9e'); [0, 1].forEach(function(q){ var bx = p.face === 'w' ? x - 62 : x + 30 + q*90, by = p.face === 'w' ? y + 130 + q*76 : y + h + 60; M.at(bx, by, p.face === 'w' ? Math.PI/2 : 0); M.box(-30, 30, 5, 27, -10, 10, '#ffc21a'); M.box(30, 38, 5, 18, -9, 9, '#ffc21a'); M.box(-28, 26, 17, 24, -10.4, 10.4, '#2b3640'); [-18, 22].forEach(function(u){ [-10, 10].forEach(function(v){ M.wheel(u, 5, v, 5, 1.4, '#23272d'); }); }); M.off(); }); }
  if(k === 'college'){ for(i=0; i<7; i++) M.cone(x - 18, 0, z - 6, y + 90 + i*20, 4.4, 3.8, '#fff8ea', 10); M.box(x - 26, x, z - 6, z + 4, y + 76, y + h - 76, '#fff8ea'); M.gable(x - 26, x + 6, z + 4, 22, y + 76, y + h - 76, '#fff8ea', '#fff8ea', 2); M.lathe(cx, cy, [[46, z + 4], [46, z + 18], [40, z + 36], [24, z + 52], [0, z + 60]], '#5fae9a'); M.ball(cx, z + 64, cy, 5, '#ffd479'); }
  if(k === 'lab'){ M.cone(cx, z + 4, z + 14, cy - 60, 34, 34, '#dfe6ea', 16); M.lathe(cx, cy - 60, [[4, z + 14], [20, z + 22], [32, z + 36]], '#ffffff'); M.stick([cx, z + 18, cy - 60], [cx, z + 46, cy - 60], 1.4, '#8a939b'); M.box(x - 2, x + 1, 32, 36, y + 6, y + h - 6, '#d9302f'); }
  if(k === 'shop' && p.id === 'diner'){ M.em = 3; for(i=0; i<w; i+=14) M.ball(x + i, z + 6, y - 4, 2, i % 28 ? '#ffd23f' : '#ff5a8a', 6, 4); M.em = 0; } if(p.id === 'bank') for(i=0; i<4; i++) M.cone(x + 20 + i*30, 0, z - 18, y - 8, 4, 4, '#ffffff', 10);
}
function extras(put){
  // boards over the freeway, a little before every cloverleaf, and the loops themselves
  var r = get('ring');
  function board(at, d, n, sub, ar){ var e = EXITS[n], g = pos(r, at, 0), a = d > 0 ? g.a : g.a + Math.PI; put(g.x, g.y, function(M){ M.at(g.x, g.y, a, g.h); M.box(-2, 2, 0, 88, 150, 154, '#8a939b'); M.box(-2, 2, 0, 88, 2, 5, '#8a939b'); M.box(-1.4, 1.4, 84, 88, 2, 154, '#8a939b'); M.box(-3, -1, 42, 88, 14, 146, '#1f7a45'); M.box(-3.3, -2.9, 86.2, 87.2, 15, 145, '#ffffff'); M.box(-3.3, -2.9, 42.8, 43.8, 15, 145, '#ffffff'); M.box(-3, -1, 88, 104, 92, 146, '#ffc21a'); M.off(); function w(t, m, h, z, c){ M.text(t, g.x - Math.sin(a)*m, g.h + h, g.y + Math.cos(a)*m, a, z, c, 4); } w('EXIT ' + n, 119, 96, 9.4, '#1c2430'); w(e.t[0], 80, 75, 11.6, '#ffffff'); w(e.t[1], 80, 60, 9.6, '#ffffff'); w(sub, ar ? 122 : 80, 49.4, 6.6, '#ffe27a'); }); }
  X.forEach(function(q){ [1, -1].forEach(function(d){ var c = q.s, A = q.ex[d > 0 ? 0 : 1], B = q.ex[d > 0 ? 1 : 0]; board(c - d*2500, d, A, 'NEW LANE SOON', 0); board(c - d*1640, d, A, 'THIS LANE ↗', 1); board(c - d*1010, d, A, 'THIS LANE ↗', 1); board(c - d*640, d, B, 'NEXT ON THE RIGHT', 0); board(c - d*60, d, B, 'THIS LANE ↗', 1); }); });
  // where the ramps up to the freeway begin
  ROAD.forEach(function(o){ if(!o.ramp || o.off) return; var p = pos_(o, 26, 44), a = o.P[1].a, t = 'LOOP FREEWAY ↗', w = 104; put(p.x, p.y, function(M){ M.cone(p.x, 0, 44, p.y, 1.5, 1.5, '#8d98a2', 6, 0); M.at(p.x, p.y, a); M.box(-1.6, 0, 38, 53, -w/2, w/2, '#1f7a45'); M.off(); M.text(t, p.x, 45.5, p.y, a, 7.4, '#ffffff', 2.2); }); });
  // speed signs, and the names of the roads where they begin
  ROAD.forEach(function(r){ if(r.deck || r.trk) return; [[90, 1], [r.L - 90, -1]].forEach(function(e){ if(r.L < 300) return; var p = pos_(r, e[0], e[1]*(r.half + 16)), a = r.P[clamp(Math.round(e[0]/r.D), 0, r.P.length - 1)].a + (e[1] < 0 ? Math.PI : 0), t = r.n.toUpperCase(), w = t.length*5.8 + 8; if(near_(p.x, p.y) < 42) return; put(p.x, p.y, function(M){ M.cone(p.x, 0, 38, p.y, 1.3, 1.3, '#8d98a2', 6, 0); M.at(p.x, p.y, a); M.box(-1.6, 0, 38, 49, -w/2, w/2, '#1f7a45'); M.box(-1.6, 0, 16, 36, -8, 8, '#ffffff'); M.off(); M.text(t, p.x, 43.5, p.y, a, 6.2, '#ffffff', 2.2); M.text('' + r.lim, p.x, 26, p.y, a, 9, '#1c2430', 2.2); }); }); });
  // the towers and cables of the bay bridge
  [900, 2800].forEach(function(x){ var g = null; r.P.forEach(function(p){ if(p.y > RS - 5 && (!g || Math.abs(p.x - x) < Math.abs(g.x - x))) g = p; }); put(g.x, g.y, function(M){ var o = '#c8452f', T = g.h + 230, i; [-1, 1].forEach(function(z){ var v = g.y + z*114; M.box(g.x - 9, g.x + 9, -10, T, v - 6, v + 6, o); M.stick([g.x, T - 4, v], [g.x - 760, H + 14, v], 1.8, o); M.stick([g.x, T - 4, v], [g.x + 760, H + 34, v], 1.8, o); for(i=1; i<(LOW ? 5 : 10); i++){ var u = i/(LOW ? 5 : 10); [-1, 1].forEach(function(s){ var X_ = g.x + s*760*u, e = seek(X_, g.y)[0], hh = e ? e.h : H; M.stick([X_, T - 4 + ((s < 0 ? H + 14 : H + 34) - T + 4)*u, v], [X_, hh + 8, v], .7, '#d9715c'); }); } }); [g.h + 60, g.h + 130, T - 14].forEach(function(h){ M.box(g.x - 6, g.x + 6, h, h + 10, g.y - 114, g.y + 114, o); }); M.em = 3; M.ball(g.x, T + 4, g.y - 114, 4, '#ff4d4d', 7, 5); M.ball(g.x, T + 4, g.y + 114, 4, '#ff4d4d', 7, 5); M.em = 0; }); });
  // X signs where a road crosses the rails
  [[90, -620, 1], [3740, 1370, 0]].forEach(function(q){ put(q[0], q[1], function(M){ M.at(q[0], q[1], q[2] ? 0 : Math.PI/2); M.flat(-52, -24, 104, 48, '#8a6f52', 2); M.off(); [0, Math.PI].forEach(function(a){ M.at(q[0], q[1], a + (q[2] ? Math.PI/2 : 0)); M.cone(-70, 0, 44, 62, 1.4, 1.4, '#8d98a2', 6, 0); M.stick([-71.4, 36, 53], [-71.4, 52, 71], 1.9, '#ffffff'); M.stick([-71.6, 52, 53], [-71.6, 36, 71], 1.9, '#ffffff'); M.em = 3; M.ball(-72, 30, 57, 3, '#ff3a3a', 7, 5); M.ball(-72, 30, 67, 3, '#ff3a3a', 7, 5); M.em = 0; M.off(); }); }); });
  // the space lab: a big rocket on show, dishes, a fountain
  put(4960, 640, function(M){ [[4960, 640], [4960, 760]].forEach(function(q){ M.cone(q[0], 0, 34, q[1], 10, 6, '#dfe6ea', 12); M.lathe(q[0], q[1], [[3, 34], [22, 42], [38, 60], [40, 63], [36, 62], [18, 47], [0, 42]], '#ffffff', LOW ? 10 : 20); M.stick([q[0], 42, q[1]], [q[0], 74, q[1]], 1, '#8a939b'); M.ball(q[0], 75, q[1], 3, '#d9302f', 8, 6); }); });
  put(4785, 675, function(M){ M.box(4760, 4810, 8, 170, 750, 752, '#aab8c2'); M.text('STAR CANYON', 4785, 176, 752, -Math.PI/2, 12, '#1f4e8c', 1); M.text('SPACE LAB', 4785, 158, 752, -Math.PI/2, 12, '#1f4e8c', 1); M.at(4718, 675, 0); M.box(-2, 0, 8, 150, -34, 34, '#aab8c2'); M.off(); M.text('ROBOTS', 4545, 40, 890, Math.PI/2, 9, '#1d4a48', 2); M.text('AI + PLANETS', 4805, 42, 890, Math.PI/2, 9, '#ffffff', 2); });
  put(4600, 1200, function(M){ for(var i=0; i<16; i++) M.ball(4410 + (i*151) % 500, 2, 1090 + (i*83) % 230, 5 + i*5 % 9, i % 2 ? '#9a4a26' : '#b8623a', 7, 5); M.box(4380, 4940, 0, 3, 1068, 1071, '#d9dde0'); M.box(4380, 4940, 0, 3, 1339, 1342, '#d9dde0'); M.box(4376, 4379, 14, 34, 1160, 1250, '#7a2f18'); M.box(4376, 4379, 0, 14, 1166, 1170, '#8a939b'); M.box(4376, 4379, 0, 14, 1240, 1244, '#8a939b'); M.text('MARS YARD', 4376, 24, 1205, 0, 10, '#ffffff', 1); });
  // the launch tower
  put(6960, 120, function(M){ var i; [[6950, 110], [6970, 110], [6950, 130], [6970, 130]].forEach(function(q){ M.stick([q[0], 0, q[1]], [q[0], 250, q[1]], 1.8, '#c8452f'); }); for(i=0; i<10; i++){ M.stick([6950, i*25, 110], [6970, i*25 + 25, 110], .9, '#d9715c'); M.stick([6950, i*25, 130], [6970, i*25 + 25, 130], .9, '#d9715c'); M.stick([6950, i*25 + 25, 110], [6950, i*25 + 25, 130], .9, '#d9715c'); M.stick([6970, i*25 + 25, 110], [6970, i*25 + 25, 130], .9, '#d9715c'); } M.box(6922, 6952, 150, 156, 116, 124, '#c8452f'); M.em = 3; M.ball(6960, 254, 120, 4, '#ff4d4d', 7, 5); M.em = 0; M.box(6872, 6928, 0, 6, 92, 148, '#7d868e'); });
  // the tanks of the bottling plant, trucks at the doors, the bottle on the roof
  put(2470, -1560, function(M){ [[2470, -1560, 28, 96, '#4aa3df'], [2470, -1480, 28, 96, '#ffffff'], [2500, -1640, 22, 70, '#ffd23f']].forEach(function(q){ M.cone(q[0], 0, q[3], q[1], q[2], q[2], q[4], 18); M.ball(q[0], q[3], q[1], q[2], q[4], 16, 6, 0, .5, 10); }); M.stick([2498, 60, -1520], [2560, 60, -1520], 3, '#aab4bb'); M.text('PLASTIC', 2500, 44, -1618, -Math.PI/2, 7, '#1c2430', 1); });
  put(2780, -1500, function(M, xm){ M.lathe(2700, -1500, [[24, 66], [27, 70], [27, 120], [23, 134], [11, 150], [10, 164]], '#8fd8f2', LOW ? 10 : 20); M.lathe(2700, -1500, [[27.6, 84], [27.6, 112]], '#e84a6a', LOW ? 10 : 20); M.cone(2700, 163, 176, -1500, 12, 12, '#ffffff', 16); truck(M, 2620, -1352, '#2f7fc0'); truck(M, 2930, -1352, '#2f7fc0'); truck(M, 3620, -1372, '#c22a2a'); truck(M, 3165, -1376, '#b5652f'); });
  put(3390, -1560, function(M){ M.cone(3390, 0, 60, -1560, 5, 5, '#8a939b', 10); M.lathe(3390, -1560, [[0, 60], [20, 62], [26, 78], [20, 94], [0, 96]], '#c98a4a', 18); [[-8, 97], [6, 97], [0, 97]].forEach(function(q, i){ M.ball(3390 + q[0], 94, -1560 + (i - 1)*9, 3.4, '#5a3420', 7, 5); }); });
  // fields: goals, seats, the oval's grandstand
  put(-140, -1630, function(M){ [[-392, 1], [112, -1]].forEach(function(q){ M.cone(q[0], 0, 18, -1630, 1.6, 1.6, '#ffd23f', 8); M.box(q[0] - 1, q[0] + 1, 18, 20, -1650, -1610, '#ffd23f'); M.box(q[0] - 1, q[0] + 1, 20, 62, -1651, -1649, '#ffd23f'); M.box(q[0] - 1, q[0] + 1, 20, 62, -1611, -1609, '#ffd23f'); }); for(var i=0; i<5; i++) M.box(-330, 50, i*7, i*7 + 7, -1846 - i*0 + i*-9, -1837 + i*-9, i % 2 ? '#c9d1d8' : '#4a78c2'); [[-458, -1], [-214, 1]].forEach(function(q){ M.box(q[0] - 1, q[0] + 1, 0, 22, 430, 432, '#ffffff'); M.box(q[0] - 1, q[0] + 1, 0, 22, 478, 480, '#ffffff'); M.box(q[0] - 1, q[0] + 1, 20, 22, 430, 480, '#ffffff'); }); });
  put(2100, -3700, function(M){ for(var i=0; i<8; i++) M.box(1960, 2240, i*7, i*7 + 7, -3700 - i*10, -3690 - i*10, i % 2 ? '#d9302f' : '#ffffff'); });
  [['oval', 'SPEEDWAY'], ['trail', 'OFF-ROAD TRAIL']].forEach(function(q){ var o = get(q[0]), e = q[0] === 'oval' ? [2100, -3215, -Math.PI/2] : [190, -3080, Math.PI], w = q[1].length*8.4 + 12; if(!o) return; put(e[0], e[1], function(M){ M.at(e[0], e[1], e[2]); M.box(-3, 3, 0, 70, -62, -56, '#e8ecef'); M.box(-3, 3, 0, 70, 56, 62, '#e8ecef'); M.box(-3, 3, 66, 88, -Math.max(w/2, 62), Math.max(w/2, 62), q[0] === 'oval' ? '#d9302f' : '#c2703a'); M.off(); M.text(q[1], e[0], 77, e[1], e[2], 9, '#ffffff', 3.4); }); });
  // the clock tower of the college
  put(4600, -620, function(M){ M.box(4586, 4614, 0, 130, -634, -606, '#b5673f'); M.pyramid(4582, 4618, 130, 34, -638, -602, '#3f6a78'); M.em = 2; M.box(4585, 4586, 100, 120, -630, -610, '#fff6d8'); M.box(4614, 4615, 100, 120, -630, -610, '#fff6d8'); M.em = 0; M.stick([4584.5, 110, -620], [4584.5, 117, -620], .7, '#22262e'); M.stick([4584.5, 110, -620], [4584.5, 110, -614], .7, '#22262e'); });
}
function truck(M, x, y, c){ M.at(x, y, Math.PI/2); M.box(-46, 24, 8, 42, -14, 14, '#f4f6f8'); M.box(-46, 24, 18, 26, -14.4, 14.4, c); M.box(26, 46, 6, 30, -13, 13, c); M.box(38, 46.6, 18, 27, -11, 11, '#a9d8f2'); [-36, -22, 34].forEach(function(u){ [-13, 13].forEach(function(v){ M.wheel(u, 6, v, 6, 1.6, '#23272d'); }); }); M.off(); }
/* trees out there */
var TREES = null;
function trees(){ if(TREES) return TREES; TREES = []; var i, x, y, n = LOW ? 150 : 420; for(i=0; i<n; i++){ x = -3300 + (i*1237.7) % 10400; y = -4600 + (i*797.3 + i*i*7.7) % 5980; if(x > -260 && x < 3860 && y > -760 && y < 1500) continue; if(!free(x, y, 34)) continue; TREES.push([x, y, .8 + (i*37 % 10)/14]); } return TREES; }

/* ============================ THINGS THAT MOVE ============================ */
var rover = {x:4600, y:1200, a:0, i:0}, ROV = [[4450, 1110], [4880, 1120], [4860, 1300], [4640, 1210], [4460, 1300]], rocket = {t:-1}, plume = 0;
function launch(){ if(rocket.t >= 0) return false; rocket.t = 0; Audio_.noise(6, 90, .5, .5, 'lowpass'); return true; }
function move(dt){
  var q = ROV[rover.i], a = Math.atan2(q[1] - rover.y, q[0] - rover.x), d = hyp(q[0] - rover.x, q[1] - rover.y); if(d < 14) rover.i = (rover.i + 1) % ROV.length; else { rover.a += clamp(wrapA(a - rover.a), -dt, dt); if(Math.abs(wrapA(a - rover.a)) < .5){ rover.x += Math.cos(rover.a)*16*dt; rover.y += Math.sin(rover.a)*16*dt; } }
  if(rocket.t >= 0){ rocket.t += dt; if(rocket.t > 26) rocket.t = -1; }
}
function rocketH(){ var t = rocket.t; return t < 0 ? 6 : t < 3 ? 6 + Math.random()*.8 : 6 + 14*(t - 3)*(t - 3)*(1 + (t - 3)*.12); }
function parts(t, xm){ var L = [{k:'mt:rover', x:rover.x, y:rover.y, h:0, a:rover.a, p:0, c:['#ffffff']}], h = rocketH(), i; if(rocket.t < 16 && !(window.Space && Space.out)) L.push({k:'mt:rocket', x:6900, y:120, h:h, a:0, p:0, c:['#ffffff']}); if(rocket.t > 1.5 && rocket.t < 16){ L.push({k:'mt:fire', x:6900, y:120, h:h, a:t*9, p:0, s:1 + Math.sin(t*40)*.15, c:['#ffd23f']}); for(i=0; i<(LOW ? 6 : 14); i++) L.push({k:'rail:puff', x:6900 + Math.cos(i*2.4)*(30 + rocket.t*8), y:120 + Math.sin(i*2.4)*(30 + rocket.t*8), h:10 + (i % 4)*9, a:0, p:0, s:2.4 + rocket.t*.25, c:['#ffffff']}); for(i=1; i<(LOW ? 5 : 11); i++) if(h - i*46 > 20) L.push({k:'rail:puff', x:6900 + Math.sin(i*3)*6, y:120, h:h - i*46, a:0, p:0, s:1.6 + i*.3, c:['#ffffff']}); } if(window.Trip) L = L.concat(Trip.parts(t)); return L; }
function mesh(M, k, low){ var i; if(k.indexOf('mt:tr') === 0) return window.Trip && Trip.mesh(M, k);
  if(k === 'mt:rover'){ M.box(-13, 13, 9, 15, -9, 9, '#e8ecef'); M.box(-14, 12, 15, 16.4, -11, 11, '#22355f'); M.stick([9, 15, 4], [9, 30, 4], 1, '#c9d1d8'); M.box(6, 13, 29, 34, 0, 8, '#ffffff'); M.ball(13, 31.5, 2.4, 1.3, '#22262e', 7, 5); M.ball(13, 31.5, 5.8, 1.3, '#22262e', 7, 5); M.stick([13, 11, -4], [22, 15, -4], .8, '#8a939b'); M.stick([22, 15, -4], [26, 6, -4], .8, '#8a939b'); [-11, 0, 11].forEach(function(x){ [-11, 11].forEach(function(z){ M.wheel(x, 4.6, z, 4.6, 2, '#2b3138', '#d9dee2'); }); }); }
  else if(k === 'mt:rocket'){ M.lathe(0, 0, [[17, 0], [17, 120], [16, 150], [10, 178], [3, 196], [0, 200]], '#ffffff', LOW ? 12 : 22); M.lathe(0, 0, [[17.4, 40], [17.4, 50]], '#1f4e8c', 22); M.lathe(0, 0, [[17.4, 118], [17.4, 124]], '#d9302f', 22); M.lathe(0, 0, [[15, -5], [11, 0]], '#4a525a', 16); [-1, 1].forEach(function(z){ M.lathe(0, z*25, [[8.4, 0], [8.4, 92], [5, 104], [0, 112]], '#f0c36a', LOW ? 9 : 16); }); for(i=0; i<4; i++) M.box(i < 2 ? (i ? 15 : -27) : -1, i < 2 ? (i ? 27 : -15) : 1, 0, 26, i < 2 ? -1 : i === 2 ? 15 : -27, i < 2 ? 1 : i === 2 ? 27 : -15, '#1f4e8c'); M.em = 2; M.ball(16.4, 138, 0, 4, '#8fd0ee', 10, 7, 0, 1, 4, 4); M.em = 0; }
  else if(k === 'mt:fire'){ M.em = 1; M.cone(0, -70, 0, 0, 1, 12, '#ffb02e', 12, 0); M.cone(0, -44, 0, 0, 1, 7, '#fff2b8', 12, 0); M.cone(0, -36, 0, 25, 1, 6, '#ffb02e', 10, 0); M.cone(0, -36, 0, -25, 1, 6, '#ffb02e', 10, 0); M.em = 0; }
}

/* ============================ FLAT TOWN AND MAP ============================ */
function flat(g, sx, sy, z){
  var i; g.lineCap = 'round'; function draw(r, w, c){ g.strokeStyle = c; g.lineWidth = Math.max(1, w*z); g.beginPath(); r.P.forEach(function(p, i){ g[i ? 'lineTo' : 'moveTo'](sx(p.x), sy(p.y)); }); if(r.closed) g.closePath(); g.stroke(); }
  LAWN.forEach(function(q){ g.fillStyle = q[4]; g.fillRect(sx(q[0]), sy(q[1]), q[2]*z, q[3]*z); }); g.fillStyle = '#c9c3b6'; drives().forEach(function(q){ g.fillRect(sx(q.x), sy(q.y), q.w*z, q.h*z); }); ROAD.forEach(function(r){ if(!r.deck) draw(r, r.half*2, r.trk === 2 ? '#b98a55' : '#5f6870'); }); ROAD.forEach(function(r){ if(!r.deck && !r.trk) draw(r, 3, '#ffcf33'); });
  BLD.concat(MP).forEach(function(b){ g.fillStyle = b.r || b.roof; roundRect(g, sx(b.x), sy(b.y), b.w*z, b.h*z, 6*z); g.fill(); if(b.ic){ g.font = Math.round(40*z) + 'px serif'; g.textAlign = 'center'; g.fillText(b.ic, sx(b.x + b.w/2), sy(b.y + b.h/2) + 12*z); } });
  ROAD.forEach(function(r){ if(r.deck && !r.rail){ draw(r, r.half*2 + 6, '#c9cfd4'); draw(r, r.half*2, '#6a737b'); } }); draw(get('ring'), 5, '#ffcf33');
}
function onMap(line, k){ ROAD.forEach(function(r){ if(r.rail) return; var L = r.P.filter(function(p, i){ return i % 2 === 0 || i === r.P.length - 1; }).map(function(p){ return [p.x, p.y]; }); if(r.closed) L.push(L[0]); r.L_ = L; }); ROAD.forEach(function(r){ if(!r.deck) line(r.L_, Math.max(4, r.half*1.5*k) + 2, '#8b8f96'); }); ROAD.forEach(function(r){ if(!r.deck) line(r.L_, Math.max(3, r.half*1.5*k), r.trk === 2 ? '#d9b27a' : '#ffffff'); }); ROAD.forEach(function(r){ if(r.deck && !r.rail) line(r.L_, Math.max(r.ring ? 5 : 2.4, r.half*1.6*k), r.ring ? '#e08a2f' : '#f0b05a'); }); }

var near0 = window.nearRoad; window.nearRoad = function(x, y){ var a = near_(x, y); return a < 1 ? a : Math.min(a, near0(x, y)); };
window.Metro = {ROAD:ROAD, X:X, LIM:LIM, MP:MP, BLD:BLD, LAWN:LAWN, POST:POST, H:H, seek:seek, on:on, near:near_, deck:deck, speed:speed, steer:steer, wall:wall, dry:dry, drives:drives, parked:parked, EXITS:EXITS, next:nextExit, best:bestExit, hud:hud, tick:tick, traffic:traffic, cars:cars, plan:plan, way:way, follow:follow, far:far, solids:solids, free:free, paint:paint, chunks:chunks, trees:trees, move:move, parts:parts, mesh:mesh, launch:launch, rocketH:rocketH, rocket:function(){ return rocket; }, flat:flat, onMap:onMap, get:get, pos:pos, home:function(D){ var g = gnd(D.x, D.y); return g && pos_(g.r, g.s, 21) && {p:pos_(g.r, g.s, 21), a:g.r.P[clamp(Math.round(g.s/g.r.D), 0, g.r.P.length - 1)].a, n:g.r.n}; }, _:{nodes:nodes, run:run, bots:function(){ return bots; }, veh:function(){ return veh; }}};
})();
