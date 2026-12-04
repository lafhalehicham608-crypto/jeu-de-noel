/* Le Jeu de Noël · Mini-jeu : Rallye du salon
   Mini-voitures de rallye vues de dessus, sur un circuit posé dans le salon de Noël (images rendues dans Blender :
   img/ry-salon, ry-voiture-b|v, ry-cadeau ; scènes blender/scene_rallye*.py, tracé blender/circuit_trace.py).
   3 tours, la voiture accélère seule : on tourne, on tient la nitro. Flèches dorées = accélérateur,
   planches en bois = tremplin, cadeaux = bonus (turbo, nitro pleine ou flaque de chocolat laissée derrière soi).
   Clavier TV (comme le Grand Prix) : Lui Q/D tourner, E nitro · Elle ←/→ tourner, ↓ nitro */
"use strict";
var RY = {
  TOURS:3, DEMI:64, LIM:60, LIMITE:150,
  VMAX:390, VNITRO:530, VBOOST:570, ACC:1.9,
  VIRAGE:3.5, GRIP:7.5, GRIP_SPIN:1.0,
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
})([5600,1180,5660,1177,5720,1174,5780,1171,5840,1168,5900,1165,5960,1163,6020,1160,6080,1158,6140,1156,6200,1154,6260,1151,6320,1150,6380,1148,6440,1146,6500,1144,6560,1143,6621,1141,6681,1139,6741,1138,6801,1137,6861,1135,6921,1134,6981,1133,7041,1132,7101,1130,7161,1129,7221,1128,7281,1127,7341,1127,7401,1126,7461,1125,7522,1124,7582,1124,7642,1123,7702,1122,7762,1122,7822,1121,7882,1121,7942,1120,8002,1120,8062,1120,8122,1119,8182,1119,8242,1119,8303,1119,8363,1119,8423,1119,8483,1119,8543,1119,8603,1119,8663,1119,8723,1120,8783,1120,8843,1120,8903,1121,8963,1121,9023,1121,9083,1122,9144,1122,9204,1123,9264,1123,9324,1124,9384,1124,9444,1125,9504,1125,9564,1126,9624,1127,9684,1127,9744,1128,9804,1129,9864,1130,9925,1131,9985,1132,10045,1133,10105,1134,10165,1136,10225,1137,10285,1139,10345,1140,10405,1142,10465,1144,10525,1146,10585,1148,10645,1150,10705,1153,10765,1155,10825,1158,10885,1161,10945,1164,11005,1167,11065,1170,11125,1174,11185,1177,11245,1181,11305,1186,11365,1190,11425,1195,11485,1200,11545,1205,11604,1211,11664,1216,11724,1222,11784,1229,11844,1235,11903,1240,11963,1246,12023,1252,12083,1258,12142,1264,12202,1270,12262,1276,12322,1282,12382,1288,12441,1295,12501,1302,12561,1309,12620,1316,12680,1323,12739,1331,12799,1339,12858,1348,12918,1357,12977,1366,13036,1377,13095,1388,13154,1399,13213,1411,13272,1424,13330,1438,13388,1453,13446,1469,13504,1486,13561,1505,13618,1525,13674,1546,13730,1568,13785,1593,13839,1619,13892,1647,13944,1677,13995,1709,14045,1742,14094,1777,14142,1813,14189,1851,14234,1890,14279,1930,14323,1971,14365,2014,14406,2058,14446,2103,14484,2149,14522,2196,14558,2244,14593,2293,14626,2343,14658,2394,14688,2446,14716,2499,14742,2553,14766,2608,14786,2665,14804,2722,14821,2780,14835,2838,14847,2897,14855,2956,14861,3016,14862,3076,14860,3136,14855,3196,14846,3256,14833,3314,14819,3373,14802,3430,14783,3487,14763,3544,14740,3599,14714,3654,14687,3708,14659,3761,14630,3813,14600,3865,14570,3917,14538,3968,14507,4019,14475,4070,14443,4121,14410,4171,14377,4222,14345,4272,14312,4323,14280,4373,14247,4424,14215,4475,14182,4525,14148,4575,14113,4623,14075,4670,14037,4716,13997,4761,13955,4804,13914,4848,13871,4890,13830,4934,13789,4978,13749,5023,13712,5070,13677,5119,13645,5170,13616,5222,13591,5277,13568,5333,13548,5389,13531,5447,13516,5505,13504,5564,13495,5623,13490,5683,13488,5743,13490,5803,13496,5863,13504,5922,13515,5981,13528,6040,13544,6098,13564,6155,13586,6210,13612,6265,13641,6317,13673,6368,13708,6417,13744,6465,13784,6510,13823,6556,13862,6601,13901,6647,13939,6694,13974,6743,14004,6794,14031,6848,14055,6903,14078,6959,14098,7015,14116,7073,14130,7131,14142,7190,14149,7250,14152,7310,14151,7370,14145,7430,14134,7489,14119,7547,14098,7603,14073,7658,14044,7710,14010,7760,13973,7807,13932,7851,13888,7892,13842,7930,13793,7966,13743,7998,13691,8028,13637,8056,13583,8082,13528,8105,13471,8125,13413,8140,13354,8151,13294,8160,13235,8166,13175,8171,13115,8175,13055,8178,12995,8180,12935,8181,12875,8182,12814,8182,12754,8183,12694,8182,12634,8182,12574,8181,12514,8180,12454,8178,12394,8176,12334,8174,12274,8172,12214,8169,12154,8166,12094,8163,12034,8160,11974,8157,11914,8153,11854,8150,11794,8146,11734,8142,11674,8138,11614,8133,11554,8129,11494,8124,11435,8119,11375,8115,11315,8110,11255,8105,11195,8100,11135,8096,11075,8091,11015,8088,10955,8084,10895,8081,10835,8078,10775,8075,10715,8073,10655,8070,10595,8066,10535,8062,10475,8058,10416,8052,10356,8046,10296,8038,10237,8029,10178,8018,10119,8005,10061,7991,10003,7974,9946,7955,9890,7934,9835,7910,9781,7883,9729,7853,9679,7820,9631,7784,9584,7746,9540,7705,9497,7664,9455,7621,9414,7577,9374,7532,9334,7487,9295,7441,9256,7395,9217,7349,9178,7304,9138,7259,9097,7215,9055,7172,9012,7130,8968,7090,8921,7051,8874,7015,8824,6981,8772,6951,8719,6923,8664,6898,8608,6877,8551,6858,8493,6841,8435,6826,8377,6813,8317,6802,8258,6794,8198,6787,8138,6782,8078,6779,8018,6778,7958,6778,7898,6780,7838,6784,7779,6790,7719,6798,7660,6809,7601,6822,7543,6837,7486,6854,7429,6873,7373,6895,7318,6919,7264,6947,7213,6977,7163,7011,7115,7047,7069,7086,7025,7127,6983,7170,6943,7214,6903,7260,6865,7306,6827,7353,6790,7400,6753,7447,6715,7494,6677,7540,6637,7585,6596,7629,6553,7671,6508,7711,6461,7749,6413,7784,6362,7817,6310,7846,6256,7872,6200,7896,6144,7916,6087,7935,6029,7951,5971,7966,5912,7980,5854,7993,5795,8004,5736,8015,5676,8025,5617,8034,5557,8042,5498,8049,5438,8056,5378,8062,5319,8068,5259,8073,5199,8078,5139,8082,5079,8086,5019,8089,4959,8092,4899,8095,4839,8097,4779,8099,4719,8101,4659,8102,4599,8103,4539,8104,4478,8104,4418,8105,4358,8105,4298,8104,4238,8104,4178,8103,4118,8102,4058,8101,3998,8100,3938,8099,3878,8098,3818,8096,3758,8095,3698,8094,3638,8093,3577,8092,3517,8090,3457,8089,3397,8087,3337,8085,3277,8082,3217,8080,3157,8077,3097,8073,3037,8069,2977,8065,2917,8060,2858,8054,2798,8048,2738,8041,2679,8034,2619,8025,2560,8015,2501,8005,2442,7993,2383,7980,2325,7966,2267,7950,2209,7933,2152,7913,2096,7892,2041,7869,1986,7843,1933,7815,1882,7785,1831,7752,1783,7717,1735,7680,1690,7640,1646,7600,1603,7557,1562,7513,1523,7468,1484,7422,1448,7374,1412,7326,1378,7276,1346,7226,1314,7174,1284,7122,1256,7070,1228,7016,1202,6962,1177,6907,1154,6852,1131,6796,1110,6740,1091,6683,1073,6626,1056,6568,1041,6510,1028,6451,1016,6392,1007,6333,1000,6273,995,6214,993,6154,993,6093,996,6033,1000,5974,1007,5914,1016,5854,1026,5795,1038,5736,1052,5678,1066,5620,1083,5562,1100,5504,1119,5447,1139,5391,1160,5334,1182,5278,1205,5223,1230,5168,1255,5114,1282,5060,1310,5007,1340,4955,1371,4903,1403,4852,1436,4803,1472,4754,1509,4707,1549,4662,1591,4619,1636,4580,1684,4542,1733,4508,1784,4476,1836,4447,1889,4419,1943,4393,1998,4368,2053,4344,2109,4322,2165,4299,2219,4273,2272,4245,2323,4214,2373,4180,2421,4144,2468,4107,2514,4068,2559,4028,2601,3985,2640,3939,2677,3892,2710,3842,2741,3790,2768,3737,2793,3682,2815,3626,2835,3570,2854,3512,2871,3455,2884,3396,2895,3337,2900,3277,2903,3217,2905,3157,2908,3097,2911,3037,2916,2977,2922,2918,2930,2858,2941,2799,2954,2740,2971,2683,2991,2626,3013,2570,3037,2515,3061,2460,3085,2405,3110,2350,3136,2296,3161,2242,3188,2188,3215,2134,3244,2081,3273,2029,3303,1977,3334,1925,3367,1875,3401,1825,3436,1777,3473,1729,3511,1683,3551,1638,3593,1595,3636,1554,3682,1515,3729,1478,3779,1444,3830,1412,3883,1383,3937,1357,3992,1334,4049,1313,4106,1295,4164,1279,4222,1265,4281,1254,4341,1244,4400,1236,4460,1229,4520,1223,4579,1219,4639,1215,4699,1212,4759,1209,4819,1207,4880,1205,4940,1203,5000,1202,5060,1200,5120,1199,5180,1197,5240,1195,5300,1193,5360,1191,5420,1189,5480,1186,5540,1183]);
var RY_N = RY_PISTE.length;
var RY_BOOSTS = [108, 352, 527], RY_TREMPLINS = [229, 444], RY_CADEAUX = [[171,-26],[298,24],[406,-22],[591,26]];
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
  S.jeu = {id:"rallye", phase:"decompte", p:{b:voiture("b",-30), v:voiture("v",30)}, t:0, debut:performance.now(),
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
    p.dir += (volant-p.dir)*Math.min(1, dt*12);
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
    /* bordures : on rebondit dessus */
    if(Math.abs(p.d)>RY.LIM){
      var sg = p.d>0 ? 1 : -1, trop = p.d - sg*RY.LIM;
      p.x -= c.nx*trop; p.y -= c.ny*trop; p.d = sg*RY.LIM;
      var vn = p.vx*c.nx + p.vy*c.ny;
      if(vn*sg>0){
        p.vx -= c.nx*vn*1.45; p.vy -= c.ny*vn*1.45;
        var imp = Math.abs(vn);
        p.vx *= imp>120 ? 0.8 : 0.94; p.vy *= imp>120 ? 0.8 : 0.94;
        if(imp>90 && p.choc<=0){ p.choc = 0.25; J.secousse = Math.max(J.secousse, Math.min(1, imp/400)); bip(95,0.12,0.07); ryEtincelles(J, p.x+c.nx*sg*14, p.y+c.ny*sg*14, 10); }
      }
    }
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
