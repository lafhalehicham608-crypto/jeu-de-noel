/* Le Jeu de Noël · Mini-jeu : Rallye du salon
   Mini-voitures de rallye vues de dessus, sur un circuit posé dans le salon de Noël (images rendues dans Blender :
   img/ry-salon, ry-voiture-b|v, ry-cadeau ; scènes blender/scene_rallye*.py, tracé blender/circuit_trace.py).
   3 tours, la voiture accélère seule : on tourne, on tient la nitro. Flèches dorées = accélérateur,
   planches en bois = tremplin, cadeaux = bonus (turbo, nitro pleine ou flaque de chocolat laissée derrière soi).
   Clavier TV (comme le Grand Prix) : Lui Q/D tourner, E nitro · Elle ←/→ tourner, ↓ nitro */
"use strict";
var RY = {
  TOURS:3, DEMI:82, LIM:78, LIMITE:150,
  VMAX:390, VNITRO:530, VBOOST:570, ACC:1.9,
  VIRAGE:3.2, GRIP:7.5, GRIP_SPIN:1.0,
  NITRO_CONSO:36, NITRO_RECH:7, R:15
};
var RY_V = (document.currentScript && /[?&]v=([^&]+)/.exec(document.currentScript.src) || [0,"1"])[1];
/* centre de la piste tous les 6 px (x10), généré par blender/circuit_trace.py */
var RY_PISTE = (function(d){
  var pts = [], i, n;
  for(i=0;i<d.length;i+=2) pts.push({x:d[i]/10, y:d[i+1]/10});
  n = pts.length;
  pts.forEach(function(p, k){
    var a = pts[(k-1+n)%n], b = pts[(k+1)%n], dx = b.x-a.x, dy = b.y-a.y, l = Math.hypot(dx, dy)||1;
    p.tx = dx/l; p.ty = dy/l; p.nx = -dy/l; p.ny = dx/l;
  });
  return pts;
})([5708,1421,5768,1418,5828,1415,5888,1412,5948,1409,6008,1406,6068,1404,6128,1402,6188,1399,6248,1397,6308,1395,6368,1393,6428,1391,6488,1390,6548,1388,6608,1386,6668,1385,6728,1383,6788,1382,6848,1381,6908,1379,6968,1378,7028,1377,7088,1376,7148,1375,7208,1374,7268,1373,7328,1372,7388,1371,7448,1370,7508,1369,7568,1369,7628,1368,7688,1367,7749,1367,7809,1366,7869,1366,7929,1365,7989,1365,8049,1365,8109,1364,8169,1364,8229,1364,8289,1364,8349,1364,8409,1364,8469,1364,8529,1364,8589,1364,8649,1364,8709,1365,8769,1365,8829,1365,8889,1366,8949,1366,9009,1367,9069,1367,9129,1367,9189,1368,9250,1368,9310,1369,9370,1369,9430,1370,9490,1371,9550,1371,9610,1372,9670,1373,9730,1374,9790,1375,9850,1376,9910,1377,9970,1378,10030,1379,10090,1380,10150,1382,10210,1383,10270,1385,10330,1387,10390,1388,10450,1390,10510,1393,10570,1395,10630,1397,10690,1400,10750,1403,10810,1405,10870,1409,10930,1412,10990,1415,11050,1419,11110,1423,11170,1427,11229,1432,11289,1436,11349,1441,11409,1447,11469,1452,11529,1458,11588,1463,11648,1469,11708,1475,11768,1481,11827,1487,11887,1492,11947,1498,12007,1504,12066,1510,12126,1516,12186,1522,12246,1528,12305,1535,12365,1542,12425,1549,12484,1556,12544,1564,12603,1572,12663,1581,12722,1590,12781,1600,12840,1610,12899,1621,12958,1633,13017,1645,13075,1659,13134,1673,13192,1689,13249,1705,13307,1723,13364,1743,13420,1763,13475,1786,13530,1810,13585,1836,13638,1864,13690,1894,13741,1925,13791,1958,13840,1994,13887,2031,13933,2069,13977,2110,14019,2153,14060,2197,14099,2242,14137,2289,14174,2337,14208,2386,14239,2437,14269,2489,14296,2543,14321,2597,14344,2653,14365,2709,14384,2766,14401,2824,14416,2882,14429,2940,14439,3000,14446,3059,14451,3119,14454,3179,14454,3239,14451,3299,14447,3359,14441,3419,14432,3478,14422,3537,14410,3596,14395,3654,14378,3712,14359,3769,14337,3825,14312,3879,14286,3933,14257,3986,14226,4037,14195,4088,14163,4139,14130,4190,14097,4240,14064,4290,14031,4340,13998,4390,13964,4440,13930,4490,13896,4539,13861,4587,13824,4635,13787,4682,13750,4730,13714,4777,13679,4826,13645,4876,13614,4927,13585,4980,13558,5034,13534,5089,13512,5144,13492,5201,13475,5258,13459,5316,13445,5375,13433,5434,13423,5493,13416,5552,13412,5612,13410,5672,13411,5732,13414,5792,13420,5852,13427,5912,13437,5971,13448,6030,13461,6089,13472,6148,13479,6207,13485,6267,13486,6327,13487,6387,13486,6447,13484,6507,13479,6567,13471,6626,13461,6686,13448,6744,13432,6802,13414,6859,13394,6916,13371,6972,13347,7027,13322,7081,13294,7134,13264,7186,13232,7237,13198,7287,13162,7335,13124,7381,13084,7426,13042,7469,12998,7510,12953,7549,12907,7588,12859,7624,12811,7660,12761,7693,12709,7724,12656,7752,12602,7778,12547,7802,12491,7823,12434,7842,12376,7859,12319,7875,12260,7890,12201,7900,12142,7910,12082,7915,12022,7918,11962,7917,11902,7915,11842,7911,11782,7908,11722,7905,11662,7901,11603,7897,11543,7893,11483,7889,11423,7885,11363,7881,11303,7876,11243,7871,11183,7867,11123,7862,11064,7858,11004,7854,10944,7850,10884,7846,10824,7842,10764,7839,10704,7836,10644,7833,10584,7830,10524,7826,10464,7822,10404,7817,10345,7810,10285,7802,10226,7793,10167,7781,10108,7768,10050,7753,9993,7736,9936,7718,9879,7697,9824,7674,9769,7649,9716,7622,9663,7593,9612,7561,9563,7527,9514,7492,9467,7455,9421,7416,9376,7376,9332,7335,9289,7293,9247,7251,9204,7208,9162,7166,9119,7124,9075,7083,9029,7044,8983,7006,8935,6969,8887,6934,8837,6901,8785,6870,8733,6840,8680,6813,8625,6788,8570,6765,8513,6745,8456,6727,8398,6711,8339,6697,8280,6686,8221,6676,8162,6669,8102,6665,8042,6663,7982,6664,7922,6667,7862,6672,7802,6680,7743,6690,7684,6702,7626,6716,7568,6733,7512,6752,7455,6774,7400,6798,7346,6824,7293,6852,7241,6882,7191,6914,7141,6948,7092,6983,7045,7020,6999,7058,6954,7098,6910,7139,6867,7181,6824,7223,6782,7266,6739,7308,6696,7350,6652,7390,6606,7429,6559,7467,6511,7502,6461,7536,6410,7567,6357,7596,6304,7623,6249,7648,6193,7671,6137,7692,6080,7711,6023,7728,5965,7744,5907,7758,5848,7771,5789,7782,5730,7792,5670,7800,5611,7808,5551,7815,5491,7821,5431,7827,5372,7832,5312,7836,5252,7840,5192,7844,5132,7847,5072,7850,5012,7852,4952,7854,4892,7856,4832,7857,4772,7859,4712,7859,4652,7860,4592,7860,4532,7860,4472,7860,4412,7860,4352,7859,4292,7858,4232,7857,4172,7856,4111,7855,4051,7854,3991,7853,3931,7852,3871,7850,3811,7849,3751,7848,3691,7846,3631,7844,3571,7843,3511,7840,3451,7838,3391,7835,3331,7832,3271,7828,3212,7824,3152,7819,3092,7813,3032,7807,2973,7800,2913,7792,2854,7784,2794,7774,2735,7763,2677,7750,2618,7736,2561,7719,2503,7702,2447,7682,2390,7661,2335,7637,2281,7612,2227,7585,2175,7555,2124,7523,2074,7490,2026,7454,1980,7416,1935,7376,1891,7335,1849,7292,1808,7248,1768,7203,1730,7157,1694,7109,1660,7060,1627,7009,1596,6958,1566,6906,1538,6853,1511,6799,1485,6745,1461,6690,1439,6634,1418,6578,1399,6521,1381,6464,1365,6406,1350,6347,1338,6289,1328,6230,1320,6170,1315,6110,1312,6050,1312,5990,1315,5930,1319,5870,1327,5811,1336,5751,1347,5692,1359,5634,1374,5575,1389,5517,1407,5460,1426,5403,1446,5346,1467,5290,1491,5235,1515,5180,1542,5127,1571,5074,1601,5022,1633,4971,1667,4922,1702,4873,1738,4825,1776,4778,1816,4733,1857,4690,1900,4648,1946,4609,1992,4571,2041,4536,2091,4502,2142,4470,2193,4440,2246,4410,2298,4381,2350,4351,2401,4319,2450,4285,2498,4249,2545,4211,2591,4173,2636,4132,2679,4091,2722,4049,2762,4005,2801,3959,2838,3912,2873,3863,2906,3812,2936,3760,2964,3707,2990,3653,3014,3598,3036,3542,3057,3486,3077,3429,3095,3372,3110,3314,3123,3255,3133,3196,3141,3137,3147,3077,3155,3017,3164,2958,3177,2899,3192,2841,3211,2784,3233,2728,3256,2673,3280,2618,3305,2564,3331,2509,3357,2455,3383,2401,3411,2348,3439,2295,3468,2242,3500,2191,3533,2142,3569,2094,3608,2047,3647,2002,3688,1958,3730,1915,3773,1874,3818,1833,3864,1794,3911,1758,3960,1723,4011,1690,4062,1660,4116,1632,4170,1607,4225,1583,4281,1562,4338,1542,4395,1524,4453,1507,4511,1492,4569,1479,4629,1468,4688,1461,4748,1456,4808,1452,4868,1450,4928,1447,4988,1445,5048,1443,5108,1442,5168,1440,5228,1439,5288,1437,5348,1435,5408,1434,5468,1432,5528,1429,5588,1427,5648,1424]);
var RY_N = RY_PISTE.length;
var RY_BOOSTS = [99, 322, 482], RY_TREMPLINS = [209, 407], RY_CADEAUX = [[157,-30],[273,30],[372,-28],[540,32]];
var RY_OBST = [[972,175,22],[1316,790,21],[654,694,22],[139,733,22]];   /* boules, pomme de pin, cube : on les contourne (x, y, rayon) */
var RY_BONUS = {
  turbo:{txt:"TURBO !", col:"#ffb347"},
  nitro:{txt:"NITRO PLEINE", col:"#5ad8ff"},
  choco:{txt:"FLAQUE DE CHOCOLAT", col:"#d9a06b"}
};

/* ---------- Images Blender (avec repli dessiné si elles manquent) ---------- */
var RY_IMG = {}, RY_OMBRE = {}, RY_POL = {txt:"Sora, system-ui, sans-serif", titre:"Georgia, serif"};
function ryCharger(){
  ["ry-salon","ry-voiture-b","ry-voiture-v","ry-cadeau"].forEach(function(n){
    if(RY_IMG[n]) return;
    var im = new Image(); im.onload = function(){ if(n.indexOf("voiture")>0) ryOmbre(n); }; im.src = "img/"+n+".webp?v="+RY_V; RY_IMG[n] = im;
  });
}
function ryPret(n){ var im = RY_IMG[n]; return im && im.complete && im.naturalWidth>0; }
function ryOmbre(n){
  /* silhouette noire floutée, calculée une fois : l'ombre portée de la voiture */
  var im = RY_IMG[n], m = 24, c = document.createElement("canvas"); c.width = im.naturalWidth+2*m; c.height = im.naturalHeight+2*m;
  var x = c.getContext("2d");
  try{ x.filter = "blur(9px)"; }catch(e){}
  x.drawImage(im, m, m); x.filter = "none";
  x.globalCompositeOperation = "source-in"; x.fillStyle = "#000"; x.fillRect(0,0,c.width,c.height);
  RY_OMBRE[n] = {c:c, m:m};
}

/* ---------- Partie ---------- */
function rallye(){
  ryCharger();
  touches = {}; DIRK = {b:0,v:0}; NITK = {b:0,v:0};
  function voiture(s, lat){
    var i = RY_N-16, p = RY_PISTE[i];
    return {s:s, x:p.x+p.nx*lat, y:p.y+p.ny*lat, a:Math.atan2(p.ty, p.tx), vx:0, vy:0, idx:i, prog:i-RY_N, d:lat,
            nitro:45, nitroOn:false, boost:0, saut:0, sautT:0, spin:0, spinDir:1, choc:0, dir:0, glisse:0,
            fini:false, temps:0, annonce:"", annonceT:0, roues:null};
  }
  S.jeu = {id:"rallye", phase:"decompte", p:{b:voiture("b",-34), v:voiture("v",34)}, t:0, debut:performance.now(),
           cadeaux:RY_CADEAUX.map(function(c){ var p = RY_PISTE[c[0]]; return {x:p.x+p.nx*c[1], y:p.y+p.ny*c[1], t:0}; }),
           flaques:[], parts:[], textes:[], gagnant:null, ordre:[], secousse:0};
  montrer("rallye");
  var cv = $("cvRallye"), ctx = cv.getContext("2d"), g0 = gen, last = null, dernierFeu = -1;
  var traces = document.createElement("canvas"); traces.width = 1600; traces.height = 900;
  var C = {b:couleur("--bleu")||"#2fa8ff", v:couleur("--violet")||"#b84dff", or:couleur("--or")||couleur("--orr")||"#e7c27d"};
  RY_POL = {txt:couleur("--text")||"Sora, system-ui, sans-serif", titre:couleur("--display")||"Georgia, serif"};
  ryMoteurs(true);
  function boucle(now){
    if(g0!==gen){ ryMoteurs(false); return; }
    var J = S.jeu, dt = last===null ? 0 : Math.min(0.05, (now-last)/1000); last = now;
    var r = Math.min(window.devicePixelRatio||1, 1.5), w = Math.max(320, Math.round(cv.clientWidth*r)), h = Math.max(200, Math.round(cv.clientHeight*r));
    if(cv.width!==w || cv.height!==h){ cv.width = w; cv.height = h; }
    var e = (now-J.debut)/1000;
    if(J.phase==="decompte"){
      var feu = Math.min(3, Math.floor(e));
      if(feu!==dernierFeu){ dernierFeu = feu; bip(feu<3 ? 520 : 1040, feu<3 ? 0.18 : 0.4, 0.07); }
      J.feu = feu;
      if(e>=3){ J.phase = "course"; diffuser(); }
    }
    if(J.phase!=="decompte"){ J.t += dt; ryMaj(J, dt, traces); }
    ryMajMoteurs(J);
    ryDessiner(ctx, J, w, h, now, traces, C);
    requestAnimationFrame(boucle);
  }
  requestAnimationFrame(boucle);
}

/* point de piste le plus proche, cherché autour du précédent */
function ryProche(p){
  var best = p.idx, bd = 1e9;
  for(var k=-14;k<=14;k++){
    var i = (p.idx+k+RY_N)%RY_N, q = RY_PISTE[i], d = (p.x-q.x)*(p.x-q.x)+(p.y-q.y)*(p.y-q.y);
    if(d<bd){ bd = d; best = i; }
  }
  return best;
}
function ryDansZone(idx, debut, long){ var d = (idx-debut+RY_N)%RY_N; return d>=0 && d<long; }
function ryTour(p){ return Math.max(1, Math.min(RY.TOURS, Math.floor(p.prog/RY_N)+1)); }
function ryRang(J, s){ var o = J.p[autre(s)], p = J.p[s]; if(p.fini || o.fini) return J.ordre.indexOf(s)>=0 ? J.ordre.indexOf(s)+1 : 2; return p.prog>=o.prog ? 1 : 2; }

function ryMaj(J, dt, traces){
  var tx = traces.getContext("2d");
  ["b","v"].forEach(function(s){
    var p = J.p[s], o = J.p[autre(s)];
    var enCourse = J.phase==="course" && !p.fini;
    var volant = enCourse ? Math.max(-1, Math.min(1, DIRK[s]+DIRM[s])) : 0;
    p.dir += (volant-p.dir)*Math.min(1, dt*8);   /* volant progressif : conduite plus douce */
    /* nitro */
    var veut = enCourse && (NITK[s] || NITM[s]);
    if(veut && (p.nitroOn ? p.nitro>0 : p.nitro>8)){ if(!p.nitroOn) bip(300,0.12,0.04); p.nitroOn = true; p.nitro = Math.max(0, p.nitro-RY.NITRO_CONSO*dt); }
    else { p.nitroOn = false; p.nitro = Math.min(100, p.nitro+RY.NITRO_RECH*dt); }
    /* vitesse visée : un petit coup de pouce pour celui qui est loin derrière */
    var rattrape = (o.prog-p.prog > RY_N*0.12) ? 1.06 : 1;
    var cible = !enCourse ? 0 : (p.boost>0 ? RY.VBOOST : (p.nitroOn ? RY.VNITRO : RY.VMAX))*rattrape;
    var fx = Math.cos(p.a), fy = Math.sin(p.a);
    var vf = p.vx*fx+p.vy*fy, vl = -p.vx*fy+p.vy*fx;
    if(p.spin>0){ p.spin -= dt; p.a += p.spinDir*11*dt; vf *= Math.exp(-1.6*dt); }
    else {
      var prise = 0.45+0.55*Math.min(1, Math.abs(vf)/150);   /* une mini-voiture tourne même au ralenti : on ne reste jamais coincé */
      p.a += p.dir*RY.VIRAGE*dt*prise*(p.saut>0 ? 0.25 : 1);
      vf += (cible-vf)*(1-Math.exp(-(cible>vf ? RY.ACC*(p.boost>0 ? 1.8 : 1) : 1.4)*dt));
    }
    vl *= Math.exp(-(p.spin>0 ? RY.GRIP_SPIN : (p.saut>0 ? 0.6 : RY.GRIP))*dt);
    p.glisse = Math.abs(vl);
    fx = Math.cos(p.a); fy = Math.sin(p.a);
    p.vx = fx*vf - fy*vl; p.vy = fy*vf + fx*vl;
    var ax = p.x, ay = p.y;
    p.x += p.vx*dt; p.y += p.vy*dt;
    /* progression sur la piste */
    var avant = p.idx, ni = ryProche(p), delta = ni-avant;
    if(delta>RY_N/2) delta -= RY_N; if(delta<-RY_N/2) delta += RY_N;
    var progAvant = p.prog;
    p.idx = ni; p.prog += delta;
    var c = RY_PISTE[ni];
    p.d = (p.x-c.x)*c.nx + (p.y-c.y)*c.ny;
    /* aide discrète près du bord : la voiture se redresse dans l'axe de la piste avant de toucher */
    var bord = (Math.abs(p.d)-(RY.LIM-26))/26;
    if(bord>0 && p.saut<=0 && p.spin<=0){
      var sgb = p.d>0 ? 1 : -1, vout = (p.vx*c.nx+p.vy*c.ny)*sgb;
      if(vout>0){
        var axe0 = Math.atan2(c.ty, c.tx) - p.a; while(axe0>Math.PI) axe0 -= 2*Math.PI; while(axe0<-Math.PI) axe0 += 2*Math.PI;
        if(Math.abs(axe0)<Math.PI/2) p.a += axe0*Math.min(1, dt*5*bord);
        var fr = Math.min(1, dt*7*bord); p.vx -= c.nx*sgb*vout*fr; p.vy -= c.ny*sgb*vout*fr;
      }
    }
    /* bordures : on glisse dessus */
    if(Math.abs(p.d)>RY.LIM){
      var sg = p.d>0 ? 1 : -1, trop = p.d - sg*RY.LIM;
      p.x -= c.nx*trop; p.y -= c.ny*trop; p.d = sg*RY.LIM;
      var vn = p.vx*c.nx + p.vy*c.ny;
      if(vn*sg>0){
        /* on glisse le long de la bordure (petit rebond seulement), et la voiture se remet dans l'axe de la piste */
        p.vx -= c.nx*vn*1.15; p.vy -= c.ny*vn*1.15;
        var imp = Math.abs(vn);
        p.vx *= imp>160 ? 0.9 : 0.985; p.vy *= imp>160 ? 0.9 : 0.985;
        var axe = Math.atan2(c.ty, c.tx) - p.a; while(axe>Math.PI) axe -= 2*Math.PI; while(axe<-Math.PI) axe += 2*Math.PI;
        if(Math.abs(axe)<Math.PI/2) p.a += axe*Math.min(1, dt*6);
        if(imp>150 && p.choc<=0){ p.choc = 0.25; J.secousse = Math.max(J.secousse, Math.min(1, imp/400)); bip(95,0.12,0.07); ryEtincelles(J, p.x+c.nx*sg*14, p.y+c.ny*sg*14, 10); }
      }
    }
    /* obstacles posés sur la route : on rebondit dessus */
    if(p.saut<=0) RY_OBST.forEach(function(ob){
      var dx = p.x-ob[0], dy = p.y-ob[1], d = Math.hypot(dx, dy), mini = ob[2]+16;
      if(d<mini && d>0.01){
        var ux = dx/d, uy = dy/d; p.x = ob[0]+ux*mini; p.y = ob[1]+uy*mini;
        var vn2 = p.vx*ux+p.vy*uy;
        if(vn2<0){ p.vx -= ux*vn2*1.5; p.vy -= uy*vn2*1.5; p.vx *= 0.8; p.vy *= 0.8;
          if(p.choc<=0){ p.choc = 0.3; J.secousse = Math.max(J.secousse, 0.6); bip(140,0.14,0.08); bip(90,0.2,0.06); ryEtincelles(J, ob[0]+ux*ob[2], ob[1]+uy*ob[2], 12); } }
      }
    });
    p.choc = Math.max(0, p.choc-dt);
    /* accélérateurs dorés */
    if(p.saut<=0 && Math.abs(p.d)<RY.DEMI*0.72 && RY_BOOSTS.some(function(b){ return ryDansZone(ni, b-3, 20); })){
      if(p.boost<0.6){ bip(660,0.1,0.05); plus_tard(function(){ bip(990,0.16,0.05); }, 70); }
      p.boost = 0.9;
    }
    p.boost = Math.max(0, p.boost-dt);
    /* tremplins : on décolle si on passe la planche assez vite */
    if(p.saut>0){ p.saut -= dt; if(p.saut<=0){ ryFumee(J, p.x, p.y, 8, "rgba(230,220,210,"); bip(120,0.12,0.08); } }
    else if(RY_TREMPLINS.some(function(t){ return ryDansZone(t, avant, ((ni-avant+RY_N)%RY_N)+1) && ((ni-avant+RY_N)%RY_N)<RY_N/2 && ni!==avant; }) && Math.abs(p.d)<RY.DEMI && vf>160){
      p.sautT = p.saut = 0.42+vf/1500; bip(440,0.1,0.05); plus_tard(function(){ bip(700,0.14,0.05); }, 60);
    }
    /* cadeaux bonus */
    J.cadeaux.forEach(function(g){
      if(g.t>0 || p.saut>0 || !enCourse) return;
      if((p.x-g.x)*(p.x-g.x)+(p.y-g.y)*(p.y-g.y) < 34*34){
        g.t = 7;
        var b = ["turbo","nitro","choco"][rnd(3)];
        if(b==="turbo") p.boost = 1.7;
        else if(b==="nitro") p.nitro = 100;
        else J.flaques.push({x:p.x-fx*52, y:p.y-fy*52, s:s, vie:14, age:0, r:30});
        J.textes.push({x:g.x, y:g.y-30, txt:RY_BONUS[b].txt, col:RY_BONUS[b].col, vie:1.6});
        bip(880,0.08,0.06); plus_tard(function(){ bip(1320,0.12,0.06); }, 80);
        ryConfettis(J, g.x, g.y, 14);
      }
    });
    /* flaques de chocolat : on part en tête-à-queue (pas sur sa propre flaque tant qu'elle est toute fraîche) */
    J.flaques.forEach(function(f){
      if(p.spin>0 || p.saut>0 || (f.s===s && f.age<1.4)) return;
      if((p.x-f.x)*(p.x-f.x)+(p.y-f.y)*(p.y-f.y) < f.r*f.r){
        p.spin = 0.85; p.spinDir = Math.random()<0.5 ? -1 : 1; f.vie = Math.min(f.vie, 0.6);
        bip(200,0.25,0.07); bip(150,0.3,0.05);
        J.textes.push({x:p.x, y:p.y-34, txt:"GLISSADE !", col:"#d9a06b", vie:1.2});
      }
    });
    /* traces de pneus quand ça dérape */
    var rx = p.x-fx*16, ry = p.y-fy*16;
    var roues = [{x:rx-fy*11, y:ry+fx*11}, {x:rx+fy*11, y:ry-fx*11}];
    if(p.roues && p.saut<=0 && (p.glisse>90 || p.spin>0 || (p.boost>0 && vf<RY.VMAX))){
      tx.strokeStyle = "rgba(14,8,6,"+Math.min(0.32, 0.1+p.glisse/900)+")"; tx.lineWidth = 4.5; tx.lineCap = "round";
      tx.beginPath(); for(var k=0;k<2;k++){ tx.moveTo(p.roues[k].x, p.roues[k].y); tx.lineTo(roues[k].x, roues[k].y); } tx.stroke();
      if(Math.random()<dt*14) ryFumee(J, rx, ry, 1, "rgba(210,205,200,");
    }
    p.roues = roues;
    if(p.nitroOn && Math.random()<dt*30) J.parts.push({x:rx-fx*10+(Math.random()-0.5)*6, y:ry-fy*10+(Math.random()-0.5)*6, vx:-fx*120, vy:-fy*120, vie:0.35, max:0.35, r:5, col:"rgba(120,200,255,", type:"fumee"});
    /* tours */
    var ta = Math.floor(progAvant/RY_N), tb = Math.floor(p.prog/RY_N);
    if(tb>ta && tb>=1 && !p.fini){
      if(tb>=RY.TOURS){ p.fini = true; p.temps = J.t; J.ordre.push(s); if(J.ordre.length===1) ryArrivee(J, s); }
      else { p.annonce = tb===RY.TOURS-1 ? "DERNIER TOUR !" : "TOUR "+(tb+1)+" / "+RY.TOURS; p.annonceT = 2.2; bip(880,0.1,0.05); plus_tard(function(){ bip(1320,0.16,0.05); }, 110); }
    }
    if(p.annonceT>0) p.annonceT -= dt;
  });
  /* contact entre les deux voitures : deux cercles chacune (avant / arrière) */
  var A = J.p.b, B = J.p.v;
  if(A.saut<=0 && B.saut<=0){
    var pire = null;
    [-12,12].forEach(function(ka){ [-12,12].forEach(function(kb){
      var ax = A.x+Math.cos(A.a)*ka, ay = A.y+Math.sin(A.a)*ka, bx = B.x+Math.cos(B.a)*kb, by = B.y+Math.sin(B.a)*kb;
      var dx = bx-ax, dy = by-ay, d = Math.hypot(dx, dy);
      if(d<2*RY.R && (!pire || d<pire.d)) pire = {d:d||0.01, dx:dx, dy:dy};
    }); });
    if(pire){
      var nx = pire.dx/pire.d, ny = pire.dy/pire.d, pen = (2*RY.R-pire.d)/2;
      A.x -= nx*pen; A.y -= ny*pen; B.x += nx*pen; B.y += ny*pen;
      var va = A.vx*nx+A.vy*ny, vb = B.vx*nx+B.vy*ny;
      if(va-vb>0){
        var ech = (va-vb)*0.9;
        A.vx -= nx*ech; A.vy -= ny*ech; B.vx += nx*ech; B.vy += ny*ech;
        if(!J.contactSon || J.t-J.contactSon>0.25){ J.contactSon = J.t; bip(110,0.15,0.08); ryEtincelles(J, (A.x+B.x)/2, (A.y+B.y)/2, 8); }
      }
    }
  }
  /* bonus, flaques, effets */
  J.cadeaux.forEach(function(g){ if(g.t>0) g.t -= dt; });
  J.flaques = J.flaques.filter(function(f){ f.age += dt; f.vie -= dt; return f.vie>0; });
  J.parts = J.parts.filter(function(q){ q.vie -= dt; q.x += q.vx*dt; q.y += q.vy*dt; q.vx *= Math.exp(-3*dt); q.vy *= Math.exp(-3*dt); if(q.type==="confetti"){ q.vy += 260*dt; q.rot += q.vr*dt; } return q.vie>0; });
  J.textes = J.textes.filter(function(t){ t.vie -= dt; t.y -= 26*dt; return t.vie>0; });
  J.secousse = Math.max(0, J.secousse-dt*3);
  /* les traces s'effacent doucement */
  J.efface = (J.efface||0)+dt;
  if(J.efface>0.2){ J.efface = 0; tx.save(); tx.globalCompositeOperation = "destination-out"; tx.fillStyle = "rgba(0,0,0,0.035)"; tx.fillRect(0,0,1600,900); tx.restore(); }
  if(J.phase==="course" && J.t>RY.LIMITE && !J.gagnant){ ryArrivee(J, J.p.b.prog>=J.p.v.prog ? "b" : "v", true); }
}
function ryEtincelles(J, x, y, n){ for(var i=0;i<n;i++){ var a = Math.random()*6.28, v = 120+Math.random()*260; J.parts.push({x:x, y:y, vx:Math.cos(a)*v, vy:Math.sin(a)*v, vie:0.3+Math.random()*0.25, max:0.55, type:"etincelle"}); } }
function ryFumee(J, x, y, n, col){ for(var i=0;i<n;i++){ var a = Math.random()*6.28, v = 20+Math.random()*50; J.parts.push({x:x, y:y, vx:Math.cos(a)*v, vy:Math.sin(a)*v, vie:0.5+Math.random()*0.4, max:0.9, r:6+Math.random()*8, col:col, type:"fumee"}); } }
function ryConfettis(J, x, y, n){
  var cols = ["#e7c27d","#ff4d6d","#2fa8ff","#b84dff","#ffffff","#4dff9a"];
  for(var i=0;i<n;i++){ var a = Math.random()*6.28, v = 80+Math.random()*260; J.parts.push({x:x, y:y, vx:Math.cos(a)*v, vy:Math.sin(a)*v-120, vie:1+Math.random()*0.8, max:1.8, type:"confetti", col:cols[rnd(cols.length)], rot:Math.random()*6, vr:(Math.random()-0.5)*14}); }
}
function ryArrivee(J, s, temps){
  J.gagnant = s; J.phase = "fini";
  var p = J.p[s], o = J.p[autre(s)];
  var ecart = Math.max(0.1, (p.prog-o.prog)*6/Math.max(220, Math.hypot(o.vx, o.vy)||220));
  bip(880,0.15,0.07); plus_tard(function(){ bip(1100,0.15,0.07); }, 150); plus_tard(function(){ bip(1320,0.4,0.07); }, 300);
  for(var k=0;k<6;k++) ryConfettis(J, 300+k*200, 120+(k%2)*80, 24);
  var detail = temps ? "Temps limite : "+S.noms[s]+" était devant" : S.noms[s]+" passe la ligne avec "+ecart.toFixed(1).replace(".",",")+" s d'avance";
  plus_tard(function(){ finManche(autre(s), detail); }, 3800);
}

/* ---------- Sons : deux petits moteurs ---------- */
var RY_MOT = null;
function ryMoteurs(on){
  if(RY_MOT){ RY_MOT.forEach(function(m){ try{ m.g.gain.setTargetAtTime(0, audio.currentTime, 0.05); m.o.stop(audio.currentTime+0.3); }catch(e){} }); RY_MOT = null; }
  if(!on || !audio || audio.state!=="running") return;
  try{
    RY_MOT = ["b","v"].map(function(s){
      var o = audio.createOscillator(), f = audio.createBiquadFilter(), g = audio.createGain();
      o.type = "sawtooth"; o.frequency.value = 90; f.type = "lowpass"; f.frequency.value = 700; g.gain.value = 0;
      o.connect(f); f.connect(g); g.connect(audio.destination); o.start();
      return {s:s, o:o, f:f, g:g};
    });
  }catch(e){ RY_MOT = null; }
}
function ryMajMoteurs(J){
  if(!RY_MOT){ if(audio && audio.state==="running" && J.phase!=="fini") ryMoteurs(true); return; }
  var t = audio.currentTime;
  RY_MOT.forEach(function(m){
    var p = J.p[m.s], vp = Math.min(1.6, Math.hypot(p.vx, p.vy)/RY.VMAX);
    var f = 85 + vp*150 + (J.phase==="decompte" ? 30+Math.random()*30 : 0);   /* petit moteur aigu de voiture miniature */
    m.o.frequency.setTargetAtTime(f*(m.s==="v" ? 1.07 : 1), t, 0.05);
    m.f.frequency.setTargetAtTime(p.nitroOn || p.boost>0 ? 1800 : 760, t, 0.08);
    m.g.gain.setTargetAtTime(J.phase==="fini" && vp<0.1 ? 0 : 0.012+vp*0.01, t, 0.08);
  });
}

/* ---------- Dessin ---------- */
function ryDessiner(ctx, J, w, h, now, traces, C){
  var bande = Math.round(h*0.085);
  var k = Math.min(w/1600, (h-bande)/900), ox = (w-1600*k)/2, oy = bande+(h-bande-900*k)/2;
  ctx.setTransform(1,0,0,1,0,0);
  var fond = ctx.createLinearGradient(0,0,0,h); fond.addColorStop(0, "#120a08"); fond.addColorStop(1, "#070404");
  ctx.fillStyle = fond; ctx.fillRect(0,0,w,h);
  var sx = J.secousse>0 ? (Math.random()-0.5)*J.secousse*7*k : 0, sy = J.secousse>0 ? (Math.random()-0.5)*J.secousse*7*k : 0;
  ctx.setTransform(k,0,0,k,ox+sx,oy+sy);
  /* le salon et la piste */
  if(ryPret("ry-salon")) ctx.drawImage(RY_IMG["ry-salon"], 0, 0, 1600, 900);
  else ryRepli(ctx);
  ctx.drawImage(traces, 0, 0, 1600, 900);
  var t = now/1000;
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  /* les flèches dorées respirent */
  RY_BOOSTS.forEach(function(b, i){
    var q = RY_PISTE[(b+5)%RY_N], a = 0.16+0.12*Math.sin(t*4+i);
    var g = ctx.createRadialGradient(q.x, q.y, 4, q.x, q.y, 70); g.addColorStop(0, "rgba(255,190,90,"+a+")"); g.addColorStop(1, "rgba(255,150,40,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q.x, q.y, 70, 0, 6.29); ctx.fill();
  });
  /* scintillement des guirlandes du sapin */
  for(var i=0;i<14;i++){
    var sd = Math.sin(i*91.7)*43758.5, u = sd-Math.floor(sd), v = (Math.sin(i*12.9)*9137.1)%1;
    var ang = u*6.283, rr = 30+Math.abs(v)*112, px = 735+Math.cos(ang)*rr, py = 420+Math.sin(ang)*rr, al = Math.max(0, Math.sin(t*2.2+i*1.7));
    var gl = ctx.createRadialGradient(px, py, 0, px, py, 9); gl.addColorStop(0, "rgba(255,225,160,"+(0.75*al)+")"); gl.addColorStop(1, "rgba(255,180,90,0)");
    ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(px, py, 9, 0, 6.29); ctx.fill();
  }
  ctx.restore();
  /* flaques de chocolat */
  J.flaques.forEach(function(f){
    var al = Math.min(1, f.age*4, f.vie*2), r = f.r*Math.min(1, 0.4+f.age*3);
    ctx.save(); ctx.globalAlpha = al; ctx.translate(f.x, f.y);
    var g = ctx.createRadialGradient(-r*0.2, -r*0.25, r*0.1, 0, 0, r);
    g.addColorStop(0, "#6b3a1c"); g.addColorStop(0.6, "#3e1d0c"); g.addColorStop(1, "rgba(40,18,8,0.9)");
    ctx.fillStyle = g; ctx.beginPath();
    for(var j=0;j<=18;j++){ var aa = j/18*6.283, rv = r*(0.86+0.14*Math.sin(aa*3+f.x)); ctx[j ? "lineTo" : "moveTo"](Math.cos(aa)*rv, Math.sin(aa)*rv*0.82); }
    ctx.fill();
    ctx.fillStyle = "rgba(255,230,200,0.35)"; ctx.beginPath(); ctx.ellipse(-r*0.3, -r*0.3, r*0.28, r*0.12, -0.5, 0, 6.29); ctx.fill();
    ctx.restore();
  });
  /* cadeaux bonus */
  J.cadeaux.forEach(function(g, i){
    if(g.t>0) return;
    var sc = 1+0.06*Math.sin(t*3+i), rot = Math.sin(t*1.3+i)*0.25;
    ctx.save(); ctx.translate(g.x, g.y);
    var hal = ctx.createRadialGradient(0,0,6,0,0,34); hal.addColorStop(0, "rgba(255,215,130,0.45)"); hal.addColorStop(1, "rgba(255,200,100,0)");
    ctx.fillStyle = hal; ctx.beginPath(); ctx.arc(0,0,34,0,6.29); ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.beginPath(); ctx.ellipse(5, 7, 17*sc, 15*sc, 0, 0, 6.29); ctx.fill();
    ctx.rotate(rot); ctx.scale(sc, sc);
    if(ryPret("ry-cadeau")) ctx.drawImage(RY_IMG["ry-cadeau"], -20, -20, 40, 40);
    else { ctx.fillStyle = "#8a0f1c"; ctx.fillRect(-14,-14,28,28); ctx.fillStyle = C.or; ctx.fillRect(-3,-14,6,28); ctx.fillRect(-14,-3,28,6); }
    ctx.restore();
  });
  /* voitures : celle qui est en l'air passe dessus */
  ["b","v"].sort(function(a, b){ return J.p[a].saut - J.p[b].saut; }).forEach(function(s){ ryVoiture(ctx, J, J.p[s], C, t); });
  /* particules */
  J.parts.forEach(function(q){
    var a = Math.max(0, q.vie/q.max);
    if(q.type==="etincelle"){ ctx.strokeStyle = "rgba(255,210,120,"+a+")"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x-q.vx*0.03, q.y-q.vy*0.03); ctx.stroke(); }
    else if(q.type==="confetti"){ ctx.save(); ctx.globalAlpha = Math.min(1, a*2); ctx.translate(q.x, q.y); ctx.rotate(q.rot); ctx.fillStyle = q.col; ctx.fillRect(-4,-2,8,4); ctx.restore(); }
    else { ctx.fillStyle = q.col+(a*0.4)+")"; ctx.beginPath(); ctx.arc(q.x, q.y, q.r*(1.6-a*0.6), 0, 6.29); ctx.fill(); }
  });
  /* textes flottants (bonus, glissades) et annonces des tours au-dessus des voitures */
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  J.textes.forEach(function(x){ ryTexte(ctx, x.txt, x.x, x.y, 22, x.col, Math.min(1, x.vie*2)); });
  ["b","v"].forEach(function(s){ var p = J.p[s]; if(p.annonceT>0) ryTexte(ctx, p.annonce, p.x, p.y-46, 26, C[s], Math.min(1, p.annonceT*2)); });
  /* vignette */
  ctx.setTransform(1,0,0,1,0,0);
  var vg = ctx.createRadialGradient(w/2, h*0.55, Math.min(w,h)*0.4, w/2, h*0.55, Math.max(w,h)*0.75);
  vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,0.5)");
  ctx.fillStyle = vg; ctx.fillRect(0,0,w,h);
  ryInterface(ctx, J, w, h, bande, C, t);
}
function ryTexte(ctx, txt, x, y, taille, col, alpha){
  ctx.save(); ctx.globalAlpha = alpha; ctx.font = "800 "+taille+"px "+RY_POL.txt;
  ctx.lineWidth = taille*0.22; ctx.strokeStyle = "rgba(0,0,0,0.75)"; ctx.lineJoin = "round"; ctx.strokeText(txt, x, y);
  ctx.fillStyle = col; ctx.fillText(txt, x, y); ctx.restore();
}
function ryVoiture(ctx, J, p, C, t){
  var n = "ry-voiture-"+p.s, z = p.saut>0 ? Math.sin(Math.PI*(1-p.saut/p.sautT)) : 0, sc = (1+z*0.32)*1.12;
  /* ombre portée (s'éloigne pendant le saut) */
  var om = RY_OMBRE[n];
  ctx.save(); ctx.translate(p.x+5+z*16, p.y+7+z*20); ctx.rotate(p.a); ctx.scale(1.12, 1.12); ctx.globalAlpha = 0.55-z*0.25;
  if(om){ var f = 72/RY_IMG[n].naturalWidth; ctx.drawImage(om.c, -36-om.m*f, -22-om.m*f, om.c.width*f, om.c.height*f); }
  else { ctx.fillStyle = "rgba(0,0,0,0.5)"; ctx.beginPath(); ctx.ellipse(0,0,32,18,0,0,6.29); ctx.fill(); }
  ctx.restore();
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a);
  /* anneau de couleur au sol : on reconnaît sa voiture de loin */
  if(z<0.1){ ctx.strokeStyle = C[p.s]; ctx.globalAlpha = 0.55; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 0, 46, 30, 0, 0, 6.29); ctx.stroke(); ctx.globalAlpha = 1; }
  ctx.scale(sc, sc);
  /* flammes de nitro / turbo */
  if(p.nitroOn || p.boost>0){
    var lg = 18+Math.random()*12+(p.boost>0 ? 10 : 0);
    [-6, 6].forEach(function(y){
      var g = ctx.createLinearGradient(-30, 0, -30-lg, 0);
      g.addColorStop(0, p.boost>0 ? "rgba(255,240,180,0.95)" : "rgba(200,240,255,0.95)");
      g.addColorStop(0.4, p.boost>0 ? "rgba(255,150,40,0.8)" : "rgba(70,160,255,0.75)");
      g.addColorStop(1, "rgba(255,80,0,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-29, y-4); ctx.quadraticCurveTo(-30-lg, y, -29, y+4); ctx.fill();
    });
  }
  if(ryPret(n)) ctx.drawImage(RY_IMG[n], -36, -22, 72, 44);
  else {
    ctx.fillStyle = C[p.s]; ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(-29,-15,58,30,8); else ctx.rect(-29,-15,58,30); ctx.fill();
    ctx.fillStyle = "#123"; ctx.fillRect(-12,-11,20,22); ctx.fillStyle = "#1c6b33"; ctx.beginPath(); ctx.arc(-3,0,8,0,6.29); ctx.fill();
  }
  ctx.restore();
}
function ryRepli(ctx){
  ctx.fillStyle = "#3b1c0e"; ctx.fillRect(0,0,1600,900);
  ctx.lineJoin = "round"; ctx.lineCap = "round";
  ctx.beginPath(); RY_PISTE.forEach(function(p, i){ ctx[i ? "lineTo" : "moveTo"](p.x, p.y); }); ctx.closePath();
  ctx.strokeStyle = "#e8e2da"; ctx.lineWidth = (RY.DEMI+13)*2; ctx.stroke();
  ctx.setLineDash([24,24]); ctx.strokeStyle = "#b3122f"; ctx.stroke(); ctx.setLineDash([]);
  ctx.strokeStyle = "#1c1c22"; ctx.lineWidth = RY.DEMI*2; ctx.stroke();
}
/* bandeau du haut : une carte par joueur (tour, place, nitro) et le chrono au centre ; feux du départ ; victoire */
function ryInterface(ctx, J, w, h, bande, C, t){
  var fs = Math.max(12, Math.round(Math.min(bande*0.36, w/52)));
  var police = RY_POL.txt, titre = RY_POL.titre;
  /* au centre du bandeau : le site affiche déjà la manche à gauche et les verres à droite */
  var m = Math.round(bande*0.14), ch = bande-2*m, cw = Math.min(w*0.24, fs*13), ecart = fs*3.4;
  ["b","v"].forEach(function(s){
    var p = J.p[s], x0 = s==="b" ? w/2-ecart-cw : w/2+ecart, gauche = s==="b";
    ctx.save();
    ctx.fillStyle = "rgba(12,8,10,0.72)"; ctx.strokeStyle = C[s]; ctx.lineWidth = Math.max(1.5, fs*0.08);
    ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(x0, m, cw, ch, ch/2); else ctx.rect(x0, m, cw, ch); ctx.fill(); ctx.stroke();
    ctx.textBaseline = "middle"; var cy = m+ch/2;
    /* pastille de place */
    var rang = ryRang(J, s), px = gauche ? x0+ch/2 : x0+cw-ch/2;
    ctx.fillStyle = rang===1 ? C.or : "rgba(255,255,255,0.18)"; ctx.beginPath(); ctx.arc(px, cy, ch*0.38, 0, 6.29); ctx.fill();
    ctx.fillStyle = rang===1 ? "#1a1206" : "#fff"; ctx.textAlign = "center"; ctx.font = "800 "+Math.round(fs*0.95)+"px "+police; ctx.fillText(rang===1 ? "1er" : "2e", px, cy+1);
    /* nom et tour */
    var tx = gauche ? x0+ch+fs*0.5 : x0+cw-ch-fs*0.5;
    ctx.textAlign = gauche ? "left" : "right";
    ctx.fillStyle = C[s]; ctx.font = "800 "+fs+"px "+police; ctx.fillText(S.noms[s]||"", tx, cy-fs*0.42);
    ctx.fillStyle = "rgba(255,255,255,0.9)"; ctx.font = "700 "+Math.round(fs*0.78)+"px "+police;
    ctx.fillText(p.fini ? "Arrivée !" : "Tour "+ryTour(p)+" / "+RY.TOURS, tx, cy+fs*0.52);
    /* jauge de nitro */
    var bw = cw*0.34, bh = Math.max(6, fs*0.42), bx = gauche ? x0+cw-bw-fs*0.7 : x0+fs*0.7, by = cy-bh/2;
    ctx.fillStyle = "rgba(255,255,255,0.12)"; ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(bx, by, bw, bh, bh/2); else ctx.rect(bx, by, bw, bh); ctx.fill();
    var gw = Math.max(bh, bw*p.nitro/100), gx = gauche ? bx : bx+bw-gw;
    var g = ctx.createLinearGradient(bx, 0, bx+bw, 0); g.addColorStop(0, "#5ad8ff"); g.addColorStop(1, p.nitroOn ? "#ffffff" : "#2f7dff");
    ctx.fillStyle = g; ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(gx, by, gw, bh, bh/2); else ctx.rect(gx, by, gw, bh); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.6)"; ctx.font = "700 "+Math.round(fs*0.55)+"px "+police; ctx.textAlign = "center"; ctx.fillText("NITRO", bx+bw/2, by-bh*0.9);
    ctx.restore();
  });
  /* chrono */
  ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(255,255,255,0.92)"; ctx.font = "600 "+Math.round(fs*1.05)+"px "+police;
  ctx.fillText(J.phase==="decompte" ? "3 tours" : ryTemps(J.t), w/2, bande/2);
  ctx.restore();
  /* feux de départ */
  if(J.phase==="decompte" || (J.phase==="course" && J.t<0.8)){
    var R = Math.min(w, h)*0.045, cx = w/2, cy = h*0.5, al = J.phase==="course" ? Math.max(0, 1-J.t/0.8) : 1;
    ctx.save(); ctx.globalAlpha = al;
    ctx.fillStyle = "rgba(10,8,8,0.85)"; ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(cx-R*4.3, cy-R*1.4, R*8.6, R*2.8, R*1.4); else ctx.rect(cx-R*4.3, cy-R*1.4, R*8.6, R*2.8); ctx.fill();
    for(var i=0;i<3;i++){
      var on = J.phase==="course" ? true : J.feu>i, vert = J.phase==="course";
      ctx.fillStyle = on ? (vert ? "#3dff7a" : "#ff3045") : "rgba(255,255,255,0.1)";
      if(on){ ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = R; }
      ctx.beginPath(); ctx.arc(cx+(i-1)*R*2.7, cy, R, 0, 6.29); ctx.fill(); ctx.shadowBlur = 0;
    }
    ctx.restore();
    if(J.phase==="course") ryTexteEcran(ctx, "PARTEZ !", w/2, h*0.5+R*2.8, fs*2.2, "#ffffff", al);
  }
  /* victoire */
  if(J.phase==="fini" && J.gagnant){
    ctx.save(); ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.fillRect(0, h*0.38, w, h*0.24); ctx.restore();
    ryTexteEcran(ctx, (S.noms[J.gagnant]||"")+" gagne le rallye !", w/2, h*0.5, fs*2.4, C[J.gagnant], 1);
  }
}
function ryTexteEcran(ctx, txt, x, y, taille, col, alpha){
  ctx.save(); ctx.globalAlpha = alpha; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = "italic 700 "+Math.round(taille)+"px "+RY_POL.titre;
  ctx.shadowColor = "rgba(0,0,0,0.8)"; ctx.shadowBlur = taille*0.3; ctx.fillStyle = col; ctx.fillText(txt, x, y); ctx.restore();
}
function ryTemps(t){ var mn = Math.floor(t/60), sc = t-mn*60; return mn+":"+(sc<10 ? "0" : "")+sc.toFixed(1).replace(".",","); }
