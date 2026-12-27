/* ============================================================
   BEAST.JS - the old wizard's staff

   STAFF     it is in the cave in the time of the dinosaurs. Whoever holds
             it can trade places with an animal
   KINDS     T. rex, Triceratops, duckbill, long neck, and Mango the giant
             ape, who is hiding (three bunches of bananas make a friend)
   MACHINE   a dinosaur that steps on the time machine lands in Bubble
             Town: see smash.js
   BODY      how each animal is put together and moves, here and there

   Saved in save.town.life.time (staff) and .time.did (bananas).
   Plain Safari 12 JavaScript.
   ============================================================ */
(function(){
"use strict";
if(window.Beast) return;
var TAU = Math.PI*2, LOW = !!window.LEGACY, D = Times.ERAS.dino, STAFF = [3004, 262], APE = [1948, 138];
/* s: how big in town, sp: speed, pow: how strong, reach: where the blow lands, r: how wide, top: how high, hold: where something in the mouth or hands is */
var K = {
  rex:  {n:'T. rex',       ic:'🦖', s:1.6,  sp:310, pow:1.3, reach:105, r:44, top:108, hold:[92, 80], say:'Chomp! The strongest bite in town.', col:'#a0633f'},
  trike:{n:'Triceratops',  ic:'🌿', s:2.2,  sp:330, pow:1.2, reach:78,  r:52, top:66,  hold:[66, 30], say:'Three horns, and a very hard head.', col:'#7f9a58'},
  duck: {n:'Duckbill',     ic:'🦆', s:2,    sp:380, pow:.9,  reach:70,  r:40, top:72,  hold:[66, 58], say:'The fastest one of all.', col:'#5f8fa3'},
  long: {n:'Long neck',    ic:'🦕', s:1.35, sp:235, pow:1.5, reach:120, r:56, top:142, hold:[152, 130], say:'Slow, but so big! The tail hits everything.', col:'#7d8f9c'},
  ape:  {n:'Mango',        ic:'🦍', s:1.75, sp:300, pow:1.2, reach:62,  r:42, top:112, hold:[8, 124], say:'A giant ape. He throws farther than anybody.', col:'#4a3a30'}
};
var ORDER = ['rex', 'trike', 'duck', 'long', 'ape'];
function easy(){ return save.mode === 'easy'; }
function dist(a, b, c, d){ return Math.hypot(a - c, b - d); }
function tm(){ return Times._().d; }
function el(t, css, x){ var e = document.createElement(t); if(css) e.style.cssText = css; if(x !== undefined) e.textContent = x; return e; }
function owns(){ return !!tm().staff; }
function has(k){ return k === 'ape' ? !!tm().did.dinobanana : true; }

/* ============================ THE BODIES ============================ */
/* T: list of models. p: {x, y, a, h}. o: sw (step, 0 to 6.28 and on), mv (0 to 1), act and u (0 to 1), s (size) */
function body(T, k, p, o){
  var s = o.s || 1, c = Math.cos(p.a), q = Math.sin(p.a), mv = o.mv || 0, sw = Math.sin(o.sw || 0)*mv, sw2 = Math.cos(o.sw || 0)*mv, u = o.u || 0, hit = o.act === 'smash' ? Math.sin(Math.min(1, u)*Math.PI) : 0, back = o.act === 'smash' ? Math.max(0, .3 - u)/.3 : 0, roar = o.act === 'roar' ? Math.sin(Math.min(1, u)*Math.PI) : 0, sh = roar*Math.sin((o.t || 0)*46)*.03, bob = Math.abs(sw2)*3, i;
  /* piece m at dx forward, dh up, dz to the right. pt: nose up, piv: the height it turns around */
  function put(m, dx, dh, dz, da, pt, rl, piv){ pt = pt || 0; if(piv){ dx += piv*Math.sin(pt); dh += piv - piv*Math.cos(pt); } T.push({k:m, x:p.x + (c*dx - q*dz)*s, y:p.y + (q*dx + c*dz)*s, h:(p.h || 0) + dh*s, a:p.a + (da || 0), p:pt, r:rl || 0, s:s, c:['#ffffff']}); }
  if(k === 'rex'){
    put('era:stomp', hit*20 - back*12, bob, 0, 0, -hit*.42 + back*.2 + roar*.3 + sh, 0, 58);
    [-1, 1].forEach(function(z){ put('era:stompleg', 0, 58 + bob, 14*z, 0, sw*z*.55); });
  } else if(k === 'trike'){
    put('era:trike0', hit*26 - back*14, bob*.6, 0, 0, hit*.3 - back*.22 + roar*.2 + sh, sw2*.04, 22);
    [[-20, -1, 1], [-20, 1, -1], [18, -1, -1], [18, 1, 1]].forEach(function(l){ put('rmp:leg:trike', l[0] + hit*18, 26 + bob*.6, 12*l[1], 0, sw*l[2]*.5); });
  } else if(k === 'duck'){
    put('era:duck0', hit*16, bob, 0, hit*Math.sin(u*TAU)*.9, -hit*.25 + roar*.3 + sh, 0, 30);
    [-1, 1].forEach(function(z){ put('rmp:leg:duck', -12, 27 + bob, 10*z, 0, sw*z*.7); put('rmp:leg:arm', 17, 32 + bob, 8*z, 0, -sw*z*.6 + hit*1.1); });
  } else if(k === 'long'){
    put('era:long0', 0, bob*.5, 0, o.act === 'smash' ? Math.sin(u*Math.PI*2)*.75 : 0, roar*.12 + sh, 0, 40);
    [[-38, -1, 1], [-38, 1, -1], [30, -1, -1], [30, 1, 1]].forEach(function(l){ put('rmp:leg:long', l[0], 50 + bob*.5, 15*l[1], 0, sw*l[2]*.42); });
  } else {
    var up = o.hold ? 1 : 0, lean = mv*.16*(1 - up) + hit*.3 - roar*.1; put('rmp:apebody', 0, bob, 0, 0, -lean, sw2*.05, 34); put('rmp:apehead', 12 + lean*42, 88 + bob - lean*14, 0, -sw*.1, -hit*.25 + roar*.35 + sh, 0);
    [-1, 1].forEach(function(z){ var a = o.act === 'smash' ? (u < .32 ? .4 + u/.32*2.5 : Math.max(.5, 2.9 - (u - .32)/.22*2.4)) : up ? 2.9 : roar ? 1.25 + Math.sin((o.t || 0)*22 + z*1.57)*.32 : .12 + sw*z*.65; put('rmp:apearm', 4 + lean*34, 80 + bob - lean*8, 27*z, roar ? -z*.75 : 0, a, up ? -z*.22 : z*.13); put('rmp:apeleg', -2, 36 + bob, 13*z, 0, -sw*z*.6, 0); });
  }
}
/* where it carries something */
function grip(k, p, s){ var h = K[k].hold; return {x:p.x + Math.cos(p.a)*h[0]*s, y:p.y + Math.sin(p.a)*h[0]*s, h:(p.h || 0) + h[1]*s}; }

/* ============================ MODELS ============================ */
function mesh(M, k){
  var i, a, F = '#4a3a30', F2 = '#5b483b', S = '#8a6d5a'; M.soft = 0;
  if(k === 'rmp:leg:trike'){ M.cone(0, -26, 0, 0, 7.4, 8, '#748e50', 12); [-3.4, 0, 3.4].forEach(function(z){ M.ball(6.4, -24, z, 1.9, '#d9d2ae', 6, 4); }); }
  else if(k === 'rmp:leg:duck'){ M.stick([0, 2, 0], [6, -12, 0], 6, '#527f92'); M.stick([6, -12, 0], [-2, -22, 0], 3.4, '#4a7486'); M.ball(4, -25, 0, 6.4, '#4a7486', 9, 6, 0, 1, 2.6, 5); }
  else if(k === 'rmp:leg:arm'){ M.stick([0, 0, 0], [3, -13, 0], 2.6, '#527f92'); M.stick([3, -13, 0], [9, -22, 0], 2, '#4a7486'); M.ball(10, -23, 0, 2.6, '#4a7486', 7, 5); }
  else if(k === 'rmp:leg:long'){ M.cone(0, -50, 4, 0, 8.6, 11, '#71828f', 12); [-4, 0, 4].forEach(function(z){ M.ball(7.6, -47.6, z, 2.2, '#d9d6c8', 6, 4); }); }
  else if(k === 'rmp:apebody'){ M.ball(-3, 40, 0, 21, F, 16, 10, 0, 1, 17, 22); M.ball(2, 60, 0, 21, F, 16, 10, 0, 1, 27, 27); M.ball(1, 77, 0, 19, F2, 16, 10, 0, 1, 15, 33); M.ball(13, 53, 0, 12, S, 14, 9, 0, 1, 17, 17); [-1, 1].forEach(function(z){ M.ball(14, 71, z*10.4, 9.4, S, 12, 8, 0, 1, 8.6, 11); }); M.ball(-13, 66, 0, 11, '#8d8379', 12, 8, 0, 1, 19, 19); }
  else if(k === 'rmp:apehead'){ M.ball(0, 11, 0, 14, F, 16, 11, 0, 1, 15.5, 13); M.ball(-3, 23, 0, 9, F, 10, 7, 0, 1, 7, 6); M.ball(8, 9, 0, 9.4, S, 14, 9, 0, 1, 11, 10); M.ball(14, 4, 0, 7.4, '#a3856f', 14, 9, 0, 1, 6.4, 9); M.stick([12, 17, -8.4], [12, 17, 8.4], 2.6, F2); [-1, 1].forEach(function(z){ M.ball(15.4, 13, z*4.6, 2.9, '#ffffff', 10, 7); M.ball(17.4, 13, z*4.4, 1.6, '#3a2010', 8, 6); M.ball(20.4, 6.4, z*2, 1.1, '#3a2a22', 6, 4); M.ball(0, 12, z*13.4, 4.4, S, 9, 6, 0, 1, 5, 2.4); }); M.stick([20.2, .8, -4.6], [21.2, .1, 0], .7, '#4a2c22'); M.stick([21.2, .1, 0], [20.2, .8, 4.6], .7, '#4a2c22'); }
  else if(k === 'rmp:apearm'){ M.ball(0, -2, 0, 12.4, F2, 12, 8); M.stick([0, 0, 0], [-2, -27, 0], 8.6, F); M.ball(-2, -27, 0, 8.8, F, 11, 7); M.stick([-2, -27, 0], [5, -52, 0], 8, F2); M.ball(7, -57, 0, 9.2, S, 12, 8, 0, 1, 8.4, 9); [-5, 0, 5].forEach(function(z){ M.ball(13, -59, z, 3.2, '#a3856f', 7, 5); }); }
  else if(k === 'rmp:apeleg'){ M.stick([0, 2, 0], [2, -28, 0], 10.4, F); M.ball(0, 0, 0, 13, F, 11, 7); M.ball(7, -32, 0, 12.6, S, 12, 7, 0, 1, 4.4, 8); }
  else if(k === 'rmp:staff'){ M.stick([0, 0, 0], [1, 24, .6], 1.5, '#8a5f38'); M.stick([1, 24, .6], [0, 46, 0], 1.3, '#9a6c42'); for(i=0; i<7; i++){ a = -.5 + i*.62; var b = a + .62; M.stick([Math.sin(a)*6, 52 - Math.cos(a)*6, 0], [Math.sin(b)*(6 - i*.25), 52 - Math.cos(b)*(6 - i*.25), 0], 1.2 - i*.08, '#9a6c42'); } M.stick([.4, 40, 0], [1.6, 43, 1], 1.9, '#d9b24a'); M.em = 1; M.ball(0, 52, 0, 3.4, '#8fe9ff', 10, 7, 0, 1, 4.6, 3.4); M.em = 0; }
  else if(k === 'rmp:stone'){ M.ball(0, 0, 0, 17, '#7a6a62', 11, 7, 0, .5, 12, 14); M.ball(9, 0, 7, 9, '#6a5a54', 9, 6, 0, .5, 7, 8); M.em = 1; for(i=0; i<6; i++){ a = i/6*TAU; M.ball(Math.cos(a)*20, 1.2, Math.sin(a)*17, 1.3, '#8fe9ff', 6, 4); } M.em = 0; }
  else if(k === 'rmp:banana'){ [-.5, 0, .5].forEach(function(o){ M.at(0, o*4, o); for(i=0; i<5; i++) M.stick([Math.cos(i*.34 - .7)*12 - 8, 4 + Math.sin(i*.34 - .7)*-9 + 4, 0], [Math.cos((i + 1)*.34 - .7)*12 - 8, 4 + Math.sin((i + 1)*.34 - .7)*-9 + 4, 0], 2.3, '#ffd83a'); M.off(); }); M.stick([1, 15, 0], [3, 19, 0], 1.4, '#6b5a24'); }
  else if(k === 'rmp:thicket'){ for(i=0; i<(LOW ? 7 : 13); i++){ a = i*2.4; var r = 26 + i*7 % 20, x = Math.cos(a)*r, z = Math.sin(a)*r*.5 + 26; for(var n=0; n<5; n++){ var e = n/5*TAU + i, l = 24 + i % 4*5, dx = Math.cos(e), dz = Math.sin(e), nx = -dz*4, nz = dx*4; M.quad([x, 0, z], [x + dx*l*.5 + nx, l*.8, z + dz*l*.5 + nz], [x + dx*l, l*.55, z + dz*l], [x + dx*l*.5 - nx, l*.8, z + dz*l*.5 - nz], [0, 1, 0], M.col(n % 2 ? '#3f8a42' : '#57a34c')); } } }
  else if(window.Smash) return Smash.mesh(M, k); return true;
}

/* ============================ IN THE TIME OF THE DINOSAURS ============================ */
var STAFFN = {id:'staff', none:1, flat:1, deck:1, x:STAFF[0], y:STAFF[1], a:0, r:4, n:'What is that?', ic:'🔮', lh:78, chip:'🔮 Take the staff', go:take};
D.hi += ' Somebody says that an old wizard lost his magic staff here, in a dark place.';
D.npc.push({id:'mango', none:1, x:APE[0], y:APE[1], a:2.2, r:42, n:'Mango', ic:'🍌', lh:122});
D.acts.push({id:'banana', by:'mango', t:'bring', k:'rmp:banana', ic:'🍌', what:'bunch', many:'bunches of bananas', at:[[1220, 545], [1500, 545], [1960, 520]],
  ask:'Shh! A giant ape is hiding behind the ferns. His name is Mango. Apes did not live with the dinosaurs. They came many millions of years later, so I think Mango fell through time. He is hungry! Can you find 3 bunches of bananas?',
  end:'Munch, munch! Mango loves bananas, and now he is your friend. If you have the wizard’s staff, you can trade places with Mango too. He is very, very strong.'});
function enter(S){ if(S.k !== 'dino') return; D.npc = D.npc.filter(function(n){ return n.id !== 'staff'; }); if(!owns()) D.npc.push(STAFFN); }
function flash(S){ S.flash = .7; for(var i=0; i<(LOW ? 14 : 30); i++) S.fx.push({x:S.me.x, y:S.me.y, h:20 + i*2, vx:Math.random()*180 - 90, vy:Math.random()*180 - 90, vh:50 + Math.random()*120, t:0, c:['#8fe9ff', '#ffffff', '#c58aff', '#ffd23f'][i % 4]}); Audio_.sweep(300, 1900, .7, 'sine', .08); Audio_.sweep(450, 2400, .7, 'triangle', .05, .12); Audio_.sparkle(); }
function take(S){
  S.goal = S.path = null; placeShow('🔮 In the cave', 'The old wizard’s staff!', null, 'An old wizard walked through time, and he forgot his staff here. It hums in your hands. Whoever holds it can trade places with any animal!', function(b){
    plBtn(b, '🔮 Take it', function(){ tm().staff = 1; try{ persist(); }catch(e){} Life.remember('staff', '🔮', 'I found the old wizard’s staff in a cave'); placeLeave(); S.near = null; enter(S); flash(S); $id('boatBar').dataset.key = ''; toast('🔮 Now go outside, and use the staff!'); sayEn('Now go outside, and use the staff!'); }); plBtn(b, '👀 Not yet', placeLeave, 'ghost'); });
}
function $id(x){ return document.getElementById(x); }
/* small pictures of the animals */
var pics = {};
function pic(k){ if(!pics[k] && window.Town3D && Town3D.snap){ var T = []; body(T, k, {x:0, y:0, a:.75, h:0}, {sw:.9, mv:.6, s:1}); pics[k] = Town3D.snap(T, K[k].top); } return pics[k] || null; }
/* which one? fn(k) */
function choose(eye, title, say, fn, lock){
  placeShow(eye, title, null, say, function(b){ var g = el('div'); g.className = 'grid3'; b.appendChild(g); ORDER.forEach(function(k){ var q = K[k], on = !lock || lock(k), t = el('div'), p = on ? pic(k) : null; t.className = 'tile'; if(p){ var c = el('canvas', 'display:block;width:100%;max-width:150px;height:auto;margin:0 auto 4px;border-radius:12px'); c.width = p.width; c.height = p.height; var cg = c.getContext('2d'); cg.drawImage(p, 0, 0); t.appendChild(c); } else { var e = el('span', '', on ? q.ic : '❓'); e.className = 'big'; t.appendChild(e); }
      t.appendChild(document.createTextNode(on ? q.n : '???')); var n = el('span', '', on ? q.say : k === 'ape' ? 'Somebody big is hiding with the dinosaurs. Find him!' : 'First find the wizard’s staff, with the dinosaurs.'); n.className = 'cost'; t.appendChild(n); if(!on) t.style.opacity = .6; t.onclick = function(){ if(!on){ Audio_.nope(); return; } Audio_.blip(760); fn(k); }; g.appendChild(t); }); });
}
function panel(S){ choose('🔮 The wizard’s staff', 'Trade places!', 'Who do you want to be?', function(k){ placeLeave(); swap(S, k); }, has); }
function swap(S, k){
  var m = S.me, was = [m.x, m.y], n; if(S.beast) undo(S, 1); S.goal = S.path = null; S.near = null; S.gone = k === 'rex' ? 'stomper' : k === 'ape' ? 'mango' : k === 'long' ? '' : k; S.beast = k; S.kid = {x:was[0], y:was[1]};
  if(k === 'rex'){ m.x = S.st.x; m.y = S.st.y; m.a = S.st.a; S.runs = 0; S.st.m = 'walk'; } else if(S.gone){ n = D.npc.filter(function(q){ return q.id === S.gone; })[0]; m.x = n.x; m.y = Math.max(n.y, 175); m.a = Math.PI/2; } else { S.kid.x += 46; m.y = Math.min(m.y, 520); }
  if(dist(m.x, m.y, S.kid.x, S.kid.y) < 60) S.kid.x += S.kid.x > 1000 ? -70 : 70; m.h = m.vh = 0; S.cx = m.x; S.cy = m.y; S.armed = 0; S.slow = 0; S.on.tooth = S.on.tooth === 1 ? 0 : S.on.tooth; flash(S); setTimeout(function(){ if(Times.on) voice(k); }, 500); $id('boatBar').dataset.key = '';
  var t = 'You are ' + (k === 'ape' ? 'Mango' : 'the ' + K[k].n) + ' now! Step on the time machine, and see what happens.'; toast(K[k].ic + ' ' + t); sayEn(t);
}
function undo(S, quiet){ if(!S.beast) return; var q = S.kid; if(S.beast === 'rex'){ S.st.x = clamp(S.me.x, 1190, 1985); S.st.y = clamp(S.me.y, 232, 560); S.st.m = 'walk'; S.st.t = 0; } S.beast = S.gone = null; S.kid = null; S.me.x = q.x; S.me.y = q.y; S.cx = q.x; S.cy = q.y; if(!quiet){ flash(S); toast('🔮 You are yourself again'); } $id('boatBar').dataset.key = ''; }
/* what each one sounds like */
function voice(k, v){
  v = v || 1; if(k === 'rex'){ Audio_.noise(1.1, 260, .8, .28*v, 'lowpass'); Audio_.sweep(230, 70, 1.1, 'sawtooth', .09*v); Audio_.sweep(120, 46, 1.2, 'square', .05*v); }
  else if(k === 'trike'){ Audio_.sweep(150, 95, .8, 'sawtooth', .1*v); Audio_.noise(.6, 420, .8, .16*v, 'lowpass'); }
  else if(k === 'duck'){ Audio_.sweep(260, 420, .5, 'square', .05*v); Audio_.sweep(420, 210, .7, 'square', .05*v, .45); }
  else if(k === 'long'){ Audio_.sweep(80, 130, .9, 'sawtooth', .09*v); Audio_.sweep(130, 60, 1, 'sawtooth', .08*v, .8); }
  else { Audio_.sweep(200, 90, .7, 'sawtooth', .1*v); Audio_.noise(.7, 380, .8, .2*v, 'lowpass'); for(var i=0; i<6; i++) Audio_.tone(95, .1, 'sine', .16*v, .35 + i*.11); }
}
/* times.js asks here. true: nothing else happens */
function tick(S, dt){
  if(S.k !== 'dino' || !S.beast) return; var m = S.me, d = dist(m.x, m.y, D.start[0], D.start[1]), q = S.kid; if(d > 130) S.armed = 1; q.t = (q.t || 0) + dt; q.a = Math.sin(q.t*.7)*2;
  if(m.v > 5){ var n = Math.floor(m.ph*2.2); if(n !== S.foot){ S.foot = n; Audio_.behind(function(){ Audio_.noise(.18, 95, .8, .16, 'lowpass'); }); } } S.near = null; if(S.armed && d < 62) warp(S);
}
function warp(S){ var k = S.beast; if(S.gone_) return; S.gone_ = 1; S.from = ''; S.beast = S.gone = null; Times.close(); Smash.open(k, 'time'); }
function chips(S){
  if(S.k !== 'dino' || S.road || S.gem || S.blow) return null; if(S.beast) return [['b:go', '⏰ Step on the time machine'], ['b:roar', '📢 Roar'], ['b:me', '🔮 Be myself again']]; return null;
}
function extra(S, L){ if(S.k === 'dino' && !S.deck && !S.beast && owns() && !S.runs) L.unshift(['b:staff', '🔮 Use the staff']); }
function act(S, id){
  if(id === 'b:staff') panel(S); else if(id === 'b:me') undo(S); else if(id === 'b:roar'){ S.roar2 = 1; voice(S.beast); } else if(id === 'b:go'){ S.armed = 1; var X = D.start[0], Y = D.start[1]; if(S.me.x > 1080){ S.goal = [1138, 470]; S.path = [[1022, 470], [X + 40, Y - 20]]; } else S.goal = [X + (S.me.x > X ? 40 : -40), Y - 20]; } else return false; return true;
}
function things(s, t, T, P, C, B){
  if(s.k !== 'dino') return; var m = s.me; if(s.deck){ if(!owns()){ T.push({k:'rmp:stone', x:STAFF[0], y:STAFF[1], a:.4}, {k:'rmp:staff', x:STAFF[0], y:STAFF[1], a:Math.sin(t*.8)*.2 - 1.3, h:8 + Math.sin(t*2)*1.2, s:1.05}); } }
  else { if(s.gone !== 'mango'){ body(T, 'ape', {x:APE[0], y:APE[1], a:1.9 + Math.sin(t*.6)*.2, h:0}, {sw:0, mv:0, t:t, act:Math.sin(t*.5) > .93 ? 'roar' : '', u:.5}); B.push([APE[0], APE[1], 44]); } if(!has('ape')) T.push({k:'rmp:thicket', x:APE[0], y:APE[1], a:0}); }
  if(s.beast){ if(s.roar2 > 0) s.roar2 -= 1/40; body(T, s.beast, {x:m.x, y:m.y, a:m.a, h:m.h}, {sw:m.ph*7, mv:m.v > 5 ? 1 : 0, t:t, act:s.roar2 > 0 ? 'roar' : '', u:1 - (s.roar2 || 0)}); B.push([m.x, m.y, K[s.beast].r]); P.push({x:s.kid.x, y:s.kid.y, h:Math.abs(Math.sin(t*5))*2, a:s.kid.a || 0, f:Life.me(), ph:t, wave:Math.sin(t) > 0}); B.push([s.kid.x, s.kid.y, 10]); }
  else if(owns() && !s.ride && !s.boat) T.push({k:'rmp:staff', x:m.x + Math.cos(m.a)*5 - Math.sin(m.a)*8.6, y:m.y + Math.sin(m.a)*5 + Math.cos(m.a)*8.6, h:m.h, a:m.a, s:.66});
}
function over(s, g, t, at, tag, edge){
  if(s.k !== 'dino') return; if(s.beast){ var a = D.start, q = at(a[0], a[1], 66); if(q && q.x > 30 && q.x < VW - 30 && q.y > 60 && q.y < VH - 30){ tag(g, {x:q.x, y:q.y + Math.sin(t*5)*4}, '👣 Step on the time machine!', 'rgba(20,110,150,.9)'); } else edge(g, a[0] - s.me.x, a[1] - s.me.y, '⏰'); tag(g, at(s.kid.x, s.kid.y, 36), Math.floor(t/3) % 2 ? 'Rawr?' : K[s.beast].ic + ' = me?!'); }
}
function icons(I){ I['rmp:apebody'] = ['🦍', 100]; I['era:trike0'] = ['🦏', 78]; I['era:duck0'] = ['🦕', 90]; I['era:long0'] = ['🦕', 130]; I['rmp:staff'] = ['🔮', 26]; I['rmp:banana'] = ['🍌', 26]; I['rmp:thicket'] = ['🌿', 60]; }
window.Beast = {K:K, enter:enter, icons:icons, ORDER:ORDER, body:body, grip:grip, mesh:mesh, voice:voice, owns:owns, has:has, pic:pic, choose:choose, tick:tick, chips:chips, extra:extra, act:act, things:things, over:over, reset:function(){ pics = {}; }, _:{swap:swap, undo:undo, take:take, warp:warp, STAFF:STAFF, APE:APE}};
})();
