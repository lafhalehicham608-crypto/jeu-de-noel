/* Le Jeu de Noël · Labo : tester chaque mini-jeu et chaque écran de gage sans lancer une partie */
"use strict";
var LABO = {partie:0, apres:"gage", el:"", perdant:"b", onglet:"jeux", lPour:"elle", lNiv:"", lClasse:"", lCherche:""};
try{ var lbSauve = JSON.parse(localStorage.getItem("jdn-labo")||"null"); if(lbSauve) for(var lbK in LABO) if(lbSauve[lbK]!==undefined) LABO[lbK] = lbSauve[lbK]; }catch(e){}
function sauverLabo(){ try{ localStorage.setItem("jdn-labo", JSON.stringify(LABO)); }catch(e){} }

var LB_JEUX_INFO = {
  reflexe:"Taper dès que l'écran s'allume", carte:"La carte la plus basse perd", chrono:"Taper au plus près de la cible",
  course:"Course vue de dessus, 2 tours", uno:"Main privée sur le téléphone",
  duel:"Voitures, nitro et missiles", gp:"Course en 3D, écran partagé, 3 tours", rallye:"Mini-voitures dans le salon, 3 tours, tremplins et cadeaux", sumo:"Pousser l'autre à l'eau, 3 manches", dessin:"Dessiner au doigt, l'autre devine", bombe:"Épreuves éclair, la bombe passe", casino:"Rouge, noir ou vert, premier à 2 points", blackjack:"Contre le croupier, le meilleur marque, premier à 2", quiz:"Premier à 2 bonnes réponses", qui:"16 personnages, fiches sur les téléphones",
  mages:"Plateformes, pourcentages, 3 vies", curling:"Pierres sur la glace, 2 manches, on balaie en frottant", paroles:"Chacun son tour, la musique se coupe : écris la suite, 1 mot de travers permis", pileface:"Un joueur annonce, la pièce décide", av:"Bouteille qui tourne, 3 personnages fictifs, 10 tours de gages"
};
/* Gages de test : textes neutres, chacun montre une option */
var LB_GAGES = [
  {id:"simple", nom:"Gage simple", info:"Je le fais / Je bois", g:{texte:"Gage test : fais un compliment à l'autre."}},
  {id:"minuteur", nom:"Avec minuteur", info:"Durée tirée entre 30 s et 1 min 30", g:{texte:"Gage test : masse les épaules de l'autre pendant X.", dmin:30, dmax:90}},
  {id:"roue", nom:"Avec roue du corps", info:"Partie du corps de l'autre", g:{texte:"Gage test : un bisou sur Z.", corps:"auto"}},
  {id:"complet", nom:"Minuteur + roue", info:"Roue, puis durée, puis minuteur", g:{texte:"Gage test : masse Z de l'autre pendant X.", dmin:15, dmax:60, corps:"auto"}},
  {id:"feu", nom:"Feu vert · feu rouge classique", info:"Gage-jeu : vert tu fais, rouge tu t'arrêtes", g:{texte:"Gage test : fais des squats, au rouge tu te figes.", dmin:45, dmax:45, jeu:"feu"}},
  {id:"feuDur", nom:"Feu vert · feu rouge agressif", info:"Pareil, avec les ordres de ta banque qui surgissent sur les côtés", g:{texte:"Gage test : fais des squats, au rouge tu te figes.", dmin:45, dmax:45, jeu:"feuDur"}},
  {id:"oblig", nom:"Gage obligatoire", info:"Pas de « Je bois », cadre doré", g:{texte:"Gage test obligatoire : fais 10 squats.", obligatoire:true}},
  {id:"classes", nom:"Roue des classes", info:"La roue tourne, puis un gage de la classe tombe", g:null},
  {id:"banque", nom:"Tiré de la banque", info:"Un vrai gage, selon le niveau choisi", g:null},
  {id:"bq-son", nom:"Gage musical de la banque", info:"Un gage avec un son YouTube : Play sur la télé", g:null},
  {id:"bq-oblig", nom:"Obligatoire de la banque", info:"Un des gages obligatoires enregistrés", g:null}
];

function reinitLabo(){
  S.labo = true; S.arcade = false; S.partie = LABO.partie; S.manche = 1;
  S.st = {b:stats0(),v:stats0()}; S.tot = {b:stats0(),v:stats0()}; paquets = {};
  S.jeu = null; S.perdant = null; S.fait = false; S.gt = null; S.gc = null; S.oblig = false;
  if(!S.noms.b) S.noms.b = "Lui"; if(!S.noms.v) S.noms.v = "Elle";
}
function retourLabo(){
  if(S.arcade && typeof retourArcade==="function"){ retourArcade(); return; }
  S.jeu = null; S.perdant = null; S.fait = false; S.gt = null; S.gc = null; S.oblig = false;
  if(typeof touches!=="undefined") touches = {};
  if(typeof DIRK!=="undefined") DIRK = {b:0,v:0};
  S.labo = true; rendreLabo(); montrer("labo");
}
function laboJeu(id){ reinitLabo(); demarrer(id); }
function laboGage(t){
  reinitLabo();
  var s = LABO.perdant, pour = s==="b" ? "lui" : "elle", g = null;
  if(t.id==="classes"){ S.perdant = s; roueClasses(!classesDispo().length); return; }
  if(t.id==="banque"){
    var niv = SEQUENCE[S.partie].niveaux, dispo = BANQUE.filter(function(x){ return x.pour===pour && niv.indexOf(x.niveau)>=0; });
    if(!dispo.length){ laboMessage("La banque n'a pas de gage "+niv.map(function(n){ return NOM_NIV[n]; }).join(" ou ")+" pour "+pour+"."); return; }
    g = dispo[rnd(dispo.length)];
  } else if(t.id==="bq-son"){
    var so = BANQUE.filter(function(x){ return x.pour===pour && x.son; });
    if(!so.length){ laboMessage("Aucun gage musical (avec un lien de son) enregistré pour "+pour+"."); return; }
    g = so[rnd(so.length)];
  } else if(t.id==="bq-oblig"){
    var ob = BANQUE.filter(function(x){ return x.pour===pour && x.obligatoire; });
    if(!ob.length){ laboMessage("Aucun gage obligatoire enregistré pour "+pour+"."); return; }
    g = ob[rnd(ob.length)];
  } else {
    g = {}; for(var k in t.g) g[k] = t.g[k];
    if(g.corps==="auto") g.corps = s==="b" ? "f" : "m";
    g.labo = true; g.niveau = "medium";
  }
  S.perdant = s;
  afficherGage({niveau:g.niveau, texte:g.texte, dmin:g.dmin, dmax:g.dmax, corps:g.corps, jeu:g.jeu, classe:g.classe, son:g.son, obligatoire:!!g.obligatoire, labo:!!g.labo});
}
function laboAutre(id){
  reinitLabo();
  if(id==="roulette"){ roulette(); return; }
  if(id==="libre"){ montrer("libre"); $("libreB").textContent = S.noms.b+" a gagné"; $("libreV").textContent = S.noms.v+" a gagné"; return; }
  if(id==="fin"){
    S.st = {b:{perdu:3,fait:2,bois:1}, v:{perdu:2,fait:1,bois:1}};
    finPartie();
  }
}
var lbMsgT = null;
function laboMessage(txt){
  var m = $("lbMsg"); m.textContent = txt; m.hidden = false;
  clearTimeout(lbMsgT); lbMsgT = setTimeout(function(){ m.hidden = true; }, 4500);
}
/* Simuler un gage précis de la banque : il s'affiche comme en partie, pour la personne à qui il est destiné */
function laboSimuler(g){
  reinitLabo();
  S.perdant = g.pour==="lui" ? "b" : "v";
  afficherGage({niveau:g.niveau, texte:g.texte, dmin:g.dmin, dmax:g.dmax, corps:g.corps, jeu:g.jeu, classe:g.classe, son:g.son, obligatoire:!!g.obligatoire});
}

function lbChoix(root, options, val, change){
  root.innerHTML = "";
  options.forEach(function(o){
    var b = el("button","lb-opt"+(o.cls ? " "+o.cls : ""), o.nom);
    b.setAttribute("aria-pressed", String(o.v===val));
    b.onclick = function(){ change(o.v); sauverLabo(); rendreLabo(); try{ $(root.id).querySelector('[aria-pressed="true"]').focus({preventScroll:true}); }catch(e){} };
    root.appendChild(b);
  });
}
function lbTuile(root, nom, info, fn, cls, icone){
  var b = el("button","lb-tuile"+(cls ? " "+cls : ""));
  if(icone) b.appendChild(el("span","lb-ico",icone));
  var t = el("span","lb-txt"); t.appendChild(el("span","lb-nom",nom)); t.appendChild(el("span","lb-info",info)); b.appendChild(t);
  b.onclick = fn; root.appendChild(b);
}
var LB_ONGLETS = [
  {id:"jeux",   nom:"🎮  Mini-jeux",        aide:"Lance un mini-jeu tout de suite. À la fin, tu reviens ici."},
  {id:"gages",  nom:"🎁  Types de gage",    aide:"Chaque exemple montre une option des gages (minuteur, roue, feu…), ou en tire un de ta banque."},
  {id:"liste",  nom:"📒  Tous mes gages",   aide:"Toute ta banque : choisis un gage précis et simule-le comme s'il venait de tomber."},
  {id:"autres", nom:"🖥  Autres écrans",    aide:"Les écrans entre les manches, pour vérifier leur rendu."}
];
var LB_ICONES_JEUX = {reflexe:"⚡", carte:"🃏", chrono:"⏱", course:"🏎", uno:"🎴", duel:"💥", gp:"🏁", rallye:"🚗", sumo:"⛸", dessin:"✏️", bombe:"💣", casino:"🎰", blackjack:"♠", quiz:"❓", qui:"🕵", mages:"🔮", paroles:"🎤", pileface:"🪙", av:"🍾", curling:"🥌"};
var LB_ICONES_GAGES = {simple:"✋", minuteur:"⏱", roue:"◎", complet:"⏱◎", feu:"🚦", feuDur:"⛓️", oblig:"🔒", classes:"🎡", banque:"🎲", "bq-son":"🎵", "bq-oblig":"🔒"};

function rendreLabo(){
  if(!LB_ONGLETS.some(function(o){ return o.id===LABO.onglet; })) LABO.onglet = "jeux";
  /* onglets */
  var on = $("lbOnglets"); on.innerHTML = "";
  LB_ONGLETS.forEach(function(o){
    var b = el("button","lb-onglet", o.nom); b.setAttribute("role","tab"); b.setAttribute("aria-selected", String(o.id===LABO.onglet));
    b.onclick = function(){ LABO.onglet = o.id; sauverLabo(); rendreLabo(); try{ $("labo").scrollTop = 0; }catch(e){} };
    on.appendChild(b);
  });
  var cur = LB_ONGLETS.filter(function(o){ return o.id===LABO.onglet; })[0];
  $("lbAide").textContent = cur.aide;
  $("lbPageJeux").hidden = LABO.onglet!=="jeux"; $("lbPageGages").hidden = LABO.onglet!=="gages";
  $("lbPageListe").hidden = LABO.onglet!=="liste"; $("lbPageAutres").hidden = LABO.onglet!=="autres";
  var niveaux = SEQUENCE.map(function(q,i){ return {v:i, nom:q.nom}; });

  if(LABO.onglet==="jeux"){
    lbChoix($("lbApres"), [{v:"gage", nom:"Gage puis retour"},{v:"retour", nom:"Retour direct"}], LABO.apres, function(v){ LABO.apres = v; });
    $("lbPartie").closest(".lb-reg").hidden = LABO.apres!=="gage";
    lbChoix($("lbPartie"), niveaux, LABO.partie, function(v){ LABO.partie = v; });
    lbChoix($("lbCpu"), [{v:"", nom:"Humain"},{v:"v", nom:"🤖 CPU"}], S.cpu||"", function(v){ S.cpu = v||null; if(!v) cpuReset(); majCpuBouton(); });
    var els = [{v:"", nom:"Hasard"}]; Object.keys(ELEMENTS).forEach(function(k){ els.push({v:k, nom:ELEMENTS[k].nom || (k.charAt(0).toUpperCase()+k.slice(1))}); });
    lbChoix($("lbElement"), els, LABO.el, function(v){ LABO.el = v; });
    var j = $("lbJeux"); j.innerHTML = "";
    JEUX.forEach(function(x){ lbTuile(j, x.nom, LB_JEUX_INFO[x.id]||x.type, function(){ laboJeu(x.id); }, "", LB_ICONES_JEUX[x.id]||"🎮"); });
  }
  if(LABO.onglet==="gages"){
    lbChoix($("lbPerdant"), [{v:"b", nom:S.noms.b||"Lui", cls:"b"},{v:"v", nom:S.noms.v||"Elle", cls:"v"}], LABO.perdant, function(v){ LABO.perdant = v; });
    lbChoix($("lbPartie2"), niveaux, LABO.partie, function(v){ LABO.partie = v; });
    var g = $("lbGages"), gb = $("lbGagesBq"); g.innerHTML = ""; gb.innerHTML = "";
    LB_GAGES.forEach(function(t){
      var bq = t.g===null && t.id!=="classes";
      lbTuile(bq ? gb : g, t.nom, t.info, function(){ laboGage(t); }, t.id.indexOf("oblig")>=0 ? "or" : "", LB_ICONES_GAGES[t.id]||"🎁");
    });
  }
  if(LABO.onglet==="liste") rendreLaboListe();
  if(LABO.onglet==="autres"){
    var a = $("lbAutres"); a.innerHTML = "";
    lbTuile(a, "Tirage du mini-jeu", "La machine qui tire un mini-jeu au hasard", function(){ laboAutre("roulette"); }, "", "🎰");
    lbTuile(a, "Choix libre", "L'écran « Passer ce jeu »", function(){ laboAutre("libre"); }, "", "🤝");
    lbTuile(a, "Fin de partie", "Tableau avec des chiffres d'exemple", function(){ laboAutre("fin"); }, "", "🏆");
  }
}

/* ---------- Onglet « Tous mes gages » ---------- */
function rendreLaboListe(){
  var pour = LABO.lPour==="lui" ? "lui" : "elle";
  lbChoix($("lbLPour"), [{v:"lui", nom:S.noms.b||"Lui", cls:"b"},{v:"elle", nom:S.noms.v||"Elle", cls:"v"}], pour, function(v){ LABO.lPour = v; LABO.lClasse = ""; });
  lbChoix($("lbLNiv"), [{v:"", nom:"Tous"},{v:"medium", nom:"Medium"},{v:"hard", nom:"Hard"},{v:"impossible", nom:"Impossible"}], LABO.lNiv, function(v){ LABO.lNiv = v; });
  var f = $("lbLFiltres"), L = $("lbListe"); f.innerHTML = ""; L.innerHTML = "";
  if(banqueEtat!=="ok"){ L.appendChild(el("p","lb-vide", banqueEtat==="chargement" ? "Chargement de la banque…" : "La banque n'est pas ouverte sur cet appareil.")); return; }
  /* les gages restent cachés derrière le même code que dans la banque */
  if(!deverrouille[pour]){
    var v = el("div","lb-verrou"); v.appendChild(el("p","lb-vide","🔒 Les gages de "+nomPour(pour)+" sont cachés. Entre son code."));
    var inp = el("input"); inp.type = "password"; inp.inputMode = "numeric"; inp.maxLength = 8; inp.autocomplete = "off"; inp.placeholder = "Code";
    var ok = el("button","plein","Ouvrir"), err = el("span","bq-err", codeErreur[pour] ? "Code incorrect" : "");
    var essayer = function(){ if(inp.value === (CODES[pour]||"0000")){ deverrouille[pour] = true; codeErreur[pour] = false; } else codeErreur[pour] = true; rendreLabo(); };
    ok.onclick = essayer; inp.addEventListener("keydown", function(e){ if(e.key==="Enter"){ e.preventDefault(); essayer(); } });
    var row = el("div","lb-verrou-row"); row.appendChild(inp); row.appendChild(ok); v.appendChild(row); v.appendChild(err); L.appendChild(v);
    setTimeout(function(){ try{ inp.focus({preventScroll:true}); }catch(e){} }, 0);
    return;
  }
  var tous = BANQUE.filter(function(g){ return g.pour===pour; });
  var parNiv = tous.filter(function(g){ return !LABO.lNiv || g.niveau===LABO.lNiv; });
  /* filtre par classe (seulement celles qui ont des gages) + recherche */
  var classes = [{v:"", nom:"Toutes les classes"}];
  [{id:"", nom:"Non classé", emoji:"❔"}].concat(CLASSES).forEach(function(c){
    var n = parNiv.filter(function(g){ return (CLASSE[g.classe] ? g.classe : "")===c.id; }).length;
    if(n) classes.push({v:c.id || "-", nom:c.emoji+" "+(c.court||c.nom)+" · "+n});
  });
  if(!classes.some(function(c){ return c.v===LABO.lClasse; })) LABO.lClasse = "";
  var fc = el("div","lb-choix lb-classes"); fc.id = "lbLClasse"; f.appendChild(fc);
  lbChoix(fc, classes, LABO.lClasse, function(v){ LABO.lClasse = v; });
  var cherche = el("input","lb-cherche"); cherche.type = "search"; cherche.placeholder = "🔍 Chercher un mot dans les gages…"; cherche.value = LABO.lCherche||"";
  f.appendChild(cherche);
  var liste = el("div","lb-lignes"); L.appendChild(liste);
  function remplir(){
    liste.innerHTML = "";
    var q = (LABO.lCherche||"").trim().toLowerCase();
    var vis = parNiv.filter(function(g){
      if(LABO.lClasse==="-" && CLASSE[g.classe]) return false;
      if(LABO.lClasse && LABO.lClasse!=="-" && g.classe!==LABO.lClasse) return false;
      return !q || g.texte.toLowerCase().indexOf(q)>=0;
    });
    var ordre = {medium:0, hard:1, impossible:2};
    vis.sort(function(a,b){ return (ordre[a.niveau]-ordre[b.niveau]) || ((a.cree||0)-(b.cree||0)); });
    liste.appendChild(el("p","lb-compte", vis.length+" gage"+(vis.length>1?"s":"")+" sur "+tous.length+" · clique sur un gage pour le simuler"));
    if(!vis.length){ liste.appendChild(el("p","lb-vide","Aucun gage ne correspond.")); return; }
    vis.forEach(function(g){
      var b = el("button","lb-ligne "+(g.pour==="lui" ? "b" : "v")+(g.obligatoire ? " or" : ""));
      var tags = el("span","lb-tags");
      tags.appendChild(el("span","lb-tag niv "+g.niveau, NOM_NIV[g.niveau]||g.niveau));
      var c = CLASSE[g.classe]; tags.appendChild(el("span","lb-tag"+(c ? "" : " non"), c ? c.emoji+" "+(c.court||c.nom) : "Non classé"));
      if(g.obligatoire) tags.appendChild(el("span","lb-tag or","🔒 Obligatoire"));
      if(g.dmin) tags.appendChild(el("span","lb-tag","⏱ "+(g.dmin===g.dmax ? fmtDuree(g.dmin) : fmtDuree(g.dmin)+" – "+fmtDuree(g.dmax))));
      if(g.corps) tags.appendChild(el("span","lb-tag","◎ roue "+CORPS[g.corps].nom));
      if(g.jeu) tags.appendChild(el("span","lb-tag",JEUX_GAGE[g.jeu].icone+" "+JEUX_GAGE[g.jeu].nom));
      if(g.son) tags.appendChild(el("span","lb-tag","🎵 son"));
      b.appendChild(tags);
      b.appendChild(el("span","lb-ligne-txt", g.texte));
      b.appendChild(el("span","lb-ligne-go","▶ Simuler"));
      b.onclick = function(){ laboSimuler(g); };
      liste.appendChild(b);
    });
  }
  cherche.oninput = function(){ LABO.lCherche = cherche.value; remplir(); };
  remplir();
}
$("btnLabo").onclick = function(){ S.arcade = false; retourLabo(); };
$("btnLaboRetour").onclick = function(){ S.labo = false; montrer("modes"); };
