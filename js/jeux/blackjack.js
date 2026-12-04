/* Le Jeu de Noël · Mini-jeu : Blackjack en duel
   Vous jouez tous les deux contre le croupier, en même temps. Chacun tire ou reste (téléphone ou clavier).
   Le meilleur résultat face au croupier marque 1 point (blackjack > gagné > égalité > perdu ;
   à résultat égal, le plus près de 21 l'emporte). Premier à 2 points. */
"use strict";
var BJ = {POINTS:2, ATTENTE:20000};
function bjValeur(c){ return c.v>=14 ? 11 : (c.v>=11 ? 10 : c.v); }
function bjTotal(main){
  var t = 0, as = 0;
  main.forEach(function(c){ t += bjValeur(c); if(c.v===14) as++; });
  while(t>21 && as>0){ t -= 10; as--; }
  return {t:t, souple:as>0 && t<=21};
}
function bjNaturel(main){ return main.length===2 && bjTotal(main).t===21; }
function bjNom(c){ return (VALEURS[c.v]||String(c.v))+c.c.s; }

function blackjack(){
  S.jeu = {id:"blackjack", phase:"donne", n:0, score:{b:0, v:0}, msg:""};
  montrer("blackjack");
  $("bjNomB").textContent = S.noms.b; $("bjNomV").textContent = S.noms.v;
  bjRack();
  ["bjCartesB","bjCartesV","bjCartesC"].forEach(function(id){ $(id).innerHTML = ""; });
  bjMain();
}
function bjSabot(){
  var s = [];
  for(var k=0;k<4;k++) for(var v=2;v<=14;v++) s.push({v:v, c:CH_COUL[k]});
  for(var i=s.length-1;i>0;i--){ var j = rnd(i+1), x = s[i]; s[i] = s[j]; s[j] = x; }
  return s;
}
function bjMain(){
  var J = S.jeu; if(!J || J.id!=="blackjack") return;
  J.n++; J.phase = "donne"; J.sabot = bjSabot(); J.msg = "";
  J.mains = {b:[], v:[], c:[]}; J.etat = {b:"joue", v:"joue"}; J.cache = true;
  /* les cartes de la main précédente partent à la défausse */
  ["bjCartesB","bjCartesV","bjCartesC"].forEach(function(id){
    var z = $(id), cs = Array.prototype.slice.call(z.children);
    cs.forEach(function(c, k){ c.style.transition = "transform .45s cubic-bezier(.5,0,.75,0) "+(k*40)+"ms, opacity .45s "+(k*40)+"ms"; var d = bjVers(c, document.querySelector(".bj-defausse")); c.style.transform = "translate("+d.x+"px,"+d.y+"px) rotate(-30deg) scale(.6)"; c.style.opacity = "0"; });
    setTimeout(function(){ cs.forEach(function(c){ if(c.parentNode===z) z.removeChild(c); }); }, 600);
  });
  bjRendre(); diffuser();
  var ordre = ["b","v","c","b","v","c"], n = J.n, g0 = gen;
  ordre.forEach(function(q, i){
    plus_tard(function(){
      if(g0!==gen || S.jeu!==J || J.n!==n) return;
      bjDonner(q, q==="c" && i===5);
      if(i===ordre.length-1) plus_tard(function(){ if(S.jeu===J && J.n===n) bjDebutJeu(); }, 500);
    }, 750 + i*380);
  });
}
function bjDonner(q, cachee){
  var J = S.jeu, c = J.sabot.pop();
  J.mains[q].push(c);
  var z = $(q==="b" ? "bjCartesB" : (q==="v" ? "bjCartesV" : "bjCartesC"));
  var d = el("div","carte bj-carte"); z.appendChild(d);
  d.innerHTML = '<div class="ch-in">'+chDos()+'<div class="ch-recto"></div></div>';
  d.querySelector(".ch-recto").innerHTML = chFace(c.v, c.c);
  /* la carte glisse depuis le sabot, puis se retourne */
  var v = bjVers(d, $("bjSabot"));
  d.style.transition = "none"; d.style.transform = "translate("+(-v.x)+"px,"+(-v.y)+"px) rotate(-75deg) scale(.55)";
  void d.offsetWidth;
  d.style.transition = "transform .5s cubic-bezier(.15,.75,.3,1)"; d.style.transform = "";
  if(!cachee) plus_tard(function(){ d.classList.add("retournee"); }, 380);
  else d.classList.add("bj-cachee");
  bip(1100 + rnd(300), 0.03, 0.04);
  bjRendre(); diffuser();
}
/* vecteur entre le centre d'un élément et le centre d'un autre */
function bjVers(a, b){
  var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
  return {x:(rb.left+rb.width/2)-(ra.left+ra.width/2), y:(rb.top+rb.height/2)-(ra.top+ra.height/2)};
}
/* plateau de jetons du croupier (décor) */
function bjRack(){
  var r = $("bjRack"); if(r.childNodes.length) return;
  ["#c8102e","#1d4ed8","#0f7a3a","#111","#6d28d9","#d9a43b","#c8102e","#1d4ed8","#0f7a3a","#111"].forEach(function(c){
    var col = el("div","bj-rack-col"); for(var k=0;k<7;k++){ var j = el("i","bj-jeton-cote"); j.style.setProperty("--j", c); col.appendChild(j); } r.appendChild(col);
  });
}
function bjJetons(s){
  var J = S.jeu, z = $(s==="b" ? "bjPtsB" : "bjPtsV"), n = J.score[s];
  if(z.getAttribute("data-n")===String(n)) return;
  z.setAttribute("data-n", String(n)); z.innerHTML = "";
  for(var p=0;p<BJ.POINTS;p++){
    var pile = el("div","bj-pile"+(p<n ? " pleine" : ""));
    for(var k=0;k<(p<n ? 5 : 1);k++){ var j = el("i","bj-jeton"); j.style.bottom = (k*5)+"px"; pile.appendChild(j); }
    z.appendChild(pile);
  }
}
function bjDebutJeu(){
  var J = S.jeu; J.phase = "jeu";
  ["b","v"].forEach(function(s){ if(bjNaturel(J.mains[s])) J.etat[s] = "bj"; });
  J.finJeu = Date.now() + BJ.ATTENTE;
  var n = J.n;
  plus_tard(function(){ if(S.jeu===J && J.phase==="jeu" && J.n===n){ ["b","v"].forEach(function(s){ if(J.etat[s]==="joue") J.etat[s] = "reste"; }); bjVerifier(); } }, BJ.ATTENTE);
  (function compte(){ if(S.jeu!==J || J.phase!=="jeu" || J.n!==n) return; bjRendre(); plus_tard(compte, 500); })();
  bjRendre(); diffuser(); bjVerifier();
}
/* action d'un joueur : "tirer" ou "rester" */
function bjAction(side, a){
  var J = S.jeu;
  if(!J || J.id!=="blackjack" || J.phase!=="jeu" || (side!=="b" && side!=="v") || J.etat[side]!=="joue") return;
  if(a==="tirer"){
    bjDonner(side, false);
    var t = bjTotal(J.mains[side]).t;
    if(t>21){ J.etat[side] = "saute"; bip(150, 0.35, 0.12); }
    else if(t===21) J.etat[side] = "reste";
  } else if(a==="rester"){ J.etat[side] = "reste"; bip(700, 0.06, 0.05); }
  else return;
  bjRendre(); diffuser(); bjVerifier();
}
function bjVerifier(){
  var J = S.jeu;
  if(J.phase!=="jeu" || J.etat.b==="joue" || J.etat.v==="joue") return;
  J.phase = "croupier"; bjRendre(); diffuser();
  var n = J.n;
  plus_tard(function(){
    if(S.jeu!==J || J.n!==n) return;
    J.cache = false;
    var h = $("bjCartesC").querySelector(".bj-cachee"); if(h){ h.classList.remove("bj-cachee"); h.classList.add("retournee"); }
    bjRendre(); diffuser();
    /* le croupier tire jusqu'à 17 (inutile si vous avez sauté tous les deux) */
    var tousSautes = J.etat.b==="saute" && J.etat.v==="saute";
    (function tire(){
      if(S.jeu!==J || J.n!==n) return;
      if(!tousSautes && bjTotal(J.mains.c).t<17){ bjDonner("c", false); plus_tard(tire, 750); }
      else plus_tard(bjResultat, 700);
    })();
  }, 700);
}
/* rang face au croupier : 3 blackjack gagnant, 2 gagné, 1 égalité, 0 perdu */
function bjRang(s){
  var J = S.jeu, m = J.mains[s], t = bjTotal(m).t, ct = bjTotal(J.mains.c).t, cbj = bjNaturel(J.mains.c);
  if(t>21) return 0;
  if(bjNaturel(m)) return cbj ? 1 : 3;
  if(cbj) return 0;
  if(ct>21 || t>ct) return 2;
  return t===ct ? 1 : 0;
}
var BJ_RANGS = ["Perdu","Égalité","Gagné","Blackjack !"];
function bjResultat(){
  var J = S.jeu; J.phase = "resultat";
  var r = {b:bjRang("b"), v:bjRang("v")}, t = {b:bjTotal(J.mains.b).t, v:bjTotal(J.mains.v).t};
  J.rangs = r;
  var g = null;
  if(r.b!==r.v) g = r.b>r.v ? "b" : "v";
  else if(t.b<=21 && t.v<=21 && t.b!==t.v) g = t.b>t.v ? "b" : "v";
  if(g){ J.score[g]++; J.msg = S.noms[g]+" marque le point ("+BJ_RANGS[r[g]]+(r.b===r.v ? ", plus près de 21" : "")+")"; bip(880, 0.15, 0.07); plus_tard(function(){ bip(1320, 0.2, 0.07); }, 140); }
  else J.msg = "Égalité parfaite : nouvelle main !";
  J.gagnant = g;
  bjRendre(); diffuser();
  var fin = J.score.b>=BJ.POINTS ? "b" : (J.score.v>=BJ.POINTS ? "v" : null);
  if(fin){ J.phase = "fini"; plus_tard(function(){ finManche(autre(fin), S.noms[fin]+" gagne au blackjack ("+J.score[fin]+" à "+J.score[autre(fin)]+")"); }, 3000); }
  else plus_tard(bjMain, 3600);
}

/* ---------- Affichage télé ---------- */
var BJ_ETATS = {joue:"À toi de jouer", reste:"Reste", saute:"Sauté !", bj:"Blackjack !"};
function bjRendre(){
  var J = S.jeu; if(!J || J.id!=="blackjack") return;
  $("bjTour").textContent = "Main "+J.n;
  ["b","v"].forEach(function(s){
    var X = s==="b" ? "B" : "V", m = J.mains ? J.mains[s] : [], tt = bjTotal(m);
    bjJetons(s);
    $("bjTot"+X).textContent = m.length ? (tt.souple && tt.t<21 ? (tt.t-10)+" / "+tt.t : String(tt.t)) : "";
    var e = $("bjEtat"+X);
    if(J.phase==="donne") e.textContent = "";
    else if(J.phase==="resultat" || J.phase==="fini") e.textContent = BJ_RANGS[J.rangs[s]];
    else e.textContent = BJ_ETATS[J.etat[s]];
    e.className = "bj-etat "+(J.phase==="resultat"||J.phase==="fini" ? "r"+J.rangs[s] : J.etat[s]);
    $("bjZone"+X).classList.toggle("gagne", (J.phase==="resultat"||J.phase==="fini") && J.gagnant===s);
    $("bjZone"+X).classList.toggle("actif", J.phase==="jeu" && J.etat[s]==="joue");
  });
  var c = J.mains ? J.mains.c : [];
  $("bjTotC").textContent = !c.length ? "" : (J.cache ? bjValeur(c[0])+" + ?" : String(bjTotal(c).t));
  var msg = $("bjMsg");
  if(J.phase==="jeu"){ var r = Math.max(0, Math.ceil((J.finJeu-Date.now())/1000)); msg.textContent = "Tirer ou rester ? · "+r+" s · clavier : Lui 1 / 2, Elle 8 / 9"; }
  else if(J.phase==="donne") msg.textContent = "Le croupier distribue…";
  else if(J.phase==="croupier") msg.textContent = "Au croupier…";
  else msg.textContent = J.msg;
}
function bjResume(){
  var J = S.jeu; if(!J || J.id!=="blackjack") return null;
  var m = function(s){ return (J.mains ? J.mains[s] : []).map(bjNom); };
  var cr = J.mains ? J.mains.c : [];
  return {phase:J.phase, n:J.n, score:J.score, etat:J.etat, rangs:J.rangs||null, msg:J.msg,
          b:m("b"), v:m("v"), tb:J.mains ? bjTotal(J.mains.b).t : 0, tv:J.mains ? bjTotal(J.mains.v).t : 0,
          croupier: J.cache ? (cr.length ? bjNom(cr[0])+" + ?" : "") : cr.map(bjNom).join(" "), finJeu:J.finJeu||0};
}

/* ---------- Téléphone ---------- */
function rendreBlackjackManette(z, noms){
  mMontrer("m-blackjack");
  var moi = z[COTE]||[], tot = COTE==="b" ? z.tb : z.tv, et = z.etat ? z.etat[COTE] : "joue";
  $("mBjInfo").textContent = "Main "+z.n+" · "+(noms[COTE]||"")+" "+"●".repeat(z.score[COTE])+"○".repeat(Math.max(0, BJ.POINTS-z.score[COTE]));
  $("mBjCartes").textContent = moi.length ? moi.join("  ")+"  =  "+tot : "…";
  $("mBjCroupier").textContent = z.croupier ? "Croupier : "+z.croupier : "";
  var jouer = z.phase==="jeu" && et==="joue";
  $("mBjTirer").disabled = !jouer; $("mBjRester").disabled = !jouer;
  var txt = "";
  if(z.phase==="donne") txt = "Distribution…";
  else if(z.phase==="jeu") txt = jouer ? "Tirer ou rester ?" : (BJ_ETATS[et]+" · on attend l'autre…");
  else if(z.phase==="croupier") txt = "Au croupier…";
  else txt = BJ_RANGS[z.rangs ? z.rangs[COTE] : 0]+" · "+(z.msg||"");
  $("mBjTxt").textContent = txt;
}
