/* Le Jeu de Noël · Gages musicaux : un son YouTube joué sur la télé, le gage dure toute la chanson.
   Le lien est rangé avec le gage dans la banque privée (champ « son » = identifiant de la vidéo), jamais dans le code.
   La télé joue le son et affiche la vidéo ; les téléphones ne font que la télécommande (rien ne sort d'eux). */
"use strict";

/* Identifiant d'une vidéo à partir d'un lien YouTube (youtu.be, watch?v=, shorts, music.youtube, embed) */
function sonId(lien){
  lien = String(lien||"").trim(); if(!lien) return "";
  if(/^[A-Za-z0-9_-]{11}$/.test(lien)) return lien;
  var m = lien.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : "";
}

/* Chargement de l'API YouTube, une seule fois */
var sonApi = {pret:false, attente:[]};
function sonChargerApi(cb){
  if(sonApi.pret && window.YT && YT.Player){ cb(); return; }
  sonApi.attente.push(cb);
  if(sonApi.charge) return;
  sonApi.charge = true;
  var ancien = window.onYouTubeIframeAPIReady;
  window.onYouTubeIframeAPIReady = function(){
    sonApi.pret = true; if(typeof ancien==="function"){ try{ ancien(); }catch(e){} }
    var l = sonApi.attente; sonApi.attente = []; l.forEach(function(f){ try{ f(); }catch(e){} });
  };
  var s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; s.async = true;
  s.onerror = function(){ sonApi.charge = false; var l = sonApi.attente; sonApi.attente = []; l.forEach(function(f){ try{ f("hors-ligne"); }catch(e){} }); };
  document.head.appendChild(s);
}
var SON_ERREURS = {2:"Lien de vidéo invalide.", 5:"Cette vidéo ne peut pas être lue ici.", 100:"Vidéo introuvable (supprimée ou privée).",
                   101:"Cette vidéo refuse d'être lue dans un autre site : choisis-en une autre (une version « lyrics » par exemple).",
                   150:"Cette vidéo refuse d'être lue dans un autre site : choisis-en une autre (une version « lyrics » par exemple).",
                   153:"Cette vidéo refuse d'être lue dans un autre site : choisis-en une autre (une version « lyrics » par exemple).",
                   "hors-ligne":"Impossible de charger YouTube (pas d'internet ?)."};

/* ---------- Pendant le gage (télé) ---------- */
/* S.gs = {id, etat:"attente"|"charge"|"joue"|"pause"|"fini"|"erreur", err} */
var sonLecteur = null;
function sonPreparer(g){
  sonDetruire();
  var id = sonId(g && g.son);
  S.gs = id ? {id:id, etat:"attente", err:""} : null;
  var z = $("gSon"); z.hidden = true; z.innerHTML = "";
  $("gage").classList.toggle("mode-son", !!S.gs);
}
function sonDetruire(){
  if(sonLecteur){ try{ sonLecteur.destroy(); }catch(e){} sonLecteur = null; }
  var z = $("gSon"); if(z){ z.hidden = true; z.innerHTML = ""; }
  var g = $("gage"); if(g) g.classList.remove("mode-son","son-joue");
}
function sonEtat(e, err){
  if(!S.gs) return;
  S.gs.etat = e; S.gs.err = err||"";
  $("gage").classList.toggle("son-joue", e==="joue");
  var n = sonNote(); $("gNote").textContent = n || (S.oblig ? "Ce gage est obligatoire : impossible de boire pour y échapper." : "");
  if(typeof boutonsGage==="function") boutonsGage();
  if(typeof prevoirAjustGage==="function") prevoirAjustGage();
  diffuser();
}
function sonCreerLecteur(){
  var gs = S.gs, z = $("gSon");
  z.hidden = false; z.innerHTML = "";
  var cadre = el("div","g-son-cadre"), cible = el("div"); cible.id = "gSonLecteur";
  cadre.appendChild(cible); z.appendChild(cadre);
  sonEtat("charge");
  sonChargerApi(function(err){
    if(S.gs!==gs) return;
    if(err){ sonEtat("erreur", SON_ERREURS[err]); return; }
    sonLecteur = new YT.Player("gSonLecteur", {
      videoId: gs.id, width: "100%", height: "100%",
      playerVars: {autoplay:1, controls:0, rel:0, playsinline:1, modestbranding:1, fs:0, iv_load_policy:3, disablekb:1},
      events: {
        onReady: function(ev){ if(S.gs!==gs) return; try{ ev.target.unMute(); ev.target.setVolume(100); ev.target.playVideo(); }catch(e){}
          /* si le navigateur bloque le démarrage avec le son, on le dit sur la télé */
          setTimeout(function(){ if(S.gs===gs && gs.etat==="charge") sonEtat("bloque"); }, 4000); },
        onStateChange: function(ev){
          if(S.gs!==gs) return;
          var st = ev.data;
          if(st===YT.PlayerState.PLAYING){ try{ if(ev.target.isMuted()) ev.target.unMute(); }catch(e){} sonEtat("joue"); }
          else if(st===YT.PlayerState.PAUSED && gs.etat!=="fini") sonEtat("pause");
          else if(st===YT.PlayerState.ENDED) sonFin();
        },
        onError: function(ev){ if(S.gs!==gs) return; sonEtat("erreur", SON_ERREURS[ev.data] || "Cette vidéo ne peut pas être lue ("+ev.data+")."); }
      }
    });
  });
}
/* commande : play (démarrer ou reprendre), pause, recommencer */
function sonAction(a){
  var gs = S.gs; if(!gs || S.ecran!=="gage" || S.fait!==true || (S.gc && !S.gc.vu)) return;
  if(gs.etat==="fini" || gs.etat==="erreur") return;
  if(a==="play"){
    if(!sonLecteur){ if(gs.etat==="attente") sonCreerLecteur(); return; }
    try{ sonLecteur.playVideo(); }catch(e){}
    if(gs.etat==="bloque") sonEtat("charge");
  } else if(a==="pause"){ if(sonLecteur && gs.etat==="joue"){ try{ sonLecteur.pauseVideo(); }catch(e){} } }
  else if(a==="recommencer"){ if(sonLecteur){ try{ sonLecteur.seekTo(0, true); sonLecteur.playVideo(); }catch(e){} } }
}
function sonFin(){
  var gs = S.gs; if(!gs || gs.etat==="fini") return;
  majMontre($("gMontre"), "ARRÊTEZ !", 1, "stop", ""); $("gMontre").hidden = false;
  var n = 0; (function sonne(){ if(n>=10) return; bip(n%2 ? 1175 : 880, 0.2, 0.09); n++; plus_tard(sonne, 260); })();
  sonEtat("fini");
}
/* boutons de la télé pendant un gage musical (appelé par boutonsGage) */
function sonBoutons(bouton){
  var gs = S.gs, b = null;
  if(gs.etat==="attente") b = bouton("▶  Play", "son-play");
  else if(gs.etat==="charge") { b = bouton("Chargement du son…", "son-play"); b.disabled = true; }
  else if(gs.etat==="bloque") b = bouton("▶  Play (appuie sur la télé)", "son-play");
  else if(gs.etat==="joue"){ b = bouton("❚❚  Pause", "son-pause"); bouton("↺  Recommencer", "son-recommencer", false); }
  else if(gs.etat==="pause"){ b = bouton("▶  Reprendre", "son-play"); bouton("↺  Recommencer", "son-recommencer", false); }
  else if(gs.etat==="fini") b = bouton("Manche suivante", "fait");
  else if(gs.etat==="erreur"){ b = bouton("C'est fait · manche suivante", "fait"); }
  return b;
}
function sonNote(){
  var gs = S.gs; if(!gs) return "";
  if(gs.etat==="erreur") return "⚠ "+gs.err;
  if(gs.etat==="bloque") return "La télé a bloqué le son : appuie sur Play directement sur la télé.";
  if(gs.etat==="attente" || gs.etat==="charge") return "🎵 Gage musical : il dure toute la chanson.";
  return "";
}

/* ---------- Banque : vérifier qu'une vidéo peut être lue dans le jeu ---------- */
function sonTester(id, cb){
  var hote = el("div"); hote.style.cssText = "position:fixed;left:-9999px;top:0;width:200px;height:120px;opacity:0;pointer-events:none";
  var cible = el("div"); hote.appendChild(cible); document.body.appendChild(hote);
  var fini = false, p = null;
  function rendre(ok, msg){ if(fini) return; fini = true; try{ if(p) p.destroy(); }catch(e){} if(hote.parentNode) hote.parentNode.removeChild(hote); cb(ok, msg); }
  sonChargerApi(function(err){
    if(err){ rendre(false, SON_ERREURS[err]); return; }
    p = new YT.Player(cible, {videoId:id, width:200, height:120, playerVars:{autoplay:0, controls:0},
      events:{ onReady:function(ev){ var d = 0; try{ d = ev.target.getDuration(); }catch(e){} setTimeout(function(){ rendre(true, d ? fmtDuree(Math.round(d)) : ""); }, 1200); },
               onError:function(ev){ rendre(false, SON_ERREURS[ev.data] || "Cette vidéo ne peut pas être lue ("+ev.data+")."); } }});
  });
  setTimeout(function(){ rendre(true, ""); }, 9000);
}
/* champ « Lien du son » avec vérification en direct ; renvoie {input, lire()} */
function champSon(valeurId){
  var bloc = el("div","bq-son"), inp = el("input"), etat = el("span","bq-son-etat");
  inp.type = "url"; inp.placeholder = "Lien YouTube du son (facultatif)"; inp.autocomplete = "off";
  inp.value = valeurId ? (/^[A-Za-z0-9_-]{11}$/.test(valeurId) ? "https://youtu.be/"+valeurId : valeurId) : "";
  bloc.appendChild(el("span","sub","🎵 Son :")); bloc.appendChild(inp); bloc.appendChild(etat);
  var dernier = null;
  function verifier(){
    var v = inp.value.trim(), id = sonId(v);
    if(!v){ etat.textContent = ""; etat.className = "bq-son-etat"; return; }
    if(!id){ etat.textContent = "Lien YouTube non reconnu"; etat.className = "bq-son-etat ko"; return; }
    if(id===dernier) return; dernier = id;
    etat.textContent = "Vérification…"; etat.className = "bq-son-etat";
    sonTester(id, function(ok, msg){ if(sonId(inp.value)!==id) return; etat.textContent = ok ? "✓ Lisible dans le jeu"+(msg ? " · "+msg : "") : "✗ "+msg; etat.className = "bq-son-etat "+(ok ? "ok" : "ko"); });
  }
  inp.addEventListener("change", verifier); inp.addEventListener("paste", function(){ setTimeout(verifier, 50); });
  if(valeurId) setTimeout(verifier, 50);
  return {bloc:bloc, input:inp, lire:function(){ return sonId(inp.value); }, vider:function(){ inp.value = ""; dernier = null; etat.textContent = ""; etat.className = "bq-son-etat"; }};
}
