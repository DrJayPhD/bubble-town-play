/* ============================================================
   Bubble Town: the airport and the Cessna 172.

     LESSONS  the parts, the dials, the controls and the signs
     FLYING   a gentle airplane that keeps the real rules: pitch
              and power, flaps, stall, and 55 knots to lift off
     COACH    Captain Amy talks you through takeoff and the
              pattern. She helps a lot, a little, or not at all
     DIALS    the round instruments, drawn on the flat canvas
   Speeds are a real 172's, in knots. The map is much smaller than
   the real world, so 1,000 feet is only 450 steps up.
   Nobody can crash: the airplane bounces, or Amy pulls it up.
   Saved in save.town.life.air. Plain Safari 12 JavaScript.
   ============================================================ */
(function(){
"use strict";
if(window.Plane) return;
var LOW = !!window.LEGACY, RAD = Math.PI/180, FT = 1/.45, RY = -420, RX0 = 200, RX1 = 2500, SPD = 2.2, HOLD = [2400, RY, Math.PI];
var A = null, box = null, HELP = [['lots', 1], ['some', .6], ['none', 0]];
function el(t, css, x){ var e = document.createElement(t); if(css) e.style.cssText = css; if(x !== undefined) e.textContent = x; return e; }
function mix(a, b, k){ return a + (b - a)*k; }
function data(){ var L = Life.saved(); if(!L.air) L.air = {d:{}, land:0, help:save.mode === 'easy' ? 0 : 1}; return L.air; }
function shuffle(L){ var i, j, t; for(i=L.length - 1; i>0; i--){ j = Math.floor(Math.random()*(i + 1)); t = L[i]; L[i] = L[j]; L[j] = t; } return L; }
function easy(){ return save.mode === 'easy'; }
function help(){ return A && A.kind === 'home' ? 1 : HELP[data().help || 0][1]; }

/* ============================ WHAT THERE IS TO LEARN ============================ */
/* [icon, name, sentence, where it is on the airplane, what moves] */
var PARTS = [
  ['🌀', 'Propeller', 'The engine spins the propeller, and it pulls the airplane forward.', [17, 7.6, 0], 'pow'],
  ['🛩️', 'Wings', 'Air moving over the wings lifts the airplane up. On a Cessna 172 the wings are on top.', [1, 17, 12], ''],
  ['↔️', 'Ailerons', 'They are at the ends of the wings. One goes up and one goes down, and the airplane rolls.', [-4.6, 16.5, 19], 'ail'],
  ['↕️', 'Elevator', 'It is on the tail. It moves the nose up and down.', [-22, 10, 6], 'ele'],
  ['↩️', 'Rudder', 'It stands up on the tail. It turns the nose left and right.', [-21.4, 15, 0], 'rud'],
  ['⬇️', 'Flaps', 'They come down so you can fly slowly and land gently.', [-5, 16.2, 9], 'flap'],
  ['⚫', 'Landing gear', 'Two wheels under the middle and one under the nose. Land on the two main wheels first.', [-2.2, 2, 7], ''],
  ['📐', 'Wing struts', 'These strong bars hold up the wings.', [.8, 10, 8.6], ''],
  ['⛽', 'Fuel tanks', 'The fuel is inside the wings, one tank on each side.', [1, 17.2, -9], '']];
/* [id, name, sentence, the short answer for the quiz] */
var DIALS = [
  ['asi', 'Airspeed indicator', 'It shows how fast you fly, in knots.', 'How fast we fly'],
  ['ai', 'Attitude indicator', 'Blue is the sky and brown is the ground. It shows if your wings are level and if your nose is up or down.', 'If our wings are level'],
  ['alt', 'Altimeter', 'It shows how high you are, in feet. The long hand counts hundreds and the short hand counts thousands.', 'How high we are'],
  ['tc', 'Turn coordinator', 'The little airplane leans when you turn. Keep the ball in the middle.', 'How we are turning'],
  ['hi', 'Heading indicator', 'It shows which way you point, like a compass. N is north. Add a zero to the numbers, so 27 means 270, and that is west.', 'Which way we point'],
  ['vsi', 'Vertical speed indicator', 'It shows if you are going up or down, and how quickly.', 'If we go up or down'],
  ['tach', 'Tachometer', 'It shows how fast the engine turns.', 'How fast the engine turns']];
var ARCS = [['⚪', 'White arc', 'White is the flaps arc, from 40 to 85 knots. In the white, you may use all the flaps.', 62], ['✅', 'Green arc', 'Green is for normal flying, from 48 to 129 knots.', 100], ['⚠️', 'Yellow arc', 'Yellow means only in smooth air, and be careful. It goes from 129 to 163 knots.', 146], ['🔴', 'Red line', 'The red line is 163 knots. Never go faster than the red line!', 163]];
var SIGNS = [
  ['27', 'Runway number', 'Runway 27 points to 270 degrees. That is west. From the other end, the same runway is number 9.', 'Which way the runway points'],
  ['sock', 'Windsock', 'It shows where the wind comes from. Airplanes take off and land into the wind.', 'Where the wind comes from'],
  ['papi', 'PAPI lights', 'Four lights beside the runway. Two white and two red means you are just right. All white is too high, and all red is too low.', 'If we are too high or too low'],
  ['hold', 'Hold short lines', 'Yellow lines before the runway. Stop at the solid lines, and look and listen before you go.', 'Stop before the runway'],
  ['blue', 'Blue lights', 'Blue lights are beside the taxiway, where airplanes drive slowly. The runway has white lights.', 'This is a taxiway']];
var CHECK = [['💺', 'Seat belts on', 'Seat belts on!'], ['🚪', 'Doors closed', 'Doors closed.'], ['🕹️', 'Controls free', 'The controls move freely.'], ['⛽', 'Fuel on both', 'Fuel on both tanks.'], ['⬆️', 'Flaps up', 'Flaps up.'], ['👀', 'Look around', 'Look around. Nobody is near.']];
var WINGS = [['parts', '✈️', 'Airplane parts'], ['dials', '🎛️', 'Dials'], ['signs', '🚧', 'Airport signs'], ['takeoff', '🛫', 'First takeoff'], ['pattern', '🔁', 'Full pattern'], ['solo', '🏅', 'Solo: a pattern with no help']];
function rank(){ var d = data().d, n = WINGS.filter(function(w){ return d[w[0]]; }).length; return n >= 6 ? 'Private pilot' : d.pattern ? 'Student pilot, ready to solo' : n ? 'Student pilot' : 'New pilot'; }

/* ============================ IN AND OUT ============================ */
function open(){
  if(!dv2) return; dv2.v = 0; dv2.goal = dv2.auto = null; openLayer(null); showPads(false); document.querySelector('#boatBar').hidden = true;
  A = {t:0, mode:'menu', yaw:.7, pit:-.2, ex:0, ey:0, ux:0, uy:0, thr:0, flap:0, fl:0, pow:0, view:'in', ptr:{}, c:{}, gates:[], cars:[], show:1}; API.on = true; park(); document.getElementById('toast').style.top = '30%';
  if(!box){ box = el('div'); box.id = 'airBox'; document.body.appendChild(box); } box.hidden = false; menu(true); Life.remember('airport', '✈️', 'I went to the airport');
}
function park(){ A.x = 1130; A.y = -215; A.h = 0; A.a = -2.5; A.p = A.r = A.v = 0; A.thr = 0; A.flap = 0; A.pow = 0; A.air = 0; A.gates = []; A.stage = null; A.say = ''; }
function close(){ if(!A) return; A = null; API.on = false; document.getElementById('toast').style.top = ''; box.hidden = true; box.innerHTML = ''; hum(0); try{ speechSynthesis.cancel(); }catch(e){} if(window.Town3D && Town3D.reset) Town3D.reset(); var b = document.querySelector('#boatBar'); b.dataset.key = ''; if(dv2 && scene === 'drive'){ b.hidden = false; driveBar(); showPads(true); if(Life.pads) Life.pads(); } }
/* the engine you can hear */
function amySays(t){ sayEn(t, 'Captain Amy'); }
function hum(p){ try{ Snd.prop(p); }catch(e){} }
document.addEventListener('visibilitychange', function(){ if(document.hidden) hum(0); });

/* ============================ THE PANEL WITH THE BUTTONS ============================ */
function panel(eye, head, txt, top){
  var side = VW > VH*1.4 && VH < 560, p = top ? 'left:8px;right:8px;top:' + (VH < 560 ? 50 : 58) + 'px' : side ? 'right:8px;top:62px;bottom:8px;width:46%' : 'left:8px;right:8px;bottom:8px;max-height:48%'; A.side = side && !top;
  box.style.cssText = 'position:fixed;z-index:6;' + p + ';max-width:' + (side && !top ? '520px' : '900px') + ';margin:0 auto;box-sizing:border-box;padding:' + (top ? '7px 12px' : '12px 16px') + ';border-radius:20px;background:rgba(3,24,43,' + (top ? '.62' : '.86') + ');color:#fff;overflow-y:auto;-webkit-overflow-scrolling:touch;font-family:Nunito,sans-serif;text-align:center';
  box.innerHTML = ''; box.scrollTop = 0; if(head) box.appendChild(el('div', 'font:700 22px Comfortaa,sans-serif;margin:0 0 2px', eye + ' ' + head)); if(txt !== undefined){ A.txt = el('div', 'font-size:' + (top && VH < 560 ? 15 : 18) + 'px;line-height:1.3;margin:2px 0 4px', txt); box.appendChild(A.txt); } return box;
}
function row(){ var r = el('div', 'display:flex;flex-wrap:wrap;justify-content:center'); box.appendChild(r); return r; }
function btn(r, t, fn, cls, css){ var b = plBtn(r, t, function(){ Audio_.blip(700); fn(); }, cls); b.style.cssText += ';margin:' + (css === 's' ? '3px;font-size:14px;padding:6px 11px' : A.side ? '3px;font-size:14px;padding:7px 11px' : '5px;font-size:17px;' + (css || '')); return b; }
function menu(first){
  var d = data(), r; A.mode = 'menu'; A.show = 1; park(); A.mark = null; A.dial = null; panel('✈️', 'Airport', 'Captain Amy teaches you to fly the Cessna 172.');
  r = row(); btn(r, (d.d.parts ? '✅' : '✈️') + ' The airplane', parts, 'ghost'); btn(r, (d.d.dials ? '✅' : '🎛️') + ' The dials', dials, 'ghost'); btn(r, '🕹️ The controls', controls, 'ghost'); btn(r, (d.d.signs ? '✅' : '🚧') + ' Airport signs', signs, 'ghost');
  r = row(); btn(r, '🛫 Take off', function(){ check('takeoff'); }); btn(r, '🔁 Fly the pattern', function(){ check('pattern'); }); btn(r, '☁️ Fly anywhere', function(){ check('free'); }); if(window.Sleigh && Life.santaTime()) btn(r, '🎅 Ride with Santa', function(){ Sleigh.open(); }, 'gold');
  r = row(); btn(r, '🏅 My wings', wings, 'pink'); btn(r, '🎓 Help: ' + HELP[d.help][0], function(){ d.help = (d.help + 1) % 3; persist(); menu(); amySays(['I will help you a lot.', 'I will help you a little.', 'You are the pilot. No help!'][d.help]); }, 'ghost'); btn(r, '🚪 Back to town', close, 'ghost');
  if(first) amySays(d.hi ? 'Welcome back, pilot! What should we do today?' : 'Welcome to the airport! I am Captain Amy. This is a Cessna 172. Look at it from every side, then learn how to fly it.'); if(!d.hi){ d.hi = 1; persist(); }
}
function wings(){ var d = data(), r; A.mode = 'wings'; panel('🏅', rank(), 'Landings: ' + d.land); r = row(); WINGS.forEach(function(w){ r.appendChild(el('div', 'width:130px;margin:5px;padding:8px 4px;border-radius:12px;font:700 14px Nunito,sans-serif;background:rgba(255,255,255,' + (d.d[w[0]] ? '.2' : '.06') + ');opacity:' + (d.d[w[0]] ? 1 : .6), (d.d[w[0]] ? '⭐ ' : w[1] + ' ') + w[2])); }); btn(row(), '◀ Back', function(){ menu(); }, 'ghost'); amySays('You are a ' + rank() + '.'); }
function award(k, name){ var d = data(), fresh = !d.d[k]; d.d[k] = 1; if(fresh){ save.pearls += 5; updateHud(); Life.remember('air_' + k, '✈️', name); } persist(); return fresh; }

/* ---- the parts: tap a dot, or a button ---- */
function parts(){ A.mode = 'parts'; A.show = 1; A.mark = null; part(0, true); }
function part(i, first){ var p = PARTS[i], r; A.mark = i; A.c = {}; A.demo = p[4]; A.yt = p[4] && p[4] !== 'pow' ? A.a + .55 : A.a + Math.PI - .5; panel(p[0], p[1], p[2]); r = row(); PARTS.forEach(function(q, k){ btn(r, q[0] + ' ' + q[1], function(){ part(k); }, k === i ? 'gold' : 'ghost', 'font-size:15px'); }); r = row(); btn(r, '❓ Quiz', function(){ quiz('parts'); }, 'pink'); btn(r, '🔊', function(){ amySays(p[1] + '. ' + p[2]); }, 'ghost'); btn(r, '◀ Back', function(){ menu(); }, 'ghost'); amySays((first ? 'Tap the dots on the airplane. ' : '') + p[1] + '. ' + p[2]); }
/* ---- the dials ---- */
function dials(){ A.mode = 'dials'; dial1(0, true); }
function dial1(i, first){ var p = DIALS[i], r; A.show = 0; A.dial = i; A.arc = null; panel('🎛️', p[1], p[2]); r = row(); if(i === 0) ARCS.forEach(function(q){ btn(r, q[0] + ' ' + q[1], function(){ A.arc = q; A.txt.textContent = q[2]; amySays(q[2]); }, 'ghost', 'font-size:15px'); }); r = row(); btn(r, '◀', function(){ dial1((i + 6) % 7); }, 'ghost'); btn(r, 'Next ▶', function(){ dial1((i + 1) % 7); }); btn(r, '🔊', function(){ amySays(p[1] + '. ' + p[2]); }, 'ghost'); btn(r, '❓ Quiz', function(){ quiz('dials'); }, 'pink'); btn(r, '◀ Back', function(){ menu(); }, 'ghost'); amySays((first ? 'Tap any dial. ' : '') + p[1] + '. ' + p[2]); }
/* ---- the controls: move them, and watch the airplane outside ---- */
var CTL = {yoke:'This is the yoke. Turn it to roll left and right. Pull it back and the nose goes up. Push it, and the nose goes down.', thr:'This is the throttle. Push it in for more power, and pull it out for less.', flap:'This is the flap switch. The flaps go down 10, 20 and 30 degrees.'};
function controls(){ A.mode = 'controls'; A.show = 1; A.mark = null; A.demo = ''; A.yt = A.a + .5; A.pit = -.28; A.told = {}; A.pow = 1; panel('', '', 'Move the yoke, the throttle and the flaps. Watch the airplane!', true); btn(row(), '◀ Back', function(){ menu(); }, 'ghost', 's'); amySays('Move the yoke, the throttle and the flaps. Watch what the airplane does!'); }
function tell(k){ if(A.mode === 'controls' && !A.told[k]){ A.told[k] = 1; A.txt.textContent = CTL[k]; amySays(CTL[k]); } }
/* ---- the signs ---- */
function signs(){ A.mode = 'signs'; sign1(0); }
function sign1(i){ var p = SIGNS[i], r; A.show = 0; A.sign = i; panel('🚧', p[1], p[2]); r = row(); btn(r, '◀', function(){ sign1((i + 4) % 5); }, 'ghost'); btn(r, 'Next ▶', function(){ sign1((i + 1) % 5); }); btn(r, '🔊', function(){ amySays(p[1] + '. ' + p[2]); }, 'ghost'); btn(r, '❓ Quiz', function(){ quiz('signs'); }, 'pink'); btn(r, '◀ Back', function(){ menu(); }, 'ghost'); amySays(p[1] + '. ' + p[2]); }
/* ---- the quiz ---- */
function quiz(k){ var L = k === 'parts' ? PARTS : k === 'dials' ? DIALS : SIGNS; A.qk = k; A.ql = shuffle(L.map(function(x, i){ return i; })).slice(0, 5); A.qi = 0; A.ok = 0; A.arc = null; ask(); }
function ask(){
  if(A.qi >= A.ql.length) return graded(); var k = A.qk, L = k === 'parts' ? PARTS : k === 'dials' ? DIALS : SIGNS, i = A.ql[A.qi], me = L[i], first = true, r, O, q, nm = function(x){ return k === 'parts' ? x[1] : x[3]; };
  A.mode = 'quiz'; A.lock = 0; A.demo = ''; A.c = {}; if(k === 'parts'){ A.show = 1; A.mark = i; A.yt = me[4] && me[4] !== 'pow' ? A.a + .55 : A.a + Math.PI - .5; q = 'What is this part?'; } else { A.show = 0; A.dial = k === 'dials' ? i : null; A.sign = k === 'signs' ? i : null; q = k === 'dials' ? 'What does this dial show?' : 'What does this tell you?'; }
  O = shuffle(L.filter(function(x){ return x !== me; })).slice(0, easy() ? 1 : 2); O.push(me); shuffle(O); panel('❓', q, (A.qi + 1) + ' of ' + A.ql.length); r = row();
  O.forEach(function(x){ var b = btn(r, nm(x), function(){ if(A.lock) return; if(x === me){ A.lock = 1; if(first) A.ok++; Audio_.great(); b.textContent = '✅ ' + nm(x); amySays('Yes! ' + me[1] + '.'); var a = A; setTimeout(function(){ if(A !== a || A.mode !== 'quiz') return; A.qi++; ask(); }, 1900); } else { first = false; b.disabled = true; Audio_.nope(); amySays('Not that one. Try again.'); } }, 'gold', 'font-size:19px;padding:11px 17px'); });
  r = row(); function talk(){ amySays(q + ' ' + O.map(nm).join(', or ') + '?'); } btn(r, '🔊', talk, 'ghost'); btn(r, '◀ Stop', function(){ menu(); }, 'ghost'); talk();
}
function graded(){ var n = A.ql.length, win = A.ok >= n - 1, fresh = win && award(A.qk, 'I learned the airplane’s ' + A.qk), t = 'You got ' + A.ok + ' of ' + n + ' the first time.' + (fresh ? ' That earns a star for your wings, and 5 pearls!' : win ? ' Great work!' : ' Get ' + (n - 1) + ' to earn the star.'), r; A.mode = 'done'; A.show = 1; A.mark = null; Audio_.great(); panel(win ? '⭐' : '👍', win ? 'Well done, pilot!' : 'Good try!', t); r = row(); btn(r, '🔁 Again', function(){ quiz(A.qk); }, 'ghost'); btn(r, '✈️ Airport', function(){ menu(); }); amySays(t); }

/* ---- the checklist before every flight ---- */
function check(k){ var n = 0, r; A.mode = 'check'; A.show = 1; A.mark = null; if(A.checked) return start(k); panel('📋', 'Checklist', 'Pilots check everything first. Tap each one.'); r = row(); CHECK.forEach(function(c){ var b = btn(r, c[0] + ' ' + c[1], function(){ if(b.ok) return; b.ok = 1; b.textContent = '✅ ' + c[1]; n++; if(c[1] === 'Controls free') A.wig = 1.6; if(n === CHECK.length){ A.checked = 1; A.pow = .4; Audio_.init(); amySays('Clear prop! The engine is running.'); var a = A; setTimeout(function(){ if(A === a && A.mode === 'check') start(k); }, 2600); } else amySays(c[2]); }, 'ghost'); }); btn(row(), '◀ Back', function(){ menu(); }, 'ghost'); amySays('Pilots check everything first. Tap each one.'); }

/* ============================ FLYING ============================ */
function start(k){ Audio_.init(); A.mode = 'fly'; A.kind = k; A.show = 0; A.view = 'in'; A.thr = 0; A.flap = A.fl = 0; A.p = A.r = A.v = 0; A.h = 0; A.air = 0; A.x = HOLD[0]; A.y = HOLD[1]; A.a = HOLD[2]; A.pow = 1; A.ex = A.ey = 0; A.top = 0; A.bounce = 0; A.used = help(); A.warnT = 0; A.done = ''; A.sent = 0; A.cx = null; A.tx = A.roll = 0; A.taxi = null; A.lsaid = 0; A.ly = A.lp = 0; A.look = false; A.sb = null; A.sn = A.t + 9; hud(); plan(TAKE.concat(k === 'pattern' ? PATTERN : [])); }
function hud(){
  var r; panel('', '', A.say || ' ', true); r = row(); btn(r, A.view === 'in' ? '👀 Outside' : '🎛️ Cockpit', function(){ A.view = A.view === 'in' ? 'out' : 'in'; A.cx = null; hud(); }, 'ghost', 's'); if(A.air) btn(r, A.look ? '⬆️ Look ahead' : '🏘️ See the town', function(){ A.look = !A.look; hud(); }, A.look ? 'gold' : 'ghost', 's');
  if(A.kind === 'free' && A.air && !A.stage) btn(r, '🛬 Help me land', function(){ A.kind = 'home'; A.used = 1; plan(PATTERN.slice(A.x < 300 ? 1 : 2)); }, 'gold', 's'); if(!A.air && A.tx && !A.stage) btn(r, A.taxi ? '🕹️ I choose the way' : '🅿️ Way to parking', function(){ taxi(!A.taxi); }, 'gold', 's'); if(!A.air) btn(r, '🛑 Brakes', function(){ A.thr = 0; A.brake = 1; amySays('Brakes on.'); }, 'ghost', 's'); btn(r, '🔄 Start again', function(){ start(A.kind === 'home' || A.kind === 'taxi' ? 'free' : A.kind); }, 'ghost', 's'); btn(r, '🚪 Stop', function(){ menu(); }, 'ghost', 's');
}
function coach(t, quiet){ A.say = t; if(A.txt && A.mode === 'fly') A.txt.textContent = t; if(!quiet) amySays(t); }
/* every step: what Amy says, when it is done, and what she does herself if you need help. g is a hoop to fly through: x, y, height */
var TAKE = [
  {s:'Push the throttle all the way in for full power.', ok:function(){ return A.thr > .9; }, co:function(){ A.thr = 1; }, hot:'thr'},
  {s:'Stay on the white line. Watch the airspeed. We need 55 knots.', ok:function(){ return A.v >= 55; }},
  {s:'55 knots! Pull the yoke back gently.', ok:function(){ return A.h > 9; }, co:function(){ A.pull = 1; }, hot:'yoke'},
  {s:'We are flying! Climb through the hoop. 74 knots is best.', leg:'Upwind', g:[500, RY, 150]},
  {s:'This is the upwind leg. Keep going up, straight ahead.', leg:'Upwind', g:[-450, RY, 262], end:'takeoff'}];
var PATTERN = [
  {s:'Turn left. This is the crosswind leg.', leg:'Crosswind', g:[-1150, 130, 365]},
  {s:'Turn left again. This is the downwind leg. Fly at 1,000 feet, next to the runway.', leg:'Downwind', g:[-350, 690, 450], co:function(){ A.thr = .54; }, late:1},
  {s:'We are high enough. Pull the power back to the middle, and stay level.', leg:'Downwind', g:[1000, 690, 450], co:function(){ A.thr = .54; }, hot:'thr'},
  {s:'Look down! That is our town. Look left, there is the runway.', leg:'Downwind', g:[2300, 690, 450], co:function(){ A.thr = .54; }},
  {s:'We are next to the runway numbers. Pull the power back.', leg:'Downwind', ok:function(){ return A.thr < .3; }, g:[2850, 690, 420], co:function(){ A.thr = .15; }, hot:'thr'},
  {s:'Now flaps 10.', leg:'Downwind', g:[3300, 690, 372], ok:function(){ return A.flap >= 1; }, co:function(){ A.flap = Math.max(A.flap, 1); A.thr = .15; }, hot:'flap'},
  {s:'Turn left. This is the base leg. Flaps 20.', leg:'Base', g:[3950, 130, 255], co:function(){ A.flap = Math.max(A.flap, 2); A.thr = .15; }, hot:'flap'},
  {s:'Turn left to final. Line up with the runway. Flaps 30.', leg:'Final', g:[3300, RY, 140], co:function(){ A.flap = 3; A.thr = .15; }, hot:'flap'},
  {s:'Final approach, about 65 knots. Look at the lights. Two white and two red is just right.', leg:'Final', g:[2750, RY, 66], co:function(){ A.flap = 3; }},
  {s:'Over the numbers! Power all the way back. Pull the yoke gently, and hold the nose up.', leg:'Final', land:1, g:[2230, RY, 0], ok:function(){ return !A.air; }, co:function(){ if(A.h < 34) A.thr = 0; }, hot:'yoke'},
  {s:'We are down! Now use the brakes.', ok:function(){ return A.v < 4; }, co:function(){ A.thr = 0; A.brake = 1; }, end:'pattern'}];
function plan(L){ A.stage = L; A.si = -1; next(); }
function next(){
  var o = A.stage && A.stage[A.si], e = o && o.end; A.si++; A.st = 0; A.did = 0; A.pull = 0; var hey = e === 'takeoff' && award('takeoff', 'I took off in a Cessna 172') ? 'Your first takeoff! You get 5 pearls. ' : '';
  o = A.stage[A.si]; if(!o){ A.stage = null; A.gates = []; if(e === 'pattern') return landed(); if(A.kind === 'takeoff'){ A.kind = 'free'; coach((hey || 'Great takeoff! ') + 'Now you can fly anywhere. Tap Help me land when you want to come back.'); } else coach('You have the controls! Fly over the town. Power makes you go up and down.'); hud(); return; }
  A.leg = o.leg || ''; coach(hey + o.s); gates(); Audio_.blip(880);
}
function gates(){ var L = [], i, o, px = A.x, py = A.y; for(i=A.si; i<A.stage.length && L.length<3; i++){ o = A.stage[i]; if(!o.g || o.land) { if(o.g) break; continue; } L.push({x:o.g[0], y:o.g[1], h:o.g[2] + 6, a:Math.atan2(o.g[1] - py, o.g[0] - px)}); px = o.g[0]; py = o.g[1]; } A.gates = L; }
function landed(){ var d = data(), solo = A.used === 0, fresh, t, r; d.land++; fresh = award('pattern', 'I flew the whole pattern and landed'); if(solo && award('solo', 'I flew the pattern by myself. My first solo!')) fresh = true; persist(); A.mode = 'done'; A.pow = .3; t = (A.smooth || 'You landed!') + ' Upwind, crosswind, downwind, base and final. ' + (solo ? 'You did it with no help at all!' : 'You flew the whole pattern!') + (fresh ? ' You earned a star.' : ''); Audio_.great(); panel('🛬', solo ? 'Solo!' : 'Welcome back!', t, true); r = row(); taxiBtns(r); btn(r, '🔁 Fly again', function(){ start('pattern'); }, 'ghost'); btn(r, '✈️ Airport', function(){ menu(); }, 'ghost'); amySays(t); }
/* flaps can be chosen early: they come down by themselves when it is slow enough, and they work in slowly */
function fmax(f){ return f < 1 ? 999 : f < 2 ? 110 : 92; }
function at(L, f){ var i = Math.min(2, Math.floor(f)); return mix(L[i], L[i + 1], f - i); }
function drag(v, f){ return v*v/14884*at([1, 1.3, 1.6, 1.95], f); }
function lerpA(a, b, k){ return a + wrapA(b - a)*k; }
/* where Amy would point the airplane now: how far to lean, and how steep to climb */
function amy(){ var o = A.stage && A.stage[A.si], g = o && o.g, d, e, q; if(!g){ if(A.air) return null; if(A.taxi){ g = A.taxi.L[A.taxi.i]; return {r:clamp(wrapA(Math.atan2(g[1] - A.y, g[0] - A.x) - A.a)*2, -1, 1), g:0}; } if(A.tx && (!A.roll || !onRunway())) return null; e = Math.cos(A.a) < 0 ? 1 : -1; return {r:clamp(wrapA((e > 0 ? Math.PI : 0) + e*clamp((A.y - RY)*.012, -.3, .3) - A.a)*2, -1, 1), g:0}; } if(o.leg === 'Final'){ e = wrapA(Math.PI + clamp((A.y - RY)*.006, -.8, .8) - A.a); } else if(o.leg === 'Upwind') e = wrapA(Math.PI + clamp((A.y - RY)*.004, -.5, .5) - A.a); else e = wrapA(Math.atan2(g[1] - A.y, g[0] - A.x) - A.a); d = Math.max(60, Math.hypot(g[0] - A.x, g[1] - A.y)); q = Math.atan2(g[2] - A.h, d); if(o.land) q = A.h < 30 ? -.045 : Math.min(-.05, q); return {r:clamp(e*1.7, -.56, .56), g:clamp(q, -.17, .16)}; }
function gear(){ return A.x > RX0 - 260 && A.x < RX1 + 1000 && A.y > -600 && A.y < -215; }
function flyTick(dt){
  var o = A.stage && A.stage[A.si], k = help(), m = amy(), slow = k && A.stage && A.air ? clamp((A.st - 14)/8, 0, 1) : 0, dg, g, G_ = 4.04, vt, dist, dv; if(k > A.used && A.kind === 'pattern') A.used = k; A.st += dt;
  var fw = A.air && A.v > 110 ? 0 : A.air && A.v > 92 ? Math.min(1, A.flap) : A.flap; A.fl += clamp(fw - A.fl, -dt*.7, dt*.7); if(A.air && A.flap && A.v > fmax(A.flap) && !A.fsaid){ A.fsaid = 1; coach('Good. The flaps wait until we slow down. Pull the power back.'); } A.rpm = mix(A.rpm || 700, 700 + A.thr*1950, Math.min(1, dt*3)); A.pow = .25 + A.thr*.75;
  if(o){ if(o.co && !A.did && k && A.st > (k === 1 ? 3.4 : 9)){ if(!o.ok || !o.ok()) o.co(); A.did = 1; } if(o.land && k && A.h < 34) A.thr = 0;
    if(o.g && !o.land){ dist = Math.hypot(o.g[0] - A.x, o.g[1] - A.y); var past = (A.x - o.g[0])*Math.cos(A.a) + (A.y - o.g[1])*Math.sin(A.a) > 0; if(dist < 75 || past && dist < 600){ if(k && o.co && !A.did && !(o.ok && o.ok())) o.co(); if(dist < 75 && Math.abs(A.h - o.g[2]) < 60) Audio_.pop ? Audio_.pop() : Audio_.blip(990); return next(); } } else if(o.ok && o.ok()) return next(); }
  // the engine pulls, the air drags, and going up costs speed
  dg = drag(A.v, A.fl) + (A.air && A.thr < .25 && A.v > 72 ? (A.v - 72)*.007 : 0); vt = at([A.thr < .3 ? 80 : 90, 78, 72, 66], A.fl) - (A.fl > .3 ? 0 : 14*Math.max(0, (A.thr - .7)/.3)); // power back slows her down to flap speed, and then she settles
  if(!A.air){
    var slowly = A.tx && A.thr < .7, sp_ = SPD, turn = .55*Math.min(1, A.v/14), go = 0;
    if(slowly && A.v < 30 && !A.brake){ go = A.thr/.7*26; if(m && A.taxi && k) go = Math.min(go, 7 + 19*Math.max(0, 1 - Math.abs(m.r)*1.1)); A.v += clamp(go - A.v, -8*dt, 5*dt); }
    else A.v += (A.thr*1.05 - dg - (A.v > .5 ? .035 : 0) - (A.brake && A.v > 0 ? .9 : 0) - (!A.tx && Math.abs(A.y - RY) > 55 && A.v > 20 ? .5 : 0))*9*dt;
    if(A.v < 0) A.v = 0; if(A.thr > .1) A.brake = 0; if(A.brake && A.v < 1) A.v = 0;
    if(A.tx){ sp_ = SPD*(1 + .65*clamp((30 - A.v)/8, 0, 1)); if(A.v < 30) turn = 1.4*Math.min(1, Math.max(A.v/7, A.thr > .05 && A.v < 3 ? .45 : 0)); careful(dt); }
    A.a = wrapA(A.a + clamp(A.ex*.9 + (m && Math.abs(A.ex) < .3 ? m.r*(A.taxi ? k : Math.max(k, .15)) : 0), -.9, .9)*turn*dt); A.r = mix(A.r, 0, dt*6); A.p = mix(A.p, A.v > 40 && (A.ey > .15 || A.pull) ? .13 : 0, Math.min(1, dt*3)); A.x += Math.cos(A.a)*A.v*sp_*dt; A.y += Math.sin(A.a)*A.v*sp_*dt; A.h = 0; A.vs = 0;
    if(A.v >= 53 && (A.ey > .15 || A.pull) || A.v > 78){ A.air = 1; A.h = .5; A.g = .02; if(A.tx){ A.tx = A.roll = 0; A.taxi = null; A.lsaid = 0; A.kind = 'free'; coach('We are flying again! You have the controls.'); } Audio_.sweep(260, 520, .5, 'sine', .05); hud(); }
    if(!A.tx && (A.x < RX0 - 120 || A.x > RX1 + 120 || A.y < -600 || A.y > -215)){ if(A.v > 0 && !A.off){ A.off = 1; coach('Oops, we left the runway. Let us start again.'); var a = A; setTimeout(function(){ if(A === a && A.mode === 'fly'){ A.off = 0; start(A.kind === 'home' || A.kind === 'taxi' ? 'free' : A.kind); } }, 2400); } A.v = Math.min(A.v, 12); A.thr = 0; }
    if(A.taxi) follow(k);
    if(A.roll && !A.stage && A.mode === 'fly'){ if(A.v < 3 && A.thr < .05){ A.roll = 0; return landed2(); } if(A.thr > .12 && A.v < 26){ A.roll = 0; data().land++; persist(); taxi(false); } }
  } else {
    var free = (A.thr - drag(vt, A.fl))/G_ + (A.v - vt)*.004, k2 = mix(k, 1, slow), h2 = k2*(1 - Math.abs(A.ey)*.65), r2 = k2*(1 - Math.abs(A.ex)*.65); g = clamp(free, -.17, .17); if(m) g = mix(g, m.g, h2); g += A.ey*.16;
    var stall = at([48, 46, 43, 40], A.fl); A.stall = A.v < stall + 5; if(A.v < stall) g = Math.min(g, -.09); if(A.h < 46 && g < 0 && gear()) g = Math.max(g, -.035 - A.h*.0028); var near_ = 0;
    if(A.h < 100 && !gear()){ near_ = ahead(A.v*4 + 120, 20); if(!A.stage && A.thr < .3 && !near_ && field(A.x + Math.cos(A.a)*300, A.y + Math.sin(A.a)*300)){ if(!A.lsaid){ A.lsaid = 1; coach('You can land here. Wings level, power back, and hold the nose up gently.'); } if(A.h < 46 && g < 0) g = Math.max(g, -.035 - A.h*.0028); }
      else { g = Math.max(g, .05 + (100 - A.h)*.002); if(near_) g = Math.max(g, Math.min(.5, (98 - A.h)/Math.max(20, near_ - 40))); warn(near_ ? 'There is a building ahead! Up we go.' : !field(A.x, A.y) || !field(A.x + Math.cos(A.a)*300, A.y + Math.sin(A.a)*300) ? 'We cannot land there. Climb, and look for a field or a road.' : A.stage ? 'Too low! Climb. Pull back and add power.' : 'We are low! Climb, or pull the power all the way back to land here.'); } } else if(A.h > 140) A.lsaid = 0;
    if(A.y < -5300 && A.h < 330){ g = Math.max(g, .12); warn('Hills ahead! Climb and turn away.'); } if(A.h > 1100) g = Math.min(g, -.02); A.g = mix(A.g || 0, g, Math.min(1, dt*(near_ ? 5 : 1.7))); var rl = (m ? m.r*r2 : 0) + A.ex*.61; A.r = mix(A.r, clamp(rl, -.7, .7), Math.min(1, dt*2.2));
    dv = (A.thr - dg - G_*Math.sin(A.g))*7; A.v = clamp(A.v + dv*dt, 34, 163); A.p = A.g + clamp((9*Math.pow(60/A.v, 2) - 2.2 - A.fl*2.6)*RAD, -.08, .22) - (A.flare || 0);
    A.a = wrapA(A.a + Math.tan(A.r)*.85*(90/Math.max(50, A.v))*dt); var s = A.v*SPD, c = Math.cos(A.g); A.x += Math.cos(A.a)*s*c*dt; A.y += Math.sin(A.a)*s*c*dt; A.vs = s*Math.sin(A.g); A.h += A.vs*dt; A.top = Math.max(A.top, A.h);
    if(A.stall && A.t > A.warnT + 1){ A.warnT = A.t; if(A.v < stall) warn('Stall! Push the nose down and add power.'); }
    if(A.v > 129 && A.t > (A.yT || 0) + 9){ A.yT = A.t; warn('That is the yellow arc. Slow down a little.'); }
    if(A.x < -4000 || A.x > 7900 || A.y < -5400 || A.y > 3200){ warn('Let us turn back to the town.'); A.a = lerpA(A.a, Math.atan2(-600 - A.y, 1700 - A.x), dt*.6); }
    if(A.h <= 0){ A.h = 0; var sink = -A.vs, on = Math.abs(A.y - RY) < 60 && A.x > RX0 && A.x < RX1; if(sink > 17 && A.bounce < 1){ A.bounce++; A.g = .035; A.h = .6; Audio_.thud(); if(on) Amb.screech(.7); coach('Boing! Hold it steady.'); } else { A.air = 0; A.g = 0; A.tx = A.roll = 1; A.taxi = null; A.thr = Math.min(A.thr, .1); if(on) Amb.screech(1); Audio_.thud(); A.smooth = !on ? nearRoad(A.x, A.y) < 45 ? 'You landed on a street!' : 'A landing on the grass!' : sink < 9 ? 'A very smooth landing!' : 'A good landing!'; if(!A.stage) A.brake = 1; hud(); } }
  }
}
/* ---- on the ground after a landing: drive the airplane anywhere, or follow the yellow dots to parking ---- */
function onRunway(){ return Math.abs(A.y - RY) < 70 && A.x > RX0 - 40 && A.x < RX1 + 40; }
function field(x, y){ return y > -5100 && y < 1400 && x > -3800 && x < 7700; }     // not the sea, not the hills
/* how far away the next building is, straight ahead. 0 means the way is clear */
function ahead(d, m){ var L = SOLID(), c = Math.cos(A.a), s = Math.sin(A.a), i, j, x, y, h; for(i=10; i<=d; i+=18){ x = A.x + c*i; y = A.y + s*i; for(j=0; j<L.length; j++){ h = L[j]; if(h.id !== 'park' && x > h.x - m && x < h.x + h.w + m && y > h.y - m && y < h.y + h.h + m) return i; } } return 0; }
function careful(dt){
  var room = A.v*A.v*.136 + 30, c = Math.cos(A.a), s = Math.sin(A.a), d = A.v > .5 || A.thr > .05 ? ahead(room, 10) : 0, car = 0; A.cw = A.cw || 0;
  if(!d && !field(A.x + c*room, A.y + s*room)){ d = 1; warn('We cannot taxi there. Turn around.'); } else if(d) warn('There is a building in front of us. Turn the yoke to go around it.');
  if(A.cw < 0) A.cw += dt; else { A.cars.forEach(function(q){ var x = q.x - A.x, y = q.y - A.y, f = x*c + y*s; if(f > 8 && f < room + 22 && Math.abs(-x*s + y*c) < 20) car = 1; }); if(car){ warn('Wait for the car.'); A.cw += dt; if(A.cw > 3.5){ A.cw = -4; car = 0; } } else A.cw = 0; }
  if(d || car) A.v = d && d < 30 ? 0 : Math.max(0, A.v - 17*dt);
  if(window.City && City.trees && A.v) City.trees().forEach(function(q){ var x = q[0] - A.x, y = q[1] - A.y, f = x*c + y*s, l = -x*s + y*c; if(f > -14 && f < 26 && Math.abs(l) < 15){ var k = (l > 0 ? 1 : -1)*40*dt; A.x += s*k; A.y -= c*k; } });      // slide past the trees
}
/* the way over the ground from here to there: squares of 40 steps, around every building, on the roads where it can */
function roundabout(x0, y0, x1, y1){
  var U = 40, W = 186, H = 59, X = -2020, Y = -920, N = W*H, cost = new Float64Array(N), best = new Float64Array(N), from = new Int32Array(N), heap = [], i, j, k, n, c, p = [], out = [], S = SOLID().filter(function(h){ return h.id !== 'park'; });
  function at_(x, y){ return clamp(Math.round((y - Y)/U), 0, H - 1)*W + clamp(Math.round((x - X)/U), 0, W - 1); } function px(q){ return X + (q % W)*U; } function py(q){ return Y + Math.floor(q/W)*U; }
  for(i=0; i<N; i++){ best[i] = 1e9; from[i] = -1; cost[i] = py(i) > 1380 || py(i) < -880 ? 0 : py(i) > -40 && px(i) > -60 && nearRoad(px(i), py(i)) < 32 ? 1 : 1.8; }
  S.forEach(function(h){ for(j=Math.ceil((h.y - 26 - Y)/U); j<=(h.y + h.h + 26 - Y)/U; j++) for(k=Math.ceil((h.x - 26 - X)/U); k<=(h.x + h.w + 26 - X)/U; k++) if(j >= 0 && k >= 0 && j < H && k < W) cost[j*W + k] = 0; });
  function push(q, d){ var a = heap.length, u; heap.push([d, q]); while(a){ u = (a - 1) >> 1; if(heap[u][0] <= d) break; heap[a] = heap[u]; a = u; heap[a] = [d, q]; } }
  function pop(){ var t = heap[0], e = heap.pop(), a = 0, u; if(!heap.length) return t; while((u = a*2 + 1) < heap.length){ if(u + 1 < heap.length && heap[u + 1][0] < heap[u][0]) u++; if(heap[u][0] >= e[0]) break; heap[a] = heap[u]; a = u; } heap[a] = e; return t; }
  var a0 = at_(x0, y0), z = at_(x1, y1); cost[a0] = cost[a0] || 1.8; cost[z] = cost[z] || 1.8; best[a0] = 0; push(a0, 0);
  while(heap.length){ c = pop(); n = c[1]; if(n === z) break; if(c[0] > best[n]) continue; for(j=-1; j<=1; j++) for(k=-1; k<=1; k++){ if(!j && !k) continue; var r = Math.floor(n/W) + j, q = n % W + k, m = r*W + q; if(r < 0 || q < 0 || r >= H || q >= W || !cost[m] || j && k && (!cost[n + k] || !cost[n + j*W])) continue; var d = c[0] + cost[m]*(j && k ? 1.42 : 1); if(d < best[m]){ best[m] = d; from[m] = n; push(m, d); } } }
  for(i=z; i>=0; i=from[i]) p.unshift(i); if(p.length < 2) return [[x1, y1, '']];
  // straight pieces only: leave out a corner when the straight line is just as good
  function line(a, b){ var dx = px(b) - px(a), dy = py(b) - py(a), l = Math.hypot(dx, dy), m = Math.ceil(l/14), t = 0, u, v; for(u=0; u<=m; u++){ v = cost[at_(px(a) + dx*u/m, py(a) + dy*u/m)]; if(!v) return 1e9; t += v; } return t/(m + 1)*l/U; }
  i = 0; while(i < p.length - 1){ for(j=Math.min(p.length - 1, i + 60); j>i + 1; j--) if(line(p[i], p[j]) <= (best[p[j]] - best[p[i]])*1.04 + .3) break; out.push([px(p[j]), py(p[j]), '']); i = j; }
  out[out.length - 1] = [x1, y1, '']; return out;
}
function wayHome(){
  var L = [], west = Math.cos(A.a) < 0, X = [252, 1192, 2448], q, i;
  if(A.y < -120 && A.x > RX0 - 500 && A.x < RX1 + 600){
    if(A.y < RY + 80){ q = X.filter(function(x){ return west ? x < A.x - 40 : x > A.x + 40; }); q = q.length ? west ? q[q.length - 1] : q[0] : west ? X[0] : X[2]; L.push([q, RY, 'Leave the runway here. Slowly, like walking.'], [q, -345, 'We are off the runway. Now the next airplane can land.'], [q, -300, 'This is the taxiway. It has blue lights at night.']); }
    else L.push([clamp(A.x, RX0 + 40, RX1 - 40), -300, 'This is the taxiway. It has blue lights at night.']);
    L.push([1130, -300, 'Turn here. The parking place is next to the building.']);
  } else { L = roundabout(A.x, A.y, 1130, -222); L.pop(); if(L.length) L[L.length - 1][2] = 'There is the airport!'; }
  L.push([1130, -222, '']); return L;
}
function taxi(guide){
  A.mode = 'fly'; A.kind = 'taxi'; A.stage = null; A.gates = []; A.leg = ''; A.roll = 0; A.tx = 1; A.flap = 0; A.st = 0; A.did = 0; A.brake = 0; A.taxi = guide ? {i:0, L:wayHome()} : null; A.pow = .3;
  coach(guide ? 'Follow the yellow dots to parking. Push the throttle in a little, and turn with the yoke.' : 'You can taxi anywhere! A little throttle to roll, the yoke to turn. Push the throttle all the way in to take off again.'); hud();
}
function taxiBtns(r){ btn(r, '🅿️ Taxi to parking', function(){ taxi(true); }); btn(r, '🕹️ Taxi anywhere', function(){ taxi(false); }); }
function follow(k){
  var T = A.taxi, q = T.L[T.i], d = Math.hypot(q[0] - A.x, q[1] - A.y), last = T.i === T.L.length - 1; if(k === 1 && !A.did && A.st > 3.4){ A.did = 1; if(A.thr < .3) A.thr = .5; }
  if(A.thr > .65 && k === 1 && A.st > 1) A.thr = .6;
  if(d > (last ? 24 : 32)) return; if(last) return parked(); if(q[2]) coach(q[2]); T.i++;
}
function parked(){ var fresh = award('taxi', 'I taxied my airplane to parking'), t = 'You parked the airplane. Engine off, and the propeller stops.' + (fresh ? ' You get 5 pearls!' : ''), r; A.v = A.thr = 0; A.brake = 1; A.taxi = null; A.mode = 'done'; A.pow = 0; A.rpm = 0; Audio_.great(); panel('🅿️', 'Parked!', t, true); r = row(); btn(r, '☁️ Fly again', function(){ start('free'); }); btn(r, '✈️ Airport', function(){ menu(); }, 'ghost'); btn(r, '🚪 Back to town', close, 'ghost'); amySays(t); }
/* the yellow dots on the ground */
function dots(g, P){ var T = A.taxi, x = A.x, y = A.y, i, j, q, n, e, p, c = 0, u, v, far; if(!T) return; g.fillStyle = '#ffd23f'; g.strokeStyle = 'rgba(40,30,0,.55)'; for(i=T.i; i<T.L.length && c<16; i++){ q = T.L[i]; n = Math.max(1, Math.round(Math.hypot(q[0] - x, q[1] - y)/26)); for(j=1; j<=n && c<16; j++, c++){ u = x + (q[0] - x)*j/n; v = y + (q[1] - y)*j/n; far = Math.hypot(u - A.x, v - A.y); p = A.view === 'out' && far < 46 ? null : P(u, v, .6); if(!p) continue; e = clamp(3.4*p.k, 1.5, 20); g.beginPath(); g.ellipse(p.x, p.y, e, e*.5, 0, 0, 7); g.fill(); if(e > 4){ g.lineWidth = 1.5; g.stroke(); } } x = q[0]; y = q[1]; } }
/* looking around: drag on the windshield, or tap See the town */
function look(dt){ var k = Math.min(1, dt*3.5), auto = A.stage && A.leg === 'Downwind' && help() && A.stage[A.si] && A.stage[A.si].s.indexOf('Look down') === 0 && A.st > 1 && A.st < 7; if(A.lk) return; A.ly = mix(A.ly, 0, k*.6); A.lp = mix(A.lp, A.air && (A.look || auto) ? -.36 : 0, k); }
/* in December somebody likes to fly next to you for a while */
function buddy(dt){
  var b = A.sb, c = Math.cos(A.a), s = Math.sin(A.a), ok = A.air && Life.santaTime && Life.santaTime() && A.h > 130 && A.leg !== 'Base' && A.leg !== 'Final', X, Y, H, k; if(!A.air) A.leg0 = 0;
  if(!b){ if(!ok || A.t < A.sn) return; b = A.sb = {k:'sleigh', x:A.x - c*420 + s*260, y:A.y - s*420 - c*260, h:A.h + 150, a:A.a, r:0, p:0, t:0, say:0, f:{kid:1, skin:'#f0cfb4', hair:'#2a1a12', style:'short', shirt:'#2f8f4e', beanie:1, hatC:'#2f8f4e'}}; if(window.Snd) Snd.bells(.05); }
  b.t += dt; if(b.say > 0) b.say -= dt; var bye = !ok || b.t > 34, side = 90, on = A.view === 'in' ? 135 : 40; X = A.x + c*on + s*side; Y = A.y + s*on - c*side; H = A.h - 12; if(bye){ X += c*900 + s*500; Y += s*900 - c*500; H += 420; b.out = (b.out || 0) + dt; if(b.out > 5){ A.sb = null; A.sn = A.t + 40; return; } }
  k = Math.min(1, dt*(bye ? .5 : 1.5 + Math.min(4, b.t*.5))); if(!bye){ b.x += c*A.v*SPD*dt*Math.min(1, b.t*.4); b.y += s*A.v*SPD*dt*Math.min(1, b.t*.4); } b.x = mix(b.x, X, k); b.y = mix(b.y, Y, k); b.h = mix(b.h, H + Math.sin(A.t*1.3)*4, k); b.a = lerpA(b.a, A.a, Math.min(1, dt*3)); b.r = A.r; b.p = mix(b.p, bye ? .3 : A.g || 0, Math.min(1, dt*2)); b.wave = b.say > 0;
  if(!b.hi && b.t > 3.5){ b.hi = 1; b.say = 7; if(!A.stage || A.st > 4) sayEn('Ho ho ho! Merry Christmas, pilot!', 'Santa'); Life.remember('santafly', '🎅', 'Santa flew next to my airplane'); } if((b.bt = (b.bt || 0) - dt) < 0 && window.Snd){ b.bt = .5; Snd.bells(.014); }
}
function landed2(){ var d = data(), t = (A.smooth || '') + ' Nice flying, pilot!', r; d.land++; persist(); A.mode = 'done'; panel('🛬', 'You landed!', t, true); r = row(); taxiBtns(r); btn(r, '☁️ Fly again', function(){ start('free'); }, 'ghost'); btn(r, '✈️ Airport', function(){ menu(); }, 'ghost'); Audio_.great(); amySays(t); }
function warn(t){ if(A.t < (A.wT || 0)) return; A.wT = A.t + 6; coach(t); }
function tick(dt){
  if(!A) return; if(!dv2 || scene !== 'drive') return close(); A.t += dt; if(Life.drive) Life.drive(Math.min(dt, .05), A.mode === 'fly' && !A.air && A.tx || A.mode === 'done' && A.tx ? {x:A.x, y:A.y, a:A.a, v:0, foot:null} : null);
  var kx = (keys.arrowright ? 1 : 0) - (keys.arrowleft ? 1 : 0), ky = (keys.arrowdown ? 1 : 0) - (keys.arrowup ? 1 : 0); A.ex = mix(A.ex, A.yk ? A.ux : kx, Math.min(1, dt*9)); A.ey = mix(A.ey, A.yk ? A.uy : ky, Math.min(1, dt*9));
  if(A.mode === 'fly'){ flyTick(dt); if(A){ look(dt); buddy(dt); } } else if(A.mode !== 'done') A.v = 0; if(!A) return; if(A.wig > 0) A.wig -= dt;
  var c = A.c, w = Math.sin(A.t*3); if(A.mode === 'fly' || A.mode === 'controls'){ c.ail = A.mode === 'fly' ? clamp(A.ex + (A.air ? -A.r*.15 : 0), -1, 1) : A.ex; c.ele = A.ey; c.rud = A.ex*.6; if(A.mode === 'controls'){ A.fl += clamp(A.flap - A.fl, -dt*1.1, dt*1.1); A.pow = .2 + A.thr*.8; } c.flap = A.fl/3; } else { c.ail = A.demo === 'ail' || A.wig > 0 ? w : 0; c.ele = A.demo === 'ele' || A.wig > 0 ? w : 0; c.rud = A.demo === 'rud' ? w : 0; c.flap = A.demo === 'flap' ? .5 + w*.5 : 0; if(A.mode === 'parts') A.pow = A.demo === 'pow' ? .5 : 0; } c.pow = A.pow;
  if(A.mode !== 'fly' && A.mode !== 'done') { A.r = A.demo === 'ail' ? w*.12 : A.mode === 'controls' ? A.ex*.1 : 0; A.p = A.demo === 'ele' ? w*.07 : A.mode === 'controls' ? A.ey*.06 : 0; if(A.od) A.yt = null; else if(A.mode === 'menu'){ A.yaw += dt*.12; A.yt = null; } else if(A.yt !== null && A.yt !== undefined) A.yaw = lerpA(A.yaw, A.yt, Math.min(1, dt*3)); } hum(A.mode === 'fly' || A.mode === 'controls' ? A.pow : 0);
  Object.keys(Net.peers || {}).forEach(function(id){ var s = Net.peers[id].s, q; if(!s || !s.ap) return; q = s.apv = s.apv || s.ap.slice(); s.ap.forEach(function(v, i){ q[i] = i === 3 ? lerpA(q[i], v, Math.min(1, dt*4)) : Math.abs(v - q[i]) > 600 && i < 3 ? v : mix(q[i], v, Math.min(1, dt*4)); }); });
}
/* the airplanes other people see: a sister's, and yours standing at the airport when you drive by */
function peersFlying(){ var L = []; if(Net.st === 'on') peerList().forEach(function(p){ var q = p.s.ap; if(!q) return; if(!A){ var v = p.s.apv = p.s.apv || q.slice(); q.forEach(function(x, i){ v[i] = i === 3 ? lerpA(v[i], x, .08) : Math.abs(x - v[i]) > 600 && i < 3 ? x : mix(v[i], x, .08); }); } q = p.s.apv || q; L.push({k:q[6] ? 'sleigh' : '', x:q[0], y:q[1], h:q[2], a:q[3], r:q[4], p:q[5] || 0, c:{pow:.7}, c2:SUITS[p.s.su] || '#ff6f9c', nm:p.s.nm}); }); return L; }
/* two airplanes that go around and around the airport, touching down each time. They fly low, so people in the street can see them */
var LOOP = [[2300, RY, 0], [1700, RY, 0], [900, RY, 40], [0, RY, 170], [-760, RY, 290], [-1130, -90, 350], [-1000, 480, 420], [-450, 690, 450], [700, 690, 450], [1900, 690, 450], [2850, 690, 420], [3550, 600, 340], [3900, 130, 255], [3650, -330, 180], [3100, RY, 110], [2600, RY, 40]], LT = null;
function loopAt(d){
  var i, j, n = LOOP.length; function P(u){ var k = Math.floor(u), f = u - k; return [0, 1, 2].map(function(q){ var a = LOOP[(k + n - 1) % n][q], b = LOOP[k % n][q], c = LOOP[(k + 1) % n][q], e = LOOP[(k + 2) % n][q]; return .5*(2*b + (c - a)*f + (2*a - 5*b + 4*c - e)*f*f + (3*b - a - 3*c + e)*f*f*f); }); }
  if(!LT){ LT = [[0, P(0)]]; for(i=1; i<=n*16; i++){ var a = LT[i - 1], b = P(i/16); LT.push([a[0] + Math.hypot(b[0] - a[1][0], b[1] - a[1][1]), b]); } } var tot = LT[LT.length - 1][0]; d = ((d % tot) + tot) % tot; i = 0; j = LT.length - 1; while(j - i > 1){ var m = (i + j) >> 1; if(LT[m][0] <= d) i = m; else j = m; }
  var A_ = LT[i], B_ = LT[j], f = (d - A_[0])/Math.max(.01, B_[0] - A_[0]); return [mix(A_[1][0], B_[1][0], f), mix(A_[1][1], B_[1][1], f), Math.max(0, mix(A_[1][2], B_[1][2], f))*.45];
}
function traffic(){ var T = Date.now()/1000*150 % 1e7; return (LOW ? [['#d9534f', 0]] : [['#d9534f', 0], ['#2f8f8a', 6100]]).map(function(q){ var d = T + q[1], p = loopAt(d), a = loopAt(d + 40), b = loopAt(d + 150), h1 = Math.atan2(a[1] - p[1], a[0] - p[0]), h2 = Math.atan2(b[1] - a[1], b[0] - a[0]); return {x:p[0], y:p[1], h:p[2], a:h1, r:clamp(wrapA(h2 - h1)*1.1, -.55, .55), p:clamp(Math.atan2(a[2] - p[2], 40), -.12, .2), c:{pow:.7}, c2:q[0]}; }); }
function around(){ var L = peersFlying().concat(traffic()); L.push({x:1130, y:-215, h:0, a:-2.5, c:{}, c2:SUITS[save.suit]}); return L; }
function state(){ return A && (A.mode === 'fly' || A.mode === 'done') ? [Math.round(A.x), Math.round(A.y), Math.round(A.h), +A.a.toFixed(2), +A.r.toFixed(2), +A.p.toFixed(2)] : [1130, -215, 0, -2.5, 0, 0]; }

/* ============================ THE PICTURE ============================ */
function lay(){
  var W = VW, H = VH, wide = W > H*1.15, ph = H*(wide ? .33 : .38), y0 = H - ph, L = {wide:wide, ph:ph, y0:y0};
  if(wide){ L.r = Math.min(ph/4.75, W*.46/6.4); L.gx = W*.5; L.gy = y0 + ph*.52; L.yR = Math.min(W*.085, ph*.37); L.yx = W*.12; L.yy = y0 + ph*.56; L.tx = W*.84; L.fx = W*.94; L.t0 = y0 + ph*.27; L.t1 = y0 + ph*.9; }
  else { L.r = Math.min(ph*.58/4.5, W/6.7); L.gx = W/2; L.gy = y0 + ph*.31; L.yR = Math.min(W*.14, ph*.19); L.yx = W*.22; L.yy = y0 + ph*.8; L.tx = W*.7; L.fx = W*.88; L.t0 = y0 + ph*.7; L.t1 = y0 + ph*.96; }
  return L;
}
function vals(){ var v = A.v || 0, hd = ((A.a/RAD + 90) % 360 + 360) % 360, rr = A.r || 0; if(A.mode === 'fly' || A.mode === 'done') return {asi:v, alt:A.h*FT, vsi:(A.vs || 0)*FT*60/4, hi:hd, tc:rr, p:A.p, r:rr, tach:A.rpm || 700}; var w = Math.sin(A.t*.8), q = Math.sin(A.t*.55); return {asi:A.arc ? A.arc[3] + w*2 : 90 + w*50, alt:1500 + q*1400, vsi:w*900, hi:(A.t*14) % 360, tc:w*.4, p:q*.16, r:w*.45, tach:1700 + w*900}; }
function draw(g, t){
  if(!A) return; g.textBaseline = 'alphabetic'; var L = A.lay = lay(), fly_ = A.mode === 'fly' || (A.mode === 'done' && !A.show), inn = fly_ && A.view === 'in', C, X, me = {x:A.x, y:A.y, h:A.h, a:A.a, p:A.p, r:A.r, c:A.c, c2:SUITS[save.suit], hide:inn}, off = (box.offsetHeight || 0)/VH;
  if(inn){ X = [Math.cos(A.a), Math.sin(A.a)]; C = {x:A.x + X[0]*2, y:A.y + X[1]*2, h:A.h + 13.4, a:A.a + A.ly, p:A.p*.6 - .02 - (A.air ? Math.min(.13, A.h*.0006) : 0) + A.lp, r:A.r*Math.cos(A.ly), tan:.66, lift:1 - ((box.offsetTop || 0) + (box.offsetHeight || 0)*.5 + L.y0)/VH}; }
  else if(fly_){ if(A.cx === null){ A.cx = A.a; } A.cx = lerpA(A.cx, A.a, .05); C = {x:A.x - Math.cos(A.cx)*76, y:A.y - Math.sin(A.cx)*76, h:Math.max(7, A.h + 27 - A.p*30 - A.lp*60), a:A.cx, p:-.2 + A.p*.3 + A.lp*.8, tan:.56, lift:.12}; }
  else { var ds = A.mode === 'controls' ? 88 : VW > VH ? 82 : 112, a = A.yaw, p = A.pit; C = {x:A.x - Math.cos(a)*Math.cos(p)*ds, y:A.y - Math.sin(a)*Math.cos(p)*ds, h:A.h + 9 - Math.sin(p)*ds, a:a, p:p, tan:.42, lift:A.mode === 'controls' ? .3 : A.side ? 0 : off}; if(A.side) C.slide = -.46; }
  var ang = Math.atan2(A.h, Math.max(80, A.x - 2210)), w = ang > .16 ? 4 : ang > .13 ? 3 : ang > .095 ? 2 : ang > .07 ? 1 : 0; A.papi = [0, 1, 2, 3].map(function(i){ return i >= 4 - w ? '#ffffff' : '#ff3030'; }); if(!A.cars.length || t > (A.ct || 0) || t < (A.ct || 0) - 1){ A.cars = Life.scene ? Life.scene(t).cars : []; }
  var ok = window.Town3D && Town3D.fly && Town3D.fly(t, {cam:C, planes:[me].concat(peersFlying(), A.sb ? [A.sb] : []), gates:fly_ ? A.gates : [], cars:A.cars, papi:A.papi}); if(!ok) flat(g, C, me); var P = Town3D.airProj;
  if(fly_){ // names of the places below, and of a sister in the sky
    g.textAlign = 'center'; g.font = '26px sans-serif'; if(A.h > 60) PLACES.concat(TOWN_HOUSES.filter(function(h){ return h.ours || h.kid; }).map(function(h){ return {x:h.x, y:h.y, w:h.w, h:h.h, ic:h.ours ? '🏠' : '🏡'}; })).forEach(function(p){ var q = P(p.x + p.w/2, p.y + p.h/2, 96); if(q && q.f < (p.metro ? 2600 : 1500) && q.y > 60) g.fillText(p.ic, q.x, q.y); });
    dots(g, P); peersFlying().forEach(function(o){ var q = P(o.x, o.y, o.h + 26); if(q) tag(g, q.x, q.y, '✈️ ' + o.nm); }); var G0 = A.gates[0]; if(G0){ var q = P(G0.x, G0.y, G0.h), wd = wrapA(Math.atan2(G0.y - A.y, G0.x - A.x) - A.a), yy = inn ? L.y0*.62 : VH*.42; if(!q || q.x < 0 || q.x > VW){ g.fillStyle = '#ffd23f'; var s = wd < 0 ? -1 : 1, x = s < 0 ? 40 : VW - 40; g.beginPath(); g.moveTo(x + s*22, yy); g.lineTo(x - s*12, yy - 24); g.lineTo(x - s*12, yy + 24); g.fill(); } }
    var ty = (box.offsetTop || 0) + (box.offsetHeight || 0) + 20; tag(g, VW/2, ty, (A.leg && A.stage ? '📍 ' + A.leg + ' leg   ' : '') + Math.round(A.v) + ' knots' + (A.air ? '   ' + Math.round(A.h*FT/10)*10 + ' feet' : '') + (A.flap && A.fl < A.flap - .1 && A.v > fmax(A.flap) ? '   ⏳ flaps wait for ' + fmax(A.flap) : '')); if(A.sb){ var sq = P(A.sb.x, A.sb.y, A.sb.h + 52); if(sq && A.sb.say > 0) tag(g, clamp(sq.x, 150, VW - 150), Math.max(ty + 34, sq.y), '🎅 Merry Christmas, pilot!'); } if(inn) cockpit(g, L, t); else strip(g, L); wheelhouse(g, L, t); if(A.view === 'out' || L.wide) mapPic(g, L, inn); }
  else if(A.mode === 'controls') wheelhouse(g, L, t);
  else if(A.show && A.mark !== null && A.mark !== undefined){ PARTS.forEach(function(p, i){ if(A.mode === 'quiz' && i !== A.mark) return; var s = spot(i); if(!s) return; g.beginPath(); g.arc(s.x, s.y, i === A.mark ? 13 + Math.sin(t*5)*3 : 8, 0, 7); g.fillStyle = i === A.mark ? '#ffd23f' : 'rgba(255,255,255,.75)'; g.fill(); g.strokeStyle = '#123a5a'; g.lineWidth = 3; g.stroke(); if(i === A.mark && A.mode === 'parts') tag(g, s.x, s.y - 30, p[1]); }); }
  else if(!A.show && (A.mode === 'dials' || A.mode === 'signs' || A.mode === 'quiz')) board(g, L, t);
}
/* where a part of the parked airplane is on the glass */
function spot(i){ var q = PARTS[i][3], c = Math.cos(A.a), s = Math.sin(A.a); return Town3D.airProj(A.x + c*q[0] - s*q[2], A.y + s*q[0] + c*q[2], A.h + q[1]); }
function tag(g, x, y, s){ g.font = '700 16px Nunito, sans-serif'; g.textAlign = 'center'; var w = g.measureText(s).width + 20; g.fillStyle = 'rgba(3,24,43,.75)'; roundRect(g, x - w/2, y - 13, w, 26, 13); g.fill(); g.fillStyle = '#ffffff'; g.fillText(s, x, y + 6); }
/* one dial, or one sign, big, for the lesson */
function board(g, L, t){ var w = A.side ? VW*.52 : VW, h = A.side ? VH : VH - (box.offsetHeight || 0) - 8, cy = 50 + (h - 50)/2; g.fillStyle = '#26323d'; g.fillRect(0, 0, VW, VH); g.fillStyle = '#31404d'; g.fillRect(0, 0, VW, 6);
  if(A.dial !== null && A.dial !== undefined && A.sign === null || A.mode === 'dials'){ var V = vals(), R = Math.min((h - 70)/2, w*.36, 190); if(A.mode === 'dials' && !A.side && h > 300){ R = Math.min((h - 160)/2, w*.36, 170); var r = Math.min(34, w/17); A.dots = []; DIALS.forEach(function(d, i){ var x = w/2 + (i - 3)*r*2.25, y = h - r - 6; dial(g, x, y, r, d[0], V); if(i === A.dial){ g.strokeStyle = '#ffd23f'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, r + 3, 0, 7); g.stroke(); } A.dots.push([x, y, r, i]); }); cy = 54 + R; } dial(g, w/2, cy, R, DIALS[A.dial][0], V); }
  else signPic(g, w/2, cy, Math.min(h - 90, w*.7, 340), SIGNS[A.sign][0], t); }
function signPic(g, x, y, s, k, t){
  var i; g.save(); g.translate(x, y); g.textAlign = 'center'; if(k === '27'){ g.fillStyle = '#4d545c'; g.fillRect(-s*.4, -s*.5, s*.8, s); g.fillStyle = '#ffffff'; for(i=0; i<6; i++) g.fillRect(-s*.33 + i*s*.115 + (i > 2 ? s*.04 : 0), s*.28, s*.06, s*.18); g.font = '700 ' + s*.36 + 'px Nunito, sans-serif'; g.fillText('27', 0, s*.16); g.fillRect(-s*.015, -s*.45, s*.03, s*.24); }
  else if(k === 'sock'){ g.fillStyle = '#8fd0ee'; roundRect(g, -s*.6, -s*.5, s*1.2, s, 20); g.fill(); g.strokeStyle = '#e8ecef'; g.lineWidth = s*.03; g.beginPath(); g.moveTo(-s*.35, s*.45); g.lineTo(-s*.35, -s*.35); g.stroke(); for(i=0; i<5; i++){ var a = s*.16 - i*s*.022, b = a - s*.022, wx = Math.sin(t*5 - i)*s*.012*i; g.fillStyle = i % 2 ? '#ffffff' : '#ff7a2f'; g.beginPath(); g.moveTo(-s*.35 + i*s*.17, -s*.27 - a/2 + wx); g.lineTo(-s*.18 + i*s*.17, -s*.27 - b/2 + wx); g.lineTo(-s*.18 + i*s*.17, -s*.27 + b/2 + wx); g.lineTo(-s*.35 + i*s*.17, -s*.27 + a/2 + wx); g.fill(); } g.fillStyle = '#ffffff'; g.font = '700 ' + s*.08 + 'px Nunito, sans-serif'; g.fillText('wind ➜', s*.05, s*.2); }
  else if(k === 'papi'){ var S = [['Too high', 4], ['Just right', 2], ['Too low', 0]]; S.forEach(function(q, n){ var yy = (n - 1)*s*.32; for(i=0; i<4; i++){ g.fillStyle = i >= 4 - q[1] ? '#ffffff' : '#ff3030'; g.beginPath(); g.arc(-s*.5 + i*s*.15, yy, s*.055, 0, 7); g.fill(); } g.fillStyle = n === 1 ? '#7dff9a' : '#ffffff'; g.font = '700 ' + s*.085 + 'px Nunito, sans-serif'; if(A.mode !== 'quiz') g.fillText(q[0], s*.36, yy + s*.03); }); }
  else if(k === 'hold'){ g.fillStyle = '#7d858c'; g.fillRect(-s*.6, -s*.5, s*1.2, s); g.fillStyle = '#4d545c'; g.fillRect(-s*.6, -s*.5, s*1.2, s*.3); g.fillStyle = '#ffd23f'; for(i=0; i<9; i++){ g.fillRect(-s*.6 + i*s*.136, -s*.1, s*.08, s*.03); g.fillRect(-s*.6 + i*s*.136, -s*.04, s*.08, s*.03); } g.fillRect(-s*.6, s*.04, s*1.2, s*.03); g.fillRect(-s*.6, s*.1, s*1.2, s*.03); g.fillStyle = '#ffffff'; g.font = '700 ' + s*.07 + 'px Nunito, sans-serif'; g.fillText('runway', 0, -s*.32); g.fillText('stop here ✋', 0, s*.32); }
  else { g.fillStyle = '#1c2836'; g.fillRect(-s*.6, -s*.5, s*1.2, s); g.fillStyle = '#59626a'; g.beginPath(); g.moveTo(-s*.5, s*.5); g.lineTo(-s*.12, -s*.5); g.lineTo(s*.12, -s*.5); g.lineTo(s*.5, s*.5); g.fill(); g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(-s*.02, s*.5); g.lineTo(-s*.005, -s*.5); g.lineTo(s*.005, -s*.5); g.lineTo(s*.02, s*.5); g.fill(); for(i=0; i<6; i++){ var u = i/5, yy = -s*.44 + u*u*s*.9, xx = s*.15 + u*u*s*.36, r = s*(.012 + u*.03); [-1, 1].forEach(function(q){ g.fillStyle = 'rgba(80,140,255,.35)'; g.beginPath(); g.arc(q*xx, yy, r*2.2, 0, 7); g.fill(); g.fillStyle = '#5c9dff'; g.beginPath(); g.arc(q*xx, yy, r, 0, 7); g.fill(); }); } }
  g.restore(); }

/* ============================ THE DIALS ============================ */
var faces = {};
function asiA(v){ return v < 40 ? v/40*.55 : .55 + (Math.min(v, 185) - 40)/145*5.3; }
function pt(g, a, r){ return [Math.sin(a)*r, -Math.cos(a)*r]; }
function face(k, r){ var key = k + Math.round(r); if(faces[key]) return faces[key]; var c = document.createElement('canvas'), q = Math.min(2, DPR), g = c.getContext('2d'), i, a, p; c.width = c.height = Math.ceil(r*2.2*q); g.scale(q, q); g.translate(r*1.1, r*1.1); g.lineCap = 'butt';
  g.fillStyle = '#59646e'; g.beginPath(); g.arc(0, 0, r*1.06, 0, 7); g.fill(); g.fillStyle = '#12171c'; g.beginPath(); g.arc(0, 0, r*.98, 0, 7); g.fill(); g.strokeStyle = g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  function tick(a, l, w){ var m = pt(g, a, r*.94), n = pt(g, a, r*(.94 - l)); g.lineWidth = r*w; g.beginPath(); g.moveTo(m[0], m[1]); g.lineTo(n[0], n[1]); g.stroke(); } function num(a, s, d, z){ var m = pt(g, a, r*(d || .64)); g.font = '700 ' + r*(z || .2) + 'px Nunito, sans-serif'; g.fillText(s, m[0], m[1]); } function arc(v, w, d, l, col, A_){ g.strokeStyle = col; g.lineWidth = r*l; g.beginPath(); g.arc(0, 0, r*d, A_(v) - Math.PI/2, A_(w) - Math.PI/2); g.stroke(); g.strokeStyle = '#ffffff'; } function name(s, y){ g.font = '700 ' + r*.125 + 'px Nunito, sans-serif'; g.fillText(s, 0, r*(y || .33)); }
  if(k === 'asi'){ arc(48, 129, .9, .08, '#37c25a', asiA); arc(129, 163, .9, .08, '#ffd23f', asiA); arc(40, 85, .81, .07, '#ffffff', asiA); g.strokeStyle = '#ff3030'; tick(asiA(163), .22, .05); g.strokeStyle = '#ffffff'; for(i=40; i<=180; i+=10) tick(asiA(i), i % 20 ? .07 : .13, .022); for(i=40; i<=160; i+=20) num(asiA(i), i, .6, .18); name('KNOTS'); }
  else if(k === 'alt'){ for(i=0; i<50; i++) tick(i/50*6.2832, i % 5 ? .06 : .14, i % 5 ? .015 : .03); for(i=0; i<10; i++) num(i/10*6.2832, i, .66, .24); name('FEET', -.3); }
  else if(k === 'vsi'){ for(i=-20; i<=20; i+=5){ a = -Math.PI/2 + i/20*2.9; tick(a, i % 10 ? .08 : .15, .03); if(i % 10 === 0 || i % 5 === 0 && r > 60) num(a, Math.abs(i), .64, .18); } name('UP', -.36); name('DOWN', .38); }
  else if(k === 'tach'){ var T = function(v){ return -2.2 + v/3500*4.4; }; arc(2100, 2700, .89, .09, '#37c25a', T); g.strokeStyle = '#ff3030'; tick(T(2700), .2, .05); g.strokeStyle = '#ffffff'; for(i=0; i<=35; i+=5){ tick(T(i*100), .12, .025); if(i % 5 === 0) num(T(i*100), i, .64, .18); } name('RPM x100', .5); }
  else if(k === 'card'){ for(i=0; i<72; i++) tick(i*5*RAD, i % 2 ? .06 : .11, .02); for(i=0; i<12; i++){ g.save(); g.rotate(i*30*RAD); g.font = '700 ' + r*.21 + 'px Nunito, sans-serif'; g.fillStyle = i % 3 ? '#ffffff' : '#ffd23f'; g.fillText({0:'N', 3:'E', 6:'S', 9:'W'}[i] || String(i*3), 0, -r*.69); g.restore(); } }
  else if(k === 'tc'){ [-1, 1].forEach(function(s){ a = s*Math.PI/2; tick(a, .16, .05); tick(a + s*.32, .16, .05); num(a + s*.62, s < 0 ? 'L' : 'R', .74, .17); }); g.fillStyle = '#dfe6ea'; roundRect(g, -r*.42, r*.42, r*.84, r*.2, r*.1); g.fill(); g.fillStyle = '#12171c'; g.fillRect(-r*.14, r*.42, r*.025, r*.2); g.fillRect(r*.115, r*.42, r*.025, r*.2); }
  return faces[key] = c; }
function hand(g, a, l, w, c){ g.save(); g.rotate(a); g.fillStyle = c || '#ffffff'; g.beginPath(); g.moveTo(-w, 0); g.lineTo(-w*.8, -l*.8); g.lineTo(0, -l); g.lineTo(w*.8, -l*.8); g.lineTo(w, 0); g.fill(); g.restore(); }
function dial(g, x, y, r, k, V){
  var i; g.save(); g.translate(x, y); function pic(n){ g.drawImage(face(n, r), -r*1.1, -r*1.1, r*2.2, r*2.2); }
  if(k === 'ai'){ g.fillStyle = '#59646e'; g.beginPath(); g.arc(0, 0, r*1.06, 0, 7); g.fill(); g.save(); g.beginPath(); g.arc(0, 0, r*.97, 0, 7); g.clip(); g.rotate(-V.r); var yy = V.p/RAD*r*.028; g.fillStyle = '#3f9be0'; g.fillRect(-r*1.5, -r*3 + yy, r*3, r*3); g.fillStyle = '#8a5a34'; g.fillRect(-r*1.5, yy, r*3, r*3); g.fillStyle = '#ffffff'; g.fillRect(-r*1.5, yy - r*.015, r*3, r*.03); for(i=-20; i<=20; i+=10) if(i) g.fillRect(-r*(Math.abs(i) > 10 ? .3 : .2), yy - i*r*.028 - r*.01, r*(Math.abs(i) > 10 ? .6 : .4), r*.022); g.beginPath(); g.moveTo(0, -r*.93); g.lineTo(-r*.06, -r*.8); g.lineTo(r*.06, -r*.8); g.fill(); g.restore(); g.fillStyle = '#ffb02e'; g.fillRect(-r*.55, -r*.025, r*.33, r*.055); g.fillRect(r*.22, -r*.025, r*.33, r*.055); g.beginPath(); g.arc(0, 0, r*.05, 0, 7); g.fill(); g.beginPath(); g.moveTo(0, -r*.79); g.lineTo(-r*.06, -r*.66); g.lineTo(r*.06, -r*.66); g.fill(); }
  else if(k === 'hi'){ g.save(); g.rotate(-V.hi*RAD); pic('card'); g.restore(); little(g, r*.42, '#ffb02e', 0); g.fillStyle = '#ffb02e'; g.beginPath(); g.moveTo(0, -r*.8); g.lineTo(-r*.06, -r*.96); g.lineTo(r*.06, -r*.96); g.fill(); }
  else if(k === 'tc'){ pic('tc'); g.save(); g.rotate(clamp(V.tc*1.05, -.75, .75)); g.fillStyle = '#ffffff'; g.fillRect(-r*.72, -r*.03, r*1.44, r*.07); g.beginPath(); g.arc(0, 0, r*.12, 0, 7); g.fill(); g.fillRect(-r*.025, -r*.28, r*.05, r*.28); g.restore(); g.fillStyle = '#12171c'; g.beginPath(); g.arc(clamp((A.ex || 0)*-r*.05, -r*.2, r*.2), r*.52, r*.085, 0, 7); g.fill(); }
  else { pic(k); if(k === 'asi') hand(g, asiA(V.asi), r*.76, r*.05); else if(k === 'alt'){ hand(g, V.alt/10000*6.2832, r*.46, r*.075); hand(g, V.alt/1000*6.2832, r*.8, r*.045); } else if(k === 'vsi') hand(g, -Math.PI/2 + clamp(V.vsi/2000, -1, 1)*2.9, r*.76, r*.05); else hand(g, -2.2 + V.tach/3500*4.4, r*.74, r*.05); g.fillStyle = '#59646e'; g.beginPath(); g.arc(0, 0, r*.09, 0, 7); g.fill(); }
  g.restore(); }
function little(g, s, c, a){ g.save(); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(0, -s*.75); g.lineTo(s*.11, -s*.5); g.lineTo(s*.11, -s*.22); g.lineTo(s*.9, -s*.12); g.lineTo(s*.9, s*.08); g.lineTo(s*.11, s*.08); g.lineTo(s*.07, s*.55); g.lineTo(s*.33, s*.65); g.lineTo(s*.33, s*.78); g.lineTo(-s*.33, s*.78); g.lineTo(-s*.33, s*.65); g.lineTo(-s*.07, s*.55); g.lineTo(-s*.11, s*.08); g.lineTo(-s*.9, s*.08); g.lineTo(-s*.9, -s*.12); g.lineTo(-s*.11, -s*.22); g.lineTo(-s*.11, -s*.5); g.fill(); g.restore(); }
function cockpit(g, L, t){
  var V = vals(), y0 = L.y0, i, k = ['asi', 'ai', 'alt', 'tc', 'hi', 'vsi'], s = L.r*2.18; // the frame of the windshield, the nose, and the panel
  g.fillStyle = 'rgba(225,235,240,' + (.1 + Math.random()*.04) + ')'; g.beginPath(); g.ellipse(VW/2, y0 + 10, VW*.13, L.ph*.42, 0, Math.PI, 0); g.fill(); g.fillStyle = SUITS[save.suit] || '#3f7dc0'; g.beginPath(); g.ellipse(VW/2, y0 + 4, VW*.17, L.ph*.09, 0, Math.PI, 0); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(VW/2, y0 + 4, VW*.14, L.ph*.055, 0, Math.PI, 0); g.fill();
  g.fillStyle = '#2b333b'; g.beginPath(); g.moveTo(0, y0*.45); g.lineTo(0, y0 + 10); g.lineTo(VW*.022, y0 + 10); g.fill(); g.beginPath(); g.moveTo(VW, y0*.45); g.lineTo(VW, y0 + 10); g.lineTo(VW*.978, y0 + 10); g.fill();
  g.fillStyle = '#1b2127'; g.beginPath(); g.moveTo(0, VH); g.lineTo(0, y0 + 14); g.quadraticCurveTo(VW/2, y0 - 16, VW, y0 + 14); g.lineTo(VW, VH); g.fill(); g.fillStyle = '#3a454f'; g.beginPath(); g.moveTo(0, VH); g.lineTo(0, y0 + 24); g.quadraticCurveTo(VW/2, y0 - 4, VW, y0 + 24); g.lineTo(VW, VH); g.fill();
  A.dots = []; k.forEach(function(n, i){ var x = L.gx + (i % 3 - 1)*s, y = L.gy + (i < 3 ? -.5 : .5)*s; dial(g, x, y, L.r, n, V); A.dots.push([x, y, L.r, i]); }); }
/* flying from outside: the three dials you need most */
function strip(g, L){ var V = vals(), r = Math.min(L.r*.85, VW*.085), y = L.wide ? VH - r - 14 : L.yy - L.yR*1.25 - r - 6; A.dots = []; ['asi', 'alt', 'hi'].forEach(function(n, i){ dial(g, VW/2 + (i - 1)*r*2.3, y, r, n, V); A.dots.push([VW/2 + (i - 1)*r*2.3, y, r, [0, 2, 4][i]]); }); }
/* the yoke, the throttle and the flaps */
function wheelhouse(g, L, t){
  var o = A.mode === 'fly' && A.stage && A.stage[A.si], hot = o && !A.did && (!o.ok || !o.ok()) ? o.hot : '', gl = .5 + Math.sin(t*6)*.5, R = L.yR, x = L.yx + A.ex*R*.22, y = L.yy + A.ey*R*.35, k = 1 + A.ey*.12, i, h = L.t1 - L.t0; g.textAlign = 'center';
  if(hot === 'yoke'){ g.strokeStyle = 'rgba(255,210,63,' + gl + ')'; g.lineWidth = 6; g.beginPath(); g.arc(L.yx, L.yy, R*1.35, 0, 7); g.stroke(); g.fillStyle = '#ffd23f'; g.font = '700 ' + R*.4 + 'px sans-serif'; g.fillText('⬇️', L.yx, L.yy + R*1.3); }
  g.fillStyle = 'rgba(10,16,22,.35)'; g.beginPath(); g.arc(L.yx, L.yy, R*1.22, 0, 7); g.fill(); g.save(); g.translate(x, y); g.scale(k, k); g.rotate(A.ex*.9); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#0c1014'; g.lineWidth = R*.27; g.beginPath(); g.moveTo(-R*.62, -R*.62); g.quadraticCurveTo(-R*1.02, -R*.1, -R*.72, R*.34); g.lineTo(R*.72, R*.34); g.quadraticCurveTo(R*1.02, -R*.1, R*.62, -R*.62); g.stroke(); g.strokeStyle = '#3d4852'; g.lineWidth = R*.12; g.stroke(); g.fillStyle = '#0c1014'; roundRect(g, -R*.34, R*.12, R*.68, R*.42, R*.1); g.fill(); g.fillStyle = '#ffffff'; g.font = '700 ' + R*.17 + 'px Nunito, sans-serif'; g.fillText('Cessna', 0, R*.39); g.restore(); g.lineCap = 'butt';
  // the throttle: up is pushed in
  var ty = L.t1 - A.thr*h, w = Math.max(20, R*.32); g.fillStyle = 'rgba(10,16,22,.55)'; roundRect(g, L.tx - w*.45, L.t0 - 8, w*.9, h + 16, w*.45); g.fill(); g.fillStyle = 'rgba(79,208,106,.75)'; roundRect(g, L.tx - w*.2, ty, w*.4, L.t1 - ty + 4, w*.2); g.fill(); if(hot === 'thr'){ g.fillStyle = 'rgba(255,210,63,' + gl + ')'; g.beginPath(); g.arc(L.tx, ty, w*1.15, 0, 7); g.fill(); } g.fillStyle = '#0c1014'; g.beginPath(); g.arc(L.tx, ty, w*.85, 0, 7); g.fill(); g.fillStyle = '#4a565f'; g.beginPath(); g.arc(L.tx - w*.2, ty - w*.2, w*.4, 0, 7); g.fill(); lab(g, L.tx, L.t0 - w*.85 - 9, 'POWER'); g.font = '700 13px Nunito, sans-serif';
  // the flaps: 0, 10, 20, 30
  for(i=0; i<4; i++){ y = L.t0 + h*(i + .5)/4; g.fillStyle = i === A.flap ? '#ffffff' : 'rgba(10,16,22,.55)'; if(hot === 'flap' && i === want()) g.fillStyle = 'rgba(255,210,63,' + (.35 + gl*.65) + ')'; roundRect(g, L.fx - 22, y - h*.105, 44, h*.21, 8); g.fill(); g.fillStyle = i === A.flap ? '#12171c' : '#ffffff'; g.font = '700 ' + Math.min(17, h*.14) + 'px Nunito, sans-serif'; g.fillText(i*10 + '°', L.fx, y + 5); } lab(g, L.fx, L.t0 - Math.max(20, L.yR*.32)*.85 - 9, 'FLAPS'); }
function want(){ var s = A.stage[A.si].s; return s.indexOf('30') > 0 ? 3 : s.indexOf('20') > 0 ? 2 : 1; }
function lab(g, x, y, s){ g.font = '700 13px Nunito, sans-serif'; g.fillStyle = '#ffffff'; g.fillText(s, x, y); }
/* a little map of the pattern, with you on it */
function mapPic(g, L, inn){ if(!A.stage || !A.leg || inn && L.y0 < 280) return; var w = Math.min(150, VW*.17), h = w*.52, x0 = VW - w - 12, y0 = L.y0 - h - 14, k = w/5600; function P(x, y){ return [x0 + (x + 1500)*k, y0 + h*.3 + (y + 420)*k]; } if(y0 < 110) return; g.fillStyle = 'rgba(3,24,43,.7)'; roundRect(g, x0, y0, w, h, 10); g.fill(); var a = P(RX0, RY), b = P(RX1, RY); g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.strokeStyle = '#8fd8ff'; g.lineWidth = 2; g.beginPath(); [[RX0, RY], [-1000, RY], [-1000, 690], [3850, 690], [3850, RY], [RX1, RY]].forEach(function(q, i){ q = P(q[0], q[1]); if(i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }); g.stroke(); a = P(A.x, A.y); g.save(); g.translate(clamp(a[0], x0 + 5, x0 + w - 5), clamp(a[1], y0 + 5, y0 + h - 5)); little(g, 10, '#ffd23f', A.a + Math.PI/2); g.restore(); }

/* no 3D here: sky, ground, the runway and the hoops, drawn flat */
function flat(g, C, me, hoops){
  Town3D.airCam(C); var P = Town3D.airProj, cx = VW/2*(1 + (C.slide || 0)), cy = VH/2*(1 - (C.lift || 0)), k = VH/2/(C.tan || .5); g.save(); g.fillStyle = '#8fc8ea'; g.fillRect(0, 0, VW, VH); g.translate(cx, cy); g.rotate(-(C.r || 0)); g.fillStyle = Life.white() ? '#e6eff4' : '#79c258'; g.fillRect(-VW*2, Math.tan(C.p)*k, VW*4, VH*4); g.restore();
  function quad4(L, c, h1, h2){ var q = [P(L[0][0], L[0][1], h1), P(L[1][0], L[1][1], h2), P(L[2][0], L[2][1], h2), P(L[3][0], L[3][1], h1)]; if(!q[0] || !q[1] || !q[2] || !q[3]) return; g.fillStyle = c; g.beginPath(); q.forEach(function(p, i){ g[i ? 'lineTo' : 'moveTo'](p.x, p.y); }); g.fill(); }
  function poly(L, c){ var q = [], n = L.length, i, j; for(i=0; i<n; i++) for(j=0; j<24; j++){ var a = L[i], b = L[(i + 1) % n], p = P(a[0] + (b[0] - a[0])*j/24, a[1] + (b[1] - a[1])*j/24, 0); if(p) q.push(p); } if(q.length < 3) return; g.fillStyle = c; g.beginPath(); q.forEach(function(p, i){ if(i) g.lineTo(p.x, p.y); else g.moveTo(p.x, p.y); }); g.fill(); }
  poly([[-5200, 1500], [9200, 1500], [9200, 6700], [-5200, 6700]], '#2f9fc0'); if(window.Metro){ Metro.LAWN.forEach(function(q){ if(Math.hypot(q[0] - me.x, q[1] - me.y) < 2600) poly([[q[0], q[1]], [q[0] + q[2], q[1]], [q[0] + q[2], q[1] + q[3]], [q[0], q[1] + q[3]]], q[4]); }); Metro.ROAD.forEach(function(r){ var n = r.P.length, st = Math.max(1, Math.round(220/r.D)), c = r.trk === 2 ? '#b98a55' : r.ring ? '#7a838b' : '#646c74', i, w = r.half, L; if(r.rail) return; for(i=0; i<n - 1; i+=st){ var a = r.P[i], b = r.P[Math.min(n - 1, i + st)]; if(Math.hypot(a.x - me.x, a.y - me.y) > 3600) continue; L = [[a.x - Math.sin(a.a)*w, a.y + Math.cos(a.a)*w], [b.x - Math.sin(b.a)*w, b.y + Math.cos(b.a)*w], [b.x + Math.sin(b.a)*w, b.y - Math.cos(b.a)*w], [a.x + Math.sin(a.a)*w, a.y - Math.cos(a.a)*w]]; quad4(L, c, a.h || 0, b.h || 0); } }); } ROADS.forEach(function(r){ var e = r.half || 30; if(!r.stub) poly(r.hor || r.y1 === r.y2 ? [[r.x1, r.y1 - e], [r.x2, r.y1 - e], [r.x2, r.y1 + e], [r.x1, r.y1 + e]] : [[r.x1 - e, r.y1], [r.x1 + e, r.y1], [r.x1 + e, r.y2], [r.x1 - e, r.y2]], '#646c74'); }); PLACES.concat(TOWN_HOUSES).forEach(function(p){ poly([[p.x, p.y], [p.x + p.w, p.y], [p.x + p.w, p.y + p.h], [p.x, p.y + p.h]], p.roof); }); poly([[RX0, RY - 55], [RX1, RY - 55], [RX1, RY + 55], [RX0, RY + 55]], '#4d545c'); for(var i=RX0 + 150; i<RX1 - 150; i+=144) poly([[i, RY - 2], [i + 70, RY - 2], [i + 70, RY + 2], [i, RY + 2]], '#ffffff');
  (hoops || A.gates).forEach(function(q, n){ var p = P(q.x, q.y, q.h); if(!p) return; g.strokeStyle = n ? '#8fd8ff' : '#ffd23f'; g.lineWidth = Math.max(3, 6*p.k); g.beginPath(); g.arc(p.x, p.y, 56*p.k, 0, 7); g.stroke(); });
  if(!me.hide){ var c = Math.cos(me.a), s = Math.sin(me.a), T = function(x, y, z){ y += z*-Math.sin(me.r || 0); return P(me.x + c*x - s*z, me.y + s*x + c*z, me.h + y + x*Math.sin(me.p || 0)); }, line = function(L, w, col){ g.strokeStyle = col; g.lineCap = 'round'; g.beginPath(); var ok = 1; L.forEach(function(q, i){ var p = T(q[0], q[1], q[2]); if(!p){ ok = 0; return; } g.lineWidth = w*p.k; if(i) g.lineTo(p.x, p.y); else g.moveTo(p.x, p.y); }); if(ok) g.stroke(); }; line([[-20, 9.6, 0], [12, 8, 0]], 5, '#ffffff'); line([[12, 8, 0], [2, 8, 0]], 7, '#ffffff'); line([[16.6, 0, 0], [16.6, 15, 0]], .8, '#2b3138'); line([[-18, 10, -8], [-18, 10, 8]], 2.4, me.c2); line([[-19, 10, 0], [-19, 18, 0]], 3, me.c2); line([[1, 5, 4], [1, 15, 13]], .8, '#dfe6ea'); line([[0, 16, -23], [0, 16, 23]], 3, '#ffffff'); line([[-2, 4, 5], [-2, 1.5, 6.5]], 2, '#23272d'); line([[11, 4, 0], [11, 1.5, 0]], 2, '#23272d'); g.lineCap = 'butt'; } }

/* ============================ FINGERS ============================ */
function down(e){
  if(!A) return; var x = e.clientX, y = e.clientY, L = A.lay || lay(), id = e.pointerId, ctl = A.mode === 'fly' || A.mode === 'controls', h = L.t1 - L.t0;
  if(ctl){ if(Math.abs(x - L.tx) < Math.max(36, L.yR*.5) && y > L.t0 - 34 && y < L.t1 + 34){ A.ptr[id] = 'thr'; tell('thr'); return thr(y, L); } if(Math.abs(x - L.fx) < 40 && y > L.t0 - 14 && y < L.t1 + 14){ A.flap = clamp(Math.floor((y - L.t0)/h*4), 0, 3); Audio_.tone(180, .3, 'triangle', .06); tell('flap'); return; } if(x < VW*.36 && Math.hypot(x - L.yx, y - L.yy) < L.yR*2.2){ A.ptr[id] = 'yoke'; A.yk = 1; tell('yoke'); return yoke(x, y, L); } }
  if((A.mode === 'fly' || A.mode === 'dials') && A.dots){ var d = A.dots.filter(function(q){ return Math.hypot(q[0] - x, q[1] - y) < q[2]; })[0]; if(d){ if(A.mode === 'dials') return dial1(d[3]); return coach(DIALS[d[3]][1] + '. ' + DIALS[d[3]][2]); } }
  if(A.mode === 'parts'){ var b = -1, bd = 34; PARTS.forEach(function(p, i){ var s = spot(i), q = s ? Math.hypot(s.x - x, s.y - y) : 99; if(q < bd){ bd = q; b = i; } }); if(b >= 0) return part(b); }
  if(A.mode === 'fly' && (A.view !== 'in' || y < L.y0)){ A.lk = {id:id, x:x, y:y}; return; }
  if(A.show) { A.od = {id:id, x:x, y:y}; } }
function yoke(x, y, L){ A.ux = clamp((x - L.yx)/L.yR, -1, 1); A.uy = clamp((y - L.yy)/L.yR, -1, 1); if(Math.abs(A.ux) < .1) A.ux = 0; if(Math.abs(A.uy) < .1) A.uy = 0; }
function thr(y, L){ A.thr = clamp((L.t1 - y)/(L.t1 - L.t0), 0, 1); if(A.thr > .95) A.thr = 1; if(A.thr < .05) A.thr = 0; }
cv.addEventListener('pointermove', function(e){ if(!A) return; var k = A.ptr[e.pointerId], L = A.lay || lay(), d = A.od, q = A.lk; if(q && q.id === e.pointerId){ A.ly = clamp(A.ly - (e.clientX - q.x)*.005, -1.7, 1.7); A.lp = clamp(A.lp + (e.clientY - q.y)*.004, -.8, .35); q.x = e.clientX; q.y = e.clientY; } if(k === 'yoke') yoke(e.clientX, e.clientY, L); else if(k === 'thr') thr(e.clientY, L); else if(d && d.id === e.pointerId){ A.yaw += (e.clientX - d.x)*.008; A.pit = clamp(A.pit - (e.clientY - d.y)*.005, -1.2, .02); d.x = e.clientX; d.y = e.clientY; } });
['pointerup', 'pointercancel'].forEach(function(n){ addEventListener(n, function(e){ if(!A) return; var k = A.ptr[e.pointerId]; delete A.ptr[e.pointerId]; if(k === 'yoke'){ A.yk = 0; A.ux = A.uy = 0; } if(A.od && A.od.id === e.pointerId) A.od = null; if(A.lk && A.lk.id === e.pointerId) A.lk = null; }); });
var API = window.Plane = {on:false, open:open, close:close, tick:tick, draw:draw, down:down, state:state, around:around, traffic:traffic, peers:peersFlying, flat:function(g, C, hoops){ flat(g, C, {hide:1}, hoops); }, _:function(){ return {A:A, start:start, parts:parts, part:part, dials:dials, dial1:dial1, signs:signs, sign1:sign1, controls:controls, quiz:quiz, menu:menu, data:data, flyTick:flyTick, tick:tick, taxi:taxi, ahead:ahead, wayHome:wayHome}; }};
})();
