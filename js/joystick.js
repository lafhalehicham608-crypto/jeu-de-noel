/* Le Jeu de Noël · Joystick partagé (Sumo sur la glace, Duel de mages)
   JOY : position du joystick de chaque joueur (téléphone ou CPU) · JOYK : touches du clavier TV enfoncées.
   Le téléphone envoie sa position dans sa « présence » (au plus toutes les 60 ms, sauf grand mouvement). */
"use strict";
var JOY = {b:{x:0,y:0}, v:{x:0,y:0}}, JOYK = {b:{}, v:{}};
var joyEnvoi = 0, joyDernier = {x:0, y:0};
function envoyerJoy(x, y, force){
  var now = Date.now();
  if(!force && now-joyEnvoi<60 && Math.hypot(x-joyDernier.x, y-joyDernier.y)<0.5) return;
  joyEnvoi = now; joyDernier = {x:x, y:y};
  if(room) room.presence({joy:{x:Math.round(x*100)/100, y:Math.round(y*100)/100}}).catch(function(){});
}
