/* ============================================================
   Bubble Town: the martial arts gym.

   Two partners on a mat show real moves, slowly, from any side.
     BODY     a body with elbows and knees: give it hands and feet
              to reach for and it bends to fit (body)
     POSES    small helpers for the usual shapes: lie, kneel, stand
     CLASSES  jiu-jitsu, judo and kickboxing: every move is a list
              of steps, and every step is a pose with a sentence
     BELTS    four stripes of tape on a belt, then the next belt
     PANEL    watch, your turn, the name game, belts
   Submissions always end with a tap and letting go, and always say
   to practice them only with a real coach. Never say to pull hard.
   Walking around and matches are in spar.js, which uses API.kit.
   To add a move, add it to MOVES. Saved in save.town.life.gym.
   On the mat x is left to right, y is up, z comes toward you.
   Plain Safari 12 JavaScript, like the other town files.
   ============================================================ */
(function(){
"use strict";
if(window.Gym) return;

/* ============================ BODY ============================ */
var TOR = 19, HIP = 4.2, SHO = 7.2, ARM = 9.6, LEG = 13.2, HEAD = 7.6;
function v3(a, b, k){ return [a[0] + b[0]*k, a[1] + b[1]*k, a[2] + b[2]*k]; }
function sub(a, b){ return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function dot(a, b){ return a[0]*b[0] + a[1]*b[1] + a[2]*b[2]; }
function len(a){ return Math.sqrt(dot(a, a)); }
function unit(a){ var l = len(a) || 1; return [a[0]/l, a[1]/l, a[2]/l]; }
function cross(a, b){ return [a[1]*b[2] - a[2]*b[1], a[2]*b[0] - a[0]*b[2], a[0]*b[1] - a[1]*b[0]]; }
/* the elbow or knee between a and b, bending toward hint. Returns [joint, end] */
function bend(a, b, l, hint){
  var d = sub(b, a), n = len(d) || .01, m = 2*l*.995, u = unit(d); if(n > m){ b = v3(a, u, m); n = m; }
  var side = v3(hint, u, -dot(hint, u)); if(len(side) < .05) side = cross(u, [0, 0, 1]); side = unit(side);
  var j = v3(v3(a, u, n/2), side, Math.sqrt(Math.max(0, l*l - n*n/4))); if(j[1] < 3) j[1] = 3; return [j, b];
}
/* fill in whatever a pose leaves out, so any two poses can melt into each other */
function full(p){
  if(p.full) return p; var u = unit(p.u), f = unit(v3(p.f, u, -dot(p.f, u))), r = cross(f, u), q = {full:1, p:p.p, u:u, f:f, L:p.L, R:p.R, l:p.l, r:p.r};
  q.eL = p.eL || unit(v3(v3([0, -.6, 0], f, -.4), r, -.8)); q.eR = p.eR || unit(v3(v3([0, -.6, 0], f, -.4), r, .8));
  q.kL = p.kL || unit(v3(v3([0, 0, 0], f, 1), r, -.25)); q.kR = p.kR || unit(v3(v3([0, 0, 0], f, 1), r, .25)); q.hu = p.hu || u; q.hf = p.hf || f; return q;
}
function mix(a, b, k){ var o = {full:1}, n, i, x; a = full(a); b = full(b); for(n in a) if(n !== 'full'){ x = []; for(i=0; i<3; i++) x.push(a[n][i] + (b[n][i] - a[n][i])*k); o[n] = x; } o.u = unit(o.u); o.f = unit(v3(o.f, o.u, -dot(o.f, o.u))); return o; }
/* a pose becomes a list of round pieces for the 3D drawer */
function body(p, look, out, t){
  p = full(p); var u = p.u, f = p.f, r = cross(f, u), c = v3(p.p, u, TOR), gi = look.gi, br = 1 + Math.sin(t*2 + (look.ph || 0))*.012, hu = unit(p.hu), hf = unit(v3(p.hf, hu, -dot(p.hf, hu))), s, sl, k, J, a;
  function limb(a, b, r0, col){ out.push({k:'limb', a:a, b:b, r:r0, c:col}); } function ball(a, r0, col){ out.push({k:'ball', p:a, r:r0, c:col}); }
  out.push({k:'torso', p:p.p, u:u, f:f, r:r, s:TOR*br, gi:gi, belt:look.belt, trim:look.trim, kick:look.kick}); ball(p.p, 5.4, look.pants || gi);
  for(k=-1; k<2; k+=2){
    s = v3(v3(c, r, SHO*k), u, -2.2); J = bend(s, k < 0 ? p.L : p.R, ARM, k < 0 ? p.eL : p.eR); sl = look.kick ? look.skin : gi; ball(s, 3.3, gi); limb(s, J[0], 3.2, gi); ball(J[0], 2.75, sl); limb(J[0], v3(J[0], sub(J[1], J[0]), .8), 2.8, sl); limb(v3(J[0], sub(J[1], J[0]), .78), J[1], 1.9, look.skin); ball(J[1], look.glove ? 4 : 2.6, look.glove || look.skin);
    s = v3(p.p, r, HIP*k); J = bend(s, k < 0 ? p.l : p.r, LEG, k < 0 ? p.kL : p.kR); sl = look.pants || gi; limb(s, J[0], 4.1, sl); ball(J[0], 3.4, sl); limb(J[0], v3(J[0], sub(J[1], J[0]), .86), 3.4, sl); limb(v3(J[0], sub(J[1], J[0]), .84), J[1], 2, look.skin);
    a = unit(sub(J[1], J[0])); var toe = v3(k < 0 ? p.kL : p.kR, a, -dot(k < 0 ? p.kL : p.kR, a)); if(J[1][1] < 4 && Math.abs(a[1]) < .9 && a[1] < .2) toe = v3(a, [0, 1, 0], -a[1]); if(len(toe) < .1) toe = f; out.push({k:'foot', p:v3(J[1], unit(toe), 1.8), d:unit(toe), u:v3([0, 0, 0], a, -1), c:look.skin});
  }
  limb(c, v3(c, hu, 4), 2.6, look.skin); out.push({k:'head', p:v3(v3(c, hu, HEAD + 2.4), hf, .8), u:hu, f:hf, look:look.f});
}

/* ============================ POSES ============================
   s is the way a person faces along x: 1 right, -1 left */
function O(a, b){ var o = {}, k; for(k in a) o[k] = a[k]; for(k in b || {}) o[k] = b[k]; return o; }
function lie(x, z, hd, o){ return O({p:[x, 5.4, z], u:[hd, .03, 0], f:[0, 1, 0], L:[x + hd*12, 11.5, z + hd*2], R:[x + hd*12, 11.5, z - hd*2], eL:[0, -.2, hd], eR:[0, -.2, -hd], l:[x - hd*12, 2.4, z + hd*5], r:[x - hd*12, 2.4, z - hd*5], kL:[-hd*.2, 1, 0], kR:[-hd*.2, 1, 0], hu:[hd, .22, 0], hf:[-hd*.22, 1, 0]}, o); }
function kneel(x, z, s, o){ return O({p:[x, 16, z], u:[s*.08, 1, 0], f:[s, 0, 0], L:[x + s*8, 14, z - s*5], R:[x + s*8, 14, z + s*5], l:[x - s*11, 2.4, z - s*6], r:[x - s*11, 2.4, z + s*6], kL:[s, -1, -s*.35], kR:[s, -1, s*.35]}, o); }
function stand(x, z, s, o){ return O({p:[x, 24.4, z], u:[s*.18, 1, 0], f:[s, 0, 0], L:[x + s*15, 34, z - s*4], R:[x + s*12, 32, z + s*5], l:[x + s*7, 2.3, z - s*6], r:[x - s*7, 2.3, z + s*6], hu:[s*.05, 1, 0]}, o); }
function ride(x, z, s, o){ return O({p:[x, 14.6, z], u:[s*.12, 1, 0], f:[s, 0, 0], L:[x + s*10, 17, z - s*5], R:[x + s*10, 17, z + s*5], l:[x - s*13, 2.4, z - s*9], r:[x - s*13, 2.4, z + s*9], kL:[s*.8, -1, -s*.7], kR:[s*.8, -1, s*.7]}, o); }
/* lying with both legs around a partner who kneels at x + 10, facing her */
function wrap(x, z, o){ return lie(x, z, -1, O({l:[x + 19, 20, z - 1.5], r:[x + 19, 20, z + 1.5], kL:[0, .5, -1], kR:[0, .5, 1]}, o)); }
function inGuard(x, z, o){ return kneel(x, z, -1, O({l:[x + 11, 2.4, z + 10], r:[x + 11, 2.4, z - 10], kL:[-.7, -1, .8], kR:[-.7, -1, -.8], L:[x - 13, 12, z + 6], R:[x - 13, 12, z - 6]}, o)); }
var MO_B = lie(-4, 0, 1), MO_A = ride(5, 0, 1), G_A = wrap(-8, 0), G_B = inGuard(3, 0);
var BK_A = {p:[-9, 5.6, 0], u:[.1, 1, 0], f:[1, 0, 0], l:[12, 12, -4], r:[12, 12, 4], kL:[0, .7, -1], kR:[0, .7, 1], L:[10, 17, 0], R:[10, 19, 0], eL:[0, -.6, -1], eR:[0, .7, 1], hf:[1, 0, .4]}, BK_B = {p:[4, 5.6, 0], u:[-.08, 1, 0], f:[1, 0, 0], l:[19, 2.6, -9], r:[19, 2.6, 9], kL:[0, 1, -.3], kR:[0, 1, .3], L:[9, 20, -4], R:[9, 21, 4]};

/* ============================ CLASSES ============================
   a step: [picture, short name, the sentence, her pose, the partner's pose] */
var CLASSES = {
  bjj:  {ic:'🥋', n:'Jiu-jitsu', say:'Jiu-jitsu is the gentle art. We use balance and smart moves, not hitting.'},
  judo: {ic:'🌀', n:'Judo', say:'Judo means the gentle way. We pull a partner off balance, then throw and hold.'},
  kick: {ic:'🥊', n:'Kickboxing', say:'In kickboxing we punch and kick pads and bags, never each other’s faces.'}};
var SIT = {p:[-3, 5.4, 0], u:[-.32, 1, 0], f:[1, .2, 0], r:[13, 2.6, 11], l:[8, 2.4, -6], kL:[.1, 1, -.1], kR:[.1, .5, 1], R:[-14, 2.6, 9], L:[9, 22, -5], eR:[-1, 0, .3]};
var SQ = stand(0, 0, 1, {p:[-2, 13, 0], u:[.35, 1, 0], l:[2, 2.3, -7], r:[2, 2.3, 7], L:[7, 26, 3], R:[7, 25, -3], hu:[.5, 1, 0], hf:[1, -.5, 0]});
var FIGHT = {p:[-4, 24.6, 0], u:[.1, 1, 0], f:[1, 0, .35], l:[4, 2.3, -5], r:[-11, 2.3, 7], L:[8, 40, -4], R:[3, 41, 4], eL:[.1, -1, -.4], eR:[-.1, -1, .4], hu:[.05, 1, 0], hf:[1, 0, 0]};
var STIFF = {p:[14, 25, 0], u:[-.05, 1, 0], f:[-1, 0, 0], l:[14, 2.3, 6], r:[16, 2.3, -6], L:[2, 38, 5], R:[2, 36, -5]};
var GRIP = {p:[-10, 25, 0], u:[.05, 1, 0], f:[1, 0, 0], l:[-6, 2.3, -6], r:[-13, 2.3, 6], L:[7, 34, -9], R:[9, 40, 4]};
var MOVES = [
 /* ---- jiu-jitsu ---- */
 {id:'base', c:'bjj', ic:'💪', n:'Base', why:'Good base means nobody can push you over.', s:[
  ['👣', 'Feet apart', 'Put your feet apart, one a little in front.', stand(-14, 0, 1, {p:[-14, 27, 0], u:[0, 1, 0], L:[-14, 22, -11], R:[-14, 22, 11]}), stand(16, 0, -1, {p:[16, 27, 0], u:[0, 1, 0], L:[16, 22, 11], R:[16, 22, -11]})],
  ['🦵', 'Bend your knees', 'Bend your knees and get low, like sitting on a tall chair.', stand(-14, 0, 1, {p:[-15, 21, 0], u:[.3, 1, 0], L:[-14, 18, -11], R:[-14, 18, 11], l:[-7, 2.3, -7], r:[-20, 2.3, 7]}), stand(16, 0, -1, {})],
  ['🙌', 'Hands up', 'Hands up in front of you, elbows close. Look at your partner.', stand(-14, 0, 1, {p:[-15, 21, 0], u:[.3, 1, 0], L:[1, 31, -5], R:[-2, 30, 5], l:[-7, 2.3, -7], r:[-20, 2.3, 7]}), stand(16, 0, -1, {})]]},
 {id:'fall', c:'bjj', ic:'🍂', n:'Break fall', why:'It teaches you to fall without getting hurt.', s:[
  ['🤗', 'Cross your arms', 'Squat down low and cross your arms in front.', SQ],
  ['👇', 'Chin to chest', 'Tuck your chin to your chest, and roll back onto a round back.', {p:[-5, 7, 0], u:[-.75, .7, 0], f:[.7, .75, 0], l:[10, 13, -5], r:[10, 13, 5], kL:[.2, 1, 0], kR:[.2, 1, 0], L:[-6, 21, 4], R:[-6, 20, -4], hu:[-.2, 1, 0], hf:[1, -.1, 0]}],
  ['👋', 'Slap the mat', 'Slap the mat with both arms. Your head never touches the mat.', {p:[0, 6, 0], u:[-1, .06, 0], f:[.06, 1, 0], l:[11, 22, -5], r:[11, 22, 5], kL:[.4, 1, 0], kR:[.4, 1, 0], L:[-9, 2.6, -20], R:[-9, 2.6, 20], eL:[-.3, 0, -1], eR:[-.3, 0, 1], hu:[-.75, .66, 0], hf:[.7, .7, 0]}]]},
 {id:'stand', c:'bjj', ic:'⬆️', n:'Technical stand-up', why:'It gets you up while you still protect yourself.', s:[
  ['✋', 'One hand behind', 'Sit with one hand on the mat behind you and one foot flat. The other hand is your shield.', SIT],
  ['🌉', 'Lift your hips', 'Push on that hand and foot, and lift your hips off the mat.', O(SIT, {p:[-3, 15, 1], u:[-.1, 1, .1], r:[12, 9, 8], L:[13, 32, -5]})],
  ['🦶', 'Swing the leg back', 'Swing your other leg back, under you.', O(SIT, {p:[-3, 18, 0], u:[.5, 1, .1], r:[-15, 2.6, 8], kR:[.5, .2, .4], L:[14, 28, -5], R:[-9, 2.6, 13]})],
  ['💪', 'Stand in base', 'Stand up in your base, hands ready.', stand(-3, 0, 1, {r:[-14, 2.3, 7], l:[7, 2.3, -6]})]]},
 {id:'shrimp', c:'bjj', ic:'🦐', n:'Shrimp', why:'Its other name is hip escape. It makes space to get away.', s:[
  ['🛏️', 'Lie on your back', 'Lie on your back and bend your knees.', lie(6, 0, -1)],
  ['↪️', 'Turn on your side', 'Turn onto your side, elbows close, hands ready to push.', {p:[6, 6, 0], u:[-1, .02, 0], f:[.1, .25, 1], l:[17, 2.6, 3], r:[20, 2.6, 7], kL:[0, 1, .5], kR:[-.2, .1, 1], L:[-7, 8, 13], R:[-9, 4, 13], hu:[-1, .2, .1], hf:[.1, .3, 1]}],
  ['🍑', 'Push your hips away', 'Push with your foot and slide your hips far back. Now you look like a shrimp!', {p:[4, 6, -13], u:[-.82, .02, .57], f:[.5, .25, .8], l:[15, 2.6, 5], r:[16, 2.6, 9], kL:[.3, 1, .5], kR:[0, .1, 1], L:[3, 7, 14], R:[0, 4, 15], hu:[-.8, .2, .6], hf:[.5, .2, .8]}],
  ['🔁', 'Flat again', 'Go flat on your back again, and shrimp to the other side.', lie(0, -10, -1)]]},
 {id:'bridge', c:'bjj', ic:'🌉', n:'Bridge', why:'Its Brazilian name is upa. Your hips are your strongest push.', s:[
  ['🛏️', 'Heels close', 'Lie on your back and pull your heels close to your bottom.', lie(0, 0, -1, {l:[9, 2.4, -5], r:[9, 2.4, 5]})],
  ['⬆️', 'Hips up high', 'Push on your feet and lift your hips up high, like a bridge.', lie(0, 0, -1, {p:[0, 18, 0], u:[-.86, -.52, 0], f:[-.52, .86, 0], l:[9, 2.4, -5], r:[9, 2.4, 5], L:[-12, 17, -3], R:[-12, 17, 3], hu:[-1, .2, 0], hf:[.2, 1, 0]})],
  ['👀', 'Turn over your shoulder', 'Look over one shoulder and turn that way.', lie(0, 0, -1, {p:[1, 17, 2], u:[-.84, -.5, .2], f:[-.3, .62, .75], l:[9, 2.4, -5], r:[9, 2.4, 6], L:[-14, 17, 12], R:[-13, 9, 12], hu:[-1, .1, .3], hf:[0, .5, 1]})]]},
 {id:'mount', c:'bjj', ic:'🐴', n:'Mount', why:'It is one of the strongest places to be. You sit on top and hold on.', s:[
  ['🐴', 'Sit on the tummy', 'Sit on your partner’s tummy, one knee on each side.', MO_A, MO_B],
  ['🦵', 'Squeeze your knees', 'Squeeze with your knees, and tuck your feet close to the hips.', ride(7, 0, 1, {l:[-5, 2.4, -7], r:[-5, 2.4, 7]}), MO_B],
  ['🙌', 'Low and wide', 'Lean down low and put your hands out wide on the mat. Now it is hard to roll you off!', ride(6, 0, 1, {u:[.8, .55, 0], L:[30, 2.6, -17], R:[30, 2.6, 17], eL:[0, .4, -1], eR:[0, .4, 1], hu:[.8, .8, 0], hf:[.9, -.3, 0]}), MO_B]]},
 {id:'side', c:'bjj', ic:'➕', n:'Side control', why:'You make a plus sign with your bodies and stay heavy.', s:[
  ['👭', 'Beside your partner', 'Kneel right beside your partner.', {p:[8, 16, 21], u:[0, 1, -.12], f:[0, 0, -1], l:[3, 2.4, 32], r:[14, 2.4, 32], kL:[-.3, -1, -1], kR:[.3, -1, -1], L:[2, 14, 13], R:[14, 14, 13]}, MO_B],
  ['➕', 'Chest on chest', 'Put your chest on your partner’s chest, like a plus sign.', {p:[10, 14, 18], u:[0, .1, -1], f:[0, -1, -.1], l:[4, 2.4, 40], r:[16, 2.4, 40], kL:[-.4, -1, -.4], kR:[.4, -1, -.4], L:[2, 6, -13], R:[20, 6, -13], eL:[-1, 0, 0], eR:[1, 0, 0], hu:[0, .4, -1], hf:[0, -.8, -.5]}, MO_B],
  ['🤗', 'Hug head and hip', 'One arm hugs under the head. The other arm blocks the hip.', {p:[10, 14, 18], u:[0, .1, -1], f:[0, -1, -.1], l:[2, 2.4, 38], r:[18, 2.4, 38], kL:[-.6, -1, -.4], kR:[.6, -1, -.4], L:[-7, 5, -4], R:[28, 4, -5], eL:[-1, 0, 0], eR:[1, .2, 0], hu:[.35, .4, -1], hf:[.4, -.8, -.5]}, MO_B],
  ['🐘', 'Stay heavy', 'Hips low, legs back, and be heavy like an elephant.', {p:[10, 10.5, 19], u:[0, .26, -1], f:[0, -1, -.26], l:[0, 2.6, 43], r:[20, 2.6, 43], kL:[-.3, -1, 0], kR:[.3, -1, 0], L:[-7, 5, -4], R:[28, 4, -5], eL:[-1, 0, 0], eR:[1, .2, 0], hu:[.35, .3, -1], hf:[.4, -.8, -.5]}, MO_B]]},
 {id:'guard', c:'bjj', ic:'🔒', n:'Closed guard', why:'You are on the bottom, but your legs are in charge.', s:[
  ['🛏️', 'On your back', 'Lie on your back, with your partner kneeling in front of you.', lie(-8, 0, -1, {l:[7, 2.4, -13], r:[7, 2.4, 13], kL:[0, 1, -.5], kR:[0, 1, .5]}), G_B],
  ['🦵', 'Legs around', 'Put both legs around your partner’s waist.', lie(-8, 0, -1, {l:[9, 19, -9], r:[9, 19, 9], kL:[0, .5, -1], kR:[0, .5, 1]}), G_B],
  ['🔒', 'Lock your ankles', 'Cross your ankles behind the back. Click! The guard is closed.', G_A, G_B],
  ['🤝', 'Pull them close', 'Hold the sleeve and the collar, and pull your partner down close.', wrap(-8, 0, {L:[-9, 17, 4], R:[-10, 17, -4], hu:[-1, .4, 0]}), inGuard(3, 0, {u:[-.75, .6, 0], L:[-20, 3, 12], R:[-20, 3, -12], eL:[0, .2, 1], eR:[0, .2, -1], hu:[-.7, .8, 0], hf:[-.9, -.4, 0]})]]},
 {id:'back', c:'bjj', ic:'🎒', n:'Back control', why:'You are like a backpack, and your partner cannot see you.', s:[
  ['🎒', 'Sit behind', 'Sit right behind your partner, chest on the back.', {p:[-9, 5.6, 0], u:[.1, 1, 0], f:[1, 0, 0], l:[7, 2.6, -13], r:[7, 2.6, 13], kL:[0, 1, -.6], kR:[0, 1, .6], L:[3, 18, -10], R:[3, 18, 10]}, {p:[4, 5.6, 0], u:[-.08, 1, 0], f:[1, 0, 0], l:[20, 2.6, -5], r:[20, 2.6, 5], kL:[0, 1, 0], kR:[0, 1, 0], L:[13, 12, -5], R:[13, 12, 5]}],
  ['🚗', 'Seat belt hug', 'One arm goes over the shoulder and one goes under the arm. Hold your hands together, like a seat belt.', {p:[-9, 5.6, 0], u:[.1, 1, 0], f:[1, 0, 0], l:[7, 2.6, -13], r:[7, 2.6, 13], kL:[0, 1, -.6], kR:[0, 1, .6], L:[10, 17, 0], R:[10, 19, 0], eL:[0, -.6, -1], eR:[0, .7, 1], hf:[1, 0, .4]}, {p:[4, 5.6, 0], u:[-.08, 1, 0], f:[1, 0, 0], l:[20, 2.6, -5], r:[20, 2.6, 5], kL:[0, 1, 0], kR:[0, 1, 0], L:[13, 12, -5], R:[13, 12, 5]}],
  ['🎣', 'Hooks in', 'Put your feet inside the legs, like two hooks.', {p:[-9, 5.6, 0], u:[.1, 1, 0], f:[1, 0, 0], l:[12, 12, -4], r:[12, 12, 4], kL:[0, .7, -1], kR:[0, .7, 1], L:[10, 17, 0], R:[10, 19, 0], eL:[0, -.6, -1], eR:[0, .7, 1], hf:[1, 0, .4]}, {p:[4, 5.6, 0], u:[-.08, 1, 0], f:[1, 0, 0], l:[19, 2.6, -9], r:[19, 2.6, 9], kL:[0, 1, -.3], kR:[0, 1, .3], L:[9, 20, -4], R:[9, 21, 4]}]]},
 {id:'kob', c:'bjj', ic:'🐸', n:'Knee on belly', why:'You can move fast from here, or jump to mount.', s:[
  ['➕', 'Start in side control', 'Start in side control, chest on chest.', {p:[8, 14, 18], u:[0, .1, -1], f:[0, -1, -.1], l:[2, 2.4, 39], r:[14, 2.4, 39], kL:[-.4, -1, -.4], kR:[.4, -1, -.4], L:[0, 6, -13], R:[18, 6, -13], eL:[-1, 0, 0], eR:[1, 0, 0], hu:[0, .4, -1], hf:[0, -.8, -.5]}, MO_B],
  ['👐', 'Hands push up', 'Put your hands on the chest and hip, and push up.', {p:[8, 21, 21], u:[0, .75, -.7], f:[0, -.6, -.8], l:[2, 2.4, 32], r:[16, 2.4, 32], kL:[-.3, .1, -1], kR:[.3, .1, -1], L:[0, 11, 2], R:[14, 12, 2], hu:[0, 1, -.4], hf:[0, -.4, -1]}, MO_B],
  ['🐸', 'Knee slides in', 'Slide one knee onto the belly. Your other foot stays far out for balance.', {p:[6, 21, 12], u:[.15, 1, -.1], f:[.35, 0, -1], l:[-8, 9, 9], kL:[.7, .1, -1], r:[22, 2.4, 22], kR:[1, .4, -.2], L:[2, 14, -8], R:[18, 13, 0], hf:[.4, -.2, -1]}, MO_B]]},
 {id:'dbl', c:'bjj', ic:'🚜', n:'Double leg takedown', why:'It brings the game down to the mat, safely.', s:[
  ['💪', 'Start in base', 'Stand in your base, low, eyes on your partner.', stand(-18, 0, 1, {p:[-19, 21, 0], u:[.35, 1, 0]}), stand(12, 0, -1)],
  ['⬇️', 'Change levels', 'Bend your knees and get lower than your partner. Keep your head up.', stand(-14, 0, 1, {p:[-15, 14, 0], u:[.4, 1, 0], l:[-5, 2.4, -6], r:[-22, 2.4, 6], L:[0, 20, -7], R:[0, 20, 7], hu:[.1, 1, 0]}), stand(12, 0, -1)],
  ['🤗', 'Hug both legs', 'Step in, head on the side, and hug both legs.', {p:[-6, 13, 0], u:[.8, .75, .15], f:[.7, -.8, 0], l:[4, 2.4, -7], r:[-19, 2.6, 6], kL:[1, .4, 0], kR:[.6, -1, .3], L:[17, 14, -7], R:[17, 14, 7], eL:[0, 0, -1], eR:[0, 0, 1], hu:[.3, 1, .5], hf:[1, 0, 0]}, stand(12, 0, -1, {p:[13, 25, -2], u:[-.35, 1, 0], L:[2, 24, 9], R:[2, 24, -9]})],
  ['🚜', 'Drive to the mat', 'Keep walking forward. Your partner sits down and does a break fall.', {p:[-2, 13, 0], u:[.85, .5, .1], f:[.5, -.85, 0], l:[-14, 2.4, -7], r:[-15, 2.4, 7], kL:[.4, -1, -.3], kR:[.4, -1, .3], L:[14, 13, -9], R:[14, 13, 9], eL:[0, 0, -1], eR:[0, 0, 1], hu:[.6, .8, .5], hf:[1, 0, 0]}, lie(20, 0, 1, {l:[5, 4, 12], r:[5, 4, -12], kL:[0, 1, .4], kR:[0, 1, -.4], L:[29, 2.6, 19], R:[29, 2.6, -19], eL:[0, 0, 1], eR:[0, 0, -1], hu:[.8, .5, 0], hf:[-.5, .8, 0]})]]},
 {id:'roll', c:'bjj', ic:'🔄', n:'Trap and roll', why:'Your partner has the mount. This gets you from the bottom to the top.', s:[
  ['🐴', 'You are under mount', 'Your partner is on top. Stay calm, elbows close.', MO_B, MO_A],
  ['🤗', 'Trap arm and foot', 'Hug one arm to your chest. Put your foot over the foot on that same side.', lie(-4, 0, 1, {R:[13, 15, -4], L:[14, 16, -3], r:[-12, 3, -13], l:[-14, 2.4, 5], kR:[0, 1, -.4]}), ride(5, 0, 1, {u:[.4, 1, 0], L:[14, 13, -5], R:[24, 2.6, 13]})],
  ['🌉', 'Bridge up', 'Bridge your hips up as high as you can.', lie(-4, 0, 1, {p:[-4, 16, 0], u:[.9, -.45, 0], f:[.35, .8, -.35], R:[11, 18, -5], L:[12, 19, -3], r:[-13, 2.6, -11], l:[-14, 2.4, 6], hu:[1, .1, 0], hf:[0, 1, -.3]}), ride(5, 0, 1, {p:[5, 26, -2], u:[.8, .65, -.1], f:[.65, -.8, 0], L:[13, 14, -7], R:[29, 2.6, 13], l:[-10, 9, -12], r:[-9, 7, 10], hu:[.6, .8, 0], hf:[.8, -.3, 0]})],
  ['🔄', 'Roll over', 'Roll over that shoulder, toward the trapped side.', {p:[-4, 13, -7], u:[.95, .1, -.1], f:[0, -.1, -1], R:[10, 7, -13], L:[10, 14, -13], r:[-15, 2.6, -8], l:[-14, 2.6, 6], kR:[.2, .4, -1], kL:[.2, 1, -.3], hu:[1, .3, 0], hf:[0, 0, -1]}, {p:[2, 9, -19], u:[1, .1, -.1], f:[0, .2, 1], L:[10, 7, -11], R:[20, 16, -8], l:[-11, 3, -13], r:[-9, 15, -9], kL:[.3, 0, 1], kR:[.3, 1, .4], hu:[1, .2, 0], hf:[0, .2, 1]}],
  ['⭐', 'You are on top!', 'Come up to your knees. Now you are on top, in the guard.', kneel(-6, -14, 1, {l:[-17, 2.4, -24], r:[-17, 2.4, -4], kL:[.7, -1, -.8], kR:[.7, -1, .8], L:[11, 12, -18], R:[11, 12, -10]}), lie(5, -14, 1, {l:[-14, 20, -12.5], r:[-14, 20, -15.5], kL:[0, .5, 1], kR:[0, .5, -1]})]]},
 {id:'elbow', c:'bjj', ic:'🚪', n:'Elbow escape', why:'It uses your shrimp to get out of mount and back to guard.', s:[
  ['🐴', 'You are under mount', 'Your partner is on top. Keep your elbows close to your sides.', MO_B, MO_A],
  ['↪️', 'Turn on your side', 'Turn to one side. Put your elbow and your knee together.', {p:[-4, 5.8, -1], u:[1, .03, 0], f:[0, .45, 1], l:[-15, 3, 12], r:[-17, 2.6, 2], kL:[.6, .4, 1], kR:[0, 1, .4], L:[3, 7, 13], R:[8, 9, 13], hu:[1, .2, 0], hf:[0, .6, 1]}, MO_A],
  ['🦐', 'Shrimp out', 'Shrimp your hips away, and slide your knee out from under.', {p:[-7, 5.8, -13], u:[.9, .03, .45], f:[-.35, .5, .8], l:[-4, 4, 12], r:[-19, 2.6, -8], kL:[.4, .8, 1], kR:[-.3, 1, 0], L:[7, 13, 7], R:[10, 14, 3], hu:[.9, .25, .4], hf:[-.3, .6, .8]}, ride(5, 6, 1, {})],
  ['🔒', 'Back to guard', 'Do the same on the other side, then lock your legs around. Guard!', lie(9, 0, 1, {l:[-10, 20, 1.5], r:[-10, 20, -1.5], kL:[0, .5, 1], kR:[0, .5, -1]}), kneel(-2, 0, 1, {l:[-13, 2.4, -10], r:[-13, 2.4, 10], kL:[.7, -1, -.8], kR:[.7, -1, .8], L:[14, 12, -5], R:[14, 12, 5]})]]},
 {id:'scis', c:'bjj', ic:'✂️', n:'Scissor sweep', why:'A sweep takes you from the bottom to the top.', s:[
  ['🤝', 'Hold sleeve and collar', 'From your guard, hold one sleeve and the collar.', wrap(-8, 0, {L:[-6, 24, 3], R:[-10, 16, 5]}), inGuard(3, 0, {u:[-.25, 1, 0]})],
  ['↪️', 'Shin across', 'Turn on your side. Put one shin across the tummy, and your other leg flat on the mat.', {p:[-10, 6, -5], u:[-1, .05, 0], f:[.1, .4, 1], l:[-3, 17, 8], kL:[.6, 1, -.8], r:[12, 2.8, 13], kR:[-.2, .1, 1], L:[-8, 25, 2], R:[-10, 14, 6], hu:[-1, .35, 0], hf:[.3, .6, .7]}, inGuard(3, 0, {u:[-.3, 1, 0], L:[-9, 14, 7]})],
  ['✂️', 'Pull and scissor', 'Pull your partner onto you, and kick your legs like scissors.', {p:[-10, 7, -4], u:[-.95, .2, .1], f:[.2, .3, 1], l:[4, 18, 11], kL:[.4, 1, -.5], r:[8, 2.8, 2], kR:[-.2, .1, 1], L:[-8, 22, 12], R:[-9, 10, 14], hu:[-.9, .6, 0], hf:[.4, .4, .8]}, inGuard(2, 6, {p:[2, 14, 6], u:[-.3, .7, .75], f:[-1, 0, -.1], L:[-8, 6, 20], R:[-9, 20, 8], l:[13, 3, 11], r:[11, 10, -3], hu:[-.2, .9, .5]})],
  ['🐴', 'Follow to mount', 'Your partner tips over, and you follow to the top. Now you have the mount!', {p:[0, 14.6, 11], u:[0, 1, .12], f:[0, 0, 1], l:[9, 2.4, -7], r:[-9, 2.4, -7], kL:[.7, -1, .8], kR:[-.7, -1, .8], L:[5, 17, 21], R:[-5, 17, 21]}, {p:[0, 5.4, 2], u:[0, .03, 1], f:[0, 1, 0], L:[-2, 11.5, 14], R:[2, 11.5, 14], eL:[-1, -.2, 0], eR:[1, -.2, 0], l:[-5, 2.4, -10], r:[5, 2.4, -10], kL:[0, 1, -.2], kR:[0, 1, -.2], hu:[0, .22, 1], hf:[0, 1, -.22]}]]},
 /* ---- submissions: the partner taps, and you let go ---- */
 {id:'arm', c:'bjj', ic:'💫', n:'Armbar', sub:1, why:'You catch one arm with your whole body. Go slowly, and only with your real coach there.', s:[
  ['🐴', 'Start in mount', 'Start in the mount.', MO_A, MO_B],
  ['🤗', 'Hug one arm', 'Hug one arm to your chest, and put your foot by your partner’s shoulder.', ride(9, 2, 1, {u:[.1, 1, .1], f:[.6, 0, -1], l:[16, 2.4, -12], kL:[.4, 1, -.6], L:[12, 25, 4], R:[13, 23, 7]}), lie(-4, 0, 1, {L:[12, 27, 5]})],
  ['💫', 'Sit back slowly', 'Swing your leg over and sit back slowly. Knees together, thumb to the sky.', {p:[13, 6, 13], u:[.05, .12, 1], f:[0, 1, -.1], l:[20, 7, -13], r:[5, 8, -13], kL:[.2, 1, 0], kR:[-.2, 1, 0], L:[14, 14, 24], R:[11, 14, 24], hu:[0, .5, 1], hf:[0, .8, -.6]}, lie(-4, 0, 1, {L:[13, 15, 23], eL:[0, 1, 0], R:[14, 5, -16], eR:[0, .4, -1]})],
  ['✋', 'Tap, and let go', 'Your partner taps. Let go right away! That is the most important part.', {p:[13, 6, 16], u:[.05, .8, .5], f:[0, .3, -1], l:[22, 2.4, 1], r:[5, 2.4, 1], kL:[.2, 1, 0], kR:[-.2, 1, 0], L:[19, 14, 9], R:[7, 14, 9]}, lie(-4, 0, 1, {})]]},
 {id:'ame', c:'bjj', ic:'💪', n:'Americana', sub:1, why:'You hold an arm that is bent like the letter L. Go slowly, and only with your real coach there.', s:[
  ['➕', 'Side control', 'Start in side control, chest on chest, nice and heavy.', {p:[10, 14, 18], u:[0, .1, -1], f:[0, -1, -.1], l:[2, 2.4, 38], r:[18, 2.4, 38], kL:[-.6, -1, -.4], kR:[.6, -1, -.4], L:[-7, 5, -4], R:[28, 4, -5], eL:[-1, 0, 0], eR:[1, .2, 0], hu:[.35, .4, -1], hf:[.4, -.8, -.5]}, MO_B],
  ['🤝', 'Wrist to the mat', 'Hold the wrist, and put it on the mat beside the head.', {p:[10, 14, 18], u:[.1, .1, -1], f:[0, -1, -.1], l:[2, 2.4, 38], r:[18, 2.4, 38], kL:[-.6, -1, -.4], kR:[.6, -1, -.4], L:[6, 4, -13], R:[24, 4, -18], eL:[-1, .4, 0], eR:[1, .4, 0], hu:[.35, .4, -1], hf:[.4, -.8, -.5]}, lie(-4, 0, 1, {R:[24, 2.8, -18], eR:[-.6, -.4, -1]})],
  ['💪', 'Make a frame', 'Slide your other hand under the arm and hold your own wrist. Then stop and hold.', {p:[10, 12, 18], u:[.1, .1, -1], f:[0, -1, -.1], l:[0, 2.4, 40], r:[20, 2.4, 40], kL:[-.6, -1, -.4], kR:[.6, -1, -.4], L:[20, 7, -15], R:[24, 5, -18], eL:[-1, .4, -.4], eR:[1, .4, 0], hu:[.1, .4, -1], hf:[.2, -.8, -.5]}, lie(-4, 0, 1, {R:[23, 2.8, -19], eR:[-.8, -.3, -1]})],
  ['✋', 'Tap, and let go', 'Your partner taps. Let go right away!', {p:[8, 16, 21], u:[0, 1, -.12], f:[0, 0, -1], l:[3, 2.4, 32], r:[14, 2.4, 32], kL:[-.3, -1, -1], kR:[.3, -1, -1], L:[2, 20, 13], R:[14, 20, 13]}, MO_B]]},
 {id:'tri', c:'bjj', ic:'🔺', n:'Triangle', sub:1, why:'Your legs make a triangle from the guard. Go slowly, and only with your real coach there.', s:[
  ['🔒', 'Start in guard', 'Start with your guard closed.', G_A, G_B],
  ['🙌', 'One in, one out', 'One of your partner’s arms is inside your legs, and one is outside. Lift your hips.', {p:[-7, 9, 0], u:[-1, -.2, 0], f:[-.2, 1, 0], l:[17, 27, -6], r:[15, 20, 9], kL:[.2, 1, -.6], kR:[0, .6, 1], L:[2, 18, 3], R:[2, 16, -4], hu:[-1, .5, 0], hf:[.4, 1, 0]}, inGuard(4, 0, {u:[-.4, 1, 0], L:[-10, 15, 1], R:[-1, 9, -14]})],
  ['🔺', 'Close the triangle', 'Put one foot behind your other knee, like a triangle. Then stop and hold.', {p:[-6, 9, 1], u:[-1, -.12, .2], f:[-.1, 1, 0], l:[9, 27, 9], r:[10, 20, -7], kL:[.8, 1, -1], kR:[.8, 1, .7], L:[0, 22, 2], R:[0, 21, -3], hu:[-1, .5, 0], hf:[.4, 1, 0]}, inGuard(5, 0, {u:[-.55, 1, 0], L:[-12, 15, 1], R:[-6, 4, -14], hu:[-.7, .8, 0], hf:[-.8, -.5, 0]})],
  ['✋', 'Tap, and let go', 'Your partner taps. Open your legs right away!', lie(-8, 0, -1, {l:[7, 2.4, -13], r:[7, 2.4, 13], kL:[0, 1, -.5], kR:[0, 1, .5]}), G_B]]},
 {id:'rnc', c:'bjj', ic:'🦁', n:'Rear choke', sub:1, why:'In Brazil its name is mata leão, the lion killer. Never do this one without your real coach right there.', s:[
  ['🎒', 'Back control', 'Start in back control, with the seat belt hug.', BK_A, BK_B],
  ['💪', 'Arm around', 'One arm goes over the shoulder. Your partner holds that arm to stay safe.', O(BK_A, {R:[8, 22, -6], eR:[1, .1, .6], L:[2, 20, -9]}), O(BK_B, {L:[8, 21, -3], R:[9, 21, 2], hu:[-.05, 1, 0]})],
  ['🦁', 'Hug and stop', 'Hold your own arm, put your head close, and stop. Do not squeeze!', O(BK_A, {R:[3, 23, -9], eR:[1, .1, .5], L:[-2, 29, -4], eL:[.4, 0, -1], hf:[1, 0, .5]}), O(BK_B, {L:[8, 21, -3], R:[9, 21, 2]})],
  ['✋', 'Tap, and let go', 'Your partner taps your arm. Let go right away!', O(BK_A, {L:[1, 22, -14], R:[1, 22, 14]}), O(BK_B, {})]]},
 /* ---- judo ---- */
 {id:'kumi', c:'judo', ic:'🤝', n:'Kumi kata', en:'grips', why:'Every judo throw starts with a good grip.', s:[
  ['🙇', 'Bow first', 'We always bow to say thank you to our partner.', {p:[-27, 26.5, 0], u:[.55, .85, 0], f:[1, 0, 0], l:[-27, 2.3, -4], r:[-27, 2.3, 4], L:[-20, 21, -6], R:[-20, 21, 6]}, {p:[29, 26.5, 0], u:[-.55, .85, 0], f:[-1, 0, 0], l:[29, 2.3, 4], r:[29, 2.3, -4], L:[22, 21, 6], R:[22, 21, -6]}],
  ['👕', 'Hold the sleeve', 'One hand holds the sleeve near the elbow.', O(GRIP, {R:[-3, 26, 8]}), O(STIFF, {R:[2, 34, -8], L:[8, 24, 9]})],
  ['🧥', 'Hold the collar', 'The other hand holds the collar, by the chest.', GRIP, STIFF]]},
 {id:'osoto', c:'judo', ic:'🦵', n:'O soto gari', en:'big outer reap', why:'You sweep your partner’s leg from the outside.', s:[
  ['🤝', 'Get your grip', 'Hold the sleeve and the collar.', GRIP, STIFF],
  ['👣', 'Step beside', 'Step beside your partner and pull, so the weight is on one leg.', O(GRIP, {p:[3, 25, -9], u:[.15, 1, .05], l:[6, 2.3, -14], r:[-6, 2.3, -6], L:[8, 30, -4], R:[11, 41, 2]}), O(STIFF, {p:[14, 25, 1], u:[.2, 1, -.12], l:[13, 2.3, 7], r:[17, 2.3, -4]})],
  ['🦵', 'Swing the leg', 'Swing your leg up, then sweep it back behind your partner’s leg.', O(GRIP, {p:[6, 25, -10], u:[.55, .85, .1], f:[.85, -.5, 0], l:[6, 2.3, -14], r:[7, 13, 0], kR:[.6, -.2, .6], L:[13, 25, -5], R:[20, 38, 2]}), O(STIFF, {p:[17, 24, 1], u:[.65, .8, -.1], f:[-.8, .6, 0], l:[13, 2.3, 7], r:[4, 12, -3], kR:[-.5, 1, 0], hu:[.4, 1, 0]})],
  ['🍂', 'Partner lands safely', 'Hold the sleeve, so your partner lands softly with a break fall.', O(GRIP, {p:[-1, 24, -9], u:[.5, .9, .1], f:[1, -.4, 0], l:[4, 2.3, -13], r:[-9, 2.3, -5], L:[14, 16, -5], R:[12, 24, 0]}), lie(17, 2, 1, {l:[4, 11, 7], r:[4, 11, -3], R:[17, 15, -5], eR:[0, 1, -.5], L:[26, 2.6, 22], eL:[0, 0, 1], hu:[.75, .65, 0], hf:[-.6, .8, 0]})]]},
 {id:'ogoshi', c:'judo', ic:'🌀', n:'O goshi', en:'big hip throw', why:'Your partner rolls over your hip, like over a hill.', s:[
  ['🤝', 'Get your grip', 'Hold the sleeve and the collar.', GRIP, STIFF],
  ['🔄', 'Turn around', 'Step in and turn around, so your back is on your partner. Put your arm around the waist.', {p:[4, 21, 0], u:[-.05, 1, 0], f:[-1, 0, .1], l:[2, 2.3, 6], r:[2, 2.3, -6], R:[17, 27, -8], eR:[.2, 0, -1], L:[-4, 29, 11], kL:[-1, .1, .2], kR:[-1, .1, -.2]}, O(STIFF, {p:[14.5, 25, 0], u:[-.12, 1, 0], L:[-1, 30, 9], R:[4, 38, -7]})],
  ['⛰️', 'Load on your hip', 'Bend forward and lift with your legs. Your partner is on your hip!', {p:[4, 24, 0], u:[-.8, .55, 0], f:[-.55, -.8, .1], l:[3, 2.3, 7], r:[3, 2.3, -7], R:[3, 39, -8], eR:[.5, .3, -1], L:[-15, 21, 11], kL:[-1, .1, .2], kR:[-1, .1, -.2]}, {p:[8, 37, 0], u:[-.85, .4, .1], f:[-.45, -.85, 0], l:[24, 29, 6], r:[25, 31, -5], kL:[-.2, -1, .2], kR:[-.2, -1, -.2], L:[-15, 22, 9], R:[-8, 24, -9], hu:[-1, .4, 0]}],
  ['🍂', 'Partner lands safely', 'Turn, and your partner rolls over and lands on the back with a break fall.', {p:[2, 23, 0], u:[-.55, .85, .1], f:[-.85, -.4, .3], l:[1, 2.3, 7], r:[4, 2.3, -7], R:[-8, 24, -5], L:[-14, 15, 7], kL:[-1, .1, .2], kR:[-1, .1, -.2]}, {p:[-13, 6, 3], u:[.05, .04, 1], f:[0, 1, 0], l:[-18, 14, -10], r:[-8, 13, -10], kL:[-.2, 1, 0], kR:[.2, 1, 0], L:[-33, 2.6, 11], eL:[-1, 0, 0], R:[-10, 15, 16], eR:[.5, 1, 0], hu:[0, .6, .8], hf:[0, .8, -.6]}]]},
 {id:'kesa', c:'judo', ic:'🧣', n:'Kesa gatame', en:'scarf hold', why:'Your arm goes around the neck like a scarf, and you hold your partner down.', s:[
  ['💺', 'Sit beside', 'Sit beside your partner, close to the ribs.', {p:[8, 6, 14], u:[.1, 1, -.15], f:[1, 0, 0], l:[24, 2.8, 12], r:[0, 2.8, 30], kL:[0, 1, 0], kR:[1, .3, .4], L:[14, 12, 4], R:[2, 14, 20]}, MO_B],
  ['🧣', 'Arm around like a scarf', 'One arm goes behind the head, like a scarf. The other holds the arm tight.', {p:[8, 6, 14], u:[.35, .7, -.75], f:[1, -.2, .2], l:[27, 2.8, 15], r:[-4, 2.8, 30], kL:[0, 1, .2], kR:[1, .2, .4], L:[29, 5, -6], eL:[0, .3, -1], R:[14, 13, 9], eR:[0, .4, 1], hu:[.4, .9, -.4], hf:[1, -.3, 0]}, lie(-4, 0, 1, {R:[14, 13, 8], eR:[0, 1, .4]})],
  ['🦵', 'Legs wide', 'One leg in front, one leg behind, wide apart. Head low. Hold for the count!', {p:[8, 5.6, 14], u:[.35, .5, -.85], f:[1, -.2, .3], l:[31, 2.8, 18], r:[-10, 2.8, 32], kL:[0, 1, .2], kR:[.6, .2, 1], L:[29, 5, -6], eL:[0, .3, -1], R:[14, 13, 9], eR:[0, .4, 1], hu:[.5, .5, -.6], hf:[1, -.5, 0]}, lie(-4, 0, 1, {R:[14, 13, 8], eR:[0, 1, .4]})]]},
 /* ---- kickboxing: the heavy bag hangs at x = 24 ---- */
 {id:'stance', c:'kick', ic:'💪', n:'Fighting stance', bag:1, why:'Every punch and kick starts here.', s:[
  ['👣', 'One foot in front', 'One foot in front and one behind, knees soft.', O(FIGHT, {L:[-4, 22, -11], R:[-6, 22, 10]})],
  ['🙌', 'Hands up', 'Fists up by your cheeks, elbows close to your sides.', FIGHT],
  ['👀', 'Chin down', 'Chin down, eyes on the bag, and bounce a little on your toes.', O(FIGHT, {p:[-4, 23, 0], u:[.16, 1, 0], hf:[1, -.25, 0]})]]},
 {id:'jab', c:'kick', ic:'👊', n:'Jab', bag:1, why:'It is the fastest punch. Your front hand does it.', s:[
  ['🙌', 'Fighting stance', 'Start in your fighting stance.', FIGHT],
  ['👊', 'Front hand out', 'Punch straight out with your front hand. The other hand stays by your cheek.', O(FIGHT, {p:[-1, 24, 0], u:[.14, 1, 0], f:[1, 0, .7], L:[17, 40, -1], eL:[0, -1, 0]}), null, 4],
  ['↩️', 'Back to your cheek', 'Pull it straight back to your cheek, just as fast.', FIGHT]]},
 {id:'cross', c:'kick', ic:'💥', n:'Cross', bag:1, why:'It is a strong punch with your back hand.', s:[
  ['🙌', 'Fighting stance', 'Start in your fighting stance.', FIGHT],
  ['💥', 'Turn and punch', 'Turn your hips and your back foot, and punch straight with your back hand.', O(FIGHT, {p:[1, 24, 0], u:[.2, 1, 0], f:[1, 0, -.7], R:[18, 40, 1], eR:[0, -1, 0], L:[7, 41, -5], kR:[1, 0, -.3], r:[-10, 3, 6]}), null, 7],
  ['↩️', 'Back to stance', 'Come back to your stance, hands up.', FIGHT]]},
 {id:'hook', c:'kick', ic:'🎣', n:'Hook', bag:1, why:'It comes around the side, like a hook.', s:[
  ['🙌', 'Fighting stance', 'Start in your fighting stance.', FIGHT],
  ['🔃', 'Elbow up', 'Lift your front elbow up to the side, arm bent like a hook.', O(FIGHT, {p:[4, 24, 0], f:[1, 0, -.4], L:[14, 39, -14], eL:[-.4, .5, -1]})],
  ['🎣', 'Swing around', 'Turn your hips, and the hook swings around to the side of the bag.', O(FIGHT, {p:[6, 24, 0], f:[.8, 0, .9], L:[19, 39, -6], eL:[0, .4, -1], R:[8, 41, 4]}), null, 6]]},
 {id:'front', c:'kick', ic:'🦶', n:'Front kick', bag:1, why:'It pushes the bag away.', s:[
  ['🙌', 'Fighting stance', 'Start in your fighting stance.', FIGHT],
  ['🦵', 'Knee up', 'Lift your knee up high.', O(FIGHT, {p:[-3, 25, 0], u:[-.05, 1, 0], r:[8, 21, 3], kR:[.6, 1, 0], l:[-1, 2.3, -3]})],
  ['🦶', 'Push the foot out', 'Push your foot straight out, and hit with the bottom of your foot.', O(FIGHT, {p:[-3, 25.5, 0], u:[-.35, 1, 0], r:[20, 30, 1], kR:[0, 1, 0], l:[-1, 2.3, -3], L:[6, 38, -7], R:[-2, 38, 8]}), null, 10],
  ['↩️', 'Foot back down', 'Pull your knee back, and step down to your stance.', FIGHT]]},
 {id:'round', c:'kick', ic:'💫', n:'Roundhouse kick', bag:1, why:'It swings around like a baseball bat.', s:[
  ['🙌', 'Fighting stance', 'Start in your fighting stance.', FIGHT],
  ['🔃', 'Turn your foot', 'Turn your front foot out, and lift your back knee to the side.', O(FIGHT, {p:[2, 25, 0], u:[-.15, 1, -.25], f:[.8, 0, -.6], r:[-1, 16, 17], kR:[1, .7, .8], l:[3, 2.3, -4]})],
  ['💫', 'Swing your hips', 'Swing your hips around, and hit the bag with your shin.', O(FIGHT, {p:[4, 25.5, -2], u:[-.45, 1, -.4], f:[.4, 0, -1], r:[25, 27, 7], kR:[.2, .5, 1], l:[3, 2.3, -5], L:[2, 40, -11], R:[-10, 27, 6]}), null, 12],
  ['↩️', 'Back to stance', 'Bring your leg back, and be ready again.', FIGHT]]}
];
var WRONG = [['😴', 'Take a nap'], ['🍦', 'Eat ice cream'], ['🐔', 'Dance like a chicken'], ['🙈', 'Close your eyes'], ['🎩', 'Put on a hat'], ['🧦', 'Take off a sock'], ['🐟', 'Swim like a fish'], ['🎵', 'Sing a song']];
function byId(id){ return MOVES.filter(function(m){ return m.id === id; })[0]; }

/* ============================ BELTS ============================
   The kids' order that most jiu-jitsu schools use, then the adult belts. A school can add belts of its
   own at the start: put them after white. a and b are the belt's color and the line along the middle */
var W = '#f6f6f2', GY = '#9aa0a8', Y = '#ffd23f', OR = '#ff8a2f', GR = '#2f9a55', K = '#22262e';
var BELTS = [['White', W], ['Grey and white', GY, W], ['Grey', GY], ['Grey and black', GY, K], ['Yellow and white', Y, W], ['Yellow', Y], ['Yellow and black', Y, K], ['Orange and white', OR, W], ['Orange', OR], ['Orange and black', OR, K], ['Green and white', GR, W], ['Green', GR], ['Green and black', GR, K], ['Blue', '#2f62d0'], ['Purple', '#7a3fb0'], ['Brown', '#6b4423'], ['Black', K]];
function data(){ var L = Life.saved(); if(!L.gym) L.gym = {m:{}, b:-1, s:0, q:0}; return L.gym; }
function mine(){ var d = data(); return BELTS[Math.max(0, d.b)]; }
function beltPic(b, s, w){ var c = document.createElement('canvas'), g = c.getContext('2d'), i; c.width = 260; c.height = 60; c.style.cssText = 'display:block;margin:4px auto;max-width:100%;width:' + (w || 130) + 'px'; g.fillStyle = 'rgba(0,0,0,.25)'; roundRect(g, 4, 14, 252, 38, 8); g.fill(); g.fillStyle = b[1]; roundRect(g, 4, 10, 252, 38, 8); g.fill(); if(b[2]){ g.fillStyle = b[2]; g.fillRect(4, 23, 252, 12); }
  g.fillStyle = b[0] === 'Black' ? '#c22a2a' : K; g.fillRect(166, 10, 66, 38); g.fillStyle = '#ffffff'; for(i=0; i<s; i++) g.fillRect(173 + i*14, 10, 8, 38); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; roundRect(g, 4, 10, 252, 38, 8); g.stroke(); return c; }
/* one more piece of tape. After four, the next belt */
function stripe(){ var d = data(), up = false; if(d.b < 0) d.b = 0; if(d.s >= 4 && d.b < BELTS.length - 1){ d.b++; d.s = 0; up = true; Life.remember('belt' + d.b, '🥋', 'I got my ' + BELTS[d.b][0].toLowerCase() + ' belt in the gym'); } else if(d.s < 4) d.s++; persist(); return up; }

/* ============================ THE GYM ============================ */
var G = null, box = null, COACH = {skin:'#c68a5e', hair:'#1a1a22', style:'short', shirt:'#f4f4f6', beard:1, pants:'#f4f4f6'};
function el(t, css, x){ var e = document.createElement(t); if(css) e.style.cssText = css; if(x !== undefined) e.textContent = x; return e; }
function say(t, who){ sayEn(t, who || 'Coach Leo'); }
function easy(){ return save.mode === 'easy'; }
function title(){ return (data().nm || 'The gym'); }
function open(){
  if(!dv2) return; dv2.v = 0; dv2.goal = dv2.auto = null; openLayer(null); G = {t:0, yaw:.35, pit:-.3, cls:'bjj', mode:'home', a:null, b:null, a0:null, b0:null, k:1, bag:0, c:[0, 0], n:0, out:[]}; API.on = true; showPads(false); document.querySelector('#boatBar').hidden = true;
  if(!box){ box = el('div'); box.id = 'gymBox'; document.body.appendChild(box); } box.hidden = false; pose(MO_A, MO_B, 1); Audio_.sweep(180, 320, .5, 'triangle', .06);
  if(data().b < 0) which(true); else Spar.walk(true);
}
function close(){ if(!G) return; Spar.gone(); G = null; API.on = false; box.hidden = true; box.innerHTML = ''; try{ speechSynthesis.cancel(); }catch(e){} if(window.Town3D && Town3D.reset) Town3D.reset(); var b = document.querySelector('#boatBar'); b.dataset.key = ''; if(dv2 && scene === 'drive'){ b.hidden = false; driveBar(); showPads(true); if(Life.pads) Life.pads(); } }
/* move both partners to a new pose */
function pose(a, b, now){ var x = cur(); G.a0 = now || !x.a ? a : x.a; G.b0 = now || !x.b ? b : x.b; G.a = a; G.b = b || null; G.k = now ? 1 : 0; if(!now){ Amb.cloth(); if((a && G.a0 && G.a0.p[1] - a.p[1] > 9) || (b && G.b0 && G.b0.p[1] - b.p[1] > 9)) G.slam = 1; } }
function cur(){ var k = G.k < 1 ? G.k*G.k*(3 - 2*G.k) : 1; return {a:G.a ? mix(G.a0, G.a, k) : null, b:G.b ? mix(G.b0 || G.b, G.b, k) : null}; }
function at(m, i, now){ var s = m.s[i]; G.m = m; G.i = i; pose(s[3], s[4], now); if(s[5]) G.hit = s[5]; }

/* ---- the panel ---- */
function place(){
  var side = VW > VH*1.4 && VH < 560, p = side ? 'right:8px;top:62px;bottom:8px;width:46%' : 'left:8px;right:8px;bottom:8px;max-height:46%'; G.side = side;
  box.style.cssText = 'position:fixed;z-index:6;' + p + ';max-width:' + (side ? '520px' : '900px') + ';margin:0 auto;box-sizing:border-box;padding:12px 16px;border-radius:20px;background:rgba(3,24,43,.86);color:#fff;overflow-y:auto;-webkit-overflow-scrolling:touch;font-family:Nunito,sans-serif;text-align:center';
}
function panel(eye, head, txt){
  place();
  box.innerHTML = ''; box.scrollTop = 0; box.appendChild(el('div', 'font:700 22px Comfortaa,sans-serif;margin:0 0 2px', eye + ' ' + head)); if(txt) box.appendChild(el('div', 'font-size:18px;line-height:1.35;margin:2px 0 6px', txt)); return box;
}
addEventListener('resize', function(){ setTimeout(function(){ if(G && box) place(); }, 60); });
function row(){ var r = el('div', 'display:flex;flex-wrap:wrap;justify-content:center'); box.appendChild(r); return r; }
function btn(r, t, fn, cls, css){ var b = plBtn(r, t, function(){ Audio_.blip(700); fn(); }, cls); b.style.cssText += ';margin:5px;font-size:17px;' + (css || ''); return b; }
function idle(){ var m = G.demo = MOVES.filter(function(x){ return x.c === G.cls; })[G.cls === 'bjj' ? 5 : G.cls === 'judo' ? 2 : 1]; G.loop = 0; at(m, 0); }
function home(first){
  var d = data(), c = CLASSES[G.cls], r; G.mode = 'home'; idle();
  panel(c.ic, title() + ': ' + c.n); r = row(); Object.keys(CLASSES).forEach(function(k){ btn(r, CLASSES[k].ic + ' ' + CLASSES[k].n, function(){ G.cls = k; home(); say(CLASSES[k].say); }, k === G.cls ? 'gold' : 'ghost'); });
  r = row(); MOVES.forEach(function(m){ if(m.c === G.cls) btn(r, (d.m[m.id] ? '✅ ' : m.ic + ' ') + m.n, function(){ watch(m); }, 'ghost'); });
  r = row(); btn(r, '❓ Name game', function(){ game(); }, 'pink'); btn(r, '🥋 My belt', belts); btn(r, '✋ Mat rules', rules, 'ghost'); btn(r, '🚶 Walk around', function(){ Spar.walk(); }); btn(r, '🚪 Back to town', close, 'ghost');
  if(first) say(d.v ? 'Welcome back! Which move should we learn today?' : 'Welcome to the gym! Tap a move, and we will show you how it works.'); if(first){ if(!d.v){ d.v = 1; persist(); } Life.remember('gym', '🥋', 'I went to the gym to train'); }
}
var RULES = ['Tap, tap, tap means stop. When your partner taps, let go right away.', 'Try these only on a soft mat, with a grown-up watching.', 'Go slowly and be kind. We help our partner learn.', 'Bow when you come in, and say thank you.'];
function rules(){ G.mode = 'rules'; panel('✋', 'Mat rules'); RULES.forEach(function(t, i){ box.appendChild(el('div', 'font-size:18px;text-align:left;margin:5px auto;max-width:640px', ['👋', '🔷', '🐢', '🙇'][i] + ' ' + t)); }); btn(row(), '👍 I promise', function(){ home(); }); var b = byId('kumi'); G.demo = null; at(b, 0); say(RULES.join(' ')); }

/* ---- watch a move, one step at a time ---- */
function watch(m){ G.mode = 'watch'; G.demo = null; G.cls = m.c; step(m, 0, true); }
function full_(m){ return m.n + (m.en ? ' (' + m.en + ')' : ''); }
function step(m, i, first){
  var s = m.s[i], n = m.s.length, r; at(m, i, first && G.m !== m); G.hold = i; panel(m.ic, full_(m), s[0] + ' ' + (i + 1) + ' of ' + n + '. ' + s[2]);
  r = row(); if(i) btn(r, '◀ Back', function(){ step(m, i - 1); }, 'ghost'); if(i < n - 1) btn(r, 'Next ▶', function(){ step(m, i + 1); }); else btn(r, '🙋 My turn!', function(){ turn(m); }); btn(r, '🔁 Play it all', function(){ play(m); }, 'ghost'); btn(r, '🔊', function(){ say(s[2]); }, 'ghost'); btn(r, '📋 Moves', function(){ home(); }, 'ghost');
  say((first ? m.n + '. ' + m.why + ' ' : '') + s[2]);
}
function play(m){ G.mode = 'play'; G.demo = m; G.loop = 0; G.once = 1; at(m, 0); panel(m.ic, full_(m), m.why); btn(row(), '⏹ Stop', function(){ step(m, 0); }, 'ghost'); say(m.n); }

/* ---- your turn: what comes next? ---- */
function shuffle(L){ var i, j, t; for(i=L.length - 1; i>0; i--){ j = Math.floor(Math.random()*(i + 1)); t = L[i]; L[i] = L[j]; L[j] = t; } return L; }
function turn(m){ G.mode = 'turn'; G.demo = null; G.miss = 0; ask(m, 0); }
function ask(m, i){
  if(i >= m.s.length) return learned(m); var s = m.s[i], L, r, q = i ? 'What comes next?' : 'What do you do first?', later = m.s.filter(function(x, k){ return k > i && x[1] !== s[1]; }), odd = shuffle(WRONG.slice());
  L = shuffle(easy() ? [s, odd[0]] : later.length ? [s, later[Math.floor(Math.random()*later.length)], odd[0]] : [s, odd[0], odd[1]]); if(!i) at(m, 0, false);
  panel(m.ic, m.n + ': your turn!', q); r = row(); L.forEach(function(x){ var b = btn(r, x[0] + ' ' + x[1], function(){ if(G.lock) return; if(x === s){ G.lock = 1; at(m, i); Audio_.great(); b.textContent = '✅ ' + x[1]; say(s[1] + '. Yes!'); var g = G; setTimeout(function(){ if(G !== g || G.mode !== 'turn') return; G.lock = 0; ask(m, i + 1); }, 1700); } else { G.miss++; Audio_.nope(); b.disabled = true; say(later.indexOf(x) >= 0 ? 'That comes later. Try again.' : 'That is funny! But no. Try again.'); } }, 'gold', 'font-size:20px;padding:12px 18px'); });
  r = row(); btn(r, '🔊', function(){ say(q + ' ' + L.map(function(x){ return x[1]; }).join(', or ') + '?'); }, 'ghost'); btn(r, '👀 Show me again', function(){ watch(m); }, 'ghost'); G.lock = 0; say(q + ' ' + L.map(function(x){ return x[1]; }).join(', or ') + '?');
}
function learned(m){ var d = data(), fresh = !d.m[m.id]; d.m[m.id] = 1; if(fresh){ save.pearls += 3; updateHud(); } prize(fresh, 'You know the ' + m.n + '!', fresh ? 'You learned a new move. That is a stripe of tape for your belt, and 3 pearls!' : 'You still remember it. Great practice!', m); }
function prize(give, head, txt, m){
  var up = give ? stripe() : (persist(), false), d = data(), b = mine(), r; G.mode = 'prize'; G.demo = m || null; G.loop = 0; if(up){ head = 'A new belt!'; txt = 'Four stripes, and now a new belt: ' + b[0].toLowerCase() + '! We are proud of you.'; } else if(give && d.s === 4) txt += ' That is four stripes! One more, and you get the next belt.'; Audio_.great();
  panel('🎉', head, txt); box.appendChild(beltPic(b, d.s, 210)); r = row(); btn(r, '📋 More moves', function(){ home(); }); btn(r, '❓ Name game', function(){ game(); }, 'pink'); say(head + ' ' + txt);
}

/* ---- the name game ---- */
function game(){ var d = data(), L = MOVES.filter(function(m){ return d.m[m.id]; }); if(L.length < 3) L = MOVES.filter(function(m){ return m.c === G.cls; }).slice(0, 6); G.mode = 'game'; G.gl = shuffle(L.slice()).slice(0, 5); G.gi = 0; G.gok = 0; name(); }
function name(){
  if(G.gi >= G.gl.length) return done(); var m = G.gl[G.gi], L = shuffle(MOVES.filter(function(x){ return x !== m && x.c === m.c; })).slice(0, easy() ? 1 : 2), first = true, r; L.push(m); shuffle(L); G.demo = m; G.loop = 0; G.once = 0; G.lock = 0; at(m, 0, true);
  panel('❓', 'What is this move? ' + (G.gi + 1) + ' of ' + G.gl.length); r = row(); L.forEach(function(x){ var b = btn(r, x.ic + ' ' + x.n, function(){ if(G.lock) return; if(x === m){ G.lock = 1; if(first) G.gok++; Audio_.great(); b.textContent = '✅ ' + x.n; say('Yes! ' + m.n + '. ' + m.why); var g = G; setTimeout(function(){ if(G !== g || G.mode !== 'game') return; G.gi++; name(); }, 2600); } else { first = false; b.disabled = true; Audio_.nope(); say('Not the ' + x.n + '. Look again.'); } }, 'gold', 'font-size:20px;padding:12px 18px'); });
  r = row(); btn(r, '🔊', ask_, 'ghost'); btn(r, '📋 Stop', function(){ home(); }, 'ghost'); function ask_(){ say('What is this move? ' + L.map(function(x){ return x.n; }).join(', or ') + '?'); } ask_();
}
function done(){ var n = G.gl.length, win = G.gok >= n - 1; data().q++; prize(win, win ? 'You know the names!' : 'Good try!', 'You got ' + G.gok + ' of ' + n + ' the first time.' + (win ? ' That is a stripe for your belt!' : ' Get ' + (n - 1) + ' to win a stripe.'), null); }

/* ---- belts ---- */
function belts(){
  var d = data(), b = mine(), nx = BELTS[d.b + 1], r, g; G.mode = 'belts'; G.demo = null; panel('🥋', b[0] + ' belt', d.s + (d.s === 1 ? ' stripe' : ' stripes') + '. ' + (nx ? 'Four stripes, and then the next belt is ' + nx[0].toLowerCase() + '.' : 'You are at the top!')); box.appendChild(beltPic(b, d.s, 230));
  box.appendChild(el('div', 'font-size:15px;opacity:.85;margin:4px 0', 'Learn a new move or win the name game to earn a stripe. In real life your coach decides, and the blue belt starts at 16.')); g = row(); BELTS.forEach(function(x, i){ var t = el('div', 'width:86px;margin:4px;font-size:12px;opacity:' + (i <= d.b ? 1 : .5)); t.appendChild(beltPic(x, i === d.b ? d.s : i < d.b ? 4 : 0, 82)); t.appendChild(document.createTextNode(x[0])); g.appendChild(t); });
  r = row(); btn(r, '📋 Moves', function(){ home(); }); btn(r, '✏️ Fix my belt', function(){ which(); }, 'ghost'); btn(r, '🏷️ Name our gym', rename, 'ghost'); say('You have a ' + b[0].toLowerCase() + ' belt with ' + d.s + (d.s === 1 ? ' stripe.' : ' stripes.'));
}
function rename(){ var n = prompt('What is your gym called? (It stays on this iPad)', data().nm || ''); if(n === null) return; data().nm = n.replace(/[<>]/g, '').trim().slice(0, 18); persist(); City.changed && City.changed(); belts(); }
function which(first){ var g; G.mode = 'which'; panel('🥋', 'What belt do you have?', 'Tap the belt you wear in your real class. No belt yet? Tap white.'); g = row(); BELTS.forEach(function(x, i){ var t = el('button', 'width:104px;margin:5px;padding:6px 2px;font:700 13px Nunito,sans-serif;color:#fff;background:rgba(255,255,255,.1);border:2px solid rgba(255,255,255,.25);border-radius:12px'); t.type = 'button'; t.appendChild(beltPic(x, 0, 94)); t.appendChild(document.createTextNode(x[0])); t.onclick = function(){ Audio_.blip(700); tape(i, first); }; g.appendChild(t); }); say('What belt do you have? Tap the belt you wear in your real class.'); }
function tape(i, first){ var r; panel('🥋', BELTS[i][0] + ' belt', 'How many stripes of tape are on it?'); box.appendChild(beltPic(BELTS[i], 4, 200)); r = row(); [0, 1, 2, 3, 4].forEach(function(n){ btn(r, String(n), function(){ var d = data(); d.b = i; d.s = n; persist(); if(first) Spar.walk(true); else belts(); }, 'gold', 'font-size:24px;min-width:62px'); }); say('How many stripes of tape are on it?'); }

/* ============================ EVERY FRAME ============================ */
function pal(){ var q = null; if(Net.st === 'on') peerList().forEach(function(p){ if(!q && p.s) q = Life.look(p.s); }); return q || {kid:1, skin:'#e9c39e', hair:'#4a2f1a', style:'short', shirt:'#f2f2ee'}; }
function looks(){
  var me = Life.me(), p = pal(), k = G.m && G.m.c === 'kick', b = mine(); function L(f, gi, belt, trim, ph){ return {f:{kid:f.kid, boy:f.boy, man:f.man, skin:f.skin, hair:f.hair, style:f.style, shirt:gi, headOnly:1}, skin:f.skin, gi:gi, belt:belt, trim:trim, ph:ph, kick:k, glove:k ? '#d9302f' : '', pants:k ? '#22262e' : ''}; }
  if(G.lk) return G.lk; return [L(me, me.shirt, k ? '#22262e' : b[1], b[2] || b[1], 0), L(p, p.shirt === me.shirt ? '#f2f2ee' : p.shirt, W, W, 2)];
}
function tick(dt){
  if(!G) return; if(!dv2 || scene !== 'drive') return close(); G.t += dt; if(room()) return Spar.walkTick(dt); if(G.mode === 'match') Spar.matchTick(dt); if(!G) return; if(G.k < 1) G.k = Math.min(1, G.k + dt/.95); if(G.slam && G.k > .8){ G.slam = 0; Amb.slam(); } if(G.hit && G.k > .85){ G.bag = G.hit; G.hit = 0; Audio_.thud(); } G.bag *= Math.exp(-dt*1.5);
  if(!G.drag && G.spin !== 0) G.yaw += dt*(G.mode === 'home' || G.mode === 'prize' ? .16 : 0);
  if(G.demo && G.k >= 1){ G.loop += dt; if(G.loop > 1.1){ G.loop = 0; var m = G.demo, n = G.i + 1; if(G.m !== m) at(m, 0); else if(n < m.s.length) at(m, n); else if(G.once){ G.once = 0; G.demo = null; step(m, m.s.length - 1); } else { if(G.wait){ G.wait = 0; at(m, 0); } else G.wait = 1; } } }
}
function draw(g, t){
  if(!G) return; if(room()) return Spar.draw(g, t); var c = cur(), k = looks(), out = G.out = [], x = c.a, y = c.b, cx, cz; body(x, k[0], out, t); if(y) body(y, k[1], out, t);
  cx = y ? (x.p[0] + y.p[0])/2 : G.m && G.m.bag ? 9 : x.p[0]; cz = y ? (x.p[2] + y.p[2])/2 : x.p[2]; G.c[0] += (cx - G.c[0])*.06; G.c[1] += (cz - G.c[1])*.06;
  var top = Math.max(34, G.m && G.m.bag ? 58 : 0); out.forEach(function(o){ if(o.k === 'head') top = Math.max(top, o.p[1] + 9); }); G.top = G.top ? G.top + (top - G.top)*.06 : top;
  var S = {top:G.top, parts:out, yaw:G.yaw, pit:G.pit, c:G.c, side:G.side, frac:G.side ? .5 : Math.max(.5, 1 - (box.offsetHeight + 8)/VH), bag:G.m && G.m.bag ? 1 : 0, sw:G.bag*Math.cos(t*5)/70, blobs:[x.p, v3(x.p, x.u, TOR)].concat(y ? [y.p, v3(y.p, y.u, TOR)] : []), coach:G.lk ? null : COACH, people:G.lk ? Spar.audience() : [], t:t};
  if(!(window.Town3D && Town3D.gym && Town3D.gym(t, S))) flat(g, S);
}
/* no 3D on this iPad: the same bodies, drawn from the side */
function flat(g, S){
  var z = Math.min(VW*(S.side ? .5 : 1)/110, VH*S.frac/75), ox = VW*(S.side ? .27 : .5), oy = VH*(S.side ? .8 : S.frac*.86), cy = Math.cos(S.yaw), sy = Math.sin(S.yaw); g.fillStyle = '#e9dcc8'; g.fillRect(0, 0, VW, VH); g.fillStyle = '#4f86c6'; g.fillRect(0, oy - 8*z, VW, VH);
  function P(p){ var x = p[0] - S.c[0], q = p[2] - S.c[1]; return {x:ox + (x*cy + q*sy)*z, y:oy - p[1]*z + (q*cy - x*sy)*z*.25, d:q*cy - x*sy}; } g.lineCap = 'round';
  if(S.bag){ var b = P([26, 0, 0]); g.fillStyle = '#c22a2a'; roundRect(g, b.x - 7*z, b.y - 46*z, 14*z, 36*z, 5*z); g.fill(); }
  S.parts.map(function(o){ return {o:o, d:P(o.a || o.p).d}; }).sort(function(a, b){ return a.d - b.d; }).forEach(function(q){ var o = q.o, a = P(o.a || o.p), b; if(o.k === 'limb'){ b = P(o.b); g.strokeStyle = o.c; g.lineWidth = o.r*2*z; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); } else if(o.k === 'torso'){ b = P(v3(o.p, o.u, o.s*.9)); g.strokeStyle = o.gi; g.lineWidth = 12*z; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); g.fillStyle = o.belt; g.beginPath(); g.arc(a.x, a.y - 2*z, 3*z, 0, 7); g.fill(); }
    else if(o.k === 'head'){ g.fillStyle = o.look.hair; g.beginPath(); g.arc(a.x, a.y - z, 8*z, 0, 7); g.fill(); b = P(v3(o.p, o.f, 3)); g.fillStyle = o.look.skin; g.beginPath(); g.arc(b.x, b.y, 6*z, 0, 7); g.fill(); g.fillStyle = '#2a1f2e'; g.beginPath(); g.arc(b.x - 2*z, b.y, z*.9, 0, 7); g.arc(b.x + 2*z, b.y, z*.9, 0, 7); g.fill(); } else { g.fillStyle = o.c; g.beginPath(); g.arc(a.x, a.y, (o.r || 2.6)*z, 0, 7); g.fill(); } });
}
function down(e){ if(G && G.mode === 'walk') return Spar.down(e); if(G) G.drag = {id:e.pointerId, x:e.clientX, y:e.clientY}; }
cv.addEventListener('pointermove', function(e){ var d = G && G.drag; if(!d || d.id !== e.pointerId) return; G.yaw -= (e.clientX - d.x)*.008; G.pit = clamp(G.pit - (e.clientY - d.y)*.005, -1.35, -.08); d.x = e.clientX; d.y = e.clientY; });
['pointerup', 'pointercancel'].forEach(function(n){ addEventListener(n, function(e){ if(G && G.drag && G.drag.id === e.pointerId) G.drag = null; }); });
addEventListener('resize', function(){ if(G && box) setTimeout(function(){ if(G) G.side = VW > VH*1.4 && VH < 560; }, 300); });
function look(f, gi, belt, trim){ return {f:{kid:f.kid, boy:f.boy, man:f.man, skin:f.skin, hair:f.hair, style:f.style, beard:f.beard, shirt:gi, headOnly:1}, skin:f.skin, gi:gi, belt:belt, trim:trim || belt, ph:f.kid ? 1 : 0}; }
function room(){ return /^(walk|who|ask|asked)$/.test(G.mode); }
var kit = {G:function(){ return G; }, O:O, lie:lie, kneel:kneel, stand:stand, ride:ride, wrap:wrap, inGuard:inGuard, byId:byId, mix:mix, full:full, body:body, pose:pose, cur:cur, look:look, panel:panel, row:row, btn:btn, el:el, say:say, easy:easy, data:data, mine:mine, stripe:stripe, beltPic:beltPic, BELTS:BELTS, COACH:COACH, home:function(){ G.lk = null; home(); }};
var API = window.Gym = {kit:kit, here:function(){ return Spar.here(); }, got:function(r, d){ Spar.got(r, d); }, on:false, open:open, close:close, tick:tick, draw:draw, down:down, title:title, sign:function(){ return save && Life.saved ? (data().nm || 'GYM').toUpperCase() : 'GYM'; }, _:function(){ return {G:G, MOVES:MOVES, at:at, watch:watch, turn:turn, game:game, data:data, step:step, home:home, BELTS:BELTS, pose:pose}; }};
})();
