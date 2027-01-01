# Backlog des stories

> BMAD, phase 3 (Scrum Master). Créé le 24 novembre 2026.
> Sources : `docs/prd.md`, `docs/ux.md`, `docs/architecture.md`.
> Règle : les stories sont détaillées « juste à temps ». Celles de l'epic en cours sont écrites en entier dans ce dossier (statut **Prête**) ; les suivantes restent ici en une ligne (statut **Brouillon**) et sont détaillées quand leur epic commence, pour profiter de ce qu'on aura appris.
> Une story = une branche = une PR, relue et fusionnée par Ced.

Statuts : Brouillon · Prête · En cours · En revue · Terminée (ou Faite) · Reportée

## E0 Socle technique
| Story | Titre | Exigences | Dépend de | Statut |
|---|---|---|---|---|
| [0.1](0.1-tests-fumee.md) | Tests de fumée et de régie (Playwright) | archi §8 | — | Terminée |
| [0.2](0.2-decoupage-index.md) | Découpage d'`index.html` en fichiers | archi §3 | 0.1 | Terminée |
| [0.3](0.3-version-cache.md) | Version des fichiers (cache de la TV) | archi §2 | 0.2 | Terminée |

## E1 Prise en main
| Story | Titre | Exigences | Dépend de | Statut |
|---|---|---|---|---|
| [1.1](1.1-cartes-comment-jouer.md) | Cartes « Comment jouer » pendant la préparation | EF1, EF2 | 0.2 | Terminée |
| [1.2](1.2-bandeau-aide.md) | Bandeau d'aide sur le plateau | EF5 | 1.1 | Terminée |
| [1.3](1.3-guide-arbitre.md) | Guide de l'arbitre et bouton « ? » | EF3, EF4 | 1.1 | Terminée |
| [1.4](1.4-consigne-annoncer.md) | Consigne à annoncer mise en avant | EF6 | 0.2 | Terminée |
| [1.5](1.5-aide-animation.md) | Aide à l'animation dans la régie (répliques selon l'étape, script complet) | — | 5.4 | Faite |
| [1.6](1.6-repliques-categories.md) | Répliques qui chambrent, propres à chaque catégorie, et répliques de la finale | — | 1.5, 16.1 | En revue |

## E2 TV et identité
| Story | Titre | Exigences | Statut |
|---|---|---|---|
| [2.1](2.1-lite-secours.md) | Couleurs de secours, détection `LITE`, `?debug=1` | EF8 | Terminée |
| [2.2](2.2-vague-lite.md) | Vague de capture case par case (`js/plateau-lite.js`) | EF7 | Terminée |
| [2.3](2.3-prechargement-photos.md) | Préchargement des 3 photos suivantes | ENF2 | Terminée |
| [2.4](2.4-intro-visuels.md) | Nouveaux visuels de l'intro (plateau, animateur, candidats, logo) | EF9 | Faite |
| [2.5](2.5-test-reel.md) | Checklist de test réel `docs/test-reel.md` (test fait par Ced) | EF10 | Ordinateur + téléphone en wifi : OK (27/11) ; TV Samsung : vague corrigée (2.6, 2.7, OK le 28/11) ; intro saccadée et télécommande pénible (28/11), choix déplacés sur la régie en 2.8 ; téléphone en 4G : pas de liaison (07/12), écarté, même wifi requis (2.10) |
| [2.6](2.6-lite-tv.md) | Mode allégé sur les TV récentes (détection par le user agent) | EF7 | Terminée ; insuffisant au test du 28/11 |
| [2.7](2.7-lite-samsung.md) | Mode allégé : Samsung en user agent « ordinateur », `?lite=1` mémorisé | EF7 | Terminée |
| [2.8](2.8-regie-grille.md) | Choix en grille et lancement depuis la régie (écran passif, sans télécommande) | EF7, EF10 | Terminée (PR #44) |
| [2.9](2.9-son-tv.md) | Son débloqué sur la TV : bandeau « Appuyez sur OK pour le son », alerte sur la régie, musique de l'intro au premier OK | EF7 | Terminée (PR #55) ; à tester sur la TV (A1.8) |
| [2.10](2.10-aide-wifi.md) | Régie qui n'arrive pas à rejoindre l'écran : « Mettez le téléphone sur le même wifi que l'écran » | EF10 | Faite |
| [2.11](2.11-connexion-regie.md) | Connexion de la régie plus fiable : nouvelles tentatives seules, aide à 20 s, « Réessayer » sans rechargement, code gardé après un rechargement de l'écran | EF10 | Faite (PR #76) |
| [2.12](2.12-relais-de-secours.md) | Relais de secours quand la connexion directe est bloquée | 2.11 | En revue |

## E3 Nouveaux types et progressivité
Objectif (revu par Ced le 27/11) : un duel monte réellement jusqu'aux niveaux 4 et 5. Les nouveaux types (QCM, Devinette, Gros plan) sont reportés en évolution future : « on est bien en termes de types de jeu ».
Epic terminé avec la story 3.1.

| Story | Titre | Exigences | Dépend de | Statut |
|---|---|---|---|---|
| [3.1](3.1-progressivite.md) | Progressivité : `LVL_CURVE` et compteur `S.joues` | EF23 | — | Terminée |
| 3.2 | Type QCM et verdict « Mauvaise réponse » | EF11, EF12, EF16 | — | Reportée (évolution future, 27/11) |
| 3.3 | Type Devinette (bloc et révélée) | EF15, EF16 | — | Reportée (évolution future, 27/11) |
| 3.4 | Variante Gros plan des catégories photo (`@gp`) | EF13, EF16 | 3.3 | Reportée (évolution future, 27/11) |
| 3.5 | Catégories Gros plan dédiées (foyer, `liste.txt`, `photos-js.py`) | EF14 | 3.4 | Reportée (évolution future, 27/11) |

### Pour reprendre les nouveaux types plus tard
- Spec gardée telle quelle : PRD EF11 à EF16, UX §3.3 à §3.6 et §3.8, architecture §4.1, §5.2 à §5.4.
- Décisions déjà prises par Ced : icône 💭 pour la Devinette (🧩 est celle des Indices) ; une petite catégorie de démonstration livrée avec chaque type.
- La première story reprise crée les bases communes : `js/types.js` (rendu des nouveaux types, appelé par `paintCard`, chargé après `js/duel.js`), le champ `extra` du message `st`, `tests/types.js`.
- Pièges repérés dans le code : plusieurs endroits testent `type === 'photo'` (`precharger()`, l'envoi de l'image dans `push()`, `paintCard()`, l'avertissement du choix des catégories) ; le Gros plan devra y être traité comme une photo. Le verdict « Mauvaise réponse » du QCM passera par le chemin de `skip()`, déjà compté dans `S.joues`.

## E4 Contenu
| Story | Titre | Exigences | Statut |
|---|---|---|---|
| [4.1](4.1-domaines.md) | Domaines (`DOMAINES`, `DOM_CAT`), tirage équilibré, `tests/contenu.js` | EF21 | Terminée |
| [4.2](4.2-mots-a-trous.md) | Mot à trous : 10 catégories de 60 éléments, niveaux 1 à 5 | EF18 | Terminée |
| [4.3](4.3-indices-vrac-envers.md) | Indices, lettres mélangées, titres à l'envers : 9 catégories de 60 éléments | EF18 | Terminée |
| 4.4 | 4 nouvelles catégories QCM | EF18, EF20 | Reportée avec la 3.2 |
| [4.5](4.5-nouvelles-categories.md) | Séries et dessins animés (indices), Sports en vrac, Musique (les 3 Devinettes sont reportées avec la 3.3) | EF18, EF20 | Terminée |
| [4.6](4.6-emojis.md) | Emojis : 5 catégories à 40 éléments, niveaux 1 à 5 | EF19 | Terminée |
| [4.7](4.7-photos-liste.md) | Photos : `liste.txt` à 40 par catégorie (préparation par Claude ; les 2 catégories Gros plan sont reportées avec la 3.5) | EF19 | Terminée (liste à relire par Ced) |
| [4.8](4.8-photos-telechargement.md) | Photos : téléchargement et relecture (Ced, sur son Mac), intégration et crédits | EF19, EF22 | Faite |

Constat de la story 4.1 (`node tests/contenu.js`) : plusieurs catégories n'avaient aucun élément aux niveaux 4 et 5 ; réglé en 4.2 (mots à trous), 4.3 (indices) et 4.6 (emojis). Après la 4.6, toutes les catégories sauf les 15 catégories photo sont à l'objectif ; après la 4.8, les 42 le sont. Le domaine « Langue et mots » n'a aucune catégorie.

## E5 Refonte visuelle
Maquettes validées par Ced le 28 novembre 2026 : `docs/ux.md` §5, planche https://claude.ai/artifact/SooGA1em5qFjNB8TgRqq22.

| Story | Titre | Exigences | Statut |
|---|---|---|---|
| [5.1](5.1-accueil-refonte.md) | Socle, accueil, préparation, choix Funky ou Sérieux toujours accessible | UX §5.1 à §5.3 | Terminée (PR #47) |
| [5.2](5.2-duel-bandeau.md) | Duel en bandeau (attente, compte à rebours, réponse, fin du duel) | UX §5.5 | Terminée (PR #48) |
| [5.3](5.3-plateau-perspective.md) | Plateau en perspective, panneau « Détails », vague ralentie (2 à 3 s) | UX §5.4, §5.7 | Terminée (PR #49) |
| [5.4](5.4-regie.md) | Régie : menu « ⋯ », configuration compacte, réponse attendue en grand | UX §5.6 | Terminée (PR #50) |
| [5.5](5.5-tirage-ouverture.md) | Tirage au sort du premier attaquant à l'ouverture du plateau | UX §5.7 | Faite |
| [5.6](5.6-intro-allumage.md) | Intro « Allumage » : plateau qui s'allume sur la musique, gros plan sur l'animateur, logo sur l'écran, 20 s | UX §5.8 | Faite |
| [5.7](5.7-intro-traversee.md) | Intro « Traversée » : image calée sur la musique, animateur en 4 poses, caméra qui le frôle, logo dès 14,5 s, décor opaque | UX §5.8 | Faite |

## E6 Sons
Choix faits par Ced le 28/11 sur le banc d'écoute : https://claude.ai/artifact/3ayfd3kxBHusSkLGkTQm5c.

| Story | Titre | Exigences | Statut |
|---|---|---|---|
| [6.1](6.1-sons-plateau.md) | Nouveaux sons (pistes Plateau et Néon), adversaire choisi, bonus, partie gagnée, pulsation pendant le duel | — | Faite (PR #73) |
| [6.2](6.2-sons-earshot.md) | Bruitages en fichiers faits avec Earshot (compte à rebours, départ, bonne réponse, fin du tirage, case d'or, pulsation), choisis le 12/12 sur https://claude.ai/artifact/FnMpKkZGgBPx38p4Yt5DQ9 | — | Faite |

## E7 Transitions
Maquette validée par Ced le 7 décembre 2026 : `docs/ux.md` §6, https://claude.ai/artifact/2hsVVEMvgpyXCU3qswtq89 (sans message en haut du plateau).

| Story | Titre | Exigences | Statut |
|---|---|---|---|
| [7.1](7.1-ouverture-plateau.md) | Ouverture : le plateau s'allume rang par rang, puis attend « Lancer le tirage » sur la régie | UX §6.1 | Faite |
| [7.2](7.2-retour-plateau.md) | Fin d'un duel : vainqueur 4 s, puis plongée vers le plateau et vague | UX §6.2 | Faite |
| [7.3](7.3-sacre.md) | Sacre sur la fin du générique, carton jusqu'à « Nouvelle partie », fondu et logo | UX §6.3 | Faite |

## E8 Nouveaux types « association » et « silhouette »
Brainstorm du 7 décembre 2026, choix de Ced (plan `plans/epic-8-association-silhouettes.md` du projet claude.ai). Deux types qui gardent le principe du duel (stimulus court, réponse orale courte) ; bonus : remplir le domaine `langue`. Ordre : 8.1 → 8.2, puis 8.3 → 8.4.

| Story | Titre | Dépend de | Statut |
|---|---|---|---|
| [8.1](8.1-type-association.md) | Type « association » (moteur) et consigne propre à chaque catégorie | — | Faite |
| [8.2](8.2-contenu-association.md) | Contenu « association » : 6 catégories (petits des animaux, habitants, contraires, féminins, capitales, sigles) | 8.1 | Faite |
| [8.3](8.3-silhouettes-donnees.md) | Silhouettes de pays : chaîne de données (Natural Earth, `silhouettes.js`) | — | Faite |
| [8.4](8.4-type-silhouette.md) | Type « silhouette » et catégorie « Pays en silhouette » (60 pays) | 8.3 | Faite |

Pistes gardées du brainstorm (non retenues pour E8) : ombres chinoises à partir des photos existantes, puzzle qui se révèle, sons (« Qu'est-ce qu'on entend ? »), mélodies du domaine public, départements en silhouette (réutilise 8.3), petit bac (« un animal en B »), expressions à compléter, définitions → mot, « bébés de la soirée » via l'éditeur.

## E9 Spécialistes
Idée de Ced du 8 décembre 2026 (plan `plans/epic-9-specialistes.md` du projet claude.ai) : comme dans l'émission, un joueur peut être « spécialiste » de sa case. Le hasard reste le mode par défaut.

| Story | Titre | Dépend de | Statut |
|---|---|---|---|
| [9.1](9.1-specialistes.md) | Catégorie attribuée à un joueur (depuis la liste des noms), gardée au « Nouveau tirage » et d'une partie à l'autre | — | Faite (PR #70) |

## E10 Nouvelles catégories (arts, langue, vie quotidienne)
Choix de Ced du 9 décembre 2026 (plan `plans/epic-10-nouvelles-categories.md` du projet claude.ai). Aucun nouveau type : `assoc`, `indices` et `photo`. Auteurs vivants admis dans les réponses texte factuelles (« Qui a écrit… ? »).

| Story | Titre | Dépend de | Statut |
|---|---|---|---|
| [10.1](10.1-qui-a-ecrit.md) | « Qui a écrit… ? » (association, 60) | — | Faite |
| [10.2](10.2-personnages.md) | « Personnages de romans et de contes » (indices, 60) | — | Faite (PR #72) |
| [10.3](10.3-expressions.md) | « Expressions à compléter » (association, 60) | — | Faite (PR #73) |
| [10.4](10.4-panneaux.md) | « Panneaux du code de la route » (photo, 40) | — | Faite (PR #74) |

## E11 Édition Pro
Idée de Ced du 9 décembre 2026 (plan `plans/epic-11-edition-pro.md` du projet claude.ai, contenu dans `plans/epic-11-contenu/`, fonctionnement validé le 10/12) : un pack de catégories pour une soirée entre collègues, qui ne touche ni au contenu ni à la régie de l'édition Famille. Ordre : 11.1 (Ced) → 11.2 → 11.3 → 11.4 → 11.5 → 11.6 ; 11.3 et 11.5 peuvent s'inverser. Ced a lancé 11.2 avant 11.1 (14/12).

| Story | Titre | Dépend de | Statut |
|---|---|---|---|
| [11.1](11.1-wifi-bureau.md) | Test du wifi du bureau (Ced) | — | À faire (Ced) |
| [11.2](11.2-moteur-pack.md) | Moteur de pack et bascule d'édition Famille / Pro (2 premières catégories du pack) | — | Faite (PR #80) |
| [11.3](11.3-contenu-pro.md) | Contenu texte du pack (16 catégories, 920 éléments) | 11.2 | Faite (PR #81) |
| [11.4](11.4-raccourcis.md) | Affichage des raccourcis clavier en touches | 11.3 | Faite (PR #82) |
| [11.5](11.5-photos-pro.md) | Photos du pack (objets du bureau, musée de l'informatique) | 11.2 | Faite |
| [11.6](11.6-habillage-pro.md) | Habillage Pro : répliques d'animateur (facultatif) | 11.2 | Faite (PR #83) |

## E12 Grille de 12 joueurs
Demande de Ced du 13 décembre 2026 : jouer à 12. Grille 4 colonnes × 3 rangs, en plus des grilles carrées.

| Story | Titre | Dépend de | Statut |
|---|---|---|---|
| [12.1](12.1-grille-12-joueurs.md) | Grille 4×3 (12 joueurs) : configuration, plateau, régie | — | Faite |
| [12.2](12.2-grille-20-joueurs.md) | Grille 5×4 (20 joueurs) | 12.1 | En revue |
| [12.3](12.3-moulinet-5-joueurs.md) | Plateau « moulinet » à 5 joueurs : une case au centre, quatre autour | 12.1 | En revue |
| [12.4](12.4-plateaux-6-7-8-joueurs.md) | Plateaux à 6, 7 et 8 joueurs : double moulinet, rosace, grand moulinet | 12.3 | En revue |

## E13 Édition anglaise
Idée de Ced du 9 décembre 2026, cadrée le 14/12 (plan `plans/epic-13-edition-anglaise.md` du projet claude.ai) : jouer une soirée entière en anglais avec la famille anglaise. Décisions de Ced (13.1, 14/12) : interface et contenu traduits, langue de la régie distincte de celle de l'écran, anglais britannique (orthographe américaine en variante), nom « Sur le carreau » gardé en v1, Pro et catégories perso hors périmètre, lot 1 de 20 catégories, relecture par Ced. Ordre : 13.2 → 13.3 → 13.4, puis contenu (13.5, 13.6), lot 2 (13.7), finitions (13.8, 13.9). Test réel avec la famille anglaise (13.10) abandonné par Ced le 14/12 : on avance sans, les niveaux se recaleront à l'usage.

| Story | Titre | Dépend de | Statut |
|---|---|---|---|
| 13.1 | Décisions de cadrage (Ced) | — | Faite (14/12) |
| [13.2](13.2-textes-interface.md) | Textes de l'interface regroupés dans `js/textes.js` (français seulement, comportement identique) | — | Faite (PR #85) |
| [13.3](13.3-moteur-langue.md) | Moteur de langue (écran, régie, `?lang=`, catalogue par langue, 2 premières catégories anglaises) | 13.2 | Faite (PR #86) |
| [13.4](13.4-interface-anglais.md) | Interface en anglais (`TXT.en`, sous-titre « the category duel game ») | 13.3 | Faite (PR #87) |
| [13.5](13.5-contenu-lot1.md) | Contenu, lot 1 : les 10 catégories texte (Countries in silhouette, emojis, Baby animals, Who wrote…?, Opposite titles, Scrambled) ; les 10 photo viennent avec la 13.6 | 13.3 | Faite (PR #88) |
| [13.6](13.6-photos-anglais.md) | Photos en anglais et UK road signs : 1re passe (10 catégories du lot 1), 2e passe (5 catégories, avec la 13.7) ; UK road signs à télécharger | 13.3 | Faite (PR #89, 13.7 et UK road signs) |
| [13.7](13.7-contenu-lot2.md) | Contenu, lot 2 : 27 catégories texte, 5 photo et UK road signs (catalogue anglais à 53 catégories) | 13.5 | Faite |
| [13.8](13.8-animateur-anglais.md) | Aide à l'animation en anglais : répliques, phrases des types et script adaptés pour un animateur britannique | 13.4 | Faite (PR #94) |
| [13.9](13.9-logo-anglais.md) | Nom et logo de l'édition anglaise : « On the Tiles » (logo fourni par Ced) | — | Faite (PR #96) |
| 13.10 | Test réel avec la famille anglaise (Ced) | 13.5, 13.6 | Abandonnée (Ced, 14/12 : on avance sans) |

## E14 v2 en 3D (Three.js)
Choix de Ced du 16 décembre 2026 (plan `plans/epic-14-v2-3d.md` du projet claude.ai). La v1 est gelée au tag `V1.0` de `thomeced/sur-le-carreau` ; la v2 vit dans `thomeced/exemple-sur-le-carreau-3d`. En 3D : la salle, le plateau (allumage, tirage, capture, case d'or, sacre), trois vues (Gradins, Grille, Duel) avec transitions, et l'intro. Le duel lui-même reste en 2D, sous un nouveau bandeau (« Fusion 1 »). Règle commune : sans WebGL, en mode allégé (`LITE`) ou avec `prefers-reduced-motion`, le rendu de la v1 reste en place, à l'identique. Maquette validée le 16/12 : https://claude.ai/artifact/CYZZQJEVYb7fodq2aHgCLp. Chaque story animée commence par une maquette animée validée par Ced, faite à partir du vrai plateau 3D. Découpage revu le 16/12 (sacre ajouté, vues et bandeau séparés).

| Story | Titre | Dépend de | Statut |
|---|---|---|---|
| [14.1](14.1-socle-3d.md) | Socle 3D : Three.js dans le dépôt, module de scène, repli automatique sur le rendu v1 | — | Faite (PR #3) |
| [14.2](14.2-plateau-3d.md) | Salle et plateau en 3D, sans animation propre (vue des gradins) ; le plateau SVG reste la référence, recopiée en 3D | 14.1 | Faite (PR #4, #5) |
| [14.3](14.3-allumage-tirage.md) | Allumage (10 s) et tirage au sort en 3D, lumières qui alternent, vue Grille et glissement de caméra (tirage en vue Grille, gardée jusqu'au duel) | 14.2 | Faite (PR #6, #7) |
| [14.4](14.4-capture-or.md) | Capture (vague), case d'or (gain, reflet, +5 s) et noms centrés sur leur territoire, en 3D | 14.2 | Faite (PR #8) |
| [14.5](14.5-sacre-3d.md) | Sacre et fin de partie en 3D : musique dès 9 s avec la dernière vague, caméra jusqu'au grand écran, carton sur l'écran, salle qui reste dorée | 14.4 | Faite (PR #9) |
| [14.6](14.6-vue-duel.md) | Vue Duel et transitions plateau ↔ duel : caméra qui plonge vers le grand écran, animateur qui sort à droite, contenu du duel posé sur l'écran 3D, retour par le même chemin puis vague | 14.3 | Faite (PR #10) |
| [14.7](14.7-bandeau-fusion.md) | Bandeau du duel « Fusion 1 » (aussi sans 3D) : six blocs de verre, catégorie dorée, main en violet | — | En revue |
| [14.8](14.8-intro-3d.md) | Intro « Allumage » en 3D : même mise en scène « Traversée », calée sur `generique.mp3` ; 20 candidats en photo sur un sol de 4 × 5, famille en caméo | 14.1 | Faite, en revue |
| [14.10](14.10-zoom-duel.md) | Zoom sur le grand écran pendant le duel (dès la sortie de l'animateur), salle au noir, recul à la fin du duel | 14.6 | En revue |
| [14.11](14.11-tete-au-carre.md) | La tête au carré : l'animateur de l'intro a un carreau du plateau à la place de la tête, qui se fissure (avec et sans 3D) | 14.8 | En revue |
| 14.9 | Test réel : ordinateur en HDMI sur la TV, et TV Samsung (repli v1) (Ced) | 14.6, 14.8 | Brouillon |

## E15 Écrans d'attente sobres
Test en famille de Ced (17 décembre 2026) : avant la partie, l'écran du jeu ne montre que le nécessaire, sur fond noir, comme l'écran de chargement d'un jeu vidéo. Plan `plans/epic-15-ecrans-attente.md` du projet claude.ai ; maquette validée le 17/12 : https://claude.ai/artifact/AaKgJSZ5xjsTuB2oEyFcq2. Chantier annexe, en parallèle de l'epic E14.

| Story | Titre | Dépend de | Statut |
|---|---|---|---|
| [15.1](15.1-ecrans-noirs.md) | Accueil noir (QR code seul, « Autres options » vers l'ancien accueil) et préparation noire avec des répliques d'animateurs à la place des cartes « Comment jouer » ; plus de logo seul après « Nouvelle partie » | — | Faite, en revue (PR #13) |

## E16 Finale
Cadrage du 18 décembre 2026 avec Ced, d'après la finale de l'émission : deux manches gagnantes, troisième manche sur une catégorie jamais jouée, pas de bonus de temps. Tous les choix sur la régie ; la TV montre le jeu et le score, dans une ambiance « Rubis ». Plan `plans/epic-16-finale.md` du projet claude.ai ; maquette validée le 18/12 : https://claude.ai/artifact/RiGkHwxN2SJccT7en8DKz7.

| Story | Titre | Dépend de | Statut |
|---|---|---|---|
| [16.1](16.1-finale.md) | Finale à deux manches gagnantes : bascule après la vague, ordre et manche décisive choisis sur la régie (catégories jamais jouées), ambiance Rubis, score sur la TV | — | En revue |
| [16.2](16.2-bascule-noir.md) | Bascule en finale « Le noir complet », sans pop-up : sol qui s'éteint, noir, projecteurs rouges, message sur le grand écran du décor, score dans le sol | 16.1 | En revue |

## E17 Retours des tests de Noël 2026
Plans `plans/retours-tests-noel-2026.md` et `plans/nouvelles-categories-lot-2.md` du projet claude.ai.

| Story | Titre | Dépend de | Statut |
|---|---|---|---|
| [17.1](17.1-temps-memoire-trous.md) | Temps par joueur au choix (40, 45 ou 50 s), éléments jamais vus d'abord, mots à trous plus faciles | — | Faite (PR #27) |
| [17.2](17.2-categories-texte.md) | Neuf catégories texte : littérature française et anglaise, politiques, champions olympiques, jeux vidéo, fleuves, acteurs français et internationaux, « Qui chante… ? » | — | Faite (PR #28) |
| [17.3](17.3-musique-cinema-tele.md) | Huit catégories : chansons et lieux, tubes, groupes, comédies musicales, répliques et personnages de films, science-fiction, télé des années 80 | — | Faite (PR #29) |
| [17.4](17.4-slogans-acolytes.md) | Cinq catégories : slogans, fidèles acolytes, fast-foods et restaurants, livres pour enfants, loisirs en emojis | 17.3 | Faite (PR #30) |
| [17.5](17.5-mobile-paysage.md) | Écran du jeu sur un téléphone en paysage : plateau, duel, finale et sacre sans défiler, avec et sans 3D | — | Faite (PR #32) |
| [17.6](17.6-plein-ecran.md) | Plein écran, jeu ouvert comme une application depuis l'écran d'accueil, écran qui ne se met plus en veille | 17.5 | En revue |
| [17.7](17.7-nouvelles-categories-en.md) | Édition anglaise : 21 catégories texte des lots 2 et 3, réécrites pour un public britannique (74 catégories en anglais) | 17.2 à 17.4 | En revue (PR #34) |
| [17.8](17.8-photos-fromages.md) | « Fromages en photo » en français et en anglais (40), et chaîne photo sans Mac par une tâche GitHub | — | Faite (PR #36) |
| [17.9](17.9-cinq-categories-photo.md) | Cinq catégories photo en français et en anglais (races de chiens, phénomènes météo, épices et condiments, matériel médical, tiroir à bazar) ; « Nature et météo » devient « Nature » | 17.8 | En revue |
| [17.10](17.10-lumieres-duel.md) | Lumières du duel : la salle réagit aux réponses, 1 s de pause après une bonne réponse, chrono qui défile de 3 s après un « Passé » | 14.10, 16.2 | En revue |
| [17.11](17.11-sons-duel-plateau.md) | Nouveaux sons du duel (bonne réponse, « Passé », 5 dernières secondes, temps écoulé), de l'allumage du plateau et du tirage, choisis à l'écoute | 6.2, 17.10 | En revue |
| [17.12](17.12-drapeaux-sans-repetition.md) | Aucun élément revu dans un duel tant que la catégorie n'est pas épuisée ; 100 drapeaux au lieu de 40, en français et en anglais | 17.1, 17.8 | En revue |
| [17.13](17.13-musique-duel.md) | Musique du duel en boucle, d'après une mélodie chantée par Ced, calée sur le chrono ; battement de cœur plus audible | 17.11 | En revue |

## Correctifs
| Correctif | Titre | Statut |
|---|---|---|
| Régie et joueurs (plan `plans/correctif-regie-joueurs.md` du projet claude.ai, 18/12) | Réglages sur une ligne, une ligne par joueur (spécialité ou tirage), récapitulatif replié, tirage sans doublon de thème, deuxième partie avec les mêmes joueurs | En revue |
| Grand écran de la finale (29/12) | En 3D, écran de taille fixe de la bascule au sacre (plus d'agrandissement à vue) ; textes et photos du duel incrustés dans l'écran, taille et perspective comprises, dans tous les duels ; test `finale3d.js` | En revue |

## Ordre de passage
0.1 → 0.2 → 0.3 → 1.1 → 1.2 → 1.3 → 1.4 → E2 → E3 (3.1 seule) → E4.
Les stories 1.4 et 0.3 sont indépendantes et peuvent être glissées plus tôt.
