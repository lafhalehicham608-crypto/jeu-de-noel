/* Le Jeu de Noël · Écrans de la télé : accueil, joueurs, modes, intro de partie, roulette des mini-jeux */
"use strict";
/* ---------- Affichage TV ---------- */
var ECRANS = ["accueil","joueurs","modes","intro","roulette","reflexe","carte","chrono","course","uno","duel","gp","rallye","sumo","dessin","bombe","quiz","casino","blackjack","qui","mages","curling","paroles","pileface","av","libre","resultat","classe","gage","fin","banque","persos","labo","arcade"];
function montrer(id){
  gen++;
  if(id!=="accueil" && typeof INTRO!=="undefined" && INTRO && INTRO.actif()) INTRO.fermer();
  if(id!=="gage" && typeof sonDetruire==="function" && S.gs){ sonDetruire(); S.gs = null; }
  S.ecran = id;
  document.body.setAttribute("data-ecran", id);
  document.body.classList.toggle("ecran-canvas", ["course","duel","gp","rallye","sumo","mages","bombe","blackjack","curling"].indexOf(id)>=0);
  ECRANS.forEach(function(e){$(e).hidden = e!==id});
  $("hud").hidden = ["roulette","reflexe","carte","chrono","course","uno","duel","gp","rallye","sumo","dessin","bombe","quiz","casino","blackjack","qui","mages","curling","paroles","pileface","av","libre","resultat","classe","gage","modes","labo","arcade","fin"].indexOf(id)<0;
  if($("hud").hidden && !$("verresPanneau").hidden) fermerVerres();
  if(id!=="gage") neon(null);
  $("btnQuitter").hidden = id==="accueil" || id==="banque" || id==="persos";
  $("btnPasser").hidden = ["roulette","reflexe","carte","chrono","course","uno","duel","gp","rallye","sumo","dessin","bombe","quiz","casino","blackjack","qui","mages","curling","paroles","pileface","av"].indexOf(id)<0;
  $("btnPasserMinuteur").hidden = true; $("btnPasser").classList.remove("confirme"); $("btnPasser").textContent = "Passer ce jeu";
  annulerQuitter();
  majHud();
  var p = $(id).querySelector("[data-primary]:not([disabled])") || $(id).querySelector("input,button:not([disabled])");
  if(p) try{p.focus({preventScroll:true})}catch(e){}
  diffuser();
}
function neon(side){
  var n = $("neon");
  n.className = "";
  if(side){ void n.offsetWidth; n.className = side+" on"; }
}
function majHud(){
  $("hudG").innerHTML = "";
  var g = document.createElement("span");
  g.innerHTML = "Partie <b></b> · Manche <b></b>";
  g.children[0].textContent = (S.partie+1)+" "+SEQUENCE[S.partie].nom;
  g.children[1].textContent = S.manche+"/"+nbManches();
  $("hudG").appendChild(g);
  $("hudG").hidden = !!S.arcade || ["modes","labo","arcade","fin"].indexOf(S.ecran)>=0;
  $("hudD").textContent = "";
  ["b","v"].forEach(function(s){
    var n = SOIREE[s], prec = hudPrec[s] || 0;
    var g = el("button","hud-verres c"+s);
    g.title = n+" verre"+(n>1?"s":"")+" ce soir pour "+(S.noms[s]||"?")+" · toucher pour modifier"; g.onclick = ouvrirVerres;
    if(AVATARS && AVATARS["t"+s]){ var ha = el("span","hud-ava"), hi = document.createElement("img"); hi.src = AVATARS["t"+s]; hi.alt = ""; ha.appendChild(hi); g.appendChild(ha); }
    g.appendChild(el("span","hud-nom", S.noms[s]||"?"));
    var box = el("span","hud-icones"), max = 8, visibles = Math.min(n, max);
    if(!n) box.appendChild(verreSVG(false));
    for(var i=0;i<visibles;i++){ var v = verreSVG(true); if(n>prec && i>=visibles-(n-prec)) v.classList.add("nouveau"); box.appendChild(v); }
    if(n>max) box.appendChild(el("span","hud-plus","+"+(n-max)));
    g.appendChild(box);
    g.appendChild(el("span","hud-compte", String(n)));
    $("hudD").appendChild(g);
    hudPrec[s] = n;
  });
}
var hudPrec = {b:0, v:0};
/* Passer un mini-jeu : on joue à un jeu libre dans la vraie vie et on désigne le gagnant */
var ECRANS_JEUX = ["roulette","reflexe","carte","chrono","course","uno","duel","gp","rallye","sumo","dessin","bombe","quiz","casino","blackjack","qui","mages","curling","paroles","pileface","av"];
function passerJeu(){
  if(ECRANS_JEUX.indexOf(S.ecran)<0) return;
  if(S.ecran==="av"){ S.jeu = null; mancheSuivante(); return; }
  S.jeu = null; touches = {}; DIRK = {b:0,v:0};
  montrer("libre");
  $("libreB").textContent = S.noms.b+" a gagné"; $("libreV").textContent = S.noms.v+" a gagné";
}
function libreGagne(g){
  if(S.ecran!=="libre" || (g!=="b" && g!=="v")) return;
  finManche(autre(g), "Jeu libre : "+S.noms[g]+" a gagné");
}
$("libreB").onclick = function(){ libreGagne("b"); };
$("libreV").onclick = function(){ libreGagne("v"); };
var passerT = null;
$("btnPasser").onclick = function(){
  var b = $("btnPasser");
  if(b.classList.contains("confirme")){ clearTimeout(passerT); passerJeu(); return; }
  b.classList.add("confirme"); b.textContent = "Appuie encore pour passer";
  passerT = setTimeout(function(){ b.classList.remove("confirme"); b.textContent = "Passer ce jeu"; }, 3000);
};
/* Verres de toute la soirée : ne se remettent pas à zéro entre les parties.
   Gardés dans le navigateur de la télé, remis à zéro après 12 h sans nouveau verre. */
var SOIREE = (function(){
  try{ var x = JSON.parse(localStorage.getItem("jdn-soiree") || "null"); if(x && Date.now()-x.maj < 12*3600*1000) return {b:x.b|0, v:x.v|0}; }catch(e){}
  return {b:0, v:0};
})();
function sauverSoiree(){ try{ localStorage.setItem("jdn-soiree", JSON.stringify({b:SOIREE.b, v:SOIREE.v, maj:Date.now()})); }catch(e){} }
function verreSoiree(cote){ SOIREE[cote]++; sauverSoiree(); }
/* Panneau des verres : ajouter, enlever, remettre à zéro (clic sur le compteur en haut à droite) */
var vpResetT = null;
function ouvrirVerres(){ $("verresPanneau").hidden = false; rendreVerres(); try{ $("vpFermer").focus({preventScroll:true}); }catch(e){} }
function fermerVerres(){ $("verresPanneau").hidden = true; annulerResetVerres(); }
function changerVerres(s, d){
  SOIREE[s] = Math.max(0, (SOIREE[s]|0) + d); sauverSoiree();
  if(d>0) bip(880, 0.08, 0.05); else bip(440, 0.08, 0.05);
  majHud(); rendreVerres(); diffuser();
}
function annulerResetVerres(){ clearTimeout(vpResetT); var b = $("vpReset"); b.classList.remove("confirme"); b.textContent = "Remettre à zéro"; }
$("vpReset").onclick = function(){
  var b = $("vpReset");
  if(!b.classList.contains("confirme")){ b.classList.add("confirme"); b.textContent = "Appuie encore : tout à zéro"; vpResetT = setTimeout(annulerResetVerres, 3000); return; }
  annulerResetVerres(); SOIREE.b = 0; SOIREE.v = 0; hudPrec = {b:0, v:0}; sauverSoiree(); majHud(); rendreVerres(); diffuser();
};
$("vpFermer").onclick = fermerVerres;
$("verresPanneau").onclick = function(e){ if(e.target===this) fermerVerres(); };
window.addEventListener("keydown", function(e){
  if($("verresPanneau").hidden) return;
  if(e.key==="Escape" || e.key==="Backspace" || e.key==="GoBack" || e.key==="BrowserBack"){ e.preventDefault(); e.stopImmediatePropagation(); fermerVerres(); return; }
  /* Flèches : se déplacer entre les boutons du panneau, sans toucher au jeu derrière */
  if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].indexOf(e.key)>=0){
    e.preventDefault(); e.stopImmediatePropagation();
    var bs = Array.prototype.slice.call($("verresPanneau").querySelectorAll("button")), i = bs.indexOf(document.activeElement);
    var n = (e.key==="ArrowDown"||e.key==="ArrowRight") ? i+1 : i-1; n = (n+bs.length)%bs.length;
    try{ bs[n].focus({preventScroll:true}); }catch(er){}
    return;
  }
  e.stopImmediatePropagation();
}, true);
function rendreVerres(){
  var box = $("vpLignes"); box.innerHTML = "";
  ["b","v"].forEach(function(s){
    var l = el("div","vp-ligne c"+s);
    l.appendChild(el("span","vp-nom", S.noms[s] || (s==="b" ? "Lui" : "Elle")));
    var moins = el("button","vp-pm","−"); moins.setAttribute("aria-label","Enlever un verre"); moins.disabled = !SOIREE[s]; moins.onclick = function(){ changerVerres(s, -1); };
    var plus = el("button","vp-pm","+"); plus.setAttribute("aria-label","Ajouter un verre"); plus.onclick = function(){ changerVerres(s, 1); };
    var n = el("span","vp-n"); n.appendChild(verreSVG(SOIREE[s]>0)); n.appendChild(el("span","vp-compte", String(SOIREE[s])));
    l.appendChild(moins); l.appendChild(n); l.appendChild(plus);
    box.appendChild(l);
  });
}
/* Un petit verre à shot dessiné ; plein = rempli à la couleur du joueur (currentColor) */
function verreSVG(plein){
  var w = document.createElement("span");
  w.className = "verre-ic" + (plein ? "" : " vide");
  w.innerHTML = '<svg viewBox="0 0 24 32" aria-hidden="true">'
    + '<polygon class="liquide" points="4.25,11 19.75,11 18.62,26 5.38,26"/>'
    + '<ellipse class="surface" cx="12" cy="11" rx="7.75" ry="1.3"/>'
    + '<polygon class="fond" points="5.38,26 18.62,26 18.45,29.4 5.55,29.4"/>'
    + '<path class="contour" d="M3 2H21L18.5 29.2Q18.3 30.6 16.8 30.6H7.2Q5.7 30.6 5.5 29.2Z"/>'
    + '<line class="reflet" x1="6.2" y1="5" x2="7.5" y2="23"/></svg>';
  return w;
}
function verreBu(cote){
  var d = el("div","verre-bu c"+cote);
  d.appendChild(verreSVG(true));
  d.appendChild(el("p","verre","+1 verre"));
  return d;
}

/* Arrêter le jeu : 1er appui demande confirmation, 2e appui ramène à l'accueil */
var quitterTimer = null;
function annulerQuitter(){ clearTimeout(quitterTimer); quitterTimer=null; var b=$("btnQuitter"); b.classList.remove("confirme"); b.textContent="Arrêter le jeu"; }
function quitter(){ S.jeu=null; S.perdant=null; S.fait=false; S.gt=null; S.gc=null; S.oblig=false;
  if(S.labo && S.ecran!=="labo" && S.ecran!=="arcade"){ retourLabo(); return; }
  S.labo=false; S.arcade=false; montrer("accueil"); }
$("btnQuitter").onclick = function(){
  var b=$("btnQuitter");
  if(b.classList.contains("confirme")){ quitter(); return; }
  b.classList.add("confirme"); b.textContent="Appuie encore pour quitter";
  quitterTimer = setTimeout(annulerQuitter, 3000);
};

/* Accueil */
$("btnJouer").onclick = function(){ S.prets = {b:false, v:false}; montrer("joueurs"); majNoms(); };
$("btnBanqueAccueil").onclick = function(){ ouvrirBanque(); };

/* Joueurs */
function majNoms(){
  S.noms.b = $("nomB").value.trim(); S.noms.v = $("nomV").value.trim();
  [["carteB","b"],["carteV","v"]].forEach(function(c){
    var carte = $(c[0]), avant = carte.classList.contains("pret"), apres = !!S.noms[c[1]];
    carte.classList.toggle("pret", apres);
    var im = carte.querySelector(".av");
    if(im && apres && !avant){ im.className = "av"; void im.offsetWidth; im.className = "av hop"; }
  });
  $("btnParti").disabled = !(S.noms.b && S.noms.v);
  /* mode « prêt » : les deux ont validé leur prénom sur leur téléphone → la partie démarre seule */
  if(!S.prets) S.prets = {b:false, v:false};
  if(S.cpu && S.noms.v) S.prets.v = true;
  ["b","v"].forEach(function(s){ if(!S.noms[s]) S.prets[s] = false; });
  $("carteB").classList.toggle("valide", !!S.prets.b); $("carteV").classList.toggle("valide", !!S.prets.v);
  var tous = S.ecran==="joueurs" && S.prets.b && S.prets.v && S.noms.b && S.noms.v;
  if(tous && !S.departT){
    var g = gen, n = 3;
    $("jDepart").classList.add("go");
    var tic = function(){
      if(g!==gen || S.ecran!=="joueurs" || !(S.prets.b && S.prets.v)){ S.departT = null; majDepart(); return; }
      if(n<=0){ S.departT = null; S.prets = {b:false, v:false}; $("jDepart").classList.remove("go"); $("btnClassique").onclick(); return; }
      $("jDepart").textContent = "Vous êtes prêts tous les deux : la partie commence dans "+n+"…"; bip(660+(3-n)*120, 0.1, 0.05);
      n--; S.departT = setTimeout(tic, 1000);
    };
    tic();
  } else if(!tous && S.departT){ clearTimeout(S.departT); S.departT = null; }
  if(!S.departT) majDepart();
}
function majDepart(){
  var p = S.prets || {}, el2 = $("jDepart"); el2.classList.remove("go");
  if(p.b && !p.v) el2.textContent = (S.noms.b||"Lui")+" est prêt. On attend "+(S.noms.v||"elle")+"…";
  else if(p.v && !p.b) el2.textContent = (S.noms.v||"Elle")+" est prête. On attend "+(S.noms.b||"lui")+"…";
  else el2.textContent = "Validez vos prénoms sur vos téléphones : la partie démarre quand vous êtes prêts tous les deux.";
}
$("nomB").oninput = majNoms; $("nomV").oninput = majNoms;
$("btnParti").onclick = function(){ majNoms(); if(S.noms.b&&S.noms.v) montrer("modes"); };

/* Modes */
$("btnClassique").onclick = function(){
  S.labo = false; S.arcade = false;
  S.partie = 0; S.tot = {b:stats0(),v:stats0()}; paquets = {};
  lancerIntro();
};

$("btnBanque").onclick = function(){ ouvrirBanque(); };
/* Intro de partie */
function lancerIntro(){
  S.manche = 1; S.st = {b:stats0(),v:stats0()};
  $("introNum").textContent = "Partie "+(S.partie+1)+" sur "+SEQUENCE.length;
  $("introNiv").textContent = SEQUENCE[S.partie].nom;
  $("introSub").textContent = SEQUENCE[S.partie].desc+" · "+nbManches()+" manches";
  montrer("intro");
}
$("btnLancer").onclick = function(){ roulette(); };

/* Roulette */
/* Sons courts (débloqués au premier clic ou touche sur la télé) */
var audio = null;
function debloquerSon(){ try{ if(!audio){ var AC = window.AudioContext||window.webkitAudioContext; if(AC) audio = new AC(); } if(audio && audio.state==="suspended") audio.resume(); }catch(e){} }
document.addEventListener("pointerdown", debloquerSon);
document.addEventListener("keydown", debloquerSon);
function bip(freq, duree, vol){
  if(!audio || audio.state!=="running") return;
  try{
    var t = audio.currentTime, o = audio.createOscillator(), g = audio.createGain();
    o.type = "triangle"; o.frequency.value = freq;
    g.gain.setValueAtTime(vol||0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t+duree);
    o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t+duree+0.02);
  }catch(e){}
}

/* La roue */
var NS = "http://www.w3.org/2000/svg", rot = 0;
function sv(tag, attrs){ var e = document.createElementNS(NS, tag); for(var k in attrs) e.setAttribute(k, attrs[k]); return e; }
function construireRoue(){
  var svg = $("roueSvg");
  if(svg.getAttribute("data-n")===String(JEUX.length)) return;
  svg.innerHTML = ""; svg.setAttribute("data-n", String(JEUX.length));
  var defs = sv("defs",{}), f = sv("filter",{id:"lueur",x:"-50%",y:"-50%",width:"200%",height:"200%"});
  f.appendChild(sv("feGaussianBlur",{stdDeviation:"2.2",result:"b"}));
  var m = sv("feMerge",{}); m.appendChild(sv("feMergeNode",{in:"b"})); m.appendChild(sv("feMergeNode",{in:"SourceGraphic"})); f.appendChild(m);
  defs.appendChild(f); svg.appendChild(defs);
  svg.appendChild(sv("circle",{class:"rim2",r:"100"}));
  var n = JEUX.length, seg = 360/n, R = 94, g = sv("g",{id:"roueG",transform:"rotate("+rot+")"});
  JEUX.forEach(function(j,i){
    var a0 = (i*seg-90)*Math.PI/180, a1 = ((i+1)*seg-90)*Math.PI/180;
    var d = "M0 0 L"+(R*Math.cos(a0)).toFixed(2)+" "+(R*Math.sin(a0)).toFixed(2)+" A"+R+" "+R+" 0 "+(seg>180?1:0)+" 1 "+(R*Math.cos(a1)).toFixed(2)+" "+(R*Math.sin(a1)).toFixed(2)+" Z";
    g.appendChild(sv("path",{d:d,id:"seg"+i,class:"seg s"+(i%3)}));
    /* Texte le long du rayon, du bord vers le centre ; retourné sur la moitié gauche pour rester lisible */
    var c = i*seg+seg/2, gauche = c>180, tr = "rotate("+(gauche ? c+90 : c-90)+")";
    var x = gauche ? "-87" : "87", ancre = gauche ? "start" : "end";
    var place = 64, fs = Math.min(8, place/(j.nom.length*0.56));
    var t1 = sv("text",{id:"lbl"+i,class:"lbl",x:x,y:"1",dy:"0","text-anchor":ancre,transform:tr,style:"font-size:"+fs.toFixed(2)+"px"}); t1.textContent = j.nom;
    var t2 = sv("text",{id:"typ"+i,class:"typ",x:x,y:"8.5","text-anchor":ancre,transform:tr}); t2.textContent = j.type;
    g.appendChild(t2); g.appendChild(t1);
  });
  svg.appendChild(g);
  svg.appendChild(sv("circle",{class:"rim",r:"95",filter:"url(#lueur)"}));
  for(var k=0;k<28;k++){
    var a = k*360/28*Math.PI/180;
    svg.appendChild(sv("circle",{class:"ampoule"+(k%2?"":" on"),cx:(105*Math.cos(a)).toFixed(2),cy:(105*Math.sin(a)).toFixed(2),r:"2.6",filter:"url(#lueur)"}));
  }
  svg.appendChild(sv("circle",{class:"hub",r:"15"}));
  svg.appendChild(sv("circle",{class:"pointeur",r:"3.5",filter:"url(#lueur)"}));
  svg.appendChild(sv("polygon",{class:"pointeur",points:"0,-84 -9,-112 9,-112",filter:"url(#lueur)"}));
}
function ampoules(fn){ Array.prototype.forEach.call($("roueSvg").querySelectorAll(".ampoule"), fn); }
/* Tirage du mini-jeu : "shuffle" (les noms défilent puis se figent) ou "roue" (l'ancienne roue) */
var TIRAGE_JEU = "shuffle";
function roulette(exclure){
  /* jamais deux fois de suite le même mini-jeu */
  if(!exclure && S.dernierJeu) exclure = S.dernierJeu;
  if(TIRAGE_JEU==="shuffle"){ shuffleJeu(exclure); return; }
  $("roulette").classList.remove("mode-shuffle"); $("shuffle").hidden = true;
  montrer("roulette");
  $("rouletteTitre").textContent = "Manche "+S.manche+" · tirage du mini-jeu";
  $("rouletteNom").textContent = "";
  construireRoue();
  JEUX.forEach(function(j,i){ $("seg"+i).classList.remove("gagne"); $("lbl"+i).classList.remove("gagne-t"); $("typ"+i).classList.remove("gagne-t"); });
  var n = JEUX.length, seg = 360/n, permis = [];
  JEUX.forEach(function(j,i){ if((!S.cpu || CPU_SANS.indexOf(j.id)<0) && j.id!==exclure && jeuDispo(j.id)) permis.push(i); });
  var choix = permis[rnd(permis.length)];
  var cible = (((-(choix*seg + seg/2 + (Math.random()-0.5)*seg*0.6)) % 360) + 360) % 360;
  var depart = rot, fin = depart + 360*5 + (((cible - depart) % 360) + 360) % 360;
  var duree = 5200, g0 = gen, dernier = null, t0 = null;
  function frame(now){
    if(g0!==gen) return;
    if(t0===null) t0 = now;
    var p = Math.min(1, (now-t0)/duree), e = 1 - Math.pow(1-p, 4);
    rot = depart + (fin-depart)*e;
    $("roueG").setAttribute("transform","rotate("+rot.toFixed(2)+")");
    var s = Math.floor(((((-rot) % 360) + 360) % 360) / seg);
    if(s!==dernier){ dernier = s; bip(1500, 0.03, 0.05); var k=0; ampoules(function(a){ a.classList.toggle("on", (k++ + s) % 2 === 0); }); }
    if(p<1) requestAnimationFrame(frame); else { rot = rot % 360; atterrir(choix); }
  }
  plus_tard(function(){ requestAnimationFrame(frame); }, 500);
}
function atterrir(choix){
  $("seg"+choix).classList.add("gagne"); $("lbl"+choix).classList.add("gagne-t"); $("typ"+choix).classList.add("gagne-t");
  $("rouletteNom").textContent = JEUX[choix].nom;
  bip(880, 0.15, 0.07); plus_tard(function(){ bip(1320, 0.25, 0.07); }, 130);
  var c = 0;
  (function flash(){ var on = c%2===0; ampoules(function(a){ a.classList.toggle("on", on); }); c++; if(c<10) plus_tard(flash, 140); })();
  plus_tard(function(){ demarrer(JEUX[choix].id); }, 2200);
}
function shuffleJeu(exclure){
  montrer("roulette");
  $("roulette").classList.add("mode-shuffle"); $("shuffle").hidden = false;
  $("rouletteTitre").textContent = "Manche "+S.manche+" · tirage du mini-jeu";
  $("rouletteNom").textContent = ""; $("shType").textContent = ""; $("shType").className = "sh-type";
  var sh = $("shuffle"); sh.classList.remove("fige");
  var permis = [];
  JEUX.forEach(function(j,i){ if((!S.cpu || CPU_SANS.indexOf(j.id)<0) && j.id!==exclure && jeuDispo(j.id)) permis.push(i); });
  var choix = permis[rnd(permis.length)];
  /* une suite de noms qui ne répète jamais deux fois de suite le même, et finit sur le jeu tiré */
  var N = 26, suite = [], prev = -1;
  for(var k=0;k<N-1;k++){ var x; do { x = permis[rnd(permis.length)]; } while(x===prev && permis.length>1); suite.push(x); prev = x; }
  if(suite[N-2]===choix && permis.length>1){ suite[N-2] = permis[(permis.indexOf(choix)+1) % permis.length]; }
  suite.push(choix);
  /* rouleau de machine à sous en 3D : F cartes sur un tambour, le contenu de chaque carte change quand elle passe derrière */
  var pile = $("shPile"), g0 = gen;
  pile.innerHTML = ""; $("shEtin").innerHTML = "";
  suite.unshift(suite[N-1]===permis[0] && permis.length>1 ? permis[1] : permis[0]);
  var F = 12, pas = 360/F, H = pile.offsetHeight/2.7, R = H/2/Math.tan(Math.PI/F);
  var tambour = el("div","sh-tambour"); pile.appendChild(tambour);
  var faces = [], dejaK = [];
  for(var j=0;j<F;j++){ var fc = el("div","sh-face"); fc.style.height = (H*0.86)+"px"; fc.style.top = (-H*0.43)+"px"; tambour.appendChild(fc); faces.push(fc); dejaK.push(null); }
  /* cartes de remplissage avant la première et après la dernière (jamais deux fois le même jeu de suite) */
  var avant = [], apres = [];
  [[avant, suite[0]], [apres, suite[suite.length-1]]].forEach(function(z){ var pr = z[1]; for(var q=0;q<F;q++){ var x; do { x = permis[rnd(permis.length)]; } while(x===pr && permis.length>1); z[0].push(x); pr = x; } });
  function remplir(fc, k){
    var idx = k<0 ? avant[Math.min(F-1, -k-1)] : k>=suite.length ? apres[Math.min(F-1, k-suite.length)] : suite[k], j = JEUX[idx];
    fc.innerHTML = ""; fc.appendChild(el("span","sh-ic", j.ic||"🎲")); fc.appendChild(el("span","sh-txt", j.nom));
    fc.classList.toggle("fin", k===suite.length-1);
  }
  /* ampoules en chenillard, en haut et en bas */
  var amps = [];
  ["shAmpsH","shAmpsB"].forEach(function(id){ var b = $(id); b.innerHTML = ""; for(var a=0;a<16;a++){ var s = el("span","sh-amp"); b.appendChild(s); amps.push(s); } });
  function chenillard(k){ amps.forEach(function(a, i){ a.classList.toggle("on", (i + k) % 3 === 0); }); }
  var total = suite.length-1, duree = 4600, t0 = null, dernier = 0, DEPASSE = 0.32, RETOUR = 420;
  function pose(pos){
    tambour.style.transform = "translateZ("+(-R).toFixed(1)+"px) rotateX("+(pos*pas).toFixed(3)+"deg)";
    for(var j=0;j<F;j++){
      /* carte k la plus proche de pos avec k ≡ j (mod F) */
      var k = j + F*Math.round((pos - j)/F);
      if(dejaK[j]!==k){ dejaK[j] = k; remplir(faces[j], k); faces[j].style.transform = "rotateX("+(-k*pas)+"deg) translateZ("+R.toFixed(1)+"px)"; }
    }
    var kk = Math.round(pos);
    if(kk!==dernier){ dernier = kk; bip(900 + (kk%2)*180, 0.025, 0.04); chenillard(kk); }
  }
  pose(0); chenillard(0);
  function frame(now){
    if(g0!==gen) return;
    if(t0===null) t0 = now;
    var t = now-t0;
    if(t < duree){ var p = t/duree; pose((total+DEPASSE)*(1 - Math.pow(1-p, 3.2))); requestAnimationFrame(frame); }
    else if(t < duree+RETOUR){ var q = (t-duree)/RETOUR; q = q<.5 ? 2*q*q : 1-Math.pow(-2*q+2,2)/2; pose(total + DEPASSE*(1-q)); requestAnimationFrame(frame); }
    else { pose(total); fige(choix); }
  }
  plus_tard(function(){ requestAnimationFrame(frame); }, 350);
}
function fige(choix){
  var sh = $("shuffle"); sh.classList.add("fige");
  $("shType").textContent = JEUX[choix].type || ""; $("shType").className = "sh-type on";
  bip(660, 0.12, 0.07); plus_tard(function(){ bip(990, 0.15, 0.07); }, 110); plus_tard(function(){ bip(1320, 0.3, 0.07); }, 230);
  var amps = $("shuffle").querySelectorAll(".sh-amp"), k = 0;
  (function flash(){ var on = k%2===0; Array.prototype.forEach.call(amps, function(a){ a.classList.toggle("on", on); }); k++; if(k<10) plus_tard(flash, 120); })();
  var box = $("shEtin"), larg = $("shuffle").offsetWidth;
  for(var i=0;i<40;i++){
    var a = Math.random()*Math.PI*2, d = (0.18 + Math.random()*0.32)*larg, e = el("i");
    e.style.setProperty("--dx", (Math.cos(a)*d).toFixed(0)+"px"); e.style.setProperty("--dy", (Math.sin(a)*d*0.45).toFixed(0)+"px");
    e.style.animationDelay = (Math.random()*0.15).toFixed(2)+"s"; box.appendChild(e);
  }
  plus_tard(function(){ demarrer(JEUX[choix].id); }, 2100);
}
function demarrer(id){ S.dernierJeu = id; if(id==="av") actionVerite(); else if(id==="pileface") pileFace(); else if(id==="paroles") paroles(); else if(id==="curling") curling(); else if(id==="blackjack") blackjack(); else if(id==="casino") casino(); else if(id==="reflexe") reflexe(); else if(id==="chrono") chrono(); else if(id==="course") course(); else if(id==="uno") uno(); else if(id==="duel") duel(); else if(id==="gp") grandprix(); else if(id==="rallye") rallye(); else if(id==="sumo") sumo(); else if(id==="dessin") dessin(); else if(id==="bombe") bombe(); else if(id==="quiz") quiz(); else if(id==="qui") qui(); else if(id==="mages") mages(); else carteHaute(); }

/* ---------- Visuel : 1 (néon), 2 (nuit dorée), ou 3 (velours & gui) ---------- */
function visuelActuel(){ return document.documentElement.getAttribute("data-visuel")||"2"; }
function appliquerVisuel(v){
  v = v==="1" ? v : "2";
  document.documentElement.setAttribute("data-visuel", v);
  Array.prototype.forEach.call(document.querySelectorAll("#choixVisuel [data-vis]"), function(b){ b.setAttribute("aria-pressed", String(b.getAttribute("data-vis")===v)); });
}
(function(){
  /* bokeh de guirlandes, placé au hasard */
  var d = $("decor"), cl = ["or","or","rose","bleu","mauve","or"];
  for(var i=0;i<16;i++){ var b = document.createElement("i"), t = 60+Math.random()*260;
    b.className = "bokeh "+cl[i%cl.length]; b.style.width = b.style.height = t+"px";
    b.style.left = (Math.random()*100-8)+"%"; b.style.top = (Math.random()*100-8)+"%";
    b.style.setProperty("--o", (0.22+Math.random()*0.38).toFixed(2));
    b.style.animationDelay = (-Math.random()*22)+"s, "+(Math.random()*1.5)+"s"; b.style.animationDuration = (16+Math.random()*14)+"s, 3s";
    d.appendChild(b); }
  appliquerVisuel(visuelActuel());
  /* Modèle d'accueil : 1 = classique, 2 = personnages (façon écran de choix de jeu vidéo) */
  function majAccueil(a){
    a = a==="2" ? "2" : "1";
    document.documentElement.setAttribute("data-accueil", a);
    Array.prototype.forEach.call(document.querySelectorAll("#choixAccueil [data-acc]"), function(b){ b.setAttribute("aria-pressed", String(b.getAttribute("data-acc")===a)); });
  }
  majAccueil(document.documentElement.getAttribute("data-accueil"));
  Array.prototype.forEach.call(document.querySelectorAll("#choixAccueil [data-acc]"), function(b){
    b.onclick = function(){ var a = b.getAttribute("data-acc"); try{ localStorage.setItem("jdn-accueil", a); }catch(e){} majAccueil(a); };
  });
  Array.prototype.forEach.call(document.querySelectorAll("#choixVisuel [data-vis]"), function(b){
    b.onclick = function(){ var v = b.getAttribute("data-vis"); try{ localStorage.setItem("jdn-visuel", v); }catch(e){} appliquerVisuel(v); if(typeof diffuser==="function") diffuser(); };
  });
  /* Mode fluide : bouton sur l'écran des modes (rechargement pour appliquer la définition réduite) */
  var bl = $("btnLeger"), leger = document.documentElement.getAttribute("data-leger")==="1";
  if(bl){ bl.setAttribute("aria-pressed", String(leger)); bl.textContent = leger ? "Mode fluide : oui" : "Mode fluide : non";
    bl.onclick = function(){ try{ localStorage.setItem("jdn-leger", leger ? "0" : "1"); }catch(e){} location.reload(); }; }
  /* télé pas reconnue : on mesure la fluidité au démarrage ; trop saccadé → mode fluide pour la suite */
  var choix = null; try{ choix = localStorage.getItem("jdn-leger"); }catch(e){}
  if(!leger && choix===null && !estManette){
    setTimeout(function(){
      var t = [], der = 0;
      (function f(now){ if(der) t.push(now - der); der = now; if(t.length < 90) requestAnimationFrame(f); else {
        var lents = t.filter(function(x){ return x > 30; }).length, moy = t.reduce(function(a,b){ return a+b; }, 0)/t.length;
        if(moy > 22 || lents > t.length*0.25){
          try{ localStorage.setItem("jdn-leger", "1"); }catch(e){}
          document.documentElement.setAttribute("data-leger","1");
          if(bl){ bl.setAttribute("aria-pressed","true"); bl.textContent = "Mode fluide : oui"; }
        }
      } })(0);
    }, 2500);
  }
})();
