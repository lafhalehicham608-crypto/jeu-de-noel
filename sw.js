/* Le Jeu de Noël · mise en mémoire du site sur l'appareil (télé et téléphones)
   - les fichiers du site marqués ?v=XX ne changent jamais pour une version donnée : on les sert depuis la mémoire ;
   - la page elle-même (index.html) passe toujours par le réseau d'abord, la mémoire ne sert que si le wifi coupe ;
   - les bibliothèques et polices externes (versions figées) sont gardées aussi ;
   - Firebase (données en direct) n'est jamais mis en mémoire.
   Une nouvelle version du site s'enregistre avec sw.js?v=XX : elle vide l'ancienne mémoire. */
"use strict";
var V = (new URL(self.location.href)).searchParams.get("v") || "0";
var MEMOIRE = "jdn-" + V;
var EXTERNES = /^https:\/\/(www\.gstatic\.com\/firebasejs\/|cdnjs\.cloudflare\.com\/|fonts\.googleapis\.com\/|fonts\.gstatic\.com\/)/;

self.addEventListener("install", function(){ self.skipWaiting(); });
self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(cles){
    return Promise.all(cles.filter(function(k){ return k.indexOf("jdn-")===0 && k!==MEMOIRE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});

function garder(req, rep){
  if(rep && (rep.ok || rep.type==="opaque")){ var copie = rep.clone(); caches.open(MEMOIRE).then(function(c){ c.put(req, copie); }); }
  return rep;
}
self.addEventListener("fetch", function(e){
  var req = e.request; if(req.method!=="GET") return;
  var u = new URL(req.url), local = u.origin===self.location.origin;
  /* la page : réseau d'abord, mémoire en secours */
  if(req.mode==="navigate"){
    e.respondWith(fetch(req).then(function(r){ return garder(req, r); }).catch(function(){
      return caches.match(req, {ignoreSearch:true}).then(function(r){ return r || caches.match("./", {ignoreSearch:true}); });
    }));
    return;
  }
  /* fichiers versionnés du site, et bibliothèques / polices externes : mémoire d'abord */
  if((local && u.searchParams.has("v") && !/sw\.js$/.test(u.pathname)) || EXTERNES.test(req.url)){
    e.respondWith(caches.match(req).then(function(r){ return r || fetch(req).then(function(x){ return garder(req, x); }); }));
  }
});
