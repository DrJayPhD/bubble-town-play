/* ============================================================
   TRUCK.JS - the big truck with a trailer

   LOAD    put the boxes in. Easy: count them. Reader: keep both sides
           as heavy as each other
   DRIVE   a real trailer that swings behind her. Smooth driving keeps
           the bottles whole
   UNLOAD  how many bottles is that? Then the shop has them
   PLACES  the grocery store, and four more, near and far
   Plain Safari 12 JavaScript.
   ============================================================ */
(function(){
"use strict";
if(window.Rig || !window.Kit) return;
var K = window.Kit, el = K.el, rn = K.rn, mix = K.mix, live = K.live, hint = K.hint, stage = K.stage, emo = K.emo, txt = K.txt, rr = K.rr, easy = K.easy;
var RAY = {name:'Big Ray', skin:'#c68a5e', hair:'#3b2f2a', style:'short', shirt:'#2f7fc0', beard:1};
/* id of the place, picture, what it is called, how it pays, what they say there */
var TO = [
  ['grocery', '🛒', 'The grocery store', 24, 'Thank you! Our shelf was empty.'], ['diner', '🍔', 'The Starlight Diner', 14, 'Now everybody can have a drink with lunch.'],
  ['rest', '⛽', 'The rest stop', 30, 'Drivers get thirsty out here. Thank you!'], ['fair', '🎡', 'The fair', 28, 'It is hot on the rides. This is just what we need!'], ['lab', '🚀', 'The space lab', 26, 'Astronauts drink a lot of water. Thank you!']];
var T = null, H = null, B = '#4aa3df';
function pl(id){ return PLACES.filter(function(p){ return p.id === id; })[0]; }
function sv(){ var L = Life.saved(); return L.rig || (L.rig = {n:0, to:{}}); }
function start(){
  if(Life.job()) return Life.missions();
  placeShow('🚛 The big truck', 'Where shall we go?', RAY, 'I am Big Ray. This truck has a trailer behind it, and it is full of bottles soon. Where do you want to drive it?', function(b){ var g = el('div'); g.className = 'grid3'; b.appendChild(g); TO.forEach(function(q){ var t = el('div'), i = el('span', '', q[1]), s = el('span', 'display:block;font-size:14px;color:#ffd479', q[3] + ' 💰'); t.className = 'tile'; i.className = 'big'; t.appendChild(i); t.appendChild(document.createTextNode(q[2])); t.appendChild(s); t.onclick = function(){ Audio_.blip(760); load(q); }; g.appendChild(t); }); }, RAY);
}
/* the back of the trailer is open, and the boxes stand beside it */
function load(q){
  var e = easy(), want = e ? 4 + rn(4) : 6, W, P = [], L = [[], []], h, off = 0, drag = null, i;
  if(e) for(i=0; i<want + 3; i++) P.push({w:1}); else { W = mix([[2, 3, 5, 4, 1, 5], [3, 4, 6, 2, 5, 6], [2, 6, 7, 4, 5, 6], [1, 4, 8, 3, 7, 3], [5, 5, 2, 3, 4, 1]])[0]; P = mix(W).map(function(w){ return {w:w}; }); } P.forEach(function(p, i){ p.x = p.hx = 60 + (i % 5)*62; p.y = p.hy = 236 + Math.floor(i/5)*54; p.s = -1; p.i = i; });
  function sum(s){ return L[s].reduce(function(a, p){ return a + p.w; }, 0); }
  function set(){ if(off) return; var n = L[0].length + L[1].length, a = sum(0), b_ = sum(1); if(e){ h.textContent = n === want ? '⭐ ' + want + ' boxes. Close the doors!' : n > want ? '💡 That is too many. Take ' + (n - want) + ' out.' : '📦 ' + n + ' of ' + want; if(n === want) go(); } else { h.textContent = n < P.length ? '⚖️ Left ' + a + '   Right ' + b_ : a === b_ ? '⭐ ' + a + ' and ' + b_ + '. The truck stands straight!' : '💡 Left is ' + a + ' and right is ' + b_ + '. Move a box over.'; if(n === P.length && a === b_) go(); } }
  function go(){ off = 1; Audio_.good(); setTimeout(function(){ if(live(b0, h)) drive(q, want, e ? 0 : 1); }, 1500); }
  var b0; placeShow('🚛 The big truck', e ? 'Load ' + want + ' boxes' : 'Load both sides the same', RAY, e ? q[2].replace(/^The/, 'The') + ' needs ' + want + ' boxes of bottles. Drag them into the trailer.' : 'Every box says how heavy it is. Put all six in, and make the left side as heavy as the right side. Then the truck does not lean over in a turn.', function(b){ b0 = b;
    stage(b, 560, 350, {down:function(x, y){ if(off) return; drag = P.slice().reverse().filter(function(p){ return Math.abs(p.x - x) < 30 && Math.abs(p.y - y) < 30; })[0] || null; if(drag){ Audio_.blip(420); if(drag.s >= 0){ L[drag.s].splice(L[drag.s].indexOf(drag), 1); drag.s = -1; } } }, move:function(x, y){ if(drag){ drag.x = x; drag.y = y; } }, up:function(){ if(!drag) return; var p = drag; drag = null; if(p.x > 170 && p.x < 550 && p.y < 205){ var s = p.x < 360 ? 0 : 1; if(L[s].length >= 5) s = 1 - s; L[s].push(p); p.s = s; Audio_.thud(); } else { p.x = p.hx; p.y = p.hy; } set(); },
      draw:function(g, t){ var a = sum(0), b_ = sum(1), lean = e ? 0 : clamp((b_ - a)*.012, -.12, .12); rr(g, 0, 0, 560, 350, 0, '#dfe8ee'); rr(g, 0, 205, 560, 145, 0, '#aeb7bd'); rr(g, 0, 205, 560, 8, 0, '#ffc21a'); g.save(); g.translate(360, 200); g.rotate(lean); rr(g, -196, -190, 392, 196, 10, '#f7f9fb'); rr(g, -184, -178, 368, 172, 4, '#5b6670'); rr(g, -184, -20, 368, 14, 0, '#8a6238'); if(!e) rr(g, -1.5, -178, 3, 160, 0, 'rgba(255,255,255,.4)'); [-150, -120, 120, 150].forEach(function(x){ g.fillStyle = '#23272d'; g.beginPath(); g.arc(x, 14, 15, 0, 7); g.fill(); }); g.restore();
        [0, 1].forEach(function(s){ L[s].forEach(function(p, k){ p.x += ((e ? 206 : s ? 386 : 200) + (e ? (s ? 186 : 0) : 0) + (k % 3)*(e ? 56 : 54) - p.x)*.3; p.y += (156 - Math.floor(k/3)*54 + (p.x - 360)*lean - p.y)*.3; }); }); if(!e){ txt(g, 'LEFT ' + a, 262, 40, 17, '#ffffff'); txt(g, 'RIGHT ' + b_, 458, 40, 17, '#ffffff'); }
        P.forEach(function(p){ rr(g, p.x - 25, p.y - 25, 50, 50, 6, '#c98a4a'); rr(g, p.x - 25, p.y - 5, 50, 9, 0, '#e8c088'); if(e) emo(g, '🥤', p.x, p.y - 2, 26); else txt(g, '' + p.w, p.x, p.y, 25, '#3a2412'); }); if(off) emo(g, '✨', 360 + Math.sin(t*6)*60, 60, 34); }}); h = hint(b); set(); }, RAY);
}
function drive(q, n, bal){
  var a = pl('bottles').stop, z = pl(q[0]).stop, per = easy() ? 2 : [6, 8, 10, 12][rn(4)], boxes = easy() ? Math.min(5, n) : n, D = dv2, C, right = boxes*per; H = {q:q, ok:100, bal:bal, tip:{}}; T = null;
  C = mix([right, right + per, Math.max(1, right - (easy() ? 1 : per))]);
  var S = [{x:z[0], y:z[1], r:120, ic:'🚛', txt:'Drive to: ' + q[2] + '. Turn slowly, the bottles can break!', q:{t:'Unload the trailer', say:easy() ? 'Every box has 2 bottles. Here are ' + boxes + ' boxes. How many bottles is that?' : 'You brought ' + boxes + ' boxes, and every box has ' + per + ' bottles. How many bottles is that?', pic:easy() ? new Array(boxes + 1).join('🥤🥤 ') : '📦 × ' + boxes, c:C.map(function(v){ return {t:v}; }), ok:C.indexOf(right), hint:easy() ? 'Count all the bottles.' : 'Take ' + per + ', ' + boxes + ' times.', yes:boxes + ' × ' + per + ' = ' + right}}];
  placeLeave(); if(D.foot) Life.toCar(); D = dv2; if(Math.hypot(D.x - a[0], D.y - a[1]) > 260){ D.x = a[0]; D.y = a[1] + 21; D.a = 0; D.h = 0; D.deck = 0; } D.v = 0; D.auto = D.goal = null;
  Life.startJob({id:'haul', veh:'rig', n:'Big truck', ic:'🚛', pay:14, coins:0, thanks:q[4], mem:['haul', '🚛', 'I drove the big truck to: ' + q[2]], steps:S, quit:over, end:function(){ var w = Math.round(H.ok), c = Math.max(6, Math.round(q[3]*(.5 + w/200))) + (H.bal ? 2 : 0), L = Life.saved(); sv().n++; sv().to[q[0]] = 1; Life.biz().coins += c; if(window.Story) Story.add('truck', {to:q[2], ok:w}); if(q[0] === 'grocery') L.shelf2 = 1; persist(); setTimeout(function(){ if(!dv2 || overlay) return; placeShow('🚛 The big truck', w > 97 ? 'Every bottle is whole!' : w + ' of 100 bottles are whole', RAY, (w > 97 ? 'What a smooth ride! ' : w > 80 ? 'Good driving! A few bottles broke in the turns. ' : 'That was a bumpy ride! Next time, brake early and turn slowly. ') + 'You earned ' + c + ' coins.', function(b){ b.appendChild(el('p', 'font-size:34px;font-weight:800;color:#ffd479;text-align:center;margin:2px 0 8px', '+' + c + ' 💰')); plBtn(b, '🚛 Another load', start); if(GOIN[q[0]]) plBtn(b, '🚪 Go in', function(){ enterPlace(q[0]); }, 'ghost'); plBtn(b, '🚗 Back to my car', placeLeave, 'ghost'); }, RAY); }, 1900); over(); }});
  driveTo(z[0], z[1], '🚛 On the way to: ' + q[2]); dv2.auto = null; sayEn(window.Metro && Metro.best ? 'Follow the arrow. Or take the freeway to exit ' + Metro.best(z[0], z[1]) + '.' : 'Follow the arrow.', RAY);
}
var GOIN = {grocery:1, diner:1, fair:1, lab:1};
function over(){ T = null; H = null; }
/* the trailer: its wheels are pulled along behind the hook */
var la = null, lv = 0;
function tick(D, dt){
  if(!D || D.foot || D.veh !== 'rig'){ T = null; la = null; return; } var hx = D.x - Math.cos(D.a)*15, hy = D.y - Math.sin(D.a)*15, d, LN = 62; if(!T || Math.hypot(T.x - hx, T.y - hy) > 190) T = {x:hx - Math.cos(D.a)*LN, y:hy - Math.sin(D.a)*LN, a:D.a, h:D.h || 0, p:0};
  var a = Math.atan2(hy - T.y, hx - T.x), e = clamp(wrapA(a - D.a), -1.15, 1.15); a = D.a + e; T.a = a; T.x = hx - Math.cos(a)*LN; T.y = hy - Math.sin(a)*LN; T.cx = hx - Math.cos(a)*30; T.cy = hy - Math.sin(a)*30; d = window.Metro ? Metro.deck(T.x, T.y, (D.g0 || 0) + 14, 20) : null; T.h += ((d ? d.h : Math.max(0, (D.h || 0) - (D.g0 || 0))*.6) - T.h)*Math.min(1, dt*14); T.p = Math.atan2((D.h || 0) - T.h, LN + 15);
  if(H && la !== null && dt){ var w = Math.abs(wrapA(D.a - la))/dt*Math.abs(D.v), br = (lv - Math.abs(D.v))/dt, bad = Math.max(0, w - (H.bal ? 420 : 340))*.0009 + (br > 900 ? 1.2 : 0); if(bad && !D.auto){ H.ok = Math.max(40, H.ok - bad*(easy() ? .35 : .7)); if(!H.tip.t || D.t - H.tip.t > 9){ H.tip.t = D.t; Life.pop('🥤 Careful, the bottles!', '#ffd479'); Audio_.noise(.2, 4200, 2, .1, 'highpass'); } } } la = D.a; lv = Math.abs(D.v);
}
function bump(v){ if(H && dv2 && dv2.veh === 'rig'){ H.ok = Math.max(30, H.ok - Math.min(14, v/60)); Audio_.noise(.5, 5200, 2, .16, 'highpass'); } }
function cars(C){ if(T && T.cx) C.push({x:T.cx, y:T.cy, h:T.h + (dv2.h - T.h)*.5, a:T.a, p:T.p, kind:'trail', col:window.Garage ? Garage.color() : B, key2:1}); }
function flat(g, sx, sy, z){ if(!T || !T.cx) return; g.save(); g.translate(sx(T.cx), sy(T.cy)); g.rotate(T.a); g.fillStyle = '#f7f9fb'; roundRect(g, -42*z, -12*z, 84*z, 24*z, 4*z); g.fill(); g.fillStyle = Garage.color(); g.fillRect(-42*z, -3*z, 84*z, 6*z); g.restore(); }
function hud(g){ if(!H || !dv2 || dv2.foot || overlay) return; var w = 150, x = 14, y = VH - 104, c = H.ok > 85 ? '#6ee6a0' : H.ok > 65 ? '#ffd23f' : '#ff8f6a'; if(window.City && dv2.road){ y = VH - 178; } g.fillStyle = 'rgba(3,24,43,.7)'; roundRect(g, x, y, w, 34, 12); g.fill(); g.font = '20px serif'; g.textAlign = 'left'; g.fillStyle = '#000'; g.fillText('🥤', x + 8, y + 24); g.fillStyle = 'rgba(255,255,255,.2)'; roundRect(g, x + 40, y + 12, 98, 11, 5); g.fill(); g.fillStyle = c; roundRect(g, x + 40, y + 12, Math.max(10, 98*H.ok/100), 11, 5); g.fill(); }
function horn(){ Snd.horn([185, 233, 277, 330], .9, .15, 0, 1); return true; }
window.Rig = {start:start, tick:tick, cars:cars, flat:flat, hud:hud, horn:horn, bump:bump, _:{load:load, drive:drive, TO:TO, T:function(){ return T; }, H:function(){ return H; }}};
})();
