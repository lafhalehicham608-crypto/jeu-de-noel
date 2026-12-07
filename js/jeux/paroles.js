/* Le Jeu de Noël · Mini-jeu : Connaissez-vous les paroles ?
   La télé joue une chanson (YouTube) et la coupe au bon moment ; chacun écrit la suite sur son téléphone.
   Un point par mot juste, dans l'ordre. Le plus de mots sur 2 chansons gagne.
   Les chansons et leurs paroles sont rangées en privé dans Firestore : salons/<clé>/medias/paroles
   ({chansons:[{id, artiste, titre, son, debut, arret, reponse}]}). Jamais de paroles dans le code : le dépôt est public. */
"use strict";
var PA_MANCHES = 2, PA_TEMPS = 45000, PA_SUITE = 9;
var PAROLES = [], parolesEtat = "chargement", unsubParoles = null;
var PA_TITRES = {"Aya Nakamura":["Djadja","Pookie","Copines","Sucette","Doudou","Jolie nana","Comportement","Oula","Préféré","Hypé","Plus jamais","La dot","Love d'un voyou","Méchante","Baby","Fly","Gangster","Biff","Dégaine","SMS"]};

/* ---------- Données ---------- */
function brancherParoles(){
  if(!db || !CLE) return;
  if(unsubParoles) unsubParoles();
  parolesEtat = "chargement";
  unsubParoles = medias().doc("paroles").onSnapshot(function(d){
    var x = d.exists ? d.data()||{} : {};
    PAROLES = (Array.isArray(x.chansons) ? x.chansons : []).map(function(c){
      return {id:String(c.id||""), artiste:String(c.artiste||""), titre:String(c.titre||""), son:sonId(c.son), debut:+c.debut||0, arret:+c.arret||0, reponse:String(c.reponse||""),
              lrc:String(c.lrc||""), lignes:lireLrc(c.lrc), decalage:+c.decalage||0, duree:+c.duree||0, lrcDuree:+c.lrcDuree||0};
    }).filter(function(c){ return c.id; });
    parolesEtat = "ok"; if(S.ecran==="chansons") rendreChansons();
  }, function(){ parolesEtat = "erreur"; if(S.ecran==="chansons") rendreChansons(); });
}
/* une chanson est jouable avec ses paroles synchronisées (trouvées toutes seules), ou réglée à la main (ancienne façon) */
function chansonOk(c){ return !!(c.son && (paCandidats(c).length || (c.reponse.trim() && c.arret > c.debut))); }
/* paroles synchronisées (format LRC « [01:02.34] texte ») → [[secondes, texte]] */
function lireLrc(lrc){
  var out = [];
  String(lrc||"").split(/\r?\n/).forEach(function(l){
    var m = l.match(/^\[(\d+):(\d+(?:\.\d+)?)\]\s*(.*)$/); if(!m) return;
    out.push([(+m[1])*60 + (+m[2]), m[3].trim()]);
  });
  return out;
}
/* texte d'une ligne sans les « (ah, ah) » d'ambiance */
function ligneNette(t){ return String(t||"").replace(/\([^)]*\)/g, " ").replace(/\s+/g, " ").trim(); }
/* les lignes où l'on peut couper : ni trop courtes ni trop longues, pas au tout début */
function paCandidats(c){
  var L = c.lignes || [], out = [];
  for(var i=2;i<L.length-1;i++){
    var n = motsParoles(ligneNette(L[i][1])).length;
    if(L[i][0] >= 14 && n >= 3 && n <= 16 && L[i+1][0] - L[i][0] >= 1.2) out.push(i);
  }
  return out;
}
/* une coupure tirée au hasard (les lignes déjà jouées passent en dernier) */
function paCoupe(c){
  var cand = paCandidats(c);
  if(!cand.length) return {id:c.id, artiste:c.artiste, titre:c.titre, son:c.son, debut:c.debut, arret:c.arret, reponse:c.reponse, suite:PA_SUITE};
  var vus = []; try{ vus = JSON.parse(localStorage.getItem("jdn-paroles-lignes") || "[]"); }catch(e){}
  var neuves = cand.filter(function(i){ return vus.indexOf(c.id+":"+i)<0; });
  if(!neuves.length){ vus = vus.filter(function(k){ return k.indexOf(c.id+":")!==0; }); neuves = cand; }
  var i = neuves[rnd(neuves.length)], L = c.lignes, d = c.decalage||0;
  vus.push(c.id+":"+i); try{ localStorage.setItem("jdn-paroles-lignes", JSON.stringify(vus.slice(-400))); }catch(e){}
  /* une ligne très courte : on demande aussi la suivante */
  var fin = i, rep = ligneNette(L[i][1]);
  if(motsParoles(rep).length < 5 && i+2 < L.length && ligneNette(L[i+1][1])){ fin = i+1; rep += " "+ligneNette(L[i+1][1]); }
  var arret = Math.max(0.5, L[i][0] + d - 0.2);
  /* on démarre au début d'une ligne, une vingtaine de secondes avant la coupure */
  var debut = 0;
  for(var k=i-1;k>=0;k--){ if(L[k][0] + d <= arret - 18){ debut = Math.max(0, L[k][0] + d - 0.6); break; } }
  var apres = (L[fin+1] ? L[fin+1][0] : L[fin][0]+5) - L[i][0];
  return {id:c.id, artiste:c.artiste, titre:c.titre, son:c.son, debut:debut, arret:arret, reponse:rep, suite:Math.max(4, Math.min(12, apres + 1.2))};
}
function chansonsJouables(){ return PAROLES.filter(chansonOk); }
/* un jeu peut-il sortir au tirage ? (les paroles demandent au moins une chanson complète) */
function jeuDispo(id){ return id!=="paroles" || chansonsJouables().length>0; }
function sauverChansons(liste){ return medias().doc("paroles").set({chansons:liste}); }

/* « 1:05.5 » ou « 65 » → secondes ; et l'inverse */
function lireTemps(t){
  t = String(t||"").trim().replace(",", "."); if(!t) return 0;
  var p = t.split(":"), s = 0;
  for(var i=0;i<p.length;i++){ var n = parseFloat(p[i]); if(isNaN(n)) return NaN; s = s*60 + n; }
  return Math.round(s*10)/10;
}
function ecrireTemps(s){
  s = Math.max(0, +s||0); var m = Math.floor(s/60), r = s - m*60;
  var rs = (Math.round(r*10)/10).toFixed(r%1 ? 1 : 0);
  return m+":"+(r<10 ? "0" : "")+rs;
}

/* ---------- Comparaison des paroles : mots dans l'ordre, petites fautes tolérées ---------- */
function motsParoles(t){
  return String(t||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[’'`´\-]/g, " ").replace(/[^a-z0-9\s]/g, "").split(/\s+/).filter(Boolean);
}
function ecart(a, b){
  if(Math.abs(a.length-b.length)>2) return 9;
  var d = []; for(var i=0;i<=a.length;i++){ d[i] = [i]; } for(var j=0;j<=b.length;j++) d[0][j] = j;
  for(i=1;i<=a.length;i++) for(j=1;j<=b.length;j++) d[i][j] = Math.min(d[i-1][j]+1, d[i][j-1]+1, d[i-1][j-1]+(a[i-1]===b[j-1] ? 0 : 1));
  return d[a.length][b.length];
}
function motEgal(a, e){ if(a===e) return true;
  /* élisions : « j » vaut « je », « t » vaut « te » ou « tu »… */
  if((e.length===1 && a.length<=3 && a.charAt(0)===e) || (a.length===1 && e.length<=3 && e.charAt(0)===a)) return true;
  var k = ecart(a, e); return (e.length>=4 && k<=1) || (e.length>=8 && k<=2); }
/* renvoie {mots:[[mot tapé, juste]], pts, total} ; on ne regarde que les premiers mots tapés (pas de liste à rallonge) */
function noterParoles(tape, attendu){
  var brut = String(tape||"").trim().split(/\s+/).filter(Boolean);
  var A = motsParoles(tape), E = motsParoles(attendu), n = A.length, m = E.length;
  var lim = Math.min(n, m+3), L = [];
  for(var i=0;i<=lim;i++){ L[i] = []; for(var j=0;j<=m;j++) L[i][j] = 0; }
  for(i=lim-1;i>=0;i--) for(j=m-1;j>=0;j--) L[i][j] = motEgal(A[i], E[j]) ? L[i+1][j+1]+1 : Math.max(L[i+1][j], L[i][j+1]);
  var bons = {}; i = 0; j = 0;
  while(i<lim && j<m){ if(motEgal(A[i], E[j])){ bons[i] = 1; i++; j++; } else if(L[i+1][j]>=L[i][j+1]) i++; else j++; }
  /* les mots affichés : ceux tapés, avec leur ponctuation (même découpage quand c'est possible) */
  var aff = brut.length===n ? brut : A;
  return {mots:aff.slice(0, Math.max(lim, Math.min(aff.length, 40))).map(function(w, k){ return [w, !!bons[k]]; }), pts:L[0] ? L[0][0] : 0, total:m};
}

/* ---------- Le lecteur de la télé (caché : une vidéo « lyrics » montrerait la réponse) ---------- */
var paLecteur = null, paLecteurId = "", paSuivi = null, paBloqueT = null;
function paArreter(detruire){
  if(paSuivi){ clearInterval(paSuivi); paSuivi = null; }
  clearTimeout(paBloqueT);
  if(paLecteur){ try{ detruire ? paLecteur.destroy() : paLecteur.pauseVideo(); }catch(e){} }
  if(detruire){ paLecteur = null; paLecteurId = ""; var z = $("paLecteur"); if(z) z.innerHTML = ""; }
  $("paroles").classList.remove("joue");
}
/* joue c.son de « de » à « jusqua » (secondes), puis appelle fin() */
function paLire(c, de, jusqua, fin){
  var J = S.jeu; paArreter(false);
  function suivre(){
    if(paSuivi) clearInterval(paSuivi);
    paSuivi = setInterval(function(){
      if(S.jeu!==J || S.ecran!=="paroles"){ paArreter(true); return; }
      var t = 0, st = -1; try{ t = paLecteur.getCurrentTime(); st = paLecteur.getPlayerState(); }catch(e){}
      var joue = st===1; $("paroles").classList.toggle("joue", joue);
      if(joue){ $("paPlay").hidden = true; clearTimeout(paBloqueT); }
      if(t >= jusqua - 0.04 && st!==3){ paArreter(false); fin(); }
    }, 40);
    clearTimeout(paBloqueT);
    paBloqueT = setTimeout(function(){
      if(S.jeu!==J) return; var st = -1; try{ st = paLecteur.getPlayerState(); }catch(e){}
      if(st!==1){ $("paPlay").hidden = false; J.msg = "La télé bloque le son : appuie sur « Lancer le son »."; rendreParoles(); }
    }, 4500);
  }
  sonChargerApi(function(err){
    if(S.jeu!==J) return;
    if(err){ paErreur(SON_ERREURS[err]); return; }
    if(paLecteur && paLecteurId===c.son){ try{ paLecteur.seekTo(de, true); paLecteur.playVideo(); }catch(e){} suivre(); return; }
    paArreter(true);
    var cible = el("div"); cible.id = "paCible"; $("paLecteur").appendChild(cible);
    paLecteurId = c.son;
    paLecteur = new YT.Player("paCible", {videoId:c.son, width:"200", height:"113",
      playerVars:{autoplay:1, start:Math.floor(de), controls:0, rel:0, playsinline:1, modestbranding:1, fs:0, iv_load_policy:3, disablekb:1},
      events:{
        onReady:function(ev){ if(S.jeu!==J) return; try{ ev.target.unMute(); ev.target.setVolume(100); ev.target.seekTo(de, true); ev.target.playVideo(); }catch(e){} suivre(); },
        onError:function(ev){ if(S.jeu!==J) return; paErreur(SON_ERREURS[ev.data] || "Cette vidéo ne peut pas être lue ("+ev.data+")."); }
      }});
  });
}
$("paPlay").onclick = function(){ try{ if(paLecteur) paLecteur.playVideo(); }catch(e){} var J = S.jeu; if(J && J.id==="paroles"){ J.msg = ""; rendreParoles(); } };
function paErreur(msg){
  var J = S.jeu; if(!J || J.id!=="paroles") return;
  paArreter(true);
  /* chanson illisible : on passe à la suivante sans la compter */
  J.msg = "⚠ "+msg+" · chanson suivante…"; J.phase = "erreur"; rendreParoles(); diffuser();
  J.liste.splice(J.n-1, 1); J.n--;
  plus_tard(function(){ if(J.n < J.liste.length) paChanson(); else paFin(); }, 3500);
}

/* ---------- Le jeu ---------- */
function paroles(){
  var dispo = chansonsJouables();
  S.jeu = {id:"paroles", liste:[], n:0, score:{b:0, v:0}, temps:{b:0, v:0}, phase:"vide", msg:""};
  montrer("paroles");
  if(!dispo.length){
    S.jeu.msg = "Aucune chanson prête : ajoute-les dans Banque à gages › Paroles.";
    rendreParoles(); diffuser();
    plus_tard(function(){ if(S.labo) retourLabo(); else roulette("paroles"); }, 4000);
    return;
  }
  /* les chansons pas encore jouées d'abord */
  var vues = []; try{ vues = JSON.parse(localStorage.getItem("jdn-paroles-vues") || "[]"); }catch(e){}
  var neuves = melange(dispo.filter(function(c){ return vues.indexOf(c.id)<0; })), vieilles = melange(dispo.filter(function(c){ return vues.indexOf(c.id)>=0; }));
  S.jeu.liste = neuves.concat(vieilles).slice(0, PA_MANCHES).map(paCoupe);
  if(!neuves.length) vues = [];
  S.jeu.liste.forEach(function(c){ if(vues.indexOf(c.id)<0) vues.push(c.id); });
  try{ localStorage.setItem("jdn-paroles-vues", JSON.stringify(vues.slice(-200))); }catch(e){}
  paChanson();
}
function paChanson(){
  var J = S.jeu; if(!J || J.id!=="paroles") return;
  J.n++; J.c = J.liste[J.n-1]; J.rep = {b:null, v:null}; J.t = {b:0, v:0}; J.res = null; J.msg = "";
  J.phase = "intro"; rendreParoles(); diffuser();
  bip(660, 0.1, 0.05); plus_tard(function(){ bip(880, 0.14, 0.05); }, 140);
  plus_tard(function(){
    J.phase = "ecoute"; rendreParoles(); diffuser();
    paLire(J.c, J.c.debut, J.c.arret, paCoupure);
  }, 2400);
}
/* le son se coupe : à vous d'écrire la suite */
function paCoupure(){
  var J = S.jeu; if(!J || J.id!=="paroles" || J.phase!=="ecoute") return;
  J.phase = "saisie"; J.debutSaisie = Date.now(); J.msg = "";
  bip(330, 0.18, 0.08);
  rendreParoles(); diffuser();
  var barre = $("paBarre"); barre.style.transition = "none"; barre.style.width = "100%"; void barre.offsetWidth;
  barre.style.transition = "width "+(PA_TEMPS/1000)+"s linear"; barre.style.width = "0%";
  var n = J.n;
  plus_tard(function(){ if(S.jeu===J && J.phase==="saisie" && J.n===n) paRevele(); }, PA_TEMPS);
}
function paRepondre(side, texte){
  var J = S.jeu;
  if(!J || J.id!=="paroles" || J.phase!=="saisie" || (side!=="b" && side!=="v") || J.rep[side]!==null) return;
  J.rep[side] = String(texte||"").slice(0, 400);
  J.t[side] = Date.now() - J.debutSaisie;
  bip(990, 0.08, 0.05);
  if(J.rep[autre(side)]!==null) paRevele(); else { rendreParoles(); diffuser(); }
}
function paRevele(){
  var J = S.jeu; J.phase = "revele"; $("paBarre").style.transition = "none";
  J.res = {};
  ["b","v"].forEach(function(s){
    J.res[s] = noterParoles(J.rep[s]||"", J.c.reponse);
    J.score[s] += J.res[s].pts;
    J.temps[s] += J.rep[s]===null ? PA_TEMPS : J.t[s];
  });
  var pb = J.res.b.pts, pv = J.res.v.pts, tot = J.res.b.total;
  J.msg = pb===tot && pv===tot ? "Parfait tous les deux !" : pb===pv ? "Égalité sur cette chanson" : S.noms[pb>pv ? "b" : "v"]+" connaît mieux les paroles !";
  if(pb!==pv) bip(1320, 0.2, 0.07); else bip(700, 0.2, 0.06);
  rendreParoles(); diffuser();
  /* la chanson reprend là où elle s'était arrêtée, pour entendre la bonne réponse */
  var suite = J.c.suite || PA_SUITE;
  paLire(J.c, J.c.arret, J.c.arret + suite, function(){});
  plus_tard(function(){ if(J.n < J.liste.length) paChanson(); else paFin(); }, (Math.max(suite, 7)+1.5)*1000);
}
function paFin(){
  var J = S.jeu; if(!J || J.id!=="paroles") return;
  paArreter(true);
  if(!J.liste.length){ J.msg = "Aucune chanson n'a pu être lue."; rendreParoles(); plus_tard(function(){ if(S.labo) retourLabo(); else roulette("paroles"); }, 3000); return; }
  var b = J.score.b, v = J.score.v, perdant;
  if(b!==v) perdant = b<v ? "b" : "v";
  else if(J.temps.b!==J.temps.v) perdant = J.temps.b>J.temps.v ? "b" : "v";
  else perdant = Math.random()<0.5 ? "b" : "v";
  var g = autre(perdant), mots = function(n){ return n+" mot"+(n>1 ? "s" : ""); };
  finManche(perdant, b===v ? "Égalité à "+mots(b)+" : "+S.noms[g]+" a répondu plus vite" : S.noms[g]+" gagne avec "+mots(J.score[g])+" contre "+J.score[perdant]);
}

/* ---------- Affichage télé ---------- */
function rendreParoles(){
  var J = S.jeu; if(!J || J.id!=="paroles") return;
  var c = J.c, z = $("paroles");
  z.setAttribute("data-phase", J.phase);
  $("paNum").textContent = J.liste.length ? "Connaissez-vous les paroles ? · chanson "+Math.max(1, J.n)+" sur "+J.liste.length : "Connaissez-vous les paroles ?";
  $("paArtiste").textContent = c ? c.artiste : "";
  $("paTitre").textContent = c ? c.titre : "";
  /* les trous : une case par mot à trouver, remplie à la fin */
  var tr = $("paTrous"), cle = (c ? c.id : "")+"|"+J.n+"|"+J.phase;
  if(tr.getAttribute("data-k")!==cle){
    tr.setAttribute("data-k", cle); tr.innerHTML = "";
    if(c && (J.phase==="saisie" || J.phase==="revele")){
      var vrais = c.reponse.trim().split(/\s+/);
      vrais.forEach(function(w, i){
        var t = el("span","pa-trou");
        t.style.setProperty("--l", Math.max(2, Math.min(12, motsParoles(w).join("").length || 2)));
        t.style.setProperty("--d", (i*0.06)+"s");
        if(J.phase==="revele"){ t.classList.add("vu"); t.textContent = w; }
        tr.appendChild(t);
      });
    }
  }
  tr.hidden = !(J.phase==="saisie" || J.phase==="revele");
  /* les réponses de chacun */
  var rp = $("paReps"); rp.innerHTML = ""; rp.hidden = J.phase!=="revele";
  if(J.phase==="revele") ["b","v"].forEach(function(s){
    var r = J.res[s], bloc = el("div","pa-rep "+s), tete = el("div","pa-rep-tete");
    tete.appendChild(el("span","pa-rep-nom",S.noms[s])); tete.appendChild(el("span","pa-rep-pts", r.pts+" / "+r.total));
    bloc.appendChild(tete);
    var p = el("p","pa-rep-txt");
    if(!r.mots.length) p.appendChild(el("span","pa-vide", J.rep[s]===null ? "Pas de réponse" : "…"));
    r.mots.forEach(function(m){ p.appendChild(el("span", m[1] ? "ok" : "ko", m[0])); p.appendChild(document.createTextNode(" ")); });
    bloc.appendChild(p); rp.appendChild(bloc);
  });
  ["b","v"].forEach(function(s){
    var etat = J.phase==="saisie" ? (J.rep[s]!==null ? " · ✓ envoyé" : " · écrit…") : "";
    $(s==="b"?"paB":"paV").textContent = (s==="b"?"← ":"")+S.noms[s]+" · "+J.score[s]+" mot"+(J.score[s]>1?"s":"")+etat+(s==="v"?" →":"");
  });
  var aide = {intro:"Préparez-vous… la musique va s'arrêter d'un coup.", ecoute:"Écoutez bien : la musique va se couper.", saisie:"À vos téléphones : écrivez la suite des paroles !", revele:"", erreur:"", vide:""};
  $("paMsg").textContent = J.msg || aide[J.phase] || "";
  $("paBarreBox").hidden = J.phase!=="saisie";
}

/* ---------- Banque › Paroles : on donne le titre et le lien, le site trouve les paroles tout seul ----------
   Les paroles synchronisées viennent de LRCLIB (base ouverte) et sont rangées en privé avec la banque.
   Elles ne sont jamais affichées ici : pas de spoil, la coupure est tirée au hasard pendant la partie. */
var chSon = null, chSup = null, chOcc = false;
function ouvrirChansons(){ montrer("chansons"); chViderForm(); $("chMsg").textContent = ""; rendreChansons(); }
function chViderForm(){ $("chArtiste").value = $("chArtiste").value || "Aya Nakamura"; $("chTitre").value = ""; if(chSon) chSon.vider(); chRemplirTitres(); }
function chRemplirTitres(){
  var dl = $("chTitres"), a = $("chArtiste").value.trim(); dl.innerHTML = "";
  (PA_TITRES[a] || []).forEach(function(t){ var o = document.createElement("option"); o.value = t; dl.appendChild(o); });
}
/* durée d'une vidéo YouTube (secondes), avec un lecteur invisible */
function dureeVideo(id, cb){
  var hote = el("div"); hote.style.cssText = "position:fixed;left:-9999px;top:0;width:200px;height:120px;opacity:0;pointer-events:none";
  var cible = el("div"); hote.appendChild(cible); document.body.appendChild(hote);
  var fini = false, p = null;
  function rendre(d, err){ if(fini) return; fini = true; try{ if(p) p.destroy(); }catch(e){} if(hote.parentNode) hote.parentNode.removeChild(hote); cb(d, err); }
  sonChargerApi(function(err){
    if(err){ rendre(0, SON_ERREURS[err]); return; }
    p = new YT.Player(cible, {videoId:id, width:200, height:120, playerVars:{autoplay:0, controls:0},
      events:{ onReady:function(ev){ var t0 = Date.now(); (function lire(){ var d = 0; try{ d = ev.target.getDuration(); }catch(e){} if(d || Date.now()-t0 > 4000) rendre(d||0); else setTimeout(lire, 200); })(); },
               onError:function(ev){ rendre(0, SON_ERREURS[ev.data] || "Cette vidéo ne peut pas être lue ("+ev.data+")."); } }});
  });
  setTimeout(function(){ rendre(0); }, 12000);
}
/* cherche les paroles synchronisées, en gardant la version dont la durée colle le mieux à la vidéo */
function chercherParoles(artiste, titre, duree){
  var u = "https://lrclib.net/api/search?track_name="+encodeURIComponent(titre)+(artiste ? "&artist_name="+encodeURIComponent(artiste) : "");
  return fetch(u).then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(liste){
    liste = (liste || []).filter(function(x){ return x && x.syncedLyrics && lireLrc(x.syncedLyrics).length >= 8; });
    if(!liste.length) return null;
    liste.sort(function(a, b){ return duree ? Math.abs(a.duration-duree) - Math.abs(b.duration-duree) : 0; });
    return liste[0];
  });
}
function chEcart(c){ return c.duree && c.lrcDuree ? Math.round(c.duree - c.lrcDuree) : 0; }
function rendreChansons(){
  if(!chSon){ chSon = champSon(""); $("chSonZone").appendChild(chSon.bloc); chSon.input.placeholder = "Lien YouTube de la chanson"; }
  var L = $("chListe"); L.innerHTML = "";
  var ok = chansonsJouables().length;
  $("chTotal").textContent = parolesEtat==="ok" ? PAROLES.length+" chanson"+(PAROLES.length>1?"s":"")+" · "+ok+" prête"+(ok>1?"s":"")+" à jouer" : parolesEtat==="erreur" ? "Impossible de lire les chansons." : CLE ? "Chargement…" : "Ouvre d'abord la banque avec le code d'accès.";
  var parArtiste = {};
  PAROLES.forEach(function(c){ (parArtiste[c.artiste||"Sans artiste"] = parArtiste[c.artiste||"Sans artiste"] || []).push(c); });
  Object.keys(parArtiste).sort().forEach(function(a){
    L.appendChild(el("h3", "ch-artiste", a));
    parArtiste[a].forEach(function(c){
      var jouable = chansonOk(c), ec = chEcart(c);
      var li = el("div","ch-item"+(jouable ? "" : " incomplet"));
      var tx = el("div","ch-txt");
      tx.appendChild(el("b", null, c.titre || "Sans titre"));
      var info = !c.son ? "⚠ pas de lien YouTube" : c.lignes.length ? "🎵 paroles trouvées · "+paCandidats(c).length+" coupures possibles" : jouable ? "🎵 réglée à la main" : "⚠ paroles introuvables";
      if(c.lignes.length && Math.abs(ec) > 3) info += " · ⚠ la vidéo dure "+Math.abs(ec)+" s de "+(ec>0 ? "plus" : "moins")+" que la chanson : prends plutôt la version « Audio » officielle";
      tx.appendChild(el("span","sub", info));
      li.appendChild(tx);
      var row = el("div","row");
      if(c.son && !c.lignes.length){ var br = el("button","mini","Rechercher"); br.onclick = function(){ chAjouter(c); }; row.appendChild(br); }
      var bs = el("button","mini"+(chSup===c.id ? " danger" : ""), chSup===c.id ? "Confirmer ?" : "Supprimer");
      bs.onclick = function(){
        if(chSup===c.id){ chSup = null; sauverChansons(PAROLES.filter(function(x){ return x.id!==c.id; }).map(chPropre)).catch(function(){ $("chMsg").textContent = "La suppression a échoué."; }); return; }
        chSup = c.id; rendreChansons(); setTimeout(function(){ if(chSup===c.id){ chSup = null; rendreChansons(); } }, 3000);
      };
      row.appendChild(bs); li.appendChild(row); L.appendChild(li);
    });
  });
  if(!PAROLES.length && parolesEtat==="ok") L.appendChild(el("p","sub","Pas encore de chanson. Ajoute la première ci-dessus."));
  $("chAjouter").disabled = chOcc;
}
/* ce qu'on range dans Firestore (sans les champs calculés) */
function chPropre(c){ return {id:c.id, artiste:c.artiste, titre:c.titre, son:c.son, lrc:c.lrc||"", duree:c.duree||0, lrcDuree:c.lrcDuree||0, decalage:c.decalage||0, debut:c.debut||0, arret:c.arret||0, reponse:c.reponse||""}; }
/* ajoute (ou complète) une chanson : durée de la vidéo, puis recherche des paroles */
function chAjouter(base){
  if(!CLE || !db){ $("chMsg").textContent = "Ouvre d'abord la banque avec le code d'accès."; return; }
  if(chOcc) return;
  var c = base ? chPropre(base) : {id:"c"+Date.now().toString(36)+Math.random().toString(36).slice(2,5), artiste:$("chArtiste").value.trim().slice(0,60), titre:$("chTitre").value.trim().slice(0,80), son:chSon.lire()};
  if(!c.titre){ $("chMsg").textContent = "Il manque le titre."; return; }
  if(!c.son){ $("chMsg").textContent = "Colle le lien YouTube de la chanson."; return; }
  chOcc = true; rendreChansons();
  var msg = function(t){ $("chMsg").textContent = t; };
  msg("Écoute de la vidéo…");
  dureeVideo(c.son, function(duree, err){
    if(err){ chOcc = false; rendreChansons(); msg("✗ "+err); return; }
    c.duree = Math.round(duree||0);
    msg("Recherche des paroles…");
    chercherParoles(c.artiste, c.titre, c.duree).catch(function(){ return chercherParoles("", c.titre, c.duree); }).then(function(x){
      if(!x && c.artiste) return chercherParoles("", c.titre+" "+c.artiste, c.duree);
      return x;
    }).then(function(x){
      if(x){ c.lrc = x.syncedLyrics; c.lrcDuree = Math.round(x.duration||0); }
      var liste = PAROLES.map(chPropre), i = liste.findIndex(function(y){ return y.id===c.id; });
      if(i>=0) liste[i] = c; else liste.push(c);
      return sauverChansons(liste).then(function(){
        chOcc = false;
        var ec = c.duree && c.lrcDuree ? Math.round(c.duree - c.lrcDuree) : 0;
        if(!x) msg("⚠ Paroles introuvables pour « "+c.titre+" » : vérifie l'orthographe du titre et de l'artiste.");
        else if(Math.abs(ec) > 3) msg("✓ Paroles trouvées, mais la vidéo dure "+Math.abs(ec)+" s de "+(ec>0 ? "plus" : "moins")+" que la chanson : les coupures risquent d'être décalées. Prends plutôt la version « Audio » officielle.");
        else msg("✓ « "+c.titre+" » est prête à jouer");
        if(!base){ $("chTitre").value = ""; chSon.vider(); }
        rendreChansons();
      });
    }).catch(function(){ chOcc = false; rendreChansons(); msg("✗ La recherche a échoué (connexion ?). Réessaie."); });
  });
}
$("chAjouter").onclick = function(){ chAjouter(null); };
$("chRetour").onclick = function(){ ouvrirBanque(); };
$("bqParoles").onclick = function(){ ouvrirChansons(); };
$("chArtiste").oninput = chRemplirTitres;

/* ---------- Téléphones ---------- */
function paResume(){
  var J = S.jeu, c = J.c;
  return {n:J.n, total:J.liste.length, phase:J.phase, artiste:c ? c.artiste : "", titre:c ? c.titre : "", nmots:c ? motsParoles(c.reponse).length : 0,
          rep:{b:J.rep ? J.rep.b!==null : false, v:J.rep ? J.rep.v!==null : false}, score:J.score, msg:J.msg||"",
          reste:J.phase==="saisie" ? Math.max(0, PA_TEMPS - (Date.now()-J.debutSaisie)) : 0,
          res:J.phase==="revele" ? {b:J.res.b, v:J.res.v, attendu:c.reponse} : null};
}
var mPa = {fin:0, t:null};
function rendreParolesManette(z, noms){
  mMontrer("m-paroles");
  var moi = COTE, envoye = z.rep && z.rep[moi], box = $("mPaCorps");
  $("mPaInfo").textContent = (z.total ? "Chanson "+Math.max(1, z.n)+" sur "+z.total+" · " : "")+(noms[moi]||"")+" · "+(z.score ? z.score[moi] : 0)+" mot"+((z.score && z.score[moi]>1) ? "s" : "");
  var cle = z.n+"|"+z.phase+"|"+(envoye ? 1 : 0)+"|"+z.msg;
  if(z.phase==="saisie") mPa.fin = Date.now() + (z.reste||0);
  if(box.getAttribute("data-k")===cle) return;
  box.setAttribute("data-k", cle); box.innerHTML = "";
  clearInterval(mPa.t);
  var chanson = el("div","m-pa-chanson");
  chanson.appendChild(el("span","m-pa-artiste", z.artiste)); chanson.appendChild(el("b","m-pa-titre", z.titre));
  if(z.titre) box.appendChild(chanson);
  if(z.phase==="intro" || z.phase==="ecoute"){
    box.appendChild(el("div","m-pa-eq")); for(var i=0;i<7;i++) box.lastChild.appendChild(el("i"));
    box.appendChild(el("p","m-pa-aide", z.phase==="intro" ? "Prépare-toi…" : "🎧 Écoute bien, la musique va se couper."));
  } else if(z.phase==="saisie" && !envoye){
    box.appendChild(el("p","m-pa-aide","Écris la suite des paroles · "+z.nmots+" mot"+(z.nmots>1?"s":"")));
    var ta = el("textarea","m-pa-txt"); ta.id = "mPaTxt"; ta.rows = 3; ta.maxLength = 400; ta.placeholder = "La suite…";
    ta.setAttribute("autocapitalize","off"); ta.setAttribute("autocomplete","off"); ta.setAttribute("spellcheck","false");
    box.appendChild(ta);
    var ch = el("p","m-pa-chrono"); box.appendChild(ch);
    var b = el("button","plein m-gros","Valider");
    b.onclick = function(){ envoyer("paroles", {side:COTE, t:ta.value.trim()}); b.disabled = true; };
    box.appendChild(b);
    var tick = function(){ if($("m-paroles").hidden){ clearInterval(mPa.t); return; } var r = Math.max(0, mPa.fin - Date.now()); ch.textContent = "⏱ "+Math.ceil(r/1000)+" s"; ch.classList.toggle("urgent", r<10000);
      /* juste avant la fin, on envoie ce qui est écrit */
      if(r<600 && !b.disabled){ b.disabled = true; envoyer("paroles", {side:COTE, t:ta.value.trim()}); } };
    tick(); mPa.t = setInterval(tick, 250);
    setTimeout(function(){ try{ ta.focus(); }catch(e){} }, 60);
  } else if(z.phase==="saisie"){
    box.appendChild(el("p","m-pa-aide","✓ Réponse envoyée · on attend "+(noms[autre(moi)] || "l'autre")+"…"));
  } else if(z.phase==="revele" && z.res){
    var r = z.res[moi];
    box.appendChild(el("p","m-pa-score", r.pts+" / "+r.total+" mot"+(r.total>1?"s":"")));
    var p = el("p","m-pa-rep");
    if(!r.mots.length) p.appendChild(el("span","pa-vide","Pas de réponse"));
    r.mots.forEach(function(m){ p.appendChild(el("span", m[1] ? "ok" : "ko", m[0])); p.appendChild(document.createTextNode(" ")); });
    box.appendChild(p);
    box.appendChild(el("p","m-pa-label","Les vraies paroles"));
    box.appendChild(el("p","m-pa-vrai", z.res.attendu));
  } else box.appendChild(el("p","m-pa-aide", z.msg || "Regarde la télé…"));
}
