/* ============================================================
   Bubble Town: help with the learning questions, so nobody is
   ever stuck, and the family's choice about Russian.

     GLOW     after a few seconds the right answer starts to glow
     HELP     a "Help me" button: it glows now, and the word is
              read aloud next to its picture
     RUSSIAN  full   a letter or a word at every letter door
              bonus  the same, with a button to go straight in
              off    English letters instead, and no Russian words
   The choice belongs to this device: btplay.russian.
   Plain Safari 12 JavaScript.
   ============================================================ */
(function(){
"use strict";
if(window.Help) return;
var KEY = 'btplay.russian', WAIT = 5000, timer = 0, mode = null;
var EN = [['A','apple','🍎'], ['B','banana','🍌'], ['C','cat','🐱'], ['D','dog','🐶'], ['E','egg','🥚'], ['F','fish','🐟'], ['G','grapes','🍇'], ['H','house','🏠'], ['I','ice cream','🍦'], ['K','key','🔑'], ['L','lemon','🍋'], ['M','moon','🌙'], ['N','nose','👃'], ['O','octopus','🐙'], ['P','penguin','🐧'], ['R','rabbit','🐰'], ['S','sun','☀️'], ['T','turtle','🐢'], ['U','umbrella','☂️'], ['V','violin','🎻'], ['W','whale','🐳'], ['Z','zebra','🦓']];
function ru(){ if(mode) return mode; try{ mode = localStorage.getItem(KEY); }catch(e){} if(mode !== 'bonus' && mode !== 'full') mode = 'off'; return mode; }
function setRu(m){ mode = m; try{ localStorage.setItem(KEY, m); }catch(e){} }
function off(){ return ru() === 'off'; }
function clear(){ clearTimeout(timer); timer = 0; }
/* find: gives the right button, or nothing once the question is over */
function watch(find, shown, ms){ clear(); timer = setTimeout(function(){ glow(find, shown); }, ms || WAIT); }
function glow(find, shown){ clear(); var b = find(); if(!b || !document.body.contains(b)) return false; b.classList.add('glow'); if(shown) shown(); return true; }
function label(r, en){ return off() ? '<b>' + en + '</b>' : r + '<span class="cost">' + en + '</span>'; }
function letter(easy){ var q = EN[Math.floor(Math.random()*EN.length)]; return {type:'en', l:q[0], w:q[1], ic:q[2], easy:easy, pool:EN}; }
var SET = [['full', '🔤', 'Every letter door', 'A Russian letter or word at each one'], ['bonus', '🎁', 'As a bonus', 'Try it for pearls, or go straight in'], ['off', '🇦', 'English only', 'English letters at the doors']];
SET[2][1] = 'ABC';
function settings(box, then){
  box.innerHTML = ''; var g = document.createElement('div'); g.className = 'grid3'; box.appendChild(g);
  SET.forEach(function(s){ var t = document.createElement('div'); t.className = 'tile' + (ru() === s[0] ? ' sel' : ''); t.innerHTML = '<span class="big">' + s[1] + '</span>' + s[2] + '<span class="cost">' + s[3] + '</span>'; t.onclick = function(){ Audio_.blip(700); setRu(s[0]); settings(box, then); if(then) then(); }; g.appendChild(t); });
  var p = document.createElement('p'); p.className = 'note'; p.textContent = 'This is for everybody who plays on this iPad. Every question has a “Help me” button, and the right answer starts to glow after a few seconds.'; box.appendChild(p);
}
/* with Russian off, nothing is read aloud in Russian */
var say = Audio_.say; Audio_.say = function(w, slow){ if(off()) return; return say.call(Audio_, w, slow); };
window.Help = {ru:ru, setRu:setRu, off:off, watch:watch, glow:glow, clear:clear, label:label, letter:letter, settings:settings, WAIT:WAIT};
})();
