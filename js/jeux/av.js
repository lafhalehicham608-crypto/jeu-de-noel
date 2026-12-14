/* Le Jeu de Noël · Mini-jeu : Action ou vérité
   Une table, une bouteille qui tourne, Lui, Elle et 3 personnages fictifs. Les gages sont DANS le jeu :
   pas de roue ni de gage après. Celui dont c'est le tour donne, la bouteille désigne qui reçoit.
   Les textes des gages sont chiffrés (js/jeux/av-pack.js) : illisibles sans le code d'accès. */
"use strict";
var AV_NB_TOURS = 10;
/* prénoms des personnages fictifs (tirés au hasard à chaque partie) */
var AV_NOMS = {f:["Inès","Jade","Camille","Nora","Manon","Chloé","Yasmine","Emma","Louise"],
               m:["Karim","Lucas","Nathan","Sofiane","Hugo","Mehdi","Enzo","Bilal","Tom"]};
var AV_PEAUX = ["#f6d3b8","#eac09a","#d7a27a","#b97c55","#8d5a3b"];
var AV_CHEVEUX = ["#1d1512","#3a2418","#6b3f22","#a0632e","#d9b26a","#2a2a35"];
var AV_HAUTS = ["#e0475d","#2e8a6e","#d99a2b","#4e5fd6","#c2457f","#2f2f3a","#7b4fd1"];
/* réponses des personnages fictifs quand ils prennent Vérité */
var AV_REPONSES = ["Ça, je le garde pour moi… 😏","Je rougis rien qu'à y penser.","Pas devant tout le monde !","Disons que… c'est compliqué 😳",
  "Demande-moi plus tard 😉","La réponse est dans mes yeux.","Trop facile : un dîner aux chandelles.","Joker ! … non ? Bon, d'accord : oui.",
  "Je dirai juste : wow.","Tu veux vraiment savoir ? 🙈"];
var AV_PRIVE = null, avChargement = false;
/* gages : chiffrés dans js/jeux/av-pack.js, ouverts avec la clé de la banque (tirée du code d'accès) */
function avCharger(){
  if(AV_PRIVE || avChargement || typeof AV_PACK==="undefined" || typeof CLE==="undefined" || !CLE || !window.crypto || !crypto.subtle) return;
  avChargement = true;
  var b64 = function(x){ return Uint8Array.from(atob(x), function(ch){ return ch.charCodeAt(0); }); };
  crypto.subtle.digest("SHA-256", new TextEncoder().encode("av:"+CLE))
    .then(function(h){ return crypto.subtle.importKey("raw", h, "AES-GCM", false, ["decrypt"]); })
    .then(function(k){ return crypto.subtle.decrypt({name:"AES-GCM", iv:b64(AV_PACK.iv)}, k, b64(AV_PACK.ct)); })
    .then(function(buf){
      var x = JSON.parse(new TextDecoder().decode(buf)), tab = function(a){ return Array.isArray(a) ? a : []; };
      AV_PRIVE = {
        actions: tab(x.actions).map(function(a){ return {t:String(a.t||""), anim:String(a.anim||"")}; }).filter(function(a){ return a.t; }),
        verites: tab(x.verites).map(String).filter(Boolean),
        provocs: tab(x.provocs).map(String).filter(Boolean)
      };
    }).catch(function(){}).then(function(){ avChargement = false; });
}
function avPaquet(J, cle, liste){
  if(!J.paquets[cle] || !J.paquets[cle].length) J.paquets[cle] = melange(liste);
  return J.paquets[cle].pop();
}
/* ---------- Personnages fictifs dessinés (SVG) ---------- */
var AV_COIFFURES = {
  m:[
    {avant:"M32,58 C30,30 48,22 62,22 C80,22 92,34 88,58 C84,44 76,38 60,38 C46,38 38,44 32,58Z"},
    {boucles:[[36,44,9],[44,32,10],[58,26,11],[72,28,10],[84,38,9],[88,50,7],[32,54,7]]},
    {avant:"M32,56 C30,32 44,18 66,16 C84,16 94,30 88,56 C84,42 74,36 60,36 C48,36 38,42 32,56Z M50,26 C56,8 78,6 84,20 C72,15 62,18 50,26Z"}
  ],
  f:[
    {arriere:"M30,60 C26,30 44,20 60,20 C78,20 94,30 90,60 L95,114 C80,121 40,121 25,114Z", avant:"M32,58 C30,30 50,20 64,22 C82,24 92,38 88,58 C80,40 66,34 52,40 C44,44 36,50 32,58Z"},
    {arriere:"M28,62 C24,30 44,20 60,20 C78,20 96,30 92,62 L92,88 C84,92 36,92 28,88Z", avant:"M32,52 C32,30 48,22 60,22 C74,22 88,30 88,52 C78,44 42,44 32,52Z"},
    {chignon:[60,17,12], avant:"M32,60 C30,32 46,24 60,24 C76,24 90,32 88,60 C84,44 74,38 60,38 C46,38 36,46 32,60Z"}
  ]
};
function avDessinPerso(p){
  var c = AV_COIFFURES[p.g][p.coif], h = p.cheveux, s = p.peau, o = [];
  o.push('<svg class="av-svg" viewBox="0 0 120 140" aria-hidden="true">');
  if(c.arriere) o.push('<path d="'+c.arriere+'" fill="'+h+'"/>');
  if(c.chignon) o.push('<circle cx="'+c.chignon[0]+'" cy="'+c.chignon[1]+'" r="'+c.chignon[2]+'" fill="'+h+'"/>');
  o.push('<path d="M12,140 C14,112 36,100 60,100 C84,100 106,112 108,140Z" fill="'+p.haut+'"/>');
  o.push('<path d="M46,100 Q60,114 74,100" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="2"/>');
  o.push('<rect x="51" y="84" width="18" height="20" rx="6" fill="'+s+'"/>');
  o.push('<ellipse cx="31" cy="64" rx="5" ry="7" fill="'+s+'"/><ellipse cx="89" cy="64" rx="5" ry="7" fill="'+s+'"/>');
  o.push('<ellipse cx="60" cy="60" rx="29" ry="33" fill="'+s+'"/>');
  if(c.avant) o.push('<path d="'+c.avant+'" fill="'+h+'"/>');
  if(c.boucles) c.boucles.forEach(function(b){ o.push('<circle cx="'+b[0]+'" cy="'+b[1]+'" r="'+b[2]+'" fill="'+h+'"/>'); });
  /* sourcils, yeux (normaux / clin d'œil / cœurs), joues, bouches */
  o.push('<path class="av-sourcils" d="M42,52 Q49,48 55,51 M65,51 Q71,48 78,52" fill="none" stroke="'+h+'" stroke-width="2.6" stroke-linecap="round"/>');
  o.push('<g class="av-yeux"><ellipse cx="49" cy="62" rx="3.2" ry="4.2" fill="#1b1420"/><ellipse cx="71" cy="62" rx="3.2" ry="4.2" fill="#1b1420"/><circle cx="50.2" cy="60.6" r="1.1" fill="#fff"/><circle cx="72.2" cy="60.6" r="1.1" fill="#fff"/></g>');
  o.push('<g class="av-clin"><ellipse cx="49" cy="62" rx="3.2" ry="4.2" fill="#1b1420"/><path d="M66,63 Q71,58 76,63" fill="none" stroke="#1b1420" stroke-width="2.4" stroke-linecap="round"/></g>');
  var coeur = function(x, y){ return '<path transform="translate('+x+' '+y+') scale(.42)" d="M0,6 C-10,-6 -22,4 0,20 C22,4 10,-6 0,6Z" fill="#ff3b6b"/>'; };
  o.push('<g class="av-coeurs">'+coeur(49,57)+coeur(71,57)+'</g>');
  o.push('<g class="av-joues"><ellipse cx="43" cy="73" rx="6" ry="3.6" fill="#ff6b8a"/><ellipse cx="77" cy="73" rx="6" ry="3.6" fill="#ff6b8a"/></g>');
  var levres = p.g==="f" ? "#c2405a" : "#8a3b3b";
  o.push('<path class="av-sourire" d="M51,76 Q60,84 69,76" fill="none" stroke="'+levres+'" stroke-width="2.6" stroke-linecap="round"/>');
  o.push('<ellipse class="av-bisou" cx="62" cy="78" rx="3.6" ry="4.4" fill="'+levres+'"/>');
  o.push('<path class="av-rire" d="M50,75 Q60,90 70,75Z" fill="#5a1a26"/>');
  o.push('</svg>');
  return o.join("");
}
/* ---------- Partie ---------- */
function avNouveauxPersos(){
  var genres = melange(["f","m", Math.random()<0.5 ? "f" : "m"]), pris = {}, out = [];
  genres.forEach(function(g, i){
    var nom; do { nom = AV_NOMS[g][rnd(AV_NOMS[g].length)]; } while(pris[nom]); pris[nom] = 1;
    out.push({k:"p"+i, nom:nom, g:g, coif:rnd(3), peau:AV_PEAUX[rnd(AV_PEAUX.length)], cheveux:AV_CHEVEUX[rnd(AV_CHEVEUX.length)], haut:AV_HAUTS[(i*2+rnd(3))%AV_HAUTS.length]});
  });
  return out;
}
/* places autour de la table (angle en degrés, 0 = en haut, sens des aiguilles) */
var AV_ANGLES = {b:216, p0:288, p1:0, p2:72, v:144};
function actionVerite(){
  avCharger();
  var persos = avNouveauxPersos();
  var sieges = [{k:"b", nom:S.noms.b, g:"m", reel:true}, persos[0], persos[1], persos[2], {k:"v", nom:S.noms.v, g:"f", reel:true}];
  S.jeu = {id:"av", phase:"tourne", tour:1, nb:AV_NB_TOURS, sieges:sieges, donneur:rnd(5), receveur:-1, angle:0,
           type:null, texte:"", anim:"", perso:null, reponse:"", refus:false, paquets:{}, bilan:{b:{fait:0,bois:0}, v:{fait:0,bois:0}}};
  montrer("av");
  avConstruire();
  plus_tard(avTourner, 900);
}
function avSiege(i){ return S.jeu.sieges[i]; }
function avConstruire(){
  var J = S.jeu, box = $("avSieges"); box.innerHTML = "";
  J.sieges.forEach(function(p, i){
    var a = AV_ANGLES[p.k]*Math.PI/180, d = el("div","av-siege "+(p.reel ? "reel c"+p.k : "pnj")+(Math.cos(a)>0 ? " haut" : ""));
    d.id = "avS"+i; d.style.left = (50 + Math.sin(a)*40)+"%"; d.style.top = (50 - Math.cos(a)*40)+"%";
    var fig = el("div","av-fig");
    if(p.reel){
      if(typeof AVATARS!=="undefined" && AVATARS && AVATARS["t"+p.k]){ var im = document.createElement("img"); im.src = AVATARS["t"+p.k]; im.alt = ""; fig.appendChild(im); }
      else fig.appendChild(el("span","av-initiale",(p.nom||"?").charAt(0).toUpperCase()));
    } else fig.innerHTML = avDessinPerso(p);
    d.appendChild(fig);
    d.appendChild(el("div","av-verre"));
    d.appendChild(el("b","av-nom",p.nom));
    d.appendChild(el("div","av-fx"));
    var bulle = el("div","av-bulle"); bulle.id = "avBulle"+i; bulle.hidden = true; d.appendChild(bulle);
    box.appendChild(d);
  });
  $("avBouteille").style.transform = "translate(-50%,-50%) rotate(0deg)";
  avRendre();
}
/* tirage pondéré : Lui et Elle reçoivent plus souvent que les personnages */
function avTirerReceveur(J){
  var donneurReel = avSiege(J.donneur).reel, poids = J.sieges.map(function(p, i){
    if(i===J.donneur) return 0;
    if(p.reel) return 4;
    return donneurReel ? 1.6 : 0.7;
  });
  var tot = poids.reduce(function(a, b){ return a+b; }, 0), r = Math.random()*tot;
  for(var i=0;i<poids.length;i++){ r -= poids[i]; if(r<=0) return i; }
  return poids.length-1;
}
function avTourner(){
  var J = S.jeu; if(!J || J.id!=="av") return;
  J.phase = "tourne"; J.receveur = avTirerReceveur(J); J.type = null; J.texte = ""; J.anim = ""; J.perso = null; J.reponse = ""; J.refus = false;
  avNettoyerAnims();
  var cible = AV_ANGLES[avSiege(J.receveur).k], base = J.angle - (J.angle % 360);
  var fin = base + 360*(3 + rnd(2)) + cible + (Math.random()*16-8), D = 3400;
  var b = $("avBouteille");
  b.getAnimations().forEach(function(a){ a.cancel(); });
  b.animate([{transform:"translate(-50%,-50%) rotate("+J.angle+"deg)"}, {transform:"translate(-50%,-50%) rotate("+fin+"deg)"}],
            {duration:D, easing:"cubic-bezier(.12,.6,.18,1)", fill:"forwards"});
  J.angle = fin;
  for(var i=0;i<16;i++) (function(i){ plus_tard(function(){ bip(700 + (i%2)*90, 0.02, 0.03); }, 60 + i*i*12); })(i);
  avRendre(); diffuser();
  plus_tard(function(){
    if(S.jeu!==J) return;
    b.getAnimations().forEach(function(a){ a.commitStyles && a.commitStyles(); a.cancel(); });
    b.style.transform = "translate(-50%,-50%) rotate("+fin+"deg)";
    bip(990, 0.1, 0.06); plus_tard(function(){ bip(1320, 0.18, 0.06); }, 110);
    J.phase = "choix"; avRendre(); diffuser();
    if(!avSiege(J.receveur).reel || (S.cpu && avSiege(J.receveur).k===S.cpu))
      plus_tard(function(){ if(S.jeu===J && J.phase==="choix") avChoisir(avSiege(J.receveur).k, Math.random()<0.65 ? "action" : "verite", true); }, 1700);
  }, D + 150);
}
/* le receveur choisit action ou vérité */
function avChoisir(side, c, auto){
  var J = S.jeu; if(!J || J.id!=="av" || J.phase!=="choix") return;
  var r = avSiege(J.receveur); if(!auto && side!==r.k) return;
  if(c!=="action" && c!=="verite") return;
  J.type = c; J.phase = "gage"; bip(880, 0.08, 0.05);
  avRendre(); diffuser();
  var d = avSiege(J.donneur);
  /* un personnage fictif (ou le CPU) donne tout seul ; un vrai joueur écrit ou tire au hasard sur son téléphone */
  if(!d.reel || (S.cpu && d.k===S.cpu)) plus_tard(function(){ if(S.jeu===J && J.phase==="gage") avTirer(); }, 1900);
}
/* remplace [Perso], l'autre et les accords {p:…|…} (perso), {r:…|…} (receveur), {a:…|…} (l'autre) */
function avAccorder(t, r, autreP, perso){
  var choix = function(g, a, b){ return g==="f" ? b : a; };
  t = t.replace(/\{([pra]):([^|}]*)\|([^}]*)\}/g, function(_, q, a, b){
    var g = q==="p" ? (perso ? perso.g : "m") : q==="r" ? r.g : (autreP ? autreP.g : "m");
    return choix(g, a, b);
  });
  if(perso) t = t.replace(/\[Perso\]/g, perso.nom);
  if(autreP){
    var n = autreP.nom, voy = /^[aeiouyéèêhâî]/i.test(n);
    t = t.replace(/\b(de|que) l'autre\b/g, function(_, m){ return voy ? m.charAt(0)+(m==="que" ? "u" : "")+"'"+n : m+" "+n; })
         .replace(/\b[lL]'autre\b/g, n);
  }
  return t;
}
function avTirer(){
  var J = S.jeu; if(!J || J.id!=="av" || J.phase!=="gage") return;
  var r = avSiege(J.receveur), d = avSiege(J.donneur), P = AV_PRIVE || {actions:[], verites:[], provocs:[]};
  /* « l'autre » : pour Lui ou Elle, c'est son ou sa partenaire ; pour un personnage, c'est celui qui donne */
  var autreP = r.reel ? avSiege(r.k==="b" ? 4 : 0) : d;
  var pnjs = J.sieges.filter(function(p){ return !p.reel; });
  if(J.type==="verite"){
    J.texte = P.verites.length ? avPaquet(J, "v", P.verites) : "Quel est ton plus grand rêve à deux ?";
    J.anim = "";
  } else {
    var anims = P.actions.filter(function(a){ return a.anim; });
    if(!r.reel){
      var a = anims.length ? avPaquet(J, "a*", anims) : {t:"Bois une gorgée cul sec.", anim:"boit"};
      J.texte = a.t; J.anim = a.anim;
    } else if(P.provocs.length && Math.random() < (d.reel ? 0.3 : 0.5)){
      J.type = "provoc";
      J.perso = !d.reel && Math.random()<0.6 ? d : pnjs[rnd(pnjs.length)];
      J.texte = avPaquet(J, "p", P.provocs);
    } else {
      var b = P.actions.length ? avPaquet(J, "a", P.actions) : {t:"Bois une gorgée cul sec.", anim:"boit"};
      J.texte = b.t; J.anim = b.anim;
    }
  }
  J.texte = avAccorder(J.texte, r, autreP, J.perso);
  avMontrerGage();
}
function avEcrit(side, t){
  var J = S.jeu; if(!J || J.id!=="av" || J.phase!=="gage" || side!==avSiege(J.donneur).k) return;
  t = String(t||"").trim().slice(0, 220); if(!t) return;
  J.texte = t; J.anim = ""; avMontrerGage();
}
function avMontrerGage(){
  var J = S.jeu; J.phase = "fait";
  bip(660, 0.1, 0.05); plus_tard(function(){ bip(990, 0.14, 0.05); }, 120);
  avRendre(); diffuser();
  var r = avSiege(J.receveur);
  if(!r.reel) plus_tard(function(){ avJouerPnj(J); }, 1400);
  else if(S.cpu && r.k===S.cpu) plus_tard(function(){ if(S.jeu===J && J.phase==="fait") avFin(r.k, Math.random()<0.8); }, 2600);
}
/* un personnage fictif fait son gage (ou boit) */
function avJouerPnj(J){
  if(S.jeu!==J || J.phase!=="fait") return;
  var r = avSiege(J.receveur), s = $("avS"+J.receveur), refuse = Math.random()<0.12;
  J.refus = refuse;
  if(refuse){ avAnim(s, "boit"); avBulle(J.receveur, "Non non non… je bois !"); }
  else if(J.type==="verite"){ avAnim(s, Math.random()<0.5 ? "rougit" : "rit"); J.reponse = AV_REPONSES[rnd(AV_REPONSES.length)]; avBulle(J.receveur, J.reponse); }
  else avAnim(s, J.anim || "victoire");
  avRendre(); diffuser();
  plus_tard(function(){ if(S.jeu===J) avSuivant(); }, 4200);
}
function avAnim(s, nom){
  if(!s) return;
  s.className = s.className.replace(/\banim-\S+/g, "").trim()+" anim-"+nom;
  var fx = s.querySelector(".av-fx"), sym = {bisou:"💋❤️❤️", chante:"♪♫♪", declare:"💍❤️❤️", applaudit:"👏👏", victoire:"✨🎉✨", seduit:"🔥", regard:"❤️❤️", danse:"✨♪", defile:"✨", rougit:"💗", boit:"", rit:"😂", clin:"😉"}[nom] || "";
  if(!fx) return; fx.innerHTML = "";
  Array.from(sym).forEach(function(ch, i){ var e = el("span","", ch); e.style.setProperty("--i", i); e.style.setProperty("--x", (Math.random()*80-40)+"px"); fx.appendChild(e); });
}
function avBulle(i, t){ var b = $("avBulle"+i); if(!b) return; b.textContent = t; b.hidden = false; }
function avNettoyerAnims(){
  document.querySelectorAll("#avSieges .av-siege").forEach(function(s){ s.className = s.className.replace(/\banim-\S+/g, "").trim(); var fx = s.querySelector(".av-fx"); if(fx) fx.innerHTML = ""; });
  document.querySelectorAll("#avSieges .av-bulle").forEach(function(b){ b.hidden = true; });
}
/* Lui ou Elle : c'est fait, ou je bois */
function avFin(side, fait){
  var J = S.jeu; if(!J || J.id!=="av" || J.phase!=="fait") return;
  var r = avSiege(J.receveur); if(side!==r.k) return;
  if(fait){ J.bilan[r.k].fait++; S.st[r.k].fait++; S.tot[r.k].fait++; bip(990, 0.12, 0.06);
    if(J.perso){ var idx = J.sieges.indexOf(J.perso); avAnim($("avS"+idx), Math.random()<0.5 ? "rougit" : "clin"); }
  } else { J.refus = true; J.bilan[r.k].bois++; S.st[r.k].bois++; S.tot[r.k].bois++; if(typeof verreSoiree==="function") verreSoiree(r.k); if(typeof majHud==="function") majHud(); bip(300, 0.25, 0.06); }
  J.phase = "apres"; avRendre(); diffuser();
  plus_tard(function(){ if(S.jeu===J) avSuivant(); }, 1800);
}
function avSuivant(){
  var J = S.jeu; if(!J || J.id!=="av") return;
  if(J.tour >= J.nb){ J.phase = "fin"; avNettoyerAnims(); avRendre(); diffuser(); plus_tard(function(){ if(S.jeu===J) mancheSuivante(); }, 7000); return; }
  J.tour++; J.donneur = (J.donneur + 1) % J.sieges.length;
  avTourner();
}
/* ---------- Affichage télé ---------- */
function avRendre(){
  var J = S.jeu; if(!J || J.id!=="av") return;
  $("avTour").textContent = J.phase==="fin" ? "fin de partie" : "tour "+J.tour+" / "+J.nb;
  J.sieges.forEach(function(p, i){
    var s = $("avS"+i); if(!s) return;
    s.classList.toggle("donne", i===J.donneur && J.phase!=="fin");
    s.classList.toggle("recoit", i===J.receveur && J.phase!=="tourne" && J.phase!=="fin");
  });
  var d = avSiege(J.donneur), r = J.receveur>=0 ? avSiege(J.receveur) : null;
  var qui = $("avQui"), type = $("avType"), txt = $("avTexte"), etat = $("avEtat"), btn = $("avBoutons");
  var nomC = function(p){ return '<b class="'+(p.reel ? "c"+p.k : "pnj")+'">'+echapper(p.nom)+'</b>'; };
  btn.innerHTML = ""; type.className = "av-type"; type.textContent = ""; txt.textContent = ""; txt.className = "av-texte";
  if(J.phase==="fin"){
    qui.innerHTML = "C'est fini !";
    txt.className = "av-texte petit";
    txt.textContent = S.noms.b+" : "+J.bilan.b.fait+" fait"+(J.bilan.b.fait>1?"s":"")+", "+J.bilan.b.bois+" verre"+(J.bilan.b.bois>1?"s":"")+"  ·  "+S.noms.v+" : "+J.bilan.v.fait+" fait"+(J.bilan.v.fait>1?"s":"")+", "+J.bilan.v.bois+" verre"+(J.bilan.v.bois>1?"s":"");
    etat.textContent = "La partie continue dans un instant…";
    return;
  }
  qui.innerHTML = nomC(d)+" donne"+(r && J.phase!=="tourne" ? " à "+nomC(r) : "…");
  if(J.phase==="tourne"){ etat.textContent = "La bouteille tourne…"; return; }
  if(J.phase==="choix"){
    etat.textContent = r.reel ? "Action ou vérité ? Choisis sur ton téléphone." : r.nom+" réfléchit…";
    if(r.reel && !(S.cpu && r.k===S.cpu)) [["action","Action"],["verite","Vérité"]].forEach(function(x){
      var b = el("button","plein av-btn "+x[0], x[1]); b.onclick = function(){ avChoisir(r.k, x[0]); }; btn.appendChild(b);
    });
    return;
  }
  type.textContent = J.type==="verite" ? "Vérité" : J.type==="provoc" ? "Provocation 😈" : "Action";
  type.classList.add(J.type);
  if(J.phase==="gage"){
    etat.textContent = d.reel && !(S.cpu && d.k===S.cpu) ? d.nom+" prépare son gage sur son téléphone…" : d.nom+" cherche une idée… 🤔";
    if(d.reel && !(S.cpu && d.k===S.cpu)){ var bh = el("button","av-btn hasard","🎲 Au hasard"); bh.onclick = function(){ avTirer(); }; btn.appendChild(bh); }
    return;
  }
  txt.textContent = "« "+J.texte+" »";
  if(J.phase==="fait"){
    etat.textContent = r.reel ? "À toi de jouer, "+r.nom+" ! Sinon, tu bois." : "";
    if(r.reel && !(S.cpu && r.k===S.cpu)){
      var b1 = el("button","plein av-btn ok","✓ C'est fait"); b1.onclick = function(){ avFin(r.k, true); };
      var b2 = el("button","av-btn bois","Je bois"); b2.onclick = function(){ avFin(r.k, false); };
      btn.appendChild(b1); btn.appendChild(b2);
    }
    if(!r.reel && J.refus) etat.textContent = r.nom+" préfère boire !";
    return;
  }
  etat.textContent = J.refus ? r.nom+" a bu !" : "Bravo "+r.nom+" ! 🎉";
}
function echapper(t){ return String(t||"").replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }

/* ---------- Téléphones ---------- */
function avResume(){
  var J = S.jeu, d = avSiege(J.donneur), r = J.receveur>=0 ? avSiege(J.receveur) : null;
  return {phase:J.phase, tour:J.tour, nb:J.nb, type:J.type, texte:J.phase==="fait"||J.phase==="apres" ? J.texte : "",
          d:{k:d.k, nom:d.nom, reel:!!d.reel}, r:r ? {k:r.k, nom:r.nom, reel:!!r.reel} : null, refus:J.refus, bilan:J.bilan};
}
function avMsg(m){
  if(!m || !S.jeu || S.jeu.id!=="av") return;
  if(m.a==="choix") avChoisir(m.side, m.c);
  else if(m.a==="hasard"){ if(m.side===avSiege(S.jeu.donneur).k) avTirer(); }
  else if(m.a==="ecrit") avEcrit(m.side, m.t);
  else if(m.a==="fin") avFin(m.side, !!m.fait);
}
function rendreAvManette(z){
  mMontrer("m-av");
  var box = $("mAvCorps"), r = z.r, d = z.d, moiR = r && r.k===COTE, moiD = d.k===COTE;
  var cle = [z.phase, z.tour, z.type, z.texte, r && r.k, d.k, z.refus].join("|");
  if(box.getAttribute("data-k")===cle) return;
  box.setAttribute("data-k", cle); box.innerHTML = "";
  box.appendChild(el("p","m-av-tour", z.phase==="fin" ? "Fin de partie" : "Tour "+z.tour+" / "+z.nb));
  if(z.phase==="fin"){
    var b = z.bilan && z.bilan[COTE] || {fait:0, bois:0};
    box.appendChild(el("p","m-av-q","C'est fini !"));
    box.appendChild(el("p","sub","Toi : "+b.fait+" gage"+(b.fait>1?"s":"")+" fait"+(b.fait>1?"s":"")+", "+b.bois+" verre"+(b.bois>1?"s":"")+"."));
    return;
  }
  if(z.phase==="tourne"){ box.appendChild(el("div","m-av-bouteille","🍾")); box.appendChild(el("p","m-av-q","La bouteille tourne…")); return; }
  var titre = moiR ? "C'est pour toi !" : (moiD ? "Tu donnes à "+r.nom : d.nom+" donne à "+r.nom);
  box.appendChild(el("p","m-av-q"+(moiR ? " moi" : ""), titre));
  if(z.phase==="choix"){
    if(moiR){
      var row = el("div","m-av-choix");
      [["action","Action","🔥"],["verite","Vérité","💬"]].forEach(function(x){
        var bt = el("button","m-av-btn "+x[0]); bt.appendChild(el("span","m-av-ic",x[2])); bt.appendChild(el("b","",x[1]));
        bt.onclick = function(){ envoyer("av", {side:COTE, a:"choix", c:x[0]}); row.querySelectorAll("button").forEach(function(y){ y.disabled = true; }); bt.classList.add("choisi"); };
        row.appendChild(bt);
      });
      box.appendChild(row);
    } else box.appendChild(el("p","sub", r.nom+" choisit : action ou vérité…"));
    return;
  }
  box.appendChild(el("p","m-av-type "+z.type, z.type==="verite" ? "Vérité" : z.type==="provoc" ? "Provocation 😈" : "Action"));
  if(z.phase==="gage"){
    if(moiD && r.reel){
      var ta = el("textarea","m-pa-txt"); ta.rows = 3; ta.maxLength = 220; ta.placeholder = z.type==="verite" ? "Ta question…" : "Ton gage…";
      box.appendChild(ta);
      var ok = el("button","plein m-gros","Envoyer"); ok.onclick = function(){ var t = ta.value.trim(); if(!t) return; ok.disabled = true; envoyer("av", {side:COTE, a:"ecrit", t:t}); };
      var h = el("button","m-gros","🎲 Au hasard"); h.onclick = function(){ h.disabled = true; envoyer("av", {side:COTE, a:"hasard"}); };
      box.appendChild(ok); box.appendChild(h);
    } else if(moiD){
      var g = el("button","plein m-gros","🎲 Donner un gage à "+r.nom); g.onclick = function(){ g.disabled = true; envoyer("av", {side:COTE, a:"hasard"}); };
      box.appendChild(g);
    } else box.appendChild(el("p","sub", d.nom+" prépare le gage…"));
    return;
  }
  box.appendChild(el("p","m-av-texte", "« "+z.texte+" »"));
  if(z.phase==="fait" && moiR){
    var f = el("button","plein m-gros","✓ C'est fait"), bo = el("button","m-gros m-av-bois","Je bois");
    f.onclick = function(){ f.disabled = bo.disabled = true; envoyer("av", {side:COTE, a:"fin", fait:true}); };
    bo.onclick = function(){ f.disabled = bo.disabled = true; envoyer("av", {side:COTE, a:"fin", fait:false}); };
    box.appendChild(f); box.appendChild(bo);
  } else if(z.phase==="apres") box.appendChild(el("p","sub", z.refus ? r.nom+" a bu" : "Bravo "+r.nom+" ! 🎉"));
}
