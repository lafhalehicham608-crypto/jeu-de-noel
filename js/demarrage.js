/* Le Jeu de Noël · Démarrage : salon temps réel (Firebase), banque privée, mode banque seule */
"use strict";
/* ---------- Démarrage ---------- */
if(estManette){ $("tv").hidden = true; $("manette").hidden = false; document.body.style.overflow = "hidden"; }
else { montrer("accueil"); }

var VERSION_SITE = "129";
/* Mise en mémoire du site (sw.js) : ouverture quasi instantanée et tient les petites coupures de wifi.
   Pas en local (sauf ?sw=1) pour ne pas garder d'anciens fichiers pendant les essais. */
(function(){
  if(!("serviceWorker" in navigator) || location.protocol!=="https:" && !/[?&]sw=1/.test(location.search)) return;
  window.addEventListener("load", function(){ navigator.serviceWorker.register("sw.js?v="+VERSION_SITE).catch(function(){}); });
})();
/* ---------- Liaison télé ↔ téléphone (Firebase Realtime Database) ----------
   La télé et la manette partagent un « salon » salles/<id> :
   - etat        : l'état du jeu publié par la télé
   - vers_tv     : actions envoyées par la manette (supprimées une fois lues)
   - presence/tv, presence/tel : qui est connecté (effacé automatiquement à la déconnexion) */
function nettoyer(v){ try{ return JSON.parse(JSON.stringify(v===undefined ? null : v)); }catch(e){ return null; } }
function SalonRT(id, role){
  var base = firebase.database().ref("salles/"+id);
  var autresRoles = role==="tv" ? ["tel_b","tel_v"] : ["tv"];
  var handlers = {}, peersFns = [], moi = {en_ligne:true}, pres = {};
  var instance = Math.random().toString(36).slice(2, 12);
  if(role==="tv") moi.instance = instance;
  function declencher(t, d){ (handlers[t] || []).forEach(function(fn){ try{ fn({topic:t, data:d, sameTab:false}); }catch(e){} }); }
  function notifier(j, l){ var ps = api.peers(); peersFns.forEach(function(fn){ try{ fn({peers:ps, joined:j, left:l, updated:[]}); }catch(e){} }); }
  var api = {
    emit: function(t, d){
      if(role==="tv" && !api.actif) return Promise.resolve();
      if(role==="tv" && t==="etat") base.child("etat").set({d:nettoyer(d), ts:Date.now()}).catch(function(){});
      else if(role!=="tv") base.child("vers_tv").push({t:t, d:nettoyer(d)}).catch(function(){});
      return Promise.resolve();
    },
    on: function(t, fn){ (handlers[t] = handlers[t] || []).push(fn); return function(){}; },
    presence: function(p){
      for(var k in p){ if(p[k]===null) delete moi[k]; else moi[k] = p[k]; }
      if(role==="tv" && !api.actif) return Promise.resolve();
      base.child("presence/"+role).set(nettoyer(moi)).catch(function(){});
      return Promise.resolve();
    },
    peers: function(){ return autresRoles.filter(function(r){ return pres[r]; }).map(function(r){ return {presence:pres[r]}; }); },
    onPeers: function(fn){ peersFns.push(fn); return function(){}; },
    onClose: null, onOpen: null, onActif: null, actif: true,
    reprendre: function(){ api.actif = true; maPresence.onDisconnect().remove(); maPresence.set(nettoyer(moi)).catch(function(){}); if(api.onActif) api.onActif(true); }
  };
  var maPresence = base.child("presence/"+role);
  firebase.database().ref(".info/connected").on("value", function(s){
    if(s.val()===true && api.actif){ maPresence.onDisconnect().remove(); maPresence.set(nettoyer(moi)).catch(function(){}); }
  });
  autresRoles.forEach(function(r){
    base.child("presence/"+r).on("value", function(s){
      var avant = !!pres[r], v = s.val();
      if(v && typeof v==="object") pres[r] = v; else delete pres[r];
      if(!avant && pres[r]){ notifier([1], []); if(api.onOpen) api.onOpen(); }
      else if(avant && !pres[r]){ notifier([], [1]); if(api.onClose) api.onClose(); }
      else notifier([], []);
    });
  });
  if(role==="tv"){
    /* Une seule télé pilote le salon : la dernière ouverte prend la main */
    var revendique = false;
    maPresence.set(nettoyer(moi)).then(function(){ revendique = true; }).catch(function(){ revendique = true; });
    maPresence.on("value", function(s){
      if(!revendique) return;
      var v = s.val();
      if(!v){ if(api.actif){ maPresence.onDisconnect().remove(); maPresence.set(nettoyer(moi)).catch(function(){}); } return; }
      var actif = v.instance===instance;
      if(actif!==api.actif){ api.actif = actif; if(!actif) maPresence.onDisconnect().cancel(); if(api.onActif) api.onActif(actif); }
    });
    var inbox = base.child("vers_tv");
    inbox.remove().catch(function(){});
    inbox.on("child_added", function(s){
      if(!api.actif) return;
      var m = s.val(); s.ref.remove().catch(function(){});
      if(m && typeof m.t==="string") declencher(m.t, m.d);
    });
  } else {
    base.child("etat").on("value", function(s){ var v = s.val(); if(v && v.d && pres.tv) declencher("etat", v.d); });
  }
  return api;
}
function idAleatoire(){ return "jdn"+Math.random().toString(36).slice(2,12)+Math.random().toString(36).slice(2,8); }
/* Code de connexion : « L » (Lui) ou « E » (Elle) + l'identifiant de la salle, en groupes de 4.
   Il contient la même chose que l'ancien QR code : la télé et le joueur. */
function codeConnexion(id, c){
  var corps = id.replace(/^jdn/, "").toLowerCase();
  return (c==="b" ? "L" : "E")+" · "+corps.replace(/(.{4})(?=.)/g, "$1 ");
}
function lireCodeConnexion(txt){
  var t = String(txt||"").toLowerCase().replace(/[^a-z0-9]/g, "");
  var j = t.charAt(0)==="l" ? "b" : t.charAt(0)==="e" ? "v" : null, corps = t.slice(1);
  if(!j || corps.length < 9 || corps.length > 30) return null;
  return {id:"jdn"+corps, j:j};
}
var codeMasque = {};
function afficherCodes(id){
  ["b","v"].forEach(function(c){
    var X = c==="b" ? "B" : "V", val = $("code"+X), bt = $("codeBtn"+X);
    val.textContent = codeConnexion(id, c);
    bt.onclick = function(){
      var ouvert = val.hidden;
      val.hidden = !ouvert; bt.textContent = ouvert ? "Cacher" : "Code"; bt.setAttribute("aria-expanded", String(ouvert));
      clearTimeout(codeMasque[c]);
      if(ouvert) codeMasque[c] = setTimeout(function(){ val.hidden = true; bt.textContent = "Code"; bt.setAttribute("aria-expanded","false"); }, 90000);
    };
  });
}
function firebaseOK(){
  var cfg = window.FIREBASE_CONFIG;
  if(!window.firebase || !cfg || !cfg.apiKey || /REMPLACE/.test(cfg.apiKey)) return false;
  try{ if(!firebase.apps.length) firebase.initializeApp(cfg); return true; }catch(e){ return false; }
}
function demarrerTV(){
  if(!firebaseOK() || !firebase.database){ $("qrBoxB").hidden = true; $("qrBoxV").hidden = true; $("etatManette").hidden = false; $("etatManette").textContent = "Manette indisponible : vérifie la connexion internet de la télé."; return; }
  var id = null; try{ id = localStorage.getItem("jdn-salle"); }catch(e){}
  if(!id || !/^jdn[a-z0-9]{10,}$/.test(id)){ id = idAleatoire(); try{ localStorage.setItem("jdn-salle", id); }catch(e){} }
  room = SalonRT(id, "tv"); SALLE = id;
  var ov = document.createElement("section");
  ov.className = "screen"; ov.hidden = true; ov.style.zIndex = "60"; ov.style.background = "var(--bg)";
  ov.appendChild(el("p","big","Le jeu est ouvert sur un autre écran"));
  ov.appendChild(el("p","sub","Une seule télé peut piloter la partie à la fois. Ferme cet onglet, ou reprends la main ici."));
  var rp = el("button","plein","Jouer sur cet écran"); rp.onclick = function(){ room.reprendre(); diffuser(); };
  ov.appendChild(rp); document.body.appendChild(ov);
  room.onActif = function(a){ ov.hidden = a; if(a) diffuser(); };
  brancherTV();
  room.presence({role:"tv"});
  afficherCodes(id);
  majEtatManette();
}
function lireHash(){
  var o = {};
  location.hash.replace(/^#/, "").split("&").forEach(function(kv){ var p = kv.split("="); if(p[0]) o[p[0]] = decodeURIComponent(p[1]||""); });
  return o;
}
/* Saisie du code sur le téléphone : on garde la télé et le joueur, puis on relance la manette */
(function(){
  var f = $("mCodeForm"); if(!f) return;
  f.onsubmit = function(e){
    e.preventDefault();
    var r = lireCodeConnexion($("mCode").value), err = $("mCodeErr");
    if(!r){ err.hidden = false; err.textContent = "Code incomplet : il commence par L ou E, suivi de lettres et de chiffres."; return; }
    try{ localStorage.setItem("jdn-manette", JSON.stringify(r)); }catch(er){}
    try{ history.replaceState(null, "", location.pathname+"?m="+r.id+"&j="+r.j+"#manette="+r.id+"&j="+r.j); }catch(er){}
    location.reload();
  };
})();
function demarrerManette(){
  var h = lireHash();
  /* Appli installée : on retrouve la dernière télé et le dernier joueur de ce téléphone */
  /* l'adresse garde aussi la télé et le joueur dans « ?m=…&j=… » (au cas où l'iPhone perd la fin de l'adresse) */
  if(!h.manette){ var q = /[?&]m=([a-z0-9]+)/i.exec(location.search), qj = /[?&]j=([bv])/.exec(location.search); if(q){ h.manette = q[1]; if(qj) h.j = qj[1]; } }
  if(!h.manette){ try{ var sv = JSON.parse(localStorage.getItem("jdn-manette")||"null"); if(sv && sv.id){ h.manette = sv.id; if(sv.j) h.j = sv.j; try{ history.replaceState(null, "", location.pathname+location.search+"#manette="+sv.id+(sv.j ? "&j="+sv.j : "")); }catch(e){} } }catch(e){} }
  var id = (h.manette || "").replace(/[^a-z0-9]/gi, "");
  COTE = h.j==="b" || h.j==="v" ? h.j : null;
  if(id && !COTE){
    $("mCodeForm").hidden = true;
    $("mAttTitre").textContent = "Qui es-tu ?";
    $("mAttSub").textContent = "Choisis ton joueur pour cette manette.";
    var ch = el("div","m-choix-cote");
    [["b","Lui"],["v","Elle"]].forEach(function(x){ var b = el("button","m-gros "+x[0], x[1]); b.onclick = function(){ location.hash = "manette="+id+"&j="+x[0]; location.reload(); }; ch.appendChild(b); });
    $("m-attente").insertBefore(ch, $("btnRetourTV"));
    return;
  }
  if(!id || id.length < 12 || !firebaseOK() || !firebase.database){
    $("mAttTitre").textContent = "Entre le code de la télé";
    $("mAttSub").textContent = "Sur la télé, touche « Code » sous ton nom, puis tape-le ici.";
    return;
  }
  /* Ce téléphone ne garde que les commandes de son joueur */
  Array.prototype.forEach.call(document.querySelectorAll(".pad, .pad4"), function(p){ if(p.getAttribute("data-side")!==COTE) p.hidden = true; });
  document.querySelector(".pads").classList.add("solo"); document.querySelector(".pads4").classList.add("solo");
  $(COTE==="b"?"mNomV":"mNomB").hidden = true;
  $(COTE==="b"?"mNomB":"mNomV").placeholder = "Ton prénom";
  neon(COTE);
  try{ localStorage.setItem("jdn-manette", JSON.stringify({id:id, j:COTE})); }catch(e){}
  try{ history.replaceState(null, "", location.pathname+"?m="+id+"&j="+COTE+"#manette="+id+"&j="+COTE); }catch(e){}
  room = SalonRT(id, "tel_"+COTE); SALLE = id;
  brancherManette();
  $("mCodeForm").hidden = true;
  $("mAttTitre").textContent = "Recherche de la télé…";
  $("mAttSub").textContent = "Garde le jeu ouvert sur la télé.";
  var t = setTimeout(function(){
    if(!room.peers().length){ $("mAttTitre").textContent = "Télé introuvable"; $("mCodeForm").hidden = false; $("mAttSub").textContent = "Vérifie que le jeu est ouvert sur la télé, ou entre à nouveau son code."; }
  }, 6000);
  room.onOpen = function(){ clearTimeout(t); $("mCodeForm").hidden = true; $("mAttTitre").textContent = "Manette connectée"; $("mAttSub").textContent = "Regarde la télé."; };
  room.onClose = function(){ mMontrer("m-attente"); M.ecran = null; $("mCodeForm").hidden = false; $("mAttTitre").textContent = "Télé déconnectée"; $("mAttSub").textContent = "La manette se reconnectera dès que le jeu sera rouvert sur la télé."; };
}

/* ---------- Banque à gages : Firestore, rangée sous une clé tirée du code d'accès ---------- */
/* Jeu privé : on entre avec le code d'accès. Les anciens liens privés (…#cle=…) ne donnent plus accès :
   ils servent seulement, une fois, à déménager l'ancienne banque vers la nouvelle (copie puis effacement). */
var CLE_VERSION = "3";
/* empreinte de contrôle : permet de refuser un mauvais code sans écrire le code ici */
var CLE_CONTROLE = "9711cc2160529f8dde111deb1d8b860c4d8a0c384a46d33df2d2ef2956e93f8c";
function controleCle(hex){
  return crypto.subtle.digest("SHA-256", new TextEncoder().encode("verif:"+hex)).then(function(buf){
    return Array.prototype.map.call(new Uint8Array(buf), function(b){ return ("0"+b.toString(16)).slice(-2); }).join("")===CLE_CONTROLE;
  });
}
function cleDepuisCode(code){
  var enc = new TextEncoder();
  return crypto.subtle.importKey("raw", enc.encode(code), "PBKDF2", false, ["deriveBits"]).then(function(k){
    return crypto.subtle.deriveBits({name:"PBKDF2", salt:enc.encode("jeu-de-noel:acces:v2"), iterations:250000, hash:"SHA-256"}, k, 256);
  }).then(function(buf){
    return Array.prototype.map.call(new Uint8Array(buf), function(b){ return ("0"+b.toString(16)).slice(-2); }).join("");
  });
}
var ANCIENNE_CLE = null;
function appliquerCle(hex){
  if(unsubBanque){ unsubBanque(); unsubBanque = null; }
  CLE = hex;
  try{ localStorage.setItem("jdn-cle", CLE); localStorage.setItem("jdn-cle-v", CLE_VERSION); }catch(e){}
  BANQUE = []; banqueEtat = db ? "chargement" : "config"; rendreBanque();
  var v = $("verrouPrive"); if(v) v.hidden = true;
  if(!db) return;
  if(ANCIENNE_CLE && ANCIENNE_CLE!==CLE) demenagerBanque(ANCIENNE_CLE, CLE).then(brancherDb, brancherDb);
  else brancherDb();
}
/* Copie gages et médias de l'ancienne clé vers la nouvelle, puis efface l'ancienne copie (seulement si tout a été copié) */
function demenagerBanque(vieille, neuve){
  var ref = function(c, col){ return db.collection("salons").doc(c).collection(col); };
  var info = function(t){ var m = $("bqMsg"); if(m) m.textContent = t; };
  info("Déménagement de l'ancienne banque…");
  return Promise.all(["gages","medias"].map(function(col){ return ref(vieille, col).get(); })).then(function(snaps){
    var docs = [];
    snaps.forEach(function(sn, k){ var col = ["gages","medias"][k]; sn.forEach(function(d){ docs.push({col:col, id:d.id, data:d.data()}); }); });
    if(!docs.length){ ANCIENNE_CLE = null; try{ localStorage.removeItem("jdn-cle-ancienne"); }catch(e){} return; }
    return Promise.all(docs.map(function(d){ return ref(neuve, d.col).doc(d.id).set(d.data, {merge:true}); })).then(function(){
      return Promise.all(docs.map(function(d){ return ref(vieille, d.col).doc(d.id).delete(); }));
    }).then(function(){
      ANCIENNE_CLE = null; try{ localStorage.removeItem("jdn-cle-ancienne"); }catch(e){}
      info("Ancienne banque déménagée : "+docs.length+" élément(s). Les anciens liens ne donnent plus accès.");
    });
  }).catch(function(){ info("Le déménagement de l'ancienne banque a échoué. Rouvre l'ancien lien et entre le code pour réessayer."); });
}
function entrerCode(code, err){
  code = (code||"").trim();
  if(code.length < 6){ err.textContent = "Code trop court."; return; }
  if(!window.crypto || !crypto.subtle || !window.TextEncoder){ err.textContent = "Ce navigateur ne peut pas ouvrir la banque."; return; }
  err.textContent = "Vérification…";
  cleDepuisCode(code).then(function(hex){
    return controleCle(hex).then(function(ok){
      if(!ok){ err.textContent = "Mauvais code."; return; }
      err.textContent = ""; appliquerCle(hex);
    });
  }).catch(function(){ err.textContent = "Erreur, réessaie."; });
}
function afficherVerrou(){
  if($("verrouPrive")){ $("verrouPrive").hidden = false; return; }
  var ov = document.createElement("section");
  ov.className = "screen"; ov.id = "verrouPrive"; ov.style.zIndex = "70"; ov.style.background = "var(--bg)";
  ov.appendChild(el("p","eyebrow","Jeu privé"));
  ov.appendChild(el("h2","titre","Le Jeu de Noël"));
  ov.appendChild(el("p","sub","Entre le code d'accès."));
  var row = el("div","row"), inp = el("input"); inp.type = "password"; inp.id = "verrouTxt"; inp.placeholder = "Code d'accès"; inp.autocomplete = "off"; inp.setAttribute("autocapitalize","off");
  inp.style.cssText = "font:600 22px var(--text);letter-spacing:.3em;text-align:center;color:var(--fg);background:var(--bg2);border:2px solid var(--line);border-radius:12px;padding:.6em .8em;min-width:min(80vw,280px)";
  var ok = el("button","plein","Entrer"), err = el("p","bq-err","");
  function go(){ entrerCode(inp.value, err); }
  ok.onclick = go; inp.addEventListener("keydown", function(e){ if(e.key==="Enter"){ e.preventDefault(); go(); } });
  row.appendChild(inp); row.appendChild(ok); ov.appendChild(row); ov.appendChild(err);
  document.body.appendChild(ov);
  setTimeout(function(){ try{ inp.focus(); }catch(e){} }, 100);
}
function demarrerBanque(){
  var h = lireHash();
  /* un ancien lien privé ne donne plus accès : on garde juste sa clé pour déménager l'ancienne banque */
  if(h.cle && /^[0-9a-f]{64}$/.test(h.cle)){
    ANCIENNE_CLE = h.cle; try{ localStorage.setItem("jdn-cle-ancienne", h.cle); }catch(e){}
    try{ history.replaceState(null, "", location.pathname + location.search + (modeBanque ? "#banque" : "")); }catch(e){}
  }
  var cle = null, ver = null;
  try{ cle = localStorage.getItem("jdn-cle"); ver = localStorage.getItem("jdn-cle-v"); }catch(e){}
  if(cle && ver!==CLE_VERSION){ ANCIENNE_CLE = ANCIENNE_CLE || cle; try{ localStorage.setItem("jdn-cle-ancienne", ANCIENNE_CLE); localStorage.removeItem("jdn-cle"); }catch(e){} cle = null; }
  if(!ANCIENNE_CLE){ try{ ANCIENNE_CLE = localStorage.getItem("jdn-cle-ancienne"); }catch(e){} }
  if(!(cle && cle.length===64)) afficherVerrou();
  if(!firebaseOK()){ if(cle && cle.length===64) CLE = cle; banqueEtat = "config"; rendreBanque(); return; }
  try{ db = firebase.firestore(); }catch(e){ banqueEtat = "config"; rendreBanque(); return; }
  if(cle && cle.length===64){ CLE = cle; banqueEtat = "chargement"; if(ANCIENNE_CLE && ANCIENNE_CLE!==CLE) demenagerBanque(ANCIENNE_CLE, CLE).then(brancherDb, brancherDb); else brancherDb(); }
  else { CLE = null; banqueEtat = "cle"; rendreBanque(); }
}
function definirCle(){ entrerCode($("bqCleTxt").value, $("bqCleErr")); $("bqCleTxt").value = ""; }
$("bqCleOk").onclick = definirCle;
$("bqChangerCle").onclick = function(){ if(!db) return; if(unsubBanque){ unsubBanque(); unsubBanque = null; } CLE = null; BANQUE = []; banqueEtat = "cle"; rendreBanque(); try{ $("bqCleTxt").focus(); }catch(e){} };
$("bqCleTxt").addEventListener("keydown", function(e){ if(e.key==="Enter"){ e.preventDefault(); definirCle(); } });

if(estManette) demarrerManette();
else if(modeBanque){
  demarrerBanque(); ouvrirBanque();
  /* ouverte depuis l'appli manette : le bouton Retour ramène à la manette */
  var svM = null; try{ svM = JSON.parse(localStorage.getItem("jdn-manette")||"null"); }catch(e){}
  if(svM && svM.id){
    $("bqRetour").textContent = "← Manette";
    $("bqRetour").onclick = function(){ location.href = location.pathname + "?m=" + encodeURIComponent(svM.id) + (svM.j ? "&j="+svM.j : "") + "#manette=" + encodeURIComponent(svM.id) + (svM.j ? "&j="+svM.j : ""); };
  } else $("bqRetour").hidden = true;
}
else { demarrerTV(); demarrerBanque(); }


/* Garder l'écran allumé pendant la soirée */
function veille(){ try{ if(navigator.wakeLock) navigator.wakeLock.request("screen").catch(function(){}); }catch(e){} }
document.addEventListener("click", veille, {once:true});
document.addEventListener("visibilitychange", function(){ if(document.visibilityState==="visible") veille(); });

/* La télé se met à jour toute seule : toutes les 2 minutes elle regarde si une nouvelle version est en ligne,
   et se recharge seulement quand on est à l'accueil ou dans les menus (jamais en pleine partie). */
(function(){
  if(typeof estManette!=="undefined" && estManette) return;
  var nouvelle = null;
  function verifier(){
    fetch("js/demarrage.js?t="+Date.now(), {cache:"no-store"}).then(function(r){ return r.ok ? r.text() : ""; }).then(function(t){
      var m = /VERSION_SITE = "(\d+)"/.exec(t||""); if(m && +m[1] > +VERSION_SITE) nouvelle = m[1];
    }).catch(function(){});
  }
  setInterval(function(){
    verifier();
    if(nouvelle && typeof S!=="undefined" && ["accueil","modes","joueurs"].indexOf(S.ecran)>=0) location.reload();
  }, 120000);
})();
