/* Le Jeu de Noël · Mini-jeu : Duel de mages (refonte)
   Combat de plateformes vu de côté, façon « Smash » : chaque coup fait monter le pourcentage de l'autre,
   plus il est haut, plus il vole loin. On sort l'autre de l'écran pour lui prendre une vie. 3 vies chacun.
   Sorts visés au joystick (taper = tir rapide, tenir = boule chargée), dash (traverse et frappe), double saut,
   ultime propre à l'élément tiré au hasard (feu, glace, foudre). Caméra qui suit et zoome.
   Clavier TV : Lui ZQSD viser/bouger, F saut, G sort (tenir), H dash, R ultime
                Elle flèches, K saut, L sort (tenir), M dash, O ultime */
"use strict";
var ELEMENTS = {
  feu:   {nom:"Feu",    emoji:"🔥", col:"#ff6a2b", col2:"#ffd166", vit:1050, deg:5,   ulti:"meteores", ultiNom:"Pluie de météores"},
  glace: {nom:"Glace",  emoji:"❄️", col:"#6fd8ff", col2:"#e8fbff", vit:1250, deg:4,   ulti:"blizzard", ultiNom:"Blizzard"},
  foudre:{nom:"Foudre", emoji:"⚡", col:"#ffe14d", col2:"#b9f6ff", vit:1650, deg:3.5, ulti:"tempete",  ultiNom:"Tempête"}
};
var MG = {
  W:1600, H:900, GRAV:2900, CHUTE:1300, CHUTE_RAPIDE:1950, SAUT:1120, SAUT2:1000,
  COURSE:540, ACC_SOL:4400, ACC_AIR:2500, FROT_SOL:14,
  VIES:3, DUREE:150, CHARGE_T:1.0, CD_TIR:0.2, DASH_V:1500, DASH_T:0.16, CD_DASH:0.6,
  ZONE:{x0:-330, x1:1930, y0:-560, y1:1260},
  LARG:54, HAUT:120
};
var MG_PLATS = [
  {x0:330, x1:1270, y:640, sol:true},
  {x0:430, x1:680, y:465}, {x0:920, x1:1170, y:465}, {x0:690, x1:910, y:300}
];
var MG_TOUCHES = {z:["b","h"], w:["b","h"], s:["b","b"], q:["b","g"], a:["b","g"], d:["b","d"],
  arrowup:["v","h"], arrowdown:["v","b"], arrowleft:["v","g"], arrowright:["v","d"]};
var MG_ACTIONS = {f:["b","saut"], g:["b","sort"], h:["b","dash"], r:["b","ulti"], k:["v","saut"], l:["v","sort"], m:["v","dash"], o:["v","ulti"]};
var MGK = {b:{}, v:{}};

function mgNouveau(s){
  return {s:s, x:s==="b" ? 560 : 1040, y:640, vx:0, vy:0, face:s==="b" ? 1 : -1, pct:0, pctAff:0, vies:MG.VIES, en:0,
    sol:true, saut2:true, dashAir:true, traverse:0, basT:0,
    cdTir:0, charge:0, charge0:false, cdDash:0, dash:0, dashDir:{x:1,y:0}, dashTouche:false,
    stun:0, invu:0, gel:0, brule:0, bruleT:0, lent:0, choc:0, flash:0, anim:0, pose:"repos", kb:0,
    mort:false, reapp:0, fant:[], coups:0, secoue:0, el:"feu", ultiT:0};
}
function mages(){
  touches = {}; JOYK = {b:{}, v:{}}; MGK = {b:{}, v:{}}; DIRK = {b:0, v:0};
  var cles = Object.keys(ELEMENTS);
  S.jeu = {id:"mages", m:{b:mgNouveau("b"), v:mgNouveau("v")}, sorts:[], parts:[], textes:[], dangers:[], gel:0, ralenti:0, secousse:0,
    cam:{x:800, y:470, k:1}, camCible:null, temps:0, reste:MG.DUREE, phase:"intro", phaseT:0, titre:"PRÊTS ?", titreT:0, coups:{b:0, v:0}};
  ["b","v"].forEach(function(s){ S.jeu.m[s].el = cles[rnd(cles.length)]; });
  if(S.labo && !S.arcade && typeof LABO!=="undefined" && ELEMENTS[LABO.el]){ S.jeu.m.b.el = LABO.el; S.jeu.m.v.el = LABO.el; }
  montrer("mages"); diffuser();
  var cv = $("cvMages"), ctx = cv.getContext("2d"), g0 = gen, last = null, fonds = null, fK = "";
  var C = {b:couleur("--bleu")||"#2fa8ff", v:couleur("--violet")||"#b84dff", fg:couleur("--fg")||"#fff"};
  bip(520,0.15,0.05);
  function boucle(now){
    if(g0!==gen) return;
    var J = S.jeu, dtr = last===null ? 0 : Math.min(0.05, (now-last)/1000); last = now;
    var r = Math.min(window.devicePixelRatio||1, 1.75), w = Math.max(320, Math.round(cv.clientWidth*r)), h = Math.max(200, Math.round(cv.clientHeight*r));
    if(cv.width!==w || cv.height!==h){ cv.width = w; cv.height = h; }
    if(fK!==w+"x"+h){ fonds = mgFonds(w, h); fK = w+"x"+h; }
    var ech = J.ralenti>0 ? 0.3 : 1; J.ralenti = Math.max(0, J.ralenti-dtr);
    var dt = dtr*ech;
    if(J.gel>0) J.gel -= dtr;
    else { var n = Math.max(1, Math.ceil(dt/(1/120))); for(var i=0;i<n;i++) mgPhysique(J, dt/n); }
    mgEffets(J, dt, dtr);
    mgCamera(J, dtr);
    mgDessiner(ctx, w, h, fonds, J, C, now, r);
    requestAnimationFrame(boucle);
  }
  requestAnimationFrame(boucle);
}
/* ---------- Entrées ---------- */
function mgStick(s){
  var j = JOY[s]||{x:0,y:0}, k = JOYK[s]||{};
  var x = j.x + (k.d?1:0) - (k.g?1:0), y = j.y + (k.b?1:0) - (k.h?1:0), n = Math.hypot(x,y);
  if(n>1){ x /= n; y /= n; }
  return {x:x, y:y};
}
function mgVisee(c, st){
  if(Math.hypot(st.x, st.y)>0.35){ var a = Math.atan2(st.y, st.x); return {x:Math.cos(a), y:Math.sin(a)}; }
  return {x:c.face, y:0};
}
/* Appelé par le téléphone (et le clavier) : saut, sort (appui / relâche), dash, ulti */
function actionMage(s, a, on){
  var J = S.jeu; if(!J || J.id!=="mages" || J.phase!=="combat") return;
  var c = J.m[s]; if(!c || c.mort || c.stun>0 || c.gel>0) return;
  if(a==="saut"){
    if(c.sol){ c.vy = -MG.SAUT; c.sol = false; mgPoussiere(J, c.x, c.y, 8); bip(420,0.06,0.03); }
    else if(c.saut2){ c.saut2 = false; c.vy = -MG.SAUT2; mgAnneau(J, c.x, c.y, ELEMENTS[c.el].col, 50); bip(560,0.06,0.03); }
  } else if(a==="sort"){
    if(on===false || on===0){ mgRelacher(J, c); return; }
    if(c.cdTir<=0 && !c.charge0){ c.charge0 = true; c.charge = 0; }
  } else if(a==="sortFin"){ mgRelacher(J, c); }
  else if(a==="dash"){
    if(c.cdDash>0 || (!c.sol && !c.dashAir)) return;
    var st = mgStick(s), d = Math.hypot(st.x,st.y)>0.35 ? mgVisee(c, st) : {x:c.face, y:0};
    c.dash = MG.DASH_T; c.dashDir = d; c.cdDash = MG.CD_DASH; c.invu = Math.max(c.invu, MG.DASH_T+0.04); c.dashTouche = false;
    if(!c.sol) c.dashAir = false;
    if(d.x) c.face = d.x>0 ? 1 : -1;
    mgBruit(0.14, 0.05, 2600, 0.8);
  } else if(a==="ulti"){
    if(c.en>=100) mgUlti(J, c);
  }
}
function mgRelacher(J, c){
  if(!c.charge0) return;
  c.charge0 = false;
  var E = ELEMENTS[c.el], d = mgVisee(c, mgStick(c.s));
  if(d.x) c.face = d.x>0 ? 1 : -1;
  c.anim = 0.25; c.cdTir = MG.CD_TIR;
  var hx = c.x + d.x*40, hy = c.y - 70 + d.y*30;
  if(c.charge<0.25){
    /* tir rapide */
    var nb = J.sorts.filter(function(p){ return p.de===c.s && !p.gros; }).length; if(nb>=3) return;
    J.sorts.push({de:c.s, el:c.el, x:hx, y:hy, vx:d.x*E.vit, vy:d.y*E.vit, r:10, deg:E.deg, base:130, croiss:3.2, vie:1.2, gros:false, trail:[]});
    bip(c.el==="foudre" ? 1400 : c.el==="glace" ? 1100 : 600, 0.06, 0.035);
  } else {
    var k = Math.min(1, c.charge);
    J.sorts.push({de:c.s, el:c.el, x:hx, y:hy, vx:d.x*760, vy:d.y*760, r:18+28*k, deg:Math.round(8+14*k), base:300+320*k, croiss:6+7*k, vie:1.6, gros:true, k:k, trail:[]});
    c.vx -= d.x*220*k; c.vy -= d.y*160*k;
    J.secousse = Math.min(1, J.secousse+0.1+0.2*k);
    mgBruit(0.3, 0.06+0.06*k, 900, 0.8); bip(180+k*120, 0.18, 0.05);
  }
  c.charge = 0;
}
/* ---------- Physique ---------- */
function mgPhysique(J, dt){
  J.phaseT += dt; J.temps += dt;
  if(J.phase==="intro" && J.phaseT>1.6){ J.phase = "combat"; J.phaseT = 0; J.titre = "COMBAT !"; J.titreT = 0; bip(1040,0.25,0.06); diffuser(); }
  if(J.phase==="combat"){ J.reste -= dt; if(J.reste<=0) mgFinTemps(J); }
  ["b","v"].forEach(function(s){ mgMajMage(J, J.m[s], dt); });
  mgContacts(J, dt);
  mgMajSorts(J, dt);
  /* dangers (météores, éclairs) */
  J.dangers = J.dangers.filter(function(d){
    d.t -= dt;
    if(d.type==="meteore"){ if(d.t<=0){ d.y += d.vy*dt; d.x += d.vx*dt; if(Math.random()<0.8) J.parts.push({k:"feu", x:d.x, y:d.y, vx:(Math.random()-0.5)*60, vy:-60, vie:0.4, max:0.4, r:18});
        var sol = d.y>=640 && d.x>330 && d.x<1270;
        if(sol || d.y>1100 || mgToucheMage(J, d, 34)){ mgExplosion(J, d.x, Math.min(d.y, 640), "feu", 100, 9, 420, 7, d.de); return false; } } return true; }
    if(d.type==="eclair"){ if(d.t<=0){ mgEclair(J, d); return false; } return true; }
    return d.t>-1;
  });
}
function mgSurPlate(c, ancienY){
  for(var i=0;i<MG_PLATS.length;i++){
    var p = MG_PLATS[i];
    if(c.x>p.x0-MG.LARG*0.3 && c.x<p.x1+MG.LARG*0.3 && ancienY<=p.y+1 && c.y>=p.y && c.vy>=0){
      if(!p.sol && c.traverse>0) continue;
      return p;
    }
  }
  return null;
}
function mgMajMage(J, c, dt){
  c.cdTir = Math.max(0, c.cdTir-dt); c.cdDash = Math.max(0, c.cdDash-dt); c.invu = Math.max(0, c.invu-dt); c.anim = Math.max(0, c.anim-dt);
  c.flash = Math.max(0, c.flash-dt); c.lent = Math.max(0, c.lent-dt); c.choc = Math.max(0, c.choc-dt); c.traverse = Math.max(0, c.traverse-dt);
  c.secoue = Math.max(0, c.secoue-dt); c.ultiT = Math.max(0, c.ultiT-dt);
  if(c.mort){
    c.reapp -= dt;
    if(c.reapp<=0 && c.vies>0 && J.phase==="combat"){
      c.mort = false; c.x = 800; c.y = 120; c.vx = 0; c.vy = 0; c.pct = 0; c.invu = 2; c.stun = 0; c.gel = 0; c.brule = 0; c.lent = 0; c.saut2 = true; c.dashAir = true;
      mgAnneau(J, c.x, c.y-60, ELEMENTS[c.el].col, 120); bip(880,0.1,0.04);
    }
    return;
  }
  var st = J.phase==="combat" ? mgStick(c.s) : {x:0, y:0};
  if(c.stun>0) c.stun -= dt;
  if(c.gel>0){ c.gel -= dt; st = {x:0, y:0}; c.charge0 = false; }
  var libre = c.stun<=0 && c.gel<=0 && J.phase==="combat";
  /* brûlure : petits dégâts réguliers */
  if(c.brule>0){ c.brule -= dt; c.bruleT -= dt; if(c.bruleT<=0){ c.bruleT = 0.4; c.pct += 1; J.parts.push({k:"feu", x:c.x+(Math.random()-0.5)*30, y:c.y-60-Math.random()*50, vx:0, vy:-80, vie:0.5, max:0.5, r:12}); } }
  /* charge du gros sort */
  if(c.charge0){ c.charge = Math.min(1.2, c.charge+dt/MG.CHARGE_T); if(c.charge>=1 && !c.maxSon){ c.maxSon = true; bip(1320,0.08,0.04); } } else c.maxSon = false;
  var ancienY = c.y;
  if(c.dash>0){
    c.dash -= dt;
    c.vx = c.dashDir.x*MG.DASH_V; c.vy = c.dashDir.y*MG.DASH_V;
    c.fant.push({x:c.x, y:c.y, vie:0.2, face:c.face, pose:"dash"});
    if(c.dash<=0){ c.vx *= 0.45; c.vy = c.dashDir.y<0 ? c.dashDir.y*520 : c.vy*0.3; }
  } else {
    var lent = c.lent>0 ? 0.6 : 1, chg = c.charge0 ? 0.55 : 1;
    if(libre){
      var cible = st.x*MG.COURSE*lent*chg, acc = c.sol ? MG.ACC_SOL : MG.ACC_AIR;
      if(Math.abs(st.x)>0.15){ c.vx += Math.sign(cible-c.vx)*Math.min(Math.abs(cible-c.vx), acc*dt); if(!c.charge0 && c.anim<=0) c.face = st.x>0 ? 1 : -1; }
      else if(c.sol) c.vx *= Math.exp(-MG.FROT_SOL*dt);
    } else if(c.sol) c.vx *= Math.exp(-6*dt);
    else c.vx *= Math.exp(-0.25*dt);
    /* vers le bas : chute rapide en l'air, traverser une plateforme fine au sol */
    if(libre && st.y>0.7){ c.basT += dt; if(c.sol && c.plate && !c.plate.sol && c.basT>0.12){ c.traverse = 0.25; c.sol = false; c.y += 2; } }
    else c.basT = 0;
    var vmax = (libre && st.y>0.7 && !c.sol) ? MG.CHUTE_RAPIDE : MG.CHUTE;
    if(!c.sol){ c.vy = Math.min(vmax, c.vy + MG.GRAV*dt); if(libre && st.y>0.7 && c.vy>0) c.vy = Math.max(c.vy, 900); }
  }
  c.x += c.vx*dt; c.y += c.vy*dt;
  /* atterrissage */
  var p = mgSurPlate(c, ancienY);
  if(p && c.dash<=0){
    if(!c.sol && c.vy>700) mgPoussiere(J, c.x, p.y, 10);
    /* éjecté fort contre le sol : rebond */
    if(c.stun>0 && c.vy>900){ c.vy = -c.vy*0.45; c.y = p.y; J.secousse = Math.min(1, J.secousse+0.2); mgPoussiere(J, c.x, p.y, 16); }
    else { c.y = p.y; c.vy = 0; c.sol = true; c.plate = p; c.saut2 = true; c.dashAir = true; }
  } else if(c.sol){
    var q = c.plate; if(!q || c.x<q.x0-MG.LARG*0.3 || c.x>q.x1+MG.LARG*0.3 || c.traverse>0 || c.vy<0){ c.sol = false; c.plate = null; }
  }
  /* sous la grande plateforme : on se cogne */
  var M = MG_PLATS[0];
  if(c.x>M.x0 && c.x<M.x1 && c.y>M.y+6 && c.y-MG.HAUT<M.y+110 && ancienY>M.y+6){ if(c.x-M.x0<M.x1-c.x){ c.x = M.x0-1; } else { c.x = M.x1+1; } c.vx *= -0.3; }
  /* hors de l'écran : vie perdue */
  if(c.x<MG.ZONE.x0 || c.x>MG.ZONE.x1 || c.y>MG.ZONE.y1 || (c.y<MG.ZONE.y0 && c.stun>0)) mgKO(J, c);
  /* pose pour le dessin */
  c.pose = c.ultiT>0 ? "ultime" : c.stun>0 ? "touchee" : (c.charge0 || c.anim>0) ? "attaque" : c.dash>0 ? "dash" : !c.sol ? "saut" : Math.abs(c.vx)>80 ? "course" : "repos";
  c.pctAff += (c.pct-c.pctAff)*Math.min(1, dt*10);
}
/* Le dash traverse l'autre et le frappe */
function mgContacts(J, dt){
  ["b","v"].forEach(function(s){
    var a = J.m[s], b = J.m[autre(s)];
    if(a.mort || b.mort || a.dash<=0 || a.dashTouche || b.invu>0) return;
    if(Math.abs(a.x-b.x)<MG.LARG && Math.abs((a.y-60)-(b.y-60))<MG.HAUT*0.8){
      a.dashTouche = true;
      mgFrapper(J, b, {de:s, el:a.el, deg:6, base:380, croiss:3.5, dx:a.dashDir.x || a.face, dy:Math.min(-0.35, a.dashDir.y), x:(a.x+b.x)/2, y:b.y-60, nom:"COUP !"});
    }
  });
}
function mgToucheMage(J, p, r){
  var res = null;
  ["b","v"].forEach(function(s){ var c = J.m[s]; if(c.mort || c.invu>0 || s===p.de) return;
    if(Math.abs(p.x-c.x)<MG.LARG/2+r && p.y>c.y-MG.HAUT-r && p.y<c.y+r) res = c; });
  return res;
}
function mgMajSorts(J, dt){
  J.sorts = J.sorts.filter(function(p){
    p.vie -= dt; p.x += p.vx*dt; p.y += p.vy*dt;
    if(p.gros) p.vy += 120*dt;
    p.trail.push({x:p.x, y:p.y}); if(p.trail.length>(p.el==="foudre" ? 8 : 12)) p.trail.shift();
    var E = ELEMENTS[p.el];
    if(Math.random()<(p.gros ? 1 : 0.6)) J.parts.push({k:p.el==="feu" ? "feu" : p.el==="glace" ? "givre" : "etincelle", x:p.x, y:p.y, vx:-p.vx*0.1+(Math.random()-0.5)*80, vy:-p.vy*0.1+(Math.random()-0.5)*80, vie:0.35, max:0.35, r:p.r*0.9, col:E.col});
    /* collision avec un sort adverse : les deux s'annulent (le gros gagne) */
    for(var i=0;i<J.sorts.length;i++){ var q = J.sorts[i]; if(q===p || q.de===p.de || q.mort) continue;
      if(Math.hypot(q.x-p.x, q.y-p.y)<p.r+q.r){ if(!p.gros || q.gros){ p.mort = true; } if(!q.gros || p.gros){ q.mort = true; } mgAnneau(J, (p.x+q.x)/2, (p.y+q.y)/2, "#ffffff", 40); bip(900,0.05,0.03); } }
    if(p.mort) return false;
    var c = mgToucheMage(J, p, p.r);
    if(c){
      var n = Math.hypot(p.vx,p.vy)||1;
      if(p.gros) mgExplosion(J, p.x, p.y, p.el, 60+60*p.k, 0, 0, 0, p.de);
      mgFrapper(J, c, {de:p.de, el:p.el, deg:p.deg, base:p.base, croiss:p.croiss, dx:p.vx/n, dy:p.vy/n, x:p.x, y:p.y, gros:p.gros, k:p.k});
      return false;
    }
    if(p.vie<=0 || p.y>1300 || p.x<-400 || p.x>2000) return false;
    /* contre la grande plateforme */
    var M = MG_PLATS[0];
    if(p.x>M.x0 && p.x<M.x1 && p.y>M.y && p.y<M.y+130){ if(p.gros) mgExplosion(J, p.x, p.y, p.el, 60+60*p.k, 0, 0, 0, p.de); else mgAnneau(J, p.x, p.y, E.col, 24); return false; }
    return true;
  });
}
/* Coup reçu : pourcentage, éjection, gel du temps, effets */
function mgFrapper(J, c, h){
  if(c.mort || c.invu>0) return;
  var E = ELEMENTS[h.el], att = J.m[h.de], deg = h.deg;
  if(c.gel>0){ deg *= 1.5; c.gel = 0; mgTexte(J, c.x, c.y-160, "BRISÉ !", "#e8fbff", 40); for(var i=0;i<20;i++) J.parts.push({k:"givre", x:c.x+(Math.random()-0.5)*60, y:c.y-60+(Math.random()-0.5)*100, vx:(Math.random()-0.5)*700, vy:(Math.random()-0.5)*700, vie:0.6, max:0.6, r:8, col:"#e8fbff"}); }
  c.pct = Math.min(999, c.pct + deg);
  var kb = h.base + c.pct*h.croiss*(h.gros ? 1 : 1);
  /* direction : celle du coup, relevée vers le haut */
  var dx = h.dx, dy = h.dy; if(Math.abs(dx)<0.2) dx = (c.x>=att.x ? 1 : -1)*0.2;
  var a = Math.atan2(dy, dx), haut = -Math.PI/2;
  var ang = dx>=0 ? Math.min(a, -0.45) : Math.max(a, -Math.PI+0.45);
  if(dy<-0.6) ang = a;
  if(c.sol && Math.sin(ang)>-0.3) ang = dx>=0 ? -0.5 : -Math.PI+0.5;
  c.vx = Math.cos(ang)*kb; c.vy = Math.sin(ang)*kb; c.sol = false; c.dash = 0; c.charge0 = false; c.charge = 0;
  c.stun = Math.min(1.1, 0.12 + kb*0.00042); c.flash = 0.12; c.kb = kb; c.secoue = 0.25;
  if(h.el==="feu"){ c.brule = 1.3; c.bruleT = 0.4; }
  else if(h.el==="glace") c.lent = 1.2;
  else if(h.el==="foudre"){ c.choc = 0.3; }
  c.face = dx>0 ? -1 : 1;
  att.en = Math.min(100, att.en + deg*2.2); c.en = Math.min(100, c.en + deg*1.3);
  J.coups[c.s] = (J.coups[c.s]||0)+1;
  var force = Math.min(1, kb/1600);
  J.gel = Math.max(J.gel, 0.035 + 0.11*force); J.secousse = Math.min(1, J.secousse + 0.12 + 0.55*force);
  for(var k=0;k<Math.round(8+22*force);k++){ var an = ang+(Math.random()-0.5)*1.6, sp = 200+Math.random()*700*force+200;
    J.parts.push({k:"etincelle", x:h.x, y:h.y, vx:Math.cos(an)*sp, vy:Math.sin(an)*sp, vie:0.3+Math.random()*0.3, max:0.6, r:3, col:Math.random()<0.5 ? E.col : "#ffffff"}); }
  J.parts.push({k:"flash", x:h.x, y:h.y, vie:0.1, max:0.1, r:50+120*force, col:E.col2});
  mgAnneau(J, h.x, h.y, E.col, 50+120*force);
  if(h.nom || force>0.6) mgTexte(J, c.x, c.y-170, h.nom || (force>0.85 ? "ÉNORME !" : "BAM !"), force>0.85 ? "#ffd24a" : "#ffffff", 30+26*force);
  if(force>0.55){ boum(); J.ralenti = Math.max(J.ralenti, 0.25); } else { bip(140+Math.random()*60, 0.12, 0.08); bip(300, 0.06, 0.04); }
  if(force>0.75) J.camPunch = {x:c.x, y:c.y-60, t:0.5};
  diffuser();
}
function mgExplosion(J, x, y, el, rayon, deg, base, croiss, de){
  var E = ELEMENTS[el];
  J.parts.push({k:"flash", x:x, y:y, vie:0.14, max:0.14, r:rayon*1.6, col:E.col2});
  mgAnneau(J, x, y, E.col, rayon*1.5);
  for(var i=0;i<Math.round(rayon/3);i++){ var a = Math.random()*Math.PI*2, sp = 100+Math.random()*rayon*6;
    J.parts.push({k:el==="glace" ? "givre" : el==="foudre" ? "etincelle" : "feu", x:x, y:y, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp, vie:0.4+Math.random()*0.3, max:0.7, r:8+Math.random()*12, col:E.col}); }
  for(i=0;i<Math.round(rayon/6);i++){ var a2 = Math.random()*Math.PI*2; J.parts.push({k:"fumee", x:x, y:y, vx:Math.cos(a2)*120, vy:Math.sin(a2)*120-60, vie:0.9, max:0.9, r:20, r2:60}); }
  J.secousse = Math.min(1, J.secousse+rayon/300);
  if(deg>0) ["b","v"].forEach(function(s){ var c = J.m[s]; if(c.mort || s===de) return;
    var dx = c.x-x, dy = (c.y-60)-y, d = Math.hypot(dx,dy);
    if(d<rayon+30){ mgFrapper(J, c, {de:de, el:el, deg:deg, base:base, croiss:croiss, dx:dx/(d||1), dy:Math.min(-0.5, dy/(d||1)), x:c.x, y:c.y-60}); } });
  mgBruit(0.4, 0.08, 500, 0.7);
}
function mgEclair(J, d){
  var x = d.x;
  J.parts.push({k:"eclair", x:x, y:-500, x2:x, y2:d.y, vie:0.25, max:0.25});
  J.parts.push({k:"flash", x:x, y:d.y, vie:0.18, max:0.18, r:260, col:"#fff6b0"});
  mgAnneau(J, x, d.y, "#ffe14d", 160);
  J.secousse = Math.min(1, J.secousse+0.4);
  var c = J.m[d.cible]; if(c && !c.mort && Math.abs(c.x-x)<80) mgFrapper(J, c, {de:d.de, el:"foudre", deg:10, base:520, croiss:6.5, dx:(c.x>=x ? 1 : -1)*0.3, dy:-1, x:c.x, y:c.y-60, nom:"FOUDROYÉ !"});
  boum(); mgBruit(0.5, 0.1, 3000, 0.5);
}
function mgUlti(J, c){
  var E = ELEMENTS[c.el], o = J.m[autre(c.s)];
  c.en = 0; c.ultiT = 0.9; c.invu = Math.max(c.invu, 0.9);
  J.gel = 0.45; J.ralenti = 0.6; J.flashUlti = {col:E.col, t:0.8, nom:E.ultiNom, s:c.s};
  mgTexte(J, c.x, c.y-190, E.ultiNom.toUpperCase()+" !", E.col2, 46);
  bip(220,0.3,0.06); plus_tard(function(){ bip(440,0.3,0.06); }, 120); plus_tard(function(){ bip(880,0.4,0.06); }, 240);
  if(c.el==="feu"){
    for(var i=0;i<8;i++){ var cx = o.x + (Math.random()-0.5)*520; J.dangers.push({type:"meteore", x:cx-260, y:-420-Math.random()*200, vx:520, vy:1450, t:0.25+i*0.2, de:c.s}); }
  } else if(c.el==="glace"){
    if(!o.mort && o.invu<=0){ o.gel = 1.8; o.vx *= 0.2; o.vy = Math.min(o.vy, 0); o.charge0 = false; mgTexte(J, o.x, o.y-170, "GELÉ !", "#6fd8ff", 44);
      for(var k=0;k<30;k++){ var a = Math.random()*Math.PI*2; J.parts.push({k:"givre", x:o.x+Math.cos(a)*120, y:o.y-60+Math.sin(a)*120, vx:-Math.cos(a)*400, vy:-Math.sin(a)*400, vie:0.3, max:0.3, r:10, col:"#e8fbff"}); }
      o.pct = Math.min(999, o.pct+8); }
    for(var g=0;g<10;g++){ (function(g){ plus_tard(function(){ if(S.jeu!==J) return; var y = 150+Math.random()*450; J.sorts.push({de:c.s, el:"glace", x:c.face>0 ? -200 : 1800, y:y, vx:c.face*1500, vy:0, r:12, deg:3, base:200, croiss:3.5, vie:1.6, gros:false, trail:[]}); }, 250+g*90); })(g); }
  } else {
    for(var e=0;e<3;e++){ (function(e){ plus_tard(function(){ if(S.jeu!==J) return; var cb = J.m[autre(c.s)]; J.dangers.push({type:"eclair", x:cb.x + cb.vx*0.25, y:cb.sol ? cb.y : Math.min(640, cb.y), t:0.5, max:0.5, cible:cb.s, de:c.s}); }, 300+e*550); })(e); }
  }
  diffuser();
}
function mgKO(J, c){
  if(c.mort) return;
  c.mort = true; c.vies--; c.reapp = 1.4; c.charge0 = false; c.charge = 0;
  var E = ELEMENTS[c.el], o = J.m[autre(c.s)];
  /* grand rayon lumineux à l'endroit de la sortie */
  var bx = Math.max(MG.ZONE.x0+80, Math.min(MG.ZONE.x1-80, c.x)), by = Math.max(MG.ZONE.y0+80, Math.min(MG.ZONE.y1-80, c.y));
  var ang = Math.atan2(470-by, 800-bx);
  J.parts.push({k:"rayon", x:bx, y:by, a:ang, vie:0.9, max:0.9, col:E.col});
  for(var i=0;i<40;i++){ var a = ang+(Math.random()-0.5)*0.9, sp = 400+Math.random()*1400; J.parts.push({k:"etincelle", x:bx, y:by, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp, vie:0.6+Math.random()*0.5, max:1.1, r:4, col:Math.random()<0.5 ? E.col : "#ffffff"}); }
  J.secousse = 1; J.ralenti = 0.9; J.gel = 0.12;
  mgTexte(J, Math.max(150, Math.min(1450, bx)), Math.max(150, Math.min(760, by)), "K.O. !", "#ffd24a", 70);
  boum(); plus_tard(boum, 150);
  diffuser();
  if(c.vies<=0){
    J.phase = "fin"; J.titre = S.noms[o.s]+" GAGNE !"; J.titreT = 0; J.gagnant = o.s;
    plus_tard(function(){ bip(880,0.15,0.07); plus_tard(function(){ bip(1320,0.4,0.07); },150); }, 600);
    plus_tard(function(){ finManche(c.s, S.noms[o.s]+" a éjecté "+S.noms[c.s]+" de l'arène ("+o.vies+" vie"+(o.vies>1?"s":"")+" restante"+(o.vies>1?"s":"")+")"); }, 3600);
  }
}
function mgFinTemps(J){
  var b = J.m.b, v = J.m.v, g;
  if(b.vies!==v.vies) g = b.vies>v.vies ? "b" : "v";
  else if(Math.round(b.pct)!==Math.round(v.pct)) g = b.pct<v.pct ? "b" : "v";
  else { J.phase = "fin"; J.titre = "ÉGALITÉ : ON REJOUE"; J.titreT = 0; plus_tard(mages, 2400); return; }
  J.phase = "fin"; J.titre = "TEMPS ! "+S.noms[g]+" GAGNE"; J.titreT = 0; J.gagnant = g;
  plus_tard(function(){ finManche(autre(g), "Temps écoulé : "+S.noms[g]+" a plus de vies ou moins de dégâts"); }, 3000);
}
/* ---------- Effets ---------- */
function mgTexte(J, x, y, txt, col, taille){ J.textes.push({x:x, y:y, txt:txt, col:col, vie:1.1, max:1.1, taille:taille||34}); }
function mgAnneau(J, x, y, col, r){ J.parts.push({k:"anneau", x:x, y:y, vie:0.35, max:0.35, r:8, r2:r, col:col}); }
function mgPoussiere(J, x, y, n){ for(var i=0;i<n;i++) J.parts.push({k:"neige", x:x+(Math.random()-0.5)*40, y:y-4, vx:(Math.random()-0.5)*420, vy:-Math.random()*220, vie:0.5, max:0.5, r:3+Math.random()*4}); }
function mgEffets(J, dt, dtr){
  J.secousse = Math.max(0, J.secousse-dtr*1.9); J.titreT += dtr;
  if(J.flashUlti){ J.flashUlti.t -= dtr; if(J.flashUlti.t<=0) J.flashUlti = null; }
  J.parts = J.parts.filter(function(p){ p.vie -= dt; if(p.vie<=0) return false;
    if(p.vx!==undefined){ p.x += p.vx*dt; p.y += p.vy*dt; var fr = p.k==="etincelle" ? 2.6 : p.k==="neige" ? 2 : 2.2; p.vx *= Math.exp(-fr*dt); p.vy *= Math.exp(-fr*dt); if(p.k==="neige" || p.k==="givre") p.vy += 600*dt; }
    return true; });
  if(J.parts.length>900) J.parts.splice(0, J.parts.length-900);
  J.textes = J.textes.filter(function(t){ t.vie -= dtr; t.y -= 50*dtr; return t.vie>0; });
  ["b","v"].forEach(function(s){ var c = J.m[s];
    c.fant = c.fant.filter(function(f){ f.vie -= dtr; return f.vie>0; });
    /* traînée de fumée quand on vole loin */
    if(!c.mort && c.stun>0 && c.kb>900 && Math.random()<dt*50) J.parts.push({k:"fumee", x:c.x, y:c.y-60, vx:0, vy:0, vie:0.7, max:0.7, r:10, r2:34});
    if(c.charge0 && Math.random()<dt*40){ var a = Math.random()*Math.PI*2; J.parts.push({k:"aspire", x:c.x+c.face*40+Math.cos(a)*80, y:c.y-80+Math.sin(a)*80, vx:-Math.cos(a)*260, vy:-Math.sin(a)*260, vie:0.3, max:0.3, r:4, col:ELEMENTS[c.el].col}); }
  });
  if(J.camPunch){ J.camPunch.t -= dtr; if(J.camPunch.t<=0) J.camPunch = null; }
}
/* Caméra : cadre les deux mages, zoome quand ils sont proches */
function mgCamera(J, dt){
  var pts = [];
  ["b","v"].forEach(function(s){ var c = J.m[s]; if(!c.mort) pts.push([c.x, c.y-60]); });
  if(!pts.length) pts.push([800, 470]);
  var x0 = Math.min.apply(null, pts.map(function(p){ return p[0]; })), x1 = Math.max.apply(null, pts.map(function(p){ return p[0]; }));
  var y0 = Math.min.apply(null, pts.map(function(p){ return p[1]; })), y1 = Math.max.apply(null, pts.map(function(p){ return p[1]; }));
  var cx = (x0+x1)/2*0.7 + 800*0.3, cy = (y0+y1)/2*0.6 + 470*0.4;
  var lw = Math.max(1150, (x1-x0)+560, ((y1-y0)+360)*16/9), k = Math.max(0.78, Math.min(1.35, 1600/lw));
  if(J.camPunch){ k = Math.max(k, 1.25); cx = J.camPunch.x; cy = J.camPunch.y; }
  if(J.flashUlti){ var u = J.m[J.flashUlti.s]; k = 1.45; cx = u.x; cy = u.y-70; }
  var vitesse = Math.min(1, dt*(J.camPunch || J.flashUlti ? 6 : 3));
  J.cam.x += (cx-J.cam.x)*vitesse; J.cam.y += (cy-J.cam.y)*vitesse; J.cam.k += (k-J.cam.k)*vitesse;
}
var MG_BRUIT = null;
function mgBruit(duree, vol, freq, q){
  if(!audio || audio.state!=="running") return;
  try{
    if(!MG_BRUIT){ var len = Math.floor(audio.sampleRate), b = audio.createBuffer(1, len, audio.sampleRate), d = b.getChannelData(0); for(var i=0;i<len;i++) d[i] = Math.random()*2-1; MG_BRUIT = b; }
    var t = audio.currentTime, src = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain();
    src.buffer = MG_BRUIT; f.type = "bandpass"; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(Math.max(60, freq*0.3), t+duree); f.Q.value = q||1;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t+duree);
    src.connect(f); f.connect(g); g.connect(audio.destination); src.start(t); src.stop(t+duree+0.05);
  }catch(e){}
}

/* ---------- Décor ---------- */
var MGS = {};
function mgC(w,h){ var c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
function mgLueur(col){
  var k = "g"+col; if(MGS[k]) return MGS[k];
  var c = mgC(128,128), x = c.getContext("2d"), g = x.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,col); g.addColorStop(0.3,col); g.addColorStop(1,"rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0,0,128,128);
  MGS[k] = c; return c;
}
function mgFonds(w, h){
  /* ciel fixe */
  var ciel = mgC(w, h), x = ciel.getContext("2d"), g = x.createLinearGradient(0,0,0,h);
  g.addColorStop(0,"#070a1f"); g.addColorStop(0.6,"#1a1446"); g.addColorStop(1,"#3a1d4f"); x.fillStyle = g; x.fillRect(0,0,w,h);
  for(var i=0;i<3;i++){ var ag = x.createLinearGradient(0,h*0.05,0,h*0.5); ag.addColorStop(0,"rgba(80,255,180,0)"); ag.addColorStop(0.5, i===1 ? "rgba(190,90,255,0.12)" : "rgba(80,255,190,0.10)"); ag.addColorStop(1,"rgba(80,255,180,0)");
    x.fillStyle = ag; x.beginPath(); x.moveTo(0,h*(0.12+i*0.07)); for(var k=0;k<=12;k++) x.lineTo(w*k/12, h*(0.1+i*0.07)+Math.sin(k*0.8+i*2.3)*h*0.07); x.lineTo(w,h*0.55); x.lineTo(0,h*0.55); x.closePath(); x.fill(); }
  for(i=0;i<Math.round(w*h/2200);i++){ x.fillStyle = "rgba(255,255,255,"+(0.25+Math.random()*0.7).toFixed(2)+")"; x.fillRect(Math.random()*w, Math.random()*h*0.75, Math.random()<0.1?2:1, Math.random()<0.1?2:1); }
  x.fillStyle = "#f6f1d8"; x.beginPath(); x.arc(w*0.82, h*0.18, h*0.065, 0, Math.PI*2); x.fill();
  x.fillStyle = "rgba(246,241,216,0.07)"; x.beginPath(); x.arc(w*0.82, h*0.18, h*0.17, 0, Math.PI*2); x.fill();
  /* montagnes lointaines (parallaxe) */
  var mont = mgC(Math.round(w*1.6), Math.round(h*0.55)), m = mont.getContext("2d"), mw = mont.width, mh = mont.height;
  function chaine(base, amp, col, neige, seed){
    var pts = []; for(var px=0; px<=mw; px+=mw/22){ var t = px/mw*Math.PI*2; pts.push([px, base-(Math.sin(t*2+seed)*0.5+Math.sin(t*5+seed*2)*0.3+Math.sin(t*11+seed)*0.2+1)*amp]); }
    m.fillStyle = col; m.beginPath(); m.moveTo(0,mh); pts.forEach(function(p){ m.lineTo(p[0],p[1]); }); m.lineTo(mw,mh); m.closePath(); m.fill();
    if(neige){ m.save(); m.beginPath(); m.moveTo(0,mh); pts.forEach(function(p){ m.lineTo(p[0],p[1]); }); m.lineTo(mw,mh); m.closePath(); m.clip();
      var ng = m.createLinearGradient(0, base-amp*2, 0, base-amp*0.9); ng.addColorStop(0,"rgba(225,232,255,0.3)"); ng.addColorStop(1,"rgba(225,232,255,0)"); m.fillStyle = ng; m.fillRect(0, 0, mw, mh); m.restore(); }
  }
  chaine(mh*0.8, mh*0.24, "#2b2263", true, 1); chaine(mh*0.95, mh*0.17, "#1a1442", false, 3);
  m.fillStyle = "#0d0926"; for(var tx=0; tx<mw; tx+=mw/90){ var th = mh*(0.06+Math.random()*0.08); m.beginPath(); m.moveTo(tx, mh); m.lineTo(tx+mw/180, mh-th); m.lineTo(tx+mw/90, mh); m.closePath(); m.fill(); }
  return {ciel:ciel, mont:mont, ile:mgIle()};
}
/* L'île flottante et les plateformes, dessinées une fois en coordonnées du monde */
function mgIle(){
  if(MGS.ile) return MGS.ile;
  var Q = 1.4, c = mgC(Math.round(1600*Q), Math.round(900*Q)), x = c.getContext("2d"); x.scale(Q,Q);
  var M = MG_PLATS[0];
  /* rocher sous la grande plateforme */
  var g = x.createLinearGradient(0, M.y, 0, M.y+230); g.addColorStop(0,"#3a3450"); g.addColorStop(1,"#14111f");
  x.fillStyle = g; x.beginPath(); x.moveTo(M.x0-10, M.y+10);
  var pts = [[M.x0+60,M.y+90],[M.x0+150,M.y+120],[M.x0+240,M.y+170],[M.x0+360,M.y+190],[800,M.y+250],[M.x1-360,M.y+190],[M.x1-240,M.y+160],[M.x1-130,M.y+120],[M.x1-50,M.y+80],[M.x1+10,M.y+10]];
  pts.forEach(function(p){ x.lineTo(p[0], p[1]); }); x.closePath(); x.fill();
  x.strokeStyle = "rgba(0,0,0,0.35)"; x.lineWidth = 3;
  for(var i=0;i<14;i++){ var sx = M.x0+80+Math.random()*(M.x1-M.x0-160), sy = M.y+30+Math.random()*120; x.beginPath(); x.moveTo(sx,sy); x.lineTo(sx+(Math.random()-0.5)*80, sy+30+Math.random()*40); x.stroke(); }
  /* runes lumineuses */
  x.font = "700 26px serif"; x.textAlign = "center";
  ["ᚠ","ᚱ","ᛟ","ᚹ","ᛉ"].forEach(function(rn, i){ x.fillStyle = "rgba(140,220,255,0.55)"; x.fillText(rn, M.x0+200+i*140, M.y+90+(i%2)*40); });
  /* dessus : pierre + neige */
  x.fillStyle = "#4a4362"; x.fillRect(M.x0-10, M.y, M.x1-M.x0+20, 26);
  x.fillStyle = "#eef3ff"; x.beginPath(); x.moveTo(M.x0-14, M.y+4);
  for(var sx2=M.x0-14; sx2<=M.x1+14; sx2+=40) x.quadraticCurveTo(sx2+20, M.y-10, sx2+40, M.y+2);
  x.lineTo(M.x1+14, M.y+12); x.lineTo(M.x0-14, M.y+12); x.closePath(); x.fill();
  /* glaçons */
  x.fillStyle = "rgba(200,235,255,0.85)"; for(var ic=M.x0+10; ic<M.x1; ic+=26+Math.random()*30){ var il = 10+Math.random()*26; x.beginPath(); x.moveTo(ic, M.y+24); x.lineTo(ic+6, M.y+24); x.lineTo(ic+3, M.y+24+il); x.closePath(); x.fill(); }
  /* sapins et lanternes sur la grande plateforme */
  function sapin(px, h){ x.fillStyle = "#3b2414"; x.fillRect(px-5, M.y-14, 10, 14); for(var e=0;e<3;e++){ var yb = M.y-12-e*h*0.28, lw = h*0.36-e*h*0.08; x.fillStyle = "#12472f"; x.beginPath(); x.moveTo(px, yb-h*0.42); x.lineTo(px+lw, yb); x.lineTo(px-lw, yb); x.closePath(); x.fill(); x.fillStyle = "#eef4ff"; x.beginPath(); x.moveTo(px, yb-h*0.42); x.lineTo(px+lw*0.4, yb-h*0.24); x.lineTo(px-lw*0.4, yb-h*0.24); x.closePath(); x.fill(); } }
  sapin(M.x0+40, 110); sapin(M.x1-40, 130); sapin(M.x1-95, 80);
  /* plateformes fines : pierre flottante avec neige */
  MG_PLATS.slice(1).forEach(function(p){
    var pg = x.createLinearGradient(0, p.y, 0, p.y+40); pg.addColorStop(0,"#4a4362"); pg.addColorStop(1,"#1d1830");
    x.fillStyle = pg; x.beginPath(); x.moveTo(p.x0, p.y); x.lineTo(p.x1, p.y); x.lineTo(p.x1-20, p.y+22); x.lineTo((p.x0+p.x1)/2, p.y+50); x.lineTo(p.x0+20, p.y+22); x.closePath(); x.fill();
    x.fillStyle = "#eef3ff"; x.beginPath(); x.moveTo(p.x0-4, p.y+3); for(var s=p.x0; s<p.x1; s+=30) x.quadraticCurveTo(s+15, p.y-8, s+30, p.y+2); x.lineTo(p.x1+4, p.y+8); x.lineTo(p.x0-4, p.y+8); x.closePath(); x.fill();
    x.fillStyle = "rgba(140,220,255,0.5)"; x.fillRect((p.x0+p.x1)/2-2, p.y+16, 4, 18);
  });
  MGS.ile = c; return c;
}

/* ---------- Personnages ---------- */
var SPRITES_SORCIERE = {"repos": {"w": 323, "h": 433, "ax": 207, "sol": 420}, "attaque": {"w": 420, "h": 433, "ax": 202, "sol": 424}, "touchee": {"w": 323, "h": 445, "ax": 160, "sol": 430}, "ultime": {"w": 512, "h": 440, "ax": 269, "sol": 424}, "victoire": {"w": 504, "h": 461, "ax": 286, "sol": 451}};
(function(){ if(estManette) return; for(var k in SPRITES_SORCIERE){ var im = new Image(); im.src = "sorciere-"+k+".webp?v="+(typeof VERSION_SITE!=="undefined" ? VERSION_SITE : "1"); SPRITES_SORCIERE[k].img = im; } })();
/* ---------- Rendus 3D (Blender : blender/scene_mage.py, scene_ile.py, scene_ciel.py) ----------
   Mages : une image par pose, même cadre (560 px, pieds en MG_PIED), regard vers la droite.
   MG_POSES[pose].c = position du cristal du bâton dans l'image (pour sa lueur à la couleur de l'élément).
   Île : calée au pixel sur le monde (x 0..1600, y 0..1000). Ciel : fond fixe avec parallaxe. */
var MG_V = (document.currentScript && /[?&]v=([^&]+)/.exec(document.currentScript.src) || [0,"1"])[1];
var MG_POSES = {repos:{c:[365.5,197.4]}, attaque:{c:[515.4,218.1]}, touchee:{c:[37.1,258.2]}, saut:{c:[411.7,177.8]}, ultime:{c:[325.2,105.5]}, victoire:{c:[339.3,109.2]}};
var MG_PIED = [280, 511.7], MG_ECH = 0.4;
var MG_IMG = {};
function mgCharger(n){ var im = new Image(); if(!estManette) im.src = "img/"+n+".webp?v="+MG_V; MG_IMG[n] = im; }
["mg-ciel","mg-ile","mage-lui-portrait","mage-elle-portrait"].forEach(mgCharger);
["lui","elle"].forEach(function(p){ Object.keys(MG_POSES).forEach(function(k){ mgCharger("mage-"+p+"-"+k); }); });
function mgPret(n){ var im = MG_IMG[n]; return im && im.complete && im.naturalWidth>0 ? im : null; }
/* silhouette blanche d'une image (flash quand on est touché) */
function mgBlanc(n){
  var k = "blanc-"+n; if(MGS[k]) return MGS[k];
  var im = mgPret(n); if(!im) return null;
  var c = mgC(im.naturalWidth, im.naturalHeight), x = c.getContext("2d");
  x.drawImage(im, 0, 0); x.globalCompositeOperation = "source-in"; x.fillStyle = "#ffffff"; x.fillRect(0, 0, c.width, c.height);
  MGS[k] = c; return c;
}
function mgPose3D(J, c){
  return J.phase==="fin" && J.gagnant===c.s ? "victoire" : c.pose==="ultime" ? "ultime" : c.pose==="touchee" ? "touchee" :
    c.pose==="attaque" ? "attaque" : (c.pose==="saut" || c.pose==="dash") ? "saut" : "repos";
}
function mgMage3D(ctx, J, c, now, E){
  var perso = c.s==="b" ? "lui" : "elle", pose = mgPose3D(J, c), n = "mage-"+perso+"-"+pose, im = mgPret(n);
  if(!im){ pose = "repos"; n = "mage-"+perso+"-repos"; im = mgPret(n); if(!im) return false; }
  var t = now/1000, a0 = ctx.globalAlpha;
  /* vie : respiration au repos, petits rebonds en courant, penché en dash, étirement en l'air */
  var bob = c.pose==="repos" ? Math.sin(t*2.6+(c.s==="b" ? 0 : 1.3))*1.6 : c.pose==="course" ? -Math.abs(Math.sin(t*13))*5 : 0;
  var inc = c.pose==="course" ? 0.1 : c.pose==="dash" ? 0.32 : c.pose==="saut" ? -0.04 : 0;
  var sy = c.pose==="repos" ? 1+Math.sin(t*2.6+(c.s==="b" ? 0 : 1.3))*0.012 : c.pose==="saut" ? 1.04 : c.pose==="dash" ? 0.94 : 1, sx = 2-sy;
  ctx.save();
  ctx.translate(0, bob); ctx.rotate(inc*c.face); ctx.scale(c.face*MG_ECH*sx, MG_ECH*sy);
  ctx.drawImage(im, -MG_PIED[0], -MG_PIED[1]);
  if(c.flash>0){ var bl = mgBlanc(n); if(bl){ ctx.globalAlpha = a0*Math.min(1, c.flash*8); ctx.drawImage(bl, -MG_PIED[0], -MG_PIED[1]); } }
  /* le cristal du bâton brille à la couleur de l'élément, plus fort pendant la charge */
  var P = MG_POSES[pose].c, kx = P[0]-MG_PIED[0], ky = P[1]-MG_PIED[1], ch = c.charge0 ? Math.min(1, c.charge) : 0;
  ctx.globalCompositeOperation = "lighter";
  ctx.globalAlpha = a0*(0.7+0.3*Math.sin(t*7+(c.s==="b" ? 0 : 2)));
  var rr = 75+110*ch; ctx.drawImage(mgLueur(E.col), kx-rr, ky-rr, rr*2, rr*2);
  ctx.globalAlpha = a0*0.95; ctx.drawImage(mgLueur(E.col2), kx-22-20*ch, ky-22-20*ch, 44+40*ch, 44+40*ch);
  ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = a0;
  ctx.restore();
  return true;
}
function mgSorciere(ctx, J, c, now, E){
  var pose = J.phase==="fin" && J.gagnant===c.s ? "victoire" : c.pose==="ultime" ? "ultime" : c.pose==="touchee" ? "touchee" : c.pose==="attaque" ? "attaque" : "repos";
  var P = SPRITES_SORCIERE[pose];
  if(!P || !P.img || !P.img.complete || !P.img.naturalWidth){ P = SPRITES_SORCIERE.repos; if(!P.img || !P.img.complete || !P.img.naturalWidth) return false; }
  var sc = 150/420, t = now/1000;
  ctx.save();
  ctx.translate(0, c.pose==="repos" ? Math.sin(t*2.6)*1.5 : 0);
  var inc = c.pose==="course" ? 0.08 : c.pose==="saut" ? -0.05 : c.pose==="dash" ? 0.25 : 0;
  ctx.rotate(inc*c.face);
  ctx.scale(c.face*sc, sc);
  ctx.drawImage(P.img, -P.ax, -P.sol, P.w, P.h);
  ctx.restore();
  return true;
}
/* Mage dessiné : capuche, cape qui flotte, bâton au cristal de l'élément */
function mgMageDessine(ctx, J, c, now, E, col){
  var t = now/1000, f = c.face, pose = c.pose;
  var bob = pose==="repos" ? Math.sin(t*2.6)*2 : pose==="course" ? Math.abs(Math.sin(t*14))*-5 : 0;
  var pench = pose==="course" ? 0.12 : pose==="dash" ? 0.35 : pose==="touchee" ? -0.3 : pose==="saut" ? -0.05 : 0;
  ctx.save(); ctx.scale(f, 1); ctx.translate(0, bob); ctx.rotate(pench);
  /* cape */
  var vent = Math.sin(t*6)*6 + (pose==="course" ? 14 : 0) + (pose==="saut" ? -8 : 0) + (pose==="dash" ? 26 : 0);
  ctx.fillStyle = mgAssombrir(col, 0.45);
  ctx.beginPath(); ctx.moveTo(-6, -104); ctx.quadraticCurveTo(-34-vent, -60, -40-vent*1.3, -4); ctx.lineTo(-10, -8); ctx.closePath(); ctx.fill();
  /* jambes */
  var pas = pose==="course" ? Math.sin(t*14)*12 : 0;
  ctx.fillStyle = "#1a1626"; ctx.fillRect(-12+pas*0.6, -26, 10, 26); ctx.fillRect(2-pas*0.6, -26, 10, 26);
  ctx.fillStyle = "#0e0b16"; ctx.fillRect(-14+pas*0.6, -6, 14, 6); ctx.fillRect(0-pas*0.6, -6, 14, 6);
  /* robe */
  var rg = ctx.createLinearGradient(-20, -110, 20, 0); rg.addColorStop(0, mgEclaircir(col, 0.15)); rg.addColorStop(1, mgAssombrir(col, 0.4));
  ctx.fillStyle = rg; ctx.beginPath(); ctx.moveTo(-14, -100); ctx.lineTo(16, -100); ctx.lineTo(26, -20); ctx.quadraticCurveTo(4, -12, -24, -20); ctx.closePath(); ctx.fill();
  /* ceinture + étoile */
  ctx.fillStyle = "#e8c35a"; ctx.fillRect(-18, -58, 38, 6);
  ctx.fillStyle = E.col; ctx.beginPath(); ctx.arc(2, -55, 4, 0, Math.PI*2); ctx.fill();
  /* bras + bâton */
  var lance = pose==="attaque" || pose==="ultime";
  ctx.save(); ctx.translate(10, -84); ctx.rotate(lance ? -0.9 : 0.15);
  ctx.fillStyle = mgAssombrir(col, 0.2); ctx.fillRect(0, -5, 26, 11);
  ctx.fillStyle = "#f0c9a5"; ctx.beginPath(); ctx.arc(28, 0, 5, 0, Math.PI*2); ctx.fill();
  ctx.strokeStyle = "#6b4a2b"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(28, 40); ctx.lineTo(28, -56); ctx.stroke();
  ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.7+0.3*Math.sin(t*8); ctx.drawImage(mgLueur(E.col), 28-26, -66-26, 52, 52); ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
  ctx.fillStyle = E.col2; ctx.beginPath(); ctx.moveTo(28, -78); ctx.lineTo(35, -64); ctx.lineTo(28, -54); ctx.lineTo(21, -64); ctx.closePath(); ctx.fill();
  ctx.restore();
  /* tête : capuche, visage dans l'ombre, yeux qui brillent */
  ctx.fillStyle = mgAssombrir(col, 0.3); ctx.beginPath(); ctx.moveTo(-18, -100); ctx.quadraticCurveTo(-20, -140, 4, -146); ctx.quadraticCurveTo(24, -136, 20, -100); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#0b0812"; ctx.beginPath(); ctx.ellipse(6, -116, 11, 13, 0, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = E.col2; ctx.fillRect(6, -120, 4, 3); ctx.fillRect(12, -120, 3, 3);
  ctx.fillStyle = "#d9d9e3"; ctx.beginPath(); ctx.moveTo(-2, -106); ctx.quadraticCurveTo(8, -84, 16, -106); ctx.closePath(); ctx.fill();
  /* pompon de Noël au bout de la capuche */
  ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(-16, -136, 5, 0, Math.PI*2); ctx.fill();
  ctx.restore();
}
function mgRgb(col){ var m = /^#?([0-9a-f]{6})$/i.exec(String(col).trim()); if(!m) return [120,120,255]; var n = parseInt(m[1],16); return [n>>16&255, n>>8&255, n&255]; }
function mgEclaircir(col, k){ return "rgb("+mgRgb(col).map(function(v){ return Math.round(v+(255-v)*k); }).join(",")+")"; }
function mgAssombrir(col, k){ return "rgb("+mgRgb(col).map(function(v){ return Math.round(v*(1-k)); }).join(",")+")"; }
function mgDessinerMage(ctx, J, c, col, now){
  if(c.mort) return;
  var E = ELEMENTS[c.el];
  /* fantômes du dash */
  c.fant.forEach(function(f){ ctx.save(); ctx.translate(f.x, f.y); ctx.globalAlpha = f.vie*2; ctx.fillStyle = E.col; ctx.beginPath(); ctx.ellipse(0, -60, 26, 62, 0, 0, Math.PI*2); ctx.fill(); ctx.restore(); });
  ctx.globalAlpha = 1;
  /* ombre au sol */
  var solY = null; for(var i=0;i<MG_PLATS.length;i++){ var p = MG_PLATS[i]; if(c.x>p.x0 && c.x<p.x1 && p.y>=c.y-2 && (solY===null || p.y<solY)) solY = p.y; }
  if(solY!==null){ var dh = Math.max(0, 1-(solY-c.y)/400); ctx.fillStyle = "rgba(0,0,0,"+(0.45*dh).toFixed(2)+")"; ctx.beginPath(); ctx.ellipse(c.x, solY+2, 34*dh+6, 7*dh+2, 0, 0, Math.PI*2); ctx.fill(); }
  ctx.save();
  ctx.translate(c.x + (c.secoue>0 ? (Math.random()-0.5)*10 : 0), c.y);
  if(c.invu>0 && c.dash<=0 && Math.floor(now/80)%2) ctx.globalAlpha = 0.45;
  /* aura de l'élément */
  ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha *= 0.35 + (c.charge0 ? 0.4*Math.min(1,c.charge) : 0);
  ctx.drawImage(mgLueur(E.col), -80, -150, 160, 160); ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = (c.invu>0 && c.dash<=0 && Math.floor(now/80)%2) ? 0.45 : 1;
  var en3D = mgMage3D(ctx, J, c, now, E);
  if(!en3D && !(c.s==="v" && mgSorciere(ctx, J, c, now, E))) mgMageDessine(ctx, J, c, now, E, col);
  ctx.globalAlpha = 1;
  /* touché : flash blanc ; gelé : bloc de glace ; brûle : flammes */
  if(c.flash>0 && !en3D){ ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = Math.min(1, c.flash*8); ctx.drawImage(mgLueur("#ffffff"), -60, -140, 120, 140); ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1; }
  if(c.gel>0){ ctx.fillStyle = "rgba(170,225,255,0.45)"; ctx.strokeStyle = "rgba(235,250,255,0.9)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-40,-150); ctx.lineTo(36,-158); ctx.lineTo(44,4); ctx.lineTo(-44,6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.6)"; ctx.beginPath(); ctx.moveTo(-30,-130); ctx.lineTo(-10,-100); ctx.moveTo(20,-140); ctx.lineTo(30,-90); ctx.stroke(); }
  if(c.lent>0){ ctx.globalAlpha = 0.6; ctx.fillStyle = "#bfeaff"; for(var g=0;g<3;g++) ctx.fillRect(-30+g*26+Math.sin(now*0.01+g)*4, -10-g*40, 4, 4); ctx.globalAlpha = 1; }
  if(c.choc>0){ ctx.strokeStyle = "#ffe14d"; ctx.lineWidth = 2; mgArc(ctx, -30, -120, 30, -20, 10, 5); }
  /* anneau de charge */
  if(c.charge0){ var k = Math.min(1, c.charge); ctx.strokeStyle = k>=1 ? "#ffd24a" : E.col2; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(c.face*44, -78, 22, -Math.PI/2, -Math.PI/2+Math.PI*2*k); ctx.stroke();
    ctx.globalCompositeOperation = "lighter"; var rr = 10+30*k; ctx.drawImage(mgLueur(E.col), c.face*44-rr, -78-rr, rr*2, rr*2); ctx.globalCompositeOperation = "source-over"; }
  ctx.restore();
  /* flèche de visée */
  if(J.phase==="combat" && (c.charge0 || c.anim>0)){ var st = mgStick(c.s), d = mgVisee(c, st); ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 3; ctx.setLineDash([8,8]); ctx.beginPath(); ctx.moveTo(c.x+d.x*50, c.y-70+d.y*50); ctx.lineTo(c.x+d.x*150, c.y-70+d.y*150); ctx.stroke(); ctx.setLineDash([]); }
  /* repère au-dessus de la tête */
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(c.x-9, c.y-178); ctx.lineTo(c.x+9, c.y-178); ctx.lineTo(c.x, c.y-166); ctx.closePath(); ctx.fill();
}
function mgArc(ctx, x1, y1, x2, y2, amp, seg){ ctx.beginPath(); ctx.moveTo(x1, y1); for(var i=1;i<seg;i++){ var k = i/seg; ctx.lineTo(x1+(x2-x1)*k+(Math.random()-0.5)*amp, y1+(y2-y1)*k+(Math.random()-0.5)*amp); } ctx.lineTo(x2, y2); ctx.stroke(); }
function mgDessinerSort(ctx, p, now){
  var E = ELEMENTS[p.el], a = Math.atan2(p.vy, p.vx);
  ctx.globalCompositeOperation = "lighter";
  /* traînée */
  if(p.el==="foudre"){ ctx.strokeStyle = E.col; ctx.lineWidth = p.gros ? 4 : 3; for(var i=1;i<p.trail.length;i++){ ctx.globalAlpha = i/p.trail.length; mgArc(ctx, p.trail[i-1].x, p.trail[i-1].y, p.trail[i].x, p.trail[i].y, p.gros ? 18 : 8, 3); } }
  else p.trail.forEach(function(t, i){ var k = i/p.trail.length; ctx.globalAlpha = k*0.6; var rr = p.r*(0.5+k); ctx.drawImage(mgLueur(E.col), t.x-rr*1.5, t.y-rr*1.5, rr*3, rr*3); });
  ctx.globalAlpha = 1;
  ctx.drawImage(mgLueur(E.col), p.x-p.r*3, p.y-p.r*3, p.r*6, p.r*6);
  ctx.globalCompositeOperation = "source-over";
  ctx.save(); ctx.translate(p.x, p.y);
  if(p.el==="glace"){ ctx.rotate(a); ctx.fillStyle = E.col2; ctx.strokeStyle = "#7fd4ff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p.r*1.8, 0); ctx.lineTo(0, -p.r*0.7); ctx.lineTo(-p.r*1.2, 0); ctx.lineTo(0, p.r*0.7); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  else if(p.el==="feu"){ ctx.fillStyle = "#fff1c4"; ctx.beginPath(); ctx.arc(0, 0, p.r*0.7, 0, Math.PI*2); ctx.fill(); ctx.fillStyle = E.col2; ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.arc(-Math.cos(a)*p.r*0.4, -Math.sin(a)*p.r*0.4, p.r, 0, Math.PI*2); ctx.fill(); ctx.globalAlpha = 1; }
  else { ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(0, 0, p.r*0.6, 0, Math.PI*2); ctx.fill(); if(p.gros){ ctx.strokeStyle = E.col; ctx.lineWidth = 2; for(var b=0;b<4;b++){ var aa = Math.random()*Math.PI*2; mgArc(ctx, 0, 0, Math.cos(aa)*p.r*1.4, Math.sin(aa)*p.r*1.4, 8, 4); } } }
  ctx.restore();
}
function mgDessiner(ctx, W, H, F, J, C, now, r){
  ctx.setTransform(1,0,0,1,0,0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  var base = Math.min(W/MG.W, H/MG.H), sc = base*J.cam.k;
  var tr = J.secousse*J.secousse, sx = (Math.sin(now*0.071)+Math.sin(now*0.043))*14*tr*base, sy = (Math.sin(now*0.067+1)+Math.sin(now*0.039+2))*14*tr*base;
  var ciel3D = mgPret("mg-ciel"), ile3D = mgPret("mg-ile");
  if(ciel3D){
    /* ciel rendu en 3D : légère parallaxe et léger zoom avec la caméra */
    var kc = Math.max(W/2400, H/1350)*(1.08+(J.cam.k-1)*0.12), cw = 2400*kc, chh = 1350*kc;
    ctx.drawImage(ciel3D, (W-cw)/2 - (J.cam.x-800)*0.06*base + sx*0.3, (H-chh)/2 - (J.cam.y-470)*0.05*base + sy*0.3, cw, chh);
    /* voile sombre : le fond recule, l'île et les mages ressortent */
    var vo = ctx.createLinearGradient(0, 0, 0, H); vo.addColorStop(0, "rgba(6,5,22,0.18)"); vo.addColorStop(0.55, "rgba(6,5,22,0.32)"); vo.addColorStop(1, "rgba(6,5,22,0.5)");
    ctx.fillStyle = vo; ctx.fillRect(0, 0, W, H);
  } else {
    ctx.drawImage(F.ciel, 0, 0);
    /* montagnes : parallaxe */
    var px = -((J.cam.x-800)*0.25*base) - (F.mont.width-W)/2, py = H-F.mont.height + (470-J.cam.y)*0.15*base + H*0.05;
    ctx.drawImage(F.mont, px, py);
  }
  ctx.setTransform(sc, 0, 0, sc, W/2 - J.cam.x*sc + sx, H*0.48 - J.cam.y*sc + sy);
  if(ile3D) ctx.drawImage(ile3D, 0, 0, 1600, 1000); else ctx.drawImage(F.ile, 0, 0, 1600, 900);
  /* lanternes et étoiles des sapins qui scintillent sur l'île */
  ctx.globalCompositeOperation = "lighter";
  (ile3D ? [[715,484,90],[885,484,90],[375,486,40],[1220,464,44],[1155,510,34]] : [[400,600,80],[800,610,80],[1200,600,80]]).forEach(function(l, i){
    ctx.globalAlpha = 0.4+0.18*Math.sin(now*0.004+i*1.7)+0.06*Math.sin(now*0.019+i); ctx.drawImage(mgLueur("#ffb347"), l[0]-l[2]/2, l[1]-l[2]/2, l[2], l[2]); });
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  /* dangers : zones d'éclair annoncées */
  J.dangers.forEach(function(d){ if(d.type==="eclair"){ var k = 1-d.t/d.max; ctx.fillStyle = "rgba(255,225,77,"+(0.12+0.25*k*Math.abs(Math.sin(now*0.03))).toFixed(2)+")"; ctx.fillRect(d.x-70, -600, 140, d.y+600);
      ctx.strokeStyle = "#ffe14d"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(d.x, d.y, 70*(0.4+0.6*k), 12, 0, 0, Math.PI*2); ctx.stroke(); }
    else if(d.type==="meteore" && d.t<=0){ ctx.globalCompositeOperation = "lighter"; ctx.drawImage(mgLueur("#ff6a2b"), d.x-50, d.y-50, 100, 100); ctx.globalCompositeOperation = "source-over"; ctx.fillStyle = "#3a1a0a"; ctx.beginPath(); ctx.arc(d.x, d.y, 22, 0, Math.PI*2); ctx.fill(); ctx.fillStyle = "#ffb347"; ctx.beginPath(); ctx.arc(d.x-6, d.y-6, 8, 0, Math.PI*2); ctx.fill(); } });
  /* fumée et neige */
  J.parts.forEach(function(p){ var k = Math.max(0, p.vie/p.max);
    if(p.k==="fumee"){ var rr = p.r2+(p.r-p.r2)*k; ctx.globalAlpha = 0.35*k; ctx.fillStyle = "#4a4560"; ctx.beginPath(); ctx.arc(p.x, p.y, rr, 0, Math.PI*2); ctx.fill(); }
    else if(p.k==="neige" || p.k==="givre"){ ctx.globalAlpha = k; ctx.fillStyle = p.k==="givre" ? "#d8f3ff" : "#ffffff"; ctx.beginPath(); ctx.arc(p.x, p.y, p.k==="givre" ? p.r*0.4 : p.r, 0, Math.PI*2); ctx.fill(); } });
  ctx.globalAlpha = 1;
  /* mages */
  ["b","v"].forEach(function(s){ mgDessinerMage(ctx, J, J.m[s], C[s], now); });
  /* sorts */
  J.sorts.forEach(function(p){ mgDessinerSort(ctx, p, now); });
  /* lumières : feu, étincelles, éclairs, rayons de K.O. */
  ctx.globalCompositeOperation = "lighter";
  J.parts.forEach(function(p){ var k = Math.max(0, p.vie/p.max);
    if(p.k==="feu"){ var rr = p.r*(0.5+0.8*(1-k)); ctx.globalAlpha = k; ctx.drawImage(mgLueur(k>0.5 ? "#ffd166" : "#ff6a2b"), p.x-rr, p.y-rr, rr*2, rr*2); }
    else if(p.k==="etincelle"){ ctx.globalAlpha = k; ctx.strokeStyle = p.col; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x-p.vx*0.03, p.y-p.vy*0.03); ctx.stroke(); }
    else if(p.k==="aspire"){ ctx.globalAlpha = k; ctx.drawImage(mgLueur(p.col), p.x-8, p.y-8, 16, 16); }
    else if(p.k==="flash"){ ctx.globalAlpha = k; ctx.drawImage(mgLueur(p.col||"#ffffff"), p.x-p.r, p.y-p.r, p.r*2, p.r*2); }
    else if(p.k==="eclair"){ ctx.globalAlpha = k; ctx.strokeStyle = "#fff6b0"; ctx.lineWidth = 10*k+2; mgArc(ctx, p.x, p.y, p.x2, p.y2, 60, 12); ctx.strokeStyle = "#ffe14d"; ctx.lineWidth = 3; mgArc(ctx, p.x, p.y, p.x2, p.y2, 90, 14); }
    else if(p.k==="rayon"){ ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.globalAlpha = k; var lg = ctx.createLinearGradient(0,0,1400,0); lg.addColorStop(0, p.col); lg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(1400, -260*k); ctx.lineTo(1400, 260*k); ctx.closePath(); ctx.fill(); ctx.fillStyle = "#ffffff"; ctx.globalAlpha = k*0.8; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(1400, -60*k); ctx.lineTo(1400, 60*k); ctx.closePath(); ctx.fill(); ctx.restore(); }
  });
  ctx.globalCompositeOperation = "source-over";
  J.parts.forEach(function(p){ if(p.k!=="anneau") return; var k = Math.max(0, p.vie/p.max), rr = p.r2+(p.r-p.r2)*k; ctx.globalAlpha = k; ctx.strokeStyle = p.col; ctx.lineWidth = 5*k+1; ctx.beginPath(); ctx.arc(p.x, p.y, rr, 0, Math.PI*2); ctx.stroke(); });
  ctx.globalAlpha = 1;
  /* textes */
  J.textes.forEach(function(t){ var k = t.vie/t.max, pop = 1+Math.max(0, k-0.8)*3;
    ctx.globalAlpha = Math.min(1, k*2.5); ctx.font = "900 "+Math.round(t.taille*pop)+"px Sora, system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.lineWidth = Math.max(4, t.taille/7); ctx.strokeStyle = "rgba(10,5,25,0.85)"; ctx.strokeText(t.txt, t.x, t.y); ctx.fillStyle = t.col; ctx.fillText(t.txt, t.x, t.y); });
  ctx.globalAlpha = 1;
  /* flèches pour un mage hors champ */
  ctx.setTransform(1,0,0,1,0,0);
  ["b","v"].forEach(function(s){ var c = J.m[s]; if(c.mort) return;
    var ex = W/2 + (c.x-J.cam.x)*sc, ey = H*0.48 + (c.y-60-J.cam.y)*sc, m = 40*r;
    if(ex<m || ex>W-m || ey<m || ey>H-m){ var cx = Math.max(m, Math.min(W-m, ex)), cy = Math.max(m, Math.min(H-m, ey)), a = Math.atan2(ey-cy, ex-cx);
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(a); ctx.fillStyle = C[s]; ctx.beginPath(); ctx.moveTo(18*r, 0); ctx.lineTo(-10*r, -12*r); ctx.lineTo(-10*r, 12*r); ctx.closePath(); ctx.fill(); ctx.restore(); } });
  /* flash d'ultime */
  if(J.flashUlti){ ctx.globalAlpha = Math.min(0.35, J.flashUlti.t*0.5); ctx.fillStyle = J.flashUlti.col; ctx.fillRect(0,0,W,H); ctx.globalAlpha = 1; }
  if(J.ralenti>0){ var vg = ctx.createRadialGradient(W/2,H/2,H*0.3,W/2,H/2,H*0.9); vg.addColorStop(0,"rgba(0,0,0,0)"); vg.addColorStop(1,"rgba(0,0,0,"+(0.45*Math.min(1,J.ralenti)).toFixed(2)+")"); ctx.fillStyle = vg; ctx.fillRect(0,0,W,H); }
  mgInterface(ctx, W, H, J, C, now, r);
}
function mgCouleurPct(p){ var k = Math.min(1, p/150); return "hsl("+Math.round(55-55*k)+","+Math.round(10+90*Math.min(1,p/40))+"%,"+Math.round(96-40*k)+"%)"; }
/* Cartes des joueurs : verre sombre liseré à la couleur du joueur, portrait 3D en médaillon qui déborde,
   élément en pastille, vies en gemmes, gros pourcentage, jauge d'ultime en bas. */
function mgCartes(ctx, W, H, J, C, now, r, fs, bw, bh, y0){
  ["b","v"].forEach(function(s, i){
    var c = J.m[s], E = ELEMENTS[c.el], x0 = i ? W/2+fs*2.4 : W/2-fs*2.4-bw, R = bh*0.62;
    var mx = i ? x0+bw-R*0.9 : x0+R*0.9, my = y0+bh*0.42, sens = i ? -1 : 1;
    /* carte */
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.55)"; ctx.shadowBlur = fs*1.2; ctx.shadowOffsetY = fs*0.3;
    var g = ctx.createLinearGradient(0, y0, 0, y0+bh); g.addColorStop(0, "rgba(28,24,58,0.86)"); g.addColorStop(1, "rgba(8,6,20,0.9)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x0, y0, bw, bh, fs*0.7) : ctx.rect(x0, y0, bw, bh); ctx.fill();
    ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x0, y0, bw, bh, fs*0.7) : ctx.rect(x0, y0, bw, bh); ctx.clip();
    var hl = ctx.createLinearGradient(0, y0, 0, y0+bh*0.5); hl.addColorStop(0, "rgba(255,255,255,0.12)"); hl.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = hl; ctx.fillRect(x0, y0, bw, bh*0.5);
    ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.35; ctx.drawImage(mgLueur(C[s]), mx-R*2.2, my-R*2.2, R*4.4, R*4.4);
    ctx.restore();
    ctx.lineWidth = 1.6*r; ctx.strokeStyle = C[s]; ctx.globalAlpha = 0.9;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x0, y0, bw, bh, fs*0.7) : ctx.rect(x0, y0, bw, bh); ctx.stroke(); ctx.globalAlpha = 1;
    /* médaillon : portrait 3D dans un cercle, anneau à la couleur du joueur ; secoué quand il prend un coup */
    var tb = c.secoue>0 ? (Math.random()-0.5)*fs*0.25 : 0, my2 = my-bh*0.18+tb;
    ctx.save(); ctx.beginPath(); ctx.arc(mx, my2, R, 0, Math.PI*2); ctx.closePath();
    var fg = ctx.createRadialGradient(mx, my2-R*0.3, R*0.1, mx, my2, R); fg.addColorStop(0, "#3b3570"); fg.addColorStop(1, "#120e2a");
    ctx.fillStyle = fg; ctx.fill(); ctx.clip();
    var pi = mgPret(s==="b" ? "mage-lui-portrait" : "mage-elle-portrait");
    ctx.translate(mx, my2); if(i) ctx.scale(-1, 1);
    ctx.drawImage(pi, -R*1.28, -R*1.02, R*2.2, R*2.2);
    ctx.restore();
    if(c.flash>0){ ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = Math.min(0.8, c.flash*6); ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(mx, my2, R, 0, Math.PI*2); ctx.fill(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; }
    ctx.lineWidth = Math.max(3, fs*0.18); ctx.strokeStyle = C[s]; ctx.beginPath(); ctx.arc(mx, my2, R, 0, Math.PI*2); ctx.stroke();
    ctx.lineWidth = Math.max(1, fs*0.05); ctx.strokeStyle = "rgba(255,240,210,0.7)"; ctx.beginPath(); ctx.arc(mx, my2, R-fs*0.16, 0, Math.PI*2); ctx.stroke();
    /* pastille de l'élément */
    var ex = mx+sens*R*0.72, ey = my2+R*0.72, er = fs*0.62;
    ctx.globalCompositeOperation = "lighter"; ctx.drawImage(mgLueur(E.col), ex-er*2, ey-er*2, er*4, er*4); ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#120e2a"; ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI*2); ctx.fill(); ctx.lineWidth = 2*r; ctx.strokeStyle = E.col; ctx.stroke();
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = Math.round(er*1.15)+"px system-ui, 'Apple Color Emoji', 'Segoe UI Emoji'"; ctx.fillStyle = "#fff"; ctx.fillText(E.emoji, ex, ey+er*0.05);
    /* nom + vies en gemmes */
    var tx = i ? x0+bw-R*2.05 : x0+R*2.05;
    ctx.textAlign = i ? "right" : "left"; ctx.textBaseline = "middle";
    ctx.font = "800 "+Math.round(fs*0.8)+"px Sora, system-ui, sans-serif"; ctx.fillStyle = C[s]; ctx.fillText(S.noms[s]||"", tx, y0+bh*0.3);
    for(var k=0;k<MG.VIES;k++){
      var gx = tx+sens*(fs*0.32+k*fs*0.78), gy = y0+bh*0.62, gr = fs*0.27, plein = k<c.vies;
      ctx.save(); ctx.translate(gx, gy); ctx.rotate(Math.PI/4);
      if(plein){ ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.6; ctx.drawImage(mgLueur(C[s]), -gr*2.4, -gr*2.4, gr*4.8, gr*4.8); ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
        var gg = ctx.createLinearGradient(-gr, -gr, gr, gr); gg.addColorStop(0, "#ffffff"); gg.addColorStop(0.35, C[s]); gg.addColorStop(1, mgAssombrir(C[s], 0.5)); ctx.fillStyle = gg; }
      else ctx.fillStyle = "rgba(255,255,255,0.12)";
      ctx.fillRect(-gr*0.8, -gr*0.8, gr*1.6, gr*1.6);
      ctx.restore();
    }
    /* pourcentage */
    var p = Math.round(c.pctAff), tremble = c.secoue>0 ? (Math.random()-0.5)*fs*0.3 : 0, px = i ? x0+fs*0.6 : x0+bw-fs*0.6;
    ctx.textAlign = i ? "left" : "right"; ctx.font = "900 "+Math.round(fs*2.0)+"px Sora, system-ui, sans-serif"; ctx.lineWidth = Math.max(3, fs/5); ctx.strokeStyle = "rgba(0,0,0,0.8)";
    var txt = c.mort && c.vies<=0 ? "—" : p+"%";
    ctx.strokeText(txt, px+tremble, y0+bh*0.45+tremble); ctx.fillStyle = mgCouleurPct(c.pct); ctx.fillText(txt, px+tremble, y0+bh*0.45+tremble);
    /* jauge d'ultime */
    var uy = y0+bh-fs*0.55, ux = i ? x0+fs*0.6 : x0+R*1.9, uw = bw-R*1.9-fs*0.6;
    ctx.fillStyle = "rgba(255,255,255,0.1)"; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(ux, uy, uw, fs*0.24, fs*0.12) : ctx.rect(ux, uy, uw, fs*0.24); ctx.fill();
    var ug = ctx.createLinearGradient(ux, 0, ux+uw, 0); ug.addColorStop(0, E.col); ug.addColorStop(1, E.col2);
    ctx.fillStyle = ug; var lw = uw*Math.max(0, Math.min(1, c.en/100)), ux2 = i ? ux+uw-lw : ux;
    if(lw>1){ ctx.beginPath(); ctx.roundRect ? ctx.roundRect(ux2, uy, lw, fs*0.24, fs*0.12) : ctx.rect(ux2, uy, lw, fs*0.24); ctx.fill(); }
    if(c.en>=100){ ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.5+0.5*Math.sin(now*0.012); ctx.drawImage(mgLueur(E.col), ux-fs, uy-fs, uw+fs*2, fs*2.2); ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
      ctx.textAlign = i ? "left" : "right"; ctx.font = "800 "+Math.round(fs*0.5)+"px Sora, system-ui, sans-serif"; ctx.fillStyle = E.col2; ctx.fillText("ULTIME PRÊT", i ? ux : ux+uw, uy-fs*0.35); }
  });
}
function mgInterface(ctx, W, H, J, C, now, r){
  var fs = Math.max(12, Math.round(Math.min(H/30, W/52))), bw = Math.min(W*0.26, fs*12), bh = fs*3.6, y0 = H-bh-Math.round(H*0.05);
  if(mgPret("mage-lui-portrait") && mgPret("mage-elle-portrait")) mgCartes(ctx, W, H, J, C, now, r, fs, Math.min(W*0.3, fs*13.5), bh, y0);
  else ["b","v"].forEach(function(s, i){
    var c = J.m[s], E = ELEMENTS[c.el], x0 = i ? W/2+fs*2.4 : W/2-fs*2.4-bw;
    ctx.fillStyle = "rgba(8,5,20,0.72)"; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x0, y0, bw, bh, fs*0.6) : ctx.rect(x0, y0, bw, bh); ctx.fill();
    ctx.strokeStyle = C[s]; ctx.lineWidth = 2*r; ctx.stroke();
    /* élément + nom */
    ctx.textBaseline = "middle"; ctx.textAlign = "left";
    ctx.font = Math.round(fs*1.5)+"px system-ui, 'Apple Color Emoji', 'Segoe UI Emoji'"; ctx.fillText(E.emoji, x0+fs*0.5, y0+bh*0.36);
    ctx.font = "800 "+Math.round(fs*0.78)+"px Sora, system-ui, sans-serif"; ctx.fillStyle = C[s]; ctx.fillText(S.noms[s]||"", x0+fs*0.5, y0+bh*0.76);
    /* vies */
    for(var k=0;k<MG.VIES;k++){ ctx.globalAlpha = k<c.vies ? 1 : 0.2; ctx.fillStyle = C[s]; ctx.beginPath(); ctx.arc(x0+fs*2.7+k*fs*0.75, y0+bh*0.36, fs*0.24, 0, Math.PI*2); ctx.fill(); }
    ctx.globalAlpha = 1;
    /* pourcentage */
    var p = Math.round(c.pctAff), tremble = c.secoue>0 ? (Math.random()-0.5)*fs*0.3 : 0;
    ctx.textAlign = "right"; ctx.font = "900 "+Math.round(fs*2.1)+"px Sora, system-ui, sans-serif"; ctx.lineWidth = Math.max(3, fs/5); ctx.strokeStyle = "rgba(0,0,0,0.8)";
    var txt = c.mort && c.vies<=0 ? "—" : p+"%"; ctx.strokeText(txt, x0+bw-fs*0.5+tremble, y0+bh*0.45+tremble); ctx.fillStyle = mgCouleurPct(c.pct); ctx.fillText(txt, x0+bw-fs*0.5+tremble, y0+bh*0.45+tremble);
    /* jauge d'ultime */
    var uy = y0+bh-fs*0.42, uw = bw-fs;
    ctx.fillStyle = "rgba(255,255,255,0.1)"; ctx.fillRect(x0+fs*0.5, uy, uw, fs*0.2);
    ctx.fillStyle = c.en>=100 ? (Math.floor(now/200)%2 ? E.col2 : E.col) : E.col; ctx.fillRect(x0+fs*0.5, uy, uw*c.en/100, fs*0.2);
    if(c.en>=100){ ctx.textAlign = "right"; ctx.font = "800 "+Math.round(fs*0.55)+"px Sora, system-ui, sans-serif"; ctx.fillStyle = E.col2; ctx.fillText("ULTIME PRÊT", x0+bw-fs*0.5, uy-fs*0.35); }
  });
  /* chrono */
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = "800 "+Math.round(fs*1.1)+"px Sora, system-ui, sans-serif";
  var rs = Math.max(0, Math.ceil(J.reste)), mn = Math.floor(rs/60), sc2 = rs%60;
  ctx.fillStyle = rs<=15 && J.phase==="combat" ? (Math.floor(now/250)%2 ? "#ff5a6e" : "#ffffff") : "rgba(255,255,255,0.85)";
  ctx.fillText(mn+":"+(sc2<10?"0":"")+sc2, W/2, y0+bh*0.5);
  /* grand titre */
  if(J.titre && (J.phase!=="combat" || J.titreT<0.9)){
    var pop = Math.max(0, 1-J.titreT*5), taille = Math.round(H/(J.titre.length>14 ? 12 : 7)*(1+pop*0.4));
    ctx.globalAlpha = J.phase==="combat" ? Math.max(0, 1-J.titreT*1.1) : 1;
    ctx.font = "900 "+taille+"px Sora, system-ui, sans-serif"; ctx.lineWidth = Math.max(5, taille/10); ctx.strokeStyle = "rgba(10,5,25,0.85)";
    ctx.strokeText(J.titre, W/2, H*0.38); ctx.fillStyle = J.titre==="COMBAT !" ? "#ffd24a" : "#ffffff"; ctx.fillText(J.titre, W/2, H*0.38);
    ctx.globalAlpha = 1;
  }
  if(J.phase==="intro"){
    ctx.font = "700 "+Math.round(fs*0.95)+"px Sora, system-ui, sans-serif"; ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.fillText(ELEMENTS[J.m.b.el].emoji+" "+(S.noms.b||"")+" : "+ELEMENTS[J.m.b.el].nom+"   ·   "+ELEMENTS[J.m.v.el].emoji+" "+(S.noms.v||"")+" : "+ELEMENTS[J.m.v.el].nom, W/2, H*0.38+H*0.1);
  }
  ctx.textBaseline = "alphabetic";
}

/* ---------- Clavier TV ---------- */
document.addEventListener("keydown", function(e){
  if(estManette || S.ecran!=="mages") return;
  var k = String(e.key).toLowerCase(), t = MG_TOUCHES[k], a = MG_ACTIONS[k];
  if(t){ e.preventDefault(); e.stopImmediatePropagation(); JOYK[t[0]][t[1]] = true; }
  else if(a){ e.preventDefault(); e.stopImmediatePropagation(); if(!e.repeat) actionMage(a[0], a[1], true); }
}, true);
document.addEventListener("keyup", function(e){
  if(estManette) return;
  var k = String(e.key).toLowerCase(), t = MG_TOUCHES[k], a = MG_ACTIONS[k];
  if(t) JOYK[t[0]][t[1]] = false;
  if(a && a[1]==="sort" && S.ecran==="mages") actionMage(a[0], "sortFin");
}, true);

/* ---------- Téléphone ---------- */
function mgResume(){
  var J = S.jeu; if(!J || J.id!=="mages") return null;
  var ms = function(c){ return {el:c.el, pct:Math.round(c.pct), en:Math.round(c.en), vies:c.vies}; };
  return {m:{b:ms(J.m.b), v:ms(J.m.v)}, coups:J.coups, phase:J.phase};
}
var mgDernierCoup = 0;
function rendreMagesManette(z, noms){
  mMontrer("m-mages");
  if(!z) return;
  var moi = z.m && z.m[COTE]; if(!moi) return;
  var E = ELEMENTS[moi.el] || ELEMENTS.feu;
  $("mMgInfo").textContent = E.emoji+" "+E.nom+" · "+moi.pct+" % · "+"●".repeat(Math.max(0,moi.vies))+"○".repeat(Math.max(0, MG.VIES-moi.vies));
  $("mMgEn").style.width = Math.max(0, moi.en)+"%"; $("mMgEn").style.background = E.col;
  var u = $("mMgUlti"); u.disabled = moi.en<100; u.querySelector("b").textContent = moi.en>=100 ? E.ultiNom : "Ultime "+Math.floor(moi.en)+"%";
  u.style.borderColor = moi.en>=100 ? E.col : "";
  $("mMgSort").style.borderColor = E.col;
  var coups = z.coups ? z.coups[COTE]||0 : 0;
  if(coups>mgDernierCoup && navigator.vibrate) try{ navigator.vibrate(90); }catch(e){}
  mgDernierCoup = coups;
}
Array.prototype.forEach.call(document.querySelectorAll("#m-mages [data-a]"), function(b){
  var a = b.getAttribute("data-a");
  b.addEventListener("pointerdown", function(e){ e.preventDefault(); if(b.disabled) return; try{ b.setPointerCapture(e.pointerId); }catch(x){} envoyer("mage",{side:COTE, a:a}); b.classList.add("appui"); });
  ["pointerup","pointercancel"].forEach(function(ev){ b.addEventListener(ev, function(){ if(b.classList.contains("appui") && a==="sort") envoyer("mage",{side:COTE, a:"sortFin"}); b.classList.remove("appui"); }); });
});
(function(){
  var zone = $("mMgJoy"), bouton = $("mMgBouton"), actif = null;
  if(!zone) return;
  function maj(e){
    var r = zone.getBoundingClientRect(), cx = r.left+r.width/2, cy = r.top+r.height/2, R = r.width/2;
    var dx = (e.clientX-cx)/R, dy = (e.clientY-cy)/R, n = Math.hypot(dx, dy);
    if(n>1){ dx /= n; dy /= n; }
    if(n<0.12){ dx = 0; dy = 0; }
    bouton.style.transform = "translate("+(dx*R*0.6)+"px,"+(dy*R*0.6)+"px)";
    envoyerJoy(dx, dy, false);
  }
  zone.addEventListener("pointerdown", function(e){ e.preventDefault(); actif = e.pointerId; try{ zone.setPointerCapture(e.pointerId); }catch(x){} maj(e); });
  zone.addEventListener("pointermove", function(e){ if(actif===e.pointerId) maj(e); });
  ["pointerup","pointercancel"].forEach(function(t){ zone.addEventListener(t, function(e){ if(actif!==e.pointerId) return; actif = null; bouton.style.transform = ""; envoyerJoy(0, 0, true); }); });
})();
