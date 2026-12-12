/* Le Jeu de Noël · Mini-jeu : Connaissez-vous les paroles ?
   La télé lance un son à un passage au hasard et le coupe. Chacun son tour, comme des tirs au but :
   le joueur écrit la suite sur son téléphone ; réussi s'il y a au plus un mot de travers (fautes d'orthographe pardonnées).
   Si l'un réussit et l'autre rate dans la même série, la partie s'arrête ; sinon on continue.
   Les sons viennent de PA_CATALOGUE (titres + vidéos audio officielles) et des chansons ajoutées dans la banque ;
   les paroles sont trouvées pendant la partie (LRCLIB). Jamais de paroles dans le code : le dépôt est public. */
"use strict";
var PA_TEMPS = 45000, PA_SUITE = 9, PA_FAUTES = 1;
var PAROLES = [], parolesEtat = "chargement", unsubParoles = null;
var PA_TITRES = {};
Object.keys(PA_CATALOGUE).forEach(function(a){ PA_TITRES[a] = PA_CATALOGUE[a].map(function(t){ return t[0]; }); });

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
  return {id:c.id, artiste:c.artiste, titre:c.titre, son:c.son, debut:debut, arret:arret, reponse:rep, suite:Math.max(4, Math.min(12, apres + 1.2)), lignes:L, dec:d, iCoupe:i};
}
function chansonsJouables(){ return PAROLES.filter(chansonOk); }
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

/* ---------- Comparaison des paroles : mots dans l'ordre, fautes d'orthographe pardonnées ---------- */
function motsParoles(t){
  return String(t||"").toLowerCase().replace(/œ/g, "oe").replace(/æ/g, "ae").normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[’'`´\-]/g, " ").replace(/[^a-z0-9\s]/g, "").split(/\s+/).filter(Boolean);
}
/* un mot « comme il se prononce » à peu près : lettres doublées, ph, qu, c/k, y, lettres muettes de fin */
function phon(w){
  return w.replace(/ph/g, "f").replace(/qu/g, "k").replace(/c(?=[eiy])/g, "s").replace(/c/g, "k").replace(/y/g, "i")
    .replace(/eau|au/g, "o").replace(/ai|ei/g, "e").replace(/(.)\1+/g, "$1").replace(/(es|e|s|t|x|d|z)$/, "");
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
  var pa = phon(a), pe = phon(e); if(pa===pe) return true;
  var k = Math.min(ecart(a, e), ecart(pa, pe));
  return (e.length>=4 && k<=1) || (e.length>=7 && k<=2); }
/* distance en mots (un mot faux, oublié ou en trop = 1), sur le meilleur début de la réponse :
   ce qui est écrit après la fin de la phrase attendue n'est pas compté.
   Renvoie {mots:[[mot tapé, juste]], fautes, total, ok} */
function paJuger(tape, attendu){
  var brut = String(tape||"").trim().split(/\s+/).filter(Boolean);
  var A = motsParoles(tape), E = motsParoles(attendu), n = Math.min(A.length, E.length+12), m = E.length, i, j;
  var d = [];
  for(i=0;i<=n;i++){ d[i] = [i]; }
  for(j=0;j<=m;j++) d[0][j] = j;
  for(i=1;i<=n;i++) for(j=1;j<=m;j++) d[i][j] = Math.min(d[i-1][j]+1, d[i][j-1]+1, d[i-1][j-1]+(motEgal(A[i-1], E[j-1]) ? 0 : 1));
  var k = 0; for(i=1;i<=n;i++) if(d[i][m] < d[k][m]) k = i;
  var bons = {}; i = k; j = m;
  while(i>0 && j>0){
    if(motEgal(A[i-1], E[j-1]) && d[i][j]===d[i-1][j-1]){ bons[i-1] = 1; i--; j--; }
    else if(d[i][j]===d[i-1][j-1]+1){ i--; j--; }
    else if(d[i][j]===d[i-1][j]+1) i--;
    else j--;
  }
  var fautes = d[k][m], aff = brut.length===A.length ? brut : A;
  return {mots:aff.slice(0, Math.max(k, 1)).slice(0, 40).map(function(w, x){ return [w, !!bons[x]]; }).filter(function(){ return A.length>0; }),
          fautes:fautes, total:m, ok:m>0 && fautes<=PA_FAUTES};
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
      if(J.phase==="ecoute") paKaraoke(t);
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
  /* son illisible : on en prend un autre, sans changer de joueur */
  J.msg = "⚠ "+msg+" · autre chanson…"; J.phase = "erreur"; rendreParoles(); diffuser();
  plus_tard(function(){ if(S.jeu===J) paTour(); }, 3000);
}

/* ---------- Les sons : la liste + ceux ajoutés dans la banque ---------- */
function paPool(){
  var out = [], vus = {};
  Object.keys(PA_CATALOGUE).forEach(function(a){
    PA_CATALOGUE[a].forEach(function(t){ if(!vus[t[1]]){ vus[t[1]] = 1; out.push({id:"cat:"+t[1], artiste:a, titre:t[0], son:t[1]}); } });
  });
  PAROLES.forEach(function(c){ if(c.son && !vus[c.son]){ vus[c.son] = 1; out.push(c); } });
  return out;
}
/* un son pas encore joué (la liste repart à zéro quand tout est passé) ; « sauf » : ids déjà ratés cette fois */
function paTirer(sauf){
  var pool = paPool().filter(function(c){ return sauf.indexOf(c.id)<0; }); if(!pool.length) return null;
  var vues = []; try{ vues = JSON.parse(localStorage.getItem("jdn-paroles-vues") || "[]"); }catch(e){}
  var neufs = pool.filter(function(c){ return vues.indexOf(c.id)<0; });
  if(!neufs.length){ vues = []; neufs = pool; }
  var c = neufs[rnd(neufs.length)];
  vues.push(c.id); try{ localStorage.setItem("jdn-paroles-vues", JSON.stringify(vues.slice(-300))); }catch(e){}
  return c;
}
/* paroles synchronisées d'un son : déjà connues (banque, ou trouvées plus tôt sur cette télé), sinon recherche */
var PA_LRC = {};
function paPreparer(c, cb){
  if(c.lignes && c.lignes.length) return cb(c);
  var cle = "jdn-lrc-"+c.son, x = PA_LRC[c.son];
  if(!x){ try{ x = JSON.parse(localStorage.getItem(cle) || "null"); }catch(e){} }
  function fini(x){
    var p = {}; for(var k in c) p[k] = c[k];
    p.lrc = x.lrc; p.lignes = lireLrc(x.lrc); p.duree = x.duree; p.lrcDuree = x.lrcDuree; p.decalage = 0;
    cb(p);
  }
  if(x && x.lrc) return fini(x);
  dureeVideo(c.son, function(duree, err){
    if(err) return cb(null, err);
    chercherParoles(c.artiste, c.titre, duree).catch(function(){ return null; }).then(function(r){
      return r || chercherParoles("", c.titre+" "+c.artiste, duree).catch(function(){ return null; });
    }).then(function(r){
      /* une version trop différente de la vidéo couperait au mauvais endroit */
      if(!r || (duree && r.duration && Math.abs(duree - r.duration) > 6)) return cb(null, "paroles introuvables");
      var y = {lrc:r.syncedLyrics, duree:Math.round(duree||0), lrcDuree:Math.round(r.duration||0)};
      PA_LRC[c.son] = y; try{ localStorage.setItem(cle, JSON.stringify(y)); }catch(e){}
      fini(y);
    });
  });
}
function jeuDispo(id){ return id!=="paroles" || paPool().length>0; }

/* ---------- Le jeu ---------- */
function paroles(){
  var premier = Math.random()<0.5 ? "b" : "v";
  S.jeu = {id:"paroles", premier:premier, tour:premier, serie:1, res:{b:null, v:null}, hist:{b:[], v:[]}, phase:"prepa", msg:"", c:null, rep:null, verdict:null};
  montrer("paroles");
  paTour();
}
/* le tour d'un joueur : on choisit un son, on trouve ses paroles, on le joue jusqu'à la coupure */
function paTour(){
  var J = S.jeu; if(!J || J.id!=="paroles") return;
  paArreter(false);
  J.c = null; J.rep = null; J.verdict = null; J.msg = ""; J.phase = "prepa";
  rendreParoles(); diffuser();
  var rates = [];
  (function essayer(){
    var c = paTirer(rates);
    if(!c){ paAbandon("Aucune chanson n'a pu être chargée (connexion ?)."); return; }
    paPreparer(c, function(p){
      if(S.jeu!==J) return;
      if(!p || !paCandidats(p).length){ rates.push(c.id); if(rates.length<6) essayer(); else paAbandon("Aucune chanson n'a pu être chargée (connexion ?)."); return; }
      J.c = paCoupe(p); J.phase = "intro"; rendreParoles(); diffuser();
      bip(660, 0.1, 0.05); plus_tard(function(){ bip(880, 0.14, 0.05); }, 140);
      plus_tard(function(){
        if(S.jeu!==J) return;
        J.phase = "ecoute"; rendreParoles(); diffuser();
        paLire(J.c, J.c.debut, J.c.arret, paCoupure);
      }, 3000);
    });
  })();
}
function paAbandon(msg){
  var J = S.jeu; paArreter(true);
  J.msg = "⚠ "+msg; J.phase = "erreur"; rendreParoles(); diffuser();
  plus_tard(function(){ if(S.labo) retourLabo(); else roulette("paroles"); }, 4000);
}
/* le son se coupe : au joueur d'écrire la suite */
function paCoupure(){
  var J = S.jeu; if(!J || J.id!=="paroles" || J.phase!=="ecoute") return;
  J.phase = "saisie"; J.debutSaisie = Date.now(); J.msg = "";
  bip(330, 0.18, 0.08);
  rendreParoles(); diffuser();
  var barre = $("paBarre"); barre.style.transition = "none"; barre.style.width = "100%"; void barre.offsetWidth;
  barre.style.transition = "width "+(PA_TEMPS/1000)+"s linear"; barre.style.width = "0%";
  var c = J.c;
  plus_tard(function(){ if(S.jeu===J && J.phase==="saisie" && J.c===c) paRevele(); }, PA_TEMPS + 1500);
}
function paRepondre(side, texte){
  var J = S.jeu;
  if(!J || J.id!=="paroles" || J.phase!=="saisie" || side!==J.tour || J.rep!==null) return;
  J.rep = String(texte||"").slice(0, 400);
  bip(990, 0.08, 0.05);
  paRevele();
}
function paRevele(){
  var J = S.jeu; J.phase = "revele"; $("paBarre").style.transition = "none";
  var s = J.tour, v = paJuger(J.rep||"", J.c.reponse);
  J.verdict = v; J.res[s] = v.ok; J.hist[s].push(v.ok);
  J.msg = v.ok ? (v.fautes ? "Réussi, à un mot près !" : "Parfait, mot pour mot !") : "Raté…";
  if(v.ok){ bip(880, 0.12, 0.06); plus_tard(function(){ bip(1320, 0.2, 0.07); }, 130); } else bip(220, 0.35, 0.08);
  rendreParoles(); diffuser();
  /* la chanson reprend là où elle s'était arrêtée, pour entendre la bonne réponse */
  var suite = J.c.suite || PA_SUITE;
  paLire(J.c, J.c.arret, J.c.arret + suite, function(){});
  plus_tard(paSuite, (Math.max(suite, 7)+1.5)*1000);
}
/* après un tour : l'autre joue, ou fin de série (comme des tirs au but) */
function paSuite(){
  var J = S.jeu; if(!J || J.id!=="paroles") return;
  var b = J.res.b, v = J.res.v;
  if(b===null || v===null){ J.tour = autre(J.tour); paTour(); return; }
  if(b!==v){
    paArreter(true);
    var perdant = b ? "v" : "b", g = autre(perdant);
    finManche(perdant, S.noms[g]+" a trouvé les paroles, pas "+S.noms[perdant]+(J.serie>1 ? " (série "+J.serie+")" : ""));
    return;
  }
  /* les deux ont réussi ou les deux ont raté : série suivante */
  J.serie++; J.res = {b:null, v:null}; J.tour = J.premier;
  paTour();
}

/* ---------- Les paroles qui défilent avec la musique (jusqu'à la coupure, jamais la réponse) ---------- */
function paKaraoke(t){
  var J = S.jeu, c = J && J.c, z = $("paKara"); if(!c || !c.lignes) return;
  var L = c.lignes, d = c.dec||0, k = -1;
  for(var i=0;i<c.iCoupe;i++){ if(L[i][0] + d <= t + 0.15) k = i; else break; }
  if(z.getAttribute("data-k")===String(k)) return;
  z.setAttribute("data-k", String(k)); z.innerHTML = "";
  if(k<0){ z.hidden = true; return; }
  z.hidden = false;
  if(k>0 && ligneNette(L[k-1][1])) z.appendChild(el("p","pa-kara-avant", ligneNette(L[k-1][1])));
  z.appendChild(el("p","pa-kara-ligne", ligneNette(L[k][1]) || "♪"));
}

/* ---------- Affichage télé ---------- */
function rendreParoles(){
  var J = S.jeu; if(!J || J.id!=="paroles") return;
  var c = J.c, z = $("paroles"), qui = S.noms[J.tour] || "";
  z.setAttribute("data-phase", J.phase);
  z.setAttribute("data-tour", J.tour);
  $("paNum").textContent = "Connaissez-vous les paroles ? · série "+J.serie;
  $("paArtiste").textContent = c ? c.artiste : "";
  $("paTitre").textContent = c ? c.titre : (J.phase==="prepa" ? "…" : "");
  $("paQui").textContent = J.phase==="erreur" ? "" : "Au tour de "+qui;
  /* les trous : une case par mot à trouver, remplie à la fin */
  var tr = $("paTrous"), cle = (c ? c.id+c.arret : "")+"|"+J.phase;
  if(tr.getAttribute("data-k")!==cle){
    tr.setAttribute("data-k", cle); tr.innerHTML = "";
    if(c && (J.phase==="saisie" || J.phase==="revele")){
      c.reponse.trim().split(/\s+/).forEach(function(w, i){
        var t = el("span","pa-trou");
        t.style.setProperty("--l", Math.max(2, Math.min(12, motsParoles(w).join("").length || 2)));
        t.style.setProperty("--d", (i*0.06)+"s");
        if(J.phase==="revele"){ t.classList.add("vu"); t.textContent = w; }
        tr.appendChild(t);
      });
    }
  }
  tr.hidden = !(J.phase==="saisie" || J.phase==="revele");
  /* la réponse du joueur et le verdict */
  var rp = $("paReps"); rp.innerHTML = ""; rp.hidden = J.phase!=="revele";
  if(J.phase==="revele" && J.verdict){
    var r = J.verdict, bloc = el("div","pa-rep "+J.tour+(r.ok ? " reussi" : " rate")), tete = el("div","pa-rep-tete");
    tete.appendChild(el("span","pa-rep-nom",qui));
    tete.appendChild(el("span","pa-rep-pts", r.ok ? "✓ Réussi" : "✗ Raté"));
    bloc.appendChild(tete);
    var p = el("p","pa-rep-txt");
    if(!r.mots.length) p.appendChild(el("span","pa-vide", J.rep ? "…" : "Pas de réponse"));
    r.mots.forEach(function(m){ p.appendChild(el("span", m[1] ? "ok" : "ko", m[0])); p.appendChild(document.createTextNode(" ")); });
    bloc.appendChild(p);
    bloc.appendChild(el("p","pa-rep-det", r.fautes===0 ? "Aucun mot de travers" : r.fautes+" mot"+(r.fautes>1?"s":"")+" de travers"+(r.ok ? " (1 permis)" : " · 1 seul permis")));
    rp.appendChild(bloc);
  }
  /* les séries de chacun, comme aux tirs au but */
  ["b","v"].forEach(function(s){
    var h = J.hist[s].map(function(x){ return x ? "✓" : "✗"; }).join(" ");
    var etat = J.tour===s && J.phase!=="revele" && J.phase!=="erreur" ? " · à toi" : "";
    $(s==="b"?"paB":"paV").textContent = (s==="b"?"← ":"")+S.noms[s]+(h ? " · "+h : "")+etat+(s==="v"?" →":"");
  });
  var aide = {prepa:"On choisit une chanson…", intro:qui+", prépare-toi : la musique va s'arrêter d'un coup.", ecoute:qui+", écoute bien : la musique va se couper.",
              saisie:qui+", écris la suite sur ton téléphone !", revele:"", erreur:""};
  $("paMsg").textContent = J.msg || aide[J.phase] || "";
  $("paBarreBox").hidden = J.phase!=="saisie";
  if(J.phase!=="ecoute"){ var kz = $("paKara"); kz.hidden = true; kz.innerHTML = ""; kz.removeAttribute("data-k"); }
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
  return {serie:J.serie, phase:J.phase, tour:J.tour, artiste:c ? c.artiste : "", titre:c ? c.titre : "", nmots:c ? motsParoles(c.reponse).length : 0,
          envoye:J.rep!==null, hist:J.hist, msg:J.msg||"",
          reste:J.phase==="saisie" ? Math.max(0, PA_TEMPS - (Date.now()-J.debutSaisie)) : 0,
          res:J.phase==="revele" && J.verdict ? {v:J.verdict, attendu:c.reponse} : null};
}
var mPa = {fin:0, t:null};
function rendreParolesManette(z, noms){
  mMontrer("m-paroles");
  var moi = COTE, aMoi = z.tour===moi, box = $("mPaCorps");
  var h = (z.hist && z.hist[moi] || []).map(function(x){ return x ? "✓" : "✗"; }).join(" ");
  $("mPaInfo").textContent = "Série "+(z.serie||1)+" · "+(noms[moi]||"")+(h ? " · "+h : "");
  var cle = z.serie+"|"+z.tour+"|"+z.phase+"|"+z.titre+"|"+(z.envoye ? 1 : 0)+"|"+z.msg;
  if(z.phase==="saisie") mPa.fin = Date.now() + (z.reste||0);
  if(box.getAttribute("data-k")===cle) return;
  box.setAttribute("data-k", cle); box.innerHTML = "";
  clearInterval(mPa.t);
  var lui = noms[z.tour] || "l'autre";
  if(z.phase!=="revele") box.appendChild(el("p","m-pa-tour"+(aMoi ? " moi" : ""), aMoi ? "🎤 C'est à toi !" : "Au tour de "+lui));
  var chanson = el("div","m-pa-chanson");
  chanson.appendChild(el("span","m-pa-artiste", z.artiste)); chanson.appendChild(el("b","m-pa-titre", z.titre));
  if(z.titre) box.appendChild(chanson);
  if(z.phase==="prepa"){
    box.appendChild(el("p","m-pa-aide","On choisit une chanson…"));
  } else if(z.phase==="intro" || z.phase==="ecoute"){
    box.appendChild(el("div","m-pa-eq")); for(var i=0;i<7;i++) box.lastChild.appendChild(el("i"));
    box.appendChild(el("p","m-pa-aide", aMoi ? "🎧 Écoute bien, la musique va se couper." : lui+" écoute… chut !"));
  } else if(z.phase==="saisie" && aMoi && !z.envoye){
    box.appendChild(el("p","m-pa-aide","Écris la suite · "+z.nmots+" mot"+(z.nmots>1?"s":"")+" · 1 mot de travers permis"));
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
    box.appendChild(el("p","m-pa-aide", aMoi ? "✓ Réponse envoyée…" : lui+" écrit la suite…"));
  } else if(z.phase==="revele" && z.res){
    var r = z.res.v;
    box.appendChild(el("p","m-pa-score "+(r.ok ? "ok" : "ko"), (aMoi ? "" : lui+" : ")+(r.ok ? "✓ Réussi" : "✗ Raté")));
    var p = el("p","m-pa-rep");
    if(!r.mots.length) p.appendChild(el("span","pa-vide","Pas de réponse"));
    r.mots.forEach(function(m){ p.appendChild(el("span", m[1] ? "ok" : "ko", m[0])); p.appendChild(document.createTextNode(" ")); });
    box.appendChild(p);
    box.appendChild(el("p","m-pa-label","Les vraies paroles"));
    box.appendChild(el("p","m-pa-vrai", z.res.attendu));
  } else box.appendChild(el("p","m-pa-aide", z.msg || "Regarde la télé…"));
}
