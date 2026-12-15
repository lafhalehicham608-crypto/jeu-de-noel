/* Le Jeu de Noël · Musique de fond : une playlist YouTube qui tourne toute la soirée sur la télé, en aléatoire.
   Ambiance, et de quoi couvrir le bruit pour les voisins : elle ne s'arrête jamais toute seule (seulement Pause sur un téléphone).
   Le volume suit le moment du jeu, en fondu de 2 s :
     accueil, menus, roulette, résultats, fin 50 % · mini-jeux 35 % · écran du gage 60 % · pendant le gage 80 %
     son des paroles ou d'un gage musical 10 %.
   Par défaut : la playlist de la soirée (js/fond-liste.js) ; un lien de playlist YouTube enregistré dans la banque
   (Banque à gages › Musique de fond) la remplace. */
"use strict";
var FOND = {liste:"", sp:"", spBanque:"", spSoiree:"", lecteur:null, pret:false, pause:false, mode:"auto", manuel:50, muet:false, vol:0, titre:"", bloque:false, demarre:false, t:null, erreurs:0};
var FOND_ECRANS_CALMES = ["accueil","joueurs","modes","intro","roulette","resultat","classe","fin","banque","persos","labo"];

function fondListe(lien){
  var s = String(lien||"").trim(); if(!s) return "";
  var m = s.match(/[?&]list=([A-Za-z0-9_-]{10,})/); if(m) return m[1];
  return /^[A-Za-z0-9_-]{10,}$/.test(s) ? s : "";
}
/* le volume voulu selon ce qui se passe à l'écran */
function fondCible(){
  var e = S.ecran, J = S.jeu;
  if(e==="paroles") return (J && J.id==="paroles" && (J.phase==="ecoute" || J.phase==="revele")) ? 10 : 35;
  if(e==="gage"){
    if(S.gs && (S.gs.etat==="joue" || S.gs.etat==="charge")) return 10;
    if(S.fait===true && (!S.gt || (S.gt.lance && !S.gt.fini))) return 80;
    return 60;
  }
  if(FOND_ECRANS_CALMES.indexOf(e)>=0) return 50;
  return 35;
}
/* Muet : 0. Manuel : le volume choisi sur un téléphone. Auto : le volume suit le jeu. */
function fondVolumeVoulu(){ if(FOND.muet) return 0; if(FOND.mode==="manuel") return FOND.manuel; return fondCible(); }

function fondSons(){ return (typeof FOND_SONS!=="undefined" ? FOND_SONS : []).map(function(x){ return x[2]; }).filter(Boolean); }
function fondSpotify(){ return !!FOND.sp && typeof spConnecte==="function" && spConnecte(); }
function fondActif(){ return fondSpotify() || !!FOND.liste || fondSons().length>0; }
function fondMelange(a){ a = a.slice(); for(var i=a.length-1;i>0;i--){ var j = Math.floor(Math.random()*(i+1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function fondDemarrer(){
  if(FOND.demarre || !fondActif() || typeof sonChargerApi!=="function") return;
  FOND.demarre = true;
  if(fondSpotify()){
    FOND.vol = 0;
    FOND.lecteur = spCreerLecteur(FOND.sp, {
      onReady:function(){ FOND.pret = true; setTimeout(fondVerifier, 5000); },
      onStateChange:function(ev){
        if(ev.data===1){ FOND.bloque = false; FOND.erreurs = 0; fondTitre(); fondIndic(); diffuser(); }
        if(ev.data===2 && !FOND.pause){ FOND.bloque = true; fondIndic(); }
      }});
    clearInterval(FOND.t); FOND.t = setInterval(fondFondu, 100);
    return;
  }
  sonChargerApi(function(){
    var z = $("fondLecteur"); z.innerHTML = ""; var d = document.createElement("div"); z.appendChild(d);
    FOND.vol = 0;
    var vars = {autoplay:1, controls:0, disablekb:1, playsinline:1, rel:0, loop:1}, sons = null;
    if(FOND.liste){ vars.listType = "playlist"; vars.list = FOND.liste; }
    else{ sons = fondMelange(fondSons()); vars.playlist = sons.join(","); }
    FOND.lecteur = new YT.Player(d, {width:200, height:113, videoId:sons ? sons[0] : undefined, playerVars:vars,
      events:{
        onReady:function(ev){
          FOND.pret = true;
          try{ ev.target.setLoop(true); if(!sons) ev.target.setShuffle(true); ev.target.setVolume(0); ev.target.unMute(); ev.target.playVideoAt(0); }catch(e){}
          setTimeout(fondVerifier, 4000);
        },
        onStateChange:function(ev){
          if(ev.data===1){ FOND.bloque = false; FOND.erreurs = 0; fondTitre(); fondIndic(); diffuser(); }
          /* fin de la liste ou arrêt imprévu : on relance, sauf si quelqu'un a mis pause */
          if(ev.data===0 && !FOND.pause){ try{ FOND.lecteur.nextVideo(); }catch(e){} }
          if(ev.data===2 && !FOND.pause){ setTimeout(function(){ if(!FOND.pause && FOND.lecteur && FOND.lecteur.getPlayerState()===2) try{ FOND.lecteur.playVideo(); }catch(e){} }, 1500); }
        },
        /* un son illisible : on passe au suivant */
        onError:function(){ if(++FOND.erreurs>15) return; setTimeout(function(){ try{ FOND.lecteur.nextVideo(); }catch(e){} }, 800); }
      }});
  });
  clearInterval(FOND.t); FOND.t = setInterval(fondFondu, 100);
}
/* la télé refuse parfois le son tant qu'on n'a pas touché l'écran */
function fondVerifier(){
  if(!FOND.lecteur || FOND.pause) return;
  var st = -1; try{ st = FOND.lecteur.getPlayerState(); }catch(e){}
  FOND.bloque = st!==1 && st!==3;
  fondIndic();
}
function fondFondu(){
  var p = FOND.lecteur; if(!FOND.pret || !p || FOND.pause) return;
  var but = fondVolumeVoulu(), pas = 2.5;   /* 2,5 points par 0,1 s : environ 2 s pour 50 points */
  if(Math.abs(FOND.vol - but) < 0.5) return;
  FOND.vol += Math.max(-pas, Math.min(pas, but - FOND.vol));
  try{ p.setVolume(Math.round(FOND.vol)); }catch(e){}
}
function fondTitre(){
  var d = null; try{ d = FOND.lecteur.getVideoData(); }catch(e){}
  d = d || {};
  FOND.titre = d.title || "";
  if(fondSpotify()){ FOND.nom = d.nom || FOND.titre; FOND.artiste = d.artiste || ""; FOND.image = d.image || ""; return; }
  /* YouTube : « Artiste - Titre (Clip officiel) » → titre et artiste séparés, pochette = image de la vidéo */
  var t = FOND.titre.replace(/\s*[\(\[][^\)\]]*(clip|video|vidéo|audio|lyric|officiel|official|visuali[sz]er)[^\)\]]*[\)\]]/ig, "").trim();
  var i = t.indexOf(" - ");
  if(i>0){ FOND.artiste = t.slice(0,i).trim(); FOND.nom = t.slice(i+3).trim(); }
  else { FOND.nom = t; FOND.artiste = (d.author||"").replace(/\s*-\s*Topic$/,"").replace(/VEVO$/,""); }
  FOND.image = d.video_id ? "https://i.ytimg.com/vi/"+d.video_id+"/hqdefault.jpg" : "";
}
/* où en est le son (en secondes) */
function fondPosition(){
  var p = FOND.lecteur, r = {pos:0, dur:0};
  if(!p || !FOND.pret) return r;
  try{ r.pos = +p.getCurrentTime()||0; r.dur = +p.getDuration()||0; }catch(e){}
  return r;
}
function fondAction(a, v){
  if(!fondActif()) return;
  if(!FOND.demarre){ fondDemarrer(); return; }
  var p = FOND.lecteur; if(!p || !FOND.pret) return;
  try{
    if(a==="pause"){ FOND.pause = true; p.pauseVideo(); }
    else if(a==="play"){ FOND.pause = false; FOND.bloque = false; p.playVideo(); }
    else if(a==="suivant"){ FOND.pause = false; p.nextVideo(); }
    else if(a==="muet"){ FOND.muet = !FOND.muet; if(FOND.muet){ FOND.vol = 0; p.setVolume(0); } }
    else if(a==="vol"){ var n = Math.round(+v); if(!isNaN(n)){ FOND.mode = "manuel"; FOND.manuel = Math.max(0, Math.min(100, n)); FOND.muet = false; } }
    else if(a==="auto"){ FOND.mode = "auto"; FOND.muet = false; }
  }catch(e){}
  fondIndic(); majBoutonSon(); diffuser();
}
/* Muet depuis la télé : bouton 🔊 de l'accueil ou touche M (gardé si la télé se recharge) */
try{ if(!estManette && localStorage.getItem("jdn-fond-muet")==="1") FOND.muet = true; }catch(e){}
function fondBasculerMuet(){
  if(!fondActif()) return;
  FOND.muet = !FOND.muet;
  if(FOND.muet && FOND.lecteur && FOND.pret){ FOND.vol = 0; try{ FOND.lecteur.setVolume(0); }catch(e){} }
  majBoutonSon(); diffuser();
}
function majBoutonSon(){
  if(estManette) return;
  try{ localStorage.setItem("jdn-fond-muet", FOND.muet ? "1" : "0"); }catch(e){}
  if(typeof lectMaj==="function") lectMaj();
}
if(!estManette){
  document.addEventListener("keydown", function(e){
    if(e.repeat || e.ctrlKey || e.metaKey || e.altKey || (e.key!=="m" && e.key!=="M")) return;
    var t = document.activeElement && document.activeElement.tagName;
    if(t==="INPUT" || t==="TEXTAREA" || t==="SELECT") return;
    fondBasculerMuet();
  });
  majBoutonSon();
}
function fondResume(){
  if(!fondActif()) return null;
  var p = fondPosition();
  return {on:FOND.demarre && FOND.pret, pause:FOND.pause, bloque:FOND.bloque, titre:FOND.titre,
          nom:FOND.nom||"", artiste:FOND.artiste||"", image:FOND.image||"", source:fondSpotify() ? "spotify" : "youtube",
          pos:Math.round(p.pos), dur:Math.round(p.dur),
          mode:FOND.mode, muet:FOND.muet, vol:fondVolumeVoulu(), auto:fondCible()};
}
/* petit rappel sur la télé quand la musique attend un appui */
function fondIndic(){
  var z = $("fondIndic"); if(!z) return;
  z.hidden = !(fondActif() && FOND.bloque && !FOND.pause);
}
/* lien rangé dans la banque privée */
var unsubFond = null;
function brancherFond(){
  if(!db || !CLE || estManette) return;
  if(unsubFond) unsubFond();
  unsubFond = medias().doc("reglages").onSnapshot(function(d){
    var x = d.exists ? d.data()||{} : {}, sp = spPlaylist(x.playlist), l = sp ? "" : fondListe(x.playlist);
    var champ = $("bqFondLien"); if(champ && document.activeElement!==champ) champ.value = x.playlist||"";
    FOND.spBanque = sp;
    if(l===FOND.liste && (sp || FOND.spSoiree)===FOND.sp) return;
    FOND.liste = l; FOND.sp = sp || FOND.spSoiree; majSpotify();
    if(FOND.lecteur){ try{ FOND.lecteur.destroy(); }catch(e){} FOND.lecteur = null; FOND.pret = false; FOND.demarre = false; }
    if(fondActif() && audio && audio.state==="running") fondDemarrer();
    fondIndic(); majBoutonSon(); diffuser();
  }, function(){});
}
$("bqFondOk").onclick = function(){
  var v = $("bqFondLien").value.trim(), sp = spPlaylist(v), l = sp || fondListe(v), msg = $("bqFondMsg");
  if(v && !l){ msg.textContent = "Ce lien n'est pas une playlist (Spotify : open.spotify.com/playlist/… · YouTube : « list=… »)."; return; }
  if(!CLE){ msg.textContent = "Ouvre d'abord la banque avec le code d'accès."; return; }
  medias().doc("reglages").set({kind:"reglages", playlist:v}, {merge:true})
    .then(function(){ msg.textContent = !v ? "Lien retiré : retour à la playlist de la soirée." : sp && !spConnecte() ? "✓ Playlist Spotify enregistrée. Connecte Spotify sur la télé pour qu'elle joue." : "✓ Playlist enregistrée : elle remplace la playlist de la soirée sur la télé."; })
    .catch(function(){ msg.textContent = "Pas enregistré, réessaie."; });
};
/* premier appui sur la télé : la musique peut démarrer */
function fondGeste(){ if(estManette) return; if(typeof spActiver==="function") spActiver(); if(!FOND.demarre) fondDemarrer(); else if(FOND.bloque && !FOND.pause) fondAction("play"); }
document.addEventListener("pointerdown", fondGeste);
document.addEventListener("keydown", fondGeste);

/* Spotify : bouton de connexion dans la banque, et retour après l'accord */
function majSpotify(){
  var b = $("bqSpBtn"), e = $("bqSpEtat"); if(!b || estManette) return;
  var on = spConnecte();
  b.textContent = on ? "Déconnecter Spotify" : "Connecter Spotify";
  b.classList.toggle("plein", !on);
  e.textContent = SP.erreur ? "⚠ "+SP.erreur
    : on ? (FOND.sp ? "✓ Spotify connecté : ta playlist joue sur cette télé, sans pubs." : "✓ Spotify connecté. Colle maintenant le lien d'une de tes playlists Spotify ci-dessous.")
    : "Spotify Premium : connecte-toi une fois sur cette télé, puis colle le lien d'une playlist Spotify.";
}
if(!estManette){
  $("bqSpBtn").onclick = function(){
    if(spConnecte()){ spDeconnecter(); if(FOND.lecteur && FOND.sp){ FOND.lecteur = null; FOND.pret = false; FOND.demarre = false; } majSpotify(); majBoutonSon(); return; }
    spConnecter();
  };
  majSpotify();
  if(spRetourEnCours) spRetourEnCours.then(function(ok){
    majSpotify();
    var z = $("fondIndic"); if(!z) return;
    z.textContent = ok ? "✓ Spotify connecté" : "Spotify : connexion annulée"; z.hidden = false;
    setTimeout(function(){ z.textContent = "🎶 Appuie sur la télé pour lancer la musique"; fondIndic(); }, 4000);
    /* la playlist YouTube de secours tournait déjà : on la remplace par Spotify au prochain appui */
    if(ok && FOND.sp && FOND.lecteur && !SP.player){ try{ FOND.lecteur.destroy(); }catch(e){} FOND.lecteur = null; FOND.pret = false; FOND.demarre = false; $("fondLecteur").innerHTML = ""; }
  });
}
/* Spotify connecté sans lien dans la banque : on prend la playlist « Le Jeu de Noël… » du compte */
function fondChercherSoiree(){
  if(estManette || typeof spConnecte!=="function" || !spConnecte()) return;
  spTrouverSoiree().then(function(id){
    if(!id) return;
    FOND.spSoiree = id;
    if(FOND.spBanque || FOND.sp===id) return;
    FOND.sp = id;
    /* la playlist YouTube de secours tournait : Spotify la remplace tout de suite si le son est déjà autorisé */
    if(FOND.lecteur && !SP.player){ try{ FOND.lecteur.destroy(); }catch(e){} FOND.lecteur = null; FOND.pret = false; FOND.demarre = false; $("fondLecteur").innerHTML = ""; if(audio && audio.state==="running") fondDemarrer(); }
    majSpotify(); majBoutonSon(); diffuser();
  });
}
if(!estManette){ if(spRetourEnCours) spRetourEnCours.then(fondChercherSoiree); else fondChercherSoiree(); }
