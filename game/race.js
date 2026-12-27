/* ============================================================
   Bubble Town: the raceway. Two tracks, and no tickets.

     OVAL   a big speedway with steep corners. Always turn left
     DIRT   an off-road trail with hills, jumps, mud and water

   The gas is automatic. Steer with the stick, pull it down to brake.
     RACE      five neighbors in fast cars
     SPEED     oval: how fast can you go?  STARS  dirt: twelve stars
     NUMBERS   drive through the sign with the right answer
     TUNE UP   engine, tires and shape: spend coins, go faster
   Steering help: a lot (the car knows the way), a little, or none.
   Linked friends drive on the same track (rk in myState) and can race.
   Saved in save.town.life.race. Plain Safari 12 JavaScript.
   ============================================================ */
(function(){
"use strict";
if(window.Race) return;
var TAU = Math.PI*2, LOW = !!window.LEGACY, API = window.Race = {on:false}, S = null, pals = {}, DASH = {name:'Miss Dash'};
var OWN = ['car', 'jeep', 'truck', 'van', 'sport', 'time'], KINDS = ['indy', 'buggy'].concat(OWN);
/* top speed on each track */
var TOP = {indy:[880, 280], buggy:[600, 400], sport:[800, 310], time:[790, 330], car:[690, 330], jeep:[640, 392], truck:[640, 384], van:[600, 320]};
var FOLK = [['Mr. Omar', '#4a78c2'], ['Captain Amy', '#ffffff'], ['Coach Leo', '#2f9a55'], ['Mrs. Rosa', '#e86a8f'], ['Grandpa Ivan', '#ffb02e']];
var UPS = {eng:{ic:'🔥', n:'Engine', say:'A stronger engine pushes harder, so the car speeds up faster and goes faster.'}, tire:{ic:'⚫', n:'Tires', say:'Sticky tires hold on to the road, so the car does not slide in the corners.'}, wing:{ic:'💨', n:'Smooth shape', say:'Air pushes against a fast car. A smooth shape lets the air slip past.'}}, COST = [5, 10, 18];
function $(x){ return document.getElementById(x); }
function el(t, css, x){ var e = document.createElement(t); if(css) e.style.cssText = css; if(x !== undefined) e.textContent = x; return e; }
function easy(){ return save.mode === 'easy'; }
function rn(n){ return Math.floor(Math.random()*n); }
function mod(a, n){ return ((a % n) + n) % n; }
function mix(a){ for(var i=a.length - 1; i>0; i--){ var k = rn(i + 1), t = a[i]; a[i] = a[k]; a[k] = t; } return a; }
function data(){ var L = Life.saved(), d = L.race; if(!d || typeof d !== 'object') d = L.race = {}; d.d = d.d || {}; d.up = d.up || {}; d.best = d.best || {}; if(d.help === undefined) d.help = easy() ? 2 : 1; return d; }
function keep(){ try{ persist(); }catch(e){} }
function day(){ var d = Life.date || new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function ord(n){ return n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'); }
function say(t){ if(!S) return; S.say = t; S.sayT = Math.max(2.2, t.length*.065); sayEn(t, DASH); }
function pop(t, c){ if(S) S.pop = {t:t, c:c || '#ffd479', k:0}; }
function n(d, f, g, ty){ Audio_.noise(d, f, .8, g, ty); }

/* ============================ THE TRACKS ============================
   a track is a ring of points, STEP apart. lat is how far to the right of the middle you are */
var STEP = 60, T = {};
function ring(C, half){ // C: a closed list of close points
  var L = 0, i, j, q, d, P = [], m, acc = [0]; for(i=0; i<C.length; i++){ q = C[(i + 1) % C.length]; L += Math.hypot(q[0] - C[i][0], q[1] - C[i][1]); acc.push(L); } m = Math.round(L/STEP); j = 0;
  for(i=0; i<m; i++){ d = i/m*L; while(acc[j + 1] < d) j++; q = C[(j + 1) % C.length]; var u = (d - acc[j])/(acc[j + 1] - acc[j] || 1); P.push({x:lerp(C[j][0], q[0], u), y:lerp(C[j][1], q[1], u)}); }
  P.forEach(function(p, i){ var a = P[(i + m - 1) % m], b = P[(i + 1) % m]; p.a = Math.atan2(b.y - a.y, b.x - a.x); }); P.forEach(function(p, i){ p.k = wrapA(P[(i + 1) % m].a - P[(i + m - 1) % m].a)/(2*L/m); }); return {P:P, n:m, D:L/m, L:L, half:half};
}
function oval(){
  var C = [], R = 900, X = 1450, i; for(i=0; i<=30; i++) C.push([i/30*X, R]); for(i=1; i<60; i++) C.push([X + Math.sin(i/60*Math.PI)*R, Math.cos(i/60*Math.PI)*R]); for(i=0; i<=60; i++) C.push([X - i/30*X, -R]); for(i=1; i<60; i++) C.push([-X - Math.sin(i/60*Math.PI)*R, -Math.cos(i/60*Math.PI)*R]); for(i=0; i<30; i++) C.push([-X + i/30*X, R]);
  var t = ring(C, 150); t.id = 'oval'; t.g = 0; t.laps = 3; t.mph = 4.6; t.box = [-2500, -1060, 2500, 1060]; t.edge = [-2900, -1300, 2900, 1300]; t.P.forEach(function(p){ var u = clamp((Math.abs(p.x) - (X - 420))/520, 0, 1); p.b = u*u*(3 - 2*u)*.2; }); return t;
}
var PTS = [[0, 700], [420, 720], [800, 640], [1090, 420], [1130, 90], [900, -130], [610, -90], [400, 90], [150, 130], [-20, -60], [40, -340], [330, -500], [620, -640], [560, -900], [210, -960], [-170, -860], [-420, -620], [-480, -300], [-760, -150], [-1010, -290], [-1240, -90], [-1200, 260], [-920, 420], [-640, 340], [-420, 560]];
var PIT = [-950, -780, 260], MUD = 190;      // a field of mud beside the track: x, y, how big. MUD: half as long as each muddy bend
function dirt(){
  var C = [], m = PTS.length, i, j; for(i=0; i<m; i++){ var a = PTS[(i + m - 1) % m], b = PTS[i], c = PTS[(i + 1) % m], d = PTS[(i + 2) % m]; for(j=0; j<10; j++){ var u = j/10, f = function(k){ return .5*(2*b[k] + (c[k] - a[k])*u + (2*a[k] - 5*b[k] + 4*c[k] - d[k])*u*u + (3*b[k] - a[k] - 3*c[k] + d[k])*u*u*u); }; C.push([f(0), f(1)]); } }
  var t = ring(C, 84); t.id = 'dirt'; t.g = 1; t.laps = 2; t.mph = 6.5; t.box = [-1360, -1080, 1260, 840]; t.jump = [.07, .407, .565, .945].map(function(q){ return q*t.L; }); t.mud = [.2, .645, .81].map(function(q){ return q*t.L; }); t.pit = PIT; t.edge = [-1820, -1570, 1770, 1370]; t.water = .45*t.L; return t;
}
function track(id){ return T[id] || (T[id] = id === 'oval' ? oval() : dirt()); }
function hill(x, y){ return 34*Math.sin(x*.0043 + 1)*Math.cos(y*.0051) + 18*Math.sin(x*.0078 + y*.0061); }
/* a ramp goes up for 150 steps, and down for 120 */
function ramp(t, s){ var i, d, z = 0; if(t.jump) for(i=0; i<t.jump.length; i++){ d = mod(s - t.jump[i] + 200, t.L) - 200; if(d > -150 && d <= 0) z = Math.max(z, 44*Math.pow((d + 150)/150, 1.3)); else if(d > 0 && d < 120) z = Math.max(z, 44*(1 - d/120)); } return z; }
/* the closest point of the track. hint: where it was a moment ago */
function loc(t, x, y, hint){
  var b = 0, bd = 1e18, i, p, d, k; if(hint === undefined){ for(i=0; i<t.n; i++){ p = t.P[i]; d = (p.x - x)*(p.x - x) + (p.y - y)*(p.y - y); if(d < bd){ bd = d; b = i; } } } else for(k=-4; k<5; k++){ i = mod(hint + k, t.n); p = t.P[i]; d = (p.x - x)*(p.x - x) + (p.y - y)*(p.y - y); if(d < bd){ bd = d; b = i; } }
  p = t.P[b]; var dx = x - p.x, dy = y - p.y, c = Math.cos(p.a), s = Math.sin(p.a); return {i:b, s:mod(b*t.D + dx*c + dy*s, t.L), lat:-dx*s + dy*c, a:p.a, k:p.k};
}
function at(t, s, lat){ s = mod(s, t.L); var i = Math.floor(s/t.D) % t.n, u = s/t.D - Math.floor(s/t.D), p = t.P[i], q = t.P[(i + 1) % t.n], a = p.a + wrapA(q.a - p.a)*u, x = lerp(p.x, q.x, u) - Math.sin(a)*lat, y = lerp(p.y, q.y, u) + Math.cos(a)*lat; return {x:x, y:y, a:a, i:i, z:height(t, s, lat, x, y), k:p.k}; }
function height(t, s, lat, x, y){ if(t.g){ var e = Math.abs(lat) - t.half, z = hill(x, y); return e < 0 ? z + 4 + ramp(t, s) : z + Math.max(0, 4 - e*.2); } var i = Math.floor(s/t.D) % t.n, u = s/t.D - Math.floor(s/t.D), b = lerp(t.P[i].b, t.P[(i + 1) % t.n].b, u); return lat < -t.half ? 0 : b*(Math.min(lat, t.half) + t.half); }
function ground(t, x, y, i){ var q = loc(t, x, y, i); return height(t, q.s, q.lat, x, y); }

/* ============================ IN AND OUT ============================ */
function open(){
  Life.remember('raceway', '🏁', 'I went to the raceway'); if(API.on) stop(); placeShow('🏁 Raceway', 'Miss Dash', null, 'Welcome to the raceway! Helmet on, seat belt on. Here you may drive as fast as you can. Which track?', function(b){ var g = el('div'); g.className = 'grid3'; b.appendChild(g);
    tile(g, '🏁', 'Speedway', function(){ enter('oval'); }); tile(g, '⛰️', 'Off-road trail', function(){ enter('dirt'); }); tile(g, '🔧', 'Make it faster', function(){ tune(open); }); }, DASH);
}
function tile(g, ic, t, fn, sub, sel){ var c = el('div'), i = el('span', '', ic); c.className = 'tile' + (sel ? ' sel' : ''); i.className = 'big'; c.appendChild(i); c.appendChild(document.createTextNode(t)); if(sub) c.appendChild(el('span', 'display:block;font-size:14px;opacity:.85', sub)); c.onclick = function(){ Audio_.blip(820); fn(); }; g.appendChild(c); return c; }
/* through the gate, in her own car, without stopping */
function roll(id){ var D = dv2, k, v; if(!D || D.foot || API.on || scene !== 'drive') return; k = window.Garage ? Garage.kind() : 'car'; v = Math.abs(D.v)/10; Life.remember('raceway', '🏁', 'I went to the raceway'); enter(id, OWN.indexOf(k) < 0 ? 'car' : k, v); S.roll = 1; S.flash = .5; Audio_.noise(.5, 700, .8, .12, 'bandpass'); }
function enter(id, kind, v){
  var D = dv2, d = data(), t = track(id); if(!D || scene !== 'drive') return; openLayer(null); D.v = 0; D.auto = D.goal = null; pals = {}; if(window.Amb) Amb.end();
  S = {t:0, tr:t, mode:'', lap:0, prog:0, turbo:1, bt:0, fx:[], sayT:0, steer:0, bots:[], cnt:0, view:d.view || 0, seen:{}, offT:0, wrong:0, pts:100, slide:0, air:0, max:0, cool:0, fast:0}; pickCar(kind || (window.Times && Times.set() ? 'time' : d['car' + t.g])); put(-120, 0); if(v) S.v = v*t.mph;
  API.on = true; $('boatBar').dataset.key = ''; $('toast').style.top = '64%'; showPads(true); if(window.Town3D && Town3D.reset) Town3D.reset(); labels(); bar();
  setTimeout(function(){ if(S && !overlay && !S.mode) say(S.roll ? 'Welcome to the ' + (S.tr.g ? 'off-road trail' : 'speedway') + '! Drive as you like. To go home, drive under the sign with the house.' : data().ped ? 'Hold the green pedal to go, and the red pedal to stop. Steer with the stick.' : easy() || data().help === 2 ? 'The car goes by itself. Move the stick left and right, and tap TURBO!' : 'The gas is automatic. Steer with the stick, and pull it down to brake. Tap TURBO to go faster!'); }, 400);
}
function pickCar(k){ var own = Life.saved().veh, ok_ = k && (k === 'indy' || k === 'buggy' || own && own.own && own.own.indexOf(k) >= 0); S.kind = ok_ ? k : S.tr.g ? 'buggy' : 'indy'; S.col = OWN.indexOf(S.kind) >= 0 ? Garage.colorOf(S.kind) : SUITS[save.suit] || '#ff7ab0'; }
function put(s, lat){ var p = at(S.tr, s, lat); S.x = p.x; S.y = p.y; S.a = p.a; S.z = p.z; S.vz = 0; S.v = 0; S.u = 0; S.i = p.i; S.s = mod(s, S.tr.L); S.lat = lat; S.cam = null; S.offT = S.wrong = S.slide = 0; S.g0 = p.z; }
/* the way out: a sign beside the track, a little before the line */
function way(t){ if(!t.way){ var p = at(t, t.L - (t.g ? 330 : 640), t.g ? t.half + 120 : -t.half - 130); t.way = {x:p.x, y:p.y, a:p.a}; } return t.way; }
function close(out){
  if(!API.on) return; var D_ = dv2, r = S && (S.roll || out === 1) && D_ && !D_.foot; API.on = false; peds(0); S = null; if(r){ D_.x = 76; D_.y = -58; D_.a = Math.PI/2; D_.h = D_.vh = D_.j = D_.g0 = 0; D_.auto = D_.goal = null; } $('toast').style.top = ''; try{ speechSynthesis.cancel(); }catch(e){} if(window.Town3D && Town3D.reset) Town3D.reset(); $('boatBar').dataset.key = ''; keep();
  if(dv2 && scene === 'drive'){ dv2.v = r ? 120 : 0; showPads(true); if(Life.pads) Life.pads(); driveBar(); toast('🚗 Back on the street. Slow and careful here!'); }
}
/* how fast the Comet must go here to travel in time, and coming back to the same spot */
function warp(){ return S.tr.g ? easy() ? 30 : 35 : easy() ? 100 : 120; }
function wake(){ if(!S) return false; var p = S.prog; put(S.s, 0); S.prog = p; S.v = S.tr.g ? 120 : 300; S.bt = 0; pals = {}; API.on = true; $('toast').style.top = '64%'; showPads(true); labels(); $('boatBar').dataset.key = ''; bar(); return true; }
function stop(){ if(!S) return; S.mode = ''; S.bots = []; S.cnt = 0; S.gate = null; S.stars = null; S.pop = null; S.prog = 0; S.pts = 100; S.lap = 0; $('boatBar').dataset.key = ''; bar(); }
function menu(){
  if(!S) return; var t = S.tr, d = data(); placeShow('🏁 ' + (t.g ? 'Off-road trail' : 'Speedway'), 'What do you want to do?', null, 'Pick something, or just drive around!', function(b){ var g = el('div'); g.className = 'grid3'; b.appendChild(g);
    tile(g, '🏁', 'Race', function(){ placeLeave(); race(); }, 'Win ' + PRIZE[0] + ' 💰'); if(t.g) tile(g, '⭐', 'Star hunt', function(){ placeLeave(); stars(); }, d.best.star ? 'Best: ' + d.best.star + ' stars' : '1 lap'); else tile(g, '🚀', 'Speed test', function(){ placeLeave(); speedy(); }, d.best.mph ? 'Best: ' + d.best.mph + ' mph' : '2 laps');
    tile(g, '🔢', 'Number signs', function(){ placeLeave(); nums(); }, '5 signs'); tile(g, '🚙', 'Change car', cars); tile(g, '🔧', 'Make it faster', function(){ tune(menu); }); tile(g, '🧭', 'Steering help', function(){ d.help = (d.help + 2) % 3; keep(); toast('🧭 Steering help: ' + ['none', 'a little', 'a lot'][d.help]); menu(); }, ['None', 'A little', 'A lot'][d.help]); tile(g, '🦶', 'Gas and brake', function(){ d.ped = d.ped ? 0 : 1; keep(); toast(d.ped ? '🦶 Hold GAS to go, and BRAKE to stop' : '🦶 The gas is automatic'); menu(); }, d.ped ? 'Two pedals' : 'Automatic'); }, DASH);
}
function cars(){
  var g_ = S.tr.g, v = Life.saved().veh, own = ['indy', 'buggy'].concat(v && v.own || ['car']); placeShow('🏁 Raceway', 'Which car?', null, g_ ? 'Big wheels and soft springs are good on dirt.' : 'Low, smooth cars are fast on the speedway.', function(b){ var g = el('div'); g.className = 'grid3'; b.appendChild(g);
    own.forEach(function(k){ tile(g, {indy:'🏎️', buggy:'🚜', car:'🚗', jeep:'🚙', truck:'🚚', van:'🚐', sport:'🏎️', time:'🚘'}[k], k === 'indy' ? 'Race car' : k === 'buggy' ? 'Dune buggy' : Garage.CARS[k].n, function(){ data()['car' + g_] = k; pickCar(k); keep(); placeLeave(); }, Math.round(top(k, g_)/S.tr.mph) + ' mph', S.kind === k); }); }, DASH);
}
function top(k, g){ var u = data().up; return TOP[k][g] + ((u.eng || 0)*45 + (u.wing || 0)*30)*(g ? .4 : 1); }
function tune(back){
  var d = data(), c = Life.biz().coins; placeShow('🔧 The pit', 'Make it faster', null, 'Which part should we make better? You have ' + c + ' coins.', function(b){ var g = el('div'); g.className = 'grid3'; b.appendChild(g);
    Object.keys(UPS).forEach(function(k){ var u = UPS[k], l = d.up[k] || 0; tile(g, u.ic, u.n, function(){ if(l >= 3){ placeSay('That part is the best one there is!'); return; } if(Life.biz().coins < COST[l]){ Audio_.nope(); placeSay('That costs ' + COST[l] + ' coins, and you have ' + Life.biz().coins + '. You need ' + (COST[l] - Life.biz().coins) + ' more. Races and shops earn coins!'); return; } Life.biz().coins -= COST[l]; d.up[k] = l + 1; keep(); Audio_.great(); tune(back); placeSay(u.say); }, ['★', '★★', '★★★'][l - 1] || 'Not yet', false).appendChild(el('span', 'display:block;font-size:15px;color:#ffd479', l < 3 ? COST[l] + ' 💰' : 'Best!')); });
    plBtn(b, '👍 Done', function(){ if(back) back(); else placeLeave(); }, 'ghost'); }, DASH);
}

/* ============================ GAMES ============================ */
function line(){ var t = S.tr, m = LOW ? 3 : 5, i; S.bots = []; for(i=0; i<m; i++){ var row = Math.floor(i/2); S.bots.push({n:FOLK[i][0], c:FOLK[i][1], k:t.g ? 'buggy' : 'indy', prog:-60 - i*46, lat:(i % 2 ? 1 : -1)*t.half*.34, v:0, want:(i % 2 ? 1 : -1)*t.half*.34, wt:1 + i, sk:.9 + i*.018, bob:0}); } S.prog = -60 - m*46; put(S.prog, (m % 2 ? 1 : -1)*t.half*.34); }
function race(left){ if(!S) return; stop(); S.mode = 'race'; S.fin = S.tr.laps; line(); var friend = Object.keys(pals).some(function(k){ return pals[k].t === S.tr.id; }); S.cnt = left || (friend ? 9 : 4); S.shown = 9; S.t0 = 0; S.maxPos = 9; S.half = 0; S.turbo = 1; bar(); if(friend && !left) say('Your friend can tap Race too. We start in 9 seconds!'); else say(S.fin + ' laps! Get ready!'); }
function speedy(){ stop(); S.mode = 'speed'; S.fin = 2; S.max = 0; S.prog = -120; put(-120, 0); S.cnt = 3.6; S.shown = 9; S.t0 = 0; S.lapT = 0; S.bestLap = 0; S.turbo = 1; bar(); say('How fast can you go? Two laps. Ready!'); }
function stars(){ stop(); S.mode = 'star'; S.fin = 1; S.prog = -120; put(-120, 0); S.cnt = 3.6; S.shown = 9; S.t0 = 0; var L = S.tr.L, i; S.got = 0; S.stars = []; for(i=0; i<12; i++){ var s = (i + .6)/12.4*L, j = 0; S.tr.jump.forEach(function(q){ if(Math.abs(q + 55 - s) < L/25 && !j){ s = q + 50; j = 1; } }); S.stars.push({s:s, lat:j ? 0 : [-.55, .5, 0, .6, -.5][i % 5]*S.tr.half, up:j ? 46 : 0}); } bar(); say('Twelve stars on the trail! Some are in the air, so jump!'); }
function nums(){ stop(); S.mode = 'num'; S.prog = -120; put(-120, 0); S.cnt = 3.6; S.shown = 9; S.gate = {i:0, of:5, ok:0}; ask(); bar(); }
function ask(){
  var q = S.gate, a, b, k, c, L, t = S.tr; if(easy()){ if(q.i < 2){ q.a = 2 + rn(9); q.t = 'Find the ' + q.a; } else { a = 1 + rn(5); b = 1 + rn(4); q.a = a + b; q.t = a + ' + ' + b; } } else { k = rn(3); if(k === 0){ a = 2 + rn(8); b = 3 + rn(7); q.a = a*b; q.t = a + ' × ' + b; } else if(k === 1){ a = 12 + rn(40); b = 7 + rn(30); q.a = a + b; q.t = a + ' + ' + b; } else { b = 5 + rn(25); q.a = 6 + rn(30); a = q.a + b; q.t = a + ' − ' + b; } }
  L = [q.a]; while(L.length < 3){ c = q.a + (easy() ? rn(7) - 3 : [-10, -2, -1, 1, 2, 10][rn(6)]); if(c > 0 && L.indexOf(c) < 0) L.push(c); } mix(L); q.L = L; q.s = Math.max(S.prog, 0) + (t.g ? 1500 : 3000); if(t.g) for(c=0; c<60 && awkward(t, q.s); c++) q.s += 60; q.done = 0;
  sayEn(q.t.replace('×', 'times').replace('−', 'minus').replace('+', 'plus'), DASH);
}
/* a bad place for a sign: in a bend, just after one, or by a jump */
function awkward(t, s){ var i = Math.floor(mod(s, t.L)/t.D), k; for(k=-4; k<2; k++) if(Math.abs(t.P[mod(i + k, t.n)].k) > .0024) return true; return t.jump.some(function(j){ var e = mod(s - j + 300, t.L) - 300; return e > -200 && e < 330; }); }
/* prize money. A race takes about a minute, so it pays much better than one cup of lemonade */
var PRIZE = [30, 18, 10], DAILY = 10;
function win(what, title, text, again, mem, extra, prize){
  var d = data(), key = what + S.tr.g, first = d.d[key] !== day(), c = prize === undefined ? (first ? 4 : 1) + (extra || 0) : prize; d.d[key] = day(); Life.biz().coins += c; if(mem) Life.remember(mem[0], mem[1], mem[2]); keep(); Audio_.great(); var v = S.v; stop(); S.v = v*.5;
  placeShow('🏁 Raceway', title, null, text + ' You earned ' + c + (c === 1 ? ' coin.' : ' coins.'), function(b){ if(c >= 10) b.appendChild(el('p', 'font-size:34px;font-weight:800;color:#ffd479;text-align:center;margin:2px 0 8px', '+' + c + ' 💰')); plBtn(b, '🔄 Again', function(){ placeLeave(); again(); }); plBtn(b, '🏁 Something else', menu, 'ghost'); }, DASH);
}
function finish(){
  var t = S.tr, d = data(), m = S.mode; if(m === 'race'){ var p = place(), cut = S.pts < 60, pz = Math.round((PRIZE[p - 1] || 4)*(cut ? .5 : 1)), wk = 'won' + t.g, more = p === 1 && d.d[wk] !== day(); if(more){ d.d[wk] = day(); pz += DAILY; } var tm = S.t0, bk = 'race' + t.g, best = !d.best[bk] || tm < d.best[bk]; if(best) d.best[bk] = +tm.toFixed(1); if(p === 1 && window.Story) Story.add('race'); Snd.horn([330, 415, 494], .8, .12);
      win('race', p === 1 ? '🏆 You won!' : '🏁 You finished ' + ord(p) + '!', (p === 1 ? 'What a race!' : p < 4 ? 'You are on the podium!' : 'Good driving! Next time, save your turbo for the last lap.') + ' You have ' + Math.round(S.pts) + ' driving points' + (S.pts < 60 ? ', because you cut across the grass a lot.' : '.') + ' Your time was ' + tm.toFixed(1) + ' seconds.' + (best ? ' That is your best time!' : '') + (cut ? ' You cut across the grass, so you get half of the prize.' : '') + (more ? ' Your first win here today: ' + DAILY + ' more coins!' : ''), race, ['race' + t.g, '🏁', t.g ? 'I raced on the off-road trail' : 'I raced on the speedway'], 0, pz); if(!easy()) puzzle(t, tm); }
  else if(m === 'speed'){ var mph = Math.round(S.max/t.mph), old = d.best.mph || 0; if(mph > old) d.best.mph = mph; win('speed', '🚀 ' + mph + ' miles per hour!', (mph > old ? old ? 'That is ' + (mph - old) + ' more than before!' : 'That is your first record!' : 'Your record is ' + old + '.') + ' A car on a highway goes about 65.', speedy, ['fast', '🚀', 'I drove ' + mph + ' miles per hour on the speedway'], mph > old ? 8 : 0); }
  else if(m === 'star'){ var g = S.got; if(g > (d.best.star || 0)) d.best.star = g; win('star', '⭐ ' + g + ' of 12 stars!', g === 12 ? 'You found every star!' : 'There are ' + (12 - g) + ' more to find.', stars, ['trailstars', '⭐', 'I hunted for stars on the off-road trail'], g); }
}
/* a little arithmetic for the older ones, after the race */
function puzzle(t, tm){
  var b = $('plBody'), mi = t.g ? 1 : 2, k = rn(2), q, ok_, box = el('div', 'margin-top:12px'), g = el('div'), off; if(k){ q = 'Each lap is ' + (mi + 1) + ' miles. How many miles are ' + t.laps + ' laps?'; ok_ = (mi + 1)*t.laps; } else { var a = Math.max(20, Math.round(tm)), c = a - 3 - rn(6); q = 'This race took ' + a + ' seconds. The next one takes ' + c + '. How many seconds faster is that?'; ok_ = a - c; }
  box.appendChild(el('div', 'font-weight:700;font-size:17px;margin-bottom:6px', '🤔 Bonus coins: ' + q)); g.className = 'grid3'; box.appendChild(g); mix([ok_, ok_ + 1, Math.max(1, ok_ - 1) === ok_ ? ok_ + 2 : ok_ - 1]).forEach(function(v){ var c = el('div', 'font-size:22px', '' + v); c.className = 'tile'; c.onclick = function(){ if(off) return; if(v === ok_){ off = 1; Life.biz().coins += 3; keep(); Audio_.good(); c.style.background = '#1f8a55'; placeSay('Yes, ' + v + '! Three more coins for you.'); } else { c.style.opacity = .35; Audio_.nope(); } }; g.appendChild(c); }); b.appendChild(box);
}
function place(){ var p = 1; S.bots.forEach(function(b){ if(b.prog > S.prog) p++; }); Object.keys(pals).forEach(function(k){ var o = pals[k]; if(o.t === S.tr.id && o.rc && o.prog > S.prog) p++; }); return p; }

/* ============================ DRIVING ============================ */
function A(){
  if(!S || overlay) return true; if(S.cnt > 0) return true; if(S.bt > 0 || S.turbo < 1){ if(S.bt <= 0) Audio_.tone(200, .08, 'square', .04); return true; } S.turbo = 0; S.bt = 2.3; Audio_.sweep(180, 900, .7, 'sawtooth', .07); n(.9, 900, .22, 'bandpass'); if(S.mode === 'race' && S.t0 < .6 && !S.seen.qs){ S.seen.qs = 1; pop('🚀 Super start!'); } return true;
}
/* the jump button: over a car, a log or a corner */
function jump(){ var s = S; if(!s || overlay || s.cnt > 0 || s.z > s.g0 + 2 && s.air > .06) return true; s.vz = 175; s.z += .5; s.hop = 1; Audio_.sweep(170, 520, .22, 'triangle', .13); n(.16, 500, .14, 'lowpass'); return true; }
function B(){ if(!S || overlay) return true; Snd.horn(S.tr.g ? [330, 392] : [494, 622], .4, .1); return true; }
function tick(dt){
  if(!API.on) return false; if(!S || !dv2 || scene !== 'drive'){ close(); return true; } var s = S, t = s.tr, i; s.t += dt; if($('pads').hidden) showPads(true); if(s.sayT > 0) s.sayT -= dt; if(s.pop && (s.pop.k += dt) > 1.7) s.pop = null; if(s.cool > 0) s.cool -= dt;
  s.fx = s.fx.filter(function(p){ p.t += dt/p.l; p.x += p.vx*dt; p.y += p.vy*dt; p.h += p.vh*dt; if(p.g) p.vh -= 260*dt; return p.t < 1; }); pal(dt);
  if(s.cnt > 0){ if(!overlay){ s.cnt -= dt; i = Math.ceil(s.cnt); if(i < s.shown && i < 4){ s.shown = i; if(i > 0) Audio_.tone(440, .2, 'square', .08); else { Audio_.tone(880, .6, 'square', .09); pop('GO!', '#6ee6a0'); } } } labels(); bar(); return true; }
  if(overlay){ s.v *= Math.exp(-dt*2.5); s.fast = 0; } move(dt); if(!S) return true; if(s.flash > 0) s.flash -= dt; if(!s.mode && !overlay && Math.hypot(s.x - way(t).x, s.y - way(t).y) < 58){ close(1); return true; } if(s.kind === 'time' && !s.mode && !overlay && window.Times && Times.drive(dt, s.v/t.mph, warp(), 'race')){ API.on = false; peds(0); $('toast').style.top = ''; return true; } bots(dt);
  if(s.mode && !overlay){ s.t0 += dt; var L = t.L, lap = Math.floor(s.prog/L); if(lap > s.lap || (lap === 0 && s.lap === 0 && 0)){ if(s.mode === 'speed'){ s.lapT = s.t0; } s.lap = lap; if(s.fin && lap >= s.fin){ finish(); return true; } if(s.fin > 1 && lap > 0){ pop(lap === s.fin - 1 ? '🏁 Last lap!' : 'Lap ' + (lap + 1)); Audio_.tone(660, .15, 'square', .06); Audio_.tone(880, .25, 'square', .06, .15); if(lap === s.fin - 1) say('Last lap!'); } }
    if(s.mode === 'race'){ var p = place(); if(s.pos && p < s.pos && s.t0 > 2){ Audio_.tone(700 + (6 - p)*90, .1, 'triangle', .08); if(p === 1) say('You are in first place!'); } s.pos = p; }
    if(s.gate) gates(); if(s.stars) s.stars.forEach(function(q){ if(q.x) return; var e = mod(s.s - q.s + L/2, L) - L/2; if(Math.abs(e) < 26 + s.v*dt && Math.abs(s.lat - q.lat) < 30 && (!q.up || s.z > height(t, s.s, s.lat, s.x, s.y) + 5)){ q.x = 1; s.got++; Audio_.tone(880 + s.got*60, .15, 'triangle', .1); Audio_.tone(1175 + s.got*60, .2, 'triangle', .08, .08); party(s.x, s.y, s.z + 20, 10); } }); }
  labels(); bar(); return true;
}
function gates(){ var q = S.gate, k, v, h = S.tr.half; if(q.done){ if(S.prog > q.s + 260){ if(++q.i >= q.of) return win('num', '🔢 ' + q.ok + ' of ' + q.of + ' right!', q.ok === q.of ? 'Every sign was right, and you were driving!' : 'Reading and driving at the same time is hard. Well done!', nums, ['racenum', '🔢', 'I raced through the number signs']); ask(); } return; }
  if(S.prog < q.s) return; q.done = 1; if(Math.abs(S.lat) > h + 24){ q.pick = -1; pop('You drove around the signs!', '#ffffff'); return; } k = clamp(Math.round(S.lat/(h*.62)) + 1, 0, 2); v = q.L[k]; q.pick = k; if(v === q.a){ q.ok++; Audio_.good(); pop('⭐ ' + (q.t[0] === 'F' ? v : q.t + ' = ' + v)); S.bt = Math.max(S.bt, 1); party(S.x, S.y, S.z + 20, 18); } else { Audio_.nope(); pop((q.t[0] === 'F' ? 'That was ' + v : q.t + ' = ' + q.a), '#ffffff'); }
}
function move(dt){
  var s = S, t = s.tr, d = data(), v = overlay ? {x:0, y:0} : stickVec(), help = overlay ? 2 : d.help, g = t.g, tp = top(s.kind, g), ped = d.ped && !overlay, brake = ped ? PED.b || v.y > .35 : v.y > .5 && Math.abs(v.x) < .85, gas = !ped || PED.g || v.y < -.35, tire = d.up.tire || 0, off = Math.abs(s.lat) > t.half + (g ? 4 : 0) && (g || s.lat < t.half), air = s.air > .06, st = v.x, side, q, e, i;
  if(!s.three && Math.hypot(v.x, v.y) > .25 && s.drawn){ st = clamp(wrapA(Math.atan2(v.y, v.x) - s.a)*1.8, -1, 1); brake = ped && PED.b; gas = !ped || PED.g; }
  s.steer += (st - s.steer)*Math.min(1, dt*9); if(s.mode === 'num') tp *= .55; if(s.bt > 0){ s.bt -= dt; tp *= 1.16; } else s.turbo = Math.min(1, s.turbo + dt/(easy() ? 5 : 7));
  // behind another car there is less wind
  s.slip = 0; if(!g) s.bots.forEach(function(b){ var e = b.prog - s.prog; if(e > 50 && e < 330 && Math.abs(b.lat - s.lat) < 26) s.slip = 1; }); if(s.slip){ tp *= 1.06; if(!s.seen.sl){ s.seen.sl = 1; say('You are right behind a car. There is less wind here, so you go faster!'); } }
  var mud = 0, big = s.kind === 'jeep' || s.kind === 'truck' || s.kind === 'buggy'; if(g && !air){ t.mud.forEach(function(m){ if(Math.abs(mod(s.s - m + t.L/2, t.L) - t.L/2) < MUD && Math.abs(s.lat) < t.half) mud = 1; }); if(Math.hypot(s.x - t.pit[0], s.y - t.pit[1]) < t.pit[2]) mud = 1; var wt = Math.abs(mod(s.s - t.water + t.L/2, t.L) - t.L/2) < 110; if(wt){ tp *= .8; if(s.v > 60){ if(!s.wet){ n(.6, 900, .3, 'lowpass'); } spray('#dff4ff', 3, 90); } } s.wet = wt; }
  if(mud){ tp *= big ? .94 : .78; if(s.v > 60) spray('#6b4a2c', 2, 60); if(!s.mudd) n(.4, 260, .3, 'lowpass'); } s.mudd = mud; if(off && !(mud && g)) tp *= g ? big ? .68 : .52 : .5;
  if(!air){ var pw = (g ? 210 : 250) + (d.up.eng || 0)*30 + (s.bt > 0 ? 220 : 0); if(brake){ s.v = Math.max(0, s.v - 430*dt); s.brake = 1; } else if(!gas && s.bt <= 0){ s.brake = 0; s.v = Math.max(0, s.v - (s.v*.22 + 14)*dt); } else { s.brake = 0; if(overlay) pw = 0; s.v += s.v < tp ? pw*Math.max(.05, 1 - Math.pow(s.v/tp, 2.4))*dt : -(s.v - tp)*Math.min(1, dt*(off ? 2 : .9)); } }
  if(!overlay) s.max = Math.max(s.max, s.v);
  // steering, with as much help as the driver wants
  var P = t.P, la = P[(s.i + Math.max(1, Math.round(s.v*.16/t.D))) % t.n], rd = P[s.i].a, go = clamp(s.v/120, off ? .3 : 0, 1), turn = s.steer*(g ? mud ? 3.1 : 2.7 : 1.35 - .35*clamp(s.v/900, 0, 1))*go, hk = help === 2 ? 1 : off || s.wrong > .5 || mud && Math.abs(s.steer) > .7 ? 0 : [0, .55][help];      // off the track she goes where she wants
  if(hk){ e = wrapA(la.a - s.a); turn += (la.k*s.v + clamp(e*2.6, -1.4, 1.4)*(1 - Math.abs(s.steer)*.75))*hk*go; if(help === 2) turn += clamp(-(s.lat - s.steer*t.half*.7)*.0045, -.35, .35)*go*(Math.abs(s.lat) > t.half*.6 || !s.steer ? 1 : .3); }
  if(air) turn *= help === 2 || easy() ? 1 : 0; /* wheels in the air cannot steer. Only the easy levels may */ s.a = wrapA(s.a + turn*dt); if(help === 2){ e = wrapA(s.a - rd); if(Math.abs(e) > .5) s.a = wrapA(rd + (e < 0 ? -.5 : .5)); }
  // the car wants to keep going straight, and the tires pull it around
  if(!air){ s.u -= turn*s.v*dt*(mud ? .95 : g ? .62 : .3); s.u *= Math.exp(-dt*((mud ? 1.5 : g ? 2.6 : 5.5) + tire*(mud ? .15 : g ? .8 : 1.4) + (help === 2 ? 2 : 0))); if(mud) s.u = clamp(s.u, -s.v*.75, s.v*.75);
    side = Math.abs(s.u); if(side > (g ? 95 : 75) && s.v > 150){ s.v -= side*(mud ? .16 : .35)*dt; if(g) spray(Life.white() ? '#f2f7fb' : '#c79a62', 1, 40); else if(s.cool <= 0){ s.cool = .5; if(window.Amb && Amb.screech) Amb.screech(.3); } } if(g && s.v > 160 && Math.random() < .3) spray(Life.white() ? '#f2f7fb' : '#c79a62', 1, 26); }
  if(mud && Math.abs(s.u) > 75 && s.v > 110){ s.slide += dt; spray('#6b4a2c', 2, 110); s.turbo = Math.min(1, s.turbo + dt*.2); } else if(s.slide){ if(s.slide > .45){ var pt_ = Math.max(1, Math.round(s.slide*5)); if(s.mode) s.pts = Math.min(200, s.pts + pt_); pop('💨 Drift!' + (s.mode ? ' +' + pt_ : ''), '#ffd479'); Audio_.tone(620, .12, 'triangle', .07); Audio_.tone(830, .16, 'triangle', .07, .09); } s.slide = 0; }
  var c = Math.cos(s.a), f = Math.sin(s.a); s.x += (c*s.v - f*s.u)*dt; s.y += (f*s.v + c*s.u)*dt; bump(t); q = loc(t, s.x, s.y, s.i); if(off){ var q2 = loc(t, s.x, s.y); if(q2.i !== q.i && gap(t, q2, s) < gap(t, q, s) - 6) q = q2; }
  s.i = q.i; e = mod(q.s - s.s + t.L/2, t.L) - t.L/2; s.prog += e; s.s = q.s; s.lat = q.lat;      // cutting across to another part of the track is allowed
  if(s.mode && s.mode !== 'speed'){ if(e > 260){ i = Math.max(3, Math.round(e/t.L*90)); s.pts = Math.max(0, s.pts - i); pop('✂️ Shortcut! −' + i + ' points', '#ffb3a0'); Audio_.tone(260, .2, 'triangle', .07); } if(off && !air && help < 2) s.pts = Math.max(0, s.pts - 3*dt); }
  s.offT = off ? s.offT + dt : 0; if(s.mode && s.offT > .8 && !s.seen.off && help < 2){ s.seen.off = 1; say('You can drive anywhere! But off the track you go slower, and you lose points.'); }
  // the edges
  function hold(lim, hard){ var w = (Math.abs(s.lat) - lim)*(s.lat < 0 ? -1 : 1), a = P[s.i].a; s.x += Math.sin(a)*w; s.y -= Math.cos(a)*w; s.lat -= w; e = wrapA(s.a - a); if(e*w > 0) s.a = wrapA(s.a - e*Math.min(1, dt*(hard ? 9 : 5))); s.u *= .5; if(hard){ s.v *= 1 - Math.min(.5, dt*(help === 2 ? .1 : .55)); if(s.v > 200){ for(var i=0; i<2; i++) s.fx.push({x:s.x - Math.sin(a)*12, y:s.y + Math.cos(a)*12, h:s.z + 6, vx:Math.cos(s.a)*s.v*.5 + rn(80) - 40, vy:Math.sin(s.a)*s.v*.5 + rn(80) - 40, vh:rn(90), t:0, l:.4, g:1, c:'#ffd23f', r:1}); if(s.cool <= 0){ s.cool = .7; n(.3, 1400, .2, 'bandpass'); Audio_.thud(); } } } }
  if(!g && s.lat > t.half - 13) hold(t.half - 13, 1); else if(help === 2 && Math.abs(s.lat) > t.half + (g ? 120 : 200)) hold(t.half + (g ? 120 : 200)); else { var E = t.edge, ex = clamp(s.x, E[0], E[2]), ey = clamp(s.y, E[1], E[3]); if(ex !== s.x || ey !== s.y){ s.x = ex; s.y = ey; e = wrapA(Math.atan2(-ey, -ex) - s.a); s.a = wrapA(s.a + clamp(e, -1, 1)*Math.min(1, dt*4)); s.v = Math.min(s.v, 160); } }
  // up, down and through the air
  var gz = height(t, s.s, s.lat, s.x, s.y); s.vz -= 380*dt; s.z += s.vz*dt; if(s.z <= gz){ if(s.air > .35){ n(.25, 180, .4, 'lowpass'); spray(Life.white() ? '#ffffff' : '#c79a62', 8, 70); var at_ = Math.round(s.air*10)/10; if(at_ >= (s.hop ? 1.2 : .6)){ pop('🦅 ' + at_.toFixed(1) + ' seconds in the air!'); if(at_ > (d.best.air || 0)) d.best.air = at_; } } s.z = gz; s.vz = clamp((gz - s.g0)/dt, -300, 260); s.air = 0; s.hop = 0; } else if(s.z > gz + 2) s.air += dt; s.g0 = gz;
  // the wrong way around: say so, and offer the helicopter. Nobody is sent back
  e = Math.abs(wrapA(s.a - P[s.i].a)); s.wrong = !overlay && !off && e > 1.9 && s.v > 20 ? s.wrong + dt : 0; s.slow = !overlay && s.v < 25 && !brake && gas ? (s.slow || 0) + dt : 0; if(s.mode && s.wrong > 1.6 && !(s.wt > s.t)){ s.wt = s.t + 7; pop('↩️ The race goes the other way', '#ffffff'); }
}
function off_(t, s){ return Math.abs(s.lat) > t.half + 4; }
function gap(t, q, s){ return Math.hypot(t.P[q.i].x - s.x, t.P[q.i].y - s.y); }
function lift(){ var s = S, pr = s.prog; put(s.s, 0); s.prog = pr; s.v = 90; s.slow = 0; Audio_.sweep(300, 700, .3, 'sine', .08); }
/* trees, rocks, tires and little houses: a soft bump, and around it */
function bump(t){
  var s = S, i, q, x, y, d, m, O = t.obs || (t.obs = things(t)); if(s.z > s.g0 + 26) return; for(i=0; i<O.length; i++){ q = O[i]; if(q.w){ if(s.x < q.x - 14 || s.x > q.x + q.w + 14 || s.y < q.y - 14 || s.y > q.y + q.h + 14) continue; d = [s.x - q.x + 14, q.x + q.w + 14 - s.x, s.y - q.y + 14, q.y + q.h + 14 - s.y]; m = d.indexOf(Math.min.apply(null, d)); if(m === 0) s.x = q.x - 14; else if(m === 1) s.x = q.x + q.w + 14; else if(m === 2) s.y = q.y - 14; else s.y = q.y + q.h + 14; x = m === 0 ? -1 : m === 1 ? 1 : 0; y = m === 2 ? -1 : m === 3 ? 1 : 0; }
    else { x = s.x - q.x; y = s.y - q.y; if(Math.abs(x) > q.r + 14 || Math.abs(y) > q.r + 14) continue; d = Math.hypot(x, y) || 1; if(d > q.r + 12) continue; x /= d; y /= d; s.x = q.x + x*(q.r + 12); s.y = q.y + y*(q.r + 12); }
    d = -(Math.cos(s.a)*x + Math.sin(s.a)*y); if(d > 0){ if(s.v > 130 && s.cool <= 0){ s.cool = .8; Audio_.thud(); pop(q.t ? 'Oops! A tree!' : 'Bump!', '#ffffff'); } s.v *= 1 - d*(q.s ? .12 : .4); m = Math.cos(s.a)*-y + Math.sin(s.a)*x; s.a = wrapA(s.a + wrapA(Math.atan2(m >= 0 ? x : -x, m >= 0 ? -y : y) - s.a)*.12); s.u *= .5; } } }
function things(t){
  var O = [], i; if(t.g){ woods(t).forEach(function(q){ O.push({x:q[0], y:q[1], r:q[2] ? 6 : 15, t:q[2]}); }); t.P.forEach(function(p, i){ var q = side_(t, p, i); if(q) O.push({x:q[0], y:q[1], r:q[2] ? 9 : 13, s:1}); }); }
  else { O.push({x:-60, y:560, w:120, h:80}); for(i=0; i<5; i++) O.push({x:160 + i*110, y:600, w:96, h:60}); ovalTrees().forEach(function(q){ if(Math.abs(q[1]) < 1250) O.push({x:q[0], y:q[1], r:7, t:1}); }); } return O; }
function side_(t, p, i){ var H = t.half, q; if(Math.abs(p.k) > .0028 && i % 2 === 0){ q = at(t, i*t.D, (p.k > 0 ? -1 : 1)*(H + 34)); return [q.x, q.y, 1]; } if(!(Math.abs(p.k) > .0028) && i % 11 === 3){ q = at(t, i*t.D, (i % 2 ? 1 : -1)*(H + 48)); return [q.x, q.y, 0]; } return null; }
/* where the trees (1) and rocks (0) stand beside the trail */
function woods(t){ if(t.woods) return t.woods; var L = [], i, x, z, H = t.half, X0 = -1900, Y0 = -1650, X1 = 1850, Y1 = 1450; for(i=0; i<400 && L.length<(LOW ? 46 : 120); i++){ x = X0 + 80 + (i*733.7) % (X1 - X0 - 160); z = Y0 + 80 + (i*419.3 + i*i*3.1) % (Y1 - Y0 - 160); if(Math.abs(loc(t, x, z).lat) < H + 75 || near(t, x, z) < H + 75 || Math.hypot(x - t.pit[0], z - t.pit[1]) < t.pit[2] + 40 || Math.hypot(x - way(t).x, z - way(t).y) < 130) continue; L.push([x, z, i % 7 === 0 ? 0 : 1, i]); } return t.woods = L; }
function ovalTrees(){ var L = [], i, a; for(i=0; i<(LOW ? 26 : 64); i++) if(i % 2){ a = i*2.399; var rr = .28 + (i % 9)/14; L.push([Math.cos(a)*1900*rr + 200, Math.sin(a)*560*rr - 160, i]); } return L; }
function spray(c, m, v){ var s = S, i; if(LOW && Math.random() < .6) return; for(i=0; i<m; i++) s.fx.push({x:s.x - Math.cos(s.a)*20 + rn(16) - 8, y:s.y - Math.sin(s.a)*20 + rn(16) - 8, h:s.z + 3, vx:Math.cos(s.a)*s.v*.3 + rn(v) - v/2, vy:Math.sin(s.a)*s.v*.3 + rn(v) - v/2, vh:20 + rn(v), t:0, l:.7, g:0, c:c, r:3.4}); if(s.fx.length > (LOW ? 40 : 130)) s.fx.splice(0, s.fx.length - (LOW ? 40 : 130)); }
function party(x, y, h, m){ for(var i=0; i<(LOW ? m/2 : m); i++) S.fx.push({x:x, y:y, h:h, vx:Math.cos(S.a)*S.v*.8 + rn(160) - 80, vy:Math.sin(S.a)*S.v*.8 + rn(160) - 80, vh:60 + rn(100), t:0, l:1.1, g:1, c:['#ffd23f', '#ff7ab0', '#7fe6ff', '#6ee6a0'][i % 4], r:1.8}); }
function bots(dt){
  var s = S, t = s.tr, base, all = s.bots; if(!all.length) return; base = (TOP[s.kind][t.g] + top(s.kind, t.g))/2; all.forEach(function(b){
    var p = at(t, b.prog, b.lat), gap = s.prog - b.prog, tp = base*(easy() ? b.sk - .04 : b.sk) + clamp(gap/1400, -1, 1)*base*(easy() ? .13 : .09), k = Math.abs(t.P[(p.i + 3) % t.n].k); if(t.g && k > .0025) tp = Math.min(tp, Math.max(base*.62, .86/k)); if(ramp(t, b.prog) > 2) tp *= .95; b.v += clamp(tp - b.v, -260*dt, (t.g ? 170 : 200)*dt); b.prog += b.v*dt;
    if((b.wt -= dt) <= 0){ b.wt = 2 + Math.random()*3; b.want = (Math.random()*1.2 - .6)*t.half; } all.concat([s]).forEach(function(o){ if(o === b) return; var e = o.prog - b.prog, l = o.lat - b.lat; if(e > 0 && e < 150 && Math.abs(l) < 34 && o.v < b.v + 20) b.want = clamp(o.lat + (l > 0 || o.lat > t.half*.5 ? -44 : 44), -t.half*.75, t.half*.75); if(Math.abs(e) < 46 && Math.abs(l) < 26 && o !== s) b.lat -= (l < 0 ? -1 : 1)*40*dt; }); b.lat += clamp(b.want - b.lat, -60*dt, 60*dt);
    // a soft bump, and both cars go on
    var e2 = b.prog - s.prog, l2 = b.lat - s.lat; if(Math.abs(e2) < 48 && Math.abs(l2) < 23 && s.air < .1){ var w = (23 - Math.abs(l2))*(l2 < 0 ? -1 : 1), a = t.P[s.i].a; b.lat = clamp(b.lat + w*.7, -t.half + 14, t.half - 14); s.x += Math.sin(a)*w*.3; s.y -= Math.cos(a)*w*.3; if(e2 > 0){ s.v = Math.min(s.v, Math.max(b.v, s.v*.985)); b.v += 40*dt; } else b.v *= .99; if(s.cool <= 0){ s.cool = .8; Audio_.thud(); } }
    p = at(t, b.prog, b.lat); b.x = p.x; b.y = p.y; b.a = p.a + clamp((b.want - b.lat)*.004, -.12, .12); if(b.z === undefined || dt > .2){ b.z = p.z; b.vz = 0; b.g0 = p.z; } b.vz -= 380*dt; b.z += b.vz*dt; if(b.z <= p.z){ b.z = p.z; b.vz = clamp((p.z - b.g0)/dt, -300, 240); } b.g0 = p.z; b.i = p.i; });
}
/* two pedals for the ones who want them: hold GAS to go, hold BRAKE to stop */
var PED = {g:0, b:0};
[['g', 'pedGas', 'GAS'], ['b', 'pedBrk', 'BRAKE']].forEach(function(q){ var b = el('div', '', q[2]); b.id = q[1]; b.className = 'pad ped'; $('pads').appendChild(b); function up(){ PED[q[0]] = 0; b.classList.remove('down'); } b.addEventListener('pointerdown', function(e){ e.preventDefault(); try{ b.setPointerCapture(e.pointerId); }catch(x){} PED[q[0]] = 1; b.classList.add('down'); }); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); });
(function(){ var c = document.createElement('style'); c.textContent = '.pad.ped{display:none;border-radius:20px;font-size:17px}body.peds .pad.ped{display:flex;align-items:center;justify-content:center}#pedGas{right:14px;width:84px;height:120px;background:linear-gradient(#b9f5b0,#3fae4a)}#pedBrk{right:110px;width:96px;height:84px;background:linear-gradient(#ffc9c0,#e0483a)}body.peds .pad.a,body.peds .pad.b,body.peds .pad.c{width:70px;height:70px;font-size:13px}body.peds .pad.a{right:14px;bottom:154px}body.peds .pad.c{right:122px!important;bottom:118px!important}body.peds .pad.b{right:122px;bottom:196px}'; document.head.appendChild(c); })();
function peds(on){ var c = document.body.classList; if(c.contains('peds') === !!on) return; c[on ? 'add' : 'remove']('peds'); PED.g = PED.b = 0; }
function labels(){ peds(data().ped); var a = $('padA'), b = $('padB'), c = $('padC'), x = S.bt > 0 ? '🔥' : S.turbo < 1 ? Math.floor(S.turbo*100) + '%' : 'TURBO'; if(a.hidden) a.hidden = false; if(b.hidden) b.hidden = false; if(c && c.hidden) c.hidden = false; if(a.textContent !== x) a.textContent = x; if(b.textContent !== 'HONK') b.textContent = 'HONK'; }
function bar(){
  if(!S) return; var L = S.mode ? [['stop', '✖ Stop']] : [['menu', '🏁 What to do'], ['leave', '🚪 Leave']], b = $('boatBar'), j = !S.mode && joinable(), key; if(j) L.unshift(['join', '🏁 Race with ' + tagName(j.s)]); L.splice(L.length - (S.mode ? 0 : 1), 0, ['view', '👀 View']); if(!S.mode) L.splice(1 + (j ? 1 : 0), 0, ['ped', data().ped ? '🦶 Pedals: on' : '🦶 Pedals: off']); if(!(S.cnt > 0) && (S.offT > 1.5 || S.wrong > 1.6 || S.slow > 2.5)) L.push(['lift', '🚁 Back to the track']); if(!S.mode && S.kind === 'time' && window.Times) L.unshift(['time', Times.set() ? '⏰ Going to: ' + Times.ERAS[Times.set()].ic : '⏰ Set the time']); key = 'race' + L.map(function(w){ return w[1]; }).join(); b.hidden = false; if(b.dataset.key === key) return; b.dataset.key = key; b.innerHTML = '';
  L.forEach(function(w){ var c = el('button', '', w[1]); c.className = 'chip'; c.type = 'button'; c.onclick = function(ev){ ev.stopPropagation(); if(!S) return; Audio_.blip(700); if(w[0] === 'stop') stop(); else if(w[0] === 'ped'){ var d_ = data(); d_.ped = d_.ped ? 0 : 1; keep(); toast(d_.ped ? '🦶 Hold GAS to go, and BRAKE to stop' : '🦶 The gas is automatic'); } else if(w[0] === 'menu') menu(); else if(w[0] === 'lift') lift(); else if(w[0] === 'time') Times.panel('race'); else if(w[0] === 'view'){ S.view = 1 - S.view; S.cam = null; data().view = S.view; keep(); } else if(w[0] === 'join'){ var o = joinable(); if(o) race(o.cnt); } else close(); }; b.appendChild(c); });
}

/* ============================ FRIENDS ON THE OTHER IPAD ============================ */
function here(){ if(!API.on || !S) return 0; var s = S; return [s.tr.g, Math.round(s.x), Math.round(s.y), +s.a.toFixed(2), Math.round(s.z), Math.round(s.v), KINDS.indexOf(s.kind), Math.round(s.prog), s.mode === 'race' ? s.cnt > 0 ? Math.ceil(s.cnt*10) : 0 : -1, s.col]; }
function ok(q){ return Array.isArray(q) && q.length === 10 && q.slice(0, 9).every(function(v){ return typeof v === 'number' && isFinite(v); }) && KINDS[q[6]] && typeof q[9] === 'string' && /^#[0-9a-f]{6}$/i.test(q[9]) ? q : null; }
function pal(dt){
  if(Net.st !== 'on'){ pals = {}; return; } var seen = {}; peerList().forEach(function(p){ var q = ok(p.s.rk), o, k, key; if(!q) return; seen[p.role] = 1; o = pals[p.role]; if(!o || o.t !== (q[0] ? 'dirt' : 'oval')){ toast('🏁 ' + tagName(p.s) + (q[0] === S.tr.g ? ' is on the track!' : ' is on the other track!')); o = pals[p.role] = {x:q[1], y:q[2], a:q[3], z:q[4]}; }
    o.t = q[0] ? 'dirt' : 'oval'; key = q.join(); if(key !== o.key){ o.key = key; o.tx = q[1]; o.ty = q[2]; o.age = 0; } o.age += dt; k = Math.min(1, dt*7); var u = Math.min(.35, o.age)*q[5], gx = o.tx + Math.cos(q[3])*u, gy = o.ty + Math.sin(q[3])*u; if(Math.hypot(gx - o.x, gy - o.y) > 700){ o.x = gx; o.y = gy; } o.x += (gx - o.x)*k; o.y += (gy - o.y)*k; o.z += (q[4] - o.z)*k; o.a = wrapA(o.a + wrapA(q[3] - o.a)*k); o.v = q[5]; o.kind = KINDS[q[6]]; o.prog = q[7]; o.cnt = q[8]/10; o.rc = q[8] >= 0; o.col = q[9]; o.s = p.s; }); Object.keys(pals).forEach(function(r){ if(!seen[r]) delete pals[r]; });
}
function joinable(){ var r = null; Object.keys(pals).forEach(function(k){ var o = pals[k]; if(S && o.t === S.tr.id && o.rc && o.cnt > 1.2) r = o; }); return r; }

/* ============================ THE PICTURE ============================ */
function stance(t, c, i){ var co = Math.cos(c.a), si = Math.sin(c.a), f = ground(t, c.x + co*20, c.y + si*20, i), b = ground(t, c.x - co*20, c.y - si*20, i), r = ground(t, c.x - si*11, c.y + co*11, i), l = ground(t, c.x + si*11, c.y - co*11, i); return [Math.atan2(f - b, 40), Math.atan2(l - r, 22)]; }
function draw(g, t_){
  if(!S) return; var s = S, t = s.tr, white = Life.white(), dk = Life.dark(), C = [], Th = [], B = [], tall = VH > VW, low = innerHeight < 480, q, i, vv = clamp(s.v/(t.g ? 420 : 950), 0, 1.2); s.drawn = 1;
  function car(o, k, col, me){ var st = stance(t, o, o.i === undefined ? undefined : o.i), gz = me ? s.g0 : ground(t, o.x, o.y, o.i), up = o.z - gz > 6; if(up) st = [clamp((o.vz || 0)*.0016, -.3, .3), 0]; if(me){ st[1] += clamp(s.steer*(t.g ? -.05 : -.02)*vv, -.1, .1); s.pp = (s.pp || 0) + (st[0] - (s.pp || 0))*.35; s.rr = (s.rr || 0) + (st[1] - (s.rr || 0))*.35; st = [s.pp, s.rr]; } C.push({x:o.x, y:o.y, h:o.z + .5, a:o.a - (me ? clamp(s.u*.0016, -.42, .42) : 0), p:st[0], r:st[1], kind:k, col:col, brake:me && s.brake, me:me, j:up ? o.z - gz : 0, st:me ? s.steer*.55 : undefined, rough:t.g ? me ? s.v > 20 ? off_(t, s) ? 1.6 : s.mudd ? 1.2 : .7 : 0 : .5 : .06}); B.push([o.x, o.y, 30, gz + 1.6]); }
  s.bots.forEach(function(b){ if(b.x === undefined) bots(1e-6); if(b.x !== undefined && Math.hypot(b.x - s.x, b.y - s.y) < 2600) car(b, b.k, b.c); }); Object.keys(pals).forEach(function(k){ var o = pals[k]; if(o.t !== t.id || !o.kind) return; if(o.near === undefined || !(o.nt > t_)){ o.nt = t_ + .2; o.i = loc(t, o.x, o.y).i; } car(o, o.kind, o.col); }); if(!s.view) car(s, s.kind, s.col, 1);
  if(!s.mode){ q = way(t); Th.push({k:'race:way', x:q.x, y:q.y, h:ground(t, q.x, q.y), a:q.a + (t.g ? 1 : -1)*Math.PI/2}); }
  if(s.stars) s.stars.forEach(function(p){ if(p.x) return; var e = mod(p.s - s.s + 200, t.L); if(e > 2200) return; var w = at(t, p.s, p.lat); Th.push({k:'race:star', x:w.x, y:w.y, h:w.z + 16 + p.up + Math.sin(t_*3 + p.s)*3, a:t_*2 + p.s}); });
  if(s.gate){ q = s.gate; for(i=0; i<3; i++){ var w = at(t, q.s, (i - 1)*t.half*.62); Th.push({k:'race:sign', x:w.x, y:w.y, h:w.z, a:w.a, s:t.g ? .62 : 1, c:q.done && q.L[i] === q.a ? '#6ee6a0' : '#ffd479'}); } }
  if(!t.g || 1){ for(i=0; i<2; i++) Th.push({k:'race:flag', x:at(t, 0, (i ? 1 : -1)*(t.half + 26)).x, y:at(t, 0, (i ? 1 : -1)*(t.half + 26)).y, h:at(t, 0, 0).z, a:Math.sin(t_*3 + i)*.25}); }
  var cm = s.cam || (s.cam = {a:s.a, z:s.z}); cm.a = wrapA(cm.a + wrapA(s.a - cm.a)*(s.cnt > 0 ? 1 : .13)); cm.z += (s.z - cm.z)*.25; var bk = s.view ? 4 : (tall ? 146 : 118) + vv*16, up = s.view ? 21 : tall ? 72 : 58, ca = s.view ? s.a : cm.a, cx = s.x - Math.cos(ca)*bk, cy = s.y - Math.sin(ca)*bk, cz = Math.max((s.view ? s.z : cm.z) + up, ground(t, cx, cy, s.i) + (s.view ? 14 : 20)), jit = s.bt > 0 && !s.view ? Math.random()*.7 : 0;
  var cam = {x:cx, y:cy, h:cz + jit, a:ca, p:s.view ? (s.pp || 0)*.7 - .05 : low ? -.17 : -.27, r:s.view ? (s.rr || 0)*.6 : 0, tan:(tall ? .72 : .5) + vv*.09 + (s.bt > 0 ? .07 : 0)}, dy_ = white ? ['#dfeaf2', '#8fbce0'] : ['#d3ecf8', '#58aee8'], ni = ['#33447a', '#0a1030'];
  // a car right behind you must not fill the picture
  C = C.filter(function(c){ return c.me || (c.x - cx)*Math.cos(ca) + (c.y - cy)*Math.sin(ca) > (s.view ? 34 : 74); });
  s.fov = (s.fov || cam.tan) + (cam.tan - (s.fov || cam.tan))*.1; cam.tan = s.fov;
  s.three = !!(window.Town3D && Town3D.era && Town3D.era(t_, {ground:'race:' + t.id + (white ? 1 : 0), sky:[mixc(dy_[0], ni[0], dk), mixc(dy_[1], ni[1], dk)], cam:cam, things:Th, people:[], cars:C, blobs:B, goal:null, fog:LOW ? 1100 : 1700, dk:dk*.55}));
  function spot(x, y, h){ if(s.three) return Town3D.airProj(x, y, h); return {x:(x - s.x)*s.zz + VW/2, y:(y - s.y)*s.zz + VH*.55, k:s.zz}; } if(!s.three) flat(g, t, C, dk, white);
  s.fx.forEach(function(p){ var q = spot(p.x, p.y, p.h); if(!q) return; g.globalAlpha = (1 - p.t)*(p.g ? 1 : .55); g.fillStyle = p.c; g.beginPath(); g.arc(q.x, q.y, Math.min(40, p.r*(p.g ? 1 : 1 + p.t*2.4)*q.k), 0, 7); g.fill(); }); g.globalAlpha = 1;
  if(s.bt > 0){ g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 2; for(i=0; i<(LOW ? 10 : 22); i++){ var an = Math.random()*TAU, r0 = Math.max(VW, VH)*(.32 + Math.random()*.2); g.beginPath(); g.moveTo(VW/2 + Math.cos(an)*r0, VH*.45 + Math.sin(an)*r0); g.lineTo(VW/2 + Math.cos(an)*r0*1.35, VH*.45 + Math.sin(an)*r0*1.35); g.stroke(); } }
  if(white){ g.fillStyle = 'rgba(255,255,255,.75)'; for(i=0; i<(LOW ? 14 : 34); i++){ var z = 1 + (t_*(.5 + vv*1.6) + i*.37) % 1*2.2, ang = i*2.4; g.beginPath(); g.arc(VW/2 + Math.cos(ang)*z*z*VW*.09, VH*.4 + Math.sin(ang)*z*z*VH*.11, z*.8, 0, 7); g.fill(); } }
  hud(g, t_, spot, low, tall); if(s.flash > 0){ g.fillStyle = 'rgba(255,255,255,' + Math.min(1, s.flash*1.8) + ')'; g.fillRect(0, 0, VW, VH); }
}
function pill(g, x, y, w, h, c){ g.fillStyle = c || 'rgba(3,24,43,.8)'; roundRect(g, x, y, w, h, Math.min(16, h/2)); g.fill(); }
function hud(g, t_, spot, low, tall){
  var s = S, t = s.tr, y = low ? 60 : tall ? 172 : 66, top_ = '', w, q, i, z = low ? 19 : 25; g.textAlign = 'center';
  s.bots.forEach(function(b){ if(b.x === undefined) return; var e = b.prog - s.prog; if(e < -30 || e > 900) return; q = spot(b.x, b.y, b.z + 34); if(!q) return; g.globalAlpha = clamp((900 - e)/300, 0, 1); g.font = '700 ' + Math.round(clamp(12*q.k, 11, 18)) + 'px Nunito, sans-serif'; shadowText2(g, b.n, q.x, q.y); g.globalAlpha = 1; }); Object.keys(pals).forEach(function(k){ var o = pals[k]; if(o.t !== t.id || !o.s) return; q = spot(o.x, o.y, o.z + 40); if(q) drawFriendTag(g, q.x, q.y, o.s); });
  if(s.gate) s.gate.L.forEach(function(v, i){ var p = at(t, s.gate.s, (i - 1)*t.half*.62), k = t.g ? .62 : 1; if(s.prog > s.gate.s + 6) return; q = spot(p.x, p.y, p.z + 62*k); if(!q || q.k < .06) return; g.font = '700 ' + Math.round(clamp(38*k*q.k, 17, 120)) + 'px Comfortaa, sans-serif'; g.textBaseline = 'middle'; if(!s.three || 38*k*q.k < 17){ w = g.measureText(v).width + 12; pill(g, q.x - w/2, q.y - 13, w, 26, '#fff7e0'); } g.fillStyle = '#17324a'; g.fillText(v, q.x, q.y); g.textBaseline = 'alphabetic'; });
  if(!s.mode){ q = way(t); var wq = spot(q.x, q.y, ground(t, q.x, q.y) + 104); if(wq && wq.k > .1){ g.font = '700 17px Comfortaa, sans-serif'; w = g.measureText('🏘️ Town').width + 24; pill(g, wq.x - w/2, wq.y - 20, w, 30, '#2f8f4e'); g.fillStyle = '#fff'; g.fillText('🏘️ Town', wq.x, wq.y + 1); } }
  if(s.mode === 'race') top_ = (s.cnt > 0 ? '' : ord(place()) + '   ') + 'Lap ' + clamp(s.lap + 1, 1, s.fin) + '/' + s.fin + '   ' + Math.round(s.pts) + ' pts'; else if(s.mode === 'speed') top_ = '🚀 ' + Math.round(s.max/t.mph) + ' mph   Lap ' + clamp(s.lap + 1, 1, 2) + '/2'; else if(s.mode === 'star') top_ = '⭐ ' + s.got + '/12'; else if(s.gate) top_ = s.gate.t + (s.gate.t[0] === 'F' ? '' : ' = ?') + '   ' + Math.min(s.gate.of, s.gate.i + 1) + '/' + s.gate.of;
  if(top_){ g.font = '700 ' + z + 'px Comfortaa, sans-serif'; w = g.measureText(top_).width + 36; pill(g, VW/2 - w/2, y, w, z + 17); g.fillStyle = s.mode === 'race' && s.offT > .1 ? '#ffb3a0' : '#fff'; g.fillText(top_, VW/2, y + z + 3); }
  // how fast?
  var mph = Math.round(s.v/t.mph), sx = VW < 560 ? 92 : VW/2, sy = VH - (low ? 16 : 26), k = clamp(s.v/(top(s.kind, t.g)*1.16), 0, 1); pill(g, sx - 74, sy - 52, 148, 62); g.fillStyle = s.bt > 0 ? '#ffb02e' : '#ffffff'; g.font = '700 32px Comfortaa, sans-serif'; g.fillText(mph, sx - 18, sy - 19); g.font = '700 14px Nunito, sans-serif'; g.fillStyle = '#a9d3e6'; g.fillText('mph', sx + 40, sy - 20); pill(g, sx - 60, sy - 8, 120, 8, 'rgba(255,255,255,.2)'); pill(g, sx - 60, sy - 8, Math.max(8, 120*k), 8, s.slip ? '#6ee6a0' : k > .85 ? '#ff7a4f' : '#7fe6ff');
  if(s.kind === 'time' && !s.mode && window.Times) Times.gauge(g, s.v/t.mph, warp(), VH*(tall ? .47 : .3));
  // the little map
  var m = low ? 84 : 116, mx = VW - m - 16, my = low ? 60 : tall ? 112 : 70, bx = t.box, sc = Math.min(m/(bx[2] - bx[0]), m/(bx[3] - bx[1])), X = function(x){ return mx + m/2 + (x - (bx[0] + bx[2])/2)*sc; }, Y = function(v){ return my + m*.35 + (v - (bx[1] + bx[3])/2)*sc; }; if(!tall || !top_ || VW > 500 || 1){ g.lineJoin = 'round'; [['rgba(3,24,43,.75)', 9], ['#ffffff', 4]].forEach(function(l){ g.strokeStyle = l[0]; g.lineWidth = l[1]; g.beginPath(); for(i=0; i<t.n; i+=2){ if(i) g.lineTo(X(t.P[i].x), Y(t.P[i].y)); else g.moveTo(X(t.P[i].x), Y(t.P[i].y)); } g.closePath(); g.stroke(); }); if(t.pit){ g.fillStyle = '#8a5f3a'; g.beginPath(); g.arc(X(t.pit[0]), Y(t.pit[1]), t.pit[2]*sc, 0, 7); g.fill(); }
    s.bots.forEach(function(b){ if(b.x === undefined) return; dot(b.x, b.y, 3, b.c); }); Object.keys(pals).forEach(function(k){ if(pals[k].t === t.id) dot(pals[k].x, pals[k].y, 4.5, '#ff7ab0'); }); dot(s.x, s.y, 5.5, '#ffd23f'); } function dot(x, y, r, c){ g.fillStyle = c; g.strokeStyle = '#03182b'; g.lineWidth = 1.5; g.beginPath(); g.arc(X(x), Y(y), r, 0, 7); g.fill(); g.stroke(); }
  if(s.cnt > 0){ i = Math.ceil(s.cnt); var lx = VW/2 - 84, ly = VH*.3; pill(g, lx, ly, 168, 62, 'rgba(10,14,20,.88)'); for(w=0; w<3; w++){ g.fillStyle = i <= 3 - w ? '#ff3b30' : '#47201f'; g.beginPath(); g.arc(lx + 34 + w*50, ly + 31, 19, 0, 7); g.fill(); } if(i > 3){ g.fillStyle = '#fff'; g.font = '700 24px Comfortaa, sans-serif'; g.fillText(i, VW/2, ly + 92); } }
  if(s.sayT > 0 && !overlay) words(g, s.say, y + (top_ ? z + 27 : tall ? 40 : 42), low, tall ? VW - 40 : VW - 2*(m + 40)); if(s.pop){ g.globalAlpha = clamp((1.7 - s.pop.k)*2, 0, 1); shadowText(g, s.pop.t, VW/2, VH*.42 - s.pop.k*20, low || tall ? 25 : 36, s.pop.c); g.globalAlpha = 1; }
}
function shadowText2(g, t, x, y){ g.fillStyle = 'rgba(3,24,43,.7)'; g.fillText(t, x + 1, y + 1.5); g.fillStyle = '#fff'; g.fillText(t, x, y); }
function words(g, t, y, low, mw){ var z = low ? 14 : 17, m = Math.min(mw, 560), L = [], l = '', w = 0, i; g.font = '700 ' + z + 'px Nunito, sans-serif'; t.split(' ').forEach(function(q){ if(g.measureText(l + ' ' + q).width > m - 30){ L.push(l); l = q; } else l = l ? l + ' ' + q : q; }); L.push(l); L.forEach(function(x){ w = Math.max(w, g.measureText(x).width); }); pill(g, VW/2 - w/2 - 16, y, w + 32, L.length*(z + 6) + 12, 'rgba(3,24,43,.72)'); g.fillStyle = '#eaf9ff'; for(i=0; i<L.length; i++) g.fillText(L[i], VW/2, y + z + 5 + i*(z + 6)); }
function hex(c){ var v = parseInt(c.slice(1), 16); return [v >> 16, v >> 8 & 255, v & 255]; }
function mixc(a, b, k){ a = hex(a); b = hex(b); return '#' + a.map(function(v, i){ return ('0' + Math.round(v + (b[i] - v)*k).toString(16)).slice(-2); }).join(''); }
/* from above, for an iPad without 3D */
function flat(g, t, C, dk, white){
  var s = S, z = s.zz = t.g ? .72 : .4, X = function(x){ return (x - s.x)*z + VW/2; }, Y = function(y){ return (y - s.y)*z + VH*.55; }, i; g.fillStyle = white ? mixc('#eef4f8', '#4a5a86', dk) : mixc(t.g ? '#a9b56a' : '#8cc474', '#33506a', dk); g.fillRect(0, 0, VW, VH); g.lineJoin = 'round';
  function path(){ g.beginPath(); t.P.forEach(function(p, i){ if(i) g.lineTo(X(p.x), Y(p.y)); else g.moveTo(X(p.x), Y(p.y)); }); g.closePath(); } [[t.g ? '#8a6a42' : '#ffffff', t.half*2 + 14], [t.g ? '#c79a62' : '#5a626b', t.half*2]].forEach(function(l){ g.strokeStyle = l[0]; g.lineWidth = l[1]*z; path(); g.stroke(); }); g.setLineDash([40*z, 40*z]); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3*z; path(); g.stroke(); g.setLineDash([]);
  if(t.g){ g.fillStyle = '#6b4a2c'; g.beginPath(); g.arc(X(t.pit[0]), Y(t.pit[1]), t.pit[2]*z, 0, 7); g.fill(); woods(t).forEach(function(q){ g.fillStyle = q[2] ? white ? '#cfe0e6' : '#37784f' : '#9a938a'; g.beginPath(); g.arc(X(q[0]), Y(q[1]), (q[2] ? 26 : 18)*z, 0, 7); g.fill(); }); [[t.water, '#5fb8dc', 105]].concat(t.mud.map(function(q){ return [q, '#6b4a2c', MUD]; }), t.jump.map(function(j){ return [j - 60, '#e6c08a', 70]; })).forEach(function(m){ for(i=-m[2]; i<=m[2]; i+=20){ var a = at(t, m[0] + i, -t.half*.8), b = at(t, m[0] + i, t.half*.8); g.strokeStyle = m[1]; g.lineWidth = 22*z; g.beginPath(); g.moveTo(X(a.x), Y(a.y)); g.lineTo(X(b.x), Y(b.y)); g.stroke(); } }); }
  for(i=0; i<12; i++){ var p = at(t, i % 2 ? 0 : 12, (i/11*2 - 1)*t.half*.94); g.fillStyle = i % 2 ? '#fff' : '#111'; g.save(); g.translate(X(p.x), Y(p.y)); g.rotate(p.a); g.fillRect(-6*z, -t.half/12*z, 12*z, t.half/6*z); g.restore(); }
  g.textAlign = 'center'; if(s.stars) s.stars.forEach(function(p){ if(p.x) return; var w = at(t, p.s, p.lat); g.fillStyle = '#000'; g.font = Math.round(34*z) + 'px serif'; g.fillText('⭐', X(w.x), Y(w.y) + 10*z); });
  C.forEach(function(c){ var u = 1 + Math.max(0, c.h - (c.g || c.h))*.01; g.save(); g.translate(X(c.x), Y(c.y)); g.rotate(c.a); g.scale(z*1.25*u, z*1.25*u); g.fillStyle = '#23272d'; [[-16, -13], [10, -13], [-16, 8], [10, 8]].forEach(function(w){ g.fillRect(w[0], w[1], 10, 5); }); g.fillStyle = c.col; roundRect(g, -24, -9, 48, 18, 8); g.fill(); g.fillStyle = '#33485a'; roundRect(g, -8, -6, 14, 12, 4); g.fill(); g.restore(); });
}

/* ============================ 3D THINGS ============================ */
function mesh(M, k){
  var i, j, t, white, P; if(k.indexOf('race:oval') === 0) speedway(M, k.slice(-1) === '1'); else if(k.indexOf('race:dirt') === 0) trail(M, k.slice(-1) === '1');
  else if(k === 'race:star'){ for(i=0; i<10; i++){ var r0 = i % 2 ? 5 : 12, r1 = i % 2 ? 12 : 5, a = i/10*TAU + TAU/4, b = (i + 1)/10*TAU + TAU/4; M.em = 1; [-1, 1].forEach(function(z){ M.tri([0, 0, z*3], [Math.cos(a)*r0, Math.sin(a)*r0, 0], [Math.cos(b)*r1, Math.sin(b)*r1, 0], [0, 0, z], M.col('#ffd23f')); }); } }
  else if(k === 'race:sign'){ M.stick([0, 0, -30], [0, 88, -30], 2, '#59626a'); M.stick([0, 0, 30], [0, 88, 30], 2, '#59626a'); M.soft = 0; M.box(-1, 2, 36, 90, -36, 36, {s:0}); M.box(-2, -1, 40, 86, -32, 32, '#fff7e0'); }
  else if(k === 'race:way'){ [-52, 52].forEach(function(z){ M.stick([0, 0, z], [0, 92, z], 3, '#e8ecef'); }); M.soft = 0; M.box(-3, 3, 66, 92, -56, 56, '#2f8f4e'); M.em = 1; [-4, 3].forEach(function(q){ M.box(q, q + 1, 70, 82, -9, 9, '#ffffff'); for(i=0; i<5; i++) M.box(q, q + 1, 82 + i*1.6, 83.6 + i*1.6, -12 + i*2.4, 12 - i*2.4, '#ffd23f'); }); M.em = 0; }
  else if(k === 'race:flag'){ M.stick([0, 0, 0], [0, 74, 0], 1.4, '#e8ecef'); M.soft = 0; for(i=0; i<5; i++) for(j=0; j<3; j++) M.box(1 + i*7, 8 + i*7, 52 + j*7, 59 + j*7, -.4, .4, (i + j) % 2 ? '#1d232b' : '#ffffff'); }
}
/* bands of colour along the track. L: [from lat, to lat, colour, up from the ground at each side] */
function bands(M, t, L, hz){
  for(var i=0; i<t.n; i++) L(i).forEach(function(b){ var c = M.col(b[2]), p = pt(i, b[0], b[3] || 0), q = pt(i, b[1], b[4] === undefined ? b[3] || 0 : b[4]), r = pt(i + 1, b[1], b[4] === undefined ? b[3] || 0 : b[4]), s = pt(i + 1, b[0], b[3] || 0), N = b[5] ? [Math.sin(t.P[i].a)*b[5], .2, -Math.cos(t.P[i].a)*b[5]] : [0, 1, 0]; M.quad(p, q, r, s, N, c); });
  function pt(i, lat, up){ i = i % t.n; var p = t.P[i], x = p.x - Math.sin(p.a)*lat, y = p.y + Math.cos(p.a)*lat; return [x, hz(i, lat, x, y) + up, y]; }
}
function tree(M, x, z, y, s, w){ M.cone(x, y - 4, y + 12*s, z, 4*s, 3.4*s, '#6b4a32', 6, 0); for(var j=0; j<(LOW ? 2 : 3); j++) M.cone(x, y + (9 + j*17)*s, y + (40 + j*18)*s, z, (25 - j*6)*s, 0, w && j ? '#ffffff' : ['#2f6b47', '#37784f', '#418759'][j], LOW ? 6 : 9, 0); }
function speedway(M, w){
  var t = track('oval'), i, j, H = t.half, gr = w ? '#eaf1f6' : '#7dbb62', gr2 = w ? '#dbe7ef' : '#74b25a', cr = ['#e86a8f', '#5b7db8', '#ffd23f', '#9d8cff', '#ff9a5c', '#ffffff', '#6ee6a0'], x; M.soft = 0;
  for(i=0; i<16; i++) for(j=0; j<9; j++) M.flat(-4000 + i*500, -2250 + j*500, 500, 500, (i + j) % 2 ? gr : gr2, -3);
  bands(M, t, function(i){ var a = i % 2 ? '#565e67' : '#596169', cb = i % 2 ? '#d9302f' : '#ffffff'; return [[-H - 34, -H - 8, '#8a939b', .3], [-H - 8, -H, cb, .5], [-H, -H + 5, '#ffffff'], [-H + 5, -49, a], [-49, -45, i % 2 ? a : '#eef2f5'], [-45, 45, '#4d555e'], [45, 49, i % 2 ? a : '#eef2f5'], [49, H - 5, a], [H - 5, H, '#ffffff'], [H, H + .1, '#eef2f5', 0, 20, 1], [H, H + 6, i % 8 < 4 ? '#d9302f' : '#2f62b8', 20], [H + 6, H + 90, '#aab3ba', 20, -80]]; }, function(i, l){ return l < -H ? 0 : t.P[i].b*(Math.min(l, H) + H); });
  // the finish line, two rows of squares
  for(i=0; i<20; i++) for(j=0; j<2; j++) M.flat(j*14 - 14, 900 - H + i*15, 14, 15, (i + j) % 2 ? '#1d232b' : '#ffffff', .8);
  for(i=0; i<6; i++) M.flat(-90 - i*46, 900 + (i % 2 ? 1 : -1)*51 - 16, 3, 32, '#ffffff', .8);
  // the grandstands, full of people
  for(var b=0; b<4; b++){ x = -1360 + b*700; M.box(x, x + 620, -3, 14, 900 + H + 26, 900 + H + 60, '#8d98a2'); for(j=0; j<5; j++) M.box(x, x + 620, 0, 24 + j*15, 900 + H + 60 + j*24, 900 + H + 84 + j*24, j % 2 ? '#c9d1d8' : '#b9c2ca'); M.box(x, x + 620, 150, 156, 900 + H + 90, 900 + H + 200, ['#d9302f', '#2f62b8', '#ffb02e', '#2f9a55'][b]); [x + 12, x + 304, x + 602].forEach(function(p){ M.box(p, p + 6, 0, 150, 900 + H + 184, 900 + H + 190, '#8d98a2'); }); for(i=0; i<(LOW ? 40 : 105); i++){ j = i % 5; var px = x + 14 + Math.floor(i/5)*(LOW ? 74 : 28.6) + j*4, pz = 900 + H + 66 + j*24, py = 24 + j*15; M.box(px, px + 9, py, py + 14, pz, pz + 7, cr[(i*5 + (i >> 2)) % 7]); M.box(px + 1.5, px + 7.5, py + 14, py + 21, pz + .5, pz + 6.5, ['#f7dcc6', '#c68a5e', '#8d5a3b'][(i*7 + (i >> 1)) % 3]); } }
  // over the line, the bridge with the lights
  M.box(-8, 8, 0, 118, 900 - H - 40, 900 - H - 26, '#2f62b8'); M.box(-8, 8, 0, 118, 900 + H + 10, 900 + H + 24, '#2f62b8'); M.box(-10, 10, 118, 146, 900 - H - 44, 900 + H + 28, '#2f62b8'); for(i=0; i<34; i++) for(j=0; j<2; j++) M.box(-11, -10, 122 + j*10, 132 + j*10, 900 - H + i*9 - 6, 900 - H + i*9 + 3, (i + j) % 2 ? '#1d232b' : '#ffffff');
  // inside: the tower, the pit houses, a pond, trees
  M.soft = 3; for(i=0; i<6; i++) M.box(-60 + i*5, 60 - i*5, i*34, i*34 + 30, 560 + i*3, 640 - i*3, i % 2 ? '#dfe6ea' : '#ffffff'); for(i=0; i<6; i++){ M.em = 2; M.box(-55 + i*5, 55 - i*5, i*34 + 10, i*34 + 24, 640 - i*3, 641 - i*3, '#a9d8f2'); M.em = 0; } M.stick([0, 204, 600], [0, 250, 600], 2, '#e8ecef'); for(i=0; i<5; i++){ x = 160 + i*110; M.box(x, x + 96, 0, 42, 600, 660, cr[i]); M.box(x - 3, x + 99, 42, 48, 596, 666, w ? '#ffffff' : '#59626a'); M.box(x + 14, x + 82, 0, 32, 660, 661.5, '#2b3138'); } M.disc(-700, 100, 260, w ? '#d9ecf6' : '#5fb8dc', -2, 26, 170);
  for(i=0; i<(LOW ? 26 : 64); i++){ var ta = i*2.399, rr = .28 + (i % 9)/14; if(i % 2) tree(M, Math.cos(ta)*1900*rr + 200, Math.sin(ta)*560*rr - 160, -3, 1.3 + (i % 5)*.2, w); else { var an = i/64*TAU*(LOW ? 2.4 : 1); tree(M, Math.cos(an)*3000, Math.sin(an)*1500 - (Math.sin(an) > .3 ? -60 : 0), -3, 2 + (i % 4)*.4, w); } }
}
function trail(M, w){
  var t = track('dirt'), i, j, H = t.half, G = LOW ? 110 : 64, X0 = -1900, Y0 = -1650, X1 = 1850, Y1 = 1450, x, z, c = w ? ['#eef4f8', '#e2ebf2'] : ['#9db765', '#93ad5c']; M.soft = 0;
  for(x=X0; x<X1; x+=G) for(z=Y0; z<Y1; z+=G){ var p = [[x, z], [x + G, z], [x + G, z + G], [x, z + G]].map(function(q){ return [q[0], hill(q[0], q[1]) - (LOW ? 3 : 1), q[1]]; }), nx = p[0][1] - p[1][1], nz = p[0][1] - p[3][1]; M.quad(p[0], p[1], p[2], p[3], [nx/G*1.6, 1, nz/G*1.6], M.col(c[(Math.round((x - X0)/G) + Math.round((z - Y0)/G)) % 2])); } M.flat(-5200, -5200, 10400, 10400, c[0], -58);
  var d1 = w ? '#c9a57c' : '#c2935a', d2 = w ? '#bd9870' : '#b88a52';
  bands(M, t, function(i){ var s = (i + .5)*t.D, e = function(q){ return Math.abs(mod(s - q + t.L/2, t.L) - t.L/2); }, m = t.mud.some(function(q){ return e(q) < MUD; }), wa = e(t.water) < 115, a = m ? '#6b4a2c' : wa ? '#5fb8dc' : i % 2 ? d1 : d2; return [[-H - 24, -H, w ? '#dfe6ea' : '#a98a55', -8, 0], [-H, -34, a], [-34, -20, m || wa ? a : '#a67a45'], [-20, 20, a], [20, 34, m || wa ? a : '#a67a45'], [34, H, a], [H, H + 24, w ? '#dfe6ea' : '#a98a55', 0, -8]]; }, function(i, l, x, y){ return hill(x, y) + 4; });
  // the jumps, painted so you see them coming
  t.jump.forEach(function(j){ var u, B = [-150, -120, -90, -60, -30, 0, 40, 80, 120]; for(u=0; u<B.length - 1; u++){ var a = at(t, j + B[u], -H + 8), b = at(t, j + B[u], H - 8), c = at(t, j + B[u + 1], H - 8), d = at(t, j + B[u + 1], -H + 8), up = 1; if(B[u] === 0) { a.z = b.z = hill(a.x, a.y) + 48; } var N = B[u] < 0 ? [-Math.cos(a.a)*.35, 1, -Math.sin(a.a)*.35] : [Math.cos(a.a)*.35, 1, Math.sin(a.a)*.35]; M.quad([a.x, a.z + up, a.y], [b.x, b.z + up, b.y], [c.x, c.z + up, c.y], [d.x, d.z + up, d.y], N, M.col(B[u] === -30 ? '#ff8a2f' : u % 2 ? '#d9a868' : '#cf9d5c')); [[a, d], [b, c]].forEach(function(e){ M.quad([e[0].x, hill(e[0].x, e[0].y) - 2, e[0].y], [e[0].x, e[0].z + up, e[0].y], [e[1].x, e[1].z + up, e[1].y], [e[1].x, hill(e[1].x, e[1].y) - 2, e[1].y], [0, .4, 1], M.col('#8f6a3e')); }); } });
  for(i=0; i<12; i++) for(j=0; j<2; j++){ var f = at(t, j*12 - 6, (i/11*2 - 1)*(H - 7)); M.at(f.x, f.y, f.a); M.flat(-6, -7, 12, 14, (i + j) % 2 ? '#1d232b' : '#ffffff', f.z + 1); M.off(); }
  // tires on the outside of the corners, hay, rocks, trees
  t.P.forEach(function(p, i){ var q = side_(t, p, i), y; if(!q) return; y = hill(q[0], q[1]); if(q[2]) M.cone(q[0], y, y + 16, q[1], 12, 12, i % 4 ? '#ffffff' : '#d9302f', LOW ? 7 : 10); else M.box(q[0] - 15, q[0] + 15, y - 2, y + 17, q[1] - 10, q[1] + 10, '#e8c25a'); });
  woods(t).forEach(function(q){ if(!q[2]) M.ball(q[0], hill(q[0], q[1]) + 6, q[1], 16 + q[3] % 9, w ? '#e8eef2' : '#9a938a', 7, 5); else tree(M, q[0], q[1], hill(q[0], q[1]) - 2, 1.1 + (q[3] % 6)*.17, w); });
  // the mud field, laid over the hills
  var n0 = LOW ? 16 : 28, R = LOW ? 4 : 7; function mp(a, r){ var k = a/n0*TAU, d = t.pit[2]*r/R*(r === R ? 1 + .07*Math.sin(a*2.6) : 1), x = t.pit[0] + Math.cos(k)*d, y = t.pit[1] + Math.sin(k)*d; return [x, hill(x, y) + (r === R ? .8 : 2.2), y]; } for(i=0; i<R; i++) for(j=0; j<n0; j++) M.quad(mp(j, i), mp(j + 1, i), mp(j + 1, i + 1), mp(j, i + 1), [0, 1, 0], M.col(i === R - 1 ? '#7d5936' : (i + j) % 2 ? '#6b4a2c' : '#634427'));
}
function near(t, x, y){ var b = 1e9; t.P.forEach(function(p){ b = Math.min(b, Math.hypot(p.x - x, p.y - y)); }); return b; }
/* the two race cars. B is the paint */
function car(M, k, B){
  if(k === 'indy'){ M.hull([[-32, 5, 13, 5], [-24, 4, 18, 8], [-12, 3.4, 16, 11], [2, 3.4, 12, 9.5], [14, 3.6, 10, 5.4], [30, 4, 7.6, 3], [37, 4.4, 6.4, 1.6]], B); M.hull([[-22, 14, 19, 3], [-14, 14, 25, 3.8], [-8, 14, 22, 3.6]], '#ffffff'); M.ball(-3, 18.4, 0, 4.6, '#ffd23f', 12, 8); M.ball(-.6, 18.8, 0, 3.6, '#22262e', 10, 6, 0, 1, 2, 3.4); M.box(31, 38, 3, 4.6, -15, 15, '#ffffff'); [-15, 15].forEach(function(z){ M.box(30, 39, 2.6, 9, z - .7, z + .7, B); }); M.box(-37, -29, 21, 23, -14, 14, '#ffffff'); [-14, 14].forEach(function(z){ M.box(-38, -28, 12, 25, z - .7, z + .7, B); }); M.box(-34, -31, 11, 21, -1.4, 1.4, '#22262e');
    [[-23, 14.5, 8.2, 4], [22, 14.5, 7.4, 3.2]].forEach(function(q){ [-1, 1].forEach(function(z){ M.wheel(q[0], q[2], z*q[1], q[2], q[3], '#1d2127', '#e6d9a8'); M.stick([q[0], q[2], z*11], [q[0] - 4, 9, z*4], .7, '#3a4048'); M.stick([q[0], q[2], z*11], [q[0] + 5, 7, z*3], .7, '#3a4048'); }); }); M.em = 1; M.box(-37.6, -37, 8, 10, -2, 2, {s:1}); M.em = 0; }
  else { M.hull([[-26, 10, 17, 8], [-16, 8, 18, 10], [6, 8, 17, 10], [22, 9, 15, 7.6], [29, 10, 13, 5]], B); M.ball(-5, 26, 0, 5, '#ffd23f', 12, 8); M.ball(-2.4, 26.4, 0, 3.9, '#22262e', 10, 6, 0, 1, 2.1, 3.7); M.box(-10, 0, 16, 22, -5, 5, {s:0}); [-9.4, 9.4].forEach(function(z){ M.stick([8, 16, z], [1, 35, z*.86], 1, '#e8ecef'); M.stick([1, 35, z*.86], [-15, 35, z*.86], 1, '#e8ecef'); M.stick([-15, 35, z*.86], [-23, 16, z], 1, '#e8ecef'); }); [1, -15].forEach(function(x){ M.stick([x, 35, -8], [x, 35, 8], 1, '#e8ecef'); }); M.em = 1; [-5, 5].forEach(function(z){ M.ball(2.6, 37.5, z, 2, '#fff6c8', 8, 6); }); M.box(-26.6, -26, 12, 15, -6, -2, {s:1}); M.box(-26.6, -26, 12, 15, 2, 6, {s:1}); M.em = 0; M.box(-25, -17, 17, 23, -6, 6, '#59626a');
    [[-18, 15.5, 10.4], [19, 15.5, 9.6]].forEach(function(q){ [-1, 1].forEach(function(z){ M.wheel(q[0], q[2], z*q[1], q[2], 4.2, '#23272d', '#ffd23f'); M.stick([q[0], q[2], z*12], [q[0], 13, z*6], 1, '#59626a'); }); }); }
}

API.h = {pill:pill, words:words, mixc:mixc, tile:tile}; API.wake = wake; API.roll = roll; API.open = open; API.close = close; API.tick = tick; API.draw = draw; API.A = A; API.B = B; API.jump = jump; API.bar = bar; API.mesh = mesh; API.car = car; API.here = here; API.down = function(){}; API.speed = function(){ return S && !(S.cnt > 0) ? S.v : 0; }; API.info = function(){ return S ? {g:S.tr.g, k:S.v/(top(S.kind, S.tr.g) || 1), bt:S.bt > 0, air:S.air > .1, idle:S.cnt > 0, crowd:S.tr.g ? 0 : clamp(1 - Math.hypot(S.x, S.y - 1050)/1700, 0, 1), near:S.bots.reduce(function(m, b){ return b.x === undefined ? m : Math.min(m, Math.hypot(b.x - S.x, b.y - S.y)); }, 1e9)} : null; };
API.track = track; API.together = function(){ return !!(S && Object.keys(pals).some(function(k){ return pals[k].t === S.tr.id; })); };
API._ = function(){ return {S:S, pals:pals, enter:enter, way:way, race:race, speedy:speedy, stars:stars, nums:nums, tune:tune, cars:cars, menu:menu, stop:stop, track:track, things:things, lift:lift, loc:loc, at:at, place:place, data:data, ask:ask, put:put}; };
})();
