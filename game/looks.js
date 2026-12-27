/* ============================================================
   Bubble Town: everybody picks what they look like.

   save.lk = {g:'g' or 'b', s:skin, h:hair style, gl:glasses,
              b:beard, c:winter hat}
   Nothing saved means the look the character always had.
   Looks.code() is one short word for the other iPads, and
   Looks.view(code or save.lk, kind) turns either into what the
   drawings need. Also the hair salon on Market Street.
   Plain Safari 12 JavaScript.
   ============================================================ */
(function(){
"use strict";
if(window.Looks) return;
var SKINS = ['#f7dcc6', '#f0cfb4', '#e2b48c', '#c68a5e', '#8d5a3b', '#5f3a26'];
var STYLES = [['pony', 'Ponytail'], ['long', 'Long'], ['braids', 'Braids'], ['bun', 'Bun'], ['bob', 'Bob'], ['curly', 'Curly'], ['short', 'Short'], ['spiky', 'Spiky'], ['side', 'Side part'], ['flat', 'Flat top']];
/* which styles belong to whom. The children' list stays as it always was */
var FOR = {g:['pony', 'long', 'braids', 'bun', 'bob', 'curly', 'short', 'spiky'], b:['short', 'side', 'spiky', 'curly'], man:['short', 'flat', 'side', 'curly', 'spiky', 'bald']};
function list(kind, g){ return kind === 'papa' ? FOR.man : kind !== 'mama' && g === 'b' ? FOR.b : FOR.g; }
var HN = ['golden', 'light blonde', 'honey', 'brown', 'dark brown', 'black', 'silver', 'red', 'dark red', 'pink', 'blue', 'purple', 'green'];
function base(kind){ return kind === 'papa' ? {g:'b', s:0, h:'short', gl:0, b:1, c:1} : kind === 'mama' ? {g:'g', s:0, h:'bun', gl:0, b:0, c:1} : {g:'g', s:0, h:'pony', gl:0, b:0, c:1}; }
function norm(o, kind){
  var d = base(kind); if(typeof o === 'string'){ var m = /^([gb])([0-5])([a-z]{3,7})([01])([01])([01])$/.exec(o); o = m ? {g:m[1], s:+m[2], h:m[3], gl:+m[4], b:+m[5], c:+m[6]} : null; } if(!o || typeof o !== 'object') return d;
  var g = kind === 'papa' ? 'b' : kind === 'mama' ? 'g' : o.g === 'b' ? 'b' : 'g';
  return {g:g, s:SKINS[o.s] ? +o.s : 0, h:list(kind, g).indexOf(o.h) >= 0 ? o.h : g === 'b' ? 'short' : d.h, gl:o.gl ? 1 : 0, b:o.b && kind === 'papa' ? 1 : 0, c:o.c === 0 ? 0 : 1};
}
function code(lk, kind){ var o = norm(lk, kind); return o.g + o.s + o.h + o.gl + o.b + o.c; }
/* for drawDiver */
function view(lk, kind){ var o = norm(lk, kind); return {g:o.g, skin:SKINS[o.s], style:o.h, gl:o.gl, beard:o.b}; }
/* for the people in town */
function town(lk, kind, hair, suit){ var o = norm(lk, kind), h = HAIRS[hair] || HAIRS[0], c = SUITS[suit] || SUITS[0]; return {kid:kind !== 'papa' && kind !== 'mama', boy:o.g === 'b' ? 1 : 0, man:kind === 'papa' ? 1 : 0, skin:SKINS[o.s], hair:h, style:o.h, shirt:c, glasses:o.gl, beard:o.b ? h : 0, beanie:o.c, hatC:c}; }

/* ============================ CHOOSING ============================ */
var W = null, box = null;
function el(t, css, x){ var e = document.createElement(t); if(css) e.style.cssText = css; if(x !== undefined) e.textContent = x; return e; }
function person(f, w, h, s){ var c = el('canvas', 'display:block;margin:0 auto;width:' + w + 'px;height:' + h + 'px'), g = c.getContext('2d'); c.width = w*2; c.height = h*2; g.scale(2, 2); var o = {}; for(var k in f) o[k] = f[k]; o.plain = 1; o.beanie = 0; try{ Life.person(g, w/2, h - 6, s, o, {}); }catch(e){} return c; }
function sv(){ return W.s; }
function keep(){ if(W.id === P && save){ save.suit = W.s.suit; save.hair = W.s.hair; save.lk = W.s.lk; persist(); if(window.House && House.redraw) House.redraw(); } else try{ localStorage.setItem('btplay.' + W.id, JSON.stringify(W.s)); }catch(e){} }
/* id: which player.  o: {salon:1} only hair.  then: what to do after Done */
function open(id, o, then){
  if(W) shut(); o = o || {}; var d = playerDef(id); W = {id:id, kind:d.look || 'kid', s:id === P && save ? save : loadSave(id), o:o, then:then}; W.s.lk = norm(W.s.lk, W.kind); W.was = JSON.stringify([W.s.lk, W.s.hair, W.s.suit]);
  box = el('div', 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:60;background:rgba(3,20,40,.94);overflow:auto;-webkit-overflow-scrolling:touch;color:#eaf8ff;font-family:Nunito,sans-serif'); box.id = 'looks'; ['pointerdown', 'pointerup', 'click', 'touchstart', 'keydown'].forEach(function(e){ box.addEventListener(e, function(q){ q.stopPropagation(); }); }); document.body.appendChild(box); paint();
}
function shut(){ if(box) document.body.removeChild(box); box = null; W = null; }
function done(){ var w = W, now_ = JSON.stringify([w.s.lk, w.s.hair, w.s.suit]); keep(); shut(); Audio_.great(); if(scene === 'title') buildTitle(); if(w.then) w.then(now_ !== w.was); }
function row(b, title){ b.appendChild(el('p', 'margin:14px 0 6px;font-weight:800;font-size:16px;color:#9fe3f5', title)); var r = el('div', 'display:flex;flex-wrap:wrap'); b.appendChild(r); return r; }
function pick(r, on, fn, name){ var b = el('button', 'border:3px solid ' + (on ? '#ffd479' : 'rgba(255,255,255,.14)') + ';background:' + (on ? 'rgba(255,212,121,.18)' : 'rgba(255,255,255,.06)') + ';border-radius:16px;margin:0 8px 8px 0;padding:6px 10px;color:#fff;font:700 14px Nunito,sans-serif;min-width:64px;cursor:pointer'); b.type = 'button'; if(name) b.setAttribute('aria-label', name); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.onclick = function(){ Audio_.blip(720); fn(); keep(); paint(); }; r.appendChild(b); return b; }
function dot(r, c, on, fn, name){ var b = pick(r, on, fn, name); b.style.minWidth = '0'; b.style.padding = '4px'; b.style.borderRadius = '50%'; b.appendChild(el('span', 'display:block;width:34px;height:34px;border-radius:50%;background:' + c)); }
function paint(){
  var top = box.scrollTop, s = W.s, k = s.lk, wide = innerWidth > 700, kid = W.kind === 'kid'; box.innerHTML = '';
  var all = el('div', 'max-width:980px;margin:0 auto;padding:16px 18px 40px;' + (wide ? 'display:flex' : '')); box.appendChild(all); var A = el('div', (wide ? 'flex:0 0 250px;position:sticky;top:10px;align-self:flex-start;margin-right:22px;' : '') + 'text-align:center'), B = el('div', 'flex:1;min-width:0'); all.appendChild(A); all.appendChild(B);
  A.appendChild(el('h2', 'margin:0 0 6px;font:700 24px Comfortaa,sans-serif;color:#7ff0ff', W.o.salon ? '✂️ Hair salon' : W.o.first ? 'What do you look like?' : '👕 My look')); var pr = el('div', 'display:flex;justify-content:center;background:rgba(255,255,255,.07);border-radius:20px;padding:8px;margin-bottom:10px'), hh = innerHeight < 480 ? 130 : wide ? 200 : 130, c = el('canvas', 'width:' + hh*.62 + 'px;height:' + hh + 'px'), g = c.getContext('2d'); c.width = hh*1.24; c.height = hh*2; g.scale(2, 2);
  var look = view(k, W.kind); look.k = W.kind; look.acc = s.acc || ''; drawDiver(g, hh*.32, hh*.56, hh/62, SUITS[s.suit] || SUITS[0], HAIRS[s.hair] || HAIRS[0], 0, 1, 0, null, look); pr.appendChild(c); pr.appendChild(person(town(k, W.kind, s.hair, s.suit), hh*.62, hh, hh/(kid ? 46 : 58))); A.appendChild(pr);
  var ok_ = el('button', '', 'Done'); ok_.type = 'button'; ok_.className = 'btn gold'; ok_.onclick = done; A.appendChild(ok_);
  var r; if(!W.o.salon){
    if(kid){ r = row(B, 'I am a'); [['g', '👧 Girl', 'pony'], ['b', '👦 Boy', 'short']].forEach(function(q){ var b = pick(r, k.g === q[0], function(){ if(k.g === q[0]) return; k.g = q[0]; k.h = q[2]; }); b.textContent = q[1]; b.style.fontSize = '18px'; b.style.padding = '12px 20px'; }); }
    r = row(B, 'Skin'); SKINS.forEach(function(q, i){ dot(r, q, k.s === i, function(){ k.s = i; }, 'Skin ' + (i + 1)); }); }
  r = row(B, 'Hair style'); list(W.kind, k.g).map(function(h){ return STYLES.concat([['bald', 'No hair']]).filter(function(q){ return q[0] === h; })[0]; }).forEach(function(q){ var b = pick(r, k.h === q[0], function(){ k.h = q[0]; }), f = town(k, W.kind, s.hair, s.suit); f.style = q[0]; f.glasses = 0; b.appendChild(person(f, 58, 62, 1.28)); b.appendChild(el('span', 'display:block;margin-top:2px', q[1])); });
  r = row(B, 'Hair color'); HAIRS.forEach(function(q, i){ dot(r, q, s.hair === i, function(){ s.hair = i; }, HN[i]); });
  if(!W.o.salon){ r = row(B, 'Clothes'); SUITS.forEach(function(q, i){ dot(r, q, s.suit === i, function(){ s.suit = i; }, 'Clothes color ' + (i + 1)); }); }
  r = row(B, 'And'); var b1 = pick(r, !!k.gl, function(){ k.gl = k.gl ? 0 : 1; }); b1.textContent = '👓 Glasses'; if(W.kind === 'papa'){ var b2 = pick(r, !!k.b, function(){ k.b = k.b ? 0 : 1; }); b2.textContent = '🧔 Beard'; } var b3 = pick(r, !!k.c, function(){ k.c = k.c ? 0 : 1; }); b3.textContent = '🧢 Winter hat in the snow';
  box.scrollTop = top;
}

/* ============================ THE HAIR SALON ============================ */
var Q = null, NAMES = ['Ava', 'Ben', 'Ruby', 'Theo', 'Ivy', 'Max', 'Rosa', 'Sam'];
function salon(){
  var f = FOLKS.coco, L = Life.saved(); L.salon = L.salon || {n:0};
  placeShow('💇 ' + 'Hair salon', f.name, f, save.lk && L.salon.cut ? 'Welcome back! A new style today? Or would you like to help me with the customers?' : 'Welcome! Do you want a new hairstyle? Or you can be the stylist and help me with the customers.', function(b){
    plBtn(b, '💇 New hair for me', function(){ if(save.lk) save.lk.c = 0; else { save.lk = norm(null, playerDef(P).look); save.lk.c = 0; } open(P, {salon:1}, function(ch){ L.salon.cut = 1; persist(); if(ch){ Life.remember('salon', '💇', 'I got a new hairstyle'); placeSay('Ta-da! Look in the mirror. I love it!'); sayEn('Ta-da! I love it!', f.name); } }); });
    plBtn(b, '✂️ Work as a stylist: up to 21 💰', work);
    if(L.salon.n) b.appendChild(el('p', 'margin:12px 0 0', '⭐ Happy customers: ' + L.salon.n)); });
}
function work(){ var L = Life.saved(); L.salon = L.salon || {n:0}; Q = {n:0, pay:0}; cust(); }
function cust(){
  var e = save.mode === 'easy', nn = Math.floor(Math.random()*NAMES.length), N = NAMES[nn], boy = nn % 2, S = boy ? FOR.b.concat('flat') : FOR.g, st = Math.floor(Math.random()*S.length), hc = Math.floor(Math.random()*HN.length), skin = SKINS[Math.floor(Math.random()*6)], opt = [[st, hc]], t, g;
  while(opt.length < (e ? 3 : 4)){ t = opt.length === 1 ? [st, Math.floor(Math.random()*HN.length)] : opt.length === 2 ? [Math.floor(Math.random()*S.length), hc] : [Math.floor(Math.random()*S.length), Math.floor(Math.random()*HN.length)]; g = opt.every(function(o){ return !(o[0] === t[0] && o[1] === t[1]) && (o[1] === t[1] || far(HAIRS[o[1]], HAIRS[t[1]])); }); if(g) opt.push(t); }
  opt.sort(function(){ return Math.random() - .5; }); var ask = 'Hello! I am ' + N + '. I would like ' + ({pony:'a ponytail', braids:'two braids', bun:'a bun', bob:'a bob', side:'a side part', flat:'a flat top'}[S[st]] ? {pony:'a ponytail', braids:'two braids', bun:'a bun', bob:'a bob', side:'a side part', flat:'a flat top'}[S[st]] + ', and ' + HN[hc] + ' hair' : S[st] + ', ' + HN[hc] + ' hair') + ', please.', tries = 0;
  placeShow('✂️ Customer ' + (Q.n + 1) + ' of 3', N, {skin:skin, hair:'#8a8f98', style:'short', shirt:'#ffffff'}, ask, function(b){ var r = el('div', 'display:flex;flex-wrap:wrap'); b.appendChild(r); opt.forEach(function(o){ var c = el('button', 'border:3px solid rgba(255,255,255,.2);background:rgba(255,255,255,.08);border-radius:18px;margin:0 10px 10px 0;padding:8px 12px;cursor:pointer'); c.type = 'button'; c.setAttribute('aria-label', HN[o[1]] + ' ' + S[o[0]]); c.appendChild(person({kid:1, boy:boy, skin:skin, hair:HAIRS[o[1]], style:S[o[0]], shirt:'#ffffff'}, 88, 92, 1.95)); r.appendChild(c);
      c.onclick = function(){ if(!Q) return; if(o[0] !== st || o[1] !== hc){ tries++; Audio_.nope(); c.style.opacity = .35; placeSay('Hmm, not quite. ' + ask.slice(ask.indexOf('I would'))); return; } snip(); Q.n++; var L = Life.saved(), tip = tries ? 5 : 7; Q.pay += tip; L.salon.n++; Life.biz().coins += tip; persist(); toast('✂️ +' + tip + ' 💰' + (tries ? '' : ' with a tip')); if(Q.n < 3) setTimeout(function(){ if(overlay && Q) cust(); }, 1100); else { toast('💇 You earned ' + Q.pay + ' coins today!'); Q = null; Life.remember('stylist', '✂️', 'I worked as a hair stylist'); setTimeout(function(){ if(overlay) salon(); }, 1300); } placeSay('I love it! Thank you!'); }; }); });
}
function far(a, b){ var p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16); return Math.abs((p >> 16) - (q >> 16)) + Math.abs((p >> 8 & 255) - (q >> 8 & 255)) + Math.abs((p & 255) - (q & 255)) > 110; }
function snip(){ for(var i=0; i<4; i++) Audio_.noise(.05, 5200, 2, .07, 'highpass', i*.13); Audio_.good(); }

window.Looks = {list:list, SKINS:SKINS, STYLES:STYLES, norm:norm, code:code, view:view, town:town, open:open, shut:shut, salon:salon, work:work, on:function(){ return !!W; }, _:function(){ return {W:W, Q:Q, cust:cust}; }};
})();
