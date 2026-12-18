# Sur le carreau v2 (3D) : état actuel (décembre 2026)

> Doc court, lu au début de chaque chantier. **Le code du dépôt fait foi.** Le détail technique (fonctions, clés de stockage, temps d'animation, liste des tests) se lit dans le code, dans `docs/architecture.md` et dans `docs/reference-technique.md` (ancienne version longue de ce doc), seulement en cas de besoin. Historique : `docs/journal.md`.
> Mise à jour en fin de chantier : **modifier les lignes concernées** (pas de réécriture complète, pas de section datée). Copie identique dans le projet claude.ai « The Floor Hess ».
> Méthode BMAD : `docs/brief.md`, `prd.md`, `ux.md`, `architecture.md` (copies dans `bmad/` du projet claude.ai) ; stories dans `docs/stories/` (`README.md` = ordre et statuts). `reference/analyse-the-floor.md` (projet claude.ai) = source d'idées, pas cahier des charges.

## Objectif
Jeu web de salon inspiré de The Floor : duels de catégories sur une grille de territoires. Réponses à l'oral, un arbitre valide sur son téléphone (la « régie »). Identité propre : rien de l'émission (nom, logo, polices, musiques, visuels). Cible : soirées entre amis et familles, sans que Ced ait à expliquer. 100 % statique et gratuit (GitHub Pages, PeerJS public). Plateforme visée : ordinateur branché en HDMI sur la TV (le navigateur de la TV Samsung marche, en mode allégé), téléphone en régie, **même wifi obligatoire**.
- **v2** : évolution des animations vers Three.js (3D), à partir du code de la v1. La **v1 est gelée** : tag `V1.0` du dépôt `thomeced/sur-le-carreau`, plus de nouveau contenu dedans ; tout chantier se fait ici.

## Dépôt et façon de travailler
- https://github.com/thomeced/exemple-sur-le-carreau-3d (v2), branche `main` ; GitHub Pages à vérifier pour ce dépôt.
- v1 de référence : https://github.com/thomeced/sur-le-carreau, tag `V1.0` (lecture seule).
- Un chantier = une conversation = une branche = une PR, relue et fusionnée par Ced. Commits signés `thomeced@users.noreply.github.com`.
- **Chaque PR qui touche JS, CSS ou HTML** : `python3 tools/version.py` (version des fichiers contre le cache de la TV ; `--verifier` contrôle).
- **Tests** (`tests/`, Node + Playwright de l'environnement, mode d'emploi dans `tests/README.md`) : avant la story, seulement les suites concernées ; après, toute la suite. N'afficher que les échecs.
- **Contenu** : rédigé directement dans le format final (fichier de catégories), relu par Ced sur le diff de la PR. Pas de brouillon Markdown recopié ensuite.
- Pas de code copié dans le projet claude.ai. Pour un aperçu : page autonome reconstruite depuis le dépôt, publiée en artefact.
- Réseau de Claude : Wikimedia bloqué, donc les scripts de téléchargement de photos se lancent dans le Terminal du Mac de Ced (`~/Documents/The Floor Hess`).

## Carte des fichiers
- `index.html` + `style.css` : écran du jeu (accueil au QR code, plateau, duels) et régie (`#arbitre`).
- `js/textes.js` : **tous les textes de l'interface** (`TXT.fr`, `TXT.en`, `T('clé')`). Tout nouveau texte va ici.
- `js/*.js` : scripts classiques à espace global partagé, chargés dans l'ordre d'`index.html` (un fichier n'utilise au chargement que ce qui est déclaré avant lui) : base, liaison, duel, accueil, grille, choix des catégories, plateau (+ `plateau-lite`), transitions, régie, aide, animation, main.
- `js/scene3d.js` (v2) : module chargé en dernier, qui expose `SLC3D` (scène three.js, `pret`, `rendre()`) ; three.js et ses modules de rendu copiés dans `vendor/` (recette dans `vendor/README.md`), chargés seulement si la 3D est possible. Sinon rendu v1 ; `?3d=0` la coupe (mémorisé), `?3d=1` la force.
- `js/salle3d.js` (v2, story 14.2) : salle, estrade, grand écran et plateau en 3D. Le plateau SVG de `js/plateau.js` reste la référence (règles, clavier, animations) : invisible en 3D, il est recopié sur les dalles à chaque changement. Story 14.3 : les animations 3D (allumage, tirage, lumières, glissement de caméra) suivent les étapes de `G` ; `LIT3D` dans `js/plateau.js` règle l'allumage de 10 s. Story 14.4 : vague de capture dessinée dans le matériau des dalles (`G.vague`, posé par `gcapture3d`), case d'or (reflet, salle dorée, « +5 s ») ; en 3D, noms centrés sur leur territoire (le SVG les garde sur la case d'origine), qui y passent par un fondu (0,3 s puis 0,4 s), aussi quand un joueur sort ou hérite d'une catégorie (correctif du 18/12). Story 14.5 : sacre en 3D (`SLC3D.plateau.sacre`, piloté par `gsacre` de `js/transitions.js`) : la musique part à 9 s du générique avec la dernière vague (3,7 s), caméra jusqu'au grand écran, carton sur l'écran, salle qui reste dorée. Story 14.6 : vue Duel (pose `duel`, réglages `SLC3D.plateau.duel`) dès que `#game` est affiché pendant une partie en grille : caméra en « Survol » (4 s) aller et retour, salle tamisée, animateur qui sort à droite au début du compte à rebours, contenu de `.dscreen` posé sur l'écran 3D (`html.slc3d-duel`, `--e3l/t/w/h`) ; au retour (`gretour`, classe `dsort3`), la vague part une fois la caméra revenue. Story 14.10 : zoom sur le grand écran dès la sortie de l'animateur (pose `zoom`, `DUEL.zoom`, `ZD`), salle au noir, recul 1,5 s après la fin du duel. Correctif du 18/12 : bandeau et écran sans transition tant que la caméra n'est pas arrivée (`slc3d-pose`), fondu de sortie avec `slc3d-quitte` ; plus de flash au passage vers le duel. Story 14.7 : bandeau du duel « Fusion 1 » (`.dband` en grille 3 × 2 de blocs de verre, catégorie dorée, main en violet, noms 2/3 plus larges que les chronos, `bandFit()` de `js/duel.js` qui resserre les textes trop longs), avec ou sans 3D. Les tests de la v1 tournent sans 3D (`tests/serveur.js`) ; ceux de la 3D passent `avec3d`.
- `js/finale.js` (story 16.1) : finale à deux manches gagnantes (`G.fin`, phases `bascule`, `ordre`, `pret`, `mystere`, `duel`, `fin`), carton `#gfin` sur le plateau, choix dans « Détails » et sur la régie (`finView`, commandes `ford` et `fman`), catégories jouées dans `G.jouees` ; ambiance « Rubis » par `html.slc-finale` (CSS, et en 3D projecteurs et liseré rouges dans `js/salle3d.js`). `FINALE` : `?finale=0` ou `slc-finale` = 0 la coupe (tests de la v1).
- `js/intro3d.js` (v2, story 14.8) : intro « Allumage » en 3D (`SLC3D.intro`), pilotée par `intro.js`, qui garde boutons, musique et synchro ; scène construite au lancement de l'intro et libérée à la fin ; canvas par-dessus le jeu (`html.slc3d-intro`), plateau en pause (`SLC3D.introActive`). Photos dans `assets/intro3d/` (20 candidats, famille en caméo) ; animateur : `assets/intro/host-*.webp`. Sans 3D ou si une photo manque : intro v1.
- Catégories : `categories.js` (Famille FR), `packs/pro.js` (édition Pro, clés `pro_*`), `langues/en.js` (Famille EN, clés `en_*`). Format expliqué en tête de `categories.js`.
- **Fichiers générés, jamais modifiés à la main** : `photos.js` (`tools/photos-js.py`), `langues/photos-en.js` (`tools/photos-en.py`, à relancer après chaque `photos-js.py`), `silhouettes.js` (`tools/silhouettes/silhouettes.py`), `assets/intro/` (`tools/intro/calques.py`, sauf `logo.webp` et `logo-en.webp`).
- `perso.js` (types de jeu et leur rendu), `editeur.html` (catégories perso, pour la fille de Ced : mot à trous, photos, indices seulement), `intro.js` (intro « Allumage », 20 s, calée sur `generique.mp3`), `sons.js` + `assets/sons/` (bruitages Earshot, recette `tools/sons/earshot.sh`), `credits.html`.
- `tools/avatars/` (exploratoire, pas encore utilisé par le jeu) : `candidat_blender.py` construit un candidat 3D en `.glb` à partir d'une fiche JSON et du pack Quaternius (hors dépôt) ; mode d'emploi dans `tools/avatars/README.md`, suivi dans `plans/avatars-3d-blender.md` (projet claude.ai).

## Règles du jeu
- **Duel** : deux chronos de 40 s, seul tourne celui du joueur qui a la main. Bonne réponse : la main passe. « Passé » : réponse révélée, −3 s. À 0, il perd. Niveaux 1 à 5 qui montent au fil du duel.
- **Grille** (par défaut, 4×4 ; aussi 2×2, 3×3, 4×3) : une catégorie par joueur. Premier attaquant tiré au sort sur ordre de l'arbitre. On attaque un voisin, dans la catégorie du défenseur ; le gagnant prend ses cases, puis attaque ou « retourne sur le sol » (tirage). Une catégorie ne se joue qu'une fois : un défenseur vainqueur hérite de celle de l'attaquant (annoncé sur le plateau pendant 5 s, puis fondu). Dernier en lice : sacre.
- **Case d'or** : 3 duels gagnés d'affilée = bonus de +5 s, à utiliser sur un duel suivant (pas en finale, ni gagné sur le duel qui y mène).
- **Finale** (story 16.1) : à deux joueurs restants, après la vague. Le plus grand territoire (à égalité, le dernier vainqueur) choisit sur la régie la catégorie de la manche 1 et la commence ; manche 2 sur l'autre catégorie, l'autre commence ; à 1 – 1, manche décisive sur une catégorie jamais jouée dans la partie, catégorie et premier joueur choisis sur la régie. Aucun choix affiché sur la TV ; le score sur le grand écran entre les manches (plus de pastilles sous les chronos, correctif du 18/12). Le vainqueur prend tout, puis le sacre.
- **Spécialistes** : un joueur peut recevoir une catégorie précise, les autres restent au hasard. La préparation part des joueurs : une ligne par case (nom, puis spécialité 🔒 ou catégorie tirée 🎲, qui arrive sur sa case) ; « Catégories de la partie » n'est plus qu'un récapitulatif. Tirage sans deux catégories du même thème (`THEME_CAT`, `THEME_CAT_EN`, `THEME_CAT_PRO`, `themeDe`). Après le sacre, la régie propose « Rejouer avec les mêmes joueurs » ou « Nouveaux joueurs ». Sur la régie, Édition, Langue et Lancement tiennent sur une ligne de résumé (correctif du 18/12).
- Éditions **Famille** et **Pro** (collègues, français seulement) ; langues **français** et **anglais britannique** (Famille seulement ; nom et logo « On the Tiles » en anglais, selon la langue de l'écran). Langue de la régie réglable à part. Changement d'édition ou de langue entre deux parties seulement.
- Mode de lancement Funky (intro et sons) ou Sérieux.

## Contenu
- Famille FR : 53 catégories ; Pro : 18 ; Famille EN : 53. **Toutes à l'objectif** (`node tests/contenu.js --strict`) : 60 éléments (12 par niveau) pour le texte, 40 (8 par niveau) pour photos et emojis.
- Types : `trous`, `photo`, `emoji`, `indices`, `melange`, `envers`, `assoc` (avec consigne par catégorie), `silhouette`.
- 11 domaines, tirage équilibré par domaine.

## Conventions (décisions de Ced)
- Pas de visuel ni de musique protégés. Pas de marque ni de personne vivante dans les catégories, sauf dans une réponse texte factuelle (« Qui a écrit… ? ») ; jamais de personne vivante en photo ni décrite par des indices. Marques autorisées dans le pack Pro. Exception (17/12/2026) : noms d'animateurs connus, vivants compris, admis en texte dans les répliques d'attente (hommage, story 15.1).
- Photos : licence libre seulement, créditée ; pas de personne reconnaissable (sauf portraits historiques), pas de texte qui donne la réponse. Piège fréquent : article Wikipédia homonyme.
- Anglais : britannique en réponse principale, américain en variante.
- `prefers-reduced-motion` respecté, messages `aria-live`, tout jouable au clavier.
- TV Samsung : mode allégé automatique (`LITE` ; `?lite=1` en secours, mémorisé).

## Points ouverts
- **Epic E14, v2 en 3D** (`plans/epic-14-v2-3d.md`, `docs/stories/README.md`) : salle et plateau en 3D, trois vues (Gradins, Grille, Duel), duel en 2D sous le bandeau « Fusion 1 ». Sans WebGL, en mode allégé ou avec `prefers-reduced-motion` : rendu v1 à l'identique. 14.1 à 14.8 faites (14.8 : intro en 3D, PR #12) ; 14.10 (zoom sur l'écran pendant le duel) en revue ; reste 14.9 test réel.
- **Epic E15, écrans d'attente sobres** (`plans/epic-15-ecrans-attente.md`) : story 15.1 faite, en revue (PR #13). Accueil noir avec le QR code seul (`#hnoir` dans `#home` ; « Autres options », sur les deux écrans noirs, rouvre l'ancien accueil : classe `opts`, `homeOptions()` de `js/accueil.js`) ; préparation noire avec des répliques d'animateurs (`repliques()` de `js/aide.js`, bloc `attente.repliques` de `js/textes.js`), à la place des cartes « Comment jouer » ; plus de logo seul après « Nouvelle partie ».
- **À tester en vrai** (`docs/test-reel.md`) : liaison sur le même wifi après la story 2.11 (A4.5) ; sur la TV : intro, son bloqué et bruitages, transitions, nouveaux types (A1.x, A3.x) ; en soirée : aide à l'animation, spécialistes en 4×4, ton des répliques Pro, des textes et des répliques anglais, niveaux anglais.
- **Epic E13** (`plans/epic-13-edition-anglaise.md`) : 13.8 (animateur en anglais, répliques adaptées, dans la langue de l'écran même sur une régie en français) et 13.9 (nom anglais « On the Tiles » : logo `assets/intro/logo-en.webp`, titre de la page, répliques) faites : **epic terminé**. Test avec la famille anglaise abandonné.
- **Epic E11** : 11.1 (test du wifi du bureau, Ced) pas faite.
- Limites connues : pas de sauvegarde de partie (un rechargement la perd) ; codes à 4 caractères devinables ; PeerJS et relais TURN publics sans garantie ; 4G + wifi ne marche pas.

- **Epic E16, finale** (`plans/epic-16-finale.md`) : story 16.1 faite, en revue. Pas encore de répliques d'animateur pour la finale ; rendu 3D (salle rouge) vérifié seulement par les tests, pas à l'œil.

## Pistes (non priorisées)
Types QCM, Devinette, Gros plan (spec prête, reportés) ; catégories perso sur le téléphone ou en anglais ; mode solo ; extras arbitre (mauvaise réponse, pause) ; image floue qui se précise ; indices révélés un à un.

## Reprendre
« Lis l'état actuel du projet, puis la story X.Y » : rôle Dev, puis QA pour les stories techniques ; pour une story de contenu, faire, tester, PR. Mettre à jour le statut dans la story et dans `docs/stories/README.md`, puis les lignes concernées de ce doc et de sa copie.
