/* Le Jeu de Noël · Mini-jeu : Pile ou face
   Un joueur annonce Pile ou Face (à tour de rôle), la pièce est lancée : s'il a raison il gagne, sinon il perd. */
"use strict";
var PF_DERNIER = null;
/* Dessin de la pièce de 1 € : étoiles, lignes du côté commun, feuillage de l'arbre (généré une fois) */
(function(){
  var NS = "http://www.w3.org/2000/svg";
  function etoile(g, x, y, k){ var u = document.createElementNS(NS, "use"); u.setAttribute("href", "#euEtoile"); u.setAttribute("transform", "translate("+x.toFixed(1)+" "+y.toFixed(1)+") scale("+k+")"); g.appendChild(u); }
  function trait(g, x1, y1, x2, y2){ var l = document.createElementNS(NS, "line"); l.setAttribute("x1", x1.toFixed(1)); l.setAttribute("y1", y1.toFixed(1)); l.setAttribute("x2", x2.toFixed(1)); l.setAttribute("y2", y2.toFixed(1)); g.appendChild(l); }
  var f = document.getElementById("euEtoilesFace");
  if(f) for(var i=0;i<12;i++){ var a = -Math.PI/2 + i*Math.PI/6; etoile(f, 100+Math.cos(a)*82, 100+Math.sin(a)*82, 1.35); }
  /* côté commun : 6 lignes verticales à droite, une étoile à chaque bout (12 en tout) */
  var lg = document.getElementById("euLignes"), ep = document.getElementById("euEtoilesPile");
  if(lg) for(var k=0;k<6;k++){ var x = 132 + k*10, h = Math.sqrt(Math.max(0, 98*98 - (x-100)*(x-100)));
    trait(lg, x, 100-h, x, 100+h);
    etoile(ep, x, 100 - Math.min(h-9, 80) , 1.05); etoile(ep, x, 100 + Math.min(h-9, 80), 1.05); }
  /* feuillage de l'arbre : des petits traits en rayons */
  var fe = document.getElementById("euFeuillage");
  if(fe) for(var j=0;j<56;j++){ var b = j*Math.PI*2/56, r1 = 6 + (j%3)*6, r2 = r1 + 11;
    if(Math.sin(b)>0.55) continue;
    trait(fe, 100+Math.cos(b)*r1, 80+Math.sin(b)*r1*0.8, 100+Math.cos(b)*r2, 80+Math.sin(b)*r2*0.8); }
})();
function pileFace(){
  var qui = PF_DERNIER ? autre(PF_DERNIER) : (Math.random()<0.5 ? "b" : "v"); PF_DERNIER = qui;
  S.jeu = {id:"pileface", phase:"choix", qui:qui, choix:null, res:null};
  montrer("pileface");
  var z = $("pileface"); z.className = "screen "+qui;
  var p = $("pfPiece"); p.getAnimations().forEach(function(a){ a.cancel(); }); p.style.transform = "";
  $("pfLancer").getAnimations().forEach(function(a){ a.cancel(); });
  $("pfOmbre").getAnimations().forEach(function(a){ a.cancel(); });
  $("pfBoutons").hidden = false;
  rendrePileFace(); diffuser();
  bip(660, 0.08, 0.05);
  try{ $("pfPile").focus({preventScroll:true}); }catch(e){}
}
function pfChoisir(side, c){
  var J = S.jeu;
  if(!J || J.id!=="pileface" || J.phase!=="choix" || side!==J.qui || (c!=="pile" && c!=="face")) return;
  J.choix = c; J.phase = "lancer"; J.res = Math.random()<0.5 ? "pile" : "face";
  $("pfBoutons").hidden = true;
  bip(880, 0.1, 0.06);
  rendrePileFace(); diffuser();
  plus_tard(pfLancer, 700);
}
/* le lancer : la pièce monte en tournoyant, redescend et se pose sur le bon côté */
function pfLancer(){
  var J = S.jeu; if(!J || J.id!=="pileface") return;
  var tours = 7 + rnd(3), fin = tours*360 + (J.res==="pile" ? 180 : 0), D = 2400;
  var piece = $("pfPiece"), lance = $("pfLancer"), ombre = $("pfOmbre");
  piece.animate([{transform:"rotateX(0deg)"}, {transform:"rotateX("+fin+"deg)"}], {duration:D, easing:"cubic-bezier(.15,.55,.25,1)", fill:"forwards"});
  lance.animate([
    {transform:"translateY(0) scale(1)", easing:"cubic-bezier(.2,.7,.4,1)"},
    {transform:"translateY(-34vh) scale(1.25)", offset:.42, easing:"cubic-bezier(.6,0,.85,.4)"},
    {transform:"translateY(0) scale(1)", offset:.8},
    {transform:"translateY(-3vh) scale(1.02)", offset:.9},
    {transform:"translateY(0) scale(1)"}
  ], {duration:D, fill:"forwards"});
  ombre.animate([{transform:"scale(1)", opacity:.7}, {transform:"scale(.45)", opacity:.25, offset:.42}, {transform:"scale(1)", opacity:.7, offset:.8}, {transform:"scale(.9)", opacity:.6, offset:.9}, {transform:"scale(1)", opacity:.7}], {duration:D, fill:"forwards"});
  /* petits « tink » pendant la rotation */
  for(var i=0;i<14;i++) (function(i){ plus_tard(function(){ bip(1800 + (i%2)*300, 0.015, 0.025); }, 80 + i*i*9); })(i);
  plus_tard(function(){ bip(420, 0.08, 0.08); }, D*0.8);
  plus_tard(function(){ bip(520, 0.05, 0.05); }, D*0.98);
  plus_tard(pfResultat, D + 250);
}
function pfResultat(){
  var J = S.jeu; if(!J || J.id!=="pileface") return;
  J.phase = "fini";
  var bon = J.choix===J.res, g = bon ? J.qui : autre(J.qui);
  $("pileface").classList.add("pose-"+J.res);
  if(bon){ bip(990, 0.12, 0.07); plus_tard(function(){ bip(1320, 0.25, 0.07); }, 120); } else { bip(300, 0.3, 0.08); }
  rendrePileFace(); diffuser();
  plus_tard(function(){
    finManche(autre(g), "C'est "+(J.res==="pile" ? "Pile" : "Face")+" ! "+S.noms[J.qui]+" avait dit "+(J.choix==="pile" ? "Pile" : "Face"));
  }, 2200);
}
function rendrePileFace(){
  var J = S.jeu; if(!J || J.id!=="pileface") return;
  var nom = S.noms[J.qui], t = $("pfTitre"), s = $("pfSub");
  t.className = "pf-titre c"+J.qui;
  if(J.phase==="choix"){ t.textContent = nom+", pile ou face ?"; s.textContent = "Choisis sur ton téléphone. Bonne réponse : tu gagnes. Mauvaise : tu perds."; }
  else if(J.phase==="lancer"){ t.textContent = nom+" a dit "+(J.choix==="pile" ? "Pile" : "Face")+" !"; s.textContent = ""; }
  else {
    var bon = J.choix===J.res;
    t.textContent = "C'est "+(J.res==="pile" ? "Pile" : "Face")+" !";
    t.className = "pf-titre c"+(bon ? J.qui : autre(J.qui));
    s.textContent = bon ? nom+" avait vu juste : gagné !" : "Raté pour "+nom+" : "+S.noms[autre(J.qui)]+" gagne.";
  }
}
$("pfPile").onclick = function(){ if(S.jeu && S.jeu.id==="pileface") pfChoisir(S.jeu.qui, "pile"); };
$("pfFace").onclick = function(){ if(S.jeu && S.jeu.id==="pileface") pfChoisir(S.jeu.qui, "face"); };

/* ---------- Téléphones ---------- */
function pfResume(){ var J = S.jeu; return {qui:J.qui, phase:J.phase, choix:J.choix, res:J.phase==="fini" ? J.res : null}; }
function rendrePileFaceManette(z, noms){
  mMontrer("m-pileface");
  var box = $("mPfCorps"), cle = z.qui+"|"+z.phase+"|"+z.choix+"|"+z.res;
  if(box.getAttribute("data-k")===cle) return;
  box.setAttribute("data-k", cle); box.innerHTML = "";
  var moi = z.qui===COTE, nom = noms[z.qui] || "L'autre";
  if(z.phase==="choix" && moi){
    box.appendChild(el("p","m-pf-q","Pile ou face ?"));
    var row = el("div","m-pf-choix");
    [["pile","euroPile","Pile"],["face","euroFace","Face"]].forEach(function(x){
      var b = el("button","m-pf-btn"); b.innerHTML = '<svg viewBox="0 0 200 200" aria-hidden="true"><use href="#'+x[1]+'"/></svg>'; b.appendChild(el("span","m-pf-nom",x[2]));
      b.onclick = function(){ envoyer("pileface", {side:COTE, c:x[0]}); row.querySelectorAll("button").forEach(function(y){ y.disabled = true; }); b.classList.add("choisi"); };
      row.appendChild(b);
    });
    box.appendChild(row);
    box.appendChild(el("p","sub","Juste : tu gagnes. Faux : tu perds."));
  } else if(z.phase==="choix"){
    box.appendChild(el("p","m-pf-q", nom+" choisit…"));
    box.appendChild(el("p","sub","Pile ou face : regarde la télé."));
  } else if(z.phase==="lancer"){
    box.appendChild(el("p","m-pf-q", (moi ? "Tu as dit " : nom+" a dit ")+(z.choix==="pile" ? "Pile" : "Face")));
    var mp = el("div","m-pf-piece"); mp.innerHTML = '<svg viewBox="0 0 200 200" aria-hidden="true"><use href="#euroPile"/></svg>'; box.appendChild(mp);
    box.appendChild(el("p","sub","La pièce est lancée…"));
  } else {
    var bon = z.choix===z.res, gagne = bon ? z.qui===COTE : z.qui!==COTE;
    box.appendChild(el("p","m-pf-q", "C'est "+(z.res==="pile" ? "Pile" : "Face")+" !"));
    box.appendChild(el("p","m-pf-res "+(gagne ? "ok" : "ko"), gagne ? "Gagné 🎉" : "Perdu…"));
  }
}
