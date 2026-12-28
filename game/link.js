/* ============================================================
   Bubble Town: finding each other.

   One card, opened from the first page, from town, and from the
   wave bar. It says in plain words whether the iPads are linked,
   what to do if they are not, and has buttons to go to each other.

   A link that ends in #family=CODE sets the family code, so one QR
   code can join every iPad. (The part after # is never sent to the
   web server.)

   Plain Safari 12 JavaScript, like the other town files.
   ============================================================ */
(function(){
"use strict";
if(window.Link) return;
var URL_ = 'play.drjay.phd/game', ask = null, last = '', said = '', typing = false, typed = '', ok = '', VER = 13;
var KEYS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';                      // the letters and numbers a code can have
function el(id){ return document.getElementById(id); }
function nameOf(id){ return diverName(playerDef(id)); }
function sister(){ return P === 'diver1' ? 'diver2' : P === 'diver2' ? 'diver1' : ''; }
function linked(){ return Net.st === 'on' ? peerList() : []; }
function clean(c){ return String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10); }

/* ---------------- a code that came in the address ---------------- */
function fromAddress(){
  var m = /[#&]family=([A-Za-z0-9]{4,10})/.exec(location.hash); if(!m) return;
  var c = clean(m[1]), old = familyCode();
  try{ history.replaceState(null, '', location.pathname + location.search); }catch(e){}
  if(c === old){ ok = '✅ This iPad already has the right code.'; setTimeout(function(){ if(!P || scene === 'title') open(); }, 300); return; }
  if(old && !confirm('Join the family with the code ' + c + '? This iPad has the code ' + old + ' now.')) return;
  setFamilyCode(c); paint(); ok = '✅ It worked! This iPad has the family code now.'; setTimeout(function(){ if(!P || scene === 'title') open(); else toast('👭 This iPad joined the family!'); }, 300);
}

/* ---------------- what is going on, in plain words ---------------- */
function state(){
  var s = sister(), nm = s ? nameOf(s) : 'the others', L = linked();
  if(!Net.code && !familyCode()) return ['🔗', 'Play together', 'This iPad is not linked yet, so you are playing on your own. Every iPad needs the same family code.'];
  if(!P) return ['👭', 'Who is playing on this iPad?', 'Tap your diver. The other iPad needs the same code and a different diver.'];
  if(L.length) return ['✅', 'You are together!', 'Playing with ' + L.map(function(p){ return p.s.nm; }).join(' and ') + '.'];
  if(Net.st === 'same') return ['✋', 'Two of the same diver', 'Another iPad is already playing as ' + nameOf(P) + '. Each iPad needs its own diver. Go back to the first page on one iPad and pick somebody else.'];
  if(Net.st === 'offline' || Net.st === 'nolib') return ['📶', 'No internet', 'This iPad cannot reach the internet. Check the Wi-Fi, then try again.'];
  if(Net.st === 'error') return ['⚠️', 'That did not work', 'Something went wrong while linking. Tap Try again.'];
  if(blocked()) return ['🧱', 'Found, but blocked', 'I can find ' + nameOf(blocked()) + ', but the Wi-Fi will not let the two iPads talk. Turning on the microphone on both iPads often fixes it. Also check that both use the same Wi-Fi.'];
  return ['🔎', 'Looking for ' + nm + '…', 'On the other iPad, open Bubble Town' + (s ? ' and pick ' + (s === 'diver1' ? 'the first diver' : 'the second diver') : '') + '. Its 👭 button must show the same code as this one.'];
}
function blocked(){ for(var k in Net.peers) if(Net.peers[k].blocked && !(Net.peers[k].conn && Net.peers[k].conn.open)) return FIXED_ROLES.indexOf(k) >= 0 ? k : 'friend'; return ''; }
function where(f){ return f.dr ? 'is asleep, and dreaming' : f.hs ? 'is in ' + House.title(f.hs.id) : f.ga && window.Garage ? 'is in ' + Garage.name(f.ga.id) : f.gy ? 'is training in the gym' : f.ap ? f.ap[6] ? 'is flying with Santa' : 'is flying an airplane' : f.mn ? 'is on the moon' : f.mr ? 'is on Mars' : f.sf && f.sf[0] === 'p' ? 'is flying a rocket' : LAYER_SAYS[f.ov] || SCENE_SAYS[f.sc] || 'is playing'; }

/* ---------------- the card ---------------- */
function btn(box, label, fn, cls){ var b = document.createElement('button'); b.type = 'button'; b.className = 'btn ' + (cls || 'gold'); b.textContent = label; b.style.margin = '6px 8px 0 0'; b.onclick = fn; box.appendChild(b); return b; }
function note(box, txt){ var p = document.createElement('p'); p.className = 'sub'; p.style.margin = '10px 0 0'; p.textContent = txt; box.appendChild(p); return p; }
function sig(){ var s = state(); return s.join('|') + familyCode() + typing + typed + ok + (Net.mic ? 1 : 0) + linked().map(function(p){ return p.role + where(p.s); }).join() + scene; }
/* the code goes in with big buttons, not the iPad's keyboard. The sixth letter finishes it */
function pad(box){
  var row = document.createElement('div'), g = document.createElement('div'), i, d; row.style.cssText = 'text-align:center;margin:8px 0 12px'; g.style.cssText = 'text-align:center';
  for(i=0; i<6; i++){ d = document.createElement('span'); d.textContent = typed.charAt(i) || ' '; d.style.cssText = 'display:inline-block;width:46px;height:54px;line-height:54px;margin:0 4px;border-radius:12px;font-size:32px;font-weight:700;text-align:center;vertical-align:top;color:#ffe08a;background:rgba(3,24,43,.7);border:2px solid ' + (i === typed.length ? '#ffe08a' : 'rgba(190,248,255,.35)'); row.appendChild(d); }
  function key(label, fn, w){ var x = document.createElement('button'); x.type = 'button'; x.textContent = label; x.setAttribute('aria-label', label); x.style.cssText = 'width:' + (w || 58) + 'px;height:50px;margin:4px;border-radius:12px;border:1.5px solid rgba(190,248,255,.45);background:rgba(20,80,120,.75);color:#fff;font-size:24px;font-weight:700;padding:0;touch-action:manipulation'; x.onclick = fn; g.appendChild(x); }
  KEYS.split('').forEach(function(c){ key(c, function(){ add(c); }); }); key('⌫', function(){ typed = typed.slice(0, -1); draw(true); }, 90);
  box.appendChild(row); box.appendChild(g);
}
function add(c){ if(typed.length >= 6) return; typed += c; try{ Audio_.blip(500 + typed.length*70); }catch(e){} if(typed.length === 6) use(typed); else draw(true); }
function use(c){ typing = false; typed = ''; setFamilyCode(c); paint(); ok = familyCode() === c ? '✅ It worked! This iPad has the code now.' : '⚠️ This iPad could not save the code. Is it in Private Browsing?'; try{ Audio_.great(); }catch(e){} draw(true); }
function wide(b){ b.style.cssText += ';font-size:22px;padding:14px 22px'; return b; }
function pick(id){ ok = ''; startProfile(id); setTimeout(open, 1300); }
function draw(force){
  if(!el('lLink').classList.contains('on')) return; if(!force && sig() === last) return;
  last = sig(); var s = state(), box = el('linkBody'), code = familyCode(), L = linked(), t; box.innerHTML = ''; el('linkOut').textContent = !P || scene === 'title' ? 'Back' : 'Keep playing';
  if(typing || !code){
    el('linkEye').textContent = '🔢'; el('linkTitle').textContent = 'Put in the family code'; el('linkSay').textContent = 'Tap the 6 letters and numbers. Do the same on the other iPad.'; pad(box);
    if(code) btn(box, '‹ Keep ' + code, function(){ typing = false; typed = ''; draw(true); }, 'ghost'); else btn(box, 'No code yet? Make one', function(){ use(newFamilyCode()); }, 'ghost'); return; }
  el('linkEye').textContent = s[0]; el('linkTitle').textContent = s[1]; el('linkSay').textContent = s[2];
  if(ok){ t = note(box, ok); t.style.cssText += ';font-size:22px;font-weight:700;color:#8df0b0'; }
  if(P && said !== s[1]){ said = s[1]; try{ sayEn(s[1] + '. ' + s[2]); }catch(e){} }
  if(!P) ['diver1', 'diver2', 'papa', 'mama'].forEach(function(id, i){ wide(btn(box, nameOf(id), function(){ pick(id); }, i < 2 ? 'gold' : 'ghost')); });
  L.forEach(function(p){ var f = p.s; note(box, f.nm + ' ' + where(f) + '.');
    if(f.hs) wide(btn(box, '🏡 Go in with ' + f.nm, function(){ close(); House.open(f.hs.id); }));
    else if(f.ga && window.Garage) wide(btn(box, '🔧 Go in with ' + f.nm, function(){ close(); if(!canGo()){ toast('Finish this first, then go to town'); return; } var id = f.ga && f.ga.id; if(id) town(function(){ Garage.open(id); }); }));
    else if(f.sc === 'drive') wide(btn(box, '✨ Go to ' + f.nm, function(){ close(); hop(p.role); }));
    wide(btn(box, '📣 Meet ' + f.nm + ' in town', function(){ close(); if(scene !== 'drive' && !canGo()){ toast('Finish this first, then go to town'); return; }
      try{ p.conn.send({k:'come'}); }catch(e){} toast('📣 Asked ' + f.nm + ' to come to town'); if(scene !== 'drive') town(); }, f.sc === 'drive' ? 'ghost' : 'gold')); });
  t = note(box, 'Family code: '); var b = document.createElement('b'); b.textContent = code; b.style.cssText = 'font-size:30px;letter-spacing:.14em;color:#ffe08a'; t.appendChild(b);
  if(!L.length && P && Net.st === 'same') btn(box, '‹ Pick another diver', function(){ close(); leaveTown(); goTitle(); });
  if(!L.length && P && blocked() && !Net.mic) btn(box, '🎙️ Turn on the microphone', function(){ netMicOn().then(function(yes){ if(yes) netStart(); draw(true); }); });
  if(!L.length && P) btn(box, '↻ Try again', function(){ ok = ''; netStart(); draw(true); }, 'ghost');
  btn(box, '🔢 Change the code', function(){ typing = true; typed = ''; ok = ''; draw(true); }, 'ghost');
  // small print a grown-up can read out if it will not work
  t = note(box, 'Version ' + VER + ' · ' + (P ? P === 'diver1' ? 'diver 1' : P === 'diver2' ? 'diver 2' : P : 'no diver yet') + ' · ' + (L.length ? 'linked' : blocked() ? 'blocked' : !window.Peer ? 'no link library' : P ? Net.st : 'not started') + (Net.err ? ' · ' + Net.err : '')); t.style.cssText += ';font-size:12px;opacity:.6';
}
var back = null;
function open(){ said = ''; typed = ''; typing = false; back = overlay; openLayer('lLink'); if(P && familyCode() && !Net.peer) netStart(); draw(true); }
function close(){ ok = ''; try{ speechSynthesis.cancel(); }catch(e){} if(!P || scene === 'title'){ openLayer('lTitle'); return; } var b = back === 'lHome' || back === 'lResult' ? back : null; openLayer(b); if(!b) showHud(true); if(scene === 'drive' && dv2){ el('boatBar').dataset.key = ''; driveBar(); } }

/* ---------------- going to each other ---------------- */
function canGo(){ return scene === 'drive' || scene === 'ocean' || (scene === 'yard' && !(typeof yard !== 'undefined' && yard && yard.phase === 'reveal')); }
function leaveTown(){ if(scene === 'drive'){ el('boatBar').hidden = true; dv2 = null; } }
function town(then){ if(scene === 'drive' && dv2){ if(then) then(); return; } fadeTo(function(){ startDrive('garage'); if(then) then(); }); }
/* the closest bit of road to a spot, a car length away from it */
function road(x, y){ var best = null, bd = 1e12; ROADS.forEach(function(r){ var px = clamp(x, Math.min(r.x1, r.x2), Math.max(r.x1, r.x2)), py = clamp(y, Math.min(r.y1, r.y2), Math.max(r.y1, r.y2)), d = Math.hypot(px - x, py - y); if(d < bd){ bd = d; best = {x:px, y:py, r:r}; } });
  if(!best) return null; var r = best.r, hor = r.y1 === r.y2, a = hor ? Math.min(r.x1, r.x2) : Math.min(r.y1, r.y2), b = hor ? Math.max(r.x1, r.x2) : Math.max(r.y1, r.y2), v = hor ? best.x : best.y; v = v - 90 > a ? v - 90 : Math.min(b, v + 90); return hor ? [v, best.y + 18] : [best.x - 18, v]; }
function hop(role){
  var p = Net.peers[role], f = p && p.s; if(!f) return;
  if(!canGo()){ toast('Finish this first, then go to town'); return; }
  if(window.Train) Train.quit(); town(function(){ if(!dv2 || f.sc !== 'drive' || f.x === null) return; var q = road(f.x, f.y); if(!q) return;
    dv2.x = q[0]; dv2.y = q[1]; dv2.v = 0; dv2.auto = null; dv2.goal = null; dv2.park = null; dv2.door = 0; dv2.a = Math.atan2(f.y - q[1], f.x - q[0]); if(dv2.foot) dv2.foot.look = dv2.a;
    toast('✨ Here is ' + f.nm + '!'); Audio_.great(); }); }
/* somebody asked us to come. If this girl is busy, wait for a good moment (up to two minutes) */
function got(role){ if(role && Net.peers[role]) ask = {role:role, t:Date.now()}; }
function tick(){
  try{ draw();
    if(!ask || !P || !save) return; var p = Net.peers[ask.role], f = p && p.s; if(!f || Date.now() - ask.t > 120000){ ask = null; return; }
    if(overlay || !canGo() || f.sc !== 'drive' || (dv2 && (dv2.placing || dv2.work !== undefined)) || (window.Garage && Garage.on) || (window.Gym && Gym.on) || (window.Plane && Plane.on) || (window.Pets && Pets.on) || (window.Disc && Disc.on) || (window.Cop && Cop.busy()) || (window.Times && Times.on) || (window.Train && Train.on)) { if(!ask.told){ ask.told = 1; toast('📣 ' + f.nm + ' wants to play in town!'); } return; }
    var role = ask.role; ask = null; try{ sayEn(f.nm + ' wants to play in town! Do you want to go?'); }catch(e){}
    choose('Play together', '📣 ' + f.nm + ' wants to play in town!', 'Do you want to go?', {ic:'✨', label:'Yes, let’s go!', desc:'Go right to ' + f.nm, fn:function(){ hop(role); }}, {ic:'⏳', label:'Not now', desc:'Keep playing here', fn:function(){}});
  }catch(e){ console.error('link', e); }
}
/* the button on the first page */
function paint(){ var b = el('btnLink'); if(b) b.textContent = familyCode() ? '👭 Play together · ' + familyCode() : '👭 Play together'; }
function chip(){ var s = sister(), L = linked(); return L.length ? '👭 ' + L.map(function(p){ return tagName(p.s); }).join(', ') : '👭 Find ' + (s && window.Tags ? Tags.who(s) : 'family'); }
/* is this the owner's real house, or only what this iPad remembers? */
function visitNote(id){ if(id === P || (Net.peers[id] && Net.peers[id].s)) return; setTimeout(function(){ toast('This may not be ' + nameOf(id) + '’s newest house. Link the iPads to see it: 👭'); }, 700); }

el('btnLink').onclick = open; el('linkOut').onclick = close; el('findBtn').onclick = open;
addEventListener('hashchange', fromAddress);
document.addEventListener('visibilitychange', function(){ if(!document.hidden && P && Net.code){ if(!Net.peer || Net.peer.destroyed || Net.peer.disconnected) netStart(); else netDial(); } });
setInterval(tick, 700); paint(); fromAddress();
window.Link = {open:open, close:close, got:got, hop:hop, chip:chip, state:state, paint:paint, visitNote:visitNote, road:road};
})();
