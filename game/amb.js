/* ============================================================
   Bubble Town: what you hear around you.

   ALL THE TIME  the engine of your car or boat, wind in the sleigh
                 and on a bicycle, waves, cars and trains going by
   NOW AND THEN  footsteps, trees that rustle, people talking,
                 birds, a door bell, tires on the runway
   MUSIC         a choir for the carolers and a band for the parade
   Everything is made on the spot, like in sounds.js. It looks at
   the town ten times a second, so an old iPad can keep up.
   Plain Safari 12 JavaScript.
   ============================================================ */
(function(){
"use strict";
if(window.Amb) return;
var LOW = !!window.LEGACY, KEY = 'btplay.sound', off = false, V = {}, T = 0, cd = 0, step_ = 0, left = 0, lx = null, ly = 0, treeT = {}, birdT = 6, talkT = {}, clack = 0, song = null, duck = 1, buf = null, gust = 1, gustT = 0, wave = 1, last = '';
var LEV = [0, .35, 1], set_ = {bg:2, game:2}; try{ var o_ = JSON.parse(localStorage.getItem(KEY) || 'null'); ['bg', 'game'].forEach(function(k){ if(o_ && LEV[o_[k]] !== undefined) set_[k] = o_[k]; }); if(!o_ && localStorage.getItem('btplay.quiet') === '1') set_.bg = 0; }catch(e){}
function levels(){ ['bg', 'game'].forEach(function(k){ Audio_.setVol(k, LEV[set_[k]]); }); off = !set_.bg; } levels();
function ac(){ return Audio_.ac && Audio_.ac.state !== 'closed' ? Audio_.ac : null; }
function out(){ return Audio_.bus('bg'); }
function noise(c){ if(buf) return buf; var n = c.sampleRate*3, d, i; buf = c.createBuffer(1, n, c.sampleRate); d = buf.getChannelData(0); for(i=0; i<n; i++) d[i] = Math.random()*2 - 1; return buf; }
function filt(c, ty, f, q){ var b = c.createBiquadFilter(); b.type = ty; b.frequency.value = f; b.Q.value = q || .7; return b; }
function set(p, v, s){ p.setTargetAtTime(v, Audio_.ac.currentTime, s || .15); }

/* ============================ SOUNDS THAT GO ON ============================ */
/* an engine: two low reeds and a little breath. am is the putt-putt of a boat */
function engine(id, f, cut, g, am, dep){
  var c = ac(), e = V[id]; if(!c) return; if(!e){ if(!g) return; e = V[id] = {a:c.createOscillator(), b:c.createOscillator(), n:c.createBufferSource(), m:c.createOscillator(), mg:c.createGain(), x:c.createGain(), f:filt(c, 'lowpass', 400, 1.1), nf:filt(c, 'bandpass', 300, .8), ng:c.createGain(), g:c.createGain()};
    e.a.type = 'sawtooth'; e.b.type = 'square'; e.n.buffer = noise(c); e.n.loop = true; e.g.gain.value = 0; e.x.gain.value = .8; e.mg.gain.value = 0; e.ng.gain.value = .45; e.a.connect(e.f); e.b.connect(e.f); e.f.connect(e.x); e.n.connect(e.nf); e.nf.connect(e.ng); e.ng.connect(e.x); e.m.connect(e.mg); e.mg.connect(e.x.gain); e.x.connect(e.g); e.g.connect(out(c)); e.a.start(); e.b.start(); e.n.start(); e.m.start(); }
  set(e.g.gain, g, .12); if(!g) return; set(e.a.frequency, f, .1); set(e.b.frequency, f*1.505, .1); set(e.f.frequency, cut, .12); set(e.nf.frequency, cut*.9, .12); set(e.m.frequency, am || 8, .1); set(e.mg.gain, dep || 0, .1);
}
/* moving air or water: noise through one filter */
function air(id, ty, f, q, g, s){
  var c = ac(), e = V[id]; if(!c) return; if(!e){ if(!g) return; e = V[id] = {n:c.createBufferSource(), f:filt(c, ty, f, q), g:c.createGain()}; e.n.buffer = noise(c); e.n.loop = true; e.g.gain.value = 0; e.n.connect(e.f); e.f.connect(e.g); e.g.connect(out(c)); e.n.start(0, Math.random()*2); }
  set(e.g.gain, g, s || .25); if(g) set(e.f.frequency, f, s || .25);
}
function reed(g){ var c = ac(), e = V.stall; if(!c) return; if(!e){ if(!g) return; e = V.stall = {a:c.createOscillator(), b:c.createOscillator(), f:filt(c, 'bandpass', 900, 1.4), g:c.createGain()}; e.a.type = 'sawtooth'; e.b.type = 'square'; e.a.frequency.value = 470; e.b.frequency.value = 474; e.g.gain.value = 0; e.a.connect(e.f); e.b.connect(e.f); e.f.connect(e.g); e.g.connect(out(c)); e.a.start(); e.b.start(); } set(e.g.gain, g, .06); if(g){ set(e.a.frequency, 440 + g*1500, .2); set(e.b.frequency, 444 + g*1500, .2); } }
function hush(keep){ Object.keys(V).forEach(function(k){ if(!keep || keep.indexOf(k) < 0) set(V[k].g.gain, 0, .15); }); }

/* ============================ SOUNDS THAT HAPPEN ============================ */
function n(d, f, q, g, ty, w, f2){ Audio_.noise(d, f, q, g*duck, ty, w || 0, f2 || 0); }
function snow(){ try{ return !!Life.white(); }catch(e){ return false; } }
function foot(){ if(snow()){ n(.07, 2100 + Math.random()*700, .7, .035, 'bandpass'); n(.06, 1300, .8, .03, 'bandpass', .05); } else { n(.05, 700 + Math.random()*250, 1, .06, 'lowpass'); n(.03, 2400, 1, .012, 'bandpass', .012); } }
function rustle(){ for(var i=0; i<(LOW ? 3 : 6); i++) n(.09 + Math.random()*.1, 2600 + Math.random()*2600, .8, .03 + Math.random()*.025, 'bandpass', i*.055 + Math.random()*.03); }
/* people talking: not words, only the tune of a voice, with a mouth that opens and closes */
function babble(hi, g){
  var c = ac(); if(!c || off) return; var t = c.currentTime + .02, k = 4 + Math.floor(Math.random()*4), i, o = c.createOscillator(), a = filt(c, 'bandpass', 600, 5), b = filt(c, 'bandpass', 1500, 6), x = c.createGain(), f = (hi ? 290 : Math.random() < .5 ? 205 : 122)*(1 + Math.random()*.12), M = [[320, 2300], [560, 1800], [760, 1250], [480, 900], [340, 800]];
  o.type = 'sawtooth'; x.gain.value = 0; o.connect(a); o.connect(b); a.connect(x); b.connect(x); x.connect(out(c)); o.start(t);
  for(i=0; i<k; i++){ var d = .1 + Math.random()*.1, m = M[Math.floor(Math.random()*5)], p = f*(1 + (Math.random() - .4)*.28)*(i === k - 1 ? .86 : 1); o.frequency.setTargetAtTime(p, t, .03); a.frequency.setTargetAtTime(m[0], t, .03); b.frequency.setTargetAtTime(m[1], t, .03); x.gain.setTargetAtTime(g, t, .02); x.gain.setTargetAtTime(g*.12, t + d, .025); t += d + .05; } x.gain.setTargetAtTime(0, t, .03); o.stop(t + .3);
}
function hoot(){ [0, .5, .72].forEach(function(w, i){ Audio_.sweep(330, 300, i ? .2 : .36, 'sine', .022*duck, w); }); }
function gull(){ [0, .32, .6].forEach(function(w){ Audio_.sweep(1500, 880, .22, 'sawtooth', .008*duck, w); }); }
/* rubber that suddenly has to turn very fast */
function screech(v){ [0, .1].forEach(function(w, i){ n(.2, 1900 - i*250, 3.5, .22*(v || 1), 'bandpass', w, 1100); Audio_.sweep(1250 - i*160, 780, .17, 'sawtooth', .035*(v || 1), w); }); n(.5, 240, .8, .2, 'lowpass', .1); }
function door(){ Snd.bell(1568, .035, .8); Snd.bell(1319, .03, .9, .14); }
function starter(){ for(var i=0; i<4; i++) n(.07, 520, 1.4, .09, 'bandpass', i*.085); Audio_.sweep(60, 150, .4, 'sawtooth', .05, .34); }
/* an ice cream cone: licks first, crunches at the end, and then mmm */
function lick(i){ if(i < 3){ n(.24, 700, 2.2, .16, 'bandpass', 0, 2600); Audio_.sweep(260, 520, .16, 'sine', .05, .05); } else if(i < 5){ n(.06, 1900, 1.1, .2, 'bandpass'); n(.05, 1300, 1.2, .18, 'bandpass', .08); n(.07, 2300, 1, .12, 'bandpass', .15); } else mmm(); }
function mmm(){ var c = ac(); if(!c) return; var t = c.currentTime + .02, o = c.createOscillator(), f = filt(c, 'lowpass', 420, 1), g = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(300, t); o.frequency.linearRampToValueAtTime(390, t + .22); o.frequency.linearRampToValueAtTime(270, t + .75); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.11, t + .08); g.gain.setValueAtTime(.11, t + .55); g.gain.linearRampToValueAtTime(0, t + .8); o.connect(f); f.connect(g); g.connect(Audio_.bus('game')); o.start(t); o.stop(t + .85); }
/* the gym: thick cloth, and somebody landing flat on the mat */
function cloth(){ for(var i=0; i<4; i++) n(.09, 1100 + Math.random()*900, .7, .06, 'bandpass', i*.11 + Math.random()*.05); }
function slam(){ n(.12, 1500, .7, .2, 'bandpass'); n(.34, 170, 1, .42, 'lowpass', .01); Audio_.tone(62, .3, 'sine', .16); }

/* ============================ THE CHOIR AND THE BAND ============================ */
/* a tune is [note, beats, chord]. Three other voices find their own note in the chord */
var CH = {C:[0, 4, 7], F:[5, 9, 0], G:[7, 11, 2], D:[2, 6, 9]};
function tune(s){ return s.split(' ').map(function(q){ var p = q.split(','); return [+p[0], +p[1], CH[p[2]]]; }); }
var SONG = {
  joy:{b:.6, t:tune('72,1,C 71,.75,G 69,.25,F 67,1.5,C 65,.5,G 64,1,C 62,1,G 60,1.5,C 67,.5,C 69,1.5,F 69,.5,F 71,1.5,G 71,.5,G 72,2,C 72,.5,C 72,.5,C 71,.5,C 69,.5,C 67,.75,C 65,.25,C 64,.5,C 72,.5,C 72,.5,C 71,.5,C 69,.5,C 67,.75,C 65,.25,C 64,.5,C 64,.5,C 64,.5,C 64,.5,C 64,.5,C 64,.25,C 65,.25,C 67,1.5,C 65,.25,G 64,.25,G 62,.5,G 62,.5,G 62,.5,G 62,.25,G 64,.25,G 65,1.5,G 64,.25,C 62,.25,G 60,.5,C 72,1,C 69,.5,F 67,.75,C 65,.25,F 64,.5,C 65,.5,F 64,1,C 62,1,G 60,2.5,C')},
  silent:{b:.62, t:tune('67,1.5,C 69,.5,C 67,1,C 64,3,C 67,1.5,C 69,.5,C 67,1,C 64,3,C 74,2,G 74,1,G 71,3,G 72,2,C 72,1,C 67,3,C 69,2,F 69,1,F 72,1.5,F 71,.5,F 69,1,F 67,1.5,C 69,.5,C 67,1,C 64,3,C 69,2,F 69,1,F 72,1.5,F 71,.5,F 69,1,F 67,1.5,C 69,.5,C 67,1,C 64,3,C 74,2,G 74,1,G 77,1.5,G 74,.5,G 71,1,G 72,3,C 76,3,C 72,1.5,C 67,.5,C 64,1,C 67,1.5,G 65,.5,G 62,1,G 60,4,C')},
  jingle:{b:.36, t:tune('64,1,C 64,1,C 64,2,C 64,1,C 64,1,C 64,2,C 64,1,C 67,1,C 60,1.5,C 62,.5,C 64,4,C 65,1,F 65,1,F 65,1.5,F 65,.5,F 65,1,C 64,1,C 64,1,C 64,.5,C 64,.5,C 64,1,D 62,1,D 62,1,D 64,1,D 62,2,G 67,2,G 64,1,C 64,1,C 64,2,C 64,1,C 64,1,C 64,2,C 64,1,C 67,1,C 60,1.5,C 62,.5,C 64,4,C 65,1,F 65,1,F 65,1.5,F 65,.5,F 65,1,C 64,1,C 64,1,C 64,.5,C 64,.5,C 67,1,G 67,1,G 65,1,G 62,1,G 60,4,C')},
  waltz:{b:.36, t:tune('60,1,C 60,1,C 64,1,C 67,1,C 67,2,C 79,1,C 79,2,C 76,1,C 76,2,C 60,1,C 60,1,C 64,1,C 67,1,C 67,2,G 79,1,G 79,2,G 77,1,G 77,2,G 59,1,G 59,1,G 62,1,G 69,1,G 69,2,G 81,1,G 81,2,G 77,1,G 77,2,G 59,1,G 59,1,G 62,1,G 69,1,G 69,2,C 81,1,C 81,2,C 76,1,C 76,2,C 60,1,C 60,1,C 64,1,C 67,1,C 72,2,C 84,1,C 84,2,C 79,1,C 79,2,C 60,1,C 60,1,C 64,1,C 67,1,C 72,2,F 84,1,F 84,2,F 81,1,F 81,2,F 62,1,F 62,1,F 65,1,F 69,1,F 69,4,F 66,1,D 67,1,C 76,4,C 72,1,C 64,1,C 64,2,G 62,1,G 69,2,G 67,1,G 60,4,C')},
  twinkle:{b:.5, t:tune('60,1,C 60,1,C 67,1,C 67,1,C 69,1,F 69,1,F 67,2,C 65,1,F 65,1,F 64,1,C 64,1,C 62,1,G 62,1,G 60,2,C 67,1,C 67,1,C 65,1,F 65,1,F 64,1,C 64,1,C 62,2,G 67,1,C 67,1,C 65,1,F 65,1,F 64,1,C 64,1,C 62,2,G 60,1,C 60,1,C 67,1,C 67,1,C 69,1,F 69,1,F 67,2,C 65,1,F 65,1,F 64,1,C 64,1,C 62,1,G 62,1,G 60,2,C')}};
function below(m, ch){ for(var k=m - 1; k>m - 13; k--) if(ch.indexOf(((k % 12) + 12) % 12) >= 0) return k; return m - 12; }
function hz(m){ return 440*Math.pow(2, (m - 69)/12); }
function parts(q){ var a = below(q[0] - 2, q[2]), te = below(a - 1, q[2]), b = 48 + q[2][0]; if(b > 52) b -= 12; return [q[0], a, te, b]; }
/* plays the whole song. Says how long it is, in seconds */
function play(id, band){
  var S = SONG[id], c = ac(), len = 0; S.t.forEach(function(q){ len += q[1]*S.b; }); end(); if(!c || off || c.state !== 'running') return len;
  var t0 = c.currentTime + .08, g = c.createGain(), O = [], lf = c.createOscillator(), lg = c.createGain(), mix = c.createGain(), n4 = LOW ? 3 : 4, v; g.gain.value = 0; g.connect(out(c)); song = {g:g, O:O, end:t0 + len, band:band === 1 ? 1 : 0}; lf.frequency.value = band ? 6 : 5.2; lg.gain.value = band ? 6 : 13; lf.connect(lg); lf.start(t0); O.push(lf);
  if(band === 2){ var wl = filt(c, 'lowpass', 1500, .6); mix.connect(wl); wl.connect(g); } else if(band){ var bl = filt(c, 'lowpass', 2300, .8), bp = filt(c, 'peaking', 1250, 1); bp.gain.value = 8; mix.connect(bl); bl.connect(bp); bp.connect(g); }
  else [[720, 4, .9], [1150, 5, .55], [2700, 6, .22]].forEach(function(q){ var f = filt(c, 'bandpass', q[0], q[1]), h = c.createGain(); h.gain.value = q[2]*2.4; mix.connect(f); f.connect(h); h.connect(g); });
  if(!band){ var under = filt(c, 'lowpass', 420, .7), ug = c.createGain(); ug.gain.value = .3; mix.connect(under); under.connect(ug); ug.connect(g); }
  for(v=0; v<n4; v++) (LOW ? [0] : [-7, 6]).forEach(function(det){
    var o = c.createOscillator(), a = c.createGain(), t = t0, vol = [.3, .19, .19, .26][v]*(LOW ? 1.5 : 1); o.type = 'sawtooth'; o.detune.value = det + v*2; lg.connect(o.detune); a.gain.setValueAtTime(0, t0); o.connect(a); a.connect(mix);
    S.t.forEach(function(q){ var d = q[1]*S.b, m = parts(q)[v], late = band ? 0 : Math.random()*.018; o.frequency.setTargetAtTime(hz(m), t + late, band ? .004 : .018); a.gain.setTargetAtTime(vol, t + late, band ? .012 : .05); a.gain.setTargetAtTime(band === 2 ? vol*.12 : band ? 0 : vol*.35, t + Math.max(.06, d - (band ? .09 : .1)), band ? .03 : .05); t += d; });
    a.gain.setTargetAtTime(0, t - .05, .12); o.start(t0); o.stop(t + .6); O.push(o); });
  lf.stop(t0 + len + .7);
  if(band && band !== 2){ var k, b2 = Math.round(len/S.b), hit = function(w, f, q, d, vv, ty){ var s = c.createBufferSource(), x = filt(c, ty, f, q), e = c.createGain(); s.buffer = noise(c); e.gain.setValueAtTime(vv, w); e.gain.exponentialRampToValueAtTime(.0005, w + d); s.connect(x); x.connect(e); e.connect(g); s.start(w, Math.random()); s.stop(w + d + .02); O.push(s); };
    for(k=0; k<b2; k++){ var w = t0 + k*S.b; if(k % 2 === 0) hit(w, 95, 3, .24, 2.6, 'lowpass'); else { hit(w, 2300, .7, .11, .5, 'bandpass'); } if(!LOW && k % 4 === 3) for(v=1; v<4; v++) hit(w + S.b*v/4, 2500, .8, .06, .26, 'bandpass'); if(k % 8 === 0) hit(w, 6500, .6, .5, .28, 'highpass'); } }
  return len;
}
function end(){ if(!song) return; var s = song, c = ac(); song = null; if(!c) return; s.g.gain.setTargetAtTime(0, c.currentTime, .15); setTimeout(function(){ s.O.forEach(function(o){ try{ o.stop(); }catch(e){} }); try{ s.g.disconnect(); }catch(e){} }, 900); }
function loud(v){ if(song && ac()) set(song.g.gain, off ? 0 : v*duck, .2); }

/* ============================ LISTENING TO THE TOWN ============================ */
function where(){
  if(document.hidden || off || typeof scene === 'undefined') return ''; if(scene === 'boat' && bt) return overlay ? '' : 'boat'; if(scene !== 'drive' || !dv2) return '';
  if(window.Sleigh && Sleigh._().S) return 'sleigh'; if(Plane.on) return 'plane'; if(Train.on) return 'train';
  if(window.Smash && Smash.on || window.Trip && Trip.on) return ''; if(window.Reef && Reef.on) return 'reef'; if(window.Moon && Moon.on) return 'moon'; if(Rink.on) return 'rink'; if(Race.on || window.Hwy && Hwy.on || Times.on && Times.info()) return overlay ? '' : 'race'; if(Garage.on || Pets.on || Disc.on || Times.on || Cop.on || Gym.on) return ''; return overlay ? 'panel' : 'town';
}
function tick(dt){
  T += dt; cd -= dt; if(cd > 0) return; var d = .1 - cd; cd = .1; if(!ac()) return; if(ac().state !== 'running'){ return; }
  var w = where(), talk = false; try{ talk = speechSynthesis.speaking; }catch(e){} duck += ((talk ? .45 : 1) - duck)*.3;
  if((gustT -= d) <= 0){ gustT = .5 + Math.random()*1.4; gust = .6 + Math.random()*.7; wave = Math.random() < .5 ? .45 : 1; }
  if(w !== last){ hush(); last = w; lx = null; if(w !== 'town' && w !== 'panel') end(); } if(!w) return;
  if(w === 'boat'){ var v = Math.abs(bt.v || 0); engine('me', 30 + v*.13, 330 + v*1.6, (.03 + Math.min(.03, v*.00016))*duck, 8.5 + v*.045, .55); air('water', 'lowpass', 420 + v*3, .5, (.018*wave + Math.min(.05, v*.0003))*duck, .5); if((birdT -= d) < 0){ birdT = 9 + Math.random()*14; gull(); } return; }
  if(w === 'sleigh'){ var S = Sleigh._().S, q = S ? Math.min(1, Math.abs(S.v || 0)/140) : 0, hh = S ? Math.min(1, (S.h || 0)/100) : 0; air('wind', 'bandpass', 380 + q*420*gust, .9, (.01 + (.07*q + .03*hh)*gust)*duck, .5); air('wind2', 'bandpass', 1100 + 500*gust, 2.4, .014*q*gust*duck, .6); return; }
  if(w === 'plane'){ var A = Plane._().A; if(!A) return; var k = Math.min(1, (A.v || 0)/120); air('wind', 'bandpass', 500 + k*500, .6, A.air ? .022*k*gust*duck : 0, .5); reed(A.mode === 'fly' && A.air && A.stall ? Math.min(.05, .016 + Math.max(0, 53 - A.v)*.003) : 0); air('roll', 'lowpass', 200, .8, !A.air && A.v > 8 ? Math.min(.11, A.v*.0016)*duck : 0, .1); return; }
  if(w === 'race'){ var rc = Times.on ? Times.info() : window.Hwy && Hwy.on ? Hwy.info() : Race.info(); if(!rc) return; var gr = Math.min(5, Math.floor(rc.k*6)), in_ = rc.k*6 - gr, rev = rc.idle ? .25 + .2*Math.max(0, Math.sin(T*5)) : .35 + in_*.5 + gr*.03, hi = rc.g ? 74 : 118; if(rc.air) rev += .2; engine('me', hi*(.5 + rev), (rc.g ? 520 : 900) + rev*(rc.g ? 700 : 1500) + (rc.bt ? 900 : 0), (.026 + rev*.016)*duck, rc.g ? 23 : 31, rc.g ? .4 : .22);
    air('wind', 'bandpass', 420 + rc.k*900, .7, Math.min(.05, rc.k*rc.k*.045)*duck, .3); air('road', rc.g ? 'bandpass' : 'lowpass', rc.g ? 700 : 260, .6, rc.air ? 0 : rc.k*(rc.g ? .05 : .03)*duck, .15); air('crowd', 'bandpass', 900, .6, rc.crowd*.035*gust*duck, .6); var ne = Math.max(0, 1 - rc.near/420); engine('other', hi*1.12, 800 + ne*900, ne*.028*duck, 27, .25); return; }
  if(w === 'reef'){ var rs = Reef.sound(); if(!rs) return; air('deep', 'lowpass', rs.room ? 130 : 210 + 60*gust, .7, (rs.room ? .012 : .03)*duck, .8); air('hum', 'bandpass', rs.room === 3 ? 240 : 120, 5, rs.room === 3 ? .03*duck : 0, .5); engine('me', 46 + rs.v*40, 220 + rs.v*260, rs.sub ? (.012 + rs.v*.018)*duck : 0, 7, .2);
    if((birdT -= d) < 0){ birdT = (rs.room ? 9 : 3.5) + Math.random()*7; var bk, bn = 2 + Math.floor(Math.random()*4); for(bk=0; bk<bn; bk++) Audio_.tone(420 + Math.random()*520, .09, 'sine', .016*duck, bk*.09); if(!rs.room && Math.random() < .22){ Audio_.tone(190, 1.5, 'sine', .022*duck, .7); Audio_.tone(255, 1.2, 'sine', .018*duck, 2.1); } } return; }
  if(w === 'moon'){ var ms = Moon.sound(); if(!ms) return; air('hum', 'bandpass', ms.room ? 150 : 90, 4, (ms.room ? .014 : .007)*duck, .8); air('rocket', 'lowpass', 190 + 70*gust, .7, ms.fire*.13*duck, .15); engine('me', 60 + ms.v*70, 260 + ms.v*420, ms.bug ? (.01 + ms.v*.016)*duck : 0, 9, .2); if((birdT -= d) < 0){ birdT = 7 + Math.random()*9; [523, 784, 1047].forEach(function(f, k){ Audio_.tone(f*(Math.random() < .5 ? 1 : .75), 2.4, 'sine', .012*duck, k*.5); }); } return; }
  if(w === 'rink'){ var ks = Rink.speed(), zm = Rink.machine(); engine('me', 44 + ks*.12, 380 + ks*1.6, zm ? .03*duck : 0, 11, .3); air('glide', 'bandpass', 2300 + ks*6, .7, zm ? 0 : Math.min(.05, ks*.00026)*duck, .1); air('wind', 'bandpass', 420, .9, .004*gust, .6); if(song){ if(ac().currentTime > song.end + .8) end(); else loud(.3); } return; }
  if(w === 'train'){ var r = Train._(), s = r.S && r.run(r.S.i, r.now()), tv = s ? s.v/150 : 0; rails(tv, .055, d); return; }
  town(d, w === 'panel');
}
/* wheels over the joints of the track: ta-dum, ta-dum */
function rails(v, g, d){ air('rail', 'lowpass', 190 + v*120, .8, v > .02 ? g*Math.min(1, .3 + v)*duck : 0, .2); if(v < .05) return; if((clack -= d*Math.max(.25, v)) <= 0){ clack = .62; n(.045, 1150, 2, g*2.2, 'bandpass'); n(.045, 950, 2, g*1.8, 'bandpass', .11); n(.07, 180, 1, g*2.4, 'lowpass', .11); } }
function town(d, quiet){
  var D = dv2, F = D.foot, L = Life._(), v = Math.abs(D.v), i, sp = 0, p, q, b, mv; if(lx !== null) sp = Math.hypot(D.x - lx, D.y - ly)/Math.max(d, .05); if(sp > 700) sp = 0; lx = D.x; ly = D.y;
  // your own car
  if(!F && !quiet && D.work === undefined){ var g3 = v < 95 ? [0, 95] : v < 200 ? [70, 200] : [150, 345], rp = Math.min(1, (v - g3[0])/(g3[1] - g3[0])), big = D.veh ? .72 : 1; engine('me', (33 + rp*44)*big, 300 + rp*520, (.016 + rp*.017 + (v > 6 ? .006 : 0))*duck, 13, .12); air('road', 'lowpass', 500, .5, Math.min(.03, v*.0001)*duck); } else { engine('me', 0, 0, 0); air('road', 'lowpass', 500, .5, 0); }
  // on a bicycle or a scooter you hear the wind
  air('wind', 'bandpass', 420 + Math.min(300, sp)*.9, .8, (F && F.ride ? Math.min(.035, sp*.00011) : 0)*gust*duck + (snow() ? .0045*gust : .002*gust), .6);
  // the closest car on the road
  b = null; var bd = 290; if(!L.parade) L.cars.forEach(function(c){ var e = Math.hypot(c.x - D.x, c.y - D.y); if(e < bd && Math.abs(c.v) > 8){ bd = e; b = c; } });
  if(b && !quiet){ q = 1 - bd/290; mv = b._d === undefined ? 0 : (b._d - bd)/d; b._d = bd; engine('other', (30 + Math.abs(b.v)*.17)*(1 + Math.max(-.12, Math.min(.12, mv/1500)))*(b.kind === 'bus' || b.kind === 'fire' ? .7 : 1), 340 + Math.abs(b.v)*2.4, q*q*(.012 + Math.min(.03, Math.abs(b.v)*.00022))*duck, 12, .1); air('pass', 'bandpass', 700 + mv*.5, .6, q*q*Math.min(.045, Math.abs(b.v)*.0003)*duck, .15); } else { engine('other', 0, 0, 0); air('pass', 'bandpass', 700, .6, 0); }
  // a train that goes by
  var tr = Train._(), bt_ = 1e9, bv = 0; for(i=0; i<2; i++){ var r = tr.run(i, tr.now()), k; if(r.v < 3) continue; for(k=0; k<4; k++){ p = tr.at(r.s - k*70); q = Math.hypot((p.x === undefined ? p[0] : p.x) - D.x, (p.y === undefined ? p[1] : p.y) - D.y); if(q < bt_){ bt_ = q; bv = r.v/150; } } }
  if(bt_ < 640) rails(bv, .075*Math.pow(1 - bt_/640, 1.6), d); else air('rail', 'lowpass', 190, .8, 0);
  // the sea
  q = Math.max(0, 1 - Math.max(0, 1500 - D.y)/330); air('water', 'lowpass', 380 + 260*wave, .5, q*.035*wave*duck, 1.1);
  // the choir and the band get louder when you come closer
  if(song){ if(ac().currentTime > song.end + .8) end(); else if(song.band){ p = Life._().near(D.x, D.y); loud(p > 1500 ? 0 : .24*Math.pow(Math.max(0, 1 - p/1500), 1.5)); } else loud(.36*Math.pow(Math.max(0, 1 - Math.hypot(D.x - 1735, D.y - 762)/620), 1.4)); }
  if(quiet) return;
  // feet
  if(F && !F.ride && !F.h && sp > 25 && D.work === undefined && !(window.Play && Play.on)){ step_ += sp*d; if(step_ > 34){ step_ = 0; foot(); } } else if(F && F.ride === 'bike' && sp > 30){ step_ += sp*d; if(step_ > 26){ step_ = 0; n(.012, 4200, 3, .012, 'bandpass'); } }
  // trees move when somebody comes past
  if(sp > 25) City.trees().forEach(function(t, k){ if(Math.abs(t[0] - D.x) < 52 && Math.abs(t[1] - D.y) < 52 && Math.hypot(t[0] - D.x, t[1] - D.y) < (F ? 40 : 52) && !(treeT[k] > T)){ treeT[k] = T + 2.5; rustle(); Life.puff(t[0], t[1], 6, snow() ? '#ffffff' : '#7cc35a', 46); } });
  // two friends who stopped to talk
  var said = 0; L.peds.forEach(function(p, k){ if(said || p.home || p.hide || !(p.t > 0 && p.sayT > 0 || p.sayT > 1.1) || talkT[k] > T) return; var e = Math.hypot(p.x - D.x, p.y - D.y); if(e > 190) return; said = 1; talkT[k] = T + 1.3 + Math.random()*1.4; babble(p.kid, .11*(1 - e/210)*duck); });
  if((birdT -= d) < 0){ birdT = 7 + Math.random()*13; q = Life.dark(); if(D.y > 1230) gull(); else if(q > .7) hoot(); else if(q < .3 && !LOW) Audio_.chirp(); }
}
/* the sound panel: how loud is the world around you, and how loud is the game itself */
function panel(){
  var o = document.getElementById('sndBox'), p, rows = [['bg', '🍃 Background sounds', 'Engines, wind, waves, birds, chatter and music'], ['game', '👆 Game sounds', 'Taps, right answers, horns and what you do']]; function mk(t, css, x){ var e = document.createElement(t); e.style.cssText = css || ''; if(x) e.textContent = x; return e; }
  if(o) document.body.removeChild(o); o = mk('div', 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:90;background:rgba(2,16,30,.72);display:flex;align-items:center;justify-content:center;padding:10px'); o.id = 'sndBox'; ['pointerdown', 'touchstart', 'mousedown'].forEach(function(k){ o.addEventListener(k, function(e){ e.stopPropagation(); }); });
  p = mk('div', 'box-sizing:border-box;width:100%;max-width:520px;max-height:96%;overflow:auto;border-radius:26px;padding:18px 22px;background:#0d3a56;border:1.5px solid rgba(125,240,255,.35);color:#eaf9ff;font-family:Nunito,sans-serif'); o.appendChild(p); p.appendChild(mk('div', 'font:700 25px Comfortaa,sans-serif;color:#7df0ff;margin-bottom:4px', '🔊 Sounds'));
  rows.forEach(function(q){ var r = mk('div', 'display:flex;margin:6px 0 12px'); p.appendChild(mk('div', 'font:700 19px Comfortaa,sans-serif;margin-top:8px', q[1])); p.appendChild(mk('div', 'font-size:15px;color:#a9d3e6', q[2])); p.appendChild(r);
    [['🔇', 'Off'], ['🔉', 'Quiet'], ['🔊', 'Normal']].forEach(function(w, i){ var on = set_[q[0]] === i, b = mk('button', 'flex:1;margin-right:8px;padding:11px 4px;border-radius:16px;cursor:pointer;font:700 17px Comfortaa,sans-serif;border:2px solid ' + (on ? '#ffd479' : 'rgba(125,240,255,.25)') + ';background:' + (on ? '#ffd479' : 'rgba(4,28,46,.6)') + ';color:' + (on ? '#3a2a08' : '#eaf9ff'), w[0] + ' ' + w[1]); b.type = 'button'; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.onclick = function(){ set_[q[0]] = i; try{ localStorage.setItem(KEY, JSON.stringify(set_)); }catch(e){} levels(); if(off){ hush(); end(); } last = ''; panel(); if(q[0] === 'game') Audio_.good(); else if(i) Audio_.behind(function(){ rustle(); Audio_.chirp(); }); }; r.appendChild(b); }); });
  var d = mk('button', '', '👍 Done'); d.type = 'button'; d.className = 'btn gold sm'; d.onclick = function(){ document.body.removeChild(o); }; p.appendChild(d); document.body.appendChild(o);
}
document.addEventListener('visibilitychange', function(){ if(document.hidden && ac()){ hush(); end(); last = ''; } });

window.Amb = {tick:function(dt){ try{ Audio_.behind(function(){ tick(dt); }); }catch(e){ if(!Amb.err){ Amb.err = String(e && e.stack || e); console.error('sounds', e); } } }, choir:function(xm){ last_ = (last_ + 1) % 2; return play(xm ? ['joy', 'silent'][last_] : 'twinkle'); }, band:function(xm){ return play(xm ? 'jingle' : 'twinkle', 1); }, end:end, screech:screech, door:door, starter:starter, lick:lick, cloth:cloth, slam:slam, rustle:rustle, foot:foot, panel:panel, waltz:function(){ var n = play('waltz', 2); loud(.3); return n; }, _:function(){ return {V:V, song:song, last:last, play:play, SONG:SONG, parts:parts, babble:babble, mmm:mmm, hz:hz}; }};
var last_ = 1;
})();
