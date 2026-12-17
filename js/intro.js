/* Le Jeu de Noël · Intro façon jeu vidéo (télé seulement)
   1) « Vodka Games présente »  2) les images défilent (fondu + zoom lent)  3) écran titre « Appuie pour jouer »
   Un appui pendant le défilement passe directement à l'écran titre ; un appui sur l'écran titre ouvre le jeu. */
"use strict";
var INTRO_IMAGES = 12;          /* img/intro/01.webp … 12.webp, dans l'ordre du défilement */
var INTRO_DUREE = 5200;         /* temps d'affichage de chaque image (ms) */
var INTRO_FONDU = 1600;         /* durée du fondu entre deux images (ms) */

var INTRO = (function(){
  if(typeof estManette!=="undefined" && estManette) return null;
  if(typeof modeBanque!=="undefined" && modeBanque) return null;
  if(/[?&]intro=0\b/.test(location.search)) return null;

  var v = typeof VERSION_SITE!=="undefined" ? VERSION_SITE : "";
  var src = function(i){ return "img/intro/"+(i<9 ? "0" : "")+(i+1)+".webp?v="+v; };
  var reduit = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  var ov = document.createElement("div");
  ov.id = "introJeu"; ov.className = "ij phase-logo"; ov.setAttribute("role","dialog"); ov.setAttribute("aria-label","Intro");
  ov.innerHTML =
      '<div class="ij-scene" id="ijScene"></div>'
    + '<div class="ij-voile"></div>'
    + '<div class="ij-barres"><i></i><i></i></div>'
    + '<div class="ij-segments" id="ijSegments"></div>'
    + '<div class="ij-presente"><span>Vodka Games</span><em>présente</em></div>'
    + '<div class="ij-titre">'
    +   '<p class="ij-studio">Vodka Games</p>'
    +   '<h1 class="ij-logo"><span>Le Jeu de Noël</span></h1>'
    +   '<p class="ij-edition">Christmas Edition</p>'
    +   '<p class="ij-start"><span>Appuie pour jouer</span></p>'
    +   '<p class="ij-aide">Clic, Entrée, ou « Jouer » sur ton téléphone</p>'
    + '</div>'
    + '<canvas class="ij-neige" id="ijNeige"></canvas>'
    + '<p class="ij-passer">Appuie pour passer ›</p>';
  document.body.appendChild(ov);
  document.documentElement.classList.add("intro-active");

  var scene = ov.querySelector("#ijScene"), segs = ov.querySelector("#ijSegments");
  for(var k=0;k<INTRO_IMAGES;k++) segs.appendChild(document.createElement("i"));

  /* ---------- chargement des images, une par une, sans bloquer le jeu ---------- */
  var charge = [], attente = {};
  function charger(i){
    if(charge[i] || i>=INTRO_IMAGES) return charge[i];
    charge[i] = new Promise(function(ok){
      var im = new Image(); im.decoding = "async";
      im.onload = function(){ (im.decode ? im.decode() : Promise.resolve()).catch(function(){}).then(function(){ ok(im); }); };
      im.onerror = function(){ ok(null); };
      im.src = src(i);
    });
    return charge[i];
  }

  /* ---------- défilement ---------- */
  var phase = "logo", idx = -1, minuteur = null, fini = false, couche = null;
  var MOUVEMENTS = ["zoom-g","zoom-d","recul","zoom-h","zoom-b","zoom-c"];
  function poser(im, i, classe){
    var d = document.createElement("div");
    d.className = "ij-diapo "+(reduit ? "" : (classe || MOUVEMENTS[i % MOUVEMENTS.length]));
    d.style.setProperty("--duree", (INTRO_DUREE + INTRO_FONDU*2)+"ms");
    d.style.backgroundImage = 'url("'+im.src+'")';
    scene.appendChild(d);
    void d.offsetWidth;
    d.classList.add("on");
    if(couche){ var vieille = couche; vieille.classList.remove("on"); vieille.classList.add("off"); setTimeout(function(){ vieille.remove(); }, INTRO_FONDU+100); }
    couche = d;
  }
  function suivante(){
    if(phase!=="defile") return;
    idx++;
    if(idx>=INTRO_IMAGES){ montrerTitre(); return; }
    charger(idx+1); charger(idx+2);
    charger(idx).then(function(im){
      if(phase!=="defile") return;
      if(!im){ suivante(); return; }
      poser(im, idx);
      Array.prototype.forEach.call(segs.children, function(s, j){ s.className = j<idx ? "fait" : (j===idx ? "en-cours" : ""); });
      segs.children[idx].style.setProperty("--duree", INTRO_DUREE+"ms");
      minuteur = setTimeout(suivante, INTRO_DUREE);
    });
  }

  /* ---------- écran titre : les images continuent doucement derrière, floutées ---------- */
  var tIdx = 0, tMinuteur = null;
  function montrerTitre(){
    if(phase==="titre" || fini) return;
    clearTimeout(minuteur);
    phase = "titre"; ov.className = "ij phase-titre";
    tIdx = idx>=0 && idx<INTRO_IMAGES ? idx : INTRO_IMAGES-1;
    var deja = couche;
    charger(tIdx).then(function(im){ if(im && phase==="titre" && couche===deja && !deja) poser(im, tIdx, "lent"); });
    if(deja){ deja.className = "ij-diapo on lent"; }
    (function boucle(){
      tMinuteur = setTimeout(function(){
        if(phase!=="titre") return;
        tIdx = (tIdx+1) % INTRO_IMAGES;
        charger(tIdx).then(function(im){ if(im && phase==="titre"){ poser(im, tIdx, "lent"); } boucle(); });
        charger((tIdx+1) % INTRO_IMAGES);
      }, 9000);
    })();
    neige();
  }

  function fermer(){
    if(fini) return;
    fini = true; phase = "fin";
    clearTimeout(minuteur); clearTimeout(tMinuteur);
    ov.classList.add("ferme");
    document.documentElement.classList.remove("intro-active");
    window.removeEventListener("keydown", touche, true);
    setTimeout(function(){ ov.remove(); arreterNeige = true; }, 1100);
  }

  /* un appui : passer le défilement, puis ouvrir le jeu */
  var dernierAppui = 0;
  function appui(){
    var t = Date.now(); if(t - dernierAppui < 450) return; dernierAppui = t;
    if(phase==="titre") fermer(); else montrerTitre();
  }
  function touche(e){
    if(fini || e.ctrlKey || e.metaKey || e.altKey || /^(Shift|Control|Alt|Meta|Tab|F\d+)$/.test(e.key)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if(!e.repeat) appui();
  }
  window.addEventListener("keydown", touche, true);
  ov.addEventListener("click", appui);

  /* ---------- neige légère sur l'écran titre ---------- */
  var arreterNeige = false;
  function neige(){
    var c = ov.querySelector("#ijNeige"); if(!c || reduit) return;
    var ctx = c.getContext("2d"), W = 0, H = 0, flocons = [];
    function taille(){ var r = Math.min(window.devicePixelRatio||1, 1.5); W = c.width = innerWidth*r; H = c.height = innerHeight*r; }
    taille(); window.addEventListener("resize", taille);
    for(var i=0;i<90;i++) flocons.push({x:Math.random(), y:Math.random(), r:.6+Math.random()*2.2, v:.0006+Math.random()*.0016, d:Math.random()*6.28});
    (function frame(){
      if(arreterNeige) return;
      ctx.clearRect(0,0,W,H);
      for(var i=0;i<flocons.length;i++){
        var f = flocons[i]; f.y += f.v; f.d += .01; if(f.y>1.02){ f.y = -.02; f.x = Math.random(); }
        var x = (f.x + Math.sin(f.d)*.01)*W, y = f.y*H;
        ctx.globalAlpha = .35 + f.r/5; ctx.beginPath(); ctx.arc(x, y, f.r*(W/1600+.4), 0, 6.283); ctx.fillStyle = "#fff"; ctx.fill();
      }
      requestAnimationFrame(frame);
    })();
  }

  /* ---------- départ : « Vodka Games présente », puis le défilement ---------- */
  charger(0); charger(1);
  setTimeout(function(){
    if(phase!=="logo") return;
    phase = "defile"; ov.className = "ij phase-defile";
    suivante();
  }, reduit ? 600 : 2800);

  return {actif:function(){ return !fini; }, appui:appui, fermer:fermer};
})();
