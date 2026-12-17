/* Le Jeu de Noël · Mode Arcade : jouer sans suivre les parties 1-2-3
   - à gauche : des gages, l'un après l'autre (pour Lui, pour Elle ou au hasard)
   - à droite : des mini-jeux, au hasard ou au choix (avec ou sans gage pour le perdant)
   Après chaque gage ou chaque jeu, on revient ici. */
"use strict";
var ARCADE = {niv:0, gageJeu:true, nbGages:0, nbJeux:0, dernierPour:"h"};
try{ var arcSauve = JSON.parse(localStorage.getItem("jdn-arcade")||"null"); if(arcSauve){ if(arcSauve.niv>=0 && arcSauve.niv<3) ARCADE.niv = arcSauve.niv; if(typeof arcSauve.gageJeu==="boolean") ARCADE.gageJeu = arcSauve.gageJeu; } }catch(e){}
function arcSauver(){ try{ localStorage.setItem("jdn-arcade", JSON.stringify({niv:ARCADE.niv, gageJeu:ARCADE.gageJeu})); }catch(e){} }

/* prépare l'état pour un gage ou un jeu (les compteurs de la soirée sont gardés) */
function arcPreparer(){
  S.labo = true; S.arcade = true; S.partie = ARCADE.niv;
  S.jeu = null; S.perdant = null; S.fait = false; S.gt = null; S.gc = null; S.oblig = false;
  if(!S.st) S.st = {b:stats0(),v:stats0()};
  if(!S.noms.b) S.noms.b = "Lui"; if(!S.noms.v) S.noms.v = "Elle";
}
function ouvrirArcade(){
  arcPreparer();
  S.st = {b:stats0(),v:stats0()}; paquets = {};
  ARCADE.nbGages = 0; ARCADE.nbJeux = 0;
  retourArcade(true);
}
function retourArcade(entree){
  S.jeu = null; S.perdant = null; S.fait = false; S.gt = null; S.gc = null; S.oblig = false;
  if(typeof touches!=="undefined") touches = {};
  if(typeof DIRK!=="undefined") DIRK = {b:0,v:0};
  S.labo = true; S.arcade = true;
  rendreArcade(); montrer("arcade");
  var sc = $("arcade"); sc.classList.remove("arc-entree"); void sc.offsetWidth; sc.classList.add("arc-entree");
  /* le dernier bouton utilisé reste sélectionné : Entrée relance la même chose */
  var cible = ARCADE.focus && $(ARCADE.focus);
  try{ (cible || $("arcGageH")).focus({preventScroll:true}); }catch(e){}
  diffuser();
}
function arcGage(pour){
  if(pour!=="b" && pour!=="v") pour = Math.random()<.5 ? "b" : "v";
  arcPreparer();
  S.perdant = pour; ARCADE.nbGages++;
  roueClasses(!classesDispo().length);
}
function arcJeu(id){
  arcPreparer();
  ARCADE.nbJeux++; S.manche = ARCADE.nbJeux;
  if(id) demarrer(id); else roulette();
}
function arcJeuxDispo(){
  return JEUX.filter(function(j){ return (!S.cpu || CPU_SANS.indexOf(j.id)<0) && jeuDispo(j.id); });
}

function rendreArcade(){
  /* niveau des gages */
  var nv = $("arcNiv"); nv.innerHTML = "";
  SEQUENCE.forEach(function(p, i){
    var b = el("button","arc-niv-b n"+i, p.nom);
    b.setAttribute("aria-pressed", String(i===ARCADE.niv));
    b.onclick = function(){ ARCADE.niv = i; arcSauver(); rendreArcade(); try{ b.focus({preventScroll:true}); }catch(e){} };
    nv.appendChild(b);
  });
  $("arcNivInfo").textContent = SEQUENCE[ARCADE.niv].desc;
  /* noms */
  $("arcGageB").querySelector(".arc-qui").textContent = S.noms.b || "Lui";
  $("arcGageV").querySelector(".arc-qui").textContent = S.noms.v || "Elle";
  $("arcCompteur").textContent = ARCADE.nbGages ? ARCADE.nbGages+" gage"+(ARCADE.nbGages>1?"s":"")+" ce soir en arcade" : "Un gage, puis un autre, puis un autre…";
  /* gage pour le perdant */
  var t = $("arcGageJeu");
  t.setAttribute("aria-pressed", String(ARCADE.gageJeu));
  t.querySelector(".arc-tog-val").textContent = ARCADE.gageJeu ? "Oui" : "Non";
  /* les jeux */
  var g = $("arcJeux"); g.innerHTML = "";
  arcJeuxDispo().forEach(function(j){
    var b = el("button","arc-jeu");
    b.id = "arcJ-"+j.id;
    b.appendChild(el("span","arc-jeu-ic", j.ic || "🎮"));
    b.appendChild(el("span","arc-jeu-nom", j.nom));
    b.onclick = function(){ ARCADE.focus = b.id; arcJeu(j.id); };
    g.appendChild(b);
  });
}

/* boutons fixes */
(function(){
  if(!$("arcade")) return;
  $("arcGageH").onclick = function(){ ARCADE.focus = "arcGageH"; arcGage("h"); };
  $("arcGageB").onclick = function(){ ARCADE.focus = "arcGageB"; arcGage("b"); };
  $("arcGageV").onclick = function(){ ARCADE.focus = "arcGageV"; arcGage("v"); };
  $("arcHasard").onclick = function(){ ARCADE.focus = "arcHasard"; arcJeu(null); };
  $("arcGageJeu").onclick = function(){ ARCADE.gageJeu = !ARCADE.gageJeu; arcSauver(); rendreArcade(); };
  $("arcRetour").onclick = function(){ S.labo = false; S.arcade = false; montrer("modes"); };
  $("btnArcade").onclick = ouvrirArcade;
})();

/* téléphone : « gage pour moi », « gage pour l'autre », « jeu au hasard » */
function arcadeMsg(d){
  if(!d || S.ecran!=="arcade") return;
  if(d.a==="gage") arcGage(d.pour);
  else if(d.a==="jeu") arcJeu(null);
}
