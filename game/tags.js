/* ============================================================
   Bubble Town: the little name tags.

   A tag is an emoji, with a first name only where it is needed.
   Tap one and a card opens: it says who or what this is, out loud,
   with a button to go there.

   TELL holds the words. Plain Safari 12 JavaScript, like the other
   town files.
   ============================================================ */
(function(){
"use strict";
if(window.Tags) return;

/* the picture on each neighbor's tag, and what the card says */
var FOLK = {
  rosa:  ['🌹', 'Mrs. Rosa lives on Maple Lane. She grows roses, and her cat is called Pirozhok.'],
  ivan:  ['☕', 'Grandpa Ivan lives on Maple Lane. He speaks Russian, and he drinks tea with jam.'],
  kims:  ['⚽', 'The Kim twins live on Maple Lane. They love to play ball.'],
  mo:    ['✉️', 'Mo brings the mail to every house on Maple Lane, rain or shine.'],
  gus:   ['⛽', 'Mr. Gus fills up the cars at the gas station.']
};
var PLACE = {
  school:  'This is the school. Ms. Lily asks five quick questions, and you can win pearls.',
  church:  'This is the church. Pastor James reads a verse. You can light a candle and ring the bells.',
  grocery: 'This is the grocery store. Mrs. Maple gives you a shopping list, and you find the food on the shelves.',
  dentist: 'This is the dentist. Dr. Penny helps you keep your teeth clean and strong.',
  icecream:'This is the ice cream shop. Sunny makes the ice cream here.',
  park:    'This is the park. There is a pond with ducks, some swings, and a big yellow slide.',
  cars:    'This is the car shop. Mr. Omar sells cars. You can try one first, then save up your lemonade coins.',
  gym:     'This is the martial arts gym. You can learn jiu-jitsu, judo and kickboxing, and earn stripes for your belt.',
  salon: 'This is the hair salon. You can get a new hairstyle, or be the stylist.',
  records: 'This is the record store. You can hear songs on a record player or a CD player.',
  police:  'This is the police station. Officer Grace teaches the rules of the road. If you get too many tickets, your car waits here.',
  holiday: 'This is the holiday shop. Mrs. Holly has decorations for your yard, and a calendar with every holiday.',
  reef: 'This is the sea elevator. It goes down to Lantern Reef, a town at the bottom of the sea.',
  race: 'This is the raceway. It has a speedway and an off-road trail, and you may drive as fast as you can. There are no tickets here!',
  airport: 'This is the airport. You can learn how a Cessna 172 works, and fly it over the town.',
  gas:     'This is the gas station. When your car is low on gas, Mr. Gus helps you fill it up.'
};
var list = [];                                                  // every tag on the screen in this frame, far ones first

/* the first name, and never a long one */
function short(n){ n = String(n || '').trim(); var w = n.replace(/^(diver|a)\s+/i, '').split(/\s+/)[0] || n; w = Array.from(w); return w.length > 8 ? w.slice(0, 7).join('') + '…' : w.join(''); }
function kid(id){ return diverName(playerDef(id)); }
function who(id){ return short(kid(id)); }

function draw(g, x, y, txt, key, col, size){
  size = Math.round(clamp(size || 17, 14, 24)); g.save(); g.font = '700 ' + size + 'px Comfortaa, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  var h = size + 13, w = Math.max(h, g.measureText(txt).width + 14); g.fillStyle = col || 'rgba(3,24,43,.62)'; roundRect(g, x - w/2, y - h/2, w, h, h/2); g.fill(); g.fillStyle = '#fff'; g.fillText(txt, x, y + 1); 
  if(key && g === ctx && g.globalAlpha > .35) list.push({x:x, y:y, w:Math.max(24, w/2 + 5), h:Math.max(24, h/2 + 5), key:key});
  g.restore();
}
function tap(px, py){
  if(typeof scene === 'undefined' || scene !== 'drive' || !dv2 || overlay || dv2.placing || dv2.work !== undefined || (window.Garage && Garage.on) || (window.Gym && Gym.on) || (window.Plane && Plane.on) || (window.Pets && Pets.on) || (window.Disc && Disc.on) || (window.Train && Train.on)) return false;
  for(var i=list.length - 1; i>=0; i--){ var t = list[i]; if(Math.abs(px - t.x) < t.w && Math.abs(py - t.y) < t.h){ try{ Audio_.blip(760); tell(t.key); }catch(e){ console.error('tag', e); } return true; } }
  return false;
}

/* ============================ TELL ============================ */
function tell(key){
  var c = key.indexOf(':'), k = c < 0 ? key : key.slice(0, c), id = c < 0 ? '' : key.slice(c + 1), D = dv2, p, f, h, s, q, by, go = (D.foot ? '🚶' : '🚗') + ' Go there';
  function into(a, say){ if(D.placing || D.work !== undefined) return; Menu.goIn(a); if(overlay !== 'lPlace' && overlay !== 'lHouse') sayEn(say); }        // a sign on a building: say what it is, and go in
  D.goal = null; D.auto = null; if(k !== 'place' && k !== 'house' && k !== 'garage' && k !== 'lot') D.v = 0;
  function card(eye, title, face, say, x, y, label, more, hi){ placeShow(eye, title, face, say, function(b){ plBtn(b, '🔊 Say it again', function(){ sayEn(say); }, 'ghost'); if(x !== null) plBtn(b, go, function(){ placeLeave(); driveTo(x, y, label); }); if(hi) plBtn(b, '👋 Say hi to ' + hi.name, function(){ var t = hi.hi[Math.floor(Math.random()*hi.hi.length)]; document.getElementById('plSay').textContent = t; sayEn(t, hi); }, 'ghost'); if(more) more(b); }, 'teller'); }
  if(k === 'place'){ p = PLACES.filter(function(o){ return o.id === id; })[0]; return into({k:'place', id:id}, PLACE[id] || 'This is ' + p.name + '.'); }
  if(k === 'folk'){ f = FOLKS[id]; s = folkStop(id, D.t) || PLACES.filter(function(o){ return o.who === id; })[0].stop; return card(FOLK[id] ? FOLK[id][0] : '🙂', f.name, f, (FOLK[id] ? FOLK[id][1] : 'This is ' + f.name + '.'), s[0], s[1], '🏡 Driving to ' + f.name, null, f); }
  if(k === 'house'){ h = TOWN_HOUSES.filter(function(o){ return o.kid === id; })[0]; q = visitors(id); return into({k:'house', id:id}, (id === P ? 'This is your house.' : 'This is where ' + kid(id) + ' lives.') + q); }
  if(k === 'garage'){ return into({k:'garage', id:id}, id === P ? 'This is your garage.' : 'This is the garage where ' + kid(id) + ' keeps the cars.'); }
  if(k === 'ours') return card('🏠', 'Our house', null, 'This is our house, with the backyard and the pool behind it.', 570, 445, '🏠 Heading home');
  if(k === 'rail'){ s = Train.ST.filter(function(o){ return o.id === id; })[0]; return card('🚂', s.n, Train.MAN, 'This is ' + s.n + '. ' + s.say + ' The train goes all the way around our town.', s.stop[0], s.stop[1], '🚂 Driving to ' + s.n); }
  if(k === 'harbor') return card('⚓', 'The harbor', null, 'This is the harbor. Your boat is waiting by the pier. Park here to sail out to sea.', 1880, 1370, '⚓ Driving to the harbor');
  if(k === 'lemons') return card('🍋', 'The lemon greenhouse', null, 'Lemons grow in this greenhouse. Pick some for your lemonade stand.', 1690, 1140, '🍋 Driving to the lemons');
  if(k === 'edge') return City.planner();
  if(k === 'parking') return Park.tell(id, card);
  if(k === 'deep') return Deep.tell(id, card);
  if(k === 'lot'){ q = City.KINDS[City.city().lots[id]]; if(!q) return; by = City.by(id); s = City.stop(id); if(s) return into({k:'lot', id:id}, 'This is the ' + q.n.toLowerCase() + '. ' + q.why); return card(q.ic, q.n, null, (by ? (by === P ? 'You built this ' : kid(by) + ' built this ') + q.n.toLowerCase() + '. ' : '') + q.why, s ? s[0] : null, s ? s[1] : null, q.ic + ' Driving there'); }
  if(k === 'stand'){ s = Life.biz().stands[+id]; if(!s) return; return card('🍋', 'Your lemonade stand', null, s.off === 1 ? 'This stand has no lemons left. Pick some more, or hire a picker.' : s.off === 2 ? 'Your helper is waiting to be paid. You need more coins.' : s.helper ? 'Your helper is selling lemonade here.' : 'Nobody is working at this stand right now. You can sell lemonade here, or hire a helper.', s.x, s.y, '🍋 Going to your stand', function(b){ plBtn(b, '🍋 My lemonade', function(){ placeLeave(); Life.act('biz'); }, 'ghost'); }); }
  if(k === 'friend'){ p = Net.peers[id]; f = p && p.s; if(!f) return; var home = f.hs ? f.hs.id : ''; return card('👋', f.nm, Life.look(f), 'This is ' + f.nm + '! ' + (home ? f.nm + ' is inside ' + House.title(home) + '.' : f.wk ? f.nm + (f.rd ? ' is riding around town.' : ' is walking around town.') : f.nm + ' is driving the ' + (window.Garage && Garage.CARS[f.vk] ? Garage.CARS[f.vk].n.toLowerCase() : 'car') + '.'), f.x, f.y, '👋 Driving to ' + f.nm, function(b){ ['👋', '❤️'].forEach(function(e){ plBtn(b, e, function(){ netEmote(e); placeLeave(); }, 'ghost'); }); if(home) plBtn(b, '🚪 Go in too', function(){ placeLeave(); House.open(home); }, 'ghost'); }); }
}
function visitors(id){ var L = []; try{ if(Net.st === 'on') peerList().forEach(function(p){ if(p.s.hs && p.s.hs.id === id) L.push(p.s.nm); }); }catch(e){} return L.length ? ' ' + L.join(' and ') + (L.length > 1 ? ' are' : ' is') + ' inside right now!' : ''; }

window.Tags = {draw:draw, add:function(x, y, w, key){ list.push({x:x, y:y, w:Math.max(24, w/2 + 5), h:24, key:key}); }, tap:tap, tell:tell, short:short, who:who, folk:function(id){ return FOLK[id] ? FOLK[id][0] : '🙂'; }, reset:function(){ list = []; }, _:function(){ return list; }};
})();
