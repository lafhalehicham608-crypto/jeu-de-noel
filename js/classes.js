/* Le Jeu de Noël · Classes de gages et roue des classes (avant chaque gage) */
"use strict";
var CLASSES = [
  {id:"oral",        nom:"Oral",        emoji:"👄", c1:"#ff6b9a", c2:"#b3124a"},
  {id:"preli",       nom:"Préli",       emoji:"🔥", c1:"#ffb15c", c2:"#c2410c"},
  {id:"penetration", nom:"Pénétration", court:"Péné", emoji:"❤️‍🔥", c1:"#ff5a5a", c2:"#8f0f1f"},
  {id:"anal",        nom:"Anal",        emoji:"🍑", c1:"#ff9a7a", c2:"#9c3a1c"},
  {id:"objet",       nom:"Objet",       emoji:"🎁", c1:"#c58bff", c2:"#5b21b6"},
  {id:"edging",      nom:"Edging",      emoji:"⏳", c1:"#5fd8e8", c2:"#0e6a7a"},
  {id:"violence",    nom:"Violence",    emoji:"💥", c1:"#ff7a45", c2:"#7a1d06"},
  {id:"humiliation", nom:"Humiliation publique", court:"Humiliation", emoji:"🙈", c1:"#7fe0a0", c2:"#14603a"},
  {id:"orgasme",     nom:"Orgasme",     emoji:"💦", c1:"#6fb6ff", c2:"#123f8a"},
  {id:"freeuse",     nom:"Free use",    emoji:"🔓", c1:"#ffd166", c2:"#8a5a00"},
  {id:"autres",      nom:"Autres",      emoji:"🎲", c1:"#a9a3c2", c2:"#3b3652"}
];
var CLASSE = {}; CLASSES.forEach(function(c){ CLASSE[c.id] = c; });
/* un gage sans classe compte comme « Autres » */
function classeDe(g){ return CLASSE[g && g.classe] ? g.classe : "autres"; }
function remplirSelectClasse(sel, val){
  sel.innerHTML = "";
  var o = document.createElement("option"); o.value = ""; o.textContent = "Non classé (compte comme Autres)"; sel.appendChild(o);
  CLASSES.forEach(function(c){ var op = document.createElement("option"); op.value = c.id; op.textContent = c.emoji+" "+c.nom; sel.appendChild(op); });
  sel.value = val||"";
}
/* Classes qui ont au moins un gage possible pour le perdant et le niveau de la partie */
function classesDispo(){
  var niv = SEQUENCE[S.partie].niveaux, pour = S.perdant==="b" ? "lui" : "elle", vu = {};
  BANQUE.forEach(function(g){ if(g.pour===pour && niv.indexOf(g.niveau)>=0) vu[classeDe(g)] = 1; });
  return CLASSES.filter(function(c){ return vu[c.id]; }).map(function(c){ return c.id; });
}

/* ---------- Dessin de la roue ---------- */
var rotCl = 0;
function construireRoueClasses(){
  var svg = $("clSvg"); svg.innerHTML = "";
  var NS = "http://www.w3.org/2000/svg";
  function E(par,t,a){ var e = document.createElementNS(NS,t); for(var k in a) e.setAttribute(k,a[k]); par.appendChild(e); return e; }
  var defs = E(svg,"defs",{});
  var f = E(defs,"filter",{id:"clLueur",x:"-50%",y:"-50%",width:"200%",height:"200%"});
  E(f,"feGaussianBlur",{stdDeviation:"2.2",result:"b"}); var m = E(f,"feMerge",{}); E(m,"feMergeNode",{in:"b"}); E(m,"feMergeNode",{in:"SourceGraphic"});
  var fo = E(defs,"filter",{id:"clOmbre",x:"-30%",y:"-30%",width:"160%",height:"160%"}); E(fo,"feDropShadow",{dx:"0",dy:"3",stdDeviation:"4","flood-color":"#000","flood-opacity":".6"});
  var or = E(defs,"linearGradient",{id:"clOr",x1:"0",y1:"0",x2:"1",y2:"1"});
  [["0","#fff1c9"],[".3","#e7c27d"],[".6","#a8823f"],["1","#f8e3b0"]].forEach(function(s){ E(or,"stop",{offset:s[0],"stop-color":s[1]}); });
  var verre = E(defs,"radialGradient",{id:"clVerre",cx:".35",cy:".3",r:".8"});
  E(verre,"stop",{offset:"0","stop-color":"#fff","stop-opacity":".35"}); E(verre,"stop",{offset:".5","stop-color":"#fff","stop-opacity":".04"}); E(verre,"stop",{offset:"1","stop-color":"#fff","stop-opacity":"0"});
  CLASSES.forEach(function(c){
    var gr = E(defs,"radialGradient",{id:"clG-"+c.id,cx:"0",cy:"0",r:"100",gradientUnits:"userSpaceOnUse"});
    E(gr,"stop",{offset:".15","stop-color":c.c2}); E(gr,"stop",{offset:".75","stop-color":c.c1}); E(gr,"stop",{offset:"1","stop-color":c.c2});
  });
  E(svg,"circle",{r:"112",fill:"rgba(0,0,0,.55)",filter:"url(#clOmbre)"});
  E(svg,"circle",{r:"110",fill:"url(#clOr)"});
  E(svg,"circle",{r:"103",fill:"#140b10"});
  var n = CLASSES.length, seg = 360/n, R = 98, g = E(svg,"g",{id:"clRoue",transform:"rotate("+rotCl+")"});
  CLASSES.forEach(function(c,i){
    var a0 = (i*seg-90)*Math.PI/180, a1 = ((i+1)*seg-90)*Math.PI/180;
    var d = "M0 0 L"+(R*Math.cos(a0)).toFixed(2)+" "+(R*Math.sin(a0)).toFixed(2)+" A"+R+" "+R+" 0 0 1 "+(R*Math.cos(a1)).toFixed(2)+" "+(R*Math.sin(a1)).toFixed(2)+" Z";
    E(g,"path",{d:d,id:"clSeg"+i,class:"cl-seg",fill:"url(#clG-"+c.id+")"});
    var mid = i*seg+seg/2, gg = E(g,"g",{transform:"rotate("+mid+")",id:"clEt"+i,class:"cl-et"});
    var em = E(gg,"text",{x:"0",y:"-84",class:"cl-emoji","text-anchor":"middle","dominant-baseline":"central"}); em.textContent = c.emoji;
    var lib = c.court || c.nom, larg = 2*64*Math.sin(seg/2*Math.PI/180)*0.82, fs = Math.min(9, larg/(lib.length*0.74));
    var nm = E(gg,"text",{x:"0",y:"-64",class:"cl-nom","text-anchor":"middle","dominant-baseline":"central",style:"font-size:"+fs.toFixed(2)+"px"}); nm.textContent = lib;
    if(c.court2){ var n2 = E(gg,"text",{x:"0",y:(-64+fs*1.05).toFixed(2),class:"cl-nom","text-anchor":"middle","dominant-baseline":"central",style:"font-size:"+(fs*0.8).toFixed(2)+"px"}); n2.textContent = c.court2; }
    E(g,"line",{x1:"0",y1:"0",x2:(R*Math.cos(a0)).toFixed(2),y2:(R*Math.sin(a0)).toFixed(2),class:"cl-sep"});
  });
  E(g,"circle",{r:R,fill:"url(#clVerre)","pointer-events":"none"});
  for(var k=0;k<36;k++){
    var a = k*10*Math.PI/180;
    E(svg,"circle",{class:"cl-amp"+(k%2?"":" on"),cx:(106.5*Math.cos(a)).toFixed(2),cy:(106.5*Math.sin(a)).toFixed(2),r:"2.3",filter:"url(#clLueur)"});
  }
  E(svg,"circle",{r:"22",fill:"url(#clOr)",filter:"url(#clOmbre)"});
  E(svg,"circle",{r:"18",fill:"#140b10"});
  var q = E(svg,"text",{id:"clCentre",x:"0",y:"1",class:"cl-centre","text-anchor":"middle","dominant-baseline":"central"}); q.textContent = "?";
  E(svg,"path",{d:"M0 -86 L-11 -120 Q0 -126 11 -120 Z",fill:"url(#clOr)",filter:"url(#clOmbre)",class:"cl-pointeur"});
  E(svg,"circle",{cx:"0",cy:"-116",r:"4",fill:"#fff7e0",filter:"url(#clLueur)"});
}
function clAmpoules(fn){ Array.prototype.forEach.call($("clSvg").querySelectorAll(".cl-amp"), fn); }

/* ---------- Tirage : la roue tourne, puis le gage de la classe tombe ---------- */
function roueClasses(demo){
  /* Le gage est tiré d'abord, chaque gage disponible a la même chance ; la roue tombe ensuite sur sa classe */
  var gage = null, choix;
  if(demo){ choix = CLASSES[rnd(CLASSES.length)].id; }
  else {
    if(!classesDispo().length){ S.gclasse = null; afficherGage(); return; }
    gage = tirerGage();
    if(gage.exemple){ S.gclasse = null; afficherGage(gage); return; }
    choix = classeDe(gage);
  }
  var idx = CLASSES.findIndex(function(c){ return c.id===choix; });
  S.gclasse = null;
  montrer("classe");
  $("classe").className = "screen "+S.perdant;
  $("clQui").textContent = "Gage pour "+S.noms[S.perdant];
  $("clNom").textContent = ""; $("clNom").className = "";
  construireRoueClasses();
  /* toutes les cases restent pareilles pendant que ça tourne : on ne devine rien avant l'arrêt */
  neon(S.perdant);
  var n = CLASSES.length, seg = 360/n;
  var cible = (((-(idx*seg + seg/2 + (Math.random()-0.5)*seg*0.7)) % 360) + 360) % 360;
  var depart = rotCl, fin = depart + 360*6 + (((cible - depart) % 360) + 360) % 360;
  var duree = 5600, g0 = gen, dernier = null, t0 = null;
  diffuser();
  function frame(now){
    if(g0!==gen) return;
    if(t0===null) t0 = now;
    var p = Math.min(1, (now-t0)/duree), e = 1 - Math.pow(1-p, 4);
    rotCl = depart + (fin-depart)*e;
    $("clRoue").setAttribute("transform","rotate("+rotCl.toFixed(2)+")");
    var s = Math.floor(((((-rotCl) % 360) + 360) % 360) / seg);
    if(s!==dernier){ dernier = s; bip(1400 + s*60, 0.035, 0.05); var k=0; clAmpoules(function(a){ a.classList.toggle("on", (k++ + s) % 2 === 0); }); $("clCentre").textContent = CLASSES[s].emoji; }
    if(p<1) requestAnimationFrame(frame); else { rotCl = rotCl % 360; arriveeClasse(choix, idx, g0, gage); }
  }
  plus_tard(function(){ requestAnimationFrame(frame); }, 600);
}
function arriveeClasse(choix, idx, g0, gage){
  var c = CLASSE[choix];
  $("clSvg").classList.add("pose");
  $("clSeg"+idx).classList.add("gagne"); $("clEt"+idx).classList.add("gagne");
  $("clCentre").textContent = c.emoji;
  var nom = $("clNom"); nom.textContent = c.emoji+"  "+c.nom; nom.style.setProperty("--c1", c.c1); nom.style.setProperty("--c2", c.c2); nom.className = "on";
  S.gclasse = choix; diffuser();
  bip(660, 0.15, 0.08); plus_tard(function(){ bip(880, 0.15, 0.08); }, 130); plus_tard(function(){ bip(1320, 0.3, 0.08); }, 260);
  var k = 0;
  (function flash(){ var on = k%2===0; clAmpoules(function(a){ a.classList.toggle("on", on); }); k++; if(k<12) plus_tard(flash, 130); })();
  plus_tard(function(){
    if(g0!==gen) return;
    $("clSvg").classList.remove("pose");
    afficherGage(gage || tirerGage(choix));
  }, 2600);
}
