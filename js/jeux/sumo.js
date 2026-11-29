/* Le Jeu de Noël · Mini-jeu : Sumo sur la glace
   Deux sumos sur un lac gelé, vue de dessus. On glisse, on charge un coup d'épaule, on pousse l'autre à l'eau.
   La glace se fissure puis casse depuis le bord : l'arène rétrécit. 3 manches gagnantes.
   Clavier TV : Lui ZQSD + E (tenir pour charger) · Elle flèches + Entrée ou M */
"use strict";
var SU = {
  W:1600, H:880, CX:800, CY:440, RAYON:404, HEX:50,
  R:46, ACC:1450, FROT:0.85, VMAX:410,
  DASH_MIN:450, DASH_MAX:980, CHARGE_T:0.85, COOLDOWN:0.45,
  POUSSEE:240, POUSSEE_MAX:590, VICTOIRES:3
};
var SUK = {b:0, v:0};
var SU_TOUCHES = {z:["b","h"], w:["b","h"], s:["b","b"], q:["b","g"], a:["b","g"], d:["b","d"],
  arrowup:["v","h"], arrowdown:["v","b"], arrowleft:["v","g"], arrowright:["v","d"]};
var SU_CHARGE = {e:"b", " ":"b", enter:"v", m:"v"};

/* ---------- Grille hexagonale ---------- */
function suHexCentre(q, r){ return {x:SU.CX + SU.HEX*Math.sqrt(3)*(q + r/2), y:SU.CY + SU.HEX*1.5*r}; }
function suHexDe(x, y){
  var px = x-SU.CX, py = y-SU.CY;
  var q = (Math.sqrt(3)/3*px - py/3)/SU.HEX, r = (2/3*py)/SU.HEX, s = -q-r;
  var rq = Math.round(q), rr = Math.round(r), rs = Math.round(s);
  var dq = Math.abs(rq-q), dr = Math.abs(rr-r), ds = Math.abs(rs-s);
  if(dq>dr && dq>ds) rq = -rr-rs; else if(dr>ds) rr = -rq-rs;
  return rq+","+rr;
}
function suHexChemin(ctx, cx, cy, k){
  var s = SU.HEX*(k||1);
  ctx.beginPath();
  for(var i=0;i<6;i++){ var a = Math.PI/180*(60*i-30); ctx.lineTo(cx+s*Math.cos(a), cy+s*Math.sin(a)); }
  ctx.closePath();
}
function suGrille(){
  var t = {}, n = Math.ceil(SU.RAYON/SU.HEX)+2;
  for(var q=-n;q<=n;q++) for(var r=-n;r<=n;r++){
    var c = suHexCentre(q, r), d = Math.hypot(c.x-SU.CX, c.y-SU.CY);
    if(d<=SU.RAYON) t[q+","+r] = {q:q, r:r, x:c.x, y:c.y, d:d, etat:"ok", t:0, fissures:null};
  }
  return t;
}

/* ---------- Textures ---------- */
var SUS = {};
function suC(w,h){ var c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
function suTextureGlace(){
  if(SUS.glace) return SUS.glace;
  var c = suC(512,512), x = c.getContext("2d");
  x.fillStyle = "#cfe9f8"; x.fillRect(0,0,512,512);
  for(var i=0;i<60;i++){ var px = Math.random()*512, py = Math.random()*512, rr = 20+Math.random()*70, col = Math.random()<0.5 ? "rgba(255,255,255,0.35)" : "rgba(120,180,220,0.18)";
    for(var ox=-512; ox<=512; ox+=512) for(var oy=-512; oy<=512; oy+=512){ var rg = x.createRadialGradient(px+ox,py+oy,0,px+ox,py+oy,rr); rg.addColorStop(0, col); rg.addColorStop(1,"rgba(255,255,255,0)"); x.fillStyle = rg; x.fillRect(px+ox-rr,py+oy-rr,rr*2,rr*2); } }
  x.strokeStyle = "rgba(255,255,255,0.55)"; x.lineWidth = 1;
  for(i=0;i<70;i++){ var sx = Math.random()*512, sy = Math.random()*512, a = Math.random()*Math.PI, l = 10+Math.random()*60; x.beginPath(); x.moveTo(sx,sy); x.lineTo(sx+Math.cos(a)*l, sy+Math.sin(a)*l); x.stroke(); }
  x.strokeStyle = "rgba(90,150,200,0.18)";
  for(i=0;i<30;i++){ var bx = Math.random()*512, by = Math.random()*512; x.beginPath(); x.moveTo(bx,by); for(var k=0;k<5;k++){ bx += (Math.random()-0.5)*50; by += (Math.random()-0.5)*50; x.lineTo(bx,by); } x.stroke(); }
  SUS.glace = c; return c;
}
function suLueur(col){
  var k = "g"+col; if(SUS[k]) return SUS[k];
  var c = suC(128,128), x = c.getContext("2d"), g = x.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,col); g.addColorStop(0.3,col); g.addColorStop(1,"rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0,0,128,128);
  SUS[k] = c; return c;
}
/* La glace intacte, redessinée seulement quand un morceau casse */
function suDessinerGlace(J, Q){
  var c = J.glaceCv; if(!c || c.width!==Math.round(SU.W*Q)){ c = J.glaceCv = suC(Math.round(SU.W*Q), Math.round(SU.H*Q)); }
  var x = c.getContext("2d"); x.setTransform(1,0,0,1,0,0); x.clearRect(0,0,c.width,c.height); x.setTransform(Q,0,0,Q,0,0);
  var tiles = Object.keys(J.tuiles).map(function(k){ return J.tuiles[k]; }).filter(function(t){ return t.etat!=="casse"; });
  /* épaisseur de la banquise (dessous) */
  x.fillStyle = "rgba(10,40,70,0.55)";
  tiles.forEach(function(t){ suHexChemin(x, t.x+4, t.y+20, 1.0); x.fill(); });
  x.fillStyle = "#2a6f99";
  tiles.forEach(function(t){ suHexChemin(x, t.x, t.y+12, 1.01); x.fill(); });
  /* surface */
  var pat = x.createPattern(suTextureGlace(), "repeat");
  x.fillStyle = pat;
  tiles.forEach(function(t){ suHexChemin(x, t.x, t.y, 1.015); x.fill(); });
  /* joints entre les plaques, très légers */
  x.strokeStyle = "rgba(255,255,255,0.35)"; x.lineWidth = 1.2;
  tiles.forEach(function(t){ suHexChemin(x, t.x, t.y, 0.985); x.stroke(); });
  /* cercle du dohyō peint sur la glace */
  x.strokeStyle = "rgba(196,30,58,0.45)"; x.lineWidth = 6; x.beginPath(); x.arc(SU.CX, SU.CY, 120, 0, Math.PI*2); x.stroke();
  x.strokeStyle = "rgba(196,30,58,0.35)"; x.lineWidth = 4;
  x.beginPath(); x.moveTo(SU.CX-60, SU.CY-14); x.lineTo(SU.CX-60, SU.CY+14); x.moveTo(SU.CX+60, SU.CY-14); x.lineTo(SU.CX+60, SU.CY+14); x.stroke();
  /* éclat de lune */
  var lg = x.createRadialGradient(SU.CX+140, SU.CY-150, 10, SU.CX+140, SU.CY-150, 380); lg.addColorStop(0,"rgba(255,255,255,0.28)"); lg.addColorStop(1,"rgba(255,255,255,0)");
  x.globalCompositeOperation = "source-atop"; x.fillStyle = lg; x.fillRect(0,0,SU.W,SU.H); x.globalCompositeOperation = "source-over";
  J.glaceSale = false;
}
function suFond(w, h){
  var c = suC(w, h), x = c.getContext("2d"), g = x.createRadialGradient(w*0.5,h*0.5,h*0.1,w*0.5,h*0.5,w*0.75);
  g.addColorStop(0,"#0d3a5c"); g.addColorStop(0.6,"#082640"); g.addColorStop(1,"#030d1c"); x.fillStyle = g; x.fillRect(0,0,w,h);
  return c;
}

/* ---------- Le jeu ---------- */
function sumo(){
  touches = {}; JOYK = {b:{}, v:{}}; SUK = {b:0, v:0};
  S.jeu = {id:"sumo", score:{b:0, v:0}, manche:0, parts:[], textes:[], ronds:[], floes:[], gel:0, ralenti:0, secousse:0, zoom:{k:1, x:SU.CX, y:SU.CY}, temps:0};
  suNouvelleManche(S.jeu);
  montrer("sumo");
  var cv = $("cvSumo"), ctx = cv.getContext("2d"), g0 = gen, last = null, fond = null, fW = 0, fH = 0;
  var C = {b:couleur("--bleu")||"#2fa8ff", v:couleur("--violet")||"#b84dff", fg:couleur("--fg")||"#fff"};
  function boucle(now){
    if(g0!==gen) return;
    var J = S.jeu, dtr = last===null ? 0 : Math.min(0.05, (now-last)/1000); last = now;
    var r = Math.min(window.devicePixelRatio||1, 1.75), w = Math.max(320, Math.round(cv.clientWidth*r)), h = Math.max(200, Math.round(cv.clientHeight*r));
    if(cv.width!==w || cv.height!==h){ cv.width = w; cv.height = h; }
    if(!fond || fW!==w || fH!==h){ fond = suFond(w, h); fW = w; fH = h; }
    var Q = Math.min(2, Math.max(0.6, Math.min(w/SU.W, h/SU.H)*1.1));
    if(!J.glaceCv || J.glaceSale || Math.abs((J.glaceQ||0)-Q)>0.15){ J.glaceQ = Q; suDessinerGlace(J, Q); if(!J.traces || J.traces.width!==J.glaceCv.width){ J.traces = suC(J.glaceCv.width, J.glaceCv.height); } }
    var ech = J.ralenti>0 ? 0.25 : 1; J.ralenti = Math.max(0, J.ralenti-dtr);
    var dt = dtr*ech;
    if(J.gel>0) J.gel -= dtr;
    else { var n = Math.max(1, Math.ceil(dt/(1/120))); for(var i=0;i<n;i++) suPhysique(J, dt/n); }
    suEffets(J, dt, dtr);
    J.temps += dtr;
    suDessiner(ctx, w, h, fond, J, C, now, r);
    requestAnimationFrame(boucle);
  }
  requestAnimationFrame(boucle);
}
function suNouvelleManche(J){
  J.manche++;
  J.tuiles = suGrille(); J.glaceSale = true; J.floes = []; J.parts = []; J.textes = []; J.ronds = [];
  if(J.traces){ J.traces.getContext("2d").clearRect(0,0,J.traces.width,J.traces.height); }
  function lutteur(s, x, a){ return {s:s, x:x, y:SU.CY, vx:0, vy:0, a:a, charge:0, charge0:false, dash:0, dashC:0, cd:0, sonne:0, flash:0, chute:0, tombe:false, pas:0, fant:[]}; }
  J.l = {b:lutteur("b", SU.CX-180, 0), v:lutteur("v", SU.CX+180, Math.PI)};
  J.phase = "intro"; J.phaseT = 0; J.casseT = 2.4; J.mancheT = 0; J.zoom = {k:1, x:SU.CX, y:SU.CY}; J.ralenti = 0;
  J.titre = "MANCHE "+J.manche; J.titreT = 0;
  bip(520,0.12,0.05);
  diffuser();
}
function suEntree(s){
  var j = JOY[s]||{x:0,y:0}, k = JOYK[s]||{};
  var x = j.x + (k.d?1:0) - (k.g?1:0), y = j.y + (k.b?1:0) - (k.h?1:0), n = Math.hypot(x,y);
  if(n>1){ x /= n; y /= n; }
  return {x:x, y:y, charge:!!(SUK[s] || NITM[s])};
}
function suPhysique(J, dt){
  J.phaseT += dt;
  if(J.phase==="intro"){
    if(J.phaseT>1.1 && J.titre.indexOf("MANCHE")===0){ J.titre = "POUSSEZ !"; J.titreT = 0; bip(1040,0.25,0.06); }
    if(J.phaseT>1.7){ J.phase = "jeu"; J.phaseT = 0; }
  }
  var jeu = J.phase==="jeu";
  if(jeu) J.mancheT += dt;
  if(jeu && J.titre==="POUSSEZ !" && J.titreT>0.8) J.titre = "";
  ["b","v"].forEach(function(s){
    var l = J.l[s], e = jeu && !l.tombe ? suEntree(s) : {x:0, y:0, charge:false};
    l.cd = Math.max(0, l.cd-dt); l.dash = Math.max(0, l.dash-dt); l.sonne = Math.max(0, l.sonne-dt); l.flash = Math.max(0, l.flash-dt);
    if(l.tombe){ l.chute += dt; l.vx *= Math.exp(-3*dt); l.vy *= Math.exp(-3*dt); l.x += l.vx*dt; l.y += l.vy*dt; return; }
    /* direction du regard */
    if(Math.hypot(e.x,e.y)>0.2 && l.dash<=0 && l.sonne<=0){ var cible = Math.atan2(e.y, e.x), d = suAngle(cible-l.a); l.a += d*Math.min(1, dt*12); }
    /* charge : on tient, on relâche pour foncer */
    if(e.charge && l.cd<=0 && l.dash<=0 && l.sonne<=0){
      if(!l.charge0){ l.charge0 = true; l.charge = 0; }
      var avant = l.charge; l.charge = Math.min(1, l.charge+dt/SU.CHARGE_T);
      if(avant<1 && l.charge>=1){ bip(1320,0.08,0.04); J.textes.push({x:l.x, y:l.y-60, txt:"MAX", col:"#ffd24a", vie:0.6, max:0.6, taille:26}); }
    } else if(l.charge0){
      l.charge0 = false;
      var c = Math.max(0.15, l.charge), dirA = Math.hypot(e.x,e.y)>0.3 ? Math.atan2(e.y,e.x) : l.a;
      l.a = dirA; var v = SU.DASH_MIN + (SU.DASH_MAX-SU.DASH_MIN)*c;
      l.vx = Math.cos(dirA)*v; l.vy = Math.sin(dirA)*v; l.dash = 0.32; l.dashC = c; l.cd = SU.COOLDOWN; l.charge = 0;
      suBruit(0.18, 0.05+0.05*c, 2400, 0.7); bip(200+c*200, 0.1, 0.05);
      for(var i=0;i<10;i++) J.parts.push({k:"neige", x:l.x-Math.cos(dirA)*20, y:l.y-Math.sin(dirA)*20, vx:-Math.cos(dirA)*200+(Math.random()-0.5)*160, vy:-Math.sin(dirA)*200+(Math.random()-0.5)*160, vie:0.5, max:0.5, r:3+Math.random()*4});
    }
    var acc = l.sonne>0 ? 0 : SU.ACC*(l.charge0 ? 0.3 : 1)*(l.dash>0 ? 0.2 : 1);
    l.vx += e.x*acc*dt; l.vy += e.y*acc*dt;
    var frot = SU.FROT + (l.charge0 ? 1.6 : 0) + (l.sonne>0 ? 2.4 : 0);
    l.vx *= Math.exp(-frot*dt); l.vy *= Math.exp(-frot*dt);
    var sp = Math.hypot(l.vx,l.vy);
    if(sp>SU.VMAX && l.dash<=0 && l.sonne<=0){ var k = Math.exp(-3.5*dt); l.vx *= k; l.vy *= k; }
    l.x += l.vx*dt; l.y += l.vy*dt;
    /* sous les pieds : glace ou eau ? */
    var t = J.tuiles[suHexDe(l.x, l.y)];
    if(!t || t.etat==="casse"){ suTomber(J, s); }
  });
  /* choc entre les deux */
  var a = J.l.b, b = J.l.v;
  if(!a.tombe && !b.tombe){
    var dx = b.x-a.x, dy = b.y-a.y, d = Math.hypot(dx,dy);
    if(d<SU.R*2 && d>0.01){
      var nx = dx/d, ny = dy/d, o = (SU.R*2-d)/2;
      a.x -= nx*o; a.y -= ny*o; b.x += nx*o; b.y += ny*o;
      var rv = (b.vx-a.vx)*nx + (b.vy-a.vy)*ny;
      if(rv<0){
        var imp = -rv*1.0; a.vx -= imp*nx; a.vy -= imp*ny; b.vx += imp*nx; b.vy += imp*ny;
        var ax = a.dash>0 ? a.dashC : 0, bx = b.dash>0 ? b.dashC : 0, px = (a.x+b.x)/2, py = (a.y+b.y)/2;
        if(ax>0 && bx>0){
          /* deux charges qui se percutent : les deux reculent fort */
          var f = SU.POUSSEE + (SU.POUSSEE_MAX-SU.POUSSEE)*(ax+bx)/2*0.8;
          a.vx = -nx*f; a.vy = -ny*f; b.vx = nx*f; b.vy = ny*f; a.dash = b.dash = 0; a.sonne = b.sonne = 0.25;
          suImpact(J, px, py, (ax+bx)/2, "CLASH !"); a.flash = b.flash = 0.12;
        } else if(ax>0 || bx>0){
          var att = ax>0 ? a : b, vic = ax>0 ? b : a, c = Math.max(ax,bx), sg = ax>0 ? 1 : -1;
          var fp = SU.POUSSEE + (SU.POUSSEE_MAX-SU.POUSSEE)*c;
          vic.vx = nx*sg*fp; vic.vy = ny*sg*fp; vic.sonne = 0.25+0.3*c; vic.flash = 0.15; vic.charge0 = false; vic.charge = 0;
          att.vx *= 0.2; att.vy *= 0.2; att.dash = 0;
          suImpact(J, px, py, c, c>0.75 ? "BAM !" : c>0.4 ? "PAF !" : null);
          /* un gros choc fend la glace sous la victime */
          if(c>0.7){ var tv = J.tuiles[suHexDe(vic.x+nx*sg*40, vic.y+ny*sg*40)]; if(tv && tv.etat==="ok" && tv.d>SU.HEX*1.5) suFissurer(J, tv, 1.0); }
        } else if(-rv>160){ suImpact(J, px, py, 0.15, null); }
      }
    }
  }
  /* la glace casse depuis le bord, de plus en plus vite */
  if(jeu){
    J.casseT -= dt;
    if(J.casseT<=0){
      var rythme = Math.max(0.55, 2.0 - J.mancheT*0.06);
      J.casseT = rythme;
      var nb = J.mancheT>22 ? 2 : 1;
      for(var q=0;q<nb;q++) suChoisirFissure(J);
    }
  }
  Object.keys(J.tuiles).forEach(function(k){
    var t = J.tuiles[k];
    if(t.etat==="fissure"){ t.t -= dt; if(t.t<=0) suCasser(J, t); }
  });
  /* fin de manche */
  if(J.phase==="jeu" || J.phase==="chute"){
    var tb = a.tombe, tv2 = b.tombe;
    if((tb || tv2) && J.phase==="jeu"){ J.phase = "chute"; J.phaseT = 0; J.premier = tb && tv2 ? "deux" : (tb ? "b" : "v"); }
    if(J.phase==="chute"){
      if(J.phaseT<0.35 && J.premier!=="deux" && a.tombe && b.tombe) J.premier = "deux";
      if(J.phaseT>2.2 && !J.suite){ J.suite = true; suFinManche(J); }
    }
  }
}
function suAngle(d){ while(d>Math.PI) d -= Math.PI*2; while(d<-Math.PI) d += Math.PI*2; return d; }
function suChoisirFissure(J){
  var ok = Object.keys(J.tuiles).map(function(k){ return J.tuiles[k]; }).filter(function(t){ return t.etat==="ok"; });
  if(ok.length<=3) return;
  /* on tire au sort en favorisant fortement le bord */
  var poids = ok.map(function(t){ return Math.pow(t.d+SU.HEX, 4); }), tot = poids.reduce(function(a,b){ return a+b; }, 0), r = Math.random()*tot;
  for(var i=0;i<ok.length;i++){ r -= poids[i]; if(r<=0){ suFissurer(J, ok[i], 1.5); return; } }
}
function suFissurer(J, t, duree){
  if(t.etat!=="ok") return;
  t.etat = "fissure"; t.t = duree; t.max = duree;
  /* fissures en étoile depuis un point au hasard */
  var f = [], ox = (Math.random()-0.5)*SU.HEX*0.6, oy = (Math.random()-0.5)*SU.HEX*0.6;
  for(var i=0;i<6;i++){ var a = i/6*Math.PI*2+Math.random()*0.5, pts = [[ox,oy]], px = ox, py = oy;
    for(var k=0;k<4;k++){ a += (Math.random()-0.5)*0.9; px += Math.cos(a)*SU.HEX*0.28; py += Math.sin(a)*SU.HEX*0.28; pts.push([px,py]); } f.push(pts); }
  t.fissures = f;
  suBruit(0.12, 0.05, 3500, 2.5);
}
function suCasser(J, t){
  t.etat = "casse"; J.glaceSale = true;
  J.floes.push({x:t.x, y:t.y, vx:(t.x-SU.CX)/(t.d||1)*40, vy:(t.y-SU.CY)/(t.d||1)*40, rot:0, vr:(Math.random()-0.5)*1.4, vie:2.2, max:2.2});
  for(var i=0;i<14;i++){ var a = Math.random()*Math.PI*2; J.parts.push({k:"eclat", x:t.x+(Math.random()-0.5)*SU.HEX, y:t.y+(Math.random()-0.5)*SU.HEX, vx:Math.cos(a)*(80+Math.random()*200), vy:Math.sin(a)*(80+Math.random()*200), vie:0.6+Math.random()*0.4, max:1, r:3+Math.random()*6, rot:Math.random()*6, vr:(Math.random()-0.5)*12}); }
  J.ronds.push({x:t.x, y:t.y, r:SU.HEX*0.6, vie:1.1, max:1.1});
  suBruit(0.3, 0.07, 1600, 1.2); suBruit(0.5, 0.04, 400, 0.8);
  J.secousse = Math.min(1, J.secousse+0.08);
}
function suImpact(J, x, y, c, cri){
  J.gel = Math.max(J.gel, 0.05+0.08*c); J.secousse = Math.min(1, J.secousse+0.25+0.5*c);
  J.parts.push({k:"flash", x:x, y:y, vie:0.12, max:0.12, r:60+80*c});
  J.parts.push({k:"anneau", x:x, y:y, vie:0.35, max:0.35, r:10, r2:70+100*c, w:5+5*c});
  for(var i=0;i<Math.round(10+24*c);i++){ var a = Math.random()*Math.PI*2, sp = 150+Math.random()*500*(0.5+c);
    J.parts.push({k:Math.random()<0.5 ? "eclat" : "etoile", x:x, y:y, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp, vie:0.4+Math.random()*0.4, max:0.8, r:3+Math.random()*5, rot:Math.random()*6, vr:(Math.random()-0.5)*14}); }
  if(cri) J.textes.push({x:x, y:y-50, txt:cri, col:cri==="CLASH !" ? "#ffd24a" : "#ffffff", vie:0.9, max:0.9, taille:38+22*c});
  if(c>0.6){ boum(); } else { bip(120+Math.random()*40, 0.15, 0.08); bip(240, 0.08, 0.05); }
}
function suTomber(J, s){
  var l = J.l[s]; if(l.tombe) return;
  l.tombe = true; l.chute = 0; l.charge0 = false; l.charge = 0;
  J.ralenti = 1.0; J.secousse = Math.min(1, J.secousse+0.6);
  J.zoom.cible = {x:l.x, y:l.y};
  plus_tard(function(){
    /* plouf : gerbe d'eau, anneaux, écume */
    for(var i=0;i<40;i++){ var a = Math.random()*Math.PI*2, sp = 120+Math.random()*420; J.parts.push({k:"goutte", x:l.x, y:l.y, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp, vz:300+Math.random()*500, z:0, vie:1.2, max:1.2, r:2+Math.random()*4}); }
    for(var k=0;k<4;k++) J.ronds.push({x:l.x, y:l.y, r:20+k*14, vie:1.4+k*0.25, max:1.4+k*0.25, gros:true});
    J.textes.push({x:l.x, y:l.y-60, txt:"PLOUF !", col:"#7fd4ff", vie:1.4, max:1.4, taille:64});
    suBruit(0.7, 0.12, 700, 0.6); suBruit(0.35, 0.08, 2200, 1); boum();
  }, 180);
}
function suFinManche(J){
  var p = J.premier;
  if(p==="deux"){
    J.titre = "ÉGALITÉ : ON REJOUE"; J.titreT = 0; J.manche--;
    plus_tard(function(){ J.suite = false; suNouvelleManche(J); }, 1600); return;
  }
  var g = autre(p); J.score[g]++;
  J.titre = S.noms[g]+" gagne la manche"; J.titreT = 0;
  bip(880,0.12,0.06); plus_tard(function(){ bip(1320,0.2,0.06); }, 120);
  if(J.score[g]>=SU.VICTOIRES){
    J.fini = true;
    plus_tard(function(){ J.titre = S.noms[g]+" GAGNE !"; J.titreT = 0; bip(1320,0.4,0.07); }, 1300);
    plus_tard(function(){ finManche(p, S.noms[g]+" a jeté "+S.noms[p]+" à l'eau ("+J.score[g]+" – "+J.score[p]+")"); }, 3600);
  } else {
    plus_tard(function(){ J.suite = false; suNouvelleManche(J); }, 1700);
  }
}
var SU_BRUIT = null;
function suBruit(duree, vol, freq, q){
  if(!audio || audio.state!=="running") return;
  try{
    if(!SU_BRUIT){ var len = Math.floor(audio.sampleRate), b = audio.createBuffer(1, len, audio.sampleRate), d = b.getChannelData(0); for(var i=0;i<len;i++) d[i] = Math.random()*2-1; SU_BRUIT = b; }
    var t = audio.currentTime, src = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain();
    src.buffer = SU_BRUIT; f.type = "bandpass"; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(Math.max(60, freq*0.3), t+duree); f.Q.value = q||1;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t+duree);
    src.connect(f); f.connect(g); g.connect(audio.destination); src.start(t); src.stop(t+duree+0.05);
  }catch(e){}
}
function suEffets(J, dt, dtr){
  J.secousse = Math.max(0, J.secousse-dtr*1.8); J.titreT += dtr;
  J.parts = J.parts.filter(function(p){ p.vie -= dt; if(p.vie<=0) return false;
    p.x += (p.vx||0)*dt; p.y += (p.vy||0)*dt;
    if(p.k==="goutte"){ p.z += p.vz*dt; p.vz -= 1400*dt; if(p.z<0){ p.z = 0; p.vz = 0; p.vx *= 0.3; p.vy *= 0.3; } }
    else { var fr = p.k==="neige" ? 3 : 2.4; p.vx *= Math.exp(-fr*dt); p.vy *= Math.exp(-fr*dt); }
    if(p.vr) p.rot += p.vr*dt; return true; });
  J.textes = J.textes.filter(function(t){ t.vie -= dt; t.y -= 40*dt; return t.vie>0; });
  J.ronds = J.ronds.filter(function(r){ r.vie -= dt; return r.vie>0; });
  J.floes = J.floes.filter(function(f){ f.vie -= dt; f.x += f.vx*dt; f.y += f.vy*dt; f.rot += f.vr*dt; return f.vie>0; });
  if(J.zoom.cible){ var k = Math.min(1, dtr*3); J.zoom.k += (1.35-J.zoom.k)*k; J.zoom.x += (J.zoom.cible.x-J.zoom.x)*k; J.zoom.y += (J.zoom.cible.y-J.zoom.y)*k; }
  /* traces de patins et neige soulevée */
  ["b","v"].forEach(function(s){
    var l = J.l[s]; if(l.tombe) return;
    var sp = Math.hypot(l.vx,l.vy);
    if(J.traces && sp>140){
      var x = J.traces.getContext("2d"), Q = J.glaceQ;
      if(l.trace){ x.strokeStyle = "rgba(255,255,255,"+Math.min(0.55, sp/1400).toFixed(2)+")"; x.lineWidth = (l.dash>0 ? 3 : 1.6)*Q; x.lineCap = "round";
        x.beginPath(); x.moveTo(l.trace[0]*Q, l.trace[1]*Q); x.lineTo(l.x*Q, l.y*Q); x.stroke(); }
      l.trace = [l.x, l.y];
    } else l.trace = null;
    if(l.dash>0){ l.fant.push({x:l.x, y:l.y, a:l.a, vie:0.18}); }
    l.fant = l.fant.filter(function(f){ f.vie -= dtr; return f.vie>0; });
    if(sp>260 && Math.random()<dt*30) J.parts.push({k:"neige", x:l.x-l.vx/sp*24, y:l.y-l.vy/sp*24, vx:(Math.random()-0.5)*80, vy:(Math.random()-0.5)*80, vie:0.5, max:0.5, r:3+Math.random()*3});
    if(l.charge0 && Math.random()<dt*40){ var a = Math.random()*Math.PI*2; J.parts.push({k:"aspire", x:l.x+Math.cos(a)*90, y:l.y+Math.sin(a)*90, vx:-Math.cos(a)*220, vy:-Math.sin(a)*220, vie:0.35, max:0.35, r:3, s:s}); }
  });
  /* les traces s'effacent doucement */
  if(J.traces){ J.effT = (J.effT||0)+dt; if(J.effT>0.3){ J.effT = 0; var tx = J.traces.getContext("2d"); tx.globalCompositeOperation = "destination-out"; tx.fillStyle = "rgba(0,0,0,0.02)"; tx.fillRect(0,0,J.traces.width,J.traces.height); tx.globalCompositeOperation = "source-over"; } }
}

/* ---------- Dessin ---------- */
function suDessiner(ctx, W, H, fond, J, C, now, r){
  var haut = Math.round(H*0.07), bas = Math.round(H*0.12);
  var sc = Math.min(W/SU.W, (H-haut-bas)/SU.H)*1.0, ox = (W-SU.W*sc)/2, oy = haut+(H-haut-bas-SU.H*sc)/2;
  ctx.setTransform(1,0,0,1,0,0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  ctx.drawImage(fond, 0, 0);
  var tr = J.secousse*J.secousse, sx = (Math.sin(now*0.071)+Math.sin(now*0.043))*12*tr*sc*2, sy = (Math.sin(now*0.067+1)+Math.sin(now*0.039+2))*12*tr*sc*2;
  var z = J.zoom.k, cx = SU.W/2 + (J.zoom.x-SU.W/2)*(1-1/z), cy = SU.H/2 + (J.zoom.y-SU.H/2)*(1-1/z);
  ctx.setTransform(sc*z, 0, 0, sc*z, ox + SU.W*sc/2 - cx*sc*z + sx, oy + SU.H*sc/2 - cy*sc*z + sy);
  /* eau : vagues qui bougent */
  ctx.save();
  ctx.strokeStyle = "rgba(140,210,255,0.10)"; ctx.lineWidth = 3;
  for(var i=0;i<26;i++){ var yy = -200+i*52; ctx.beginPath(); for(var xx=-400; xx<=SU.W+400; xx+=40){ var yo = yy + Math.sin(xx*0.012 + now*0.0012 + i)*8 + Math.sin(xx*0.031 - now*0.0021)*4; if(xx===-400) ctx.moveTo(xx, yo); else ctx.lineTo(xx, yo); } ctx.stroke(); }
  /* reflet de la lune */
  ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.25; ctx.drawImage(suLueur("#9fd8ff"), SU.CX+160-300, SU.CY-180-300, 600, 600); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  ctx.restore();
  /* anneaux sur l'eau */
  J.ronds.forEach(function(rd){ var k = rd.vie/rd.max, rr = rd.r + (1-k)*(rd.gros ? 160 : 90);
    ctx.strokeStyle = "rgba(200,240,255,"+(0.55*k).toFixed(2)+")"; ctx.lineWidth = (rd.gros ? 5 : 3)*k+1; ctx.beginPath(); ctx.ellipse(rd.x, rd.y, rr, rr*0.8, 0, 0, Math.PI*2); ctx.stroke(); });
  /* morceaux qui dérivent et coulent */
  var pat = ctx.createPattern(suTextureGlace(), "repeat");
  J.floes.forEach(function(f){ var k = f.vie/f.max;
    ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot); ctx.scale(0.5+0.5*k, 0.5+0.5*k); ctx.globalAlpha = Math.min(1, k*1.4);
    ctx.fillStyle = "#2a6f99"; suHexChemin(ctx, 0, 8, 0.92); ctx.fill();
    ctx.fillStyle = pat; suHexChemin(ctx, 0, 0, 0.92); ctx.fill();
    ctx.fillStyle = "rgba(8,38,64,"+(0.6*(1-k)).toFixed(2)+")"; ctx.fill();
    ctx.restore(); });
  ctx.globalAlpha = 1;
  /* la banquise */
  ctx.drawImage(J.glaceCv, 0, 0, SU.W, SU.H);
  ctx.drawImage(J.traces, 0, 0, SU.W, SU.H);
  /* plaques fissurées : elles tremblent et s'assombrissent */
  Object.keys(J.tuiles).forEach(function(k){
    var t = J.tuiles[k]; if(t.etat!=="fissure") return;
    var p = 1-t.t/t.max, tb = p>0.5 ? (Math.random()-0.5)*4*p : 0;
    ctx.save(); ctx.translate(t.x+tb, t.y+tb*0.5);
    suHexChemin(ctx, 0, 0, 1.0); ctx.fillStyle = "rgba(20,70,110,"+(0.12+0.35*p).toFixed(2)+")"; ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,"+(0.5+0.5*p).toFixed(2)+")"; ctx.lineWidth = 1.5+2*p; ctx.lineJoin = "round";
    t.fissures.forEach(function(f){ var n = Math.max(2, Math.round(f.length*Math.min(1, 0.3+p*1.2))); ctx.beginPath(); for(var q=0;q<n;q++){ if(q) ctx.lineTo(f[q][0], f[q][1]); else ctx.moveTo(f[q][0], f[q][1]); } ctx.stroke(); });
    ctx.strokeStyle = "rgba(20,60,100,"+(0.4+0.4*p).toFixed(2)+")"; ctx.lineWidth = 1; t.fissures.forEach(function(f){ ctx.beginPath(); ctx.moveTo(f[0][0]+1, f[0][1]+1); for(var q=1;q<f.length;q++) ctx.lineTo(f[q][0]+1, f[q][1]+1); ctx.stroke(); });
    if(p>0.6){ ctx.strokeStyle = "rgba(255,80,80,"+(0.6*Math.abs(Math.sin(now*0.02))).toFixed(2)+")"; ctx.lineWidth = 3; suHexChemin(ctx, 0, 0, 0.95); ctx.stroke(); }
    ctx.restore();
  });
  /* particules sous les lutteurs */
  J.parts.forEach(function(p){ if(p.k!=="neige") return; var k = p.vie/p.max; ctx.globalAlpha = k*0.8; ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(p.x, p.y, p.r*(0.6+0.6*(1-k)), 0, Math.PI*2); ctx.fill(); });
  ctx.globalAlpha = 1;
  /* lutteurs */
  ["b","v"].forEach(function(s){ suLutteur(ctx, J, J.l[s], C[s], now); });
  /* éclats, étoiles, gouttes */
  J.parts.forEach(function(p){
    var k = Math.max(0, p.vie/p.max);
    if(p.k==="eclat"){ ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, k*1.5); ctx.fillStyle = "#e8f7ff"; ctx.beginPath(); ctx.moveTo(0,-p.r); ctx.lineTo(p.r*0.7, p.r*0.6); ctx.lineTo(-p.r*0.7, p.r*0.6); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "rgba(80,150,200,0.6)"; ctx.lineWidth = 1; ctx.stroke(); ctx.restore(); }
    else if(p.k==="goutte"){ ctx.globalAlpha = Math.min(1, k*1.5); ctx.fillStyle = "#bfeaff"; ctx.beginPath(); ctx.arc(p.x, p.y-p.z*0.4, p.r, 0, Math.PI*2); ctx.fill(); }
  });
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "lighter";
  J.parts.forEach(function(p){
    var k = Math.max(0, p.vie/p.max);
    if(p.k==="etoile"){ ctx.globalAlpha = k; ctx.drawImage(suLueur("#fff3c4"), p.x-p.r*2.5, p.y-p.r*2.5, p.r*5, p.r*5); }
    else if(p.k==="flash"){ ctx.globalAlpha = k; ctx.drawImage(suLueur("#ffffff"), p.x-p.r, p.y-p.r, p.r*2, p.r*2); }
    else if(p.k==="aspire"){ ctx.globalAlpha = k; ctx.drawImage(suLueur(C[p.s]), p.x-8, p.y-8, 16, 16); }
  });
  ctx.globalCompositeOperation = "source-over";
  J.parts.forEach(function(p){ if(p.k!=="anneau") return; var k = Math.max(0, p.vie/p.max), rr = p.r2+(p.r-p.r2)*k; ctx.globalAlpha = k; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = p.w*k+1; ctx.beginPath(); ctx.arc(p.x, p.y, rr, 0, Math.PI*2); ctx.stroke(); });
  ctx.globalAlpha = 1;
  /* textes qui sautent */
  J.textes.forEach(function(t){
    var k = t.vie/t.max, pop = 1+Math.max(0, k-0.8)*3;
    ctx.globalAlpha = Math.min(1, k*2.5); ctx.font = "900 "+Math.round(t.taille*pop)+"px Sora, system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.lineWidth = Math.max(4, t.taille/7); ctx.strokeStyle = "rgba(0,20,40,0.85)"; ctx.strokeText(t.txt, t.x, t.y); ctx.fillStyle = t.col; ctx.fillText(t.txt, t.x, t.y);
  });
  ctx.globalAlpha = 1;
  /* flocons qui tombent sur toute la scène */
  ctx.setTransform(1,0,0,1,0,0);
  if(!J.flocons){ J.flocons = []; for(var f=0;f<90;f++) J.flocons.push({x:Math.random(), y:Math.random(), v:0.02+Math.random()*0.05, r:0.6+Math.random()*1.8}); }
  ctx.fillStyle = "#ffffff";
  J.flocons.forEach(function(fl){ fl.y += fl.v/60; fl.x += Math.sin(now*0.001+fl.y*8)*0.0004; if(fl.y>1){ fl.y = 0; fl.x = Math.random(); } ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.arc(fl.x*W, fl.y*H, fl.r*r, 0, Math.PI*2); ctx.fill(); });
  ctx.globalAlpha = 1;
  if(J.ralenti>0){ var vg = ctx.createRadialGradient(W/2,H/2,H*0.3,W/2,H/2,H*0.9); vg.addColorStop(0,"rgba(0,0,0,0)"); vg.addColorStop(1,"rgba(0,10,25,"+(0.55*Math.min(1,J.ralenti)).toFixed(2)+")"); ctx.fillStyle = vg; ctx.fillRect(0,0,W,H); }
  suInterface(ctx, W, H, bas, J, C, now, r);
}
function suLutteur(ctx, J, l, col, now){
  var R = SU.R;
  var k = l.tombe ? Math.max(0, 1-l.chute/0.45) : 1;
  if(l.tombe && k<=0) return;
  /* fantômes de la charge */
  l.fant.forEach(function(f){ ctx.save(); ctx.translate(f.x, f.y); ctx.globalAlpha = f.vie*2.5; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0,0,R,0,Math.PI*2); ctx.fill(); ctx.restore(); });
  ctx.globalAlpha = 1;
  ctx.save(); ctx.translate(l.x, l.y); ctx.scale(k, k);
  if(l.tombe) ctx.globalAlpha = k;
  /* ombre */
  ctx.fillStyle = "rgba(10,40,70,0.35)"; ctx.beginPath(); ctx.ellipse(6, 10, R*1.05, R*0.95, 0, 0, Math.PI*2); ctx.fill();
  /* anneau de charge */
  if(l.charge0){
    var c = l.charge, puls = c>=1 ? 0.5+0.5*Math.sin(now*0.03) : 0;
    ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.35+0.4*c+0.2*puls; ctx.drawImage(suLueur(col), -R*2.6, -R*2.6, R*5.2, R*5.2); ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
    ctx.strokeStyle = c>=1 ? "#ffd24a" : "#ffffff"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, R+14, -Math.PI/2, -Math.PI/2+Math.PI*2*c); ctx.stroke();
  }
  /* flèche de direction */
  ctx.save(); ctx.rotate(l.a);
  ctx.fillStyle = "rgba(255,255,255,0.75)"; ctx.beginPath(); ctx.moveTo(R+22, 0); ctx.lineTo(R+10, -8); ctx.lineTo(R+10, 8); ctx.closePath(); ctx.fill();
  /* bras : poussés en avant pendant la charge */
  var avance = l.dash>0 ? 20 : l.charge0 ? -8 : 0;
  ctx.fillStyle = "#e9b48c"; ctx.strokeStyle = "rgba(90,40,20,0.35)"; ctx.lineWidth = 2;
  [-1,1].forEach(function(sg){ ctx.beginPath(); ctx.ellipse(R*0.45+avance, sg*R*0.8, R*0.42, R*0.26, sg*0.35, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#f3c6a0"; ctx.beginPath(); ctx.arc(R*0.82+avance, sg*R*0.86, R*0.2, 0, Math.PI*2); ctx.fill(); ctx.fillStyle = "#e9b48c"; });
  /* corps */
  var g = ctx.createRadialGradient(-R*0.25, -R*0.3, R*0.1, 0, 0, R*1.05); g.addColorStop(0, "#ffe1c6"); g.addColorStop(0.65, "#f0bf98"); g.addColorStop(1, "#c98e66");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI*2); ctx.fill();
  ctx.strokeStyle = "rgba(120,60,30,0.35)"; ctx.lineWidth = 2; ctx.stroke();
  /* mawashi (ceinture) aux couleurs du joueur, nœud dans le dos */
  ctx.strokeStyle = col; ctx.lineWidth = R*0.24; ctx.beginPath(); ctx.arc(0, 0, R*0.84, 0, Math.PI*2); ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.4)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, R*0.84-R*0.08, 0, Math.PI*2); ctx.stroke();
  ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(-R*0.92, -R*0.18, R*0.2, R*0.13, 0.5, 0, Math.PI*2); ctx.fill(); ctx.beginPath(); ctx.ellipse(-R*0.92, R*0.18, R*0.2, R*0.13, -0.5, 0, Math.PI*2); ctx.fill();
  /* tête vue de dessus : cheveux noirs, chignon derrière, front et nez devant */
  ctx.fillStyle = "#f6d0ae"; ctx.beginPath(); ctx.arc(R*0.12, 0, R*0.48, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = "#e9b48c"; ctx.beginPath(); ctx.ellipse(R*0.6, 0, R*0.08, R*0.06, 0, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = "#17171c"; ctx.beginPath(); ctx.arc(R*0.02, 0, R*0.43, 0, Math.PI*2); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.18)"; ctx.lineWidth = 1.5; for(var hl=-2;hl<=2;hl++){ ctx.beginPath(); ctx.moveTo(R*0.3, hl*R*0.12); ctx.quadraticCurveTo(0, hl*R*0.16, -R*0.3, hl*R*0.08); ctx.stroke(); }
  ctx.fillStyle = "#17171c"; ctx.beginPath(); ctx.ellipse(-R*0.34, 0, R*0.2, R*0.12, 0, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = col; ctx.fillRect(-R*0.22, -R*0.07, R*0.06, R*0.14);
  ctx.restore();
  if(l.flash>0){ ctx.globalAlpha = Math.min(1, l.flash*8); ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(0, 0, R*1.02, 0, Math.PI*2); ctx.fill(); ctx.globalAlpha = 1; }
  if(l.sonne>0){ for(var i=0;i<3;i++){ var a = now*0.008+i*Math.PI*2/3; ctx.fillStyle = "#ffd24a"; ctx.font = "700 16px system-ui"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("★", Math.cos(a)*R*0.9, -R*0.9+Math.sin(a)*R*0.35); } }
  ctx.restore();
}
function suInterface(ctx, W, H, bas, J, C, now, r){
  var fs = Math.max(13, Math.round(H/34)), y = H-bas+Math.round(bas*0.45);
  ctx.textBaseline = "middle";
  /* score : pastilles */
  ["b","v"].forEach(function(s, i){
    var x0 = i ? W/2+fs*3.2 : W/2-fs*3.2, dir = i ? 1 : -1;
    ctx.font = "800 "+fs+"px Sora, system-ui, sans-serif"; ctx.textAlign = i ? "left" : "right"; ctx.fillStyle = C[s];
    var nomX = x0 + dir*(SU.VICTOIRES*fs*1.3+fs*0.6);
    ctx.fillText(S.noms[s]||"", nomX, y);
    for(var k=0;k<SU.VICTOIRES;k++){ var px = x0 + dir*(fs*0.6+k*fs*1.3);
      ctx.beginPath(); ctx.arc(px, y, fs*0.42, 0, Math.PI*2);
      if(k<J.score[s]){ ctx.fillStyle = C[s]; ctx.fill(); ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2*r; ctx.stroke(); }
      else { ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = 2*r; ctx.stroke(); } }
  });
  ctx.textAlign = "center"; ctx.font = "700 "+Math.round(fs*0.8)+"px Sora, system-ui, sans-serif"; ctx.fillStyle = "rgba(255,255,255,0.7)";
  ctx.fillText("MANCHE "+J.manche, W/2, y);
  /* grand titre */
  if(J.titre && J.titreT<(J.phase==="jeu" ? 0.8 : 99)){
    var pop = Math.max(0, 1-J.titreT*5), taille = Math.round(H/(J.titre.length>14 ? 13 : 8)*(1+pop*0.4));
    ctx.globalAlpha = J.phase==="jeu" ? Math.max(0, 1-J.titreT*1.25) : 1;
    ctx.font = "900 "+taille+"px Sora, system-ui, sans-serif"; ctx.lineWidth = Math.max(5, taille/10); ctx.strokeStyle = "rgba(0,15,35,0.85)";
    ctx.strokeText(J.titre, W/2, H*0.42); ctx.fillStyle = J.titre==="POUSSEZ !" ? "#ffd24a" : "#ffffff"; ctx.fillText(J.titre, W/2, H*0.42);
    ctx.globalAlpha = 1;
  }
  ctx.textBaseline = "alphabetic";
}

/* ---------- Clavier TV ---------- */
document.addEventListener("keydown", function(e){
  if(estManette || S.ecran!=="sumo") return;
  var k = String(e.key).toLowerCase(), t = SU_TOUCHES[k], c = SU_CHARGE[k];
  if(t){ e.preventDefault(); e.stopImmediatePropagation(); JOYK[t[0]][t[1]] = true; }
  else if(c){ e.preventDefault(); e.stopImmediatePropagation(); SUK[c] = 1; }
}, true);
document.addEventListener("keyup", function(e){
  if(estManette) return;
  var k = String(e.key).toLowerCase(), t = SU_TOUCHES[k], c = SU_CHARGE[k];
  if(t) JOYK[t[0]][t[1]] = false;
  if(c) SUK[c] = 0;
}, true);

/* ---------- Téléphone : joystick + bouton CHARGE ---------- */
(function(){
  var zone = $("mSuJoy"), bouton = $("mSuBouton"), actif = null;
  if(!zone) return;
  function maj(e){
    var r = zone.getBoundingClientRect(), cx = r.left+r.width/2, cy = r.top+r.height/2, R = r.width/2;
    var dx = (e.clientX-cx)/R, dy = (e.clientY-cy)/R, n = Math.hypot(dx, dy);
    if(n>1){ dx /= n; dy /= n; }
    if(n<0.12){ dx = 0; dy = 0; }
    bouton.style.transform = "translate("+(dx*R*0.6)+"px,"+(dy*R*0.6)+"px)";
    envoyerJoy(dx, dy, false);
  }
  zone.addEventListener("pointerdown", function(e){ e.preventDefault(); actif = e.pointerId; try{ zone.setPointerCapture(e.pointerId); }catch(x){} maj(e); });
  zone.addEventListener("pointermove", function(e){ if(actif===e.pointerId) maj(e); });
  ["pointerup","pointercancel"].forEach(function(t){ zone.addEventListener(t, function(e){ if(actif!==e.pointerId) return; actif = null; bouton.style.transform = ""; envoyerJoy(0, 0, true); }); });
})();
