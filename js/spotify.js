/* Le Jeu de Noël · Musique de fond par Spotify (compte Premium, sans pubs)
   La télé devient un appareil Spotify (Web Playback SDK) et joue la playlist enregistrée dans la banque.
   Connexion une seule fois sur la télé (bouton « Connecter Spotify » dans Banque à gages › Musique de fond).
   Rien de secret ici : le Client ID est public, les jetons restent dans le navigateur de la télé. */
"use strict";
var SP_CLIENT = "b65077a9102b47699b08d51b9ad2e483";
var SP_SCOPES = "streaming user-read-email user-read-private user-read-playback-state user-modify-playback-state";
var SP = {player:null, device:null, etat:-1, titre:"", erreur:""};
function spRetour(){ return location.origin + location.pathname; }
function spLire(){ try{ return JSON.parse(localStorage.getItem("jdn-sp")||"null"); }catch(e){ return null; } }
function spEcrire(x){ try{ if(x) localStorage.setItem("jdn-sp", JSON.stringify(x)); else localStorage.removeItem("jdn-sp"); }catch(e){} }
function spConnecte(){ var x = spLire(); return !!(x && x.r); }
/* lien ou identifiant de playlist Spotify → identifiant */
function spPlaylist(lien){
  var s = String(lien||"").trim(), m = s.match(/playlist[\/:]([A-Za-z0-9]{16,})/);
  return m ? m[1] : "";
}
function spB64(buf){ return btoa(String.fromCharCode.apply(null, new Uint8Array(buf))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,""); }
/* étape 1 : on part chez Spotify pour accepter */
function spConnecter(){
  var a = new Uint8Array(48); crypto.getRandomValues(a);
  var verif = spB64(a), etat = spB64(crypto.getRandomValues(new Uint8Array(12)));
  try{ sessionStorage.setItem("jdn-sp-v", verif); sessionStorage.setItem("jdn-sp-e", etat); localStorage.setItem("jdn-sp-v", verif); localStorage.setItem("jdn-sp-e", etat); }catch(e){}
  crypto.subtle.digest("SHA-256", new TextEncoder().encode(verif)).then(function(h){
    location.href = "https://accounts.spotify.com/authorize?" + new URLSearchParams({
      client_id:SP_CLIENT, response_type:"code", redirect_uri:spRetour(), scope:SP_SCOPES,
      code_challenge_method:"S256", code_challenge:spB64(h), state:etat
    }).toString();
  });
}
function spDeconnecter(){ spEcrire(null); if(SP.player){ try{ SP.player.disconnect(); }catch(e){} SP.player = null; } }
function spJetonDepuis(params){
  return fetch("https://accounts.spotify.com/api/token", {method:"POST", headers:{"Content-Type":"application/x-www-form-urlencoded"}, body:new URLSearchParams(params)})
    .then(function(r){ return r.json().then(function(j){ if(!r.ok || !j.access_token) throw new Error(j.error||"jeton"); return j; }); })
    .then(function(j){
      var x = spLire() || {};
      x.a = j.access_token; x.exp = Date.now() + (j.expires_in||3600)*1000; if(j.refresh_token) x.r = j.refresh_token;
      spEcrire(x); return x.a;
    });
}
/* étape 2 : retour de Spotify avec ?code=… */
var spRetourEnCours = (function(){
  var q = new URLSearchParams(location.search), code = q.get("code"), etat = q.get("state");
  if(!code && !q.get("error")) return null;
  var v = null, e = null;
  try{ v = sessionStorage.getItem("jdn-sp-v") || localStorage.getItem("jdn-sp-v"); e = sessionStorage.getItem("jdn-sp-e") || localStorage.getItem("jdn-sp-e"); localStorage.removeItem("jdn-sp-v"); localStorage.removeItem("jdn-sp-e"); }catch(x){}
  try{ history.replaceState(null, "", spRetour() + location.hash); }catch(x){}
  if(!code || !v || etat!==e) return Promise.resolve(false);
  return spJetonDepuis({grant_type:"authorization_code", code:code, redirect_uri:spRetour(), client_id:SP_CLIENT, code_verifier:v})
    .then(function(){ return true; }, function(){ return false; });
})();
function spJeton(){
  var x = spLire(); if(!x || !x.r) return Promise.reject(new Error("non connecté"));
  if(x.a && x.exp - 60000 > Date.now()) return Promise.resolve(x.a);
  return spJetonDepuis({grant_type:"refresh_token", refresh_token:x.r, client_id:SP_CLIENT});
}
function spApi(chemin, methode, corps){
  return spJeton().then(function(t){
    return fetch("https://api.spotify.com/v1"+chemin, {method:methode||"GET", headers:{"Authorization":"Bearer "+t, "Content-Type":"application/json"}, body:corps ? JSON.stringify(corps) : undefined});
  });
}
/* Lecteur Spotify qui imite les fonctions du lecteur YouTube utilisées par fond.js */
function spCreerLecteur(playlist, ev){
  SP.etat = -1; SP.titre = ""; SP.erreur = "";
  var lecteur = {
    pauseVideo:function(){ if(SP.player) SP.player.pause(); },
    playVideo:function(){ if(SP.player){ SP.player.activateElement && SP.player.activateElement(); SP.player.resume(); } },
    nextVideo:function(){ if(SP.player) SP.player.nextTrack(); },
    setVolume:function(v){ if(SP.player) SP.player.setVolume(Math.max(0, Math.min(100, v))/100).catch(function(){}); },
    getPlayerState:function(){ return SP.etat; },
    getVideoData:function(){ return {title:SP.titre, nom:SP.nom||"", artiste:SP.artiste||"", image:SP.image||""}; },
    getCurrentTime:function(){ return SP.pos==null ? 0 : (SP.pos + (SP.etat===1 ? Date.now()-SP.at : 0))/1000; },
    getDuration:function(){ return (SP.dur||0)/1000; },
    setLoop:function(){}, setShuffle:function(){}, unMute:function(){}, playVideoAt:function(){},
    destroy:function(){ if(SP.player){ try{ SP.player.disconnect(); }catch(e){} } SP.player = null; SP.device = null; }
  };
  function lancer(){
    var p = new Spotify.Player({name:"Le Jeu de Noël · télé", volume:0, getOAuthToken:function(cb){ spJeton().then(cb, function(){}); }});
    SP.player = p;
    p.addListener("ready", function(d){
      SP.device = d.device_id;
      spApi("/me/player/play?device_id="+d.device_id, "PUT", {context_uri:"spotify:playlist:"+playlist})
        .then(function(){ spApi("/me/player/shuffle?state=true&device_id="+d.device_id, "PUT"); spApi("/me/player/repeat?state=context&device_id="+d.device_id, "PUT"); })
        .catch(function(){});
      ev.onReady({target:lecteur});
    });
    p.addListener("player_state_changed", function(s){
      if(!s) return;
      var t = s.track_window && s.track_window.current_track;
      SP.nom = t ? t.name : ""; SP.artiste = t ? (t.artists||[]).map(function(a){ return a.name; }).join(", ") : "";
      var im = t && t.album && t.album.images || []; SP.image = im.length ? (im.filter(function(x){ return x.width>=250 && x.width<=400; })[0] || im[0]).url : "";
      SP.titre = t ? SP.nom + " · " + SP.artiste : "";
      SP.pos = s.position||0; SP.dur = s.duration||0; SP.at = Date.now();
      var avant = SP.etat; SP.etat = s.loading ? 3 : (s.paused ? 2 : 1);
      if(SP.etat!==avant) ev.onStateChange({data:SP.etat});
    });
    p.addListener("autoplay_failed", function(){ SP.etat = 2; ev.onStateChange({data:2}); });
    p.addListener("account_error", function(){ SP.erreur = "Spotify Premium est nécessaire."; });
    p.addListener("authentication_error", function(){ SP.erreur = "Reconnecte Spotify."; });
    p.addListener("initialization_error", function(){ SP.erreur = "Ce navigateur ne peut pas lire Spotify."; });
    p.connect();
  }
  if(window.Spotify && Spotify.Player) lancer();
  else {
    window.onSpotifyWebPlaybackSDKReady = lancer;
    var s = document.createElement("script"); s.src = "https://sdk.scdn.co/spotify-player.js"; s.async = true; document.head.appendChild(s);
  }
  return lecteur;
}
/* l'appui sur la télé autorise le son (règle des navigateurs) */
function spActiver(){ if(SP.player && SP.player.activateElement) try{ SP.player.activateElement(); }catch(e){} }
/* Playlist de la soirée sur Spotify : on la retrouve par son nom dans la bibliothèque du compte
   (pas d'identifiant dans ce dépôt public). Utilisée si aucun lien Spotify n'est enregistré dans la banque. */
var SP_NOM_SOIREE = "le jeu de noël";
function spTrouverSoiree(){
  return spApi("/me/playlists?limit=50").then(function(r){ return r.ok ? r.json() : {items:[]}; }).then(function(j){
    var p = (j.items||[]).filter(function(x){ return x && x.name && x.name.toLowerCase().indexOf(SP_NOM_SOIREE)===0; })[0];
    return p ? p.id : "";
  }).catch(function(){ return ""; });
}
