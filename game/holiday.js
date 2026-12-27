/* ============================================================
   Bubble Town: holidays.

     CALENDAR  every holiday of the year, with its date worked out
     SHOP      Mrs. Holly's shop on Market Street: buy decorations and
               put them up in your own yard. Linked friends see them (hd)
     TOWN      lights, arches and bows all over town
     NEW YEAR  a countdown and fireworks on December 31 and January 1
     RUSSIA    Christmas in Russia is on January 7: a few cards and a quiz

   Christmas stays up from December 1 to January 7.
   To see another day: add ?day=1231 to the address (month and day).
   Saved in save.town.life.holi. Plain Safari 12 JavaScript.
   ============================================================ */
(function(){
"use strict";
if(window.Holi) return;
var TAU = Math.PI*2, LOW = !!window.LEGACY, HOLLY = {name:'Mrs. Holly'}, DAYS = 864e5, show = null, bursts = [], rockets = [], heard = {}, offT = 0;
function el(t, css, x){ var e = document.createElement(t); if(css) e.style.cssText = css; if(x !== undefined) e.textContent = x; return e; }
function rn(n){ return Math.floor(Math.random()*n); }
function keep(){ try{ persist(); }catch(e){} }
function easy(){ return save.mode === 'easy'; }
function today(){ return Life.date || new Date(); }
function data(){ var L = Life.saved(), d = L.holi; if(!d || typeof d !== 'object') d = L.holi = {}; d.own = d.own || {}; d.up = d.up || {}; d.d = d.d || {}; return d; }

/* ============================ CALENDAR ============================ */
function on(y, m, d){ return new Date(y, m - 1, d, 12); }
function plus(d, n){ return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12); }
/* the nth weekday (0 = Sunday) of a month. n = -1: the last one */
function nth(y, m, w, n){ var d; if(n < 0){ d = new Date(y, m, 0, 12); return plus(d, -((d.getDay() - w + 7) % 7)); } d = on(y, m, 1); return plus(d, (w - d.getDay() + 7) % 7 + (n - 1)*7); }
function easter(y){ var a = y % 19, b = Math.floor(y/100), c = y % 100, d = b >> 2, e = b % 4, f = Math.floor((b + 8)/25), g = Math.floor((b - f + 1)/3), h = (19*a + b - d - g + 15) % 30, i = c >> 2, k = c % 4, l = (32 + 2*e + 2*i - h - k) % 7, m = Math.floor((a + 11*h + 22*l)/451), n = h + l - 7*m + 114; return on(y, Math.floor(n/31), n % 31 + 1); }
/* Easter in Russia: the old calendar, 13 days behind until the year 2100 */
function pascha(y){ var a = y % 4, b = y % 7, c = y % 19, d = (19*c + 15) % 30, e = (2*a + 4*b - d + 34) % 7, n = d + e + 114; return plus(on(y, Math.floor(n/31), n % 31 + 1), 13); }
var CAL = [
  ['newyear', '🎆', 'New Year’s Day', function(y){ return on(y, 1, 1); }, 'A new year begins. We thank God for the old one.'],
  ['epiphany', '👑', 'Three Kings Day', function(y){ return on(y, 1, 6); }, 'The wise men followed a star and brought gifts to Jesus.'],
  ['rus', '🌟', 'Christmas in Russia', function(y){ return on(y, 1, 7); }, 'Families in Russia celebrate the birth of Jesus on January 7.'],
  ['mlk', '🕊️', 'Martin Luther King Jr. Day', function(y){ return nth(y, 1, 1, 3); }, 'Pastor King taught people to be fair, with love and without fighting.'],
  ['groundhog', '🐹', 'Groundhog Day', function(y){ return on(y, 2, 2); }, 'Will the groundhog see his shadow? Then we say winter lasts six more weeks.'],
  ['valentine', '💝', 'Valentine’s Day', function(y){ return on(y, 2, 14); }, 'It is named for Saint Valentine. We tell people that we love them.'],
  ['presidents', '🎩', 'Presidents’ Day', function(y){ return nth(y, 2, 1, 3); }, 'We remember George Washington, Abraham Lincoln and the other presidents.'],
  ['ash', '✝️', 'Ash Wednesday', function(y){ return plus(easter(y), -46); }, 'Lent begins. For forty days we get our hearts ready for Easter.'],
  ['patrick', '🍀', 'St. Patrick’s Day', function(y){ return on(y, 3, 17); }, 'Saint Patrick told the people of Ireland about God. They say he used a clover with three leaves.'],
  ['palm', '🌿', 'Palm Sunday', function(y){ return plus(easter(y), -7); }, 'Jesus rode into Jerusalem on a donkey, and people waved palm branches.'],
  ['good', '✝️', 'Good Friday', function(y){ return plus(easter(y), -2); }, 'A quiet day. We remember that Jesus gave his life for us.'],
  ['easter', '🐣', 'Easter', easter, 'Jesus is alive! It is the happiest day of the year.'],
  ['earth', '🌎', 'Earth Day', function(y){ return on(y, 4, 22); }, 'God made the earth. Today we help take care of it.'],
  ['pascha', '🥚', 'Easter in Russia', pascha, 'Families paint eggs red and bake a tall sweet bread called kulich.'],
  ['mother', '💐', 'Mother’s Day', function(y){ return nth(y, 5, 0, 2); }, 'We thank our moms and everybody who takes care of us like a mom.'],
  ['pentecost', '🔥', 'Pentecost', function(y){ return plus(easter(y), 49); }, 'The birthday of the church. God sent the Holy Spirit to help us.'],
  ['memorial', '🎖️', 'Memorial Day', function(y){ return nth(y, 5, 1, -1); }, 'We remember the soldiers who gave their lives for the country.'],
  ['flag', '🇺🇸', 'Flag Day', function(y){ return on(y, 6, 14); }, 'The American flag has 50 stars and 13 stripes.'],
  ['juneteenth', '⭐', 'Juneteenth', function(y){ return on(y, 6, 19); }, 'We remember the day when the last enslaved people in Texas heard that they were free.'],
  ['father', '👔', 'Father’s Day', function(y){ return nth(y, 6, 0, 3); }, 'We thank our dads and everybody who takes care of us like a dad.'],
  ['july4', '🎇', 'Independence Day', function(y){ return on(y, 7, 4); }, 'Happy birthday, America! There are parades and fireworks.'],
  ['labor', '🧰', 'Labor Day', function(y){ return nth(y, 9, 1, 1); }, 'We say thank you to everybody who works hard.'],
  ['grandparents', '👵', 'Grandparents Day', function(y){ return plus(nth(y, 9, 1, 1), 6); }, 'A day to call Grandma and Grandpa.'],
  ['harvest', '🌽', 'Harvest Festival', function(y){ return nth(y, 10, 6, -1); }, 'Corn, hay rides and apple pie. We thank God for good food from the fields.'],
  ['halloween', '🎃', 'Halloween', function(y){ return on(y, 10, 31); }, 'Dress up, carve a pumpkin and share candy with your neighbors. The name means the evening before All Saints’ Day.'],
  ['veterans', '🎖️', 'Veterans Day', function(y){ return on(y, 11, 11); }, 'We thank everybody who served in the army, the navy and the air force.'],
  ['thanks', '🦃', 'Thanksgiving', function(y){ return nth(y, 11, 4, 4); }, 'We eat together and thank God for everything he gives us.'],
  ['advent', '🕯️', 'First Sunday of Advent', function(y){ var c = on(y, 12, 25); return plus(c, -(c.getDay() || 7) - 21); }, 'We light the first candle and wait for Christmas.'],
  ['nicholas', '👞', 'St. Nicholas Day', function(y){ return on(y, 12, 6); }, 'Saint Nicholas was a kind bishop who gave gifts in secret.'],
  ['christmas', '🎄', 'Christmas', function(y){ return on(y, 12, 25); }, 'Jesus is born! God gave us the best gift.']
];
/* the next holidays, soonest first. n: in how many days */
function coming(){ var t = today(), t0 = on(t.getFullYear(), t.getMonth() + 1, t.getDate()), y = t.getFullYear(); return CAL.map(function(c){ var d = c[3](y); if(d < t0) d = c[3](y + 1); return {id:c[0], ic:c[1], name:c[2], d:d, n:Math.round((d - t0)/DAYS), say:c[4]}; }).sort(function(a, b){ return a.n - b.n; }); }
function md(){ var t = today(); return (t.getMonth() + 1)*100 + t.getDate(); }
function xmas(){ var k = md(); return k >= 1201 || k <= 107; }
function party(){ var k = md(); return k === 1231 || k === 101; }
function russia(){ var k = md(); return k >= 102 && k <= 107; }
/* Valentine's Day is in valentine.js: yards, town, cards */
function val(){ var k = md(); return k >= 206 && k <= 214; }
function now_(id){ return THINGS[id] && !!THINGS[id].v === val(); }
function ups(){ return Object.keys(data().up).filter(now_); }
function year(){ var t = today(); return t.getFullYear() + (t.getMonth() === 11 ? 1 : 0); }

/* ============================ THE SHOP ============================ */
/* id: one letter, it goes to the other iPad. at: where in the yard, [left or right, how far from the wall] */
var THINGS = {
  t:{ic:'🎄', n:'Christmas tree', c:3, at:[-58, 62], say:'The tree stays green all winter. It reminds us of life that never ends.'},
  n:{ic:'👶', n:'Manger', c:2, at:[50, 62], say:'Mary, Joseph and baby Jesus. This is why we have Christmas!'},
  s:{ic:'🌟', n:'Bethlehem star', c:3, at:[74, 26], say:'The wise men followed a bright star to find Jesus.'},
  c:{ic:'🍭', n:'Candy canes', c:1, at:[0, 0], say:'Turn a candy cane around, and it is a J for Jesus. It also looks like a shepherd’s stick.'},
  a:{ic:'👼', n:'Angel', c:2, at:[24, 36], say:'The angels sang to the shepherds: Glory to God in the highest!'},
  r:{ic:'🦌', n:'Two reindeer', c:2, at:[-26, 34], say:'These two are made of little lights.'},
  p:{ic:'🎁', n:'Big presents', c:1, at:[-78, 30], say:'We give gifts because God gave us the best one.'},
  g:{ic:'🍪', n:'Gingerbread house', c:3, at:[-58, 20], say:'A house made of cookies! Please do not eat the door.'},
  l:{ic:'💡', n:'Glowing balls', c:1, at:[0, 0], say:'A row of colored lights by your yard.'},
  y:{ic:'🎈', n:'New year balloons', c:2, at:[6, 74], say:'Golden numbers for the new year!'},
  m:{ic:'🎎', n:'Matryoshka dolls', c:2, at:[82, 60], ru:1, say:'Dolls from Russia. Each one hides a smaller one inside.'},
  d:{ic:'🧔', n:'Ded Moroz', c:3, at:[54, 24], ru:1, say:'Ded Moroz is Grandfather Frost. In Russia he brings presents at New Year, with his granddaughter Snegurochka, the Snow Maiden.'}
};
function tile(g, ic, t, fn, sub, sel){ var c = el('div'), i = el('span', '', ic); c.className = 'tile' + (sel ? ' sel' : ''); i.className = 'big'; c.appendChild(i); c.appendChild(document.createTextNode(t)); if(sub) c.appendChild(el('span', 'display:block;font-size:14px;opacity:.9;color:#ffd479', sub)); c.onclick = function(){ Audio_.blip(820); fn(); }; g.appendChild(c); return c; }
function grid(b){ var g = el('div'); g.className = 'grid3'; b.appendChild(g); return g; }
function open(){
  var n = coming()[0], hi = party() ? 'Happy New Year! ' : russia() ? 'Merry Christmas again! ' : xmas() ? 'Merry Christmas! ' : val() && n.n ? 'Hello, sweetheart! ' : 'Hello! '; Life.remember('holishop', '🎁', 'I found the holiday shop');
  placeShow('🎁 Holiday shop', 'Mrs. Holly', null, hi + (n.n ? 'The next holiday is ' + n.name + ', in ' + n.n + (n.n === 1 ? ' day.' : ' days.') : 'Today is ' + n.name + '!') + (xmas() || val() ? ' Would you like decorations for your yard?' : ''), function(b){ var g = grid(b);
    if(xmas() || val()) tile(g, val() ? '❤️' : '🎄', 'Decorations', function(){ shop(); }, data()[any_()] ? '' : 'The first one is free!'); if(val() && window.Val) Val.tiles(tile, g); if(party()) tile(g, '🎆', 'Fireworks', function(){ placeLeave(); begin(0); }); if(xmas()) tile(g, '🌟', 'Christmas in Russia', function(){ story(0); }); tile(g, '📅', 'Holiday calendar', calendar); if(ups().length) tile(g, '🏡', 'See my yard', visit); }, HOLLY);
}
function any_(){ return val() ? 'any' + year() : 'any'; }
function shop(said){
  var d = data(), c = Life.biz().coins; placeShow('🎁 Holiday shop', 'Decorations for your yard', null, said || (d[any_()] ? 'You have ' + c + (c === 1 ? ' coin.' : ' coins.') + ' What would you like?' : 'Pick one. The first one is a present from me!'), function(b){ var g = grid(b);
    Object.keys(THINGS).filter(now_).forEach(function(k){ var q = THINGS[k], own = d.own[k], up = d.up[k]; tile(g, q.ic, q.n, function(){
      if(own){ if(up) delete d.up[k]; else d.up[k] = 1; keep(); shop(up ? 'I put it in the box for you.' : 'It is back in your yard!'); return; }
      var cost = d[any_()] ? q.c : 0; if(Life.biz().coins < cost){ Audio_.nope(); placeSay('That one costs ' + cost + ' coins, and you have ' + Life.biz().coins + '. You need ' + (cost - Life.biz().coins) + ' more. The shops and the raceway pay coins.'); return; }
      Life.biz().coins -= cost; d[any_()] = d.own[k] = d.up[k] = 1; keep(); Audio_.great(); Life.remember('decor', '🎄', 'I decorated my yard'); shop(q.say); }, own ? up ? '✅ In your yard' : 'In the box' : d[any_()] ? q.c + ' 💰' : 'Free!', up); });
    if(ups().length) plBtn(b, '🏡 See my yard', visit); plBtn(b, '◀ Back', open, 'ghost'); }, HOLLY);
}
function calendar(){
  placeShow('📅 Holiday calendar', 'What comes next?', null, 'Tap a holiday to hear about it.', function(b){ var g = grid(b), L = coming(), all = data().all; L.slice(0, all ? 99 : 9).forEach(function(h){ tile(g, h.ic, h.name, function(){ placeSay(h.name + ': ' + h.say); }, (h.n ? h.n === 1 ? 'Tomorrow' : 'In ' + h.n + ' days' : 'Today!')); });
    plBtn(b, all ? '📅 Only the next ones' : '📅 The whole year', function(){ data().all = all ? 0 : 1; calendar(); }); plBtn(b, '◀ Back', open, 'ghost'); }, HOLLY);
}
var STORY = [
  ['🗓️', 'In Russia, Christmas is on January 7. The church there uses an older calendar. It is 13 days behind ours.'],
  ['🌟', 'On January 6 families look at the sky and wait for the first star. It reminds them of the star over Bethlehem.'],
  ['🥣', 'Then they sit down together. They eat sochivo: sweet wheat with honey, nuts and poppy seeds.'],
  ['🎶', 'Children carry a star from house to house and sing carols. People give them candy and cookies.'],
  ['💬', 'People say: С Рождеством Христовым! It means: Merry Christmas!'],
  ['✝️', 'Two days, but one birthday. Both days celebrate that Jesus was born in Bethlehem.']
];
function story(i){
  if(i >= STORY.length) return quiz(0); var q = STORY[i]; placeShow('🌟 Christmas in Russia', (i + 1) + ' of ' + STORY.length, null, q[1], function(b){ b.appendChild(el('div', 'font-size:64px;text-align:center;margin:4px 0', q[0])); if(i === 4) plBtn(b, '🔊 Say it in Russian', function(){ Audio_.say('С Рождеством Христовым'); });
    plBtn(b, i === STORY.length - 1 ? '❓ Three questions' : '▶ Next', function(){ story(i + 1); }); plBtn(b, '◀ Back', function(){ if(i) story(i - 1); else open(); }, 'ghost'); }, HOLLY);
}
function asks(){ return easy() ? [['What do people look for in the sky on January 6?', ['The first star', 'A balloon', 'A kite']], ['Whose birthday is Christmas?', ['Jesus', 'Santa', 'A snowman']], ['What do the children carry when they sing?', ['A star', 'A fish', 'A shoe']]] : [['Our Christmas is December 25. Count 13 more days. Which day is it?', ['January 7', 'January 1', 'January 13']], ['What does “С Рождеством!” mean?', ['Merry Christmas!', 'Good night!', 'Thank you!']], ['What does the first star remind people of?', ['The star over Bethlehem', 'A Christmas light', 'The moon']]]; }
function quiz(i){
  var Q = asks(), q = Q[i], A, miss; if(!q){ var d = data(), first = d.d.rus !== year(); d.d.rus = year(); Life.biz().coins += first ? 4 : 1; keep(); Audio_.great(); Life.remember('rusxmas', '🌟', 'I learned about Christmas in Russia'); placeShow('🌟 Christmas in Russia', 'Well done!', null, 'Now you can celebrate two times! You earned ' + (first ? '4 coins.' : '1 coin.'), function(b){ plBtn(b, '🎁 Back to the shop', open); }, HOLLY); return; }
  A = q[1].slice().sort(function(){ return Math.random() - .5; }); placeShow('🌟 Christmas in Russia', 'Question ' + (i + 1), null, q[0], function(b){ var g = grid(b); A.forEach(function(a){ var c = el('div', 'font-size:18px;min-height:64px;display:flex;align-items:center;justify-content:center', a); c.className = 'tile'; c.onclick = function(){ if(miss === 'ok') return; if(a === q[1][0]){ miss = 'ok'; Audio_.good(); c.style.background = '#1f8a55'; setTimeout(function(){ if(overlay === 'lPlace') quiz(i + 1); }, 900); } else { Audio_.nope(); c.style.opacity = .35; } }; g.appendChild(c); }); }, HOLLY);
}
function visit(){ placeLeave(); var h = home(P), y = h.y < 500 ? 1 : -1; driveTo(h.x + h.w/2, 440, '🏡 To see your yard'); face = {a:y*-Math.PI/2, x:h.x + h.w/2, t:0}; }
var face = null;
/* there: get out and look at the yard */
function arrive(dt){ var D = dv2; if(!face || !D) return; face.t += dt; if(face.t > 90 || overlay){ if(face.t > 1) face = null; return; } if(D.auto || D.slide || face.t < .5 || Math.abs(D.v) > 5) return; if(Math.abs(D.x - face.x) > 90){ face = null; return; } if(!D.foot && !D.veh) driveAction('out'); if(D.foot){ D.foot.look = face.a; D.a = face.a; } face = null; }

/* ============================ THE YARDS ============================ */
function home(id){ var r = null; TOWN_HOUSES.forEach(function(h){ if(h.kid === id || (!r && h.ours)) r = h; }); TOWN_HOUSES.forEach(function(h){ if(h.kid === id) r = h; }); return r; }
function code(){ return ups().sort().join('').slice(0, 14); }
/* who has what: my own yard, and the yards of linked friends. Remembered while the town is open */
function yards(){ var o = {}, me_ = TOWN_HOUSES.indexOf(home(P)); if(Net.st === 'on') peerList().forEach(function(p){ var c = p.s.hd; if(typeof c === 'string' && /^[a-z]{0,14}$/.test(c)) heard[TOWN_HOUSES.indexOf(home(p.role))] = c; }); Object.keys(heard).forEach(function(k){ o[k] = heard[k]; }); if(save) o[me_] = code(); return o; }
function key(){ return xmas() || val() ? (val() ? 'v' : '') + JSON.stringify(yards()) + (party() ? 'p' : russia() ? 'r' : '') : ''; }
function spots(fn){ var Y = yards(); Object.keys(Y).forEach(function(k){ var h = TOWN_HOUSES[k]; if(!h) return; var s = h.y < 500 ? 1 : -1, w = h.ours ? .52 : 1, cx = h.ours ? 462 : h.x + h.w/2, fy = s > 0 ? 320 : h.y; Y[k].split('').forEach(function(id){ var q = THINGS[id]; if(q && now_(id)) fn(id, cx + q.at[0]*w, fy + s*q.at[1], s, cx, fy, w); }); }); }
var C5 = ['#ff4d4d', '#ffd23f', '#4fd06a', '#4fa8ff', '#ff8ad0'];
function figure(S, x, z, h, body, head, hat){ S.cone(x, 0, h*.7, z, h*.24, h*.12, body, 8, 0); S.ball(x, h*.8, z, h*.14, head, 8, 6); if(hat) S.cone(x, h*.86, h*1.08, z, h*.15, h*.02, hat, 8, 0); }
function thing(S, id, x, z, s, cx, fy, w){
  var i, a, r; if(id === 't'){ S.cone(x, 0, 6, z, 3, 3, '#6b4423', 6, 0); for(i=0; i<3; i++) S.cone(x, 5 + i*12, 24 + i*13, z, 17 - i*4.5, 1, i % 2 ? '#2f7f45' : '#256b39', 10); S.em = 3; for(i=0; i<(LOW ? 9 : 20); i++){ r = i/(LOW ? 9 : 20); S.ball(x + Math.cos(i*2.4)*(17*(1 - r) + 1), 9 + r*38, z + Math.sin(i*2.4)*(17*(1 - r) + 1), 1.5, C5[i % 5], 5, 4); } S.em = 1; S.ball(x, 52, z, 3, '#ffe27a', 7, 5); S.em = 0; }
  else if(id === 'n'){ S.box(x - 16, x - 14, 0, 18, z - 6, z - 4, '#7a5230'); S.box(x + 14, x + 16, 0, 18, z - 6, z - 4, '#7a5230'); S.gable(x - 18, x + 18, 18, 9, z - 9, z + 7, '#9a6a40', '#7a5230', 2); figure(S, x - 7, z, 14, '#4f8dff', '#e9c39e'); figure(S, x + 8, z, 15, '#8a6a4a', '#e9c39e'); S.box(x - 3, x + 4, 0, 3.4, z - 2, z + 2, '#e8c35a'); S.ball(x, 4.6, z, 2.2, '#ffffff', 7, 5); S.em = 1; S.ball(x, 31, z, 2.4, '#ffe27a', 7, 5); S.em = 0; }
  else if(id === 's'){ S.stick([x, 0, z], [x, 62, z], .9, '#5d666d'); S.em = 1; star(S, x, 70, z, 11, '#ffe27a'); S.em = 0; }
  else if(id === 'c') for(i=0; i<3; i++) [-15, 15].forEach(function(q){ cane(S, cx + q, fy + s*(24 + i*22), 17, q < 0 ? 1 : -1); });
  else if(id === 'a'){ S.cone(x, 0, 16, z, 7, 2.4, '#ffffff', 10, 0); S.ball(x, 19, z, 3.4, '#f7dcc6', 8, 6); S.tri([x, 14, z], [x - 12, 22, z - 1], [x - 9, 9, z - 1], [0, 0, s], S.col('#fff2c4')); S.tri([x, 14, z], [x + 12, 22, z - 1], [x + 9, 9, z - 1], [0, 0, s], S.col('#fff2c4')); S.em = 1; for(i=0; i<8; i++) S.ball(x + Math.cos(i*.785)*3.6, 25, z + Math.sin(i*.785)*3.6, .8, '#ffe27a', 5, 4); S.em = 0; }
  else if(id === 'r') [0, 24].forEach(function(q, n){ var X = x - q*w, Z = z + n*8*s, c = '#ffe9b0'; S.em = 2; S.stick([X - 7, 13, Z], [X + 6, 14, Z], 3, c); [[-6, -2], [-6, 2], [5, -2], [5, 2]].forEach(function(l){ S.stick([X + l[0], 12, Z + l[1]], [X + l[0], 0, Z + l[1]], .8, c); }); S.stick([X + 6, 14, Z], [X + 10, 22, Z], 1.5, c); S.ball(X + 12, 23, Z, 2.6, c, 7, 5); [-1, 1].forEach(function(v){ S.stick([X + 10, 24, Z + v], [X + 8, 32, Z + v*5], .6, c); S.stick([X + 9, 28, Z + v*3], [X + 13, 32, Z + v*5], .5, c); }); S.em = 1; S.ball(X + 15, 22.6, Z, 1.3, n ? '#ffe9b0' : '#ff3b30', 6, 5); S.em = 0; });
  else if(id === 'p') [[0, 0, 15, '#d9302f', '#ffd23f'], [13, 4, 10, '#2f8f4e', '#ffffff'], [3, 15, 9, '#4fa8ff', '#ffffff']].forEach(function(q){ gift(S, x + q[0], z + q[1]*s, q[2], q[3], q[4]); });
  else if(id === 'g'){ S.box(x - 12, x + 12, 0, 14, z - 8, z + 8, '#b5743a'); S.gable(x - 14, x + 14, 14, 11, z - 10, z + 10, '#fff6ea', '#b5743a', 1); S.box(x - 3, x + 3, 0, 9, z + s*8, z + s*8.8, '#ffffff'); S.em = 1; for(i=0; i<7; i++) S.ball(x - 12 + i*4, 14, z + s*10.5, 1.4, C5[i % 5], 6, 5); S.em = 0; }
  else if(id === 'l'){ S.em = 1; for(i=0; i<9; i++) if(Math.abs(i - 4) > 0) S.ball(cx + (i - 4)*20*w, 3, fy + s*86, 3, C5[i % 5], 8, 6); S.em = 0; }
  else if(id === 'y') ('' + year()).split('').forEach(function(c, i){ digit(S, +c, x + (i - 1.5)*11*w*(w < 1 ? 1.6 : 1)*(s > 0 ? 1 : -1), 26, z, s); });
  else if(id === 'm') [13, 9.5, 6.5].forEach(function(h, i){ var X = x - i*9*w; S.ball(X, h*.42, z, h*.42, '#d9302f', 9, 7); S.ball(X, h*.95, z, h*.3, '#ffd23f', 9, 7); S.ball(X, h*.93, z + s*h*.1, h*.24, '#f7dcc6', 8, 6); S.ball(X, h*.42, z + s*h*.3, h*.16, '#ffffff', 7, 5); });
  else if(id === 'd'){ S.cone(x, 0, 22, z, 8, 4, '#2f62b8', 10, 0); S.cone(x, 0, 2.6, z, 8.6, 8.4, '#ffffff', 10, 0); S.ball(x, 25, z, 4.4, '#f7dcc6', 8, 6); S.cone(x, 13, 25, z + s*3.4, 1, 4, '#ffffff', 8, 0); S.cone(x, 27, 33, z, 4.8, 3.6, '#2f62b8', 9, 1); S.cone(x, 26, 28.6, z, 5.4, 5.4, '#ffffff', 9, 0); S.stick([x + 9, 0, z], [x + 9, 34, z], .8, '#e8ecef'); S.em = 1; S.ball(x + 9, 35, z, 2, '#bfe6ff', 7, 5); S.em = 0; S.cone(x - 15, 0, 16, z, 6, 2.6, '#8fd0ee', 10, 0); S.ball(x - 15, 18.5, z, 3.3, '#f7dcc6', 8, 6); S.cone(x - 15, 20, 24, z, 3.8, 2.6, '#ffffff', 8, 1); S.stick([x - 12.6, 17, z + s], [x - 12, 8, z + s*2], .9, '#e8c35a'); }
}
function star(S, x, y, z, r, c){ c = S.col(c); for(var i=0; i<10; i++){ var a = i/10*TAU + TAU/4, b = (i + 1)/10*TAU + TAU/4, p = i % 2 ? r*.42 : r, q = i % 2 ? r : r*.42; [-1, 1].forEach(function(v){ S.tri([x, y, z + v*r*.22], [x + Math.cos(a)*p, y + Math.sin(a)*p, z], [x + Math.cos(b)*q, y + Math.sin(b)*q, z], [0, 0, v], c); }); } }
function cane(S, x, z, h, v){ var i, p = [x, 0, z], q, n = LOW ? 5 : 8; for(i=1; i<=n; i++){ q = [x, h*.74*i/n, z]; S.stick(p, q, 1.3, i % 2 ? '#ffffff' : '#e8334a'); p = q; } for(i=1; i<=4; i++){ var a = Math.PI*i/4; q = [x + v*h*.17*(1 - Math.cos(a)), h*.74 + Math.sin(a)*h*.24, z]; S.stick(p, q, 1.3, i % 2 ? '#ffffff' : '#e8334a'); p = q; } }
function gift(S, x, z, w, c, r){ S.box(x - w/2, x + w/2, 0, w*.9, z - w/2, z + w/2, c); S.box(x - w*.09, x + w*.09, 0, w*.92, z - w*.52, z + w*.52, r); S.box(x - w*.52, x + w*.52, 0, w*.92, z - w*.09, z + w*.09, r); [-1, 1].forEach(function(v){ S.ball(x + v*w*.16, w*1.02, z, w*.17, r, 7, 5); }); }
/* seven strokes, like on a clock */
function digit(S, n, x, y, z, s){ var M = [119, 36, 93, 109, 46, 107, 123, 37, 127, 111][n], w = 3.2*(s > 0 ? 1 : -1), P_ = [[-w, 16, w, 16], [-w, 16, -w, 8], [w, 16, w, 8], [-w, 8, w, 8], [-w, 8, -w, 0], [w, 8, w, 0], [-w, 0, w, 0]], i; S.em = 1; for(i=0; i<7; i++) if(M >> i & 1) S.stick([x + P_[i][0], y + P_[i][1], z], [x + P_[i][2], y + P_[i][3], z], 1.5, '#ffcf3f'); S.em = 0; S.stick([x, 0, z], [x, y, z], .3, '#e8ecef'); }

/* ============================ ALL OVER TOWN ============================ */
/* arches: [x, y, 'h' when the road runs across] */
var ARCH = [[612, 800], [1112, 440], [1880, 800]], STRINGS = [250, 440, 740, 910, 1085, 1410, 1610, 2140];
function words_(i){ return party() ? 'HAPPY NEW YEAR ' + year() : russia() && i % 2 ? 'С РОЖДЕСТВОМ!' : 'MERRY CHRISTMAS'; }
function world(F, S, labels, lamps, trees){
  if(val() && window.Val) return Val.world(F, S, labels, lamps, spots); if(!xmas()) return; S.soft = 0; var i, k;
  spots(function(id, x, y, s, cx, fy, w){ thing(S, id, x, y, s, cx, fy, w); });
  ARCH.forEach(function(q, n){ var x = q[0], y = q[1], h = 54, j; [y - h, y + h].forEach(function(z){ for(j=0; j<8; j++) S.box(x - 3, x + 3, j*11, j*11 + 11, z - 3, z + 3, j % 2 ? '#ffffff' : '#e8334a'); S.em = 1; S.ball(x, 112, z, 5, '#ffe27a', 8, 6); S.em = 0; }); S.box(x - 2.6, x + 2.6, 86, 106, y - h, y + h, party() ? '#2b3a78' : '#1f7a45'); S.em = 3; for(j=0; j<(LOW ? 10 : 20); j++) [84, 108].forEach(function(z, v){ S.ball(x, z, y - h + 5 + j*(LOW ? 11 : 5.2), 1.8, C5[(j + v) % 5], 5, 4); }); S.em = 0;
    var t = words_(n), sz = Math.min(12, 152/t.length); [0, Math.PI].forEach(function(a){ labels.push({x:x - Math.cos(a)*3.4, y:y, h:96, sign:t, a:a, m:900, big:1, sz:sz, ink:'#ffffff'}); }); });
  // strings of lights over Market Street
  STRINGS.forEach(function(x, n){ var a = 800 - 50, b = 800 + 50, m = LOW ? 7 : 14, p = null; [a, b].forEach(function(z){ S.cone(x, 0, 76, z, 1.7, 1.2, '#3a4450', 6, 0); S.ball(x, 77, z, 2.2, '#ffcf3f', 7, 5); }); for(i=0; i<=m; i++){ var u = i/m, q = [x, 75 - Math.sin(u*Math.PI)*13, a + (b - a)*u]; if(p) S.stick(p, q, .4, '#1d4a3a'); p = q; if(i && i < m){ S.em = 3; S.ball(q[0], q[1] - 2, q[2], 1.9, C5[(i + n) % 5], 6, 5); S.em = 0; } } });
  // a bow and a green garland on the lamp posts
  lamps.forEach(function(l, n){ if(LOW && n % 2) return; var x = l[0], z = l[1]; for(i=0; i<(LOW ? 5 : 9); i++){ var a0 = i*1.1, y0 = 12 + i*(LOW ? 6 : 3.4); S.ball(x + Math.cos(a0)*2.4, y0, z + Math.sin(a0)*2.4, 1.9, '#2f7f45', 5, 4); } [-1, 1].forEach(function(v){ S.ball(x + v*3.4, 46, z, 2.8, '#e8334a', 7, 5); S.ball(x, 46, z + v*3.4, 2.8, '#e8334a', 7, 5); }); S.ball(x, 46, z, 2.2, '#ffcf3f', 6, 5); });
  // presents under the town tree, and at the park
  [[1262, 1022, 20, '#d9302f', '#ffd23f'], [1284, 1040, 15, '#4fa8ff', '#ffffff'], [1318, 1036, 18, '#2f8f4e', '#ffffff'], [1340, 1014, 13, '#ff8ad0', '#ffffff'], [2078, 878, 22, '#2f8f4e', '#ffd23f'], [2098, 884, 14, '#d9302f', '#ffffff']].forEach(function(q){ gift(S, q[0], q[1], q[2], q[3], q[4]); });
  // wooden soldiers and candy canes by the doors
  PLACES.forEach(function(p, n){ if(p.metro || p.id === 'park' || p.id === 'gas' || p.id === 'race' || p.id === 'reef' || p.id === 'airport') return; var f = p.stop[1] > p.y ? 1 : -1, z = (f > 0 ? p.y + p.h : p.y) + f*9, c = p.x + p.w/2; [-1, 1].forEach(function(v){ if(n % 2) return cane(S, c + v*17, z, 24, -v); var x = c + v*18; S.box(x - 2.4, x - .4, 0, 8, z - 1.4, z + 1.4, '#22262e'); S.box(x + .4, x + 2.4, 0, 8, z - 1.4, z + 1.4, '#22262e'); S.box(x - 3.4, x + 3.4, 8, 17, z - 2.2, z + 2.2, '#d9302f'); S.box(x - 3.5, x + 3.5, 11, 12.4, z - 2.4, z + 2.4, '#ffcf3f'); S.ball(x, 20, z, 2.9, '#f7dcc6', 8, 6); S.cone(x, 21.6, 28, z, 2.8, 2.8, '#22262e', 8, 1); }); });
}
/* from above, for an iPad without 3D */
function flat(g, sx, sy, z, t){
  if(val() && window.Val) return Val.flat(g, sx, sy, z, t, spots); if(!xmas()) return; g.textAlign = 'center'; spots(function(id, x, y){ if(id === 'c' || id === 'l') y += id === 'c' ? -30 : -80; g.fillStyle = '#000'; g.font = Math.round((id === 't' ? 34 : 24)*z) + 'px serif'; g.fillText(id === 'y' ? '🎈' : THINGS[id].ic, sx(x), sy(y)); });
  STRINGS.concat([612, 1880]).forEach(function(x, n){ for(var i=0; i<9; i++){ g.fillStyle = C5[(i + n) % 5]; g.globalAlpha = Math.sin(t*3 + i*2 + n) > -.4 ? 1 : .4; g.beginPath(); g.arc(sx(x), sy(752 + i*12), 3*z, 0, 7); g.fill(); } g.globalAlpha = 1; });
}

/* ============================ FIREWORKS ============================ */
var LONG = 62, DAY = 480;
/* the show counts down from ten, then runs. t0: a friend is this far along already */
function begin(t0){ if(!party() || !dv2) return; if(show && !t0) return; Life._().setClock(.985); show = {t:t0 || 0, n:11, nx:0}; bursts = []; rockets = []; Life.remember('fireworks', '🎆', 'I watched the New Year fireworks'); if(!t0) toast('🎆 Look up! Ten seconds to go'); var b = document.getElementById('boatBar'); if(b) b.dataset.key = ''; }
function tick(dt){
  fake(); arrive(dt); if(window.Val) Val.tick(dt);
  if(!party()){ show = null; return; } if(!dv2) return; var c = Life._().clock, left = (1 - c)*DAY; offT -= dt; if(!show && offT <= 0 && left <= 10 && left > 9 && !dv2.veh) begin(0);
  if(!show && offT <= 0 && Net.st === 'on') peerList().forEach(function(p){ var f = p.s.fw; if(!show && typeof f === 'number' && f > 0 && f < LONG - 8) begin(f); });
  if(show){ show.t += dt; var n = Math.ceil(10 - show.t); if(n < show.n && show.t < 10.2){ show.n = n; if(n > 0){ Audio_.tone(n < 4 ? 660 : 520, .14, 'triangle', .09); sayEn('' + n, HOLLY); } }
    if(show.t >= 10 && !show.hny){ show.hny = 1; sayEn('Happy New Year! God bless you!', HOLLY); Audio_.behind(function(){ [523, 659, 784, 1047].forEach(function(f, i){ Snd.bell(f, .07, 2.4, i*.42); }); }); for(var i=0; i<4; i++) launch('', 1); }
    if(show.t > 10 && (show.nx -= dt) <= 0 && show.t < LONG - 5){ show.nx = show.t > LONG - 14 ? .28 : .7 + Math.random()*.7; launch('', 1); } if(show.t > LONG){ show = null; offT = 30; var b = document.getElementById('boatBar'); if(b) b.dataset.key = ''; } }
  rockets = rockets.filter(function(r){ r.t += dt; if(r.t < r.up) return true; bang(r); return false; }); bursts = bursts.filter(function(b){ return (b.t += dt) < 2.4; });
}
var NICE = [['#ffd23f', '#ff8a2f'], ['#ff5a8a', '#ffd0dc'], ['#6ee6ff', '#ffffff'], ['#7dff9a', '#ffffc8'], ['#c79aff', '#ff9ad8'], ['#ff5050', '#ffffff']];
function launch(shape, auto){
  if(!dv2 || (LOW ? bursts.length + rockets.length > 5 : bursts.length + rockets.length > 14)) return; var a = yaw + (Math.random() - .5)*(auto ? 1.5 : .3), d = 800 + Math.random()*400, x = dv2.x + Math.cos(a)*d, y = dv2.y + Math.sin(a)*d, r = {x:x, y:y, h:200 + Math.random()*230, fx:Math.random(), fy:.12 + Math.random()*.4, t:0, up:.8 + Math.random()*.3, s:shape || ['ball', 'ball', 'ring', 'willow', 'heart', 'star'][rn(6)], c:NICE[rn(NICE.length)], a:yaw};
  rockets.push(r); var f = function(){ Audio_.sweep(500, 1500, r.up, 'sine', .018); }; if(auto) Audio_.behind(f); else f();
}
function bang(r){ var P_ = [], n = LOW ? 22 : 56, i, a, q; for(i=0; i<n; i++){ a = i/n*TAU; if(r.s === 'ring') q = [Math.cos(a), Math.sin(a), 0]; else if(r.s === 'heart') q = [Math.pow(Math.sin(a), 3), (13*Math.cos(a) - 5*Math.cos(2*a) - 2*Math.cos(3*a) - Math.cos(4*a))/16, 0]; else if(r.s === 'star'){ var u = i/n*10, k = Math.floor(u), f = u - k, p0 = k % 2 ? .42 : 1, p1 = k % 2 ? 1 : .42, a0 = k/10*TAU + TAU/4, a1 = (k + 1)/10*TAU + TAU/4; q = [lerp(Math.cos(a0)*p0, Math.cos(a1)*p1, f), lerp(Math.sin(a0)*p0, Math.sin(a1)*p1, f), 0]; } else { var z = 1 - 2*(i + .5)/n, m = Math.sqrt(1 - z*z), w = i*2.4; q = [Math.cos(w)*m, z, Math.sin(w)*m]; } P_.push(q); } bursts.push({r:r, p:P_, t:0, R:r.s === 'willow' ? 130 : 110}); Audio_.behind(function(){ Audio_.noise(.5, 160, .8, .22, 'lowpass'); setTimeout(function(){ try{ Audio_.behind(function(){ Audio_.noise(.7, 2600, .8, .035, 'highpass'); }); }catch(e){} }, 160); }); }
var yaw = 0, up_ = 0;
/* the camera looks up at the sky during the show, but never while you drive */
function look(dt){ var w = show && dv2 && Math.abs(dv2.v) < 25 && !dv2.auto ? 1 : 0; up_ += (w - up_)*Math.min(1, dt*2.5); return up_ < .002 ? 0 : up_*.37; }
/* P puts a point of the town on the glass. Without it (flat view) they open on the sky of the screen */
function over(g, t, P, see, cam){
  if(cam) yaw = cam.yawNow || 0; else yaw = dv2 ? dv2.a : 0; if(xmas() && P && Life.dark() > .4){ var s = P(1745, 640, 290); if(s && s.f < 2600 && see(1745, 640, 290)){ var k = Life.dark(), q = clamp(26*s.k, 5, 40)*(1 + Math.sin(t*2)*.08); g.save(); g.translate(s.x, s.y); g.globalAlpha = k; g.fillStyle = 'rgba(255,240,180,.22)'; g.beginPath(); g.arc(0, 0, q*1.5, 0, 7); g.fill(); g.fillStyle = '#fff6cf'; g.beginPath(); for(var i=0; i<16; i++){ var a = i/16*TAU - TAU/4, r = i % 2 ? q*.16 : i % 4 ? q*.5 : i === 8 ? q*1.9 : q; g.lineTo(Math.cos(a)*r, Math.sin(a)*r); } g.fill(); g.restore(); } }
  if(window.Val) Val.over(g, t, P, see);
  if(!show && !bursts.length && !rockets.length) return; g.save(); g.lineCap = 'round';
  function at(o, dx, dy, dz, h){ if(!P) return {x:o.fx*VW + dx*1.1, y:o.fy*VH - (h - o.h) - dy*1.1, k:1.1}; var ca = Math.cos(o.a), sa = Math.sin(o.a); return P(o.x - sa*dx + ca*dz, o.y + ca*dx + sa*dz, h + dy); }
  rockets.forEach(function(r){ var u = r.t/r.up, h = r.h*(1 - (1 - u)*(1 - u)), p = at(r, 0, 0, 0, h), q = at(r, 0, 0, 0, h - 22); if(!p || !q) return; g.strokeStyle = 'rgba(255,230,170,.8)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(p.x, p.y); g.stroke(); });
  bursts.forEach(function(b){ var u = b.t/2.4, e = 1 - Math.exp(-b.t*3.6), e0 = 1 - Math.exp(-Math.max(0, b.t - .13)*3.6), dr = (b.r.s === 'willow' ? 60 : 16)*b.t*b.t, d0 = (b.r.s === 'willow' ? 60 : 16)*Math.pow(Math.max(0, b.t - .13), 2); g.globalAlpha = clamp((1 - u)*1.6, 0, 1); b.p.forEach(function(q, i){ var p = at(b.r, q[0]*b.R*e, q[1]*b.R*e - dr, q[2]*b.R*e, b.r.h), o = at(b.r, q[0]*b.R*e0, q[1]*b.R*e0 - d0, q[2]*b.R*e0, b.r.h); if(!p || !o) return; if(u > .55 && (i + Math.floor(t*14)) % 3 === 0) return; g.strokeStyle = b.r.s === 'willow' ? '#ffcf6a' : b.r.c[i % 2]; g.lineWidth = clamp(5*p.k, 1.6, 5); g.beginPath(); g.moveTo(o.x, o.y); g.lineTo(p.x, p.y + .1); g.stroke(); }); if(b.t < .12){ var f = at(b.r, 0, 0, 0, b.r.h); if(f){ g.globalAlpha = .5; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(f.x, f.y, 40, 0, 7); g.fill(); } } });
  g.globalAlpha = 1; if(show && !overlay){ g.textAlign = 'center'; if(show.t < 10) shadowText(g, '' + Math.ceil(10 - show.t), VW/2, VH*.4, Math.min(120, VH*.24), '#ffd479'); else if(show.t < 15){ shadowText(g, 'Happy New Year!', VW/2, VH*.34, Math.min(54, VW*.09), '#ffd479'); shadowText(g, '' + year(), VW/2, VH*.34 + Math.min(60, VW*.1), Math.min(50, VW*.09), '#ffffff'); } } g.restore();
}
function chips(want){ if(show && show.t > 10){ want.unshift(['fw_heart', '❤️ Heart'], ['fw_star', '⭐ Star'], ['fw_ball', '🎆 Big one']); } else if(party() && !show && !dv2.veh) want.push(['fw_go', '🎆 Fireworks']); }
function act(id){ if(id.indexOf('fw_') !== 0) return false; if(id === 'fw_go') begin(0); else launch(id.slice(3)); return true; }

var m_ = /[?&]day=(\d\d)(\d\d)/.exec(location.search); function fake(){ if(!m_ || !window.Life || Life.date) return; var n = new Date(), d = new Date(n.getFullYear(), m_[1] - 1, +m_[2], 12); if(d < n - DAYS) d.setFullYear(n.getFullYear() + 1); Life.date = d; } fake();

window.Holi = {on:false, open:open, shop:shop, tick:tick, world:world, flat:flat, over:over, chips:chips, act:act, key:key, val:val, code:function(){ return (xmas() || val()) && save ? code() : ''; }, look:look, fw:function(){ return show ? Math.round(show.t*10)/10 : 0; }, party:party, xmas:xmas, russia:russia, coming:coming, year:year, _:function(){ return {show:show, bursts:bursts, rockets:rockets, THINGS:THINGS, CAL:CAL, begin:begin, launch:launch, story:story, quiz:quiz, calendar:calendar, yards:yards, visit:visit, easter:easter, pascha:pascha}; }};
})();
