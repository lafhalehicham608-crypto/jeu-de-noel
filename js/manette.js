/* Le Jeu de Noël · Clavier de la télé, liaison téléphone ↔ télé, affichage de la manette */
"use strict";
/* ---------- Clavier / télécommande / clic sur la TV ---------- */
var TOUCHES_COURSE = {q:"bg", a:"bg", d:"bd", arrowleft:"vg", arrowright:"vd", e:"bn", arrowdown:"vn"};
var TOUCHES_TIR = {s:"b", z:"b", w:"b", arrowup:"v", enter:"v", " ":"v"};
function majDirClavier(){ DIRK.b = (touches.bd?1:0)-(touches.bg?1:0); DIRK.v = (touches.vd?1:0)-(touches.vg?1:0); NITK.b = touches.bn?1:0; NITK.v = touches.vn?1:0; }
document.addEventListener("keyup", function(e){ var t = TOUCHES_COURSE[String(e.key).toLowerCase()]; if(t){ touches[t] = false; majDirClavier(); } });
window.addEventListener("blur", function(){ touches = {}; majDirClavier(); });
document.addEventListener("keydown", function(e){
  if(estManette) return;
  var enJeu = S.ecran==="reflexe" || S.ecran==="carte" || S.ecran==="chrono";
  var k = e.key;
  if((k==="Escape"||k==="Backspace"||k==="GoBack"||k==="BrowserBack") && S.ecran!=="accueil" && document.activeElement.tagName!=="INPUT" && document.activeElement.tagName!=="TEXTAREA"){ e.preventDefault(); $("btnQuitter").click(); return; }
  if(S.ecran==="blackjack"){
    var bb = {"1":"tirer","2":"rester"}[k], bv = {"8":"tirer","9":"rester"}[k];
    if(bb){ e.preventDefault(); bjAction("b", bb); } else if(bv){ e.preventDefault(); bjAction("v", bv); }
    return;
  }
  if(S.ecran==="casino"){
    var cb = {"1":"rouge","2":"noir","3":"vert"}[k], cv = {"8":"rouge","9":"noir","0":"vert"}[k];
    if(cb){ e.preventDefault(); csMiser("b", cb); } else if(cv){ e.preventDefault(); csMiser("v", cv); }
    return;
  }
  if(S.ecran==="quiz"){
    var qi = "1234".indexOf(k), qv = "7890".indexOf(k);
    if(qi>=0){ e.preventDefault(); quizRepondre("b", qi); } else if(qv>=0){ e.preventDefault(); quizRepondre("v", qv); }
    return;
  }
  if(S.ecran==="course" || S.ecran==="duel" || S.ecran==="gp" || S.ecran==="rallye"){
    var kk = String(k).toLowerCase(), t = TOUCHES_COURSE[kk];
    if(t){ e.preventDefault(); touches[t] = true; majDirClavier(); }
    else if(S.ecran==="duel" && TOUCHES_TIR[kk] && !e.repeat){ e.preventDefault(); appui(TOUCHES_TIR[kk]); }
    return;
  }
  if(enJeu){
    if(e.repeat) return;
    if(k==="ArrowLeft"||k==="q"||k==="Q"||k==="a"||k==="A"){ e.preventDefault(); appui("b"); }
    else if(k==="ArrowRight"||k==="p"||k==="P"||k==="l"||k==="L"){ e.preventDefault(); appui("v"); }
    return;
  }
  if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].indexOf(k)>=0){
    var tag = document.activeElement && document.activeElement.tagName;
    if(tag==="TEXTAREA" || (tag==="INPUT" && (k==="ArrowLeft"||k==="ArrowRight"))) return;
    var els = Array.prototype.slice.call($(S.ecran).querySelectorAll("input,button:not([disabled])"));
    if(!els.length) return;
    e.preventDefault();
    var i = els.indexOf(document.activeElement);
    i = (k==="ArrowLeft"||k==="ArrowUp") ? (i<=0?els.length-1:i-1) : (i+1)%els.length;
    els[i].focus();
  }
});
["reflexe","carte","chrono"].forEach(function(id){
  $(id).addEventListener("pointerdown", function(e){ appui(e.clientX < window.innerWidth/2 ? "b" : "v"); });
});

/* ---------- Liaison téléphone ↔ télé ---------- */
var room = null;
function etat(){
  var u = null, U = S.jeu;
  if(S.ecran==="uno" && U && U.id==="uno"){
    u = {tour:U.tour, phase:U.phase, att:U.attenteCouleur, aPioche:U.aPioche,
         mains:{b:U.mains.b.slice(), v:U.mains.v.slice()},
         jouables:{b:U.mains.b.map(uJouable), v:U.mains.v.map(uJouable)},
         nb:{b:U.mains.b.length, v:U.mains.v.length}, msg:U.msg};
  }
  var qz = null;
  if(S.ecran==="quiz" && U && U.id==="quiz" && U.q){
    qz = {n:U.n, texte:U.q.texte, opts:U.q.opts, phase:U.phase, rep:U.rep, bonne: U.phase==="revele" ? U.q.bonne : null, score:U.score, msg:U.msg||""};
  }
  var gt = null;
  if(S.ecran==="gage" && S.gt){ var G = S.gt; gt = {dmin:G.dmin, dmax:G.dmax, duree:G.duree, tirage:G.tirage, pause:G.pause, fini:G.fini, lance:!!G.lance, reste: G.lance ? resteMinuteur(G) : 0, jeu:S.gj||"", feu:G.feu||""}; }
  var gc = (S.ecran==="gage" && S.gc) ? {type:S.gc.type, res:S.gc.res, tourne:S.gc.tourne, vu:S.gc.vu} : null;
  var qq = null;
  if(S.ecran==="qui" && U && U.id==="qui"){
    qq = {cle:U.cle, cartes:U.cartes.map(function(p){ return {nom:p.nom, id:p.id, cat:p.cat}; }), secret:U.secret,
          elim:{b:Object.keys(U.elim.b).map(Number), v:Object.keys(U.elim.v).map(Number)}, joker:U.joker, tour:U.tour, type:U.type, n:U.n,
          phase:U.phase, rep:{b:U.rep.b||"", v:U.rep.v||""}, theme:U.theme||null, question:U.question||null, acc:U.acc||null};
  }
  var mg = (S.ecran==="mages" && U && U.id==="mages") ? mgResume() : null;
  var ds = (S.ecran==="dessin" && U && U.id==="dessin") ? dsResume() : null;
  var bm = (S.ecran==="bombe" && U && U.id==="bombe") ? bmResume() : null;
  var cu = (S.ecran==="curling" && U && U.id==="curling") ? cuResume() : null;
  var pa = (S.ecran==="paroles" && U && U.id==="paroles") ? paResume() : null;
  var pf = (S.ecran==="pileface" && U && U.id==="pileface") ? pfResume() : null;
  var av = (S.ecran==="av" && U && U.id==="av") ? avResume() : null;
  return {fond:fondResume(), attenteGage:S.ecran==="resultat" && !!S.attenteGage, blackjack:bjResume(), casino:csResume(), bombe:bm, curling:cu, paroles:pa, pileface:pf, av:av, dessin:ds, mages:mg, v:VERSION_SITE, ecran:S.ecran, phase:S.jeu?S.jeu.phase:null, perdant:S.perdant, visuel:visuelActuel(), noms:S.noms, prets:S.prets||{b:false,v:false}, fait:S.fait, manche:S.manche, uno:u, quiz:qz, qui:qq, gt:gt, gc:gc, gs:(S.ecran==="gage" && S.gs) ? {etat:S.gs.etat, err:S.gs.err||""} : null, oblig:S.ecran==="gage" && !!S.oblig, gclasse:(S.ecran==="gage"||S.ecran==="classe") ? S.gclasse||null : null, gtexte:S.ecran==="gage" ? String(S.gtexte||"") : "", gniveau:S.ecran==="gage" ? S.gniveau||null : null};
}
function diffuser(){
  if(room && !estManette){ room.emit("etat", etat()).catch(function(){}); }
}
function cliquerPrincipal(){
  var b = $(S.ecran).querySelector("[data-primary]:not([disabled])");
  if(b) b.click();
}
function majEtatManette(){
  if(estManette) return;
  if(!room){ $("etatManette").hidden = false; $("etatManette").textContent = "Pas de manette ici : joue au clavier (Q / D et ← / →) ou à la souris"; return; }
  var cotes = {};
  room.peers().forEach(function(p){ if(p.presence && p.presence.role==="manette") cotes[p.presence.cote] = true; });
  ["b","v"].forEach(function(c){
    var box = $(c==="b"?"qrBoxB":"qrBoxV");
    box.classList.toggle("connecte", !!cotes[c]);
    $(c==="b"?"etatB":"etatV").textContent = cotes[c] ? "connecté" : "en attente";
  });
  $("etatManette").hidden = true;
}

function brancherTV(){
  room.presence({role:"tv"}).catch(function(){});
  room.on("tap", function(m){ if(m.data) appui(m.data.side); });
  room.on("choix", function(m){ if(m.data && (!m.data.side || m.data.side===S.perdant)) choisir(m.data.c); });
  room.on("uno", function(m){ if(m.data && S.ecran==="uno") unoAction(m.data); });
  room.on("quitter", function(){ if(S.ecran!=="accueil") quitter(); });
  room.on("passer", function(){ passerJeu(); });
  room.on("quiz", function(m){ if(m.data) quizRepondre(m.data.side, m.data.i); });
  room.on("casino", function(m){ if(m.data) csMiser(m.data.side, m.data.c); });
  room.on("blackjack", function(m){ if(m.data) bjAction(m.data.side, m.data.a); });
  room.on("qui", function(m){ if(m.data && S.ecran==="qui") quiAction(m.data); });
  room.on("curling", function(m){ if(m.data && S.ecran==="curling") cuAction(m.data); });
  room.on("av", function(m){ if(S.ecran==="av") avMsg(m.data); });
  room.on("pileface", function(m){ if(m.data && S.ecran==="pileface") pfChoisir(m.data.side, m.data.c); });
  room.on("paroles", function(m){ if(m.data && S.ecran==="paroles") paRepondre(m.data.side, m.data.t); });
  room.on("bombe", function(m){ if(m.data && S.ecran==="bombe") bmRepondre(m.data.side, m.data.i, m.data.ok); });
  room.on("dessin", function(m){ if(m.data && S.ecran==="dessin") dsAction(m.data); });
  room.on("mage", function(m){ if(m.data && S.ecran==="mages") actionMage(m.data.side, m.data.a); });
  room.on("libre", function(m){ if(m.data) libreGagne(m.data.g); });
  room.on("fond", function(m){ if(m.data) fondAction(m.data.a, m.data.v); });
  room.on("ok", function(){ if(S.ecran==="resultat"){ revelerGage(); return; } if(["accueil","joueurs","modes","intro","fin"].indexOf(S.ecran)>=0) cliquerPrincipal(); });
  room.on("nom", function(m){
    if(!m.data) return;
    if(typeof m.data.b==="string") $("nomB").value = m.data.b.slice(0,16);
    if(typeof m.data.v==="string") $("nomV").value = m.data.v.slice(0,16);
    if((m.data.side==="b" || m.data.side==="v") && typeof m.data.pret==="boolean"){ if(!S.prets) S.prets = {b:false, v:false}; S.prets[m.data.side] = m.data.pret; }
    if(S.ecran==="accueil") montrer("joueurs");
    majNoms(); diffuser();
  });
  room.onPeers(function(c){ majEtatManette(); lireDirManette(c.peers); if((c.joined.length || c.left.length) && S.ecran==="uno") rendreUno(); if(c.joined.length) diffuser(); });
  setInterval(diffuser, 4000);
  majEtatManette();
}

/* ---------- Vue manette ---------- */
var M = {ecran:null};
var COTE = null;  /* "b" (Lui) ou "v" (Elle) pour ce téléphone */
var SALLE = null; /* identifiant du salon temps réel */
$("mBjTirer").onclick = function(){ envoyer("blackjack",{a:"tirer", side:COTE}); };
$("mBjRester").onclick = function(){ envoyer("blackjack",{a:"rester", side:COTE}); };
Array.prototype.forEach.call(document.querySelectorAll(".m-vers-banque"), function(b){ b.onclick = function(){ location.href = location.pathname + "#banque"; }; });
var MV = ["m-attente","m-noms","m-pads","m-course","m-duel","m-gp","m-sumo","m-dessin","m-bombe","m-curling","m-paroles","m-pileface","m-av","m-mages","m-uno","m-quiz","m-casino","m-blackjack","m-qui","m-libre","m-gage","m-cadeau","m-ok"];
function rendreUnoManette(u, noms){
  mMontrer("m-uno");
  var box = $("mUnoCorps"); box.innerHTML = "";
  var aMoi = u.tour===COTE && u.phase==="jeu";
  $("mUnoInfo").className = "eyebrow c"+u.tour;
  $("mUnoInfo").textContent = u.phase!=="jeu" ? "Partie terminée" : aMoi ? (u.att ? "Choisis une couleur" : "À toi de jouer") : (u.att ? noms[u.tour]+" choisit une couleur" : "Au tour de "+noms[u.tour]);
  if(u.msg) box.appendChild(el("p","sub",u.msg));
  if(aMoi && u.att){
    var g = el("div","m-uno-choix");
    UC.forEach(function(c){ var b = el("button","m-gros k-"+c, NOM_COUL[c]); b.onclick = function(){ envoyer("uno",{a:"couleur", c:c, side:COTE}); }; g.appendChild(b); });
    box.appendChild(g);
  }
  var maMain = (u.mains && u.mains[COTE]) || [], jou = (u.jouables && u.jouables[COTE]) || [];
  var main = el("div","m-main");
  maMain.forEach(function(k,i){ var b = carteEl(k,"",true); b.disabled = !(aMoi && !u.att && jou[i]); b.onclick = function(){ envoyer("uno",{a:"jouer", i:i, side:COTE}); }; main.appendChild(b); });
  box.appendChild(main);
  if(aMoi && !u.att){
    var act = el("button","m-gros", u.aPioche ? "Passer" : "Piocher");
    act.onclick = function(){ envoyer("uno",{a: u.aPioche ? "passer" : "piocher", side:COTE}); };
    box.appendChild(act);
  }
}
function lireDirManette(peers){
  var garde = S.cpu ? {j:JOY[S.cpu], d:DIRM[S.cpu], n:NITM[S.cpu]} : null;
  lireDirManette2(peers);
  if(garde){ JOY[S.cpu] = garde.j; DIRM[S.cpu] = garde.d; NITM[S.cpu] = garde.n; }
}
function lireDirManette2(peers){
  var d = {b:0,v:0}, joy = {b:{x:0,y:0}, v:{x:0,y:0}};
  peers.forEach(function(p){ var pr = p.presence; if(pr && pr.role==="manette" && pr.joy && (pr.cote==="b" || pr.cote==="v")) joy[pr.cote] = {x:+pr.joy.x||0, y:+pr.joy.y||0}; });
  JOY = joy;
  peers.forEach(function(p){ var pr = p.presence; if(pr && pr.role==="manette" && pr.dir){ d.b += +pr.dir.b||0; d.v += +pr.dir.v||0; } });
  DIRM.b = Math.max(-1, Math.min(1, d.b)); DIRM.v = Math.max(-1, Math.min(1, d.v));
  var n = {b:0,v:0}; peers.forEach(function(p){ var pr = p.presence; if(pr && pr.role==="manette" && pr.nit){ n.b = n.b || +pr.nit.b||0; n.v = n.v || +pr.nit.v||0; } }); NITM.b = n.b?1:0; NITM.v = n.v?1:0;
}
/* Manette course : l'état des boutons tenus part en continu dans la présence */
var tenu = {b:{}, v:{}};
function envoyerDir(){
  if(!room) return;
  var dir = {b:(tenu.b["1"]?1:0)-(tenu.b["-1"]?1:0), v:(tenu.v["1"]?1:0)-(tenu.v["-1"]?1:0)};
  var nit = {b:tenu.b.n?1:0, v:tenu.v.n?1:0};
  room.presence({dir:dir, nit:nit}).catch(function(){});
}
Array.prototype.forEach.call(document.querySelectorAll(".pad4"), function(p){
  var s = p.getAttribute("data-side"), d = p.getAttribute("data-d");
  p.addEventListener("pointerdown", function(e){ e.preventDefault(); tenu[s][d] = true; p.classList.add("appui"); envoyerDir(); if(navigator.vibrate) try{navigator.vibrate(15)}catch(x){} });
  ["pointerup","pointercancel","pointerleave"].forEach(function(ev){
    p.addEventListener(ev, function(){ if(tenu[s][d]){ tenu[s][d] = false; p.classList.remove("appui"); envoyerDir(); } });
  });
});
var M_ACTION = ["m-course","m-duel","m-gp","m-sumo","m-mages"];
function mMontrer(id){
  MV.forEach(function(v){$(v).hidden = v!==id});
  document.body.classList.toggle("m-action", M_ACTION.indexOf(id)>=0);
  var a = $("mAvatar");
  if(a){ if(["m-attente","m-ok","m-noms"].indexOf(id)>=0){ var sec = $(id); if(a.parentNode!==sec) sec.insertBefore(a, sec.firstChild); a.hidden = false; } else a.hidden = true; }
}
function chargerAvatarManette(){
  var cle = null; try{ cle = localStorage.getItem("jdn-cle"); }catch(e){}
  if(!cle || cle.length!==64 || !COTE) return;
  try{
    firebase.firestore().collection("salons").doc(cle).collection("medias").doc("avatars").get().then(function(d){
      var x = d.exists ? d.data() : null; if(!x || !/^data:image\//.test(x[COTE]||"")) return;
      var i = document.createElement("img"); i.id = "mAvatar"; i.className = "m-avatar"; i.alt = ""; i.src = x[COTE];
      var vis = MV.filter(function(v){ return !$(v).hidden; })[0] || "m-attente";
      document.body.appendChild(i); mMontrer(vis);
    }).catch(function(){});
  }catch(e){}
}
function envoyer(topic,data){ if(room) room.emit(topic,data).catch(function(){}); if(navigator.vibrate) try{navigator.vibrate(25)}catch(e){} }

/* Le gage écrit sur le téléphone : niveau, texte (X = durée, Z = partie du corps) */
function mCarteGage(e, gt, gc){
  var carte = $("mGageCarte"), cle = [e.gtexte, e.gniveau, e.fait, gt ? gt.duree : "", gc ? gc.res : ""].join("|");
  if(carte.getAttribute("data-k")===cle) return;
  carte.setAttribute("data-k", cle); carte.innerHTML = ""; carte.hidden = !e.gtexte || e.fait==="bu";
  if(carte.hidden) return;
  carte.className = "m-carte "+e.perdant;
  var ord = ["medium","hard","impossible"], k = ord.indexOf(e.gniveau);
  if(k>=0){ var nv = el("div","m-niv niv-"+e.gniveau); ord.forEach(function(n, i){ nv.appendChild(el("i", i<=k ? "on" : "")); }); nv.appendChild(el("span","",NOM_NIV[e.gniveau])); carte.appendChild(nv); }
  var p = el("p","m-gtexte"), morceaux = String(e.gtexte).split(/\b([XZ])\b/);
  morceaux.forEach(function(m, i){
    if(i%2===0){ p.appendChild(document.createTextNode(m)); return; }
    if(m==="X") p.appendChild(el("b","m-gx", gt ? (gt.duree ? fmtDuree(gt.duree) : fourchette(gt, " à ")) : "X"));
    else p.appendChild(gc && gc.res ? etiquetteCorps(gc) : el("b","m-gx", gc ? "?" : "Z"));
  });
  carte.appendChild(p);
}
function rendreManette(e){
  if(e && e.visuel && e.visuel!==document.documentElement.getAttribute("data-visuel")) document.documentElement.setAttribute("data-visuel", e.visuel);
  /* La télé a une version plus récente : le téléphone se recharge tout seul (une fois par version) */
  if(e.v && e.v!==VERSION_SITE){
    var deja = null; try{ deja = sessionStorage.getItem("jdn-maj"); }catch(er){}
    if(deja!==e.v){ try{ sessionStorage.setItem("jdn-maj", e.v); }catch(er){} location.replace(location.pathname+"?v="+e.v+(SALLE && COTE ? "&m="+SALLE+"&j="+COTE : "")+location.hash); return; }
  }
  var noms = e.noms||{b:"",v:""};
  rendreFondManette(e.fond);
  $("mPadB").textContent = noms.b || "Bleu"; $("mPadV").textContent = noms.v || "Violet";
  neon(COTE);
  $("mCrB").textContent = noms.b || "Bleu"; $("mCrV").textContent = noms.v || "Violet";
  if((M.ecran==="sumo" || M.ecran==="mages") && e.ecran!==M.ecran) envoyerJoy(0, 0, true);
  if((M.ecran==="course" || M.ecran==="duel" || M.ecran==="gp" || M.ecran==="rallye" || M.ecran==="sumo" || M.ecran==="mages") && e.ecran!==M.ecran){ tenu = {b:{}, v:{}}; envoyerDir(); }
  if(e.ecran==="blackjack" && e.blackjack){
    rendreBlackjackManette(e.blackjack, noms);
  } else if(e.ecran==="casino" && e.casino){
    rendreCasinoManette(e.casino, noms);
  } else if(e.ecran==="quiz" && e.quiz){
    mMontrer("m-quiz");
    var z = e.quiz, moi = z.rep ? z.rep[COTE] : null, cleQ = z.n+"|"+z.phase+"|"+moi;
    var bx = $("mQzBtns");
    if(bx.getAttribute("data-k")!==cleQ){
      bx.setAttribute("data-k", cleQ); bx.innerHTML = "";
      $("mQzQ").textContent = z.texte;
      var pts = function(s){ return "●".repeat(z.score[s]) + "○".repeat(Math.max(0, 2-z.score[s])); };
      $("mQzInfo").textContent = z.phase==="revele" ? (z.msg||"") : (moi!==null && moi!==undefined ? "Raté ! Attends l'autre…" : "Question "+z.n+" · "+(noms[COTE]||"")+" "+pts(COTE));
      z.opts.forEach(function(t, i){
        var b = el("button","qz-rep qz"+i);
        b.appendChild(el("span","lettre","ABCD".charAt(i))); b.appendChild(el("span",null,t));
        if(z.phase==="revele"){ b.disabled = i!==z.bonne; if(i===z.bonne) b.classList.add("choisie"); }
        else if(moi!==null && moi!==undefined){ b.disabled = true; if(i===moi) b.classList.add("choisie"); }
        b.onclick = function(){ envoyer("quiz",{i:i, side:COTE}); Array.prototype.forEach.call(bx.children, function(c){ c.disabled = true; }); b.classList.add("choisie"); };
        bx.appendChild(b);
      });
    }
  } else if(e.ecran==="qui" && e.qui){
    rendreQuiManette(e.qui, noms);
  } else if(e.ecran==="libre"){
    mMontrer("m-libre");
    var lb = $("mLibreBtns");
    if(lb.getAttribute("data-k")!==noms.b+"|"+noms.v){
      lb.setAttribute("data-k", noms.b+"|"+noms.v); lb.innerHTML = "";
      [["b","plein"],["v",""]].forEach(function(x){ var bt = el("button","m-gros "+x[1], (noms[x[0]]||"")+" a gagné"); bt.style.borderColor = "var(--"+(x[0]==="b"?"bleu":"violet")+")"; bt.onclick = function(){ envoyer("libre",{g:x[0]}); }; lb.appendChild(bt); });
    }
  } else if(e.ecran==="mages"){
    rendreMagesManette(e.mages, noms);
  } else if(e.ecran==="duel"){
    mMontrer("m-duel");
  } else if(e.ecran==="gp" || e.ecran==="rallye"){
    mMontrer("m-gp");
  } else if(e.ecran==="av" && e.av){
    rendreAvManette(e.av);
  } else if(e.ecran==="pileface" && e.pileface){
    rendrePileFaceManette(e.pileface, noms);
  } else if(e.ecran==="paroles" && e.paroles){
    rendreParolesManette(e.paroles, noms);
  } else if(e.ecran==="curling"){
    rendreCurlingManette(e.curling);
  } else if(e.ecran==="bombe"){
    rendreBombeManette(e.bombe);
  } else if(e.ecran==="dessin"){
    rendreDessinManette(e.dessin);
  } else if(e.ecran==="sumo"){
    mMontrer("m-sumo");
  } else if(e.ecran==="course"){
    mMontrer("m-course");
  } else if(e.ecran==="uno" && e.uno){
    rendreUnoManette(e.uno, noms);
  } else if(e.ecran==="joueurs"){
    if(M.ecran!=="joueurs"){ $(COTE==="b"?"mNomB":"mNomV").value = noms[COTE]||""; }
    mMontrer("m-noms");
    var pret = !!(e.prets && e.prets[COTE]), autreS = COTE==="b" ? "v" : "b";
    $("mPretBloc").hidden = !pret; $("mValiderNoms").hidden = pret; $(COTE==="b"?"mNomB":"mNomV").disabled = pret;
    if(pret) $("mPretTxt").textContent = e.prets[autreS] ? "Vous êtes prêts tous les deux, ça commence !" : "En attente de "+(noms[autreS] || (autreS==="v" ? "elle" : "lui"))+"…";
  } else if(e.ecran==="reflexe" || e.ecran==="carte" || e.ecran==="chrono"){
    mMontrer("m-pads");
  } else if(e.ecran==="gage" && (e.perdant==="b"||e.perdant==="v")){
    mMontrer("m-gage");
    $("mGageQui").textContent = "Gage pour "+(noms[e.perdant]||"")+(CLASSE[e.gclasse] ? "  ·  "+CLASSE[e.gclasse].emoji+" "+CLASSE[e.gclasse].nom : "");
    var box = $("mGageBtns"); box.className = "m-gage "+e.perdant;
    var gt = e.gt, gc = e.gc, moi = e.perdant===COTE, qui = noms[e.perdant]||"L'autre";
    mCarteGage(e, gt, gc);
    if(gt && gt.lance && !gt.fini){ mChrono.fin = Date.now() + (gt.reste||0); mChrono.pause = !!gt.pause; mChrono.reste = gt.reste||0; mChrono.total = (gt.duree||1)*1000; }
    var cle = e.perdant+"|"+e.fait+"|"+e.manche+"|"+(e.oblig?1:0)+"|"+(gt ? [gt.duree, gt.tirage, gt.pause, gt.fini, gt.lance, gt.feu].join(",") : "")+"|"+(gc ? [gc.res, gc.tourne, gc.vu].join(",") : "")+"|"+(e.gs ? e.gs.etat : "");
    if(box.getAttribute("data-k")!==cle){
      box.setAttribute("data-k",cle); box.innerHTML = "";
      var btn = function(txt, c, plein){ var b = el("button", (plein===false ? "" : "plein ")+"m-gros", txt); b.onclick = function(){ envoyer("choix", c==="pause" ? {c:"pause"} : {c:c, side:COTE}); }; box.appendChild(b); return b; };
      var info = function(txt){ box.appendChild(el("p","sub",txt)); };
      if(gc && gc.res && e.fait!=="bu" && !/\bZ\b/.test(e.gtexte||"")){ var rz = el("p","m-corps"); rz.appendChild(etiquetteCorps(gc)); box.appendChild(rz); }
      if(gt && gt.duree && e.fait===true && !gt.lance && !/\bX\b/.test(e.gtexte||"")) info("Durée : "+fmtDuree(gt.duree));
      if(e.fait==="bu"){ box.appendChild(verreBu(e.perdant)); }
      else if(e.fait===false){
        if(gt && !gt.duree) info(gt.dmin===gt.dmax ? "⏱ Ce gage dure "+fmtDuree(gt.dmin) : "⏱ Ce gage durera entre "+fmtDuree(gt.dmin)+" et "+fmtDuree(gt.dmax)+", tiré au hasard");
        if(gc && !gc.res) info("◎ La partie du corps sera tirée à la roue");
        if(e.gs) info("🎵 Gage musical : il dure toute la chanson, jouée sur la télé.");
        if(gt && JEUX_GAGE[gt.jeu]) info(JEUX_GAGE[gt.jeu].icone+" "+JEUX_GAGE[gt.jeu].nom+" : "+JEUX_GAGE[gt.jeu].regle);
        if(e.oblig){ var ob = el("p","m-oblig","🔒 Gage exceptionnel · obligatoire"); box.appendChild(ob); info("Impossible de boire pour y échapper."); }
        if(moi){ btn(e.oblig ? "Je le fais (obligatoire)" : "Je le fais", "fais"); if(!e.oblig) btn("Je bois", "bois", false); }
        else info("C'est à "+qui+" de choisir : le faire ou boire.");
      }
      /* le gage est accepté : roue, durée, minuteur */
      else if(gc && !gc.vu){
        if(moi && !gc.res && !gc.tourne){ info("Roue du corps "+(CORPS[gc.type] ? CORPS[gc.type].nom : "")); btn("Tourner la roue", "corps"); }
        else info(gc.res ? "Regarde la télé…" : gc.tourne ? "La roue tourne…" : qui+" doit tourner la roue.");
      } else if(e.gs){
        /* gage musical : le son sort de la télé, les deux téléphones servent de télécommande */
        var sb = function(txt, c, plein){ var b = el("button", (plein===false ? "" : "plein ")+"m-gros", txt); b.onclick = function(){ envoyer("choix", {c:c}); }; box.appendChild(b); return b; };
        var es = e.gs.etat;
        if(es==="attente"){ info("🎵 Le son va se jouer sur la télé."); sb("▶  Play", "son-play"); }
        else if(es==="charge") info("Chargement du son sur la télé…");
        else if(es==="bloque"){ info("La télé a bloqué le son : appuie sur Play directement sur la télé."); sb("▶  Réessayer", "son-play"); }
        else if(es==="joue"){ info("🎵 Ça joue sur la télé"); sb("❚❚  Pause", "son-pause"); sb("↺  Recommencer", "son-recommencer", false); }
        else if(es==="pause"){ info("Son en pause"); sb("▶  Reprendre", "son-play"); sb("↺  Recommencer", "son-recommencer", false); }
        else if(es==="fini"){ var mf = el("div","montre m-montre"); mf.style.color = "var(--"+(e.perdant==="b"?"bleu":"violet")+")"; box.appendChild(mf); majMontre(mf, "ARRÊTEZ !", 1, "stop", ""); if(moi) btn("Manche suivante", "fait"); }
        else if(es==="erreur"){ info("⚠ "+(e.gs.err||"Le son ne peut pas être lu.")); if(moi) btn("C'est fait", "fait"); }
      } else if(gt && !gt.duree){
        if(moi && !gt.tirage){ info("Durée : "+fourchette(gt, " et ", "entre ")); btn("Tirer la durée", "duree"); }
        else info(gt.tirage ? "Tirage de la durée…" : qui+" doit tirer la durée.");
      } else if(gt && !gt.lance){
        if(moi) btn("Lancer le minuteur", "go"); else info(qui+" va lancer le minuteur.");
      } else if(gt){
        if(gt.feu && !gt.fini){ var fz = el("div","feu "+gt.feu); fz.appendChild(el("span","feu-lampe")); fz.appendChild(el("span","feu-txt", gt.feu==="vert" ? "Feu vert · vas-y" : "Feu rouge · stop !")); box.appendChild(fz); try{ if(navigator.vibrate) navigator.vibrate(gt.feu==="rouge" ? [120,60,120] : 60); }catch(err){} }
        var mc = el("div","montre m-montre"); mc.id = "mChrono"; mc.style.color = "var(--"+(e.perdant==="b"?"bleu":"violet")+")"; box.appendChild(mc);
        if(gt.fini){ majMontre(mc, "ARRÊTEZ !", 1, "stop", ""); if(moi) btn("Manche suivante", "fait"); }
        else { majMontre(mc, fmtChrono(gt.reste||0), (gt.reste||0)/((gt.duree||1)*1000), gt.pause ? "pause" : "", gt.pause ? "pause" : ""); btn(gt.pause ? "Reprendre" : "Pause", "pause", false); }
      } else {
        if(moi) btn("C'est fait", "fait"); else info(qui+" fait son gage. Surveille bien !");
      }
    }
  } else if(e.ecran==="classe"){
    mMontrer("m-ok"); $("mOk").hidden = true;
    var ce = CLASSE[e.gclasse];
    $("mOkTitre").textContent = ce ? "Classe du gage : "+ce.emoji+" "+ce.nom : "La roue des gages tourne…";
  } else if(e.ecran==="resultat" && (e.attenteGage || mCdo.jusque > Date.now() || (mCdo.attendait && !mCdo.ouvert))){
    /* le cadeau 3D : il flotte, on le touche, il s'ouvre ici et la télé révèle le gage */
    if(!e.attenteGage && !mCdo.ouvert) mOuvrirCadeau(false);
    mMontrer("m-cadeau"); mPreparerCadeau(e.perdant, noms[e.perdant]||"");
  } else if(e.ecran==="roulette" || e.ecran==="resultat" || e.ecran==="banque" || e.ecran==="persos" || e.ecran==="qui" || e.ecran==="labo"){
    mMontrer("m-ok"); $("mOkTitre").textContent = e.ecran==="roulette" ? "Tirage du mini-jeu…" : e.ecran==="banque" ? "Banque à gages ouverte sur la télé" : e.ecran==="persos" ? "Personnages ouverts sur la télé" : e.ecran==="labo" ? "Labo ouvert sur la télé" : e.ecran==="qui" ? "Qui est-ce ? · regarde la télé" : "Résultat à l'écran";
    $("mOk").hidden = true;
  } else {
    mMontrer("m-ok"); $("mOk").hidden = false;
    var titres = {accueil:"Accueil", modes:"Choix du mode", intro:"Nouvelle partie", fin:"Fin de partie"};
    $("mOkTitre").textContent = titres[e.ecran] || "";
    $("mOk").textContent = e.ecran==="accueil" ? "Jouer" : e.ecran==="modes" ? "Mode classique" : e.ecran==="intro" ? "Lancer la partie" : "Continuer";
  }
  $("mQuitter").hidden = e.ecran==="accueil";
  $("mPasser").hidden = ["roulette","reflexe","carte","chrono","course","uno","duel","gp","rallye","sumo","dessin","bombe","quiz","casino","blackjack","qui","mages","curling","paroles","pileface","av"].indexOf(e.ecran)<0;
  mCdo.attendait = e.ecran==="resultat" && !!e.attenteGage;
  M.ecran = e.ecran;
}
function brancherManette(){
  room.presence({role:"manette", cote:COTE}).catch(function(){});
  $("mAttTitre").textContent = "Connexion à la télé…";
  $("mAttSub").textContent = "Garde le jeu ouvert sur la télé.";
  room.on("etat", function(m){ if(m.data && !m.sameTab) rendreManette(m.data); });
}
Array.prototype.forEach.call(document.querySelectorAll(".pad:not(.pad4)"), function(p){
  p.addEventListener("pointerdown", function(e){
    e.preventDefault(); var s = p.getAttribute("data-side");
    p.classList.add("appui"); setTimeout(function(){p.classList.remove("appui")},120);
    envoyer("tap",{side:s});
  });
});
$("mValiderNoms").onclick = function(){
  var n = $(COTE==="b"?"mNomB":"mNomV").value.trim();
  if(!n){ $(COTE==="b"?"mNomB":"mNomV").focus(); return; }
  var d = {side:COTE, pret:true}; d[COTE] = n; envoyer("nom", d);
  if(document.activeElement && document.activeElement.blur) document.activeElement.blur();
};
$("mPasPret").onclick = function(){ envoyer("nom", {side:COTE, pret:false}); };
$("mOk").onclick = function(){ envoyer("ok",{}); };
var mCdo = {cle:"", ouvert:false, jusque:0};
function mPreparerCadeau(s, nom){
  var cle = s+"|"+nom+"|"+(M.ecran==="resultat" ? "r" : "n");
  if(mCdo.cle===cle && M.ecran==="resultat") return;
  mCdo.cle = cle;
  if(mCdo.ouvert && mCdo.jusque > Date.now()) return;
  mCdo.ouvert = false;
  var v = "?v="+VERSION_SITE, z = $("mCdoZone");
  $("mCdoCorps").src = "img/cadeau-corps-"+s+".webp"+v; $("mCdoCouv").src = "img/cadeau-couvercle-"+s+".webp"+v;
  z.className = "res-reveler m-cdo-zone "+s; $("mCdo").classList.remove("ouvre");
  $("mCdoPour").innerHTML = ""; $("mCdoPour").appendChild(document.createTextNode("Un gage attend ")); $("mCdoPour").appendChild(el("b","",nom));
  cdoEtincelles($("mCdoEtin"));
}
function mOuvrirCadeau(envoi){
  if(mCdo.ouvert) return;
  mCdo.ouvert = true; mCdo.jusque = Date.now()+1600;
  $("mCdo").classList.add("ouvre"); $("mCdoZone").classList.add("ouvre");
  try{ if(navigator.vibrate) navigator.vibrate([30,60,30,60,140]); }catch(er){}
  setTimeout(function(){ cdoGerbe($("mCdoEtin")); }, 500);
  if(envoi) envoyer("ok",{});
}
$("mCdo").onclick = function(){ mOuvrirCadeau(true); };
var mqT=null, mpT=null;
/* Minuteur affiché sur le téléphone, recalé à chaque état reçu de la télé */
var mChrono = {fin:0, pause:false, reste:0, total:1000};
setInterval(function(){
  var c = document.getElementById("mChrono"); if(!c || c.classList.contains("stop")) return;
  var r = Math.max(0, mChrono.pause ? mChrono.reste : mChrono.fin - Date.now());
  majMontre(c, fmtChrono(r), r/mChrono.total, mChrono.pause ? "pause" : (r<=10000 ? "urgent" : ""), mChrono.pause ? "pause" : "");
}, 250);
$("mPasser").addEventListener("pointerdown", function(e){ e.stopPropagation(); });
$("mPasser").onclick = function(){
  var b = $("mPasser");
  if(b.classList.contains("confirme")){ clearTimeout(mpT); b.classList.remove("confirme"); b.textContent = "Passer ce jeu"; envoyer("passer",{}); return; }
  b.classList.add("confirme"); b.textContent = "Appuie encore pour passer";
  mpT = setTimeout(function(){ b.classList.remove("confirme"); b.textContent = "Passer ce jeu"; }, 3000);
};
$("mQuitter").addEventListener("pointerdown", function(e){ e.stopPropagation(); });
$("mQuitter").onclick = function(){
  var b=$("mQuitter");
  if(b.classList.contains("confirme")){ clearTimeout(mqT); b.classList.remove("confirme"); b.textContent="Arrêter le jeu"; envoyer("quitter",{}); return; }
  b.classList.add("confirme"); b.textContent="Appuie encore pour quitter";
  mqT=setTimeout(function(){ b.classList.remove("confirme"); b.textContent="Arrêter le jeu"; },3000);
};
$("btnRetourTV").onclick = function(){ location.href = location.pathname; };

/* ---------- Manette horizontale : invitation à tourner le téléphone ---------- */
(function(){
  var b = $("mtPleinEcran"), v = $("mtVertical"), el = document.documentElement;
  try{ if(sessionStorage.getItem("jdn-vertical")==="1") document.body.classList.add("m-vertical-ok"); }catch(e){}
  /* Android : plein écran puis verrouillage en paysage. iPhone : pas possible, on demande de tourner. */
  if(b && el.requestFullscreen && screen.orientation && screen.orientation.lock) b.hidden = false;
  if(b) b.onclick = function(){
    el.requestFullscreen({navigationUI:"hide"}).then(function(){ return screen.orientation.lock("landscape"); }).catch(function(){});
  };
  if(v) v.onclick = function(){ document.body.classList.add("m-vertical-ok"); try{ sessionStorage.setItem("jdn-vertical","1"); }catch(e){} };
})();

/* ---------- Pas de zoom sur la manette ---------- */
(function(){
  if(!estManette) return;
  document.documentElement.classList.add("tel");
  /* iPhone : pincer pour zoomer */
  ["gesturestart","gesturechange","gestureend"].forEach(function(t){ document.addEventListener(t, function(e){ e.preventDefault(); }, {passive:false}); });
  /* pincer à deux doigts (Android et iPhone) */
  document.addEventListener("touchmove", function(e){ if(e.touches.length>1 || (e.scale && e.scale!==1)) e.preventDefault(); }, {passive:false});
  /* double appui rapide qui zoome */
  var dernier = 0;
  document.addEventListener("touchend", function(e){
    var t = e.target, n = Date.now();
    var bouton = t && t.closest && t.closest("button, input, textarea, a, .pad, .tq-joy");
    if(n-dernier<350 && !bouton) e.preventDefault();
    dernier = n;
  }, {passive:false});
  document.addEventListener("dblclick", function(e){ e.preventDefault(); }, {passive:false});
  document.addEventListener("contextmenu", function(e){ if(!(e.target && e.target.tagName==="INPUT")) e.preventDefault(); });
})();
/* ---------- Installer la manette comme une appli ---------- */
(function(){
  if(!estManette) return;
  var bloc = $("mInstaller"), btn = $("mInstBtn"), txt = $("mInstTxt"), invite = null;
  var installee = (window.matchMedia && (matchMedia("(display-mode: fullscreen)").matches || matchMedia("(display-mode: standalone)").matches)) || navigator.standalone===true;
  var ferme = false; try{ ferme = localStorage.getItem("jdn-install-ferme")==="1"; }catch(e){}
  if(installee || ferme || !bloc) return;
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform==="MacIntel" && navigator.maxTouchPoints>1);
  if(ios){ txt.textContent = "Bouton Partager ⬆︎ (en bas dans Safari, en haut dans Chrome), puis « Sur l'écran d'accueil ». Elle s'ouvrira en plein écran."; bloc.hidden = false; }
  else txt.textContent = "Menu ⋮ du navigateur, puis « Installer l'application » ou « Ajouter à l'écran d'accueil ».";
  window.addEventListener("beforeinstallprompt", function(e){ e.preventDefault(); invite = e; btn.hidden = false; txt.textContent = "Elle s'ouvrira en plein écran, sans la barre du navigateur."; bloc.hidden = false; });
  if(!ios) setTimeout(function(){ if(!invite) bloc.hidden = false; }, 4000);
  btn.onclick = function(){ if(!invite) return; invite.prompt(); invite.userChoice.then(function(){ invite = null; bloc.hidden = true; }).catch(function(){}); };
  $("mInstFermer").onclick = function(){ bloc.hidden = true; try{ localStorage.setItem("jdn-install-ferme","1"); }catch(e){} };
  window.addEventListener("appinstalled", function(){ bloc.hidden = true; });
})();

/* ---------- Télécommande de la musique de fond (en haut à gauche des téléphones) ---------- */
function rendreFondManette(f){
  /* le bouton est toujours là ; si la télé n'envoie rien sur la musique, elle a une ancienne version du site */
  $("mFond").hidden = false;
  ["mFondPlay","mFondSuiv","mFondMuet","mFondAuto","mFondCurseur"].forEach(function(id){ $(id).disabled = !f; });
  if(!f){ $("mFond").classList.add("off"); $("mFondTitre").textContent = "La télé n'a pas la musique de fond"; $("mFondVol").textContent = "Recharge la page sur la télé pour avoir la dernière version du site."; return; }
  $("mFond").classList.toggle("off", !!f.pause || !f.on);
  $("mFondTitre").textContent = f.titre ? "♪ "+f.titre : (f.bloque ? "Appuie sur la télé pour lancer la musique" : f.on ? "Musique de fond" : "Musique de fond (pas lancée)");
  var enPause = !!f.pause || !f.on; $("mFondPlay").textContent = enPause ? "Lecture" : "Pause"; $("mFondPlay").setAttribute("data-a", enPause ? "play" : "pause");
  $("mFondMuet").classList.toggle("actif", !!f.muet); $("mFondMuet").textContent = f.muet ? "🔇 Muet" : "🔈 Muet";
  $("mFondAuto").classList.toggle("actif", f.mode!=="manuel");
  if(!mFondGlisse) $("mFondCurseur").value = f.muet ? 0 : (f.vol||0);
  $("mFondVol").textContent = f.muet ? "Son coupé" : f.mode==="manuel" ? "Manuel · "+f.vol+" %" : "Auto · "+f.vol+" % (le volume suit le jeu)";
}
$("mFond").onclick = function(){ $("mFondPanneau").hidden = !$("mFondPanneau").hidden; };
$("mFondPlay").onclick = function(){ envoyer("fond", {a:$("mFondPlay").getAttribute("data-a")||"pause"}); };
$("mFondSuiv").onclick = function(){ envoyer("fond", {a:"suivant"}); };
$("mFondMuet").onclick = function(){ envoyer("fond", {a:"muet"}); };
$("mFondAuto").onclick = function(){ envoyer("fond", {a:"auto"}); };
/* le curseur : on règle soi-même (passe en manuel) ; envoi au plus toutes les 0,25 s pendant qu'on glisse */
var mFondGlisse = false, mFondDernier = 0;
$("mFondCurseur").addEventListener("input", function(e){
  mFondGlisse = true; var now = Date.now();
  $("mFondVol").textContent = "Manuel · "+e.target.value+" %";
  if(now - mFondDernier > 250){ mFondDernier = now; envoyer("fond", {a:"vol", v:+e.target.value}); }
});
$("mFondCurseur").addEventListener("change", function(e){ envoyer("fond", {a:"vol", v:+e.target.value}); setTimeout(function(){ mFondGlisse = false; }, 600); });
