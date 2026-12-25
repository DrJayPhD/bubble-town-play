/* ============================================================
   Bubble Town: sounds that are close to the real thing, made on
   the spot (no sound files, so there is nothing to download).
     horn     two or three reeds at once, through a metal bell
     whistle  a steam whistle: five notes, breath, and a bend
     siren    a slow wail up and down
     bell     struck metal, whose ring is not in tune with itself
     bells    a shake of small sleigh bells
     prop     the engine of a small airplane
   Plain Safari 12 JavaScript.
   ============================================================ */
(function(){
"use strict";
if(window.Snd) return;
var outs = {}, dist = null, buf = null, air = null;
function ac(){ Audio_.init(); return Audio_.ac; }
/* everything goes past a little echo, as it does outdoors */
function bus(c){
  var k_ = Audio_.bgOn ? 'bg' : 'game', out = outs[k_], to; if(out) return out; to = Audio_.bus(k_); out = outs[k_] = c.createGain(); out.connect(to);
  try{ var n = Math.floor(c.sampleRate*.9), b = c.createBuffer(2, n, c.sampleRate), k, i, d, r = c.createConvolver(), g = c.createGain(); for(k=0; k<2; k++){ d = b.getChannelData(k); for(i=0; i<n; i++) d[i] = (Math.random()*2 - 1)*Math.pow(1 - i/n, 3.2); } r.buffer = b; g.gain.value = .22; out.connect(r); r.connect(g); g.connect(to); }catch(e){}
  return out;
}
function noise(c){ if(buf) return buf; var n = c.sampleRate*2, d, i; buf = c.createBuffer(1, n, c.sampleRate); d = buf.getChannelData(0); for(i=0; i<n; i++) d[i] = Math.random()*2 - 1; return buf; }
function curve(){ if(dist) return dist; dist = new Float32Array(512); for(var i=0; i<512; i++){ var x = i/256 - 1; dist[i] = Math.tanh ? Math.tanh(x*2.6) : x; } return dist; }
function env(c, t, a, hold, r, v){ var g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setValueAtTime(v, t + a + hold); g.gain.linearRampToValueAtTime(0, t + a + hold + r); return g; }
function filt(c, type, f, q){ var b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q || .7; return b; }
/* a car horn: f are the notes, s how long it is held */
function horn(f, s, v, when, low){
  var c = ac(); if(!c) return; var t = c.currentTime + .01 + (when || 0), g = env(c, t, .012, s || .4, .06, (v || .11)*.55), w = c.createWaveShaper(), m = c.createGain(), hp = filt(c, 'highpass', low ? 110 : 280), pk = filt(c, 'peaking', low ? 620 : 1900, 1.1), lp = filt(c, 'lowpass', low ? 1900 : 4600); pk.gain.value = 9; m.gain.value = .5/f.length; w.curve = curve();
  f.forEach(function(q, i){ [0, 1].forEach(function(k){ var o = c.createOscillator(); o.type = k ? 'square' : 'sawtooth'; o.frequency.setValueAtTime(q*.965, t); o.frequency.linearRampToValueAtTime(q*(1 + k*.002), t + .035); o.connect(m); o.start(t); o.stop(t + (s || .4) + .1); }); });
  m.connect(w); w.connect(hp); hp.connect(pk); pk.connect(lp); lp.connect(g); g.connect(bus(c));
}
/* a steam whistle: L is a list of [when it starts, how long] */
function whistle(v, L){
  var c = ac(); if(!c) return; v = (v || .1)*1.7;
  (L || [[0, .55], [.8, 1.5]]).forEach(function(q){ var t = c.currentTime + .01 + q[0], s = q[1], g = env(c, t, .09, s, .28, v), e = t + s + .4, lf = c.createOscillator(), lg = c.createGain(), n = c.createBufferSource(), bp = filt(c, 'bandpass', 1500, .8), ng = c.createGain(); lf.frequency.value = 5.2; lg.gain.value = 2.2; lf.connect(lg); lf.start(t); lf.stop(e);
    [311, 370, 415, 494, 622].forEach(function(f, i){ ['triangle', 'sawtooth'].forEach(function(ty, k){ var o = c.createOscillator(), a = c.createGain(), l = filt(c, 'lowpass', 1500); o.type = ty; a.gain.value = (k ? .05 : .2)*(i === 4 ? .7 : 1); o.frequency.setValueAtTime(f*.86, t); o.frequency.linearRampToValueAtTime(f, t + .13); o.frequency.setValueAtTime(f, t + .09 + s); o.frequency.linearRampToValueAtTime(f*.87, e); lg.connect(o.detune); o.connect(l); l.connect(a); a.connect(g); o.start(t); o.stop(e); }); });
    n.buffer = noise(c); n.loop = true; ng.gain.value = .16; n.connect(bp); bp.connect(ng); ng.connect(g); n.start(t); n.stop(e); g.connect(bus(c)); });
}
function siren(v, s){ var c = ac(); if(!c) return; var t = c.currentTime + .01, n, o = c.createOscillator(), g = env(c, t, .08, (s || 2.4) - .2, .12, v || .06), l = filt(c, 'lowpass', 2400), p = filt(c, 'peaking', 1200, 1); p.gain.value = 7; o.type = 'sawtooth'; o.frequency.setValueAtTime(520, t); for(n=0; n<(s || 2.4)/1.2; n++){ o.frequency.exponentialRampToValueAtTime(1250, t + n*1.2 + .55); o.frequency.exponentialRampToValueAtTime(520, t + n*1.2 + 1.2); } o.connect(l); l.connect(p); p.connect(g); g.connect(bus(c)); o.start(t); o.stop(t + (s || 2.4) + .1); }
/* struck metal: f is the pitch, s how long it rings */
function bell(f, v, s, when){ var c = ac(); if(!c) return; var t = c.currentTime + .005 + (when || 0); [[1, 1, 1], [2.01, .55, .7], [2.76, .5, .5], [4.07, .3, .32], [5.42, .24, .22], [8.2, .12, .1]].forEach(function(p){ if(f*p[0] > 15000) return; var o = c.createOscillator(), g = c.createGain(), d = (s || 1.2)*p[2]; o.frequency.value = f*p[0]; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime((v || .08)*p[1], t + .003); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(bus(c)); o.start(t); o.stop(t + d + .05); }); }
function bells(v){ var c = ac(), i, n = window.LEGACY ? 3 : 6; if(!c) return; for(i=0; i<n; i++){ var t = c.currentTime + .005 + Math.random()*.09, f = 2300 + Math.random()*2400; [1, 1.53, 2.31].forEach(function(p, k){ var o = c.createOscillator(), g = c.createGain(); o.frequency.value = f*p; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime((v || .05)*[.5, .32, .2][k], t + .002); g.gain.exponentialRampToValueAtTime(.0001, t + .13 + Math.random()*.12); o.connect(g); g.connect(bus(c)); o.start(t); o.stop(t + .3); }); } }
/* the airplane: p from 0 (off) to 1 */
function prop(p){
  var c = Audio_.ac; if(!c) return; if(!air){ if(!p) return; air = {o:c.createOscillator(), o2:c.createOscillator(), n:c.createBufferSource(), m:c.createOscillator(), mg:c.createGain(), a:c.createGain(), g:c.createGain(), f:filt(c, 'lowpass', 340, 1.2), nf:filt(c, 'bandpass', 420, .6), ng:c.createGain()};
    air.o.type = 'sawtooth'; air.o2.type = 'square'; air.n.buffer = noise(c); air.n.loop = true; air.g.gain.value = 0; air.a.gain.value = .7; air.mg.gain.value = .3; air.ng.gain.value = .5; air.o.connect(air.f); air.o2.connect(air.f); air.f.connect(air.a); air.n.connect(air.nf); air.nf.connect(air.ng); air.ng.connect(air.a); air.m.connect(air.mg); air.mg.connect(air.a.gain); air.a.connect(air.g); air.g.connect(Audio_.bus('bg')); air.o.start(); air.o2.start(); air.n.start(); air.m.start(); }
  var t = c.currentTime, f = 34 + p*48; air.g.gain.setTargetAtTime(p ? .022 + p*.036 : 0, t, .15); air.o.frequency.setTargetAtTime(f, t, .25); air.o2.frequency.setTargetAtTime(f*.503, t, .25); air.m.frequency.setTargetAtTime(f/3, t, .25); air.f.frequency.setTargetAtTime(230 + p*260, t, .25); air.nf.frequency.setTargetAtTime(300 + p*380, t, .25);
}
window.Snd = {horn:horn, whistle:whistle, siren:siren, bell:bell, bells:bells, prop:prop};
})();
