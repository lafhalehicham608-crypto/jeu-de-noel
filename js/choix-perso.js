/* Le Jeu de Noël · Écran de choix des personnages (accueil, modèle 2 « Personnages »), façon jeu vidéo.
   Chaque côté a sa fiche (P1 / P2) et une case « + » pour changer de personnage :
     Elle : impossible, il n'y a qu'elle (petite blague privée).
     Lui  : le menu des 100 e-boys (sur 1000), dessinés ici en SVG ; le choix remplace la silhouette (gardé sur cette télé).
   Les e-boys sont inventés : prénoms tirés d'une liste fixe, rien de réel. */
"use strict";

/* ---------- Fiches des deux joueurs ---------- */
/* La fiche d'Elle (prénom, âge, description) est CHIFFRÉE (CP_PACK, clé tirée du code d'accès) : le dépôt est public.
   Sans le code d'accès, on voit une fiche neutre « Elle ». */
var CP_FICHES = {
  v:{nom:"Elle", age:"", classe:"Joueuse 2",
     desc:"La joueuse 2. Ses infos sont cachées derrière le code d'accès.",
     stats:[["Charme",100],["Piquant",97],["Mauvaise foi",92]], coup:""},
  b:{nom:"Hicham", age:"", classe:"Boss final 👑",
     desc:"Le seul, l'unique. Personnage principal, ne se remplace pas… en théorie.",
     stats:[["Rizz",100],["Patience",64],["Mauvaise foi",95]], coup:"Le « c'est toi qui as triché »"}
};
var CP_MSG_ELLE = ["Impossible de choisir un autre personnage.", "Il n'y en a qu'une dans le cœur de Hicham."];
var CP_PACK = {"iv":"mCfmaeB2un6qCKK6","ct":"nAfwBvv3CYxLoys0EbCfiqJUGlcxexNg0/glOdFY5NXQFYCDdfvp0oVH+xyY0nOMhcchkYmtdz0Ie0WeV8cCQpFO5/dFmfdcxPiw+ZJ3uBJuBY/1/rMJ8hmsyjaVNyoaxQOfFhSCa8WsCpkg35R8fV+oGAf9aCJvgiu57SCSnj2t0JsimX7gLPg5bBBqQh8e5wWpP2e2Z9gdpIRAv4wKTTwHfsdIJRCeriSoPO3NLYMVU60pcGAsz7UNDts2mBVoRu3kNooJsF2tegvIQKoqVHDA4rHhiAvNo4of6gaU1tI3NGDHZ6PYz5Tn83pogFXvyvEnShFeWakPW/f6g7LcQy2D2nJ4Dy8McsV2xbM+GOuOnMnloEIbi/Voedy36KP+2oREkyQnXfVPL2BGp0W+L96GXqLXO6UzPZu8jimrF8lk8HgmWlvvZPevkwLdL0Qfp1NGb6uSQt7QLgMq1Z4OrVVwGUIU5xigYDoxioBsp96ItKZsfxEIEc951HzWLk2Rp2lTPwxI38PlYx0WLJCDMCr0me4r2yX32lEah6gqWf4JVoj9/cpsa1S0ORcTBNuVBKJCn6UFC3jo+yPXvPCEURiVyBcxKoLSZZsbX4BGe0X7JuSwfWNAbzPYEY+eAmzQDhNRWIc2PtGChn3Zw/oC89M21HzcU/aEF/goRLcNzrGxZclOGfcqj1U78V9Ywl3NvQCrvAEZnXwTck0RKdomv0CQlLBc433y11AbT6QdQf04AKRkUj1aBkWNwa6tNhfJyUSHHo0ILCiekc2N+ziw567gvqTlJWO/WbEHXgHHUEjScroYfzSPdhpC2R+whQ8Xtg8Q8WeJ2MDhrLHnSXeMx3NOeOkJrbmHYvlksXdsPfJHsTi81QiduSBAdV4rgwki1GTAkQaXfLpFO9myxrHYInD9kNmhph2cGsVJ03X3nBcn8AWcNJdMw0dNlnR0NWrkqHYlZwuSlMU6ZIUKtuA899jPHJ5BgmN4T5mjwm6KamClt/V6rueMg1FgEAW4ovoxEgjtQR4GRyTmW8wClUN76IISee1R+E6ADoEWaPso74uU8afA5A2bBdYZMwrXCyOS9WHwTBoRyHKnEN2ZNlxKrcIdx2v77ktil3UsGXwpMA8ZMpIwu1gTx/84zi626EGowwAJ7vD0ig9Oauy0rJHUcXMzY8VrENsnKiYDxj1LwpRoh1Od6GB9jGAFV8dGP50Fshu3UbrdkgxBxKkGuMaW8VvRq7jA95ZrA3l5xzVdvolCGnO1IHK0I0fyLh2O9y68PWZ/1DThVU3BPHpLQYCbG0n4VEvHcDhoo6uFEfPDXXgeMmYqbYxnRJaZze8/NNIt2DWQ8kjHT0oPlo3/CG0URWSmSv2y4Ut+nxzE4Jt7iGB1SvPiypYY6+HAqNqmvkdUZgSXlaNgNBK27xJHPFbhVLGRYO1DLHq7u6aNMWi+9Lk27FV02N1fSnq9AmFuXe79r62va05WXQXwa3tRdDUfccDKYMZVZdGpPLY/rWRiiYRIytlBKDtejpTn3GmSDoOMWGbQxN/eLNlVyt3EjqCzVwEHWhqh/nA="};
var CP_PACK_OUVERT = false;
var CP_QUALITES = []; /* « ses autres qualités » (fiche de Lui) : chiffrées aussi */
function cpT(s){ return String(s).replace(/\{FM\}/g, CP_FICHES.v.nom.toUpperCase()).replace(/\{F\}/g, CP_FICHES.v.nom); }
function cpOuvrirPack(){
  if(CP_PACK_OUVERT || typeof CLE==="undefined" || !CLE || !window.crypto || !crypto.subtle) return;
  var b64 = function(t){ return Uint8Array.from(atob(t), function(c){ return c.charCodeAt(0); }); };
  crypto.subtle.digest("SHA-256", new TextEncoder().encode("cp:"+CLE))
    .then(function(h){ return crypto.subtle.importKey("raw", h, "AES-GCM", false, ["decrypt"]); })
    .then(function(k){ return crypto.subtle.decrypt({name:"AES-GCM", iv:b64(CP_PACK.iv)}, k, b64(CP_PACK.ct)); })
    .then(function(buf){
      var d = JSON.parse(new TextDecoder().decode(buf));
      if(d.v) CP_FICHES.v = d.v;
      if(d.msg) CP_MSG_ELLE = d.msg;
      if(d.qualites) CP_QUALITES = d.qualites;
      CP_PACK_OUVERT = true;
      cpRendreFiches();
    }).catch(function(){});
}

/* ---------- Petit générateur aléatoire à graine (les e-boys restent les mêmes à chaque ouverture) ---------- */
function cpAlea(graine){ var a = graine>>>0; return function(){ a = (a + 0x6D2B79F5)>>>0; var t = a; t = Math.imul(t ^ t>>>15, t | 1); t ^= t + Math.imul(t ^ t>>>7, t | 61); return ((t ^ t>>>14)>>>0)/4294967296; }; }
function cpPick(r, a){ return a[Math.floor(r()*a.length)]; }
function cpEntre(r, a, b){ return a + Math.floor(r()*(b-a+1)); }

var CP_PRENOMS = ["Kenzo","Noé","Ilyes","Sami","Yanis","Nolan","Elias","Malik","Liam","Ethan","Gabriel","Raphaël","Louis","Arthur","Jules",
  "Paul","Victor","Maxime","Antoine","Baptiste","Clément","Damien","Dylan","Kévin","Jordan","Steven","Anthony","Florian","Quentin","Romain",
  "Valentin","Corentin","Thibault","Benjamin","Samuel","Matteo","Nino","Timéo","Evan","Sacha","Marius","Gaspard","Léon","Oscar","Milo",
  "Côme","Basile","Augustin","Nils","Axel","Loris","Kylian","Lenny","Esteban","Diego","Marco","Luca","Amine","Anis","Ayoub",
  "Driss","Farid","Hamza","Idriss","Imran","Ismaël","Jalil","Kaïs","Khalil","Lyes","Marwan","Nassim","Nabil","Omar","Othmane",
  "Reda","Riad","Salim","Selim","Tarik","Walid","Yacine","Younes","Zakaria","Zayn","Wassim","Moussa","Ibrahim","Mamadou","Ousmane",
  "Kenji","Hiro","Dimitri","Ivan","Björn","Sven","Jasper","Finn","Kai","Logan"];
var CP_SUFFIXES = [".wav","_off",".exe","999","_nocturne",".mp3","_lpb","_x",".zip","_sad","_officiel","_2am"];
var CP_VILLES = ["Paris","Lyon","Marseille","Lille","Bordeaux","Nantes","Toulouse","Nice","Bruxelles","Genève","Casablanca","Montréal","Rennes","Strasbourg","Montpellier","Grenoble"];
var CP_STATUTS = ["Vu ✓✓ il y a 3 semaines","En attente depuis 2024","Bloqué 🚫","Ghosté 👻","Archivé 🗄️","En sourdine 🔕","Dans les demandes de messages","Laissé en vu, avec un cœur","Mis en « amis proches »… lui seul","Supprimé, puis re-suivi, puis supprimé"];
var CP_TYPES = [
  ["Rappeur SoundCloud","🎤",["A 14 auditeurs mensuels, dont 12 comptes à lui.","Rime « {F} » avec « éternel » depuis deux ans.","Son prochain son sort « bientôt ». Depuis 2023."],"Le freestyle en vocal de 4 minutes"],
  ["Gamer","🎮",["4 ms de ping, 0 ms de conversation.","Lui dédie chaque top 1. Elle n'a jamais regardé.","Mode classé activé, mode romantique en maintenance."],"Le « gg » après chaque message"],
  ["Skateur","🛹",["Fait des ollies devant chez elle, « par hasard ».","Plus de bleus sur les genoux que de réponses."],"Le kickflip raté mais assumé"],
  ["Gymbro","💪",["47 selfies miroir envoyés, 0 réponse.","Ne saute jamais le leg day, saute toujours les vus."],"Le biceps contracté en story"],
  ["Poète torturé","🖋️",["Écrit des alexandrins sur ses yeux, à 3 h du matin.","Son carnet s'appelle « {F}, tome 4 »."],"La métaphore incompréhensible"],
  ["TikTokeur","📱",["Lui a fait un edit avec 9 transitions et du slowed reverb.","Suit toutes les tendances, sauf celle de répondre."],"La danse tendance, en retard d'un mois"],
  ["DJ de chambre","🎧",["A fait une playlist « pour elle » de 6 heures.","Mixe ses sentiments avec beaucoup trop de basses."],"Le drop émotionnel"],
  ["Mannequin Vinted","🧥",["Pose avec sa veste à 12 € comme si c'était du Prada.","4,9 étoiles sur Vinted, 0 dans son cœur."],"La pose contre un mur gris"],
  ["Crypto bro","📈",["Lui a promis une Lambo. A acheté du Dogecoin.","Son portefeuille est dans le rouge, comme ses chances."],"Le « on est early »"],
  ["Guitariste","🎸",["Connaît trois accords et les joue tous pour elle.","Sort la guitare à chaque soirée. Personne n'a demandé."],"La sérénade en bas de l'immeuble"],
  ["Streamer","🎥",["A mis son prénom en titre de live. 3 viewers.","Objectif de subs : un dîner avec elle."],"Le « merci pour le follow »"],
  ["Footeux","⚽",["Fait un cœur vers des tribunes vides après chaque but.","Plus de cartons rouges que de rendez-vous."],"La célébration à genoux"],
  ["Photographe argentique","📷",["Dit que la lumière est « parfaite » sur elle. Il a raison.","Développe ses photos et ses sentiments à la main."],"Le « reste comme ça, bouge pas »"],
  ["Barista","☕",["Écrit son prénom sur le gobelet avec un cœur. Toujours mal orthographié.","Lui offre un latte. Elle boit du thé."],"Le cœur en mousse de lait"],
  ["Motard","🏍️",["Fait « vroum » en bas de chez elle à minuit.","A deux casques. Le deuxième attend toujours."],"La roue arrière pour personne"],
  ["Mystérieux","🖤",["Ne parle pas. Ne sourit pas. Like tout à 4 h du matin.","Sa bio : « … ». C'est tout."],"Le regard dans le vide"],
  ["Cuisto","🍳",["Lui a proposé des carbonaras. À la crème. Bloqué direct.","Cuisine des pâtes « à l'italienne » avec du ketchup."],"Le plat signature immangeable"],
  ["Tatoueur","✒️",["Veut lui tatouer « éternel » en police gothique.","A déjà dessiné le croquis. Sans qu'on lui demande."],"Le flash gratuit, juste pour elle"],
  ["Danseur","🕺",["Fait un pas de danse dès qu'elle passe. Elle ne passe plus.","Son moonwalk recule plus vite que ses chances."],"Le moonwalk de la honte"],
  ["Influenceur parfum","🧴",["A 43 parfums et ne sait toujours pas lequel elle préfère.","Code promo : {FM}10. Personne ne l'utilise."],"Le « tu sens ça ? »"]
];
var CP_RARETES = [["commun","Commun"],["rare","Rare"],["epique","Épique"],["legende","Légendaire"]];
/* les 3 légendaires ont un titre */
var CP_TITRES = ["le Roi du Vu","l'Éternel Ami","le Dernier Espoir"];

var CP_PEAUX = ["#f3d1b5","#e8b892","#d39b72","#b97d55","#8f5a3a","#6b3f27"];
var CP_CHEVEUX = ["#15100e","#2b1b12","#4a2e1c","#7a5230","#c9a06a","#e9e2d6","#e86aa5","#5b8cff","#7ce0b0","#b0b6c4","#a64bff","#ff6a3d"];
var CP_HAUTS = ["#141418","#2b2b35","#6b6f7a","#8e7cc3","#c9b79c","#2f6b4f","#9b2335","#1f3a68","#e6e2da","#3a2a4d","#d98c3a","#4a5a2a"];
var CP_BAS = ["#1c2b4a","#121317","#3d4a5e","#a08b6a","#5b5e64","#2a2a2a","#556b2f"];
var CP_CHAUSS = ["#f4f4f4","#121212","#c0392b","#e7c27d","#3a6ea5","#f4f4f4"];

/* ---------- E-boys personnalisés (prénom, photo, infos) ----------
   L'outil « ✏️ Modifier » a été ouvert temporairement (v124 à v126), puis retiré à la demande (v127).
   Les modifs déjà faites restent affichées : elles sont dans CE navigateur (localStorage "jdn-eboys-perso"),
   jamais en ligne ni dans le dépôt public.
   CP_EDIT_ON = true remet les boutons de modification (crayons, « ✏️ Modifier », badge). */
var CP_EDIT_ON = false;
function cpSlug(s){ return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9_.]/g,""); }
function cpPersoLire(){ try{ return JSON.parse(localStorage.getItem("jdn-eboys-perso")||"{}")||{}; }catch(e){ return {}; } }
function cpPersoEcrire(x){ try{ localStorage.setItem("jdn-eboys-perso", JSON.stringify(x)); return true; }catch(e){ return false; } }
/* champs texte modifiables d'un e-boy (le prénom, la photo et les stats sont traités à part) */
var CP_ED_TEXTES = [["pseudo","Pseudo",24],["age","Âge",2],["ville","Ville",22],["ic","Emoji",4],["type","Type",26],["titre","Titre",26],
                    ["phrase","Sa phrase",120],["coup","Coup spécial",60],["statut","Statut",40]];
function cpPersoAppliquer(liste){
  var P = cpPersoLire();
  liste.forEach(function(e){
    e.orig = {nom:e.nom, pseudo:e.pseudo, rar:e.rar, stats:e.stats.map(function(x){ return x[1]; })};
    CP_ED_TEXTES.forEach(function(c){ e.orig[c[0]] = String(e[c[0]]); });
    var p = P[e.n]; if(!p) return;
    e.nomOrigine = e.nom;
    if(p.nom){ e.nom = p.nom; e.pseudo = "@"+(cpSlug(p.nom)||"eboy")+e.suf; }
    CP_ED_TEXTES.forEach(function(c){ if(p[c[0]]!=null) e[c[0]] = c[0]==="age" ? (+p[c[0]]||e[c[0]]) : p[c[0]]; });
    if(p.rar!=null) e.rar = p.rar;
    if(p.stats) e.stats = e.stats.map(function(x, i){ return [x[0], p.stats[i]!=null ? p.stats[i] : x[1]]; });
    if(p.photo) e.photo = p.photo;
  });
}
/* photo choisie → petite image carrée (pour ne pas remplir la mémoire du navigateur) */
function cpPhotoReduire(fichier){
  return new Promise(function(ok, ko){
    if(!fichier || !/^image\//.test(fichier.type)) return ko(new Error("pas une image"));
    var url = URL.createObjectURL(fichier), im = new Image();
    im.onload = function(){
      var cote = 360, c = document.createElement("canvas"); c.width = cote; c.height = Math.round(cote*1.25);
      var x = c.getContext("2d"), k = Math.max(c.width/im.width, c.height/im.height), w = im.width*k, h = im.height*k;
      x.fillStyle = "#111"; x.fillRect(0, 0, c.width, c.height);
      x.drawImage(im, (c.width-w)/2, Math.min(0, (c.height-h)*0.25), w, h);
      URL.revokeObjectURL(url); ok(c.toDataURL("image/jpeg", 0.8));
    };
    im.onerror = function(){ URL.revokeObjectURL(url); ko(new Error("image illisible")); };
    im.src = url;
  });
}
function cpEditer(n){
  var a = $("cpApercu"), e = cpEboys()[n-1]; if(!a || !e) return;
  var photo = e.photo || "", o = e.orig;
  function ech(v){ return String(v==null ? "" : v).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;"); }
  function champ(id, lib, max, val, long){ return '<label class="cp-ed-champ'+(long ? " long" : "")+'">'+lib+(long ? '<textarea id="'+id+'" maxlength="'+max+'" rows="2">'+ech(val)+'</textarea>' : '<input id="'+id+'" maxlength="'+max+'" autocomplete="off" spellcheck="false" value="'+ech(val)+'">')+'</label>'; }
  CP.edition = n;
  a.className = "cp-apercu r"+e.rar+" cp-edition";
  var h = '<p class="cp-edit-tag">✏️ Modification temporaire · #'+("00"+n).slice(-3)+'</p>'
    + '<div class="cp-ap-img" id="cpEdImg"></div>'
    + '<div class="cp-ed-ligne"><label class="cp-ed-btn plein" tabindex="0">📷 Choisir une photo<input type="file" accept="image/*" id="cpEdFichier" hidden></label>'
    + '<button type="button" class="cp-ed-btn" id="cpEdSansPhoto">Retirer la photo</button></div>'
    + '<p class="cp-ed-aide">Ou : clic droit sur une image › « Copier l\'image », puis Ctrl+V (marche aussi avec un lien d\'image).</p>'
    + '<div class="cp-ed-grille">'
    + champ("cpEdNom", "Prénom", 20, e.nom)
    + champ("cpEd_pseudo", "Pseudo", 24, e.pseudo);
  CP_ED_TEXTES.slice(1).forEach(function(c){ h += champ("cpEd_"+c[0], c[1], c[2], e[c[0]], c[2]>50); });
  h += '<label class="cp-ed-champ">Rareté<select id="cpEdRar">'+CP_RARETES.map(function(r, i){ return '<option value="'+i+'"'+(i===e.rar ? " selected" : "")+'>'+r[1]+'</option>'; }).join("")+'</select></label>'
    + '</div><p class="cp-ed-sous">Stats (0 à 100)</p><div class="cp-ed-grille">';
  e.stats.forEach(function(st, i){ h += '<label class="cp-ed-champ">'+cpT(st[0])+'<input id="cpEdSt'+i+'" type="number" min="0" max="100" value="'+st[1]+'"></label>'; });
  h += '</div><p class="cp-ed-msg" id="cpEdMsg"></p>'
    + '<div class="cp-ed-ligne cp-ed-fin"><button type="button" class="plein cp-go" id="cpEdOk">Enregistrer</button><button type="button" class="cp-ed-btn" id="cpEdAnnuler">Annuler</button></div>'
    + '<button type="button" class="cp-ed-lien" id="cpEdOrigine">Tout remettre comme à l\'origine ('+o.nom+')</button>';
  a.innerHTML = h;
  /* le pseudo suit le prénom tant qu'on ne l'a pas touché soi-même */
  var pseudoTouche = false;
  $("cpEd_pseudo").oninput = function(){ pseudoTouche = true; };
  $("cpEdNom").oninput = function(){ if(!pseudoTouche) $("cpEd_pseudo").value = "@"+(cpSlug(this.value)||"eboy")+e.suf; };
  function apercu(){
    $("cpEdImg").innerHTML = photo ? '<img class="cp-buste cp-photo" src="'+photo+'" alt="">' : cpDessin(Object.assign({}, e, {photo:""}), true);
    $("cpEdSansPhoto").disabled = !photo;
  }
  function charger(f){
    $("cpEdMsg").textContent = "Chargement de la photo…";
    cpPhotoReduire(f).then(function(d){ photo = d; apercu(); $("cpEdMsg").textContent = "Photo prête : appuie sur Enregistrer."; },
                           function(){ $("cpEdMsg").textContent = "Cette image n'a pas pu être lue. Essaie une autre (JPG, PNG…)."; });
  }
  apercu();
  $("cpEdFichier").onchange = function(){ if(this.files && this.files[0]) charger(this.files[0]); this.value = ""; };
  /* Ctrl+V n'importe où pendant la modification : une image copiée, ou un lien d'image */
  CP.coller = function(ev){
    var cd = ev.clipboardData; if(!cd) return;
    var it = Array.prototype.filter.call(cd.items||[], function(x){ return x.kind==="file" && x.type && x.type.indexOf("image/")===0; })[0];
    var f = it ? it.getAsFile() : (cd.files && cd.files[0] && /^image\//.test(cd.files[0].type) ? cd.files[0] : null);
    if(f){ ev.preventDefault(); charger(f); return; }
    var html = cd.getData("text/html")||"", txt = (cd.getData("text/plain")||"").trim();
    var m = html.match(/<img[^>]+src=["']([^"']+)["']/i), url = m ? m[1].replace(/&amp;/g,"&") : "";
    if(!url && /^(https?:\/\/\S+|data:image\/\S+)$/i.test(txt) && (/^data:image/i.test(txt) || /\.(jpe?g|png|webp|gif|avif)(\?|#|$)/i.test(txt) || !(ev.target && /^(INPUT|TEXTAREA)$/.test(ev.target.tagName)))) url = txt;
    if(!url) return;   /* du texte normal : il se colle dans le champ comme d'habitude */
    ev.preventDefault();
    if(/^data:image/i.test(url)){ photo = url; apercu(); $("cpEdMsg").textContent = "Photo prête : appuie sur Enregistrer."; return; }
    /* lien d'une image sur internet : on essaie de la réduire, sinon on garde le lien tel quel */
    $("cpEdMsg").textContent = "Chargement de la photo…";
    fetch(url, {mode:"cors"}).then(function(r){ if(!r.ok) throw 0; return r.blob(); })
      .then(function(b){ return cpPhotoReduire(new File([b], "photo", {type:b.type||"image/jpeg"})); })
      .then(function(d){ photo = d; apercu(); $("cpEdMsg").textContent = "Photo prête : appuie sur Enregistrer."; })
      .catch(function(){
        var im = new Image();
        im.onload = function(){ photo = url.replace(/"/g, "%22").replace(/</g, "%3C"); apercu(); $("cpEdMsg").textContent = "Photo prête (lien internet) : appuie sur Enregistrer."; };
        im.onerror = function(){ $("cpEdMsg").textContent = "Ce lien n'est pas une image. Fais clic droit sur l'image › « Copier l'image », puis Ctrl+V."; };
        im.src = url;
      });
  };
  $("cpEdSansPhoto").onclick = function(){ photo = ""; apercu(); $("cpEdMsg").textContent = ""; };
  $("cpEdAnnuler").onclick = function(){ cpEditFin(n); };
  $("cpEdOrigine").onclick = function(){ var P = cpPersoLire(); delete P[n]; cpPersoEcrire(P); cpSon("ok"); cpEditFin(n); };
  function propre(v, max){ return String(v).replace(/[<>&"\\{}]/g, "").replace(/\s+/g, " ").trim().slice(0, max); }
  $("cpEdOk").onclick = function(){
    var nom = propre($("cpEdNom").value, 20);
    if(!nom){ $("cpEdMsg").textContent = "Il faut un prénom."; $("cpEdNom").focus(); return; }
    var x = {};
    if(nom!==o.nom) x.nom = nom;
    CP_ED_TEXTES.forEach(function(c){
      var v = propre($("cpEd_"+c[0]).value, c[2]);
      if(c[0]==="age"){ v = Math.max(1, Math.min(99, parseInt(v,10)||+o.age)); if(String(v)!==o.age) x.age = v; return; }
      if(c[0]==="pseudo"){ if(v && v[0]!=="@") v = "@"+v; var auto = "@"+(cpSlug(nom)||"eboy")+e.suf; if(v && v!==auto) x.pseudo = v; return; }
      if(v!==o[c[0]]) x[c[0]] = v;
    });
    var rar = +$("cpEdRar").value; if(rar!==o.rar) x.rar = rar;
    var st = e.stats.map(function(_, i){ var v = parseInt($("cpEdSt"+i).value, 10); return isNaN(v) ? o.stats[i] : Math.max(0, Math.min(100, v)); });
    if(st.some(function(v, i){ return v!==o.stats[i]; })) x.stats = st;
    if(photo) x.photo = photo;
    var P = cpPersoLire();
    if(Object.keys(x).length) P[n] = x; else delete P[n];
    if(!cpPersoEcrire(P)){ $("cpEdMsg").textContent = "Plus de place dans le navigateur pour les photos : retire une photo d'un autre e-boy."; return; }
    cpSon("choisi"); cpEditFin(n);
  };
  setTimeout(function(){ try{ $("cpEdNom").focus(); $("cpEdNom").select(); }catch(x){} }, 30);
}
function cpEditFin(n){
  CP.edition = 0; CP_EBOYS = null;
  CP.coller = null;
  CP.curseur = n; cpRemplirGrille();
  if(CP.lui===n) cpRendreFiches();
}

/* ---------- Les 100 e-boys ---------- */
var CP_EBOYS = null;
function cpEboys(){
  if(CP_EBOYS) return CP_EBOYS;
  var r = cpAlea(20251224), out = [];
  for(var i=0;i<100;i++){
    var nom = CP_PRENOMS[i], t = CP_TYPES[(i*7 + Math.floor(r()*3)) % CP_TYPES.length];
    var rar = i===13 || i===47 || i===88 ? 3 : (r()<0.12 ? 2 : r()<0.3 ? 1 : 0);
    var cheveux = r()<0.72 ? cpPick(r, CP_CHEVEUX.slice(0,6)) : cpPick(r, CP_CHEVEUX.slice(6));
    var e = {
      n:i+1, nom:nom, rar:rar,
      titre:rar===3 ? CP_TITRES[[13,47,88].indexOf(i)] : "",
      suf:cpPick(r, CP_SUFFIXES),
      age:cpEntre(r, 19, 29), ville:cpPick(r, CP_VILLES), type:t[0], ic:t[1], phrase:cpPick(r, t[2]), coup:t[3],
      statut:cpPick(r, CP_STATUTS),
      stats:[["Rizz", rar===3 ? cpEntre(r,90,99) : cpEntre(r, 25+rar*15, 70+rar*10)], ["Drip", rar===3 ? cpEntre(r,92,99) : cpEntre(r, 20+rar*15, 72+rar*9)],
             ["Mystère", cpEntre(r, 10, 95)], ["Chances avec {F}", cpEntre(r, 0, 2)]],
      /* apparence */
      peau:cpPick(r, CP_PEAUX), cheveux:cheveux, coif:cpEntre(r, 0, 7), chapeau:r()<0.35 ? cpEntre(r, 1, 4) : 0,
      barbe:r()<0.45 ? cpEntre(r, 1, 4) : 0, lunettes:r()<0.22 ? cpEntre(r, 1, 2) : 0,
      oreille:r()<0.6 ? cpEntre(r, 1, 3) : 0, nez:r()<0.18, chaine:r()<0.55 ? cpEntre(r, 1, 2) : 0, sourcil:r()<0.3,
      haut:cpEntre(r, 0, 5), cHaut:cpPick(r, CP_HAUTS), cHaut2:cpPick(r, CP_HAUTS), cBas:cpPick(r, CP_BAS), cChauss:cpPick(r, CP_CHAUSS),
      bouche:cpEntre(r, 0, 3), yeux:cpEntre(r, 0, 2), numero:cpEntre(r, 1, 99)
    };
    if(e.chapeau===1 && e.coif===7) e.coif = 0;
    e.pseudo = "@"+cpSlug(nom)+e.suf;
    out.push(e);
  }
  cpPersoAppliquer(out);
  CP_EBOYS = out;
  return out;
}

/* ---------- Dessin d'un e-boy (corps entier, dans la même forme que la silhouette de l'accueil) ---------- */
var CP_SIL = "M100 18c22 0 36 17 36 41 0 20-9 36-20 43v11c26 6 50 13 58 30 7 15 10 50 13 82 2 30 4 60 3 86-1 9-11 10-13 1-4-25-8-56-12-84-2-14-6-22-9-24 0 30 2 62 0 96-1 40-5 90-8 140-1 14-3 40-4 66-1 10-22 10-23 0-2-40-4-82-6-120-1-12-2-18-6-18s-5 6-6 18c-2 38-4 80-6 120-1 10-22 10-23 0-1-26-3-52-4-66-3-50-7-100-8-140-2-34 0-66 0-96-3 2-7 10-9 24-4 28-8 59-12 84-2 9-12 8-13-1-1-26 1-56 3-86 3-32 6-67 13-82 8-17 32-24 58-30v-11c-11-7-20-23-20-43 0-24 14-41 36-41z";
var cpNumSvg = 0;
function cpOmbre(c, k){ /* assombrit une couleur #rrggbb */
  var n = parseInt(c.slice(1),16), f = function(x){ return Math.max(0, Math.min(255, Math.round(x*k))); };
  return "#"+((1<<24) + (f(n>>16)<<16) + (f((n>>8)&255)<<8) + f(n&255)).toString(16).slice(1);
}
function cpDessin(e, buste){
  if(e.photo) return '<img class="'+(buste ? "cp-buste cp-photo" : "acc-eboy acc-eboy-photo")+'" src="'+e.photo+'" alt="">';
  var id = "cp"+(++cpNumSvg), o = [], s = e.peau, h = e.cheveux, hc = e.cHaut, hc2 = e.cHaut2, sOmb = cpOmbre(s, .82);
  o.push('<svg class="'+(buste ? "cp-buste" : "acc-eboy")+'" viewBox="'+(buste ? "28 0 144 160" : "0 0 200 600")+'" preserveAspectRatio="'+(buste ? "xMidYMid slice" : "xMidYMax meet")+'" aria-hidden="true">');
  o.push('<defs><clipPath id="'+id+'"><path d="'+CP_SIL+'"/></clipPath>'
    + '<linearGradient id="'+id+'o" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".35" stop-color="#000" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></linearGradient></defs>');
  /* cheveux longs derrière la tête (mulet) */
  if(e.coif===4) o.push('<path d="M64,58 C60,84 66,104 76,112 L124,112 C134,104 140,84 136,58Z" fill="'+h+'"/>');
  if(e.coif===5) for(var k=-4;k<=4;k++) o.push('<path d="M'+(100+k*8)+',30 Q'+(100+k*9.5)+',70 '+(100+k*10.5)+','+(92-Math.abs(k)*4)+'" stroke="'+h+'" stroke-width="7" stroke-linecap="round" fill="none"/>');
  /* corps : peau, haut, bas, chaussures, découpés dans la silhouette */
  o.push('<g clip-path="url(#'+id+')"><rect width="200" height="600" fill="'+s+'"/>');
  var manche = e.haut===1 ? 196 : 296;   /* t-shirt : bras nus sous la manche */
  o.push('<path d="M0,108 H200 V'+manche+' H168 V300 H32 V'+manche+' H0Z" fill="'+hc+'"/>');
  o.push('<rect y="296" width="200" height="186" fill="'+e.cBas+'"/>');
  o.push('<rect y="478" width="200" height="40" fill="'+e.cChauss+'"/><rect y="500" width="200" height="8" fill="'+cpOmbre(e.cChauss, .7)+'"/>');
  o.push('<rect y="300" width="200" height="8" fill="'+cpOmbre(e.cBas, .75)+'"/>');
  if(e.haut===0){ /* sweat à capuche */
    o.push('<path d="M76,110 Q100,134 124,110 L128,118 Q100,146 72,118Z" fill="'+cpOmbre(hc,.8)+'"/>');
    o.push('<path d="M93,126 L91,162 M107,126 L109,162" stroke="'+cpOmbre(hc,1.6)+'" stroke-width="2" stroke-linecap="round"/>');
    o.push('<rect x="76" y="226" width="48" height="34" rx="8" fill="'+cpOmbre(hc,.85)+'"/>');
    o.push('<rect x="0" y="282" width="200" height="12" fill="'+cpOmbre(hc,.8)+'"/>');
  } else if(e.haut===1){ /* t-shirt */
    o.push('<path d="M86,110 Q100,124 114,110" stroke="'+cpOmbre(hc,.7)+'" stroke-width="3" fill="none"/>');
    o.push('<rect x="0" y="188" width="40" height="8" fill="'+cpOmbre(hc,.8)+'"/><rect x="160" y="188" width="40" height="8" fill="'+cpOmbre(hc,.8)+'"/>');
  } else if(e.haut===2){ /* doudoune */
    for(var y=130;y<300;y+=24) o.push('<rect y="'+y+'" width="200" height="3" fill="'+cpOmbre(hc,.7)+'"/>');
    o.push('<path d="M100,112 V300" stroke="'+cpOmbre(hc,.6)+'" stroke-width="2.5"/><path d="M74,108 Q100,122 126,108 L126,96 Q100,110 74,96Z" fill="'+cpOmbre(hc,.85)+'"/>');
  } else if(e.haut===3){ /* chemise ouverte sur un t-shirt */
    o.push('<path d="M86,110 L100,300 L114,110Z" fill="'+hc2+'"/><path d="M86,110 L100,300 M114,110 L100,300" stroke="'+cpOmbre(hc,.7)+'" stroke-width="2"/>');
    o.push('<path d="M80,110 L92,132 L86,110Z M120,110 L108,132 L114,110Z" fill="'+cpOmbre(hc,.8)+'"/>');
  } else if(e.haut===4){ /* maillot */
    o.push('<rect x="0" y="108" width="200" height="10" fill="'+hc2+'"/><rect x="0" y="180" width="40" height="6" fill="'+hc2+'"/><rect x="160" y="180" width="40" height="6" fill="'+hc2+'"/>');
    o.push('<text x="100" y="196" text-anchor="middle" font-family="Sora,system-ui,sans-serif" font-weight="800" font-size="40" fill="'+hc2+'">'+e.numero+'</text>');
  } else { /* veste en cuir */
    o.push('<path d="M100,112 V300" stroke="#c9c9c9" stroke-width="2.5"/><path d="M78,108 L100,150 L122,108 L130,118 L104,170 L96,170 L70,118Z" fill="'+cpOmbre(hc,.75)+'"/>');
  }
  o.push('<rect x="0" y="0" width="200" height="600" fill="url(#'+id+'o)"/></g>');
  /* chaîne */
  if(e.chaine){
    var cc = e.chaine===1 ? "#d9d9e3" : "#f2c86b";
    o.push('<path d="M82,112 Q100,150 118,112" stroke="'+cc+'" stroke-width="2.6" fill="none" stroke-dasharray="3 1.6"/>');
    if(e.chaine===2) o.push('<path d="M80,112 Q100,172 120,112" stroke="'+cc+'" stroke-width="2" fill="none" stroke-dasharray="3 1.6"/><circle cx="100" cy="143" r="4.5" fill="'+cc+'"/>');
  }
  /* tête */
  o.push('<ellipse cx="68" cy="64" rx="6" ry="9" fill="'+s+'"/><ellipse cx="132" cy="64" rx="6" ry="9" fill="'+s+'"/>');
  o.push('<path d="M66,58 C66,30 82,20 100,20 C118,20 134,30 134,58 C134,84 120,104 100,104 C80,104 66,84 66,58Z" fill="'+s+'"/>');
  o.push('<path d="M72,80 C78,98 90,104 100,104 C110,104 122,98 128,80 C120,94 110,98 100,98 C90,98 80,94 72,80Z" fill="'+sOmb+'" opacity=".5"/>');
  /* boucles d'oreilles */
  if(e.oreille===1) o.push('<circle cx="66" cy="73" r="2.4" fill="#f4f4f8"/><circle cx="134" cy="73" r="2.4" fill="#f4f4f8"/>');
  if(e.oreille===2) o.push('<circle cx="66" cy="76" r="4.5" fill="none" stroke="#e8e8f0" stroke-width="1.8"/>');
  if(e.oreille===3) o.push('<path d="M134,72 V86 M130,78 H138" stroke="#e8e8f0" stroke-width="1.8" stroke-linecap="round"/>');
  /* barbe */
  if(e.barbe===1) o.push('<path d="M88,80 Q100,75 112,80 Q100,79 88,80Z" fill="'+h+'" stroke="'+h+'" stroke-width="2.5" stroke-linejoin="round"/>');
  if(e.barbe===2) o.push('<path d="M92,92 Q100,104 108,92 Q100,96 92,92Z" fill="'+h+'"/><path d="M89,80 Q100,76 111,80" stroke="'+h+'" stroke-width="2.6" fill="none"/>');
  if(e.barbe===3) o.push('<path d="M68,64 C68,90 84,104 100,104 C116,104 132,90 132,64 C128,82 116,92 100,92 C84,92 72,82 68,64Z" fill="'+h+'" opacity=".38"/>');
  if(e.barbe===4) o.push('<path d="M67,62 C67,94 84,106 100,106 C116,106 133,94 133,62 C128,80 122,86 114,86 Q100,78 86,86 C78,86 72,80 67,62Z" fill="'+h+'"/>');
  /* yeux, sourcils */
  var yeux = e.yeux===1
    ? '<path d="M82,62 Q88,57 94,62 Q88,66 82,62Z M106,62 Q112,57 118,62 Q112,66 106,62Z" fill="#17121c"/><path d="M81,60 Q88,56 95,60 M105,60 Q112,56 119,60" stroke="'+sOmb+'" stroke-width="3" fill="none"/>'
    : '<ellipse cx="88" cy="62" rx="3.6" ry="4.4" fill="#17121c"/><ellipse cx="112" cy="62" rx="3.6" ry="4.4" fill="#17121c"/><circle cx="89.3" cy="60.6" r="1.2" fill="#fff"/><circle cx="113.3" cy="60.6" r="1.2" fill="#fff"/>';
  o.push(yeux);
  var hs = e.cheveux==="#e9e2d6" ? "#8a7a68" : (CP_CHEVEUX.indexOf(h)>=6 ? "#2b1b12" : h);
  o.push('<path d="M80,52 Q88,47 95,51 M105,51 Q112,47 120,52" stroke="'+hs+'" stroke-width="3" fill="none" stroke-linecap="round"/>');
  if(e.sourcil) o.push('<path d="M113,47 L111,53" stroke="'+s+'" stroke-width="2"/>');
  /* nez, bouche */
  o.push('<path d="M100,66 Q97,74 101,76" stroke="'+sOmb+'" stroke-width="2" fill="none" stroke-linecap="round"/>');
  if(e.nez) o.push('<path d="M103,75 a3,3 0 1,0 0.1,0" stroke="#e8e8f0" stroke-width="1.5" fill="none"/>');
  var levre = cpOmbre(s, .62);
  o.push([
    '<path d="M90,85 Q101,89 110,82" stroke="'+levre+'" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
    '<path d="M89,84 Q100,93 111,84" stroke="'+levre+'" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
    '<path d="M92,86 H108" stroke="'+levre+'" stroke-width="2.6" stroke-linecap="round"/>',
    '<path d="M95,85 Q100,81 105,85 Q100,90 95,85Z" fill="'+levre+'"/>'
  ][e.bouche]);
  /* lunettes */
  if(e.lunettes===1) o.push('<circle cx="88" cy="62" r="9" fill="none" stroke="#1c1c22" stroke-width="2"/><circle cx="112" cy="62" r="9" fill="none" stroke="#1c1c22" stroke-width="2"/><path d="M97,61 Q100,58 103,61 M79,60 L68,58 M121,60 L132,58" stroke="#1c1c22" stroke-width="2" fill="none"/>');
  if(e.lunettes===2) o.push('<path d="M76,56 H97 Q98,70 87,70 Q76,70 76,56Z M103,56 H124 Q124,70 113,70 Q102,70 103,56Z" fill="#0d0d12"/><path d="M97,58 H103 M76,57 L67,56 M124,57 L133,56" stroke="#0d0d12" stroke-width="2.4"/><path d="M80,59 L86,59" stroke="#fff" stroke-opacity=".5" stroke-width="1.6"/>');
  /* cheveux */
  var C = [
    'M64,58 C60,28 80,16 100,16 C120,16 140,28 136,58 C132,44 124,38 112,38 C106,44 103,50 100,56 C97,50 94,44 88,38 C76,38 68,44 64,58Z',
    'M63,58 C58,26 82,13 102,15 C125,15 141,30 137,58 L131,50 L126,60 L120,46 L112,57 L106,43 L98,57 L92,43 L84,57 L78,46 L71,57Z',
    'M67,50 C67,26 84,19 100,19 C116,19 133,26 133,50 C124,40 76,40 67,50Z',
    '',
    'M64,58 C60,28 80,16 100,16 C120,16 140,28 136,58 C132,44 124,38 112,38 C106,44 103,50 100,56 C97,50 94,44 88,38 C76,38 68,44 64,58Z',
    'M66,50 C64,24 84,16 100,16 C116,16 136,24 134,50 C124,38 76,38 66,50Z',
    'M65,54 C63,26 82,14 100,14 C120,14 137,26 135,54 C128,34 72,34 65,54Z',
    'M65,54 C63,26 82,14 100,14 C120,14 137,26 135,54 C128,34 72,34 65,54Z'
  ][e.coif];
  if(C) o.push('<path d="'+C+'" fill="'+h+'"'+(e.coif===2 ? ' opacity=".9"' : '')+'/>');
  if(e.coif===3) [[78,34,9],[90,25,10],[104,23,10],[118,27,9],[127,38,8],[71,43,7],[98,33,9],[112,35,8],[131,48,6]].forEach(function(b){ o.push('<circle cx="'+b[0]+'" cy="'+b[1]+'" r="'+b[2]+'" fill="'+h+'"/>'); });
  if(e.coif===6) o.push('<path d="M76,30 Q100,22 124,30 M78,38 Q100,30 122,38" stroke="'+cpOmbre(h,1.5)+'" stroke-opacity=".5" stroke-width="1.6" fill="none"/>');
  if(e.coif===7) o.push('<circle cx="100" cy="11" r="10" fill="'+h+'"/>');
  if(e.coif===5) o.push('<path d="M66,50 C64,24 84,16 100,16 C116,16 136,24 134,50" stroke="'+cpOmbre(h,1.4)+'" stroke-width="1.5" fill="none" stroke-dasharray="2 5"/>');
  /* couvre-chefs */
  var hat = e.cHaut2===hc ? cpOmbre(hc2, 1.3) : hc2;
  if(e.chapeau===1) o.push('<path d="M63,52 C60,18 82,6 100,6 C118,6 140,18 137,52Z" fill="'+hat+'"/><rect x="61" y="42" width="78" height="13" rx="6" fill="'+cpOmbre(hat,.78)+'"/><path d="M70,30 V40 M80,24 V40 M90,20 V40 M100,19 V40 M110,20 V40 M120,24 V40 M130,30 V40" stroke="'+cpOmbre(hat,.85)+'" stroke-width="1.5"/>');
  if(e.chapeau===2) o.push('<path d="M65,46 C65,20 84,12 100,12 C116,12 135,20 135,46Z" fill="'+hat+'"/><rect x="63" y="40" width="74" height="7" rx="3" fill="'+cpOmbre(hat,.75)+'"/><rect x="93" y="34" width="14" height="7" rx="3" fill="'+cpOmbre(hat,.55)+'"/>');
  if(e.chapeau===3) o.push('<path d="M70,42 C70,18 86,12 100,12 C114,12 130,18 130,42Z" fill="'+hat+'"/><ellipse cx="100" cy="43" rx="44" ry="8" fill="'+cpOmbre(hat,.85)+'"/>');
  if(e.chapeau===4) o.push('<path d="M66,36 Q100,28 134,36 L134,46 Q100,38 66,46Z" fill="'+hat+'"/><path d="M134,38 L146,32 L144,46Z" fill="'+hat+'"/>');
  o.push('</svg>');
  return o.join("");
}

/* ---------- Fiches sur l'accueil ---------- */
var CP = {lui:null, curseur:0, filtre:"tous", ouvert:""};
try{ var cpG = localStorage.getItem("jdn-lui-perso"); if(cpG) CP.lui = +cpG || null; }catch(e){}

function cpBarres(stats){
  return stats.map(function(st){
    var v = st[1], chance = /^Chances/.test(st[0]);
    return '<div class="cp-stat'+(chance ? " chance" : "")+'"><span>'+st[0]+'</span><i><b style="width:'+Math.min(100, Math.max(v,chance ? 1.5 : 0))+'%"></b></i><em>'+v+(chance ? " %" : "")+'</em></div>';
  }).join("");
}
function cpEboyChoisi(){ return CP.lui ? cpEboys()[CP.lui-1] : null; }
function cpConstruireFiches(){
  if(estManette || $("cpFiches")) return;
  var z = document.createElement("div"); z.id = "cpFiches"; z.className = "cp-fiches";
  z.innerHTML = '<span class="cp-zone b" aria-hidden="true"></span><span class="cp-zone v" aria-hidden="true"></span>'
    + '<button type="button" class="cp-change b" id="cpChangeB" data-cp="b"></button>'
    + '<div class="cp-fiche b" id="cpFicheB"></div><div class="cp-vs" aria-hidden="true">VS</div><div class="cp-fiche v" id="cpFicheV"></div>'
    + '<button type="button" class="cp-change v" id="cpChangeV" data-cp="v"></button>'
    + '<button type="button" class="cp-lock b" id="cpLockB" data-cp="b"></button><button type="button" class="cp-lock v" id="cpLockV" data-cp="v"></button>';
  $("accueil").appendChild(z);
  /* « ses autres qualités » : clic écouté sur le conteneur (la fiche est redessinée souvent) */
  z.addEventListener("click", function(ev){
    if(ev.target.closest("#cpQualBtn")) cpQualOuvrir(true);
    else if(ev.target.closest("#cpQualX")) cpQualOuvrir(false);
  });
  document.addEventListener("keydown", function(ev){
    var q = $("cpQual"); if(q && !q.hidden && (ev.key==="Escape" || ev.key==="Backspace")){ ev.preventDefault(); cpQualOuvrir(false); }
  });
  cpRendreFiches();
}
function cpFicheHtml(side){
  var f = CP_FICHES[side], e = side==="b" ? cpEboyChoisi() : null;
  var mini = side==="v" ? '<img src="img/perso-elle.webp?v='+VERSION_SITE+'" alt="">'
    : e ? cpDessin(e, true) : '<img class="cp-lui-mini" src="img/perso-lui.webp?v='+VERSION_SITE+'" alt="">';
  var nom = e ? e.nom : f.nom, sous = e ? e.age+" ans · "+e.ic+" "+e.type : (f.age ? f.age+" · " : "")+"Classe : "+f.classe;
  var desc = e ? "« "+e.phrase+" »" : f.desc, stats = e ? e.stats.slice(0,3) : f.stats;
  return cpT('<div class="cp-tete"><span class="cp-p">'+(side==="b" ? "P1" : "P2")+'</span>'
    + '<span class="cp-slot actif">'+mini+'</span>'
    + '<span class="cp-choisir">'+(side==="b" ? "Joueur 1" : "Joueuse 2")+'</span></div>'
    + '<p class="cp-nom">'+nom+(e && e.titre ? ' <small>'+e.titre+'</small>' : '')+'</p>'
    + '<p class="cp-sous">'+sous+'</p>'
    + '<p class="cp-desc">'+desc+'</p>'
    + '<div class="cp-stats">'+cpBarres(stats)+'</div>'
    + (side==="b" && !e && CP_QUALITES.length ? '<button type="button" class="cp-qual-btn" id="cpQualBtn">Appuyer pour voir ses autres qualités <span aria-hidden="true">▸</span></button>'
        + '<div class="cp-qual" id="cpQual" hidden><div class="cp-qual-tete"><span>Ses autres qualités <small>'+CP_QUALITES.length+'</small></span><button type="button" class="cp-qual-x" id="cpQualX" aria-label="Fermer">✕</button></div>'
        + '<div class="cp-qual-liste cp-stats" id="cpQualListe"></div></div>' : ''));
}
function cpQualOuvrir(on){
  var q = $("cpQual"); if(!q) return;
  q.hidden = !on;
  if(on){ var l = $("cpQualListe"); l.innerHTML = cpBarres(CP_QUALITES) + '<p class="cp-qual-fin">…et la liste continue, mais il est trop modeste pour tout dire.</p>'; l.scrollTop = 0; cpSon("ok"); }
}
/* le gros « + » à côté de chaque personnage (petite blague en dessous) */
var CP_CHANGE_NOTE = {b:"Attention : ça revient à choisir un autre mec pour {F}.", v:"Attention : ça revient à choisir une autre fille pour Hicham."};
function cpChangeHtml(side){
  return cpT('<span class="cp-change-plus" aria-hidden="true">+</span><span class="cp-change-titre">Changer de perso</span><span class="cp-change-note">'+CP_CHANGE_NOTE[side]+'</span>');
}
/* « Choisir » sous chaque perso : on verrouille ce perso, et son nom devient le prénom du joueur (plus besoin de le taper) */
var CP_LOCK = {b:false, v:false};
try{ var cpL = JSON.parse(localStorage.getItem("jdn-lock") || "{}"); CP_LOCK.b = !!cpL.b; CP_LOCK.v = !!cpL.v; }catch(e){}
function cpNomPerso(side){ if(side==="b"){ var e = cpEboyChoisi(); return e ? e.nom : CP_FICHES.b.nom; } return CP_FICHES.v.nom; }
function cpLockHtml(side){
  return CP_LOCK[side]
    ? '<span class="cp-lock-ok">✓</span><span class="cp-lock-txt"><b>'+cpNomPerso(side)+'</b><small>verrouillé</small></span>'
    : '<span class="cp-lock-txt"><b>Choisir</b><small>'+cpNomPerso(side)+'</small></span>';
}
function cpVerrouiller(side){
  CP_LOCK[side] = !CP_LOCK[side];
  try{ localStorage.setItem("jdn-lock", JSON.stringify(CP_LOCK)); }catch(e){}
  cpSon(CP_LOCK[side] ? "choisi" : "bouge");
  cpRendreFiches();
  if(CP_LOCK[side]){ var f = $(side==="b" ? "cpFicheB" : "cpFicheV"); if(f){ f.classList.remove("flash"); void f.offsetWidth; f.classList.add("flash"); } }
}
/* noms des persos verrouillés (seulement sur l'accueil « Personnages ») */
function cpNomsVerrouilles(){
  if(document.documentElement.getAttribute("data-accueil")!=="2" || (!CP_LOCK.b && !CP_LOCK.v)) return null;
  return {b:CP_LOCK.b ? cpNomPerso("b").slice(0,16) : "", v:CP_LOCK.v ? cpNomPerso("v").slice(0,16) : ""};
}
function cpRendreFiches(){
  if(!$("cpFiches")) return;
  ["b","v"].forEach(function(side){
    var k = side==="b" ? "B" : "V", bt = $("cpLock"+k);
    bt.innerHTML = cpLockHtml(side); bt.classList.toggle("on", CP_LOCK[side]);
    bt.onclick = function(){ cpVerrouiller(side); };
    $("cpFiche"+k).classList.toggle("lock", CP_LOCK[side]);
    var col = document.querySelector(".acc-perso."+side); if(col) col.classList.toggle("lock", CP_LOCK[side]);
  });
  $("cpFicheB").innerHTML = cpFicheHtml("b");
  $("cpFicheV").innerHTML = cpFicheHtml("v");
  $("cpChangeB").innerHTML = cpChangeHtml("b");
  $("cpChangeV").innerHTML = cpChangeHtml("v");
  Array.prototype.forEach.call(document.querySelectorAll("#cpFiches .cp-change"), function(b){
    b.onclick = function(){ cpSon("ok"); if(b.getAttribute("data-cp")==="v") cpOuvrirElle(); else cpOuvrirLui(); };
  });
  /* le personnage de Lui sur l'accueil */
  var col = document.querySelector(".acc-perso.b"), sil = col && col.querySelector(".acc-silhouette"), ancien = col && col.querySelector(".acc-eboy");
  if(ancien) ancien.remove();
  var e = cpEboyChoisi();
  if(sil) sil.style.display = e ? "none" : "";
  if(col && e){ col.insertAdjacentHTML("afterbegin", cpDessin(e, false)); }
  if(col) col.classList.toggle("eboy", !!e);
}

/* ---------- Petits sons façon jeu vidéo ---------- */
function cpSon(t){
  try{
    if(typeof debloquerSon==="function") debloquerSon();
    var a = audio; if(!a || a.state!=="running") return;
    var notes = {ok:[[660,.06],[990,.09]], bouge:[[520,.035]], non:[[180,.16],[140,.22]], coeur:[[523,.1],[659,.1],[784,.1],[1046,.25]], choisi:[[392,.08],[523,.08],[659,.08],[784,.3]]}[t] || [];
    var d = a.currentTime;
    notes.forEach(function(n){
      var o = a.createOscillator(), g = a.createGain();
      o.type = t==="non" ? "sawtooth" : "triangle"; o.frequency.value = n[0];
      g.gain.setValueAtTime(0.0001, d); g.gain.exponentialRampToValueAtTime(t==="non" ? 0.12 : 0.09, d+0.01); g.gain.exponentialRampToValueAtTime(0.0001, d+n[1]);
      o.connect(g); g.connect(a.destination); o.start(d); o.stop(d+n[1]+0.02); d += n[1]*0.9;
    });
  }catch(e){}
}

/* ---------- Côté Elle : il n'y en a qu'une ---------- */
document.addEventListener("paste", function(ev){ if(CP.edition && CP.coller) CP.coller(ev); });
function cpFermer(){
  var z = $("cpEcran"); if(z) z.remove();
  CP.ouvert = ""; CP.edition = 0; CP.coller = null;
  document.removeEventListener("keydown", cpTouches, true);
}
function cpCouche(classe, html){
  var mode = CP.ouvert;
  cpFermer();
  CP.ouvert = mode;
  var z = document.createElement("div"); z.id = "cpEcran"; z.className = "cp-ecran "+classe; z.setAttribute("role","dialog");
  z.innerHTML = cpT(html); document.body.appendChild(z);
  document.addEventListener("keydown", cpTouches, true);
  return z;
}
function cpOuvrirElle(){
  CP.ouvert = "elle";
  var cases = ['<button type="button" class="cp-case actif" data-i="0"><span class="cp-case-img"><img src="img/perso-elle.webp?v='+VERSION_SITE+'" alt=""></span><span class="cp-case-nom">'+CP_FICHES.v.nom+'</span></button>'];
  for(var i=1;i<12;i++) cases.push('<button type="button" class="cp-case verrou" data-i="'+i+'"><span class="cp-case-img"><span class="cp-cadenas">🔒</span></span><span class="cp-case-nom">???</span></button>');
  var z = cpCouche("elle",
      '<div class="cp-bandeau"><span class="cp-p">P2</span><h2>Choix du personnage</h2><button type="button" class="cp-retour" id="cpRetour">✕ Fermer</button></div>'
    + '<div class="cp-elle-grille" id="cpElleGrille">'+cases.join("")+'</div>'
    + '<div class="cp-refus" id="cpRefus" hidden>'
    +   '<div class="cp-tampon">ACCÈS REFUSÉ</div>'
    +   '<div class="cp-coeur" aria-hidden="true"><svg viewBox="0 0 100 90"><path d="M50,86 C18,62 2,44 2,26 C2,12 13,2 27,2 C37,2 45,8 50,16 C55,8 63,2 73,2 C87,2 98,12 98,26 C98,44 82,62 50,86Z"/></svg><span>'+CP_FICHES.v.nom.charAt(0)+'</span></div>'
    +   '<p class="cp-refus-1">'+CP_MSG_ELLE[0]+'</p>'
    +   '<p class="cp-refus-2">'+CP_MSG_ELLE[1]+'</p>'
    +   '<button type="button" class="plein cp-ok" id="cpOk">Évidemment ❤</button>'
    + '</div>');
  $("cpRetour").onclick = cpFermer;
  /* le curseur part vers une autre case… */
  var grille = $("cpElleGrille"), cible = grille.querySelector('[data-i="5"]'), deja = false;
  function refuser(c){
    if(deja) return; deja = true;
    grille.querySelectorAll(".cp-case").forEach(function(x){ x.classList.remove("survol"); });
    if(c) c.classList.add("survol", "secoue");
    cpSon("non");
    setTimeout(function(){
      grille.classList.add("fondu");
      grille.querySelectorAll(".verrou").forEach(function(x, k){ setTimeout(function(){ x.classList.add("coeur"); }, k*70); });
      var r = $("cpRefus"); if(!r) return; r.hidden = false; cpSon("coeur");
      $("cpOk").focus();
    }, 650);
  }
  grille.querySelectorAll(".verrou").forEach(function(c){ c.onclick = function(){ refuser(c); }; });
  grille.querySelector(".actif").onclick = function(){ cpSon("ok"); cpFermer(); };
  $("cpOk").onclick = function(){ cpSon("ok"); cpFermer(); };
  setTimeout(function(){ if(CP.ouvert==="elle" && !deja){ cible.classList.add("survol"); cpSon("bouge"); } }, 500);
  setTimeout(function(){ if(CP.ouvert==="elle") refuser(cible); }, 1300);
}

/* ---------- Côté Lui : les 1000 e-boys de {F} (100 ici) ---------- */
function cpOuvrirLui(){
  CP.ouvert = "lui";
  var liste = cpEboys();
  var z = cpCouche("lui",
      '<div class="cp-bandeau"><span class="cp-p">P1</span><h2>Choisissez parmi les <b>1000</b> e-boys de {F}</h2><button type="button" class="cp-retour" id="cpRetour">✕ Fermer</button></div>'
    + '<div class="cp-lui">'
    +   '<aside class="cp-apercu" id="cpApercu"></aside>'
    +   '<div class="cp-droite">'
    +     '<div class="cp-filtres" id="cpFiltres">'
    +       '<button type="button" data-f="tous">Tous</button><button type="button" data-f="3">Légendaires</button><button type="button" data-f="2">Épiques</button><button type="button" data-f="1">Rares</button><button type="button" data-f="0">Communs</button>'
    +       '<button type="button" class="cp-hasard" id="cpHasard">🎲 Au hasard</button>'
    +       '<span class="cp-compte">100 affichés · <b>900</b> encore dans ses demandes de messages</span>'
    +       (CP_EDIT_ON ? '<span class="cp-edit-badge" title="Modification temporaire">✏️ Prénoms et photos modifiables</span>' : '')
    +     '</div>'
    +     '<div class="cp-grille" id="cpGrille"></div>'
    +   '</div>'
    + '</div>');
  $("cpRetour").onclick = cpFermer;
  $("cpHasard").onclick = cpHasard;
  z.querySelectorAll("#cpFiltres [data-f]").forEach(function(b){ b.onclick = function(){ CP.filtre = b.getAttribute("data-f"); cpSon("bouge"); cpRemplirGrille(); }; });
  CP.filtre = "tous";
  CP.curseur = CP.lui || 1;
  cpRemplirGrille();
}
function cpRemplirGrille(){
  var g = $("cpGrille"); if(!g) return;
  var liste = cpEboys(), h = [];
  /* case 0 : l'original */
  if(CP.filtre==="tous") h.push('<button type="button" class="cp-tuile mythique'+(CP.lui ? "" : " pris")+'" data-n="0"><span class="cp-num">#000</span><span class="cp-tuile-img"><img class="cp-lui-mini" src="img/perso-lui.webp?v='+VERSION_SITE+'" alt=""></span><span class="cp-tuile-nom">'+CP_FICHES.b.nom+'</span></button>');
  liste.forEach(function(e){
    if(CP.filtre!=="tous" && String(e.rar)!==CP.filtre) return;
    h.push('<button type="button" class="cp-tuile r'+e.rar+(CP.lui===e.n ? " pris" : "")+'" data-n="'+e.n+'"><span class="cp-num">#'+("00"+e.n).slice(-3)+'</span><span class="cp-tuile-img">'+cpDessin(e, true)+'</span><span class="cp-tuile-nom">'+e.nom+'</span>'
      + (CP_EDIT_ON ? '<span class="cp-tuile-ed" title="Modifier '+e.nom+'" aria-hidden="true">✏️</span>' : '') + '</button>');
  });
  g.innerHTML = h.join("");
  document.querySelectorAll("#cpFiltres [data-f]").forEach(function(b){ b.classList.toggle("actif", b.getAttribute("data-f")===CP.filtre); });
  g.querySelectorAll(".cp-tuile").forEach(function(t){
    t.onmouseenter = function(){ cpViser(+t.getAttribute("data-n"), false); };
    t.onfocus = function(){ cpViser(+t.getAttribute("data-n"), false); };
    t.onclick = function(ev){
      var n = +t.getAttribute("data-n");
      /* ✏️ TEMPORAIRE : le crayon de la miniature ouvre directement la modification */
      if(ev.target.closest(".cp-tuile-ed")){ ev.stopPropagation(); CP.edition = 0; cpViser(n, false, true); cpSon("ok"); cpEditer(n); return; }
      if(CP.edition){ CP.edition = 0; CP.coller = null; cpViser(n, true); return; }
      if(CP.curseur===n) cpConfirmer(n); else cpViser(n, true);
    };
  });
  var dedans = g.querySelector('[data-n="'+CP.curseur+'"]') || g.querySelector(".cp-tuile");
  if(dedans) cpViser(+dedans.getAttribute("data-n"), true, true);
}
function cpViser(n, focus, sansSon){
  if(CP.curseur!==n && !sansSon) cpSon("bouge");
  CP.curseur = n;
  var g = $("cpGrille"); if(!g) return;
  g.querySelectorAll(".cp-tuile").forEach(function(t){ t.classList.toggle("vise", +t.getAttribute("data-n")===n); });
  var t = g.querySelector('[data-n="'+n+'"]');
  if(t && focus){ if(document.activeElement!==t) t.focus({preventScroll:true}); t.scrollIntoView({block:"nearest"}); }
  if(!CP.edition) cpApercu(n);
}
function cpApercu(n){
  var a = $("cpApercu"); if(!a) return;
  if(n===0){
    var f = CP_FICHES.b;
    a.className = "cp-apercu mythique";
    a.innerHTML = '<div class="cp-ap-img"><img class="cp-lui-mini" src="img/perso-lui.webp?v='+VERSION_SITE+'" alt=""><span class="cp-rar">Mythique · l\'original</span></div>'
      + '<p class="cp-ap-nom">'+f.nom+'</p><p class="cp-ap-sous">'+f.classe+'</p>'
      + '<p class="cp-ap-phrase">« '+f.desc+' »</p>'
      + '<div class="cp-stats">'+cpBarres(f.stats.concat([["Chances avec {F}",100]]))+'</div>'
      + '<p class="cp-ap-statut">Statut : dans son cœur ❤</p>'
      + '<button type="button" class="plein cp-go" id="cpGo">Garder l\'original</button>';
  } else {
    var e = cpEboys()[n-1], rar = CP_RARETES[e.rar];
    a.className = "cp-apercu r"+e.rar;
    a.innerHTML = '<div class="cp-ap-img">'+cpDessin(e, true)+'<span class="cp-rar">'+rar[1]+'</span>'
      + (CP_EDIT_ON ? '<button type="button" class="cp-ed-ouvrir" id="cpEdit" title="Modifier le prénom et la photo">✏️ Modifier</button>' : '') + '</div>'
      + '<p class="cp-ap-nom">'+e.nom+(e.titre ? ' <small>'+e.titre+'</small>' : '')+'</p>'
      + '<p class="cp-ap-sous">'+e.pseudo+' · '+e.age+' ans · '+e.ville+'</p>'
      + '<p class="cp-ap-type">'+e.ic+' '+e.type+'</p>'
      + '<p class="cp-ap-phrase">« '+e.phrase+' »</p>'
      + '<p class="cp-ap-coup"><span>Coup spécial</span> '+e.coup+'</p>'
      + '<div class="cp-stats">'+cpBarres(e.stats)+'</div>'
      + '<p class="cp-ap-statut">Statut : '+e.statut+'</p>'
      + '<button type="button" class="plein cp-go" id="cpGo">Choisir '+e.nom+'</button>'

  }
  a.innerHTML = cpT(a.innerHTML);
  $("cpGo").onclick = function(){ cpConfirmer(n); };
  if($("cpEdit")) $("cpEdit").onclick = function(){ cpSon("ok"); cpEditer(n); };
}
function cpHasard(){
  var g = $("cpGrille"); if(!g) return;
  var t = g.querySelectorAll(".cp-tuile:not(.mythique)"); if(!t.length) return;
  var tours = 14, i = 0;
  (function roule(){
    var x = t[Math.floor(Math.random()*t.length)];
    cpViser(+x.getAttribute("data-n"), true);
    if(++i < tours) setTimeout(roule, 50 + i*12);
  })();
}
function cpConfirmer(n){
  var e = n ? cpEboys()[n-1] : null;
  CP.lui = n || null;
  try{ if(n) localStorage.setItem("jdn-lui-perso", String(n)); else localStorage.removeItem("jdn-lui-perso"); }catch(x){}
  cpSon("choisi");
  var z = $("cpEcran"); if(!z) return;
  var annonce = document.createElement("div"); annonce.className = "cp-annonce";
  annonce.innerHTML = '<span>'+(e ? e.nom : CP_FICHES.b.nom)+'</span><small>'+(e ? "rejoint la partie" : "est de retour")+'</small>';
  z.appendChild(annonce);
  setTimeout(function(){ cpFermer(); cpRendreFiches(); var col = document.querySelector(".acc-perso.b"); if(col){ col.classList.remove("arrive"); void col.offsetWidth; col.classList.add("arrive"); } }, 1300);
}

/* ---------- Clavier / télécommande ---------- */
function cpTouches(e){
  if(!CP.ouvert) return;
  if(CP.edition){
    if(e.key==="Escape"){ e.preventDefault(); e.stopPropagation(); cpEditFin(CP.edition); return; }
    if(e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)){ e.stopPropagation(); if(e.key==="Enter" && e.target.tagName==="INPUT"){ e.preventDefault(); $("cpEdOk").click(); } return; }
    if(e.key==="Backspace" || /^Arrow/.test(e.key)) return;
  }
  if(e.key==="Escape" || e.key==="Backspace"){ e.preventDefault(); e.stopPropagation(); cpFermer(); return; }
  if(CP.ouvert!=="lui") return;
  var g = $("cpGrille"); if(!g) return;
  var t = Array.prototype.slice.call(g.querySelectorAll(".cp-tuile")), i = t.findIndex(function(x){ return +x.getAttribute("data-n")===CP.curseur; });
  if(i<0) i = 0;
  var cols = 1; while(cols<t.length && t[cols].offsetTop===t[0].offsetTop) cols++;
  var d = {ArrowRight:1, ArrowLeft:-1, ArrowDown:cols, ArrowUp:-cols}[e.key];
  if(d){ e.preventDefault(); e.stopPropagation(); var j = Math.max(0, Math.min(t.length-1, i+d)); cpViser(+t[j].getAttribute("data-n"), true); return; }
  if(e.key==="Enter" && document.activeElement && document.activeElement.classList.contains("cp-tuile")){ e.preventDefault(); cpConfirmer(CP.curseur); }
}

if(!estManette){ cpConstruireFiches(); cpOuvrirPack(); }
/* JOUER : si les persos sont verrouillés, leurs noms remplacent la saisie des prénoms */
if(!estManette && $("btnJouer")){
  var cpJouer0 = $("btnJouer").onclick;
  $("btnJouer").onclick = function(){
    var n = cpNomsVerrouilles();
    if(n){ if(n.b) $("nomB").value = n.b; if(n.v) $("nomV").value = n.v; }
    if(n && n.b && n.v){
      S.prets = {b:false, v:false};
      majNoms(); montrer("modes");
      if(typeof diffuser==="function") diffuser();
      return;
    }
    return cpJouer0 ? cpJouer0.apply(this, arguments) : undefined;
  };
}
/* le code peut être entré plus tard : on ouvre la fiche dès que la clé arrive */
if(typeof appliquerCle==="function"){ var cpAppliquerCle0 = appliquerCle; appliquerCle = function(h){ var r = cpAppliquerCle0.apply(this, arguments); CP_PACK_OUVERT = false; cpOuvrirPack(); return r; }; }
