/* ============================================================
   JOBS.JS - work that pays

   CENTER   every paid job in one list, with what it pays
   WASH     the car wash: scrub off the mud, then give change
   TAXI     bring people to places, and work out the fare
   TRASH    drive the trash truck, and sort what can be used again
   CLEAN    no coins for the arcade? Clean the machines for Ziggy

   The other jobs live where they belong: the salon in looks.js,
   the diner and the shops in lab.js, the driving jobs in
   townlife.js. Plain Safari 12 JavaScript.
   ============================================================ */
(function(){
"use strict";
if(window.Jobs || !window.Kit) return;
var K = window.Kit, el = K.el, rn = K.rn, mix = K.mix, live = K.live, hint = K.hint, stage = K.stage, emo = K.emo, txt = K.txt, rr = K.rr, easy = K.easy;
var SUDS = {name:'Sunny', skin:'#c68a5e', hair:'#1a1a22', style:'bun', shirt:'#2f9fc0'}, BOSS = {name:'Mr. Hall', skin:'#e9c39e', hair:'#8a8f94', style:'short', shirt:'#3b5f8a', glasses:1}, ZIG = {name:'Ziggy', skin:'#c68a5e', hair:'#7a4fd0', style:'short', shirt:'#1c1638', glasses:1};
function coins(n){ return n + (n === 1 ? ' coin' : ' coins'); }
function done_(n, mem, title, say, again, back){ var b_ = Life.biz(); b_.coins += n; Life.saved().jobs = (Life.saved().jobs || 0) + 1; if(mem) Life.remember(mem[0], mem[1], mem[2]); persist(); Audio_.great(); placeShow(title, 'You earned ' + coins(n) + '!', null, say, function(b){ b.appendChild(el('p', 'font-size:34px;font-weight:800;color:#ffd479;text-align:center;margin:2px 0 8px', '+' + n + ' 💰')); b.appendChild(el('p', 'text-align:center;margin:0 0 10px', 'Now you have ' + coins(b_.coins) + '.')); if(again) plBtn(b, '🔁 Work again', again); plBtn(b, back ? back[0] : '💼 Other jobs', back ? back[1] : open, 'ghost'); }); }

/* rub until the dirt is gone. draw(g, t) paints what is under it */
function scrub(b, box, n, col, draw, end){
  var D = [], i, foam = [], off = 0, h, all = 0; for(i=0; i<n; i++){ D.push({x:box[0] + Math.random()*box[2], y:box[1] + Math.random()*box[3], r:20 + rn(20), a:1, c:col[i % col.length], s:rn(6)}); all++; }
  function rub(x, y){ if(off) return; var hit = 0; D.forEach(function(d){ if(d.a > 0 && Math.hypot(d.x - x, d.y - y) < d.r + 24){ d.a -= easy() ? .34 : .2; hit = 1; } }); if(hit){ if(foam.length < 60) foam.push({x:x + rn(30) - 15, y:y + rn(30) - 15, r:5 + rn(9), t:1}); if(Math.random() < .25) Audio_.noise(.08, 1500 + rn(900), .7, .05, 'bandpass'); } D = D.filter(function(d){ return d.a > .05; }); h.textContent = D.length ? '🧽 ' + Math.round(100*(1 - D.length/all)) + '% clean' : '✨ Sparkling clean!'; if(!D.length){ off = 1; Audio_.sparkle(); setTimeout(function(){ if(live(b, h)) end(); }, 1300); } }
  stage(b, 560, 280, {down:rub, move:rub, draw:function(g, t, dt){ draw(g, t); D.forEach(function(d){ g.globalAlpha = Math.min(.92, .25 + d.a*.7); g.fillStyle = d.c; g.beginPath(); for(var k=0; k<9; k++){ var a = k/9*Math.PI*2, r = d.r*(.75 + .25*Math.sin(k*2.3 + d.s)); g.lineTo(d.x + Math.cos(a)*r*1.2, d.y + Math.sin(a)*r); } g.fill(); }); g.globalAlpha = 1; foam = foam.filter(function(f){ f.t -= dt*.8; f.y += dt*14; g.fillStyle = 'rgba(255,255,255,' + Math.max(0, f.t*.85) + ')'; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill(); g.strokeStyle = 'rgba(120,190,230,' + Math.max(0, f.t*.6) + ')'; g.lineWidth = 1.5; g.stroke(); return f.t > 0; }); if(!D.length) for(var i=0; i<5; i++) emo(g, '✨', box[0] + box[2]*(i + .5)/5, box[1] + 20 + Math.sin(t*4 + i*2)*18, 26); }}); h = hint(b, '👆 Rub off the dirt');
}

/* ============================ THE CAR WASH ============================ */
function wash(n, sum){
  n = n || 0; sum = sum || 0; var of = 3, c = ['#d9534f', '#4a78c2', '#ffc23a', '#4caf6a', '#ff8fb8'][rn(5)], van = rn(2), price = easy() ? 3 : 4 + rn(4);
  function car(g, t){ rr(g, 0, 0, 560, 280, 0, '#bfe6f2'); for(var i=0; i<8; i++){ g.fillStyle = i % 2 ? '#2f9fc0' : '#ffffff'; g.fillRect(i*70, 0, 70, 26); } rr(g, 0, 236, 560, 44, 0, '#8f9aa2'); rr(g, 80, 130, 400, 84, 26, c); if(van){ rr(g, 110, 46, 340, 110, 26, c); rr(g, 130, 62, 90, 54, 10, '#dff3ff'); rr(g, 234, 62, 90, 54, 10, '#dff3ff'); rr(g, 338, 62, 90, 54, 10, '#dff3ff'); } else { g.fillStyle = c; g.beginPath(); g.moveTo(140, 140); g.lineTo(200, 62); g.lineTo(350, 62); g.lineTo(420, 140); g.fill(); g.fillStyle = '#dff3ff'; g.beginPath(); g.moveTo(168, 132); g.lineTo(210, 76); g.lineTo(272, 76); g.lineTo(272, 132); g.fill(); g.beginPath(); g.moveTo(286, 132); g.lineTo(286, 76); g.lineTo(343, 76); g.lineTo(388, 132); g.fill(); } rr(g, 84, 156, 22, 20, 6, '#ff5a4a'); rr(g, 452, 156, 24, 20, 6, '#fff3a8'); [160, 400].forEach(function(x){ g.fillStyle = '#23272d'; g.beginPath(); g.arc(x, 214, 37, 0, 7); g.fill(); g.fillStyle = '#d5dbe0'; g.beginPath(); g.arc(x, 214, 18, 0, 7); g.fill(); }); }
  placeShow('🧽 Car wash', 'Car ' + (n + 1) + ' of ' + of, SUDS, n ? 'Here comes the next one!' : 'You are hired! This car drove through the mud. Rub it with the sponge until it shines.', function(b){ scrub(b, [100, 70, 360, 130], easy() ? 9 : 16, ['#7a5230', '#6a4526', '#8a6238'], car, function(){
    var bill = easy() ? price : 10, right = easy() ? price : 10 - price, tip = 1, tr = 0; placeShow('🧽 Car wash', easy() ? 'Take the money' : 'Give change', SUDS, easy() ? 'The wash costs ' + coins(price) + '. How many coins do they give you?' : 'The wash costs ' + coins(price) + '. They give you 10. How many coins do you give back?', function(b){ var h, gone = 0; if(easy()) b.appendChild(el('p', 'font-size:44px;text-align:center;margin:4px', new Array(price + 1).join('💰'))); K.tiles(b, mix([[right], [right + 1], [Math.max(0, right - 1) === right ? right + 2 : right - 1]].map(function(q){ return ['' + q[0], '', q[0] === right]; })), function(q, k, t){ if(gone) return; if(!q[2]){ Audio_.nope(); tr++; t.style.opacity = .35; h.textContent = easy() ? '💡 Count the money bags.' : '💡 Count up from ' + price + ' to 10.'; return; } gone = 1; Audio_.good(); var got = price + (tr ? 0 : tip); h.textContent = '⭐ +' + got + ' 💰' + (tr ? '' : ' with a tip'); setTimeout(function(){ if(!live(b, h)) return; if(n + 1 < of) wash(n + 1, sum + got); else done_(sum + got, ['wash', '🧽', 'I worked at the car wash'], '🧽 Car wash', 'Three shiny cars. You worked hard!', function(){ wash(); }); }, 1100); }); h = hint(b); }); }); });
}

/* ============================ THE TAXI ============================ */
var RIDERS = ['Ella', 'Tom', 'Nora', 'Leo', 'Mia', 'Sam', 'Lily', 'Jack'];
function taxi(){
  var P = mix(PLACES.filter(function(p){ return !p.metro && p.stop && !{reef:1, home:1, park:1}[p.id]; })), F = mix(PLACES.filter(function(p){ return p.metro; })), N = mix(RIDERS), a = P[0], b = P[1], c = P[2], d = F[0] || P[3], S = [], e = easy(), r1 = e ? 1 : 2, m1 = e ? 2 + rn(3) : 3 + rn(5), base = e ? 1 : 2, m2 = e ? 2 : 4 + rn(5), sum = r1*m1, two = base + m2*2;
  function q(t, say, pic, right, h, yes){ var C = mix([right, right + 1, Math.max(1, right - (e ? 1 : 2)) === right ? right + 2 : Math.max(1, right - (e ? 1 : 2))]); return {t:t, say:say, pic:pic, c:C.map(function(x){ return {t:x}; }), ok:C.indexOf(right), hint:h, yes:yes}; }
  S.push({x:a.stop[0], y:a.stop[1], ic:'🙋', txt:N[0] + ' needs a taxi at: ' + a.name}, {x:b.stop[0], y:b.stop[1], ic:'🚕', txt:'Take ' + N[0] + ' to: ' + b.name, q:q('The fare', 'We drove ' + m1 + ' miles. Every mile costs ' + coins(r1) + '. How much does ' + N[0] + ' pay?', '🚕', sum, 'Count ' + r1 + ' for every mile, ' + m1 + ' times.', m1 + ' × ' + r1 + ' = ' + sum)});
  S.push({x:c.stop[0], y:c.stop[1], ic:'🙋', txt:N[1] + ' is waiting at: ' + c.name}, {x:d.stop[0], y:d.stop[1], r:110, ic:'🚕', txt:'Take ' + N[1] + ' to: ' + d.name, q:q('A longer ride', 'Getting in costs ' + coins(base) + ', and every mile costs 2. We drove ' + m2 + ' miles. How much is that?', '🚕', two, 'First ' + m2 + ' miles times 2. Then add ' + base + '.', m2 + ' × 2 + ' + base + ' = ' + two)});
  placeLeave(); if(dv2.foot) Life.toCar(); Life.startJob({id:'taxi', n:'Taxi driver', ic:'🚕', pay:12, coins:24, thanks:'Two happy riders!', mem:['taxi', '🚕', 'I drove people around town in my taxi'], steps:S});
}

/* ============================ THE TRASH TRUCK ============================ */
function trash(){
  var H = mix(TOWN_HOUSES.map(function(h){ return {x:h.x + h.w/2, y:440}; })).slice(0, easy() ? 3 : 4), T = mix([['🍌', 'A banana peel', 'Compost, for the garden'], ['📰', 'An old newspaper', 'Paper'], ['🥤', 'A plastic bottle', 'Plastic'], ['🍎', 'An apple core', 'Compost, for the garden'], ['📦', 'A cardboard box', 'Paper']]), B = [['🌱', 'Compost, for the garden'], ['📄', 'Paper'], ['♻️', 'Plastic']], n = 0;
  var S = H.map(function(d, i){ return {x:d.x, y:d.y, r:60, ic:'🗑️', txt:(i ? 'Next house: ' : 'Follow the arrow and ') + 'empty the bin' + (i ? ' (' + (i + 1) + ' of ' + H.length + ')' : ''), done:function(){ Audio_.thud(); }}; });
  function ask(q){ return {ic:'♻️', txt:'Sort it: what can be used again?', q:{t:'Where does it go?', say:q[1] + '. Which bin is right?', pic:q[0], c:B.map(function(o){ return {ic:o[0], t:o[1]}; }), ok:B.map(function(o){ return o[1]; }).indexOf(q[2]), hint:'What is it made of? Food can turn into good soil.', yes:'Right! We do not throw away what can be used again.'}}; }
  S.push(ask(T[n++]), ask(T[n++])); if(!easy()) S.push(ask(T[n++]));
  placeLeave(); if(dv2.foot) Life.toCar(); Life.startJob({id:'trash', veh:'truck', n:'Trash truck', ic:'🗑️', pay:12, coins:20, thanks:'The street is clean!', mem:['trash', '🗑️', 'I drove the trash truck and sorted everything'], steps:S});
}

/* ============================ ZIGGY'S MACHINES ============================ */
var PAY = 6;
function clean(back){
  placeShow('🧽 Clean the machines', 'Earn ' + PAY + ' coins', ZIG, 'Oh no, sticky fingers! Somebody ate cotton candy and played with my machine. Wipe it clean, and I will pay you.', function(b){ scrub(b, [190, 50, 180, 180], easy() ? 7 : 11, ['#ff9cc8', '#ffb9d9', '#e8a04a'], function(g, t){ rr(g, 0, 0, 560, 280, 0, '#241a4a'); for(var i=0; i<12; i++){ g.fillStyle = ['#ff5ab0', '#7fe6ff', '#ffe33f'][i % 3]; g.globalAlpha = .4 + .4*Math.sin(t*3 + i); g.beginPath(); g.arc(24 + i*46, 14, 5, 0, 7); g.fill(); } g.globalAlpha = 1; rr(g, 160, 26, 240, 254, 16, '#2f62d0'); rr(g, 178, 40, 204, 34, 8, '#fff3c4'); txt(g, 'TOWN SMASH', 280, 58, 20, '#1c1638'); rr(g, 184, 84, 192, 116, 10, '#0a0c1c'); emo(g, '🦖', 280 + Math.sin(t*2)*30, 146, 66); rr(g, 176, 210, 208, 40, 8, '#22262e'); [220, 300, 330, 360].forEach(function(x, i){ g.fillStyle = ['#ff3b4a', '#ffe33f', '#7fe6ff', '#6ee6a0'][i]; g.beginPath(); g.arc(x, 230, i ? 9 : 13, 0, 7); g.fill(); }); }, function(){ done_(PAY, ['ziggy', '🧽', 'I cleaned the game machines at the arcade'], '🕹️ Arcade', 'Look at that shine! Here are your coins.', null, ['🕹️ Back to the games', back || function(){ Arcade.open(); }]); }); });
}

/* ============================ THE JOB CENTER ============================ */
function at(id){ return function(){ if(window.Lab) Lab.enter(id); }; }
var LIST = [
  ['💇', 'Hair stylist', '15 to 21', function(){ Looks.work(); }], ['🧽', 'Car wash', '9 to 24', function(){ wash(); }], ['🚕', 'Taxi driver', '24', taxi], ['🗑️', 'Trash truck', '20', trash], ['🍕', 'Pizza delivery', '14', function(){ Life.work('pizza'); }],
  ['🚌', 'Bus driver', '16', function(){ Life.work('bus'); }], ['🍦', 'Ice cream truck', '16', function(){ Life.work('cones'); }], ['📰', 'Paper route', '12', function(){ Life.work('paper'); }], ['🚒', 'Firefighter', '12', function(){ Life.work('fire'); }], ['🚛', 'Big truck', '14 to 32', function(){ Rig.start(); }], ['🚚', 'Bottle delivery', '18', function(){ Lab.deliver(); }], ['🚨', 'Tow truck', '18', function(){ Trouble.towJob(); }],
  ['🍔', 'Diner', '10', at('diner')], ['🍪', 'Cookie factory', '10', at('cookies')], ['🎟️', 'Ticket seller', '10', function(){ Trip._.tickets(); }], ['🍿', 'Popcorn maker', '8', function(){ Trip._.popcorn(); }], ['🥚', 'Farm helper', '8', at('farm')], ['🏁', 'Race driver', 'up to 40', function(){ Race.open(); }]];
function open(){
  if(Life.job()) return Life.missions(); placeShow('💼 Job center', 'What do you want to work as?', BOSS, 'Good work, good pay! You have ' + coins(Life.biz().coins) + '. Every job tells you how many coins you can earn.', function(b){ var g = el('div'); g.className = 'grid3'; b.appendChild(g); LIST.forEach(function(q){ var t = el('div'), i = el('span', '', q[0]), s = el('span', 'display:block;font-size:14px;color:#ffd479', q[2] + ' 💰'); t.className = 'tile'; i.className = 'big'; t.appendChild(i); t.appendChild(document.createTextNode(q[1])); t.appendChild(s); t.onclick = function(){ Audio_.blip(760); q[3](); }; g.appendChild(t); }); });
}
window.Jobs = {open:open, clean:clean, PAY:PAY, _:{wash:wash, taxi:taxi, trash:trash, LIST:LIST}};
})();
