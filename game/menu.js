/* ============================================================
   Bubble Town: less on the screen while you play.

   MENU     one small button holds the choices you do not need
            all the time. The map has its own button.
   HERE     what you can do right here is a big button at the
            bottom, in the middle
   GO IN    tap a building: drive there, park, hop out, walk to
            the door and go in, all by itself
   HOP OUT  when the car is parked, you get out
   Plain Safari 12 JavaScript.
   ============================================================ */
(function(){
"use strict";
if(window.Menu) return;
var IN = {places:1, home:1, harbor:1, honk:1, find:1, jobs:1, shops:1, mem:1, bike:1, scoot:1, walk:1, call:1, sleigh:1, mypets:1, lights:1, cplan:1, timeset:1}, items = [], hop = 0, aim = null, stats = {};
function $q(s){ return document.querySelector(s); }
function mk(t, c, x){ var e = document.createElement(t); if(c) e.className = c; if(x !== undefined) e.textContent = x; return e; }
var css = mk('style'); css.textContent = 'body.drv #chipBack,body.drv #chipChart,body.drv #togetherBar .emo{display:none!important}body.drv #hud{justify-content:center}body.drv #chipPearls{padding:5px 12px;font-size:14px}body.drv #boatBar{top:10px;top:max(10px,env(safe-area-inset-top))}body.drv .cityTools{top:10px!important;top:max(10px,env(safe-area-inset-top))!important}body.drv #togetherBar.town{top:122px}' +
  '#boatBar .mb{width:50px;height:50px;padding:0!important;border-radius:50%!important;font-size:24px!important;justify-content:center;line-height:1}#boatBar .here{position:fixed;left:12px;right:12px;bottom:16px;bottom:max(16px,env(safe-area-inset-bottom));display:flex;justify-content:center;flex-wrap:wrap;pointer-events:none}#boatBar .here .chip{margin:0 6px 6px!important;font-size:18px!important;padding:13px 20px!important;background:linear-gradient(180deg,#ffe9b0,#ffc94f)!important;color:#3a2a10;box-shadow:0 5px 0 #b8871f,0 10px 20px rgba(2,14,26,.4)}' +
  '@media(max-height:500px){#boatBar .here{bottom:8px;left:195px;right:235px;flex-wrap:nowrap}#boatBar .here .chip{font-size:14px!important;padding:9px 13px!important;margin:0 4px 4px!important;white-space:nowrap}#boatBar .mb{width:44px;height:44px;font-size:21px!important}.cityTools .chip{min-width:44px!important;padding:5px 7px!important}.cityTools .t{display:none}body.drv #togetherBar.town{top:112px}}@media(max-width:700px){#boatBar .here{bottom:165px;left:6px;right:6px;flex-wrap:nowrap}#boatBar .here .chip{font-size:14px!important;padding:10px 13px!important;margin:0 4px!important}}' +
  '#lMenu .port{max-width:760px;width:100%}#lMenu .top{padding-left:140px;min-height:44px;margin:0 0 6px}#lMenu .top h2{margin:0;font-size:24px}#lMenu .st{margin:0 0 12px;font-weight:700;font-size:15px;color:#ffd479;line-height:1.7}#lMenu .gr{display:flex;flex-wrap:wrap;margin:0 -5px}#lMenu .gr button{flex:1 1 150px;max-width:240px;margin:5px;min-height:74px;border-radius:18px;border:1.5px solid rgba(125,240,255,.25);background:rgba(4,28,46,.6);color:#eaf9ff;font:700 16px Comfortaa,sans-serif;cursor:pointer;padding:8px}#lMenu .gr button span{display:block;font-size:28px;margin-bottom:3px}#lMenu .em{display:flex;margin-top:10px}#lMenu .em button{width:52px;height:52px;margin-right:10px;border-radius:50%;border:0;font-size:24px;background:rgba(255,255,255,.14)}@media(max-height:500px){#lMenu .gr button{min-height:56px;font-size:14px;flex-basis:120px;padding:5px}#lMenu .gr button span{font-size:22px;margin:0}}';
document.head.appendChild(css);
var lay = mk('div', 'layer'); lay.id = 'lMenu'; lay.innerHTML = '<div class="scrim"></div><div class="port"><div class="top"><h2>☰ Menu</h2></div><div class="st"></div><div class="gr"></div><div class="em"></div></div>'; document.body.appendChild(lay);
var hid = mk('button'); hid.id = 'menuOut'; hid.hidden = true; hid.type = 'button'; hid.onclick = function(){ placeLeave(); }; lay.appendChild(hid); EXITS.lMenu = 'menuOut';

/* what stays on the screen, and what goes into the menu */
function sort(want, D){
  items = []; if(D.work !== undefined || D.placing || (want[0] && want[0][0] === '')) return {menu:0, here:want}; var here = [], max = Math.min(VW, VH) < 560 ? 2 : 3;
  want.forEach(function(w){ if(w[0] === 'out' && Math.abs(D.v) > 6) return; if(w[0] === 'out' && !D.veh && !Park.lotAt(D.x, D.y) && !arrived(D)){ items.push(w); return; } if(w[0] === 'enter' && D.at && D.at.name) w = ['enter', (D.at.ic || '🚪') + ' Go in: ' + D.at.name]; if(IN[w[0]] || (w[0] === 'biz' && w[1].indexOf('Lemonade') > 0) || (w[0] === 'play_slide' && w[1].indexOf('Playground') > 0)) items.push(w); else if(here.length < max) here.push(w); else items.push(w); });
  return {menu:1, here:here};
}
function key(s){ return (s.menu ? 'm' : '') + s.here.map(function(w){ return w[1]; }).join(); }
function paint(bar, s){
  function round(ic, name, fn){ var b = mk('button', 'chip mb', ic); b.type = 'button'; b.setAttribute('aria-label', name); b.onclick = function(e){ e.stopPropagation(); Audio_.blip(700); fn(); }; bar.appendChild(b); }
  if(s.menu){ round('☰', 'Menu', open); round('🗺️', 'Town map', function(){ driveAction('places'); }); } if(!s.here.length) return; var h = mk('div', 'here'); bar.appendChild(h);
  s.here.forEach(function(w){ var b = mk('button', 'chip', w[1]); b.type = 'button'; b.onclick = function(e){ e.stopPropagation(); aim = null; driveAction(w[0]); }; h.appendChild(b); });
}
/* everything outside of the old town */
function around(){ placeShow('🌆 Big town', 'Where to?', null, 'The town grew! Pick a place, and the car knows the way.', function(b){ var g = mk('div', 'grid3'); b.appendChild(g); Metro.MP.concat([{ic:'⛰️', name:'Off-road trail', far:2}, {ic:'🏁', name:'Speedway', far:1}]).forEach(function(p){ var t = mk('div', 'tile'), i = mk('span', 'big', p.ic); t.appendChild(i); t.appendChild(document.createTextNode(p.name)); t.onclick = function(){ Audio_.blip(760); placeLeave(); if(p.far){ var r = Metro.ROAD.filter(function(q){ return q.trk === p.far; })[0].P[0]; driveTo(r.x, r.y, p.ic + ' Driving to the ' + p.name.toLowerCase()); } else goIn({k:'place', id:p.id}); }; g.appendChild(t); }); }); }
/* straight to the ramp. From there she drives herself */
function freeway(){ var D = dv2, p; if(!D) return; if(D.foot) Life.toCar(); D = dv2; p = Metro.pos(Metro.get('Wc0'), 40, 0); var q = Metro.pos(Metro.get('Wc0'), 70, 0); D.x = p.x; D.y = p.y; D.a = Math.atan2(q.y - p.y, q.x - p.x); D.v = 120; D.h = D.vh = D.g0 = 0; D.deck = ''; D.auto = D.goal = null; Trouble.enter(); if(window.Town3D) Town3D.reset(); toast('🛣️ Up the ramp, and then full speed!'); }
function open(){
  var D = dv2, L = [], g = lay.querySelector('.gr'), e = lay.querySelector('.em'), st = lay.querySelector('.st'); if(!D) return; D.v = 0; aim = null; var life = Life.saved(), c = City.city(), s = '';
  for(var i=0; i<5; i++) s += i < life.stars ? '★' : '☆'; st.textContent = '🫧 ' + save.pearls + ' pearls   💰 ' + Life.biz().coins + ' coins   🧱 ' + (c.br || 0) + ' bricks   Kindness ' + s;
  function cut(t){ var k = t.indexOf(' '); return k > 0 && k < 5 ? [t.slice(0, k), t.slice(k + 1)] : ['▫️', t]; }
  items.forEach(function(w){ var q = cut(w[1]); if(w[0] === 'home') q[1] = 'Drive home'; L.push([q[0], q[1], function(){ driveAction(w[0]); }]); });
  if(window.Play && !items.some(function(w){ return w[0] === 'play_slide'; }) && !D.veh) L.push(['🌳', 'Playground', function(){ if(Math.hypot(D.x - 2184, D.y - 893) < 300) Play.go('slide'); else goIn({k:'play'}); }]);
  if(!D.veh) L.push(['🏮', 'Lantern Reef', function(){ goIn({k:'place', id:'reef'}); }], ['🌑', 'Moon town', function(){ Moon.start(); }], ['🎁', 'Holiday shop', function(){ goIn({k:'place', id:'holiday'}); }], ['🕹️', 'Arcade', function(){ goIn({k:'place', id:'arcade'}); }], ['💼', 'Job center', function(){ Jobs.open(); }], ['🏁', 'Raceway', function(){ goIn({k:'place', id:'race'}); }], ['🌆', 'Big town', around], ['🛣️', 'Freeway', freeway], ['🎓', 'Highway school', Hwy.go]); if(Rink.winter() && !D.veh) L.push(['⛸️', 'Ice skating', Rink.go]); L.push(['🏗️', 'Build the town', City.planner], ['👕', 'My look', function(){ Looks.open(P); }], ['🔊', 'Sounds', Amb.panel], ['⭐', 'My chart', function(){ $q('#chipChart').click(); }], ['🏠', 'Leave the town', function(){ $q('#chipBack').click(); }]);
  g.innerHTML = ''; L.forEach(function(q){ var b = mk('button'); b.type = 'button'; b.appendChild(mk('span', '', q[0])); b.appendChild(document.createTextNode(q[1])); b.onclick = function(){ Audio_.blip(760); placeLeave(); q[2](); }; g.appendChild(b); });
  e.innerHTML = ''; if(Net.st === 'on' && peerList().length) ['👋', '❤️', '⭐', '😂'].forEach(function(x){ var b = mk('button', '', x); b.type = 'button'; b.onclick = function(){ netEmote(x); placeLeave(); }; e.appendChild(b); });
  openLayer('lMenu');
}
/* a number on the screen shows for a moment when it changes, then it goes away */
function fresh(k, v){ var s = stats[k], t = performance.now(); if(!s){ stats[k] = {v:v, t:-1e9}; return false; } if(s.v !== v){ s.v = v; s.t = t; } return t - s.t < 5000; }

/* ============================ HOP OUT, GO IN ============================ */
function parked(){ hop = .7; }
function spot(a){
  var p, s; if(a.k === 'place'){ p = PLACES.filter(function(q){ return q.id === a.id; })[0]; return p && {b:p, stop:p.stop, n:p.name, ic:p.ic}; }
  if(a.k === 'spot') return {b:{x:a.x, y:a.y, w:0, h:0}, stop:a.stop, n:a.n, ic:a.ic};
  if(a.k === 'house'){ p = TOWN_HOUSES.filter(function(q){ return q.kid === a.id; })[0]; return p && {b:p, stop:p.stop, n:House.title(a.id), ic:'🏡'}; }
  if(a.k === 'garage'){ p = Garage.spots().filter(function(q){ return q.id === a.id; })[0]; return p && {b:p, stop:p.stop, n:Garage.name(a.id), ic:'🔧'}; }
  if(a.k === 'lot'){ p = City.LOTS[a.id]; s = City.stop(a.id); var K = City.KINDS[City.city().lots[a.id]]; return p && s && K && {b:p, stop:s, n:K.n, ic:K.ic}; }
  p = PLACES.filter(function(q){ return q.id === 'park'; })[0]; return {b:p, stop:p.stop, n:'the playground', ic:'🌳'};
}
function gap(D, b){ return Math.hypot(D.x - clamp(D.x, b.x, b.x + b.w), D.y - clamp(D.y, b.y, b.y + b.h)); }
function enter(a){
  if(a.k === 'garage' && !dv2.foot && dv2.veh) Life.act('out');
  var D = dv2; aim = null; D.v = 0; D.auto = D.goal = null; if(a.k === 'spot'){ if(D.foot) D.a = Math.PI/2; } else if(a.k === 'place') enterPlace(a.id); else if(a.k === 'house') House.open(a.id); else if(a.k === 'garage') Garage.open(a.id, !D.foot && !D.veh); else if(a.k === 'lot') City.act('cvisit:' + a.id); else if(D.foot) Play.go('slide'); else { Life.act('out'); Play.go('slide'); }
}
function goIn(a){
  var D = dv2, s = spot(a); if(!D || !s || D.work !== undefined || D.placing) return; var g = gap(D, s.b), at = Math.hypot(D.x - s.stop[0], D.y - s.stop[1]);
  if(D.foot){ if(g < 34 || (at < 60 && a.k !== 'play')) return enter(a); aim = a; aim.t = 0; if(g < 330) walk(D, s.b); else { aim.far = 1; driveTo(s.stop[0], s.stop[1], s.ic + ' Driving to ' + s.n); } return; }
  aim = a; aim.t = 0; aim.far = 1; if((at < 70 || a.k === 'place' && Park.near(D, s.b) < 90) && Math.abs(D.v) < 60){ D.v = 0; if(D.veh || s.b.open || a.k === 'garage') return enter(a); D.auto = D.goal = null; hop = .1; return; }
  driveTo(s.stop[0], s.stop[1], s.ic + ' Driving to ' + s.n); if(!D.auto) hop = .3;
}
/* straight to the closest wall of the building. The door is close enough */
function walk(D, b){ aim.far = 0; D.auto = null; D.goal = {x:clamp(D.x, b.x - 14, b.x + b.w + 14), y:clamp(D.y, b.y - 14, b.y + b.h + 14)}; var cx = b.x + b.w/2; if(D.y > b.y + b.h || D.y < b.y) D.goal.x = clamp(D.goal.x, cx - b.w*.3, cx + b.w*.3); }
function tick(dt){
  var D = dv2, s, v, g; if(!D || overlay) return; v = stickVec();
  if(D.auto) D.was = 1; else if(D.was){ D.was = 0; if(!D.foot && !D.slide && !D.aim && !D.veh && Math.hypot(v.x, v.y) < .2 && !hop) hop = arrived(D) ? .8 : 0; }
  if(hop > 0 && !D.slide){ if(Math.hypot(v.x, v.y) > .3 && !aim) hop = 0; hop -= dt; if(hop <= 0){ hop = 0; if(!D.foot && !D.veh && !(window.Cop && Cop.busy && Cop.busy()) && D.park !== 'garage' && D.park !== 'lot' && Math.abs(D.v) < 40) Life.act('out'); } }
  if(!aim) return; if(Math.hypot(v.x, v.y) > .3 || D.work !== undefined || D.placing){ aim = null; return; } s = spot(aim); if(!s){ aim = null; return; }
  if(!D.foot){ if((D.veh || s.b.open || aim.k === 'garage') && !D.auto && !D.slide){ if(Math.hypot(D.x - s.stop[0], D.y - s.stop[1]) < 90) enter(aim); else aim = null; } else if(!D.auto && !D.slide && !D.goal && !hop){ aim.t += dt; if(aim.t > 3) aim = null; } return; }
  g = gap(D, s.b); if(g < 26) return enter(aim); if(aim.far){ if(g < 330 && !D.auto) walk(D, s.b); else if(!D.auto){ if(aim.again) aim.far = 0; else { aim.again = 1; driveTo(s.stop[0], s.stop[1], s.ic + ' Walking to ' + s.n); } } else if(Math.hypot(D.x - s.stop[0], D.y - s.stop[1]) < 60) walk(D, s.b); return; } aim.t += dt; if(!D.goal || aim.t > 5){ if(g < 400) enter(aim); else aim = null; }
}
/* did the car stop at a place, and not just somewhere on the road? */
function arrived(D){ function by(p){ return p && Math.hypot(D.x - p[0], D.y - p[1]) < 75; } return !(Math.hypot(D.x - 570, D.y - 335) < 90) && (PLACES.some(function(p){ return !p.open && by(p.stop); }) || TOWN_HOUSES.some(function(h){ return h.kid && by(h.stop); }) || Object.keys(City.city().lots).some(function(k){ return by(City.stop(k)); }) || Object.keys(FOLKS).some(function(k){ return by(FOLKS[k].stop); }) || !!aim); }
/* a finger on your own car: get out of it, or back in */
function tapCar(px, py, P){ var D = dv2, c = D.foot ? D.foot.car : D, p; if(!c || D.veh || Math.abs(D.v) > 30 || City.view() === 'fp' && !D.foot || D.foot && Math.hypot(D.x - c.x, D.y - c.y) > 170) return false; p = P(c.x, c.y, 12); if(!p || Math.hypot(p.x - px, p.y - py) > clamp(30*p.k, 30, 95)) return false; aim = null; Life.act(D.foot ? 'getin' : 'out'); return true; }
/* which building of the town is at this point? */
function lotAt(X, Y){ var C = City.city().lots, id; for(id in C){ var l = City.LOTS[id]; if(l && City.KINDS[C[id]] && X > l.x + 10 && X < l.x + l.w - 10 && Y > l.y + 10 && Y < l.y + l.h - 10) return id; } return null; }

/* the small screen look is only for being out in the town itself */
var was = null; function frame(){ var on = typeof scene !== 'undefined' && scene === 'drive' && !!dv2 && ![window.Garage, window.Pets, window.Disc, window.Times, window.Rink, window.Race, window.Hwy, window.Reef, window.Moon, window.Cop, window.Train, window.Gym, window.Plane, window.Play, window.Smash, window.Trip, window.Sleigh].some(function(m){ return m && m.on; }) && !(window.Sleigh && Sleigh._().S); if(on === was) return; was = on; document.body.classList[on ? 'add' : 'remove']('drv'); }
/* pearls show for a moment when she earns some */
setInterval(function(){ if(!was || !save) return; $q('#chipPearls').style.visibility = fresh('pearls', save.pearls) ? 'visible' : 'hidden'; }, 400);
new MutationObserver(function(){ if(!document.body.classList.contains('drv')) $q('#chipPearls').style.visibility = ''; }).observe(document.body, {attributes:true, attributeFilter:['class']});

window.Menu = {frame:frame, sort:sort, key:key, paint:paint, open:open, fresh:fresh, parked:parked, goIn:goIn, tick:tick, tapCar:tapCar, lotAt:lotAt, stop:function(){ aim = null; hop = 0; }, _:function(){ return {items:items, aim:aim, hop:hop}; }};
})();
