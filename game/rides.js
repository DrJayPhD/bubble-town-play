/* ============================================================
   RIDES.JS - the rides at the fair, and why they hold you

   SWINGS    chairs on chains. Faster means further out and higher
   DRUM      a spinning wall. Fast enough, and the floor can go down
   COASTER   pulled up backward, let go, and through the loop. The
             start must be high enough
   HORSES    an outside horse and an inside horse
   STRING    let go of the ball: it flies straight, not in a circle

   One idea in all of them: things want to go straight, and something
   must pull or push them to the middle to make a circle. Grown-ups
   say centripetal force. The big view (host) is in trip.js.
   G is the pull of the Earth, 1 unit is about 6 centimeters.
   Plain Safari 12 JavaScript.
   ============================================================ */
(function(){
"use strict";
if(window.Rides || !window.Trip || !window.Kit) return;
var LOW = !!window.LEGACY, TAU = Math.PI*2, G = 163, K = window.Kit, L_ = Lab._, el = K.el, rn = K.rn, mix = K.mix, live = K.live, hint = K.hint, stage = K.stage, txt = K.txt, rr = K.rr, emo = K.emo, easy = K.easy, quiz = L_.quiz, won = L_.won, WHO = L_.WHO;
var FC = ['#e8334a', '#ffd23f', '#4fa8ff', '#6ee6a0', '#ff8fb8', '#9d8cff'], ME = WHO.fair;
var SW = {x:4135, y:-2868, h:132, r:36, l:66, n:LOW ? 6 : 10, a:0, w:.7}, DR = {x:3800, y:-2850, r:46, a:0, w:0, f:0}, CA = {x:3790, y:-2660}, LP = {x:5062, y:-2650, r:62, x0:4690, x1:5444, top:232, b:12};
function $(x){ return document.getElementById(x); }
function f_(s, h, st, c, o){ var f = {skin:s, hair:h, style:st, shirt:c, kid:1, plain:1}; for(var k in o || {}) f[k] = o[k]; return f; }
var KID = [f_('#c68a5e', '#1a1a22', 'curly', '#ff8f4d'), f_('#f3cfae', '#b5523b', 'spiky', '#4fa8ff', {boy:1}), f_('#8a5a3a', '#17131a', 'bun', '#6ee6a0'), f_('#f7dcc6', '#d9a45a', 'long', '#c77dff'), f_('#e0ac7e', '#3a2418', 'short', '#ffd23f', {boy:1}), f_('#f0cfb4', '#8a4fb0', 'bob', '#ff5f8f'), f_('#5e3b26', '#17131a', 'short', '#e8334a', {boy:1}), f_('#e9c39e', '#e0602f', 'long', '#2f9a88')];
function me(){ return Life.me(); }

/* ============================ THE LAND ============================ */
Metro.LAWN.push([4630, -2928, 860, 560, '#cfe3a8', 1], [4640, -2760, 800, 34, '#d9c9a4', 1], [4700, -2676, 740, 52, '#d9c9a4', 1]);
Metro.POST.push([SW.x, SW.y, 14], [DR.x, DR.y, 50], [4700, -2650, 12], [5432, -2650, 12], [LP.x, LP.y, 30]);
/* the track: a hill, a loop, a hill. Every point knows how far along it is (s) and how steep (p) */
var TK = (function(){
  var L = [], i, n, u, x, h, a, S0 = 0; function add(x, h, y){ L.push({x:x, h:h, y:y}); } var A0 = LP.x - 116, A1 = LP.x + 116, dy = 13;
  for(i=0; i<=26; i++){ u = i/26; add(LP.x0 + (A0 - LP.x0)*u, LP.b + LP.top*(.5 + .5*Math.cos(Math.PI*u)), LP.y - dy); } for(i=1; i<8; i++) add(lerp(A0, LP.x, i/8), LP.b, LP.y - dy);
  n = 44; for(i=0; i<=n; i++){ a = i/n*TAU; add(LP.x + Math.sin(a)*LP.r, LP.b + LP.r*(1 - Math.cos(a)), LP.y + lerp(-dy, dy, i/n)); } for(i=1; i<=8; i++) add(lerp(LP.x, A1, i/8), LP.b, LP.y + dy); for(i=1; i<=26; i++){ u = i/26; add(A1 + (LP.x1 - A1)*u, LP.b + LP.top*(.5 - .5*Math.cos(Math.PI*u)), LP.y + dy); }
  L.forEach(function(q, i){ var b = L[Math.min(L.length - 1, i + 1)], c = L[Math.max(0, i - 1)]; if(i) S0 += Math.hypot(q.x - c.x, q.h - c.h, q.y - c.y); q.s = S0; a = Math.atan2(b.h - c.h, b.x - c.x); if(i) a = L[i - 1].p + wrapA(a - L[i - 1].p); q.p = a; }); L.len = S0; L.mid = L.filter(function(q){ return q.x >= A0 + 6; })[0].s; L.up = L[26 + 7 + 23].s; return L;
})();
function at(s){ var a = 0, b = TK.length - 1, m, p, q, u; s = clamp(s, 0, TK.len); while(b - a > 1){ m = (a + b) >> 1; if(TK[m].s <= s) a = m; else b = m; } p = TK[a]; q = TK[b]; u = clamp((s - p.s)/((q.s - p.s) || 1), 0, 1); return {x:lerp(p.x, q.x, u), h:lerp(p.h, q.h, u), y:lerp(p.y, q.y, u), p:lerp(p.p, q.p, u)}; }
/* rolling down and up: the steeper, the more it pulls */
function roll(o, dt){ var n = Math.ceil(dt/.008), i; for(i=0; i<n; i++){ var p = at(o.s).p; o.v += (-G*Math.sin(p) - o.v*(o.drag || .012))*dt/n; o.s += o.v*dt/n; if(o.s < 4){ o.s = 4; o.v = Math.abs(o.v)*.3; } if(o.s > TK.len - 4){ o.s = TK.len - 4; o.v = -Math.abs(o.v)*.3; } } }
var idle = {s:TK.mid, v:0, st:'up', t:0};
function idling(dt){ var o = idle; o.t += dt; if(o.st === 'up'){ o.s = Math.max(30, o.s - 60*dt); o.v = 0; if(o.s <= 30){ o.st = 'go'; o.t = 0; } } else if(o.st === 'go'){ o.drag = .02; roll(o, dt); if(o.t > 9 && Math.abs(o.s - TK.mid) < 60){ o.st = 'stop'; o.t = 0; } } else { o.v *= Math.max(0, 1 - dt*2); o.s += (TK.mid - o.s)*Math.min(1, dt*1.2); if(o.t > 7){ o.st = 'up'; o.t = 0; } } }
function sign(M, t, x, y, c){ M.cone(x - 30, 0, 40, y, 2, 2, '#c9853a', 6); M.cone(x + 30, 0, 40, y, 2, 2, '#c9853a', 6); M.box(x - 44, x + 44, 28, 48, y - 2, y + 2, c); M.text(t, x, 38, y + 2, -Math.PI/2, 11, '#ffffff', .4); M.text(t, x, 38, y - 2, Math.PI/2, 11, '#ffffff', .4); }
function world(put){
  put(SW.x, SW.y, function(M){ M.cone(SW.x, 0, 8, SW.y, 34, 30, '#c9853a', 16); M.cone(SW.x, 8, SW.h, SW.y, 9, 6, '#ffffff', 12); for(var i=0; i<5; i++) M.cone(SW.x, 18 + i*24, 28 + i*24, SW.y, 9.2 - i*.55, 8.9 - i*.55, FC[i], 12, 0); sign(M, 'SWINGS', SW.x + 4, SW.y - 84, '#4fa8ff'); });
  put(DR.x, DR.y, function(M){ M.cone(DR.x, 0, 7, DR.y, 60, 60, '#8a939b', 22); sign(M, 'SPINNER', DR.x + 96, DR.y - 44, '#9d8cff'); });
  put(LP.x, LP.y, function(M){ var i, q, n; function rail(a, b){ [-7, 7].forEach(function(z){ M.stick([a.x, a.h, a.y + z], [b.x, b.h, b.y + z], 1.5, '#e8334a'); }); } for(i=0; i<TK.length - 1; i++){ rail(TK[i], TK[i + 1]); if(i % 2 === 0) M.stick([TK[i].x + Math.sin(TK[i].p)*3, TK[i].h - Math.cos(TK[i].p)*3, TK[i].y - 7], [TK[i].x + Math.sin(TK[i].p)*3, TK[i].h - Math.cos(TK[i].p)*3, TK[i].y + 7], 1, '#ffffff'); }
    for(i=0; i<TK.length; i += 4){ q = TK[i]; if(Math.abs(q.x - LP.x) < 110) continue; if(q.h > 20) [-11, 11].forEach(function(z){ M.stick([q.x, 0, q.y + z*1.7], [q.x, q.h - 3, q.y + z*.6], 2, '#f4f6f8'); }); if(q.h > 70) M.stick([q.x, q.h*.5, q.y - 15], [q.x, q.h*.5, q.y + 15], 1.4, '#f4f6f8'); }
    [-1, 1].forEach(function(s){ M.stick([LP.x + s*78, 0, LP.y - s*0 + 32], [LP.x + s*LP.r*.98, LP.b + LP.r, LP.y + 11], 2.4, '#f4f6f8'); M.stick([LP.x + s*78, 0, LP.y - 32], [LP.x + s*LP.r*.98, LP.b + LP.r, LP.y - 11], 2.4, '#f4f6f8'); }); M.box(LP.x - 176, LP.x - 96, 0, 1.4, LP.y - 52, LP.y - 26, '#c9853a'); M.box(LP.x - 176, LP.x - 96, 48, 51, LP.y - 54, LP.y - 20, '#ffd23f'); [-172, -100].forEach(function(x){ M.cone(LP.x + x, 0, 48, LP.y - 48, 1.6, 1.6, '#ffffff', 6); }); sign(M, 'LOOP', LP.x - 210, LP.y - 70, '#e8334a'); });
  put(4500, -2600, function(M){ sign(M, 'LET GO', 4500, -2612, '#2f9a55'); }); put(3740, -2550, function(M){ sign(M, 'RINGS', 3740, -2548, '#d9302f'); });
}
/* what moves. rails() draws it: a turn, p up and down, r to the side */
var last = null, PPL = [];
function chair(i, w, a){ var th = 0, k, b = a + i/SW.n*TAU, R; for(k=0; k<8; k++) th = Math.atan(w*w*(SW.r + SW.l*Math.sin(th))/G); R = SW.r + SW.l*Math.sin(th); return {b:b, th:th, R:R, x:SW.x + Math.cos(b)*R, y:SW.y + Math.sin(b)*R, h:SW.h - 6 - SW.l*Math.cos(th), ax:SW.x + Math.cos(b)*SW.r, ay:SW.y + Math.sin(b)*SW.r}; }
function parts(t){
  var L = [], i, q, d = last === null ? 0 : clamp(t - last, 0, .1), X = Trip.X(), on = X && X.ride; last = t; PPL = [];
  if(on !== 'swing'){ SW.w = .95 + .55*Math.sin(t*.12); SW.a = (SW.a + SW.w*d) % TAU; } if(on !== 'drum'){ DR.w = 1.5 + 1.4*Math.sin(t*.2); DR.f = clamp((DR.w - 2.2)*2, 0, 1); DR.a = (DR.a + DR.w*d) % TAU; } if(on !== 'loop') idling(d);
  L.push({k:'mt:trrtop', x:SW.x, y:SW.y, h:SW.h - 6, a:SW.a, p:0, c:['#ffffff']}); for(i=0; i<SW.n; i++){ q = chair(i, SW.w, SW.a); L.push({k:'mt:trrseat', x:q.ax, y:q.ay, h:SW.h - 6, a:q.b, p:q.th, c:[FC[i % 6]]}); }
  L.push({k:'mt:trrdrum', x:DR.x, y:DR.y, h:0, a:DR.a, p:0, c:['#ffffff']}, {k:'mt:trrfloor', x:DR.x, y:DR.y, h:32 - DR.f*24, a:DR.a, p:0, c:['#ffd23f']});
  var o = on === 'loop' ? X : idle; [30, 0, -30].forEach(function(z, n){ q = at(o.s + z); L.push({k:'mt:trrcar', x:q.x, y:q.y, h:q.h, a:0, p:q.p, c:[FC[n]]}); }); return L;
}
function mesh(M, k){
  var i, a, b; if(k === 'mt:trrtop'){ M.cone(0, 0, 8, 0, 42, 42, '#ff5ab0', 20); for(i=0; i<16; i++){ a = i/16*TAU; b = (i + 1)/16*TAU; M.tri([Math.cos(a)*46, 8, Math.sin(a)*46], [Math.cos(b)*46, 8, Math.sin(b)*46], [0, 32, 0], [Math.cos(a)*.5, .85, Math.sin(a)*.5], M.col(i % 2 ? '#ffffff' : '#4fa8ff')); } M.em = 3; for(i=0; i<16; i++){ a = i/16*TAU; M.ball(Math.cos(a)*43, 4, Math.sin(a)*43, 2.2, FC[i % 6], 6, 4); } M.em = 0; M.ball(0, 34, 0, 5, '#ffd23f'); }
  else if(k === 'mt:trrseat'){ var l = SW.l; [-5, 5].forEach(function(z){ M.stick([0, 0, z*.5], [0, -l + 8, z], .45, '#dfe5ea'); M.stick([0, -l + 8, z], [-4, -l, z], .5, '#dfe5ea'); M.stick([0, -l + 8, z], [4, -l, z], .5, '#dfe5ea'); }); M.rbox(-5, 5, -l - 1.6, -l, -6, 6, .7, {s:0}); M.rbox(-5, 5, -l, -l + 9, -6.6, -5.4, .5, {s:0}); }
  else if(k === 'mt:trrdrum'){ for(i=0; i<24; i++){ a = i/24*TAU; b = (i + 1)/24*TAU; var c = M.col(i % 2 ? '#ffffff' : FC[(i/2) % 6 | 0]), R = DR.r, p = [Math.cos(a), Math.sin(a)], q = [Math.cos(b), Math.sin(b)]; M.quad([p[0]*R, 7, p[1]*R], [q[0]*R, 7, q[1]*R], [q[0]*R, 62, q[1]*R], [p[0]*R, 62, p[1]*R], [-p[0], 0, -p[1]], c); M.quad([p[0]*(R + 3), 7, p[1]*(R + 3)], [q[0]*(R + 3), 7, q[1]*(R + 3)], [q[0]*(R + 3), 62, q[1]*(R + 3)], [p[0]*(R + 3), 62, p[1]*(R + 3)], [p[0], 0, p[1]], c); M.quad([p[0]*R, 62, p[1]*R], [q[0]*R, 62, q[1]*R], [q[0]*(R + 3), 62, q[1]*(R + 3)], [p[0]*(R + 3), 62, p[1]*(R + 3)], [0, 1, 0], M.col('#ffd23f')); } }
  else if(k === 'mt:trrfloor'){ M.cone(0, -2, 0, 0, DR.r - .5, DR.r - .5, {s:0}, 24); M.cone(0, 0, .3, 0, 14, 14, '#e8334a', 20); }
  else if(k === 'mt:trrcar'){ M.rbox(-13, 13, 1, 9, -9, 9, 2.5, {s:0}); M.rbox(-13, -10, 8, 17, -8.6, 8.6, 1.2, {s:0}); M.rbox(9, 14, 6, 13, -8, 8, 2, {s:0}); M.box(5, 6, 13, 14.4, -7.6, 7.6, '#e8ecef'); [-8, 8].forEach(function(x){ [-7, 7].forEach(function(z){ M.wheel(x, 1, z, 2.2, 1, '#23272d'); }); }); }
  else if(k === 'mt:trrbal'){ M.ball(0, 0, 0, 7, {s:0}, 12, 8, 0, 1, 8.4, 7); M.stick([0, -8, 0], [0, -24, 0], .3, '#ffffff'); }
}

/* ============================ THE LITTLE PICTURE ============================
   the circle from above (or from the side): the green arrow is the pull to the middle, the dots show where she would fly without it */
function circ(g, o){
  var R = Math.min(VW, VH) < 560 ? 36 : 48, x = o.x || VW - R - 26, y = o.y || 78 + R + 12, a = o.a, n = clamp(o.pull, .12, 1), c = Math.cos(a), s = Math.sin(a), px = x + c*R*.74, py = y + s*R*.74, d = o.dir || 1, i;
  g.save(); g.fillStyle = 'rgba(3,24,43,.72)'; roundRect(g, x - R - 14, y - R - 12, R*2 + 28, R*2 + 46, 18); g.fill(); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, R*.74, 0, TAU); g.stroke(); g.fillStyle = '#ffd479'; for(i=1; i<5; i++){ g.beginPath(); g.arc(px - s*d*i*9, py + c*d*i*9, 2.6, 0, TAU); g.fill(); }
  var l = R*.68*n, ex = px - c*l, ey = py - s*l; g.strokeStyle = '#6ee6a0'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(px, py); g.lineTo(ex, ey); g.stroke(); g.fillStyle = '#6ee6a0'; g.beginPath(); g.moveTo(ex - c*9, ey - s*9); g.lineTo(ex - s*8, ey + c*8); g.lineTo(ex + s*8, ey - c*8); g.fill(); g.fillStyle = '#ff5f8f'; g.beginPath(); g.arc(px, py, 8, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); g.font = '700 13px Nunito, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#6ee6a0'; g.fillText(o.n || 'pull to the middle', x, y + R + 20); g.restore();
}
/* a gauge with a green part */
function gauge(g, v, a, b, n){ var w = Math.min(300, VW*.44), x = VW/2 - w/2, y = VH - (VH < 480 ? 44 : 74); g.save(); g.fillStyle = 'rgba(3,24,43,.72)'; roundRect(g, x - 14, y - 24, w + 28, 54, 16); g.fill(); g.fillStyle = 'rgba(255,255,255,.18)'; roundRect(g, x, y, w, 14, 7); g.fill(); g.fillStyle = '#4fd06a'; roundRect(g, x + w*a, y, w*(b - a), 14, 7); g.fill(); g.fillStyle = '#ffffff'; roundRect(g, x + w*clamp(v, 0, 1) - 4, y - 5, 8, 24, 4); g.fill(); g.font = '700 14px Nunito, sans-serif'; g.textAlign = 'center'; g.fillText(n, VW/2, y - 8); g.restore(); }
function plain(g, ic){ var L = g.createLinearGradient(0, 0, 0, VH); L.addColorStop(0, '#58aee8'); L.addColorStop(1, '#d3ecf8'); g.fillStyle = L; g.fillRect(0, 0, VW, VH); g.fillStyle = '#7cc45c'; g.fillRect(0, VH*.6, VW, VH); g.font = '120px serif'; g.textAlign = 'center'; g.fillText(ic, VW/2, VH*.45); }
function fly(g, t, cam, ppl, pt, ic){ var ok = window.Town3D && Town3D.fly(t, {cam:cam, cars:[], papi:[], gates:[], planes:[], people:ppl, parts:pt}); if(!ok) plain(g, ic); return ok; }
function score(g, s){ g.save(); g.font = '700 20px Comfortaa, sans-serif'; g.textAlign = 'left'; var w = g.measureText(s).width + 30; g.fillStyle = 'rgba(3,24,43,.72)'; roundRect(g, 14, 78, w, 38, 14); g.fill(); g.fillStyle = '#ffd479'; g.fillText(s, 29, 104); g.restore(); }
function look(o, dt){ var v = stickVec(); if(Math.hypot(v.x, v.y) > .15){ o.yaw = clamp((o.yaw || 0) + v.x*1.6*dt, -2.6, 2.6); o.pit = clamp((o.pit || 0) - v.y*.8*dt, -.7, .6); } }

/* ============================ FLYING SWINGS ============================ */
function swings(){
  var o = {ride:'swing', a:'FASTER', b:'SLOWER', to:.6, got:0, L:[], lv:-1, hold:0, need:easy() ? 5 : 8, exit:'👋 Get off'};
  /* where the balloons hang: always where the chair flies at one speed */
  function balloons(){ o.lv = (o.lv + 1) % 8; o.want = [.85, 1.25, 1.6, 1.05, 1.45, 1.75, 1.15, 1.55][o.lv]; o.hold = 0; o.L = []; for(var i=0; i<5; i++){ var q = chair(0, o.want, i/5*TAU + SW.a + 1.6); o.L.push({x:q.x, y:q.y, h:q.h + 15, b:q.b, c:FC[(i + o.lv) % 6]}); } }
  o.begin = function(){ SW.w = .3; balloons(); Trip.say('Hold on! Tap FASTER, and watch the chairs fly out. Pop the balloons!', ME); };
  o.A = function(){ o.to = Math.min(1.9, o.to + .1); Audio_.blip(520 + o.to*200); }; o.B = function(){ o.to = Math.max(.35, o.to - .1); Audio_.blip(420); };
  o.tick = function(dt){ look(o, dt); SW.w += (o.to - SW.w)*Math.min(1, dt*1.1); SW.a += SW.w*dt; var q = chair(0, SW.w, SW.a), n = o.L.length; o.L = o.L.filter(function(b){ return Math.hypot(b.x - q.x, b.y - q.y, b.h - q.h - 12) > (easy() ? 25 : 18); });
    if(o.L.length < n){ o.got++; Audio_.pop(); Audio_.tone(620 + o.got*60, .2, 'triangle', .1); if(o.got >= o.need) return end(); if(o.got % 3 === 0) Trip.say(['Do you feel it? The chair wants to fly straight away. The chain pulls you back to the middle.', 'Faster means a stronger pull. Look at the green arrow!'][(o.got/3 - 1) % 2], ME); balloons(); }
    o.hold += dt; if(o.hold > 7 && !(o.sayT > 0)){ o.hold = 0; Trip.say(SW.w < o.want ? 'The balloons are higher. Go faster!' : 'The balloons are lower. Go slower!', ME); }
    if((o.n = (o.n || 0) - dt) < 0){ o.n = .42; Audio_.behind(function(){ Audio_.tone([523, 659, 784, 1047, 784, 659][o.k = ((o.k || 0) + 1) % 6], .26, 'triangle', .03); }); } };
  function end(){ Trip.leave(function(){ quiz('fair', [{t:'Think!', say:'What pulls the chair to the middle, so that it goes around?', c:[['⛓️', 'The chain'], ['🌬️', 'The wind'], ['🎈', 'The balloons']], h:'It holds the chair at the top.', yes:'Yes! That pull is called centripetal force.'}, {t:'Think!', say:'We go faster. What happens to the chairs?', c:[['↗️', 'They fly further out'], ['⬇️', 'They hang down'], ['🛑', 'They stop']], h:'Think of the high balloons.'}], function(){ won('fair', 10, 6, ['swings', '🎠', 'I flew on the swings at the fair'], 'Centripetal means: to the middle. The chain pulled you to the middle the whole time.', swings); }); }); }
  o.draw = function(g, t){ var q = chair(0, SW.w, SW.a), f = q.b + Math.PI/2, ppl = [], i, z, bx = -Math.cos(f)*46 + Math.cos(q.b)*8, by = -Math.sin(f)*46 + Math.sin(q.b)*8; for(i=0; i<SW.n; i++){ z = chair(i, SW.w, SW.a); ppl.push({x:z.x + Math.cos(z.b)*Math.sin(z.th)*7, y:z.y + Math.sin(z.b)*Math.sin(z.th)*7, h:z.h - 7*Math.cos(z.th), a:z.b + Math.PI/2, tilt:.001, roll:z.th, sit:1, f:i ? KID[i % 8] : me(), me:!i, sz:.86, wave:i % 3 === 1, ph:t}); }
    fly(g, t, {x:q.x + bx, y:q.y + by, h:q.h + 26, a:f - .12 + (o.yaw || 0), p:-.16 + (o.pit || 0), r:q.th*.35, tan:VH > VW ? .8 : .6}, ppl, o.L.map(function(b){ return {k:'mt:trrbal', x:b.x, y:b.y, h:b.h + Math.sin(t*2 + b.b)*1.5, a:0, p:0, c:[b.c]}; }), '🎠');
    score(g, '🎈 ' + o.got + ' of ' + o.need); circ(g, {a:q.b, pull:SW.w*SW.w/3.4}); gauge(g, SW.w/2, o.want/2 - .06, o.want/2 + .06, 'speed'); };
  Trip.host(o);
}

/* ============================ THE SPINNER ============================ */
function drum(){
  var o = {ride:'drum', a:'SPIN', b:'', to:0, slip:0, st:0, hold:0, ok:0, exit:'👋 Get off'}, need = Math.sqrt(G/(.52*DR.r)), of = easy() ? 9 : 14;
  o.begin = function(){ DR.w = 0; DR.f = 0; Trip.say('Stand with your back to the wall. Tap SPIN until the needle is in the green part!', ME); };
  o.A = function(){ if(o.out) return; o.to = Math.min(4.1, o.to + (easy() ? .42 : .3)); Audio_.blip(300 + o.to*120); };
  o.B = function(){ if(o.st !== 1) return; o.st = 2; Trip.pads('SPIN', ''); Audio_.sweep(500, 160, 1, 'triangle', .1); Trip.say('The floor is gone, and you do not fall! The wall pushes you to the middle, and you stick to it.', ME); };
  o.tick = function(dt){ look(o, dt); o.to = Math.max(0, o.to - dt*(o.st === 2 ? easy() ? .16 : .3 : .05)); if(o.out) o.to = Math.max(0, o.to - dt*1.2); DR.w += (o.to - DR.w)*Math.min(1, dt*1.3); DR.a += DR.w*dt; var good = DR.w > need;
    if(o.st === 0 && good){ o.st = 1; Trip.pads('SPIN', 'FLOOR'); Trip.say('Fast enough! Now tap FLOOR. I dare you!', ME); Audio_.sparkle(); } if(o.st === 1 && !good && DR.w < need - .2){ o.st = 0; Trip.pads('SPIN', ''); }
    if(o.st === 2){ DR.f = Math.min(1, DR.f + dt*.7); if(good){ o.hold += dt; o.slip = Math.max(0, o.slip - dt*3); } else { o.slip = Math.min(22, o.slip + dt*9); if(!o.told){ o.told = 1; Trip.say('Whoa, you are sliding down! Too slow. Tap SPIN!', ME); } } if(good && o.slip <= 0) o.told = 0; if(o.hold > of && !o.out){ o.out = 1; o.st = 3; Audio_.great(); Trip.say('Bravo! The floor comes back, and we slow down.', ME); } }
    if(o.out){ DR.f = Math.max(0, DR.f - dt*.7); o.slip = Math.max(0, o.slip - dt*8); if(DR.w < .5) end(); } if(Math.random() < dt*DR.w*1.5) Audio_.behind(function(){ Audio_.noise(.12, 500 + DR.w*200, 1, .03, 'bandpass'); }); };
  function end(){ Trip.leave(function(){ quiz('fair', [{t:'Think!', say:'The floor was gone. Why did you not fall down?', c:[['🧱', 'The wall pushed me, and I stuck to it'], ['🧲', 'There was a magnet'], ['🪶', 'I was very light']], h:'What was behind your back?', yes:'Yes! The wall pushed you to the middle. The harder it pushes, the better you stick.'}], function(){ won('fair', 9, 5, ['drum', '🌀', 'I stuck to the wall of the spinner'], 'A washing machine does the same trick. The clothes stick to the wall, and the water flies out of the little holes!', drum); }); }); }
  o.draw = function(g, t){ var ppl = [], i, n = LOW ? 6 : 8, b, r = DR.r - 4, h; for(i=0; i<n; i++){ b = DR.a + i/n*TAU; h = 32 - o.slip*(i ? .8 : 1); ppl.push({x:DR.x + Math.cos(b)*r, y:DR.y + Math.sin(b)*r, h:h, a:b + Math.PI, tilt:DR.w > need ? .0011 : 0.001, roll:0, f:i ? KID[i % 8] : me(), me:!i, sz:.95, wave:DR.w > need && i % 2, ph:t}); }
    b = DR.a + (o.yaw || 0)*.5; fly(g, t, {x:DR.x - Math.cos(b)*34, y:DR.y - Math.sin(b)*36, h:58, a:b, p:-.34 + (o.pit || 0)*.6, r:0, tan:VH > VW ? 1 : .72}, ppl, null, '🌀'); if(o.st === 2) score(g, '⏱️ ' + Math.max(0, Math.ceil(of - o.hold))); circ(g, {a:DR.a, pull:DR.w*DR.w/14, n:'push to the middle'}); gauge(g, DR.w/4.2, need/4.2, .98, 'speed'); };
  Trip.host(o);
}

/* ============================ THE LOOP ============================ */
var LAUGH = ['Wheee!', 'Woo-hoo!', 'Aaaah!'];
function coaster(){
  var o = {ride:'loop', a:'LET GO', b:'', s:TK.mid, v:0, st:'up', tries:0, best:0, exit:'👋 Get off'}, need = 0, i;
  o.begin = function(){ o.st = 'up'; o.s = TK.mid; o.v = 0; Trip.say('The chain pulls us up, backward. Tap LET GO when you think we are high enough to go all the way through the loop!', ME); };
  o.A = function(){ if(o.st !== 'up' || o.t < 1) return; if(at(o.s).h < 44){ Trip.say('A little higher first!', ME); return; } o.st = 'go'; o.tries++; o.h0 = at(o.s).h; o.top = 0; o.thru = 0; o.tt = 0; Trip.pads('', ''); Audio_.pop(); Audio_.sweep(300, 900, 1.2, 'triangle', .07); sayEn(LAUGH[rn(3)], ME); };
  o.tick = function(dt){ look(o, dt); var q; if(o.st === 'up'){ o.s = Math.max(8, o.s - 46*dt); if((o.ck = (o.ck || 0) - dt) < 0){ o.ck = .16; Audio_.tone(190, .03, 'square', .03); } if(o.s <= 8) o.A(); }
    else if(o.st === 'go'){ o.tt += dt; o.drag = .012; roll(o, dt); q = at(o.s); if(o.s > TK.up && !o.thru){ o.thru = 1; o.vt = Math.abs(o.v); Audio_.sparkle(); } if(Math.random() < dt*Math.abs(o.v)/14) Audio_.behind(function(){ Audio_.noise(.1, 700 + Math.abs(o.v)*3, .8, .05, 'bandpass'); });
      if(o.thru && o.s > TK.mid + 420 && o.v < 5 && !o.back){ o.back = 1; Trip.say('Upside down, and you did not fall! You were so fast that the track had to push you to the middle. Now backward!', ME); } if(!o.thru && o.v < 0 && !o.fell){ o.fell = 1; Trip.say('Oh! Not high enough. We roll back. Try again, and go higher!', ME); } if(o.tt > (o.thru ? 11 : 6) && Math.abs(q.h - LP.b) < 26 || o.tt > 22){ o.st = 'stop'; o.tt = 0; } }
    else { o.v *= Math.max(0, 1 - dt*2.2); o.s += o.v*dt + (TK.mid - o.s)*Math.min(1, dt*(1.1 + o.tt)); if(o.tt < 9) o.tt += dt; if(Math.abs(o.s - TK.mid) < 4){ if(o.thru) return end(); o.st = 'up'; o.t = 0; o.fell = 0; Trip.pads('LET GO', ''); Trip.say('Once more. The top of the loop is ' + Math.round((LP.b + LP.r*2)/10) + ' high. Start higher than that!', ME); } } };
  function end(){ var H = Math.round(o.h0/10), T = Math.round((LP.b + LP.r*2)/10); Trip.leave(function(){ quiz('fair', [{t:'Think!', say:'The top of the loop is ' + T + ' meters high. Where must the train start?', c:[['⛰️', 'Higher than the loop'], ['🟰', 'Just in the middle'], ['🕳️', 'Lower than the loop']], h:'You started at ' + H + ', and it worked.', yes:'Yes! High up means a lot of energy. On the way down it turns into speed.'}, {t:'Think!', say:'Where was the train the fastest?', c:[['⬇️', 'At the bottom'], ['⬆️', 'On top of the hill'], ['🔄', 'On top of the loop']], h:'Going down makes you faster.'}], function(){ won('fair', 14, 8, ['loop', '🎢', 'I rode through the loop on the roller coaster'], 'You needed ' + o.tries + (o.tries === 1 ? ' try. ' : ' tries. ') + 'At the top the track pushed you down, to the middle of the circle. That is centripetal force again!', coaster); }); }); }
  o.draw = function(g, t){ var q = at(o.s - 6), ppl = [], ux = -Math.sin(q.p), uh = Math.cos(q.p), z, k; function sit(ds, f, zz, own){ var e = at(o.s + ds); ppl.push({x:e.x - Math.sin(e.p)*3, y:e.y + zz, h:e.h + Math.cos(e.p)*3, a:0, tilt:e.p || .001, roll:0, sit:1, f:f, me:own, sz:.78, wave:Math.abs(o.v) > 120, ph:t}); } sit(27, KID[1], -4); sit(27, KID[3], 4); sit(-33, KID[5], 0);
    if((o.yaw || 0) > 1.2 || (o.yaw || 0) < -1.2) sit(-3, me(), 0, 1); fly(g, t, {x:q.x + ux*25, y:q.y, h:q.h + uh*25, a:(o.yaw || 0)*.9, p:q.p - .06 + (o.pit || 0), r:0, tan:VH > VW ? .95 : .7}, ppl, null, '🎢');
    z = at(o.s); k = Math.abs(o.v); var inl = z.p > .25 && Math.abs(z.x - LP.x) < LP.r + 4 && o.s > TK.mid && o.s < TK.len - 340; if(inl || o.inl > 0) circ(g, {a:Math.PI/2 - z.p, dir:-1, pull:k*k/LP.r/700, n:'push to the middle'}); o.inl = inl ? 1 : 0;
    var H = VH*.42, y0 = VH*.72, x = 34, top = (LP.b + LP.r*2); function yy(h){ return y0 - h/245*H; } g.save(); g.fillStyle = 'rgba(3,24,43,.72)'; roundRect(g, 14, y0 - H - 22, 104, H + 44, 16); g.fill(); g.fillStyle = 'rgba(255,255,255,.2)'; roundRect(g, x - 6, y0 - H, 12, H, 6); g.fill(); g.fillStyle = '#ffd23f'; g.fillRect(x - 12, yy(top) - 2, 24, 4); g.font = '700 13px Nunito, sans-serif'; g.textAlign = 'left'; g.fillText('loop ' + Math.round(top/10), x + 18, yy(top) + 4); g.fillStyle = '#ff5f8f'; g.beginPath(); g.arc(x, yy(z.h), 9, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.fillText('you ' + Math.round(z.h/10), x + 18, Math.abs(yy(z.h) - yy(top)) < 16 ? yy(z.h) + (z.h > top ? -12 : 20) : yy(z.h) + 4); g.fillStyle = '#9fe8ff'; g.fillText(Math.round(k/10) + ' mph', x - 10, y0 + 16); g.restore(); };
  Trip.host(o);
}

/* ============================ THE HORSES ============================ */
function horses(){ placeShow('🎠 Carousel', 'Which horse?', ME, 'One horse is far outside, and one is close to the middle. Which one do you want to ride?', function(b){ plBtn(b, '🐎 The outside horse', function(){ trot(38, 1); }); plBtn(b, '🐴 The inside horse', function(){ trot(18, 0); }, 'ghost'); }); }
function trot(R, out){
  var o = {ride:'horse', a:'WAVE', b:'', go:0, w:0, wave:0, exit:'👋 Get off'}; o.begin = function(){ Trip.say(out ? 'Hold on to the pole! The outside horse has a long way to go.' : 'Hold on to the pole! The inside horse makes small circles.', ME); }; o.A = function(){ o.wave = 1.6; Audio_.sparkle(); };
  o.tick = function(dt){ look(o, dt); o.wave = Math.max(0, o.wave - dt); o.w += (.9 - o.w)*dt; o.go += o.w*dt; if((o.n = (o.n || 0) - dt) < 0){ o.n = .34; Audio_.behind(function(){ Audio_.tone([523, 523, 784, 659, 523, 659, 784, 1047, 880, 784, 659, 587][o.k = ((o.k || 0) + 1) % 12], .3, 'triangle', .04); }); } if(o.go > TAU*2.2) Trip.leave(function(){ quiz('fair', [{t:'Think!', say:'Both horses go around once in the same time. Which horse is faster?', c:[['🐎', 'The outside horse'], ['🐴', 'The inside horse'], ['🟰', 'Both the same']], h:'Which one has the longer way?', yes:'Yes! It has a longer way in the same time, so it must go faster.'}], function(){ won('fair', 8, 3, ['horse', '🎠', 'I rode a carousel horse'], 'Now try the other horse, and look how fast the trees go by.', horses); }); }); };
  o.draw = function(g, t){ var a = o.go, x = CA.x + Math.cos(a)*R, y = CA.y + Math.sin(a)*R, f = a + Math.PI/2, h = 15 + Math.sin(t*2.4)*3, e = 34; fly(g, t, {x:x - Math.cos(f)*e + Math.cos(a)*(out ? 9 : 0), y:y - Math.sin(f)*e + Math.sin(a)*(out ? 9 : 0), h:h + 28, a:f + (o.yaw || 0), p:-.2 + (o.pit || 0), r:.04, tan:VH > VW ? .85 : .62}, [{x:x, y:y, h:h, a:f, tilt:.001, roll:0, sit:1, f:me(), me:1, sz:.85, wave:o.wave > 0, ph:t}], [{k:'mt:trrpony', x:x, y:y, h:h - 6, a:f, p:0, c:['#ffffff']}], '🎠'); circ(g, {a:a, pull:out ? .75 : .4}); score(g, '🐎 ' + Math.round(R*o.w/3.4) + ' mph'); };
  Trip.host(o);
}
var mesh0 = mesh; mesh = function(M, k){ if(k === 'mt:trrpony'){ var c = '#fff3e0'; M.ball(0, 6, 0, 6, c, 12, 8, 0, 1, 5.4, 4.4); M.ball(-6, 6.4, 0, 4.6, c, 10, 7); M.ball(7, 6.6, 0, 4.6, c, 10, 7); M.stick([8, 8, 0], [13, 17, 0], 2.7, c); M.stick([13, 17, 0], [19, 14, 0], 2.2, c); M.stick([8, 11, 0], [12, 19, 0], 1.3, '#ff5ab0'); M.stick([-10, 7, 0], [-14, -2, 0], 1.5, '#ff5ab0'); [[7, 3], [7, -3], [-7, 3], [-7, -3]].forEach(function(q){ M.stick([q[0], 4, q[1]*.8], [q[0] + 5, -6, q[1]*.8], 1.3, c); }); M.box(-4, 3, 10, 12, -4, 4, '#4fa8ff'); M.cone(4, -6, 44, 0, .7, .7, '#ffd23f', 6); } else mesh0(M, k); };

/* ============================ LET GO OF THE STRING ============================ */
function string_(){
  var a = 0, w = easy() ? 1.7 : 2.7, fly_ = null, got = 0, n = 0, of = 4, T, h, miss = 0; function goal(){ T = {a:rn(8)*TAU/8 + .3}; T.x = 280 + Math.cos(T.a)*212; T.y = 160 + Math.sin(T.a)*122; } goal();
  placeShow('🪀 Let go!', 'The ball on a string', ME, 'The string pulls the ball to the middle, so it goes around. Tap to let go! Where will it fly? Hit the bell ' + of + ' times.', function(b){
    stage(b, 560, 320, {down:function(){ if(fly_ || got >= of) return; n++; fly_ = {x:280 + Math.cos(a)*64, y:160 + Math.sin(a)*64, vx:-Math.sin(a)*330, vy:Math.cos(a)*330, t:0, p:[]}; Audio_.sweep(400, 900, .3, 'sine', .08); }, draw:function(g, t, dt){ rr(g, 0, 0, 560, 320, 0, '#cfe3a8'); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 3; g.beginPath(); g.arc(280, 160, 64, 0, 7); g.stroke();
      if(!fly_) a = (a + w*dt) % TAU; var x = 280 + Math.cos(a)*64, y = 160 + Math.sin(a)*64, i; if(!fly_ && (easy() || miss > 1)){ g.fillStyle = 'rgba(217,48,47,.6)'; for(i=1; i<9; i++){ g.beginPath(); g.arc(x - Math.sin(a)*i*20, y + Math.cos(a)*i*20, 4, 0, 7); g.fill(); } } emo(g, '🔔', T.x, T.y + Math.sin(t*4)*2, 46);
      if(fly_){ fly_.t += dt; fly_.x += fly_.vx*dt; fly_.y += fly_.vy*dt; fly_.p.push([fly_.x, fly_.y]); g.strokeStyle = '#d9302f'; g.setLineDash([8, 8]); g.beginPath(); fly_.p.forEach(function(q, k){ g[k ? 'lineTo' : 'moveTo'](q[0], q[1]); }); g.stroke(); g.setLineDash([]); g.fillStyle = '#4fa8ff'; g.beginPath(); g.arc(fly_.x, fly_.y, 13, 0, 7); g.fill(); if(!fly_.hit && Math.hypot(fly_.x - T.x, fly_.y - T.y) < (easy() ? 42 : 32)){ fly_.hit = 1; got++; miss = 0; Audio_.tone(1200, .6, 'triangle', .2); h.textContent = '🔔 Ding! ' + got + ' of ' + of + '. It flew straight!'; } if(fly_.t > 1.1){ if(!fly_.hit){ miss++; h.textContent = '💡 The ball flies straight on, not in a curve. Let go a little earlier.'; Audio_.nope(); } if(fly_.hit) goal(); fly_ = null; if(got >= of) setTimeout(function(){ if(live(b, h)) won('fair', 9, 4, ['string', '🪀', 'I learned what happens when you let go'], 'No string, no circle! The moon does this too. The Earth pulls the moon, and so it goes around us and does not fly away.', string_); }, 500); } }
      else { g.strokeStyle = '#7a5230'; g.lineWidth = 4; g.beginPath(); g.moveTo(280, 160); g.lineTo(x, y); g.stroke(); g.strokeStyle = '#2f9a55'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); g.lineTo(280 + Math.cos(a)*30, 160 + Math.sin(a)*30); g.stroke(); g.fillStyle = '#4fa8ff'; g.beginPath(); g.arc(x, y, 13, 0, 7); g.fill(); } emo(g, '✊', 280, 160, 36); }}); h = hint(b, '👇 Tap to let go'); });
}

/* ============================ WALKING AROUND ============================ */
var T_ = Trip._, SPOT = [['wheel', 4270, -2680, '🎡 Ride the big wheel', T_.ride], ['swing', SW.x, SW.y + 74, '🎠 Ride the swings', swings], ['drum', DR.x + 74, DR.y, '🌀 Go in the spinner', drum], ['loop', LP.x - 136, LP.y - 66, '🎢 Ride the loop', coaster], ['horse', CA.x, CA.y + 74, '🐎 Ride a carousel horse', horses], ['toss', 3740, -2540, '🎯 Ring toss', T_.toss], ['candy', 3900, -2524, '🍭 Cotton candy', T_.candy], ['tick', 4060, -2540, '🎟️ Sell tickets', T_.tickets], ['string', 4500, -2604, '🪀 Let go of the ball', string_]];
function near(D){ var b = null, bd = 78; if(D.x < 3600 || D.x > 5560 || D.y < -3000 || D.y > -2300 || D.h > 40) return null; SPOT.forEach(function(q){ var d = Math.hypot(q[1] - D.x, q[2] - D.y); if(d < bd){ bd = d; b = q; } }); return b; }
function chips(want, D){ var q = D.veh || Math.abs(D.v) > 60 ? null : near(D); if(q) want.unshift(['ride:' + q[0], q[3]]); }
function act(id){ if(String(id).indexOf('ride:') !== 0) return false; var q = SPOT.filter(function(s){ return 'ride:' + s[0] === id; })[0]; if(q){ dv2.v = 0; q[4](); } return true; }
/* visitors. They stand in line, look up and wave */
var V = [[4090, -2776, -1.2], [4104, -2768, -1.2], [4118, -2762, -1.3], [3886, -2826, 3], [3898, -2812, 3], [4214, -2668, -.6], [4230, -2660, -.8], [4880, -2708, .8], [4896, -2714, .8], [3846, -2590, 4], [3860, -2582, 4], [4468, -2596, 0], [3700, -2590, 1.2]];
function people(P, D, t){ if(Math.hypot(D.x - 4400, D.y + 2650) > 1300) return; V.forEach(function(q, i){ if(LOW && i % 2) return; var d = Math.hypot(q[0] - D.x, q[1] - D.y) < 90; P.push({x:q[0], y:q[1], h:d ? Math.abs(Math.sin(t*5 + i))*2 : 0, a:d ? Math.atan2(D.y - q[1], D.x - q[0]) : q[2], f:KID[i % 8], ph:t + i, wave:d}); }); }
function list(){ return [['🎢', 'The loop', coaster], ['🎠', 'Flying swings', swings], ['🌀', 'The spinner', drum], ['🐎', 'Carousel horses', horses], ['🪀', 'Let go!', string_]]; }
window.Rides = {turn:function(t){ var X = Trip.X(); return X && X.ride === 'horse' ? X.go + TAU/14 : t*.5; }, world:world, parts:parts, mesh:function(M, k){ mesh(M, k); }, chips:chips, act:act, list:list, people:people, _:{swings:swings, drum:drum, coaster:coaster, horses:horses, trot:trot, string:string_, TK:TK, at:at, SPOT:SPOT}};
})();
