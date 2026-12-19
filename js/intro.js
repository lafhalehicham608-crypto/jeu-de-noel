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
  /* mode fluide (télés) : pas de zoom lent sur les images ni de neige, juste les fondus */
  var leger = document.documentElement.getAttribute("data-leger")==="1";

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
    d.className = "ij-diapo "+(reduit || leger ? "" : (classe || MOUVEMENTS[i % MOUVEMENTS.length]));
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
    accEntree();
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
    var c = ov.querySelector("#ijNeige"); if(!c || reduit || leger) return;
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

/* ---------- Entrée animée de l'écran « Choisissez vos personnages » (accueil 2) ----------
   1) les deux persos apparaissent en grand au centre  2) ils glissent à leur place
   3) les cartes, le VS, les boutons et le reste arrivent un par un */
var ACC_ENTREE_FAITE = false;
function accEntree(){
  if(ACC_ENTREE_FAITE || estManette) return;
  if(document.documentElement.getAttribute("data-accueil")!=="2" || typeof S==="undefined" || S.ecran!=="accueil") return;
  var verrou = document.getElementById("verrouPrive");
  if(verrou && !verrou.hidden){ setTimeout(accEntree, 300); return; }   /* on attend que le code d'accès soit entré */
  ACC_ENTREE_FAITE = true;
  var acc = document.getElementById("accueil"); if(!acc || !acc.animate) return;
  if(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var vw = innerWidth, vh = innerHeight;
  var visible = function(el){ var r = el.getBoundingClientRect(); return r.width>2 && r.height>2 && getComputedStyle(el).visibility!=="hidden"; };
  var DOUX = "cubic-bezier(.22,1,.36,1)", GLISSE = "cubic-bezier(.76,0,.24,1)";

  /* 1 + 2 : les persos, du grand plan au centre vers leur place */
  var persos = Array.prototype.filter.call(acc.querySelectorAll(".acc-perso"), visible);
  var T_PERSO = 2600;
  persos.forEach(function(el, i){
    var r = el.getBoundingClientRect();
    /* on vise l'image elle-même (le cadre est plus grand qu'elle) */
    var im = Array.prototype.filter.call(el.querySelectorAll("img,svg,canvas,.acc-eboy"), visible)
      .sort(function(x, y){ var a = x.getBoundingClientRect(), b = y.getBoundingClientRect(); return b.width*b.height - a.width*a.height; })[0];
    var ri = im ? im.getBoundingClientRect() : r;
    var cible = (el.classList.contains("b") ? .33 : .67) * vw;
    var s = Math.min(2.2, Math.max(1.05, (vh*.8) / Math.max(ri.height, 1)));
    var cx = r.left + r.width/2, cy = r.top + r.height/2, ix = ri.left + ri.width/2, iy = ri.top + ri.height/2;
    var dx = cible - cx - s*(ix - cx), dy = vh*.52 - cy - s*(iy - cy);
    var grand = "translate("+dx+"px,"+dy+"px) scale("+s+")";
    el.style.zIndex = "5";
    var a = el.animate([
      {transform:grand+" translateY(6%)", opacity:0, filter:"blur(14px) brightness(1.6)", offset:0, easing:DOUX},
      {transform:grand, opacity:1, filter:"blur(0) brightness(1)", offset:.32},
      {transform:grand, opacity:1, filter:"blur(0) brightness(1)", offset:.5, easing:GLISSE},
      {transform:"none", opacity:1, filter:"blur(0) brightness(1)", offset:1}
    ], {duration:T_PERSO, delay:i*160, fill:"backwards"});
    a.onfinish = a.oncancel = function(){ el.style.zIndex = ""; };
  });

  /* 3 : le reste de l'écran, dans l'ordre */
  var t0 = T_PERSO - 250;
  var vagues = [
    [".cp-zone", {opacity:0, transform:"scaleX(.4)"}, 0],
    ["#cpFicheB, .cp-fiche.b", {opacity:0, transform:"translateX(-60px) rotateY(25deg)", filter:"blur(8px)"}, 120],
    ["#cpFicheV, .cp-fiche.v", {opacity:0, transform:"translateX(60px) rotateY(-25deg)", filter:"blur(8px)"}, 120],
    [".cp-vs", {opacity:0, transform:"scale(2.6) skewX(-10deg)", filter:"blur(6px)"}, 420],
    [".acc-sel-titre", {opacity:0, transform:"translateY(-24px)", filter:"blur(6px)"}, 560],
    ["#btnJouer", {opacity:0, transform:"scale(.6)"}, 720],
    [".cp-lock", {opacity:0, transform:"translateY(18px) scale(.8)"}, 860],
    [".cp-change", {opacity:0, transform:"scale(.4) rotate(-90deg)"}, 980],
    [".qr-joueur", {opacity:0, transform:"translateY(40px)"}, 1100],
    [".acc-pied", {opacity:0, transform:"translateY(20px)"}, 1240]
  ];
  var deja = [];
  vagues.forEach(function(v){
    Array.prototype.forEach.call(acc.querySelectorAll(v[0]), function(el){
      if(deja.indexOf(el)>=0 || !visible(el)) return; deja.push(el);
      var depart = Object.assign({}, v[1]), fin = {opacity:1, transform:"none", filter:"none"};
      if(!depart.filter) delete fin.filter;
      /* le VS et les boutons gardent leur propre transformation : on la compose */
      var propre = getComputedStyle(el).transform;
      if(propre && propre!=="none"){ depart.transform = propre+" "+depart.transform; fin.transform = propre; }
      el.animate([depart, fin], {duration:v[0]===".cp-vs" ? 700 : 900, delay:t0 + v[2], easing:v[0]===".cp-vs" ? "cubic-bezier(.34,1.56,.64,1)" : DOUX, fill:"backwards"});
    });
  });
  /* petit éclat doré quand les persos se posent */
  var eclat = document.createElement("div"); eclat.className = "acc-eclat"; acc.appendChild(eclat);
  eclat.animate([{opacity:0},{opacity:.9,offset:.25},{opacity:0}], {duration:1400, delay:T_PERSO-500, easing:"ease-out", fill:"both"}).onfinish = function(){ eclat.remove(); };
}
if(!INTRO) setTimeout(accEntree, 60);
