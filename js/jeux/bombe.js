/* Le Jeu de Noël · Mini-jeu : La Bombe
   Une bombe de Noël passe d'un téléphone à l'autre. Pour la renvoyer, il faut réussir une mini-épreuve
   sur son téléphone (nombre, intrus, flèche, couleur, plus grand, ordre, compter). La mèche brûle, sa durée
   est cachée et la mèche affichée « ment » un peu. Elle explose dans les mains du perdant. */
"use strict";
var BM = {MIN:34, MAX:52, PENALITE:2.5, BLOQUE:0.7};
var BM_PAIRES = [["🎄","🌲"],["⭐","🌟"],["😺","😸"],["🐧","🐦"],["🔔","🛎️"],["🎅","🤶"],["🍷","🍸"],["🌕","🌝"],["❄️","💧"],["🍪","🥠"],["🦌","🐐"],["😀","😃"],["🎁","📦"],["🕯️","🧨"]];
var BM_COULEURS = [{n:"ROUGE", c:"#ff4d5e"},{n:"VERT", c:"#3ddc84"},{n:"BLEU", c:"#4d8dff"},{n:"JAUNE", c:"#ffd24a"}];
var BM_FLECHES = [{n:"⬆", d:"haut"},{n:"➡", d:"droite"},{n:"⬇", d:"bas"},{n:"⬅", d:"gauche"}];

function bmMelanger(a){ for(var i=a.length-1;i>0;i--){ var j = rnd(i+1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
/* Crée une épreuve ; la bonne réponse reste sur la télé */
function bmEpreuve(niv, avant){
  var types = ["nombre","intrus","fleche","couleur","grand","ordre","compte"].filter(function(t){ return t!==avant; });
  var t = types[rnd(types.length)], ep = {id:Math.random().toString(36).slice(2,8), type:t, cols:3};
  if(t==="nombre"){
    if(niv<2){ var n = 1+rnd(9); ep.titre = "Tape le chiffre"; ep.prompt = String(n); ep.options = [1,2,3,4,5,6,7,8,9].map(String); ep.bonne = n-1; }
    else { var a = 2+rnd(niv>=4 ? 12 : 8), b = 2+rnd(niv>=4 ? 12 : 8), mul = niv>=4 && Math.random()<0.5, r = mul ? a*b : a+b;
      ep.titre = "Calcule"; ep.prompt = a+(mul ? " × " : " + ")+b;
      var opts = [r, r+1, r-1, r+(mul ? a : 10)].filter(function(x, i, l){ return l.indexOf(x)===i; }); while(opts.length<4) opts.push(r+opts.length+2);
      opts = bmMelanger(opts); ep.options = opts.map(String); ep.bonne = opts.indexOf(r); ep.cols = 2; }
  } else if(t==="intrus"){
    var p = BM_PAIRES[rnd(Math.min(BM_PAIRES.length, 4+niv*3))], nb = niv<1 ? 9 : niv<3 ? 12 : 16, k = rnd(nb);
    ep.titre = "Trouve l'intrus"; ep.prompt = ""; ep.cols = nb===9 ? 3 : 4;
    ep.options = []; for(var i=0;i<nb;i++) ep.options.push(i===k ? p[1] : p[0]); ep.bonne = k; ep.emoji = true;
  } else if(t==="fleche"){
    var f = rnd(4), oppose = niv>=2 && Math.random()<0.5;
    ep.titre = oppose ? "Tape l'OPPOSÉ !" : "Même direction"; ep.prompt = BM_FLECHES[f].n; ep.alerte = oppose;
    ep.options = BM_FLECHES.map(function(x){ return x.n; }); ep.bonne = oppose ? (f+2)%4 : f; ep.croix = true;
  } else if(t==="couleur"){
    var mot = rnd(4), encre = (mot+1+rnd(3))%4;
    ep.titre = "Tape la couleur de l'ÉCRITURE"; ep.prompt = BM_COULEURS[mot].n; ep.promptCol = BM_COULEURS[encre].c;
    var ord = bmMelanger([0,1,2,3]); ep.options = ord.map(function(i){ return BM_COULEURS[i].n; }); ep.bonne = ord.indexOf(encre); ep.cols = 2;
  } else if(t==="grand"){
    var x, y;
    if(niv<2){ x = 1+rnd(9); do{ y = 1+rnd(9); }while(y===x); }
    else { var d1 = 1+rnd(9), d2 = rnd(10); while(d2===d1) d2 = rnd(10); x = d1*10+d2; y = d2===0 ? x+1 : d2*10+d1; if(niv>=4 && Math.random()<0.5){ x = 100+rnd(30); y = x+(Math.random()<0.5 ? 9 : -9); } }
    ep.titre = Math.random()<0.5 || niv<1 ? "Le plus GRAND" : "Le plus PETIT"; var gr = ep.titre.indexOf("GRAND")>=0;
    ep.prompt = ""; ep.options = [String(x), String(y)]; ep.bonne = (gr ? x>y : x<y) ? 0 : 1; ep.cols = 2; ep.alerte = !gr;
  } else if(t==="ordre"){
    var nbo = niv<1 ? 4 : niv<3 ? 5 : 6, cases = bmMelanger([0,1,2,3,4,5,6,7,8]).slice(0, nbo), grille = ["","","","","","","","",""];
    cases.forEach(function(c, i){ grille[c] = String(i+1); });
    ep.titre = "Tape dans l'ordre 1 → "+nbo; ep.prompt = ""; ep.options = grille; ep.local = true; ep.n = nbo; ep.bonne = -1;
  } else {
    var cible = ["🎁","⭐","🦌","🍪"][rnd(4)], autres = ["🎄","🔔","❄️","🕯️"], nbc = 3+rnd(niv<2 ? 4 : 6), tot = 12+(niv>=3 ? 4 : 0), g = [];
    for(var c2=0;c2<tot;c2++) g.push(c2<nbc ? cible : autres[rnd(autres.length)]);
    ep.titre = "Combien de "+cible+" ?"; ep.grille = bmMelanger(g); ep.prompt = "";
    var o = bmMelanger([nbc, nbc+1, nbc-1, nbc+2]); ep.options = o.map(String); ep.bonne = o.indexOf(nbc); ep.cols = 4;
  }
  return ep;
}
function bombe(){
  var J = S.jeu = {id:"bombe", phase:"decompte", porteur:null, total:BM.MIN+Math.random()*(BM.MAX-BM.MIN), brule:0, menteur:0.85+Math.random()*0.4,
    passes:0, ep:null, bloque:0, vol:null, parts:[], secousse:0, flash:0, t:0, tic:0, perdant:null, txt:"3", msg:""};
  montrer("bombe");
  var cv = $("cvBombe"), ctx = cv.getContext("2d"), g0 = gen, last = null, dernier = null;
  diffuser();
  function boucle(now){
    if(g0!==gen) return;
    var dt = last===null ? 0 : Math.min(0.05, (now-last)/1000); last = now;
    var r = Math.min(window.devicePixelRatio||1, 1.75), w = Math.max(320, Math.round(cv.clientWidth*r)), h = Math.max(200, Math.round(cv.clientHeight*r));
    if(cv.width!==w || cv.height!==h){ cv.width = w; cv.height = h; }
    J.t += dt;
    if(J.phase==="decompte"){
      var c = J.t<3 ? String(3-Math.floor(J.t)) : "";
      if(c!==dernier){ dernier = c; if(c) bip(660,0.1,0.05); }
      J.txt = c;
      if(J.t>=3){ J.phase = "jeu"; J.porteur = rnd(2) ? "b" : "v"; J.vol = {de:null, a:J.porteur, t:0}; J.ep = bmEpreuve(0, null); bmSonPasse(); diffuser(); }
    } else if(J.phase==="jeu"){
      var acc = 1 + Math.min(0.6, J.passes*0.025);           /* la mèche brûle un peu plus vite au fil des passes */
      J.brule += dt*acc;
      J.bloque = Math.max(0, J.bloque-dt);
      if(J.bloque<=0 && J.attenteEp){ J.attenteEp = false; J.ep = bmEpreuve(bmNiveau(J), J.ep ? J.ep.type : null); diffuser(); }
      /* tic-tac de plus en plus rapide */
      var reste = J.total-J.brule, periode = Math.max(0.09, Math.min(0.7, reste/14));
      J.tic -= dt; if(J.tic<=0){ J.tic = periode; bip(reste<6 ? 2200 : 1700, 0.03, reste<6 ? 0.05 : 0.03); }
      if(J.brule>=J.total) bmExploser(J);
    }
    if(J.vol){ J.vol.t += dt/0.5; if(J.vol.t>=1) J.vol = null; }
    bmEffets(J, dt);
    bmDessiner(ctx, w, h, J, now, r);
    requestAnimationFrame(boucle);
  }
  requestAnimationFrame(boucle);
}
function bmNiveau(J){ return Math.min(5, Math.floor(J.passes/2)); }
function bmRepondre(side, i, ok){
  var J = S.jeu; if(!J || J.id!=="bombe" || J.phase!=="jeu" || side!==J.porteur || J.bloque>0 || !J.ep || J.vol) return;
  var bon = J.ep.local ? !!ok : (i===J.ep.bonne);
  if(bon){
    J.passes++; var de = J.porteur; J.porteur = autre(de); J.vol = {de:de, a:J.porteur, t:0};
    J.ep = bmEpreuve(bmNiveau(J), J.ep.type);
    bmSonPasse(); diffuser();
  } else {
    J.bloque = BM.BLOQUE; J.attenteEp = true; J.brule += BM.PENALITE; J.rate = {s:side, t:0.8}; J.secousse = Math.min(1, J.secousse+0.3);
    bip(140,0.25,0.08); bip(110,0.25,0.06);
    diffuser();
  }
}
function bmSonPasse(){ try{ if(audio && audio.state==="running"){ var t = audio.currentTime, o = audio.createOscillator(), g = audio.createGain(); o.type = "triangle"; o.frequency.setValueAtTime(300, t); o.frequency.exponentialRampToValueAtTime(1200, t+0.25); g.gain.setValueAtTime(0.06, t); g.gain.exponentialRampToValueAtTime(0.0001, t+0.3); o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t+0.32); } }catch(e){} }
function bmExploser(J){
  J.phase = "boum"; J.perdant = J.porteur; J.flash = 1; J.secousse = 1; J.ep = null;
  boum(); plus_tard(boum, 120); plus_tard(boum, 260);
  var cx = J.posX||0.5, cy = 0.5;
  for(var i=0;i<90;i++){ var a = Math.random()*Math.PI*2, sp = 0.2+Math.random()*1.2;
    J.parts.push({k:Math.random()<0.6 ? "feu" : "debris", x:cx, y:cy, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp, vie:0.6+Math.random()*0.9, max:1.5, r:0.01+Math.random()*0.03, rot:Math.random()*6, vr:(Math.random()-0.5)*20, col:["#c41e3a","#ffd24a","#1f7a4a","#ffffff"][rnd(4)]}); }
  for(i=0;i<30;i++){ var a2 = Math.random()*Math.PI*2; J.parts.push({k:"fumee", x:cx, y:cy, vx:Math.cos(a2)*0.25, vy:Math.sin(a2)*0.25-0.05, vie:2, max:2, r:0.05, r2:0.16}); }
  J.anneaux = [0, 0.15, 0.3];
  diffuser();
  var p = J.perdant;
  plus_tard(function(){ finManche(p, "La bombe a explosé dans les mains de "+S.noms[p]+" après "+J.passes+" passe"+(J.passes>1?"s":"")); }, 3000);
}
function bmEffets(J, dt){
  J.secousse = Math.max(0, J.secousse-dt*1.6); J.flash = Math.max(0, J.flash-dt*1.5);
  if(J.rate){ J.rate.t -= dt; if(J.rate.t<=0) J.rate = null; }
  J.parts = J.parts.filter(function(p){ p.vie -= dt; if(p.vie<=0) return false; p.x += p.vx*dt; p.y += p.vy*dt; var fr = p.k==="etincelle" ? 3 : 1.4; p.vx *= Math.exp(-fr*dt); p.vy *= Math.exp(-fr*dt); if(p.k==="debris") p.vy += 0.6*dt; if(p.vr) p.rot += p.vr*dt; return true; });
  if(J.anneaux) J.anneaux = J.anneaux.map(function(a){ return a+dt; });
}
/* ---------- Dessin ---------- */
var BMS = {};
function bmLueur(col){
  var k = col; if(BMS[k]) return BMS[k];
  var c = document.createElement("canvas"); c.width = c.height = 128; var x = c.getContext("2d"), g = x.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,col); g.addColorStop(0.3,col); g.addColorStop(1,"rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0,0,128,128);
  return (BMS[k] = c);
}
function bmDessiner(ctx, W, H, J, now, r){
  var C = {b:couleur("--bleu")||"#2fa8ff", v:couleur("--violet")||"#b84dff"};
  ctx.setTransform(1,0,0,1,0,0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  var g = ctx.createRadialGradient(W/2, H*0.55, H*0.1, W/2, H*0.55, W*0.7); g.addColorStop(0,"#1c1430"); g.addColorStop(1,"#06050c");
  ctx.fillStyle = g; ctx.fillRect(0,0,W,H);
  var tr = J.secousse*J.secousse, sx = (Math.random()-0.5)*tr*H*0.04, sy = (Math.random()-0.5)*tr*H*0.04;
  ctx.translate(sx, sy);
  /* guirlande lumineuse en haut */
  var cols = ["#ff4d5e","#ffd24a","#3ddc84","#4d8dff","#ff7af2"];
  ctx.strokeStyle = "#1b3a24"; ctx.lineWidth = Math.max(2, H*0.004); ctx.beginPath();
  for(var gx=0; gx<=W; gx+=W/60){ var gy = H*0.11 + Math.sin(gx/W*Math.PI*4)*H*0.025; if(gx===0) ctx.moveTo(gx, gy); else ctx.lineTo(gx, gy); } ctx.stroke();
  for(var k=0;k<22;k++){ var lx = (k+0.5)*W/22, ly = H*0.11 + Math.sin(lx/W*Math.PI*4)*H*0.025 + H*0.018, on = (Math.floor(now/400)+k)%3!==0;
    ctx.fillStyle = cols[k%cols.length]; ctx.globalAlpha = on ? 1 : 0.35; ctx.beginPath(); ctx.ellipse(lx, ly, H*0.008, H*0.014, 0, 0, Math.PI*2); ctx.fill();
    if(on){ ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.5; ctx.drawImage(bmLueur(cols[k%cols.length]), lx-H*0.04, ly-H*0.04, H*0.08, H*0.08); ctx.globalCompositeOperation = "source-over"; } }
  ctx.globalAlpha = 1;
  /* les deux joueurs */
  ["b","v"].forEach(function(s, i){
    var x0 = i ? W*0.78 : W*0.22, porte = J.porteur===s && J.phase!=="decompte", col = C[s], pul = porte ? 0.5+0.5*Math.sin(now*0.012) : 0;
    var sg = ctx.createRadialGradient(x0, H*0.86, 0, x0, H*0.86, H*0.32); sg.addColorStop(0, porte ? col : "rgba(255,255,255,0.08)"); sg.addColorStop(1,"rgba(0,0,0,0)");
    ctx.globalAlpha = porte ? 0.35+0.25*pul : 0.6; ctx.fillStyle = sg; ctx.beginPath(); ctx.ellipse(x0, H*0.86, H*0.32, H*0.08, 0, 0, Math.PI*2); ctx.fill(); ctx.globalAlpha = 1;
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = "900 "+Math.round(H*0.055)+"px Sora, system-ui, sans-serif"; ctx.fillStyle = col;
    ctx.fillText(S.noms[s]||"", x0, H*0.86);
    if(J.rate && J.rate.s===s){ ctx.font = "900 "+Math.round(H*0.05)+"px Sora, system-ui, sans-serif"; ctx.fillStyle = "#ff4d5e"; ctx.fillText("RATÉ ! −"+String(BM.PENALITE).replace(".",",")+" s", x0, H*0.76); }
    if(porte && J.ep && J.phase==="jeu" && !J.vol){ ctx.font = "600 "+Math.round(H*0.03)+"px Sora, system-ui, sans-serif"; ctx.fillStyle = "rgba(255,255,255,0.8)"; ctx.fillText(J.bloque>0 ? "…" : J.ep.titre, x0, H*0.93); }
  });
  /* position de la bombe : chez le porteur, en vol entre les deux */
  var bx = 0.5, by = 0.5, rot = 0;
  if(J.porteur){
    var cible = J.porteur==="b" ? 0.25 : 0.75;
    if(J.vol && J.vol.de){ var u = J.vol.t, dep = J.vol.de==="b" ? 0.25 : 0.75; bx = dep+(cible-dep)*u; by = 0.52-Math.sin(u*Math.PI)*0.3; rot = (J.vol.de==="b" ? 1 : -1)*u*Math.PI*2; }
    else if(J.vol){ var u2 = J.vol.t; bx = 0.5+(cible-0.5)*u2; by = 0.52-Math.sin(u2*Math.PI)*0.2; }
    else { bx = cible; by = 0.52+Math.sin(now*0.004)*0.01; }
  }
  J.posX = bx;
  if(J.phase!=="boum") bmBombe(ctx, W, H, J, bx*W, by*H, rot, now);
  /* explosion */
  if(J.phase==="boum"){
    ctx.globalCompositeOperation = "lighter";
    (J.anneaux||[]).forEach(function(a){ if(a<0 || a>1.2) return; ctx.globalAlpha = Math.max(0, 1-a/1.2); ctx.strokeStyle = "#ffd24a"; ctx.lineWidth = H*0.02*(1-a/1.2)+2; ctx.beginPath(); ctx.arc(J.posX*W, H*0.5, a*H*0.9, 0, Math.PI*2); ctx.stroke(); });
    ctx.globalCompositeOperation = "source-over";
  }
  J.parts.forEach(function(p){ var kk = Math.max(0, p.vie/p.max);
    if(p.k==="fumee"){ var rr = (p.r2+(p.r-p.r2)*kk)*H; ctx.globalAlpha = 0.45*kk; ctx.fillStyle = "#3a3448"; ctx.beginPath(); ctx.arc(p.x*W, p.y*H, rr, 0, Math.PI*2); ctx.fill(); }
    else if(p.k==="debris"){ ctx.save(); ctx.translate(p.x*W, p.y*H); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, kk*2); ctx.fillStyle = p.col; ctx.fillRect(-p.r*H, -p.r*H*0.4, p.r*H*2, p.r*H*0.8); ctx.restore(); } });
  ctx.globalCompositeOperation = "lighter";
  J.parts.forEach(function(p){ var kk = Math.max(0, p.vie/p.max);
    if(p.k==="feu"){ var rr = p.r*H*(1+1.5*(1-kk)); ctx.globalAlpha = kk; ctx.drawImage(bmLueur(kk>0.5 ? "#ffd166" : "#ff6a2b"), p.x*W-rr, p.y*H-rr, rr*2, rr*2); }
    else if(p.k==="etincelle"){ ctx.globalAlpha = kk; ctx.drawImage(bmLueur("#ffe08a"), p.x*W-H*0.012, p.y*H-H*0.012, H*0.024, H*0.024); } });
  ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
  ctx.setTransform(1,0,0,1,0,0);
  if(J.flash>0){ ctx.globalAlpha = J.flash; ctx.fillStyle = "#fff6e0"; ctx.fillRect(0,0,W,H); ctx.globalAlpha = 1; }
  /* textes */
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  if(J.phase==="decompte"){ ctx.font = "900 "+Math.round(H*0.22)+"px Sora, system-ui, sans-serif"; ctx.fillStyle = "#ffffff"; ctx.fillText(J.txt, W/2, H*0.5);
    ctx.font = "700 "+Math.round(H*0.035)+"px Sora, system-ui, sans-serif"; ctx.fillStyle = "rgba(255,255,255,0.75)"; ctx.fillText("Réussis l'épreuve sur ton téléphone pour renvoyer la bombe !", W/2, H*0.72); }
  else if(J.phase==="jeu"){ ctx.font = "700 "+Math.round(H*0.03)+"px Sora, system-ui, sans-serif"; ctx.fillStyle = "rgba(255,255,255,0.6)"; ctx.fillText("Passes : "+J.passes+"   ·   niveau "+(bmNiveau(J)+1), W/2, H*0.2); }
  else if(J.phase==="boum" && J.flash<0.6){
    ctx.font = "900 "+Math.round(H*0.2)+"px Sora, system-ui, sans-serif"; ctx.lineWidth = H*0.015; ctx.strokeStyle = "rgba(0,0,0,0.85)"; ctx.strokeText("BOUM !", W/2, H*0.42); ctx.fillStyle = "#ffd24a"; ctx.fillText("BOUM !", W/2, H*0.42);
    ctx.font = "800 "+Math.round(H*0.05)+"px Sora, system-ui, sans-serif"; ctx.fillStyle = C[J.perdant]; ctx.fillText((S.noms[J.perdant]||"")+" a explosé", W/2, H*0.6);
  }
}
var BM_IMG = new Image(); if(!estManette) BM_IMG.src = "img/bombe.webp?v="+((document.currentScript && /[?&]v=([^&]+)/.exec(document.currentScript.src) || [0,"1"])[1]);
function bmBombe(ctx, W, H, J, x, y, rot, now){
  var R = H*0.12, reste = J.phase==="jeu" ? Math.max(0, J.total-J.brule) : J.total, urgent = J.phase==="jeu" && reste<8;
  if(urgent){ x += (Math.random()-0.5)*R*0.08*(1-reste/8+0.3); y += (Math.random()-0.5)*R*0.08*(1-reste/8+0.3); }
  var fr = J.phase==="jeu" ? Math.max(0.04, Math.min(1, (reste/J.total)/J.menteur)) : 1;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  /* ombre */
  ctx.fillStyle = "rgba(0,0,0,0.4)"; ctx.beginPath(); ctx.ellipse(R*0.15, R*1.25, R*0.9, R*0.18, 0, 0, Math.PI*2); ctx.fill();
  /* mèche : courbe dont la longueur visible baisse */
  var L = R*1.6*fr, pts = [];
  for(var i=0;i<=20;i++){ var t = i/20; pts.push([R*0.25 + Math.sin(t*3.2)*R*0.35*t + t*R*0.5, -R*0.95 - t*R*1.1]); }
  var nVis = Math.max(1, Math.round(20*fr));
  ctx.strokeStyle = "#c9a46a"; ctx.lineWidth = R*0.07; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for(i=1;i<=nVis;i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke();
  ctx.strokeStyle = "rgba(0,0,0,0.25)"; ctx.lineWidth = R*0.02; ctx.setLineDash([R*0.06, R*0.06]); ctx.stroke(); ctx.setLineDash([]);
  var bout = pts[nVis];
  /* corps de la bombe : rendu Blender si chargé, sinon dessin à la main */
  var im = BM_IMG.complete && BM_IMG.naturalWidth>0 ? BM_IMG : null;
  if(im){
    ctx.drawImage(im, -R*1.3, -R*1.3, R*2.6, R*2.6);
    if(urgent){ ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.25+0.25*Math.sin(now*0.03); ctx.drawImage(bmLueur("#ff2030"), -R*1.4, -R*1.4, R*2.8, R*2.8); ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1; }
  } else {
  var g = ctx.createRadialGradient(-R*0.35, -R*0.35, R*0.1, 0, 0, R*1.05); g.addColorStop(0, urgent ? "#5a2025" : "#3a3a48"); g.addColorStop(1, "#08080c");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI*2); ctx.fill();
  if(urgent){ ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.25+0.25*Math.sin(now*0.03); ctx.drawImage(bmLueur("#ff2030"), -R*1.4, -R*1.4, R*2.8, R*2.8); ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1; }
  /* ruban rouge façon paquet cadeau */
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI*2); ctx.clip();
  ctx.fillStyle = "#c41e3a"; ctx.fillRect(-R*0.16, -R, R*0.32, R*2); ctx.fillRect(-R, -R*0.16, R*2, R*0.32);
  ctx.fillStyle = "rgba(255,255,255,0.18)"; ctx.fillRect(-R*0.16, -R, R*0.06, R*2);
  ctx.restore();
  /* reflet */
  ctx.fillStyle = "rgba(255,255,255,0.22)"; ctx.beginPath(); ctx.ellipse(-R*0.42, -R*0.45, R*0.22, R*0.13, -0.7, 0, Math.PI*2); ctx.fill();
  /* bouchon métal + nœud */
  ctx.fillStyle = "#8a8f9c"; ctx.fillRect(R*0.05, -R*1.08, R*0.42, R*0.24); ctx.fillStyle = "#b9bdc8"; ctx.fillRect(R*0.05, -R*1.08, R*0.42, R*0.06);
  ctx.fillStyle = "#e0263f"; ctx.beginPath(); ctx.ellipse(-R*0.32, -R*0.92, R*0.28, R*0.14, -0.5, 0, Math.PI*2); ctx.fill(); ctx.beginPath(); ctx.ellipse(-R*0.02, -R*1.0, R*0.26, R*0.13, 0.6, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = "#9c1028"; ctx.beginPath(); ctx.arc(-R*0.17, -R*0.94, R*0.09, 0, Math.PI*2); ctx.fill();
  }
  /* étincelle au bout de la mèche */
  if(J.phase==="jeu" || J.phase==="decompte"){
    ctx.globalCompositeOperation = "lighter"; var s = R*(0.5+0.2*Math.random());
    ctx.drawImage(bmLueur("#ffb347"), bout[0]-s, bout[1]-s, s*2, s*2); ctx.drawImage(bmLueur("#fff3c4"), bout[0]-s*0.4, bout[1]-s*0.4, s*0.8, s*0.8);
    ctx.globalCompositeOperation = "source-over";
    if(Math.random()<0.7){ var wx = x + (bout[0]*Math.cos(rot)-bout[1]*Math.sin(rot)), wy = y + (bout[0]*Math.sin(rot)+bout[1]*Math.cos(rot)), a = Math.random()*Math.PI*2;
      J.parts.push({k:"etincelle", x:wx/W, y:wy/H, vx:Math.cos(a)*0.25, vy:Math.sin(a)*0.25-0.1, vie:0.35, max:0.35}); }
  }
  ctx.restore();
}
function bmResume(){
  var J = S.jeu; if(!J || J.id!=="bombe") return null;
  var ep = J.ep && J.bloque<=0 && !J.attenteEp ? {id:J.ep.id, type:J.ep.type, titre:J.ep.titre, prompt:J.ep.prompt, promptCol:J.ep.promptCol||null, options:J.ep.options, cols:J.ep.cols, local:!!J.ep.local, n:J.ep.n||0, croix:!!J.ep.croix, emoji:!!J.ep.emoji, alerte:!!J.ep.alerte, grille:J.ep.grille||null} : null;
  return {phase:J.phase, porteur:J.porteur, ep:ep, bloque:J.bloque>0, perdant:J.perdant, passes:J.passes};
}
/* ---------- Téléphone ---------- */
var bmTel = {id:null, suite:0};
function rendreBombeManette(z){
  mMontrer("m-bombe");
  if(!z) return;
  var moi = z.porteur===COTE, box = $("mBmEpreuve"), sec = $("m-bombe");
  sec.classList.toggle("chaud", moi && z.phase==="jeu");
  if(z.phase==="decompte"){ $("mBmTitre").textContent = "Prépare-toi…"; $("mBmSous").textContent = "La bombe va tomber chez l'un de vous deux."; box.innerHTML = ""; bmTel.id = null; return; }
  if(z.phase==="boum"){ sec.classList.remove("chaud"); $("mBmTitre").textContent = z.perdant===COTE ? "💥 BOUM !" : "Ouf, tu as survécu !"; $("mBmSous").textContent = z.perdant===COTE ? "Elle a explosé dans tes mains." : ""; box.innerHTML = ""; bmTel.id = null;
    if(z.perdant===COTE && navigator.vibrate) try{ navigator.vibrate([300,80,500]); }catch(e){} return; }
  if(!moi){ $("mBmTitre").textContent = "La bombe est chez l'autre"; $("mBmSous").textContent = "Prépare-toi, elle peut revenir à tout moment…"; box.innerHTML = ""; bmTel.id = null; return; }
  $("mBmTitre").textContent = "🧨 LA BOMBE EST À TOI !";
  if(z.bloque || !z.ep){ $("mBmSous").textContent = "Raté ! Nouvelle épreuve…"; box.innerHTML = ""; bmTel.id = null; if(navigator.vibrate) try{ navigator.vibrate(200); }catch(e){} return; }
  var ep = z.ep; $("mBmSous").textContent = ep.titre; $("mBmSous").classList.toggle("alerte", ep.alerte);
  if(bmTel.id===ep.id) return;
  bmTel.id = ep.id; bmTel.suite = 0; box.innerHTML = "";
  if(navigator.vibrate) try{ navigator.vibrate([60,40,60]); }catch(e){}
  if(ep.prompt){ var pr = el("p","bm-prompt"+(ep.type==="fleche" ? " fleche" : ""), ep.prompt); if(ep.promptCol) pr.style.color = ep.promptCol; box.appendChild(pr); }
  if(ep.grille){ var gr = el("div","bm-compte"); ep.grille.forEach(function(e){ gr.appendChild(el("span","", e)); }); box.appendChild(gr); }
  var g = el("div","bm-grille"+(ep.croix ? " croix" : "")+(ep.emoji ? " emoji" : "")); g.style.gridTemplateColumns = ep.croix ? "" : "repeat("+ep.cols+",minmax(0,1fr))";
  ep.options.forEach(function(o, i){
    var b = el("button","bm-opt", o); if(ep.local && !o){ b.className = "bm-opt vide"; b.disabled = true; }
    if(ep.croix) b.classList.add("d"+i);
    b.addEventListener("pointerdown", function(ev){
      ev.preventDefault(); if(b.disabled) return;
      if(ep.local){
        if(o===String(bmTel.suite+1)){ bmTel.suite++; b.classList.add("fait"); b.disabled = true; if(bmTel.suite>=ep.n) envoyer("bombe", {side:COTE, ok:true}); }
        else envoyer("bombe", {side:COTE, ok:false});
      } else envoyer("bombe", {side:COTE, i:i});
    });
    g.appendChild(b);
  });
  box.appendChild(g);
}
