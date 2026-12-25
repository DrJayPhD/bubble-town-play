/* ============================================================
   Bubble Town in 3D.

   Small and hand made: one WebGL shader, colored triangles, no
   pictures and no library, so it runs on the oldest iPad too.
     MESHES   building shapes out of boxes, balls and prisms
     WORLD    the whole town as one mesh, rebuilt when it changes
     MODELS   people, cars, and small things, drawn where they are
     CAMERA   behind you, through your eyes, or from above
     OVER     names, speech bubbles and signs, drawn flat on top
   The map's x and y are the ground; h is up.
   If WebGL is missing or fails, ok() is false and index.html draws
   the flat town instead.
   ============================================================ */
(function(){
"use strict";
if(window.Town3D) return;
var LOW = !!window.LEGACY, gl = null, can = null, dead = false, prog, U = {}, A = {}, world = null, wkey = '', models = {}, errs = 0, last = 0;
var TAU = Math.PI*2;
/* how big cars and people are on the map. Lanes are 30 to 40 wide, so a car (26 before scaling) has room on both sides */
var CAR = .78, MAN = .92;

/* ============================ SETTING UP ============================ */
/* soft light: warm where the sun is, cool in the shade. The oldest iPad works it out per corner, the others per pixel */
var SUN = 'vec3 sun(vec3 n){float d=dot(n,vec3(.38,.80,.46));float t=clamp((d+.42)/1.42,0.,1.);t=t*t*(3.-2.*t);return mix(vec3(.78,.775,.815),vec3(1.07,1.045,.99),t);}';
var VS = (LOW ? SUN : '') + 'attribute vec3 aP,aN,aC,aE;uniform mat4 uV,uM;uniform vec4 uT,uR,uA,uL;uniform vec3 uPal[8];varying vec3 vC;varying vec2 vF;varying vec4 vN;' +
'void main(){vec3 p=aP,n=aN;float k=aE.y;' +
'if(k>.5&&k<4.5){bool leg=k<2.5;float pv=leg?.40:.68;float s=(k<1.5||k>3.5)?1.:-1.;float a=s*uA.x*(leg?.75:.6);if(k>3.5&&uA.y!=0.)a=2.7+uA.y*.4;' +
'if(uA.z>.5)a=leg?.75+s*uA.x*.4:.95;float c=cos(a),q=sin(a);vec2 d=vec2(p.x,p.y-pv);p.x=d.x*c-d.y*q;p.y=pv+d.x*q+d.y*c;n=vec3(n.x*c-n.y*q,n.x*q+n.y*c,n.z);}' +
'vec3 w=vec3(uT.x+(p.x*uR.x-p.z*uR.y)*uT.w,uT.y+p.y*uT.w*uR.w,uT.z+(p.x*uR.y+p.z*uR.x)*uT.w);n=vec3(n.x*uR.x-n.z*uR.y,n.y,n.x*uR.y+n.z*uR.x);w=(uM*vec4(w,1.)).xyz;n=(uM*vec4(n,0.)).xyz;' +
'vec3 c=aC;if(aE.x>-.5)c=uPal[int(aE.x+.5)]*aC;float dk=uL.x;' +
'c*=mix(vec3(1.),vec3(.44,.48,.74),aE.z>.5&&aE.z!=2.?0.:dk);float e=aE.z,g=1.;' +
'if(e>.5){if(e<1.5)g=0.;else if(e<2.5){c=mix(c,vec3(1.,.86,.52),dk);g=1.-dk;}else if(e<3.5){c*=sin(uL.y*3.+dot(aC,vec3(9.,5.,7.)))>-.2?1.15:.45;g=0.;}else g=0.;}if(k>8.5)g=0.;' +
'gl_Position=uV*vec4(w,1.);vC=c;vF=vec2(e>3.5?0.:gl_Position.w,k>8.5?aC.x*uL.w:uL.w);if(k>8.5)vC=uPal[0];vN=vec4(n,g);' + (LOW ? 'vC*=mix(vec3(1.),sun(normalize(n+vec3(0.,.0001,0.))),g);' : '') + '}';
var FS = 'precision mediump float;uniform vec3 uF;uniform vec2 uG;varying vec3 vC;varying vec2 vF;varying vec4 vN;' + (LOW ? '' : SUN) + 'void main(){vec3 c=vC' + (LOW ? '' : '*mix(vec3(1.),sun(normalize(vN.xyz)),vN.w)') + ';float f=clamp((vF.x-uG.x)*uG.y,0.,1.);gl_FragColor=vec4(mix(c,uF,f*f),vF.y);}';
/* uM turns a whole piece any way at all. Only the gym uses it; everywhere else it does nothing */
var ONE = new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);
function init(){
  if(gl || dead) return;
  try{
    if(!window.City || !window.Life) { dead = true; return; }
    can = document.createElement('canvas'); can.id = 'cv3'; can.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;display:none';
    var o = {alpha:false, antialias:!LOW, depth:true, stencil:false, preserveDrawingBuffer:false}; gl = can.getContext('webgl', o) || can.getContext('experimental-webgl', o); if(!gl){ dead = true; why = 'no 3D drawing here'; return; }
    cv.parentNode.insertBefore(can, cv);
    var sh = function(t, s){ var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if(!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); if(!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('link'); gl.useProgram(prog);
    ['uV', 'uM', 'uT', 'uR', 'uA', 'uL', 'uPal', 'uF', 'uG'].forEach(function(n){ U[n] = gl.getUniformLocation(prog, n === 'uPal' ? 'uPal[0]' : n); }); ['aP', 'aN', 'aC', 'aE'].forEach(function(n){ A[n] = gl.getAttribLocation(prog, n); gl.enableVertexAttribArray(A[n]); });
    gl.uniformMatrix4fv(U.uM, false, ONE);
    can.addEventListener('webglcontextlost', function(e){ e.preventDefault(); if(e.target !== can) return; why = 'the iPad ran short of memory'; dead = true; show(false); if(lost++ < 2) setTimeout(function(){ if(dead) again(); }, 1500); });      // the flat town takes over for a moment
  }catch(e){ console.error('3D is off:', e); why = String(e && e.message || e).slice(0, 60); dead = true; gl = null; }
}
/* start 3D over with a new canvas and new models. Everything on the old one is gone */
var why = '', lost = 0, asked = false;
function again(){ if(can){ if(can.parentNode) can.parentNode.removeChild(can); can = null; } gl = null; world = null; wkey = ''; models = {}; cur = null; errs = 0; dead = false; cam.set = 0; spd.n = spd.s = 0; bad = 0; init(); if(dead || !gl) return false; show(true); return true; }
/* the 3D button in the flat town. She asked for it, so it stays on even when it is slow */
function retry(){ asked = true; slow = LOW ? 4 : 2; if(again()) toast('🎥 Here is the 3D town!'); else toast('This iPad cannot show 3D: ' + (why || 'no reason given')); }
function show(on){ on = on && !dead; if(on && !gl) init(); if(!can) return; on = on && !!gl && !dead; if(can.on !== on){ can.on = on; can.style.display = on ? 'block' : 'none'; cv.style.background = on ? 'transparent' : ''; } }
function ok(){ if(!gl && !dead) init(); return !!gl && !dead; }

/* ============================ MESHES ============================ */
var hexC = {};
function rgb(h){ if(typeof h !== 'string') return h; if(hexC[h]) return hexC[h]; var n = parseInt(h.slice(1), 16); return hexC[h] = [(n >> 16)/255, (n >> 8 & 255)/255, (n & 255)/255]; }
function mixc(a, b, k){ a = rgb(a); b = rgb(b); return [a[0] + (b[0] - a[0])*k, a[1] + (b[1] - a[1])*k, a[2] + (b[2] - a[2])*k]; }
var WHITE = [1, 1, 1];
/* a mesh being made. c is a color, or {s:slot} for a color chosen when it is drawn. part moves (legs, arms); em glows */
function Mesh(){ this.v = []; this.part = 0; this.em = 0; this.tf = null; this.soft = 0; this.wall = 0; }
Mesh.prototype = {
  put:function(p, n, c){ var s = -1, t = this.tf; if(c.s !== undefined){ s = c.s; c = c.k || WHITE; } if(t) { p = [t.x + (p[0]*t.c - p[2]*t.q), t.y + p[1], t.z + (p[0]*t.q + p[2]*t.c)]; n = [n[0]*t.c - n[2]*t.q, n[1], n[0]*t.q + n[2]*t.c]; } this.v.push(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2], s, this.part, this.em); },
  at:function(x, y, a, h){ this.tf = {x:x, y:h || 0, z:y, c:Math.cos(a || 0), q:Math.sin(a || 0)}; return this; }, off:function(){ this.tf = null; return this; },
  tri:function(a, b, c, n, col){ this.put(a, n, col); this.put(b, n, col); this.put(c, n, col); },
  quad:function(a, b, c, d, n, col){ this.tri(a, b, c, n, col); this.tri(a, c, d, n, col); },
  col:function(c){ return c.s !== undefined ? c : rgb(c); },
  /* x0..x1 along, z0..z1 across the ground, y0..y1 up */
  box:function(x0, x1, y0, y1, z0, z1, c, bottom){ c = this.col(c); var W = Math.abs(x1 - x0), Hh = Math.abs(y1 - y0), D = Math.abs(z1 - z0), lo = Math.min(W, Hh, D);
    if(this.soft && lo >= 2.4) return this.rbox(x0, x1, y0, y1, z0, z1, Math.min(lo*.34, this.soft), c);
    if(this.wall && W >= 24 && D >= 24 && Hh >= 4) return this.post(x0, x1, y0, y1, z0, z1, Math.min(6, Math.min(W, D)*.12), c, bottom);
    this.quad([x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1],[0,1,0],c); this.quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],c); this.quad([x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[0,0,-1],c);
    this.quad([x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0],[1,0,0],c); this.quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],c); if(bottom) this.quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0],c); return this; },
  flat:function(x, z, w, d, c, y){ y = y || 0; this.quad([x,y,z],[x+w,y,z],[x+w,y,z+d],[x,y,z+d],[0,1,0],this.col(c)); return this; },
  disc:function(x, z, r, c, y, n, ry){ c = this.col(c); n = n || 20; y = y || 0; ry = ry || r; for(var i=0; i<n; i++){ var a = i/n*TAU, b = (i+1)/n*TAU; this.tri([x,y,z],[x+Math.cos(a)*r,y,z+Math.sin(a)*ry],[x+Math.cos(b)*r,y,z+Math.sin(b)*ry],[0,1,0],c); } return this; },
  /* a pointed roof on x0..x1, z0..z1, the ridge along the longer side */
  gable:function(x0, x1, y, rise, z0, z1, c, wall, o){ c = this.col(c); wall = this.col(wall); o = o === undefined ? 5 : o; var L = x1 - x0 >= z1 - z0, a0 = L ? z0 : x0, a1 = L ? z1 : x1, b0 = L ? x0 : z0, b1 = L ? x1 : z1, m = (a0 + a1)/2, hw = m - a0, n = LOW ? 2 : 5, e = y - 3, T = y + rise, self = this, C = [], i, s;
    function pt(a, h, b){ return L ? [b, h, a] : [a, h, b]; } function nn(a, h){ return L ? [0, h, a] : [a, h, 0]; }
    for(i=0; i<=n; i++){ var u = i/n, d = (T - e)*(.72 + .28*Math.PI/2*Math.cos(u*Math.PI/2)), l = Math.hypot(d, hw + o); C.push([(hw + o)*(1 - u), e + (T - e)*(.72*u + .28*Math.sin(u*Math.PI/2)), d/l, (hw + o)/l]); }
    for(s=-1; s<2; s+=2) for(i=0; i<n; i++){ var p = C[i], q = C[i+1], A_ = pt(m + s*p[0], p[1], b0 - o), B_ = pt(m + s*p[0], p[1], b1 + o), C_ = pt(m + s*q[0], q[1], b1 + o), D_ = pt(m + s*q[0], q[1], b0 - o), N = nn(s*p[2], p[3]), O = nn(s*q[2], q[3]); self.put(A_,N,c); self.put(B_,N,c); self.put(C_,O,c); self.put(A_,N,c); self.put(C_,O,c); self.put(D_,O,c); }
    [[b0, -1], [b1, 1]].forEach(function(k){ var N = L ? [k[1],0,0] : [0,0,k[1]], w = [[hw, y]]; C.forEach(function(p){ if(p[0] < hw) w.push([p[0], p[1] - 1.4]); }); for(s=-1; s<2; s+=2) for(i=0; i<w.length - 1; i++) self.tri(pt(m, y, k[0]), pt(m + s*w[i][0], w[i][1], k[0]), pt(m + s*w[i+1][0], w[i+1][1], k[0]), N, wall);
      // a white edge along the front of the roof
      if(!LOW) for(s=-1; s<2; s+=2) for(i=0; i<n; i++){ var p = C[i], q = C[i+1], f = k[0] + k[1]*(o + .3); self.quad(pt(m + s*p[0], p[1] - 3, f), pt(m + s*p[0], p[1] + .6, f), pt(m + s*q[0], q[1] + .6, f), pt(m + s*q[0], q[1] - 3, f), N, [1, .985, .95]); } }); return this; },
  pyramid:function(x0, x1, y, rise, z0, z1, c){ c = this.col(c); var t = [(x0+x1)/2, y+rise, (z0+z1)/2]; this.tri([x0,y,z1],[x1,y,z1],t,[0,.5,.85],c); this.tri([x0,y,z0],[x1,y,z0],t,[0,.5,-.85],c); this.tri([x1,y,z0],[x1,y,z1],t,[.85,.5,0],c); this.tri([x0,y,z0],[x0,y,z1],t,[-.85,.5,0],c); return this; },
  /* a ball, or part of one: from and to are 0 (top) to 1 (bottom) */
  ball:function(x, y, z, r, c, a, b, from, to, ry, rz){ c = this.col(c); a = a || (LOW ? 8 : 14); b = b || (LOW ? 6 : 9); if(!LOW && r >= 3){ a = Math.max(a, 14); b = Math.max(b, 9); } from = from || 0; to = to === undefined ? 1 : to; ry = ry || r; rz = rz || r; var self = this;
    function P(i, j){ var u = i/a*TAU, v = (from + (to - from)*j/b)*Math.PI, s = Math.sin(v); return [Math.cos(u)*s, Math.cos(v), Math.sin(u)*s]; } function V(n){ return [x + n[0]*r, y + n[1]*ry, z + n[2]*rz]; }
    for(var i=0; i<a; i++) for(var j=0; j<b; j++){ var p = P(i,j), q = P(i+1,j), s = P(i+1,j+1), t = P(i,j+1); if(j || from){ self.put(V(p),p,c); self.put(V(q),q,c); self.put(V(s),s,c); } if(j < b - 1 || to < 1){ self.put(V(p),p,c); self.put(V(s),s,c); self.put(V(t),t,c); } } return this; },
  /* a box with every edge rounded: a ball pulled apart into eight corners */
  rbox:function(x0, x1, y0, y1, z0, z1, r, c){ c = this.col(c); var m = LOW ? 1 : 2, U_ = [], V_ = [], i, j, k, self = this, hx = (x1 - x0)/2 - r, hy = (y1 - y0)/2 - r, hz = (z1 - z0)/2 - r, X = (x0 + x1)/2, Y = (y0 + y1)/2, Z = (z0 + z1)/2;
    for(k=0; k<4; k++) for(i=0; i<=m; i++) U_.push([(k + i/m)*Math.PI/2, k === 0 || k === 3 ? 1 : -1, k < 2 ? 1 : -1]); for(k=0; k<2; k++) for(i=0; i<=m; i++) V_.push([(k + i/m)*Math.PI/2, k ? -1 : 1]);
    function P(a, b){ var q = Math.sin(b[0]), n = [Math.cos(a[0])*q, Math.cos(b[0]), Math.sin(a[0])*q]; return {n:n, p:[X + a[1]*hx + n[0]*r, Y + b[1]*hy + n[1]*r, Z + a[2]*hz + n[2]*r]}; }
    for(i=0; i<U_.length; i++) for(j=-1; j<V_.length; j++){ var a = U_[i], b = U_[(i + 1) % U_.length], t = V_[Math.max(j, 0)], w = V_[Math.min(j + 1, V_.length - 1)], A_ = P(a, t), B_ = P(b, t), C_ = P(b, w), D_ = P(a, w);
      if(j < 0 || j === V_.length - 1){ var cy = j < 0 ? Y + hy + r : Y - hy - r, n = [0, j < 0 ? 1 : -1, 0]; self.tri([X, cy, Z], A_.p, B_.p, n, c); continue; } self.put(A_.p, A_.n, c); self.put(B_.p, B_.n, c); self.put(C_.p, C_.n, c); self.put(A_.p, A_.n, c); self.put(C_.p, C_.n, c); self.put(D_.p, D_.n, c); } return this; },
  /* a building: only the standing corners are rounded */
  post:function(x0, x1, y0, y1, z0, z1, r, c, bottom){ var m = LOW ? 1 : 3, L = [], i, k, X = (x0 + x1)/2, Z = (z0 + z1)/2; for(k=0; k<4; k++) for(i=0; i<=m; i++){ var a = (k + i/m)*Math.PI/2, u = Math.cos(a), q = Math.sin(a); L.push([(k === 0 || k === 3 ? x1 - r : x0 + r) + u*r, (k < 2 ? z1 - r : z0 + r) + q*r, u, q]); }
    for(i=0; i<L.length; i++){ var A_ = L[i], B_ = L[(i + 1) % L.length], na = [A_[2],0,A_[3]], nb = [B_[2],0,B_[3]]; this.put([A_[0],y0,A_[1]],na,c); this.put([B_[0],y0,B_[1]],nb,c); this.put([B_[0],y1,B_[1]],nb,c); this.put([A_[0],y0,A_[1]],na,c); this.put([B_[0],y1,B_[1]],nb,c); this.put([A_[0],y1,A_[1]],na,c); this.tri([X,y1,Z],[A_[0],y1,A_[1]],[B_[0],y1,B_[1]],[0,1,0],c); if(bottom) this.tri([X,y0,Z],[A_[0],y0,A_[1]],[B_[0],y0,B_[1]],[0,-1,0],c); } return this; },
  /* a turned shape, like a vase. L is a list of [radius, height] from the bottom up; sx and sz squeeze it */
  lathe:function(x, z, L, c, n, sx, sz){ c = this.col(c); n = n || (LOW ? 7 : 12); sx = sx || 1; sz = sz || 1; var i, j, self = this; function N(j){ var a = L[Math.max(0, j - 1)], b = L[Math.min(L.length - 1, j + 1)], dr = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dr, dy) || 1; return [dy/l, -dr/l]; }
    function v(i, j){ var a = i/n*TAU, q = N(j), u = Math.cos(a), w = Math.sin(a), d = [u*q[0]/sx, q[1], w*q[0]/sz]; norm(d); self.put([x + u*L[j][0]*sx, L[j][1], z + w*L[j][0]*sz], d, c); }
    for(j=0; j<L.length - 1; j++) for(i=0; i<n; i++){ v(i,j); v(i+1,j); v(i+1,j+1); v(i,j); v(i+1,j+1); v(i,j+1); } return this; },
  /* a smooth body along x. each step is [x, bottom, top, half width] */
  hull:function(L, c, e){ c = this.col(c); e = e || .5; var n = LOW ? 10 : 18, G_ = [], i, j, self = this; L.forEach(function(q){ var r = [], h = (q[2] - q[1])/2, m = (q[1] + q[2])/2; for(i=0; i<n; i++){ var a = i/n*TAU, u = Math.cos(a), w = Math.sin(a); r.push([q[0], m + (w < 0 ? -1 : 1)*Math.pow(Math.abs(w), e)*h, (u < 0 ? -1 : 1)*Math.pow(Math.abs(u), e)*q[3]]); } G_.push(r); });
    function N(j, i){ var a = G_[j][(i + n - 1) % n], b = G_[j][(i + 1) % n], p = G_[Math.max(0, j - 1)][i], q = G_[Math.min(L.length - 1, j + 1)][i], d = cross([q[0]-p[0], q[1]-p[1], q[2]-p[2]], [b[0]-a[0], b[1]-a[1], b[2]-a[2]]), m = (L[j][1] + L[j][2])/2; norm(d); if(d[1]*(G_[j][i][1] - m) + d[2]*G_[j][i][2] < 0) d = [-d[0], -d[1], -d[2]]; return d; }
    function v(j, i){ self.put(G_[j][i % n], N(j, i % n), c); }
    for(j=0; j<L.length - 1; j++) for(i=0; i<n; i++){ v(j,i); v(j,i+1); v(j+1,i+1); v(j,i); v(j+1,i+1); v(j+1,i); }
    [0, L.length - 1].forEach(function(j){ var q = L[j]; for(i=0; i<n; i++) self.tri([q[0], (q[1] + q[2])/2, 0], G_[j][i], G_[j][(i + 1) % n], [j ? 1 : -1, 0, 0], c); }); return this; },
  /* up and down round shape, r0 at the bottom, r1 at the top */
  cone:function(x, y0, y1, z, r0, r1, c, n, cap){ c = this.col(c); n = n || 8; if(!LOW && Math.max(r0, r1) > 2) n = Math.max(n, 12); for(var i=0; i<n; i++){ var a = i/n*TAU, b = (i+1)/n*TAU, k = (r0-r1)/(y1-y0 || 1)*.7, na = [Math.cos(a), k, Math.sin(a)], nb = [Math.cos(b), k, Math.sin(b)], p = [x+na[0]*r0,y0,z+na[2]*r0], q = [x+nb[0]*r1,y1,z+nb[2]*r1]; this.put(p,na,c); this.put([x+nb[0]*r0,y0,z+nb[2]*r0],nb,c); this.put(q,nb,c); this.put(p,na,c); this.put(q,nb,c); this.put([x+na[0]*r1,y1,z+na[2]*r1],na,c); if(r1 && cap !== 0) this.tri([x,y1,z],[x+Math.cos(a)*r1,y1,z+Math.sin(a)*r1],[x+Math.cos(b)*r1,y1,z+Math.sin(b)*r1],[0,1,0],c); } return this; },
  /* a wheel standing up, across z */
  wheel:function(x, y, z, r, w, c, hub){ c = this.col(c); hub = this.col(hub || '#c9d1d8'); var n_ = LOW ? 10 : 18; for(var i=0; i<n_; i++){ var a = i/n_*TAU, b = (i+1)/n_*TAU, A = [x+Math.cos(a)*r, y+Math.sin(a)*r], B = [x+Math.cos(b)*r, y+Math.sin(b)*r]; this.quad([A[0],A[1],z-w],[B[0],B[1],z-w],[B[0],B[1],z+w],[A[0],A[1],z+w],[Math.cos(a),Math.sin(a),0],c);
      for(var s=-1; s<2; s+=2){ this.tri([x,y,z+w*s],[A[0],A[1],z+w*s],[B[0],B[1],z+w*s],[0,0,s],c); this.tri([x,y,z+w*s*1.06],[x+(A[0]-x)*.5,y+(A[1]-y)*.5,z+w*s*1.06],[x+(B[0]-x)*.5,y+(B[1]-y)*.5,z+w*s*1.06],[0,0,s],hub); } } return this; },
  /* a side view (points x,y going round) stretched from -z to z */
  prism:function(P, z, c, top){ c = this.col(c); var n = P.length, cx = 0, cy = 0, i; P.forEach(function(p){ cx += p[0]/n; cy += p[1]/n; });
    for(i=0; i<n; i++){ var a = P[i], b = P[(i+1)%n], N = [b[1]-a[1], a[0]-b[0]], L = Math.hypot(N[0], N[1]) || 1, m = [(a[0]+b[0])/2-cx, (a[1]+b[1])/2-cy]; if(N[0]*m[0]+N[1]*m[1] < 0) L = -L; this.quad([a[0],a[1],-z],[b[0],b[1],-z],[b[0],b[1],z],[a[0],a[1],z],[N[0]/L,N[1]/L,0],top && N[1]/L > .8 ? this.col(top) : c);
      this.tri([cx,cy,z],[a[0],a[1],z],[b[0],b[1],z],[0,0,1],c); this.tri([cx,cy,-z],[a[0],a[1],-z],[b[0],b[1],-z],[0,0,-1],c); } return this; },
  /* a line of any direction as a thin stick */
  stick:function(a, b, r, c){ c = this.col(c); var d = [b[0]-a[0],b[1]-a[1],b[2]-a[2]], up = Math.abs(d[1]) > Math.hypot(d[0],d[2]) ? [1,0,0] : [0,1,0], s = cross(d, up), u = cross(d, s); norm(s); norm(u); var self = this, k = [], n = LOW ? 4 : 7, i; for(i=0; i<n; i++) k.push([Math.cos((i + .5)/n*TAU)*(LOW ? 1.3 : 1.1), Math.sin((i + .5)/n*TAU)*(LOW ? 1.3 : 1.1)]);
    function o(e, m){ return [e[0]+(s[0]*m[0]+u[0]*m[1])*r, e[1]+(s[1]*m[0]+u[1]*m[1])*r, e[2]+(s[2]*m[0]+u[2]*m[1])*r]; } function N(m){ return [s[0]*m[0]+u[0]*m[1], s[1]*m[0]+u[1]*m[1], s[2]*m[0]+u[2]*m[1]]; }
    k.forEach(function(p, i){ var q = k[(i+1)%n], P = N(p), Q = N(q); self.put(o(a,p),P,c); self.put(o(b,p),P,c); self.put(o(b,q),Q,c); self.put(o(a,p),P,c); self.put(o(b,q),Q,c); self.put(o(a,q),Q,c); }); return this; },
  done:function(){ var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(this.v), gl.STATIC_DRAW); return {b:b, n:this.v.length/12}; }
};
function cross(a, b){ return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]; }
function norm(a){ var l = Math.hypot(a[0], Math.hypot(a[1], a[2])) || 1; a[0] /= l; a[1] /= l; a[2] /= l; }

/* ============================ WORLD ============================ */
var gates = [], trees = [], lampsAt = [], labels = [], plates = [];
function makeWorld(){
  var xm = Life.white(), F = new Mesh(), S = new Mesh(), H = new Mesh(), grass = xm ? '#e6eff4' : '#79c258', grass2 = xm ? '#d6e4ec' : '#6cb54c', walk = '#c8ccd0', tar = '#646c74', i;
  labels = []; plates = []; trees = []; gates = []; H.part = 9; S.wall = 1;
  function roofC(c, k){ return xm ? mixc(c, '#ffffff', k === undefined ? .8 : k) : rgb(c); }
  /* ---- the ground, painted in order: each thing covers what is under it ---- */
  F.flat(-2600, -2600, 9000, 4040, grass); for(i=0; i<(LOW ? 60 : 160); i++) F.disc(-200 + (i*337) % 4100, -200 + (i*263) % 1600, 14 + i*7 % 40, grass2, 0, 7);
  F.flat(-2600, 1440, 9000, 64, '#ecd497'); F.flat(-2600, 1500, 9000, 3200, '#2f9fc0'); F.flat(-2600, 1500, 9000, 9, '#d6f3f5'); for(i=0; i<60; i++) F.flat(-400 + (i*283) % 4500, 1530 + (i*97) % 500, 60 + i*13 % 60, 3, '#58b9d4');
  ROADS.forEach(function(r){ var e = r.half + 18; if(r.stub) return; if(r.hor) F.flat(r.x1 - e, r.y1 - e, r.x2 - r.x1 + e*2, e*2, walk); else F.flat(r.x1 - e, r.y1 - e, e*2, r.y2 - r.y1 + e*2, walk); });
  var ends = []; ROADS.forEach(function(r){ if(r.stub) return; [[r.x1, r.y1], [r.x2, r.y2]].forEach(function(p){ if(ROADS.some(function(q){ return q !== r && !q.stub && p[0] >= q.x1 - 1 && p[0] <= q.x2 + 1 && p[1] >= q.y1 - 1 && p[1] <= q.y2 + 1; })) return; F.disc(p[0], p[1], r.half + 34, walk); ends.push([p[0], p[1], r.half + 16]); }); });
  ROADS.forEach(function(r){ var e = r.stub ? 0 : r.half, w = r.stub ? (r.drive ? 34 : 38) : r.half; if(r.hor) F.flat(r.x1 - 0, r.y1 - w, r.x2 - r.x1, w*2, tar); else if(r.drive){ var hf = ROADS.filter(function(q){ return q.name === 'Maple Lane'; })[0].half, d0 = r.y1 === 440 ? 440 + hf : r.y1, d1 = r.y2 === 440 ? 440 - hf : r.y2; F.flat(r.x1 - w, d0, w*2, d1 - d0, '#b9b3a8'); } else F.flat(r.x1 - w, r.y1, w*2, r.y2 - r.y1, tar); });
  ends.forEach(function(p){ F.disc(p[0], p[1], p[2], tar); });
  F.flat(GAS_PAD.x1, GAS_PAD.y1, GAS_PAD.x2 - GAS_PAD.x1, GAS_PAD.y2 - GAS_PAD.y1, '#8f969c');
  City.crossings().forEach(function(c){ if(Object.keys(c.arm).length === 2) F.flat(c.x - c.v.half, c.y - c.h.half, c.v.half*2, c.h.half*2, tar); });      // round out the corners
  City.marks().forEach(function(m){ F.flat(m[0], m[1], m[2], m[3], m[4]); });
  City.arrows().forEach(function(a){ F.at(a[0], a[1], a[2]); F.flat(-22, -2, 30, 4, '#f4f6f8'); if(a[3].indexOf('f') >= 0) F.tri([22,0,0],[6,0,-7],[6,0,7],[0,1,0],rgb('#f4f6f8')); if(a[3].indexOf('l') >= 0){ F.flat(-6, -13, 4, 13, '#f4f6f8'); F.tri([-4,0,-22],[-11,0,-11],[3,0,-11],[0,1,0],rgb('#f4f6f8')); } if(a[3].indexOf('r') >= 0){ F.flat(-6, 0, 4, 13, '#f4f6f8'); F.tri([-4,0,22],[-11,0,11],[3,0,11],[0,1,0],rgb('#f4f6f8')); } F.off(); });

  /* ---- the airport, in the fields north of town. The runway points west (27) and east (9) ---- */
  var RW = {x0:200, x1:2500, y:-420, w:55}; F.flat(RW.x0 - 60, RW.y - 90, RW.x1 - RW.x0 + 120, 180, grass2); F.flat(RW.x0 + 30, -322, RW.x1 - RW.x0 - 60, 44, '#7d858c'); F.flat(720, -322, 840, 180, '#8f969c'); F.flat(1320, -150, 240, 60, '#8f969c'); [RW.x0 + 30, 1170, RW.x1 - 74].forEach(function(x){ F.flat(x, -370, 44, 60, '#7d858c'); });
   F.flat(RW.x0, RW.y - RW.w, RW.x1 - RW.x0, RW.w*2, '#4d545c'); F.flat(RW.x0, RW.y - RW.w + 2, RW.x1 - RW.x0, 2.4, '#ffffff'); F.flat(RW.x0, RW.y + RW.w - 4.4, RW.x1 - RW.x0, 2.4, '#ffffff'); for(i=RW.x0 + 150; i<RW.x1 - 150; i+=72) F.flat(i, RW.y - 1.6, 42, 3.2, '#ffffff');
  F.flat(RW.x0 + 52, -301.2, RW.x1 - RW.x0 - 104, 2.4, '#ffd23f'); [RW.x0 + 52, 1192, RW.x1 - 52].forEach(function(x){ F.flat(x - 1.2, -364, 2.4, 64, '#ffd23f'); [-352, -349].forEach(function(y){ F.flat(x - 22, y, 44, 1.6, '#ffd23f'); }); for(var q=0; q<5; q++){ F.flat(x - 21 + q*9, -357, 5, 1.6, '#ffd23f'); F.flat(x - 21 + q*9, -360, 5, 1.6, '#ffd23f'); } });
  [[RW.x1, Math.PI, '27'], [RW.x0, 0, '09']].forEach(function(r){ F.at(r[0], RW.y, r[1]); [-46, -36, -26, -16, 10, 20, 30, 40].forEach(function(z){ F.flat(8, z, 46, 6, '#ffffff'); }); [-34, 22].forEach(function(z){ F.flat(290, z, 46, 12, '#ffffff'); }); r[2].split('').forEach(function(c, k){ var z = k ? 4 : -18, w = '#ffffff', on = {0:'abcdef', 2:'abged', 7:'abc', 9:'abcdfg'}[c]; if(on.indexOf('a') >= 0) F.flat(94, z, 4, 14, w); if(on.indexOf('g') >= 0) F.flat(81, z, 4, 14, w); if(on.indexOf('d') >= 0) F.flat(68, z, 4, 14, w); if(on.indexOf('b') >= 0) F.flat(82, z + 10, 16, 4, w); if(on.indexOf('c') >= 0) F.flat(68, z + 10, 16, 4, w); if(on.indexOf('f') >= 0) F.flat(82, z, 16, 4, w); if(on.indexOf('e') >= 0) F.flat(68, z, 16, 4, w); }); F.off(); });
  S.em = 1; for(i=RW.x0; i<=RW.x1; i+=LOW ? 230 : 115){ S.ball(i, 2.4, RW.y - RW.w - 4, 1.7, '#fff6d0', 6, 4); S.ball(i, 2.4, RW.y + RW.w + 4, 1.7, '#fff6d0', 6, 4); if(!LOW && i > RW.x0 + 80 && i < RW.x1 - 80) S.ball(i, 2, -274, 1.4, '#3f7dff', 6, 4); } for(i=-40; i<=40; i+=16){ S.ball(RW.x1 + 5, 2.4, RW.y + i, 1.7, '#4fe07a', 6, 4); S.ball(RW.x0 - 5, 2.4, RW.y + i, 1.7, '#ff4d4d', 6, 4); } S.em = 0;
  [[1330, '#c9d6de', '#4a78c2'], [1446, '#e6d9c4', '#b0443a']].forEach(function(h){ var x = h[0]; S.box(x, x + 100, 0, 34, -176, -92, h[1]); S.gable(x, x + 100, 34, 16, -176, -92, xm ? '#ffffff' : h[2], h[1], 3); S.box(x + 14, x + 86, 0, 28, -177.4, -176, '#59626a'); for(var q=1; q<4; q++) S.box(x + 14 + q*18 - .5, x + 14 + q*18 + .5, 0, 28, -178, -177.4, '#8a939b'); });
  S.stick([640, 0, -350], [640, 26, -350], 1, '#e8ecef'); S.cone(640, 0, 1, -350, 9, 9, '#ff7a2f', 12); for(i=0; i<4; i++) S.stick([641 + i*5, 25.5 - i*.9, -350], [646 + i*5, 24.6 - i*.9, -350], 3.4 - i*.55, i % 2 ? '#ffffff' : '#ff7a2f');

  /* ---- helpers for buildings ---- */
  function shadow(x, y, w, h, z){ var d = Math.min(60, z*.5), a = [.26, 0, 0]; H.quad([x,0,y+h],[x+w,0,y+h],[x+w-d*.8,0,y+h-d*.0-0],[x,0,y+h],[0,1,0],a); H.quad([x-d*.8,0,y-d*.6],[x+w-d*.8,0,y-d*.6],[x+w,0,y],[x,0,y],[0,1,0],a); H.quad([x-d*.8,0,y-d*.6],[x,0,y],[x,0,y+h],[x-d*.8,0,y+h-d*.6],[0,1,0],a); }
  /* a flat shape with a round top, on a wall. ax: 'y' for walls that face up or down the map, 'x' for the others */
  function pane(at, wall, y0, hw, h, ax, sg, c, off){ var P = [[-hw, 0], [hw, 0], [hw, h]], i, n = LOW ? 0 : 6, N = ax === 'y' ? [0,0,sg] : [sg,0,0], w = wall + sg*off; for(i=1; i<n; i++) P.push([Math.cos(i/n*Math.PI)*hw, h + Math.sin(i/n*Math.PI)*hw*.6]); P.push([-hw, h]); c = rgb(c); function q(p){ return ax === 'y' ? [at + p[0], y0 + p[1], w] : [w, y0 + p[1], at + p[0]]; } for(i=1; i<P.length - 1; i++) S.tri(q(P[0]), q(P[i]), q(P[i+1]), N, c); }
  function win1(at, wall, z, ax, sg){ if(!LOW) pane(at, wall, z - 1.6, 9.4, 13.4, ax, sg, '#fffaf0', .5); S.em = 2; pane(at, wall, z, 7.4, 11.4, ax, sg, '#a9d8f2', 1); S.em = 0; if(LOW) return; if(ax === 'y'){ S.box(at - 10.5, at + 10.5, z - 3, z - 1, Math.min(wall, wall + sg*3), Math.max(wall, wall + sg*3), '#fffaf0'); S.box(at - .5, at + .5, z, z + 15, Math.min(wall, wall + sg*1.5), Math.max(wall, wall + sg*1.5), '#fffaf0'); } else { S.box(Math.min(wall, wall + sg*3), Math.max(wall, wall + sg*3), z - 3, z - 1, at - 10.5, at + 10.5, '#fffaf0'); S.box(Math.min(wall, wall + sg*1.5), Math.max(wall, wall + sg*1.5), z, z + 15, at - .5, at + .5, '#fffaf0'); } }
  function wins(x, y, w, h, z0, z1, side){ var cols = Math.max(1, Math.floor((w - 16)/34)), gap = w/cols, z, k, a; for(z=z0 + 14; z + 14<z1; z+=28) for(k=0; k<cols; k++){ a = x + gap*(k + .5); if(side !== 'n') win1(a, y + h, z, 'y', 1); if(side !== 's') win1(a, y, z, 'y', -1); }
    cols = Math.max(1, Math.floor((h - 16)/40)); gap = h/cols; for(z=z0 + 14; z + 14<z1; z+=28) for(k=0; k<cols; k++){ a = y + gap*(k + .5); win1(a, x, z, 'x', -1); win1(a, x + w, z, 'x', 1); } }
  function door(x, y, dy, c){ pane(x, y, 0, 11.8, 24, 'y', dy, '#fffaf0', 3.4); pane(x, y, 0, 9.2, 22.6, 'y', dy, c || '#7a4a2a', 3.9); S.ball(x + 5.6, 12, y + dy*4.3, 1.3, '#ffd479', 6, 4); var pl = 60; while(pl > 4 && City.roadAt(x, y + dy*pl, 2)) pl -= 4; F.flat(x - 9, dy > 0 ? y : y - pl, 18, pl, '#ddd3bd'); }
  function bulbs(x, y, w, h, z){ if(!xm) return; var c = ['#ff4d4d', '#ffd23f', '#4fd06a', '#4fa8ff', '#ff8ad0'], n = 0, k, st = LOW ? 26 : 15; S.em = 3; if(!LOW){ for(k=0; k<=w; k+=st){ S.ball(x+k, z - 3, y+h+5.5, 2, c[n++%5], 6, 5, 0, 1, 2.6); S.ball(x+k, z - 3, y-5.5, 2, c[n++%5], 6, 5, 0, 1, 2.6); } S.em = 0; return; } for(k=0; k<=w; k+=st){ S.box(x+k-1.6, x+k+1.6, z-4, z-1, y+h+4, y+h+7, c[n++%5]); S.box(x+k-1.6, x+k+1.6, z-4, z-1, y-7, y-4, c[n++%5]); } S.em = 0; }
  function house(h, z, rise, side, wall){ var x = h.x, y = h.y, w = h.w, d = h.h; shadow(x, y, w, d, z + rise); S.box(x, x + w, 0, z, y, y + d, wall || h.c); wins(x, y, w, d, 0, z); S.gable(x, x + w, z, rise, y, y + d, roofC(h.roof), wall || h.c); door(x + w/2, side > 0 ? y + d : y, side); bulbs(x, y, w, d, z); }
  function chimney(c, z){ S.box(c[0] - 7, c[0] + 7, 10, z, c[1] - 7, c[1] + 7, '#a0523d'); S.box(c[0] - 9, c[0] + 9, z, z + 4, c[1] - 9, c[1] + 9, xm ? '#ffffff' : '#6b3527'); }

  /* ---- Maple Lane ---- */
  TOWN_HOUSES.forEach(function(h, k){
    var side = h.y < 500 ? 1 : -1, no = Life.houseNo(k), sh = h.kid && window.House && House.shape ? House.shape(h) : null;
    if(h.ours){
      var W = h.c, g0 = 516, g1 = 626; shadow(420, 150, 206, 170, 70); S.box(420, 514, 0, 44, 180, 320, W); wins(420, 180, 94, 140, 0, 44, 'x'); S.gable(420, 514, 44, 30, 180, 320, roofC(h.roof), W); door(467, 320, 1, '#c2405f');
      S.box(g0, g0 + 4, 0, 40, 190, 320, W); S.box(g1 - 4, g1, 0, 40, 190, 320, W); S.box(g0, g1, 0, 40, 190, 194, W); S.box(g0, g1, 34, 40, 314, 320, W); F.flat(g0, 190, g1 - g0, 130, '#8d8880'); S.gable(g0, g1, 40, 24, 190, 320, roofC(h.roof), W);
      F.flat(400, -10, 230, 170, xm ? '#dbe8ee' : '#69b54c'); F.flat(430, 20, 90, 60, '#f6f2ea'); F.flat(438, 28, 74, 44, '#3fb4cf'); [[400, -10, 230, 3], [400, -10, 3, 170], [627, -10, 3, 170]].forEach(function(f){ S.box(f[0], f[0] + f[2], 0, 17, f[1], f[1] + f[3], '#b08a5a'); }); bulbs(420, 180, 206, 140, 42); labels.push({x:510, y:240, h:88, t:'🏠', key:'ours'});
    } else if(sh && sh.cells.length){                         // the houses the children designed, in their real shape
      var on = {}; sh.cells.forEach(function(c){ on[c[0] + ',' + c[1]] = 1; }); var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      sh.cells.forEach(function(c){ var x = sh.x + c[0]*sh.cs, y = sh.y + c[1]*sh.cs, s = sh.cs; x0 = Math.min(x0, x); x1 = Math.max(x1, x + s); y0 = Math.min(y0, y); y1 = Math.max(y1, y + s); S.wall = 0; S.box(x, x + s + .2, 0, 38, y, y + s + .2, sh.wall); S.wall = 1; });
      // a roof that rises away from every outside wall
      var D = function(cx, cy){ var r = 0; for(;;){ r++; for(var a=-r; a<=r; a++) for(var b=-r; b<=r; b++) if(Math.max(Math.abs(a), Math.abs(b)) === r && !on[(cx + a) + ',' + (cy + b)]) return r; if(r > 5) return r; } }, hc = function(px, py){ var m = 9; for(var a=-1; a<=0; a++) for(var b=-1; b<=0; b++) m = Math.min(m, on[(px + a) + ',' + (py + b)] ? D(px + a, py + b) : 0); return 38 + Math.min(m, 3)*13; };
      sh.cells.forEach(function(c){ var x = sh.x + c[0]*sh.cs, y = sh.y + c[1]*sh.cs, s = sh.cs, m = 0, C = [[x, hc(c[0], c[1]), y], [x + s, hc(c[0] + 1, c[1]), y], [x + s, hc(c[0] + 1, c[1] + 1), y + s], [x, hc(c[0], c[1] + 1), y + s]], M = [x + s/2, (C[0][1] + C[1][1] + C[2][1] + C[3][1])/4, y + s/2], rc = roofC(sh.roof); if(M[1] < 39) M[1] = 41; C.forEach(function(p, q){ var r = C[(q + 1) % 4], N = cross([r[0]-p[0], r[1]-p[1], r[2]-p[2]], [M[0]-p[0], M[1]-p[1], M[2]-p[2]]); norm(N); if(N[1] < 0) N = [-N[0], -N[1], -N[2]]; S.tri(p, r, M, N, rc); }); 
        var gw = function(at, wall, ax, sg){ if(!LOW) pane(at, wall, 11.4, s*.25 + 2, 12.6, ax, sg, '#fffaf0', .5); S.em = 2; pane(at, wall, 13, s*.25, 11, ax, sg, '#a9d8f2', .9); S.em = 0; };
        if(!on[c[0] + ',' + (c[1] + 1)] && !(sh.door && sh.door.x === c[0] && sh.door.y === c[1] && sh.door.s === 2)) gw(x + s/2, y + s, 'y', 1); if(!on[c[0] + ',' + (c[1] - 1)]) gw(x + s/2, y, 'y', -1); if(!on[(c[0] - 1) + ',' + c[1]]) gw(y + s/2, x, 'x', -1); if(!on[(c[0] + 1) + ',' + c[1]]) gw(y + s/2, x + s, 'x', 1); });
      if(sh.door){ var dx = [0, 1, 0, -1][sh.door.s], dy = [-1, 0, 1, 0][sh.door.s], px = sh.x + (sh.door.x + .5 + dx*.5)*sh.cs, py = sh.y + (sh.door.y + .5 + dy*.5)*sh.cs; S.box(px - (dy ? 6 : 1.2), px + (dy ? 6 : 1.2), 0, 24, py - (dx ? 6 : 1.2), py + (dx ? 6 : 1.2), '#7a4a2a'); }
      sh.chim.forEach(function(c){ chimney([sh.x + (c[0] + .5)*sh.cs, sh.y + (c[1] + .5)*sh.cs], 88); }); shadow(x0, y0, x1 - x0, y1 - y0, 70); bulbs(x0, y0, x1 - x0, y1 - y0, 38); labels.push({x:h.x + h.w/2, y:h.y + h.h/2, h:98, t:'🏡 ' + (window.Tags ? Tags.who(h.kid) : ''), key:'house:' + h.kid});
    } else { house(h, 42, 34, side); chimney(Life.chim(h), 82); }
    // the mailbox, with the number
    var mx = h.x + h.w/2 + 26, my = side > 0 ? 392 : 490; S.box(mx - 1.5, mx + 1.5, 0, 13, my - 1.5, my + 1.5, '#6b4423'); S.box(mx - 5, mx + 5, 13, 21, my - 7, my + 7, h.ours ? '#c2405f' : '#4a78c2'); labels.push({x:h.x + h.w/2, y:side > 0 ? h.y + h.h : h.y, h:34, no:no, m:420});
  });

  /* ---- Market Street ---- */
  PLACES.forEach(function(p){
    var x = p.x, y = p.y, w = p.w, d = p.h, front = p.stop[1] > p.y ? 1 : -1, fy = front > 0 ? y + d : y, cx = x + w/2, L = 0, k;
    if(p.id === 'school'){ shadow(x, y, w, d, 80); S.box(x, x + w, 0, 58, y, y + d, '#d9826b'); wins(x, y, w, d, 0, 58); S.gable(x, x + w, 58, 34, y, y + d, roofC(p.roof), '#d9826b'); S.box(cx - 20, cx + 20, 0, 108, fy - 20, fy + 6, '#e8d9bd'); S.pyramid(cx - 24, cx + 24, 108, 28, fy - 24, fy + 10, roofC(p.roof)); S.ball(cx, 95, fy + 7, 7, '#ffcf3f'); door(cx, fy + 6, front, '#3f6fb0'); S.cone(x + w + 0, 0, 96, fy - 6, 1.6, 1.2, '#cfd6db', 6); S.box(x + w, x + w + 26, 76, 92, fy - 6.5, fy - 5.5, '#4f8dff'); L = 146; }
    else if(p.id === 'church'){ shadow(x, y, w, d, 90); S.box(x + 20, x + w - 20, 0, 56, y, y + d - 30, '#f7f3ea'); S.gable(x + 20, x + w - 20, 56, 44, y, y + d - 30, roofC('#8a8f9a'), '#f7f3ea'); S.box(cx - 24, cx + 24, 0, 100, y + d - 40, y + d, '#fbf8f1'); S.pyramid(cx - 27, cx + 27, 100, 62, y + d - 43, y + d + 3, roofC('#7a8090', .5)); S.box(cx - 1.6, cx + 1.6, 158, 184, y + d - 22, y + d - 19, '#ffcf3f'); S.box(cx - 8, cx + 8, 171, 174.5, y + d - 22, y + d - 19, '#ffcf3f'); S.em = 2; S.disc(0, 0, 0, '#ffffff'); for(k=0; k<3; k++){ S.box(x + 18, x + 20, 16, 42, y + 30 + k*46, y + 46 + k*46, ['#e86a8f', '#4f8dff', '#ffcf3f'][k]); S.box(x + w - 20, x + w - 18, 16, 42, y + 30 + k*46, y + 46 + k*46, ['#ffcf3f', '#e86a8f', '#4f8dff'][k]); } S.em = 0; door(cx, fy, front, '#8a4a2a'); bulbs(x + 20, y, w - 40, d - 30, 56); L = 196; }
    else if(p.id === 'grocery'){ shadow(x, y, w, d, 50); S.box(x, x + w, 0, 52, y, y + d, '#f2ead8'); S.box(x - 3, x + w + 3, 52, 60, y - 3, y + d + 3, xm ? '#ffffff' : '#2f8f4e'); S.em = 2; S.box(x + 16, x + w - 16, 6, 32, fy, fy + 1.5, '#bfe6ff'); S.em = 0; for(k=0; k<11; k++) S.box(x + 10 + k*(w - 20)/11, x + 10 + (k + 1)*(w - 20)/11, 34, 38, fy, fy + 20, k % 2 ? '#2f8f4e' : '#ffffff'); bulbs(x, y, w, d, 58); L = 74; }
    else if(p.id === 'dentist'){ shadow(x, y, w, d, 50); S.box(x, x + w, 0, 46, y, y + d, '#e8fbfa'); wins(x, y, w, d, 0, 46); S.gable(x, x + w, 46, 26, y, y + d, roofC(p.roof), '#e8fbfa'); door(cx, fy, front, '#2f8f8a'); S.ball(cx - 6, 88, fy + 12, 9, '#ffffff', 8, 6, 0, 1, 12, 7); S.ball(cx + 6, 88, fy + 12, 9, '#ffffff', 8, 6, 0, 1, 12, 7); S.cone(cx - 7, 66, 84, fy + 12, 2, 6, '#ffffff'); S.cone(cx + 7, 66, 84, fy + 12, 2, 6, '#ffffff'); bulbs(x, y, w, d, 44); L = 112; }
    else if(p.id === 'icecream'){ shadow(x, y, w, d, 50); S.box(x, x + w, 0, 44, y, y + d, '#fff0f6'); S.box(x - 3, x + w + 3, 44, 52, y - 3, y + d + 3, xm ? '#ffffff' : '#ff9cc2'); S.em = 2; S.box(x + 12, x + w - 12, 8, 32, fy - 1.5, fy, '#bfe6ff'); S.em = 0; for(k=0; k<7; k++) S.box(x + k*w/7, x + (k + 1)*w/7, 34, 38, fy - 18, fy, k % 2 ? '#ff9cc2' : '#ffffff'); S.cone(cx, 52, 92, y + d/2, 3, 17, '#e8b06a', 10); S.ball(cx, 100, y + d/2, 19, '#ff8fb8'); S.ball(cx, 120, y + d/2, 14, '#fff3d6'); S.ball(cx, 135, y + d/2, 5, '#e8334a'); bulbs(x, y, w, d, 50); L = 152; }
    else if(p.id === 'gas'){ F.flat(x, y, w, d, '#a3aab0'); [[30, 20], [180, 20], [30, 100], [180, 100]].forEach(function(q){ S.box(x + q[0], x + q[0] + 6, 0, 56, y + q[1], y + q[1] + 6, '#e8e8ec'); }); S.box(x + 14, x + 204, 56, 66, y + 6, y + 118, '#ffffff', 1); S.box(x + 13, x + 205, 58, 63, y + 5, y + 119, '#e84a4a'); [60, 140].forEach(function(q){ S.box(x + q, x + q + 14, 0, 28, y + 52, y + 74, '#f2f2f4'); S.box(x + q - .5, x + q + 14.5, 18, 26, y + 51, y + 75, '#e84a4a'); }); L = 82; }
    else if(p.id === 'cars'){ shadow(x, y, w, d, 56); S.box(x, x + w, 0, 6, y, y + d, '#e8ecef'); S.box(x, x + w, 6, 50, y, y + d - 14, '#eef3f6'); S.em = 2; S.box(x + 6, x + w - 6, 5, 42, fy - 14, fy, '#bfe6ff'); S.em = 0; for(k=0; k<=5; k++) S.box(x + k*(w - 4)/5, x + k*(w - 4)/5 + 4, 0, 46, fy - 3, fy + 1, '#ffffff'); S.box(x - 4, x + w + 4, 46, 58, y - 4, fy + 6, xm ? '#ffffff' : p.roof); S.box(cx - 62, cx + 62, 58, 84, fy - 4, fy, '#d9302f'); S.box(cx - 58, cx + 58, 62, 80, fy - .5, fy + .8, '#ffffff'); door(cx, fy + 1, front, '#2a5a9a'); bulbs(x, y, w, d + 2, 58); labels.push({x:cx, y:fy + 2, h:71, sign:'CARS', a:-Math.PI/2, m:900, big:1});
      var q0 = Garage.YARD; F.flat(q0.x, q0.y, q0.w, q0.h, '#aab1b7'); [0, 1, 2, 3].forEach(function(i){ F.flat(q0.x + 6 + i*42, q0.y + 26, 2, 76, '#ffffff'); }); for(k=0; k<12; k++) S.quad([q0.x + k*11.7,42,q0.y + 6],[q0.x + k*11.7 + 8,42,q0.y + 6],[q0.x + k*11.7 + 4,33,q0.y + 6],[q0.x + k*11.7 + 4,33,q0.y + 6],[0,0,1],rgb(['#ff4d4d', '#ffd23f', '#4fa8ff', '#4fd06a'][k % 4])); S.box(q0.x - 1, q0.x + 1.5, 0, 44, q0.y + 5, q0.y + 7, '#ffffff'); S.box(q0.x + q0.w - 1.5, q0.x + q0.w + 1, 0, 44, q0.y + 5, q0.y + 7, '#ffffff'); L = 104; }
    else if(p.id === 'gym'){ shadow(x, y, w, d, 60); S.box(x, x + w, 0, 52, y, y + d, '#f3ece0'); wins(x, y, w, d, 0, 52, 'n'); S.gable(x, x + w, 52, 30, y, y + d, roofC(p.roof), '#f3ece0'); S.em = 2; S.box(x + 16, cx - 26, 8, 38, fy - 1, fy + 1.2, '#bfe6ff'); S.box(cx + 26, x + w - 16, 8, 38, fy - 1, fy + 1.2, '#bfe6ff'); S.em = 0; S.box(x - 1, x + w + 1, 3, 7, fy, fy + 1.6, '#2b3138'); S.box(cx - 60, cx + 60, 46, 66, fy + 1, fy + 5, '#2b3138'); S.box(cx - 57, cx + 57, 48.5, 63.5, fy + 4.6, fy + 5.6, '#ffffff'); door(cx, fy + 1, front, '#2b3138');
      ['#f6f6f2', '#9aa0a8', '#ffd23f', '#ff8a2f', '#2f9a55'].forEach(function(c, i){ S.box(x + 26 + i*12, x + 32 + i*12, 12, 34, fy + 1.2, fy + 2.4, c); S.box(x + w - 86 + i*12, x + w - 80 + i*12, 12, 34, fy + 1.2, fy + 2.4, c); }); bulbs(x, y, w, d, 52); labels.push({x:cx, y:fy + 6, h:56, sign:window.Gym ? Gym.sign() : 'GYM', a:-Math.PI/2, m:900, big:1}); L = 100; }
    else if(p.id === 'records'){ shadow(x, y, w, d, 52); S.box(x, x + w, 0, 46, y, y + d, '#a8523c'); for(k=1; k<6; k++) S.box(x - .6, x + w + .6, k*8 - .5, k*8, y - .6, y + d + .6, '#8f412d'); S.box(x - 3, x + w + 3, 46, 53, y - 3, y + d + 3, xm ? '#ffffff' : '#2f8f8a');
      S.em = 2; S.box(x + 12, cx - 20, 8, 32, fy - 1.6, fy, '#ffe3a8'); S.box(cx + 20, x + w - 12, 8, 32, fy - 1.6, fy, '#ffe3a8'); S.em = 0; ['#1d2f4a', '#b8691f', '#7a4a1f', '#4f7a52'].forEach(function(c, i){ var q = i < 2 ? x + 20 + i*24 : cx + 26 + (i - 2)*24; S.box(q, q + 17, 11, 28, fy - 2.6, fy - 1.6, c); S.box(q + 4, q + 13, 15, 24, fy - 3.2, fy - 2.6, '#ffe08a'); });
      for(k=0; k<8; k++) S.box(x + k*w/8, x + (k + 1)*w/8, 34, 38, fy - 16, fy, ['#e9b44c', '#c8553d', '#f3d9a0', '#2f8f8a'][k % 4]); door(cx, fy, front, '#c8553d');
      S.box(cx - 3, cx + 3, 53, 66, y + 22, y + 28, '#3a3f47'); S.ball(cx, 96, y + 25, 34, '#17181c', 20, 9, 0, 1, 34, 3.4); S.ball(cx, 96, y + 23.6, 24, '#2d3037', 18, 8, 0, 1, 24, 3.4); S.em = 1; S.ball(cx, 96, y + 22, 12, '#e9b44c', 14, 8, 0, 1, 12, 3.4); S.em = 0; S.ball(cx, 96, y + 20, 2.6, '#17181c', 8, 6, 0, 1, 2.6, 2.4);
      bulbs(x, y, w, d, 50); S.box(cx - 46, cx + 46, 39, 50, fy - 5, fy - 3, '#f3d9a0'); labels.push({x:cx, y:fy - 6, h:44.5, sign:'RECORDS', a:Math.PI/2, m:900, big:1}); L = 140; }
    else if(p.id === 'salon'){ shadow(x, y, w, d, 50); S.box(x, x + w, 0, 42, y, y + d, '#fdf3fb'); S.box(x - 3, x + w + 3, 42, 49, y - 3, y + d + 3, xm ? '#ffffff' : p.roof); S.em = 2; [[x + 8, cx - 16], [cx + 16, x + w - 8]].forEach(function(q){ S.box(q[0], q[1], 8, 30, fy - 1, fy + 1.2, '#ffe0f4'); }); S.em = 0;
      for(k=0; k<6; k++) S.box(x + k*w/6, x + (k + 1)*w/6, 32, 36, fy, fy + 16, k % 2 ? '#ffffff' : '#c86bd0'); door(cx, fy + 1, front, '#8a3f92'); S.box(cx - 40, cx + 40, 48, 64, fy - 4, fy, '#8a3f92'); S.box(cx - 37, cx + 37, 50, 62, fy - .4, fy + .8, '#ffffff'); S.cone(x + w + 5, 6, 34, fy + 4, 3.4, 3.4, '#ffffff', 10); for(k=0; k<4; k++) S.cone(x + w + 5, 9 + k*7, 12 + k*7, fy + 4, 3.7, 3.7, k % 2 ? '#d93a36' : '#3f7fd0', 10); S.ball(x + w + 5, 36, fy + 4, 4, '#ffd23f', 8, 6);
      S.stick([cx - 14, 66, fy - 2], [cx + 10, 90, fy - 2], 2, '#c3cad0'); S.stick([cx + 14, 66, fy - 2], [cx - 10, 90, fy - 2], 2, '#c3cad0'); S.ball(cx - 17, 63, fy - 2, 5, '#ff6f9c', 9, 6); S.ball(cx + 17, 63, fy - 2, 5, '#ff6f9c', 9, 6); bulbs(x, y, w, d, 46); labels.push({x:cx, y:fy + 2, h:55.5, sign:'SALON', a:-Math.PI/2, m:900, big:1}); L = 104; }
    else if(p.id === 'police'){ shadow(x, y, w, d, 50); S.box(x, x + w, 0, 46, y, y + d, '#eef1f6'); S.box(x - .8, x + w + .8, 0, 10, y - .8, y + d + .8, '#2d4a86'); S.box(x - 3, x + w + 3, 46, 53, y - 3, y + d + 3, xm ? '#ffffff' : p.roof); S.em = 2; [[x + 12, cx - 20], [cx + 20, x + w - 12]].forEach(function(q){ S.box(q[0], q[1], 15, 33, fy - 1, fy + 1.2, '#bfe6ff'); }); S.em = 0;
      for(k=0; k<4; k++){ S.box(x + 19 + k*8, x + 20.4 + k*8, 15, 33, fy + 1, fy + 2.4, '#5f6a74'); } door(cx, fy + 1, front, '#2d4a86'); S.box(cx - 50, cx + 50, 50, 68, fy - 4, fy, '#2d4a86'); S.box(cx - 47, cx + 47, 52, 66, fy - .4, fy + .8, '#ffffff'); S.em = 3; S.ball(cx - 62, 57, fy - 6, 4, '#4f8dff', 9, 6); S.ball(cx + 62, 57, fy - 6, 4, '#ff5a5a', 9, 6); S.em = 0; F.flat(x + w + 4, y - 2, 46, d + 14, '#8a939b'); bulbs(x, y, w, d, 46); labels.push({x:cx, y:fy + 2, h:59, sign:'POLICE', a:-Math.PI/2, m:900, big:1}); L = 80; }
    else if(p.id === 'airport'){ shadow(x, y, w, d, 50); S.box(x, x + w, 0, 40, y, y + d, '#eef3f6'); S.box(x - 3, x + w + 3, 40, 47, y - 3, y + d + 3, xm ? '#ffffff' : p.roof); S.em = 2; [[x + 12, cx - 22], [cx + 22, x + w - 12]].forEach(function(q){ S.box(q[0], q[1], 8, 32, fy - 1, fy + 1.2, '#bfe6ff'); S.box(q[0], q[1], 8, 32, y - 1.2, y + 1, '#bfe6ff'); }); S.em = 0; door(cx, fy + 1, front, '#2f6f95'); S.box(cx - 66, cx + 66, 47, 66, fy - 4, fy, '#2f6f95'); S.box(cx - 63, cx + 63, 49, 64, fy - .4, fy + .8, '#ffffff');
      S.cone(x + 26, 40, 96, y + 40, 15, 12, '#dfe6ea', 10); S.em = 2; S.cone(x + 26, 96, 111, y + 40, 15, 20, '#8fd0ee', 10); S.em = 0; S.cone(x + 26, 111, 115, y + 40, 22, 20, xm ? '#ffffff' : '#c2405f', 10); S.stick([x + 26, 115, y + 40], [x + 26, 132, y + 40], .7, '#8a939b'); S.em = 3; S.ball(x + 26, 133, y + 40, 2, '#ff4d4d', 8, 6); S.em = 0; bulbs(x, y, w, d, 47); labels.push({x:cx, y:fy + 2, h:56.5, sign:'AIRPORT', a:-Math.PI/2, m:900, big:1}); L = 78; }
    else { // the park
      F.flat(x, y, w, d, xm ? '#dceaf0' : '#86d064'); for(k=0; k<12; k++) F.disc(x + k*24, y + 140 + Math.sin(k*.5)*26, 13, '#e8d7a8', 0, 9); F.disc(x + 180, y + 205, 54, '#d8caa0', 0, 20, 34); F.disc(x + 180, y + 205, 49, '#4fb3d6', 0, 20, 29);
      if(window.Play){ var W = Play.SW, Q = Play.SL, E = Play.SE, R = Play.ME, u, n = LOW ? 8 : 16; F.flat(x + 8, y + 12, 246, 68, xm ? '#cfe0ea' : '#d9b98a', .4);
        [2078, 2170].forEach(function(a){ [-1, 1].forEach(function(q){ S.stick([a, 0, W.y + q*17], [a, W.h + 1, W.y], 1.5, '#c0504d'); }); S.stick([a, 16, W.y - 11], [a, 16, W.y + 11], .9, '#c0504d'); }); S.stick([2076, W.h + 1, W.y], [2172, W.h + 1, W.y], 1.7, '#c0504d');
        [[Q.x1, -10], [Q.x2, -10], [Q.x1, 10], [Q.x2, 10]].forEach(function(q){ S.stick([q[0], 0, Q.y + q[1]], [q[0], 74, Q.y + q[1]], 1.3, '#4a78c2'); }); S.box(Q.x1 - 1, Q.x2 + 1, Q.h - 2, Q.h, Q.y - 10, Q.y + 10, '#4a78c2'); [-10, 10].forEach(function(z){ S.stick([Q.x1, 60, Q.y + z], [Q.x2, 60, Q.y + z], .9, '#ffcf3f'); }); S.cone((Q.x1 + Q.x2)/2, 73, 90, Q.y, 18, 0, xm ? '#ffffff' : '#e8334a', 4);
        [-6.5, 6.5].forEach(function(z){ S.stick([Q.x0 + 1, 0, Q.y + z], [Q.x1, Q.h + 13, Q.y + z], 1.1, '#e8334a'); }); for(k=1; k<8; k++) S.stick([mix_(Q.x0 + 1, Q.x1, k/8*.79), k*6, Q.y - 6.5], [mix_(Q.x0 + 1, Q.x1, k/8*.79), k*6, Q.y + 6.5], .8, '#ffffff');
        for(k=0; k<n; k++){ u = k/n; var x0 = mix_(Q.x2, Q.x3, u), x1 = mix_(Q.x2, Q.x3, (k + 1)/n), h0 = Play.chute(u), h1 = Play.chute((k + 1)/n), nl = Math.hypot(x1 - x0, h1 - h0), nn = [(h0 - h1)/nl, (x1 - x0)/nl, 0]; S.quad([x0,h0,Q.y - 7.5], [x1,h1,Q.y - 7.5], [x1,h1,Q.y + 7.5], [x0,h0,Q.y + 7.5], nn, rgb('#ffcf3f')); S.quad([x0,h0 - 1.5,Q.y - 7.5], [x1,h1 - 1.5,Q.y - 7.5], [x1,h1 - 1.5,Q.y + 7.5], [x0,h0 - 1.5,Q.y + 7.5], [0,-1,0], rgb('#e0a020')); [-1, 1].forEach(function(q){ S.quad([x0,h0 - 1.5,Q.y + q*7.5], [x1,h1 - 1.5,Q.y + q*7.5], [x1,h1 + 5,Q.y + q*8.2], [x0,h0 + 5,Q.y + q*8.2], [0,0,q], rgb('#ff9a2f')); S.stick([x0,h0 + 5,Q.y + q*8.2], [x1,h1 + 5,Q.y + q*8.2], .8, '#ffb84d'); }); }
        S.stick([Q.x3 - 26, 0, Q.y], [Q.x3 - 26, Play.chute(.63) - 1, Q.y], 1.4, '#4a78c2'); S.box(E.x - 3, E.x + 3, 0, E.h - 1, E.y - 7, E.y + 7, '#4a78c2'); F.disc(R.x, R.y, 32, xm ? '#cfe0ea' : '#d9b98a', .4, 18); F.disc(E.x, E.y, 26, xm ? '#cfe0ea' : '#d9b98a', .4, 18, 14); }
      [[14, 188], [250, 6], [12, 238], [22, 118]].forEach(function(q){ tree(x + q[0], y + q[1], 1); }); goal(2316, 1005, 80, Math.PI); L = 60; for(k=x; k<x + w; k+=26) S.box(k, k + 3, 0, 14, y + d - 3, y + d, '#ffffff'); S.box(x, x + w, 9, 11, y + d - 2.4, y + d - .6, '#ffffff'); }
    labels.push({x:cx, y:p.id === 'church' ? y + d - 20 : y + d/2, h:L, t:p.ic, key:'place:' + p.id});
  });
  function goal(x, y, w, a){ S.at(x, y, a); S.stick([0,0,-w/2],[0,30,-w/2],1.6,'#ffffff'); S.stick([0,0,w/2],[0,30,w/2],1.6,'#ffffff'); S.stick([0,30,-w/2],[0,30,w/2],1.6,'#ffffff'); for(var q=-w/2; q<=w/2; q+=w/8) S.stick([0,30,q],[-22,0,q],.5,'#dfe6ea'); for(q=0; q<4; q++) S.stick([-q*5.5,30-q*7.5,-w/2],[-q*5.5,30-q*7.5,w/2],.5,'#dfe6ea'); S.off(); }
  function tree(x, y, s){ H.disc(x - 8*s, y - 6*s, 26*s, [.24, 0, 0], 0, 9); trees.push([x, y, s]); }
  City.trees().forEach(function(q){ tree(q[0], q[1], q[2]); });

  /* ---- a garage beside each girl's house ---- */
  if(window.Garage) Garage.spots().forEach(function(q){ var x = q.x, y = q.y, w = q.w, d = q.h; shadow(x, y, w, d, 56); S.box(x, x + w, 0, 38, y, y + d, q.c); S.gable(x, x + w, 38, 22, y, y + d, roofC(q.roof), q.c); S.box(x + 8, x + w - 8, 0, 31, y - 1.6, y, '#f4efe4'); for(var k=1; k<4; k++) S.box(x + 8, x + w - 8, k*7.8 - .5, k*7.8 + .5, y - 2, y, '#c9c1b0'); S.em = 2; for(k=0; k<3; k++) S.box(x + 16 + k*19, x + 28 + k*19, 24.6, 29.6, y - 2.2, y, '#a9d8f2'); S.em = 0; wins(x, y + 20, w, d - 20, 0, 38, 'n'); bulbs(x, y, w, d, 38); labels.push({x:x + w/2, y:y + 10, h:70, t:'🔧', key:'garage:' + q.id, m:520}); });

  /* ---- what the children have built ---- */
  var C = City.city(), gr = City.growing(); Object.keys(City.LOTS).forEach(function(id){
    var l = City.LOTS[id], k = C.lots[id], tops = 0; if(!k){ if(!City.open(id)) return; F.flat(l.x, l.y, l.w, l.h, xm ? '#e9e2d2' : '#cdb487'); F.flat(l.x + 8, l.y + 8, l.w - 16, l.h - 16, xm ? '#f3eee2' : '#dcc79b'); [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(function(q){ S.box(l.x + q[0]*(l.w - 5), l.x + q[0]*(l.w - 5) + 5, 0, 16, l.y + q[1]*(l.h - 5), l.y + q[1]*(l.h - 5) + 5, '#ff7a2f'); }); S.box(l.x + l.w/2 - 34, l.x + l.w/2 + 34, 14, 38, l.y + l.h/2 - 1, l.y + l.h/2 + 1, '#ffffff'); S.box(l.x + l.w/2 - 30, l.x + l.w/2 - 27, 0, 14, l.y + l.h/2 - 1, l.y + l.h/2 + 1, '#8a6a3a'); S.box(l.x + l.w/2 + 27, l.x + l.w/2 + 30, 0, 14, l.y + l.h/2 - 1, l.y + l.h/2 + 1, '#8a6a3a'); labels.push({x:l.x + l.w/2, y:l.y + l.h/2, h:26, t:'🏗️ Empty lot', m:700}); return; }
    F.flat(l.x, l.y, l.w, l.h, k === 'garden' || k === 'zoo' || k === 'homes' ? (xm ? '#dceaf0' : '#86d064') : '#cfd3d6'); if(gr && gr.id === id) return;
    City.parts(k, l).forEach(function(p){ var x1 = p.x + p.w, y1 = p.y + p.h; if(p.flat === 1){ F.flat(p.x, p.y, p.w, p.h, p.c); return; } if(p.flat === 2){ F.flat(p.x, p.y, p.w, p.h, p.c); return; } S.em = p.em || 0; S.box(p.x, x1, p.z0, p.z1, p.y, y1, p.c, p.z0 > 0); S.em = 0; if(p.z1 > 24) shadow(p.x, p.y, p.w, p.h, p.z1); tops = Math.max(tops, p.z1);
      if(p.win) wins(p.x, p.y, p.w, p.h, 0, p.z1); if(p.t === 'gable'){ var ri = Math.min(40, Math.min(p.w, p.h)*.36); S.gable(p.x, x1, p.z1, ri, p.y, y1, roofC(p.r), p.c); tops = Math.max(tops, p.z1 + ri); } else if(p.t === 'flat' && p.r !== p.c) S.box(p.x - 2, x1 + 2, p.z1, p.z1 + 5, p.y - 2, y1 + 2, roofC(p.r, .6)); if(p.door) door(p.x + p.w/2, y1, 1); });
    if(k === 'stadium'){ var fx = l.x + 40, fy = l.y + 34, fw = l.w - 80, fh = l.h - 68, m = fx + fw/2; [[fx, fy, fw, 2], [fx, fy + fh - 2, fw, 2], [fx, fy, 2, fh], [fx + fw - 2, fy, 2, fh], [m - 1, fy, 2, fh]].forEach(function(q){ F.flat(q[0], q[1], q[2], q[3], '#ffffff'); }); F.disc(m, fy + fh/2, 24, '#ffffff', 0, 24); F.disc(m, fy + fh/2, 22, '#58b04a', 0, 24); goal(l.x + 44, l.y + l.h/2 + 12, 62, 0); goal(l.x + l.w - 44, l.y + l.h/2 + 12, 62, Math.PI);
      var crowd = ['#e86a8f', '#5b7db8', '#ffd23f', '#9d8cff', '#ff9a5c', '#ffffff']; for(i=0; i<(LOW ? 40 : 110); i++){ var row = i % 3, cxx = l.x + 44 + row*3 + Math.floor(i/3)*(LOW ? 20 : 7.6); if(cxx > l.x + l.w - 48) continue; S.box(cxx, cxx + 6, 46 - row*13, 56 - row*13, l.y + row*10 + 2, l.y + row*10 + 7, crowd[(i*7 + (i >> 2)) % 6]); S.ball(cxx + 3, 60 - row*13, l.y + row*10 + 4.5, 3.4, ['#f7dcc6', '#c68a5e', '#8d5a3b'][(i*5 + (i >> 1)) % 3], 5, 4); } }
    if(k === 'zoo'){ // a giraffe, a lion and a penguin
      S.at(l.x + 70, l.y + 60, .4); S.box(-14, 14, 22, 36, -6, 6, '#f0b84a'); [[-12, -5], [10, -5], [-12, 3], [10, 3]].forEach(function(q){ S.box(q[0], q[0] + 3, 0, 22, q[1], q[1] + 3, '#e0a53a'); }); S.stick([12,34,0],[24,74,0],3.4,'#f0b84a'); S.box(20, 36, 72, 80, -4, 4, '#f0b84a'); S.box(-6, 0, 30, 36.4, -6.4, 6.4, '#a8682a'); S.box(4, 9, 25, 32, -6.4, 6.4, '#a8682a');
      S.at(l.x + l.w/2 + 80, l.y + 60, 2.6); S.box(-14, 12, 10, 22, -6, 6, '#e0a24a'); [[-12, -5], [8, -5], [-12, 3], [8, 3]].forEach(function(q){ S.box(q[0], q[0] + 4, 0, 10, q[1], q[1] + 3, '#d0923a'); }); S.ball(16, 24, 0, 12, '#9a5a24'); S.ball(22, 24, 0, 8, '#e8b35a');
      S.at(l.x + 90, l.y + l.h/2 + 60, 0); [0, 22].forEach(function(q){ S.ball(q, 9, 0, 6, '#22262e', 7, 5, 0, 1, 10, 6); S.ball(q + 2, 9, 0, 4.6, '#ffffff', 7, 5, 0, 1, 8, 5); S.ball(q, 21, 0, 5, '#22262e'); S.box(q + 4, q + 9, 20, 22, -1, 1, '#ff9a2f'); }); S.off(); }
    if(k === 'pets' && window.Pets){ var pw = l.w/2 - 84; S.at(l.x + 10 + pw*.35, l.y + 46, .7); Pets.mesh(S, 'puppy', 0); S.at(l.x + 10 + pw*.7, l.y + l.h - 50, 2.4); Pets.mesh(S, 'bunny', 0); S.at(l.x + l.w/2 + 13, l.y + l.h - 26, 0); S.ball(0, 58, 0, 5, '#ffffff', 10, 7, 0, 1, 4.4, 1.6); [[-6, 64], [-2.2, 67.5], [2.2, 67.5], [6, 64]].forEach(function(q){ S.ball(q[0], q[1], 0, 2, '#ffffff', 7, 5, 0, 1, 2.4, 1.4); }); [[-6, 12], [2, 18], [7, 9]].forEach(function(q, n){ S.ball(98 + q[0], q[1], -1.4, 2.4, ['#ff9a2e', '#ffd23f', '#ff6f9c'][n], 7, 5, 0, 1, 1.8, 1); }); S.off(); }
    if(k === 'garden') for(i=0; i<26; i++){ var gx = l.x + 16 + (i*47) % (l.w - 32), gy = l.y + 14 + (i*31) % (l.h - 28); S.box(gx - .8, gx + .8, 0, 12, gy - .8, gy + .8, '#3f8f45'); S.ball(gx, 13, gy, 4.4, ['#ffcf3f', '#ff6f9c', '#9d8cff', '#ff9a5c'][i % 4], 6, 4); }
    labels.push({x:l.x + l.w/2, y:l.y + l.h/2, h:tops + 34, t:City.KINDS[k].ic, key:'lot:' + id});
  });
  // the parking lots: a blue P on a post, flower beds beside the driveways, and lamps
  if(window.Park) Park.all().forEach(function(l){ var p = l.post, b = l.blue, s = l.st[b]; S.box(p[0] - 1.3, p[0] + 1.3, 0, 36, p[1] - 1.3, p[1] + 1.3, '#8a939b'); S.box(p[0] - 8, p[0] + 8, 34, 50, p[1] - 1.4, p[1] + 1.4, '#2f62d0'); [-1, 1].forEach(function(f){ [[-3.6, -1.2, 36.5, 47.5], [-1.2, 3.6, 45.2, 47.5], [-1.2, 3.6, 40.4, 42.6], [1.8, 4, 41.4, 46.6]].forEach(function(k){ var a = f > 0 ? k[0] : -k[1], e = f > 0 ? k[1] : -k[0]; S.box(p[0] + a, p[0] + e, k[2], k[3], p[1] + f*1.4 - .4, p[1] + f*1.4 + .4, '#ffffff'); }); }); labels.push({x:p[0], y:p[1], h:62, t:'🅿️', key:'parking:' + l.id, m:520}, {x:s.x, y:s.y, h:1, t:'♿', plain:1, m:420});
    var nx = Math.cos(s.a), ny = Math.sin(s.a), q = [s.x + nx*24, s.y + ny*24]; S.box(q[0] - 1, q[0] + 1, 0, 24, q[1] - 1, q[1] + 1, '#8a939b'); S.box(q[0] - 5, q[0] + 5, 20, 31, q[1] - 1.2, q[1] + 1.2, '#2f62d0');
    if(l.gate.length === 2 && l.mid.y && l.id !== 'airport'){ var g0 = l.gate[0], g1 = l.gate[1], gy = g0[1] < l.box[1] ? l.box[1] : l.box[3], x0 = g0[2] + 34, x1 = g1[0] - 8, n = 0; F.flat(x0, gy - 5, x1 - x0, 10, xm ? '#dfe9ee' : '#5fae48'); for(var x=x0 + 8; x<x1 - 4; x+=LOW ? 26 : 13) S.ball(x, 4, gy, 5.2, xm ? '#e9f1f5' : ['#4f9a45', '#ff8ab0', '#4f9a45', '#ffd23f'][n++ % 4], 6, 4); } });
  // signs where the town stops, for now
  City.edges().forEach(function(e){ S.box(e[0] - 34, e[0] - 31, 0, 44, e[1] - 1.5, e[1] + 1.5, '#8a6a3a'); S.box(e[0] + 31, e[0] + 34, 0, 44, e[1] - 1.5, e[1] + 1.5, '#8a6a3a'); S.box(e[0] - 40, e[0] + 40, 22, 48, e[1] - 2, e[1] + 2, '#ffd23f'); labels.push({x:e[0], y:e[1], h:58, t:'🏗️', key:'edge', m:800}); });

  /* ---- lemon trees, the pier, and Christmas ---- */
  F.flat(1598, 1024, 184, 66, '#8fb574'); for(i=0; i<4; i++){ var lx = 1624 + i*44; S.cone(lx, 0, 16, 1062, 3, 3, '#7a5230', 6, 0); S.ball(lx, 30, 1062, 17, '#3f8f45', 8, 6); for(var q=0; q<6; q++) S.ball(lx + Math.cos(q*2.4)*14, 26 + q*2.4, 1062 + Math.sin(q*2.4)*14, 3, '#ffe033', 5, 4); }
  for(i=0; i<=4; i++){ S.box(1598 + i*45.5, 1600 + i*45.5, 0, 56, 1024, 1026, '#ffffff'); S.box(1598 + i*45.5, 1600 + i*45.5, 0, 56, 1088, 1090, '#ffffff'); S.box(1598 + i*45.5, 1600 + i*45.5, 54, 56, 1024, 1090, '#ffffff'); } S.box(1598, 1782, 54, 56, 1024, 1026, '#ffffff'); S.box(1598, 1782, 54, 56, 1088, 1090, '#ffffff'); labels.push({x:1690, y:1057, h:74, t:'🍋', key:'lemons', m:800});
  S.box(2040, 2080, 0, 8, 1420, 1640, '#9b6a3c'); for(i=0; i<6; i++) S.box(2038 + (i % 2)*40, 2042 + (i % 2)*40, 0, 20, 1440 + i*36, 1444 + i*36, '#7a5230'); S.at(2125, 1560, -Math.PI/2); S.prism([[-44, 0], [36, 0], [58, 18], [-48, 18]], 17, '#ffffff', '#d9b27a'); S.box(-22, 6, 18, 36, -11, 11, '#e8f4fa'); S.box(-26, 10, 36, 39, -13, 13, '#e84a4a'); S.off(); labels.push({x:1900, y:1330, h:52, t:'⚓', key:'harbor'});
  if(xm){ var tx = 1300, ty = 1000; S.box(tx - 6, tx + 6, 0, 16, ty - 6, ty + 6, '#6b4423'); for(i=0; i<4; i++) S.cone(tx, 14 + i*28, 58 + i*30, ty, 50 - i*11, 6 - i, i % 2 ? '#2f7f45' : '#256b39', 10); S.em = 3; for(i=0; i<(LOW ? 26 : 54); i++){ var u = i/54*(LOW ? 2 : 1), r = 50*(1 - u) + 4; S.ball(tx + Math.cos(i*2.4)*r, 20 + u*118, ty + Math.sin(i*2.4)*r, 3, ['#ff4d4d', '#ffd23f', '#4fd06a', '#4fa8ff', '#ff8ad0'][i % 5], 5, 4); } S.em = 1; S.ball(tx, 154, ty, 7, '#ffe27a'); S.em = 0;
    S.at(1592, 735, 0); S.box(-28, -25, 0, 30, -12, -9, '#7a5230'); S.box(25, 28, 0, 30, -12, -9, '#7a5230'); S.gable(-32, 32, 29, 16, -22, 10, '#9a6a40', '#7a5230', 3); S.box(-6, 6, 0, 6, -4, 4, '#e8c35a'); S.ball(0, 7, 0, 4, '#ffffff', 6, 4); S.em = 1; S.ball(0, 54, -4, 4, '#ffe27a'); S.em = 0; S.off(); }

  /* ---- lamps, lights and signs ---- */
  lampsAt = Life.lamps(); lampsAt.forEach(function(l){ S.cone(l[0], 0, 54, l[1], 2, 1.4, '#3a4450', 6, 0); S.em = 2; S.ball(l[0], 57, l[1], 5, '#f2f5f0', 7, 5); S.em = 0; });
  City.crossings().forEach(function(c){
    if(Object.keys(c.arm).length > 1){ plates.push({x:c.x - c.v.half - 14, y:c.y - c.h.half - 14, h:c.h.name, v:c.v.name}); S.cone(c.x - c.v.half - 14, 0, 50, c.y - c.h.half - 14, 1.3, 1.3, '#5d666d', 5, 0); }
    [['w', 1, 0], ['e', -1, 0], ['n', 0, 1], ['s', 0, -1]].forEach(function(q){ var r = c.arm[q[0]], ot = q[1] ? c.v : c.h, me_ = q[1] ? c.h : c.v, ang = Math.atan2(q[2], q[1]); if(!r) return;
      // x is the way you drive, z is to your right
      if(c.light){ var fx = ot.half + 14, rs = me_.half + 4, l0 = City.lane(me_, 0), zs = me_.n > 1 ? [City.lane(me_, 0), City.lane(me_, 1)] : [l0], key = 'gate' + [fx, rs, zs.join('_'), l0].join(), G_ = {x:c.x, y:c.y, a:ang, c:c, ax:q[1] ? 'h' : 'v', key:key, zs:zs, fx:fx, hx:c.x + fx*q[1] - zs[0]*q[2], hy:c.y + fx*q[2] + zs[0]*q[1]};
        if(!models[key]){ var M = new Mesh(); M.cone(fx, 0, 66, rs, 2.2, 1.6, '#4a535b', 9); M.ball(fx, 66, rs, 2.2, '#4a535b', 8, 6); M.stick([fx, 63.4, Math.min(l0, 0) - 4], [fx, 63.4, rs], 1.1, '#4a535b'); zs.forEach(function(z){ M.rbox(fx - 6, fx - 1.5, 38, 66, z - 5.5, z + 5.5, 2, '#ffcf33'); M.rbox(fx - 6.7, fx - 5, 39.4, 64.6, z - 4.4, z + 4.4, .8, '#20262c'); }); models[key] = M.done(); } gates.push(G_); }
      else if(q[1] ? c.sh : c.sv){ S.at(c.x, c.y, ang); var sx = -(ot.half + 36), sz = me_.half + 4; S.cone(sx, 0, 40, sz, 1.4, 1.4, '#8d98a2', 6, 0); S.part = 0; [[10.5, '#ffffff', 0], [9.2, '#d9302f', -.5]].forEach(function(o){ var n = 8, k; for(k=0; k<n; k++){ var a = (k + .5)/n*TAU, b = (k + 1.5)/n*TAU; S.tri([sx-1.6+o[2],42,sz],[sx-1.6+o[2],42+Math.sin(a)*o[0],sz+Math.cos(a)*o[0]],[sx-1.6+o[2],42+Math.sin(b)*o[0],sz+Math.cos(b)*o[0]],[-1,.3,0],rgb(o[1])); } }); S.off(); labels.push({x:c.x + sx*q[1] - sz*q[2], y:c.y + sx*q[2] + sz*q[1], h:42, sign:'STOP', a:ang, m:420}); } }); });
  ROADS.forEach(function(r){ if(!r.lim) return; [[.22, 1], [.72, -1]].forEach(function(q){ var u = (r.hor ? r.x1 : r.y1) + ((r.hor ? r.x2 : r.y2) - (r.hor ? r.x1 : r.y1))*q[0], a = r.hor ? (q[1] > 0 ? 0 : Math.PI) : (q[1] > 0 ? Math.PI/2 : -Math.PI/2), s = (r.half + 4)*q[1], x, y, n = 0; do { x = r.hor ? u : r.x1 - s; y = r.hor ? r.y1 + s : u; u += 34; } while(window.Park && Park.on(x, y, 46) && ++n < 14); S.at(x, y, a); S.cone(0, 0, 30, 0, 1.2, 1.2, '#8d98a2', 6, 0); S.box(-1.6, -.4, 26, 48, -8, 8, '#ffffff'); S.off(); labels.push({x:x, y:y, h:37, sign:r.lim, a:a, m:380}); }); });
  [-1, 1].forEach(function(s){ S.at(City.SCHOOL_X + s*26, 800 + s*49, s > 0 ? Math.PI : 0); S.cone(0, 0, 40, 0, 1.3, 1.3, '#8d98a2', 6, 0); S.stick([-1,33,0],[-1,51,0],6.4,'#c8f03a'); S.off(); labels.push({x:City.SCHOOL_X + s*26, y:800 + s*49, h:42, t:'🚸', m:420, plain:1}); });

  if(window.Train) Train.world(F, S, xm, LOW, trees, labels);

  /* ---- hills far away, and the sky ---- */
  for(i=0; i<16; i++) S.ball(-900 + i*380, -60, -1400 - (i % 3)*170, 390 + (i*53) % 160, xm ? ['#dfeaf2', '#cfdfe9'][i % 2] : ['#7fb98a', '#6aa97c'][i % 2], 9, 4, 0, .5, 210 + (i*67) % 130, 220);
  var K = new Mesh(); K.em = 4; for(i=0; i<20; i++){ var a = i/20*TAU, b = (i+1)/20*TAU, R = 2600, pa = function(t, h){ return [Math.cos(t)*R, h, Math.sin(t)*R]; }, lo = {s:0}, hi = {s:1}; [[-300, 60, lo, lo], [60, 900, lo, hi]].forEach(function(z){ var p = pa(a, z[0]), q = pa(b, z[0]), r = pa(b, z[1]), s = pa(a, z[1]), n = [0,1,0]; K.put(p,n,z[2]); K.put(q,n,z[2]); K.put(r,n,z[3]); K.put(p,n,z[2]); K.put(r,n,z[3]); K.put(s,n,z[3]); }); K.put(pa(a,900),[0,1,0],hi); K.put(pa(b,900),[0,1,0],hi); K.put([0,2200,0],[0,1,0],hi); }
  if(world) ['F', 'S', 'H', 'K'].forEach(function(k){ gl.deleteBuffer(world[k].b); });
  world = {F:F.done(), S:S.done(), H:H.done(), K:K.done()};
}

/* ============================ MODELS ============================ */
/* people are 1 tall. slots: 0 skin, 1 hair, 2 shirt, 3 hat, 4 scarf or apron, 5 trousers, 6 bicycle */
function personMesh(f, far){
  var xm = Life.white(), hat = f.santaHat ? 's' : f.hat ? 'c' : xm && f.beanie ? 'b' : '', key = ['p', f.style, f.kid ? 1 : 0, hat, f.beard ? 1 : 0, f.glasses ? 1 : 0, f.apron ? 1 : 0, f.mustache ? 1 : 0, xm && !f.apron ? 1 : 0, far ? 1 : 0, f.headOnly ? 1 : 0, f.plain ? 1 : 0, f.boy ? 1 : 0].join();
  if(models[key]) return models[key]; var M = new Mesh(), kid = f.kid, hr = kid ? .20 : .16, hy = kid ? .80 : .84, sk = {s:0}, ha = {s:1}, sh = {s:2}, lo = far, N = lo ? 8 : LOW ? 12 : 18, N2 = lo ? 6 : LOW ? 9 : 12, n = lo ? 6 : LOW ? 7 : 10, side, i, e = kid ? 1 : .82;
  /* a place on the head: up and sideways are angles, k is how far out */
  function at(up, sd, k){ return [Math.cos(up)*Math.cos(sd)*hr*k, hy + Math.sin(up)*hr*k, Math.cos(up)*Math.sin(sd)*hr*k]; }
  function dot(up, sd, k, r, c, ry, rz, a, b){ var p = at(up, sd, k); M.ball(p[0], p[1], p[2], r*hr, c, a || n, b || (lo ? 4 : 7), 0, 1, (ry || r)*hr, (rz || r)*hr); }
  function line(L, r, c){ for(var j=0; j<L.length - 1; j++) M.stick(L[j], L[j+1], r*hr, c); }
  for(side=-1; side<2; side+=2){
    M.part = side < 0 ? 1 : 2; M.lathe(0, side*.066, [[.04, .04], [.046, .12], [.052, .28], [.062, .43]], {s:5}, n); M.ball(.024, .038, side*.066, .088, '#5a3d2e', n, lo ? 4 : 6, 0, 1, .042, .052);
    M.part = side < 0 ? 3 : 4; M.lathe(0, side*.175, [[.034, .45], [.044, .52], [.05, .62], [.044, .685], [.02, .71], [0, .715]], sh, n); M.ball(0, .425, side*.177, .046, sk, n, lo ? 4 : 6); }
  M.part = 0; M.lathe(0, 0, [[0, .375], [.12, .385], [.152, .43], [.15, .5], [.135, .6], [.115, .68], [.06, .73], [0, .74]], sh, lo ? 8 : 14, .84, 1); if(!f.boy && (f.style === 'long' || f.style === 'braids' || f.style === 'pony' && kid)) M.lathe(0, 0, [[.215, .285], [.2, .33], [.165, .42], [.135, .5]], sh, lo ? 8 : 14); M.cone(0, .69, .77, 0, .055, .05, sk, 8, 0);
  if(f.headOnly) M.v = [];                                   // the gym makes its own body, with elbows and knees
  M.ball(0, hy, 0, hr, sk, N, N2, 0, 1, hr*.97, hr*.96);
  // the face looks along x
  for(side=-1; side<2; side+=2){
    M.ball(-hr*.04, hy - hr*.06, side*hr*.95, hr*.17, sk, 7, 5, 0, 1, hr*.21, hr*.1);
    if(lo) dot(.05, side*.42, .96, .12, '#2a1f2e', .19*e, .13*e, 6, 4);
    else { dot(.05, side*.42, .87, .13, '#ffffff', .255*e, .19*e); dot(.04, side*.41, .945, .09, kid ? '#3f86c4' : '#7a5230', .19*e, .135*e); dot(.04, side*.405, .985, .07, '#1d1722', .125*e, .085*e); dot(.13*e, side*.405 + .06, 1.045, .035, '#ffffff', .05, .04, 6, 4);
      line([at(.36, side*.24, 1.0), at(.42, side*.42, 1.0), at(.37, side*.6, .99)], .035, {s:1, k:[.8, .8, .8]}); }
    dot(-.26, side*.72, .93, .09, {s:0, k:[1, .74, .72]}, .12, .15); }
  dot(-.13, 0, 1.0, .095, {s:0, k:[1, .93, .9]}, .085, .085);
  var smile = [], ns = lo ? 2 : 8; for(i=0; i<=ns; i++){ var u = i/ns*2 - 1; smile.push(at(-.52 + .17*u*u, u*.36, .995)); } line(smile, .036, '#a63f50');
  if(f.style !== 'bald'){ M.ball(-hr*.12, hy + hr*.10, 0, hr*1.09, ha, N, N2 - 2, 0, .415); M.ball(-hr*.32, hy + hr*.02, 0, hr*.96, ha, N, N2 - 2, 0, f.style === 'short' || f.style === 'spiky' ? .7 : .8); if(!hat && !lo) for(i=-2; i<3; i++) dot(.62 + (i % 2 ? .05 : 0), i*.30, 1.02, .16, ha, .2, .2, 8, 6); }
  else for(side=-1; side<2; side+=2) M.ball(-hr*.35, hy + hr*.02, side*hr*.8, hr*.3, ha, n, 5);
  if(f.style === 'long') M.ball(-hr*.62, hy - hr*.65, 0, hr*.5, ha, N, N2, 0, 1, hr*1.2, hr*.95); if(f.style === 'bob') M.ball(-hr*.3, hy - hr*.25, 0, hr*1.06, ha, N, N2 - 2, .3, .78);
  if(f.style === 'spiky' && !hat) for(i=0; i<(lo ? 6 : 13); i++){ var sa = i*2.4, sr = i ? .28 + .52*Math.sqrt(i/13) : 0, sx = Math.cos(sa)*sr*hr - hr*.15, sz = Math.sin(sa)*sr*hr; M.cone(sx, hy + hr*.72 - sr*hr*.35, hy + hr*1.52 - sr*hr*.4, sz, hr*.26, .002, ha, 5); }
  if(f.style === 'braids') for(side=-1; side<2; side+=2){ for(i=0; i<4; i++) M.ball(-hr*.25, hy - hr*(.35 + i*.42), side*hr*(1 + i*.05), hr*(.27 - i*.02), ha, n, 5); M.ball(-hr*.25, hy - hr*2, side*hr*1.18, hr*.14, '#ff6f9c', 6, 4); }
  if(f.style === 'bun') M.ball(-hr*.4, hy + hr*1.12, 0, hr*.46, ha, n, 6); if(f.style === 'pony'){ M.ball(-hr*1.12, hy + hr*.12, 0, hr*.2, '#ff6f9c', n, 5); M.ball(-hr*1.36, hy - hr*.22, 0, hr*.34, ha, n, 7, 0, 1, hr*.6); M.ball(-hr*1.42, hy - hr*.78, 0, hr*.22, ha, n, 6, 0, 1, hr*.5); } if(f.style === 'curly') for(i=0; i<11; i++) M.ball(-hr*.25 + Math.cos(i*.571)*hr*.72, hy + hr*.48 + Math.sin(i*1.9)*hr*.32, Math.sin(i*.571)*hr*.82, hr*.42, ha, n, lo ? 4 : 6);
  if(f.beard){ M.ball(hr*.42, hy - hr*.66, 0, hr*.62, ha, N, N2 - 2, 0, 1, hr*.5, hr*.66); line(smile.map(function(p){ return [p[0] + hr*.13, p[1], p[2]]; }), .04, '#a63f50'); } if(f.mustache) for(side=-1; side<2; side+=2) dot(-.30, side*.17, 1.0, .1, '#4a2f1a', .08, .19); if(f.apron) M.rbox(.10, .145, .32, .64, -.095, .095, .02, {s:4});
  if(f.glasses) for(side=-1; side<2; side+=2){ var ring = [], rn = lo ? 6 : 12; for(i=0; i<=rn; i++){ var a = i/rn*TAU, p = at(.05, side*.42, 1.1); ring.push([p[0], p[1] + Math.sin(a)*hr*.29, p[2] + Math.cos(a)*hr*.27]); } line(ring, .03, '#333333'); if(side > 0) line([at(.08, -.17, 1.12), at(.08, .17, 1.12)], .03, '#333333'); }
  if(hat){ M.ball(-hr*.08, hy + hr*.33, 0, hr*1.12, {s:3}, N, N2 - 2, 0, .5, hr*1.05); if(hat === 'c') M.ball(hr*.62, hy + hr*.42, 0, hr*.95, {s:3}, N, 6, 0, 1, hr*.09, hr*.8); else { M.lathe(-hr*.08, 0, [[hr*1.05, hy + hr*.27], [hr*1.2, hy + hr*.33], [hr*1.23, hy + hr*.43], [hr*1.18, hy + hr*.53], [hr*1.02, hy + hr*.58]], '#ffffff', N); if(hat === 's'){ M.lathe(-hr*.2, 0, [[hr*.85, hy + hr*1.0], [hr*.6, hy + hr*1.45], [hr*.12, hy + hr*2]], {s:3}, n); M.ball(-hr*.2, hy + hr*2.05, 0, hr*.28, '#ffffff', n, 6); } else M.ball(-hr*.08, hy + hr*1.48, 0, hr*.3, '#ffffff', n, 6); } }
  if(xm && !f.apron && !f.headOnly && !f.plain){ M.lathe(0, 0, [[.09, .665], [.13, .685], [.135, .71], [.11, .745]], {s:4}, lo ? 8 : 14); M.rbox(.10, .135, .5, .7, .02, .08, .015, {s:4}); }
  return models[key] = M.done();
}
/* cars are in map sizes, facing x. slots: 0 body, 1 brake lights, 2 left blinker, 3 right blinker, 4 fire lights */
function carMesh(k){
  var key = 'c' + k; if(models[key]) return models[key]; var M = new Mesh(), B = {s:0}, G = '#9fd4ee', s; M.soft = 4;
  function ends(x0, x1, z, y){ for(s=-1; s<2; s+=2){ M.em = 1; M.ball(x1 - .6, y + 1.6, s*(z - 3.4), 1.5, '#fff6c8', 10, 7, 0, 1, 2.2, 2.7); M.ball(x0 + .6, y + 1.6, s*(z - 3.2), 1.4, {s:1}, 10, 7, 0, 1, 1.9, 2.7); [x0 + .7, x1 - 1.6].forEach(function(x){ M.ball(x, y + 5.2, s*(z - 2.8), 1.3, {s:s < 0 ? 2 : 3}, 8, 6, 0, 1, 1, 1.9); }); M.em = 0; } }
  function wheels(xs, z, r){ xs.forEach(function(x){ M.wheel(x, r, z, r, 2, '#23272d'); M.wheel(x, r, -z, r, 2, '#23272d'); }); }
  if(k === 'car' || k === 'tree'){ M.hull([[-27, 7, 11.4, 8.6], [-26, 5, 14, 11.2], [-22, 4, 15.8, 12.7], [-8, 3.8, 16.2, 13.2], [8, 3.8, 15.9, 13.2], [18, 4, 14.6, 12.8], [24, 4.6, 12.8, 11.6], [26.6, 6, 10.8, 9.4], [27.4, 7.2, 9.4, 6.5]], B); M.hull([[-21, 13, 15.4, 8.8], [-18, 13, 19.4, 10.2], [-12.5, 13, 24.2, 10.7], [-3, 13, 25.2, 10.8], [4, 13, 23.6, 10.6], [9, 13, 19, 10.3], [13.6, 13, 15.6, 9.4]], G); M.hull([[-14.6, 22.6, 24.2, 8.6], [-11, 22.8, 26, 9.9], [-4, 23, 26.8, 10.2], [2, 22.8, 25.8, 9.8], [5.2, 22.2, 23.8, 8.6]], B);
    for(s=-1; s<2; s+=2){ M.stick([4.2,23.6,s*9.6],[12.4,15.2,s*10.2],.75,B); M.stick([-13,23.8,s*9.6],[-19.6,15.4,s*9.6],.9,B); M.stick([-4.6,24.4,s*10.3],[-4.8,15.4,s*11.3],.75,B); M.ball(7.4, 17.6, s*13.2, 1.5, B, 9, 6, 0, 1, 1.5, 1.9); M.ball(-8, 13.2, s*13.1, 1.4, '#e8ecef', 7, 5, 0, 1, .5, .4); } M.ball(27, 6.4, 0, .9, '#59626a', 10, 6, 0, 1, 1.1, 6); wheels([-15.5, 16], 11.8, 5.2); ends(-26.4, 26.4, 13, 9);
    if(k === 'tree'){ M.stick([18,31,0],[-20,31,0],1.6,'#7a4a2a'); [0, 1, 2].forEach(function(i){ var x = 14 - i*11; for(var q=0; q<7; q++){ var a = q/7*TAU, b = (q+1)/7*TAU, r = 5 + i*2; M.tri([x+3,31,0],[x-12,31+Math.sin(a)*r,Math.cos(a)*r],[x-12,31+Math.sin(b)*r,Math.cos(b)*r],[0,Math.sin(a),Math.cos(a)],rgb('#2f8f4e')); } }); } }
  else if(k === 'cop'){ var NV = '#22345f'; M.hull([[-29, 7, 12, 9], [-28, 5, 14.4, 11.6], [-23, 4, 15.4, 12.8], [-8, 3.8, 15.6, 13.2], [8, 3.8, 15.4, 13.2], [20, 4, 14.4, 12.8], [27, 4.6, 12.8, 11.4], [29, 6, 11, 9]], NV); M.box(-12, 9, 5.5, 14.6, -13.7, 13.7, '#ffffff'); M.hull([[-20, 13, 15, 8.6], [-16, 13, 20, 10], [-9, 13, 24, 10.6], [0, 13, 24, 10.6], [6, 13, 21, 10.2], [13, 13, 15.4, 9.4]], G); M.hull([[-12, 22, 23.6, 9], [-8, 22.4, 25, 10], [0, 22.4, 24.8, 9.9], [3, 21.8, 23.2, 8.8]], '#ffffff');
    M.box(-6.5, -1.5, 24.6, 26, -9.5, 9.5, '#2b3138'); M.em = 1; M.box(-6, -2, 26, 29, -9, -.6, {s:4}); M.box(-6, -2, 26, 29, .6, 9, {s:5}); M.em = 0; for(s=-1; s<2; s+=2){ M.stick([5,23,s*9.4],[12,15.2,s*10],.75,'#ffffff'); M.stick([-3.6,24,s*10.2],[-3.8,15,s*11.4],.75,'#ffffff'); M.stick([-12,23,s*9.4],[-18,15.2,s*9.6],.9,'#ffffff'); M.ball(-1.5, 10, s*13.6, 2.6, '#ffd23f', 10, 6, 0, 1, 2.6, .5); } M.box(28, 31, 5, 10.5, -7, 7, '#2b3138'); wheels([-17, 18], 12, 5.4); ends(-28, 28.4, 13, 8.6); }
  else if(k === 'time' || k === 'timeo'){ var BK = '#2b3036'; M.hull([[-30, 7.4, 14.4, 10.6], [-28.4, 5, 16.2, 12.4], [-18, 4, 16.4, 13.2], [-6, 3.8, 15.6, 13.2], [8, 3.8, 14, 13], [19, 4, 11.8, 12.7], [27, 4.6, 9.4, 11.6], [30.6, 5.4, 8, 9.4]], B); M.hull([[-16, 12, 15.8, 8.6], [-11.5, 12, 20.6, 9.5], [-4, 12, 22, 9.9], [1, 12, 21.2, 9.7], [7, 11.5, 17.4, 9.2], [13.5, 11, 13.4, 8.6]], '#33485a'); M.hull([[-12, 19.6, 21.6, 8.4], [-8, 20.4, 22.8, 9.1], [-3, 20.4, 22.9, 9.1], [1, 19.8, 21.8, 8.6]], B);
    for(s=-1; s<2; s+=2){ M.box(-27, 26, 8, 9.4, s*13 - .7, s*13 + .7, BK); M.stick([1.6,21,s*9],[11.6,14.4,s*9.6],.7,B); M.stick([-4.8,22,s*9.4],[-5,15,s*11.6],.7,B); M.stick([-12,20.6,s*8.8],[-22,16.4,s*10.4],1,B); M.em = 1; M.stick([-25,10.8,s*13.7],[21,10.4,s*13.4],.55,'#7fe6ff'); M.stick([21,10.4,s*13.4],[29,8.6,s*10],.55,'#7fe6ff'); M.em = 0; M.cone(-26, 15.5, 23, s*6.4, 3.4, 4.4, BK, 9); M.em = 3; M.ball(-26, 23, s*6.4, 2.6, '#ffb84d', 9, 6); M.em = 0; }
    [-14, -17.4, -20.8].forEach(function(x){ M.box(x - 1, x + 1, 16.8, 18.2, -8.4, 8.4, BK); }); M.em = 3; [0, 1, 2].forEach(function(i){ var a = Math.PI/2 + i*TAU/3; M.stick([-30.8, 11, 0], [-30.8, 11 + Math.sin(a)*3.4, Math.cos(a)*3.4], .6, '#fff2a8'); }); M.em = 0; M.box(-31.6, -29.6, 4.8, 7, -12, 12, BK); M.box(29.4, 31.4, 4.6, 6.6, -10, 10, BK); wheels([-18, 18.5], 12, 5.4); ends(-29.4, 29, 13, 6.8);
    if(k === 'timeo') for(s=-1; s<2; s+=2){ M.stick([-9,22.4,s*2.6],[-9,31,s*15],.9,B); M.stick([.4,22.2,s*2.6],[.4,30.4,s*15],.9,B); M.quad([-9,22.6,s*2.6],[.4,22.4,s*2.6],[.4,30.6,s*15],[-9,31.2,s*15],[0,.86,-s*.5],rgb('#8fd8f2')); M.box(-9.4, .9, 28.6, 32, s*15 - .8, s*15 + .8, B); } }
  else if(k === 'jeep'){ var D = '#2b3138'; M.box(-25, 9, 8, 11, -11, 11, D, 1); M.box(-26, -23, 8, 20, -13, 13, B); M.box(-25, 9, 8, 19, -13.4, -11.4, B); M.box(-25, 9, 8, 19, 11.4, 13.4, B); M.box(7, 27, 8, 20, -11.5, 11.5, B); M.box(8, 26, 20, 21.2, -9.5, 9.5, B); M.box(27, 29.5, 7, 10.5, -13, 13, D); M.box(-29, -26, 7, 10.5, -13, 13, D);      // no roof: the seats show
    for(i=0; i<7; i++) M.box(27, 27.5, 11.5, 18.5, -6.4 + i*2, -5.4 + i*2, D); [-5.6, 5.6].forEach(function(z){ M.box(-12, -3, 11, 14.5, z - 3.8, z + 3.8, '#c9a06a'); M.box(-14.5, -11.5, 11, 24, z - 3.8, z + 3.8, '#c9a06a'); }); M.stick([7,20,-11],[4.5,32,-11],.9,D); M.stick([7,20,11],[4.5,32,11],.9,D); M.stick([4.5,32,-11.5],[4.5,32,11.5],.9,D); M.stick([7,20,0],[6,24,0],.5,D);
    [-11.4, 11.4].forEach(function(z){ M.stick([-17,18,z],[-17,34,z],1.1,D); M.stick([-17,34,z],[-26,18,z],.9,D); M.box(9, 25, 14, 16, z*1.12 - 2.4, z*1.12 + 2.4, B); M.box(-24, -9, 14, 16, z*1.12 - 2.4, z*1.12 + 2.4, B); }); M.stick([-17,34,-11.4],[-17,34,11.4],1.1,D); M.stick([1.5,19,-5.6],[-.5,22,-5.6],2.6,D); wheels([-16.5, 17], 13, 7); for(i=0; i<10; i++){ var wa = i/10*TAU, wb = (i+1)/10*TAU; [[-30, 6.4, D], [-30.3, 3, '#c9d1d8']].forEach(function(q){ M.tri([q[0],17,0],[q[0],17+Math.sin(wa)*q[1],Math.cos(wa)*q[1]],[q[0],17+Math.sin(wb)*q[1],Math.cos(wb)*q[1]],[-1,0,0],rgb(q[2])); }); M.quad([-30,17+Math.sin(wa)*6.4,Math.cos(wa)*6.4],[-26,17+Math.sin(wa)*6.4,Math.cos(wa)*6.4],[-26,17+Math.sin(wb)*6.4,Math.cos(wb)*6.4],[-30,17+Math.sin(wb)*6.4,Math.cos(wb)*6.4],[0,Math.sin(wa),Math.cos(wa)],rgb(D)); } ends(-26.4, 27, 13, 13); }
  else if(k === 'truck'){ M.box(-31, 30, 7, 13, -13, 13, B, 1); M.box(12, 30, 13, 20, -12.6, 12.6, B); M.hull([[-7, 13, 30, 11.6], [-5, 12, 31.4, 12.5], [5, 12, 31.4, 12.6], [8.5, 12, 28.6, 12.4], [13.4, 12, 21.6, 12.3], [16, 12, 15, 11.6]], B, .4); [-1, 1].forEach(function(q){ M.box(-3, 7, 21, 29, q > 0 ? 12.4 : -13, q > 0 ? 13 : -12.4, G); }); M.quad([14.2,21.6,-10],[14.2,21.6,10],[9,29.2,9.4],[9,29.2,-9.4],[.85,.5,0],rgb(G)); M.box(-7.4, -6, 21, 29, -10, 10, G); M.box(-31, -6, 13, 21, -13, -11.4, B); M.box(-31, -6, 13, 21, 11.4, 13, B); M.box(-31, -29.4, 13, 21, -13, 13, B); M.box(-29, -7, 13, 13.6, -11.4, 11.4, '#4a535b'); M.box(-26, -16, 13.6, 20, -8, 2, '#c99a5f'); M.box(30, 32, 7, 10, -13, 13, '#c9d1d8'); wheels([-20, 19], 12, 6.4); ends(-31, 30.4, 13, 13.5); }
  else if(k === 'van'){ M.box(-28, 24, 6, 18, -13, 13, B, 1); M.hull([[-28.4, 16, 30, 11.4], [-26, 16, 34, 12.5], [-10, 16, 35.4, 12.7], [12, 16, 35, 12.7], [18, 16, 32, 12.5], [23, 16, 23, 12.2], [25.6, 16, 18.4, 11.4]], '#fdf6e6', .4); [-1, 1].forEach(function(q){ for(var i=0; i<4; i++) M.box(-25 + i*11, -16.5 + i*11, 20.5, 29.5, q > 0 ? 12.4 : -13, q > 0 ? 13 : -12.4, G); for(i=0; i<3; i++) M.box(-25 + i*11, -23 + i*11, 20.5, 29.5, q > 0 ? 12.4 : -13.2, q > 0 ? 13.2 : -12.4, '#ff8ab0'); }); M.quad([25.2,20.4,-10.6],[25.2,20.4,10.6],[20.4,30,9.8],[20.4,30,-9.8],[.9,.4,0],rgb(G)); M.box(24, 24.8, 10, 16, -4, 4, '#fdf6e6'); M.box(24, 25.6, 6, 8.6, -12, 12, '#c9d1d8'); M.box(-20, 8, 35, 38, -6, 6, '#3fa7a0'); wheels([-17, 14], 12, 5.4); ends(-28.2, 24.6, 13, 10); }
  else if(k === 'sport'){ M.hull([[-29, 7.4, 12.6, 9.6], [-27.4, 5, 14.6, 12], [-20, 4, 15.2, 13.2], [-8, 3.8, 14.8, 13], [8, 3.8, 13.8, 13], [18, 4, 12.2, 12.9], [26, 4.4, 9.6, 11.8], [29.6, 5.2, 8, 9], [30.6, 6, 7.2, 6]], B); M.hull([[-19, 12, 14.6, 7.6], [-14, 12, 18.8, 9.4], [-7, 12, 21.2, 9.9], [-1, 12, 20.6, 9.8], [5, 12, 17.4, 9.4], [12, 11, 13.6, 8.4]], '#33485a'); M.hull([[-11.5, 18.6, 20, 7.8], [-7.5, 19, 21.9, 9], [-2, 19, 21.6, 8.8], [1.4, 18.6, 19.8, 7.8]], B); [-9, 9].forEach(function(z){ M.box(-27, -25, 14, 19, z - .8, z + .8, '#23272d'); }); M.box(-30, -23, 19, 20.4, -12.5, 12.5, B); M.hull([[13, 11, 13.4, 2.8], [18, 10.6, 12.6, 2.8], [26, 8, 10, 2.6], [29, 7, 8.6, 2.2]], '#ffffff', .3); M.hull([[-10, 19.6, 21.4, 2.8], [-7.5, 20, 22.3, 2.8], [-2, 20, 22, 2.8], [.6, 19.4, 20.8, 2.6]], '#ffffff', .3); wheels([-17.5, 17.5], 12, 5.4); ends(-28.4, 28.8, 13, 7); }
  else if(k === 'bus'){ M.box(-36, 34, 5, 34, -14, 14, '#ffc23a', 1); M.box(34, 37, 5, 17, -13, 13, '#ffc23a'); M.box(-36, 33, 34, 36, -13, 13, Life.white() ? '#ffffff' : '#fff1c4'); M.box(-33, 26, 19, 29, -14.4, 14.4, G); M.box(34, 34.5, 18, 31, -12, 12, G); M.box(-36.4, 34.2, 12, 13.6, -14.3, 14.3, '#23272d'); M.box(-36.4, 34.2, 15.6, 17, -14.3, 14.3, '#23272d'); for(var i=0; i<5; i++) M.box(-23 + i*11, -21.6 + i*11, 18, 30, -14.6, 14.6, '#ffc23a'); wheels([-22, 23], 13, 6); ends(-36.4, 37, 14, 7); }
  else if(k === 'fire'){ M.box(-40, 14, 5, 30, -14, 14, '#d9302f', 1); M.box(14, 38, 5, 32, -14, 14, '#d9302f', 1); M.box(20, 36, 18, 28, -14.4, 14.4, G); M.box(38, 38.5, 17, 29, -12, 12, G); M.box(-40.3, 38.3, 13, 15, -14.4, 14.4, '#ffffff'); for(i=0; i<3; i++) M.box(-36 + i*16, -24 + i*16, 17, 27, -14.5, 14.5, '#c3cad0'); [-5, 5].forEach(function(z){ M.stick([-38,35,z],[16,37,z],1,'#e8e8ee'); }); for(i=0; i<9; i++) M.stick([-36+i*6,35.1+i*.22,-5],[-36+i*6,35.1+i*.22,5],.7,'#e8e8ee'); M.em = 1; M.box(26, 31, 32, 37, -10, -1, {s:4}); M.box(26, 31, 32, 37, 1, 10, {s:5}); M.em = 0; wheels([-26, -13, 26], 13, 6); ends(-40, 38, 14, 7); }
  else { M.box(-34, 16, 6, 36, -14, 14, '#fff3f8', 1); M.box(16, 34, 6, 30, -13.5, 13.5, '#ff9cc2', 1); M.box(24, 34.4, 17, 27, -12, 12, G); M.box(18, 30, 17, 26, -13.9, 13.9, G); M.box(-26, 6, 16, 28, 13, 14.4, '#6b4a5a'); for(i=0; i<6; i++) M.box(-28 + i*6, -22 + i*6, 28, 30, 14, 21, i % 2 ? '#ffffff' : '#ff9cc2'); M.box(-34.2, 16.2, 8, 12, -14.3, 14.3, '#ff9cc2'); M.cone(-9, 36, 52, 0, 1, 6.5, '#e8b06a', 8); M.ball(-9, 56, 0, 8, '#ff8fb8'); M.ball(-9, 64, 0, 5.4, '#fff3d6'); wheels([-21, 22], 13, 5.6); ends(-34.2, 34.2, 14, 7); }
  return models[key] = M.done();
}
function thing(k){
  if(models[k]) return models[k]; var M = new Mesh(), i; if(k !== 'cube' && k !== 'gdoor') M.soft = 3;
  if(k === 'cone'){ M.box(-7, 7, 0, 1.6, -7, 7, '#ff7a2f'); M.cone(0, 1, 18, 0, 5.4, 1.2, '#ff7a2f', 9); M.cone(0, 7, 11, 0, 4, 2.9, '#ffffff', 9, 0); }
  else if(k === 'tree1' || k === 'tree0'){ var w = k === 'tree1'; M.cone(0, 0, 24, 0, 5, 3.6, '#7a5230', 6, 0); if(LOW){ M.ball(0, 42, 0, 26, w ? '#4d8a5c' : '#3f8f45', 7, 5); M.ball(-2, 60, -1, 18, w ? '#ffffff' : '#5fb15a', 7, 4); } else { var lf = w ? ['#4d8a5c', '#427a50', '#ffffff'] : ['#3f8f45', '#4a9d4c', '#66b95c']; M.ball(0, 40, 0, 21, lf[0], 12, 8); for(i=0; i<5; i++) M.ball(Math.cos(i*1.257)*13, 38 + (i % 2)*7, Math.sin(i*1.257)*13, 14.5, lf[i % 2], 11, 7); M.ball(-1, 58, 0, 16, lf[2], 12, 8); M.ball(8, 53, 6, 9.5, lf[2], 9, 6); M.ball(-7, 53, -8, 9.5, lf[2], 9, 6); } }
  else if(k === 'box'){ M.box(-8, 8, 0, 14, -8, 8, '#c99a5f'); M.box(-1.6, 1.6, 0, 14.2, -8.2, 8.2, '#e6c897'); }
  else if(k === 'can'){ M.cone(0, 0, 18, 0, 5.4, 6.4, '#7d8a94', 9); M.cone(0, 18, 20.5, 0, 7.2, 6, '#a9b4bc', 9); }
  else if(k === 'snow'){ M.ball(0, 8, 0, 10, '#ffffff'); M.ball(0, 21, 0, 7.4, '#ffffff'); M.ball(0, 32, 0, 5.6, '#ffffff'); M.cone(0, 37, 38, 0, 6, 6, '#22262e', 9); M.cone(0, 37, 45, 0, 4, 4, '#22262e', 9); M.hull([[4.6,30.6,33.4,1.4],[8,31.2,33,1],[12.6,31.9,32.1,.15]], '#ff8a2f'); M.ball(5, 34, -2, .9, '#22262e', 4, 3); M.ball(5, 34, 2, .9, '#22262e', 4, 3); }
  else if(k === 'ball'){ M.ball(0, 0, 0, 7, '#ffffff', 10, 7); for(i=0; i<8; i++){ var a = i*2.4, h = 1 - (i + .5)/4, r = Math.sqrt(1 - h*h); M.ball(Math.cos(a)*r*5.4, h*5.4, Math.sin(a)*r*5.4, 2, '#22262e', 5, 4); } }
  else if(k === 'bike'){ M.wheel(-9, 6.4, 0, 6.4, .7, '#2a2f38', '#dfe6ea'); M.wheel(10, 6.4, 0, 6.4, .7, '#2a2f38', '#dfe6ea'); M.stick([-9,6.4,0],[0,6.4,0],.8,{s:6}); M.stick([0,6.4,0],[7,15,0],.8,{s:6}); M.stick([-4,15,0],[7,15,0],.8,{s:6}); M.stick([-9,6.4,0],[-4,15,0],.8,{s:6}); M.stick([0,6.4,0],[-5,17,0],.8,{s:6}); M.stick([10,6.4,0],[6.5,20,0],.8,{s:6}); M.stick([6.5,20,-5],[6.5,20,5],.7,'#2a2f38'); M.box(-8, -1, 16.6, 18, -2, 2, '#2a2f38'); }
  else if(k === 'scoot'){ M.wheel(-9, 2.4, 0, 2.4, .8, '#2a2f38'); M.wheel(9, 2.4, 0, 2.4, .8, '#2a2f38'); M.box(-9, 8, 3, 4.4, -2.4, 2.4, {s:6}); M.stick([9,3,0],[7,20,0],.8,{s:6}); M.stick([7,20,-4],[7,20,4],.7,'#2a2f38'); }
  else if(k === 'basket'){ M.box(9, 17, 16, 22, -4.5, 4.5, '#b98a52'); M.box(9.6, 16.4, 22, 22.4, -4, 4, '#7a5230'); [[11, -2.6, '#ff6f9c'], [14.6, 0, '#ffd23f'], [11, 2.6, '#9d8cff'], [15, 3, '#ff9a5c'], [15, -3, '#ffffff']].forEach(function(q){ M.ball(q[0], 24, q[1], 2, q[2], 5, 4); }); }
  else if(k === 'glow'){ M.em = 3; [-9, 9].forEach(function(x){ M.wheel(x, 2.8, 0, 2.9, 1.1, '#5ff0ff', '#ff7ae0'); }); }
  else if(k === 'rug'){ for(i=0; i<40; i++) M.flat(-50 + (i % 10)*10, -20 + Math.floor(i/10)*10, 10, 10, (i + Math.floor(i/10)) % 2 ? '#ffffff' : '#2b2f38', .5); M.flat(-54, -24, 108, 4, '#d9302f', .5); M.flat(-54, 20, 108, 4, '#d9302f', .5); M.flat(-54, -20, 4, 40, '#d9302f', .5); M.flat(50, -20, 4, 40, '#d9302f', .5); }
  else if(k.indexOf('art:') === 0 && window.Art) Art.mesh(M, k, LOW);
  else if(k.indexOf('era:') === 0 && window.Times) Times.mesh(M, k, LOW);
  else if(k.indexOf('rink:') === 0 && window.Rink) Rink.mesh(M, k, LOW);
  else if(k.indexOf('rail:') === 0 && window.Train) Train.mesh(M, k, LOW);
  else if(k.indexOf('pet:') === 0 && window.Pets){ M.soft = 3; k = k.split(':'); Pets.mesh(M, k[1], +k[2]); k = k.join(':'); }
  else if(k === 'hole'){ M.cone(0, 0, 1.8, 0, 21, 20, '#7b8790', 22); M.cone(0, 1.8, 2, 0, 17, .1, '#454f57', 22); for(i=-2; i<3; i++) M.box(-13 + Math.abs(i)*2, 13 - Math.abs(i)*2, 2, 2.8, i*5 - .9, i*5 + .9, '#8f9ba4'); }
  else if(k === 'bub') M.ball(0, 0, 0, 3, '#c4f1ff');
  else if(k === 'bench'){ M.box(-26, 26, 18, 21, -9, 9, '#c99a5f'); [[-24, -8], [21, -8], [-24, 5], [21, 5]].forEach(function(p){ M.box(p[0], p[0] + 3, 0, 18, p[1], p[1] + 3, '#8a6236'); }); M.box(-24, 24, 6, 8, -7, 7, '#a97c46'); M.box(-20, -8, 21, 27, -5, 3, '#d9302f'); M.box(-16, -12, 27, 29, -2, 0, '#2b3138'); M.cone(12, 21, 27, 0, 3, 3, '#4fa8ff', 8); M.stick([12,27,0],[14,36,1],.6,'#c9d1d8'); M.stick([12,27,0],[10,35,-1],.6,'#ffb02e'); }
  else if(k === 'tires'){ for(i=0; i<3; i++){ M.cone(0, i*7, i*7 + 6, 0, 11, 11, '#23272d', 12); M.cone(0, i*7 + 6, i*7 + 6.4, 0, 5, 5, '#5a636b', 10); } }
  else if(k === 'tools'){ M.box(-10, 10, 2, 28, -7, 7, '#d9302f'); for(i=0; i<4; i++){ M.box(-9, 9, 4 + i*6, 8.6 + i*6, 7, 7.6, '#e8564f'); M.box(-4, 4, 6 + i*6, 7 + i*6, 7.6, 8.6, '#e8ecef'); } M.box(-10.5, 10.5, 28, 29.4, -7.5, 7.5, '#2b3138'); }
  else if(k === 'plant'){ M.cone(0, 0, 10, 0, 6, 8, '#d98a5a', 9); M.cone(0, 10, 34, 0, 5, 4.4, '#4a9a55', 8); M.ball(0, 34, 0, 4.4, '#4a9a55', 8, 4); M.stick([0,20,0],[9,22,0],2.2,'#4a9a55'); M.stick([9,21,0],[9,30,0],2.2,'#4a9a55'); M.stick([0,16,0],[-8,18,0],2.2,'#4a9a55'); M.stick([-8,17,0],[-8,25,0],2.2,'#4a9a55'); M.ball(0, 39, 0, 2.6, '#ff6f9c', 6, 4); }
  else if(k === 'sofa'){ M.box(-10, 12, 3, 12, -24, 24, '#5b7db8'); M.box(-13, -7, 3, 25, -24, 24, '#4a6aa3'); M.box(-10, 12, 3, 18, -27, -22, '#4a6aa3'); M.box(-10, 12, 3, 18, 22, 27, '#4a6aa3'); M.box(-7, 11, 12, 14, -21, -.6, '#6f90c9'); M.box(-7, 11, 12, 14, .6, 21, '#6f90c9'); M.box(-6, -1, 14, 22, 9, 19, '#ffd23f'); }
  else if(k === 'neon'){ M.cone(0, 0, 3, 0, 8, 7, '#2b3138', 10); M.stick([0,3,0],[0,24,0],1,'#2b3138'); M.em = 1; for(i=0; i<10; i++){ var r0 = i % 2 ? 6 : 14, r1 = i % 2 ? 14 : 6, a0 = i/10*TAU + Math.PI/2, a1 = (i + 1)/10*TAU + Math.PI/2; [-1.5, 1.5].forEach(function(z){ M.tri([0,36,z],[Math.cos(a1 - TAU/10)*r1,36+Math.sin(a1 - TAU/10)*r1,z],[Math.cos(a0 + TAU/10)*r0,36+Math.sin(a0 + TAU/10)*r0,z],[0,0,z > 0 ? 1 : -1],rgb('#ffe27a')); }); } M.em = 0; }
  else if(k === 'stand'){ M.box(-26, 26, 0, 16, -7, 7, '#c99a5f'); M.box(-29, 29, 16, 18, -9, 9, '#ffe45c'); [[-27, -8], [25, -8], [-27, 6], [25, 6]].forEach(function(p){ M.box(p[0], p[0] + 2, 0, 46, p[1], p[1] + 2, '#7a5230'); }); for(i=0; i<6; i++){ var x = -30 + i*10, c = i % 2 ? '#ffffff' : '#ffd23f'; M.quad([x,46,-14],[x+10,46,-14],[x+10,54,0],[x,54,0],[0,.87,-.5],rgb(c)); M.quad([x,46,14],[x+10,46,14],[x+10,54,0],[x,54,0],[0,.87,.5],rgb(c)); M.box(x, x + 10, 42, 46, 13, 14, c); } M.cone(-13, 18, 27, 0, 3.4, 4.2, '#ffef9a', 8); [6, 13].forEach(function(q){ M.cone(q, 18, 23, 2, 1.6, 2.1, '#ffffff', 7); }); }
  else if(k === 'gdoor'){ M.box(0, 102, 0, 34, -1.2, 1.2, '#efe9dc'); for(i=1; i<4; i++) M.box(0, 102, i*8.5 - .5, i*8.5 + .5, -1.6, 1.6, '#c9c1b0'); }
  else if(k === 'lamp3'){ M.em = 1; [[0, 59], [1, 52], [2, 45]].forEach(function(q){ for(i=0; i<10; i++){ var a = i/10*TAU, b = (i+1)/10*TAU; M.tri([0,q[1],0],[0,q[1]+Math.sin(a)*3.3,Math.cos(a)*3.3],[0,q[1]+Math.sin(b)*3.3,Math.cos(b)*3.3],[-1,0,0],{s:q[0]}); } }); }
  else if(k === 'blob'){ M.part = 9; for(i=0; i<14; i++){ var u = i/14*TAU, w = (i+1)/14*TAU; M.put([0,0,0],[0,1,0],[1,0,0]); M.put([Math.cos(u),0,Math.sin(u)],[0,1,0],[0,0,0]); M.put([Math.cos(w),0,Math.sin(w)],[0,1,0],[0,0,0]); } }
  else if(k === 'cube'){ M.box(-.5, .5, 0, 1, -.5, .5, {s:0}); }
  else if(k === 'dog'){ M.box(-8, 7, 6, 13, -3.6, 3.6, '#c08a4a'); [[-7, -3], [4, -3], [-7, 1], [4, 1]].forEach(function(p){ M.box(p[0], p[0] + 2.6, 0, 6, p[1], p[1] + 2.4, '#a8743a'); }); M.ball(10, 15.4, 0, 4.6, '#c98f50'); M.box(13, 17.5, 11.5, 15, -2, 2, '#e0b27a'); M.box(17, 18.2, 13.6, 15.2, -1, 1, '#22262e'); [-4.6, 3].forEach(function(z){ M.box(6.5, 10, 13, 20, z, z + 1.6, '#8a5a2a'); M.ball(13.6, 16.6, z < 0 ? -2.2 : 2.2, .8, '#22262e', 4, 3); }); M.stick([-8,12,0],[-13,18,0],1.1,'#a8743a'); }
  else if(k === 'gift'){ M.box(-8, 8, 0, 13, -8, 8, '#e8334a'); M.box(-1.7, 1.7, 0, 13.3, -8.3, 8.3, '#ffe27a'); M.box(-8.3, 8.3, 0, 13.3, -1.7, 1.7, '#ffe27a'); M.ball(-3, 15, 0, 3, '#ffe27a', 6, 4); M.ball(3, 15, 0, 3, '#ffe27a', 6, 4); }
  else if(k === 'sled'){ M.prism([[-28, 7], [18, 7], [27, 14], [24, 25], [16, 16], [-6, 15], [-14, 28], [-29, 28]], 10, '#c22a2a'); M.box(-29.5, -13.5, 27.6, 29.4, -10.6, 10.6, '#ffd479'); M.box(-15, 3, 12, 15.6, -9, 9, '#7a1f2a'); [-10.2, 10.2].forEach(function(z){ M.stick([-30,1.4,z],[20,1.4,z],1,'#ffd479'); M.stick([20,1.4,z],[30,9,z],1,'#ffd479'); M.stick([-16,1.4,z],[-16,8,z],.8,'#ffd479'); M.stick([10,1.4,z],[10,8,z],.8,'#ffd479'); M.stick([22,21,z*.6],[150,17,z*.68],.4,'#6b4423'); for(i=0; i<5; i++) M.ball(-24 + i*9.5, 12, z, 1.3, '#ffd479', 5, 4); }); M.ball(-23, 26, 0, 9.5, '#8a5a2f', 9, 7); M.box(-27, -21, 33, 39, -5, 1, '#4fd06a'); M.box(-22, -17, 32, 37, 1, 6, '#e8334a'); }
  else if(k === 'swing'){ [-6, 6].forEach(function(z){ M.stick([0,0,z],[0,-33,z],.45,'#59626a'); }); M.box(-4.2, 4.2, -35, -33, -7.4, 7.4, '#ffcf3f', 1); }
  else if(k === 'plank'){ M.box(-36, 36, 0, 2.4, -4.4, 4.4, '#ff8a3c', 1); [-1, 1].forEach(function(q){ M.box(q*31 - 5, q*31 + 5, 2.4, 3.6, -5.4, 5.4, '#4fb36a', 1); M.stick([q*21,2,0],[q*21,11,0],.8,'#4a78c2'); M.stick([q*21,11,-4.5],[q*21,11,4.5],.8,'#4a78c2'); }); }
  else if(k === 'merry'){ M.cone(0, 1.5, 4, 0, 25, 25, '#e8334a', LOW ? 12 : 20); for(i=0; i<8; i++){ var wa = i/8*TAU, wb = (i + 1)/8*TAU; M.tri([0,4.2,0],[Math.cos(wa)*24,4.2,Math.sin(wa)*24],[Math.cos(wb)*24,4.2,Math.sin(wb)*24],[0,1,0],rgb(i % 2 ? '#ffe27a' : '#ff8fb8')); } M.stick([0,4,0],[0,18,0],1.4,'#4a78c2'); for(i=0; i<4; i++){ var ma = i/4*TAU + TAU/8, mc = Math.cos(ma), ms = Math.sin(ma); M.stick([mc*22,4,ms*22],[mc*22,16,ms*22],.8,'#ffffff'); M.stick([mc*22,16,ms*22],[0,17,0],.8,'#ffffff'); } }
  else if(k === 'duck'){ M.ball(0, 2.6, 0, 4, '#ffffff', 8, 6, 0, 1, 2.9, 3); M.ball(-4, 4, 0, 1.6, '#ffffff', 6, 5); M.ball(3.6, 7, 0, 2.2, '#ffffff', 7, 5); M.box(5.2, 7.8, 6.2, 7, -1, 1, '#ff9a2f'); [-1, 1].forEach(function(z){ M.ball(4.8, 7.6, z*1.5, .45, '#22262e', 4, 3); M.ball(-.4, 3.6, z*2.7, 2.4, '#e4ecf2', 6, 4, 0, 1, 1.7, .8); }); }
  else if(k === 'nose'){ M.em = 1; M.ball(0, 0, 0, 2.1, '#ff3030', 6, 5); M.em = 0; }
  else if(k.slice(0, 4) === 'deer'){ var sw = [0, 5, 0, -5][+k.slice(4)]; M.ball(-4, 13, 0, 4.3, '#a0683c', 7, 5); M.ball(4, 13.4, 0, 4.5, '#a0683c', 7, 5); M.box(-5, 5, 9.4, 17, -3.4, 3.4, '#a0683c'); [[-6, -2, 1], [-6, 2, 1], [6, -2, -1], [6, 2, -1]].forEach(function(p){ M.stick([p[0], 11, p[1]], [p[0] + sw*p[2]*.6, 5, p[1]], 1.1, '#7a4a2a'); M.stick([p[0] + sw*p[2]*.6, 5, p[1]], [p[0] + sw*p[2]*1.5 - 1, 0, p[1]], .8, '#5c3820'); }); M.stick([6,15,0],[11,22,0],2,'#a0683c'); M.ball(12.6, 23, 0, 2.9, '#a0683c', 6, 5); M.stick([13,22.8,0],[17,22.4,0],1.6,'#b98555'); M.ball(17.6, 22.6, 0, 1, '#22262e', 5, 4); M.ball(-8.6, 15.6, 0, 1.7, '#f2e6d6', 5, 4); M.box(5.4, 7.4, 11, 19, -3.9, 3.9, '#d9302f'); [-1, 1].forEach(function(q){ M.stick([11.4,25,q*1.4],[8,33,q*4.4],.5,'#6b4423'); M.stick([10,28.6,q*2.6],[13.6,33,q*4.8],.4,'#6b4423'); M.stick([11,24.6,q*2],[9.6,25.6,q*4.4],.7,'#a0683c'); M.ball(14.6, 24, q*1.9, .5, '#22262e', 4, 3); }); }
  else if(k === 'sleigh'){ M.prism([[-28, 7], [18, 7], [27, 14], [24, 25], [16, 16], [-6, 15], [-14, 28], [-29, 28]], 10, '#c22a2a'); [-9, 9].forEach(function(z){ M.stick([-30,1.4,z],[20,1.4,z],1,'#ffd479'); M.stick([20,1.4,z],[30,9,z],1,'#ffd479'); M.stick([-16,1.4,z],[-16,8,z],.8,'#ffd479'); M.stick([10,1.4,z],[10,8,z],.8,'#ffd479'); }); M.ball(-20, 27, 0, 11, '#8a5a2f', 8, 6); M.box(-24, -17, 34, 40, -4, 3, '#4fd06a'); M.stick([24,16,0],[150,16,0],.6,'#7a4a2a');
    for(i=0; i<4; i++){ var dx = 50 + i*30; [-6, 6].forEach(function(z){ M.box(dx - 8, dx + 7, 9, 16, z - 3, z + 3, '#a0683c'); [[-7, -2], [4, -2], [-7, 1], [4, 1]].forEach(function(p){ M.box(dx + p[0], dx + p[0] + 1.6, 0, 9, z + p[1], z + p[1] + 1.4, '#7a4a2a'); }); M.stick([dx+6,15,z],[dx+11,22,z],1.8,'#a0683c'); M.box(dx + 9, dx + 17, 20, 25, z - 2.2, z + 2.2, '#a0683c'); [-1.6, 1.6].forEach(function(q){ M.stick([dx+10,25,z+q],[dx+7,33,z+q*2.6],.5,'#6b4423'); M.stick([dx+9,29,z+q*1.8],[dx+13,33,z+q*2.8],.4,'#6b4423'); }); M.em = i === 3 && z < 0 ? 1 : 0; M.ball(dx + 17.5, 23, z, i === 3 && z < 0 ? 1.9 : 1, i === 3 && z < 0 ? '#ff3030' : '#22262e', 5, 4); M.em = 0; }); } }
  return models[k] = M.done();
}

/* ============================ CAMERA ============================ */
var cam = {x:0, y:0, h:60, yaw:0, pit:0, set:0}, V = new Float32Array(16), tanV = .55, tanH = .8, cf, cr, cu, dk = 0;
function solidAt(x, y, h){ var L = SOLID(), i, s; for(i=0; i<L.length; i++){ s = L[i]; if(s.id === 'park' || s.low) continue; if(x > s.x - 9 && x < s.x + s.w + 9 && y > s.y - 9 && y < s.y + s.h + 9) return h < (s.id === 'church' ? 110 : 82); } return false; }
function place(dt){
  var D = dv2, F = D.foot, v = City.view(), big_ = D.veh ? 1.5 : 1, yaw, ex, ey, eh, pit, k = Math.min(1, dt*(F ? 5 : 4.2));
  tanV = Math.max(.52, .5*VH/VW); if(VH > VW) tanV = Math.min(.82, tanV); tanH = tanV*VW/VH;
  if(v === 'up'){ yaw = -Math.PI/2; var hh = D.placing ? 620 : 400; ex = D.x; ey = D.y + hh*.62; eh = hh; pit = -Math.atan2(hh, hh*.62) + .02; }
  else if(v === 'fp'){ var sit = F ? 0 : 3; yaw = F ? F.look : D.a; ex = D.x + Math.cos(yaw)*sit + Math.sin(yaw)*(F ? 0 : 5); ey = D.y + Math.sin(yaw)*sit - Math.cos(yaw)*(F ? 0 : 5); eh = F ? 19.5 + F.h + (F.ride ? 3 : 0) + (D.v > 20 && !F.ride ? Math.sin(F.ph*11)*.7 : 0) : D.veh ? 29 : 21; pit = F ? -.03 : -.075; }
  else { if(!cam.set) cam.yaw = F ? F.look : D.a; var want = F ? F.look : D.a; cam.yaw += wrapA(want - cam.yaw)*(F ? 1 : k); yaw = cam.yaw; var back = F ? 78 : 104*big_, up = F ? 42 + F.h*.6 : 55*big_; if(D.v < -20) back *= 1.05;
    ex = D.x - Math.cos(yaw)*back; ey = D.y - Math.sin(yaw)*back; cam.up = lerp(cam.up || up, solidAt(ex, ey, up) || solidAt(D.x - Math.cos(yaw)*back*.55, D.y - Math.sin(yaw)*back*.55, up*.7) ? 170 : up, Math.min(1, dt*4)); eh = cam.up; pit = -Math.atan2(eh - (F ? 24 + F.h : 20), back + (F ? 14 : 55)); }
  if(D.work !== undefined && v !== 'up'){ var bk = solidAt(D.x, D.y + 120, 40) || solidAt(D.x, D.y + 70, 40); if(bk && !solidAt(D.x, D.y - 110, 40)){ yaw = Math.PI/2; ex = D.x - 6; ey = D.y - 118; eh = 66; pit = -.36; } else { yaw = -Math.PI/2; ex = D.x + 6; ey = D.y + (bk ? 60 : 120); eh = bk ? 190 : 58; pit = bk ? -1.2 : -.32; } }         // selling: look at the front of the stand, and the customers
  if(window.Play && Play.on && v !== 'up'){ var pc = Play.cam(tanV); if(pc){ airCam(pc); return; } }
  if(window.Train){ if(Train.on){ var tc = Train.cam(tanV); if(tc){ airCam(tc); return; } } else if(F && v !== 'up') eh += Train.up(D.x, D.y); }
  if(D.rum){ ex += Math.random()*2.4 - 1.2; eh += Math.random()*2.6 - 1.3; }
  aim(ex, ey, eh, yaw, pit);
}
function aim(ex, ey, eh, yaw, pit){
  cam.x = ex; cam.y = ey; cam.h = eh; cam.yawNow = yaw; cam.pit = pit; cam.set = 1;
  var cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pit), sp = Math.sin(pit); cf = [cy*cp, sp, sy*cp]; cr = [-sy, 0, cy]; cu = [-cy*sp, cp, -sy*sp];
  var n = 4, f = 5200, a = 1/tanH, b = 1/tanV, c = (f + n)/(f - n), d = -2*f*n/(f - n), e = [ex, eh, ey], dot = function(p){ return -(p[0]*e[0] + p[1]*e[1] + p[2]*e[2]); };
  V[0] = cr[0]*a; V[4] = 0; V[8] = cr[2]*a; V[12] = dot(cr)*a; V[1] = cu[0]*b; V[5] = cu[1]*b; V[9] = cu[2]*b; V[13] = dot(cu)*b; V[2] = cf[0]*c; V[6] = cf[1]*c; V[10] = cf[2]*c; V[14] = dot(cf)*c + d; V[3] = cf[0]; V[7] = cf[1]; V[11] = cf[2]; V[15] = dot(cf);
}
/* a place on the map to a place on the glass. k is how many pixels one step is there */
function proj(x, y, h){ var dx = x - cam.x, dy = h - cam.h, dz = y - cam.y, w = dx*cf[0] + dy*cf[1] + dz*cf[2]; if(w < 6) return null; var k = VH/2/tanV/w; return {x:VW/2 + (dx*cr[0] + dz*cr[2])*k, y:VH/2 - (dx*cu[0] + dy*cu[1] + dz*cu[2])*k, k:k, f:w}; }
function ray(px, py){ var a = (px/VW*2 - 1)*tanH, b = (1 - py/VH*2)*tanV; return [cf[0] + cr[0]*a + cu[0]*b, cf[1] + cu[1]*b, cf[2] + cr[2]*a + cu[2]*b]; }
/* is a building in the way? */
function sees(x, y, h, own){ var L = SOLID(), i, s, n = 7, t, q, X, Y, Z; for(i=0; i<L.length; i++){ s = L[i]; if(s.id === 'park' || s.low || (own && x > s.x - 4 && x < s.x + s.w + 4 && y > s.y - 4 && y < s.y + s.h + 4)) continue; if(Math.max(cam.x, x) < s.x || Math.min(cam.x, x) > s.x + s.w || Math.max(cam.y, y) < s.y || Math.min(cam.y, y) > s.y + s.h) continue;
    for(q=1; q<n; q++){ t = q/n; X = cam.x + (x - cam.x)*t; Y = cam.y + (y - cam.y)*t; Z = cam.h + (h - cam.h)*t; if(X > s.x && X < s.x + s.w && Y > s.y && Y < s.y + s.h && Z < 56) return false; } } return true; }
/* walking: push the stick the way you want to go, as seen on the screen */
function walk(v, dt){
  var F = dv2.foot, w = City.view(); if(F.look === undefined) F.look = dv2.a; if(w === 'up') return F.look = Math.atan2(v.y, v.x);
  if(w === 'fp'){ F.look += v.x*Math.abs(v.x)*2.6*dt; if(Math.abs(v.y) < .25) return null; return v.y < 0 ? F.look : F.look + Math.PI; }
  var side = Math.atan2(v.x, -v.y), a = F.look + side; if(Math.abs(side) < 2.5) F.look += Math.sin(side)*1.9*dt; return a;
}

/* ============================ DRAWING ============================ */
var pal = new Float32Array(24), cur = null;
function use(m){ if(cur === m) return; cur = m; gl.bindBuffer(gl.ARRAY_BUFFER, m.b); gl.vertexAttribPointer(A.aP, 3, gl.FLOAT, false, 48, 0); gl.vertexAttribPointer(A.aN, 3, gl.FLOAT, false, 48, 12); gl.vertexAttribPointer(A.aC, 3, gl.FLOAT, false, 48, 24); gl.vertexAttribPointer(A.aE, 3, gl.FLOAT, false, 48, 36); }
function colors(L){ for(var i=0; i<L.length; i++){ var c = rgb(L[i]); pal[i*3] = c[0]; pal[i*3+1] = c[1]; pal[i*3+2] = c[2]; } gl.uniform3fv(U.uPal, pal); }
function put(m, x, y, h, a, s, sy){ use(m); gl.uniform4f(U.uT, x, h || 0, y, s || 1); gl.uniform4f(U.uR, Math.cos(a || 0), Math.sin(a || 0), 0, sy || 1); gl.drawArrays(gl.TRIANGLES, 0, m.n); }
function near(x, y, m){ var dx = x - cam.x, dy = y - cam.y; if(dx*dx + dy*dy > m*m) return false; return dx*cf[0] + dy*cf[2] > -70 || City.view() === 'up'; }
function light(t, al){ gl.uniform4f(U.uL, dk, t % 1000, 0, al === undefined ? 1 : al); }
function scene_(t, dt){
  var D = dv2, w = can.width, h = can.height, k = (LOW ? .8 : Math.min(DPR, 1.75))*[1, .75, .55, .45, .36][slow], sc = Life.scene(t), xm = Life.white(), i, far = (LOW ? 750 : 1300)*[1, .8, .6, .5, .4][slow];
  if(w !== Math.round(VW*k) || h !== Math.round(VH*k)){ can.width = Math.round(VW*k); can.height = Math.round(VH*k); } gl.viewport(0, 0, can.width, can.height);
  dk = Life.dark(); place(dt); cur = null;
  var lo = mixc(xm ? '#dfeaf2' : '#d3ecf8', '#27356a', dk), hi = mixc(xm ? '#8fbce0' : '#58aee8', '#0a1030', dk);
  gl.clearColor(lo[0], lo[1], lo[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(U.uV, false, V); gl.uniform3f(U.uF, lo[0], lo[1], lo[2]); gl.uniform2f(U.uG, 700, 1/2300); gl.uniform4f(U.uA, 0, 0, 0, 0); light(t);
  gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); colors([lo, hi]); put(world.K, cam.x, cam.y, 0); put(world.F, 0, 0, 0);
  // shadows, and pools of light under the lamps at night
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); colors(['#101a28']); light(t, 1 - dk*.6); put(world.H, 0, 0, 0); var B = thing('blob'); light(t, .42);
  sc.people.forEach(function(p){ if(!p.h || p.h < 60) if(near(p.x, p.y, far)) put(B, p.x, p.y, 0, 0, (p.f.kid ? 7.4 : 9.2)/(1 + (p.h || 0)*.012)); }); sc.things.forEach(function(o){ if(near(o.x, o.y, far)) put(B, o.x, o.y, 0, 0, o.k === 'stand' ? 34 : o.k === 'sleigh' ? 60 : 9); });
  light(t, .55); sc.cars.forEach(function(c){ if(near(c.x, c.y, far)) put(B, c.x, c.y, 0, c.a, 33*CAR); });
  if(dk > .03){ gl.blendFunc(gl.SRC_ALPHA, gl.ONE); colors(['#ffcf7a']); light(t, dk*.42); lampsAt.forEach(function(l){ if(near(l[0], l[1], 1500)) put(B, l[0], l[1], 0, 0, 88); }); light(t, dk*.5); sc.cars.forEach(function(c){ if(near(c.x, c.y, 1000)) put(B, c.x + Math.cos(c.a)*64, c.y + Math.sin(c.a)*64, 0, 0, 46); }); }
  gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); light(t); colors([lo, hi]); put(world.S, 0, 0, 0);
  // trees step aside when they are between you and the camera
  var TR = thing(xm ? 'tree1' : 'tree0'), vx = D.x - cam.x, vy = D.y - cam.y, vv = vx*vx + vy*vy || 1, up = City.view() === 'up'; trees.forEach(function(q){ if(!near(q[0], q[1], LOW ? 1100 : 2400)) return; if(!up){ var u = clamp(((q[0] - cam.x)*vx + (q[1] - cam.y)*vy)/vv, 0, 1), d = Math.hypot(cam.x + vx*u - q[0], cam.y + vy*u - q[1]); if(d < 31*q[2] && u < .93) return; } put(TR, q[0], q[1], 0, q[0], q[2]); });
  // the garage door, and a building going up
  put(thing('gdoor'), 520, 318, D.door*31, 0, 1); var gr = City.growing(); if(gr){ var l = City.LOTS[gr.id], q = Math.min(1, gr.t/3); City.parts(City.city().lots[gr.id], l).forEach(function(p){ if(p.flat || p.z1*q < p.z0) return; box3(p.x, p.y, p.w, p.h, p.z0, Math.min(p.z1, p.z1*q + 2), p.c); }); box3(l.x + 8, l.y + l.h - 14, 7, 7, 0, 130, '#ffb02e'); box3(l.x + 8 - 20, l.y + l.h - 13, 150, 5, 126, 132, '#ffb02e'); var hx = l.x + 60 + Math.sin(gr.t*2)*50; box3(hx, l.y + l.h - 12, 1.5, 1.5, 70 + Math.sin(gr.t*5)*20, 126, '#333333'); if(Math.random() < .5) Life.puff(l.x + Math.random()*l.w, l.y + Math.random()*l.h); }
  /* things between you and the camera turn to glass, so you can always see the road. 1 is solid */
  var fp = City.view() === 'fp', cd = Math.hypot(vx, vy), gx = Math.cos(cam.yawNow), gy = Math.sin(cam.yawNow), glass = [];
  function clearOf(x, y, r){ if(up) return 1; var u = (x - cam.x)*gx + (y - cam.y)*gy, w = Math.abs((y - cam.y)*gx - (x - cam.x)*gy); if(fp) return u < 16 && u > -40 && w < 30 ? .2 : 1; return u < cd - 14 && u > -50 && w < r + 12 ? .22 : 1; }
  function car(c, al){ var on = Math.sin(t*9) > 0, dim = '#a86a1a'; if(c.still) colors([c.col, '#8f2424', dim, dim, '#7a2626', '#26407a']); else colors([c.col || '#ffffff', c.brake ? '#ff2626' : '#8f2424', c.sig === 'l' && on ? '#ffc21a' : dim, c.sig === 'r' && on ? '#ffc21a' : dim, Math.sin(t*14) > 0 ? '#ff4040' : '#5a1c1c', Math.sin(t*14) > 0 ? '#1c2c5a' : '#4f8dff']); put(carMesh(c.kind), c.x, c.y, 0, c.a, CAR); }
  sc.cars.forEach(function(c){ if(!near(c.x, c.y, far + 500) || (c.me && fp)) return; if(!c.me && clearOf(c.x, c.y, 12) < 1) glass.push(c); else car(c); });
  if(!D.foot && City.view() !== 'fp' && !D.veh && Garage.kind() === 'jeep') driver(D, t);
  // people
  sc.people.forEach(function(p){ if(!near(p.x, p.y, far) || (!p.me && !up && Math.hypot(p.x - cam.x, p.y - cam.y) < 24)) return; human(p); });
  gl.uniform4f(U.uA, 0, 0, 0, 0); if(window.Plane) Plane.around().forEach(function(o){ if(near(o.x, o.y, 2600)) airplane(o, t); });
  if(window.Train) rails(Train.parts(t), far + 500); if(window.Play && near(2190, 985, 1300)) rails(Play.parts(t), 1300);
  sc.things.forEach(function(o){ if(near(o.x, o.y, far)) put(thing(o.k), o.x, o.y, (o.h || 0) + (o.k === 'ball' ? 7 : 0), o.a || 0, o.s || 1); });
  if(window.Deep) Deep.holes.forEach(function(h, n){ if(!near(h.x, h.y, 1100)) return; if(!h.pond) put(thing('hole'), h.x, h.y, 0, 0, 1); for(var i=0; i<4; i++){ var k = (t*.4 + i*.25 + n*.13) % 1; put(thing('bub'), h.x + Math.sin(t*2 + i*2)*6 + (h.pond ? 14 : 0), h.y + Math.cos(t*1.7 + i)*5, 3 + k*38, 0, (.5 + i*.18)*(1 - k*.5)); } });
  // the lights
  function gate(s){ var st = City.light(s.c, s.ax); put(models[s.key], s.x, s.y, 0, s.a, 1); if(s.al < 1) light(t, Math.max(.5, s.al)); colors([st === 'r' ? '#ff3030' : '#4a1616', st === 'y' ? '#ffd23f' : '#4a3d14', st === 'g' ? '#35f07a' : '#123f22']); s.zs.forEach(function(z){ put(thing('lamp3'), s.x + (s.fx - 7)*Math.cos(s.a) - z*Math.sin(s.a), s.y + (s.fx - 7)*Math.sin(s.a) + z*Math.cos(s.a), 0, s.a, 1); }); if(s.al < 1) light(t, s.al); }
  var clear_ = []; gates.forEach(function(s){ if(!near(s.hx, s.hy, 1500)) return; s.al = 1; if(!up){ var u = (s.hx - cam.x)*gx + (s.hy - cam.y)*gy, back = Math.cos(s.a)*gx + Math.sin(s.a)*gy < .5, from = (fp ? 0 : cd) + (back ? 70 : 34); s.al = (.13 + .87*clamp((u - from)/60, 0, 1))*clamp((u - 24)/40, 0, 1); if(s.al < .02) return; } if(s.al < 1) clear_.push(s); else gate(s); });
  if(glass.length || clear_.length){ gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); light(t, .22); glass.forEach(function(c){ if(Math.hypot(c.x - cam.x, c.y - cam.y) > 46) car(c); }); clear_.forEach(function(s){ light(t, s.al); gate(s); }); gl.depthMask(true); gl.disable(gl.BLEND); light(t); }
}
/* the trains, the gates and the cows: each piece can climb and turn */
function rails(L, m){ L.forEach(function(o){ if(!near(o.x, o.y, o.tiny ? 600 : m)) return; colors(o.c); var X = axes(o.a, o.p, 0), s = o.s || 1; turned(thing(o.k), [o.x, o.h, o.y], times(X.f, s), times(X.u, s), times(X.r, s)); }); gl.uniformMatrix4fv(U.uM, false, ONE); }
function human(p){ var f = p.f, s = (f.kid ? 21 : 28)*MAN*(p.sz || 1), bz = (f.kid ? .85 : 1.05)*MAN;
    if(p.sit || p.tilt || p.skate){ var X = axes(p.a, p.tilt || 0, p.roll || 0); colors([f.skin, f.hair, f.shirt, f.santaHat ? '#d9302f' : f.hatC || '#d9534f', f.apron || f.scarf || '#d9302f', f.pants || '#3b4663']); gl.uniform4f(U.uA, p.leg || 0, p.wave ? 1 + Math.sin((p.ph || 0)*12)*.5 : 0, p.sit ? 1 : 0, 0); turned(personMesh(f, LOW && !p.me), [p.x, p.h || 0, p.y], times(X.f, s), times(X.u, s), times(X.r, s)); if(p.skate) turned(thing('rink:skates'), [p.x, p.h || 0, p.y], times(X.f, s), times(X.u, s), times(X.r, s)); gl.uniformMatrix4fv(U.uM, false, ONE); return; } if(p.ride){ gl.uniform4f(U.uA, 0, 0, 0, 0); colors(['#ffffff', '#ffffff', '#ffffff', '#ffffff', '#ffffff', '#ffffff', f.bikeC || (p.ride === 'bike' ? '#ff4d6d' : '#4a78c2')]); put(thing(p.ride === 'bike' ? 'bike' : 'scoot'), p.x, p.y, p.h || 0, p.a, bz); if(f.up) put(thing(f.up), p.x, p.y, p.h || 0, p.a, bz); }
    colors([f.skin, f.hair, f.shirt, f.santaHat ? '#d9302f' : f.hatC || '#d9534f', f.apron || f.scarf || '#d9302f', f.pants || '#3b4663']); gl.uniform4f(U.uA, p.mv ? Math.sin((p.ph || 0)*(p.ride ? 9 : 11)) : 0, p.wave ? 1 + Math.sin((p.ph || 0)*12)*.5 : 0, p.ride === 'bike' ? 1 : 0, 0); put(personMesh(f, !p.me && Math.hypot(p.x - cam.x, p.y - cam.y) > (LOW ? 120 : 330)), p.x - (p.ride === 'bike' ? Math.cos(p.a)*3 : 0), p.y - (p.ride === 'bike' ? Math.sin(p.a)*3 : 0), (p.h || 0) + (p.ride === 'bike' ? (f.kid ? 6 : 6.5) : p.ride ? 4 : 0), p.a, s); }
/* you, sitting in the jeep: it has no roof, so everybody can see you */
function driver(D){ var c = Math.cos(D.a), q = Math.sin(D.a); var mf = Life.me(); colors([mf.skin, mf.hair, mf.shirt, mf.shirt, '#d9302f', '#3b4663']); gl.uniform4f(U.uA, 0, 0, 1, 0); put(personMesh(mf), D.x + (-8*c + 5.6*q)*CAR, D.y + (-8*q - 5.6*c)*CAR, 6*CAR, D.a, 21*CAR); gl.uniform4f(U.uA, 0, 0, 0, 0); }

/* ============================ INSIDE A GARAGE, AND PICTURES OF CARS ============================ */
var CC = ['#8f2424', '#a86a1a', '#a86a1a', '#5a1c1c', '#1c2c5a'];
function inside(w, h, bg, fog){ gl.viewport(0, 0, w, h); gl.clearColor(bg[0], bg[1], bg[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(U.uV, false, V); gl.uniform3f(U.uF, bg[0], bg[1], bg[2]); gl.uniform2f(U.uG, 5000, .001); gl.uniform4f(U.uA, 0, 0, 0, 0); cur = null; gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); dk = 0; light(fog || 0); }
function roomMesh(){ if(models.room) return models.room; var M = new Mesh(), i; M.flat(-172, -116, 344, 232, '#c2bcb1'); for(i=1; i<6; i++) M.flat(-172 + i*57, -116, .8, 232, '#aaa498', .2); M.box(-176, 176, 0, 84, -120, -116, '#f4e3d0'); M.box(-176, -172, 0, 84, -120, 116, '#ecd6c0'); M.box(172, 176, 0, 84, -120, 116, '#ecd6c0'); M.box(-172, 172, 0, 5, -116, -114.6, '#d96a8a'); M.flat(-2000, -2000, 4000, 4000, '#5a4a52', -1);
  M.box(-150, -40, 34, 72, -116, -114.8, '#b98a52'); for(i=0; i<7; i++){ var x = -140 + i*15; M.box(x, x + 2.4, 42, 62, -114.8, -113, ['#c9d1d8', '#d9302f', '#ffb02e'][i % 3]); M.box(x - 2.4, x + 4.8, 58 - (i % 2)*4, 63, -114.8, -112.6, '#7d8a94'); } M.box(-10, 50, 38, 70, -116, -114.8, '#ffffff'); M.box(-7, 47, 41, 67, -115, -114.4, '#a9d8f2'); M.box(19, 21, 41, 67, -115, -113.8, '#ffffff'); M.box(80, 150, 56, 58.6, -116, -104, '#b98a52'); [[90, '#4fa8ff'], [106, '#ffd23f'], [120, '#4fd06a'], [136, '#ff8ad0']].forEach(function(q){ M.cone(q[0], 58.6, 69, -110, 4.6, 4.6, q[1], 9); }); return models.room = M.done(); }
function room(t, R){
  if(!ok()) return false; show(true); try{
    var k = LOW ? .8 : Math.min(DPR, 1.75); if(can.width !== Math.round(VW*k) || can.height !== Math.round(VH*k)){ can.width = Math.round(VW*k); can.height = Math.round(VH*k); }
    tanV = .5; tanH = tanV*VW/VH; var pit = VH > VW ? -.95 : -.78, d = Math.max(190/tanH + 95, 330); aim(0, Math.cos(pit)*d - 4, 8 - Math.sin(pit)*d, -Math.PI/2, pit); inside(can.width, can.height, rgb('#5a4a52'), t); put(roomMesh(), 0, 0, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); R.L.forEach(function(o){ if(o.flat) put(thing(o.k), o.x, o.y, 0, o.a, 1); }); colors(['#101a28']); light(t, .4); R.L.forEach(function(o){ if(!o.flat) put(thing('blob'), o.x, o.y, .8, 0, o.r*1.15); }); if(R.sel){ colors(['#ffd23f']); light(t, .9); put(thing('blob'), R.sel.x, R.sel.y, 1, 0, Math.max(26, (R.sel.flat ? 60 : R.sel.r*1.45)) + Math.sin(t*5)*2); } gl.depthMask(true); gl.disable(gl.BLEND); light(t);
    R.L.forEach(function(o){ if(o.flat) return; var up = R.drag && R.drag.o === o ? 5 : 0; if(o.car){ colors([o.col].concat(CC)); put(carMesh(o.k), o.x, o.y, up, o.a, .9); } else { colors(['#ffffff', '#ffffff', '#ffffff', '#ffffff', '#ffffff', '#ffffff', o.col || '#ffffff']); put(thing(o.k), o.x, o.y, up + (o.k === 'ball' ? 7 : 0), o.a, 1); if(o.up) put(thing(o.up), o.x, o.y, up, o.a, 1); } });
    R.people.forEach(human); gl.uniform4f(U.uA, 0, 0, 0, 0);
    ctx.clearRect(0, 0, VW, VH); return true; }catch(e){ console.error('3D garage', e); return false; }
}
function roomAt(px, py){ var d = ray(px, py); if(d[1] >= -.01) return null; var q = -cam.h/d[1]; return [cam.x + d[0]*q, cam.y + d[2]*q]; }
function roomPick(px, py, L){ var d = ray(px, py), b = null, flat = null, h; if(d[1] >= -.01) return null; for(h=24; h>=0 && !b; h-=4){ var q = (h - cam.h)/d[1], x = cam.x + d[0]*q, y = cam.y + d[2]*q, bd = 1e9; L.forEach(function(o){ var e = Math.hypot(o.x - x, o.y - y); if(o.flat){ if(h === 0 && Math.abs(o.x - x) < 54 && Math.abs(o.y - y) < 40) flat = o; return; } if(e < Math.max(15, o.r) && e < bd){ bd = e; b = o; } }); } return b || flat; }
function pic(k, col){
  if(!ok()) return null; try{ var w = 300, h = 180, c = document.createElement('canvas'), o = [cam.x, cam.y, cam.h]; c.width = w; c.height = h; if(can.width < w || can.height < h){ can.width = Math.max(can.width, w); can.height = Math.max(can.height, h); } tanV = .3; tanH = .5; aim(56, 68, 44, Math.atan2(-68, -56), -.33); inside(w, h, rgb('#123c58')); colors([col].concat(CC)); put(carMesh(k), 0, 0, 0, 0, 1); c.getContext('2d').drawImage(can, 0, can.height - h, w, h, 0, 0, w, h); c.style.borderRadius = '12px'; cam.x = o[0]; cam.y = o[1]; cam.h = o[2]; return c; }catch(e){ console.error('3D picture', e); return null; }
}
/* ============================ THE GYM ============================
   gym.js works out the poses. Here every arm, leg and body is one small mesh, turned and stretched into place */
function gymMesh(k){
  var key = 'gym' + k; if(models[key]) return models[key]; var M = new Mesh(), n = LOW ? 8 : 14, i, A_ = {s:0}, q;
  if(k === 'limb') M.lathe(0, 0, [[1.04, 0], [1, .3], [.95, .7], [.88, 1]], A_, n);
  else if(k === 'ball') M.ball(0, 0, 0, 1, A_, LOW ? 9 : 14, LOW ? 6 : 9);
  else if(k === 'foot') M.ball(0, 0, 0, 1, A_, LOW ? 8 : 12, LOW ? 5 : 8, 0, 1, .52, .56);
  else if(k === 'gi' || k === 'shirt'){ // 1 tall, the front looks along x. slots: 0 jacket, 1 belt, 2 the line along the belt, 3 tape, 4 the dark end, 5 skin
    q = [[0, -.1], [.27, -.06], [.31, .06], [.29, .2], [.30, .42], [.33, .64], [.34, .8], [.26, .95], [.12, 1.04], [0, 1.05]]; M.lathe(0, 0, q, A_, LOW ? 10 : 18, .74, 1.12);
    if(k === 'gi'){ M.lathe(0, 0, [[.30, .02], [.35, .04], [.355, .17], [.30, .19]], {s:1}, LOW ? 10 : 18, .76, 1.08); M.lathe(0, 0, [[.352, .078], [.362, .085], [.362, .125], [.352, .132]], {s:2}, LOW ? 10 : 18, .76, 1.08); if(!LOW) M.lathe(0, 0, [[.29, -.24], [.37, -.2], [.34, .06]], A_, 18, .76, 1.06); else M.lathe(0, 0, [[.36, -.2], [.33, .06]], A_, 10, .76, 1.06);
      M.ball(.285, .1, 0, .065, {s:1}, 9, 6); M.stick([.29, .1, .02], [.33, -.2, .13], .034, {s:1}); M.stick([.29, .1, -.02], [.32, -.2, -.12], .034, {s:1}); M.stick([.325, -.12, .105], [.33, -.19, .127], .042, {s:4}); M.stick([.27, .2, -.07], [.265, .72, .1], .03, {s:0, k:[.86, .87, .9]}); M.stick([.27, .72, .1], [.14, .98, .15], .034, {s:0, k:[.86, .87, .9]}); M.stick([.27, .55, .0], [.265, .72, -.1], .03, {s:0, k:[.86, .87, .9]}); M.stick([.265, .72, -.1], [.14, .98, -.15], .034, {s:0, k:[.86, .87, .9]}); M.ball(.2, .84, 0, .1, {s:5}, 9, 6, 0, 1, .15, .1); }
    else M.lathe(0, 0, [[.31, -.02], [.33, .0], [.33, .1], [.30, .12]], {s:1}, LOW ? 10 : 18, .76, 1.08); }
  else if(k === 'bag'){ M.lathe(0, 0, [[0, -38], [6, -37.4], [8, -35], [8.2, -20], [8, -2], [6, 0], [0, .4]], '#c22a2a', LOW ? 10 : 20); M.lathe(0, 0, [[8.2, -14], [8.5, -13.6], [8.5, -9.4], [8.2, -9]], '#ffffff', LOW ? 10 : 20); M.lathe(0, 0, [[8.1, -32], [8.4, -31.6], [8.4, -30], [8.1, -29.6]], '#7a1a1a', LOW ? 10 : 20); for(i=0; i<4; i++) M.stick([Math.cos(i*1.571)*6, 0, Math.sin(i*1.571)*6], [0, 12, 0], .5, '#8a939b'); M.stick([0, 12, 0], [0, 62, 0], .7, '#8a939b'); }
  else if(k === 'front'){ // the wall behind you: left out when you walk around, so you can see in
    benchAt(M, 198); var R = 230, H = 118; M.quad([-R,-1,R],[R,-1,R],[R,H,R],[-R,H,R],[0,0,-1],rgb('#f1e6d2')); M.box(-R, R, 0, 30, R - 3, R, '#3f6ea8');
    M.box(-90, 90, 46, 100, R - 2, R, '#2b3138'); M.box(-86, 86, 50, 96, R - 2.8, R - 2, '#ffffff'); [-60, -20, 20, 60].forEach(function(x, i){ M.ball(x, 76, R - 3, 8, ['#4a78c2', '#d9302f', '#ffb02e', '#2f9a55'][i], 10, 7, 0, 1, 8, 1); M.box(x - 7, x + 7, 58, 66, R - 4, R - 2.8, ['#4a78c2', '#d9302f', '#ffb02e', '#2f9a55'][i]); }); }
  else { // the room
    var R = 230, H = 118, wall = '#f1e6d2', j; M.flat(-R, -R, R*2, R*2, '#c9a06a', -.4); M.flat(-150, -150, 300, 300, '#e9b93f', 0); for(i=0; i<6; i++) for(j=0; j<6; j++) M.flat(-132 + i*44 + .5, -132 + j*44 + .5, 43, 43, (i + j) % 2 ? '#4f86c6' : '#5b93d2', .15);
    M.quad([-R,-1,-R],[R,-1,-R],[R,H,-R],[-R,H,-R],[0,0,1],rgb(wall)); M.quad([-R,-1,-R],[-R,-1,R],[-R,H,R],[-R,H,-R],[1,0,0],rgb('#ecdfc8')); M.quad([R,-1,-R],[R,-1,R],[R,H,R],[R,H,-R],[-1,0,0],rgb('#ecdfc8'));
    [[-1, 'z'], [-1, 'x'], [1, 'x']].forEach(function(s){ var w = s[0]*R, a = Math.min(w, w - s[0]*3), b = Math.max(w, w - s[0]*3); if(s[1] === 'z') M.box(-R, R, 0, 30, a, b, '#3f6ea8'); else M.box(a, b, 0, 30, -R, R, '#3f6ea8'); });
    // the belts on the wall, windows, a mirror, a clock and a bench
    M.box(-96, 96, 50, 100, -R, -R + 2, '#8a5f38'); ['#f6f6f2', '#9aa0a8', '#ffd23f', '#ff8a2f', '#2f9a55', '#2f62d0', '#7a3fb0', '#6b4423', '#22262e'].forEach(function(c, i){ var x = -80 + i*20; M.box(x - 4, x + 4, 56, 94, -R + 2, -R + 4, c); M.box(x - 4, x + 4, 60, 66, -R + 4, -R + 4.6, i === 8 ? '#c22a2a' : '#22262e'); if(i < 5) M.box(x - 1, x + 1, 68, 94, -R + 4, -R + 4.4, i ? '#ffffff' : '#dfe4e8'); });
    [-170, 170].forEach(function(x){ M.box(x - 34, x + 34, 46, 100, -R, -R + 2, '#ffffff'); M.box(x - 30, x + 30, 50, 96, -R + 2, -R + 2.6, '#a9d8f2'); M.box(x - 1.4, x + 1.4, 50, 96, -R + 2.6, -R + 4, '#ffffff'); }); [-100, 0, 100].forEach(function(z){ M.box(-R, -R + 2, 46, 100, z - 34, z + 34, '#ffffff'); M.box(-R + 2, -R + 2.6, 50, 96, z - 30, z + 30, '#a9d8f2'); M.box(R - 2, R, 40, 104, z - 46, z + 46, '#cfe0ea'); M.box(R - 2.6, R - 2, 43, 101, z - 43, z + 43, '#dceaf2'); });
    benchAt(M, -198); [[-196, -190, '#d9302f'], [-196, -166, '#4a78c2'], [196, -190, '#ffb02e']].forEach(function(b){ M.ball(b[0], 12, b[1], 12, b[2]); }); }
  return models[key] = M.done();
}
var MM = new Float32Array(16);
/* draw m with its x, y and z sides along X, Y and Z, starting from o */
function turned(m, o, X, Y, Z){ MM[0] = X[0]; MM[1] = X[1]; MM[2] = X[2]; MM[3] = 0; MM[4] = Y[0]; MM[5] = Y[1]; MM[6] = Y[2]; MM[7] = 0; MM[8] = Z[0]; MM[9] = Z[1]; MM[10] = Z[2]; MM[11] = 0; MM[12] = o[0]; MM[13] = o[1]; MM[14] = o[2]; MM[15] = 1; gl.uniformMatrix4fv(U.uM, false, MM); put(m, 0, 0, 0); }
function times(a, k){ return [a[0]*k, a[1]*k, a[2]*k]; }
/* the round pieces that gym.js makes from a pose */
function benchAt(M, z){ M.box(-60, 60, 12, 16, z - 9, z + 9, '#b98a52'); M.box(-54, -48, 0, 12, z - 7, z + 7, '#7a5230'); M.box(48, 54, 0, 12, z - 7, z + 7, '#7a5230'); }
/* people in the gym are as tall as the two who train */
function big(p){ p.sz = p.f.kid ? 1.9 : 1.78; human(p); }
function bodies(parts){
    var last_ = '', a, l;
    function tint(c){ if(c !== last_){ colors([c]); last_ = c; } }
    parts.forEach(function(o){ var X, Y, Z, a, l; if(o.k === 'ball'){ tint(o.c); turned(gymMesh('ball'), o.p, [o.r, 0, 0], [0, o.r, 0], [0, 0, o.r]); }
      else if(o.k === 'limb'){ tint(o.c); Y = [o.b[0] - o.a[0], o.b[1] - o.a[1], o.b[2] - o.a[2]]; X = cross(Y, Math.abs(Y[1]) > Math.abs(Y[0]) + Math.abs(Y[2]) ? [1, 0, 0] : [0, 1, 0]); norm(X); Z = cross(X, Y); norm(Z); turned(gymMesh('limb'), o.a, times(X, o.r), Y, times(Z, o.r)); }
      else if(o.k === 'foot'){ tint(o.c); X = o.d; Y = [0, 1, 0]; if(Math.abs(X[1]) > .8) Y = [1, 0, 0]; Z = cross(X, Y); norm(Z); Y = cross(Z, X); turned(gymMesh('foot'), o.p, times(X, 4), times(Y, 4), times(Z, 4)); }
      else if(o.k === 'torso'){ last_ = ''; colors([o.gi, o.belt, o.trim, '#ffffff', '#22262e', '#e8b896']); turned(gymMesh(o.kick ? 'shirt' : 'gi'), o.p, times(o.f, o.s), times(o.u, o.s), times(o.r, o.s)); }
      else if(o.k === 'head'){ last_ = ''; l = o.look.kid ? 38 : 46; a = o.look.kid ? .8 : .84; Z = cross(o.f, o.u); norm(Z); colors([o.look.skin, o.look.hair, o.look.shirt, o.look.shirt, '#ffffff', '#ffffff']); turned(personMesh(o.look), [o.p[0] - o.u[0]*a*l, o.p[1] - o.u[1]*a*l, o.p[2] - o.u[2]*a*l], times(o.f, l), times(o.u, l), times(Z, l)); } });
    gl.uniformMatrix4fv(U.uM, false, ONE);
}
/* the gym as a room to walk in */
function hall(t, S){
  if(!ok()) return false; show(true); try{
    var k = LOW ? .8 : Math.min(DPR, 1.75), c = Math.cos(S.sw), q = Math.sin(S.sw); if(can.width !== Math.round(VW*k) || can.height !== Math.round(VH*k)){ can.width = Math.round(VW*k); can.height = Math.round(VH*k); } S.cam.lift = S.lift; S.cam.slide = S.slide; airCam(S.cam); inside(can.width, can.height, rgb('#e6dac4'), t); put(gymMesh('room'), 0, 0, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); colors(['#0b1830']); light(t, .3); S.people.forEach(function(p){ put(thing('blob'), p.x, p.y, .5, 0, p.f.kid ? 12 : 15); }); put(thing('blob'), 88, -62, .5, 0, 34); put(thing('blob'), 180, 80, .5, 0, 13); if(S.goal){ colors(['#ffd23f']); light(t, .8); put(thing('blob'), S.goal[0], S.goal[1], .7, 0, 11 + Math.sin(t*6)*1.5); } gl.depthMask(true); gl.disable(gl.BLEND); light(t);
    S.people.forEach(big); gl.uniform4f(U.uA, 0, 0, 0, 0); turned(gymMesh('bag'), [180 + q*50, 51 + (1 - c)*20, 80], [c, q, 0], [-q, c, 0], [0, 0, 1]); bodies(S.parts); gl.uniformMatrix4fv(U.uM, false, ONE); ctx.clearRect(0, 0, VW, VH); return true;
  }catch(e){ console.error('3D gym room', e); try{ gl.uniformMatrix4fv(U.uM, false, ONE); }catch(e2){} return false; }
}
function hallAt(px, py){ return roomAt(px - slide*VW/2, py + lift*VH/2); }
function gym(t, S){
  if(!ok()) return false; show(true); try{
    var k = LOW ? .8 : Math.min(DPR, 1.75), i, last_ = ''; if(can.width !== Math.round(VW*k) || can.height !== Math.round(VH*k)){ can.width = Math.round(VW*k); can.height = Math.round(VH*k); }
    var fy = S.side ? .84 : S.frac, fx = S.side ? S.frac : 1, W_ = VW/VH; tanV = .36; tanH = tanV*W_; var d = clamp(Math.max((S.top + 22)/(2*tanV*fy), 88/(2*tanH*fx)), 90, 215), cp = Math.cos(S.pit), yaw = S.yaw - Math.PI/2; aim(S.c[0] - Math.cos(yaw)*cp*d, S.c[1] - Math.sin(yaw)*cp*d, S.top*.46 - Math.sin(S.pit)*d, yaw, S.pit);
    var oy = S.side ? -.14 : 1 - S.frac, ox = S.side ? S.frac - 1 : 0; for(i=0; i<4; i++){ V[i*4] += ox*V[i*4 + 3]; V[i*4 + 1] += oy*V[i*4 + 3]; }      // the picture sits in the part of the glass the buttons leave free
    inside(can.width, can.height, rgb('#e6dac4'), t); put(gymMesh('room'), 0, 0, 0); put(gymMesh('front'), 0, 0, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); colors(['#0b1830']); light(t, .3); S.blobs.forEach(function(b){ put(thing('blob'), b[0], b[2], .5, 0, clamp(20 - b[1]*.18, 11, 20)); }); if(S.bag) put(thing('blob'), 29, 0, .5, 0, 12); put(thing('blob'), -78, -92, .5, 0, 16); gl.depthMask(true); gl.disable(gl.BLEND); light(t);
    if(S.coach) big({x:-78, y:-92, a:Math.atan2(92, 78), f:S.coach, h:0}); gl.uniform4f(U.uA, 0, 0, 0, 0);
    if(S.bag){ var c = Math.cos(S.sw), q = Math.sin(S.sw); turned(gymMesh('bag'), [29 + q*50, 51 + (1 - c)*20, 0], [c, q, 0], [-q, c, 0], [0, 0, 1]); }
    bodies(S.parts); (S.people || []).forEach(big); gl.uniform4f(U.uA, 0, 0, 0, 0);
    gl.uniformMatrix4fv(U.uM, false, ONE); ctx.clearRect(0, 0, VW, VH); return true;
  }catch(e){ console.error('3D gym', e); try{ gl.uniformMatrix4fv(U.uM, false, ONE); }catch(e2){} return false; }
}
/* ============================ FLYING ============================
   plane.js does the flying. Here is the airplane, made of parts that move, and the view from the air */
function planeMesh(k){
  var key = 'air_' + k; if(models[key]) return models[key]; var M = new Mesh(), A_ = {s:0}, B = {s:1}, G = '#7fb3cf', s, i; M.soft = 1.2;
  if(k === 'body'){
    M.hull([[15.4, 6, 9.2, 2], [14.6, 4.8, 10.2, 3.2], [11, 3.8, 11, 3.9], [6.4, 3.4, 11.6, 4.3], [0, 3.2, 11.8, 4.5], [-5, 3.6, 11.8, 4.3], [-12, 5.8, 11.2, 2.7], [-19, 8, 10.6, 1.1], [-21, 8.8, 10.2, .5]], A_, .72); M.hull([[7, 11, 11.8, 3.6], [3.6, 11, 15.8, 3.9], [-3.4, 11, 15.8, 3.9], [-8.4, 10.6, 11.8, 3]], G, .6);
    for(s=-1; s<2; s+=2){ M.stick([7.2, 11.4, s*3.6], [3.6, 15.9, s*3.8], .36, A_); M.stick([.4, 11.4, s*4.35], [.2, 15.9, s*4], .42, A_); M.stick([-4, 11.4, s*4.1], [-4.2, 15.8, s*3.8], .5, A_); M.box(-13, 13.4, 7.2, 8.2, s*3.5 - .9, s*3.5 + .9, B); M.stick([1, 5, s*4], [.8, 15.8, s*13], .45, A_);
      M.stick([-1.6, 4.6, s*3.4], [-2.2, 2, s*6.4], .5, A_); M.wheel(-2.2, 1.9, s*6.9, 1.9, .7, '#23272d'); M.box(-3.2, 4.4, 15.6, 16.8, s > 0 ? 0 : -23.6, s > 0 ? 23.6 : 0, A_); M.box(2.6, 4.7, 15.7, 16.7, s > 0 ? 17 : -23.9, s > 0 ? 23.9 : -17, B); }
    M.stick([10.6, 4.4, 0], [11.2, 1.8, 0], .5, A_); M.wheel(11.2, 1.6, 0, 1.6, .6, '#23272d'); M.box(-20.4, -15.6, 9.6, 10.3, -8.2, 8.2, A_); M.prism([[-13, 10.6], [-17.4, 18.6], [-19.6, 18.6], [-19.6, 10.2]], .45, A_); M.prism([[-15.6, 15.3], [-17.4, 18.6], [-19.6, 18.6], [-19.6, 15.3]], .55, B); M.em = 3; M.ball(-18.4, 19.2, 0, .6, '#ff4d4d', 7, 5); M.em = 1; M.ball(1, 16.2, -24, .5, '#ff4d4d', 6, 4); M.ball(1, 16.2, 24, .5, '#4fe07a', 6, 4); M.em = 0;
    M.ball(15.8, 7.6, 0, 1.5, B, 10, 7, 0, 1, 1.4, 1.4); }
  // moving parts: the hinge is at 0, and each one trails behind it
  else if(k === 'ail') M.box(-2.3, 0, -.5, .5, -5, 5, B); else if(k === 'flap') M.box(-2.6, 0, -.5, .5, -4.3, 4.3, A_); else if(k === 'elev') M.box(-2.7, 0, -.32, .32, -8.2, 8.2, B); else if(k === 'rud') M.prism([[0, -.6], [0, 8.2], [-2, 8.2], [-2.6, -.6]], .4, B);
  else if(k === 'prop'){ M.box(-.25, .25, -8, 8, -.7, .7, '#2b3138'); M.box(-.3, .3, 7, 8, -.72, .72, '#ffd23f'); M.box(-.3, .3, -8, -7, -.72, .72, '#ffd23f'); }
  else if(k === 'disc') for(i=0; i<20; i++){ var a = i/20*TAU, b = (i+1)/20*TAU; M.tri([0,0,0], [0,Math.sin(a)*7.8,Math.cos(a)*7.8], [0,Math.sin(b)*7.8,Math.cos(b)*7.8], [1,0,0], A_); }
  else if(k === 'hoop'){ M.em = 1; var n = LOW ? 16 : 30, R = 56; for(i=0; i<n; i++){ var p = i/n*TAU, q = (i+1.06)/n*TAU; M.stick([0, Math.sin(p)*R, Math.cos(p)*R], [0, Math.sin(q)*R, Math.cos(q)*R], 3.4, A_); } }
  return models[key] = M.done();
}
/* forward, up and right for something that points along yaw a, nose up p, and leans right r */
function axes(a, p, r){ var f = [Math.cos(a)*Math.cos(p), Math.sin(p), Math.sin(a)*Math.cos(p)], s = [-Math.sin(a), 0, Math.cos(a)], u = cross(s, f), c = Math.cos(r), q = Math.sin(r); return {f:f, r:[s[0]*c - u[0]*q, s[1]*c - u[1]*q, s[2]*c - u[2]*q], u:[u[0]*c + s[0]*q, u[1]*c + s[1]*q, u[2]*c + s[2]*q]}; }
/* o: x, y, h, a, p, r and c: how far each control is moved, from -1 to 1 */
/* Santa's sleigh in the sky: the sled, eight reindeer that gallop, Santa, and who sits next to him */
function sled3(o, t){
  var X = axes(o.a, o.p || 0, o.r || 0), O = [o.x, o.h, o.y], i, z; function at(x, y, z){ return [0, 1, 2].map(function(i){ return O[i] + X.f[i]*x + X.u[i]*y + X.r[i]*z; }); }
  gl.uniform4f(U.uA, 0, 0, 0, 0); turned(thing('sled'), O, X.f, X.u, X.r); for(i=0; i<4; i++) for(z=-1; z<2; z+=2){ var w = t*9 + i*1.4 + z; turned(thing('deer' + (o.run === false ? 0 : ((Math.floor(w/6.2832*4) % 4) + 4) % 4)), at(52 + i*30, o.run === false ? 0 : Math.sin(w)*2.2 + 1, z*7), X.f, X.u, X.r); if(i === 3 && z > 0) turned(thing('nose'), at(52 + i*30 + 17.5, (o.run === false ? 0 : Math.sin(w)*2.2 + 1) + 23, z*7), X.f, X.u, X.r); }
  [[{skin:'#f7dcc6', hair:'#ffffff', style:'short', shirt:'#d9302f', beard:'#ffffff', santaHat:1, scarf:'#ffffff', pants:'#d9302f'}, -5.2, 28, o.wave], [o.f || {kid:1, skin:'#f7dcc6', hair:'#e9c46a', style:'pony', shirt:o.c2 || '#ff6f9c'}, 5.6, 21, 0]].forEach(function(q){ var f = q[0], s = q[2]*MAN*1.02; colors([f.skin || '#f7dcc6', f.hair || '#e9c46a', f.shirt || '#ff6f9c', f.santaHat ? '#d9302f' : f.hatC || '#d9534f', f.apron || f.scarf || '#d9302f', f.pants || '#3b4663']); gl.uniform4f(U.uA, 0, q[3] ? 1 + Math.sin(t*12)*.5 : 0, 1, 0); turned(personMesh(f, false), at(-4, 7, q[1]), times(X.f, s), times(X.u, s), times(X.r, s)); });
  gl.uniform4f(U.uA, 0, 0, 0, 0); gl.uniformMatrix4fv(U.uM, false, ONE);
}
function airplane(o, t){
  if(o.k === 'sleigh') return sled3(o, t);
  var X = axes(o.a, o.p || 0, o.r || 0), O = [o.x, o.h, o.y], c = o.c || {}, col = [o.c1 || '#ffffff', o.c2 || '#3f7dc0']; function at(x, y, z){ return [0, 1, 2].map(function(i){ return O[i] + X.f[i]*x + X.u[i]*y + X.r[i]*z; }); }
  function hinge(k, x, y, z, ang, up){ var q = Math.cos(ang), s = Math.sin(ang), A_, B_, C_; if(up){ A_ = [0,1,2].map(function(i){ return X.f[i]*q + X.r[i]*s; }); C_ = [0,1,2].map(function(i){ return X.r[i]*q - X.f[i]*s; }); B_ = X.u; } else { A_ = [0,1,2].map(function(i){ return X.f[i]*q + X.u[i]*s; }); B_ = [0,1,2].map(function(i){ return X.u[i]*q - X.f[i]*s; }); C_ = X.r; } turned(planeMesh(k), at(x, y, z), A_, B_, C_); }
  colors(col); turned(planeMesh('body'), O, X.f, X.u, X.r); hinge('ail', -3.2, 16.2, -18.4, (c.ail || 0)*.45); hinge('ail', -3.2, 16.2, 18.4, -(c.ail || 0)*.45); hinge('flap', -3.2, 16.2, -8.8, (c.flap || 0)*.62); hinge('flap', -3.2, 16.2, 8.8, (c.flap || 0)*.62); hinge('elev', -20.4, 9.95, 0, -(c.ele || 0)*.42); hinge('rud', -19.8, 10.6, 0, (c.rud || 0)*-.45, 1);
  var w = t*(c.pow ? 9 + c.pow*16 : 0) + .5, q = Math.cos(w), s = Math.sin(w); turned(planeMesh('prop'), at(16.6, 7.6, 0), X.f, [0,1,2].map(function(i){ return X.u[i]*q + X.r[i]*s; }), [0,1,2].map(function(i){ return X.r[i]*q - X.u[i]*s; }));
  if(c.pow){ gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); colors(['#dfe8ee']); light(t, .22); turned(planeMesh('disc'), at(16.7, 7.6, 0), X.f, X.u, X.r); light(t); gl.depthMask(true); gl.disable(gl.BLEND); }
  gl.uniformMatrix4fv(U.uM, false, ONE);
}
/* put the camera anywhere, looking any way. lift moves the picture up the glass, to leave room for the dials */
var lift = 0, slide = 0;
function airCam(C){
  tanV = C.tan || .5; tanH = tanV*VW/VH; aim(C.x, C.y, C.h, C.a, C.p); var X = axes(C.a, C.p, C.r || 0), e = [C.x, C.h, C.y], a = 1/tanH, b = 1/tanV, i; cf = X.f; cr = X.r; cu = X.u; function d(q){ return -(q[0]*e[0] + q[1]*e[1] + q[2]*e[2]); }
  for(i=0; i<3; i++){ V[i*4] = cr[i]*a; V[i*4 + 1] = cu[i]*b; } V[12] = d(cr)*a; V[13] = d(cu)*b; lift = C.lift || 0; slide = C.slide || 0; for(i=0; i<4; i++){ V[i*4 + 1] += lift*V[i*4 + 3]; V[i*4] += slide*V[i*4 + 3]; }
}
function airProj(x, y, h){ var p = proj(x, y, h); if(p){ p.y -= lift*VH/2; p.x += slide*VW/2; } return p; }
function fly(t, S){
  if(!ok()) return false; show(true); try{
    var k = LOW ? .8 : Math.min(DPR, 1.75), xm = Life.white(), i; if(can.width !== Math.round(VW*k) || can.height !== Math.round(VH*k)){ can.width = Math.round(VW*k); can.height = Math.round(VH*k); }
    var key = [City.rev(), xm, ''].join(); if(!world || key !== wkey && t > (world.chk || 0)){ makeWorld(); wkey = key; world.key = ''; world.chk = t + 3; }
    airCam(S.cam); gl.viewport(0, 0, can.width, can.height); dk = S.dk === undefined ? Life.dark() : Math.max(S.dk, Life.dark()); cur = null; var lo = mixc(xm ? '#dfeaf2' : '#d3ecf8', '#27356a', dk), hi = mixc(xm ? '#8fbce0' : '#58aee8', '#0a1030', dk);
    gl.clearColor(lo[0], lo[1], lo[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(U.uV, false, V); gl.uniform3f(U.uF, lo[0], lo[1], lo[2]); gl.uniform2f(U.uG, 1100, 1/3000); gl.uniform4f(U.uA, 0, 0, 0, 0); light(t);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); colors([lo, hi]); put(world.K, cam.x, cam.y, cam.h*.96); put(world.F, 0, 0, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); colors(['#101a28']); light(t, 1 - dk*.6); put(world.H, 0, 0, 0);
    S.planes.forEach(function(o){ if(o.h < 420){ light(t, .4*(1 - o.h/420)); put(thing('blob'), o.x, o.y, .3, 0, 20 + o.h*.03); } }); if(dk > .03){ gl.blendFunc(gl.SRC_ALPHA, gl.ONE); colors(['#ffcf7a']); light(t, dk*.42); lampsAt.forEach(function(l){ put(thing('blob'), l[0], l[1], 0, 0, 88); }); }
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); light(t); colors([lo, hi]); put(world.S, 0, 0, 0); function ahead(x, y, m){ var dx = x - cam.x, dy = y - cam.y; return dx*dx + dy*dy < m*m && dx*cf[0] + dy*cf[2] - cam.h*cf[1] > -80; }
    var TR = thing(xm ? 'tree1' : 'tree0'); trees.forEach(function(q){ if(ahead(q[0], q[1], LOW ? 1300 : 2600)) put(TR, q[0], q[1], 0, q[0], q[2]); }); AIR_TREES.forEach(function(q, n){ if((!LOW || n % 2) && ahead(q[0], q[1], LOW ? 1300 : 2600)) put(TR, q[0], q[1], 0, q[0], q[2]); });
    S.cars.forEach(function(c){ if(!ahead(c.x, c.y, LOW ? 900 : 1700)) return; colors([c.col || '#ffffff', '#8f2424', '#a86a1a', '#a86a1a', '#5a1c1c', '#1c2c5a']); put(carMesh(c.kind), c.x, c.y, 0, c.a, CAR); });
    S.papi.forEach(function(c, n){ colors([c]); put(thing('cube'), 2230, -352 + n*9, 1, 0, 3.4, .8); }); S.gates.forEach(function(q, n){ colors([n ? '#8fd8ff' : '#ffd23f']); var X = axes(q.a, 0, 0); if(Math.hypot(q.x - cam.x, q.y - cam.y) > 70) turned(planeMesh('hoop'), [q.x, q.h, q.y], X.f, X.u, X.r); }); gl.uniformMatrix4fv(U.uM, false, ONE);
    if(S.things) S.things.forEach(function(o){ put(thing(o.k), o.x, o.y, o.h || 0, o.a || 0, o.s || 1); });
    S.planes.forEach(function(o){ if(!o.hide) airplane(o, t); }); light(t); ctx.clearRect(0, 0, VW, VH); return true;
  }catch(e){ console.error('3D flying', e); try{ gl.uniformMatrix4fv(U.uM, false, ONE); }catch(e2){} return false; }
}
/* another time: one big model for the land, then whoever and whatever is there. See times.js */
function era(t, S){
  if(!ok()) return false; show(true); try{
    var k = (LOW ? .8 : Math.min(DPR, 1.75))*[1, .75, .55, .45, .36][slow], lo = rgb(S.sky[0]), hi = rgb(S.sky[1]), i; pace(t - last); last = t; if(dead) return false; if(can.width !== Math.round(VW*k) || can.height !== Math.round(VH*k)){ can.width = Math.round(VW*k); can.height = Math.round(VH*k); } if(!world){ makeWorld(); world.key = ''; }
    airCam(S.cam); gl.viewport(0, 0, can.width, can.height); dk = S.dk || 0; cur = null; gl.clearColor(lo[0], lo[1], lo[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(U.uV, false, V); gl.uniform3f(U.uF, lo[0], lo[1], lo[2]); gl.uniform2f(U.uG, S.fog || 900, 1/2400); gl.uniform4f(U.uA, 0, 0, 0, 0); light(t); gl.disable(gl.CULL_FACE);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); colors([lo, hi]); put(world.K, cam.x, cam.y, cam.h*.96); gl.enable(gl.DEPTH_TEST); put(thing(S.ground), 0, 0, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); colors(['#101a28']); light(t, .34); S.blobs.forEach(function(b){ put(thing('blob'), b[0], b[1], 1, 0, b[2]); }); if(S.goal){ colors(['#ffd23f']); light(t, .85); put(thing('blob'), S.goal[0], S.goal[1], 1.2, 0, 9 + Math.sin(t*6)*1.5); } gl.depthMask(true); gl.disable(gl.BLEND); light(t);
    S.things.forEach(function(o){ colors([o.c || '#ffffff']); var s = o.s || 1, m = thing(o.k); if(!o.p){ put(m, o.x, o.y, o.h || 0, o.a || 0, s, o.sy || 1); return; } var X = axes(o.a || 0, o.p, 0); turned(m, [o.x, o.h || 0, o.y], times(X.f, s), times(X.u, s), times(X.r, s)); gl.uniformMatrix4fv(U.uM, false, ONE); });
    S.cars.forEach(function(c){ colors([c.col].concat(CC)); put(carMesh(c.kind), c.x, c.y, 0, c.a, CAR); }); S.people.forEach(human); gl.uniform4f(U.uA, 0, 0, 0, 0); ctx.clearRect(0, 0, VW, VH); return true;
  }catch(e){ console.error('3D time', e); try{ gl.uniformMatrix4fv(U.uM, false, ONE); }catch(e2){} return false; }
}
function mix_(a, b, k){ return a + (b - a)*k; }
var AIR_TREES = []; (function(){ for(var i=0; i<70; i++){ var x = -900 + (i*577) % 4600, y = -1060 + (i*389) % 1000; if(y > -760 && y < -60 && x > -400 && x < 3900) continue; AIR_TREES.push([x, y, .9 + (i*37 % 10)/14]); } })();
function box3(x, y, w, h, z0, z1, c){ colors([c]); use(thing('cube')); gl.uniform4f(U.uT, x + w/2, z0, y + h/2, 1); /* stretched by scaling each side */ boxDraw(x, y, w, h, z0, z1, c); }
function boxDraw(x, y, w, h, z0, z1, c){ var n = Math.max(1, Math.round(w/Math.max(1, h))), i, s; if(w >= h){ s = h; n = Math.max(1, Math.ceil(w/h)); for(i=0; i<n; i++) put(thing('cube'), x + s/2 + (n > 1 ? i*(w - s)/(n - 1) : (w - s)/2), y + h/2, z0, 0, s, (z1 - z0)/s); } else { s = w; n = Math.max(1, Math.ceil(h/w)); for(i=0; i<n; i++) put(thing('cube'), x + w/2, y + s/2 + (n > 1 ? i*(h - s)/(n - 1) : 0), z0, 0, s, (z1 - z0)/s); } }

/* ============================ OVER ============================
   names and signs, on the flat canvas on top of the 3D one */
function over(g, t){
  var v = City.view(), far = v === 'up' ? 1200 : 1000; g.textBaseline = 'middle'; g.textAlign = 'center';
  labels.concat(window.Deep ? Deep.holes.filter(function(h){ return !h.pond; }).map(function(h){ return {x:h.x, y:h.y, h:50, t:'🕳️', key:'deep:' + h.id, m:520}; }) : []).map(function(l){ return {l:l, d:Math.hypot(l.x - cam.x, l.y - cam.y)}; }).sort(function(a, b){ return b.d - a.d; }).forEach(function(o){
    var l = o.l; if(o.d > (l.m || far)) return; var p = proj(l.x, l.y, l.h); if(!p || p.x < -120 || p.x > VW + 120 || p.y < -30 || p.y > VH) return;
    if(l.sign){ if(Math.cos(l.a - cam.yawNow) < .3 || p.k < .55 || !sees(l.x, l.y, l.h)) return; g.fillStyle = l.sign === 'STOP' ? '#ffffff' : '#1c2430'; g.font = '700 ' + Math.max(5, (l.big ? 17 : l.sign === 'STOP' ? 6 : 10.5)*p.k) + 'px Nunito, sans-serif'; g.fillText(l.sign, p.x, p.y); return; }
    if(!sees(l.x, l.y, l.h, 1)) return; var a = clamp((( l.m || far) - o.d)/160, 0, 1); g.globalAlpha = a;
    if(l.no !== undefined){ var r = clamp(9*p.k, 8, 20); g.fillStyle = '#12324a'; g.beginPath(); g.arc(p.x, p.y, r, 0, 7); g.fill(); g.strokeStyle = '#ffd479'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#fff'; g.font = '700 ' + Math.round(r*1.2) + 'px Comfortaa, sans-serif'; g.fillText(l.no, p.x, p.y + 1); }
    else if(l.plain){ g.font = Math.round(clamp(15*p.k, 8, 40)) + 'px serif'; g.fillText(l.t, p.x, p.y); }
    else if(l.key && window.Tags) Tags.draw(g, p.x, p.y, l.t, l.key, 0, 16*p.k);
    else { g.font = '700 ' + Math.round(clamp(13*p.k, 11, 19)) + 'px Comfortaa, sans-serif'; var w = g.measureText(l.t).width + 18; g.fillStyle = 'rgba(3,24,43,.62)'; roundRect(g, p.x - w/2, p.y - 13, w, 26, 13); g.fill(); g.fillStyle = '#fff'; g.fillText(l.t, p.x, p.y + 1); } g.globalAlpha = 1; });
  if(v !== 'up') plates.forEach(function(s){ var d = Math.hypot(s.x - cam.x, s.y - cam.y); if(d > 520) return; [[s.h, 50], [s.v, 42]].forEach(function(q){ var p = proj(s.x, s.y, q[1]); if(!p || p.k < .6 || !sees(s.x, s.y, q[1])) return; g.font = '700 ' + Math.round(clamp(6*p.k, 9, 17)) + 'px Nunito, sans-serif'; var w = g.measureText(q[0]).width + 12, h = clamp(8*p.k, 13, 22); g.fillStyle = '#1f7a45'; roundRect(g, p.x - w/2, p.y - h/2, w, h, 4); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.2; g.stroke(); g.fillStyle = '#fff'; g.fillText(q[0], p.x, p.y + 1); }); });
  // may I cross? shown on the corners near you when you walk
  if(dv2.foot){ var c = City.crossNear(dv2.x, dv2.y, 210); if(c && c.light) [['w', 1], ['e', 1], ['n', 0], ['s', 0]].forEach(function(q){ var r = c.arm[q[0]]; if(!r) return; var okk = City.walkOk(c, r), o = q[1] ? c.v.half + 14 : c.h.half + 14, sg = q[0] === 'w' || q[0] === 'n' ? -1 : 1; [-1, 1].forEach(function(e){ var x = q[1] ? c.x + sg*o : c.x + e*(r.half + 8), y = q[1] ? c.y + e*(r.half + 8) : c.y + sg*o, p = proj(x, y, 38); if(!p) return; var R = clamp(8*p.k, 9, 24); g.fillStyle = okk ? '#1f9a55' : '#d9302f'; roundRect(g, p.x - R, p.y - R, R*2, R*2, R*.4); g.fill(); g.font = Math.round(R*1.3) + 'px serif'; g.fillText(okk ? '🚶' : '✋', p.x, p.y + 1); }); }); }
  g.textBaseline = 'alphabetic';
}
/* the driver's seat */
function dash(g, t){
  var D = dv2; if(D.foot || City.view() !== 'fp') return; var c = D.veh === 'fire' ? '#d9302f' : D.veh === 'bus' ? '#ffc23a' : D.veh === 'ice' ? '#ffb5d0' : Garage.color(), y = VH*.80, s = Math.min(VW, VH*1.4)/900, cx = VW*.42, cy = VH*1.0, r = 128*s, nd = 1 - dk*.6;
  g.fillStyle = shade(c, Math.round(-70*dk)); g.beginPath(); g.moveTo(VW*.10, y + 40*s); g.quadraticCurveTo(VW*.5, y - 56*s, VW*.92, y + 40*s); g.lineTo(VW, VH); g.lineTo(0, VH); g.fill(); g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.moveTo(VW*.3, y + 14*s); g.quadraticCurveTo(VW*.5, y - 40*s, VW*.72, y + 14*s); g.quadraticCurveTo(VW*.5, y - 18*s, VW*.3, y + 14*s); g.fill();
  g.fillStyle = '#2b323a'; g.beginPath(); g.moveTo(0, y + 62*s); g.quadraticCurveTo(VW*.5, y + 8*s, VW, y + 62*s); g.lineTo(VW, VH); g.lineTo(0, VH); g.fill();
  g.save(); g.translate(cx, cy + 22*s); g.rotate((D.steer || 0)*1.5); g.strokeStyle = '#14181d'; g.lineWidth = 20*s; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); g.strokeStyle = '#3c454e'; g.lineWidth = 5*s; g.beginPath(); g.arc(0, 0, r + 3*s, 0, 7); g.stroke(); g.strokeStyle = '#14181d'; g.lineWidth = 16*s; g.beginPath(); g.moveTo(-r, 0); g.lineTo(r, 0); g.moveTo(0, 0); g.lineTo(0, r); g.stroke(); g.fillStyle = '#222930'; g.beginPath(); g.arc(0, 0, 34*s, 0, 7); g.fill(); g.font = Math.round(30*s) + 'px serif'; g.textAlign = 'center'; g.fillText('🫧', 0, 10*s);
  g.fillStyle = SUITS[save.suit]; [-1, 1].forEach(function(q){ g.save(); g.rotate(q*.95); g.fillStyle = Life.me().skin; g.beginPath(); g.ellipse(0, -r, 24*s, 17*s, 0, 0, 7); g.fill(); g.restore(); }); g.restore();
  // blinkers on the dashboard
  if(D.blink && D.bon){ g.fillStyle = '#4fff8a'; g.font = '700 ' + Math.round(34*s) + 'px sans-serif'; g.textAlign = 'center'; g.fillText(D.blink === 'l' ? '◀' : '▶', cx + (D.blink === 'l' ? -190 : 190)*s, y + 66*s); }
}
/* an iPad that cannot keep up gets a softer picture, then a softer one still, then the flat town */
var slow = 0, spd = {n:0, s:0}, bad = 0;
function pace(d){
  if(d <= 0 || d > .4) return; spd.n++; spd.s += d; if(spd.s < 4) return; var a = spd.s/spd.n; spd.n = spd.s = 0;
  if(a < .05){ bad = 0; return; } if(slow < 4){ slow++; return; }
  if(a < .14 || asked){ bad = 0; return; } if(++bad >= 3){ why = 'only ' + Math.round(1/a) + ' pictures a second'; dead = true; show(false); toast('🗺️ 3D is slow here, so this is the simple town. Tap 3D to go back'); }
}
function draw(t){
  if(!ok() || !dv2) return false; show(true);
  try{
    pace(t - last); if(dead) return false; var dt = clamp(t - last, 0, .05); last = t; if(dv2.foot && dv2.foot.look === undefined) dv2.foot.look = dv2.a; if(!dv2.foot && dv2 !== cam.D){ cam.set = 0; cam.D = dv2; }
    var key = [City.rev(), Life.white(), City.growing() ? City.growing().id : ''].join(); if(!world || key !== wkey || t > (world.chk || 0)){ var hk = window.House && House.shape ? TOWN_HOUSES.map(function(h){ if(!h.kid) return ''; var s = House.shape(h); return s ? s.key : ''; }).join() : ''; if(!world || key + hk !== world.key){ makeWorld(); world.key = key + hk; } wkey = key; world.chk = t + 3; }
    scene_(t, dt); var g = ctx; g.clearRect(0, 0, VW, VH); over(g, t); dash(g, t); Life.over(g, t, proj, sees, cam, City.view());
    g.globalAlpha = 1; return true;
  }catch(e){ console.error('3D', e); if(++errs > 5){ why = String(e && e.message || e).slice(0, 60); dead = true; show(false); return false; } return true; }
}
/* a finger on the glass */
function tap(px, py){
  if(!ok() || !dv2 || !cf) return false; var D = dv2; if(D.work !== undefined) return true; if(Menu.tapCar(px, py, proj)) return true; if(Life.touch(px, py, proj, sees)) return true;
  var d = ray(px, py), q, X, Y, Z; for(q=20; q<1500; q+=9){ X = cam.x + d[0]*q; Z = cam.h + d[1]*q; Y = cam.y + d[2]*q; if(Z < 0) break; if(Z > 100) continue;
    var p = PLACES.filter(function(b){ return !b.open && b.id !== 'park' && X > b.x && X < b.x + b.w && Y > b.y && Y < b.y + b.h && Z < 70; })[0]; if(p){ Menu.goIn({k:'place', id:p.id}); return true; } var lt = Z < 80 && Menu.lotAt(X, Y); if(lt){ Menu.goIn({k:'lot', id:lt}); return true; }
    var gq = Garage.spots().filter(function(b){ return X > b.x && X < b.x + b.w && Y > b.y && Y < b.y + b.h && Z < 56; })[0]; if(gq){ Menu.goIn({k:'garage', id:gq.id}); return true; }
    var h = TOWN_HOUSES.filter(function(b){ return X > b.x && X < b.x + b.w && Y > b.y && Y < b.y + b.h && Z < 60; })[0]; if(h && h.kid){ Menu.goIn({k:'house', id:h.kid}); return true; } if(h){ driveTo(h.ours ? 570 : h.x + h.w/2, h.ours ? 335 : 440, h.ours ? '🏠 Heading home' : '🏡 Driving there'); return true; } }
  if(d[1] >= -.01) return true; q = -cam.h/d[1]; X = clamp(cam.x + d[0]*q, window.Train ? Train.x0 : 30, TOWN.w - 30); Y = clamp(cam.y + d[2]*q, -30, window.Train && D.foot && Train.pier(X, cam.y + d[2]*q) ? 1676 : 1430); if(q > 1600) return true; Menu.stop();
  if(D.placing || D.foot){ D.goal = {x:X, y:Y}; D.auto = null; } else if(City.roadAt(X, Y, 20)) driveTo(X, Y); else { D.goal = {x:X, y:Y}; D.auto = null; } return true;
}
window.Town3D = {retry:retry, why:function(){ return why; }, ok:ok, show:show, draw:draw, tap:tap, walk:walk, room:room, gym:gym, hall:hall, hallAt:hallAt, fly:fly, era:era, airCam:airCam, airProj:airProj, roomAt:roomAt, roomPick:roomPick, pic:pic, reset:function(){ cam.set = 0; cur = null; }, proj:function(a, b, c){ return proj(a, b, c); }, _:function(){ return {world:world, errs:errs, dead:dead, slow:slow, cam:cam, models:models, gates:gates}; }, off:function(b){ dead = b; if(b) show(false); }};
})();
