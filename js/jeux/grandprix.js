/* Le Jeu de Noël · Mini-jeu : Grand Prix de Noël
   Course en fausse 3D (route projetée segment par segment), écran partagé : Lui en haut, Elle en bas.
   3 tours, la voiture accélère seule ; on tourne, on évite le trafic et le décor, nitro à tenir.
   Clavier TV : Lui Q/D tourner, E nitro · Elle ←/→ tourner, ↓ nitro */
"use strict";
var GP = {
  SEG:200, BANDE:3, ROUTE:2000, CAM_H:1000, FOV:100, VUE:160, TOURS:3,
  VMAX:12000, NITRO_X:1.3, CENTRIFUGE:0.3, DEPART:8, LIMITE:180,
  VOITURE_L:0.32 /* largeur d'une voiture, en demi-largeurs de route */
};
GP.VMAX = GP.SEG*60;
var GP_PISTE = null, GP_LONG = 0, GP_CARTE = null;

/* ---------- Construction de la piste ---------- */
function gpEaseIn(a,b,p){ return a+(b-a)*Math.pow(p,2); }
function gpEaseInOut(a,b,p){ return a+(b-a)*((-Math.cos(p*Math.PI)/2)+0.5); }
function gpConstruire(){
  if(GP_PISTE) return;
  var segs = [];
  function dernierY(){ return segs.length ? segs[segs.length-1].p2.y : 0; }
  function ajouter(courbe, y){
    var n = segs.length;
    segs.push({i:n, p1:{y:dernierY(), z:n*GP.SEG}, p2:{y:y, z:(n+1)*GP.SEG}, courbe:courbe, deco:[], sombre:Math.floor(n/GP.BANDE)%2===1, boost:false});
  }
  function route(entree, tenue, sortie, courbe, h){
    var y0 = dernierY(), y1 = y0+(h||0)*GP.SEG, tot = entree+tenue+sortie, k;
    for(k=0;k<entree;k++) ajouter(gpEaseIn(0,courbe,k/entree), gpEaseInOut(y0,y1,k/tot));
    for(k=0;k<tenue;k++) ajouter(courbe, gpEaseInOut(y0,y1,(entree+k)/tot));
    for(k=0;k<sortie;k++) ajouter(gpEaseInOut(courbe,0,k/sortie), gpEaseInOut(y0,y1,(entree+tenue+k)/tot));
  }
  function droite(n){ route(n,n,n,0,0); }
  function colline(n,h){ route(n,n,n,0,h); }
  function virage(n,c,h){ route(n,n,n,c,h||0); }
  function zigzag(){ route(14,14,14,-3,0); route(14,14,14,5,8); route(14,14,14,3,0); route(14,14,14,-3,-8); route(14,14,14,-5,0); }
  function bosses(){ route(8,8,8,0,4); route(8,8,8,0,-3); route(8,8,8,0,5); route(8,8,8,0,-6); route(8,8,8,0,4); route(8,8,8,0,-4); }
  droite(16);
  colline(16,16);
  virage(18,-3,0);
  zigzag();
  droite(14);
  virage(22,4,16);
  bosses();
  virage(18,-6,0);
  colline(22,-30);
  virage(22,-3,22);
  droite(12);
  virage(18,5,-8);
  zigzag();
  route(22,22,22,-2,-dernierY()/GP.SEG);   /* on redescend à la hauteur du départ pour boucler */
  droite(10);
  GP_PISTE = segs; GP_LONG = segs.length*GP.SEG;
  /* départ / arrivée : damier + portique */
  for(var d=GP.DEPART; d<GP.DEPART+2; d++) segs[d].damier = true;
  segs[GP.DEPART+1].deco.push({t:"portique", x:-1.42, mw:2.84, pasChoc:true, gauche:true});
  /* plaques de boost dans les lignes droites */
  [110, 330, 560, segs.length-90].forEach(function(b, i){ for(var k=0;k<4;k++){ var s = segs[(b+k)%segs.length]; s.boost = true; s.boostX = i%2 ? 0.45 : -0.45; } });
  /* décor : sapins, lampadaires, bonshommes de neige, panneaux, chalets */
  var pan = ["noel","lui-elle","verre","neige","noel","lui-elle"], pi = 0;
  for(var n=20;n<segs.length;n++){
    var s = segs[n];
    if(n%12===0){ s.deco.push({t:"lampe", x:-1.18, mw:0.5}); s.deco.push({t:"lampe", x:1.18, mw:0.5}); }
    if(n%3===0 && Math.random()<0.7){ var cote = Math.random()<0.5 ? -1 : 1, off = 1.35+Math.random()*2.6; s.deco.push({t:Math.random()<0.22 ? "sapinL" : "sapin", x:cote*off, mw:0.7+Math.random()*0.6}); }
    if(n%5===2 && Math.random()<0.45){ var c2 = Math.random()<0.5 ? -1 : 1; s.deco.push({t:"sapin", x:c2*(4+Math.random()*4), mw:1+Math.random()*0.8}); }
    if(n%47===11){ s.deco.push({t:"bonhomme", x:(Math.random()<0.5?-1:1)*(1.4+Math.random()), mw:0.55}); }
    if(n%61===30){ s.deco.push({t:"cadeaux", x:(Math.random()<0.5?-1:1)*(1.3+Math.random()*0.6), mw:0.6}); }
    if(n%97===57){ s.deco.push({t:"chalet", x:(Math.random()<0.5?-1:1)*(2.4+Math.random()*1.5), mw:2.2}); }
    if(n%110===70){ s.deco.push({t:"pan-"+pan[pi%pan.length], x:(pi%2 ? 1.3 : -1.3), mw:1.5}); pi++; }
    /* chevrons à l'extérieur des virages serrés */
    if(Math.abs(s.courbe)>=3.5 && n%4===0){ s.deco.push({t:s.courbe>0 ? "chevronG" : "chevronD", x:s.courbe>0 ? -1.2 : 1.2, mw:0.45}); }
  }
  /* mini-carte : on intègre les virages */
  var a = 0, x = 0, y = 0, pts = [];
  segs.forEach(function(s, k){ a += s.courbe*0.0032; x += Math.cos(a); y += Math.sin(a); if(k%4===0) pts.push([x,y]); });
  /* on referme la boucle en répartissant l'écart */
  var ex = x, ey = y, np = pts.length;
  pts = pts.map(function(p, k){ return [p[0]-ex*k/np, p[1]-ey*k/np]; });
  var mnx = Infinity, mxx = -Infinity, mny = Infinity, mxy = -Infinity;
  pts.forEach(function(p){ mnx = Math.min(mnx,p[0]); mxx = Math.max(mxx,p[0]); mny = Math.min(mny,p[1]); mxy = Math.max(mxy,p[1]); });
  GP_CARTE = {pts:pts, mnx:mnx, mxx:mxx, mny:mny, mxy:mxy};
}

/* ---------- Sprites pré-dessinés ---------- */
var GPS = {};
function gpC(w,h){ var c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
function gpSprite(t){
  if(GPS[t]) return GPS[t];
  var c, x;
  if(t==="sapin" || t==="sapinL"){
    c = gpC(200,300); x = c.getContext("2d");
    x.fillStyle = "#3b2414"; x.fillRect(88,250,24,50);
    for(var e=0;e<4;e++){
      var yb = 270-e*58, larg = 96-e*18;
      x.fillStyle = e%2 ? "#0f3d2a" : "#12472f";
      x.beginPath(); x.moveTo(100,yb-110); x.lineTo(100+larg,yb); x.lineTo(100-larg,yb); x.closePath(); x.fill();
      x.fillStyle = "rgba(0,0,0,0.25)"; x.beginPath(); x.moveTo(100,yb-110); x.lineTo(100+larg,yb); x.lineTo(100,yb); x.closePath(); x.fill();
      /* neige sur chaque étage */
      x.fillStyle = "#eef4ff"; x.beginPath(); x.moveTo(100,yb-110); x.lineTo(100+larg*0.42,yb-62); x.quadraticCurveTo(100,yb-48,100-larg*0.42,yb-62); x.closePath(); x.fill();
      x.beginPath(); x.moveTo(100-larg,yb); x.quadraticCurveTo(100,yb-16,100+larg,yb); x.quadraticCurveTo(100,yb+4,100-larg,yb); x.fill();
    }
    if(t==="sapinL"){
      var cols = ["#ff3b3b","#ffd24a","#4dd2ff","#7dff7a","#ff7af2"];
      for(var l=0;l<26;l++){ var ly = 70+Math.random()*190, lw = (ly-40)*0.42; x.fillStyle = cols[l%cols.length]; x.beginPath(); x.arc(100+(Math.random()*2-1)*lw*0.8, ly, 5, 0, Math.PI*2); x.fill(); }
      x.fillStyle = "#ffd24a"; gpEtoile(x, 100, 28, 16, 7);
    }
  } else if(t==="lampe"){
    c = gpC(120,420); x = c.getContext("2d");
    x.fillStyle = "#1c1f28"; x.fillRect(54,60,12,360); x.fillRect(30,410,60,10);
    x.fillRect(60,56,40,8);
    x.fillStyle = "#2a2f3c"; x.beginPath(); x.moveTo(84,60); x.lineTo(112,60); x.lineTo(106,76); x.lineTo(90,76); x.closePath(); x.fill();
    x.fillStyle = "#fff3c4"; x.fillRect(90,74,16,6);
    x.fillStyle = "#c41e3a"; for(var r=0;r<6;r++){ x.fillRect(54,120+r*44,12,16); }
  } else if(t==="bonhomme"){
    c = gpC(160,220); x = c.getContext("2d");
    x.fillStyle = "#f3f7ff"; x.beginPath(); x.arc(80,160,56,0,Math.PI*2); x.fill(); x.beginPath(); x.arc(80,82,40,0,Math.PI*2); x.fill(); x.beginPath(); x.arc(80,30,28,0,Math.PI*2); x.fill();
    x.fillStyle = "rgba(120,140,190,0.25)"; x.beginPath(); x.arc(96,166,48,0,Math.PI*2); x.fill();
    x.fillStyle = "#c41e3a"; x.fillRect(46,52,68,12); x.fillRect(96,52,12,40);
    x.fillStyle = "#15151a"; x.fillRect(56,-4,48,18); x.fillRect(48,10,64,6);
    x.fillStyle = "#15151a"; [[70,26],[90,26],[80,76],[80,92],[80,108]].forEach(function(p){ x.beginPath(); x.arc(p[0],p[1],4,0,Math.PI*2); x.fill(); });
    x.fillStyle = "#ff8a1f"; x.beginPath(); x.moveTo(80,34); x.lineTo(108,38); x.lineTo(80,40); x.closePath(); x.fill();
  } else if(t==="cadeaux"){
    c = gpC(200,150); x = c.getContext("2d");
    [[10,60,90,90,"#c41e3a","#ffd24a"],[90,40,100,110,"#1f7a4a","#f3f7ff"],[50,0,70,62,"#2f6bff","#ff5aa0"]].forEach(function(b){
      x.fillStyle = b[4]; x.fillRect(b[0],b[1],b[2],b[3]); x.fillStyle = "rgba(0,0,0,0.2)"; x.fillRect(b[0]+b[2]*0.6,b[1],b[2]*0.4,b[3]);
      x.fillStyle = b[5]; x.fillRect(b[0]+b[2]/2-6,b[1],12,b[3]); x.fillRect(b[0],b[1]+b[3]/2-6,b[2],12);
      x.fillStyle = "#f3f7ff"; x.fillRect(b[0]-2,b[1]-6,b[2]+4,8); });
  } else if(t==="chalet"){
    c = gpC(360,260); x = c.getContext("2d");
    x.fillStyle = "#4a2c1a"; x.fillRect(30,110,300,150);
    for(var pl=0;pl<7;pl++){ x.fillStyle = pl%2 ? "#55331f" : "#4a2c1a"; x.fillRect(30,110+pl*21,300,21); }
    x.fillStyle = "#2a1a10"; x.beginPath(); x.moveTo(0,120); x.lineTo(180,10); x.lineTo(360,120); x.closePath(); x.fill();
    x.fillStyle = "#f3f7ff"; x.beginPath(); x.moveTo(-6,124); x.lineTo(180,4); x.lineTo(366,124); x.lineTo(340,124); x.lineTo(180,30); x.lineTo(20,124); x.closePath(); x.fill();
    x.fillStyle = "#ffc457"; x.fillRect(70,150,60,50); x.fillRect(230,150,60,50); x.fillStyle = "#2a1a10"; x.fillRect(98,150,4,50); x.fillRect(70,173,60,4); x.fillRect(258,150,4,50); x.fillRect(230,173,60,4);
    x.fillStyle = "#2a1a10"; x.fillRect(155,170,50,90);
  } else if(t==="portique"){
    c = gpC(1000,330); x = c.getContext("2d");
    x.fillStyle = "#1c1f28"; x.fillRect(20,60,34,270); x.fillRect(946,60,34,270);
    x.fillStyle = "#0e1018"; x.fillRect(0,20,1000,96);
    for(var q=0;q<40;q++){ x.fillStyle = (q%2) ? "#f3f7ff" : "#15151a"; x.fillRect(q*25,20,25,14); x.fillStyle = (q%2) ? "#15151a" : "#f3f7ff"; x.fillRect(q*25,102,25,14); }
    x.font = "900 58px Sora, system-ui, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#ffd24a"; x.fillText("GRAND PRIX DE NOËL", 500, 70);
  } else if(t.indexOf("pan-")===0){
    var txt = {noel:["JOYEUX","NOËL"], "lui-elle":["LUI","♥ ELLE"], verre:["LE PERDANT","BOIT"], neige:["ATTENTION","VERGLAS"]}[t.slice(4)];
    c = gpC(400,300); x = c.getContext("2d");
    x.fillStyle = "#1c1f28"; x.fillRect(60,170,18,130); x.fillRect(322,170,18,130);
    x.fillStyle = "#0e1018"; x.fillRect(10,10,380,180);
    var g = x.createLinearGradient(0,10,0,190); g.addColorStop(0,"#c41e3a"); g.addColorStop(1,"#7a0f22"); x.fillStyle = g; x.fillRect(20,20,360,160);
    x.strokeStyle = "#ffd24a"; x.lineWidth = 6; x.strokeRect(28,28,344,144);
    x.font = "900 54px Sora, system-ui, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#fff6e0";
    x.fillText(txt[0], 200, 72); x.fillStyle = "#ffd24a"; x.fillText(txt[1], 200, 132);
    x.fillStyle = "#f3f7ff"; x.fillRect(10,4,380,12);
  } else if(t==="chevronG" || t==="chevronD"){
    c = gpC(120,160); x = c.getContext("2d");
    x.fillStyle = "#1c1f28"; x.fillRect(54,90,12,70);
    x.fillStyle = "#ffd24a"; x.fillRect(4,4,112,92);
    x.fillStyle = "#15151a"; x.save(); x.translate(60,50); if(t==="chevronD") x.scale(-1,1);
    for(var cv=0;cv<2;cv++){ x.beginPath(); x.moveTo(10-cv*30,-34); x.lineTo(-14-cv*30,0); x.lineTo(10-cv*30,34); x.lineTo(24-cv*30,34); x.lineTo(0-cv*30,0); x.lineTo(24-cv*30,-34); x.closePath(); x.fill(); }
    x.restore();
  }
  GPS[t] = c; return c;
}
function gpEtoile(x, cx, cy, R, r){ x.beginPath(); for(var i=0;i<10;i++){ var a = -Math.PI/2+i*Math.PI/5, rr = i%2 ? r : R; x.lineTo(cx+Math.cos(a)*rr, cy+Math.sin(a)*rr); } x.closePath(); x.fill(); }
/* Voiture vue de derrière. Les joueurs ont leur couleur, un aileron et leur plaque */
function gpVoiture(col, plaque){
  var k = "car"+col+plaque; if(GPS[k]) return GPS[k];
  var c = gpC(320,180), x = c.getContext("2d");
  /* pneus */
  x.fillStyle = "#08080a"; x.beginPath(); x.roundRect ? x.roundRect(14,118,62,58,10) : x.rect(14,118,62,58); x.fill(); x.beginPath(); x.roundRect ? x.roundRect(244,118,62,58,10) : x.rect(244,118,62,58); x.fill();
  /* carrosserie */
  var g = x.createLinearGradient(0,40,0,170); g.addColorStop(0, gpMix(col,"#ffffff",0.25)); g.addColorStop(0.45, col); g.addColorStop(1, gpMix(col,"#000000",0.55));
  x.fillStyle = g; x.beginPath(); x.moveTo(20,160); x.lineTo(12,104); x.quadraticCurveTo(14,80,44,72); x.lineTo(84,30); x.quadraticCurveTo(160,14,236,30); x.lineTo(276,72); x.quadraticCurveTo(306,80,308,104); x.lineTo(300,160); x.closePath(); x.fill();
  /* lunette arrière */
  var vg = x.createLinearGradient(0,32,0,74); vg.addColorStop(0,"#5a7aa8"); vg.addColorStop(1,"#0b1220");
  x.fillStyle = vg; x.beginPath(); x.moveTo(94,36); x.quadraticCurveTo(160,24,226,36); x.lineTo(256,72); x.lineTo(64,72); x.closePath(); x.fill();
  x.fillStyle = "rgba(255,255,255,0.18)"; x.beginPath(); x.moveTo(110,38); x.lineTo(140,34); x.lineTo(116,70); x.lineTo(92,70); x.closePath(); x.fill();
  /* bande de feux */
  x.fillStyle = "#2a060a"; x.fillRect(30,90,260,24);
  x.fillStyle = "#ff2b3a"; x.fillRect(34,93,70,18); x.fillRect(216,93,70,18);
  x.fillStyle = "#ff8a8f"; x.fillRect(38,96,60,5); x.fillRect(220,96,60,5);
  /* plaque */
  x.fillStyle = "#f3f3f6"; x.fillRect(124,120,72,24); x.fillStyle = "#15151a"; x.font = "800 18px Sora, system-ui, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(plaque, 160, 133);
  /* pot d'échappement, diffuseur */
  x.fillStyle = "#111"; x.fillRect(60,150,200,14); x.fillStyle = "#8a8f9c"; x.beginPath(); x.arc(92,160,8,0,Math.PI*2); x.fill(); x.beginPath(); x.arc(228,160,8,0,Math.PI*2); x.fill();
  x.fillStyle = "#222"; x.beginPath(); x.arc(92,160,4,0,Math.PI*2); x.fill(); x.beginPath(); x.arc(228,160,4,0,Math.PI*2); x.fill();
  if(plaque==="LUI" || plaque==="ELLE"){
    /* aileron + bandes */
    x.fillStyle = "#0e0e12"; x.fillRect(40,8,240,14); x.fillRect(70,20,10,22); x.fillRect(240,20,10,22);
    x.fillStyle = col; x.fillRect(40,6,240,5);
    x.fillStyle = "rgba(255,255,255,0.85)"; if(plaque==="LUI"){ x.fillRect(140,74,12,16); x.fillRect(168,74,12,16); } else { x.fillRect(150,74,20,16); }
  }
  GPS[k] = c; return c;
}
function gpRgb(col){ var m = /^#?([0-9a-f]{6})$/i.exec(String(col).trim()); if(!m){ var r = /rgb\((\d+),\s*(\d+),\s*(\d+)/.exec(col); return r ? [+r[1],+r[2],+r[3]] : [128,128,128]; } var n = parseInt(m[1],16); return [n>>16&255, n>>8&255, n&255]; }
function gpMix(a, b, k){ var x = gpRgb(a), y = gpRgb(b); return "rgb("+[0,1,2].map(function(i){ return Math.round(x[i]+(y[i]-x[i])*k); }).join(",")+")"; }
function gpLueur(col){
  var k = "g"+col; if(GPS[k]) return GPS[k];
  var c = gpC(128,128), x = c.getContext("2d"), g = x.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,col); g.addColorStop(0.3,col); g.addColorStop(1,"rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0,0,128,128);
  GPS[k] = c; return c;
}
/* Ciel et montagnes, à la taille d'une vue */
function gpFond(w, h){
  var ciel = gpC(w, h), x = ciel.getContext("2d"), g = x.createLinearGradient(0,0,0,h);
  g.addColorStop(0,"#050817"); g.addColorStop(0.55,"#121a3d"); g.addColorStop(1,"#2a2a5e");
  x.fillStyle = g; x.fillRect(0,0,w,h);
  /* aurore */
  for(var i=0;i<3;i++){ var ag = x.createLinearGradient(0,h*0.1,0,h*0.5); ag.addColorStop(0,"rgba(80,255,180,0)"); ag.addColorStop(0.5, i===1 ? "rgba(160,90,255,0.10)" : "rgba(80,255,180,0.09)"); ag.addColorStop(1,"rgba(80,255,180,0)");
    x.fillStyle = ag; x.beginPath(); x.moveTo(0,h*(0.18+i*0.06)); for(var k=0;k<=10;k++) x.lineTo(w*k/10, h*(0.15+i*0.06)+Math.sin(k*0.9+i*2)*h*0.07); x.lineTo(w,h*0.55); x.lineTo(0,h*0.55); x.closePath(); x.fill(); }
  for(i=0;i<Math.round(w*h/2500);i++){ x.fillStyle = "rgba(255,255,255,"+(0.25+Math.random()*0.7).toFixed(2)+")"; var s = Math.random()<0.08 ? 2 : 1; x.fillRect(Math.random()*w, Math.random()*h*0.7, s, s); }
  x.fillStyle = "#f6f1d8"; x.beginPath(); x.arc(w*0.78, h*0.2, h*0.07, 0, Math.PI*2); x.fill();
  x.fillStyle = "rgba(246,241,216,0.08)"; x.beginPath(); x.arc(w*0.78, h*0.2, h*0.16, 0, Math.PI*2); x.fill();
  /* montagnes (2 fois la largeur pour défiler en boucle) */
  var mont = gpC(w*2, h), m = mont.getContext("2d");
  function chaine(base, amp, col, neige, seed){
    m.fillStyle = col; m.beginPath(); m.moveTo(0,h);
    var pts = [];
    for(var px=0; px<=w*2; px+=w/14){ var t = px/(w*2)*Math.PI*2; pts.push([px, base - (Math.sin(t*3+seed)*0.5+Math.sin(t*7+seed*2)*0.3+Math.sin(t*13+seed)*0.2+1)*amp]); }
    pts.forEach(function(p){ m.lineTo(p[0],p[1]); }); m.lineTo(w*2,h); m.closePath(); m.fill();
    if(neige){ m.fillStyle = "rgba(235,242,255,0.75)"; pts.forEach(function(p, i){ if(i===0) return; var q = pts[i-1]; if(p[1]<base-amp*1.1){ m.beginPath(); m.moveTo(p[0],p[1]); m.lineTo(p[0]+w/50,p[1]+amp*0.22); m.lineTo(p[0]-w/50,p[1]+amp*0.22); m.closePath(); m.fill(); } }); }
  }
  chaine(h*0.82, h*0.22, "#1a2350", true, 1);
  chaine(h*0.9, h*0.14, "#111836", false, 4);
  /* rangée de sapins sombres */
  m.fillStyle = "#0a1026";
  for(var tx=0; tx<w*2; tx+=w/60){ var th = h*(0.05+Math.random()*0.06); m.beginPath(); m.moveTo(tx, h); m.lineTo(tx+w/120, h*0.94-th); m.lineTo(tx+w/60, h); m.closePath(); m.fill(); }
  return {ciel:ciel, mont:mont};
}

/* ---------- Le jeu ---------- */
function grandprix(){
  gpConstruire();
  touches = {}; DIRK = {b:0,v:0}; NITK = {b:0,v:0};
  function pilote(s, x){ return {s:s, z:2*GP.SEG, x:x, v:0, tour:0, nitro:40, nitroOn:false, aspire:0, choc:0, secousse:0, dir:0, fini:false, temps:0, tilt:0, fumee:0, flocons:null, poussiere:[], horsPiste:false}; }
  var trafic = [];
  for(var i=0;i<16;i++){ var z = (40+i*(GP_PISTE.length-80)/16+Math.random()*20)*GP.SEG;
    trafic.push({z:z, x:[-0.66,0,0.66][rnd(3)], v:GP.VMAX*(0.28+Math.random()*0.22), col:["#d8d8e0","#c41e3a","#2b2b33","#e0b100","#1f7a4a","#ff8a1f"][rnd(6)], plaque:["NOËL","2026","SAPIN","NEIGE","HOHO","LUTIN"][rnd(6)]}); }
  S.jeu = {id:"gp", phase:"decompte", p:{b:pilote("b",-0.45), v:pilote("v",0.45)}, trafic:trafic, t:0, debut:performance.now(), msg:"", gagnant:null, ordre:[]};
  montrer("gp");
  var cv = $("cvGp"), ctx = cv.getContext("2d"), g0 = gen, last = null, fonds = null, fW = 0, fH = 0, dernierFeu = -1;
  var C = {b:couleur("--bleu")||"#2fa8ff", v:couleur("--violet")||"#b84dff", fg:couleur("--fg")||"#fff"};
  gpMoteurs(true);
  function boucle(now){
    if(g0!==gen){ gpMoteurs(false); return; }
    var J = S.jeu, dt = last===null ? 0 : Math.min(0.05, (now-last)/1000); last = now;
    var r = Math.min(window.devicePixelRatio||1, 1.5), w = Math.max(320, Math.round(cv.clientWidth*r)), h = Math.max(200, Math.round(cv.clientHeight*r));
    if(cv.width!==w || cv.height!==h){ cv.width = w; cv.height = h; }
    var hv = Math.floor(h/2)-2;
    if(!fonds || fW!==w || fH!==hv){ fonds = gpFond(w, hv); fW = w; fH = hv; }
    var e = (now-J.debut)/1000;
    if(J.phase==="decompte"){
      var feu = Math.min(3, Math.floor(e));
      if(feu!==dernierFeu){ dernierFeu = feu; bip(feu<3 ? 520 : 1040, feu<3 ? 0.18 : 0.4, 0.07); }
      J.feu = feu;
      if(e>=3){ J.phase = "course"; J.depart = now; diffuser(); }
    }
    if(J.phase!=="decompte"){ J.t += dt; gpMaj(J, dt); }
    gpMajMoteurs(J);
    ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle = "#04050c"; ctx.fillRect(0,0,w,h);
    gpVue(ctx, J, "b", 0, 0, w, hv, fonds, C, now, r);
    gpVue(ctx, J, "v", 0, h-hv, w, hv, fonds, C, now, r);
    /* séparation et mini-carte */
    ctx.fillStyle = "#04050c"; ctx.fillRect(0, hv, w, h-2*hv);
    var gl = ctx.createLinearGradient(0,0,w,0); gl.addColorStop(0, C.b); gl.addColorStop(1, C.v); ctx.fillStyle = gl; ctx.globalAlpha = 0.8; ctx.fillRect(0, hv+1, w, Math.max(2, h-2*hv-2)); ctx.globalAlpha = 1;
    gpCarte(ctx, J, w, h, C, r);
    requestAnimationFrame(boucle);
  }
  requestAnimationFrame(boucle);
}
function gpSeg(z){ var n = Math.floor(z/GP.SEG)%GP_PISTE.length; if(n<0) n += GP_PISTE.length; return GP_PISTE[n]; }
function gpProgression(p){ return p.tour*GP_LONG + p.z; }
function gpMaj(J, dt){
  var arrivee = GP.DEPART*GP.SEG + GP.TOURS*GP_LONG;
  ["b","v"].forEach(function(s){
    var p = J.p[s], o = J.p[autre(s)];
    if(p.fini){ p.v *= Math.exp(-0.8*dt); p.dir = 0; }
    var seg = gpSeg(p.z), vp = p.v/GP.VMAX;
    var volant = (J.phase==="course" && !p.fini) ? Math.max(-1, Math.min(1, DIRK[s]+DIRM[s])) : 0;
    p.dir += (volant-p.dir)*Math.min(1, dt*10);
    /* nitro */
    var veut = J.phase==="course" && !p.fini && (NITK[s] || NITM[s]);
    if(veut && (p.nitroOn ? p.nitro>0 : p.nitro>6)){ p.nitroOn = true; p.nitro = Math.max(0, p.nitro-32*dt); } else { p.nitroOn = false; p.nitro = Math.min(100, p.nitro+5*dt); }
    /* aspiration : dans le sillage de l'autre, la nitro se remplit */
    var ecart = gpProgression(o)-gpProgression(p);
    p.aspire = (!p.fini && ecart>GP.SEG*1.5 && ecart<GP.SEG*14 && Math.abs(o.x-p.x)<0.4 && vp>0.6) ? Math.min(1, p.aspire+dt*3) : Math.max(0, p.aspire-dt*3);
    if(p.aspire>0.5) p.nitro = Math.min(100, p.nitro+26*dt);
    /* petit coup de pouce à celui qui est loin derrière, pour garder la course serrée */
    var rattrape = ecart>GP.SEG*30 ? 1.05 : 1;
    p.horsPiste = Math.abs(p.x)>1.02;
    var vmax = GP.VMAX*(p.nitroOn ? GP.NITRO_X : 1)*rattrape*(p.aspire>0.5 ? 1.04 : 1);
    if(p.horsPiste){ vmax = Math.min(vmax, GP.VMAX*0.32); }
    if(J.phase==="course" && !p.fini){
      if(p.v<vmax) p.v = Math.min(vmax, p.v + GP.VMAX/(p.nitroOn ? 2.6 : 4.2)*dt);
      else p.v = Math.max(vmax, p.v - GP.VMAX/(p.horsPiste ? 1.6 : 3)*dt);
    }
    /* direction + force centrifuge */
    var dx = dt*2.1*Math.min(1, vp*1.1+0.15);
    p.x += p.dir*dx;
    p.x -= dx*vp*seg.courbe*GP.CENTRIFUGE;
    p.x = Math.max(-3.2, Math.min(3.2, p.x));
    p.tilt += (p.dir*0.6 + seg.courbe*vp*0.04 - p.tilt)*Math.min(1, dt*8);
    /* plaques de boost */
    if(seg.boost && Math.abs(p.x-seg.boostX)<0.32 && !p.dansBoost){ p.dansBoost = true; p.v = Math.min(GP.VMAX*1.38, p.v+GP.VMAX*0.25); p.nitro = Math.min(100, p.nitro+20); p.secousse = 0.4; bip(660,0.12,0.05); plus_tard(function(){ bip(990,0.18,0.05); }, 60); }
    if(!seg.boost) p.dansBoost = false;
    /* décor : on tape un sapin, un lampadaire… */
    if(p.horsPiste){
      seg.deco.forEach(function(d){
        if(d.pasChoc) return;
        var centre = d.x + (d.x<0 ? -d.mw/2 : d.mw/2), demi = d.mw*(d.t==="chalet" ? 0.45 : 0.22);
        if(Math.abs(p.x-centre) < demi+GP.VOITURE_L/2 && p.choc<=0){
          p.v = Math.min(p.v, GP.VMAX*0.12); p.choc = 0.6; p.secousse = 1; boum();
          gpEclabousser(p, 30, "#eef4ff");
        }
      });
      if(vp>0.15 && Math.random()<dt*40) gpEclabousser(p, 2, "#eef4ff");
    }
    p.choc = Math.max(0, p.choc-dt); p.secousse = Math.max(0, p.secousse-dt*2.2);
    /* trafic */
    J.trafic.forEach(function(t){
      var dz = t.z - p.z; if(dz<-GP_LONG/2) dz += GP_LONG; if(dz>GP_LONG/2) dz -= GP_LONG;
      if(dz>0 && dz<GP.SEG*0.9 && p.v>t.v && Math.abs(p.x-t.x) < GP.VOITURE_L*0.95){
        p.v = t.v*0.85; p.z = t.z - GP.SEG*0.95; if(p.z<0) p.z += GP_LONG;
        p.x += (p.x>=t.x ? 1 : -1)*0.12; p.secousse = 0.8; p.choc = 0.3;
        bip(90,0.2,0.1); bip(180,0.1,0.06); gpEclabousser(p, 14, "#ffd27a");
      }
    });
    /* contact entre les deux joueurs */
    if(s==="b"){
      var d2 = gpProgression(o)-gpProgression(p);
      if(Math.abs(d2)<GP.SEG*0.8 && Math.abs(p.x-o.x)<GP.VOITURE_L*0.95){
        var g = p.x<o.x ? -1 : 1; p.x += g*0.09; o.x -= g*0.09;
        var arr = d2>0 ? p : o, avt = d2>0 ? o : p;
        if(arr.v>avt.v){ var m = (arr.v+avt.v)/2; arr.v = m*0.94; avt.v = Math.max(avt.v, m); }
        p.secousse = o.secousse = 0.6; if(!J.contactSon || J.t-J.contactSon>0.25){ J.contactSon = J.t; bip(110,0.15,0.08); }
      }
    }
    /* on avance */
    var avant = gpProgression(p);
    p.z += p.v*dt;
    if(p.z>=GP_LONG){ p.z -= GP_LONG; p.tour++; }
    var apres = gpProgression(p);
    /* passage de la ligne */
    var ligne = GP.DEPART*GP.SEG;
    for(var k=1;k<=GP.TOURS;k++){
      var lk = ligne + k*GP_LONG;
      if(avant<lk && apres>=lk && !p.fini){
        if(k===GP.TOURS){ p.fini = true; p.temps = J.t; J.ordre.push(s); if(J.ordre.length===1) gpArrivee(J, s); }
        else { p.annonce = k===GP.TOURS-1 ? "DERNIER TOUR !" : "TOUR "+(k+1)+" / "+GP.TOURS; p.annonceT = 2.2; bip(880,0.1,0.05); plus_tard(function(){ bip(1320,0.16,0.05); },110); }
      }
    }
    if(p.annonceT>0) p.annonceT -= dt;
    /* particules */
    p.poussiere = p.poussiere.filter(function(q){ q.vie -= dt; q.x += q.vx*dt; q.y += q.vy*dt; q.vy += 900*dt; return q.vie>0; });
  });
  J.trafic.forEach(function(t){ t.z += t.v*dt; if(t.z>=GP_LONG) t.z -= GP_LONG; });
  if(J.phase==="course" && J.t>GP.LIMITE && !J.gagnant){
    var lead = gpProgression(J.p.b)>=gpProgression(J.p.v) ? "b" : "v"; gpArrivee(J, lead, true);
  }
}
function gpEclabousser(p, n, col){ for(var i=0;i<n;i++) p.poussiere.push({x:(Math.random()-0.5)*0.5, y:0, vx:(Math.random()-0.5)*1.6, vy:-(200+Math.random()*500), vie:0.4+Math.random()*0.4, col:col}); }
function gpArrivee(J, s, temps){
  J.gagnant = s; J.phase = "fini";
  var o = J.p[autre(s)], p = J.p[s];
  var ecart = (gpProgression(p)-gpProgression(o))/Math.max(GP.VMAX*0.5, o.v||GP.VMAX*0.5);
  J.msg = S.noms[s]+" gagne !";
  bip(880,0.15,0.07); plus_tard(function(){ bip(1100,0.15,0.07); }, 150); plus_tard(function(){ bip(1320,0.4,0.07); }, 300);
  var detail = temps ? "Temps limite : "+S.noms[s]+" était devant" : S.noms[s]+" franchit la ligne avec "+ecart.toFixed(1).replace(".",",")+" s d'avance";
  plus_tard(function(){ finManche(autre(s), detail); }, 3600);
}

/* ---------- Sons : moteurs ---------- */
var GP_MOT = null;
function gpMoteurs(on){
  if(GP_MOT){ GP_MOT.forEach(function(m){ try{ m.g.gain.setTargetAtTime(0, audio.currentTime, 0.05); m.o.stop(audio.currentTime+0.3); m.o2.stop(audio.currentTime+0.3); }catch(e){} }); GP_MOT = null; }
  if(!on || !audio || audio.state!=="running") return;
  try{
    GP_MOT = ["b","v"].map(function(s){
      var o = audio.createOscillator(), o2 = audio.createOscillator(), f = audio.createBiquadFilter(), g = audio.createGain();
      o.type = "sawtooth"; o2.type = "square"; o.frequency.value = 50; o2.frequency.value = 25; f.type = "lowpass"; f.frequency.value = 500; g.gain.value = 0;
      o.connect(f); o2.connect(f); f.connect(g); g.connect(audio.destination); o.start(); o2.start();
      return {s:s, o:o, o2:o2, f:f, g:g};
    });
  }catch(e){ GP_MOT = null; }
}
function gpMajMoteurs(J){
  if(!GP_MOT){ if(audio && audio.state==="running" && J.phase!=="fini") gpMoteurs(true); return; }
  var t = audio.currentTime;
  GP_MOT.forEach(function(m){
    var p = J.p[m.s], vp = p.v/GP.VMAX, regime = (vp*3)%1;   /* « boîte de vitesses » : le régime remonte à chaque rapport */
    var f = 45 + vp*90 + regime*60 + (J.phase==="decompte" ? 20+Math.random()*25 : 0);
    m.o.frequency.setTargetAtTime(f, t, 0.05); m.o2.frequency.setTargetAtTime(f/2, t, 0.05);
    m.f.frequency.setTargetAtTime(p.nitroOn ? 1400 : 520, t, 0.08);
    m.g.gain.setTargetAtTime(J.phase==="fini" && p.v<GP.VMAX*0.1 ? 0 : 0.018+vp*0.014, t, 0.08);
  });
}

/* ---------- Rendu d'une vue ---------- */
function gpProjeter(pt, camX, camY, camZ, prof, w, h){
  var cx = (pt.x||0)-camX, cy = pt.y-camY, cz = pt.z-camZ;
  var sc = prof/cz, K = h*0.6;   /* même échelle en x et en y ; horizon à 40 % de la hauteur */
  return {x:Math.round(w/2 + sc*cx*K), y:Math.round(h*0.4 - sc*cy*K), w:Math.round(sc*GP.ROUTE*K), sc:sc, cz:cz};
}
function gpBrouillard(n){ return 1/Math.pow(Math.E, (n/GP.VUE)*(n/GP.VUE)*4.5); }
function gpVue(ctx, J, s, ox, oy, w, h, fonds, C, now, r){
  var p = J.p[s], vp = p.v/GP.VMAX, K = h*0.6;
  ctx.save(); ctx.beginPath(); ctx.rect(ox, oy, w, h); ctx.clip();
  var sh = p.secousse*p.secousse*h*0.012 + (vp>1.05 ? (vp-1)*h*0.01 : 0);
  ctx.translate(ox + (Math.random()-0.5)*sh, oy + (Math.random()-0.5)*sh);
  /* champ de vision qui s'élargit avec la vitesse et la nitro */
  p.fov = (p.fov||GP.FOV) + ((GP.FOV + vp*8 + (p.nitroOn ? 12 : 0)) - (p.fov||GP.FOV))*0.08;
  var prof = 1/Math.tan((p.fov/2)*Math.PI/180), pZ = GP.CAM_H*prof;
  var camZ = p.z - pZ; if(camZ<0) camZ += GP_LONG;
  var base = gpSeg(camZ), basePct = (camZ%GP.SEG)/GP.SEG, pSeg = gpSeg(p.z), pPct = (p.z%GP.SEG)/GP.SEG;
  var pY = pSeg.p1.y + (pSeg.p2.y-pSeg.p1.y)*pPct;
  /* fond : ciel fixe, montagnes qui défilent avec les virages */
  p.ciel = ((p.ciel||0) + pSeg.courbe*vp*0.0016) % 1; if(p.ciel<0) p.ciel += 1;
  ctx.drawImage(fonds.ciel, 0, 0);
  var mx = -p.ciel*w*2, my = Math.max(-h*0.08, Math.min(h*0.08, pY*0.003*h/540));
  ctx.drawImage(fonds.mont, mx, my-h*0.55); ctx.drawImage(fonds.mont, mx+w*2, my-h*0.55);
  /* route */
  var camX = p.x*GP.ROUTE, camY = pY+GP.CAM_H, maxy = h, x = 0, dx = -(base.courbe*basePct), proj = [];
  for(var n=0;n<GP.VUE;n++){
    var seg = GP_PISTE[(base.i+n)%GP_PISTE.length], boucle = seg.i<base.i ? GP_LONG : 0;
    var p1 = gpProjeter({x:0, y:seg.p1.y, z:seg.p1.z+boucle}, camX-x, camY, camZ, prof, w, h);
    var p2 = gpProjeter({x:0, y:seg.p2.y, z:seg.p2.z+boucle}, camX-x-dx, camY, camZ, prof, w, h);
    x += dx; dx += seg.courbe;
    proj[n] = {seg:seg, p1:p1, p2:p2, clip:maxy, br:gpBrouillard(n)};
    if(p1.cz<=prof || p2.y>=p1.y || p2.y>=maxy) continue;
    gpSegment(ctx, w, seg, p1, p2, proj[n].br, n);
    maxy = p1.y;
  }
  /* décor et voitures, du plus loin au plus près */
  for(n=GP.VUE-1;n>0;n--){
    var pr = proj[n]; if(!pr || pr.p1.cz<=prof) continue;
    var sg = pr.seg;
    for(var d=0;d<sg.deco.length;d++){
      var de = sg.deco[d], img = gpSprite(de.t), dw = de.mw*pr.p1.sc*GP.ROUTE*K, dh = dw*img.height/img.width;
      var dxp = pr.p1.x + pr.p1.sc*de.x*GP.ROUTE*K + (de.x<0 && !de.gauche ? -dw : 0);
      gpDessinerClip(ctx, img, dxp, pr.p1.y-dh, dw, dh, pr.clip, pr.br);
      if(de.t==="lampe" && pr.br>0.05){ ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.5*pr.br; var lg = dw*1.3; ctx.drawImage(gpLueur("#ffcf70"), dxp+dw*0.82-lg/2, pr.p1.y-dh*0.82-lg/2, lg, lg); ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1; }
      if(de.t==="sapinL" && pr.br>0.05){ ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = (0.25+0.15*Math.sin(now*0.004+sg.i))*pr.br; ctx.drawImage(gpLueur("#ffb347"), dxp-dw*0.2, pr.p1.y-dh*1.05, dw*1.4, dh*1.1); ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1; }
    }
    /* voitures sur ce segment : trafic + l'autre joueur */
    var voit = [];
    J.trafic.forEach(function(t){ if(gpSeg(t.z)===sg) voit.push({x:t.x, z:t.z, img:gpVoiture(t.col, t.plaque), feux:false}); });
    var o = J.p[autre(s)]; if(gpSeg(o.z)===sg && n>2) voit.push({x:o.x, z:o.z, img:gpVoiture(C[o.s], o.s==="b" ? "LUI" : "ELLE"), joueur:o, tilt:o.tilt});
    voit.forEach(function(vv){
      var pct = (vv.z%GP.SEG)/GP.SEG, sc = pr.p1.sc+(pr.p2.sc-pr.p1.sc)*pct, yy = pr.p1.y+(pr.p2.y-pr.p1.y)*pct, xx = pr.p1.x+(pr.p2.x-pr.p1.x)*pct;
      var vw = GP.VOITURE_L*sc*GP.ROUTE*K, vh = vw*vv.img.height/vv.img.width, vx = xx + sc*vv.x*GP.ROUTE*K - vw/2;
      ctx.fillStyle = "rgba(0,0,0,"+(0.45*pr.br).toFixed(2)+")"; if(yy<pr.clip){ ctx.beginPath(); ctx.ellipse(vx+vw/2, yy-vh*0.03, vw*0.55, vh*0.12, 0, 0, Math.PI*2); ctx.fill(); }
      gpDessinerClip(ctx, vv.img, vx, yy-vh, vw, vh, pr.clip, pr.br);
      if(pr.br>0.05 && yy-vh*0.4<pr.clip){ ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.5*pr.br; var fg = vw*0.32; ctx.drawImage(gpLueur("#ff2b3a"), vx+vw*0.2-fg/2, yy-vh*0.42-fg/2, fg, fg); ctx.drawImage(gpLueur("#ff2b3a"), vx+vw*0.8-fg/2, yy-vh*0.42-fg/2, fg, fg);
        if(vv.joueur && vv.joueur.nitroOn){ ctx.globalAlpha = 0.8*pr.br; var nf = vw*0.4; ctx.drawImage(gpLueur("#5ad8ff"), vx+vw*0.29-nf/2, yy-vh*0.05-nf/2, nf, nf); ctx.drawImage(gpLueur("#5ad8ff"), vx+vw*0.71-nf/2, yy-vh*0.05-nf/2, nf, nf); }
        ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1; }
    });
  }
  /* la voiture du joueur */
  var pv = null; for(n=0;n<proj.length;n++){ if(proj[n] && proj[n].seg===pSeg){ pv = proj[n]; break; } }
  var scP = prof/pZ, vw0 = GP.VOITURE_L*scP*GP.ROUTE*K*1.0, img0 = gpVoiture(C[s], s==="b" ? "LUI" : "ELLE"), vh0 = vw0*img0.height/img0.width;
  var camYp = pv ? (pv.p1.y + (pv.p2.y-pv.p1.y)*pPct) : h*0.95;
  var rebond = (vp>0.05 ? (Math.random()-0.5)*h*0.004*vp : 0) + (p.horsPiste ? (Math.random()-0.5)*h*0.012*vp : 0);
  var px0 = w/2, py0 = Math.min(h*0.985, camYp) + rebond;
  /* phares sur la route */
  ctx.globalCompositeOperation = "lighter";
  var lgr = ctx.createLinearGradient(0, py0-vh0, 0, py0-vh0*3.2); lgr.addColorStop(0,"rgba(255,244,210,0.16)"); lgr.addColorStop(1,"rgba(255,244,210,0)");
  ctx.fillStyle = lgr; ctx.beginPath(); ctx.moveTo(px0-vw0*0.4, py0-vh0*0.6); ctx.lineTo(px0-vw0*1.4, py0-vh0*3.2); ctx.lineTo(px0+vw0*1.4, py0-vh0*3.2); ctx.lineTo(px0+vw0*0.4, py0-vh0*0.6); ctx.closePath(); ctx.fill();
  ctx.globalCompositeOperation = "source-over";
  /* ombre */
  ctx.fillStyle = "rgba(0,0,0,0.55)"; ctx.beginPath(); ctx.ellipse(px0, py0-vh0*0.03, vw0*0.56, vh0*0.12, 0, 0, Math.PI*2); ctx.fill();
  /* neige projetée */
  p.poussiere.forEach(function(q){ ctx.globalAlpha = Math.min(1, q.vie*2); ctx.fillStyle = q.col; var qs = vw0*0.03, t = 0.8-q.vie; ctx.fillRect(px0+(q.x+q.vx*t)*vw0, py0-vh0*0.05+(q.vy*t+450*t*t)*vh0/400, qs, qs); });
  ctx.globalAlpha = 1;
  ctx.save(); ctx.translate(px0, py0);
  ctx.transform(1, 0, -p.tilt*0.18, 1, 0, 0); ctx.rotate(p.tilt*0.04);
  ctx.drawImage(img0, -vw0/2, -vh0, vw0, vh0);
  /* feux arrière (plus forts quand on ralentit), flammes de nitro */
  ctx.globalCompositeOperation = "lighter";
  var frein = p.horsPiste || p.choc>0 ? 0.9 : 0.35, fg0 = vw0*0.36;
  ctx.globalAlpha = frein; ctx.drawImage(gpLueur("#ff2b3a"), -vw0*0.3-fg0/2, -vh0*0.42-fg0/2, fg0, fg0); ctx.drawImage(gpLueur("#ff2b3a"), vw0*0.3-fg0/2, -vh0*0.42-fg0/2, fg0, fg0);
  if(p.nitroOn){
    for(var f=0;f<2;f++){ var fx = f ? vw0*0.21 : -vw0*0.21, fl = vw0*(0.22+Math.random()*0.18);
      ctx.globalAlpha = 0.95; ctx.drawImage(gpLueur("#7fe6ff"), fx-fl/2, -vh0*0.12-fl*0.2, fl, fl); ctx.globalAlpha = 0.7; ctx.drawImage(gpLueur("#2f6bff"), fx-fl, -vh0*0.12, fl*2, fl*1.6); }
  }
  ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
  ctx.restore();
  /* flocons qui arrivent vers la caméra */
  gpFlocons(ctx, p, w, h, vp, now);
  /* lignes de vitesse */
  if(vp>0.95){
    ctx.strokeStyle = "rgba(255,255,255,"+Math.min(0.35, (vp-0.95)*1.2).toFixed(2)+")"; ctx.lineWidth = Math.max(1, h/300);
    for(var l=0;l<14;l++){ var a = Math.random()*Math.PI*2, r1 = h*(0.45+Math.random()*0.3), r2 = r1+h*(0.15+Math.random()*0.25); ctx.beginPath(); ctx.moveTo(w/2+Math.cos(a)*r1*1.6, h*0.4+Math.sin(a)*r1); ctx.lineTo(w/2+Math.cos(a)*r2*1.6, h*0.4+Math.sin(a)*r2); ctx.stroke(); }
  }
  if(p.nitroOn){ var vg = ctx.createRadialGradient(w/2,h/2,h*0.35,w/2,h/2,h*0.95); vg.addColorStop(0,"rgba(47,107,255,0)"); vg.addColorStop(1,"rgba(47,107,255,0.28)"); ctx.fillStyle = vg; ctx.fillRect(0,0,w,h); }
  gpInterface(ctx, J, s, w, h, C, now, r);
  ctx.restore();
}
function gpDessinerClip(ctx, img, x, y, w, h, clip, br){
  if(w<1 || y>=clip) return;
  var ch = Math.max(0, y+h-clip), sh = img.height*(1-ch/h);
  if(sh<=0) return;
  ctx.globalAlpha = Math.max(0, Math.min(1, br*1.5));
  ctx.drawImage(img, 0, 0, img.width, sh, x, y, w, h-ch);
  ctx.globalAlpha = 1;
}
function gpSegment(ctx, w, seg, p1, p2, br, n){
  var neige = seg.sombre ? "#c9d4e8" : "#dbe4f4", bande = seg.sombre ? "#c41e3a" : "#eef1f6", route = seg.sombre ? "#2e323e" : "#343947";
  var brouil = "#18204a";
  /* neige sur toute la largeur */
  ctx.fillStyle = gpBrouiller(neige, brouil, br); ctx.fillRect(0, p2.y, w, p1.y-p2.y);
  var r1 = p1.w/5.5, r2 = p2.w/5.5;
  gpPoly(ctx, p1.x-p1.w-r1, p1.y, p1.x-p1.w, p1.y, p2.x-p2.w, p2.y, p2.x-p2.w-r2, p2.y, gpBrouiller(bande, brouil, br));
  gpPoly(ctx, p1.x+p1.w+r1, p1.y, p1.x+p1.w, p1.y, p2.x+p2.w, p2.y, p2.x+p2.w+r2, p2.y, gpBrouiller(bande, brouil, br));
  if(seg.damier){
    var cases = 12;
    for(var c=0;c<cases;c++){ var a1 = p1.x-p1.w+2*p1.w*c/cases, b1 = p1.x-p1.w+2*p1.w*(c+1)/cases, a2 = p2.x-p2.w+2*p2.w*c/cases, b2 = p2.x-p2.w+2*p2.w*(c+1)/cases;
      gpPoly(ctx, a1, p1.y, b1, p1.y, b2, p2.y, a2, p2.y, gpBrouiller(((c+seg.i)%2) ? "#f3f3f6" : "#15151a", brouil, br)); }
    return;
  }
  gpPoly(ctx, p1.x-p1.w, p1.y, p1.x+p1.w, p1.y, p2.x+p2.w, p2.y, p2.x-p2.w, p2.y, gpBrouiller(route, brouil, br));
  if(!seg.sombre){
    var l1 = p1.w/40, l2 = p2.w/40;
    [-1/3, 1/3].forEach(function(k){ var cc1 = p1.x + p1.w*k, cc2 = p2.x + p2.w*k;
      gpPoly(ctx, cc1-l1, p1.y, cc1+l1, p1.y, cc2+l2, p2.y, cc2-l2, p2.y, gpBrouiller("#d8dce6", brouil, br)); });
  }
  if(seg.boost){
    var bx1 = p1.x + p1.w*seg.boostX, bx2 = p2.x + p2.w*seg.boostX, bw1 = p1.w*0.3, bw2 = p2.w*0.3;
    gpPoly(ctx, bx1-bw1, p1.y, bx1+bw1, p1.y, bx2+bw2, p2.y, bx2-bw2, p2.y, gpBrouiller(seg.i%2 ? "#5ad8ff" : "#2f6bff", brouil, br));
  }
}
function gpPoly(ctx, x1,y1,x2,y2,x3,y3,x4,y4,col){ ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.lineTo(x3,y3); ctx.lineTo(x4,y4); ctx.closePath(); ctx.fill(); }
var GP_BR = {};
function gpBrouiller(col, brouil, k){
  var q = Math.round(k*20)/20, key = col+q; if(GP_BR[key]) return GP_BR[key];
  return (GP_BR[key] = gpMix(brouil, col, q));
}
function gpFlocons(ctx, p, w, h, vp, now){
  if(!p.flocons){ p.flocons = []; for(var i=0;i<90;i++) p.flocons.push({x:(Math.random()-0.5)*2, y:(Math.random()-0.5)*1.4, z:Math.random()}); }
  ctx.fillStyle = "#ffffff";
  p.flocons.forEach(function(f){
    f.z -= (0.25+vp*1.6)/60; f.y += 0.0015; f.x += Math.sin(now*0.001+f.y*10)*0.0008 - p.dir*0.004*vp;
    if(f.z<=0.02){ f.z = 1; f.x = (Math.random()-0.5)*2; f.y = (Math.random()-0.5)*1.4; }
    var sx = w/2 + f.x/f.z*w*0.25, sy = h*0.4 + f.y/f.z*h*0.4, sz = Math.max(0.8, (1-f.z)*h/120);
    if(sx<0 || sx>w || sy<0 || sy>h) { f.z = 1; return; }
    ctx.globalAlpha = Math.min(0.85, (1-f.z)*1.2);
    if(vp>0.7){ ctx.strokeStyle = "#ffffff"; ctx.lineWidth = sz; var dx = (sx-w/2)*0.08*vp, dy = (sy-h*0.4)*0.08*vp; ctx.beginPath(); ctx.moveTo(sx,sy); ctx.lineTo(sx-dx,sy-dy); ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(sx, sy, sz, 0, Math.PI*2); ctx.fill(); }
  });
  ctx.globalAlpha = 1;
}
function gpRang(J, s){
  var a = J.p[s], b = J.p[autre(s)];
  if(a.fini && b.fini) return J.ordre.indexOf(s)+1;
  if(a.fini) return 1; if(b.fini) return 2;
  return gpProgression(a)>=gpProgression(b) ? 1 : 2;
}
function gpInterface(ctx, J, s, w, h, C, now, r){
  var p = J.p[s], col = C[s], fs = Math.max(12, Math.round(h/22)), m = Math.round(w*0.02), haut = s==="b" ? Math.round(64*r) : Math.round(14*r), bas = s==="v" ? Math.round(64*r) : Math.round(10*r);
  ctx.textBaseline = "alphabetic";
  /* position */
  var rang = gpRang(J, s);
  ctx.font = "900 "+Math.round(fs*2.4)+"px Sora, system-ui, sans-serif"; ctx.textAlign = "left";
  ctx.lineWidth = Math.max(3, fs/5); ctx.strokeStyle = "rgba(0,0,0,0.7)";
  var rt = rang===1 ? "1er" : "2e"; ctx.strokeText(rt, m, haut+fs*2.2); ctx.fillStyle = rang===1 ? "#ffd24a" : "#ffffff"; ctx.fillText(rt, m, haut+fs*2.2);
  ctx.font = "800 "+fs+"px Sora, system-ui, sans-serif"; ctx.fillStyle = col; ctx.strokeText(S.noms[s]||"", m, haut+fs*3.4); ctx.fillText(S.noms[s]||"", m, haut+fs*3.4);
  /* tour */
  var tour = Math.max(1, Math.min(GP.TOURS, Math.floor((gpProgression(p)-GP.DEPART*GP.SEG)/GP_LONG)+1));
  ctx.textAlign = "right"; ctx.font = "800 "+Math.round(fs*1.15)+"px Sora, system-ui, sans-serif"; ctx.fillStyle = "#ffffff";
  var tt = p.fini ? "ARRIVÉE" : "TOUR "+tour+" / "+GP.TOURS; ctx.strokeText(tt, w-m, haut+fs*1.6); ctx.fillText(tt, w-m, haut+fs*1.6);
  ctx.font = "600 "+Math.round(fs*0.85)+"px Sora, system-ui, sans-serif"; ctx.fillStyle = "rgba(255,255,255,0.75)";
  var tps = gpTemps(p.fini ? p.temps : J.t); ctx.strokeText(tps, w-m, haut+fs*2.7); ctx.fillText(tps, w-m, haut+fs*2.7);
  /* écart avec l'autre */
  var o = J.p[autre(s)], ec = (gpProgression(p)-gpProgression(o))/Math.max(GP.VMAX*0.4, (p.v+o.v)/2);
  if(J.phase!=="decompte" && !p.fini){ ctx.fillStyle = ec>=0 ? "#7dff9a" : "#ff8a8a"; var et = (ec>=0 ? "+" : "−")+Math.min(99.9, Math.abs(ec)).toFixed(1).replace(".",",")+" s"; ctx.strokeText(et, w-m, haut+fs*3.7); ctx.fillText(et, w-m, haut+fs*3.7); }
  /* compteur de vitesse */
  var kmh = Math.round(p.v/GP.VMAX*248), R = fs*2.3, cx = w-m-R-fs*0.4, cy = h-bas-R*0.75;
  ctx.lineWidth = fs*0.35; ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI*0.8, Math.PI*2.2); ctx.stroke();
  var frac = Math.min(1, p.v/(GP.VMAX*1.38)); ctx.strokeStyle = p.nitroOn ? "#7fe6ff" : col; ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI*0.8, Math.PI*(0.8+1.4*frac)); ctx.stroke();
  ctx.textAlign = "center"; ctx.font = "900 "+Math.round(fs*1.6)+"px Sora, system-ui, sans-serif"; ctx.fillStyle = "#ffffff"; ctx.lineWidth = Math.max(3, fs/5); ctx.strokeStyle = "rgba(0,0,0,0.6)";
  ctx.strokeText(String(kmh), cx, cy); ctx.fillText(String(kmh), cx, cy);
  ctx.font = "600 "+Math.round(fs*0.6)+"px Sora, system-ui, sans-serif"; ctx.fillStyle = "rgba(255,255,255,0.7)"; ctx.fillText("km/h", cx, cy+fs*0.75);
  /* jauge de nitro */
  var nx = m, ny = h-bas-fs*0.9, nw = Math.min(w*0.28, fs*14), nh = Math.max(6, fs*0.45);
  ctx.fillStyle = "rgba(4,5,12,0.7)"; ctx.fillRect(nx-fs*0.4, ny-fs*1.3, nw+fs*0.8, nh+fs*1.7);
  ctx.fillStyle = "rgba(90,216,255,0.18)"; ctx.fillRect(nx, ny, nw, nh);
  ctx.fillStyle = p.nitroOn ? "#bff4ff" : "#5ad8ff"; ctx.fillRect(nx, ny, nw*p.nitro/100, nh);
  ctx.textAlign = "left"; ctx.font = "700 "+Math.round(fs*0.7)+"px Sora, system-ui, sans-serif"; ctx.fillStyle = "#9fe9ff"; ctx.fillText(p.aspire>0.5 ? "NITRO  ·  ASPIRATION !" : "NITRO", nx, ny-fs*0.35);
  /* feux de départ */
  if(J.phase==="decompte"){
    var bw = fs*1.6, gx = w/2-bw*2, gy = h*0.22;
    ctx.fillStyle = "rgba(10,10,14,0.85)"; ctx.fillRect(gx-bw*0.4, gy-bw*0.4, bw*4.8, bw*1.8);
    for(var i=0;i<4;i++){ var allume = i<3 ? J.feu>i && J.feu<3 : J.feu>=3; var cl = i<3 ? "#ff2b3a" : "#3bff7a";
      ctx.fillStyle = allume ? cl : "#2a2a30"; ctx.beginPath(); ctx.arc(gx+bw*0.5+i*bw*1.2, gy+bw*0.5, bw*0.42, 0, Math.PI*2); ctx.fill();
      if(allume){ ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.7; ctx.drawImage(gpLueur(cl), gx+bw*0.5+i*bw*1.2-bw, gy+bw*0.5-bw, bw*2, bw*2); ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1; } }
  } else if(J.t<1.2){
    gpTexteCentre(ctx, "GO !", w, h, fs*4.5*(1+Math.max(0, 0.3-J.t)), "#3bff7a");
  }
  if(p.annonceT>0) gpTexteCentre(ctx, p.annonce, w, h, fs*2.6, "#ffd24a", Math.min(1, p.annonceT*2));
  if(J.phase==="fini"){
    var gagne = J.gagnant===s;
    gpTexteCentre(ctx, gagne ? "VICTOIRE !" : (S.noms[J.gagnant]||"")+" gagne", w, h, fs*(gagne ? 4 : 2.8), gagne ? "#ffd24a" : "#ffffff");
  }
  /* rival hors de vue derrière */
  var der = gpProgression(p)-gpProgression(o);
  if(der>0 && der<GP.SEG*25 && J.phase==="course"){ ctx.textAlign = "center"; ctx.font = "800 "+Math.round(fs*0.8)+"px Sora, system-ui, sans-serif"; ctx.fillStyle = C[autre(s)]; ctx.globalAlpha = 0.6+0.4*Math.sin(now*0.01);
    var lt = "▼ "+(S.noms[autre(s)]||"")+" juste derrière"; ctx.strokeText(lt, w/2, haut+fs*1.2); ctx.fillText(lt, w/2, haut+fs*1.2); ctx.globalAlpha = 1; }
}
function gpTexteCentre(ctx, txt, w, h, taille, col, alpha){
  ctx.globalAlpha = alpha==null ? 1 : alpha;
  ctx.font = "900 "+Math.round(taille)+"px Sora, system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.lineWidth = Math.max(4, taille/10); ctx.strokeStyle = "rgba(0,0,0,0.8)"; ctx.strokeText(txt, w/2, h*0.42); ctx.fillStyle = col; ctx.fillText(txt, w/2, h*0.42);
  ctx.globalAlpha = 1; ctx.textBaseline = "alphabetic";
}
function gpTemps(t){ var mn = Math.floor(t/60), sc = t-mn*60; return mn+":"+(sc<10 ? "0" : "")+sc.toFixed(1).replace(".",","); }
function gpCarte(ctx, J, w, h, C, r){
  /* bande de progression sur la séparation : la course entière, avec les tours et les deux voitures */
  var hv = Math.floor(h/2)-2, y = hv+(h-2*hv)/2, x0 = w*0.56, x1 = w*0.85, bh = Math.max(14, Math.round(h*0.022));
  ctx.fillStyle = "rgba(4,5,12,0.92)"; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x0-bh*1.4, y-bh, x1-x0+bh*2.8, bh*2, bh) : ctx.rect(x0-bh*1.4, y-bh, x1-x0+bh*2.8, bh*2); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.25)"; ctx.lineWidth = Math.max(2, bh*0.18); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
  for(var k=1;k<GP.TOURS;k++){ var xt = x0+(x1-x0)*k/GP.TOURS; ctx.fillStyle = "rgba(255,255,255,0.45)"; ctx.fillRect(xt-1*r, y-bh*0.5, 2*r, bh); }
  /* damier d'arrivée */
  for(var q=0;q<4;q++) for(var z=0;z<2;z++){ ctx.fillStyle = (q+z)%2 ? "#ffffff" : "#15151a"; ctx.fillRect(x1+z*bh*0.4, y-bh*0.8+q*bh*0.4, bh*0.4, bh*0.4); }
  var tot = GP.TOURS*GP_LONG;
  ["v","b"].forEach(function(s){ var pr = Math.max(0, Math.min(1, (gpProgression(J.p[s])-GP.DEPART*GP.SEG)/tot)), px = x0+(x1-x0)*pr;
    ctx.fillStyle = C[s]; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2*r; ctx.beginPath(); ctx.arc(px, y, bh*0.55, 0, Math.PI*2); ctx.fill(); ctx.stroke(); });
}
