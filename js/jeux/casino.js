/* Le Jeu de Noël · Mini-jeu : Rouge ou Noir (roulette de casino)
   Chacun mise en secret sur Rouge, Noir ou Vert (le zéro). La bille tombe.
   Seul à avoir raison : +1 point. Vert gagnant : +2 points. Premier à 2 points gagne. */
"use strict";
var CS = {POINTS:2, MISE:12000, TOURNE:6200};
var CS_ORDRE = [0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
var CS_ROUGES = [1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];
var CS_NOMS = {rouge:"Rouge", noir:"Noir", vert:"Vert"};
function csCouleur(n){ return n===0 ? "vert" : (CS_ROUGES.indexOf(n)>=0 ? "rouge" : "noir"); }

function casino(){
  S.jeu = {id:"casino", phase:"mise", n:0, score:{b:0, v:0}, mises:{b:null, v:null}, num:null, hist:[], msg:"",
           roue:0, bille:0, rBille:1, t0:0, depart:null};
  montrer("casino");
  csPreparer();
  csManche();
  var J = S.jeu, g0 = gen;
  (function boucle(){ if(g0!==gen || S.jeu!==J) return; csDessiner(J); requestAnimationFrame(boucle); })();
}
function csManche(){
  var J = S.jeu; if(!J || J.id!=="casino") return;
  J.n++; J.phase = "mise"; J.mises = {b:null, v:null}; J.num = null; J.msg = "";
  J.finMise = Date.now() + CS.MISE;
  csRendre(); diffuser();
  var n = J.n;
  plus_tard(function(){
    if(S.jeu!==J || J.phase!=="mise" || J.n!==n) return;
    ["b","v"].forEach(function(s){ if(!J.mises[s]) J.mises[s] = Math.random()<0.5 ? "rouge" : "noir"; });
    csLancer();
  }, CS.MISE);
  (function compte(){ if(S.jeu!==J || J.phase!=="mise" || J.n!==n) return; csRendre(); plus_tard(compte, 250); })();
}
function csMiser(side, c){
  var J = S.jeu;
  if(!J || J.id!=="casino" || J.phase!=="mise" || (side!=="b" && side!=="v") || J.mises[side] || !CS_NOMS[c]) return;
  J.mises[side] = c;
  csJeton(); csRendre(); diffuser();
  if(J.mises.b && J.mises.v){ var n = J.n; plus_tard(function(){ if(S.jeu===J && J.phase==="mise" && J.n===n) csLancer(); }, 700); }
}
function csLancer(){
  var J = S.jeu; J.phase = "tourne";
  J.num = CS_ORDRE[rnd(CS_ORDRE.length)];
  var pas = Math.PI*2/37, idx = CS_ORDRE.indexOf(J.num);
  J.depart = {roue:J.roue, bille:J.bille, t:performance.now()};
  /* la roue fait ~3 tours, la bille ~7 tours dans l'autre sens et finit pile dans la case tirée */
  J.roueFin = J.roue + Math.PI*2*3 + Math.random()*Math.PI*2;
  var cible = J.roueFin + idx*pas;
  var base = J.bille - Math.PI*2*7;
  J.billeFin = cible - Math.ceil((cible - base)/(Math.PI*2))*Math.PI*2;
  if(J.bille - J.billeFin < Math.PI*2*6) J.billeFin -= Math.PI*2;
  csRendre(); diffuser();
  bip(520, 0.08, 0.05);
}
function csArrivee(J){
  J.phase = "resultat";
  var c = csCouleur(J.num), ok = {b:J.mises.b===c, v:J.mises.v===c};
  J.hist.unshift(J.num); if(J.hist.length>8) J.hist.pop();
  var gain = c==="vert" ? 2 : 1;
  if(ok.b && !ok.v){ J.score.b += gain; J.msg = S.noms.b+" a vu juste"+(gain>1 ? " sur le zéro : +2 !" : " !"); }
  else if(ok.v && !ok.b){ J.score.v += gain; J.msg = S.noms.v+" a vu juste"+(gain>1 ? " sur le zéro : +2 !" : " !"); }
  else if(ok.b && ok.v){ J.msg = "Vous aviez tous les deux raison : on relance !"; }
  else J.msg = c==="vert" ? "Zéro ! La banque gagne, on relance." : "Perdu tous les deux, on relance !";
  bip(c==="rouge" ? 880 : (c==="noir" ? 660 : 1320), 0.2, 0.07);
  csRendre(); diffuser();
  var fin = J.score.b>=CS.POINTS ? "b" : (J.score.v>=CS.POINTS ? "v" : null);
  if(fin){ J.phase = "fini"; plus_tard(function(){ finManche(autre(fin), S.noms[fin]+" gagne au casino ("+J.score[fin]+" à "+J.score[autre(fin)]+")"); }, 3200); }
  else plus_tard(csManche, 3400);
}

/* ---------- Dessin ---------- */
var csRoueImg = null, csTaille = 0;
function csPreparer(){
  var cv = $("csCan"), r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio||1);
  var t = Math.max(300, Math.round(Math.min(r.width, r.height)*dpr));
  cv.width = cv.height = t;
  if(csTaille===t && csRoueImg) return;
  csTaille = t;
  var o = document.createElement("canvas"); o.width = o.height = t;
  var x = o.getContext("2d"), c = t/2, R = t*0.46, pas = Math.PI*2/37;
  x.translate(c, c);
  /* cuvette en bois */
  var bois = x.createRadialGradient(0, 0, R*0.7, 0, 0, R*1.08);
  bois.addColorStop(0, "#3a1d0c"); bois.addColorStop(0.6, "#6b3a1a"); bois.addColorStop(1, "#2a1206");
  x.fillStyle = bois; x.beginPath(); x.arc(0, 0, R*1.08, 0, Math.PI*2); x.fill();
  /* piste de la bille */
  x.fillStyle = "#1d1410"; x.beginPath(); x.arc(0, 0, R*0.98, 0, Math.PI*2); x.fill();
  var piste = x.createRadialGradient(0, 0, R*0.8, 0, 0, R*0.98); piste.addColorStop(0, "#2b211b"); piste.addColorStop(1, "#140d09");
  x.fillStyle = piste; x.beginPath(); x.arc(0, 0, R*0.97, 0, Math.PI*2); x.fill();
  /* cases */
  for(var i=0;i<37;i++){
    var n = CS_ORDRE[i], a0 = -Math.PI/2 + i*pas - pas/2, a1 = a0 + pas, col = csCouleur(n);
    x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, R*0.8, a0, a1); x.closePath();
    x.fillStyle = col==="rouge" ? "#b3122a" : (col==="noir" ? "#121212" : "#0e7a3a"); x.fill();
    x.strokeStyle = "#d9b46e"; x.lineWidth = t*0.003; x.stroke();
    x.save(); x.rotate(a0 + pas/2 + Math.PI/2);
    x.fillStyle = "#fff"; x.font = "700 "+Math.round(t*0.032)+"px Manrope, system-ui, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
    x.fillText(String(n), 0, -R*0.72); x.restore();
  }
  /* anneau intérieur des poches */
  x.fillStyle = "#1a120c"; x.beginPath(); x.arc(0, 0, R*0.62, 0, Math.PI*2); x.fill();
  for(i=0;i<37;i++){ var a = -Math.PI/2 + i*pas - pas/2; x.strokeStyle = "#c9a35c"; x.lineWidth = t*0.004;
    x.beginPath(); x.moveTo(Math.cos(a)*R*0.62, Math.sin(a)*R*0.62); x.lineTo(Math.cos(a)*R*0.66, Math.sin(a)*R*0.66); x.stroke(); }
  /* cône central */
  var cone = x.createRadialGradient(-R*0.1, -R*0.12, R*0.02, 0, 0, R*0.56);
  cone.addColorStop(0, "#7a4a24"); cone.addColorStop(0.7, "#4a2810"); cone.addColorStop(1, "#24110a");
  x.fillStyle = cone; x.beginPath(); x.arc(0, 0, R*0.56, 0, Math.PI*2); x.fill();
  /* croisillon doré */
  x.strokeStyle = "#e7c27d"; x.lineWidth = t*0.012; x.lineCap = "round";
  for(i=0;i<4;i++){ var b = i*Math.PI/2; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(b)*R*0.4, Math.sin(b)*R*0.4); x.stroke();
    x.fillStyle = "#f8e3b0"; x.beginPath(); x.arc(Math.cos(b)*R*0.4, Math.sin(b)*R*0.4, t*0.012, 0, Math.PI*2); x.fill(); }
  var moyeu = x.createRadialGradient(-t*0.01, -t*0.01, 0, 0, 0, R*0.09); moyeu.addColorStop(0, "#fff1c9"); moyeu.addColorStop(1, "#a8823f");
  x.fillStyle = moyeu; x.beginPath(); x.arc(0, 0, R*0.09, 0, Math.PI*2); x.fill();
  csRoueImg = o;
}
function csDessiner(J){
  var cv = $("csCan"), x = cv.getContext("2d"), t = cv.width, c = t/2, R = t*0.46, pas = Math.PI*2/37;
  if(J.phase==="tourne" && J.depart){
    var p = Math.min(1, (performance.now() - J.depart.t)/CS.TOURNE);
    var er = 1 - Math.pow(1-p, 2.6), eb = 1 - Math.pow(1-p, 2.1);
    J.roue = J.depart.roue + (J.roueFin - J.depart.roue)*er;
    J.bille = J.depart.bille + (J.billeFin - J.depart.bille)*eb;
    /* la bille roule sur la piste puis descend vers les cases, avec de petits rebonds */
    var chute = Math.max(0, (p-0.55)/0.45);
    J.rBille = 0.9 - 0.19*Math.min(1, chute*1.4) + (chute>0 && chute<0.85 ? Math.abs(Math.sin(chute*22))*0.05*(1-chute) : 0);
    if(chute>0 && chute<0.85 && Math.random()<0.08) bip(1800+Math.random()*900, 0.015, 0.025);
    if(p>=1){ J.depart = null; J.roue = J.roueFin; J.bille = J.roueFin + CS_ORDRE.indexOf(J.num)*pas; J.rBille = 0.71; csArrivee(J); }
  } else {
    J.roue += 0.0025;
    if(J.num!==null){ J.bille = J.roue + CS_ORDRE.indexOf(J.num)*pas; J.rBille = 0.71; }
    else { J.bille -= 0.004; J.rBille = 0.9; }
  }
  x.setTransform(1,0,0,1,0,0); x.clearRect(0, 0, t, t);
  x.save(); x.translate(c, c);
  /* ombre portée */
  x.fillStyle = "rgba(0,0,0,.45)"; x.beginPath(); x.arc(0, t*0.012, R*1.1, 0, Math.PI*2); x.fill();
  x.save(); x.rotate(J.roue); x.drawImage(csRoueImg, -c, -c); x.restore();
  /* case gagnante soulignée */
  if(J.num!==null && J.phase!=="tourne"){
    var a = J.roue - Math.PI/2 + CS_ORDRE.indexOf(J.num)*pas;
    x.strokeStyle = "rgba(255,241,201,"+(0.6+0.4*Math.sin(performance.now()/160))+")"; x.lineWidth = t*0.008;
    x.beginPath(); x.arc(0, 0, R*0.71, a - pas/2, a + pas/2); x.stroke();
  }
  /* bille */
  var ab = J.bille - Math.PI/2, bx = Math.cos(ab)*R*J.rBille, by = Math.sin(ab)*R*J.rBille, br = t*0.016;
  x.fillStyle = "rgba(0,0,0,.4)"; x.beginPath(); x.arc(bx+br*0.3, by+br*0.4, br, 0, Math.PI*2); x.fill();
  var gb = x.createRadialGradient(bx-br*0.35, by-br*0.35, br*0.1, bx, by, br); gb.addColorStop(0, "#ffffff"); gb.addColorStop(0.6, "#e8e2d6"); gb.addColorStop(1, "#9c968c");
  x.fillStyle = gb; x.beginPath(); x.arc(bx, by, br, 0, Math.PI*2); x.fill();
  /* repère en haut */
  x.fillStyle = "#e7c27d"; x.beginPath(); x.moveTo(0, -R*1.0); x.lineTo(-t*0.018, -R*1.1); x.lineTo(t*0.018, -R*1.1); x.closePath(); x.fill();
  x.restore();
}
function csJeton(){ bip(1500, 0.03, 0.05); setTimeout(function(){ bip(1200, 0.03, 0.04); }, 40); }

/* ---------- Texte autour de la roue ---------- */
function csRendre(){
  var J = S.jeu; if(!J || J.id!=="casino") return;
  $("csNum").textContent = "Rouge ou Noir · tour "+J.n;
  ["b","v"].forEach(function(s){
    var z = $(s==="b" ? "csB" : "csV"), m = J.mises[s];
    z.querySelector(".cs-nom").textContent = S.noms[s];
    z.querySelector(".cs-pts").textContent = "●".repeat(Math.min(CS.POINTS, J.score[s])) + "○".repeat(Math.max(0, CS.POINTS-J.score[s]));
    var j = z.querySelector(".cs-mise");
    if(J.phase==="mise"){ j.className = "cs-mise"+(m ? " cache" : ""); j.textContent = m ? "Mise placée ✓" : "En train de miser…"; }
    else { j.className = "cs-mise "+(m||""); j.textContent = m ? CS_NOMS[m] : "—"; }
    var c = J.num!==null && J.phase!=="tourne" ? csCouleur(J.num) : null;
    z.classList.toggle("gagne", !!c && m===c); z.classList.toggle("perd", !!c && m!==c);
  });
  var res = $("csRes");
  if(J.phase==="mise"){
    var r = Math.max(0, Math.ceil((J.finMise - Date.now())/1000));
    res.className = "cs-res"; res.textContent = "Faites vos jeux · "+r+" s";
  } else if(J.phase==="tourne"){ res.className = "cs-res"; res.textContent = "Rien ne va plus !"; }
  else { var col = csCouleur(J.num); res.className = "cs-res "+col; res.textContent = J.num+" · "+CS_NOMS[col]; }
  $("csMsg").textContent = J.phase==="resultat" || J.phase==="fini" ? J.msg : (J.phase==="mise" ? "Misez en secret sur votre téléphone. Clavier : Lui 1 / 2 / 3, Elle 8 / 9 / 0 (rouge / noir / vert)." : "");
  var h = $("csHist"); h.innerHTML = "";
  J.hist.forEach(function(n){ h.appendChild(el("span","cs-h "+csCouleur(n), String(n))); });
}
function csResume(){
  var J = S.jeu; if(!J || J.id!=="casino") return null;
  return {phase:J.phase, n:J.n, mises:{b:!!J.mises.b, v:!!J.mises.v}, mesMises:J.phase==="mise" ? null : J.mises, score:J.score, num:J.phase==="tourne" ? null : J.num, msg:J.msg};
}

/* ---------- Téléphone ---------- */
function rendreCasinoManette(z, noms){
  mMontrer("m-casino");
  var cle = z.n+"|"+z.phase+"|"+(z.mises[COTE] ? 1 : 0)+"|"+z.num;
  var box = $("mCsBtns");
  if(box.getAttribute("data-k")===cle) return;
  box.setAttribute("data-k", cle); box.innerHTML = "";
  var pts = function(s){ return "●".repeat(Math.min(CS.POINTS, z.score[s])) + "○".repeat(Math.max(0, CS.POINTS-z.score[s])); };
  $("mCsInfo").textContent = "Tour "+z.n+" · "+(noms[COTE]||"")+" "+pts(COTE);
  if(z.phase==="mise" && !z.mises[COTE]){
    $("mCsTxt").textContent = "Faites vos jeux : mise en secret !";
    ["rouge","noir","vert"].forEach(function(c){
      var b = el("button","cs-btn "+c, CS_NOMS[c]+(c==="vert" ? " · 0 (×2)" : ""));
      b.onclick = function(){ envoyer("casino",{c:c, side:COTE}); Array.prototype.forEach.call(box.children, function(x){ x.disabled = true; }); b.classList.add("choisie"); };
      box.appendChild(b);
    });
  } else if(z.phase==="mise"){ $("mCsTxt").textContent = "Mise placée ✓ · on attend l'autre…"; }
  else if(z.phase==="tourne"){ $("mCsTxt").textContent = "Rien ne va plus ! Regarde la télé…"; }
  else {
    var col = csCouleur(z.num), m = z.mesMises ? z.mesMises[COTE] : null;
    $("mCsTxt").textContent = z.num+" "+CS_NOMS[col]+" · "+(m===col ? "gagné !" : "perdu");
  }
}
