# Le Jeu de Noël

Jeu de soirée à deux, du type « vodka games » : on joue à un mini-jeu, le perdant reçoit un gage, et il choisit entre **le faire** ou **boire**. Le jeu s'affiche sur la télé (navigateur de la smart TV ou ordinateur branché), et chaque joueur utilise son téléphone comme manette.

Conçu par Hicham (avec Claude) pour une longue soirée à deux. Les deux joueurs peuvent faire évoluer le site.

Site en ligne : https://lafhalehicham608-crypto.github.io/jeu-de-noel/

> Ce dépôt est **public**. N'y écrivez jamais de gages personnels, de phrase secrète, de lien privé, de code d'accès ou d'information personnelle. Les gages, les photos et les réglages privés vivent uniquement dans la base Firebase, rangés sous une clé secrète.

---

## 1. Comment on joue

1. **Accueil (télé)** : bouton JOUER et deux QR codes, **Lui** (bleu) et **Elle** (violet). Chacun scanne le sien : son téléphone devient sa manette.
2. **Joueurs** : chacun tape son prénom sur son téléphone et appuie sur « Valider · je suis prêt ». Quand les deux sont prêts, la partie classique démarre seule après 3 secondes (« Modifier mon prénom » annule). Le bouton « C'est parti » de la télé mène toujours aux modes.
3. **Modes** : mode classique, banque à gages, et le **Labo**.
   - Le Labo est rangé en 4 onglets : **🎮 Mini-jeux** (réglages juste au-dessus : après le jeu, niveau, CPU, élément des mages), **🎁 Types de gage** (un exemple par option, ou un gage tiré de la banque), **📒 Tous mes gages** (toute la banque d'un joueur, derrière son code, filtrable par niveau, classe et mot-clé : on clique sur un gage précis pour le simuler comme s'il venait de tomber) et **🖥 Autres écrans**. On revient toujours sur l'onglet d'où l'on vient.
   - Réglages : niveau des gages, gage après le mini-jeu ou retour direct, élément imposé aux mages, qui reçoit le gage.
4. **Mode classique** : une séquence de 3 parties.

   | Partie | Manches | Gages tirés |
   |---|---|---|
   | Medium | 5 | medium uniquement |
   | Hard | 10 | medium ou hard |
   | Impossible | 10 | hard ou impossible |

5. **Une manche** : le mini-jeu est tiré par une **machine à sous** (un rouleau 3D de cartes icône + nom tourne dans un meuble bordeaux et or avec ampoules en chenillard, ralentit, dépasse un peu puis revient se caler sur le jeu tiré, étincelles ; icônes dans `JEUX[].ic` de `js/base.js` ; l'ancienne roue reste dans le code, `TIRAGE_JEU = "roue"` dans `js/tv.js`) → on joue → le perdant reçoit un gage.
6. **Fin de partie** : tableau par joueur (manches perdues, gages faits, verres bus).
7. **Compteur de verres** en haut à droite, sur toute la soirée.
8. **Passer ce jeu** : remplace le mini-jeu par un « choix libre » joué en vrai (on indique ensuite qui a gagné).
9. **Arrêter le jeu** : bouton en bas à gauche (double appui), touche Retour ou Échap.

Code couleur partout : **bleu = Lui**, **violet = Elle**.

### Les mini-jeux

| Mini-jeu | Principe |
|---|---|
| Premier qui tape | Réflexe : taper dès que l'écran s'allume (trop tôt = perdu). |
| Carte haute | Chacun retourne une carte, la plus basse perd. |
| Chrono à l'aveugle | Taper au plus près d'une durée cible annoncée. |
| Mini circuit | Course vue de dessus, 2 tours, sortir de la piste = explosion. |
| Dernière carte | Jeu de cartes à couleurs (main privée sur le téléphone). Design original. |
| Duel de bolides | Combat de voitures vue de dessus, 100 PV chacun, 90 s. Les voitures dérivent ; nitro (tenir), missiles à tête légèrement chercheuse, chocs qui font mal à celle qui se fait percuter, barils explosifs, plaques de boost, bonus (réparation, triple tir, nitro plein). Au temps : le plus de PV gagne. |
| Rallye du salon | Mini-voitures de rallye (un petit sapin sanglé sur le toit) vues de dessus, sur un circuit posé sur le parquet du salon autour du sapin, 3 tours, un seul écran. Tout est rendu dans Blender. La voiture accélère seule : on tourne (elle dérape et laisse des traces), nitro à tenir, bordures sucre d'orge le long desquelles on glisse (la voiture se redresse toute seule près du bord), obstacles à contourner sur la route (boules, pomme de pin, cube en bois). Flèches dorées = accélérateur, planches en bois = tremplin, cadeaux = bonus au hasard (turbo, nitro pleine, ou flaque de chocolat laissée derrière soi qui fait partir l'autre en tête-à-queue). Mêmes touches et même manette que le Grand Prix. |
| Grand Prix de Noël | Course en fausse 3D, écran partagé (Lui en haut, Elle en bas), route de nuit enneigée, 3 tours. La voiture accélère seule : on tourne, on évite le trafic et le décor (sortir de la route ralentit). Nitro à tenir, aspiration derrière l'autre pour la remplir, plaques de boost. Petit coup de pouce au joueur très en retard. |
| Sumo sur la glace | Vue de dessus, deux sumos sur un lac gelé. Joystick pour glisser, CHARGE à tenir puis lâcher pour foncer : plus c'est chargé, plus l'autre part loin. La glace se fissure puis casse depuis le bord, de plus en plus vite. Tomber à l'eau = manche perdue ; 3 manches gagnantes. |
| Dessine-moi | L'un dessine au doigt sur son téléphone un mot secret (couleurs, tailles, gomme, annuler), le dessin apparaît en direct sur la télé ; l'autre devine à voix haute, le dessinateur appuie sur « Trouvé ». 75 s, indices de lettres à 35 s et 55 s, un mot peut être passé (−10 s). On inverse : celui qui a fait deviner le plus vite gagne. |
| La Bombe | Une bombe de Noël passe d'un téléphone à l'autre. Pour la renvoyer : réussir une mini-épreuve (chiffre ou calcul, intrus, flèche ou flèche opposée, couleur de l'écriture, plus grand / plus petit, toucher dans l'ordre, compter). Erreur = nouvelle épreuve et la mèche saute de 2,5 s. Mèche de 34 à 52 s (cachée, et la mèche affichée ment un peu), épreuves de plus en plus dures. Elle explose chez le perdant. |
| Quiz culture G | 4 choix, premier à 2 bonnes réponses, jamais deux fois la même question. |
| Rouge ou Noir | Roulette de casino (37 cases, zéro vert). Chacun mise en secret sur Rouge, Noir ou Vert (téléphone, ou clavier : Lui 1/2/3, Elle 8/9/0), 12 s pour miser. Seul à avoir raison : +1 ; vert gagnant : +2. Premier à 2 points. |
| Blackjack | Duel contre le croupier : chacun tire ou reste en même temps (téléphone, ou clavier : Lui 1 / 2, Elle 8 / 9, 20 s par main). Le croupier tire jusqu'à 17. Le meilleur résultat face au croupier marque (blackjack > gagné > égalité > perdu ; à égalité, le plus près de 21). Premier à 2 points. |
| Qui est-ce ? | 16 personnages ; thèmes imposés ou questions à deux ; accuser faux = éliminé. Le téléphone montre la fiche de son personnage, la grille d'élimination est cachée derrière un bouton. |
| Duel de mages | Combat de plateformes vu de côté, façon « Smash » : chaque coup fait monter le pourcentage de l'autre, plus il est haut plus il vole loin ; sortir l'autre de l'écran lui prend une vie (3 vies). Joystick pour bouger et viser, SORT (taper = tir rapide, tenir = boule chargée), DASH (traverse et frappe, sert aussi à revenir), double saut, ULTIME de l'élément tiré au hasard (feu : pluie de météores, glace : blizzard qui gèle, foudre : tempête d'éclairs). Caméra qui suit et zoome. Tout est en 3D rendu dans Blender : île flottante enneigée (sapins décorés, lanternes, cristaux), ciel d'hiver (aurore boréale, lune, château illuminé), deux mages assortis (Lui en capuche saphir, Elle en chapeau pointu améthyste) avec six poses, portraits dans les cartes de score. |
| Curling de Noël | Vue 3D derrière le lanceur, la caméra suit la pierre jusqu'à la maison. 2 manches de 3 pierres chacun. Sur le téléphone : choisir l'effet (gauche / droite), tirer vers le bas comme un lance-pierre (force et direction) puis lâcher ; pendant la glissade, frotter l'écran pour balayer (la pierre va plus loin et tourne moins). Seul le joueur le plus proche du centre marque, 1 point par pierre plus proche que la meilleure adverse. Égalité : pierre décisive. Clavier : Lui Q/D + Z (tenir, lâcher, puis taper pour balayer) + E effet ; Elle ←/→ + ↑ + Entrée. |

Sur téléphone, les jeux d'action (Mini circuit, Duel de bolides, Grand Prix, Rallye du salon, Sumo, Duel de mages) se jouent **à l'horizontale, à deux mains** : direction ou joystick sous le pouce gauche, boutons d'action sous le pouce droit. En vertical, la manette demande de tourner le téléphone (sur Android, bouton « Plein écran horizontal » ; « Rester en vertical » garde l'ancienne disposition).

**Appli manette** : sur téléphone, le site s'installe sur l'écran d'accueil (Android : menu ⋮ → « Installer l'application » ; iPhone : Safari → Partager → « Sur l'écran d'accueil ») et s'ouvre en plein écran. L'appli retient la dernière télé et le dernier joueur. Le zoom (pincer, double appui) est bloqué sur la manette.

Les touches clavier pour tester sans téléphone sont indiquées dans le code de chaque jeu (`js/jeux/…`).

### Les gages

Ordre à l'écran :
1. Le gage s'affiche, avec la fourchette de durée et la roue du corps s'il y en a.
2. **Je le fais / Je bois** (seulement « Je le fais » pour un gage obligatoire).
3. Si accepté : **roue du corps** → **tirage de la durée** (arrondie à 15 s) → **lancer le minuteur** (pause possible) → alarme « ARRÊTEZ ! » → manche suivante. Pendant le minuteur, un petit bouton **Passer ⏭** en bas à droite arrête tout de suite le minuteur et passe à la manche suivante (le gage compte comme fait).
4. **Classes de gages** : après la manche, l'écran du gagnant attend qu'on appuie sur **🎁 Révéler le gage** (télé, Entrée ou téléphone) ; alors une **roue des classes** tourne sur la télé (Oral, Préli, Pénétration, Anal, Objet, Edging, Violence, Humiliation publique, Orgasme, Free use, Fantasme, Autres) et s'arrête sur la classe du gage tiré : le gage est tiré en premier, chaque gage disponible pour le perdant et le niveau de la partie a la même chance de tomber (une classe avec beaucoup de gages tombe donc plus souvent). Toutes les cases restent identiques pendant la rotation. Deux roues au choix sur l'écran Modes (« Roue des classes ») : **1 · Classique** (dessin SVG) ou **2 · Fortune** (par défaut : roue de casino rendue avec Blender, disque laqué, cadre bordeaux et or, 24 ampoules en chenillard, languette dorée au rubis qui claque sur chaque clou, étincelles à l'arrêt ; choix gardé dans `jdn-roue`). Un gage non classé compte comme « Autres ». Si la banque est vide, la roue est sautée. La classe s'affiche en badge sur l'écran du gage et sur les téléphones. Dans la banque, chaque gage a un menu **Classe** (à l'ajout et dans « Modifier »), et la liste est triée par classe (les non classés en premier). Sous chaque classe, un petit bouton **+ Ajouter** ajoute un gage directement dans cette classe, ce niveau et pour ce joueur (Entrée pour valider, Maj+Entrée pour une nouvelle ligne).
5. **Gages-jeux** : un gage peut avoir un mini-jeu qui se joue pendant son minuteur. Premier : **🚦 Feu vert · feu rouge** : la télé alterne au hasard le vert (4 à 13 s : on fait le gage) et le rouge (2,5 à 8 s : on s'arrête net), avec un son et l'écran qui se teinte ; les téléphones l'affichent aussi (et vibrent sur Android). La pause fige aussi les feux. Sans durée choisie, le gage dure entre 1 et 3 min.
6. **Gages musicaux** : dans la banque, un gage peut avoir un **lien YouTube** (champ « 🎵 Son », vérifié en direct : le jeu dit si la vidéo accepte d'être lue dans un autre site). Quand le gage est accepté, un bouton **▶ Play** lance la vidéo en grand **sur la télé** (son et paroles d'une vidéo « lyrics »). Pause, Reprendre et Recommencer sur la télé et sur les deux téléphones (télécommande, rien ne sort du téléphone). Le gage dure **toute la chanson** : pas de minuteur, l'alarme « ARRÊTEZ ! » sonne à la fin. Seul l'identifiant de la vidéo est rangé dans la banque privée, jamais dans ce dépôt. Code : `js/son.js`.

Dans le texte d'un gage :
- **X** = l'endroit où s'écrit la durée tirée ;
- **Z** = l'endroit où s'écrit la partie du corps tirée.

### Visuels
- **Visuel 3 · Noir & or** : Noël et sexy façon lingerie chic. Noir profond satiné, dentelle brodée de fil d'or en haut et en bas, gui doré, cœurs dorés qui tombent avec la neige, boutons or, nœuds de satin noir liseré d'or, contour de lèvres doré sur l'écran de gage. Titres en Bodoni Moda italique, touches manuscrites en Pinyon Script. Le rouge n'est qu'une petite touche. Fichier `visuel-3.css`.
- **Visuel 2 · Nuit dorée** (par défaut) : décor de salon rendu dans Blender (rideau de velours prune, boules de Noël et guirlandes floues, `img/fond-salon.webp`), or champagne, titres en Cormorant Garamond, interface en Manrope, verre dépoli, neige fine. Fichier `visuel-2.css`, actif quand la page a `data-visuel="2"`.
- **Visuel 1 · Néon** : le visuel d'origine (`style.css` seul). On choisit le visuel en bas de l'écran **Modes** (1, 2 ou 3). Le choix est gardé sur la télé et suivi par les téléphones.
- Une copie complète du site tel qu'il était avant la refonte visuelle est gardée dans la branche `visuel-1`.

---


## Mode contre le CPU (pour tester seul)

Sur l'écran **Qui joue ce soir ?**, le bouton **🤖 Jouer contre le CPU** met le CPU à la place d'Elle (prénom « CPU 🤖 », déjà prêt). On joue Lui au clavier (ZQSD, etc.) ou avec son téléphone. Dans le Labo, la ligne **Adversaire (côté Elle)** fait la même chose. Le CPU joue réflexe, carte haute, chrono, mini circuit, dernière carte, quiz (environ une bonne réponse sur deux), la Bombe, Rouge ou Noir, Blackjack, duel de bolides, Grand Prix, Rallye du salon, sumo et duel de mages. Dessine-moi et Qui est-ce ? demandent un humain : ils sont sautés à la roulette quand le CPU joue. Les gages restent à choisir à l'écran. Code : `js/cpu.js`.

## 2. Banque à gages

- Objectif : 500 gages. Classement **Lui / Elle** et **Medium / Hard / Impossible**.
- Options par gage : **minuteur** (durée min / max), **roue du corps** (féminine ou masculine), **gage obligatoire** (pas de « Je bois », **3 maximum par personne**, badge doré), **classe** (voir plus bas), **mini-jeu** (gage-jeu, voir plus bas).
- Écrire est libre ; lire les gages est protégé par un code.
- **Personnages** : bouton en haut de la banque. Liste des personnages de « Qui est-ce ? », ajout d'images (Ctrl+V ou photo), thèmes et questions personnalisés.
- **Mode banque seule** : ajouter `#banque` à l'adresse pour remplir la banque depuis un téléphone sans prendre la place de la télé. Dans l'appli manette installée, le bouton **📒 Banque à gages** y mène directement, et **← Manette** ramène à la manette.
- **Code d'accès** : la télé et la banque s'ouvrent avec un code d'accès (demandé une fois par appareil). Le code donne, par PBKDF2-SHA-256 (250 000 tours), la clé qui sert d'adresse aux données dans Firebase ; seule une empreinte de contrôle est dans le dépôt, jamais le code. Les anciens liens privés (`#cle=…`) ne donnent plus accès : ouverts une fois sur un appareil où l'on entre le code, ils servent à déménager l'ancienne banque (copie puis effacement de l'ancienne). Un code court reste devinable par quelqu'un qui lit ce dépôt : un code long avec des lettres est plus sûr.

---

## 3. Organisation des fichiers

```
index.html            la page : tous les écrans (HTML) + chargement des scripts
style.css             tous les styles
config.js             configuration Firebase (non secrète)
js/base.js            contenu de base, outils, état du jeu, banque (données), avatars, durées, roues du corps
js/tv.js              écrans de la télé : accueil, joueurs, modes, intro, roulette
js/nouveautes.js      panneau « Nouveautés » de l'accueil (liste NOUVEAUTES, la plus récente en haut)
js/personnages.js     personnages, fiches, page Personnages, éditeur d'image, thèmes et questions
js/gage.js            résultat de manche, page de gage, fin de partie
js/labo.js            Labo : tests des mini-jeux et des écrans de gage
js/manette.js         clavier de la télé, liaison téléphone ↔ télé, affichage de la manette
js/demarrage.js       démarrage, salon temps réel, banque privée, mode banque seule, VERSION_SITE
js/jeux/quiz.js       quiz culture générale
js/jeux/qui-est-ce.js Qui est-ce ?
js/jeux/mages.js      Duel de mages
js/joystick.js        joystick partagé (JOY / JOYK / envoyerJoy) de Sumo et du Duel de mages
sw.js                 mise en mémoire du site sur l'appareil (fichiers ?v= gardés, page par le réseau d'abord, jamais Firebase en direct)
js/jeux/classiques.js dernière carte, circuit, chrono, réflexe, carte haute
js/jeux/bolides.js    Duel de bolides
js/jeux/grandprix.js  Grand Prix de Noël
js/jeux/rallye.js     Rallye du salon (le tracé de la piste y est recopié depuis le script Blender)
js/jeux/sumo.js       Sumo sur la glace
js/jeux/dessin.js     Dessine-moi (et sa liste de mots)
js/jeux/bombe.js      La Bombe
js/jeux/curling.js    Curling de Noël
js/jeux/pileface.js   Pile ou face (pièce de 1 € en SVG, lancer 3D, choix sur le téléphone)
js/jeux/paroles.js    Connaissez-vous les paroles ? + éditeur Banque › Paroles (titre + lien YouTube ; paroles synchronisées cherchées sur lrclib.net et rangées en privé : medias/paroles ; coupure tirée au hasard ; jamais de paroles dans le code)
sorciere-*.webp       ancienne sorcière illustrée (secours du Duel de mages si les images 3D ne chargent pas)
img/                  images 3D rendues dans Blender : fond-salon (décor du Visuel 2), voiture-b / voiture-v (Duel de bolides), bombe (La Bombe),
                      mg-ciel / mg-ile / mage-lui-* / mage-elle-* (Duel de mages),
                      ry-salon / ry-voiture-b / ry-voiture-v / ry-cadeau (Rallye du salon)
                      ro-disque / ro-cadre / ro-pointeur / ro-moyeu (roue des classes n°2, blender/scene_roue.py),
                      cadeau-corps-b/v / cadeau-couvercle-b/v (coffret de « Révéler le gage », blender/scene_cadeau.py)
visuel-2.css          Visuel 2 « Nuit dorée » (surcharge de style.css)
visuel-3.css          Visuel 3 « Noir & or » (surcharge de style.css)
manifest.webmanifest  fiche de l'appli installable (nom, icônes, plein écran)
icone-*.png, apple-touch-icon.png  icônes de l'appli
```

Les scripts sont de simples fichiers chargés dans l'ordre par `index.html` et partagent les mêmes variables globales : **l'ordre des balises `<script>` compte**.

### Données (Firebase, projet « Noel Game »)
- **Firestore** : `salons/{empreinte}/gages/{id}` (gages) et `salons/{empreinte}/medias/{id}` (avatars, images des personnages `p-…`, thèmes et questions `qui-textes`). Règles : seulement sous un salon de 64 caractères, collections `gages` et `medias`.
- **Realtime Database** : `salles/{id}` (état du jeu, actions des téléphones, présence, images de « Qui est-ce ? »). Règles : identifiant d'au moins 12 caractères.

---

## 4. Règles pour modifier le site

1. **Changer la version à chaque publication**, sinon télés et téléphones gardent l'ancienne en mémoire : remplacer partout `?v=91` dans `index.html` (et dans `visuel-2.css` pour le fond) et `VERSION_SITE` dans `js/demarrage.js` par le numéro suivant. Les images de `img/` prennent la version du script qui les charge. Les téléphones se rechargent tout seuls quand la télé a une version plus récente.
2. **Ne pas changer** les chemins Firebase ni le calcul de l'empreinte, sinon les données deviennent introuvables.
3. **Tester avant de jouer** : télé + deux téléphones (ou deux onglets avec les liens des QR codes), via le Labo : au moins le mini-jeu modifié et un gage.
4. **Ne pas modifier en même temps** que l'autre personne.
5. **Rien de personnel dans le dépôt** : il est public.
6. Publication : un commit sur `main` ; GitHub Pages met le site à jour en une minute environ.
7. **Images 3D** (`img/`) : rendues dans Blender par des scripts de scène gardés hors du dépôt. Elles gardent le cadre du dessin qu'elles remplacent (voiture 92 x 52, avant vers la droite ; bombe 2,6 rayons de côté ; mages 560 px, pieds au même point ; île calée sur le monde 1600 x 1000 ; salon du rallye calé sur le monde 1600 x 900, voitures 72 x 44) ; si une image ne charge pas, le jeu reprend son dessin à la main.
8. **Nouveautés** : à chaque mise à jour visible, ajouter une entrée en haut de `NOUVEAUTES` dans `js/nouveautes.js` (version, date, titre, points). Le point doré du bouton se rallume tout seul.
