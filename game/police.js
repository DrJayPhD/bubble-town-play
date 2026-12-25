/* ============================================================
   Bubble Town: the police.

     COACH     a card shows the next light early and says what to do, and
               the helper slows the car until she has learned it
     LESSON    first friendly reminders, then a stop with a light lesson,
               then a practice drive. Tickets come only after that
     STOP      Officer Grace pulls you over. Every stop takes time
     POUND     too many tickets: the car goes to the police station, and
               so does the driver. She sits in the driving class behind
               the bars until she knows the rules, then buys the car back
     CLEAN     good driving takes the marks away again, one by one
   Nobody can get stuck: without enough coins she washes the police car
   instead. The littlest driver gets more warnings and smaller tickets.
   Saved in save.town.life.cop. Plain Safari 12 JavaScript.
   ============================================================ */
(function(){
"use strict";
if(window.Cop) return;
var GRACE = {name:'Officer Grace', skin:'#a8703f', hair:'#1a1a22', style:'bun', shirt:'#2d4a86', hatC:'#22345f', pants:'#22345f'};
var STOP = [1537, 1200], DOOR = [1537, 1106];
/* what went wrong, and the question that goes with it */
var RULES = {
  ran:  {t:'You drove through a red light.', q:'What does a red light mean?', ok:'🛑 Stop and wait', no:['🏎️ Go faster', '📯 Honk'], y:'Right! Other cars have green now. If you go too, you could crash.'},
  ranS: {t:'You did not stop at the stop sign.', q:'What do we do at a stop sign?', ok:'🛑 Stop all the way, then look', no:['🐢 Just go a little slower', '🙈 Close our eyes'], y:'Right! Stop, look both ways, and then go.'},
  bump: {t:'You drove too close to somebody walking.', q:'Who goes first, a car or a person walking?', ok:'🚶 The person walking', no:['🚗 The car', '🤷 The loudest one'], y:'Right! A car is heavy and hard. People always go first.'},
  fast: {t:'You drove much faster than the sign says.', q:'Why do we have speed limits?', ok:'🛡️ So we can stop in time', no:['🐌 Because cars get tired', '🎨 The numbers look nice'], y:'Right! A fast car needs a long way to stop.'}
};
RULES.ran.light = RULES.ranS.light = 1;
RULES.ran.tip = 'Red means stop. Wait at the white line until it is green.'; RULES.ranS.tip = 'At a stop sign, stop all the way. Then look and go.'; RULES.bump.tip = 'Stop for people who are walking.'; RULES.fast.tip = 'Look at the number on the speed sign, and slow down.';
var NEED = 4;      // good things in a row of the practice drive
/* the driving class */
var CLASS = [
  {p:'🔴', q:'The light is red. What do you do?', c:['🛑 Stop', '🏎️ Go'], ok:0, h:'Red means stop.'},
  {p:'🟡', q:'The light turns yellow. What does it say?', c:['🏎️ Hurry up!', '✋ Get ready to stop'], ok:1, h:'Yellow means that red comes next.'},
  {p:'🟢', q:'The light is green. What do you do first?', c:['👀 Look, then go', '😴 Take a nap'], ok:0, h:'Even on green, look first.'},
  {p:'STOP', q:'What does this sign say?', c:['🛑 Stop', '🍦 Shop'], ok:0, h:'S, T, O, P. Stop!'},
  {p:'20', q:'The sign says 20. How fast may you go?', c:['20 or slower', '30, if I am late'], ok:0, h:'The number on the sign is the fastest you may go.'},
  {p:'🚶', q:'Somebody is on the crosswalk. Who waits?', c:['🚶 The person', '🚗 The car'], ok:1, h:'Cars wait for people.'},
  {p:'🚒', q:'You hear a siren behind you. What do you do?', c:['🏁 Race it', '↘️ Pull over and stop'], ok:1, h:'Make room, so they can help somebody.'},
  {p:'🚸', q:'You drive by a school. How do you drive?', c:['🐢 Slowly', '🏎️ Fast'], ok:0, h:'Children may run into the street.'}
];
var API = window.Cop = {on:false, GRACE:GRACE, STOP:STOP}, S = null, R = null, cool = 0, over = 0, checkT = 0;

function el(t, c, x){ var e = document.createElement(t); if(c) e.className = c; if(x !== undefined) e.textContent = x; return e; }
function easy(){ return save.mode === 'easy'; }
function lf(){ var L = Life.saved(); if(!L.cop || typeof L.cop !== 'object') L.cop = {}; var d = L.cop; d.n = d.n || 0; d.good = d.good || 0; d.tickets = d.tickets || 0;
  if(d.v !== 2){ if(d.n || d.pound || d.cls || d.pend) d.fresh = 1; d.v = 2; d.n = d.good = 0; d.pound = d.pend = ''; d.cls = 0; }      // the kinder rules: everybody starts fresh
  return d; }
function keep(){ try{ persist(); }catch(e){} }
function coins(){ return Life.biz().coins; }
/* the ladder: how many warnings, what the tickets cost, and what the car costs to get back */
function ladder(){ return easy() ? {tips:3, fine:[2, 3], back:6, wait:15} : {tips:2, fine:[3, 5], back:10, wait:20}; }
/* friendly reminders, a stop with a lesson, a practice drive (once), tickets, and only then the station */
function steps(){ var L = ladder(), a = [], i; for(i=0; i<L.tips; i++) a.push({k:'tip'}); a.push({k:'warn'}); if(!lf().trained) a.push({k:'prac'}); L.fine.forEach(function(c){ a.push({k:'fine', c:c}); }); a.push({k:'pound', c:L.back}); return a; }
function step(n){ var a = steps(); return a[clamp(n, 1, a.length) - 1]; }
function gone(k){ var d = save && P ? lf() : null; return !!(d && d.pound && (k === undefined || d.pound === k)); }
function mineGone(){ return !!(window.Garage && gone(Garage.kind())); }

/* ============================ BEING STOPPED ============================ */
/* city.js tells us about every broken rule */
function saw(id){
  var D = dv2, d; if(!RULES[id] || S || !D || D.foot || D.veh === 'fire' || cool > 0 || API.on || scene !== 'drive') return; d = lf();
  if(id === 'bump' && easy()) return; var nm = kidName();
  if(d.prac){ d.prac.m++; cool = 4; keep(); if(d.prac.m % 3 === 0 && RULES[id].light){ D.v = 0; D.auto = D.goal = null; school(function(){ placeLeave(); }); } else sayEn(RULES[id].tip, GRACE); return; }
  d.n++; d.good = 0; d.pend = id; if((D.veh || Garage.trying()) && step(d.n).k === 'pound') d.n--;      // a borrowed car is never taken away
  if(step(d.n).k === 'tip'){ d.pend = ''; cool = 6; keep(); toast('👮 Friendly reminder: ' + RULES[id].tip); sayEn('Careful, ' + nm + '. ' + RULES[id].tip, GRACE); return; }
  keep(); pullOver(id);
}
function pullOver(id){ S = {id:id, D:dv2, t:0, st:'chase', u:-330, roll:0, wail:0}; setTimeout(function(){ if(S) toast('🚨 The police! Pull over'); }, 900); sayEn('Police! Please pull over.', GRACE); }
/* driving much too fast for a long time counts too. Not for the littlest driver */
function speed(D, dt){
  if(easy() || !D.road || !D.road.lim) return; var k = City.kph ? City.kph(D) : Math.abs(D.v)/10;
  if(k > D.road.lim*1.45) over += dt; else over = Math.max(0, over - dt*.7); if(over > 9){ over = 0; saw('fast'); }
}
function clean(txt){ var d = lf();
  if(d.prac){ if(!/green|Green|stop!|cross/.test(txt || '')) return; d.prac.g++; keep(); if(d.prac.g < NEED){ toast('👮 ' + ['Good!', 'Well done!', 'You are learning fast!'][d.prac.g % 3] + ' ' + d.prac.g + ' of ' + NEED); return; }
    d.prac = 0; d.trained = 1; d.n = 0; d.good = 0; City.city().br += 10; keep(); Audio_.great(); toast('🏅 You passed the practice drive! +10 🧱'); sayEn('You did it! You stop when it is red and you look when it is green. I am proud of you.', GRACE); Life.remember('trained', '🏅', 'I passed my practice drive with Officer Grace'); return; }
  if(!d.n || d.pound) return; d.good++; if(d.good >= 5){ d.good = 0; d.n--; toast('👮 Safe driving! One mark is gone'); keep(); } }
/* ============================ THE COACH ============================ */
/* the helper is on for the littlest driver, until the practice drive is passed, and again whenever there are marks */
function helping(){ var d = lf(); return easy() || !d.trained || !!d.prac || d.n > 0; }
function ahead(D){ if(!D || D.foot || !window.City || !City.next) return null; var h = City.heading(D), n = City.next(D.x, D.y, h[0], h[1], 640); return n && n.st && n.d > -34 && Math.abs(wrapA(D.a - Math.atan2(h[1], h[0]))) < .7 ? n : null; }
/* how fast the car may go while the helper is on. It slows down, but she has to do the stopping herself */
function assist(D, max){
  D.help = 0; if(!helping() || D.veh === 'fire' || S) return max; var n = ahead(D), m = max, p = Life.pedAhead ? Life.pedAhead(D.x, D.y, D.a, 130, 30) : null;
  if(D.road && D.road.lim) m = Math.min(m, D.road.lim*10.8);
  if(n && n.d > -6 && (n.st === 'r' || n.st === 'stop' && !(D.g && D.g.c === n.c && D.g.min < 16) || n.st === 'y' && n.d > 45)) m = Math.min(m, Math.max(46, n.d*1.15));
  if(p) m = Math.min(m, 46); if(m < max) D.help = 1; return m;
}
var said = {c:null, st:''};
/* the card at the bottom: the next light, and what to do */
function card(g){
  var D = dv2; if(!D || D.foot || S || overlay || D.auto || D.goal || D.placing) return; var n = ahead(D), v = Math.abs(D.v), a, b, w = Math.min(330, VW*.42), x = Math.max(264, VW/2 - w/2), y = VH - 88, H = 74, k;
  if(!n || n.d > Math.max(200, v*2.2)) { if(!n) said.c = null; return; } w = Math.min(w, VW - 242 - x);
  if(n.st === 'stop'){ var ok = D.g && D.g.c === n.c && D.g.min < 16; a = ok ? 'Good! Look, then go' : 'Stop sign'; b = ok ? '👀 Left, right, left' : v > 60 ? 'Let go of the stick' : 'Stop all the way'; }
  else if(n.st === 'r'){ a = 'Red means stop'; b = v < 12 ? 'Green in ' + Math.max(1, Math.ceil(City.untilGreen(n.c, n.ax))) : n.d < 60 ? 'Stop at the white line!' : 'Let go of the stick'; }
  else if(n.st === 'y'){ a = 'Yellow: red is next'; b = n.d > 45 ? 'Get ready to stop' : 'Almost through. Keep going'; }
  else { a = 'Green means go'; b = '👀 Look first'; }
  if(helping() && (said.c !== n.c || said.st !== n.st)){ if(!(n.st === 'y' && n.d < 45)) sayEn(n.st === 'r' ? 'Red light. Let go, and stop at the white line.' : n.st === 'stop' ? 'Stop sign. Stop all the way.' : n.st === 'y' ? 'Yellow. Get ready to stop.' : said.st === 'r' ? 'Green. Look, then go.' : 'Green light.'); } said.c = n.c; said.st = n.st;
  g.fillStyle = 'rgba(3,24,43,.86)'; roundRect(g, x, y, w, H, 14); g.fill(); g.textAlign = 'center';
  if(n.st === 'stop'){ g.fillStyle = '#d9302f'; g.beginPath(); for(k=0; k<8; k++) g.lineTo(x + 38 + Math.cos(Math.PI/8 + k*Math.PI/4)*27, y + H/2 + Math.sin(Math.PI/8 + k*Math.PI/4)*27); g.fill(); g.fillStyle = '#fff'; g.font = '800 15px Nunito, sans-serif'; g.fillText('STOP', x + 38, y + H/2 + 5); }
  else lamp(g, x + 22, y + 5, 32, H - 10, n.st);
  g.textAlign = 'left'; g.fillStyle = '#ffffff'; g.font = '700 19px Comfortaa, sans-serif'; g.fillText(a, x + 76, y + 31, w - 86); g.fillStyle = '#ffd479'; g.font = '700 17px Nunito, sans-serif'; g.fillText(b, x + 76, y + 56, w - 86);
}
function lamp(g, x, y, w, h, st){ g.fillStyle = '#ffcf33'; roundRect(g, x, y, w, h, 8); g.fill(); ['r', 'y', 'g'].forEach(function(c, i){ g.fillStyle = st === c ? ['#ff3030', '#ff9d1c', '#1fe06a'][i] : ['#5a2020', '#5a4a18', '#184a2a'][i]; g.beginPath(); g.arc(x + w/2, y + h*(.2 + i*.3), Math.min(w*.32, h*.125), 0, 7); g.fill(); }); }

/* ============================ LEARN THE LIGHTS ============================
   A little road with one light. Two buttons: GO and STOP. Five turns */
var Q = null, LINE = 300, TURNS = [
  {st:'g', go:0, t:'Green means go. Look both ways first. Then tap GO.'},
  {st:'r', go:1, t:'The light is red! Tap STOP before the white line.', w:'That was red. Red means stop, because the other cars are going now.'},
  {st:'g', go:1, y:120, t:'It is green. Watch the light. If it changes, tap STOP.', w:'Yellow means that red comes next. If you can still stop, stop.'},
  {st:'g', go:1, y:LINE + 14, t:'Green again. Here you go!', w:'You were already past the line. Do not stop in the middle. Keep going until you are across.'},
  {st:'s', go:1, t:'A stop sign! Tap STOP before the line.', w:'At a stop sign you always stop, even when nobody is there.'}];
function school(fn){
  placeShow('🚦 Light school', 'How the lights work', GRACE, 'Let us practice with a little car. Nothing can go wrong here!', function(b){
    var c = el('canvas'), n = el('p', 'note'), r = el('div'), me; c.width = 1040; c.height = 420; c.style.cssText = 'display:block;width:100%;max-width:520px;border-radius:14px'; n.style.cssText = 'font-size:19px;font-weight:700;color:#ffd479;min-height:56px;margin:10px 0'; b.appendChild(c); b.appendChild(n); b.appendChild(r);
    me = Q = {i:0, n:n, c:c, say:function(t){ n.textContent = t; sayEn(t, GRACE); }}; begin(me);
    [['🟢 GO', 1], ['🛑 STOP', 0]].forEach(function(w){ var e = el('button', 'btn ' + (w[1] ? 'gold' : 'pink'), w[0]); e.type = 'button'; e.style.cssText = 'font-size:26px;padding:18px 30px;margin:0 12px 8px 0'; e.onclick = function(){ press(me, w[1]); }; r.appendChild(e); });
    var last = Date.now(), iv = setInterval(function(){ if(!b.contains(c) || overlay !== 'lPlace' || Q !== me){ clearInterval(iv); if(Q === me) Q = null; return; } var t = Date.now(), dt = Math.min(.1, (t - last)/1000); last = t; run(me, dt); paint(me);
      if(me.i >= TURNS.length && !me.end){ me.end = 1; r.innerHTML = ''; var d = lf(); d.school = 1; if(d.n && !S){ d.n--; toast('👮 One mark is gone'); } keep(); Audio_.great(); me.say('You know how the lights work! Now try it in your real car.'); plBtn(r, '👍 I am ready', fn); } }, 33);
  });
}
function begin(q){ var T = TURNS[q.i]; if(!T) return; q.x = 20; q.v = T.go ? 78 : 0; q.go = T.go; q.st = T.st; q.t = q.ok = q.bad = q.ch = q.w = q.told = 0; q.say(T.t); }
function press(q, go){
  var T = TURNS[q.i]; if(!T || q.bad) return; Audio_.blip(go ? 700 : 420);
  if(!go){ if(q.i === 3 && q.x > LINE){ wrong(q); return; } q.go = 0; return; }
  if(q.st === 'r' || q.st === 'y'){ if(q.x <= LINE){ q.say(q.st === 'r' ? 'Not yet. It is still red. Wait for green.' : 'Not yet. Red comes next.'); Audio_.nope(); return; } }
  if(q.st === 's' && q.x <= LINE && !q.ok){ q.say('Not yet. Look left, look right.'); return; } q.go = 1;
}
function wrong(q){ q.bad = 3.6; q.go = 0; Audio_.nope(); q.say(TURNS[q.i].w || 'Let us try again.'); }
function run(q, dt){
  var T = TURNS[q.i]; if(!T) return; q.t += dt; if(q.bad){ q.v = 0; q.bad -= dt; if(q.bad <= 0) begin(q); return; }
  q.v = lerp(q.v, q.go ? 78 : 0, Math.min(1, dt*(q.go ? 2.5 : 7))); if(q.v < 2 && !q.go) q.v = 0; q.x += q.v*dt;
  if(T.y && q.st === 'g' && !q.ch && q.x > T.y){ q.ch = 1; q.st = 'y'; q.yt = 0; if(q.i === 2) q.say('Yellow! Tap STOP.'); else q.say('Yellow, but you are past the line. Keep going!'); }
  if(q.st === 'y'){ q.yt += dt; if(q.yt > 5){ q.st = 'r'; } }
  if(q.st === 's' ? !q.ok : q.st === 'r' || q.st === 'y' && q.i === 2) { if(q.x > LINE && q.i !== 3){ q.ch = 0; wrong(q); return; }
    if(!q.v && !q.go){ q.w = (q.w || 0) + dt; if(q.w > .1 && !q.told){ q.told = 1; q.say(q.st === 's' ? 'Good stop! Look left. Look right.' : 'Good stop! Now wait for green.'); } if(q.w > (q.st === 's' ? 2.6 : 3.4)){ q.ok = 1; if(q.st !== 's') q.st = 'g'; q.say(q.st === 's' ? 'Nobody is coming. Tap GO.' : 'Green! Look, then tap GO.'); Audio_.good(); } } }
  if(q.x > 500){ q.i++; q.ch = 0; q.w = 0; q.told = 0; Audio_.good(); begin(q); }
}
function paint(q){
  var g = q.c.getContext('2d'), i, x; g.setTransform(2, 0, 0, 2, 0, 0); g.fillStyle = '#bfe6f5'; g.fillRect(0, 0, 520, 120); g.fillStyle = '#8fcf86'; g.fillRect(0, 96, 520, 114); g.fillStyle = '#5b6269'; g.fillRect(0, 128, 520, 58); g.fillRect(LINE + 40, 96, 80, 114); g.fillStyle = '#ffcf33'; for(i=0; i<520; i+=36) if(i < LINE - 20 || i > LINE + 130) g.fillRect(i, 130, 20, 3); g.fillStyle = '#ffffff'; g.fillRect(LINE + 4, 132, 6, 52); for(i=0; i<5; i++) g.fillRect(LINE + 18, 133 + i*11, 16, 6);
  x = LINE + 26; g.fillStyle = '#4a535b'; g.fillRect(x - 3, 60, 6, 66); if(q.st === 's'){ g.fillStyle = '#d9302f'; g.beginPath(); for(i=0; i<8; i++) g.lineTo(x + Math.cos(Math.PI/8 + i*Math.PI/4)*27, 40 + Math.sin(Math.PI/8 + i*Math.PI/4)*27); g.fill(); g.fillStyle = '#fff'; g.font = '800 15px Nunito, sans-serif'; g.textAlign = 'center'; g.fillText('STOP', x, 45); } else lamp(g, x - 18, 6, 36, 84, q.st);
  // the other street: its cars go while ours is red
  var o = q.st === 'r' ? (q.t*70) % 190 : -60; if(o > -50){ g.fillStyle = '#4f8dff'; roundRect(g, LINE + 58, o - 20, 24, 40, 7); g.fill(); g.fillStyle = '#cfeeff'; g.fillRect(LINE + 62, o + 4, 16, 8); }
  x = q.x - 58; g.fillStyle = '#ff6f9c'; roundRect(g, x, 150, 58, 20, 7); g.fill(); roundRect(g, x + 12, 137, 32, 18, 7); g.fill(); g.fillStyle = '#cfeeff'; g.fillRect(x + 28, 141, 13, 9); g.fillRect(x + 15, 141, 10, 9); g.fillStyle = '#22282e'; [14, 44].forEach(function(w){ g.beginPath(); g.arc(x + w, 171, 7, 0, 7); g.fill(); }); if(!q.go){ g.fillStyle = '#ff2020'; g.fillRect(x - 1, 154, 4, 8); }
  g.textAlign = 'left'; g.font = '16px serif'; for(i=0; i<TURNS.length; i++) g.fillText(i < q.i ? '⭐' : '▫️', 10 + i*22, 24);
}
function siren(){ Audio_.sweep(620, 1150, .42, 'triangle', .07); Audio_.sweep(1150, 620, .42, 'triangle', .07, .43); }
/* true while she has to stay where she is */
function hold(D, dt){
  if(!S) return false; if(S.D !== D || D.foot){ S = null; return false; }
  S.t += dt; D.auto = D.goal = null; D.blink = 'r';
  var c = City.crossNear(D.x, D.y, 170), h = City.heading(D), r = City.roadAt(D.x, D.y, 10), a = Math.atan2(h[1], h[0]);
  if(S.st === 'chase'){
    // never stop in the middle of the crossing: roll through it, then over to the side
    var roll = c && S.t < 2.6; D.a += clamp(wrapA(a - D.a), -2*dt, 2*dt); D.v = lerp(D.v, roll ? 150 : 0, Math.min(1, dt*(roll ? 3 : 2.4)));
    if(!roll && r && !r.stub && r.hor === (h[0] !== 0) && D.v > 4){ var s = r.hor ? (D.y - r.y1)*h[0] : -(D.x - r.x1)*h[1], to = clamp(r.half - 14 - s, -30*dt, 30*dt); D.x += -h[1]*to; D.y += h[0]*to; }
    S.u = Math.min(84, S.u + dt*(roll ? 120 : 165)); S.wail -= dt; if(S.wail <= 0){ S.wail = .9; siren(); }
    if(S.u >= 84 && Math.abs(D.v) < 6){ S.st = 'walk'; S.t = 0; D.v = 0; Audio_.thud(); }
  } else D.v = 0;
  S.h = h; S.a = a;
  if(S.st === 'walk' && S.t > 1.5 && !overlay){ S.st = 'talk'; S.t = 0; talk(); }
  else if(S.st === 'talk' && !overlay && S.t > .5) talk();                        // "Back to town" does not make a ticket go away
  else if(S.st === 'go'){ S.u += dt*(60 + S.t*160); if(S.t > 2.2){ S = null; cool = 14; D.blink = ''; } return !!S && S.t < .5; }
  return true;
}
function endStop(){ var d = lf(); d.pend = ''; keep(); if(S){ S.st = 'go'; S.t = 0; } placeLeave(); }
/* where her car is: she comes from behind, passes on the left and stops in front */
function car(){ if(!S || !S.h) return null; var D = S.D, u = S.u, side = u < -110 ? 0 : u < 40 ? 34 : S.st === 'go' ? Math.min(20, (u - 84)*.2) : 34*(1 - clamp((u - 40)/40, 0, 1)); return {x:D.x + S.h[0]*u + S.h[1]*side, y:D.y + S.h[1]*u - S.h[0]*side, a:S.a, kind:'cop', col:'#ffffff', brake:S.st !== 'go' && u > 60}; }
function officer(){ if(!S || (S.st !== 'walk' && S.st !== 'talk')) return null; var D = S.D, k = S.st === 'walk' ? clamp(S.t/1.3, 0, 1) : 1, u = lerp(62, 6, k), s = lerp(18, 21, k); return {x:D.x + S.h[0]*u + S.h[1]*s, y:D.y + S.h[1]*u - S.h[0]*s, a:k < 1 ? S.a + Math.PI : S.a + Math.PI/2, mv:k < 1}; }

function marks(n){ var all = steps().length, s = '', i; for(i=0; i<all; i++) s += i < n ? '●' : '○'; return s; }
function talk(){
  var d = lf(), id = d.pend || (S && S.id) || 'ran', r = RULES[id], st = step(d.n), nm = kidName(), say = 'Hello, ' + nm + '. I am Officer Grace. ' + r.t + ' ';
  say += st.k === 'warn' ? 'That is dangerous! No ticket today. Let me show you how it works.' : st.k === 'prac' ? 'No ticket. Let us practice together! I will help you with the next lights.' : st.k === 'fine' ? 'I warned you before, so this is a ticket. It costs ' + st.c + ' coins.' : 'You have too many tickets now. Your car goes to the police station, and you are coming with me.';
  placeShow('🚓 Police', st.k === 'warn' ? 'Let us learn' : st.k === 'prac' ? 'Practice drive' : st.k === 'fine' ? 'A ticket' : 'Too many tickets', GRACE, say, function(b){
    paper(b, d, r, st); var q = el('p', 'eyebrow', r.q), g = el('div', 'grid3'), hint = el('p', 'note'), i, L = [r.ok].concat(r.no); hint.style.cssText = 'font-size:17px;color:#ffd479'; i = d.n % 3; L = L.slice(i).concat(L.slice(0, i)); b.appendChild(q); b.appendChild(g); b.appendChild(hint);
    L.forEach(function(t){ var m = /^(\S+) (.*)$/.exec(t), c = el('div', 'tile'); c.appendChild(el('span', 'big', m[1])); c.appendChild(document.createTextNode(m[2])); c.onclick = function(){ if(g.done || c.used) return;
      if(t !== r.ok){ c.used = 1; c.style.opacity = .35; Audio_.nope(); hint.textContent = '💡 Think again. ' + r.q; return; }
      g.done = 1; c.className = 'tile sel'; Audio_.good(); hint.textContent = '⭐ ' + r.y; sayEn(r.y, GRACE); after(b, st); }; g.appendChild(c); });
  });
}
function paper(b, d, r, st){
  var p = el('div'); p.style.cssText = 'background:#fffbe9;color:#22345f;border-radius:10px;padding:12px 16px;margin:4px 0 12px;max-width:430px;font-weight:700;font-size:17px;line-height:1.5;box-shadow:0 4px 14px rgba(0,0,0,.3)';
  p.appendChild(el('div', '', 'BUBBLE TOWN POLICE')); p.appendChild(el('div', '', '👉 ' + r.t)); p.appendChild(el('div', '', st.k === 'warn' ? 'A lesson. Nothing to pay.' : st.k === 'prac' ? 'A practice drive. Nothing to pay.' : st.k === 'fine' ? 'Ticket: ' + st.c + ' 💰' : 'The car is taken away. ' + st.c + ' 💰 to get it back')); p.appendChild(el('div', '', 'Marks: ' + marks(d.n))); b.appendChild(p);
}
/* writing it all down takes a while. That is part of the lesson */
function after(b, st){
  var wait = easy() ? 4 : 7, w = el('div'), f = el('div'), n = el('p', 'note', '✍️ Officer Grace is writing it down…'), t0 = Date.now(), me = S; w.style.cssText = 'height:16px;border-radius:8px;background:rgba(255,255,255,.15);overflow:hidden;margin:10px 0;max-width:340px'; f.style.cssText = 'height:100%;width:3%;background:#8fd0ff'; w.appendChild(f); b.appendChild(n); b.appendChild(w); n.style.fontSize = '17px';
  var iv = setInterval(function(){ if(!b.contains(w) || overlay !== 'lPlace' || S !== me){ clearInterval(iv); return; } var k = (Date.now() - t0)/1000/wait; f.style.width = Math.min(100, Math.max(3, k*100)) + '%'; if(k < 1) return; clearInterval(iv); w.hidden = n.hidden = true; w.style.display = n.style.display = 'none'; done(b, st); }, 120);
}
function done(b, st){
  if(st.k === 'prac'){ plBtn(b, '👮 Start the practice drive', function(){ var d = lf(); d.prac = {g:0, m:0}; endStop(); toast('👮 Practice drive: do ' + NEED + ' things right'); sayEn('Watch the card at the bottom. It tells you what the next light says.', GRACE); }); return; }
  if(st.k === 'warn' && S && RULES[S.id] && RULES[S.id].light){ plBtn(b, '🚦 Show me how it works', function(){ school(function(){ Life.remember('cop1', '🚓', 'A police officer taught me how the lights work'); endStop(); }); }); return; }
  if(st.k === 'warn'){ plBtn(b, '👍 I will drive safely', function(){ Life.remember('cop1', '🚓', 'A police officer stopped me and taught me a rule'); endStop(); }); return; }
  if(st.k === 'fine'){ pay(b, st.c, '🎫 Pay the ticket', function(){ var d = lf(); d.tickets++; endStop(); toast('🎫 Ticket paid. Drive safely!'); Life.remember('ticket', '🎫', 'I had to pay a ticket. Red means stop!'); }); return; }
  plBtn(b, '🚓 Go to the police station', tow);
}
/* pay with coins, or work for it when there are not enough */
function pay(b, cost, label, fn){
  var have = coins(), p = el('p', 'stat', have >= cost ? '💰 ' + have + ' − ' + cost + ' = ' + (have - cost) : '💰 You have ' + have + '. It costs ' + cost + '.'); p.style.cssText = 'font-size:24px;margin:8px 0'; b.appendChild(p);
  if(have >= cost){ plBtn(b, label + ' (' + cost + ' 💰)', function(){ if(coins() < cost) return; Life.biz().coins -= cost; keep(); Audio_.tone(660, .1, 'triangle', .1); Audio_.tone(440, .2, 'triangle', .1, .12); fn(); }); return; }
  var n = el('p', 'note', 'Not enough coins. You can work instead: wash the police car!'); n.style.fontSize = '17px'; b.appendChild(n); plBtn(b, '🧽 Wash the police car', function(){ wash(b, fn); });
}
function wash(b, fn){
  b.innerHTML = ''; var w = el('div'), i, left = 0, c = window.Town3D && Town3D.pic ? Town3D.pic('cop', '#ffffff') : null, n = el('p', 'note', 'Tap all the mud!'); n.style.fontSize = '18px'; b.appendChild(n);
  w.style.cssText = 'position:relative;width:min(440px,100%);height:264px;border-radius:14px;overflow:hidden;background:#123c58'; w.style.width = '100%'; w.style.maxWidth = '440px'; if(c){ c.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%'; w.appendChild(c); } else { var s = el('div', '', '🚓'); s.style.cssText = 'font-size:150px;text-align:center;line-height:264px'; w.appendChild(s); } b.appendChild(w);
  for(i=0; i<(easy() ? 10 : 18); i++){ left++; (function(k){ var m = el('button'), hits = 0, z = 46 + k*7 % 18; m.type = 'button'; m.setAttribute('aria-label', 'mud'); m.style.cssText = 'position:absolute;border:0;border-radius:48% 52% 60% 40%;background:#6b4a2c;width:' + z + 'px;height:' + z*.8 + 'px;left:' + (14 + (k*37 % 62)) + '%;top:' + (22 + (k*23 % 50)) + '%';
    m.onclick = function(){ hits++; Audio_.noise(.07, 2600, 1, .12, 'bandpass'); if(hits < 2){ m.style.background = '#cfeeff'; m.style.opacity = .8; return; } m.style.display = 'none'; Audio_.pop(); if(--left === 0){ Audio_.great(); n.textContent = '✨ So clean! Thank you, ' + kidName() + '.'; sayEn('So clean! Thank you. Now we are even.', GRACE); setTimeout(function(){ if(b.contains(w)) plBtn(b, '👍 All done', fn); }, 500); } }; w.appendChild(m); })(i); }
}

/* ============================ THE CAR IS TAKEN AWAY ============================ */
function tow(){
  var d = lf(); if(!Garage.trying()) d.pound = Garage.kind(); d.cls = 1; d.pend = ''; d.n = ladder().tips; d.trained = 0; d.good = 0; keep(); S = null; cool = 14; placeLeave(); Life.remember('jail', '🚓', 'I had to go to driving class at the police station');
  fadeTo(function(){ if(!dv2) return; stepOut(); open(); });
}
/* she stands in front of the station, without the car */
function stepOut(){ var D = dv2; if(!D.foot) Life.act('out'); if(!D.foot) return; D.x = DOOR[0]; D.y = DOOR[1]; D.a = Math.PI/2; D.foot.look = -Math.PI/2; D.foot.car = {x:DOOR[0] - 8, y:DOOR[1], a:0}; D.foot.ride = ''; D.v = 0; D.auto = D.goal = null; if(window.Town3D && Town3D.reset) Town3D.reset(); }
/* a car at the station cannot be driven, however she got into it */
function guard(D){
  if(S || D.foot || D.veh || !mineGone() || fadeT) return; Life.act('out'); if(!D.foot) return; $s('boatBar').dataset.key = ''; toast('🚓 Your car is at the police station');
}
function $s(x){ return document.getElementById(x); }

/* ============================ THE STATION ============================ */
function open(){
  if(!dv2 || !save) return; var d = lf(); openLayer(null); dv2.v = 0; dv2.auto = dv2.goal = null; API.on = true; showPads(false);
  R = {t:0, cell:d.cls ? 1 : 0, door:d.cls ? 0 : 1, left:0, need:0, q:null, i:0, L:[], say:'', sayT:0, x:.5, gx:.5, ph:0, dir:1, cat:0};
  if(d.cls){ lesson(ladder().wait); say('Welcome to driving class, ' + kidName() + '. The door opens when you know the rules. Let us practice!'); Audio_.thud(); Audio_.tone(180, .5, 'square', .05, .1); }
  else say(d.pound ? 'Hello again! Your car is right here, safe and sound. It costs ' + ladder().back + ' coins to get it back.' : 'Hello, ' + kidName() + '! Welcome to the police station. Do you want to practice the rules of the road?');
  bar();
}
function lesson(wait){ var L = CLASS.slice(), i, j, x; for(i=L.length - 1; i>0; i--){ j = Math.floor(Math.random()*(i + 1)); x = L[i]; L[i] = L[j]; L[j] = x; } R.L = L.slice(0, easy() ? 3 : 4); R.i = 0; R.left = wait; R.on = 1; R.ask = 0; }
function say(t){ if(!R) return; R.say = t; R.sayT = 9; sayEn(t, GRACE); }
function close(){
  if(!API.on) return; API.on = false; R = null; try{ speechSynthesis.cancel(); }catch(e){} if(window.Town3D && Town3D.reset) Town3D.reset(); $s('boatBar').dataset.key = '';
  if(dv2 && scene === 'drive'){ showPads(true); if(Life.pads) Life.pads(); driveBar(); }
}
function q(){ return R && R.on && R.ask && R.i < R.L.length ? R.L[R.i] : null; }
function answer(k){
  var c = q(); if(!c) return; if(k !== c.ok){ Audio_.nope(); R.left += R.cell ? 5 : 0; say('Not quite. ' + c.h); return; }
  Audio_.good(); R.i++; R.ask = 0; R.t2 = 1.3; say(['Yes!', 'Good!', 'That is right!', 'Well done!'][R.i % 4]);
}
function passed(){
  var d = lf(); R.on = 0;
  if(R.cell){ d.cls = 0; keep(); R.cell = 0; Audio_.great(); Audio_.sweep(200, 420, .7, 'triangle', .07); say(d.pound ? 'You know the rules now, and the door is open. You can buy your car back for ' + ladder().back + ' coins.' : 'You know the rules now. The door is open!'); }
  else { if(d.n){ d.n--; d.good = 0; } City.city().br += 5; keep(); Audio_.great(); say('Excellent! Here are 5 bricks' + (d.n || marks(0) ? ' for your city.' : '.')); Life.remember('class', '👮', 'I practiced the rules of the road with Officer Grace'); }
}
function buyBack(){
  var d = lf(), k = d.pound, c = Garage.CARS[k]; if(!k) return;
  placeShow('🚓 Police station', 'Get your car back', null, 'Here is your ' + (c ? c.n.toLowerCase() : 'car') + '. It costs ' + ladder().back + ' coins. Please drive safely!', function(b){
    if(c && window.Town3D && Town3D.pic){ var p = Town3D.pic(k, Garage.colorOf(k)); if(p){ p.style.cssText = 'display:block;width:260px;max-width:100%;border-radius:12px'; b.appendChild(p); } }
    pay(b, ladder().back, '🔑 Buy it back', function(){ var d = lf(); d.pound = ''; keep(); placeLeave(); close(); Audio_.great(); toast('🔑 Your car is back! Drive safely'); Life.remember('back', '🔑', 'I got my car back from the police station');
      var D = dv2; if(D){ if(D.foot) Life.toCar(); D.x = STOP[0]; D.y = STOP[1] - City.lane(City.roadAt(STOP[0], STOP[1], 10), 1); D.a = Math.PI; D.v = 0; cool = 10; if(window.Town3D && Town3D.reset) Town3D.reset(); } });
  }, GRACE);
}
function bar(){
  if(!R) return; var c = q(), d = lf(), L = [], b = $s('boatBar'), key;
  if(R.on){ if(c) c.c.forEach(function(t, k){ L.push(['a' + k, t]); }); else L.push(['', '…']); if(!R.cell) L.push(['x', '🚪 Go out']); }
  else { if(d.pound) L.push(['back', '🔑 Get my car back']); L.push(['lights', '🚦 Learn the lights'], ['class', '📋 Practice the rules'], ['x', '🚪 Go out']); }
  key = 'cop' + R.i + L.map(function(w){ return w[1]; }).join(); if(b.dataset.key === key) return; b.dataset.key = key; b.hidden = false; b.innerHTML = '';
  L.forEach(function(w){ var e = el('button', 'chip', w[1]); e.type = 'button'; e.style.fontSize = c ? '22px' : '17px'; if(c) e.style.padding = '14px 22px'; e.onclick = function(ev){ ev.stopPropagation(); Audio_.blip(700); if(!R) return; if(w[0] === 'x') close(); else if(w[0] === 'back') buyBack(); else if(w[0] === 'lights') school(function(){ placeLeave(); }); else if(w[0] === 'class'){ lesson(0); say('Good idea! Let us practice.'); } else if(w[0]) answer(+w[0].slice(1)); }; b.appendChild(e); });
}
function roomTick(dt){
  if(!R || !dv2 || scene !== 'drive') return close(); if(!$s('pads').hidden) showPads(false); R.t += dt; if(R.sayT > 0) R.sayT -= dt; if(overlay) return;
  if(R.on){ R.left = Math.max(0, R.left - dt); if(!R.ask){ R.t2 = (R.t2 === undefined ? 4.5 : R.t2) - dt; if(R.t2 <= 0){ if(R.i < R.L.length){ R.ask = 1; say(R.L[R.i].q); } else if(R.left <= 0) passed(); else if(R.sayT <= 0) say('All correct! Now we wait a little. Purr, says the cat.'); } } }
  R.door = lerp(R.door, R.cell ? 0 : 1, Math.min(1, dt*2)); if(R.cat > 0) R.cat -= dt;
  var x = R.cell ? clamp(R.gx, .12, .34) : clamp(R.gx, .08, .94), dx = x - R.x; R.mv = Math.abs(dx) > .006; if(R.mv){ R.dir = dx > 0 ? 1 : -1; R.x += clamp(dx, -dt*.45, dt*.45); R.ph += dt; } bar();
}
function down(e){ if(!R) return; var x = e.clientX/VW, y = e.clientY/VH; if(x > .05 && x < .17 && y > .55 && y < .78){ R.cat = 2.5; Audio_.sweep(520, 760, .3, 'sine', .06); return; } R.gx = x; }
function rr(g, x, y, w, h, r, c){ g.fillStyle = c; roundRect(g, x, y, w, h, r); g.fill(); }
function draw(g, t){
  if(!R) return; if(window.Town3D && Town3D.show) Town3D.show(false); var fl = VH*.72, i, j, x, y, d = lf(), u = Math.min(VW, VH*1.35), cw = VW*.38, z = clamp(VH/290, 1.5, 3.4), wall = VW > VH ? VH*.19 : VH*.2, c = q(); g.textBaseline = 'alphabetic';
  g.fillStyle = '#d8e3ec'; g.fillRect(0, 0, VW, fl); g.fillStyle = '#7f98b3'; g.fillRect(0, fl - VH*.13, VW, VH*.13); g.fillStyle = '#5f7894'; g.fillRect(0, fl - VH*.135, VW, 5); g.fillStyle = '#9a8f80'; g.fillRect(0, fl, VW, VH - fl); g.strokeStyle = 'rgba(0,0,0,.1)'; g.lineWidth = 2; for(i=0; i<16; i++){ g.beginPath(); g.moveTo(VW*(i/12 - .15), fl); g.lineTo(VW*(i/9 - .4), VH); g.stroke(); }
  // the cell: bricks, a window with the moon, a bunk and a cat
  g.fillStyle = '#b98f78'; g.fillRect(0, 0, cw, fl); g.fillStyle = 'rgba(90,50,30,.25)'; for(y=0, j=0; y<fl; y+=26, j++){ g.fillRect(0, y, cw, 2); for(x=j % 2 ? 26 : 0; x<cw; x+=52) g.fillRect(x, y, 2, 26); }
  rr(g, cw*.36, wall + 14, cw*.32, VH*.13, 8, '#8fd0f2'); g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(cw*.58, wall + 14 + VH*.045, VH*.022, 0, 7); g.fill(); g.fillStyle = '#5a636b'; for(i=1; i<4; i++) g.fillRect(cw*(.36 + i*.08) - 2, wall + 14, 4, VH*.13);
  rr(g, cw*.04, fl - VH*.03, cw*.5, VH*.05, 6, '#8a6236'); rr(g, cw*.05, fl - VH*.055, cw*.48, VH*.035, 8, '#6f90c9'); rr(g, cw*.05, fl - VH*.075, cw*.12, VH*.04, 8, '#ffffff'); g.font = Math.round(VH*.06) + 'px serif'; g.textAlign = 'center'; g.fillText('🐈', cw*.33, fl - VH*.045 + Math.sin(t*2)*1.5); if(R.cat > 0){ g.fillText('💕', cw*.33, fl - VH*.11 - (2.5 - R.cat)*8); }
  // the desk side: the board with the sign, the clock, the desk and your car outside the window
  var bx = VW*.44, bw = Math.min(VW*.26, 330), bh = Math.min(fl*.46, bw*.8), by = wall; rr(g, bx - 8, by - 8, bw + 16, bh + 16, 8, '#8a6236'); g.fillStyle = '#2f5a47'; g.fillRect(bx, by, bw, bh); g.fillStyle = '#ffffff';
  if(c){ if(c.p === 'STOP'){ g.fillStyle = '#d9302f'; g.beginPath(); for(i=0; i<8; i++){ var a = Math.PI/8 + i*Math.PI/4; g.lineTo(bx + bw/2 + Math.cos(a)*bh*.38, by + bh/2 + Math.sin(a)*bh*.38); } g.fill(); g.fillStyle = '#fff'; g.font = '800 ' + Math.round(bh*.24) + 'px Nunito, sans-serif'; g.fillText('STOP', bx + bw/2, by + bh*.58); }
    else if(c.p === '20'){ rr(g, bx + bw/2 - bh*.26, by + bh*.12, bh*.52, bh*.76, 8, '#ffffff'); g.fillStyle = '#1c2430'; g.font = '800 ' + Math.round(bh*.1) + 'px Nunito, sans-serif'; g.fillText('SPEED LIMIT', bx + bw/2, by + bh*.32, bh*.46); g.font = '800 ' + Math.round(bh*.36) + 'px Nunito, sans-serif'; g.fillText('20', bx + bw/2, by + bh*.72); }
    else if(c.p === '🔴' || c.p === '🟡' || c.p === '🟢'){ rr(g, bx + bw/2 - bh*.17, by + bh*.06, bh*.34, bh*.88, 12, '#ffcf33'); ['🔴', '🟡', '🟢'].forEach(function(k, n){ g.fillStyle = c.p === k ? ['#ff3030', '#ffd23f', '#35f07a'][n] : ['#5a2020', '#5a4a18', '#184a2a'][n]; g.beginPath(); g.arc(bx + bw/2, by + bh*(.22 + n*.28), bh*.12, 0, 7); g.fill(); }); }
    else { g.font = Math.round(bh*.5) + 'px serif'; g.fillText(c.p, bx + bw/2, by + bh*.67); } }
  else { g.font = '700 ' + Math.round(bh*.12) + 'px Comfortaa, sans-serif'; g.fillText(R.on ? 'Right: ' + R.i + ' of ' + R.L.length : 'Drive safely!', bx + bw/2, by + bh*.4, bw - 16); g.font = Math.round(bh*.24) + 'px serif'; g.fillText('🚦', bx + bw/2, by + bh*.76); }
  if(R.on && R.cell){ rr(g, bx + bw + 24, by, 92, 44, 10, '#1c2430'); g.fillStyle = '#ff8a5c'; g.font = '700 26px monospace'; g.fillText('0:' + ('0' + Math.ceil(R.left)).slice(-2), bx + bw + 70, by + 31); }
  if(d.pound){ var k = Garage.CARS[d.pound], wx = VW*.79, ww = VW*.18, wy = by + 58; rr(g, wx - 6, wy - 6, ww + 12, ww*.6 + 12, 8, '#5f7894'); if(R.pic === undefined){ R.pic = window.Town3D && Town3D.pic ? Town3D.pic(d.pound, Garage.colorOf(d.pound)) : null; if(window.Town3D && Town3D.show) Town3D.show(false); } if(R.pic) g.drawImage(R.pic, wx, wy, ww, ww*.6); else { g.fillStyle = '#9fc7e0'; g.fillRect(wx, wy, ww, ww*.6); g.font = Math.round(ww*.4) + 'px serif'; g.fillText('🚗', wx + ww/2, wy + ww*.45); } g.strokeStyle = 'rgba(230,238,244,.75)'; g.lineWidth = 1.5; for(i=0; i<=10; i++){ g.beginPath(); g.moveTo(wx + ww*i/10, wy); g.lineTo(wx + ww*Math.min(1, i/10 + .3), wy + Math.min(1, (1 - i/10)/.3)*ww*.6); g.moveTo(wx + ww*i/10, wy); g.lineTo(wx + ww*Math.max(0, i/10 - .3), wy + Math.min(1, i/10/.3)*ww*.6); g.stroke(); } g.fillStyle = '#22345f'; g.font = '700 15px Comfortaa, sans-serif'; g.fillText(k ? k.n : 'Your car', wx + ww/2, wy + ww*.6 + 26); }
  // people. The bars are drawn over whoever is inside
  y = VH - (VH - fl)*.42; var gx = VW*.7; Life.person(g, gx, fl + (VH - fl)*.3, z, GRACE, {ph:t, dir:R.x*VW > gx ? 1 : -1, wave:R.sayT > 7}); rr(g, VW*.6, fl + (VH - fl)*.22, VW*.2, VH*.1, 8, '#8d5230'); rr(g, VW*.59, fl + (VH - fl)*.18, VW*.22, 12, 5, '#a9683c'); g.font = Math.round(VH*.035) + 'px serif'; g.fillText('🚓', VW*.64, fl + (VH - fl)*.18); g.fillText('☎️', VW*.77, fl + (VH - fl)*.18);
  if(Net.st === 'on') peerList().filter(function(p){ return p.s.po; }).forEach(function(p, n){ var qx = VW*(.9 - n*.08); Life.peer(g, qx, y, z*.94, Object.assign({}, p.s, {fh:Math.PI, x:0, y:0, fx:0, fy:0, rd:''}), t); drawFriendTag(g, qx, y - 46*z, p.s); });
  function me(){ Life.person(g, R.x*VW, y, z, Life.me(), {ph:R.mv ? R.ph : t, mv:R.mv, dir:R.dir}); } var inside = R.x*VW < cw; if(inside) me();
  var dw = cw*.36, off = R.door*dw*.94; g.fillStyle = '#4a535b'; g.fillRect(0, wall - 10, cw + 8, 10); g.fillRect(0, VH - (VH - fl)*.22, cw + 8, 9); for(x=6; x<cw - dw - 6; x+=30) pole(x); g.fillStyle = '#c9a13a'; for(x=cw - dw; x<cw; x+=dw/5) pole(x - off, 1); pole(cw + 1); function pole(px, gold){ g.fillStyle = gold ? '#9aa4ae' : '#5f6a74'; g.fillRect(px, wall - 4, 7, VH - (VH - fl)*.22 - wall + 8); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(px + 1.5, wall - 4, 2, VH - (VH - fl)*.22 - wall + 8); }
  if(!inside) me();
  if(R.sayT > 0 || c){ var tx = c && R.sayT <= 0 ? c.q : R.say, W = Math.min(VW*.5, 480), fx = gx, X = clamp(fx - W*.5, 12, VW - W - 12), ls = wrap(g, tx, W - 30), H = ls.length*24 + 20, Y = fl + (VH - fl)*.3 - z*43 - H; g.fillStyle = 'rgba(255,255,255,.97)'; roundRect(g, X, Y, W, H, 14); g.fill(); g.beginPath(); g.moveTo(fx - 10, Y + H - 1); g.lineTo(fx, Y + H + 13); g.lineTo(fx + 10, Y + H - 1); g.fill(); g.fillStyle = '#12324a'; g.textAlign = 'center'; ls.forEach(function(s, n){ g.fillText(s, X + W/2, Y + 28 + n*24); }); }
}
function wrap(g, txt, w){ g.font = '700 18px Nunito, sans-serif'; var L = [], c = ''; txt.split(' ').forEach(function(k){ if(g.measureText(c + ' ' + k).width > w){ L.push(c); c = k; } else c = c ? c + ' ' + k : k; }); L.push(c); return L; }

/* ============================ IN TOWN ============================ */
function tick(dt){
  if(API.on){ roomTick(dt); return true; } var D = dv2; if(!D || !save) return false; if(cool > 0) cool -= dt; if(S && S.D !== D) S = null;
  var d = lf(); if(d.fresh && !overlay && !D.placing && D.t > 3){ d.fresh = 0; keep(); toast('🌟 A fresh start! No marks, and your car is back'); sayEn('Officer Grace gives you a fresh start. She will help you with the lights now.'); }
  if(d.pend && !S && !D.foot && !overlay && cool <= 0 && (checkT += dt) > 2){ checkT = 0; S = {id:d.pend, D:D, t:0, st:'walk', u:84, roll:0, wail:0, h:City.heading(D), a:D.a}; }      // she left in the middle of it
  guard(D); return false;
}
function chips(want, D){
  if(S){ want.length = 0; want.push(['', '🚨 Pull over for the police']); return; } if(!D.foot && lf().n && !lf().school) want.splice(Math.min(want.length, 2), 0, ['lights', '🚦 Learn the lights']); if(!mineGone() || !D.foot) return; var i;
  for(i=want.length - 1; i>=0; i--) if(want[i][0] === 'getin' || want[i][0] === 'call') want.splice(i, 1); want.splice(Math.min(want.length, 2), 0, ['copcar', '🚓 Get my car back']);
}
function act(id){
  if(S) return true; if(id === 'lights'){ dv2.v = 0; dv2.auto = dv2.goal = null; school(function(){ placeLeave(); }); return true; } if(id === 'copcar'){ driveTo(STOP[0], STOP[1], '🚓 Walking to the police station'); return true; }
  if(mineGone() && (id === 'getin' || id === 'call')){ toast('🚓 Your car is at the police station'); return true; } return false;
}
function hud(g){
  var d = lf(); card(g); if(!d.n && !d.pound && !d.prac) return; var tx = d.prac ? '👮 Practice ' + '⭐⭐⭐⭐'.slice(0, d.prac.g) + '○○○○'.slice(0, NEED - d.prac.g) : d.pound ? '🚓 Car at the station' : '👮 Marks ' + marks(d.n); g.font = '700 13px Comfortaa, sans-serif'; g.textAlign = 'left'; var w = g.measureText(tx).width + 26; g.fillStyle = 'rgba(3,24,43,.6)'; roundRect(g, 14, VH - 174, w, 30, 12); g.fill(); g.fillStyle = '#a9d4ff'; g.fillText(tx, 26, VH - 154);
}
function scene3(man, C, t){
  var c = car(), o = officer(); if(c) C.push(c); if(o) man(o.x, o.y, 0, o.a, GRACE, {ph:t, mv:o.mv, wave:!o.mv && S.t < 1.5});
  C.push({x:1640, y:1068, a:Math.PI/2, kind:'cop', col:'#ffffff', still:1}); if(Net.st === 'on') peerList().forEach(function(p){ var q = p.s.cp; if(ok3(q)) C.push({x:q[0], y:q[1], a:q[2], kind:'cop', col:'#ffffff'}); });
}
function ok3(q){ return Array.isArray(q) && q.length === 3 && q.every(function(n){ return typeof n === 'number' && isFinite(n); }); }
function flat(g, sx, sy, z, t){
  function one(x, y, a, lit){ var on = Math.sin(t*14) > 0; g.save(); g.translate(sx(x), sy(y)); g.rotate(a); var k = z*.8; rr(g, -30*k, -14*k, 60*k, 28*k, 7*k, '#22345f'); rr(g, -12*k, -14*k, 26*k, 28*k, 3*k, '#ffffff'); g.fillStyle = '#9fd4ee'; g.fillRect(12*k, -11*k, 6*k, 22*k); if(lit){ g.fillStyle = on ? '#ff4040' : '#5a1c1c'; g.fillRect(-2*k, -10*k, 6*k, 9*k); g.fillStyle = on ? '#1c2c5a' : '#4f8dff'; g.fillRect(-2*k, 1*k, 6*k, 9*k); } g.restore(); }
  one(1640, 1068, Math.PI/2, 0); var c = car(), o = officer(); if(c) one(c.x, c.y, c.a, 1); if(o) Life.person(g, sx(o.x), sy(o.y), z, GRACE, {ph:t, mv:o.mv, dir:1}); if(Net.st === 'on') peerList().forEach(function(p){ var q = p.s.cp; if(ok3(q)) one(q[0], q[1], q[2], 1); });
}
API.assist = assist; API.school = school; API.saw = saw; API.clean = clean; API.speed = speed; API.hold = hold; API.tick = tick; API.bar = chips; API.act = act; API.hud = hud; API.scene = scene3; API.flat = flat; API.open = open; API.close = close; API.draw = draw; API.down = down; API.gone = gone; API.mineGone = mineGone;
API.here = function(){ return API.on ? 1 : 0; }; API.car = function(){ var c = car(); return c ? [Math.round(c.x), Math.round(c.y), +c.a.toFixed(2)] : 0; }; API.busy = function(){ return !!S || API.on; };
API._ = function(){ return {S:S, R:R, d:lf(), step:step, ladder:ladder, steps:steps, sim:function(){ return Q; }, cool:cool, setCool:function(c){ cool = c; }}; };
})();
