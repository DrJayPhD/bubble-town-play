/* ============================================================
   Bubble Town: walking around the gym, and friendly matches.

     WALK     the gym as a room: see who is there, go to them
     TECH     every position has moves for the top and the bottom.
              Each move beats one or two answers, for a real reason
     MATCH    both pick a move, and the better one for that spot
              works. Take down, pass, sweep, escape, submit, tap
     PLAN     a girl's own chain of moves, shown in every match
     TOGETHER linked iPads send only the picks: both work out the
              same match. (Net message 'mat')
   The poses and the buttons come from gym.js (Gym.kit).
   To change what beats what, edit TECH. Nothing else.
   Saved in save.town.life.gym. Plain Safari 12 JavaScript.
   ============================================================ */
(function(){
"use strict";
if(!window.Gym || window.Spar) return;
var K = Gym.kit, O = K.O, lie = K.lie, kneel = K.kneel, stand = K.stand, ride = K.ride, wrap = K.wrap, inGuard = K.inGuard, W = null, M = null, ask = null;
function mv(id, step){ return K.byId(id).s[step]; }
function A(id, step){ return mv(id, step)[3]; }
function B(id, step){ return mv(id, step)[4]; }

/* ============================ POSITIONS ============================ */
var POS = {stand:'standing up', guard:'the guard', side:'side control', mount:'the mount', back:'back control'};
var SLOT = {stand:['', 'Standing up'], guardT:['', 'In guard, on top'], guardB:['', 'In guard, on the bottom'], sideT:['', 'Side control, on top'], sideB:['', 'Side control, on the bottom'], mountT:['', 'Mount, on top'], mountB:['', 'Mount, on the bottom'], backT:['', 'Back control, behind'], backB:['', 'Back control, in front']};
/* how the two of them look while they wait: [the one on top, the other one] */
var READY = {stand:[stand(-16, 0, 1, {p:[-17, 21, 0], u:[.3, 1, 0], L:[-1, 31, -5], R:[-4, 30, 5], l:[-9, 2.3, -7], r:[-22, 2.3, 7]}), stand(16, 0, -1, {p:[17, 21, 0], u:[-.3, 1, 0], L:[1, 31, 5], R:[4, 30, -5], l:[9, 2.3, 7], r:[22, 2.3, -7]})],
  guard:[B('guard', 2), A('guard', 2)], side:[A('side', 2), B('side', 2)], mount:[A('mount', 0), B('mount', 0)], back:[A('back', 1), B('back', 1)]};

/* ============================ MOVES ============================
   s where it is used, to: [position, who is on top: 1 the one who did it, 0 the other], pts, why it earns them,
   tell what you can see before it comes, beats {move: the reason}, f the pictures: [the one who does it, the other] */
var TECH = {
 dbl:  {s:'stand', ic:'🚜', n:'Double leg', to:['guard', 1], pts:2, what:'Takedown', tell:'{n} is looking at your legs.', beats:{ogo:'Turning around for a throw leaves the legs open.'}, f:[[A('dbl', 1), B('dbl', 1)], [A('dbl', 2), B('dbl', 2)], [A('dbl', 3), B('dbl', 3)]]},
 ogo:  {s:'stand', ic:'🌀', n:'Hip throw', to:['side', 1], pts:2, what:'Throw', tell:'{n} comes close and reaches for your collar.', beats:{spr:'Someone who leans far forward is easy to load on your hip.'}, f:[[A('ogoshi', 1), B('ogoshi', 1)], [A('ogoshi', 2), B('ogoshi', 2)], [A('ogoshi', 3), B('ogoshi', 3)]]},
 spr:  {s:'stand', ic:'🛡️', n:'Sprawl', to:['back', 1], pts:4, what:'Back control', tell:'{n} is leaning forward with the feet far back.', beats:{dbl:'Your legs fly back, so there is nothing to grab. Then you go behind.'}, f:[[{p:[-10, 14, 0], u:[.92, .4, 0], f:[.4, -.92, 0], l:[-34, 2.6, -8], r:[-34, 2.6, 8], kL:[0, -1, 0], kR:[0, -1, 0], L:[16, 12, -10], R:[16, 12, 10], eL:[0, .3, -1], eR:[0, .3, 1], hu:[.8, .6, 0], hf:[.6, -.7, 0]}, {p:[24, 11, 0], u:[-.97, .05, 0], f:[-.05, -1, 0], l:[33, 2.4, 7], r:[33, 2.4, -7], kL:[-1, -1, 0], kR:[-1, -1, 0], L:[-3, 3, 8], R:[-3, 3, -8], hu:[-.9, .3, 0], hf:[-.3, -.9, 0]}]]},

 press:{s:'guardT', ic:'🐘', n:'Heavy pass', to:['side', 1], pts:3, what:'Guard pass', tell:'{n} is leaning on you.', beats:{up:'It is hard to stand up with a heavy partner on you.'}, f:[[B('guard', 3), lie(-8, 0, -1, {l:[8, 5, 15], r:[9, 3, 9], kL:[0, .6, 1], kR:[0, .6, 1]})], [{p:[2, 14, 19], u:[-.45, .3, -1], f:[-.3, -1, -.1], l:[10, 2.4, 40], r:[20, 2.4, 33], kL:[-.2, -1, -.4], kR:[.4, -1, -.4], L:[-20, 4, -7], R:[0, 4, -13], hu:[-.4, .5, -1], hf:[-.3, -.8, -.4]}, lie(-8, 0, -1, {})]]},
 tall: {s:'guardT', ic:'🗼', n:'Sit up tall', to:['side', 1], pts:3, what:'Guard pass', tell:'{n} sits up very tall.', beats:{sci:'Good base stops the scissor sweep.', tri:'With a straight back, the legs cannot close around you.'}, f:[[kneel(4, 0, -1, {p:[4, 18, 0], u:[.06, 1, 0], L:[-7, 13, 5], R:[-7, 13, -5]}), wrap(-8, 0, {})], [kneel(8, 0, -1, {p:[8, 17, 0], u:[0, 1, 0], L:[6, 14, 13], R:[6, 14, -13]}), lie(-8, 0, -1, {l:[8, 4, -15], r:[8, 4, 15], kL:[0, 1, -.6], kR:[0, 1, .6]})], [{p:[-4, 16, 21], u:[0, 1, -.2], f:[0, 0, -1], l:[2, 2.4, 32], r:[-10, 2.4, 32], kL:[.3, -1, -1], kR:[-.3, -1, -1], L:[2, 13, 10], R:[-12, 13, 10]}, lie(-8, 0, -1, {})]]},
 run:  {s:'guardT', ic:'🐂', n:'Run around', to:['side', 1], pts:3, what:'Guard pass', tell:'{n} is holding your knees and looking to the side.', beats:{bump:'While you sit up, there is room to run around your legs.'}, f:[[stand(20, 4, -1, {p:[19, 22, 4], u:[-.5, 1, 0], L:[7, 15, 6], R:[7, 15, -4]}), lie(-8, 0, -1, {l:[9, 14, -4], r:[9, 14, 5]})], [stand(4, 24, -1, {p:[5, 21, 23], u:[-.4, 1, -.45], f:[-.6, 0, -1], L:[4, 9, 4], R:[-1, 15, 8], l:[-2, 2.3, 26], r:[13, 2.3, 28]}), lie(-8, 0, -1, {l:[8, 5, -14], r:[9, 4, -7], kL:[0, 1, -1], kR:[0, 1, -1]})]]},

 sci:  {s:'guardB', ic:'✂️', n:'Scissor sweep', to:['mount', 1], pts:2, what:'Sweep', tell:'{n} holds your sleeve and turns on one side.', beats:{press:'A partner who leans forward is easy to tip over.'}, f:[[A('scis', 1), B('scis', 1)], [A('scis', 2), B('scis', 2)], [A('scis', 3), B('scis', 3)]]},
 bump: {s:'guardB', ic:'💥', n:'Hip bump', to:['mount', 1], pts:2, what:'Sweep', tell:'{n} is sitting up and coming close.', beats:{tall:'Someone who sits up tall is easy to bump over backward.'}, f:[[{p:[-6, 9, 0], u:[.3, 1, .15], f:[1, -.2, 0], l:[14, 8, -12], r:[12, 4, 13], kL:[0, .7, -1], kR:[0, .6, 1], L:[9, 24, -7], R:[-17, 2.6, 9], hu:[.3, 1, 0], hf:[1, 0, 0]}, inGuard(5, 0, {u:[.3, 1, -.15], L:[1, 22, 8], R:[1, 20, -8]})], [{p:[0, 15, 2], u:[.45, 1, -.2], f:[1, -.4, -.3], l:[10, 5, -12], r:[8, 3, 13], kL:[.4, .4, -1], kR:[.3, .2, 1], L:[17, 22, -9], R:[-8, 3, 17]}, {p:[11, 9, -3], u:[.75, .7, -.4], f:[-.6, .7, 0], l:[1, 4, 9], r:[2, 3, -12], kL:[-.5, 1, .5], kR:[-.5, 1, -.5], L:[4, 19, 8], R:[25, 3, -20]}]]},
 up:   {s:'guardB', ic:'⬆️', n:'Stand up', to:['stand', 1], pts:1, what:'Escape', tell:'{n} puts one hand on the mat behind.', beats:{run:'When your partner moves back to run around, there is space to stand up.'}, f:[[sh(A('stand', 0), -14), kneel(20, 0, -1, {})], [sh(A('stand', 2), -14), stand(19, 0, -1, {})]]},
 tri:  {s:'guardB', ic:'🔺', n:'Triangle', to:['tap', 1], pts:0, sub:1, what:'Submission', tell:'{n} is lifting both feet up high.', beats:{press:'One arm in and one arm out: your legs close like a triangle.'}, f:[[A('tri', 1), B('tri', 1)], [A('tri', 2), B('tri', 2)]]},

 step: {s:'sideT', ic:'🐴', n:'Step to mount', to:['mount', 1], pts:4, what:'Mount', tell:'{n} is lifting one knee.', beats:{knees:'While your partner turns, you step right over.'}, f:[[{p:[5, 17, 9], u:[.35, .9, -.4], f:[.8, -.4, -.5], l:[-6, 10, -3], r:[-6, 2.4, 14], kL:[.6, .8, -.6], kR:[.8, -1, .4], L:[20, 3, -12], R:[20, 3, 13]}, READY.mount[1]]]},
 kob:  {s:'sideT', ic:'🐸', n:'Knee on belly', to:['side', 1], pts:2, what:'Knee on belly', tell:'{n} pushes up on both hands.', beats:{shr:'Your knee follows the hips, so the shrimp finds no space.'}, f:[[A('kob', 1), B('kob', 1)], [A('kob', 2), B('kob', 2)]]},
 heavy:{s:'sideT', ic:'🧱', n:'Stay heavy', to:['side', 1], pts:1, what:'Good hold', tell:'{n} is hugging you and lying very low.', beats:{bri:'A low, heavy partner is hard to lift with a bridge.'}, f:[[A('side', 3), B('side', 3)]]},
 ame:  {s:'sideT', ic:'💪', n:'Americana', to:['tap', 1], pts:0, sub:1, what:'Submission', tell:'{n} is holding your wrist on the mat.', beats:{shr:'An arm that pushes far away from the body can be caught.'}, f:[[A('ame', 1), B('ame', 1)], [A('ame', 2), B('ame', 2)]]},

 shr:  {s:'sideB', ic:'🦐', n:'Shrimp to guard', to:['guard', 0], pts:1, what:'Escape', tell:'{n} is turning on one side and pushing with the feet.', beats:{step:'While your partner lifts a leg, your knee slides in.'}, f:[[A('elbow', 2), {p:[8, 16, 24], u:[0, 1, -.12], f:[0, 0, -1], l:[3, 2.4, 35], r:[14, 2.4, 35], kL:[-.3, -1, -1], kR:[.3, -1, -1], L:[2, 14, 14], R:[14, 14, 14]}]]},
 bri:  {s:'sideB', ic:'🌉', n:'Bridge and turn', to:['side', 1], pts:2, what:'Reversal', tell:'{n} pulls both heels close.', beats:{kob:'A partner on one knee is tippy, and a big bridge tips them over.'}, f:[[A('roll', 2), {p:[8, 24, 12], u:[.2, .6, -.8], f:[.2, -.8, -.6], l:[0, 6, 30], r:[16, 5, 30], kL:[-.3, -.3, -1], kR:[.3, -.3, -1], L:[-2, 12, -9], R:[20, 10, -9]}], [{p:[2, 13, 4], u:[.7, .4, -.6], f:[.3, -.8, -.5], l:[-10, 2.6, 13], r:[-13, 2.6, -1], kL:[.3, -1, 0], kR:[.3, -1, 0], L:[16, 5, -13], R:[14, 5, 4]}, {p:[8, 7, -15], u:[.9, .1, .2], f:[0, 1, .2], l:[-5, 5, -18], r:[-5, 5, -9], kL:[0, 1, 0], kR:[0, 1, 0], L:[20, 14, -14], R:[20, 13, -9]}]]},
 knees:{s:'sideB', ic:'🐢', n:'Get to your knees', to:['stand', 1], pts:1, what:'Escape', tell:'{n} slides one arm under yours.', beats:{heavy:'While your partner only holds, you get an arm under and come up.', ame:'You turn and pull your arm in, so it cannot be caught.'}, f:[[{p:[-6, 11, -8], u:[.8, .5, .3], f:[.4, -.8, .4], l:[-15, 2.6, -14], r:[-16, 2.6, -2], kL:[.6, -1, 0], kR:[.6, -1, 0], L:[10, 2.6, -8], R:[12, 14, 9]}, {p:[10, 15, 20], u:[0, .7, -.6], f:[0, -.5, -.8], l:[3, 2.4, 33], r:[16, 2.4, 33], kL:[-.3, -1, -.5], kR:[.3, -1, -.5], L:[1, 12, 5], R:[14, 12, 5]}], [kneel(-14, 0, 1, {}), kneel(14, 0, -1, {})]]},

 low:  {s:'mountT', ic:'🙌', n:'Low and wide', to:['mount', 1], pts:1, what:'Good hold', tell:'{n} is lying low with the hands out wide.', beats:{roll:'Hands out wide are like bike training wheels. You cannot be rolled.'}, f:[[A('mount', 2), B('mount', 2)]]},
 squ:  {s:'mountT', ic:'🦵', n:'Squeeze your knees', to:['mount', 1], pts:1, what:'Good hold', tell:'{n} is squeezing with both knees.', beats:{elb:'Tight knees leave no space for the elbow escape.'}, f:[[A('mount', 1), B('mount', 1)]]},
 bac:  {s:'mountT', ic:'🎒', n:'Take the back', to:['back', 1], pts:4, what:'Back control', tell:'{n} is looking behind your shoulder.', beats:{big:'When your partner bridges and turns, you slide behind.'}, f:[[ride(3, -4, 1, {}), A('elbow', 1)]]},
 arm:  {s:'mountT', ic:'💫', n:'Armbar', to:['tap', 1], pts:0, sub:1, what:'Submission', tell:'{n} is hugging one of your arms.', beats:{big:'An arm that pushes up straight can be caught.'}, f:[[A('arm', 1), B('arm', 1)], [A('arm', 2), B('arm', 2)]]},

 roll: {s:'mountB', ic:'🔄', n:'Trap and roll', to:['guard', 1], pts:2, what:'Reversal', tell:'{n} is hugging your arm and trapping your foot.', beats:{bac:'When a hand lifts to go around, you trap it and roll.'}, f:[[A('roll', 1), B('roll', 1)], [A('roll', 2), B('roll', 2)], [A('roll', 3), B('roll', 3)]]},
 elb:  {s:'mountB', ic:'🚪', n:'Elbow escape', to:['guard', 0], pts:1, what:'Escape', tell:'{n} turns on one side, elbow to knee.', beats:{low:'With the hands far out in front, there is space by the knees.', arm:'Elbows close to your sides means no arm to catch.'}, f:[[A('elbow', 1), B('elbow', 1)], [A('elbow', 2), B('elbow', 2)]]},
 big:  {s:'mountB', ic:'🌉', n:'Big bridge', to:['stand', 1], pts:1, what:'Escape', tell:'{n} puts both feet flat on the mat.', beats:{squ:'A partner who only squeezes has no hands on the mat. Up and over!'}, f:[[A('roll', 2), B('roll', 2)], [sh(A('stand', 0), -16), kneel(18, 0, -1, {})]]},

 belt: {s:'backT', ic:'🚗', n:'Seat belt hug', to:['back', 1], pts:1, what:'Good hold', tell:'{n} is hugging you tight, like a seat belt.', beats:{turn:'With a tight seat belt, nobody can turn around.'}, f:[[A('back', 1), B('back', 1)]]},
 hook: {s:'backT', ic:'🎣', n:'Hooks in', to:['back', 1], pts:1, what:'Good hold', tell:'{n} is putting both feet inside your legs.', beats:{scoot:'Your feet are like hooks, so the hips cannot slide away.'}, f:[[A('back', 2), B('back', 2)]]},
 mnt:  {s:'backT', ic:'🐴', n:'Switch to mount', to:['mount', 1], pts:4, what:'Mount', tell:'{n} is swinging one leg around.', beats:{peel:'While the hands are busy, your legs move to mount.'}, f:[[ride(-3, 9, 1, {}), {p:[4, 6, 0], u:[.7, .5, -.2], f:[-.3, .8, .4], l:[-8, 2.6, -6], r:[-8, 2.6, 5], kL:[-.2, 1, 0], kR:[-.2, 1, 0], L:[14, 16, 4], R:[15, 15, -6]}]]},
 rnc:  {s:'backT', ic:'🦁', n:'Rear choke', to:['tap', 1], pts:0, sub:1, what:'Submission', tell:'{n} is reaching one arm over your shoulder.', beats:{scoot:'With both hands down, nobody guards the neck.'}, f:[[A('rnc', 1), B('rnc', 1)], [A('rnc', 2), B('rnc', 2)]]},

 peel: {s:'backB', ic:'✋', n:'Two hands on one arm', to:['stand', 1], pts:1, what:'Escape', tell:'{n} is grabbing your arm with both hands.', beats:{belt:'Two hands are stronger than one, so the seat belt opens.', rnc:'Chin down, two hands on the arm, and your neck is safe.'}, f:[[B('rnc', 1), A('rnc', 1)], [kneel(14, 0, -1, {}), kneel(-14, 0, 1, {})]]},
 scoot:{s:'backB', ic:'⬇️', n:'Slide down', to:['guard', 0], pts:1, what:'Escape', tell:'{n} is sliding the hips down to the mat.', beats:{mnt:'While your partner’s leg moves, your hips slide out.'}, f:[[lie(4, 5, -1, {l:[17, 8, 1], r:[17, 8, 9]}), kneel(-8, -9, 1, {})]]},
 turn: {s:'backB', ic:'↩️', n:'Turn around', to:['guard', 1], pts:2, what:'Reversal', tell:'{n} is looking over one shoulder.', beats:{hook:'The arms are loose, so you can turn and face your partner.'}, f:[[kneel(8, 0, -1, {u:[-.3, 1, .3], f:[-.6, 0, 1], L:[2, 14, 9], R:[-4, 16, -5]}), A('back', 0)]]}};
function sh(p, dx){ var o = O(p); ['p', 'L', 'R', 'l', 'r'].forEach(function(k){ o[k] = [p[k][0] + dx, p[k][1], p[k][2]]; }); return o; }
var BY = {}; Object.keys(TECH).forEach(function(k){ TECH[k].id = k; (BY[TECH[k].s] = BY[TECH[k].s] || []).push(k); });
function counters(id){ var s = TECH[id].s, o = other(s); return BY[o].filter(function(k){ return TECH[k].beats[id]; }); }
function other(s){ return s === 'stand' ? s : s.slice(0, -1) + (s.slice(-1) === 'T' ? 'B' : 'T'); }
function slotOf(m, who){ return m.pos === 'stand' ? 'stand' : m.pos + (m.top === who ? 'T' : 'B'); }

/* ============================ WHO IS IN THE GYM ============================ */
var FOES = {
  mia:   {n:'Mia', x:-105, y:20, lvl:0, kind:.4, tell:1, b:0, f:{kid:1, skin:'#f7dcc6', hair:'#b5532b', style:'pony', shirt:'#ff9cc2'}, say:'Mia is new. She likes to try everything.', hi:['Hi! I am new here. Do you want to train?', 'I can almost do a cartwheel!']},
  diego: {n:'Diego', x:112, y:40, lvl:.4, tell:.9, b:2, f:{kid:1, skin:'#c68a5e', hair:'#1a1a22', style:'short', shirt:'#4a78c2'}, say:'Diego has a grey belt. Watch what he does before he moves.', hi:['Bow first, then we have fun!', 'My favorite is the scissor sweep.']},
  ruby:  {n:'Ruby', x:20, y:-118, lvl:.65, tell:.75, b:5, f:{kid:1, skin:'#8d5a3b', hair:'#2a1a12', style:'curly', shirt:'#f2f2ee'}, say:'Ruby has a yellow belt. She remembers your favorite moves, so mix them up!', hi:['If you always do the same move, I will know it.', 'Losing is how I learned.']},
  leo:   {n:'Coach Leo', x:-78, y:-92, lvl:.85, tell:.6, b:16, f:null, say:'Coach Leo has a black belt. Sometimes he pretends!', hi:['Stay calm and breathe. Then find the right move.', 'A black belt is a white belt who never quit.']}};
FOES.leo.f = K.COACH;
var PAIR = [{kid:1, skin:'#e9c39e', hair:'#1a1a22', style:'bob', shirt:'#9ad8c0'}, {kid:1, skin:'#f7dcc6', hair:'#f3d27a', style:'short', shirt:'#ffd98a'}], SHOWN = ['mount', 'side', 'guard', 'scis', 'elbow', 'roll', 'back'];
function g(){ return K.G(); }
function D(){ var d = K.data(); if(!d.plan) d.plan = {}; if(!d.won) d.won = {}; return d; }
function setPlan(s, id){ D().plan[s] = id; persist(); }
function planned(s){ var id = D().plan[s]; return TECH[id] && TECH[id].s === s ? id : FIRST[s] || BY[s][0]; }
/* the plan before a girl has picked her own */
var FIRST = {guardT:'tall', sideB:'knees', mountB:'elb', backB:'peel'};

/* ============================ WALKING ============================ */
function newWalk(){ return {x:(Net.role === 'diver2' ? 34 : Net.role === 'diver1' ? -34 : 0) + Math.random()*20 - 10, y:175, a:-Math.PI/2, ph:0, cx:0, cy:305, pals:{}, npc:Object.keys(FOES).map(function(k){ var q = FOES[k]; return {id:k, x:q.x, y:q.y, a:Math.PI/2, ph:0, w:2 + Math.random()*5}; }), i:0, m:0, k:1, t:0, sw:0}; }
function walk(first){ var G = g(); M = null; G.lk = null; G.mode = 'walk'; G.demo = null; G.m = null; if(!W) W = newWalk(); W.key = ''; W.goal = null; people(0); bar(); if(first){ var n = friends().map(function(p){ return p.name; }); K.say((n.length ? n.join(' and ') + ' is here too! ' : '') + 'Touch the floor to walk around. Go to somebody to say hi, or to have a friendly match.'); } }
function friends(){ return W ? W.people.filter(function(p){ return p.role; }) : []; }
function gone(){ W = null; if(M && M.role) tell({t:'bye', to:M.role}); M = null; ask = null; }
function people(dt){
  var L = [{x:W.x, y:W.y, a:W.a, ph:W.ph, mv:W.mv, f:Life.me(), me:1}], seen = {}; W.npc.forEach(function(p){ var q = FOES[p.id]; L.push({x:p.x, y:p.y, a:p.a, ph:p.ph, mv:p.mv, wave:p.hi > 0, f:q.f, name:q.n, foe:p.id, src:p}); });
  if(Net.st === 'on') peerList().forEach(function(p){ var q = p.s.gy, o, k = Math.min(1, dt*8); if(!q || !isFinite(q.x) || !isFinite(q.y) || !isFinite(q.a)) return; seen[p.role] = 1; o = W.pals[p.role]; if(!o){ o = W.pals[p.role] = {x:q.x, y:q.y, a:q.a, ph:0}; if(W.t > 2){ toast('🥋 ' + p.s.nm + ' came into the gym!'); Audio_.great(); } } o.mv = Math.hypot(q.x - o.x, q.y - o.y) > 1.5; o.x += (clamp(q.x, -215, 215) - o.x)*k; o.y += (clamp(q.y, -190, 200) - o.y)*k; o.a += wrapA(q.a - o.a)*k; if(o.mv) o.ph += dt; L.push({x:o.x, y:o.y, a:o.a, ph:o.ph, mv:o.mv, f:Life.look(p.s), name:p.s.nm, role:p.role, s:p.s, busy:q.m}); });
  Object.keys(W.pals).forEach(function(r){ if(!seen[r]) delete W.pals[r]; }); W.people = L;
}
function solid(o, r, x, y){ var dx = o.x - x, dy = o.y - y, d = Math.hypot(dx, dy); if(d < 1){ dx = Net.role === 'diver2' ? 1 : -1; dy = 0; d = 1; } if(d < r){ o.x = x + dx/d*r; o.y = y + dy/d*r; return true; } }
function step(o, gx, gy, sp, dt){ var dx = gx - o.x, dy = gy - o.y, d = Math.hypot(dx, dy); if(d < 5) return true; o.a += wrapA(Math.atan2(dy, dx) - o.a)*Math.min(1, dt*10); o.x += dx/d*Math.min(d, sp*dt); o.y += dy/d*Math.min(d, sp*dt); return false; }
function walkTick(dt){
  var v = stickVec(), ox = W.x, oy = W.y, n = null, nd = 56; W.t += dt; W.sw *= Math.exp(-dt*1.5); if(Math.hypot(v.x, v.y) > .2){ W.goal = null; W.to = null; step(W, W.x + v.x*50, W.y + v.y*50, 95, dt); } else if(W.goal){ if(W.to){ var q = W.people.filter(function(p){ return p.name === W.to; })[0]; if(q) W.goal = [q.x, q.y]; if(q && Math.hypot(q.x - W.x, q.y - W.y) < 42){ W.goal = null; W.a = Math.atan2(q.y - W.y, q.x - W.x); W.to = null; } } if(W.goal && step(W, W.goal[0], W.goal[1], 95, dt)) W.goal = null; }
  W.people.forEach(function(p){ if(!p.me) solid(W, 27, p.x, p.y); }); solid(W, 42, 88, -62); solid(W, 14, 180, 80); W.x = clamp(W.x, -210, 210); W.y = clamp(W.y, -182, 190); var d = Math.hypot(W.x - ox, W.y - oy); W.mv = d > 20*dt; if(W.mv) W.ph += dt; if(W.goal){ W.st = d < 15*dt ? (W.st || 0) + dt : 0; if(W.st > .8) W.goal = W.to = null; }
  life(dt); people(dt); W.people.forEach(function(p){ if(p.me) return; var e = Math.hypot(p.x - W.x, p.y - W.y); if(e < nd){ nd = e; n = p; } }); W.near = n; W.bag = !n && Math.hypot(W.x - 180, W.y - 80) < 40; bar();
}
/* the others walk about a little, and the pair on the corner of the mat keeps training */
function life(dt){
  W.npc.forEach(function(p){ var q = FOES[p.id], me = M ? 999 : Math.hypot(p.x - W.x, p.y - W.y); if(p.hi > 0) p.hi -= dt; p.mv = 0; if(M && M.foe === p.id) return; if(me < 55){ p.a += wrapA(Math.atan2(W.y - p.y, W.x - p.x) - p.a)*Math.min(1, dt*6); p.g = null; return; } if(M){ p.a += wrapA(Math.atan2(-p.y, -p.x) - p.a)*Math.min(1, dt*4); return; }
    p.w -= dt; if(p.g){ p.mv = 1; p.ph += dt*.7; if(step(p, p.g[0], p.g[1], 42, dt)){ p.g = null; p.w = 3 + Math.random()*6; } } else if(p.w < 0) p.g = [q.x + (Math.random() - .5)*70, q.y + (Math.random() - .5)*50]; });
  var m = K.byId(SHOWN[W.m]); W.k += dt/1; if(W.k > 2.2){ W.k = 0; W.pi = W.i; W.pm = W.m; W.i++; if(W.i >= m.s.length){ W.i = 0; W.m = (W.m + 1) % SHOWN.length; } }
}
function pairParts(out, t){ var a = K.byId(SHOWN[W.m]).s[W.i], b = K.byId(SHOWN[W.pm === undefined ? W.m : W.pm]).s[W.pi || 0], k = Math.min(1, W.k); k = k*k*(3 - 2*k); [0, 1].forEach(function(n){ K.body(turnPose(K.mix(b[3 + n], a[3 + n], k), .6, 88, -62), K.look(PAIR[n], '#f6f6f2', ['#ffd23f', '#9aa0a8'][n]), out, t); }); }

/* ---- the buttons at the bottom ---- */
function bar(){
  var n = W.near, key = [n ? n.name + (n.busy ? 1 : 0) : '', W.bag ? 1 : 0, VW, VH].join(), r; if(W.key === key || g().mode !== 'walk') return; W.key = key; K.panel('🥋', n ? n.name : Gym.title(), n && n.foe ? FOES[n.foe].say : ''); if(n && n.foe) box().appendChild(K.beltPic(K.BELTS[FOES[n.foe].b], 2, 96)); r = K.row();
  if(n){ if(n.busy) K.btn(r, '👀 Training now', function(){ toast(n.name + ' is busy. Wait a little'); }, 'ghost'); else K.btn(r, '🤼 Friendly match', function(){ if(n.role) invite(n); else foe(n.foe); }); K.btn(r, '👋 Say hi', function(){ hello(n); }, 'pink'); if(n.foe === 'leo') K.btn(r, '💡 Ask for a tip', function(){ tips(); }, 'gold'); }
  if(W.bag) K.btn(r, '🥊 Punch the bag', function(){ W.sw = 9; Audio_.thud(); }, 'pink');
  if(n) r = K.row(); K.btn(r, '📋 Learn moves', function(){ K.home(); }, n ? 'ghost' : ''); K.btn(r, '🗺️ My plan', plan, n ? 'ghost' : 'gold'); K.btn(r, '👀 Who is here?', who, 'ghost'); K.btn(r, '🚪 Back to town', Gym.close, 'ghost');
}
function box(){ return document.getElementById('gymBox'); }
function hello(n){ if(n.role){ netEmote('👋'); return; } var q = FOES[n.foe], t = q.hi[Math.floor(Math.random()*q.hi.length)]; n.src.hi = 2; toast(n.name + ': ' + t); K.say(t, q.n); }
function who(){
  var r, L = W.people.filter(function(p){ return !p.me; }).sort(function(a, b){ return (b.role ? 1 : 0) - (a.role ? 1 : 0); }), away = Net.st === 'on' ? peerList().filter(function(p){ return !p.s.gy; }) : []; g().mode = 'who'; K.panel('👀', 'Who is here?', 'Tap somebody, and you will walk to them.'); r = K.row();
  L.forEach(function(p){ K.btn(r, (p.role ? '👭 ' : p.foe === 'leo' ? '🥋 ' : '🙂 ') + p.name, function(){ walk(); W.to = p.name; W.goal = [p.x, p.y]; }, p.role ? 'gold' : 'ghost'); }); if(away.length){ r = K.row(); away.forEach(function(p){ r.appendChild(K.el('div', 'font-size:16px;opacity:.85;margin:4px 8px', p.s.nm + ' is not in the gym now.')); }); } K.btn(K.row(), '◀ Back', function(){ walk(); }, 'ghost'); K.say(L.map(function(p){ return p.name; }).join(', ') + '.');
}

/* ============================ COACH LEO'S TIPS ============================ */
function tips(){ g().mode = 'tips'; K.panel('💡', 'Where are you?', 'Tap a position, and I will tell you good moves for it.'); var r = K.row(); Object.keys(SLOT).forEach(function(s){ K.btn(r, SLOT[s][1], function(){ tip(s); }, 'ghost', 'font-size:16px'); }); K.btn(K.row(), '◀ Back', function(){ walk(); }, 'ghost'); K.say('Where are you? Tap a position, and I will tell you good moves for it.'); }
function lines(s){ return BY[s].map(function(id){ var q = TECH[id]; return {id:id, t:q.ic + ' ' + q.n + ' beats ' + Object.keys(q.beats).map(function(k){ return TECH[k].n; }).join(' and ') + '. ' + q.beats[Object.keys(q.beats)[0]]}; }); }
function tip(s){ g().mode = 'tips'; K.panel('💡', SLOT[s][1]); lines(s).forEach(function(q){ box().appendChild(K.el('div', 'font-size:17px;line-height:1.35;text-align:left;margin:6px auto;max-width:680px', q.t)); }); var r = K.row(); lines(s).forEach(function(q){ K.btn(r, '▶ ' + TECH[q.id].n, function(){ demo([q.id], function(){ tip(s); }); }, 'gold', 'font-size:16px'); }); K.btn(r, '🔊', function(){ K.say(lines(s).map(function(q){ return q.t; }).join(' ')); }, 'ghost'); K.btn(r, '◀ Back', tips, 'ghost'); K.say(SLOT[s][1] + '. ' + lines(s)[0].t); }

/* ============================ MY PLAN ============================ */
function chain(){ var m = {pos:'stand', top:-1}, L = [], i, s, id; for(i=0; i<5; i++){ s = slotOf(m, 0); id = planned(s); L.push({s:s, id:id}); if(TECH[id].sub || TECH[id].to[0] === m.pos && m.top === 0) break; m = {pos:TECH[id].to[0], top:TECH[id].to[0] === 'stand' ? -1 : TECH[id].to[1] ? 0 : 1}; } return L; }
function plan(){
  var r, C = chain(), G = g(); G.mode = 'plan'; function chip(r, s, id, no){ K.btn(r, (no ? no + '. ' + SLOT[s][1] : SLOT[s][1].split(',')[0]) + ': ' + TECH[id].ic + ' ' + TECH[id].n, function(){ pick(s); }, no ? 'gold' : 'ghost', 'font-size:16px'); }
  K.panel('🗺️', 'My plan', 'These moves follow each other. Tap one to change it.'); r = K.row(); C.forEach(function(q, i){ chip(r, q.s, q.id, i + 1); }); box().appendChild(K.el('div', 'font:700 16px Nunito,sans-serif;margin:8px 0 0', 'And if I am on the bottom, or in front:')); r = K.row(); ['guardB', 'sideB', 'mountB', 'backB'].forEach(function(s){ if(!C.some(function(q){ return q.s === s; })) chip(r, s, planned(s)); });
  r = K.row(); K.btn(r, '▶ Watch my plan', function(){ demo(C.map(function(q){ return q.id; }), plan); }, 'pink'); K.btn(r, '🔊', talk, 'ghost'); K.btn(r, '✅ Done', function(){ walk(); }); function talk(){ K.say('My plan. ' + C.map(function(q, i){ return (i ? 'then ' : 'First ') + TECH[q.id].n; }).join(', ') + '.'); } talk();
}
function pick(s){ g().mode = 'plan'; K.panel('🗺️', SLOT[s][1], 'Which move do you want to do here?'); var r = K.row(); BY[s].forEach(function(id){ K.btn(r, (planned(s) === id ? '⭐ ' : '') + TECH[id].ic + ' ' + TECH[id].n, function(){ setPlan(s, id); plan(); }, planned(s) === id ? 'gold' : 'ghost', 'font-size:19px;padding:11px 16px'); }); K.btn(K.row(), '◀ Back', plan, 'ghost'); K.say(SLOT[s][1] + '. ' + BY[s].map(function(id){ return TECH[id].n; }).join(', or ') + '?'); }
/* show moves one after another, with nobody against you */
function demo(ids, back){ var G = g(), s = TECH[ids[0]].s, pos = s === 'stand' ? s : s.slice(0, -1); G.mode = 'match'; G.demo = null; G.m = null; M = {demo:1, pos:pos, top:s.slice(-1) === 'B' ? 1 : 0, look:[K.look(Life.me(), Life.me().shirt, K.mine()[1], K.mine()[2]), K.look(FOES.mia.f, '#f6f6f2', '#f6f6f2')], q:[], wait:0}; G.lk = M.look; hold(true);
  K.panel('▶', TECH[ids[0]].n); K.btn(K.row(), '⏹ Stop', end_, 'ghost'); var i = 0; function end_(){ M = null; G.lk = null; back(); } function go(){ if(i >= ids.length) return end_(); var m = TECH[ids[i++]]; box().firstChild.textContent = m.ic + ' ' + m.n; K.say(m.n); play(m, 0, go); } play(null, 0, go); }

/* ============================ MOVING FROM ONE PICTURE TO THE NEXT ============================ */
var PTS = {p:1, L:1, R:1, l:1, r:1}, ALL = ['p', 'u', 'f', 'L', 'R', 'l', 'r', 'eL', 'eR', 'kL', 'kR', 'hu', 'hf'];
function turnPose(p, a, dx, dz){ p = K.full(p); var c = Math.cos(a), s = Math.sin(a), o = {full:1}; ALL.forEach(function(k){ var v = p[k], q = PTS[k]; o[k] = [v[0]*c - v[2]*s + (q ? dx : 0), v[1], v[0]*s + v[2]*c + (q ? dz : 0)]; }); return o; }
function mid(P){ return [(P[0].p[0] + P[1].p[0])/2, (P[0].p[2] + P[1].p[2])/2]; }
/* turn a whole move so that it starts close to where the two of them are now */
function fit(frames, now){ var best = null, bd = 1e12, i, f0 = frames[0], q = mid(now); for(i=0; i<16; i++){ var a = i*Math.PI/8, c = mid([turnPose(f0[0], a, 0, 0), turnPose(f0[1], a, 0, 0)]), dx = q[0]*.7 - c[0], dz = q[1]*.7 - c[1], d = 0, n, k; for(n=0; n<2; n++){ var x = turnPose(f0[n], a, dx, dz); k = now[n]; for(var j=0; j<3; j++) d += Math.pow(x.p[j] - k.p[j], 2) + Math.pow(x.p[j] + x.u[j]*19 - k.p[j] - k.u[j]*19, 2)*1.5; } if(d < bd){ bd = d; best = [a, dx, dz]; } } return frames.map(function(f){ return [turnPose(f[0], best[0], best[1], best[2]), turnPose(f[1], best[0], best[1], best[2])]; }); }
function nowPose(){ var c = K.cur(); return [K.full(c.a), K.full(c.b)]; }
function ready(){ var r = READY[M.pos === 'tap' ? 'side' : M.pos], t = M.top === 1; return t ? [r[1], r[0]] : [r[0], r[1]]; }
function hold(now){ var r = ready(); if(now) K.pose(turnPose(r[0], 0, 0, 0), turnPose(r[1], 0, 0, 0), true); else { r = fit([r], nowPose())[0]; K.pose(r[0], r[1]); } }
/* play the pictures of move m, done by who, then settle in the new position */
function play(m, who, done){ var F = m ? m.f.map(function(f){ return who ? [f[1], f[0]] : f; }) : []; if(F.length) F = fit(F, nowPose()); if(m){ M.pos = m.to[0]; M.top = m.to[0] === 'stand' ? -1 : m.to[1] ? who : 1 - who; } if(!m || !m.sub) F.push(null); M.q = F; M.done = done; M.wait = 0; }
function matchTick(dt){ var G = g(); if(W){ W.t += dt; life(dt); people(dt); } if(!M) return; if(M.role && !linked(M.role)){ var n = M.name; M = null; toast(n + ' left the match'); return walk(); }
  if(G.k < 1 || !M.q) return; M.wait -= dt; if(M.wait > 0) return; if(M.q.length){ var f = M.q.shift(); if(f) K.pose(f[0], f[1]); else hold(); M.wait = .25; } else { M.q = null; var d = M.done; M.done = null; if(d) d(); } }

/* ============================ A MATCH ============================ */
var ROUNDS = 8;
function start(o){ var G = g(), me = Life.me(), b = K.mine(), a = K.look(me, me.shirt, b[1], b[2]); M = {me:o.me, foe:o.foe, role:o.role, name:o.name, pos:'stand', top:-1, sc:[0, 0], n:0, run:[0, 0], used:{}, picks:{}, id:o.id || ''}; M.look = o.me ? [o.look, a] : [a, o.look]; G.mode = 'match'; G.demo = null; G.m = null; G.lk = M.look; G.yaw = .35; G.pit = -.3; G.top = 0; hold(true); if(!D().bow){ D().bow = 1; persist(); K.say('Bow to your partner first. Pick the best move for the spot you are in. If you are caught, tap, and your partner lets go right away.'); turn(true); } else turn(); }
function foe(id){ var q = FOES[id]; start({me:0, foe:id, name:q.n, look:K.look(q.f, id === 'leo' ? '#f6f6f2' : q.f.shirt, K.BELTS[q.b][1], K.BELTS[q.b][2])}); }
function names(i){ return i === M.me ? 'You' : M.name; }
function score(){ return 'You ' + M.sc[M.me] + ' : ' + M.sc[1 - M.me] + ' ' + M.name; }
/* the other child decides first, so what you see before the move is true (most of the time) */
function think(){ var q = FOES[M.foe], s = slotOf(M, 1), u = M.used[slotOf(M, 0)] || {}, fav = null, L = BY[s], id = null, c; Object.keys(u).forEach(function(k){ if(!fav || u[k] > u[fav]) fav = k; }); if(!fav && (q.lvl > .5 || q.kind)) fav = planned(slotOf(M, 0)); if(fav && Math.random() < q.lvl*.75){ c = counters(fav); id = c.length ? any(c) : null; } if(!id && fav && q.kind && Math.random() < q.kind) id = Object.keys(TECH[fav].beats)[0]; if(!id) id = any((q.kind || K.easy()) && q.lvl < .8 ? L.filter(function(k){ return !TECH[k].sub; }) : L); M.next = id; M.show = Math.random() < q.tell || K.easy() ? id : any(L); }
function any(L){ return L[Math.floor(Math.random()*L.length)]; }
function where(){ return M.pos === 'stand' ? 'You are both standing up.' : M.pos === 'guard' ? (M.top === M.me ? 'You are on top, in the guard.' : 'You are on the bottom, and you have the guard.') : M.pos === 'back' ? (M.top === M.me ? 'You are behind, with back control.' : M.name + ' is behind you.') : M.top === M.me ? 'You are on top, in ' + POS[M.pos] + '.' : M.name + ' is on top, in ' + POS[M.pos] + '.'; }
function turn(quiet){
  if(!M) return; if(M.n >= ROUNDS) return finish(); var s = slotOf(M, M.me), r, see = '', good = null, ans; M.n++; M.busy = 0; if(M.foe){ think(); see = TECH[M.show].tell.replace('{n}', M.name); good = counters(M.show); }
  K.panel('🤼', score(), 'Round ' + M.n + ' of ' + ROUNDS + '. ' + where()); if(see) box().appendChild(K.el('div', 'font:700 19px Nunito,sans-serif;color:#ffd479;margin:2px 0 4px', '👀 ' + see)); r = K.row(); ans = K.easy() && good ? good : [];
  BY[s].forEach(function(id){ var m = TECH[id]; K.btn(r, (planned(s) === id ? '⭐ ' : '') + m.ic + ' ' + m.n + (ans.indexOf(id) >= 0 ? ' 💡' : ''), function(){ choose(id); }, ans.indexOf(id) >= 0 || !ans.length ? 'gold' : 'ghost', 'font-size:19px;padding:11px 15px'); });
  r = K.row(); K.btn(r, '💡 Coach Leo', function(){ help(s, good); }, 'pink'); K.btn(r, '🔊', talk, 'ghost'); K.btn(r, '✋ Tap to stop', function(){ if(M.role) tell({t:'bye', to:M.role}); M = null; g().lk = null; toast('🙇 Good match!'); walk(); }, 'ghost');
  function talk(){ K.say(where() + ' ' + see + ' ' + BY[s].map(function(id){ return TECH[id].n; }).join(', or ') + '?'); } if(!quiet) talk();
}
/* what is the right move here? */
function help(s, good){ var t; if(good && good.length){ var m = TECH[good[0]]; t = M.name + ' may try the ' + TECH[M.show].n + '. ' + m.n + ' beats it. ' + m.beats[M.show]; } else if(good) t = 'Nothing stops the ' + TECH[M.show].n + ' right away here. Pick your favorite and stay calm.'; else t = lines(s).map(function(q){ return q.t; }).join(' '); var e = document.getElementById('leoTip'); if(!e){ e = K.el('div', 'font-size:17px;line-height:1.35;margin:6px 0;padding:8px 12px;border-radius:12px;background:rgba(255,255,255,.12)'); e.id = 'leoTip'; box().appendChild(e); } e.textContent = '💡 ' + t; box().scrollTop = 999; K.say(t); }
function choose(id){ if(!M || M.busy) return; var s = slotOf(M, M.me), u = M.used[s] = M.used[s] || {}; if(TECH[id].s !== s) return; u[id] = (u[id] || 0) + 1; M.busy = 1; put(M.me, M.n, id); if(M.role) tell({t:'pick', to:M.role, id:M.id, n:M.n, m:id}); else put(1 - M.me, M.n, M.next); if(M && !both()) waiting(); }
function put(w, n, id){ M.picks[n] = M.picks[n] || []; M.picks[n][w] = id; if(M.busy === 1 && both()) result(); }
function both(){ var p = M.picks[M.n]; return p && p[0] && p[1]; }
function waiting(){ K.panel('🤼', score(), 'You picked. Now ' + M.name + ' is thinking…'); K.btn(K.row(), '✋ Tap to stop', function(){ tell({t:'bye', to:M.role}); M = null; g().lk = null; walk(); }, 'ghost'); }
/* the whole rule of the game: does one of the two moves beat the other? */
function judge(a, b){ return TECH[a].beats[b] ? 0 : TECH[b].beats[a] ? 1 : -1; }
function result(){
  M.busy = 2; var p = M.picks[M.n], w = judge(p[0], p[1]), m, t, head, x; if(w < 0){ M.run = [0, 0]; head = 'Nobody moved!'; t = p[0] === p[1] ? 'You both tried the ' + TECH[p[0]].n + '.' : TECH[p[M.me]].n + ' and ' + TECH[p[1 - M.me]].n + ' stop each other.'; show(head, t, null); return play(null, 0, after); }
  m = TECH[p[w]]; x = TECH[p[1 - w]]; M.sc[w] += m.pts; M.run[w]++; M.run[1 - w] = 0; head = (w === M.me ? '✅ Your ' : M.name + '’s ') + m.n + ' works!'; t = m.n + ' beats ' + x.n + '. ' + m.beats[x.id] + (m.pts ? ' ' + m.what + ': ' + m.pts + (m.pts === 1 ? ' point.' : ' points.') : ''); if(M.run[w] === 3 && !m.sub){ M.sc[w] += 2; M.run[w] = 0; t += ' Three good moves in a row: 2 more!'; } if(w === M.me) Audio_.great(); else Audio_.thud(); show(head, t); play(m, w, m.sub ? function(){ caught(w, m); } : after);
}
function show(head, t){ K.panel('🤼', score(), ''); box().appendChild(K.el('div', 'font:700 21px Comfortaa,sans-serif;color:#ffd479', head)); box().appendChild(K.el('div', 'font-size:18px;line-height:1.35;margin:4px 0', t)); K.say(head.replace('✅ ', '') + ' ' + t); }
function after(){ if(!M) return; K.btn(K.row(), M.n >= ROUNDS ? 'See the score ▶' : 'Next ▶', function(){ turn(); }); }
/* caught! Tapping is the smart thing to do, and the other one lets go right away */
function caught(w, m){ if(!M) return; var me = w !== M.me, r; M.won = w; K.panel(m.ic, m.n + '!', me ? 'You are caught. That is okay! Tap, and ' + M.name + ' lets go right away.' : M.name + ' is caught and taps. Let go right away!'); r = K.row(); K.btn(r, me ? '✋ Tap, tap, tap!' : '👐 Let go!', function(){ var i; for(i=0; i<3; i++) setTimeout(function(){ Audio_.thud(); }, i*170); M.pos = 'side'; M.top = w; hold(); var mm = M; setTimeout(function(){ if(M === mm) finish(m); }, 1100); }, 'gold', 'font-size:26px;padding:14px 26px'); K.say(me ? m.n + '! You are caught. Tap, tap, tap!' : m.n + '! ' + M.name + ' taps. Let go right away!'); }
function finish(m){
  var me = M.me, a = M.sc[me], b = M.sc[1 - me], win = m ? M.won === me : a > b, tie = !m && a === b, d = D(), r, t, k = M.foe || 'sis', first = win && M.foe && !d.won[k], up = false, again = {foe:M.foe, role:M.role, name:M.name}; g().mode = 'prize2'; M.pos = 'stand'; M.top = -1; hold(); M.q = null; if(win) d.won[k] = (d.won[k] || 0) + 1; save.pearls += win ? 3 : 2; updateHud(); if(first) up = K.stripe(); persist();
  t = m ? (win ? 'You won with a submission, and you let go right away. ' : 'You tapped at the right time. Tapping keeps you safe, and every champion taps. ') : 'The score is ' + a + ' to ' + b + '. '; t += win ? (up ? 'And you earned a new belt: ' + K.mine()[0].toLowerCase() + '! ' : first ? 'Your first win against ' + M.name + ' is a stripe for your belt! ' : '') : tie ? '' : 'You win or you learn! '; t += 'Now bow and say thank you.'; Life.remember('match_' + k, '🤼', 'I had a friendly match with ' + M.name); Audio_.great();
  K.panel(win ? '🏆' : '🤝', win ? 'You won!' : tie ? 'A tie!' : M.name + ' won this one', t); r = K.row(); K.btn(r, '🔁 Again', function(){ if(again.role){ walk(); invite({role:again.role, name:again.name}); } else foe(again.foe); }); K.btn(r, '🗺️ Change my plan', function(){ M = null; g().lk = null; plan(); }, 'gold'); K.btn(r, '🚶 Walk around', function(){ walk(); }, 'ghost'); K.say((win ? 'You won! ' : tie ? 'A tie! ' : 'Good match! ') + t); if(M) M.role = M.demo = null;
}

/* ============================ WITH A SISTER ON ANOTHER IPAD ============================ */
function tell(o){ o.k = 'mat'; netBroadcast(o); }
function linked(role){ var p = Net.peers[role]; return !!(p && p.conn && p.conn.open && p.s && p.s.gy); }
function myLook(){ return K.mine(); }
function peerLook(role){ var p = Net.peers[role], f = Life.look(p.s), b = K.BELTS[p.s.gy && p.s.gy.b] || K.BELTS[0], me = Life.me(); return K.look(f, f.shirt === me.shirt ? '#f2f2ee' : f.shirt, b[1], b[2]); }
function invite(p){ if(!linked(p.role)){ toast(p.name + ' is not in the gym now'); return walk(); } ask = {role:p.role, id:String(Math.floor(Math.random()*1e9)), t:Date.now()}; tell({t:'ask', to:p.role, id:ask.id}); g().mode = 'ask'; K.panel('🤼', 'You asked ' + p.name, 'Waiting for an answer…'); K.btn(K.row(), '✖ Never mind', function(){ tell({t:'bye', to:p.role}); ask = null; walk(); }, 'ghost'); K.say('I asked ' + p.name + '. Let us wait.'); }
function got(role, d){
  if(!d || d.to !== Net.role || !g()) { if(d && d.t === 'ask' && d.to === Net.role) tell({t:'no', to:role}); return; } var p = Net.peers[role], n = p && p.s ? p.s.nm : 'Your friend', id = typeof d.id === 'string' ? d.id.slice(0, 12) : '';
  if(d.t === 'ask'){ if(M && !M.demo && g().mode === 'match') return tell({t:'no', to:role}); if(ask && ask.role === role && ask.id < id) return; var r; M = null; g().lk = null; ask = null; g().mode = 'asked'; if(!W){ W = newWalk(); people(0); } g().demo = null; K.panel('🤼', n + ' wants a friendly match!', 'Do you want to?'); r = K.row(); K.btn(r, '👍 Yes!', function(){ if(!linked(role)){ toast(n + ' left the gym'); return walk(); } tell({t:'yes', to:role, id:id}); start({me:1, role:role, name:n, look:peerLook(role), id:id}); }); K.btn(r, 'Not now', function(){ tell({t:'no', to:role}); walk(); }, 'ghost'); K.say(n + ' wants a friendly match! Do you want to?'); }
  else if(d.t === 'yes'){ if(ask && ask.role === role && ask.id === id){ ask = null; start({me:0, role:role, name:n, look:peerLook(role), id:id}); } }
  else if(d.t === 'no'){ if(ask && ask.role === role){ ask = null; toast(n + ' cannot play right now'); walk(); } }
  else if(d.t === 'pick'){ if(M && M.role === role && M.id === id && (d.n === M.n || d.n === M.n + 1) && Object.prototype.hasOwnProperty.call(TECH, d.m) && (d.n !== M.n || TECH[d.m].s === slotOf(M, 1 - M.me))) put(1 - M.me, d.n, d.m); }
  else if(d.t === 'bye'){ if(M && M.role === role && g().mode === 'match'){ M = null; g().lk = null; toast('🙇 ' + n + ' stopped. Good match!'); walk(); } else if(g().mode === 'asked') walk(); }
}
function here(){ var G = g(); if(!G) return 0; var x = W || {x:0, y:150, a:-1.57}, m = G.mode === 'match' && M; return {x:Math.round(m ? (M.me ? 16 : -16) : x.x), y:Math.round(m ? 0 : x.y), a:+(m ? (M.me ? 3.14 : 0) : x.a).toFixed(2), m:m ? 1 : 0, b:Math.max(0, K.data().b)}; }

/* ============================ THE PICTURE ============================ */
function audience(){ return W ? W.people.filter(function(p){ return !p.me && !(M && (M.foe && p.foe === M.foe || M.role && p.role === M.role)); }).map(function(p){ return Math.hypot(p.x, p.y) < 62 ? O(p, {x:p.x/(Math.hypot(p.x, p.y) || 1)*95, y:p.y/(Math.hypot(p.x, p.y) || 1)*95}) : p; }) : []; }
function draw(c, t){
  var parts = [], off = (box().offsetHeight + 8)/VH, G = g(), tall = VH > VW, dist = tall ? 165 : 130, S, ok, side = G.side; pairParts(parts, t); W.cx += (W.x*.86 - W.cx)*.08; W.cy += (W.y + dist - W.cy)*.08;
  var hh = tall ? 96 : 82, back = W.cy - W.y; S = {cam:{x:clamp(W.cx, -200, 200), y:W.cy, h:hh, a:-Math.PI/2, p:-Math.atan2(hh - 20, back + 50), tan:.55}, people:W.people, parts:parts, sw:W.sw*Math.cos(t*5)/70, lift:side ? 0 : off*.7, slide:side ? -.4 : 0, goal:W.goal}; ok = window.Town3D && Town3D.hall && Town3D.hall(t, S); W.flat = !ok; if(!ok) flat(c, t);
  W.people.forEach(function(p){ if(p.me) return; var q = spot(p, p.f.kid ? 44 : 54); if(!q) return; if(p.s) drawFriendTag(c, q.x, q.y, p.s); else { c.font = '700 15px Nunito, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; var w = c.measureText(p.name).width + 16; c.fillStyle = p === W.near ? '#ffd23f' : 'rgba(3,24,43,.7)'; roundRect(c, q.x - w/2, q.y - 12, w, 22, 11); c.fill(); c.fillStyle = p === W.near ? '#123a5a' : '#ffffff'; c.fillText(p.name, q.x, q.y + 4); } });
}
function flatZ(){ return Math.min(VW/450, VH*.62/420); }
function spot(p, h){ var z = flatZ(); return W.flat ? {x:VW/2 + p.x*z, y:VH*.34 + p.y*z - h*z} : Town3D.airProj(p.x, p.y, h); }
function flat(c, t){ var z = flatZ(), X = function(x){ return VW/2 + x*z; }, Y = function(y){ return VH*.34 + y*z; }; c.fillStyle = '#c9a06a'; c.fillRect(0, 0, VW, VH); c.fillStyle = '#e9b93f'; c.fillRect(X(-150), Y(-150), 300*z, 300*z); c.fillStyle = '#5b93d2'; c.fillRect(X(-134), Y(-134), 268*z, 268*z); c.fillStyle = '#c22a2a'; c.beginPath(); c.arc(X(180), Y(80), 10*z, 0, 7); c.fill(); W.people.slice().sort(function(a, b){ return a.y - b.y; }).forEach(function(p){ Life.person(c, X(p.x), Y(p.y), z*1.3, p.f, {ph:p.ph, mv:p.mv, dir:Math.cos(p.a) < 0 ? -1 : 1}); }); }
function floor(x, y){ if(W.flat){ var z = flatZ(); return [(x - VW/2)/z, (y - VH*.34)/z]; } return Town3D.hallAt(x, y); }
function down(e){ var b = null, bd = 48, p; W.people.forEach(function(q){ if(q.me) return; [10, 34].forEach(function(h){ var s = spot(q, h), d = s ? Math.hypot(s.x - e.clientX, s.y - e.clientY) : 999; if(d < bd){ bd = d; b = q; } }); }); if(b){ W.to = b.name; W.goal = [b.x, b.y]; Audio_.pop(.05); return; } p = floor(e.clientX, e.clientY); if(p){ W.to = null; W.goal = [clamp(p[0], -210, 210), clamp(p[1], -182, 190)]; W.st = 0; W.finger = e.pointerId; } }
cv.addEventListener('pointermove', function(e){ if(W && g() && g().mode === 'walk' && W.finger === e.pointerId){ var p = floor(e.clientX, e.clientY); if(p) W.goal = [clamp(p[0], -210, 210), clamp(p[1], -182, 190)]; } }); ['pointerup', 'pointercancel'].forEach(function(n){ addEventListener(n, function(e){ if(W && W.finger === e.pointerId) W.finger = null; }); });
window.Spar = {walk:walk, gone:gone, walkTick:walkTick, matchTick:matchTick, draw:draw, down:down, got:got, here:here, audience:audience, _:function(){ return {W:W, M:M, TECH:TECH, BY:BY, FOES:FOES, SLOT:SLOT, foe:foe, turn:turn, choose:choose, judge:judge, plan:plan, tips:tips, tip:tip, who:who, demo:demo, counters:counters, chain:chain, fit:fit, turnPose:turnPose, READY:READY, slotOf:slotOf, invite:invite}; }};
})();
