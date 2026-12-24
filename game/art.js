/* ============================================================
   Bubble Town: my art shop.

     MAKING   draw a picture or a pet, give it a name and a price.
              Paint and paper cost a little, like lemons do
     SELLING  up to three works stand on easels in her front yard.
              Neighbors stop by. A low price sells sooner, a high
              price takes longer but earns more
     CHANGE   the customer pays, and she gives back the change
     SISTERS  linked iPads see each other's easels and can buy
     KEEPING  a picture can hang in her house (house.js), and a
              drawn pet can move in (pets.js)
   Saved in save.town.life.art. Plain Safari 12 JavaScript.
   ============================================================ */
(function(){
"use strict";
if(window.Art) return;
var EASELS = 3, MAX = 12, STREET = 440;
var CUST = [
  {name:'Nora', skin:'#c68a5e', hair:'#2a1a12', style:'long', shirt:'#4fa8a0'}, {name:'Mr. Bell', skin:'#f0cfb4', hair:'#8a8a90', style:'short', shirt:'#7a5a9a', glasses:1},
  {name:'Aunt June', skin:'#f7dcc6', hair:'#d9d4cc', style:'bun', shirt:'#e8915a'}, {name:'Captain Lou', skin:'#8d5a3b', hair:'#2a2a30', style:'short', shirt:'#2f5f8f', hat:'cap', hatC:'#ffffff'},
  {name:'Mei', skin:'#e9c39e', hair:'#1a1a22', style:'bob', shirt:'#e86a8f'}, {name:'Sam', skin:'#f0cfb4', hair:'#b5532b', style:'short', shirt:'#6fb074'}];
var LOVE = ['It will look wonderful in my kitchen!', 'I love the colors!', 'My grandchildren will love this!', 'I have never seen one like it!', 'It makes me smile!', 'This is going on my best wall!'];
var NAMES = {pic:['Sunny Day', 'My House', 'The Sea', 'Rainbow', 'Flowers', 'My Family', 'Night Sky', 'Happy Tree'], pet:['Zippy', 'Blub', 'Momo', 'Sparkle', 'Tango', 'Pebble', 'Wiggles', 'Honey']};
var C = null, theirs = {}, asked = null, going = null;

/* ============================ SAVED ============================ */
function el(tag, cls, txt){ var e = document.createElement(tag); if(cls) e.className = cls; if(txt !== undefined) e.textContent = txt; return e; }
function data(){ var L = Life.saved(); if(!L.art) L.art = {next:1, works:[], sold:0, inn:0, out:0, last:Date.now()}; return L.art; }
function coins(){ return Life.biz().coins; }
function keep(){ try{ persist(); }catch(e){} send(); }
function easy(){ return save.mode === 'easy'; }
function paint(){ return easy() ? 1 : 2; }
function prices(){ return easy() ? [2, 3, 4, 5, 6] : [3, 4, 6, 8, 10, 12]; }
function onSale(){ return data().works.filter(function(w){ return w.sale; }); }
function find(id){ return data().works.filter(function(w){ return w.id === id; })[0] || null; }
function rnd1(a){ return a[Math.floor(Math.random()*a.length)]; }
/* about how many seconds of play until somebody wants it */
function wait(p){ var x = easy() ? p*1.6 : p; return 22 + x*x*1.5; }
function speed(p){ var s = wait(p); return s < 50 ? 'Sells fast' : s < 125 ? 'Sells after a while' : 'Takes a long time to sell'; }

/* ---- drawings: a list of lines {c:color, w:width, p:[x, y, ...]}, 0 to 1000 ---- */
function thin(s, max){ var n = 0, st; s = s.slice(0, 60); s.forEach(function(q){ n += q.p.length/2; }); st = Math.max(1, Math.ceil(n/(max || 420))); return s.map(function(q){ var p = [], i, m = q.p.length; for(i=0; i<m; i+=2) if((i/2) % st === 0 || i >= m - 2) p.push(q.p[i], q.p[i+1]); return {c:q.c, w:q.w, p:p}; }); }
function num(v, a, b){ return typeof v === 'number' && isFinite(v) ? Math.max(a, Math.min(b, v)) : a; }
/* a drawing that came from another iPad is checked piece by piece */
function ok(s){ if(!Array.isArray(s) || !s.length) return null; var L = [], n = 0; s.slice(0, 60).forEach(function(q){ if(q && Array.isArray(q.p) && q.p.length > 1 && q.p.length < 900 && (n += q.p.length) < 2400 && /^#[0-9a-f]{3,8}$/i.test(q.c)) L.push({c:q.c, w:num(q.w, 1, 200), p:q.p.map(function(v){ return num(v, 0, 1000); })}); }); return L.length ? L : null; }
function okWork(w){ var s = w && typeof w === 'object' && ok(w.s); return s ? {id:Math.floor(num(w.id, 1, 1e6)), t:w.t === 'pet' ? 'pet' : 'pic', n:String(w.n || 'Art').slice(0, 16), p:Math.floor(num(w.p, 1, 20)), s:s} : null; }
/* paint it into a box */
function ink(g, s, x, y, w, h){ g.save(); g.lineCap = g.lineJoin = 'round'; s.forEach(function(q){ g.strokeStyle = q.c; g.lineWidth = q.w/1000*w; g.beginPath(); for(var i=0; i<q.p.length; i+=2){ var a = x + q.p[i]/1000*w, b = y + q.p[i+1]/1000*h; if(i) g.lineTo(a, b); else { g.moveTo(a, b); if(q.p.length === 2) g.lineTo(a + .1, b); } } g.stroke(); }); g.restore(); }
function back(t){ return t === 'pet' ? '#cfeff8' : '#fffdf5'; }
function card(w, W){ var c = el('canvas'), g = c.getContext('2d'), H = Math.round(W*.66); c.width = W*2; c.height = H*2; c.style.cssText = 'display:block;width:' + W + 'px;height:' + H + 'px;max-width:100%;margin:0 auto 6px;border-radius:6px'; g.scale(2, 2); g.fillStyle = '#a8703f'; g.fillRect(0, 0, W, H); g.fillStyle = back(w.t); g.fillRect(5, 5, W - 10, H - 10); g.beginPath(); g.rect(5, 5, W - 10, H - 10); g.clip(); ink(g, w.s, 5, 5, W - 10, H - 10); return c; }

/* ============================ LINKED IPADS ============================ */
function pack(){ return {k:'art', a:'list', w:onSale().map(function(w){ return {id:w.id, t:w.t, n:w.n, p:w.p, s:w.s}; })}; }
function send(){ try{ if(save) netBroadcast(pack()); }catch(e){ console.error('art', e); } }
function other(role){ if(!theirs[role]){ theirs[role] = []; try{ var L = JSON.parse(localStorage.getItem('btplay.art.' + role) || '[]'); if(Array.isArray(L)) theirs[role] = L.slice(0, EASELS).map(okWork).filter(Boolean); }catch(e){} } return theirs[role]; }
function here(role){ return Net.st === 'on' && peerList().some(function(q){ return q.role === role; }); }
function who(role){ return diverName(playerDef(role)); }
function got(role, d){
  if(!save) return;
  if(d.a === 'list' && Array.isArray(d.w)){ theirs[role] = d.w.slice(0, EASELS).map(okWork).filter(Boolean); try{ localStorage.setItem('btplay.art.' + role, JSON.stringify(theirs[role])); }catch(e){} }
  else if(d.a === 'want' && d.to === P){ var w = find(d.id); if(!w || !w.sale || w.p !== d.p){ netBroadcast({k:'art', a:'gone', to:role}); return send(); } netBroadcast({k:'art', a:'yours', to:role, w:{id:w.id, t:w.t, n:w.n, p:w.p, s:w.s}}); sold(w, w.p); toast('🎨 ' + who(role) + ' bought “' + w.n + '”! +' + w.p + ' 💰'); Audio_.great(); if(C && C.id === w.id) C = null; }
  else if(d.a === 'yours' && d.to === P && asked && asked.role === role){ var v = okWork(d.w); if(!v || v.id !== asked.id || v.p !== asked.p) return; asked = null; Life.biz().coins = Math.max(0, coins() - v.p); add({t:v.t, n:v.n, s:v.s, p:v.p, by:who(role)}); Audio_.great(); Life.remember('artbuy', '🖼️', 'I bought art from ' + who(role)); toast('🎨 “' + v.n + '” is yours!'); if(open_()) shop('You bought “' + v.n + '” from ' + who(role) + '. ' + (v.t === 'pic' ? 'You can hang it in your house.' : 'It can come and live with you.')); }
  else if(d.a === 'gone' && d.to === P && asked && asked.role === role){ asked = null; toast('Oh! Somebody else has it already'); if(open_()) visit(role); }
}
function open_(){ return typeof overlay !== 'undefined' && overlay === 'lPlace'; }

/* ============================ MAKING ============================ */
function add(w){ var D = data(); w.id = D.next++; D.works.push(w); if(D.works.length > MAX){ for(var i=0; i<D.works.length; i++) if(!D.works[i].sale && D.works[i] !== w){ D.works.splice(i, 1); break; } } keep(); return w; }
function begin(t){
  var D = data(); if(D.works.length >= MAX){ placeSay('Your art shelf is full. Sell something, or recycle an old one.'); Audio_.nope(); return; }
  API.pad = t; openDraw(); if(!D.hi2){ D.hi2 = 1; }
}
/* the drawing screen, when it is used for the shop: called from index.html */
function setup(){ var p = API.pad; document.getElementById('drawEye').textContent = p ? '🎨 My art shop' : 'Draw Lab · make it alive'; document.getElementById('drawTitle').textContent = p === 'pic' ? 'Paint a picture' : p === 'pet' ? 'Draw a pet to sell' : 'Draw a creature'; document.getElementById('drawLive').textContent = p ? '✅ It is ready' : '✨ Bring it to life'; document.getElementById('drawMine').hidden = !!p; if(p) document.getElementById('drawSub').textContent = p === 'pic' ? 'Paint anything. Somebody may want it for their wall!' : 'Invent a new pet. Somebody may want to take it home!'; }
function out(){ if(!API.pad) return false; API.pad = ''; openLayer(null); showHud(true); shop(); return true; }
function made(s){
  if(!API.pad) return false; var D = data(), cost = Math.min(paint(), coins()), w = {t:API.pad, n:rnd1(NAMES[API.pad]), s:thin(s), p:prices()[1]}; API.pad = ''; openLayer(null); showHud(true);
  Life.biz().coins -= cost; D.out += cost; add(w); Audio_.great(); Life.remember('art0', '🎨', 'I made my first art for my shop'); name(w); return true;
}
function name(w){
  placeShow('🎨 My art shop', w.t === 'pic' ? 'What is it called?' : 'What is this pet called?', null, 'Every artist gives a name to the art. Pick one, or type your own.', function(b){
    b.appendChild(card(w, 230)); var L = [], q = el('input'), r = el('div'), n; while(L.length < 5){ n = rnd1(NAMES[w.t]); if(L.indexOf(n) < 0) L.push(n); }
    function pick(v){ v = String(v || '').replace(/\s+/g, ' ').trim().slice(0, 16); if(v) w.n = v; keep(); price(w, 'How much should “' + w.n + '” cost?'); }
    L.forEach(function(v){ plBtn(b, v, function(){ pick(v); }); }); r.style.marginTop = '10px'; q.type = 'text'; q.maxLength = 16; q.placeholder = 'Type a name'; q.setAttribute('aria-label', 'Name of the art'); q.style.cssText = 'font:700 18px Nunito,sans-serif;padding:10px 12px;border-radius:12px;border:2px solid rgba(125,240,255,.5);background:#fff;color:#12324a;width:190px;margin-right:8px'; r.appendChild(q); b.appendChild(r); plBtn(r, 'OK', function(){ pick(q.value); }); });
}
function price(w, say){
  placeShow('🎨 My art shop', w.n, null, say || 'Pick a price.', function(b){
    b.appendChild(card(w, 230)); prices().forEach(function(p){ plBtn(b, p + ' 💰', function(){ w.p = p; Audio_.blip(500 + p*50); price(w, p + ' coins. ' + speed(p) + '. Paint cost ' + paint() + ', so you keep ' + (p - paint()) + '.'); }, p === w.p ? 'gold' : 'ghost'); });
    b.appendChild(el('p', 'note', speed(w.p) + '. ' + w.p + ' − ' + paint() + ' for paint = ' + (w.p - paint()) + ' coins for you.')); 
    var full = !w.sale && onSale().length >= EASELS; if(full) b.appendChild(el('p', 'note', 'All ' + EASELS + ' easels are full. You can put this one out when something sells.'));
    else plBtn(b, w.sale ? '✅ That is the price' : '🏷️ Put it out for sale', function(){ if(!w.sale){ unhang(w.id); w.sale = 1; w.age = 0; w.need = 0; } keep(); Audio_.pop(); shop('“' + w.n + '” is on an easel in ' + (yard(P) ? 'your front yard' : 'your shop') + '. Now wait for a customer!'); }); 
    plBtn(b, '‹ Back', function(){ keep(); shop(); }, 'ghost'); });
}

/* ============================ THE SHOP ============================ */
function tile(g, w, sub, fn){ var t = el('div', 'tile'); t.appendChild(card(w, 128)); t.appendChild(document.createTextNode(w.n)); t.appendChild(el('span', 'cost', sub)); t.onclick = function(){ Audio_.blip(700); fn(); }; g.appendChild(t); }
function advice(){ var D = data(), n = onSale().length; if(C) return C.f.name + ' is waiting for you!'; if(!D.works.length && !D.sold) return 'You are an artist! Draw something, choose a price, and sell it to the neighbors.'; if(!n) return 'Your easels are empty. Draw something new!'; if(n < EASELS) return 'You have room for ' + (EASELS - n) + ' more. More art means more customers!'; return 'Your easels are full. If nobody buys, try a lower price.'; }
function shop(say){
  var D = data(); placeShow('🎨 My art shop', kidName() + '’s art', null, say || advice(), function(b){
    var top = el('p', 'stat', '💰 ' + coins() + ' coins     🖼️ ' + D.sold + ' sold'); top.style.cssText = 'font-size:18px;margin:4px 0 6px;white-space:pre-wrap'; b.appendChild(top);
    if(C) plBtn(b, '🔔 Help ' + C.f.name, serve); var c = Math.min(paint(), coins()), ct = c ? ' (' + c + ' 💰 paint)' : ' (free paint today)';
    plBtn(b, '🖼️ Paint a picture' + ct, function(){ begin('pic'); }); plBtn(b, '🐠 Draw a pet' + ct, function(){ begin('pet'); });
    var S = onSale(), K = D.works.filter(function(w){ return !w.sale; }), g; if(S.length){ b.appendChild(el('p', 'eyebrow', 'For sale')); g = el('div', 'grid3'); b.appendChild(g); S.forEach(function(w){ tile(g, w, w.p + ' 💰', function(){ item(w); }); }); }
    if(K.length){ b.appendChild(el('p', 'eyebrow', 'My collection')); g = el('div', 'grid3'); b.appendChild(g); K.forEach(function(w){ tile(g, w, w.by ? 'by ' + w.by : w.t === 'pic' ? 'Picture' : 'Pet', function(){ item(w); }); }); }
    if(typeof peerList === 'function') peerList().forEach(function(q){ if(other(q.role).length) plBtn(b, '👀 See ' + who(q.role) + '’s art', function(){ visit(q.role); }, 'ghost'); });
    if(D.sold || D.out){ var pr = D.inn - D.out; b.appendChild(el('p', 'eyebrow', 'Where the money went')); b.appendChild(el('p', 'note', 'Money in ' + D.inn + ' − paint ' + D.out + ' = ' + (pr >= 0 ? 'profit ' + pr : pr + ', not earned back yet'))); }
  });
}
function item(w){
  placeShow('🎨 My art shop', w.n, null, w.sale ? 'It costs ' + w.p + ' coins. ' + speed(w.p) + '.' : w.t === 'pic' ? 'Hang it at home, or put it out for sale.' : 'Keep this pet, or put it out for sale.', function(b){
    b.appendChild(card(w, 260)); if(w.by) b.appendChild(el('p', 'note', 'Made by ' + w.by));
    if(w.sale){ plBtn(b, '🏷️ Change the price', function(){ price(w); }); plBtn(b, '💛 Keep it', function(){ w.sale = 0; if(C && C.id === w.id) C = null; keep(); item(w); }, 'ghost'); }
    else { plBtn(b, '🏷️ Sell it', function(){ price(w, 'How much should “' + w.n + '” cost?'); });
      if(w.t === 'pet' && window.Pets && Pets.adopt) plBtn(b, '🏡 Take it home as a pet', function(){ if(!Pets.adopt(w.s, w.n)){ placeSay('Your house is full of pets already!'); Audio_.nope(); return; } drop(w); Audio_.great(); toast('💛 ' + w.n + ' is your pet now!'); shop(w.n + ' lives with you now. Tap My pets to take care of it.'); });
      if(w.t === 'pic' && yard(P)) plBtn(b, '🏡 Hang it in my house', function(){ placeLeave(); House.open(P); if(House.hang) House.hang(w.id); });
      var sure = 0, x = plBtn(b, '♻️ Recycle', function(){ if(!sure){ sure = 1; x.textContent = '♻️ Really recycle it?'; return; } unhang(w.id); drop(w); shop('The paper can become something new.'); }, 'ghost'); }
    plBtn(b, '‹ Back', function(){ shop(); }, 'ghost'); });
}
function drop(w){ var L = data().works, i = L.indexOf(w); if(i >= 0) L.splice(i, 1); keep(); }
/* a picture that is sold or for sale cannot hang on the wall too */
function unhang(id){ var H = save.house; if(!H || !H.pics) return; var n = H.pics.length; H.pics = H.pics.filter(function(p){ return !(p.k === 'art' && p.a === id); }); if(H.pics.length !== n && window.House) House.send(); }
/* a look at somebody else's easels */
function visit(role){
  var L = other(role), on = here(role); placeShow('🎨 Art shop', who(role) + '’s art', null, !L.length ? 'Nothing is for sale right now. Come back soon!' : on ? 'Tap the one you like.' : who(role) + ' has to be playing too before you can buy.', function(b){
    b.appendChild(el('p', 'note', 'You have ' + coins() + ' coins.')); var g = el('div', 'grid3'); b.appendChild(g); L.forEach(function(w){ tile(g, w, w.p + ' 💰', function(){ if(on) buy(role, w); else placeSay(who(role) + ' has to be playing too before you can buy.'); }); }); });
}
function buy(role, w){
  placeShow('🎨 Art shop', w.n, null, who(role) + ' made this. It costs ' + w.p + ' coins.', function(b){ b.appendChild(card(w, 260)); var h = coins();
    if(h < w.p) b.appendChild(el('p', 'note', w.p + ' − ' + h + ' = ' + (w.p - h) + ' more coins to go.')); else if(data().works.length >= MAX) b.appendChild(el('p', 'note', 'Your art shelf is full. Sell or recycle something first.'));
    else plBtn(b, '💛 Buy it (' + w.p + ' 💰)', function(){ if(asked && Date.now() - asked.at < 6000) return; asked = {role:role, id:w.id, p:w.p, at:Date.now()}; netBroadcast({k:'art', a:'want', to:role, id:w.id, p:w.p}); placeSay('One moment…'); });
    plBtn(b, '‹ Back', function(){ visit(role); }, 'ghost'); });
}

/* ============================ CUSTOMERS ============================ */
function sold(w, pay){ var D = data(); unhang(w.id); Life.biz().coins += pay; D.sold++; D.inn += pay; drop(w); if(D.sold === 1) Life.remember('art1', '🖼️', 'I sold my first art'); if(D.sold === 10) Life.remember('art10', '🏆', 'I sold ten pieces of art'); }
function tick(dt){
  var D = data(), S; D.last = Date.now(); if(going){ going.t += dt; if(going.t > 5) going = null; }
  if(C){ var w = find(C.id); if(!w || !w.sale){ C = null; return; } C.t += dt; if(C.t > 50 && !open_()){ var f = C.f; C = null; going = {f:f, x:spotX(w), t:0}; sold(w, w.p); toast('🎨 ' + f.name + ' bought “' + w.n + '” and left ' + w.p + ' coins'); Audio_.good(); } return; }
  if(typeof overlay !== 'undefined' && overlay) return; S = onSale();
  S.forEach(function(w){ if(C) return; if(!w.need) w.need = wait(w.p)*(.7 + Math.random()*.6); w.age = (w.age || 0) + dt; if(w.age > w.need) come(w); });
}
function come(w){ C = {f:rnd1(CUST), id:w.id, t:0, x:spotX(w)}; w.age = 0; w.need = 0; Audio_.tone(1318, .14, 'sine', .07); Audio_.tone(1568, .25, 'sine', .07, .12); toast('🔔 ' + C.f.name + ' wants to buy “' + w.n + '”!'); }
/* what the neighbors bought while nobody was playing: never more than two */
function enter(){ C = null; going = null; var D = data(), h = (Date.now() - (D.last || Date.now()))/1000, n = 0, got_ = 0; D.last = Date.now(); onSale().forEach(function(w){ if(n < 2 && h > wait(w.p)*12){ n++; got_ += w.p; sold(w, w.p); } }); send(); if(n) setTimeout(function(){ if(dv2) toast('🎨 While you were away you sold ' + n + (n === 1 ? ' piece' : ' pieces') + ' of art! +' + got_ + ' 💰'); }, 5200); }
/* she takes the money and gives the change */
function serve(){
  var w = C && find(C.id), K = C; if(!w) return shop(); var e = easy(), bill = e ? w.p : w.p < 5 ? 5 : w.p < 10 ? 10 : 20, ans = e ? w.p : bill - w.p, opt = [ans], d, tries = 0, btns = []; K.t = -600;
  while(opt.length < 3){ d = ans + rnd1([-3, -2, -1, 1, 2, 3]); if(d > 0 && opt.indexOf(d) < 0) opt.push(d); } opt.sort(function(a, b){ return a - b; });
  placeShow('🔔 A customer', K.f.name, K.f, e ? 'I would love to buy “' + w.n + '”! How many coins does it cost?' : 'I would love to buy “' + w.n + '”! It costs ' + w.p + '. Here are ' + bill + ' coins. How much change do I get?', function(b){
    b.appendChild(card(w, 200)); var n = el('p', 'stat', e ? new Array(w.p + 1).join('💰') : bill + ' − ' + w.p + ' = ?'); n.style.cssText = 'font-size:26px;margin:4px 0'; b.appendChild(n);
    opt.forEach(function(v){ var x = plBtn(b, e ? String(v) : v + ' 💰', function(){ if(!C || C !== K) return; if(v !== ans){ tries++; Audio_.nope(); placeSay(e ? 'Count the money bags with your finger. How many?' : 'Start at ' + w.p + ' and count up to ' + bill + '. How many steps?'); x.disabled = true; x.style.opacity = .4; if(tries > 1 && window.Help) Help.glow(function(){ return btns[opt.indexOf(ans)]; }); return; }
      if(window.Help) Help.clear(); var tip = tries ? 0 : 1; C = null; going = {f:K.f, x:K.x, t:0}; sold(w, w.p + tip); Audio_.great(); toast('🎨 Sold! +' + w.p + ' 💰' + (tip ? ' and a 1 💰 tip' : '')); placeShow('🎨 Sold!', '“' + w.n + '” has a new home', K.f, (e ? 'Yes, ' + ans + '! ' : bill + ' minus ' + w.p + ' is ' + ans + '. ') + rnd1(LOVE), function(q){ q.appendChild(card(w, 230)); plBtn(q, '🎨 My art shop', function(){ shop(); }); }); }); x.style.fontSize = '22px'; btns.push(x); });
    plBtn(b, 'Not now', function(){ if(C === K) K.t = 0; placeLeave(); }, 'ghost'); }, K.f);
  if(e && window.Help) Help.watch(function(){ return btns[opt.indexOf(ans)]; }, null, 9000);
}

/* ============================ IN TOWN ============================ */
function yard(role){ return TOWN_HOUSES.filter(function(h){ return h.kid === role; })[0] || null; }
function at(role, i){ var h = yard(role); return h ? [h.x + 8 + i*25, 541] : null; }
function spotX(w){ var p = at(P, Math.max(0, onSale().indexOf(w))); return p ? p[0] : 0; }
function kids(){ return TOWN_HOUSES.filter(function(h){ return h.kid; }).map(function(h){ return h.kid; }); }
function shown(role){ return role === P ? onSale() : other(role); }
function nearYard(D){ var b = null, h; kids().forEach(function(r){ h = yard(r); if(shown(r).length && Math.abs(D.x - (h.x + 32)) < 62 && D.y > STREET - 30 && D.y < 600) b = r; }); return b; }
function bar(want, D){ if(D.work !== undefined || D.placing) return; var r = nearYard(D); if(r) want.unshift(r === P ? ['artmine', '🎨 My art shop'] : ['artof:' + r, '🎨 ' + who(r) + '’s art']); if(C) want.unshift(['artbell', '🔔 ' + C.f.name]); }
function act(id){ if(id === 'artmine') shop(); else if(id === 'artbell') serve(); else if(id.slice(0, 6) === 'artof:') visit(id.slice(6)); else if(id === 'shops') shops(); else return false; return true; }
/* all her businesses in one place */
function shops(){
  placeShow('💰 My shops', 'My shops', null, 'You have ' + coins() + ' coins. Which shop do you want to see?', function(b){ var g = el('div', 'grid3'); b.appendChild(g);
    function t(ic, n, s, fn){ var c = el('div', 'tile'); c.appendChild(el('span', 'big', ic)); c.appendChild(document.createTextNode(n)); c.appendChild(el('span', 'cost', s)); c.onclick = function(){ Audio_.blip(700); fn(); }; g.appendChild(c); }
    var B = Life.biz(), D = data(); t('🍋', 'Lemonade', B.cups + ' cups sold', function(){ Life.act('biz'); }); t('🎨', 'Art shop', C ? '🔔 A customer!' : D.sold + ' sold, ' + onSale().length + ' for sale', function(){ shop(); }); });
}
/* people and easels for the 3D town. man() and O come from townlife.js */
function scene(man, O, t){
  kids().forEach(function(r){ shown(r).slice(0, EASELS).forEach(function(w, i){ var p = at(r, i); O.push({k:'art:' + r + ':' + w.id + ':' + w.s.length + ':' + (w.s[0].p[0] || 0), x:p[0], y:p[1], w:w}); }); });
  if(!yard(P)) return; if(C) man(C.x, 519, 0, Math.PI/2, C.f, {ph:t, wave:C.t < 6 && C.t > 0}); if(going) man(going.x - going.t*34, 519 - Math.min(12, going.t*9), 0, Math.PI, going.f, {ph:t, mv:true});
}
/* the easel with the drawing on it, made of little flat ribbons. It looks at the street */
function mesh(M, key, low){
  var k = key.split(':'), w = shown(k[1]).filter(function(q){ return q.id === +k[2]; })[0], N = [0, 0, -1], W = 21, H = 14, y0 = 13; [[-8, -2], [8, -2]].forEach(function(q){ M.stick([q[0], 0, q[1] - 1], [q[0]*.35, 32, 1], .7, '#8a5a34'); }); M.stick([0, 0, 9], [0, 30, 1.5], .7, '#8a5a34'); M.box(-12, 12, y0 - 2, y0 - .6, -3.4, 0, '#8a5a34'); M.box(-W/2 - 1, W/2 + 1, y0 - .6, y0 + H + 1, -1.6, 0, '#a8703f');
  M.quad([-W/2, y0, -1.8], [W/2, y0, -1.8], [W/2, y0 + H, -1.8], [-W/2, y0 + H, -1.8], N, M.col(back(w ? w.t : 'pic'))); if(!w) return;
  thin(w.s, low ? 90 : 170).forEach(function(q, n){ var z = -1.95 - n*.012, hw = Math.max(.22, q.w/1000*W/2), c = M.col(q.c), P0 = null, i; for(i=0; i<q.p.length; i+=2){ var x = W/2 - q.p[i]/1000*W, y = y0 + H - q.p[i+1]/1000*H, a = P0 || [x - .1, y], dx = x - a[0], dy = y - a[1], l = Math.hypot(dx, dy) || 1; dx *= hw/l; dy *= hw/l; if(P0 || q.p.length === 2) M.quad([cx(a[0] - dx*.7 - dy), cy(a[1] - dy*.7 + dx), z], [cx(x + dx*.7 - dy), cy(y + dy*.7 + dx), z], [cx(x + dx*.7 + dy), cy(y + dy*.7 - dx), z], [cx(a[0] - dx*.7 + dy), cy(a[1] - dy*.7 - dx), z], N, c); P0 = [x, y]; } });
  function cx(v){ return Math.max(-W/2, Math.min(W/2, v)); } function cy(v){ return Math.max(y0, Math.min(y0 + H, v)); }
}
function tag(g, x, y, k, w){ var f = Math.round(Math.max(11, Math.min(26, 9*k))), s = w.p + ' 💰'; g.font = '700 ' + f + 'px Comfortaa, sans-serif'; g.textAlign = 'center'; var q = g.measureText(s).width + f; g.fillStyle = 'rgba(255,255,255,.94)'; roundRect(g, x - q/2, y - f, q, f*1.5, f*.4); g.fill(); g.fillStyle = '#12324a'; g.fillText(s, x, y + f*.12); }
function over(g, t, PJ, see){ var D = dv2; kids().forEach(function(r){ shown(r).slice(0, EASELS).forEach(function(w, i){ var p = at(r, i); if(Math.hypot(D.x - p[0], D.y - p[1]) > 230) return; var q = PJ(p[0], p[1], 34); if(q && see(p[0], p[1], 30)) tag(g, q.x, q.y, q.k, w); }); }); }
function flat(g, sx, sy, z){ kids().forEach(function(r){ shown(r).slice(0, EASELS).forEach(function(w, i){ var p = at(r, i), x = sx(p[0]), y = sy(p[1]), W = 24*z, H = 16*z; g.fillStyle = '#a8703f'; g.fillRect(x - W/2 - 2*z, y - H - 2*z, W + 4*z, H + 4*z); g.fillStyle = back(w.t); g.fillRect(x - W/2, y - H, W, H); ink(g, w.s, x - W/2, y - H, W, H); }); }); if(C && yard(P)) Life.person(g, sx(C.x), sy(516), z, C.f, {ph:0, dir:1}); }

var API = window.Art = {pad:'', setup:setup, out:out, made:made, send:send, got:got, ok:ok, ink:ink, back:back, work:find, pics:function(){ return data().works.filter(function(w){ return w.t === 'pic' && !w.sale; }); }, enter:enter, tick:tick, bar:bar, act:act, scene:scene, mesh:mesh, over:over, flat:flat, near:nearYard, _:function(){ return {data:data, C:C, come:come, serve:serve, shop:shop, visit:visit, item:item, price:price, buy:buy, theirs:theirs, at:at, onSale:onSale, wait:wait, shops:shops}; }};
})();
