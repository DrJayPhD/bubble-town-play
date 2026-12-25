/* ============================================================
   Bubble Town: a ride in Santa's sleigh. Only in December.

     RIDE     sit next to Santa. The stick turns, climbs and dives
     PRESENTS fly to the ring over a house and drop one down the
              chimney. In the easy game they drop by themselves
     LEARN    counting what is left, and north, south, east, west
   It borrows the airplane's place in the game (window.Plane), so
   everything that knows about flying knows about the sleigh too.
   Plain Safari 12 JavaScript.
   ============================================================ */
(function(){
"use strict";
if(window.Sleigh || !window.Plane) return;
var LOW = !!window.LEGACY, P0 = {tick:Plane.tick, draw:Plane.draw, down:Plane.down, close:Plane.close, state:Plane.state}, S = null, box = null, API;
function $(q){ return document.getElementById(q); }
function el(t, css, x){ var e = document.createElement(t); if(css) e.style.cssText = css; if(x !== undefined) e.textContent = x; return e; }
function mix(a, b, k){ return a + (b - a)*k; }
function easy(){ return save.mode === 'easy'; }
function can(){ return !!dv2 && scene === 'drive' && Life.santaTime(); }
function say(t, quiet){ if(!S) return; S.say = t; S.sayT = Math.max(3.5, t.length*.075); if(!quiet) sayEn(t, 'Santa'); }
function jingle(v){ if(window.Snd) Snd.bells(v || .05); }

/* ============================ IN AND OUT ============================ */
function open(){
  if(!can()) return; Audio_.init(); if(Plane.on) P0.close(); var D = dv2; D.v = 0; D.goal = D.auto = null; openLayer(null); $('boatBar').hidden = true;
  S = {t:0, st:'wait', x:D.x, y:D.y, h:0, a:D.foot ? D.foot.look || D.a : D.a, p:0, r:0, v:0, cx:null, view:0, n:0, list:[], gifts:[], fx:[], idle:0, bell:0, cars:[], ct:0, cool:0, left:0}; Plane.on = true;
  showPads(true); $('padB').hidden = true; $('padA').hidden = true; $('toast').style.top = '30%';
  if(!box){ box = el('div'); document.body.appendChild(box); } box.hidden = false;
  panel('🎅 Ho ho ho!', 'Climb in and sit next to me!', [['🎁 Bring presents', function(){ go(true); }], ['☁️ Just fly', function(){ go(false); }, 'ghost'], ['🚪 Not now', close, 'ghost']], true);
  jingle(.07); say('Ho ho ho! Merry Christmas, ' + kidName() + '! Climb in and sit next to me. Will you help me bring the presents?'); Life.remember('sleigh', '🛷', 'I flew with Santa in his sleigh');
}
function close(){ if(!S) return; S = null; Plane.on = false; box.hidden = true; box.innerHTML = ''; $('toast').style.top = ''; try{ speechSynthesis.cancel(); }catch(e){} if(window.Town3D && Town3D.reset) Town3D.reset(); $('boatBar').dataset.key = ''; if(dv2 && scene === 'drive'){ $('boatBar').hidden = false; driveBar(); showPads(true); if(Life.pads) Life.pads(); } }
function home(){ if(!S || S.bye) return; S.bye = 1; say('Goodbye, ' + kidName() + '! Merry Christmas!'); fadeTo(function(){ close(); toast('🎅 Merry Christmas!'); }); }
function panel(head, txt, L, big){
  box.style.cssText = 'position:fixed;z-index:6;left:50%;top:58px;transform:translateX(-50%);-webkit-transform:translateX(-50%);width:max-content;max-width:94%;box-sizing:border-box;padding:' + (big ? '12px 18px' : '5px 10px') + ';border-radius:20px;background:rgba(3,24,43,' + (big ? '.8' : '.5') + ');color:#fff;font-family:Nunito,sans-serif;text-align:center'; box.innerHTML = '';
  if(head) box.appendChild(el('div', 'font:700 ' + (big ? 22 : 18) + 'px Comfortaa,sans-serif', head)); if(txt) box.appendChild(el('div', 'font-size:' + (big ? 18 : 17) + 'px;line-height:1.3;margin:2px 0 4px', txt));
  var r = el('div', 'display:flex;flex-wrap:wrap;justify-content:center'); box.appendChild(r); L.forEach(function(q){ var b = plBtn(r, q[0], function(){ Audio_.blip(700); q[1](); }, q[2]); b.style.cssText += ';margin:4px;' + (big ? 'font-size:18px' : 'font-size:15px;padding:7px 13px'); });
}
function bar(){
  if(S.q) return panel('', S.q.t, S.q.c.map(function(c, i){ return [String(c), function(){ answer(i); }, 'gold']; }), true);
  var L = [[['💺 Next to Santa', '👀 See the sleigh'][S.view], function(){ S.view = 1 - S.view; S.cx = null; bar(); }, 'ghost']]; if(!S.list.length) L.push(['🎁 Bring presents', function(){ deal(); bar(); }]); L.push(['🚪 Back to town', home, 'ghost']); panel('', '', L);
}

/* ============================ THE PRESENTS ============================ */
function go(pres){ S.st = 'up'; S.t = 0; S.cx = null; Audio_.sweep(260, 900, 1.2, 'sine', .05); jingle(.09); $('padA').hidden = false; pad(); if(pres) deal(); else say('Hold on tight! Up we go! Push the stick to fly.'); bar(); }
function deal(){
  var all = TOWN_HOUSES.map(function(h, i){ return i; }), x = S.x, y = S.y, out = [], last = all.filter(function(i){ return TOWN_HOUSES[i].kid; }).concat(all.filter(function(i){ return TOWN_HOUSES[i].ours; })), rest = all.filter(function(i){ return last.indexOf(i) < 0; });
  while(rest.length){ rest.sort(function(a, b){ return far(a, x, y) - far(b, x, y); }); var i = rest.shift(); out.push(i); x = TOWN_HOUSES[i].x; y = TOWN_HOUSES[i].y; }     // the nearest first, and her own house at the very end
  if(easy()) out = out.slice(0, 2); S.list = out.concat(last); S.n = 0; S.all = S.list.length; S.ask = [2, S.all - 1]; say('Hold on tight! We have ' + S.all + ' presents. ' + (easy() ? 'I will show you the way.' : 'Fly to the golden ring, and drop one down the chimney.'));
}
function far(i, x, y){ var h = TOWN_HOUSES[i]; return Math.hypot(h.x + h.w/2 - x, h.y + h.h/2 - y); }
function goal(){ if(!S.list.length) return null; var i = S.list[0], h = TOWN_HOUSES[i], c = Life.chim(h); return {i:i, x:c[0], y:c[1], h:Life.roofH(h), d:Math.hypot(c[0] - S.x, c[1] - S.y)}; }
var WAY = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'];
function way(g){ var a = Math.atan2(g.y - S.y, g.x - S.x), w = wrapA(a - S.a); return easy() ? (Math.abs(w) < .4 ? 'It is straight ahead.' : w < 0 ? 'Turn left.' : 'Turn right.') : 'Fly ' + WAY[((Math.round(a/(Math.PI/4)) % 8) + 8) % 8] + '.'; }
function pad(){ var g = S.st === 'fly' && goal(); $('padA').textContent = g && g.d < 230 ? '🎁 DROP' : 'BELLS'; }
function press(){
  if(!S || S.st === 'wait') return; var g = goal(); if(!g || g.d >= 230 || S.cool > 0){ jingle(.1); if(!S.sayT || S.sayT <= 0) say('Ho ho ho!'); return; }
  S.cool = 2.2; S.list.shift(); S.gifts.push({x:S.x, y:S.y, h:S.h + 8, x0:S.x, y0:S.y, h0:S.h + 8, g:g, t:0}); Audio_.sweep(900, 380, .9, 'sine', .05);
}
function landed(o){
  var i, g = o.g; S.n++; for(i=0; i<26; i++) S.fx.push({x:g.x, y:g.y, h:g.h + 14, vx:Math.random()*70 - 35, vy:Math.random()*70 - 35, vh:30 + Math.random()*60, t:0, c:pick(['#ffe9a8', '#ffffff', '#ff6b6b', '#7dff9a'])}); Audio_.pop(); Audio_.sparkle(); Life.gave(g.i);
  if(!S.list.length) return done(); var left = S.all - S.n;
  if(S.ask.indexOf(S.n) >= 0 && left > 0){ var ok = easy() ? S.n : left, c = [ok, ok + 1, Math.max(0, ok - 1)].filter(function(v, k, L){ return L.indexOf(v) === k; }).sort(function(){ return Math.random() - .5; }); S.q = {t:easy() ? 'How many presents did we give?' : 'We had ' + S.all + ' presents, and we gave ' + S.n + '. How many are left?', c:c, ok:c.indexOf(ok)}; bar(); say('Right down the chimney! ' + S.q.t); return; }
  say(pick(['Right down the chimney!', 'Good throw!', 'They will be so happy!']) + ' ' + (left === 1 ? 'One more present, and it is for your house! ' : '') + way(goal()));
}
function answer(k){ var q = S.q, g = goal(); S.q = null; bar(); if(k === q.ok){ save.pearls += 2; updateHud(); persist(); Audio_.good(); say('Yes, ' + q.c[q.ok] + '! ' + (g ? way(g) : '')); } else { Audio_.nope(); say('Good try. It is ' + q.c[q.ok] + '. ' + (g ? way(g) : '')); } }
function done(){ save.pearls += 15; updateHud(); persist(); Audio_.great(); jingle(.1); Life.remember('sleighall', '🎁', 'I helped Santa bring every present'); bar(); say('We did it! Every present is home, and there is one at your house too. You get 15 pearls. Merry Christmas! Now you can fly anywhere.'); }

/* ============================ FLYING ============================ */
function tick(dt){
  if(!S) return P0.tick(dt); if(!dv2 || scene !== 'drive') return close(); S.t += dt; if(Life.drive) Life.drive(Math.min(dt, .05)); if(!S) return; if(S.sayT > 0) S.sayT -= dt; if(S.cool > 0) S.cool -= dt;
  var v = stickVec(), x = clamp(v.x, -1, 1), y = clamp(v.y, -1, 1), g = goal(), e, want = 0, wh = 0;
  if(Math.abs(x) < .14) x = 0; if(Math.abs(y) < .14) y = 0; S.idle = x || y ? 0 : S.idle + dt;
  if(S.st === 'up'){ S.v = mix(S.v, 135, Math.min(1, dt*.9)); wh = S.h < 135 ? 62*Math.min(1, S.t*.6) : 0; if(S.h >= 134){ S.st = 'fly'; if(g) say(way(g)); } }
  else if(S.st === 'fly'){
    want = x*1.15; wh = -y*85; S.v = mix(S.v, g && g.d < 260 ? 95 : 140, Math.min(1, dt*1.2));
    if(g && S.idle > (easy() ? .9 : 9)){ e = wrapA(Math.atan2(g.y - S.y, g.x - S.x) - S.a); want = clamp(e*1.6, -1, 1); wh = clamp((150 - S.h)*.8, -50, 50); }      // Santa takes the reins when nobody steers
    if(S.x < -900 || S.x > 4100 || S.y < -1100 || S.y > 2300){ want = clamp(wrapA(Math.atan2(650 - S.y, 1500 - S.x) - S.a), -1, 1); if(S.t > (S.far || 0)){ S.far = S.t + 9; say('Let us go back to the town.'); } }
    if(S.h < 112) wh = Math.max(wh, (112 - S.h)*2); if(S.h > 600) wh = Math.min(wh, 0);
    if(g && easy() && g.d < 95 && S.cool <= 0) press();
    if(g && !easy() && g.d < 230 && !S.near){ S.near = 1; say('Now! Drop the present!'); } if(g && g.d > 330) S.near = 0;
  }
  if(S.st !== 'wait'){ S.w = mix(S.w || 0, want, Math.min(1, dt*3)); S.a = wrapA(S.a + S.w*dt); S.r = S.w*.36; S.vh = mix(S.vh || 0, wh, Math.min(1, dt*3)); S.p = Math.atan2(S.vh, Math.max(60, S.v))*.75; S.x += Math.cos(S.a)*S.v*dt; S.y += Math.sin(S.a)*S.v*dt; S.h = Math.max(0, S.h + S.vh*dt);
    if((S.bell -= dt) <= 0){ S.bell = .42; jingle(.022); } if(Math.random() < dt*(LOW ? 8 : 26)) S.fx.push({x:S.x - Math.cos(S.a)*32, y:S.y - Math.sin(S.a)*32, h:S.h + 4 + Math.random()*8, vx:Math.random()*16 - 8, vy:Math.random()*16 - 8, vh:-6, t:0, c:pick(['#ffe9a8', '#ffffff', '#ffd479'])}); }
  S.gifts = S.gifts.filter(function(o){ o.t += dt/1.5; var k = Math.min(1, o.t); o.x = mix(o.x0, o.g.x, k); o.y = mix(o.y0, o.g.y, k); o.h = mix(o.h0, o.g.h, k*k) + Math.sin(k*Math.PI)*18; if(k < 1) return true; landed(o); return false; });
  S.fx = S.fx.filter(function(p){ p.t += dt; p.vh -= 40*dt; p.x += p.vx*dt; p.y += p.vy*dt; p.h += p.vh*dt; return p.t < 1.5; }); if(S.st !== 'wait') pad();
}

/* ============================ THE PICTURE ============================ */
var FL = [], fi; for(fi=0; fi<(LOW ? 26 : 70); fi++) FL.push([Math.random(), Math.random(), .4 + Math.random()*.9]);
function sleigh(){ return {k:'sleigh', x:S.x, y:S.y, h:S.h + (S.st === 'wait' ? 0 : Math.sin(S.t*3)*2.5), a:S.a, p:S.p, r:S.r, f:Life.me(), wave:S.sayT > 0, run:S.st !== 'wait'}; }
function draw(g, t){
  if(!S) return P0.draw(g, t); g.textBaseline = 'alphabetic'; var me = sleigh(), q = goal(), C, a, P, i;
  if(S.cx === null) S.cx = S.a; S.cx += wrapA(S.a - S.cx)*.06; a = S.cx;
  if(S.st === 'wait'){ a = S.a + 2.5 + Math.sin(S.t*.25)*.5; C = {x:S.x - Math.cos(a)*165 + Math.cos(S.a)*45, y:S.y - Math.sin(a)*165 + Math.sin(S.a)*45, h:62, a:a, p:-.24, tan:.5, lift:-.1}; }
  else if(S.view){ C = {x:S.x - Math.cos(S.a)*21 - Math.sin(S.a)*3, y:S.y - Math.sin(S.a)*21 + Math.cos(S.a)*3, h:me.h + 46, a:S.a, p:-.27 + S.p*.5, r:S.r*.6, tan:.62}; }
  else C = {x:S.x - Math.cos(a)*165, y:S.y - Math.sin(a)*165, h:Math.max(16, S.h + 84), a:a, p:-.33 + S.p*.25, r:S.r*.12, tan:.56};
  if(!S.cars.length || t > S.ct || t < S.ct - 1){ S.cars = Life.scene ? Life.scene(t).cars.filter(function(c){ return !c.me; }) : []; S.ct = t; }
  var hoop = q ? [{x:q.x, y:q.y, h:q.h + 66, a:Math.atan2(q.y - S.y, q.x - S.x)}] : [], ok = window.Town3D && Town3D.fly && Town3D.fly(t, {cam:C, dk:.72, planes:[me].concat(Plane.peers()), gates:hoop, cars:S.cars, papi:[], things:S.gifts.map(function(o){ return {k:'gift', x:o.x, y:o.y, h:o.h, a:o.t*6, s:.7}; })});
  if(!ok) Plane.flat(g, C, hoop); P = Town3D.airProj; g.textAlign = 'center';
  if(!ok){ i = P(S.x, S.y, S.h + 10); if(i){ g.font = '44px serif'; g.fillText('🛷', i.x, i.y); g.fillText('🎅', i.x, i.y - 30); } S.gifts.forEach(function(o){ var p = P(o.x, o.y, o.h); if(p){ g.font = '24px serif'; g.fillText('🎁', p.x, p.y); } }); }
  S.fx.forEach(function(p){ var k = P(p.x, p.y, p.h); if(!k) return; g.globalAlpha = Math.max(0, 1 - p.t/1.5); g.fillStyle = p.c; g.beginPath(); g.arc(k.x, k.y, Math.min(7, 1 + 2.2*k.k), 0, 7); g.fill(); }); g.globalAlpha = 1;
  g.fillStyle = 'rgba(255,255,255,.8)'; FL.forEach(function(f, k){ var x = ((f[0]*VW + Math.sin(t*.8 + k)*18 - S.a*400*f[2]) % VW + VW) % VW, y = ((f[1]*VH + t*60*f[2]) % VH + VH) % VH; g.beginPath(); g.arc(x, y, 1 + f[2]*1.6, 0, 7); g.fill(); });
  Plane.peers().forEach(function(o){ var k = P(o.x, o.y, o.h + 50); if(k) tag(g, k.x, k.y, (o.k ? '🛷 ' : '✈️ ') + o.nm); });
  if(q && S.st !== 'wait'){ i = P(q.x, q.y, q.h + 66); var w = wrapA(Math.atan2(q.y - S.y, q.x - S.x) - S.a), s = w < 0 ? -1 : 1, yy = VH*.45; if(!i || i.x < 20 || i.x > VW - 20){ yy += Math.sin(t*6)*3; g.fillStyle = '#ffd23f'; w = s < 0 ? 44 : VW - 44; g.beginPath(); g.moveTo(w + s*26, yy); g.lineTo(w - s*14, yy - 28); g.lineTo(w - s*14, yy + 28); g.fill(); g.font = '28px serif'; g.fillText('🏠', w - s*38, yy + 10); } else { g.font = '30px serif'; g.fillText('🏠', i.x, i.y - Math.min(110, 66*i.k) + Math.sin(t*5)*4); } }
  if(S.st !== 'wait'){ compass(g, VW - 58, VH < 560 ? 104 : 138); if(S.all) tag(g, 76, VH < 560 ? 90 : 118, '🎁 ' + S.n + ' of ' + S.all); }
  if(S.sayT > 0 && S.say) talk(g, S.say);
}
function tag(g, x, y, s){ g.font = '700 17px Nunito, sans-serif'; g.textAlign = 'center'; var w = g.measureText(s).width + 22; g.fillStyle = 'rgba(3,24,43,.75)'; roundRect(g, x - w/2, y - 15, w, 30, 15); g.fill(); g.fillStyle = '#ffffff'; g.fillText(s, x, y + 6); }
function talk(g, s){ var W = Math.min(520, VW - 330), L = [''], x = VW/2, y; if(W < 240) W = VW*.62; g.font = '700 18px Nunito, sans-serif'; g.textAlign = 'center'; s.split(' ').forEach(function(w){ var n = L[L.length - 1] + (L[L.length - 1] ? ' ' : '') + w; if(g.measureText(n).width > W && L[L.length - 1]) L.push(w); else L[L.length - 1] = n; }); y = VH - 24 - L.length*24 - (VW < 700 ? 150 : 0); g.fillStyle = 'rgba(255,255,255,.94)'; roundRect(g, x - W/2 - 40, y - 12, W + 66, L.length*24 + 22, 18); g.fill(); g.font = '30px serif'; g.fillText('🎅', x - W/2 - 14, y + L.length*12 + 10); g.fillStyle = '#7a1f1f'; g.font = '700 18px Nunito, sans-serif'; L.forEach(function(l, i){ g.fillText(l, x + 14, y + 17 + i*24); }); }
function compass(g, x, y){ g.save(); g.translate(x, y); g.fillStyle = 'rgba(3,24,43,.7)'; g.beginPath(); g.arc(0, 0, 40, 0, 7); g.fill(); g.rotate(-S.a - Math.PI/2); ['N', 'E', 'S', 'W'].forEach(function(l, i){ g.save(); g.rotate(i*Math.PI/2); g.translate(0, -27); g.rotate(S.a + Math.PI/2 - i*Math.PI/2); g.fillStyle = i ? '#ffffff' : '#ff6b6b'; g.font = '700 16px Nunito, sans-serif'; g.textAlign = 'center'; g.fillText(l, 0, 6); g.restore(); }); g.restore(); g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(x, y - 14); g.lineTo(x - 8, y + 9); g.lineTo(x, y + 4); g.lineTo(x + 8, y + 9); g.fill(); }

Plane.tick = tick; Plane.draw = draw; Plane.down = function(e){ if(!S) return P0.down(e); }; Plane.close = function(){ return S ? close() : P0.close(); };
Plane.state = function(){ return S && S.st !== 'wait' ? [Math.round(S.x), Math.round(S.y), Math.round(S.h), +S.a.toFixed(2), +S.r.toFixed(2), +S.p.toFixed(2), 1] : P0.state(); };
API = window.Sleigh = {can:can, open:open, press:function(){ if(!S) return false; press(); return true; }, _:function(){ return {S:S, go:go, tick:tick, answer:answer}; }};
})();
