/* Le Jeu de Noël · Mini-jeu : Dessine-moi
   L'un dessine au doigt sur son téléphone un mot secret, le dessin apparaît en direct sur la télé,
   l'autre devine à voix haute. Le dessinateur appuie sur « Trouvé ! ». On inverse les rôles :
   celui qui a fait deviner le plus vite gagne. */
"use strict";
var DS = {DUREE:75, PRET:4, RATE:90, INDICE1:35, INDICE2:55};
var DS_MOTS = [
  /* Noël */ "sapin","cadeau","Père Noël","renne","traîneau","bonhomme de neige","étoile","boule de Noël","cheminée","chaussette","bougie","sucre d'orge","flocon","lutin","couronne","gui","guirlande","chocolat chaud","bûche","clochette","ange","crèche","calendrier de l'Avent","pain d'épices","feu de cheminée","luge","patin à glace","écharpe","bonnet","moufles","igloo","pingouin","ours polaire","boule à neige",
  /* objets */ "téléphone","lunettes","parapluie","guitare","avion","vélo","voiture","maison","château","fusée","montre","clé","ampoule","ciseaux","appareil photo","valise","ballon","horloge","lit","canapé","télévision","manette","casque","brosse à dents","miroir","échelle","marteau","bougie parfumée","sac à main","talons","couronne de roi","trophée","bateau","ancre","phare","tente","moto",
  /* animaux */ "chat","chien","poisson","girafe","éléphant","serpent","lapin","papillon","escargot","tortue","requin","hibou","cochon","vache","chameau","dauphin","singe","lion","pieuvre","araignée","abeille","flamant rose","crocodile","kangourou","licorne","dragon",
  /* manger, boire */ "pizza","burger","frites","banane","glace","gâteau d'anniversaire","croissant","pastèque","sushi","couscous","tajine","thé à la menthe","ananas","carotte","popcorn","donut","spaghettis","œuf au plat","champagne","cocktail","vodka","café","raisin","cerise",
  /* lieux, nature */ "plage","piscine","montagne","volcan","île déserte","arc-en-ciel","tornade","cascade","désert","forêt","soleil couchant","lune","fusée spatiale","pyramide","tour Eiffel","cinéma","boîte de nuit","fête foraine","grande roue","montagnes russes",
  /* actions */ "danser","dormir","nager","courir","pleurer","rire","éternuer","chanter","cuisiner","conduire","faire du ski","pêcher","jongler","bronzer","faire un selfie","se maquiller",
  /* à deux */ "bisou","câlin","cœur","bague","rendez-vous","bouquet de fleurs","lettre d'amour","dîner aux chandelles","lune de miel","mariage","jaloux","coup de foudre","boîte de chocolats","massage","bain moussant","pyjama","slow","clin d'œil"
];

function dessin(){
  var premier = rnd(2) ? "b" : "v";
  S.jeu = {id:"dessin", ordre:[premier, autre(premier)], tour:0, temps:{b:null, v:null}, mots:{b:null, v:null}, utilises:[], phase:"pret", traits:{}, ordreTraits:[], passe:false};
  montrer("dessin");
  dsBrancherCanvas();
  dsNouveauTour();
}
function dsMot(){
  var J = S.jeu, libres = DS_MOTS.filter(function(m){ return J.utilises.indexOf(m)<0; });
  if(!libres.length){ J.utilises = []; libres = DS_MOTS.slice(); }
  var m = libres[rnd(libres.length)]; J.utilises.push(m); return m;
}
function dsNouveauTour(){
  var J = S.jeu, d = J.ordre[J.tour];
  J.dessinateur = d; J.devineur = autre(d); J.mot = dsMot(); J.passe = false;
  J.traits = {}; J.ordreTraits = []; J.phase = "pret"; J.t0 = performance.now(); J.reste = DS.DUREE;
  $("dsQui").innerHTML = ""; var a = el("span","c"+d, S.noms[d]+" dessine"), b = el("span","c"+J.devineur, S.noms[J.devineur]+" devine");
  $("dsQui").appendChild(a); $("dsQui").appendChild(document.createTextNode("  ·  ")); $("dsQui").appendChild(b);
  $("dsTour").textContent = "Dessin "+(J.tour+1)+" / 2";
  $("dsMessage").hidden = false; $("dsMessage").className = "ds-message";
  $("dsMessage").innerHTML = ""; $("dsMessage").appendChild(el("p","ds-gros c"+d, S.noms[d]+", regarde ton téléphone"));
  $("dsMessage").appendChild(el("p","ds-petit", "Ton mot secret s'affiche. "+S.noms[J.devineur]+" devine à voix haute."));
  dsIndice(); dsDessinerTout();
  bip(660,0.1,0.05);
  diffuser();
  var g = gen;
  plus_tard(function(){ if(g!==gen || S.jeu!==J) return; dsDemarrer(J); }, DS.PRET*1000);
}
function dsDemarrer(J){
  J.phase = "dessine"; J.t0 = performance.now(); $("dsMessage").hidden = true;
  bip(1040,0.2,0.06); diffuser();
  var g = gen, dernier = -1;
  (function tic(){
    if(g!==gen || S.jeu!==J || J.phase!=="dessine") return;
    var e = (performance.now()-J.t0)/1000; J.reste = Math.max(0, DS.DUREE-e);
    dsChrono(J);
    var s = Math.ceil(J.reste);
    if(s!==dernier){ dernier = s; if(s<=10 && s>0) bip(s<=3 ? 880 : 660, 0.05, 0.04); if(s===DS.DUREE-DS.INDICE1 || s===DS.DUREE-DS.INDICE2) { dsIndice(); diffuser(); } if(s%5===0) diffuser(); }
    if(J.reste<=0){ dsFinDessin(J, false); return; }
    requestAnimationFrame(tic);
  })();
}
function dsEcoule(J){ return J.phase==="dessine" ? (performance.now()-J.t0)/1000 : DS.DUREE-J.reste; }
function dsIndice(){
  var J = S.jeu; if(!J || !J.mot) return;
  var e = J.phase==="dessine" ? dsEcoule(J) : 0, nb = e>=DS.INDICE2 ? 2 : e>=DS.INDICE1 ? 1 : 0, vu = 0;
  var txt = J.mot.split("").map(function(ch){
    if(ch===" ") return "   ";
    if(/[-'’]/.test(ch)) return ch;
    var r = vu<nb ? ch.toUpperCase() : "_"; vu++; return r;
  }).join(" ");
  $("dsIndice").textContent = txt;
  $("dsIndiceInfo").textContent = J.mot.replace(/[^A-Za-zÀ-ÿ]/g,"").length+" lettres"+(J.mot.indexOf(" ")>=0 ? " · "+J.mot.split(" ").length+" mots" : "");
}
function dsChrono(J){
  var k = J.reste/DS.DUREE, c = $("dsChrono");
  c.style.setProperty("--k", k.toFixed(3));
  c.classList.toggle("urgent", J.reste<=10);
  $("dsChronoTxt").textContent = Math.ceil(J.reste);
}
/* Actions envoyées par le téléphone du dessinateur */
function dsAction(d){
  var J = S.jeu; if(!J || J.id!=="dessin" || !d || d.side!==J.dessinateur) return;
  if(d.a==="trait" && J.phase==="dessine"){
    var t = J.traits[d.id];
    if(!t){ t = J.traits[d.id] = {c:d.c, w:d.w, pts:[]}; J.ordreTraits.push(d.id); }
    (d.pts||[]).forEach(function(p){ t.pts.push(p); });
    dsDessinerTout();
  } else if(d.a==="annuler"){
    var id = J.ordreTraits.pop(); if(id!=null) delete J.traits[id]; dsDessinerTout();
  } else if(d.a==="effacer"){
    J.traits = {}; J.ordreTraits = []; dsDessinerTout();
  } else if(d.a==="trouve" && J.phase==="dessine"){
    dsFinDessin(J, true);
  } else if(d.a==="passer" && J.phase==="dessine" && !J.passe){
    J.passe = true; J.mot = dsMot(); J.traits = {}; J.ordreTraits = []; dsDessinerTout(); dsIndice();
    J.t0 -= 10*1000;   /* passer le mot coûte 10 secondes */
    bip(300,0.15,0.05); diffuser();
  }
}
function dsFinDessin(J, trouve){
  if(J.phase!=="dessine") return;
  var t = dsEcoule(J); J.phase = "revele";
  J.temps[J.dessinateur] = trouve ? t : DS.RATE; J.mots[J.dessinateur] = J.mot;
  var m = $("dsMessage"); m.hidden = false; m.className = "ds-message revele"+(trouve ? " ok" : " rate"); m.innerHTML = "";
  m.appendChild(el("p","ds-petit", trouve ? S.noms[J.devineur]+" a trouvé !" : "Temps écoulé ! C'était…"));
  m.appendChild(el("p","ds-mot", J.mot));
  m.appendChild(el("p","ds-temps", trouve ? "en "+t.toFixed(1).replace(".",",")+" s" : "pas trouvé"));
  if(trouve){ bip(880,0.1,0.06); plus_tard(function(){ bip(1320,0.25,0.06); }, 110); dsConfettis(); } else { bip(220,0.4,0.06); }
  $("dsIndice").textContent = J.mot.toUpperCase().split("").join(" ");
  diffuser();
  var g = gen;
  plus_tard(function(){
    if(g!==gen || S.jeu!==J) return;
    if(J.tour===0){ J.tour = 1; dsNouveauTour(); return; }
    var a = J.ordre[0], b = J.ordre[1], ta = J.temps[a], tb = J.temps[b];
    if(ta===tb){
      /* égalité (souvent : aucun des deux trouvé) → on rejoue deux nouveaux dessins */
      J.phase = "egal"; m.className = "ds-message"; m.innerHTML = ""; m.appendChild(el("p","ds-gros", "Égalité : on rejoue !")); diffuser();
      plus_tard(function(){ if(g!==gen || S.jeu!==J) return; J.tour = 0; J.temps = {b:null, v:null}; J.ordre.reverse(); dsNouveauTour(); }, 1800);
      return;
    }
    var gagnant = ta<tb ? a : b, perdant = autre(gagnant);
    var f = function(x){ return J.temps[x]>=DS.RATE ? "pas trouvé" : J.temps[x].toFixed(1).replace(".",",")+" s"; };
    J.phase = "fin"; diffuser();
    finManche(perdant, S.noms[gagnant]+" a fait deviner « "+J.mots[gagnant]+" » ("+f(gagnant)+") contre « "+J.mots[perdant]+" » ("+f(perdant)+")");
  }, 3600);
}
function dsConfettis(){
  var box = $("dsPapier"), cols = ["#ffd24a","#ff5a6e","#5ad8ff","#7dff7a","#ff7af2"];
  for(var i=0;i<40;i++){ var c = el("i","ds-confetti"); c.style.left = (Math.random()*100)+"%"; c.style.background = cols[i%cols.length]; c.style.animationDelay = (Math.random()*0.3)+"s"; c.style.setProperty("--dx", ((Math.random()-0.5)*160)+"px"); box.appendChild(c); (function(c){ setTimeout(function(){ c.remove(); }, 2200); })(c); }
}
/* ---------- Dessin sur la télé ---------- */
var dsCv = null;
function dsBrancherCanvas(){
  dsCv = $("cvDessin");
  if(!dsCv.dataset.ok){ dsCv.dataset.ok = "1"; window.addEventListener("resize", function(){ if(S.ecran==="dessin") dsDessinerTout(); }); }
}
function dsDessinerTout(){
  if(!dsCv) return;
  var r = Math.min(window.devicePixelRatio||1, 2), w = Math.round(dsCv.clientWidth*r), h = Math.round(dsCv.clientHeight*r);
  if(!w || !h) return;
  if(dsCv.width!==w || dsCv.height!==h){ dsCv.width = w; dsCv.height = h; }
  var x = dsCv.getContext("2d"); x.clearRect(0,0,w,h);
  var J = S.jeu; if(!J || !J.ordreTraits) return;
  J.ordreTraits.forEach(function(id){ dsTrait(x, J.traits[id], w, h); });
}
function dsTrait(x, t, w, h){
  if(!t || !t.pts.length) return;
  x.strokeStyle = t.c; x.fillStyle = t.c; x.lineCap = "round"; x.lineJoin = "round"; x.lineWidth = Math.max(1, t.w*w);
  var p = t.pts;
  if(p.length===1){ x.beginPath(); x.arc(p[0][0]*w, p[0][1]*h, x.lineWidth/2, 0, Math.PI*2); x.fill(); return; }
  x.beginPath(); x.moveTo(p[0][0]*w, p[0][1]*h);
  for(var i=1;i<p.length-1;i++){ var mx = (p[i][0]+p[i+1][0])/2*w, my = (p[i][1]+p[i+1][1])/2*h; x.quadraticCurveTo(p[i][0]*w, p[i][1]*h, mx, my); }
  x.lineTo(p[p.length-1][0]*w, p[p.length-1][1]*h); x.stroke();
}
function dsResume(){
  var J = S.jeu; if(!J || J.id!=="dessin") return null;
  return {d:J.dessinateur, mot:J.mot, phase:J.phase, reste:Math.round(J.reste), tour:J.tour, passe:J.passe, indice:$("dsIndice").textContent};
}

/* ---------- Téléphone ---------- */
var dsTel = {cle:null, traits:[], courant:null, id:0, c:"#15151a", w:0.012, file:[], minuteur:null, resteRecu:0, recuA:0};
function rendreDessinManette(z){
  mMontrer("m-dessin");
  if(!z) return;
  var moi = z.d===COTE, cle = z.tour+"|"+z.d+"|"+z.mot;
  $("mDsDessin").hidden = !moi; $("mDsDevine").hidden = moi;
  dsTel.resteRecu = z.reste; dsTel.recuA = Date.now(); dsTel.phase = z.phase;
  if(moi){
    $("mDsMot").textContent = z.mot;
    $("mDsConsigne").textContent = z.phase==="pret" ? "Ton mot secret · prépare-toi" : z.phase==="dessine" ? "Dessine ! Pas de lettres ni de chiffres" : z.phase==="revele" ? "Fini !" : "";
    $("mDsTrouve").disabled = z.phase!=="dessine"; $("mDsPasser").disabled = z.phase!=="dessine" || z.passe;
    $("mDsPasser").textContent = z.passe ? "Mot déjà passé" : "Passer le mot (−10 s)";
    if(dsTel.cle!==cle){ dsTel.cle = cle; dsTel.traits = []; dsTel.courant = null; dsTelRedessiner(); }
  } else {
    $("mDsIndice").textContent = z.indice || "";
    $("mDsDevineTxt").textContent = z.phase==="pret" ? "Prépare-toi à deviner…" : z.phase==="dessine" ? "Devine à voix haute !" : z.phase==="revele" ? "C'était : "+z.mot : "";
  }
  if(!dsTel.minuteur) dsTel.minuteur = setInterval(function(){
    if(M.ecran!=="dessin"){ clearInterval(dsTel.minuteur); dsTel.minuteur = null; return; }
    var r = dsTel.phase==="dessine" ? Math.max(0, Math.ceil(dsTel.resteRecu - (Date.now()-dsTel.recuA)/1000)) : dsTel.resteRecu;
    $("mDsChrono").textContent = dsTel.phase==="dessine" ? r+" s" : ""; $("mDsChrono2").textContent = dsTel.phase==="dessine" ? r+" s" : "";
  }, 250);
}
function dsTelRedessiner(){
  var cv = $("mDsCanvas"); if(!cv) return;
  var r = Math.min(window.devicePixelRatio||1, 2), w = Math.round(cv.clientWidth*r), h = Math.round(cv.clientHeight*r);
  if(cv.width!==w || cv.height!==h){ cv.width = w; cv.height = h; }
  var x = cv.getContext("2d"); x.clearRect(0,0,w,h);
  dsTel.traits.forEach(function(t){ dsTrait(x, t, w, h); });
}
function dsEnvoyer(d){ if(room){ d.side = COTE; room.emit("dessin", d).catch(function(){}); } }
(function(){
  var cv = $("mDsCanvas"); if(!cv) return;
  var actif = null, flush = null;
  function pos(e){ var r = cv.getBoundingClientRect(); return [Math.max(0, Math.min(1, (e.clientX-r.left)/r.width)), Math.max(0, Math.min(1, (e.clientY-r.top)/r.height))]; }
  function vider(){ if(!dsTel.courant || !dsTel.file.length) return; dsEnvoyer({a:"trait", id:dsTel.courant.id, c:dsTel.courant.c, w:dsTel.courant.w, pts:dsTel.file.map(function(p){ return [Math.round(p[0]*1000)/1000, Math.round(p[1]*1000)/1000]; })}); dsTel.file = []; }
  cv.addEventListener("pointerdown", function(e){
    if(dsTel.phase!=="dessine") return;
    e.preventDefault(); actif = e.pointerId; try{ cv.setPointerCapture(e.pointerId); }catch(x){}
    dsTel.id++; var t = {id:COTE+Date.now().toString(36)+dsTel.id, c:dsTel.c, w:dsTel.w, pts:[pos(e)]};
    dsTel.courant = t; dsTel.traits.push(t); dsTel.file = [t.pts[0]];
    dsTelRedessiner(); vider();
    flush = setInterval(vider, 70);
  });
  cv.addEventListener("pointermove", function(e){
    if(actif!==e.pointerId || !dsTel.courant) return;
    var p = pos(e), t = dsTel.courant, q = t.pts[t.pts.length-1];
    if(Math.hypot(p[0]-q[0], p[1]-q[1])<0.004) return;
    t.pts.push(p); dsTel.file.push(p);
    var x = cv.getContext("2d"), w = cv.width, h = cv.height;
    x.strokeStyle = t.c; x.lineCap = "round"; x.lineWidth = Math.max(1, t.w*w); x.beginPath(); x.moveTo(q[0]*w, q[1]*h); x.lineTo(p[0]*w, p[1]*h); x.stroke();
  });
  ["pointerup","pointercancel"].forEach(function(ev){ cv.addEventListener(ev, function(e){ if(actif!==e.pointerId) return; actif = null; clearInterval(flush); vider(); dsTel.courant = null; dsTelRedessiner(); }); });
  Array.prototype.forEach.call(document.querySelectorAll("#mDsCouleurs [data-c]"), function(b){
    b.addEventListener("click", function(){ dsTel.c = b.getAttribute("data-c"); Array.prototype.forEach.call(document.querySelectorAll("#mDsCouleurs [data-c]"), function(o){ o.classList.toggle("actif", o===b); }); });
  });
  Array.prototype.forEach.call(document.querySelectorAll("#mDsTailles [data-w]"), function(b){
    b.addEventListener("click", function(){ dsTel.w = +b.getAttribute("data-w"); Array.prototype.forEach.call(document.querySelectorAll("#mDsTailles [data-w]"), function(o){ o.classList.toggle("actif", o===b); }); });
  });
  $("mDsAnnuler").onclick = function(){ if(!dsTel.traits.length) return; dsTel.traits.pop(); dsTelRedessiner(); dsEnvoyer({a:"annuler"}); };
  $("mDsEffacer").onclick = function(){ dsTel.traits = []; dsTelRedessiner(); dsEnvoyer({a:"effacer"}); };
  $("mDsTrouve").onclick = function(){ envoyer("dessin", {a:"trouve", side:COTE}); };
  $("mDsPasser").onclick = function(){ dsTel.traits = []; dsTelRedessiner(); envoyer("dessin", {a:"passer", side:COTE}); };
  window.addEventListener("resize", function(){ if(M && M.ecran==="dessin") dsTelRedessiner(); });
})();
