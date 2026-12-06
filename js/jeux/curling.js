/* Le Jeu de Noël · Mini-jeu : Curling de Noël
   Vue 3D derrière le lanceur, la caméra suit la pierre jusqu'à la maison. 2 manches de 3 pierres chacun.
   Téléphone : on choisit l'effet, on tire vers le bas (comme un lance-pierre) et on lâche ; ensuite on frotte l'écran pour balayer.
   Fin de manche : seul le joueur qui a la pierre la plus proche du centre marque, 1 point par pierre plus proche que la meilleure de l'autre.
   Égalité à la fin : pierre décisive (une chacun, la plus proche gagne).
   Clavier TV : Lui Q / D viser, Z tenir puis lâcher (puis Z répété pour balayer), E effet · Elle ← / →, ↑, Entrée ou M */
"use strict";
var CU = {DEMI:2.2, TEE:30, HOG:23.6, BACK:31.83, MAISON:1.83, R:0.145, H:0.11,
  DEC:1.15, DEC_BAL:0.8, VMIN:6.2, VMAX:10.2, ANG:0.075, CURL:0.3, PIERRES:3, MANCHES:2, VISE_MAX:40};
var CU_TOUCHES = {q:["b",-1], a:["b",-1], d:["b",1], arrowleft:["v",-1], arrowright:["v",1]};
var CU_LANCE = {z:"b", w:"b", " ":"b", arrowup:"v"};
var CU_EFFET = {e:"b", enter:"v", m:"v"};
var CUK = {b:{dir:0, charge:false}, v:{dir:0, charge:false}};

function curling(){
  var debut = rnd(2) ? "b" : "v";
  var J = S.jeu = {id:"curling", phase:"decompte", t:0, manche:1, debut:debut, tour:debut, lances:{b:0, v:0}, score:{b:0, v:0},
    pierres:[], vise:{ang:0, p:0, actif:false}, spin:{b:1, v:1}, bal:0, balT:0, cam:{z:-3.8, x:0}, msg:"", msgT:0,
    parts:[], marque:null, decisive:false, tPhase:0, lancee:null, flash:0, chocs:0};
  montrer("curling");
  var cv = $("cvCurling"), ctx = cv.getContext("2d"), g0 = gen, last = null, dernier = null;
  diffuser();
  function boucle(now){
    if(g0!==gen) return;
    var dt = last===null ? 0 : Math.min(0.05, (now-last)/1000); last = now;
    var r = Math.min(window.devicePixelRatio||1, 1.75), w = Math.max(320, Math.round(cv.clientWidth*r)), h = Math.max(200, Math.round(cv.clientHeight*r));
    if(cv.width!==w || cv.height!==h){ cv.width = w; cv.height = h; }
    J.t += dt; J.tPhase += dt;
    if(J.phase==="decompte"){
      var c = J.t<3 ? String(3-Math.floor(J.t)) : "";
      if(c!==dernier){ dernier = c; if(c) bip(660,0.1,0.05); }
      if(J.t>=3) cuVise(J);
    } else if(J.phase==="vise"){
      cuClavier(J, dt);
      if(J.tPhase>CU.VISE_MAX) cuLancer(J, J.tour, J.vise.ang || 0, J.vise.p>0.1 ? J.vise.p : 0.5);
    } else if(J.phase==="glisse"){
      cuClavier(J, dt);
      for(var k=0;k<4;k++) cuPhysique(J, dt/4);
      J.bal = Math.max(0, J.bal - dt*2.4);
      if(!J.pierres.some(function(p){ return p.vx || p.vz; })) cuPose(J);
    } else if(J.phase==="pose"){
      if(J.tPhase>1.4) cuSuite(J);
    } else if(J.phase==="compte"){
      if(J.tPhase>4.2) cuApresManche(J);
    }
    cuCamera(J, dt);
    cuEffets(J, dt);
    cuDessiner(ctx, w, h, J, now);
    requestAnimationFrame(boucle);
  }
  requestAnimationFrame(boucle);
}
function cuMsg(J, m){ J.msg = m; J.msgT = 2.4; }
function cuParManche(J){ return J.decisive ? 1 : CU.PIERRES; }
function cuVise(J){
  J.phase = "vise"; J.tPhase = 0; J.vise = {ang:0, p:0, actif:false}; J.bal = 0; J.lancee = null;
  CUK.b.charge = CUK.v.charge = false; CUK.b.p = CUK.v.p = 0;
  diffuser();
}
/* ---------- Actions (téléphone, clavier, CPU) ---------- */
function cuAction(d){
  var J = S.jeu; if(!J || J.id!=="curling" || !d || d.side!==J.tour) return;
  if(d.a==="spin" && (J.phase==="vise" || J.phase==="decompte")){ J.spin[d.side] = d.s<0 ? -1 : 1; diffuser(); }
  else if(d.a==="vise" && J.phase==="vise"){ J.vise.ang = Math.max(-1, Math.min(1, +d.ang||0)); J.vise.p = Math.max(0, Math.min(1, +d.p||0)); J.vise.actif = J.vise.p>0.02; }
  else if(d.a==="lancer" && J.phase==="vise"){ cuLancer(J, d.side, +d.ang||0, +d.p||0); }
  else if(d.a==="balai" && J.phase==="glisse"){ J.bal = Math.min(1, J.bal + Math.max(0, Math.min(1, +d.n||0))*0.55); J.balT = 0.4; }
}
function cuLancer(J, side, ang, p){
  if(J.phase!=="vise") return;
  p = Math.max(0, Math.min(1, p)); ang = Math.max(-1, Math.min(1, ang));
  var v = CU.VMIN + p*(CU.VMAX-CU.VMIN), a = ang*CU.ANG;
  var pi = {s:side, x:0, z:0, vx:v*Math.sin(a), vz:v*Math.cos(a), spin:J.spin[side], rot:0, lancee:true, dehors:0};
  J.pierres.push(pi); J.lancee = pi; J.lances[side]++;
  J.phase = "glisse"; J.tPhase = 0; J.vise.actif = false;
  bip(180, 0.18, 0.05);
  diffuser();
}
/* ---------- Physique ---------- */
function cuPhysique(J, dt){
  var P = J.pierres, R = CU.R;
  P.forEach(function(p){
    if(!p.vx && !p.vz) return;
    var sp = Math.hypot(p.vx, p.vz);
    if(sp<0.012){ p.vx = p.vz = 0; return; }
    var bal = p===J.lancee ? J.bal : 0;
    var dec = CU.DEC - (CU.DEC-CU.DEC_BAL)*bal, dx = p.vx/sp, dz = p.vz/sp, ns = Math.max(0, sp - dec*dt);
    if(p.spin){ var a = p.spin*CU.CURL*(1-0.45*bal)/(sp+0.6), th = a*dt/Math.max(sp, 0.05), c = Math.cos(th), s = Math.sin(th), nx = dx*c+dz*s; dz = -dx*s+dz*c; dx = nx; }
    p.vx = dx*ns; p.vz = dz*ns; p.x += p.vx*dt; p.z += p.vz*dt; p.rot += (p.spin||0)*dt*1.4;
    if(bal>0.05 && Math.random()<bal*0.9) J.parts.push({x:p.x+(Math.random()-0.5)*0.5, z:p.z+0.35+Math.random()*0.5, vx:(Math.random()-0.5)*0.6, vz:p.vz*0.4, vie:0.6, max:0.6});
  });
  /* chocs entre pierres : masses égales, un peu d'amorti */
  for(var i=0;i<P.length;i++) for(var j=i+1;j<P.length;j++){
    var A = P[i], B = P[j], ddx = B.x-A.x, ddz = B.z-A.z, d = Math.hypot(ddx, ddz);
    if(d>=2*R || d<1e-6) continue;
    var nx = ddx/d, nz = ddz/d, rel = (A.vx-B.vx)*nx + (A.vz-B.vz)*nz;
    var rec = (2*R-d)/2; A.x -= nx*rec; A.z -= nz*rec; B.x += nx*rec; B.z += nz*rec;
    if(rel<=0) continue;
    var imp = rel*(1+0.9)/2;
    A.vx -= imp*nx; A.vz -= imp*nz; B.vx += imp*nx; B.vz += imp*nz;
    B.spin = B.spin ? B.spin*0.3 : 0; A.spin = A.spin*0.5;
    if(rel>0.15){ var vol = Math.min(0.12, 0.03+rel*0.02); bip(520+rnd(80), 0.05, vol); bip(240, 0.09, vol*0.7); J.chocs++;
      for(var q=0;q<8;q++) J.parts.push({x:A.x+nx*R, z:A.z+nz*R, vx:(Math.random()-0.5)*2, vz:(Math.random()-0.5)*2, vie:0.4, max:0.4}); }
  }
  /* hors jeu : bandes sur les côtés, ou trop loin derrière la maison */
  J.pierres = P.filter(function(p){
    if(Math.abs(p.x) > CU.DEMI-CU.R || p.z > CU.BACK+CU.R+0.6){ if(p===J.lancee) cuMsg(J, "Dehors !"); bip(150, 0.12, 0.05); return false; }
    return true;
  });
  if(J.lancee && J.pierres.indexOf(J.lancee)<0) J.lancee = null;
}
function cuDist(p){ return Math.hypot(p.x, p.z-CU.TEE); }
function cuPose(J){
  J.phase = "pose"; J.tPhase = 0;
  var l = J.lancee;
  if(l && l.z < CU.HOG){ J.pierres.splice(J.pierres.indexOf(l), 1); cuMsg(J, "Trop court !"); bip(200, 0.2, 0.05); }
  else if(l && cuDist(l) - CU.R <= CU.MAISON){ var dd = cuDist(l); cuMsg(J, dd<0.3 ? "En plein centre !" : "Dans la maison !"); bip(880, 0.08, 0.05); plus_tard(function(){ bip(1320, 0.1, 0.05); }, 90); }
  else if(l){ cuMsg(J, "Garde"); }
  J.lancee = null; J.bal = 0;
  diffuser();
}
function cuSuite(J){
  var n = cuParManche(J);
  if(J.lances.b>=n && J.lances.v>=n){ cuCompter(J); return; }
  J.tour = autre(J.tour);
  if(J.lances[J.tour]>=n) J.tour = autre(J.tour);
  cuVise(J);
}
/* Fin de manche : seul le meilleur marque */
function cuCompter(J){
  J.phase = "compte"; J.tPhase = 0;
  var dans = J.pierres.filter(function(p){ return J.decisive || cuDist(p) - CU.R <= CU.MAISON; }).sort(function(a, b){ return cuDist(a)-cuDist(b); });
  J.marque = null;
  if(dans.length){
    var s = dans[0].s, pts = 0;
    for(var i=0;i<dans.length && dans[i].s===s;i++){ pts++; dans[i].compte = true; }
    if(J.decisive) pts = 1;
    J.score[s] += pts; J.marque = {s:s, pts:pts};
    bip(660, 0.1, 0.06); plus_tard(function(){ bip(990, 0.14, 0.06); }, 120);
  }
  diffuser();
}
function cuApresManche(J){
  var fin = J.decisive ? !!J.marque : J.manche>=CU.MANCHES;
  if(J.decisive && !J.marque){ J.debut = autre(J.debut); }
  else if(fin && J.score.b===J.score.v){ J.decisive = true; J.debut = rnd(2) ? "b" : "v"; }
  else if(fin){
    var g = J.score.b>J.score.v ? "b" : "v", p = autre(g);
    J.phase = "fin"; J.tPhase = 0; J.gagnant = g; diffuser();
    plus_tard(function(){ finManche(p, "Curling : "+S.noms[g]+" gagne "+J.score[g]+" à "+J.score[p]+(J.decisive ? " après la pierre décisive" : "")); }, 3200);
    return;
  } else { J.manche++; J.debut = autre(J.debut); }
  J.pierres = []; J.lances = {b:0, v:0}; J.marque = null; J.tour = J.debut;
  cuMsg(J, J.decisive ? "Égalité : pierre décisive !" : "Manche "+J.manche);
  cuVise(J);
}
/* ---------- Clavier TV ---------- */
function cuClavier(J, dt){
  var s = J.tour, k = CUK[s];
  if(J.phase==="vise"){
    if(k.dir){ J.vise.ang = Math.max(-1, Math.min(1, J.vise.ang + k.dir*dt*0.7)); J.vise.actif = true; }
    if(k.charge){ k.p = Math.min(1, (k.p||0) + dt/1.6); J.vise.p = k.p; J.vise.actif = true; }
  }
}
document.addEventListener("keydown", function(e){
  if(estManette || S.ecran!=="curling") return;
  var J = S.jeu; if(!J || J.id!=="curling") return;
  var k = String(e.key).toLowerCase(), t = CU_TOUCHES[k], l = CU_LANCE[k], f = CU_EFFET[k];
  if(t){ e.preventDefault(); e.stopImmediatePropagation(); CUK[t[0]].dir = t[1]; }
  else if(l){ e.preventDefault(); e.stopImmediatePropagation();
    if(J.phase==="glisse" && J.tour===l && !e.repeat) cuAction({side:l, a:"balai", n:0.5});
    else if(J.phase==="vise" && J.tour===l && !CUK[l].charge){ CUK[l].charge = true; CUK[l].p = 0; } }
  else if(f){ e.preventDefault(); e.stopImmediatePropagation(); if(J.tour===f) cuAction({side:f, a:"spin", s:-J.spin[f]}); }
}, true);
document.addEventListener("keyup", function(e){
  if(estManette) return;
  var k = String(e.key).toLowerCase(), t = CU_TOUCHES[k], l = CU_LANCE[k];
  if(t && CUK[t[0]].dir===t[1]) CUK[t[0]].dir = 0;
  if(l && CUK[l].charge){ CUK[l].charge = false; var J = S.jeu;
    if(J && J.id==="curling" && J.phase==="vise" && J.tour===l && S.ecran==="curling") cuAction({side:l, a:"lancer", ang:J.vise.ang, p:CUK[l].p||0}); }
}, true);

/* ---------- Caméra et effets ---------- */
function cuCamera(J, dt){
  var cible = -3.8, cx = 0;
  if(J.phase==="glisse" && J.lancee){ cible = Math.min(CU.TEE-8.5, Math.max(-3.8, J.lancee.z-5)); cx = J.lancee.x*0.5; }
  else if(J.phase==="pose" || J.phase==="compte" || J.phase==="fin") cible = CU.TEE-6.8;
  else if(J.phase==="vise" && J.tPhase<1.2 && J.pierres.length) cible = CU.TEE-6.8;
  var k = 1-Math.exp(-dt*(J.phase==="glisse" ? 6 : 2.2));
  J.cam.z += (cible-J.cam.z)*k; J.cam.x += (cx-J.cam.x)*k;
}
function cuEffets(J, dt){
  J.msgT = Math.max(0, J.msgT-dt); J.flash = Math.max(0, J.flash-dt);
  J.parts = J.parts.filter(function(p){ p.vie -= dt; p.x += p.vx*dt; p.z += p.vz*dt; p.vx *= Math.exp(-3*dt); p.vz *= Math.exp(-3*dt); return p.vie>0; });
}
/* ---------- Simulation (pour le CPU) : où s'arrête une pierre seule ---------- */
function cuSimuler(ang, p, spin, bal){
  var J = {pierres:[], lancee:null, bal:bal||0, parts:[], chocs:0};
  var v = CU.VMIN + p*(CU.VMAX-CU.VMIN), a = ang*CU.ANG, pi = {x:0, z:0, vx:v*Math.sin(a), vz:v*Math.cos(a), spin:spin, rot:0};
  J.pierres.push(pi); J.lancee = pi;
  for(var i=0;i<4000 && (pi.vx || pi.vz);i++){
    var sp = Math.hypot(pi.vx, pi.vz); if(sp<0.012) break;
    var dec = CU.DEC - (CU.DEC-CU.DEC_BAL)*J.bal, dx = pi.vx/sp, dz = pi.vz/sp, ns = Math.max(0, sp-dec/60);
    var aa = spin*CU.CURL*(1-0.45*J.bal)/(sp+0.6), th = aa/60/Math.max(sp, 0.05), c = Math.cos(th), s = Math.sin(th), nx = dx*c+dz*s; dz = -dx*s+dz*c; dx = nx;
    pi.vx = dx*ns; pi.vz = dz*ns; pi.x += pi.vx/60; pi.z += pi.vz/60;
  }
  return {x:pi.x, z:pi.z};
}

/* ---------- Dessin ---------- */
var CUS = {};
function cuLueur(col){
  var k = "l"+col; if(CUS[k]) return CUS[k];
  var c = document.createElement("canvas"); c.width = c.height = 128; var x = c.getContext("2d"), g = x.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,col); g.addColorStop(0.35,col); g.addColorStop(1,"rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0,0,128,128);
  return (CUS[k] = c);
}
function cuGrain(){
  if(CUS.grain) return CUS.grain;
  var c = document.createElement("canvas"); c.width = c.height = 256; var x = c.getContext("2d");
  for(var i=0;i<1400;i++){ x.fillStyle = Math.random()<0.5 ? "rgba(255,255,255,0.5)" : "rgba(120,160,200,0.25)"; x.fillRect(Math.random()*256, Math.random()*256, 1+Math.random()*1.5, 1); }
  x.strokeStyle = "rgba(255,255,255,0.18)";
  for(i=0;i<40;i++){ var sx = Math.random()*256, sy = Math.random()*256, a = Math.random()*Math.PI; x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx+Math.cos(a)*30, sy+Math.sin(a)*30); x.stroke(); }
  return (CUS.grain = c);
}
function cuDecor(W, H, hy){
  var k = W+"x"+H; if(CUS.decorK===k) return CUS.decor;
  var c = document.createElement("canvas"); c.width = W; c.height = Math.ceil(hy)+2; var x = c.getContext("2d");
  var g = x.createLinearGradient(0, 0, 0, hy); g.addColorStop(0, "#05060f"); g.addColorStop(1, "#141a33"); x.fillStyle = g; x.fillRect(0, 0, W, hy+2);
  /* gradins dans la pénombre, guirlandes et sapins au fond de la patinoire */
  for(var r=0;r<5;r++){ x.fillStyle = "rgba(255,255,255,"+(0.025+r*0.008)+")"; x.fillRect(0, hy*(0.42+r*0.1), W, hy*0.05); }
  var cols = ["#ff4d5e","#ffd24a","#3ddc84","#6fb6ff","#ffffff"];
  for(var gl=0; gl<2; gl++){
    var y0 = hy*(0.18+gl*0.2);
    x.strokeStyle = "rgba(40,70,50,0.8)"; x.lineWidth = Math.max(1, H*0.002); x.beginPath();
    for(var gx=0; gx<=W; gx+=W/80){ var gy = y0 + Math.abs(Math.sin(gx/W*Math.PI*5))*hy*0.06; if(gx===0) x.moveTo(gx, gy); else x.lineTo(gx, gy); } x.stroke();
    for(var b=0;b<46;b++){ var bx = (b+0.5)*W/46, by = y0 + Math.abs(Math.sin(bx/W*Math.PI*5))*hy*0.06 + H*0.006, col = cols[(b+gl)%cols.length];
      x.globalCompositeOperation = "lighter"; x.globalAlpha = 0.5; x.drawImage(cuLueur(col), bx-H*0.025, by-H*0.025, H*0.05, H*0.05);
      x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; x.fillStyle = col; x.beginPath(); x.arc(bx, by, Math.max(1.5, H*0.0035), 0, Math.PI*2); x.fill(); }
  }
  for(var s=0;s<9;s++){ var sx = W*(0.04+s*0.115), sh = hy*(0.35+((s*37)%5)*0.05), sw = sh*0.42;
    x.fillStyle = "rgba(10,40,28,0.9)"; x.beginPath(); x.moveTo(sx, hy-sh); x.lineTo(sx+sw/2, hy); x.lineTo(sx-sw/2, hy); x.closePath(); x.fill();
    x.globalCompositeOperation = "lighter"; x.globalAlpha = 0.35; x.drawImage(cuLueur("#ffd98a"), sx-sh*0.12, hy-sh-sh*0.12, sh*0.24, sh*0.24); x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; }
  CUS.decorK = k; CUS.decor = c; return c;
}
function cuDessiner(ctx, W, H, J, now){
  var C = {b:couleur("--bleu")||"#2fa8ff", v:couleur("--violet")||"#b84dff"};
  var hy = H*0.25, F = H*0.95, CH = 2.6, cam = J.cam;
  function P(x, z){ var dz = Math.max(0.6, z-cam.z); return {x:W/2 + (x-cam.x)*F/dz, y:hy + CH*F/dz, k:F/dz, dz:dz}; }
  function cheminSol(pts){ ctx.beginPath(); pts.forEach(function(q, i){ var p = P(q[0], q[1]); if(i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); }); }
  function cercle(cx, cz, rr){ var pts = []; for(var i=0;i<=64;i++){ var a = i/64*Math.PI*2; pts.push([cx+Math.cos(a)*rr, cz+Math.sin(a)*rr]); } cheminSol(pts); }
  ctx.setTransform(1,0,0,1,0,0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  ctx.drawImage(cuDecor(W, H, hy), 0, 0);
  /* sol au-delà de la piste, puis la piste */
  var gs = ctx.createLinearGradient(0, hy, 0, H); gs.addColorStop(0, "#1a2340"); gs.addColorStop(1, "#0c1226"); ctx.fillStyle = gs; ctx.fillRect(0, hy, W, H-hy);
  var z0 = cam.z+0.7, z1 = CU.BACK+2.5;
  cheminSol([[-CU.DEMI, z0], [CU.DEMI, z0], [CU.DEMI, z1], [-CU.DEMI, z1]]); ctx.closePath();
  var gi = ctx.createLinearGradient(0, hy, 0, H); gi.addColorStop(0, "#cfe3f2"); gi.addColorStop(0.35, "#e9f4fb"); gi.addColorStop(1, "#f7fbff");
  ctx.fillStyle = gi; ctx.fill();
  ctx.save(); ctx.clip(); ctx.globalAlpha = 0.5; var pat = ctx.createPattern(cuGrain(), "repeat"); ctx.fillStyle = pat; ctx.fillRect(0, hy, W, H-hy);
  /* flocon peint sous la glace, au milieu de la piste */
  ctx.strokeStyle = "rgba(111,160,220,0.28)"; ctx.lineWidth = Math.max(1.5, P(0, 12).k*0.06); ctx.lineCap = "round";
  for(var br=0; br<6; br++){ var ba = br*Math.PI/3, ex = Math.cos(ba)*1.4, ez = 12+Math.sin(ba)*1.4;
    cheminSol([[0, 12], [ex, ez]]); ctx.stroke();
    var mx = Math.cos(ba)*0.85, mz = 12+Math.sin(ba)*0.85;
    cheminSol([[mx, mz], [mx+Math.cos(ba+0.7)*0.4, mz+Math.sin(ba+0.7)*0.4]]); ctx.stroke(); cheminSol([[mx, mz], [mx+Math.cos(ba-0.7)*0.4, mz+Math.sin(ba-0.7)*0.4]]); ctx.stroke(); }
  /* maison : bleu, blanc, rouge, centre blanc */
  [[CU.MAISON, "#1f5fbf"], [1.22, "#f4f8fc"], [0.61, "#c8283c"], [0.15, "#f4f8fc"]].forEach(function(r){ cercle(0, CU.TEE, r[0]); ctx.fillStyle = r[1]; ctx.globalAlpha = 0.92; ctx.fill(); });
  ctx.globalAlpha = 1;
  /* lignes */
  function ligne(z, col, ep){ var a = P(-CU.DEMI, z), b = P(CU.DEMI, z); if(a.dz<0.8) return; ctx.strokeStyle = col; ctx.lineWidth = Math.max(1, a.k*ep); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  ligne(CU.HOG, "rgba(200,40,60,0.85)", 0.1); ligne(CU.TEE, "rgba(30,40,70,0.55)", 0.02); ligne(CU.BACK, "rgba(30,40,70,0.55)", 0.02);
  ctx.strokeStyle = "rgba(30,40,70,0.35)"; ctx.lineWidth = 1.5; cheminSol([[0, Math.max(z0, 0)], [0, CU.BACK+1.8]]); ctx.stroke();
  ctx.restore();
  /* bandes en bois sur les côtés */
  [-1, 1].forEach(function(sd){ var a = P(sd*CU.DEMI, z0), b = P(sd*CU.DEMI, z1);
    ctx.fillStyle = "#2a3a66"; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(b.x, b.y-b.k*0.18); ctx.lineTo(a.x, a.y-a.k*0.18); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = sd<0 ? C.b : C.v; ctx.globalAlpha = 0.8; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(a.x, a.y-a.k*0.18); ctx.lineTo(b.x, b.y-b.k*0.18); ctx.stroke(); ctx.globalAlpha = 1; });
  /* guide de visée */
  if(J.phase==="vise" && J.vise.actif){
    var pv = J.vise.p, av = J.vise.ang*CU.ANG, col = C[J.tour], L = 4+pv*14, pts = [];
    for(var gi2=0; gi2<=30; gi2++){ var u = gi2/30*L; pts.push([Math.sin(av)*u + J.spin[J.tour]*0.02*u*u/L, Math.cos(av)*u]); }
    ctx.setLineDash([10, 10]); ctx.lineDashOffset = -now*0.04; ctx.strokeStyle = col; ctx.lineWidth = Math.max(2, H*0.005); ctx.globalAlpha = 0.9; cheminSol(pts); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
  }
  /* particules de glace (balayage, chocs) */
  J.parts.forEach(function(p){ var q = P(p.x, p.z); if(q.dz<0.8) return; ctx.globalAlpha = Math.max(0, p.vie/p.max)*0.9; ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(q.x, q.y, Math.max(1, q.k*0.03), 0, Math.PI*2); ctx.fill(); });
  ctx.globalAlpha = 1;
  /* pierres, de la plus loin à la plus proche (la pierre en attente de lancer est posée au départ) */
  var liste = J.pierres.slice();
  if(J.phase==="vise" || J.phase==="decompte") liste.push({s:J.tour, x:0, z:0, rot:0, attente:true});
  liste.sort(function(a, b){ return b.z-a.z; });
  liste.forEach(function(p){ cuPierre(ctx, P(p.x, p.z), p, C[p.s], CH, J, now); });
  /* ---------- interface ---------- */
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  var fs = Math.round(H*0.045);
  ["b","v"].forEach(function(s, i){
    var x0 = i ? W*0.79 : W*0.21, actif = J.tour===s && (J.phase==="vise" || J.phase==="glisse");
    ctx.globalAlpha = 0.55; ctx.fillStyle = "#05060f"; cuRond(ctx, x0-W*0.11, H*0.075, W*0.22, H*0.12, H*0.03); ctx.fill(); ctx.globalAlpha = 1;
    if(actif){ ctx.strokeStyle = C[s]; ctx.lineWidth = 2; cuRond(ctx, x0-W*0.11, H*0.075, W*0.22, H*0.12, H*0.03); ctx.stroke(); }
    ctx.font = "800 "+fs+"px Sora, system-ui, sans-serif"; ctx.fillStyle = C[s]; ctx.fillText((S.noms[s]||"")+"  "+J.score[s], x0, H*0.115);
    var n = cuParManche(J), reste = n - J.lances[s];
    for(var k=0;k<n;k++){ var px = x0 + (k-(n-1)/2)*H*0.04, py = H*0.167;
      ctx.globalAlpha = k<reste ? 1 : 0.2; ctx.fillStyle = "#8b93a8"; ctx.beginPath(); ctx.arc(px, py, H*0.013, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = C[s]; ctx.beginPath(); ctx.arc(px, py, H*0.008, 0, Math.PI*2); ctx.fill(); }
    ctx.globalAlpha = 1;
  });
  ctx.font = "700 "+Math.round(H*0.026)+"px Sora, system-ui, sans-serif"; ctx.fillStyle = "rgba(255,255,255,0.7)";
  ctx.fillText(J.decisive ? "Pierre décisive" : "Manche "+J.manche+" / "+CU.MANCHES, W/2, H*0.1);
  cuMiniMaison(ctx, W, H, J, C);
  /* jauge de puissance pendant la visée */
  if(J.phase==="vise" && J.vise.actif){
    var gx = W*0.06, gy0 = H*0.42, gh = H*0.42, gw = H*0.03;
    ctx.globalAlpha = 0.6; ctx.fillStyle = "#05060f"; cuRond(ctx, gx-gw, gy0-gw, gw*3, gh+gw*2, gw); ctx.fill(); ctx.globalAlpha = 1;
    var gg = ctx.createLinearGradient(0, gy0+gh, 0, gy0); gg.addColorStop(0, "#3ddc84"); gg.addColorStop(0.55, "#ffd24a"); gg.addColorStop(1, "#ff4d5e");
    ctx.fillStyle = gg; ctx.fillRect(gx, gy0+gh*(1-J.vise.p), gw, gh*J.vise.p);
    ctx.font = "700 "+Math.round(H*0.022)+"px Sora, system-ui, sans-serif"; ctx.fillStyle = "#fff"; ctx.fillText("FORCE", gx+gw/2, gy0+gh+gw*2.2);
  }
  /* balayage */
  if(J.phase==="glisse" && J.bal>0.05){
    ctx.font = "900 "+Math.round(H*0.05)+"px Sora, system-ui, sans-serif"; ctx.globalAlpha = Math.min(1, J.bal*2); ctx.fillStyle = "#ffffff";
    ctx.fillText("BALAYAGE !", W/2, H*0.9); ctx.globalAlpha = 1;
  }
  /* messages */
  var bas = "";
  if(J.phase==="decompte"){
    ctx.font = "900 "+Math.round(H*0.2)+"px Sora, system-ui, sans-serif"; ctx.fillStyle = "#ffffff"; ctx.lineWidth = H*0.012; ctx.strokeStyle = "rgba(5,6,15,0.7)";
    var tx = J.t<3 ? String(3-Math.floor(J.t)) : ""; ctx.strokeText(tx, W/2, H*0.5); ctx.fillText(tx, W/2, H*0.5);
    bas = "Approche ta pierre au plus près du centre de la maison";
  } else if(J.phase==="vise"){
    bas = "À "+(S.noms[J.tour]||"")+" : tire vers le bas sur ton téléphone et lâche · effet "+(J.spin[J.tour]<0 ? "↺ gauche" : "droite ↻");
  } else if(J.phase==="glisse" && J.bal<=0.05){
    bas = "Frotte l'écran de ton téléphone pour balayer : la pierre va plus loin et tourne moins";
  } else if(J.phase==="compte"){
    var m = J.marque, t1 = m ? (S.noms[m.s]||"")+" marque "+m.pts+" point"+(m.pts>1?"s":"") : "Personne dans la maison : 0 point";
    ctx.font = "900 "+Math.round(H*0.075)+"px Sora, system-ui, sans-serif"; ctx.lineWidth = H*0.012; ctx.strokeStyle = "rgba(5,6,15,0.75)";
    ctx.strokeText(t1, W/2, H*0.84); ctx.fillStyle = m ? C[m.s] : "#ffffff"; ctx.fillText(t1, W/2, H*0.84);
  } else if(J.phase==="fin"){
    var tf = (S.noms[J.gagnant]||"")+" gagne "+J.score[J.gagnant]+" à "+J.score[autre(J.gagnant)];
    ctx.font = "900 "+Math.round(H*0.09)+"px Sora, system-ui, sans-serif"; ctx.lineWidth = H*0.014; ctx.strokeStyle = "rgba(5,6,15,0.8)";
    ctx.strokeText(tf, W/2, H*0.84); ctx.fillStyle = C[J.gagnant]; ctx.fillText(tf, W/2, H*0.84);
  }
  if(bas){ ctx.font = "600 "+Math.round(H*0.028)+"px Sora, system-ui, sans-serif"; var bw = ctx.measureText(bas).width;
    ctx.globalAlpha = 0.6; ctx.fillStyle = "#05060f"; cuRond(ctx, W/2-bw/2-H*0.03, H*0.925, bw+H*0.06, H*0.055, H*0.027); ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = "#ffffff"; ctx.fillText(bas, W/2, H*0.953); }
  if(J.msgT>0){ var a = Math.min(1, J.msgT*2), sc = 1+Math.max(0, J.msgT-2.1)*1.5;
    ctx.save(); ctx.translate(W/2, H*0.36); ctx.scale(sc, sc); ctx.globalAlpha = a;
    ctx.font = "900 "+Math.round(H*0.09)+"px Sora, system-ui, sans-serif"; ctx.lineWidth = H*0.014; ctx.strokeStyle = "rgba(5,6,15,0.75)"; ctx.strokeText(J.msg, 0, 0);
    ctx.fillStyle = "#ffffff"; ctx.fillText(J.msg, 0, 0); ctx.restore(); ctx.globalAlpha = 1; }
}
function cuRond(ctx, x, y, w, h, r){ ctx.beginPath(); ctx.moveTo(x+r, y); ctx.arcTo(x+w, y, x+w, y+h, r); ctx.arcTo(x+w, y+h, x, y+h, r); ctx.arcTo(x, y+h, x, y, r); ctx.arcTo(x, y, x+w, y, r); ctx.closePath(); }
/* Une pierre : granit gris, bande et poignée à la couleur du joueur */
function cuPierre(ctx, q, p, col, CH, J, now){
  if(q.dz<0.8) return;
  var rx = CU.R*q.k, ry = rx*Math.min(0.75, CH/q.dz), h = CU.H*q.k, x = q.x, y = q.y;
  ctx.fillStyle = "rgba(10,20,40,0.28)"; ctx.beginPath(); ctx.ellipse(x+rx*0.12, y+ry*0.25, rx*1.12, ry*1.1, 0, 0, Math.PI*2); ctx.fill();
  if(p.compte && J.phase==="compte"){ ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.6+0.4*Math.sin(now*0.01); ctx.drawImage(cuLueur(col), x-rx*2.4, y-ry*2.4-h*0.5, rx*4.8, ry*4.8); ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1; }
  /* corps */
  var g = ctx.createLinearGradient(x-rx, 0, x+rx, 0); g.addColorStop(0, "#4a505c"); g.addColorStop(0.45, "#9aa1ad"); g.addColorStop(1, "#3a3f49");
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI); ctx.lineTo(x-rx, y-h); ctx.ellipse(x, y-h, rx, ry, 0, Math.PI, 0, true); ctx.closePath(); ctx.fill();
  /* bande de couleur */
  ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y-h*0.62, rx, ry, 0, 0, Math.PI); ctx.lineTo(x-rx, y-h*0.92); ctx.ellipse(x, y-h*0.92, rx, ry, 0, Math.PI, 0, true); ctx.closePath(); ctx.fill();
  /* dessus */
  var gt = ctx.createRadialGradient(x-rx*0.3, y-h-ry*0.3, 0, x, y-h, rx); gt.addColorStop(0, "#c9ced6"); gt.addColorStop(1, "#6c727e");
  ctx.fillStyle = gt; ctx.beginPath(); ctx.ellipse(x, y-h, rx*0.98, ry*0.98, 0, 0, Math.PI*2); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = Math.max(1, rx*0.05); ctx.beginPath(); ctx.ellipse(x, y-h, rx*0.98, ry*0.98, 0, Math.PI*1.05, Math.PI*1.7); ctx.stroke();
  /* poignée qui tourne avec l'effet */
  var a = p.rot||0, hx = Math.cos(a)*rx*0.55, hyy = Math.sin(a)*ry*0.55, ph = h*0.5;
  ctx.strokeStyle = col; ctx.lineCap = "round"; ctx.lineWidth = Math.max(2, rx*0.26);
  ctx.beginPath(); ctx.moveTo(x-hx*0.2, y-h-hyy*0.2); ctx.lineTo(x-hx*0.2, y-h-ph); ctx.lineTo(x+hx, y-h-ph+hyy); ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.4)"; ctx.lineWidth = Math.max(1, rx*0.07); ctx.beginPath(); ctx.moveTo(x-hx*0.2, y-h-ph-rx*0.06); ctx.lineTo(x+hx, y-h-ph+hyy-rx*0.06); ctx.stroke();
  if(p.attente){ ctx.globalAlpha = 0.5+0.3*Math.sin(now*0.006); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, rx*1.6, ry*1.6, 0, 0, Math.PI*2); ctx.stroke(); ctx.globalAlpha = 1; }
}
/* Petite maison vue de dessus, en haut à droite */
function cuMiniMaison(ctx, W, H, J, C){
  var R = H*0.13, cx = W - R - H*0.05, cy = H*0.24 + R, sc = R/2.3;
  ctx.globalAlpha = 0.7; ctx.fillStyle = "#05060f"; ctx.beginPath(); ctx.arc(cx, cy, R*1.08, 0, Math.PI*2); ctx.fill(); ctx.globalAlpha = 1;
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI*2); ctx.clip();
  ctx.fillStyle = "#e9f4fb"; ctx.fillRect(cx-R, cy-R, R*2, R*2);
  [[CU.MAISON, "#1f5fbf"], [1.22, "#f4f8fc"], [0.61, "#c8283c"], [0.15, "#f4f8fc"]].forEach(function(r){ ctx.fillStyle = r[1]; ctx.beginPath(); ctx.arc(cx, cy, r[0]*sc, 0, Math.PI*2); ctx.fill(); });
  ctx.strokeStyle = "rgba(30,40,70,0.4)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx-R, cy); ctx.lineTo(cx+R, cy); ctx.moveTo(cx, cy-R); ctx.lineTo(cx, cy+R); ctx.stroke();
  J.pierres.forEach(function(p){ var x = cx + p.x*sc, y = cy - (p.z-CU.TEE)*sc;
    if(p.compte && J.phase==="compte"){ ctx.strokeStyle = "#ffd24a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, CU.R*sc*1.9, 0, Math.PI*2); ctx.stroke(); }
    ctx.fillStyle = "#6c727e"; ctx.beginPath(); ctx.arc(x, y, CU.R*sc*1.15, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = C[p.s]; ctx.beginPath(); ctx.arc(x, y, CU.R*sc*0.75, 0, Math.PI*2); ctx.fill(); });
  ctx.restore();
  ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI*2); ctx.stroke();
  ctx.font = "700 "+Math.round(H*0.02)+"px Sora, system-ui, sans-serif"; ctx.fillStyle = "rgba(255,255,255,0.7)"; ctx.textAlign = "center"; ctx.fillText("LA MAISON", cx, cy+R*1.08+H*0.022);
}
function cuResume(){
  var J = S.jeu; if(!J || J.id!=="curling") return null;
  var n = cuParManche(J);
  return {phase:J.phase, tour:J.tour, spin:J.spin, reste:{b:n-J.lances.b, v:n-J.lances.v}, score:J.score, manche:J.manche, decisive:J.decisive, gagnant:J.gagnant||null};
}

/* ---------- Téléphone : effet, lance-pierre, balayage ---------- */
var cuTel = {z:null, mode:"", dep:null, ang:0, p:0, envoi:0, frotte:0, trace:[], anim:false};
function cuEmettre(d){ if(room) room.emit("curling", d).catch(function(){}); }
function rendreCurlingManette(z){
  mMontrer("m-curling");
  cuTel.z = z; if(!z) return;
  var moi = z.tour===COTE, titre = "", sous = "", mode = "";
  if(z.phase==="decompte"){ titre = "Curling de Noël"; sous = moi ? "Tu commences. Choisis ton effet." : "L'autre commence."; mode = moi ? "attente" : ""; }
  else if(z.phase==="vise"){ titre = moi ? "🥌 À toi de lancer !" : "L'autre vise…"; sous = moi ? "Tire vers le bas, vise sur les côtés, lâche" : "Il te reste "+z.reste[COTE]+" pierre"+(z.reste[COTE]>1?"s":""); mode = moi ? "vise" : ""; }
  else if(z.phase==="glisse"){ titre = moi ? "🧹 BALAIE !" : "La pierre glisse…"; sous = moi ? "Frotte l'écran : elle ira plus loin et tournera moins" : ""; mode = moi ? "balai" : ""; }
  else if(z.phase==="compte"){ titre = "Fin de la manche"; sous = "Score "+z.score.b+" à "+z.score.v; }
  else if(z.phase==="fin"){ titre = z.gagnant===COTE ? "🏆 Tu gagnes !" : "Perdu…"; sous = "Score "+z.score.b+" à "+z.score.v; }
  else { titre = "Curling de Noël"; sous = ""; }
  $("mCuTitre").textContent = titre; $("mCuSous").textContent = sous;
  var sec = $("m-curling"); sec.className = "cu-"+(mode||"rien")+" "+COTE;
  var eff = $("mCuEffet"); eff.hidden = !(moi && (z.phase==="vise" || z.phase==="decompte"));
  Array.prototype.forEach.call(eff.querySelectorAll("button"), function(b){ b.setAttribute("aria-pressed", String(+b.getAttribute("data-s")===(z.spin && z.spin[COTE]))); });
  $("mCuAide").textContent = mode==="vise" ? "Pose le doigt, tire vers le bas, lâche" : mode==="balai" ? "FROTTE ! FROTTE !" : "";
  if(mode!==cuTel.mode){ cuTel.mode = mode; cuTel.dep = null; cuTel.p = 0; cuTel.trace = []; }
  cuTelAnimer();
}
function cuTelAnimer(){
  if(cuTel.anim) return; cuTel.anim = true;
  (function f(){
    var cv = $("mCuCv"); if(!cv || $("m-curling").hidden){ cuTel.anim = false; return; }
    var r = Math.min(window.devicePixelRatio||1, 2), w = Math.round(cv.clientWidth*r), h = Math.round(cv.clientHeight*r);
    if(w<10 || h<10){ requestAnimationFrame(f); return; }
    if(cv.width!==w || cv.height!==h){ cv.width = w; cv.height = h; }
    var x = cv.getContext("2d"), col = couleur(COTE==="b" ? "--bleu" : "--violet") || "#fff"; x.clearRect(0, 0, w, h);
    if(cuTel.mode==="vise" && cuTel.dep){
      var d = cuTel.dep, fx = d.fx*r, fy = d.fy*r, sx = d.x*r, sy = d.y*r;
      x.strokeStyle = "rgba(255,255,255,0.5)"; x.lineWidth = 3*r; x.setLineDash([6*r, 6*r]); x.beginPath(); x.moveTo(sx, sy); x.lineTo(fx, fy); x.stroke(); x.setLineDash([]);
      var L = cuTel.p*Math.min(h*0.3, sy-30*r), a = cuTel.ang*0.6, ex = sx + Math.sin(a)*L, ey = sy - Math.cos(a)*L;
      x.strokeStyle = col; x.lineWidth = 8*r; x.lineCap = "round"; x.beginPath(); x.moveTo(sx, sy); x.lineTo(ex, ey); x.stroke();
      x.fillStyle = col; x.beginPath(); x.moveTo(ex+Math.sin(a)*18*r, ey-Math.cos(a)*18*r); x.lineTo(ex+Math.cos(a)*14*r, ey+Math.sin(a)*14*r); x.lineTo(ex-Math.cos(a)*14*r, ey-Math.sin(a)*14*r); x.fill();
      x.fillStyle = "#8b93a8"; x.beginPath(); x.arc(fx, fy, 26*r, 0, Math.PI*2); x.fill(); x.fillStyle = col; x.beginPath(); x.arc(fx, fy, 15*r, 0, Math.PI*2); x.fill();
      x.fillStyle = "#fff"; x.font = "800 "+Math.round(20*r)+"px Sora, system-ui, sans-serif"; x.textAlign = "center"; x.fillText("Force "+Math.round(cuTel.p*100)+" %", w/2, h-20*r);
    }
    if(cuTel.mode==="balai"){
      var now = performance.now(); cuTel.trace = cuTel.trace.filter(function(t){ return now-t.t<500; });
      x.lineCap = "round"; x.lineJoin = "round";
      for(var i=1;i<cuTel.trace.length;i++){ var A = cuTel.trace[i-1], B = cuTel.trace[i]; if(B.t-A.t>80) continue; x.globalAlpha = 1-(now-B.t)/500; x.strokeStyle = "#e9f4fb"; x.lineWidth = 26*r; x.beginPath(); x.moveTo(A.x*r, A.y*r); x.lineTo(B.x*r, B.y*r); x.stroke(); }
      x.globalAlpha = 1;
    }
    requestAnimationFrame(f);
  })();
}
(function(){
  var pad = $("mCuPad"); if(!pad) return;
  Array.prototype.forEach.call(document.querySelectorAll("#mCuEffet button"), function(b){
    b.addEventListener("click", function(){ var z = cuTel.z; if(!z || z.tour!==COTE) return; envoyer("curling", {side:COTE, a:"spin", s:+b.getAttribute("data-s")}); });
  });
  var id = null;
  function pos(e){ var r = pad.getBoundingClientRect(); return {x:e.clientX-r.left, y:e.clientY-r.top, w:r.width, h:r.height}; }
  pad.addEventListener("pointerdown", function(e){
    e.preventDefault(); if(!cuTel.mode) return; id = e.pointerId; try{ pad.setPointerCapture(id); }catch(x){}
    var p = pos(e);
    if(cuTel.mode==="vise"){ cuTel.dep = {x:p.x, y:p.y, fx:p.x, fy:p.y}; cuTel.p = 0; cuTel.ang = 0; pad.classList.add("tire"); }
    if(cuTel.mode==="balai"){ cuTel.der = p; cuTel.trace.push({x:p.x, y:p.y, t:performance.now()}); }
  });
  pad.addEventListener("pointermove", function(e){
    if(id!==e.pointerId) return; var p = pos(e), now = performance.now();
    if(cuTel.mode==="vise" && cuTel.dep){
      var d = cuTel.dep; d.fx = p.x; d.fy = p.y;
      cuTel.p = Math.max(0, Math.min(1, (p.y-d.y)/(p.h*0.5))); cuTel.ang = Math.max(-1, Math.min(1, -(p.x-d.x)/(p.w*0.42)));
      if(now-cuTel.envoi>70){ cuTel.envoi = now; cuEmettre({side:COTE, a:"vise", ang:cuTel.ang, p:cuTel.p}); }
    }
    if(cuTel.mode==="balai" && cuTel.der){
      cuTel.frotte += Math.hypot(p.x-cuTel.der.x, p.y-cuTel.der.y)/p.w; cuTel.der = p; cuTel.trace.push({x:p.x, y:p.y, t:now});
      if(now-cuTel.envoi>110){ cuTel.envoi = now; cuEmettre({side:COTE, a:"balai", n:Math.min(1, cuTel.frotte*0.9)}); cuTel.frotte = 0; if(navigator.vibrate) try{ navigator.vibrate(8); }catch(x){} }
    }
  });
  ["pointerup","pointercancel"].forEach(function(t){ pad.addEventListener(t, function(e){
    if(id!==e.pointerId) return; id = null;
    if(cuTel.mode==="vise" && cuTel.dep){
      if(cuTel.p>=0.08 && t==="pointerup") envoyer("curling", {side:COTE, a:"lancer", ang:cuTel.ang, p:cuTel.p});
      else cuEmettre({side:COTE, a:"vise", ang:0, p:0});
      cuTel.dep = null; cuTel.p = 0;
    }
    cuTel.der = null; pad.classList.remove("tire");
  }); });
})();
