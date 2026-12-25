/* =====================================================================
   VOICES  everybody in town talks in their own voice
   The iPad has several voices built in. Each person gets one that fits
   (a man's voice for Coach Leo, a bright one for Sunny), with their own
   pitch and speed, and keeps it. If a voice is missing on an older iPad,
   the next best one of the same kind is used.
   Sentences are spoken one at a time with a little lift for a question
   or a cheer, which sounds less like a machine, and Russian words are
   read by the Russian voice.
   Plain ES5: this also runs on iPadOS 12.
   ===================================================================== */
(function(){
'use strict';
var WOMEN = ['samantha', 'ava', 'allison', 'zoe', 'susan', 'nicky', 'joelle', 'noelle', 'karen', 'moira', 'tessa', 'martha', 'catherine', 'serena', 'kate', 'stephanie', 'fiona', 'matilda', 'veena', 'tara', 'isha', 'jenny', 'aria', 'zira', 'hazel', 'uk english female', 'google us english', 'kathy', 'flo', 'sandy', 'shelley', 'grandma', 'victoria', 'vicki'],
    MEN = ['aaron', 'evan', 'nathan', 'tom', 'alex', 'daniel', 'arthur', 'oliver', 'gordon', 'lee', 'jamie', 'rishi', 'aman', 'guy', 'david', 'mark', 'uk english male', 'reed', 'rocko', 'eddy', 'grandpa', 'ralph', 'fred'],
    // these came with every device since the nineties, or sound like a machine on purpose: only if there is nothing else
    TINNY = /\b(flo|sandy|shelley|grandma|grandpa|reed|rocko|eddy|ralph|fred|kathy|victoria|vicki)\b/i,
    TOYS = /\b(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|junior|organ|superstar|trinoids|whisper|wobble|zarvox|deranged|hysterical|princess|bruce|agnes|pipe)\b/i;
/* g: woman or man   v: voices to try first   p: pitch   r: speed */
var CAST = {
  teller:          {g:'w', v:['samantha', 'ava', 'allison'], p:1, r:.95},
  'Coach Leo':     {g:'m', v:['evan', 'aaron', 'daniel'], p:.88, r:.97},
  'Mrs. Holly':    {g:'w', v:['moira', 'karen', 'ava'], p:1.02, r:.92},
  'Navi':          {g:'w', v:['samantha', 'ava', 'karen'], p:1.02, r:1.02},
  'Miss Dash':     {g:'w', v:['karen', 'tessa', 'ava'], p:1.08, r:1.06},
  'Sunny':         {g:'w', v:['nicky', 'zoe', 'samantha'], p:1.28, r:1.03},
  'Captain Amy':   {g:'w', v:['allison', 'karen'], p:1.02, r:.98},
  'Mrs. Rosa':     {g:'w', v:['moira'], p:.86, r:.84},
  'Grandpa Ivan':  {g:'m', v:['nathan', 'daniel'], p:.7, r:.84},
  'Mo the mail carrier':{g:'m', v:['tom', 'gordon', 'daniel'], p:1.14, r:1.05},
  'Ms. Lily':      {g:'w', v:['ava', 'tessa'], p:1, r:.9},
  'Pastor James':  {g:'m', v:['arthur', 'daniel'], p:.8, r:.86},
  'Nora':          {g:'w', v:['tessa', 'ava'], p:1.05, r:.98},
  'Mr. Bell':      {g:'m', v:['daniel', 'arthur'], p:.86, r:.9},
  'Aunt June':     {g:'w', v:['moira', 'karen'], p:.94, r:.9},
  'Captain Lou':   {g:'m', v:['gordon', 'aaron'], p:.76, r:.94},
  'Mei':           {g:'w', v:['zoe', 'nicky'], p:1.14, r:1},
  'Sam':           {g:'m', v:['tom', 'evan'], p:1.16, r:1.03},
  'Mrs. Maple':    {g:'w', v:['karen', 'catherine'], p:.86, r:.92},
  'Dr. Ruth':      {g:'w', v:['serena', 'samantha'], p:.98, r:.98},
  'Chief Marco':   {g:'m', v:['daniel', 'alex'], p:.86, r:1.04},
  'Mr. Finn':      {g:'m', v:['arthur', 'daniel'], p:1.04, r:.92},
  'Ranger Kofi':   {g:'m', v:['rishi', 'alex'], p:.95, r:1.0},
  'Baker Elsa':    {g:'w', v:['karen', 'samantha'], p:1.1, r:1.0},
  'Coach Marina':  {g:'w', v:['tessa', 'karen'], p:1.05, r:1.05},
  'Coach Diego':   {g:'m', v:['alex', 'daniel'], p:1.05, r:1.06},
  'Mrs. Vera':     {g:'w', v:['moira', 'serena'], p:.95, r:.92},
  'Mr. Moss':      {g:'m', v:['daniel', 'rishi'], p:.8, r:.9},
  'Miss Coco':     {g:'w', v:['nicky', 'karen'], p:1.12, r:1.0},
  'Dr. Penny':     {g:'w', v:['tessa', 'martha'], p:1.18, r:.98},
  'Mr. Omar':      {g:'m', v:['rishi', 'daniel'], p:.95, r:.95},
  'Mr. Gus':       {g:'m', v:['gordon', 'lee', 'daniel'], p:.75, r:1},
  'Mr. Finn':      {g:'m', v:['oliver', 'daniel'], p:1.03, r:.92},
  'Ms. Nadia':     {g:'w', v:['serena', 'moira'], p:1.08, r:.98},
  'Vinnie':        {g:'m', v:['aaron', 'rishi', 'daniel'], p:1.08, r:1},
  'Officer Grace':{g:'w', v:['ava', 'samantha'], p:.9, r:.95},
  'Captain Zuri': {g:'w', v:['zoe', 'karen'], p:1.05, r:1},
  'Mr. Whistler': {g:'m', v:['arthur', 'gordon', 'daniel'], p:.84, r:.93},
  'Beep':         {g:'m', v:['daniel', 'aaron'], p:1.7, r:1.08},
  'A net maker':  {g:'w', v:['moira', 'karen'], p:.9, r:.88},
  'A fisher':     {g:'m', v:['aaron', 'daniel'], p:.9, r:.92},
  'A young paddler':{g:'m', v:['tom', 'evan'], p:1.24, r:1},
  'A net puller': {g:'w', v:['nicky', 'zoe'], p:1.22, r:1},
  'A wood carver':{g:'m', v:['arthur', 'daniel'], p:.8, r:.9},
  'The Comet':    {g:'w', v:['samantha', 'karen'], p:1.1, r:1.05},
  'A canoe guide':{g:'m', v:['evan', 'gordon'], p:1.02, r:.94},
  'Skipper Bo':   {g:'m', v:['gordon', 'aaron', 'daniel'], p:.9, r:1},
  'Farmer Kai':   {g:'m', v:['evan', 'tom', 'daniel'], p:1.06, r:.95},
  'Ranger Tully': {g:'w', v:['karen', 'zoe'], p:1.12, r:1},
  'Mayor Opal':   {g:'w', v:['serena', 'martha', 'moira'], p:.92, r:.92},
  'Miss Pearl':   {g:'w', v:['moira', 'catherine'], p:1.04, r:.88},
  'Chef Tito':    {g:'m', v:['alex', 'rishi', 'daniel'], p:1.02, r:1.02},
  'Dr. Ada':      {g:'w', v:['tessa', 'serena'], p:1, r:.97},
  'Blinky':       {g:'w', v:['samantha', 'nicky'], p:1.8, r:1.05},
  'Coralie':      {g:'w', v:['samantha', 'nicky'], p:1.5, r:1},
  'Reed':         {g:'m', v:['tom', 'evan'], p:1.35, r:1},
  'Mr. Gill':     {g:'m', v:['arthur', 'daniel'], p:.95, r:.95},
  'Mrs. Shell':   {g:'w', v:['karen', 'martha'], p:1, r:.95},
  'Grandma Wave': {g:'w', v:['moira'], p:.88, r:.84},
  'Little Finn':  {g:'m', v:['tom', 'daniel'], p:1.45, r:1.02},
  'Grandpa Tide': {g:'m', v:['nathan', 'daniel'], p:.72, r:.86},
  'Miss Sandy':   {g:'w', v:['nicky', 'zoe'], p:1.15, r:1},
  'The phone':    {g:'m', v:['oliver', 'daniel'], p:1.1, r:1},
  'Santa':         {g:'m', v:['daniel'], p:.55, r:.8},
  'Mia':           {g:'w', v:['samantha'], p:1.5, r:1.05},
  'Diego':         {g:'m', v:['daniel'], p:1.5, r:1.02},
  'Ruby':          {g:'w', v:['karen'], p:1.42, r:.98},
  // the twins take turns, one sentence each
  'The Kim twins': {g:'w', v:['samantha'], p:1.42, r:1.08, two:{g:'w', v:['moira', 'karen'], p:1.55, r:1.06}}
};
var HE = ['Theo', 'Ben', 'Omar', 'Jack', 'Sasha', 'Leo', 'Diego', 'Sam', 'Noah', 'Max', 'Peter', 'Misha', 'Hugo', 'Felix', 'Joel', 'Will'];
/* somebody walking by: the name decides, so the same person always sounds the same */
function passer(o){
  var n = String(o.name || ''), h = 0, i, he = HE.indexOf(n) >= 0 || !!o.beard || !!o.mustache; for(i=0; i<n.length; i++) h = (h*31 + n.charCodeAt(i)) % 9973;
  var L = he ? ['daniel', 'aaron', 'rishi', 'gordon', 'arthur'] : ['karen', 'tessa', 'moira', 'samantha', 'nicky'];
  return {g:he ? 'm' : 'w', v:[L[h % 5], L[(h + 2) % 5]], p:(o.kid ? 1.4 : he ? .84 : .94) + (h % 7)*.035, r:.92 + (h % 5)*.03};
}
function role(who){ if(!who) return CAST.teller; if(typeof who === 'string') return CAST[who] || CAST.teller; return CAST[who.name] || passer(who); }

/* ============================ FINDING THE VOICE ============================ */
function voices(lang){ var L = []; try{ L = speechSynthesis.getVoices() || []; }catch(e){} return [].filter.call(L, function(v){ return lang.test(v.lang); }); }
function has(v, n){ return new RegExp('(^|[^a-z])' + n + '([^a-z]|$)', 'i').test(v.name); }
function rank(list, v){ for(var i=0; i<list.length; i++) if(has(v, list[i])) return i; return -1; }
function good(v){ var n = v.name + ' ' + v.voiceURI; return /premium/i.test(n) ? 2.5 : /enhanced|natural|neural/i.test(n) ? 2 : 0; }
function find(c){
  var kind = c.g === 'm' ? MEN : WOMEN, best = null, bs = -1e9;
  voices(/^en/i).forEach(function(v){
    if(TOYS.test(v.name)) return;
    var r = rank(kind, v), w = rank(c.v, v), s = r < 0 ? -30 : 0; if(r < 0 && rank(c.g === 'm' ? WOMEN : MEN, v) >= 0) s = -60;
    s += good(v)*2 + (w >= 0 ? 8 - w*2 : 0) - (TINNY.test(v.name) ? 12 : 0) - (r > 0 ? r*.05 : 0) + (/en.US/i.test(v.lang) ? .5 : 0); if(s > bs){ bs = s; best = v; }
  });
  return best;
}
function russian(c){
  var L = voices(/^ru/i), man = /yuri|dmitri|pavel|maxim/i, i; if(!L.length) return null;
  L = L.slice().sort(function(a, b){ return good(b) - good(a); });
  for(i=0; i<L.length; i++) if(man.test(L[i].name) === (c.g === 'm')) return L[i]; return L[0];
}

/* ============================ SAYING IT ============================ */
/* one string becomes a few short pieces: sentences, and Russian words on their own */
function pieces(text){
  var t = String(text).replace(/\s*\+\s*(?=\d)/g, ' plus ').replace(/\s*[−–]\s*(?=\d)/g, ' minus ').replace(/\s*×\s*/g, ' times ').replace(/\s*=\s*/g, ' equals ').replace(/[—;:]/g, ', ')
    .replace(/[^\w\s.,!?’'\-а-яёА-ЯЁ]/g, ' ').replace(/\b(Mr|Mrs|Ms|Dr)\./g, '$1').replace(/\s+([.,!?])/g, '$1').replace(/\s+/g, ' ');
  var out = [], S = t.match(/[^.!?]+[.!?]*/g) || [];
  S.forEach(function(s, n){
    (s.match(/[а-яёА-ЯЁ][а-яёА-ЯЁ\s,\-]*[.!?]*|[^а-яёА-ЯЁ]+/g) || []).forEach(function(q){
      if(!/[\wа-яёА-ЯЁ]/.test(q)) return; out.push({t:q.replace(/^[\s,.!?]+/, '').replace(/\s+$/, ''), ru:/[а-яё]/i.test(q), end:/\?\s*$/.test(s) ? '?' : /!\s*$/.test(s) ? '!' : '.', n:n}); });
  });
  return out;
}
var keep = [];                                               // Safari forgets a sentence nobody is holding on to
function say(text, who){
  if(!('speechSynthesis' in window) || window.Disc && Disc.busy()) return;                   // in the record store nobody talks over the music
  try{ speechSynthesis.cancel(); }catch(e){}
  var c = role(who), L = pieces(text); keep = [];
  L.forEach(function(q){
    var a = c.two && q.n % 2 ? c.two : c, u = new SpeechSynthesisUtterance(q.t), v = q.ru ? russian(a) : find(a), p = a.p;
    if(q.ru){ u.lang = 'ru-RU'; u.rate = .75; if(v && a.g === 'm' && !/yuri|dmitri|pavel|maxim/i.test(v.name)) p = Math.min(p, .7); }
    else { u.lang = v ? v.lang.replace('_', '-') : 'en-US'; u.rate = a.r*(q.end === '!' ? 1.03 : q.end === '?' ? .98 : q.n % 2 ? .98 : 1); p = p*(q.end === '!' ? 1.05 : q.end === '?' ? 1.03 : q.n % 2 ? .98 : 1); }
    u.pitch = Math.max(.1, Math.min(2, p)); if(v) u.voice = v; keep.push(u); speechSynthesis.speak(u);
  });
}
window.Voices = {say:say, find:find, role:role, pieces:pieces, CAST:CAST};
})();
