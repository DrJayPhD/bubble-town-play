/* ============================================================
   KEYS.JS - the game with a computer keyboard

   As soon as somebody presses a key, every button gets a small label
   with its key. A finger on the glass takes the labels away again.
     arrows or WASD  drive, walk, fly
     Space, E        the round buttons         J   jump
     1 to 9          the buttons and pictures  Enter  the first one
     Q menu  T town map  V view  B build  Z X the arrows  R horn
     H help          Esc leave
   Works only in the town (scene drive) and on the panels (lPlace). The
   older games under water keep their own keys. Plain Safari 12 JavaScript.
   ============================================================ */
(function(){
"use strict";
if(window.Keys) return;
var on = false, told = false, API = window.Keys = {}, NAME = {q:'Q', t:'T', v:'V', b:'B', z:'Z', x:'X'};
var css = document.createElement('style'); css.textContent = 'body.kb .pad[data-kb]::after,body.kb .tile[data-kb]::after{content:attr(data-kb);position:absolute;font:700 12px/18px Nunito,sans-serif;letter-spacing:0;color:#1c2230;background:#fff;border-radius:6px;padding:1px 7px;box-shadow:0 2px 0 rgba(3,24,43,.45);pointer-events:none}body.kb .pad[data-kb]::after{left:50%;bottom:9px;transform:translateX(-50%)}body.kb .tile[data-kb]{position:relative}body.kb .tile[data-kb]::after{left:6px;top:6px}body.kb button[data-kb]::after{content:attr(data-kb);display:inline-block;font:700 12px/18px Nunito,sans-serif;letter-spacing:0;color:#1c2230;background:#fff;border-radius:6px;padding:1px 7px;margin-left:8px;box-shadow:0 2px 0 rgba(3,24,43,.45);vertical-align:middle;pointer-events:none}body.kb .here button[data-kb],body.kb .cityTools button[data-kb],body.kb button.mb[data-kb]{position:relative}body.kb .cityTools button[data-kb]::after,body.kb button.mb[data-kb]::after{position:absolute;left:50%;bottom:-13px;margin:0;transform:translateX(-50%)}body.kb .here button[data-kb]::after{position:absolute;left:50%;top:-11px;margin:0;transform:translateX(-50%)}';
document.head.appendChild(css);
function $q(s){ return [].slice.call(document.querySelectorAll(s)).filter(function(e){ return e.offsetWidth && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden'; }); }
function town_(){ return typeof scene !== 'undefined' && scene === 'drive' && !!dv2; }
/* which key belongs to which button right now */
function map(){
  var o = [], n = 1, L; function put(k, e){ if(e) o.push([k, e]); } function num(e){ if(n < 10) put(String(n++), e); }
  if(overlay === 'lPlace'){ L = $q('#plBody .tile'); L.forEach(num); $q('#plBody button').forEach(num); put('Esc', $q('#plLeave')[0]); return o; }
  if(overlay || !town_()) return o; put('Space', $q('#padA')[0]); put('E', $q('#padB')[0]); if(window.Race && Race.on) put('J', $q('#padC')[0]); else put('C', $q('#padC')[0]);
  var z = 0; $q('#boatBar button').forEach(function(e){ var t = e.textContent; if(e.classList.contains('mb')) put(t.indexOf('🗺') >= 0 ? 'T' : t.indexOf('☰') >= 0 ? 'Q' : String(n++), e); else if(e.parentNode.className === 'cityTools'){ if(t.indexOf('Build') >= 0) put('B', e); else if(t.indexOf('◀') >= 0) put('Z', e); else if(t.indexOf('▶') >= 0) put('X', e); else if(!z++) put('V', e); else num(e); } else if(/Leave|Get off|I am done|Back to town/.test(t) && (window.Trip && Trip.on || window.Smash && Smash.on)) put('Esc', e); else num(e); }); return o;
}
function clear(){ [].forEach.call(document.querySelectorAll('[data-kb]'), function(e){ e.removeAttribute('data-kb'); }); }
function label(){ if(!on || typeof overlay === 'undefined') return; var M = map(), S = M.map(function(m){ return m[1]; }); [].forEach.call(document.querySelectorAll('[data-kb]'), function(e){ if(S.indexOf(e) < 0) e.removeAttribute('data-kb'); }); M.forEach(function(m){ if(m[1].getAttribute('data-kb') !== m[0]) m[1].setAttribute('data-kb', m[0]); }); }
setInterval(label, 220);
function start(){ if(on) return; on = true; document.body.classList.add('kb'); label(); }
function stop(){ if(!on) return; on = false; document.body.classList.remove('kb'); clear(); }
if(document.body.classList.contains('notouch')) start();
addEventListener('touchstart', stop, {passive:true});
function hit(e){ if(e.classList.contains('pad')){ var c = document.createEvent('Event'); c.initEvent('pointerdown', true, true); e.dispatchEvent(c); c = document.createEvent('Event'); c.initEvent('pointerup', true, true); e.dispatchEvent(c); } else e.click(); }
function help(){
  placeShow('⌨️ Keyboard', 'All the keys', null, 'The little white labels show the key for every button.', function(b){ var L = [['⬆️ ⬇️ ⬅️ ➡️', 'Drive, walk or fly (W A S D, too)'], ['Space', 'The blue round button'], ['E', 'The pink round button'], ['J', 'Jump'], ['1 to 9', 'The buttons and the pictures'], ['Enter', 'The first button, like “Go in”'], ['R', 'Horn'], ['V', 'Look from somewhere else'], ['Z and X', 'Blinkers'], ['T', 'Town map'], ['Q', 'The big menu'], ['B', 'Build'], ['H', 'This list'], ['Esc', 'Leave']], t = document.createElement('div'); t.style.cssText = 'columns:2 260px;font-size:17px;line-height:1.3;margin-top:6px'; L.forEach(function(q){ var r = document.createElement('div'), k = document.createElement('b'); r.style.cssText = 'break-inside:avoid;padding:5px 0'; k.textContent = q[0]; k.style.cssText = 'display:inline-block;min-width:74px;text-align:center;background:#fff;color:#1c2230;border-radius:8px;padding:2px 8px;margin-right:10px'; r.appendChild(k); r.appendChild(document.createTextNode(q[1])); t.appendChild(r); }); b.appendChild(t); });
}
/* in front of the older key handlers. Letters typed into a box are left alone */
addEventListener('keydown', function(e){
  var T = e.target && e.target.tagName, k, M, i; if(T === 'INPUT' || T === 'TEXTAREA'){ if(e.key !== 'Escape' && overlay === 'lPlace') e.stopImmediatePropagation(); return; }
  if(e.metaKey || e.ctrlKey || e.altKey) return; if(typeof overlay === 'undefined') return; k = String(e.key); if(k === 'Shift' || k === 'Tab') return; start(); if(!(overlay === 'lPlace' || town_() && !overlay)) return;
  if(!told && town_() && !overlay && dv2.t > 2){ told = true; toast('⌨️ Press H to see all the keys'); }
  if(e.repeat) return; k = k.toLowerCase(); M = map();
  if(k === 'enter'){ if(window.Trip && Trip.on && !overlay){ hit($q('#padA')[0] || document.createElement('i')); return; } for(i=0; i<M.length; i++) if(M[i][0] === '1'){ if(overlay && document.activeElement && document.activeElement.tagName === 'BUTTON') return; if(overlay && M[i][1].classList.contains('tile')) return; e.preventDefault(); hit(M[i][1]); return; } return; }
  if(k === 'h' && !overlay) return help(); if(k === 'r' && !overlay && !(window.Trip && Trip.on)){ if(!dv2.foot) honk(); return; }
  if(k === 'escape'){ for(i=0; i<M.length; i++) if(!overlay && M[i][0] === 'Esc'){ e.stopImmediatePropagation(); hit(M[i][1]); } return; } if(k === ' ' || k === 'e' || k === 'j') return;              // index.html and wild.js do these
  for(i=0; i<M.length; i++) if(M[i][0].toLowerCase() === k){ e.preventDefault(); hit(M[i][1]); label(); return; }
}, true);
API.on = function(){ return on; }; API.help = help; API.map = map; API.start = start; API.stop = stop;
})();
