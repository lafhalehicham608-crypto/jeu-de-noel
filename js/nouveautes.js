/* ============ NOUVEAUTÉS : panneau « patch notes » ============
   Pour ajouter une mise à jour : une entrée EN HAUT du tableau (la plus récente d'abord).
   img = petite vignette facultative (dans img/). Ne jamais mettre ici de gage, de code ou d'info privée : le dépôt est public. */
var NOUVEAUTES = [
  { v:"133", date:"19 décembre", titre:"Mode fluide pour les télés", img:"",
    points:["Sur une télé, le site coupe tout seul les effets lourds (flous, neige, reflets animés) et réduit la définition des jeux : tout est plus fluide",
            "Bouton « Mode fluide » sur l'écran des modes pour l'activer ou le couper à la main",
            "L'accueil avec les deux personnages est maintenant celui par défaut sur un nouvel appareil"] },
  { v:"132", date:"17 décembre", titre:"Le mode Arcade est ouvert", img:"",
    points:["Dans les modes : « Arcade », pour jouer sans suivre les parties 1, 2, 3",
            "À gauche, des gages à la chaîne : pour Lui, pour Elle ou au hasard, au niveau choisi",
            "À droite, des mini-jeux : au hasard ou au choix, avec ou sans gage pour le perdant",
            "Sur le téléphone : « Gage pour moi », « Gage pour l'autre », « Jeu au hasard »"] },
  { v:"131", date:"17 décembre", titre:"Une entrée de film pour le choix des persos", img:"",
    points:["Les deux persos apparaissent en grand au centre, puis glissent à leur place",
            "Ensuite les cartes, le VS, les boutons et le reste arrivent un par un",
            "Dans l'intro, la barre de progression est devenue une petite colonne discrète à gauche"] },
  { v:"130", date:"17 décembre", titre:"Une vraie intro de jeu vidéo", img:"",
    points:["Au lancement : « Vodka Games présente », puis les images défilent en fondu comme une intro de jeu",
            "Nouvel écran titre « Appuie pour jouer », avec la neige qui tombe",
            "Un appui passe l'intro (clic, Entrée ou « Jouer » sur le téléphone)",
            "L'écran de choix des persos est plus léger : juste « Choisissez vos personnages »"] },
  { v:"129", date:"16 décembre", titre:"Banque : les classes se déplient", img:"",
    points:["Dans chaque intensité, chaque classe se déplie d'un appui, comme les intensités"] },
  { v:"128", date:"16 décembre", titre:"Partie contre le CPU : plus de blocage", img:"",
    points:["Le cadeau du gage s'ouvre à chaque fois sur le téléphone, même deux gages de suite",
            "Quand le CPU perd, ton téléphone choisit pour lui : la partie ne reste plus bloquée",
            "Le même mini-jeu ne tombe plus deux fois de suite",
            "Sur le téléphone, la pastille musique ne cache plus « Arrêter le jeu »"] },
  { v:"127", date:"16 décembre", titre:"Le Joueur 1 a enfin un visage", img:"",
    points:["Sur l'accueil « Personnages », le Joueur 1 a maintenant sa propre image, en grand",
            "Les boutons « + Changer de perso » sont montés dans les coins du haut",
            "Les boutons de modification des e-boys sont retirés (les modifs faites restent)"] },
  { v:"126", date:"15 décembre", titre:"E-boys : un crayon sur chaque miniature", img:"",
    points:["Le petit ✏️ sur une miniature ouvre directement sa modification",
            "Ctrl+V marche partout pendant la modification : clic droit sur une image › « Copier l'image », puis Ctrl+V",
            "Un lien d'image collé marche aussi"] },
  { v:"125", date:"15 décembre", titre:"E-boys : tout est modifiable (temporaire)", img:"",
    points:["« ✏️ Modifier » permet maintenant de tout changer : prénom, pseudo, âge, ville, type, titre",
            "Aussi sa phrase, son coup spécial, son statut, sa rareté et ses 4 stats",
            "« Tout remettre comme à l'origine » efface les modifs d'un e-boy"] },
  { v:"124", date:"15 décembre", titre:"E-boys : prénom et photo modifiables (temporaire)", img:"",
    points:["Dans le menu « + » de Lui, choisis un e-boy puis « ✏️ Modifier » sur sa photo",
            "Change son prénom, ajoute une photo (bouton ou Ctrl+V), et enregistre",
            "Les modifs restent sur l'appareil où tu les fais"] },
  { v:"123", date:"15 décembre", titre:"Musique de fond : Spotify uniquement", img:"",
    points:["Plus de YouTube en fond : c'est la playlist Spotify ou rien",
            "Pas de son ? Banque à gages › Musique de fond › « Connecter Spotify » sur la télé",
            "La musique se lance dès que la playlist Spotify est trouvée"] },
  { v:"122", date:"15 décembre", titre:"La fiche du Joueur 1 cache d'autres qualités…", img:"",
    points:["Sous ses stats, un bouton « Appuyer pour voir ses autres qualités »",
            "Une longue liste qui défile, avec un curseur, comme sur un vrai site",
            "Spoiler : la modestie n'est pas son point fort"] },
  { v:"121", date:"15 décembre", titre:"« Choisir » son perso : plus besoin de taper son prénom", img:"",
    points:["Un bouton « Choisir » sous chaque personnage : il se verrouille, s'allume et sa fiche passe en or",
            "Les deux persos choisis : JOUER lance directement la partie avec leurs noms",
            "Les boutons « + Changer de perso » marchent de nouveau"] },
  { v:"120", date:"15 décembre", titre:"Accueil « Personnages » : chaque fiche à côté de son perso", img:"",
    points:["La fiche de chacun est collée à son personnage, reliée par une bande à sa couleur",
            "Un gros « + » sur le côté pour changer de perso… avec un petit avertissement",
            "Le titre et JOUER restent au centre, le « VS » entre les deux fiches"] },
  { v:"119", date:"15 décembre", titre:"Accueil « Personnages » remis au propre", img:"",
    points:["Nouvelle mise en page : Lui à gauche, Elle à droite, les fiches et le « VS » au centre",
            "Plus rien ne se chevauche, quelle que soit la taille de l'écran",
            "Le code de connexion tient dans sa carte"] },
  { v:"118", date:"15 décembre", titre:"Choix des personnages, façon jeu vidéo 🎮", img:"",
    points:["Accueil « Personnages » : une fiche P1 / P2 pour chacun, avec stats et « VS »",
            "Le « + » à côté de chaque perso permet d'en choisir un autre… enfin, essayez",
            "Côté Lui : un menu de 100 e-boys avec raretés, filtres et « Au hasard »",
            "Les infos de la fiche d'Elle s'ouvrent avec le code d'accès"] },
  { v:"117", date:"15 décembre", titre:"Le lecteur de musique, partout", img:"",
    points:["Une pastille musique en bas à gauche de la télé (en haut à gauche sur les téléphones), sur tous les écrans",
            "Un appui : pochette, titre, artiste, Pause, Suivant, volume − / +, Muet et Auto",
            "Nouvelle image d'Elle sur l'accueil"] },
  { v:"116", date:"15 décembre", titre:"La playlist de la soirée sur Spotify", img:"",
    points:["Les 10 sons de la soirée sont dans une playlist Spotify « Le Jeu de Noël · la soirée »",
            "Spotify connecté : la télé la joue toute seule, sans rien coller dans la banque"] },
  { v:"115", date:"14 décembre", titre:"Musique de fond avec Spotify, sans pubs 🎶", img:"",
    points:["Banque à gages › Musique de fond : bouton « Connecter Spotify » (une fois, sur la télé)",
            "Colle le lien d'une playlist Spotify : elle tourne en aléatoire sur la télé",
            "Volume qui suit le jeu, Muet, Pause et Suivant marchent comme avant"] },
  { v:"114", date:"14 décembre", titre:"Nouveau mini-jeu : Action ou vérité 🍾", img:"",
    points:["Une table, une bouteille qui tourne, et 3 personnages fictifs avec vous",
            "Celui qui reçoit choisit Action ou Vérité sur son téléphone, sinon il boit",
            "Les personnages donnent des gages, provoquent, et font leurs gages en animation",
            "10 tours, des gages coquins et des provocations, chiffrés et privés",
            "Nouveau code d'accès : chaque appareil le demande une fois"] },
  { v:"112", date:"14 décembre", titre:"Couper la musique depuis la télé", img:"",
    points:["Bouton 🔊 Musique en bas de l'accueil : un appui pour couper, un autre pour remettre",
            "Touche M du clavier ou de la télécommande, sur tous les écrans de la télé",
            "La télé garde le choix, même si elle se recharge"] },
  { v:"111", date:"13 décembre", titre:"Nouvel accueil et modèle Personnages", img:"",
    points:["Accueil plus beau : Lui et Elle dans deux cartes sous JOUER, avec un témoin qui s'allume quand le téléphone est connecté",
            "Nouveau modèle d'accueil « Personnages », façon écran de choix de jeu vidéo (Elle en tenue de Noël, Lui en silhouette mystère)",
            "Choix du modèle sur l'écran des modes : 1 · Classique ou 2 · Personnages"] },
  { v:"110", date:"12 décembre", titre:"Bouton 🎶 toujours visible, télé à jour toute seule", img:"",
    points:["Le bouton 🎶 est toujours en haut à gauche des téléphones ; il dit si la télé doit être rechargée",
            "La télé vérifie toutes les 2 minutes s'il y a une nouvelle version et se recharge à l'accueil ou dans les menus, jamais en pleine partie"] },
  { v:"109", date:"12 décembre", titre:"Musique : Muet, volume à la main, Auto", img:"",
    points:["Dans le bouton 🎶 des téléphones : Muet, un curseur pour régler le volume soi-même, et Auto pour que le volume suive de nouveau le jeu"] },
  { v:"108", date:"12 décembre", titre:"Désarmer et XS dans la playlist", img:"",
    points:["Aya Nakamura et Josman rejoignent la playlist de la soirée : 10 sons"] },
  { v:"104", date:"12 décembre", titre:"4 sons de plus dans la playlist", img:"",
    points:["Conjugal Visit, Caméléon, Sors de ma life, Ensemble : 8 sons au total"] },
  { v:"103", date:"12 décembre", titre:"Playlist de la soirée", img:"",
    points:["La musique de fond tourne tout de suite, sans lien à coller : Cœur de pirate, Intense, Dans la peau, Effrayée",
            "Un lien de playlist YouTube dans la banque la remplace si besoin"] },
  { v:"102", date:"12 décembre", titre:"Musique de fond", img:"",
    points:["Une playlist YouTube tourne en aléatoire sur la télé toute la soirée (lien dans Banque à gages › Musique de fond)",
            "Le volume suit le jeu, en fondu : 50 % dans les menus, 35 % en mini-jeu, 60 % sur le gage, 80 % pendant le gage, 10 % quand un autre son passe",
            "Elle ne s'arrête jamais toute seule ; bouton 🎶 en haut à gauche des téléphones : pause, suivant, volume"] },
  { v:"101", date:"12 décembre", titre:"Premiers ordres du feu agressif", img:"",
    points:["52 ordres validés (25 pour lui, 27 pour elle) s'ajoutent tout seuls dans la banque, une seule fois",
            "Ils sont chiffrés dans le site : illisibles sans le code d'accès"] },
  { v:"100", date:"12 décembre", titre:"Ordres : coller toute une liste", img:"",
    points:["Dans la banque, le champ des ordres du feu agressif accepte un ordre par ligne : colle toute la liste d'un coup",
            "Les numéros et les puces sont enlevés, les doublons ignorés"] },
  { v:"99", date:"12 décembre", titre:"Feu vert · feu rouge agressif", img:"",
    points:["Nouveau gage-jeu : comme le classique, mais des ordres surgissent au hasard pendant 5 s, au vert comme au rouge",
            "À gauche en bleu pour lui, à droite en rouge pour elle",
            "Les ordres s'écrivent dans la banque à gages (section « ⛓️ Ordres » de chacun) et restent privés"] },
  { v:"98", date:"12 décembre", titre:"Banque › Paroles retirée", img:"",
    points:["L'ancien ajout de chansons à la main est supprimé : le jeu des paroles utilise sa propre liste de sons",
            "Les gages musicaux (champ « 🎵 Son ») restent comme avant"] },
  { v:"97", date:"12 décembre", titre:"Les paroles défilent avec la musique", img:"",
    points:["Dans Connaissez-vous les paroles ?, la télé affiche les paroles en même temps que le son, ligne par ligne",
            "Elles s'arrêtent juste avant la coupure : la suite reste à trouver"] },
  { v:"96", date:"12 décembre", titre:"Connaissez-vous les paroles ? refait", img:"",
    points:["Chacun son tour : la télé lance un son à un passage au hasard, le coupe, et le joueur écrit la suite sur son téléphone",
            "Réussi avec au plus un mot de travers ; les fautes d'orthographe et les accents ne comptent pas",
            "Comme des tirs au but : si l'un réussit et l'autre rate, la partie s'arrête, sinon on continue",
            "Les sons : Tiakola, Aya Nakamura, Josman, Gims et Booba, les paroles se trouvent toutes seules"] },
  { v:"95", date:"11 décembre", titre:"Accueil épuré", img:"",
    points:["Les phrases d'explication et l'état des manettes ne s'affichent plus sur l'accueil",
            "Sous Lui et Elle, on voit toujours « en attente » ou « connecté »"] },
  { v:"94", date:"11 décembre", titre:"Connexion par code", img:"",
    points:["Plus de QR code : sur la télé, touche « Code » sous ton nom",
            "Tape ce code dans l'appli du téléphone pour le connecter (majuscules ou minuscules, espaces au choix)",
            "Les téléphones déjà connectés le restent"] },
  { v:"93", date:"11 décembre", titre:"Nouvelle classe : Provocation", img:"",
    points:["La roue des classes a une 13e case : 😈 Provocation",
            "Range tes gages dans cette classe depuis la Banque à gages : la case sort dès qu'elle a des gages"] },
  { v:"92", date:"11 décembre", titre:"Un site plus simple", img:"",
    points:["Le visuel « Noir & or » est retiré : il reste Néon et Nuit dorée",
            "Une seule roue des classes : la roue de la fortune"] },
  { v:"91", date:"9 décembre", titre:"Nouveau mini-jeu : Pile ou face", img:"",
    points:["Un joueur annonce Pile ou Face sur son téléphone, à tour de rôle",
            "Une vraie pièce de 1 € est lancée en 3D : bonne réponse, il gagne ; mauvaise, il perd",
            "Jouable aussi contre le CPU, et dans le Labo"] },
  { v:"90", date:"7 décembre", titre:"Les paroles se trouvent toutes seules", img:"",
    points:["Dans Banque à gages › Paroles, donne juste le titre et le lien YouTube : le site trouve les paroles tout seul, sans te les montrer",
            "Pendant la partie, la musique se coupe à un moment tiré au hasard : jamais deux fois la même coupure de suite",
            "Astuce : la version « Audio » officielle colle mieux aux paroles qu'un clip"] },
  { v:"89", date:"7 décembre", titre:"Nouveau mini-jeu : Connaissez-vous les paroles ?", img:"",
    points:["🎤 La télé joue une chanson et la coupe d'un coup : chacun écrit la suite sur son téléphone, un point par mot juste",
            "2 chansons par manche, puis la chanson reprend pour entendre la bonne réponse",
            "Ajoute tes chansons dans Banque à gages › Paroles : lien YouTube, bouton « Couper ici », puis les paroles à trouver. Tout reste privé",
            "Le jeu ne sort au tirage que quand au moins une chanson est prête"] },
  { v:"88", date:"7 décembre", titre:"Le cadeau et le gage arrivent sur le téléphone", img:"img/cadeau-couvercle-b.webp",
    points:["Le coffret 3D s'affiche aussi sur le téléphone : touche-le, il s'ouvre dans ta main et la télé révèle le gage",
            "Le gage est écrit sur le téléphone, avec son niveau (Medium, Hard, Impossible), la durée tirée et la partie du corps",
            "L'accueil de la télé est plus lisible de loin : consignes et état des manettes en plus gros",
            "Le site se garde en mémoire sur l'appareil : il s'ouvre presque tout de suite et tient les petites coupures de wifi",
            "Les téléphones ne téléchargent plus les images des mini-jeux, ils chargent plus vite"] },
  { v:"85", date:"6 décembre", titre:"Un coffret à ouvrir pour révéler le gage", img:"img/cadeau-couvercle-v.webp",
    points:["Nouvel écran « Révéler le gage » : un coffret noir laqué créé en 3D, ruban à la couleur du perdant, qui flotte et tressaute",
            "En l'ouvrant, le couvercle s'envole, des rayons dorés jaillissent avec une gerbe d'étincelles, puis la roue arrive",
            "Le niveau du gage (Medium, Hard, Impossible) s'affiche maintenant à côté de la roue des classes, dès qu'elle tourne"] },
  { v:"84", date:"6 décembre", titre:"Le niveau du gage passe en premier, et un peu de ménage", img:"",
    points:["Sur l'écran du gage, l'échelle Medium · Hard · Impossible s'allume d'abord, puis le texte du gage apparaît",
            "Le Visuel 4 « Épure » est retiré : il ne collait pas à l'ambiance. Un nouveau visuel viendra plus tard",
            "Le mini-jeu Tir à la corde est retiré du tirage et du Labo"] },
  { v:"83", date:"6 décembre", titre:"Curling de Noël et niveau du gage", img:"",
    points:["Nouveau mini-jeu 🥌 Curling de Noël : piste en 3D, 2 manches de 3 pierres, la plus proche du centre marque",
            "Sur le téléphone : choisis l'effet, tire vers le bas comme un lance-pierre et lâche, puis frotte l'écran pour balayer",
            "Sur l'écran du gage, une échelle Medium · Hard · Impossible à droite montre le niveau du gage. Hard bat, Impossible brûle et fait trembler l'échelle"] },
  { v:"82", date:"6 décembre", titre:"Visuel 4 « Épure », classe Fantasme et gages longs", img:"",
    points:["Nouveau Visuel 4 · Épure : fond graphite, deux lueurs douces bleu et violet, titres fins et élégants, boutons en verre dépoli. À choisir en bas de l'écran Modes, les autres visuels restent disponibles",
            "Nouvelle classe de gages 💭 Fantasme, présente sur les deux roues des classes et dans la Banque à gages",
            "Les gages longs tiennent maintenant à l'écran : le texte s'élargit puis rétrécit juste assez pour ne plus toucher le haut ni les boutons"] },
  { v:"81", date:"4 décembre", titre:"Le tirage du mini-jeu en machine à sous", img:"",
    points:["Le tirage du mini-jeu devient un rouleau de machine à sous en 3D, une carte par jeu avec son icône",
            "Un meuble bordeaux et or avec des ampoules en chenillard qui suivent le rouleau",
            "Le rouleau ralentit, dépasse un peu puis revient se caler en claquant, et le jeu tiré s'illumine en or avec des étincelles"] },
  { v:"80", date:"4 décembre", titre:"La Traque quitte le tirage", img:"",
    points:["Le mini-jeu La Traque est retiré : il ne sera plus tiré pendant les parties, ni proposé dans le Labo"] },
  { v:"79", date:"4 décembre", titre:"Une nouvelle roue des classes", img:"img/ro-disque.webp",
    points:["Une roue façon casino, créée en 3D : disque laqué aux couleurs des classes, séparations et clous dorés",
            "Un cadre bordeaux et or avec 24 ampoules qui clignotent en chenillard pendant que la roue tourne",
            "Une languette dorée au rubis qui claque sur chaque clou, et une pluie d'étincelles quand la roue s'arrête",
            "L'ancienne roue est toujours là : choix « Roue des classes » sur l'écran des modes (1 · Classique ou 2 · Fortune)"] },
  { v:"78", date:"4 décembre", titre:"Rallye du salon : piste plus large et obstacles", img:"img/ry-voiture-b.webp",
    points:["La route est plus large et les virages plus doux",
            "Des obstacles à contourner sur la piste : boules de Noël, pomme de pin, cube en bois",
            "Conduite plus fluide : on glisse le long des bordures au lieu de rebondir, et la voiture se redresse toute seule près du bord"] },
  { v:"77", date:"4 décembre", titre:"Nouveau jeu : le Rallye du salon", img:"img/ry-voiture-v.webp",
    points:["Deux mini-voitures de rallye, un petit sapin attaché sur le toit, font la course sur le parquet du salon, autour du sapin",
            "Tout est créé en 3D : le circuit, ses bordures en sucre d'orge, les cadeaux et les deux voitures",
            "Flèches dorées pour accélérer, tremplins en bois pour sauter, et la voiture dérape en laissant des traces",
            "Des cadeaux à ramasser sur la piste : turbo, nitro pleine, ou une flaque de chocolat qui fait glisser l'autre",
            "3 tours, la même manette que le Grand Prix, et on peut l'essayer contre le CPU"] },
  { v:"76", date:"4 décembre", titre:"Le panneau Nouveautés", img:"",
    points:["Ce panneau ! Toutes les dernières mises à jour, depuis l'accueil",
            "Une petite étoile s'allume tant que vous n'avez pas vu la dernière nouveauté"] },
  { v:"75", date:"4 décembre", titre:"Le Duel de mages, tout en 3D", img:"img/mage-elle-portrait.webp",
    points:["Les deux mages refaits en vraie 3D, avec une pose pour chaque action : attaque, saut, coup reçu, ultime, victoire",
            "Une nouvelle île flottante dans les nuages, ses cristaux et ses lanternes qui brillent",
            "Un ciel de nuit avec aurore, lune et château, qui bouge doucement avec la caméra",
            "Nouvelles cartes de joueur : portrait, élément, vies, pourcentage et jauge d'ultime"] },
  { v:"74", date:"4 décembre", titre:"Un site plus beau, rendu avec Blender", img:"img/bombe.webp",
    points:["Nouveau salon de Noël en fond d'écran",
            "Les bolides et la bombe deviennent de vrais objets 3D",
            "Le menu des modes rangé en grille, plus lisible sur la télé",
            "Retouches du visuel « Velours & Gui »"] },
  { v:"", date:"4 décembre", titre:"Blackjack", img:"",
    points:["Nouveau mini-jeu : le Blackjack, sur une vraie table de casino",
            "Nouveau bouton « Révéler le gage » à la fin d'une manche"] },
  { v:"", date:"4 décembre", titre:"Rouge ou Noir et la manette", img:"",
    points:["Nouveau mini-jeu : Rouge ou Noir",
            "La Banque à gages s'ouvre aussi depuis le téléphone",
            "Bouton « Passer ⏭ » pendant le minuteur d'un gage"] },
  { v:"", date:"3 décembre", titre:"Tirage et roue des classes", img:"",
    points:["« Passer ⏭ » tire un autre mini-jeu au hasard",
            "Le tirage du mini-jeu mélange les cartes en douceur",
            "Nouvelle roue des classes"] }
];

(function(){
  var CLE = "jdn-notes-vu";
  function derniere(){ return NOUVEAUTES.length ? (NOUVEAUTES[0].v || NOUVEAUTES[0].titre) : ""; }
  function vue(){ try{ return localStorage.getItem(CLE) === derniere(); }catch(e){ return true; } }
  function majPoint(){ var b = document.getElementById("btnNotes"); if(b) b.classList.toggle("non-vu", !vue()); }
  function echap(s){ return String(s).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
  function rendre(){
    var box = document.getElementById("npListe"); if(!box || box.dataset.ok) return;
    box.innerHTML = NOUVEAUTES.map(function(n, i){
      return '<article class="np-maj'+(i===0?' np-recent':'')+'">'
        + (n.img ? '<img class="np-img" src="'+echap(n.img)+'?v='+(window.VERSION_SITE||"1")+'" alt="" loading="lazy">' : '<span class="np-img np-etoile" aria-hidden="true">✦</span>')
        + '<div class="np-corps"><p class="np-meta">'+(n.v?'<span class="np-v">v'+echap(n.v)+'</span>':'')+'<span>'+echap(n.date)+'</span>'+(i===0?'<span class="np-new">Nouveau</span>':'')+'</p>'
        + '<h3 class="np-titre">'+echap(n.titre)+'</h3>'
        + '<ul>'+n.points.map(function(p){ return '<li>'+echap(p)+'</li>'; }).join("")+'</ul></div></article>';
    }).join("");
    box.dataset.ok = "1";
  }
  var avant = null;
  window.ouvrirNotes = function(){
    rendre(); avant = document.activeElement;
    var p = document.getElementById("notesPanneau"); p.hidden = false;
    document.getElementById("npListe").scrollTop = 0;
    try{ localStorage.setItem(CLE, derniere()); }catch(e){}
    majPoint();
    try{ document.getElementById("npFermer").focus({preventScroll:true}); }catch(e){}
  };
  window.fermerNotes = function(){
    document.getElementById("notesPanneau").hidden = true;
    try{ if(avant && avant.focus) avant.focus({preventScroll:true}); }catch(e){}
  };
  function brancher(){
    var b = document.getElementById("btnNotes"), p = document.getElementById("notesPanneau");
    if(!b || !p) return;
    b.onclick = window.ouvrirNotes;
    document.getElementById("npFermer").onclick = window.fermerNotes;
    p.onclick = function(e){ if(e.target === p) window.fermerNotes(); };
    window.addEventListener("keydown", function(e){
      if(p.hidden) return;
      if(e.key==="Escape" || e.key==="Backspace" || e.key==="GoBack" || e.key==="BrowserBack" || e.key==="Enter"){ e.preventDefault(); e.stopImmediatePropagation(); window.fermerNotes(); return; }
      /* Flèches haut/bas de la télécommande : faire défiler la liste */
      if(e.key==="ArrowDown" || e.key==="ArrowUp" || e.key==="PageDown" || e.key==="PageUp"){
        e.preventDefault(); e.stopImmediatePropagation();
        var l = document.getElementById("npListe"), pas = (e.key.indexOf("Page")===0 ? 0.85 : 0.35) * l.clientHeight;
        l.scrollTop += (e.key==="ArrowDown"||e.key==="PageDown") ? pas : -pas;
        return;
      }
      e.stopImmediatePropagation();
    }, true);
    majPoint();
  }
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", brancher); else brancher();
})();
