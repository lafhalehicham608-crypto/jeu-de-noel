/* Le Jeu de Noël · Adversaire CPU (pour tester seul)
   Quand il est activé, le CPU joue le côté Elle ("v") dans tous les mini-jeux sauf Dessine-moi et Qui est-ce ?
   (il faut un humain pour dessiner ou répondre). Il passe par les mêmes entrées qu'un téléphone. */
"use strict";
var CPU_SANS = ["dessin","qui"];   /* jeux impossibles contre le CPU : sautés à la roulette */
var CPU = {s:"v", jeu:null, m:{}};
function cpuActif(){ return S.cpu==="v"; }
function cpuReset(){
  CPU.jeu = null; CPU.m = {};
  if(typeof JOY!=="undefined") JOY.v = {x:0, y:0};
  if(typeof DIRM!=="undefined") DIRM.v = 0;
  if(typeof NITM!=="undefined") NITM.v = 0;
}
function cpuClamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
function cpuAngle(a){ while(a>Math.PI) a -= 2*Math.PI; while(a<-Math.PI) a += 2*Math.PI; return a; }
function cpuAlea(a, b){ return a + Math.random()*(b-a); }
function cpuGauss(){ return (Math.random()+Math.random()+Math.random()-1.5)*1.15; }

function activerCpu(on){
  S.cpu = on ? "v" : null;
  if(!S.prets) S.prets = {b:false, v:false};
  if(on){ $("nomV").value = "CPU 🤖"; S.prets.v = true; }
  else { if($("nomV").value==="CPU 🤖") $("nomV").value = ""; S.prets.v = false; cpuReset(); }
  majCpuBouton(); majNoms(); diffuser();
}
function majCpuBouton(){
  var b = $("btnCpu"); if(!b) return;
  b.textContent = S.cpu ? "🤖 CPU activé · le retirer" : "🤖 Jouer contre le CPU";
  b.setAttribute("aria-pressed", String(!!S.cpu));
  $("carteV").classList.toggle("cpu", !!S.cpu);
}

/* ---------- Boucle : toutes les 50 ms, le CPU regarde l'écran et agit ---------- */
setInterval(function(){
  if(!cpuActif() || estManette) return;
  var J = S.jeu;
  if(!J || ["reflexe","carte","chrono","course","uno","corde","duel","gp","rallye","sumo","bombe","quiz","casino","blackjack","mages","traque","curling"].indexOf(S.ecran)<0){
    if(CPU.jeu){ cpuReset(); } return;
  }
  if(CPU.jeu!==J){ cpuReset(); CPU.jeu = J; }
  var t = performance.now(), M = CPU.m;
  try{
    if(S.ecran==="reflexe") cpuReflexe(J, M, t);
    else if(S.ecran==="carte") cpuCarte(J, M, t);
    else if(S.ecran==="chrono") cpuChrono(J, M, t);
    else if(S.ecran==="corde") cpuCorde(J, M, t);
    else if(S.ecran==="course") cpuCourse(J);
    else if(S.ecran==="uno") cpuUno(J, M, t);
    else if(S.ecran==="quiz") cpuQuiz(J, M, t);
    else if(S.ecran==="casino") cpuCasino(J, M, t);
    else if(S.ecran==="blackjack") cpuBlackjack(J, M, t);
    else if(S.ecran==="bombe") cpuBombe(J, M, t);
    else if(S.ecran==="curling") cpuCurling(J, M, t);
    else if(S.ecran==="duel") cpuDuel(J, M, t);
    else if(S.ecran==="gp") cpuGp(J, M, t);
    else if(S.ecran==="rallye") cpuRallye(J, M, t);
    else if(S.ecran==="sumo") cpuSumo(J, M, t);
    else if(S.ecran==="mages") cpuMages(J, M, t);
    else if(S.ecran==="traque") cpuTraque(J, M, t);
  }catch(e){ if(window.console) console.warn("CPU", e); }
}, 50);

/* ---------- Jeux d'appui ---------- */
function cpuReflexe(J, M, t){
  if(J.phase!=="go") return;
  if(!M.quand) M.quand = t + cpuAlea(260, 560);
  if(t>=M.quand && !M.fait){ M.fait = true; appui("v"); }
}
function cpuCarte(J, M, t){
  if(J.phase!=="tirage" || J.c.v!==null){ M.quand = 0; return; }
  if(!M.quand) M.quand = t + cpuAlea(700, 1600);
  if(t>=M.quand){ M.quand = 0; appui("v"); }
}
function cpuChrono(J, M, t){
  if(J.phase!=="go" || J.t.v!==null) return;
  if(M.vise===undefined) M.vise = J.cible + cpuGauss()*0.55;
  if((t-J.t0)/1000 >= M.vise) appui("v");
}
function cpuCorde(J, M, t){
  if(J.phase!=="go") return;
  if(!M.proch) M.proch = t;
  while(t>=M.proch){ appui("v"); M.proch += 1000/cpuAlea(6, 8.5); if(S.jeu!==J || J.phase!=="go") return; }
}

/* ---------- Mini circuit ---------- */
var CPU_AV = 8, CPU_GAIN = 6;
function cpuCourse(J){
  if(J.phase!=="course" || !piste){ DIRM.v = 0; return; }
  var c = J.car.v, N = piste.pts.length, cible = piste.pts[(c.idx+CPU_AV)%N];
  var d = cpuAngle(Math.atan2(cible[1]-c.y, cible[0]-c.x) - c.a);
  DIRM.v = cpuClamp(d*CPU_GAIN, -1, 1);
}

/* ---------- Dernière carte ---------- */
function cpuUno(J, M, t){
  if(J.phase!=="jeu" || J.tour!=="v"){ M.quand = 0; return; }
  if(!M.quand){ M.quand = t + cpuAlea(900, 1700); return; }
  if(t<M.quand) return;
  M.quand = 0;
  var main = J.mains.v;
  if(J.attenteCouleur){
    var n = {r:0,j:0,v:0,b:0}; main.forEach(function(k){ var c = uCoul(k); if(c) n[c]++; });
    var best = "r"; Object.keys(n).forEach(function(c){ if(n[c]>n[best]) best = c; });
    unoAction({a:"couleur", c:best, side:"v"}); return;
  }
  var idx = -1, joker = -1;
  main.forEach(function(k, i){ if(uJouable(k)){ if(k.charAt(0)==="W"){ if(joker<0) joker = i; } else if(idx<0) idx = i; } });
  if(idx<0) idx = joker;
  if(idx>=0){ unoAction({a:"jouer", i:idx, side:"v"}); return; }
  unoAction({a: J.aPioche ? "passer" : "piocher", side:"v"});
}

/* ---------- Quiz ---------- */
function cpuQuiz(J, M, t){
  if(J.phase!=="question" || J.rep.v!==null) return;
  if(M.n!==J.n){ M.n = J.n; M.quand = t + cpuAlea(3500, 10000); M.bon = Math.random()<0.5; }
  if(t<M.quand) return;
  var i = J.q.bonne;
  if(!M.bon){ var autres = []; for(var k=0;k<J.q.opts.length;k++) if(k!==J.q.bonne) autres.push(k); i = autres[rnd(autres.length)]; }
  quizRepondre("v", i);
}

/* ---------- Blackjack : stratégie de base simplifiée ---------- */
function cpuBlackjack(J, M, t){
  if(J.phase!=="jeu" || J.etat.v!=="joue") { M.quand = 0; return; }
  if(!M.quand){ M.quand = t + cpuAlea(900, 2200); return; }
  if(t<M.quand) return;
  M.quand = 0;
  var tt = bjTotal(J.mains.v), up = bjValeur(J.mains.c[0]), tirer;
  if(tt.souple) tirer = tt.t<=17 || (tt.t===18 && up>=9);
  else tirer = tt.t<=11 || (tt.t<=16 && (up>=7 || tt.t===12 && up<=3));
  bjAction("v", tirer ? "tirer" : "rester");
}

/* ---------- Rouge ou Noir ---------- */
function cpuCasino(J, M, t){
  if(J.phase!=="mise" || J.mises.v){ return; }
  if(M.n!==J.n){ M.n = J.n; M.quand = t + cpuAlea(1200, 4000); }
  if(t<M.quand) return;
  var r = Math.random(); csMiser("v", r<0.06 ? "vert" : (r<0.53 ? "rouge" : "noir"));
}

/* ---------- Curling : vise le centre (ou sort la meilleure pierre adverse), puis balaie si la pierre va s'arrêter trop court ---------- */
function cpuCurling(J, M, t){
  if(J.tour!=="v"){ M.plan = null; return; }
  if(J.phase==="vise"){
    if(!M.plan || M.plan.n!==J.pierres.length+"/"+J.lances.v+"/"+J.manche){
      var cibleX = 0, cibleZ = CU.TEE, force = null;
      var adv = J.pierres.filter(function(p){ return p.s==="b" && cuDist(p)<CU.MAISON+CU.R; }).sort(function(a, b){ return cuDist(a)-cuDist(b); })[0];
      var mien = J.pierres.filter(function(p){ return p.s==="v"; }).sort(function(a, b){ return cuDist(a)-cuDist(b); })[0];
      if(adv && (!mien || cuDist(adv)<cuDist(mien)) && Math.random()<0.6){ cibleX = adv.x; cibleZ = adv.z+3; force = 0.82; }
      var spin = Math.random()<0.5 ? -1 : 1, p = force, lo, hi, k, r;
      if(p===null){ lo = 0; hi = 1; for(k=0;k<16;k++){ p = (lo+hi)/2; r = cuSimuler(0, p, spin); if(r.z<cibleZ) lo = p; else hi = p; } }
      lo = -1; hi = 1; var ang = 0;
      for(k=0;k<16;k++){ ang = (lo+hi)/2; r = cuSimuler(ang, p, spin); var xz = r.x; if(r.z>cibleZ+0.5){ /* pierre qui sort : on regarde où elle passe à la hauteur de la cible */ xz = cpuCuX(ang, p, spin, cibleZ); } if(xz<cibleX) lo = ang; else hi = ang; }
      M.plan = {n:J.pierres.length+"/"+J.lances.v+"/"+J.manche, ang:cpuClamp(ang + cpuGauss()*0.05, -1, 1), p:cpuClamp(p - 0.035 + cpuGauss()*0.03, 0, 1), spin:spin, quand:t+cpuAlea(1500, 3200), cibleZ:cibleZ, tir:force!==null};
      cuAction({side:"v", a:"spin", s:spin});
    }
    var pl = M.plan, u = cpuClamp(1-(pl.quand-t)/1200, 0, 1);
    if(u>0) cuAction({side:"v", a:"vise", ang:pl.ang*u, p:pl.p*u});
    if(t>=pl.quand){ cuAction({side:"v", a:"lancer", ang:pl.ang, p:pl.p}); }
  } else if(J.phase==="glisse" && J.lancee && M.plan && !M.plan.tir){
    if(!M.bal || t>M.bal){ M.bal = t+110;
      var L = J.lancee, sp = Math.hypot(L.vx, L.vz), d = sp*sp/(2*CU.DEC);
      if(L.z + d < M.plan.cibleZ - 0.3) cuAction({side:"v", a:"balai", n:0.9}); }
  }
}
function cpuCuX(ang, p, spin, z){
  var v = CU.VMIN + p*(CU.VMAX-CU.VMIN), a = ang*CU.ANG, x = 0, zz = 0, vx = v*Math.sin(a), vz = v*Math.cos(a);
  for(var i=0;i<4000 && zz<z;i++){ var sp = Math.hypot(vx, vz); if(sp<0.012) break;
    var dx = vx/sp, dz = vz/sp, ns = Math.max(0, sp-CU.DEC/60), th = spin*CU.CURL/(sp+0.6)/60/Math.max(sp, 0.05), c = Math.cos(th), s = Math.sin(th), nx = dx*c+dz*s; dz = -dx*s+dz*c; dx = nx;
    vx = dx*ns; vz = dz*ns; x += vx/60; zz += vz/60; }
  return x;
}

/* ---------- La Bombe ---------- */
function cpuBombe(J, M, t){
  if(J.phase!=="jeu" || J.porteur!=="v" || !J.ep || J.bloque>0 || J.attenteEp || J.vol){ M.ep = null; return; }
  if(M.ep!==J.ep){ M.ep = J.ep; M.quand = t + cpuAlea(1300, 3800); M.bon = Math.random()<0.82; }
  if(t<M.quand) return;
  M.quand = Infinity;
  if(J.ep.local){ bmRepondre("v", 0, M.bon); return; }
  var n = (J.ep.options||[]).length || 4, i = J.ep.bonne;
  if(!M.bon){ i = (J.ep.bonne + 1 + rnd(Math.max(1, n-1))) % n; }
  bmRepondre("v", i);
}

/* ---------- Duel de bolides ---------- */
function cpuBlObstacle(x, y){
  if(x<90 || x>BL.W-90 || y<90 || y>BL.H-90) return true;
  for(var i=0;i<BL_OBST.length;i++){
    var o = BL_OBST[i];
    if(o.r && x>o.r[0]-40 && x<o.r[0]+o.r[2]+40 && y>o.r[1]-40 && y<o.r[1]+o.r[3]+40) return true;
    if(o.c && Math.hypot(x-o.c[0], y-o.c[1]) < o.c[2]+50) return true;
  }
  return false;
}
function cpuDuel(J, M, t){
  if(J.phase!=="duel"){ DIRM.v = 0; NITM.v = 0; return; }
  var c = J.t.v, o = J.t.b;
  if(c.mort){ DIRM.v = 0; NITM.v = 0; return; }
  var dist = Math.hypot(o.x-c.x, o.y-c.y), lead = dist/1300;
  var ax = o.x + (o.vx||0)*lead, ay = o.y + (o.vy||0)*lead;
  var vise = cpuAngle(Math.atan2(ay-c.y, ax-c.x) - c.a);
  var cible = vise;
  /* trop près : on prend du champ pour pouvoir se retourner */
  if(dist<220) cible = cpuAngle(vise + Math.PI*0.6);
  /* mur ou obstacle devant : on vire vers le centre */
  var dx = Math.cos(c.a), dy = Math.sin(c.a);
  if(cpuBlObstacle(c.x+dx*150, c.y+dy*150) || cpuBlObstacle(c.x+dx*80, c.y+dy*80)){
    var g = cpuAngle(c.a+0.9), d = cpuAngle(c.a-0.9);
    var libreG = !cpuBlObstacle(c.x+Math.cos(g)*140, c.y+Math.sin(g)*140), libreD = !cpuBlObstacle(c.x+Math.cos(d)*140, c.y+Math.sin(d)*140);
    if(libreG && !libreD) cible = 1; else if(libreD && !libreG) cible = -1;
    else cible = cpuAngle(Math.atan2(450-c.y, 800-c.x) - c.a);
  }
  DIRM.v = cpuClamp(cible*2.2, -1, 1);
  NITM.v = (dist>650 && Math.abs(vise)<0.3 && c.nitro>35) ? 1 : 0;
  if(Math.abs(vise)<0.14 && dist<950 && !o.mort && Math.random()<0.55) appui("v");
}

/* ---------- Rallye du salon : vise un point de la piste un peu devant, évite les flaques, nitro bien en ligne ---------- */
function cpuRallye(J, M, t){
  var p = J.p.v;
  if(J.phase!=="course" || p.fini){ DIRM.v = 0; NITM.v = 0; return; }
  if(M.decal===undefined || t>M.decalT){ M.decal = cpuAlea(-22, 22); M.decalT = t + cpuAlea(1200, 3500); }
  var v = Math.hypot(p.vx, p.vy), q = RY_PISTE[(p.idx + Math.round(10 + v/45))%RY_N], lat = M.decal;
  (J.flaques||[]).map(function(f){ return [f.x, f.y]; }).concat(RY_OBST).forEach(function(f){ if(Math.hypot(f[0]-q.x, f[1]-q.y)<80){ var d = (f[0]-q.x)*q.nx + (f[1]-q.y)*q.ny; lat = d>0 ? d-56 : d+56; } });
  var vise = Math.atan2(q.y+q.ny*lat-p.y, q.x+q.nx*lat-p.x) - p.a;
  while(vise>Math.PI) vise -= 2*Math.PI; while(vise<-Math.PI) vise += 2*Math.PI;
  DIRM.v = cpuClamp(vise*2.6, -1, 1);
  NITM.v = (Math.abs(vise)<0.18 && (p.nitroOn ? p.nitro>0 : p.nitro>60)) ? 1 : 0;
}

/* ---------- Grand Prix ---------- */
function cpuGp(J, M, t){
  var p = J.p.v;
  if(J.phase!=="course" || p.fini){ DIRM.v = 0; NITM.v = 0; return; }
  var seg = gpSeg(p.z), vp = p.v/GP.VMAX, tx = 0;
  if(M.decal===undefined || t>M.decalT){ M.decal = cpuAlea(-0.25, 0.25); M.decalT = t + cpuAlea(1500, 4000); }
  tx = M.decal;
  for(var k=1;k<=10;k++){ var sk = gpSeg(p.z + k*GP.SEG); if(sk.boost){ tx = sk.boostX; break; } }
  (J.trafic||[]).forEach(function(tr){
    var dz = tr.z - p.z; if(dz<-GP_LONG/2) dz += GP_LONG; if(dz>GP_LONG/2) dz -= GP_LONG;
    if(dz>0 && dz<GP.SEG*9 && Math.abs(tr.x-tx)<0.45) tx = tr.x>0 ? tr.x-0.6 : tr.x+0.6;
  });
  tx = cpuClamp(tx, -0.8, 0.8);
  var dir = vp*seg.courbe*GP.CENTRIFUGE + (tx-p.x)*2.6;
  DIRM.v = cpuClamp(dir, -1, 1);
  NITM.v = (p.nitro>45 && Math.abs(seg.courbe)<1.5 && Math.abs(p.x)<0.7) ? 1 : 0;
}

/* ---------- Sumo ---------- */
function cpuSuSur(J, x, y){ var tu = J.tuiles[suHexDe(x, y)]; return tu && tu.etat!=="casse"; }
function cpuSumo(J, M, t){
  var me = J.l.v, op = J.l.b;
  if(J.phase!=="jeu" || me.tombe){ JOY.v = {x:0, y:0}; NITM.v = 0; return; }
  var cx = SU.CX, cy = SU.CY, ox = op.x-me.x, oy = op.y-me.y, od = Math.hypot(ox, oy)||1;
  var ux = ox/od, uy = oy/od;
  /* en charge : on vise l'autre et on relâche au bon moment */
  if(M.charge){
    JOY.v = {x:ux, y:uy};
    if(t>=M.lacher || od>420){ NITM.v = 0; M.charge = false; M.pause = t + cpuAlea(500, 1100); }
    else NITM.v = 1;
    return;
  }
  NITM.v = 0;
  /* se placer entre l'autre et le centre */
  var ex = op.x-cx, ey = op.y-cy, ed = Math.hypot(ex, ey)||1;
  var tx = op.x - ex/ed*110, ty = op.y - ey/ed*110;
  var mx = tx-me.x, my = ty-me.y, md = Math.hypot(mx, my)||1;
  var vx = mx/md, vy = my/md;
  /* glace cassée devant ou trop près du bord : retour vers le centre */
  var dc = Math.hypot(me.x-cx, me.y-cy);
  if(!cpuSuSur(J, me.x+vx*90, me.y+vy*90) || !cpuSuSur(J, me.x+me.vx*0.35, me.y+me.vy*0.35) || dc>SU.RAYON*0.8){
    var kx = cx-me.x, ky = cy-me.y, kd = Math.hypot(kx, ky)||1; vx = kx/kd; vy = ky/kd;
  }
  JOY.v = {x:vx, y:vy};
  var bienPlace = ((me.x-op.x)*(cx-op.x) + (me.y-op.y)*(cy-op.y)) > 0;
  if(od<340 && (bienPlace || od<150) && me.cd<=0 && me.sonne<=0 && (!M.pause || t>M.pause) && Math.random()<0.25){
    M.charge = true; M.lacher = t + cpuAlea(250, 750);
  }
}

/* ---------- Duel de mages ---------- */
function cpuMages(J, M, t){
  var me = J.m.v, op = J.m.b;
  if(J.phase!=="combat" || !me || me.mort){ JOY.v = {x:0, y:0}; return; }
  var P = MG_PLATS[0], dx = op.x-me.x, dy = (op.y-60)-(me.y-60), d = Math.hypot(dx, dy)||1;
  /* retour sur le terrain */
  var dehors = me.x<P.x0+20 || me.x>P.x1-20 || me.y>P.y+10;
  if(dehors && !me.sol){
    var vx = me.x<800 ? 1 : -1;
    JOY.v = {x:vx, y:-0.6};
    if(me.vy>0 && (!M.saut || t>M.saut)){ M.saut = t + 350; actionMage("v", "saut"); }
    else if(me.y>P.y+40 && me.dashAir && me.cdDash<=0 && !me.saut2){ JOY.v = {x:vx*0.7, y:-0.7}; actionMage("v", "dash"); }
    return;
  }
  if(me.en>=100 && d<700) actionMage("v", "ulti");
  /* tir : on tient le sort un instant puis on relâche en visant l'autre */
  var visee = {x:dx/d, y:dy/d};
  if(M.tir){
    JOY.v = visee;
    if(t>=M.tir){ M.tir = 0; actionMage("v", "sort", false); M.prochainTir = t + cpuAlea(280, 650); }
    return;
  }
  /* déplacement : garder une bonne distance */
  var mv = 0;
  if(Math.abs(dx)>460) mv = dx>0 ? 1 : -1;
  else if(Math.abs(dx)<200 && op.stun<=0) mv = dx>0 ? -1 : 1;
  if((me.x<P.x0+80 && mv<0) || (me.x>P.x1-80 && mv>0)) mv = 0;
  JOY.v = {x:mv, y:0};
  if(me.sol && op.y < me.y-140 && Math.random()<0.04) actionMage("v", "saut");
  if(d<170 && me.cdDash<=0 && Math.random()<0.15){ JOY.v = visee; actionMage("v", "dash"); return; }
  if(me.cdTir<=0 && (!M.prochainTir || t>=M.prochainTir)){
    JOY.v = visee; actionMage("v", "sort", true);
    M.tir = t + (Math.random()<0.25 ? cpuAlea(700, 1050) : 70);
  }
}

/* ---------- La Traque : le CPU joue Emilia et fuit ---------- */
function cpuTraque(J, M, t){
  var me = J.p.v, k = J.p.b;
  if(J.phase!=="chasse"){ JOY.v = {x:0, y:0}; return; }
  var d = Math.hypot(k.x-me.x, k.y-me.y);
  var best = null, bestS = -Infinity;
  for(var i=0;i<16;i++){
    var a = i/16*Math.PI*2, cx = Math.cos(a), cy = Math.sin(a);
    if(tqCollision(me.x+cx*28, me.y+cy*28, TQ.R)) continue;
    var px = me.x+cx*80, py = me.y+cy*80, s = Math.hypot(k.x-px, k.y-py);
    if(tqCollision(px, py, TQ.R)) s -= 60;
    var bord = Math.min(px, 1000-px, py, 600-py); if(bord<110) s -= (110-bord)*1.4;
    if(M.a!==undefined) s += Math.cos(a-M.a)*18;
    if(s>bestS){ bestS = s; best = a; }
  }
  if(best===null) best = Math.atan2(me.y-k.y, me.x-k.x);
  M.a = best;
  JOY.v = {x:Math.cos(best), y:Math.sin(best)};
  if(d<150 && !(me.cd.brume>0)) pouvoirTraque("v", "brume");
  else if(d<120 && !(me.cd.nuee>0)) pouvoirTraque("v", "nuee");
  else if(d<70 && !me.utilise.charme) pouvoirTraque("v", "charme");
}
if($("btnCpu")) $("btnCpu").onclick = function(){ activerCpu(!S.cpu); };
