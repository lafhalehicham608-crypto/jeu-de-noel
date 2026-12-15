/* Le Jeu de Noël · Lecteur de la musique de fond, toujours à portée de main.
   Télé : une pastille en bas à gauche (accueil, banque, menus, jeux). Téléphone : en haut à gauche.
   Un appui ouvre le panneau : pochette, titre, artiste, avancement, Pause / Lecture, Suivant,
   volume − / +, curseur, Muet, Auto (le volume suit le jeu).
   La télé joue la musique (js/fond.js) ; le téléphone envoie ses ordres à la télé. */
"use strict";
var LECT = {f:null, recu:0, ouvert:false, glisse:false, dernier:0, minuteur:null};

(function(){
  var btn = document.createElement("button");
  btn.id = "lectBtn"; btn.type = "button"; btn.hidden = true;
  btn.setAttribute("aria-label", "Musique : ouvrir le lecteur"); btn.setAttribute("aria-expanded", "false");
  btn.innerHTML = '<span class="lect-mini"><img alt="" id="lectMiniImg" hidden><span class="lect-note">♪</span></span>'
    + '<span class="lect-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>'
    + '<span class="lect-mini-txt" id="lectMiniTxt">Musique</span>';
  var pan = document.createElement("div");
  pan.id = "lectPan"; pan.hidden = true; pan.setAttribute("role", "dialog"); pan.setAttribute("aria-label", "Musique de fond");
  pan.innerHTML =
      '<div class="lect-flou" id="lectFlou"></div>'
    + '<div class="lect-haut"><span class="lect-source" id="lectSource">Musique de fond</span><button type="button" class="lect-x" id="lectFermer" aria-label="Fermer">✕</button></div>'
    + '<div class="lect-pochette"><img alt="" id="lectImg" hidden><span class="lect-pochette-vide" id="lectImgVide">♪</span></div>'
    + '<p class="lect-titre" id="lectTitre">Musique de fond</p>'
    + '<p class="lect-artiste" id="lectArtiste"></p>'
    + '<div class="lect-temps"><div class="lect-barre"><i id="lectAvance"></i></div><span id="lectPos">0:00</span><span id="lectDur">0:00</span></div>'
    + '<div class="lect-cmd">'
    +   '<button type="button" class="lect-rond" id="lectMuet" aria-label="Couper le son">🔈</button>'
    +   '<button type="button" class="lect-play" id="lectPlay" aria-label="Pause"><span id="lectPlayIc">❚❚</span></button>'
    +   '<button type="button" class="lect-rond" id="lectSuiv" aria-label="Son suivant">⏭</button>'
    + '</div>'
    + '<div class="lect-vol">'
    +   '<button type="button" class="lect-rond petit-rond" id="lectMoins" aria-label="Baisser le volume">−</button>'
    +   '<input type="range" id="lectCurseur" min="0" max="100" step="1" value="50" aria-label="Volume">'
    +   '<button type="button" class="lect-rond petit-rond" id="lectPlus" aria-label="Monter le volume">+</button>'
    + '</div>'
    + '<div class="lect-bas"><span id="lectVolTxt">Auto · 50 %</span><button type="button" class="lect-auto" id="lectAuto">Auto</button></div>'
    + '<p class="lect-aide" id="lectAide" hidden></p>';
  document.body.appendChild(btn); document.body.appendChild(pan);
  if(estManette) document.body.classList.add("lect-tel");
})();

function lectEnvoyer(a, v){
  if(estManette){ if(typeof envoyer==="function") envoyer("fond", {a:a, v:v}); }
  else fondAction(a, v);
  lectGarderOuvert();
}
function lectHeure(s){ s = Math.max(0, Math.round(s||0)); return Math.floor(s/60)+":"+("0"+(s%60)).slice(-2); }
function lectOuvrir(o){
  LECT.ouvert = o; $("lectPan").hidden = !o; $("lectBtn").setAttribute("aria-expanded", String(o));
  $("lectBtn").classList.toggle("ouvert", o);
  if(o){ lectDessiner(); lectGarderOuvert(); } else clearTimeout(LECT.minuteur);
}
/* sur la télé, le panneau se referme tout seul après 20 s sans y toucher */
function lectGarderOuvert(){
  clearTimeout(LECT.minuteur);
  if(!estManette && LECT.ouvert) LECT.minuteur = setTimeout(function(){ lectOuvrir(false); }, 20000);
}
/* nouvel état de la musique (télé : fondResume ; téléphone : envoyé par la télé) */
function lectEtat(f){ LECT.f = f || null; LECT.recu = Date.now(); lectDessiner(); }
function lectMaj(){ if(!estManette) lectEtat(fondActif() ? fondResume() : null); }

function lectDessiner(){
  var f = LECT.f, btn = $("lectBtn"), pan = $("lectPan");
  if(!btn) return;
  /* télé sans musique : pas de pastille. Téléphone : toujours là (il dit si la télé est trop ancienne) */
  btn.hidden = !estManette && !f;
  if(!f && LECT.ouvert && !estManette) lectOuvrir(false);
  var joue = !!(f && f.on && !f.pause && !f.bloque);
  btn.classList.toggle("joue", joue);
  btn.classList.toggle("muet", !!(f && f.muet));
  pan.classList.toggle("sp", !!(f && f.source==="spotify"));
  pan.classList.toggle("yt", !!(f && f.source!=="spotify")); btn.classList.toggle("yt", !!(f && f.source!=="spotify"));
  var nom = f ? (f.nom || f.titre || "") : "", art = f ? (f.artiste || "") : "", img = f ? f.image || "" : "";
  $("lectMiniTxt").textContent = f && f.muet ? "Son coupé" : nom ? nom + (art ? " · " + art : "") : "Musique";
  lectImage($("lectMiniImg"), img);
  if(!LECT.ouvert) return;

  ["lectPlay","lectSuiv","lectMuet","lectMoins","lectPlus","lectCurseur","lectAuto"].forEach(function(id){ $(id).disabled = !f; });
  $("lectSource").textContent = !f ? "Musique de fond" : f.source==="spotify" ? "● Spotify" : "▶ YouTube";
  var aide = $("lectAide");
  if(!f){
    $("lectTitre").textContent = "Pas de musique";
    $("lectArtiste").textContent = estManette ? "La télé n'est pas connectée, ou elle a une ancienne version du site : recharge-la." : "";
    lectImage($("lectImg"), ""); $("lectFlou").style.backgroundImage = "";
    aide.hidden = true; return;
  }
  $("lectTitre").textContent = nom || (f.on ? "Musique de fond" : "Musique pas encore lancée");
  $("lectArtiste").textContent = art;
  lectImage($("lectImg"), img);
  $("lectImgVide").hidden = !!img;
  $("lectFlou").style.backgroundImage = img ? 'url("'+img+'")' : "";
  aide.hidden = !(f.bloque && !f.pause);
  aide.textContent = estManette ? "La télé attend un appui sur son écran pour lancer le son." : "Touche l'écran pour lancer le son.";

  var enPause = !f.on || !!f.pause;
  $("lectPlayIc").textContent = enPause ? "▶" : "❚❚";
  $("lectPlay").setAttribute("aria-label", enPause ? "Lecture" : "Pause");
  $("lectPlay").setAttribute("data-a", enPause ? "play" : "pause");
  $("lectMuet").textContent = f.muet ? "🔇" : "🔈";
  $("lectMuet").classList.toggle("actif", !!f.muet);
  $("lectMuet").setAttribute("aria-label", f.muet ? "Remettre le son" : "Couper le son");
  $("lectAuto").classList.toggle("actif", f.mode!=="manuel" && !f.muet);
  if(!LECT.glisse) $("lectCurseur").value = f.muet ? 0 : (f.vol||0);
  lectCurseurCouleur();
  $("lectVolTxt").textContent = f.muet ? "Son coupé" : f.mode==="manuel" ? "Volume " + f.vol + " %" : "Auto · " + f.vol + " % · suit le jeu";
  lectAvance();
}
function lectImage(el, src){
  if(!src){ el.hidden = true; el.removeAttribute("src"); return; }
  if(el.getAttribute("src")!==src){ el.onerror = function(){ el.hidden = true; }; el.src = src; }
  el.hidden = false;
}
function lectAvance(){
  var f = LECT.f; if(!f || !LECT.ouvert) return;
  var pos = f.pos||0, dur = f.dur||0;
  if(estManette && f.on && !f.pause) pos += (Date.now() - LECT.recu)/1000;
  if(dur) pos = Math.min(pos, dur);
  $("lectAvance").style.width = dur ? (100*pos/dur).toFixed(1)+"%" : "0%";
  $("lectPos").textContent = lectHeure(pos); $("lectDur").textContent = dur ? lectHeure(dur) : "–:––";
}
function lectCurseurCouleur(){ var c = $("lectCurseur"); c.style.setProperty("--p", c.value + "%"); }

$("lectBtn").onclick = function(e){ e.stopPropagation(); lectOuvrir(!LECT.ouvert); };
$("lectFermer").onclick = function(){ lectOuvrir(false); };
$("lectPlay").onclick = function(){ lectEnvoyer($("lectPlay").getAttribute("data-a")||"pause"); };
$("lectSuiv").onclick = function(){ lectEnvoyer("suivant"); };
$("lectMuet").onclick = function(){ lectEnvoyer("muet"); };
$("lectAuto").onclick = function(){ lectEnvoyer("auto"); };
function lectPas(d){
  var f = LECT.f; if(!f) return;
  var v = Math.max(0, Math.min(100, Math.round(((f.muet ? 0 : f.vol)||0)/10)*10 + d));
  $("lectCurseur").value = v; lectCurseurCouleur(); $("lectVolTxt").textContent = "Volume " + v + " %";
  lectEnvoyer("vol", v);
}
$("lectMoins").onclick = function(){ lectPas(-10); };
$("lectPlus").onclick = function(){ lectPas(10); };
/* le curseur : envoi au plus toutes les 0,25 s pendant qu'on glisse */
$("lectCurseur").addEventListener("input", function(e){
  LECT.glisse = true; lectCurseurCouleur(); var now = Date.now();
  $("lectVolTxt").textContent = "Volume " + e.target.value + " %";
  if(now - LECT.dernier > 250){ LECT.dernier = now; lectEnvoyer("vol", +e.target.value); }
});
$("lectCurseur").addEventListener("change", function(e){ lectEnvoyer("vol", +e.target.value); setTimeout(function(){ LECT.glisse = false; }, 600); });
/* fermer : Échap, ou un appui en dehors du panneau */
document.addEventListener("keydown", function(e){ if(e.key==="Escape" && LECT.ouvert) lectOuvrir(false); });
document.addEventListener("pointerdown", function(e){
  if(!LECT.ouvert) return;
  var p = $("lectPan"), b = $("lectBtn");
  if(!p.contains(e.target) && !b.contains(e.target)) lectOuvrir(false);
  else lectGarderOuvert();
});
/* la télé met à jour sa pastille et l'avancement ; le téléphone fait avancer la barre entre deux messages */
setInterval(function(){ if(!estManette) lectMaj(); else lectAvance(); }, 1000);
if(estManette) lectDessiner(); else lectMaj();
