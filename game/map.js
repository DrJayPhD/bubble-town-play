/* ============================================================
   Bubble Town: the town map behind "Places".

   A drawn map with a picture for every place, a red arrow for
   "you are here", a compass and a scale. Tapping a picture says
   its name, which way it is and how far, and draws the road to
   it. The green button drives (or walks) there.
   New roads and buildings from the city planner show up on it.
   Plain Safari 12 JavaScript.
   ============================================================ */
(function(){
"use strict";
if(window.TownMap) return;
var BLOCK = 350, CAR = 42, WALK = 128, sel = null, told = false, Z = 1, OX = 0, OY = 0, drag = null, moved = 0, spots = [], pins = [], raf = 0, V = null;
function $q(s){ return document.querySelector(s); }
function mk(t, c, x){ var e = document.createElement(t); if(c) e.className = c; if(x !== undefined) e.textContent = x; return e; }
/* the page */
var css = mk('style'); css.textContent = '#lMap .port{width:min(1180px,100%);width:100%;max-width:1180px;padding:14px 18px 16px;overflow:hidden}#lMap .top{display:flex;align-items:center;justify-content:center;margin:0 0 8px;min-height:44px;padding:0 0 0 140px}#lMap .top h2{margin:0;font-size:24px;flex:1}#mapBox{position:relative;margin:0 auto;border-radius:18px;overflow:hidden;border:3px solid #fff7e0;box-shadow:0 8px 24px rgba(0,0,0,.35)}#mapCv{display:block;width:100%;height:100%}' +
  '.pin{position:absolute;width:44px;height:44px;margin:-22px 0 0 -22px;padding:0;border-radius:50%;border:2.5px solid #2c5a78;background:#fff;font-size:24px;line-height:38px;text-align:center;cursor:pointer;box-shadow:0 2px 5px rgba(0,0,0,.35)}.pin.home{border-color:#c2405f;background:#ffe3ea}.pin.on{border-color:#e8334a;background:#ffe08a;transform:scale(1.25);z-index:3}.pin.sm{width:34px;height:34px;margin:-17px 0 0 -17px;font-size:18px;line-height:28px}' +
  '#mapCard{display:flex;align-items:center;min-height:84px;margin:10px 0 0}#mapCard .ic{font-size:44px;width:64px;flex:none;text-align:center}#mapCard .tx{flex:1;min-width:0}#mapCard .tx b{display:block;font-family:Comfortaa,sans-serif;font-size:21px;color:#eaf9ff}#mapCard .tx span{display:block;font-size:16px;font-weight:700;color:#ffd479;margin-top:2px}#mapCard .go{flex:none;display:flex;flex-wrap:wrap;justify-content:flex-end;max-width:52%}#mapCard .go .btn{margin:4px 0 4px 8px}#mapBox{touch-action:none;background:#cfe8b4;cursor:grab}#mapZ{position:absolute;right:10px;bottom:10px;z-index:4;display:flex;flex-direction:column}#mapZ button{width:48px;height:48px;margin-top:8px;border-radius:14px;border:2px solid #2c5a78;background:#fff;color:#1c3a4c;font:800 26px Nunito,sans-serif;line-height:1;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.35);padding:0}' +
  '#lMap.sm{padding:0!important}#lMap.sm .port{padding:0;max-width:none;border-radius:0;height:100%;max-height:none;border:0}#lMap.sm .top{display:none}#lMap.sm #mapBox{border-radius:0;border:0}#lMap.sm #mapCard{position:absolute;left:10px;left:max(10px,env(safe-area-inset-left));right:76px;bottom:10px;bottom:max(10px,env(safe-area-inset-bottom));min-height:0;margin:0;padding:6px 12px 6px 4px;border-radius:16px;background:rgba(3,24,43,.88);z-index:5}#lMap.sm #mapCard .ic{font-size:30px;width:48px}#lMap.sm #mapCard .tx b{font-size:16px}#lMap.sm #mapCard .tx span{font-size:13px}#lMap.sm #mapCard .go .btn{font-size:15px;padding:10px 14px}#lMap.sm .pin{margin:-20px 0 0 -20px;width:40px;height:40px;font-size:21px;line-height:35px}';
document.head.appendChild(css);
var lay = mk('div', 'layer'); lay.id = 'lMap'; lay.innerHTML = '<div class="scrim"></div><div class="port"><div class="top"><h2>🗺️ Town map</h2></div><div id="mapBox"><canvas id="mapCv"></canvas><div id="mapZ"></div></div><div id="mapCard"></div></div>'; document.body.appendChild(lay);
var hid = mk('button'); hid.id = 'mapOut'; hid.hidden = true; hid.type = 'button'; hid.onclick = function(){ close(); }; lay.appendChild(hid);
EXITS.lMap = 'mapOut';

/* ============================ WHAT IS ON IT ============================ */
var SHORT = {fair:'Fair', movies:'Movies', rest:'Rest stop', camp:'Camp', farm:'Farm', repair:'Repair shop', willow:'Willow Creek', chapel:'Chapel', north:'Northside', nicholas:'St. Nicholas', bottles:'Bottling plant', cookies:'Cookies', barrel:'Big Barrel', diner:'Diner', toys:'Toys', hardware:'Hardware', bank:'Bank', college:'College', lab:'Space lab', pad:'Launch pad', reef:'Under the sea', holiday:'Holidays', gym:'Gym', salon:'Salon', grocery:'Grocery', gas:'Gas', icecream:'Ice cream', records:'Records', cars:'Car shop', police:'Police'};
function start(k){ var P = Metro.ROAD.filter(function(r){ return r.trk === k; })[0].P[0]; return [Math.round(P.x), Math.round(P.y)]; }
function list(){
  var L = [], g = window.Garage ? Garage.spots() : [];
  function add(id, ic, n, s, x, y, stop, o){ var q = {id:id, ic:ic, n:n, s:s, x:x, y:y, stop:stop}; for(var k in o || {}) q[k] = o[k]; L.push(q); }
  add('home', '🏠', 'Home', 'Home', 515, 205, [570, 335], {home:1}); add('harbor', '⚓', 'The harbor', 'Harbor', 1920, 1372, [1900, 1370]);
  PLACES.forEach(function(p){ add(p.id, p.ic, p.name, SHORT[p.id] || p.name, p.x + p.w/2, p.y + p.h/2, p.stop, {metro:!!p.metro}); });
  if(window.Metro) [['trail', '⛰️', 'Off-road trail', 2], ['oval', '🏁', 'Speedway: drive in', 1]].forEach(function(q){ var p = start(q[3]); add(q[0], q[1], q[2], q[0] === 'oval' ? 'Speedway' : 'Trail', p[0], p[1], p, {metro:1}); });
  if(window.House) TOWN_HOUSES.forEach(function(h){ if(!h.kid) return; var a = g.filter(function(s){ return s.id === h.kid; })[0]; add('h:' + h.kid, '🏡', House.title(h.kid), window.Tags ? Tags.who(h.kid) : 'House', h.x + h.w/2, h.y + h.h/2, h.stop, {gar:a && a.stop}); });
  if(window.Train) Train.ST.forEach(function(q){ add('rail:' + q.id, '🚂', q.n, q.id === 'harbor' ? 'Pier train' : q.n.split(' ')[0], q.pin[0] + (q.id === 'harbor' ? 70 : 0), Math.min(q.pin[1], 1490), q.stop); });
  if(window.Hwy) Hwy.EX.forEach(function(e, i){ if(e.t) add('hwy:' + i, '🛣️', 'Highway: exit ' + e.no + ', ' + e.st, '', e.post[0], e.post[1], e.t, {sm:1}); });
  add('rosa', '🌹', FOLKS.rosa.name, 'Mrs. Rosa', 255, 315, FOLKS.rosa.stop); add('kims', '⚽', FOLKS.kims.name, 'The Kims', 335, 665, FOLKS.kims.stop); add('ivan', '🍵', FOLKS.ivan.name, 'Ivan', 1025, 315, FOLKS.ivan.stop);
  if(window.City){ var C = City.city(); Object.keys(C.lots).forEach(function(id){ var l = City.LOTS[id], k = City.KINDS[C.lots[id]], s = null; if(!l || !k) return; Object.keys(l.rd).forEach(function(r){ if(!s && C.roads[r]) s = l.rd[r]; }); if(!s) return; add('l:' + id, k.ic, k.n, k.n, l.x + l.w/2, l.y + (l.y === 325 ? 0 : l.h/2), C.lots[id] === 'pets' && window.Pets && Pets.stop() || s); }); }
  if(window.Deep){ var h = Deep.closest(); if(h) add('hole', '🕳️', 'Secret way to the sea', '', h.x, h.y, h.stop, {sm:1}); }
  return L;
}
function bounds(){ if(window.Metro){ var M = Metro.LIM; spots.forEach(function(s){ s.px = s.x; }); return {x0:M[0] - 60, x1:M[2] + 60, y0:M[1] - 40, y1:M[3]}; } var x1 = 2430, i; ROADS.forEach(function(r){ x1 = Math.max(x1, r.x2 + 90); }); spots.forEach(function(s){ if(s.id !== 'rail:meadow') x1 = Math.max(x1, s.x + 120); }); spots.forEach(function(s){ s.px = s.id === 'rail:meadow' ? Math.min(s.x, x1 - 85) : s.id === 'rail:sunset' ? -90 : s.x; }); return {x0:window.Train ? -170 : 20, x1:x1, y0:-200, y1:window.Train ? 1590 : 1550}; }
/* the way there along the roads */
function way(s){ var P = window.Metro && Metro.way(dv2.x, dv2.y, s.stop[0], s.stop[1]); if(P) return P; return roadPath(dv2.x, dv2.y, s.stop[0], s.stop[1]); }
function length(P){ var n = 0, i; for(i=1; i<P.length; i++) n += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return n; }
var DIR = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'];
function info(s){
  var d = length(s.way), b = Math.round(d/BLOCK), sec = Math.max(5, Math.round(d/(dv2.foot ? WALK : d > 2600 ? 230 : d > 1200 ? 110 : CAR)/5)*5), here = d < 40;
  if(here) return {here:1, t:'You are here already!', say:'You are here already!'};
  var dir = DIR[(Math.round(Math.atan2(s.y - dv2.y, s.x - dv2.x)/(Math.PI/4)) + 8) % 8], bl = b < 1 ? 'less than 1 block' : b === 1 ? 'about 1 block' : 'about ' + b + ' blocks';
  var tm = sec < 60 ? sec + ' seconds' : sec < 90 ? '1 minute' : Math.round(sec/60) + ' minutes';
  return {t:'🧭 ' + dir.charAt(0).toUpperCase() + dir.slice(1) + '  ·  ' + bl + '  ·  ' + (dv2.foot ? '🚶 ' : '🚗 ') + tm, say:'It is ' + dir.replace('-', ' ') + ' of you, ' + bl + ' away. That takes about ' + tm + '.'};
}

/* ============================ OPEN AND TAP ============================ */
function open(){
  if(!dv2) return; dv2.v = 0; sel = null; spots = list(); openLayer('lMap'); Z = 0; fit(); card();
  sayEn(told ? 'Where do you want to go?' : 'This is a map of our town. It shows the town from above, the way a bird sees it. You are the red arrow. Tap a picture to see how far it is. You can slide the map with your finger, and make it bigger with the plus button.'); told = true;
  cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
}
function close(){ sel = null; cancelAnimationFrame(raf); placeLeave(); }
/* a phone gets the whole screen for the map, and it starts close to you. An iPad starts with the whole town */
function fit(){
  var B = bounds(), small = Math.min(innerWidth, innerHeight) < 560, w = B.x1 - B.x0, h = B.y1 - B.y0, W = small ? innerWidth : Math.min(1140, innerWidth - 76), H = small ? innerHeight : innerHeight - (innerHeight > innerWidth ? 330 : 236), k = Math.min(W/w, H/h), box = $q('#mapBox'), cv_ = $q('#mapCv'), r = Math.min(2, window.devicePixelRatio || 1), first = !Z; lay.classList[small ? 'add' : 'remove']('sm');
  if(!small && H > W*.9){ H = Math.min(H, W); }
  if(first) Z = window.Metro ? Math.max(1, small ? .3/k : Math.min(W/2900, H/1800)/k) : small ? Math.max(1, .3/k) : 1; var bw = small ? W : Math.round(Math.max(w*k, Math.min(W, 700))), bh = small ? H : Math.round(Math.max(h*k, Math.min(H, 420)));
  V = {b:B, k0:k, k:k*Z, w:bw, h:bh, r:r, small:small}; box.style.width = V.w + 'px'; box.style.height = V.h + 'px'; cv_.width = V.w*r; cv_.height = V.h*r; if(first) look(dv2.x, dv2.y); hold();
  pins.forEach(function(p){ p.remove(); }); pins = spots.map(function(s){ var b = mk('button', 'pin' + (s.home || s.id.indexOf('h:') === 0 ? ' home' : '') + (sel === s ? ' on' : ''), s.ic); b.type = 'button'; b.setAttribute('aria-label', s.n); b.onclick = function(){ if(moved < 12) tap(s); }; box.appendChild(b); return b; }); place();
}
function place(){ pins.forEach(function(p, i){ var s = spots[i]; p.style.left = X(s.px) + 'px'; p.style.top = Y(s.y) + 'px'; p.hidden = hush(s); p.classList[s.sm || V.k < .22 ? 'add' : 'remove']('sm'); }); }
/* very far away there is no room for every little shop */
function hush(s){ return V.k < .19 && s !== sel && !s.home && !s.metro && !{airport:1, reef:1}[s.id]; }
function look(x, y){ OX = (x - V.b.x0)*V.k - V.w/2; OY = (y - V.b.y0)*V.k - V.h/2; }
/* never slide off the edge of the town */
function hold(){ var mw = (V.b.x1 - V.b.x0)*V.k, mh = (V.b.y1 - V.b.y0)*V.k, pad = V.small ? 90 : 0; OX = mw <= V.w ? (mw - V.w)/2 : clamp(OX, 0, mw - V.w); OY = mh + pad <= V.h ? (mh - V.h)/2 : clamp(OY, 0, mh + pad - V.h); }
function zoomTo(z, cx, cy){ z = clamp(z, 1, 1.4/V.k0); if(cx === undefined){ cx = V.w/2; cy = V.h/2; } var wx = (OX + cx)/V.k, wy = (OY + cy)/V.k; Z = z; V.k = V.k0*Z; OX = wx*V.k - cx; OY = wy*V.k - cy; hold(); place(); }
[['+', 'Bigger', 1.5], ['−', 'Smaller', 1/1.5], ['📍', 'Find me', 0]].concat(window.Metro ? [['🌍', 'The whole land', -1]] : []).forEach(function(q){ var b = mk('button', '', q[0]); b.type = 'button'; b.setAttribute('aria-label', q[1]); b.onclick = function(){ Audio_.blip(760); if(q[2] < 0) zoomTo(1); else if(q[2]) zoomTo(Z*q[2]); else { if(V.k < .4) zoomTo(.45/V.k0); look(dv2.x, dv2.y); hold(); place(); } }; $q('#mapZ').appendChild(b); });
/* one finger slides the map, two fingers make it bigger or smaller */
(function(){
  var box = $q('#mapBox'), two = 0; function at(p){ var r = box.getBoundingClientRect(); return [p.clientX - r.left, p.clientY - r.top]; }
  function go(p){ drag = {x:p[0], y:p[1]}; } function slide(p){ if(!drag) return; var dx = p[0] - drag.x, dy = p[1] - drag.y; moved += Math.abs(dx) + Math.abs(dy); OX -= dx; OY -= dy; drag.x = p[0]; drag.y = p[1]; hold(); place(); }
  function pinch(e){ var a = at(e.touches[0]), b = at(e.touches[1]), d = Math.hypot(a[0] - b[0], a[1] - b[1]); if(two) zoomTo(Z*d/two, (a[0] + b[0])/2, (a[1] + b[1])/2); two = d; moved += 20; }
  box.addEventListener('touchstart', function(e){ if(e.touches.length === 1){ moved = 0; go(at(e.touches[0])); } else { drag = null; two = 0; pinch(e); } }, {passive:true});
  box.addEventListener('touchmove', function(e){ e.preventDefault(); if(e.touches.length > 1) pinch(e); else slide(at(e.touches[0])); }, {passive:false});
  box.addEventListener('touchend', function(e){ two = 0; drag = null; if(e.touches.length === 1) go(at(e.touches[0])); });
  box.addEventListener('mousedown', function(e){ moved = 0; go(at(e)); }); addEventListener('mousemove', function(e){ if(drag && overlay === 'lMap'){ if(e.buttons) slide(at(e)); else drag = null; } }); addEventListener('mouseup', function(){ drag = null; });
  box.addEventListener('wheel', function(e){ e.preventDefault(); var p = at(e); zoomTo(Z*(e.deltaY < 0 ? 1.12 : 1/1.12), p[0], p[1]); }, {passive:false});
})();
function X(x){ return (x - V.b.x0)*V.k - OX; } function Y(y){ return (y - V.b.y0)*V.k - OY; }
function tap(s){ Audio_.blip(820); sel = s; s.way = way(s); pins.forEach(function(p, i){ p.classList.toggle('on', spots[i] === s); }); card(); sayEn(s.n + '. ' + info(s).say); }
/* a building: go all the way in. Everything else: just go there */
function target(s){ if(s.id.indexOf('h:') === 0) return {k:'house', id:s.id.slice(2)}; if(s.id.indexOf('l:') === 0) return {k:'lot', id:s.id.slice(2)}; return PLACES.some(function(p){ return p.id === s.id; }) ? {k:'place', id:s.id} : null; }
function card(){
  var c = $q('#mapCard'); c.innerHTML = ''; var i = mk('div', 'ic', sel ? sel.ic : '👆'), x = mk('div', 'tx'), g = mk('div', 'go'), f = sel && info(sel); c.appendChild(i); c.appendChild(x); c.appendChild(g);
  x.appendChild(mk('b', '', sel ? sel.n : 'Where do you want to go?')); x.appendChild(mk('span', '', sel ? f.t : 'You are the red arrow. Tap a picture on the map.'));
  if(!sel) return; function go(t, stop, cls, inn){ plBtn(g, t, function(){ var s = sel, q = inn && target(s); close(); if(q) return Menu.goIn(q); driveTo(stop[0], stop[1], s.ic + ' Driving to ' + s.n); }, cls).classList.remove('sm'); }
  if(!f.here) go(dv2.foot ? '🚶 Walk there' : '🚗 Drive there', sel.stop, 'gold', 1); if(sel.gar && !dv2.foot) go('🔧 To the garage', sel.gar, 'ghost');
}

/* ============================ DRAWING ============================ */
function loop(t){ if(overlay !== 'lMap' || !dv2) return; raf = requestAnimationFrame(loop); if(window.LEGACY && t - (loop.t || 0) < 60) return; loop.t = t; draw(t/1000); }
function draw(t){
  var g = $q('#mapCv').getContext('2d'), k = V.k, C = window.City ? City.city() : {roads:{}, lots:{}}, i; g.setTransform(V.r, 0, 0, V.r, 0, 0); g.lineCap = 'round'; g.lineJoin = 'round';
  g.fillStyle = '#cfe8b4'; g.fillRect(0, 0, V.w, V.h); g.fillStyle = '#f3e2b0'; g.fillRect(0, Y(1262), V.w, V.h); g.fillStyle = '#8fd3ee'; g.fillRect(0, Y(1440), V.w, V.h);
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; for(i=0; i*46<V.w; i++){ g.beginPath(); g.arc(i*46 + 23 + Math.sin(t)*4, Y(1486), 9, .3, 2.84); g.stroke(); }
  PLACES.forEach(function(p){ if(p.id === 'park'){ g.fillStyle = '#a5d67f'; roundRect(g, X(p.x), Y(p.y), p.w*k, p.h*k, 8); g.fill(); } });
  if(window.Metro) Metro.LAWN.forEach(function(q){ g.fillStyle = q[4]; g.fillRect(X(q[0]), Y(q[1]), q[2]*k, q[3]*k); });
  function block(b, c){ g.fillStyle = c; roundRect(g, X(b.x), Y(b.y), b.w*k, b.h*k, 4); g.fill(); g.strokeStyle = 'rgba(70,60,40,.35)'; g.lineWidth = 1; g.stroke(); }
  TOWN_HOUSES.forEach(function(h){ block(h, h.c); }); PLACES.forEach(function(p){ if(p.id !== 'park') block(p, '#efe6d2'); }); if(window.Metro) Metro.BLD.forEach(function(b){ block(b, '#f3ead8'); }); Object.keys(C.lots).forEach(function(id){ if(City.LOTS[id] && City.KINDS[C.lots[id]]) block(City.LOTS[id], '#efe6d2'); });
  g.fillStyle = '#c9ccd0'; g.fillRect(X(1740), Y(1300), 360*k, 130*k);
  function line(P, w, c, dash){ g.strokeStyle = c; g.lineWidth = w; g.setLineDash(dash || []); g.beginPath(); P.forEach(function(p, j){ g[j ? 'lineTo' : 'moveTo'](X(p[0]), Y(p[1])); }); g.stroke(); g.setLineDash([]); }
  if(window.Train) Train.onMap(function(L){ L.push(L[0]); line(L, 5, '#6b5a48'); line(L, 3, '#ffffff', [5, 6]); }, function(x, y, c){ g.fillStyle = c; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(X(x), Y(y), 7, 0, 7); g.fill(); g.stroke(); });
  if(window.Metro) Metro.onMap(line, k); var rw = Math.max(window.Metro ? 4 : 9, 58*k); ROADS.forEach(function(r){ line([[r.x1, r.y1], [r.x2, r.y2]], (r.name ? rw : rw*.6) + 3, '#8b8f96'); }); ROADS.forEach(function(r){ line([[r.x1, r.y1], [r.x2, r.y2]], r.name ? rw : rw*.6, '#ffffff'); });
  if(sel && sel.way){ line(sel.way, rw*.55, '#e8334a', [2, rw*.95]); }
  // the names of the roads, written along them
  g.fillStyle = '#4a5560'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 ' + Math.round(Math.max(10, Math.min(14, rw*.78))) + 'px Nunito, sans-serif';
  ROADS.forEach(function(r){ if(!r.name || k < .19) return; var hor = r.y1 === r.y2, len = (hor ? r.x2 - r.x1 : r.y2 - r.y1)*k; if(g.measureText(r.name).width > len*.8) return; g.save(); g.translate(X(hor ? r.x1 + (r.x2 - r.x1)*({'Coast Road':.54, 'Maple Lane':.52, 'Market Street':.7, 'Hill Road':.42}[r.name] || .5) : r.x1), Y(hor ? r.y1 : r.y1 + (r.y2 - r.y1)*(r.name === 'Main Street' ? .81 : .5))); if(!hor) g.rotate(-Math.PI/2); g.fillText(r.name, 0, 1); g.restore(); });
  g.textBaseline = 'alphabetic'; g.font = '800 ' + (V.k > .3 ? 13 : 11) + 'px Nunito, sans-serif'; g.lineWidth = 3.5; g.strokeStyle = 'rgba(255,255,255,.92)'; g.fillStyle = '#243c4c'; var ph = V.k < .22 ? 17 : 22; spots.forEach(function(s){ if(!s.s || hush(s) || V.k < .15 && s.metro && sel !== s) return; var y = Y(s.y) + ph + (sel === s ? 18 : 13); g.strokeText(s.s, X(s.px), y); g.fillText(s.s, X(s.px), y); });
  // the compass and the scale, on the water side
  var cx = V.w - (V.small ? 50 : 40), cy = V.small ? 50 : 42; g.fillStyle = 'rgba(255,255,255,.88)'; g.beginPath(); g.arc(cx, cy, 33, 0, 7); g.fill(); [['N', 0], ['E', 1], ['S', 2], ['W', 3]].forEach(function(q){ var a = q[1]*Math.PI/2, ux = Math.sin(a), uy = -Math.cos(a); g.fillStyle = q[1] ? '#7d8a94' : '#e8334a'; g.beginPath(); g.moveTo(cx + ux*17, cy + uy*17); g.lineTo(cx + uy*5, cy - ux*5); g.lineTo(cx - uy*5, cy + ux*5); g.fill(); g.font = '800 12px Nunito, sans-serif'; g.fillText(q[0], cx + ux*25, cy + uy*25 + 4); });
  g.strokeStyle = '#243c4c'; g.lineWidth = 3; var sx = V.small ? V.w - 74 - BLOCK*k : 16, sy = V.small ? 34 : V.h - 14, sw = BLOCK*k; g.beginPath(); g.moveTo(sx, sy - 6); g.lineTo(sx, sy); g.lineTo(sx + sw, sy); g.lineTo(sx + sw, sy - 6); g.stroke(); g.fillStyle = '#243c4c'; g.fillText('1 block', sx + sw/2, sy - 6);
  // the others who are in town, then you
  if(Net.st === 'on') peerList().forEach(function(p){ var f = p.s; if(f.sc !== 'drive' || f.fx === null || f.fx === undefined) return; var x = X(f.fx), y = Y(f.fy); g.fillStyle = '#7a4fd0'; g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); g.stroke(); g.lineWidth = 3.5; g.strokeText(f.nm, x, y - 13); g.fillText(f.nm, x, y - 13); });
  var a = dv2.a, px = X(clamp(dv2.x, V.b.x0 + 24, V.b.x1 - 24)), py = Y(clamp(dv2.y, V.b.y0 + 24, V.b.y1 - 24)), pu = 1 + Math.sin(t*4)*.12; g.fillStyle = 'rgba(232,51,74,.22)'; g.beginPath(); g.arc(px, py, 21*pu, 0, 7); g.fill(); g.save(); g.translate(px, py); g.rotate(a); g.fillStyle = '#e8334a'; g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(15, 0); g.lineTo(-10, 10); g.lineTo(-5, 0); g.lineTo(-10, -10); g.closePath(); g.fill(); g.stroke(); g.restore();
}
addEventListener('resize', function(){ if(overlay === 'lMap' && dv2){ fit(); } });
window.TownMap = {open:open, close:close, _:function(){ return {spots:spots, sel:sel, V:V, tap:tap, info:info, way:way, length:length}; }};
})();
