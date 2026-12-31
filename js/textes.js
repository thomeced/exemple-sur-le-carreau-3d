/* Textes de l'interface de « Sur le carreau » (story 13.2, epic E13 édition anglaise).
   Tous les textes que lisent les joueurs et l'arbitre sont ici, et nulle part ailleurs dans le code : écran du jeu,
   régie, aide, aide à l'animation, consignes des types. Ne sont pas ici : le contenu des catégories (categories.js,
   photos.js, packs/), les messages de la console (pour les développeurs), l'éditeur et la page des crédits.
   Chargé en premier (dans le <head> d'index.html) : il ne dépend de rien, et intro.js, sons.js et perso.js s'en servent.

   - T('clé', {params}) : le texte de la clé dans la langue en cours ; « {nom} » est remplacé par params.nom.
     Une clé absente de la langue en cours donne le texte français (avec un console.warn) ; absente aussi en français :
     la clé elle-même, avec un console.error (c'est une erreur du code : tous les tests échouent sur un console.error).
   - TB('clé') : un bloc de textes (liste ou objet : répliques, script de l'animateur, guide de l'arbitre, consignes des types),
     dans la langue en cours, sinon en français.
   - Balisage d'index.html : data-t="clé" (texte de l'élément ; s'il contient d'autres éléments, seulement son premier
     texte), data-ta="attribut:clé;attribut:clé" (aria-label, placeholder, alt, title). Le HTML garde le texte français,
     pour rester lisible si ce fichier ne se charge pas ; textesAppliquer() le remplit au démarrage (js/main.js).
     Une clé dont le texte contient du balisage (« <b> ») est posée en innerHTML.
   - Deux langues (story 13.3) : LANG, langue de l'interface (ce que lit cet appareil), et LANGC, langue du contenu
     (catégories, consignes, réponses : celle de l'écran du jeu). Sur l'écran, les deux sont égales. Sur la régie, LANG
     est la préférence du téléphone (localStorage slc-arb-langue : fr, en, ou vide = « comme l'écran ») et LANGC suit
     l'écran (gs.langue). Écran : langue retenue sur l'appareil (slc-langue, fr par défaut), ?lang=fr|en l'impose et la
     retient. Seule la page du jeu (index.html, attribut data-langues) lit ces réglages : l'éditeur reste en français.
   - T(k, params, langue) et TB(k, langue) : langue facultative (LANG par défaut ; LANGC pour un texte dit aux joueurs). */
const LANGUES={fr:'Français',en:'English'}; // noms des langues, écrits dans leur langue (jamais traduits)
const LANG_PARAM=/[?&]lang=(fr|en)(&|$)/.exec(location.search);
let LANG='fr',LANGC='fr',REG_LANGUE=''; // REG_LANGUE : préférence de la régie ('' = comme l'écran)
(()=>{
  if(!document.documentElement.hasAttribute('data-langues'))return;
  const arb=location.hash.startsWith('#arbitre');
  try{
    if(arb){const p=localStorage.getItem('slc-arb-langue');if(LANGUES[p])LANG=REG_LANGUE=p} // vide : comme l'écran (fr jusqu'au premier gs)
    else{if(LANG_PARAM)localStorage.setItem('slc-langue',LANG_PARAM[1]);const m=localStorage.getItem('slc-langue');if(LANGUES[m])LANG=LANGC=m}
  }catch(e){if(!arb&&LANG_PARAM)LANG=LANGC=LANG_PARAM[1]}
  document.documentElement.lang=LANG;
})();
const TXT={fr:{
// Correctif régie et joueurs (18/12/2026) : réglages sur une ligne, une ligne par joueur, récapitulatif, deuxième partie.
"reglages.aria":"Réglages : {r}. Modifier",
"prep.joueurs":"Joueurs et catégories",
"prep.recap":"{nb} · {ns} · {nh}",
"nb.hasard":"{n} au hasard",
"spec.cat.aria.hasard":"Catégorie de {nom} : {cat}, au hasard. Choisir une spécialité",
"spec.cat.aria.spec":"Catégorie de {nom} : {cat}, spécialité. Changer de spécialité",
"spec.relancer.aria":"Nouveau tirage pour {nom}",
"spec.retirer.aria":"Remettre {nom} au hasard",
"spec.appui":"Appui long sur une catégorie tirée : elle devient la spécialité du joueur.",
"spec.choix.titre":"Spécialité de {nom}",
"spec.choix.recherche":"Rechercher une catégorie",
"spec.choix.garder":"🔒 Garder {cat}",
"spec.choix.fermer":"Fermer",
"spec.choix.aucune":"Aucune catégorie trouvée.",
"spec.verrou.note":"{cat} devient la spécialité de {nom}.",
"spec.relance.note":"{nom} : nouvelle catégorie, {cat}.",
"spec.theme.note":"{a} et {b} ont deux catégories proches ({ca}, {cb}) : à vous de voir.",
"spec.horscat.note":"{cat} n’existe pas ici : {nom} joue au hasard.",
"domaine.autre":"Autres",
"regie.rejouer":"Rejouer avec les mêmes joueurs",
"regie.nouveaux":"Nouveaux joueurs",
"regie.rejouer.note":"Mêmes joueurs et mêmes spécialités, nouveau tirage pour les autres.",
"regie.nouveaux.note":"Nouveaux joueurs : saisissez les noms.",
// Types de jeu (perso.js, TYPES) : nom, et consigne que l’arbitre annonce à voix haute (phrase courte, « vous »)
"type.emoji.nom":"Images",
"type.emoji.consigne":"Nommez ce que montre l’image.",
"type.trous.nom":"Mot à trous",
"type.trous.consigne":"Retrouvez le mot complet.",
"type.photo.nom":"Photos",
"type.photo.consigne":"Nommez ce que montre la photo.",
"type.indices.nom":"Indices",
"type.indices.consigne":"Trouvez la réponse qui relie tous les indices.",
"type.melange.nom":"Lettres mélangées",
"type.melange.consigne":"Remettez les lettres dans l’ordre.",
"type.envers.nom":"Titres à l’envers",
"type.envers.consigne":"Retrouvez le vrai titre, écrit avec des mots contraires.",
"type.assoc.nom":"Association",
"type.assoc.consigne":"Donnez le mot qui va avec.",
"type.silhouette.nom":"Silhouette",
"type.silhouette.consigne":"Trouvez le pays.",
// Balisage d’index.html (data-t, data-ta) : accueil, formulaire de départ, duel, plateau, régie
"nom":"Sur le carreau",
"badge.pro":"Édition Pro",
"accueil.soustitre":"", // sous-titre du logo, seulement dans une autre langue (décision 4 du plan E13 : nom gardé, sous-titre traduit)
"accueil.scan":"Scannez avec votre téléphone pour prendre la main",
"accueil.code":"Code",
"accueil.code.aria":"Code de l’écran",
"accueil.wifi":"📶 Téléphone et écran sur le même wifi",
"accueil.prep":"Partie en préparation sur le téléphone…",
// Écrans d'attente sur fond noir (story 15.1) : lien vers l'ancien accueil, préparation et répliques d'animateurs
// (hommage, décision de Ced du 17/12/2026 : noms d'animateurs admis ici, en texte seulement).
"accueil.options":"Autres options",
"accueil.retour":"← Retour",
"attente.prep":"Partie en préparation…",
"attente.guillemets":"« {t} »",
"attente.repliques":[
  ['Tension absolue !','Julien Lepers'],
  ['C’est votre dernier mot ?','Jean-Pierre Foucault'],
  ['On bloque les paroles ?','Nagui'],
  ['Le compte est bon !','Patrice Laffont'],
  ['Kamoulox !','Kad et Olivier'],
  ['Ah !','Denis Brogniart'],
  ['Vous êtes le maillon faible. Au revoir !','Laurence Boccolini'],
  ['La tribu a parlé, et la sentence est irrévocable.','Denis Brogniart']
],
"etapes":"Étapes",
"accueil.etape1":"1. Connexion",
"accueil.etape2":"2. Configuration",
"accueil.etape3":"3. Partie",
"lancement":"Lancement",
"lancement.funky":"Funky",
"lancement.serieux":"Sérieux",
"edition":"Édition",
"edition.famille":"Famille",
"edition.pro":"Pro",
"edition.apres":"Changez d’édition après la partie",
"accueil.local":"Configurer sur cet écran",
"accueil.editeur":"Créer mes catégories",
"accueil.regie":"Ouvrir la régie ici",
"edition.pro.long":"Pro (collègues)",
"prep.mode":"Mode de jeu",
"prep.mode.grille":"Grille de territoires",
"prep.temps":"Temps par joueur",
"prep.mode.duel":"Duel à deux",
"lancement.ecran":"Lancement sur l’écran",
"lancement.funky.long":"Funky (intro et son)",
"prep.joueur1":"Joueur 1",
"prep.joueur2":"Joueur 2",
"prep.categorie":"Catégorie",
"taille.m5":"5 joueurs",
"taille.m5.forme":"Moulinet",
"taille.m6":"6 joueurs",
"taille.m6.forme":"Double moulinet",
"taille.m7":"7 joueurs",
"taille.m7.forme":"Rosace",
"taille.m8":"8 joueurs",
"taille.m8.forme":"Grand moulinet",
"prep.taille":"Taille de la grille",
"prep.categories":"Catégories de la partie",
"prep.tirage":"🎲 Nouveau tirage",
"prep.editeur":"✏️ Créer mes catégories (mots à trous, photos, indices)",
"prep.credits":"📷 Crédits photos",
"prep.telephone":"📱 Configurer depuis le téléphone",
"duel.demarrer":"Démarrer le duel",
"regie.connecter":"Connecter la régie",
"retour.grille":"Retour à la grille",
// Finale (story 16.1, js/finale.js) : carton de la TV, choix de la régie et du panneau « Détails »
"fin.titre":"Finale",
"fin.manche":"Manche {n}",
"fin.decisive":"Manche décisive",
"fin.bascule":"La finale se prépare…",
"fin.legende":"Finale en deux manches gagnantes : les choix se font sur la régie.",
"fin.score.aria":"Score : {a} {x}, {b} {y}",
"fin.remporte.manche":"remporte la manche !",
"fin.remporte.finale":"remporte la finale !",
"fin.ordre":"{nom} a le plus grand territoire : il choisit la catégorie de la manche 1, et il commence.",
"fin.ordre.egal":"Territoires égaux : {nom}, vainqueur du dernier duel, choisit la catégorie de la manche 1, et il commence.",
"fin.cat.de":"catégorie de {nom}",
"fin.pret":"{manche} en « {cat} » : {nom} commence.",
"fin.lancer":"Lancer la manche {n}",
"fin.mystere":"{x} – {y} : manche décisive. Choisissez une catégorie jamais jouée, puis qui commence.",
"fin.rejoue":"Toutes les catégories ont déjà été jouées : rejouez l’une des deux catégories de la finale.",
"fin.categorie":"Catégorie",
"fin.choisir":"Choisir une catégorie…",
"fin.commence":"Qui commence ?",
"fin.lancer.decisive":"Lancer la manche décisive",
"duel.element":"Élément à trouver",
"partie.nouvelle":"Nouvelle partie",
"duel.reponse":"Votre réponse",
"duel.valider":"Valider",
"duel.passer":"Passer (−3 s)",
"sacre.conquis":"a conquis tout le sol !",
"plateau.details":"Détails",
"partie.quitter":"Quitter la partie",
"pair.code":"Code arbitre",
"pair.continuer":"Continuer",
"pair.nouveau":"Nouveau code",
"pair.badge":"Arbitre",
"regie.aide":"Aide : guide de l’arbitre",
"regie.menu":"Menu : script de l’animateur, arrêter la partie, changer d’écran",
"anim.script.titre":"Script de l’animateur",
"partie.arreter":"Arrêter la partie",
"regie.changer":"Changer d’écran",
"regie":"Régie",
"wifi.reessayer":"Réessayer",
"son.regie":"🔇 La TV n’a pas encore le droit de jouer le son : appuyez une fois sur <b>OK</b> de la télécommande de la TV.",
"regie.etape1":"Connexion",
"regie.etape2":"Configuration",
"regie.etape3":"Partie",
"guide.passer":"Passer",
"verdict.bonne":"Bonne réponse",
"verdict.passe":"Passé (−3 s)",
"guide.precedent":"Précédent",
"guide.suivant":"Suivant",
"regie.code":"Code affiché sur l’écran du jeu",
"regie.seconnecter":"Se connecter à l’écran",
"retour":"Retour",
"lancement.note":"Le mode sérieux, sans intro, convient mieux aux TV. En mode funky, la TV reste muette tant que personne n’a appuyé une fois sur OK de sa télécommande.",
"regie.changeradv":"Changer d’adversaire",
"duel.contre":"contre",
"regie.element":"Élément affiché sur l’écran",
"regie.attendue":"Réponse attendue",
"anim.titre":"À dire",
"anim.autre":"↻ Autre idée",
"anim.masquer":"Masquer",
"anim.tout":"Tout le script",
"fermer":"Fermer",
// Langue (story 13.3) : bascules, préférence de la régie, notes et refus (les noms des langues sont dans LANGUES)
"langue":"Langue",
"langue.apres":"Changez de langue après la partie",
"langue.pro":"L’édition Pro n’existe qu’en français",
"langue.note":"{langue} : nouveau tirage de {nb}.",
"regie.langue":"Langue de la régie",
"regie.langue.ecran":"Comme l’écran",
"cfg.langue":"L’écran du jeu est réglé sur la langue « {langue} » : la configuration du téléphone a été refaite pour cette langue. Vérifiez-la, puis réessayez.",
"cfg.horslangue":"Catégorie absente de la langue « {langue} » : {cats}.",
// Écran du jeu : connexion de la régie, accueil, vérification de la configuration (js/accueil.js)
"cfg.encours":"Une partie est déjà en cours sur l’écran du jeu.",
"pair.comment.qr":"Scannez le QR code avec le téléphone. Sinon, ouvrez le jeu sur le téléphone, touchez « Ouvrir la régie ici » et saisissez le code.",
"pair.comment":"Sur le téléphone, ouvrez le jeu, touchez « Ouvrir la régie ici » et saisissez le code.",
"pair.connectee.ok":"Régie connectée ✓",
"pair.nonconnectee":"Régie non connectée",
"pair.connectee":"Régie connectée",
"pair.badge.aria":"{etat} : ouvrir la connexion de la régie",
"code.creation":"Création du code…",
"attente.telephone":"En attente du téléphone…",
"pair.continuer.sans":"Continuer sans attendre",
"attente.duel.ok":"Régie connectée. Démarrez ici ou sur le téléphone.",
"attente.duel.non":"La régie (le téléphone) n’est pas connectée.",
"accueil.reconnectez":"Reconnectez le téléphone",
"accueil.connecte":"Téléphone connecté ✓",
"accueil.reliee":"Régie reliée · {code}",
"accueil.deconnectee":"La régie s’est déconnectée : reconnectez le téléphone.",
"accueil.lancement":"Lancement…",
"retour.plateau.dans":" Retour au plateau dans {s} s.",
"info.duel":"{a} contre {b} · {cat}",
"code.impossible":"Impossible de créer un code : rechargez la page.",
"cfg.illisible":"Configuration illisible.",
"cfg.edition":"L’écran du jeu est en édition {ed} : la configuration du téléphone a été refaite pour cette édition. Vérifiez-la, puis réessayez.",
"joueur.n":"Joueur {n}",
"cfg.taille":"Taille de grille inconnue.",
"cfg.inconnues":"Catégorie inconnue sur l’écran du jeu : {cats}. Rechargez les deux appareils.",
"cfg.horsedition":"Catégorie absente de l’édition {ed} : {cats}.",
"cfg.nombre":"Il faut {nb} catégories pour une grille {taille} ({recues} reçues).",
"cfg.spec.absente":"La spécialité {cat} n’est pas dans les catégories de la partie.",
"cfg.spec.double":"{cat} est attribuée à deux joueurs.",
"cfg.inconnue":"Catégorie inconnue sur l’écran du jeu. Rechargez les deux appareils.",
"cfg.mode":"Mode de jeu inconnu.",
// Duel, grille, liaison (js/duel.js, js/grille.js, js/liaison.js, js/main.js)
"duel.photo.alt":"Photo à nommer",
"duel.envers":"« {titre} »",
"duel.trouve":"{n} trouvé",
"duel.trouves":"{n} trouvés",
"duel.depart":"Départ dans {n}…",
"duel.ajouer":"À {nom} de jouer (niveau {niveau})",
"duel.fin":"Fin du duel",
"duel.gagne":"{nom} gagne",
"duel.prets":"Prêts ?",
"duel.remporte":"remporte le duel !",
"duel.bilan":"{a} : {na}. {b} : {nb}.",
"duel.prend.case":" {a} prend la case de {b}.",
"duel.prend.cases":" {a} prend les {n} cases de {b}.",
"duel.or.gagne":" {nom} gagne la case d’or : +{s} s à utiliser au début d’un prochain duel.",
"duel.cetait":"C'était : {rep} (−3 s)",
"duel.passe.band":"Passé · {nom} −3 s",
"spec.raz":"Tout remettre au hasard",
"spec.raz.note":"Tous les joueurs sont au hasard.",
"liaison.ok":"Liaison entre appareils : active",
"liaison.relais":"Liaison entre appareils : active, par le relais de secours",
"liaison.wait":"Liaison entre appareils : prête, en attente de l’arbitre",
"liaison.search":"Liaison entre appareils : recherche de l’écran… vérifiez le code, et que le téléphone est sur le même wifi que l’écran",
"liaison.down":"Liaison entre appareils : interrompue, nouvelle tentative…",
"liaison.blocked":"Jeu trouvé, mais la connexion directe n’aboutit pas (réseau bloquant) : essayez le même wifi pour les deux appareils",
"liaison.connexion":"Liaison entre appareils : connexion…",
"liaison.locale":"Liaison entre appareils : indisponible (seuls les onglets du même navigateur se voient)",
"prep.titre":"Préparez la partie",
"spec.hasard.option":"🎲 Au hasard",
"duel.commence":"{nom} commence",
// Choix des catégories et formulaire de départ (js/choix-categories.js)
"nb.element":"{n} élément",
"nb.elements":"{n} éléments",
"nb.categorie":"{n} catégorie",
"nb.categories":"{n} catégories",
"nb.specialite":"{n} spécialité",
"nb.specialites":"{n} spécialités",
"spec.attribuee":"{cat} attribuée à {nom}.",
"spec.hasard":"{nom} repasse au hasard.",
"avert.peu":"seulement {nb}, certains risquent de revenir pendant le duel",
"avert.drapeaux":"les drapeaux s’affichent en lettres sous Windows",
"prep.manque":"Il manque {nb} pour une grille {taille} : choisissez une grille plus petite.",
"prep.impossible.manque":"Impossible de commencer : il manque {nb}.",
"prep.tirage.note":"Nouveau tirage : {nb}.",
"prep.tirage.note.spec":"Nouveau tirage : {nb} ({ns} gardée).",
"prep.tirage.note.specs":"Nouveau tirage : {nb} ({ns} gardées).",
"prep.commencer":"Commencer la partie",
"prep.lancer.duel":"Lancer le duel",
"prep.lead.grille":"Un joueur par case, chacune avec sa catégorie. Les duels se jouent à l’oral, validés par un arbitre : le gagnant prend les cases du perdant et défie un voisin, jusqu’au dernier joueur en lice.",
"prep.lead.duel":"Un duel à deux, à l’oral, validé par un arbitre : nommez les images le plus vite possible. Chaque bonne réponse passe la main à l’adversaire, et celui dont le temps tombe à zéro perd.",
"prep.taille.option":"{taille} ({n} joueurs)",
"prep.taille.option.peu":"{taille} ({n} joueurs) : pas assez de catégories",
"prep.erreur.pro":"Aucune catégorie dans l’édition Pro : le fichier packs/pro.js est introuvable ou vide.",
"prep.erreur":"Les catégories n’ont pas pu être chargées : le fichier categories.js est introuvable ou vide.",
"edition.note":"Édition {ed} : nouveau tirage de {nb}.",
// Plateau (js/plateau.js) : titre et phrases de l’étape, panneau « Détails »
"plateau.aria":"Plateau de jeu",
"plateau.case.or":", case d’or",
"plateau.case.adversaire":", adversaire possible",
"tirage.commence":"{nom} commence !",
"tirage.main":"{nom} prend la main !",
"plateau.allume":"Le plateau s’allume…",
"plateau.pret":"Le plateau est prêt",
"plateau.conquis":"{nom} a conquis tout le sol !",
"tirage.qui":"Tirage au sort : qui commence ?",
"tirage.sol":"Retour sur le sol…",
"plateau.choisit":"{nom} choisit son adversaire",
"plateau.presentez":"Présentez les joueurs, puis lancez le tirage au sort du premier attaquant.",
"plateau.toutes":"Toutes les cases lui appartiennent.",
"tirage.legende.ouverture":"Tirage au sort du premier attaquant parmi tous les candidats.",
"tirage.legende.frais":"Tirage au sort parmi les candidats qui n’ont pas encore joué.",
"tirage.legende.lice":"Tirage au sort parmi les candidats en lice.",
"plateau.legende":"Territoire de {nom} : violet. Adversaires possibles : bleu clair.",
"plateau.legende.or":"Territoire de {nom} : jaune (case d’or). Adversaires possibles : bleu clair.",
"plateau.legende.jaune":" En jaune : {nom} (case d’or).",
"plateau.sol":"Retourner sur le sol",
"tirage.lancer":"🎲 Lancer le tirage",
"tirage.attaquant":"Tirage au sort du premier attaquant…",
"tirage.candidat":"Tirage au sort d’un candidat…",
"plateau.defie":"{a} défie {b} en « {cat} ».",
"plateau.defie.type":"{a} défie {b} en « {cat} » ({type}).",
"or.utilise":"{nom} utilise sa case d’or (+{s} s)",
"plateau.choisissez":"Choisissez l’adversaire sur le téléphone de l’arbitre (ou touchez une case bleu clair), ou retournez sur le sol pour laisser la main à un autre candidat.",
"or.detient":"★ {nom} détient la case d’or (+{s} s, à utiliser avant un duel). ",
"or.serie":"Série : {k} victoire d’affilée, encore {reste} pour la case d’or. Retourner sur le sol remet la série à zéro.",
"or.serie.n":"Série : {k} victoires d’affilée, encore {reste} pour la case d’or. Retourner sur le sol remet la série à zéro.",
"plateau.enlice":"{n} joueur en lice",
"plateau.enlice.n":"{n} joueurs en lice",
"et":" et ",
"or.commence":"★ Case d’or : {noms} commence avec +{s} s",
"or.commencent":"★ Case d’or : {noms} commencent avec +{s} s",
"plateau.herite":"{nom} hérite de la catégorie {cat}.",
"or.gagne":"★ {nom} gagne la case d’or : {n} victoires d’affilée, +{s} s à utiliser au début d’un prochain duel.",
"or.plus3d":"+{s} s",
"plateau.details.masquer":"Masquer les détails",
"clavier.non":"Non, réessayez",
// Régie (js/regie.js) : arbitrage, consigne à annoncer, attente, choix en grille, configuration
"regie.attente.duel":"En attente du duel…",
"regie.niveau":" · niveau {niveau}",
"regie.termine":"Duel terminé",
"regie.arepondre":"À {nom} de répondre",
"regie.aussi":"Aussi accepté : {rep}",
"regie.pasdemarre":"Le duel n’a pas encore démarré",
"regie.aans":"À {nom} (niveau {niveau}) · réponse : {rep}",
"consigne.annoncez":"Annoncez : ",
"consigne.annonce":"{nom}, {consigne}",
"regie.ecran.ok":"Écran {code} ✓",
"regie.ecran.connexion":"Écran {code} · connexion…",
"regie.connexion":"Connexion à l’écran {code}…",
"regie.local":"La partie se configure sur l’écran du jeu.",
"regie.local.bouton":"Configurer depuis le téléphone",
"regie.lancement":"Connecté ✓ Lancement sur l’écran du jeu…",
"regie.connecte":"Connecté ✓",
"regie.mini.attente":"Plateau : {n} candidats",
"regie.mini":"Plateau : {nom} en violet, adversaires possibles en bleu clair",
"regie.choisit":" choisit son adversaire",
"regie.defie":" défie son adversaire",
"regie.presentez":"Présentez les joueurs, puis lancez le tirage au sort quand vous voulez.",
"regie.touchez":"Touchez l’adversaire annoncé par le joueur :",
"regie.foe.or":" · ★ case d’or",
"regie.defier.aria":"Défier {nom} en {cat}",
"regie.or.detient":"★ {nom} détient la case d’or (+{s} s).",
"regie.serie":"Série : {k} victoire d’affilée, encore {reste} pour la case d’or.",
"regie.serie.n":"Série : {k} victoires d’affilée, encore {reste} pour la case d’or.",
"regie.defie.cat":"{nom} défie {adv} en « {cat} ».",
"regie.defie.adv":"{nom} défie son adversaire.",
"cfg.envoi":"Envoi à l’écran…",
"cfg.pasdereponse":"L’écran du jeu ne répond pas : vérifiez la liaison et réessayez.",
"cfg.refusee":"Configuration refusée par l’écran du jeu.",
"wifi.introuvable":"L’écran {code} est introuvable : vérifiez le code affiché sur l’écran. ",
"wifi.joindre":"Le téléphone n’arrive pas à joindre l’écran. ",
"wifi.meme":"Mettez-le sur le même wifi que l’écran (coupez la 4G/5G), puis réessayez.",
"regie.code.4":"Le code compte 4 caractères.",
"partie.arreter.confirm":"Arrêter la partie en cours ?",
// Aide à la prise en main (js/aide.js, AIDE_TXT) : guide de l’arbitre, bandeau du plateau (cartes « Comment jouer » retirées, story 15.1).
// {duelsec}, {serie}, {orsec} : constantes du jeu ; {n}, {d}, {c} : noms et catégorie, remplis par le bandeau.
"aide":{
  // Guide de l'arbitre, sur le téléphone (spec UX §3.7). mini : boutons réels en miniature.
  // « Mauvaise réponse (QCM seulement) » s'ajoutera à la page « Jugez » avec le QCM (story 3.2).
  guide:[
    {titre:'Vous êtes l’arbitre',texte:'Les joueurs répondent à voix haute ; c’est vous qui décidez.',note:'📶 Téléphone et écran sur le même wifi.'},
    {titre:'Configurez',texte:'Choisissez le mode, les joueurs et les catégories, puis lancez la partie. En grille, vous choisissez aussi les duels.'},
    {titre:'Jugez',texte:'Pendant un duel, touchez le bouton qui correspond à la réponse du joueur :',mini:true}
  ],
  // Bandeau du plateau (spec UX §3.2). {n} : nom(s) du joueur, affiché en gras.
  bandeau:{
    choix:'{n} choisit qui attaquer (case surlignée).',
    defie:'{n} défie {d} en « {c} ».',
    or:'{n} peut utiliser sa case d’or : +{orsec} s.',
    or2:'{n} peuvent utiliser leur case d’or : +{orsec} s.',
    victoire:'{n} gagne le duel : défier un voisin ou retourner sur le sol ?',
    tirage:'Retour sur le sol : un nouvel attaquant est tiré au sort…',
    allumage:'Le plateau s’allume…',
    pret:'Le plateau est prêt : l’arbitre lance le tirage au sort.',
    ouverture:'Tirage au sort : qui attaque en premier ?',
    commence:'{n} commence !',
    main:'{n} prend la main !',
    fin:'{n} a conquis tout le sol !',
    finale:'Finale : deux manches gagnantes.'
  }
},
// Aide à l'animation (js/animation.js) : répliques par étape ([1re réplique, 2e réplique], des modèles : {a}, {b}… remplacés
// par animCtx() ; un modèle dont un champ manque est écarté), phrase par type, répliques Pro, script complet.
"anim":{
  prep:[[
    'Mesdames et messieurs, les petits, les grands, les mauvais perdants et les très mauvais perdants… bonsoir et bienvenue sur le plateau le plus impitoyable du salon : Sur le carreau !',
    'Chacun commence avec une seule case, et chaque case cache une catégorie. À la fin, il n’en restera qu’un pour régner sur tout le carreau. Les autres ? Ils finiront… sur le carreau.',
    'Pour veiller au grain, notre arbitre : incorruptible, impartial, et uniquement sensible aux chocolats. Si l’arbitre dit « Passé »… on ne discute pas.',
    'Bonsoir à tous. Une seule règle : répondre plus vite que son adversaire. Un seul objectif : conquérir tout le carreau. Candidats, à vos places.',
    'Bienvenue à Sur le carreau, le jeu qui répond enfin à la question : dans cette pièce, qui sait vraiment des choses, et qui parle juste plus fort ?',
    'Bonsoir ! Ce soir, des amitiés vont être mises à l’épreuve, des familles vont se regarder de travers, et quelqu’un va dire « je le savais ». On note déjà qui.',
    'On m’avait promis un casting de champions. Puis je vous ai vus arriver. Bonsoir quand même, et bienvenue sur Sur le carreau !',
    'Éteignez les téléphones, rangez les excuses, et posez cette assiette. Oui, vous. Bienvenue sur Sur le carreau !',
    'Rappel important : crier la réponse depuis le canapé n’a jamais fait gagner personne. Mais je sais que vous le ferez. Bonsoir à tous !'
  ],[
    'Les règles : on attaque un voisin, mais on joue dans SA catégorie. 40 secondes chacun ; « Passé » coûte 3 secondes ; celui qui tombe à zéro a perdu.',
    'Trois duels gagnés d’affilée, et c’est la case d’or : 5 secondes de bonus. Mais retourner sur le sol remet la série à zéro. Plutôt fourmi ou cigale ?',
    'Question pour chaque candidat : sur une échelle de 1 à 10, à quel point êtes-vous mauvais perdant ?',
    'Votre stratégie ce soir : attaquer tout le monde ou vous faire oublier dans votre coin ?',
    'Qui, dans cette pièce, avez-vous envie d’éliminer en premier ? Vous avez le droit de mentir.',
    'Votre cri de victoire, on peut l’entendre maintenant, pour l’ambiance ?',
    'Quel est votre super-pouvoir caché : mémoire d’éléphant, rapidité de guépard, ou mauvaise foi olympique ?',
    'Préparez votre excuse dès maintenant : la fatigue, le bruit, ou « de mon temps, on ne l’apprenait pas » ?',
    'Sondage à main levée : qui pense gagner ce soir ? Très bien. Regardez autour de vous : ils se trompent presque tous.',
    'Qui a révisé ? Personne ? C’est bien, on sent le respect pour l’émission.',
    'Dans les règles, il est interdit de souffler. Regarder très fort son conjoint en articulant, c’est souffler.'
  ]],
  choix:[[
    '{ch}, c’est à vous. Vos voisins : {foes}. Regardez-les bien… Lequel a l’air le plus fragile ?',
    '{ch} a la main ! Qui sera la prochaine victime : {foes} ?',
    '{ch}, vous attaquez qui ? Et attention : on joue dans la catégorie de celui qu’on attaque.',
    '{ch}, votre menu du jour : {foes}. On se sert, mais on finit son assiette.',
    '{ch}, à vous de choisir. Quoi que vous fassiez, quelqu’un vous en parlera encore à Noël prochain.',
    '{ch} va se faire un ennemi. Les candidats au poste : {foes}.',
    '{ch}, vous avez le choix entre {foes}. Prenez votre temps, ils font semblant de ne pas avoir peur.',
    'Au tour du voisinage ! {ch}, chez qui allez-vous sonner sans prévenir : {foes} ?'
  ],[
    'On ne se presse pas, on réfléchit… mais pas trop non plus.',
    'Vengeance personnelle ou choix stratégique ? On veut savoir.',
    '{foe1} fait des yeux de chiot. Ça marche sur vous, {ch} ?',
    'La catégorie de l’autre, c’est toujours plus dur que la sienne.',
    '{foe1} garde « {cat1} ». Bien gardé, ou juste posé là ? Il n’y a qu’un moyen de le savoir.',
    'Je dis ça, je ne dis rien : « {cat1} », chez {foe1}, ça m’a l’air ouvert, et la clé est sous le paillasson.',
    '« {cat1} », ça vous tente, {ch} ? Parce que {foe1} vient de pâlir.',
    '{foe1} regarde ses chaussures. C’est bon signe pour vous, {ch}.',
    '{ch}, le public a un avis. Le public n’a jamais aidé personne, mais il a un avis.',
    'À ce rythme, {ch}, on va devoir servir le petit-déjeuner.'
  ]],
  choixSol:[[
    '{ch}, la question qui tue : vous continuez sur votre lancée, ou vous retournez sur le sol et vous laissez le hasard choisir ?',
    '{ch}, vous continuez, ou vous rentrez à la maison avec vos gains ? Aucune honte à être raisonnable. Enfin, un petit peu.',
    '{ch}, on enchaîne, ou on va se reposer sur le sol en disant que c’est de la stratégie ?',
    'Encore un petit duel, {ch} ? C’est comme les chips : personne ne s’arrête au bon moment.'
  ],[
    'S’il continue : « Il a faim ! Qui sera le prochain sur la liste ? »',
    'S’il retourne sur le sol : « Sage décision. Le hasard va désigner notre prochain joueur… »',
    'S’il continue : « Le courage ou l’inconscience : on aura la réponse dans quarante secondes. »',
    'S’il retourne sur le sol : « La prudence ! Mamie serait fière. Le public, un peu moins. »'
  ]],
  or:[[
    'Arrêtez tout ! {ch} vient de gagner trois duels de suite… et décroche la case d’or ! Cinq secondes de bonus. Regardez son territoire : il brille !',
    'Trois duels d’affilée ! {ch} remporte la case d’or et cinq secondes de bonus. On va devenir insupportable, je le sens.',
    'La case d’or pour {ch} ! Cinq secondes de plus au chrono. Une fois, c’est de la chance ; trois fois, c’est agaçant.'
  ],[
    '{ch}, vous la gardez précieusement ou vous la sortez tout de suite ?',
    'Tout le monde veut votre case d’or, {ch}. Méfiez-vous de vos voisins.',
    '{ch}, cinq secondes de bonus, c’est exactement le temps qu’il faut pour paniquer un peu plus longtemps.',
    '{ch}, gardez la tête froide. Et les chevilles à une taille raisonnable.'
  ]],
  dernier:[[
    'Nous y sommes. Il ne reste plus que deux candidats sur le carreau : {ch} et {foe1}. Tout ce que vous voyez à l’écran va revenir à l’un d’eux. Dernier duel !',
    'Dernier duel ! {ch} contre {foe1}, pour tout le carreau. Est-ce que tout le monde est bien réveillé ?',
    'Dernier duel : {ch} contre {foe1}. L’un va gagner. L’autre va nous expliquer pendant trois semaines pourquoi il aurait dû gagner.'
  ],[
    'Le public retient son souffle !',
    'Un territoire, ça se gagne, ça se perd, ça se reprend. Mais là, plus de deuxième chance.',
    'Serrez-vous la main, c’est peut-être la dernière fois de la semaine.'
  ]],
  defi:[[
    '{foe}, vous êtes attaqué chez vous, en « {cat} ». Un mot pour votre adversaire ?',
    '{foe}, {ch} vient vous chercher sur votre terrain, en « {cat} ». Confiant ?',
    '{ch} contre {foe}, en « {cat} ». {ch}, vous savez ce que c’est, au moins, « {cat} » ?',
    'Toc, toc, toc ! {foe}, c’est {ch}, et ce n’est pas pour emprunter du sel : c’est pour « {cat} ».',
    '{ch} attaque {foe} en « {cat} ». C’est audacieux. On dit « audacieux » quand on est poli.',
    '{foe}, défendez « {cat} » comme si c’était la dernière part de gâteau. {ch} a déjà sa fourchette.',
    '« {cat} » : {foe} joue à domicile, {ch} joue avec le feu.',
    '{ch} défie {foe} en « {cat} ». L’un des deux regrette déjà. Je ne dirai pas lequel, ça se voit.'
  ],[
    'Une phrase d’intimidation chacun ? Sans être méchant !',
    'Les éliminés, vos pronostics à main levée : qui va gagner ?',
    'Vous avez la main… et le stress qui va avec.',
    '{ch}, regardez {foe} dans les yeux et dites : « Je n’ai peur de rien. » Bon. On travaillera la sincérité.',
    '{foe}, sur une échelle de 1 à 10, votre niveau en « {cat} » ? D’accord. Et maintenant, le vrai chiffre ?',
    '{ch}, vous avez choisi « {cat} » ou vous avez choisi {foe} ? Réfléchissez, la réponse sera retenue contre vous.'
  ]],
  defiOr:[[
    '{orq} sort l’arme secrète : la case d’or ! Quarante-cinq secondes au lieu de quarante !',
    'La case d’or entre en jeu, l’arme secrète est dégainée ! Cinq secondes de plus pour {orq}. Et une excuse de moins.',
    '{orq} joue sa case d’or, l’arme secrète ! Quarante-cinq secondes. À ce tarif-là, on n’a plus le droit de perdre.'
  ],[]],
  avant:[[
    'Duel ! {a} contre {b}, en « {cat} ». Quarante secondes chacun. Et c’est {a} qui commence. Silence dans la salle…',
    '{a} contre {b}, en « {cat} ». Le chrono ne ment jamais. Prêts ?',
    '{a} contre {b}, en « {cat} ». On respire, on se détend, et on oublie que tout le monde vous regarde.',
    '« {cat} », quarante secondes chacun, {a} commence face à {b}. Le canapé est prié de garder ses réponses pour lui.',
    '{a}, {b}, en place pour « {cat} ». Je veux un duel propre : pas de coups bas, pas de « ça compte, je l’ai dit dans ma tête ».',
    'En « {cat} », à ma gauche {a}, à ma droite {b}, et au milieu : un silence très gênant. {a} commence !'
  ],null], // la 2e réplique dépend du type de jeu (ANIM_TYPE)
  fin:[[
    'Et c’est {win} qui l’emporte ! Ce duel est à vous ! Comment vous vous sentez ?',
    'Un duel de patron, {win}. Rien à dire.',
    'Victoire de {win} ! On appelle ça une victoire au mental.',
    '{win} gagne ! Regardez ce petit sourire modeste. Il n’est pas modeste du tout.',
    '{win} l’emporte ! C’était du talent, de la chance, ou les deux ? Ne répondez pas, laissez-nous rêver.',
    'C’est gagné pour {win} ! Un triomphe en « {cat} ». Ça ne sert à rien dans la vie, mais ce soir, c’est immense.',
    '{win} s’impose ! Vous pouvez fanfaronner dix secondes. Pas onze.',
    'Et {win} rafle la mise ! Les voisins viennent de se faire tout petits.'
  ],[
    '{lose}, c’est terminé pour vous ce soir. Mais vous partez la tête haute. Une dernière déclaration ?',
    'Un tonnerre d’applaudissements pour {lose} !',
    '{lose}, vous êtes éliminé, mais vous gardez un rôle essentiel : supporter officiel. Choisissez votre camp.',
    '{lose}, le canapé vous attend. Il est confortable, il ne pose pas de questions, et il n’a pas de chrono.',
    '{lose}, vous le saviez, bien sûr. Vous l’aviez sur le bout de la langue. On vous croit. Presque.',
    '{lose}, l’important, c’est de participer. C’est une phrase inventée par quelqu’un qui venait de perdre.',
    '{lose}, nouvelle mission : le ravitaillement en chips. Là-dessus, on compte vraiment sur vous.',
    '{lose}, on retiendra votre courage. Vos réponses, on va plutôt les oublier.'
  ]],
  // Plateau allumé, avant « Lancer le tirage » (story 7.1) : l'animateur présente les joueurs.
  attente:[[
    '{nb} candidats, {nb} catégories, un seul vainqueur ! Avant le premier duel, présentons nos joueurs.',
    'Le plateau est allumé, les candidats sont à leur place. Faisons les présentations : chacun dit son prénom et sa catégorie !',
    'Regardez-les bien : dans quelques minutes, ils ne se parleront plus. Présentez-vous, candidats !',
    'Présentez-vous, candidats : prénom, catégorie, et la personne à qui vous direz que le jeu était truqué.',
    '{nb} candidats se présentent devant vous. {nb} ego. Et un seul sortira d’ici intact.',
    'Présentez-vous en une phrase, et profitez-en : c’est peut-être votre meilleur moment de la soirée.'
  ],[
    'Votre catégorie : bonne nouvelle ou catastrophe ?',
    'Sur une échelle de 1 à 10, à quel point êtes-vous mauvais perdant ?',
    'Votre stratégie ce soir : attaquer tout le monde ou vous faire oublier dans votre coin ?',
    'Si vous gagnez ce soir, à qui dédiez-vous la victoire ?',
    'Quand tout le monde est présenté, lancez le tirage : le hasard désigne le premier attaquant.',
    'Citez une seule chose que vous savez sur votre catégorie. Une seule. Prenez votre temps… Non, vraiment, une seule.',
    'Votre dernière victoire à un jeu de société remonte à quand ? On demandera confirmation à la famille.',
    'Quel voisin vous fait le plus peur ? Et lequel ne vous fait pas peur du tout ? Ne le regardez pas comme ça.',
    'Vous avez l’air en confiance. C’est touchant. Profitez-en.'
  ]],
  // Spécialistes (story 9.1) : remplace la 2e réplique de l'attente quand des joueurs ont une catégorie attribuée.
  // {spec} = « Léa en « Animaux » et Papa en « Les sigles » ».
  specialistes:[[
    'Et ce soir, nous avons des spécialistes : {spec}. Les attaquer chez eux, c’est du courage… ou de l’inconscience !',
    'Attention, il y a des experts sur le plateau : {spec}. On ne les défie pas sur leur terrain sans réfléchir !',
    'Nos spécialistes ont révisé, paraît-il : {spec}. Qui osera aller les chercher ?',
    'Des spécialistes se sont glissés parmi nous : {spec}. S’ils perdent chez eux, on en parlera pendant des années.',
    'Nos experts autoproclamés de la soirée : {spec}. Aucun diplôme n’a été vérifié.'
  ]],
  tirage:[[
    'Le hasard va désigner notre prochain joueur… Tirage…',
    'Le hasard fait bien les choses. Parfois.',
    'Tirage au sort ! Que ceux qui ne veulent pas être choisis arrêtent de se cacher derrière les coussins.',
    'Et le hasard va choisir… Pour une fois, ce n’est la faute de personne. On trouvera quand même un coupable.'
  ],[
    'Qui sera le prochain à attaquer ? Les paris sont ouverts !',
    'Regardez-les prier. Certains pour être choisis, d’autres pour qu’on les oublie.',
    'Le hasard n’a pas de chouchou. Contrairement à certains parents.'
  ]],
  sacre:[[
    'Mesdames et messieurs, le carreau a un maître… ou une maîtresse ! {win}, vous êtes le grand vainqueur de Sur le carreau ! Un discours ? Des excuses à vos victimes ?',
    '{win}, grand vainqueur de Sur le carreau ! Tout le sol est à vous. Donc, logiquement, c’est vous qui passez l’aspirateur.',
    'Le grand vainqueur de Sur le carreau est… {win} ! Un exploit qu’on nous rappellera au petit-déjeuner, au déjeuner et au dîner. Pendant un an.'
  ],[
    'Merci à nos candidats, merci à notre arbitre, et merci au public. Revanche dans cinq minutes pour ceux qui ont des comptes à régler !',
    'Aux autres candidats : vous avez perdu avec élégance. Pas tous. Mais on ne citera personne.',
    'Les réclamations sont à adresser par écrit à l’arbitre, qui les lira avec attention avant d’allumer le barbecue.'
  ]],
  // Finale à deux manches gagnantes (story 16.1) : {ch} choisit l'ordre des catégories, face à {foe1}.
  finOrdre:[[
    'C’est la finale ! {ch} contre {foe1}, deux manches gagnantes. Tous les autres ont fini sur le carreau, et ils ont l’air très contents d’être assis.',
    'Finale ! {ch} et {foe1}, les deux derniers debout. Deux manches gagnantes, zéro excuse valable.',
    'Ils étaient nombreux, ils ne sont plus que deux : {ch} et {foe1}. La finale se joue en deux manches gagnantes, et la modestie en option.'
  ],[
    '{ch}, le plus dur commence : choisir la première catégorie. La vôtre, pour briller, ou celle d’en face, pour faire mal ?',
    'Les éliminés, choisissez votre finaliste. Et assumez : l’autre s’en souviendra.',
    '{foe1}, un dernier mot aimable pour {ch} ? Aimable, j’ai dit.'
  ]],
  // Manche prête : {a} commence, contre {b}, en « {cat} » (les répliques de la catégorie passent devant).
  finPret:[[
    'La prochaine manche se joue en « {cat} » ! {a} commence, {b} attend son tour en faisant semblant d’être calme.',
    'Manche suivante : « {cat} ». {a} ouvre le bal face à {b}. Les genoux tremblent, mais avec élégance.',
    '« {cat} », pour une manche de finale. {a} contre {b} : même le canapé s’est redressé.'
  ],[
    'Silence, s’il vous plaît. Tata, ça vaut aussi pour vous.',
    'À ce niveau-là, ce n’est plus un jeu. Enfin si. Mais ne leur dites pas.'
  ]],
  finMystere:[[
    'Une manche partout entre {a} et {b} ! Tout va se jouer sur une catégorie que personne n’a encore vue ce soir.',
    'Égalité ! {a} et {b} n’arrivent pas à se départager. Manche décisive, catégorie surprise, et plus personne ne va aux toilettes.',
    'Un partout ! {a}, {b}, la manche décisive arrive, et personne n’a pu réviser. Ça ne changera pas grand-chose.'
  ],[
    'L’arbitre va choisir la catégorie. C’est le moment de lui dire du bien de sa tenue.',
    'Une seule manche, un seul trône, et une seule personne qui en parlera encore à Pâques.'
  ]],
  // Fin d'une manche de la finale : personne n'est éliminé, la partie peut continuer.
  finManche:[[
    'La manche est pour {win} ! On garde son calme. On a dit : on garde son calme.',
    '{win} prend cette manche ! Quelqu’un a déjà commencé à écrire son discours, et c’est imprudent.',
    'Manche remportée par {win} ! C’était beau, c’était tendu, et j’ai fini les cacahuètes.'
  ],[
    '{lose}, on respire, on boit un verre d’eau, et on accuse l’éclairage.',
    '{lose}, le public est avec vous. Bon, une partie du public. Un cousin.',
    '{lose}, ce n’était pas votre manche. Gardez ce regard noir, il est très réussi.'
  ]]
},
"anim.type":{
  photo:['Une photo va apparaître. Vous la reconnaissez, vous la dites. Ouvrez grand les yeux.','Une photo va apparaître. « Le truc, là, le machin » ne sera pas accepté comme réponse.','Des photos, rien que des photos. Si vous avez oublié vos lunettes, c’est le moment d’avoir de l’intuition.'],
  emoji:['Des petits dessins, à vous de les déchiffrer. Ceux qui envoient des emojis toute la journée sont avantagés. Ou pas.','Des emojis à traduire en français. Les ados, c’est votre heure. Les parents, courage : ce ne sont que des petits dessins.','Il y a cinq mille ans, on écrivait déjà avec des petits dessins. On n’a pas tellement progressé. À vous de déchiffrer !'],
  trous:['Il manque des lettres. Votre cerveau, lui, ne doit rien manquer.','Des lettres ont disparu. Non, ce n’est pas l’écran qui est cassé. Retrouvez le mot complet.','Le mot a des trous. Votre mémoire aussi. Voyons qui en a le moins.'],
  indices:['Plusieurs indices à l’écran, une seule réponse. Jouez les détectives.','Des indices, une seule réponse. Lisez-les tous avant de crier n’importe quoi. Ou criez n’importe quoi, c’est plus drôle.','Menez l’enquête : tout est écrit à l’écran. Si vous ne trouvez pas, on ne pourra pas dire qu’on ne vous a pas aidé.'],
  melange:['Les lettres ont fait la fête toute la nuit, elles sont dans le désordre. Remettez-les en place.','Les lettres sont rangées comme une chambre d’ado. À vous de faire le ménage.','Tout est là, toutes les lettres, promis. Simplement, elles ne se parlent plus. Réconciliez-les.'],
  envers:['Un titre célèbre, mais chaque mot a été remplacé par son contraire. « Départ vers le passé »… Retour vers le futur ! À vous.','Des titres à l’envers : chaque mot est devenu son contraire. Ceux qui contredisent tout le monde toute l’année ont enfin un avantage.','Chaque mot du titre a été remplacé par son contraire. Pensez à l’envers. Pour certains, ça ne changera rien.'],
  // Association (story 8.1) : {consigne} = consigne de la catégorie (ou du type), sans majuscule, avec sa ponctuation finale
  // (« donnez la capitale. », « que veut dire ce sigle ? »).
  assoc:['Un mot va apparaître, et la règle est simple : {consigne} Pas le temps de réfléchir !','Une seule chose à retenir : {consigne} C’est simple. C’est ce que disaient aussi les candidats d’avant.','On écoute bien la consigne, je ne la répéterai pas : {consigne} Si, bon, je la répéterai. Mais en soupirant.'],
  silhouette:['Une forme va apparaître à l’écran : c’est un pays, vu du ciel, sans aucun nom. À vous de le reconnaître !','Un pays va apparaître, juste sa silhouette. « Ça ressemble à une patate » n’est pas une réponse, même si c’est vrai.','La silhouette d’un pays, sans nom et sans GPS. Ceux qui se perdent en allant chercher le pain vont souffrir.']
},
// Répliques propres à une catégorie (story 1.6) : clé de la catégorie : [[avant le duel], [après, pour le perdant]].
// Avant : proposées en premier quand l'adversaire est choisi, puis avec « Autre idée » juste avant le départ.
// {att} = l'attaquant, {def} = le joueur attaqué, chez lui (absents en finale : la réplique est alors écartée).
// Après : toujours avec {lose} ; valable aussi en finale, donc sans dire « éliminé ». Rien qui aide vraiment à répondre.
"anim.cat":{
  films:[['Des films racontés en emojis. Bref, la bande-annonce, mais sans dévoiler toute l’histoire.','{def}, c’est vous qui vous endormez au bout de dix minutes devant chaque film ? Ça va se voir.','{att}, vous attaquez en cinéma. J’espère que vous regardez autre chose que le générique.'],['{lose}, clap de fin ! Rassurez-vous, dans la suite, c’est toujours moins bien.']],
  jeux:[['Jeux vidéo ! Les enfants sourient, les parents cherchent la sortie.','{def}, toutes ces heures d’écran vont enfin servir à quelque chose. Dites-le à vos parents.','{att}, attention : ici, on ne peut pas éteindre la console quand on perd.'],['{lose}, partie terminée. Et non, on ne recharge pas la sauvegarde.']],
  metiers:[['Les métiers en emojis. Enfin une occasion de comprendre ce que tonton fait dans la vie.','{def}, vous connaissez tous les métiers ? Il paraît que vous les avez tous critiqués, en tout cas.','{att}, une erreur ici, et c’est la reconversion.'],['{lose}, on gardera votre CV. On vous rappellera. (On ne vous rappellera pas.)']],
  fetes:[['Fêtes et célébrations ! La catégorie de ceux qui finissent les plateaux d’apéro.','{def}, vous êtes de toutes les fêtes, surtout au moment du dessert. Voyons la théorie.','{att}, ici, oublier une date, c’est grave. Demandez à tous les couples du canapé.'],['{lose}, la fête est finie. Merci d’aider à ranger les chaises.']],
  corps:[['Le corps humain : vous en avez un chacun, donc officiellement, tout le monde a révisé.','{def}, un indice : en cas de doute, tâtez-vous.','{att}, pas la peine de vous gratter la tête… quoique, c’est peut-être une réponse.'],['{lose}, tout va bien : seul l’orgueil est touché.']],
  capitales:[['Capitales du monde ! Ceux qui dormaient en géographie vont se réveiller en sursaut.','{def}, vous voyagez beaucoup, ou vous regardez surtout les photos des autres ?','{att}, ici, « c’est quelque part au soleil » ne comptera pas.'],['{lose}, bon retour à la maison. Vous trouverez le chemin ?']],
  villes:[['Villes de France ! Toutes ces heures de bouchons à lire les panneaux vont enfin payer.','{def}, vous connaissez les villes, ou seulement les aires d’autoroute ?','{att}, dans cette catégorie, tout le monde a un cousin qui habite « juste à côté ».'],['{lose}, prenez la prochaine sortie, et faites demi-tour dès que possible.']],
  departements:[['Départements français : la seule catégorie où les plaques d’immatriculation étaient un entraînement.','{def}, vous les avez appris à l’école. C’était quand, déjà ? Ah oui. Quand même.','{att}, courage. Même les Français font semblant de les connaître.'],['{lose}, vous venez de perdre le département, la région, et un peu le nord.']],
  geographie:[['Fleuves, mers et monts : de l’eau, des cailloux, et beaucoup de confiance mal placée.','{def}, vous êtes plutôt mer ou montagne ? Plutôt transat, d’accord.','{att}, si vous ne savez pas, laissez couler. C’est de circonstance.'],['{lose}, vous avez touché le fond. La bonne nouvelle, c’est qu’on connaît enfin sa profondeur.']],
  histoire:[['Personnages historiques ! Pour certains candidats, ce sont presque des camarades de classe.','{def}, vous en avez connu quelques-uns personnellement, non ?','{att}, ces gens ont bâti des empires. Vous, on vous demande juste leur nom.'],['{lose}, vous entrez dans l’histoire. Par la petite porte, celle du fond.']],
  mythologie:[['Mythologie : des familles où tout le monde se dispute et se jalouse. Rien à voir avec nous, évidemment.','{def}, vous avez un talon fragile quelque part, on va le trouver.','{att}, même les dieux ne peuvent plus rien pour vous.'],['{lose}, vous étiez à deux doigts de l’Olympe. Redescendez par l’escalier, l’ascenseur est réservé aux héros.']],
  peintres:[['Peintres et sculpteurs ! Au musée, c’est vous qui dites « moi aussi, je pourrais le faire » ?','{def}, la dernière œuvre que vous avez exposée, c’était sur la porte du frigo.','{att}, ici on ne juge pas la peinture, on juge votre mémoire. C’est pire.'],['{lose}, une belle nature morte.']],
  fromages:[['Fromages ! La catégorie la plus sérieuse de la soirée. En France, une erreur ici se règle à la mairie.','{def}, tout le monde compte sur vous. Une mauvaise réponse, et on vous retire le pain.','{att}, avancez avec prudence, et respirez plutôt par la bouche.'],['{lose}, vous en faites tout un fromage, mais c’est perdu. Ça va sentir la défaite jusqu’à demain.']],
  desserts:[['Desserts et pâtisseries ! Pour une fois que votre gourmandise est une compétence.','{def}, les noms, il faut les dire, pas seulement les montrer du doigt à la boulangerie.','{att}, pas d’inquiétude : dans cette catégorie, même les ratés sont bons.'],['{lose}, vous voilà privé de dessert. On se dévoue pour finir le vôtre.']],
  anatomie:[['Anatomie ! Comme le corps humain, mais avec des mots qui font peur.','{def}, tous ces mots sont en vous. Littéralement. Il suffit de les faire sortir.','{att}, « ça me fait mal là » n’est pas un terme médical.'],['{lose}, le diagnostic est formel : une défaite aiguë. Repos sur le canapé jusqu’à la fin de l’émission.']],
  musique:[['Genres et termes musicaux. Chanter sous la douche ne donne droit à aucun point bonus.','{def}, la dernière fois que vous avez chanté, le voisin a déménagé. C’est noté dans votre dossier.','{att}, attention à la fausse note, tout le monde écoute.'],['{lose}, vous avez perdu le tempo, puis le duel. Au moins, c’était dans l’ordre.']],
  ind_films:[['Des films à deviner par indices. Comme quand papa raconte « mais si, celui avec le type, là ».','{def}, vous avez vu tous les films, ou vous avez vu tous les résumés ?','{att}, il y a des indices à l’écran. Au cinéma, vous parlez tout le temps ; là, enfin, c’est demandé.'],['{lose}, coupez ! On la refait ? Non. On ne la refait pas.']],
  ind_villes:[['Villes du monde ! Votre frigo est couvert d’aimants, c’est le moment de prouver que vous y êtes allés.','{def}, votre plus lointain voyage cette année, c’était au rez-de-chaussée ?','{att}, bon voyage chez {def}. Le billet retour n’est pas garanti.'],['{lose}, destination finale : le canapé. Veuillez garder votre ceinture attachée.']],
  ind_pays:[['Des pays à deviner. Rien à voir avec choisir une pizza, même si ça aide parfois.','{def}, on vous donne des indices. Un drapeau et un plat national, normalement, ça suffit à tout le monde.','{att}, vous entrez en territoire étranger. Passeport, s’il vous plaît.'],['{lose}, votre visa vient d’expirer.']],
  ind_series:[['Séries et dessins animés ! Ceux qui disent « juste un épisode » à minuit sont très avantagés.','{def}, ne faites pas semblant : les dessins animés, ce n’est pas « pour les enfants », c’est vous qui les regardez.','{att}, plus que quarante secondes. Vous, en général, c’est quarante épisodes.'],['{lose}, fin de saison. Et la série n’est pas renouvelée.']],
  ind_personnages:[['Personnages de romans et de contes. Attention, avoir vu le film ne compte pas comme avoir lu le livre. Quoique, ici, si.','{def}, vous avez lu tous ces livres, ou ils calent un meuble ?','{att}, il était une fois quelqu’un de très sûr de lui. La suite dans quarante secondes.'],['{lose}, ils vécurent heureux et eurent beaucoup de victoires. Eux.']],
  vrac_animaux:[['Des animaux dans le désordre. Le zoo a ouvert toutes les cages, et l’alphabet s’est enfui avec.','{def}, une bête cachée dans chaque mot. Et une autre devant l’écran, mais on reste poli.','{att}, ils ne mordent pas. Surtout dans cet état.'],['{lose}, la bête était dans les lettres, et elle vous a mangé tout cru.']],
  vrac_pays:[['Des pays en vrac : la géographie, rangée par un enfant de trois ans.','{def}, les frontières ont bougé, les lettres aussi. Bonne chance aux douaniers.','{att}, si vous inventez un pays, il faudra nous fournir le drapeau.'],['{lose}, vous avez fait le tour du monde sans jamais trouver l’aéroport.']],
  vrac_cuisine:[['De la cuisine en vrac. Donc comme la vôtre un dimanche soir.','{def}, tous les ingrédients sont là, il n’y a plus qu’à suivre la recette. C’est justement là que ça se gâte.','{att}, remuez bien les lettres, et surtout ne laissez rien brûler.'],['{lose}, c’est cramé. On ouvre les fenêtres et on commande des pizzas.']],
  vrac_sports:[['Du sport en vrac ! Et pour certains, le seul de l’année.','{def}, vous faites beaucoup de sport ? À la télé, ça ne compte pas.','{att}, échauffez-vous. La langue, ça suffira.'],['{lose}, claquage du cerveau en plein sprint. Le kiné arrive.']],
  envers_films:[['Des titres de films à l’envers. Comme regarder un film depuis la fin, mais en plus fatigant.','{def}, vous qui dites toujours le contraire de tout le monde : votre heure de gloire est arrivée.','{att}, si vous n’avez rien compris, c’est que vous avez bien compris le principe.'],['{lose}, regardez le bon côté : à l’envers, vous avez gagné.']],
  envers_livres:[['Livres et contes à l’envers. Tenez le livre droit, c’est le titre qui est tordu.','{def}, vous lisez beaucoup ? Les sous-titres, ça ne compte qu’à moitié.','{att}, tournez la page dans l’autre sens, et bon courage.'],['{lose}, il était une fois… une défaite. C’est court, mais très bien écrit.']],
  envers_chansons:[['Des chansons à l’envers. Interdiction de chanter pour retrouver le titre. C’est pour protéger le public.','{def}, chez vous, les paroles sont fausses depuis toujours. Là, c’est officiel.','{att}, si l’air vous revient mais pas le titre, fredonnez dans votre tête. Dans votre tête, on a dit.'],['{lose}, vous connaissiez l’air, mais c’est la chanson qui a gagné.']],
  pays_silhouette:[['Des pays en silhouette. Celui en forme de botte, c’est cadeau. Les autres, on verra.','{def}, vous qui dites « tout droit, je connais la route » en voiture : nous y voilà.','{att}, tourner la tête n’aide pas. Mais allez-y, ça nous fait rire.'],['{lose}, vous étiez perdu sur la carte, vous voilà perdu tout court.']],
  aso_petits:[['Le petit de l’animal ! La catégorie la plus mignonne pour le duel le plus cruel.','{def}, attention : « le bébé de l’animal », ça ne marche qu’avec les grands-parents.','{att}, les enfants dans la salle savent tout ça. Évitez leur regard.'],['{lose}, retour au nid. On vous y apportera un biberon.']],
  aso_habitants:[['Les habitants de… ! La catégorie où, quand on ne sait pas, on ajoute « -ois » et on croise les doigts.','{def}, « les gens de là-bas » ne sera pas accepté.','{att}, si vous vous trompez, une ville entière sera vexée. Pas de pression.'],['{lose}, une délégation d’habitants très contrariés vous attend à la sortie.']],
  aso_contraires:[['Les contraires ! Demandez à un ado, il s’entraîne tous les jours.','{def}, facile : pensez à tout ce que répond votre moitié.','{att}, vous n’êtes pas d’accord ? Parfait, c’est exactement le principe.'],['{lose}, vous avez trouvé le contraire de gagner. Bravo, c’était la question bonus.']],
  aso_feminins:[['Au féminin ! Et non, il ne suffit pas d’ajouter un « e » et de sourire.','{def}, la grammaire française a prévu des pièges. La grammaire française prévoit toujours des pièges.','{att}, votre maîtresse de CE1 vous regarde. De loin. Mais elle vous regarde.'],['{lose}, vous me copierez cent fois : « Je réviserai mon féminin. »']],
  aso_capitales:[['La capitale du pays ! Celle qu’on connaît tous… jusqu’à ce qu’on nous la demande.','{def}, un petit conseil : la plus grande ville n’est pas toujours la bonne. Voilà, je vous ai fait douter.','{att}, si vous répondez « Paris » à chaque fois, ça finira peut-être par tomber juste.'],['{lose}, une erreur capitale. Le reste du pays va bien, merci pour lui.']],
  aso_sigles:[['Les sigles ! Tout le monde les utilise, personne ne sait ce qu’ils veulent dire. Ce soir, on vérifie.','{def}, vous les prononcez avec tellement d’assurance d’habitude… On va enfin savoir.','{att}, inventer un sigle plausible, c’est de la triche. Très drôle, mais de la triche.'],['{lose}, en trois lettres : A.Ï.E.']],
  aso_auteurs:[['Qui a écrit… ? La catégorie de ceux qui ont une belle bibliothèque. Et de ceux qui l’ont lue.','{def}, dans le doute, répondez « Victor Hugo » avec aplomb. Ça marche très bien dans les dîners.','{att}, « je l’ai lu au lycée » veut dire « j’ai lu le résumé ». On le sait tous.'],['{lose}, une page se tourne. Le tome deux sera meilleur.']],
  aso_expressions:[['Expressions à compléter ! Mamie devrait jouer à votre place, elle les connaît toutes.','{def}, ne nous sortez pas votre version personnelle. On sait que vous en avez une.','{att}, tournez sept fois votre langue dans votre bouche. Non, attendez, vous n’avez que quarante secondes.'],['{lose}, comme on dit chez moi : quand c’est perdu… c’est perdu. Mes ancêtres ne se foulaient pas trop.']],
  ind_litterature_fr:[['Littérature française ! Vos anciens professeurs regardent. Ils ont gardé vos copies.','{def}, ces livres, vous les avez lus, ou vous les avez rangés par couleur ?','{att}, « j’ai vu l’adaptation » est une réponse honnête, mais ce n’est pas un titre.'],['{lose}, fin du chapitre. Heureusement, il y a des images dans le prochain.']],
  ind_litterature_en:[['Littérature anglaise ! Des brumes, du thé et des héritages. Et pas un seul repas correct.','{def}, on vous demande le titre. L’accent est en option, et franchement, on préfère sans.','{att}, restez flegmatique. Même si tout s’écroule. Surtout si tout s’écroule.'],['{lose}, avec tout le respect dû à votre rang : c’est raté. Une tasse de thé ?']],
  ind_politiques:[['Personnalités politiques ! On donne des noms, pas des avis. Les avis, c’est au dessert, et c’est là que ça dégénère.','{def}, ici, répondre à côté de la question ne marche pas. Je sais, ça change.','{att}, pas de promesses : des réponses.'],['{lose}, les résultats sont tombés. Vous pouvez prononcer votre discours de défaite, il sera bref.']],
  ind_olympiques:[['Champions olympiques ! Ils se sont entraînés dix ans. Vous, vous avez repris deux fois du gratin.','{def}, votre dernier podium, c’était pour changer une ampoule ?','{att}, l’important, c’est de participer. C’est ce que disent ceux qui perdent.'],['{lose}, vous repartez avec la médaille en chocolat. Techniquement, c’est la meilleure.']],
  ind_jeuxvideo:[['Des jeux vidéo à deviner. Les ados se redressent dans le canapé : c’est la première fois de la soirée.','{def}, vous jouez ? « Au solitaire, au bureau » est une réponse que l’arbitre gardera pour lui.','{att}, vous n’avez qu’une seule vie. On a vérifié, il n’y a pas de code.'],['{lose}, game over. Rendez la manette à votre petit cousin, il attend depuis une heure.']],
  ind_fleuves:[['Rivières et fleuves ! La différence entre les deux va animer le repas pendant vingt minutes.','{def}, tout coule de source. Enfin, pour les autres.','{att}, si vous séchez, c’est un comble.'],['{lose}, vous voilà emporté par le courant. On vous récupère à l’embouchure.']],
  aso_acteurs_fr:[['Acteurs français ! La catégorie du « mais si, tu sais, celui qui jouait avec l’autre, là ».','{def}, « il est très bien dans ce qu’il fait » ne remplace pas un nom.','{att}, mettez-y du cœur. Au pire, vous aurez une nomination.'],['{lose}, merci à vos parents, à votre agent et à la grande famille du cinéma. La musique monte, il faut partir.']],
  aso_acteurs_monde:[['Acteurs internationaux ! Il faut le nom, et le prononcer. Pour la deuxième partie, l’arbitre sera indulgent.','{def}, vous les connaissez tous. En version française, avec la voix d’un monsieur de Courbevoie.','{att}, le tapis rouge est déroulé. Attention, il y a un pli.'],['{lose}, votre scène a été coupée au montage. Vous serez dans les bonus.']],
  aso_chanteurs:[['Qui chante… ? Pas vous. Vraiment. On a pris un vote.','{def}, vous connaissez toutes les chansons. Enfin, tous les refrains. Enfin, tous les « la la la ».','{att}, le nom de l’interprète suffit. La chorégraphie est facultative, mais très attendue.'],['{lose}, le public ne réclame pas de rappel. Il est très poli, il applaudit quand même.']],
  aso_chansons_lieux:[['Chansons et lieux ! Le seul voyage de la soirée où personne ne demandera « c’est encore loin ? ».','{def}, vous connaissez l’air, vous connaissez les paroles, et le lieu ? Ah. Voilà.','{att}, trouvez l’endroit. Pas besoin d’y aller, on n’a pas le budget.'],['{lose}, vous êtes arrivé à destination : le canapé. Il était sur la carte depuis le début.']],
  aso_tubes:[['Les tubes sans lendemain ! Un été de gloire, et trente ans de mariages et de campings.','{def}, vous avez dansé dessus. Il y a des témoins, et peut-être même une vidéo.','{att}, la chorégraphie, tout le monde s’en souvient. Le nom, beaucoup moins.'],['{lose}, un petit tour et puis s’en va. Vous êtes parfaitement dans le thème.']],
  ind_groupes:[['Groupes de musique ! Ils se sont tous séparés pour « divergences artistiques ». Ne faites pas pareil ce soir.','{def}, vous aussi, vous aviez un groupe au lycée ? On ne vous demandera pas le nom, par humanité.','{att}, montez le son, et la réponse aussi.'],['{lose}, le groupe continue sans vous. Vous entamez une carrière solo.']],
  ind_musicales:[['Comédies musicales ! Des gens parlent normalement et, sans prévenir, ils chantent. Comme mamie en voiture.','{def}, si l’émotion vous submerge, vous avez le droit de répondre en chantant. Un seul couplet.','{att}, souriez, pointez les pieds, et surtout trouvez le titre.'],['{lose}, le rideau tombe. Un peu vite, et un peu sur vous.']],
  aso_repliques:[['Les répliques de films ! Ceux qui les récitent pendant le film vont enfin servir à quelque chose.','{def}, vous les connaissez toutes par cœur. On le sait, on a essayé de regarder un film avec vous.','{att}, l’imitation de l’acteur n’est pas obligatoire. Mais ne vous retenez pas pour nous.'],['{lose}, coupé au montage. C’était pourtant votre meilleure prise.']],
  aso_persos_films:[['Personnages de films ! On vous donne le héros, vous rendez le film. C’est comme la consigne des bouteilles.','{def}, « celui qu’on a vu dans l’avion » n’est pas un titre de film.','{att}, vous avez le premier rôle. Tâchez de tenir jusqu’au générique.'],['{lose}, votre personnage disparaît au bout de dix minutes. Il en faut toujours un.']],
  ind_scifi:[['Science-fiction ! Des vaisseaux, des robots, et des couloirs mal éclairés où tout le monde s’obstine à aller seul.','{def}, vous venez en paix ? {att}, visiblement, non.','{att}, vous n’avez pas de machine à remonter le temps. La première réponse sera la bonne.'],['{lose}, retour à la vitesse de la lumière sur le canapé. Attention à l’atterrissage.']],
  ind_tv80:[['La télé des années 80 ! Six chaînes au mieux, et la télécommande, c’était le plus jeune de la famille.','{def}, vous y étiez ? Vous n’êtes pas obligé de répondre, vos épaulettes parlent pour vous.','{att}, si vous n’étiez pas né, demandez à vos parents. Trop tard, le chrono n’attend pas.'],['{lose}, fin des programmes. Il ne reste que la mire et un petit sifflement.']],
  aso_slogans:[['Les slogans ! Des phrases que vous n’avez jamais voulu apprendre, et que vous n’oublierez jamais.','{def}, vous avez oublié le code de votre immeuble, mais ça, vous allez le savoir.','{att}, la page de publicité, c’est maintenant. Interdiction d’aller aux toilettes.'],['{lose}, satisfait ou remboursé ? Ni l’un ni l’autre.']],
  aso_acolytes:[['Les fidèles acolytes ! Ceux qui font tout le travail pendant que l’autre a son nom sur l’affiche.','{def}, qui est votre fidèle acolyte ce soir ? Regardez bien qui évite votre regard.','{att}, vous êtes seul sur ce coup-là. Même les héros viennent à deux, d’habitude.'],['{lose}, votre acolyte vient de changer de camp. Il a pris les chips.']],
  ind_restos:[['Fast-foods et restaurants ! On sait que vous connaissez. On a vu l’état de la voiture.','{def}, « on y va juste pour les enfants », c’est bien ce que vous dites ?','{att}, commande numéro 47, c’est à vous. Et sans supplément.'],['{lose}, sur place ou à emporter ? À emporter, visiblement.']],
  ind_jeunesse:[['Livres pour enfants ! Les parents les ont lus quatre cents fois, en sautant des pages le soir.','{def}, l’histoire du soir, c’est bien vous qui vous endormiez avant la fin ?','{att}, les enfants connaissent toutes les réponses. Ne les regardez pas, ils vous jugent.'],['{lose}, allez, au lit. Et on éteint la lumière cette fois.']],
  loisirs:[['Loisirs et passe-temps ! Tout ce que vous aviez promis de commencer en janvier.','{def}, le matériel complet est dans votre garage, encore dans l’emballage. On le sait.','{att}, prenez votre temps… Non, pardon, c’est le principe du loisir, pas celui du duel.'],['{lose}, vous voilà avec beaucoup de temps libre. Il va falloir choisir un passe-temps.']],
  pho_animaux:[['Des animaux en photo. Restez calmes, ils sont plus nerveux que vous.','{def}, toute cette vie passée à regarder des vidéos de chats : enfin un entraînement reconnu.','{att}, si l’animal vous ressemble, ne dites rien. Le public s’en chargera.'],['{lose}, la loi de la jungle est dure. Mais la caméra vous a trouvé très photogénique.']],
  pho_fruits:[['Fruits et légumes ! Ces choses colorées qu’on déplace au bord de l’assiette.','{def}, vous les reconnaîtrez ? Ils ne sont pas sous forme de frites, je préfère prévenir.','{att}, cinq par jour, c’est le minimum. En quarante secondes, on en attend un peu plus.'],['{lose}, les carottes sont cuites. Et vous ne les finirez même pas.']],
  pho_transports:[['Les transports ! Contrairement aux vrais, ici, le retard n’est pas excusé.','{def}, en voiture ! Et merci de ne pas demander « quand est-ce qu’on arrive ? ».','{att}, attachez votre ceinture : {def} connaît la route. Enfin, on l’espère.'],['{lose}, terminus, tout le monde descend. Surtout vous.']],
  pho_drapeaux:[['Les drapeaux ! Trois bandes de couleur, et des amitiés qui se brisent.','{def}, le bleu, blanc, rouge, tout le monde l’a. C’est après que ça se complique.','{att}, « celui avec les étoiles » n’est pas une réponse. Il y en a beaucoup, avec des étoiles.'],['{lose}, il vous reste un drapeau : le blanc.']],
  pho_sports:[['Sports et loisirs ! Regarder les autres courir depuis un canapé compte comme une expérience.','{def}, vous pratiquez ? Non, les courses au supermarché ne sont pas une épreuve olympique.','{att}, jouez collectif. Ah non, vous êtes tout seul. Bon courage.'],['{lose}, la troisième mi-temps commence pour vous. C’est la meilleure, paraît-il.']],
  pho_musique:[['Instruments de musique. La flûte du collège a fait beaucoup de blessés, on s’en souvient tous.','{def}, vous jouez d’un instrument ? Le klaxon n’en est pas un.','{att}, attention à ne pas vous faire mener à la baguette.'],['{lose}, c’était un joli petit air de défaite. On ne vous fera pas le rappel.']],
  pho_outils:[['Outils et bricolage ! Chez certains, cette catégorie commence par « ça va prendre cinq minutes ».','{def}, l’étagère du salon penche toujours, mais on vous fait confiance.','{att}, « passe-moi le truc, là » ne sera pas validé, même avec le geste.'],['{lose}, il restait trois vis à la fin. On comprend mieux pourquoi tout s’est écroulé.']],
  pho_nature:[['La nature ! Vous savez, ce truc vert qu’on voit derrière la vitre du train.','{def}, un champignon, un cactus, un volcan : regardez, mais ne touchez à rien.','{att}, sortez vos chaussures de marche, le chemin est raide.'],['{lose}, la nature reprend ses droits. Et votre case, au passage.']],
  pho_chiens:[['Les races de chiens ! Les propriétaires de chats sont priés de rester polis.','{def}, « un gentil toutou » n’est pas une race. Même si c’est vrai.','{att}, on ne caresse pas l’écran, et on ne lui jette pas la balle.'],['{lose}, au panier ! Mais vous aurez quand même une friandise.']],
  pho_meteo:[['La météo en photo ! Les mêmes phénomènes que d’habitude, mais cette fois quelqu’un doit les nommer.','{def}, « il fait moche » ne sera pas accepté comme phénomène.','{att}, regardez bien le ciel. Celui de l’écran, pas celui de la fenêtre.'],['{lose}, avis de grand froid sur votre case. Couvrez-vous en sortant.']],
  pho_epices:[['Épices et condiments ! Le fond du placard a enfin son heure de gloire.','{def}, ce petit pot sans étiquette dans votre cuisine, vous savez ce que c’est ? Nous non plus.','{att}, attention, ça va piquer. Gardez un verre d’eau à portée de main.'],['{lose}, la moutarde vous est montée au nez, et la victoire vous est passée dessous.']],
  pho_medical:[['Matériel médical ! Tout le monde ici a déjà posé un diagnostic sur Internet. Voyons si ça suffit.','{def}, détendez-vous et respirez. Ça ne fera pas mal, enfin pas longtemps.','{att}, si vous vous sentez mal, il y a tout ce qu’il faut à l’écran.'],['{lose}, l’opération a échoué, mais le patient va bien. Repos, et un dessert matin et soir.']],
  pho_tiroir:[['Le tiroir à bazar ! Celui qui ne ferme plus, et où se cache tout ce que vous avez racheté en double.','{def}, ne faites pas l’innocent : ce tiroir, vous l’avez aussi.','{att}, interdit de dire « ça peut toujours servir ». Il faut dire ce que c’est.'],['{lose}, on vous range au fond, entre les piles usées et la clé de personne.']],
  pho_vetements:[['Vêtements et accessoires ! On ne fera aucun commentaire sur les tenues de ce soir. C’est difficile, mais on ne le fera pas.','{def}, ce pull, c’est un choix ou un cadeau ? Concentrons-nous sur les photos.','{att}, attention à ne pas prendre une veste. Elle est peut-être déjà à votre taille.'],['{lose}, rhabillez-vous, c’est fini.']],
  pho_fromages:[['Les fromages, en photo ! Pour l’odeur, faites un effort d’imagination. Ou pas.','{def}, « celui qui pue » n’est pas une réponse. Ils sont plusieurs dans ce cas.','{att}, de Gaulle se plaignait du nombre de fromages. Vous allez vite le comprendre.'],['{lose}, il ne vous reste que la croûte. Pour le plateau, on a donné votre part.']],
  pho_plats:[['Plats et gourmandises ! Il est interdit de lécher l’écran, l’arbitre y veillera.','{def}, on ne vous demande pas si vous en voulez. On vous demande ce que c’est.','{att}, si votre ventre répond avant vous, l’arbitre acceptera peut-être.'],['{lose}, l’addition est salée. Mais on vous offre le café.']],
  pho_monuments:[['Lieux et monuments ! Vous avez forcément une photo où vous faites semblant de tenir l’un d’eux.','{def}, vous les avez visités, ou vous avez surtout visité la boutique ?','{att}, même les ruines tiennent debout depuis deux mille ans. On vous demande quarante secondes.'],['{lose}, un monument s’effondre. On fera payer la visite.']],
  pho_espace:[['Espace et sciences ! Ceux qui sont toujours dans la lune sont avantagés, pour une fois.','{def}, dans l’espace, personne ne vous entendra dire « Passé ». Ici, si.','{att}, ce n’est pas sorcier. Enfin si, c’est même de la science.'],['{lose}, retour sur Terre. L’atterrissage est un peu rude.']],
  pho_insectes:[['Des insectes en très gros plan. Les chaussons sont interdits sur le plateau.','{def}, si quelqu’un crie, monte sur une chaise ou jette un coussin, le chrono continue.','{att}, ils sont plus petits que vous. Mais ils sont bien plus nombreux.'],['{lose}, écrasé. Le mot est dur, mais il est dans le thème.']],
  pho_histoire:[['Portraits historiques. Aucun ne sourit : à l’époque, la photo durait longtemps, et la peinture encore plus.','{def}, regardez bien ces visages. Non, ce n’est pas l’album de famille.','{att}, « le monsieur avec la moustache » décrit la moitié de l’histoire de France. Précisez.'],['{lose}, on accrochera votre portrait dans la galerie. Près des toilettes.']],
  pho_techno:[['Objets technologiques ! Ceux qui appellent leurs enfants pour allumer la télé vont souffrir.','{def}, avez-vous essayé de vous éteindre et de vous rallumer ?','{att}, « le bidule de la cuisine » : on voit très bien, mais ça ne compte pas.'],['{lose}, erreur système. Un technicien passera entre 8 heures et 18 heures.']],
  pho_panneaux:[['Le code de la route ! Le moment où tous les conducteurs de la pièce regrettent d’avoir critiqué les autres.','{def}, vous avez votre permis depuis longtemps ? Les panneaux aussi. Vous êtes-vous revus depuis ?','{att}, une erreur ici, et ce sont les enfants qui conduiront au retour.'],['{lose}, sens interdit, voie sans issue, et retrait de tous les points. Circulez !']],
  // Édition Pro : humour sur les situations de bureau, jamais sur un collègue.
  pro_quidit:[['Qui a dit ça ? Au bureau, d’habitude, la réponse est : « Ce n’est pas moi, c’était comme ça quand je suis arrivé. »','{def}, vous avez entendu toutes ces phrases cette semaine. Peut-être même ce matin.','{att}, si vous vous reconnaissez dans une réplique, gardez un visage neutre.'],['{lose}, qui a dit « facile, cette catégorie » ? On a les noms.']],
  pro_bingo:[['Le bingo du consultant ! Celui qui complète une ligne gagne un atelier de trois heures.','{def}, ces mots, vous les dites tous les jours. Ce soir, il faut juste savoir les écrire.','{att}, soyez disruptif, mais dans le cadre.'],['{lose}, on va capitaliser sur cet échec. Quelqu’un prépare une slide ?']],
  pro_mail:[['Le mail passif-agressif : un art martial où l’on salue toujours avant de frapper.','{def}, restez courtois. C’est justement ce qui fait mal.','{att}, relisez-vous avant d’envoyer. Et vérifiez bien qui est en copie.'],['{lose}, bien à vous. Tout est dit.']],
  pro_visio:[['Les classiques de la visio ! On attend encore deux personnes, et on commence. Non, je plaisante, on commence.','{def}, je vous vois, mais je ne vous entends pas. Ah si, c’est juste le trac.','{att}, « j’ai été déconnecté » ne sera pas accepté comme excuse.'],['{lose} a quitté la réunion.']],
  pro_rebus:[['Rébus de bureau : des petits dessins que même une présentation de quarante pages n’aurait pas osés.','{def}, ce n’est pas une nouvelle identité visuelle, c’est vraiment la question.','{att}, si vous ne comprenez pas les dessins, dites que c’est « très intéressant ». Ça marche d’habitude.'],['{lose}, on refera un point avec des dessins plus simples.']],
  pro_corporate:[['Traduisez le corporate ! La seule langue où « intéressant » veut dire « non ».','{def}, c’est quasiment votre langue maternelle. Vos proches s’en inquiètent.','{att}, soyez franc. Ça va vous changer.'],['{lose}, disons que le résultat est « contrasté ». Vous saurez traduire.']],
  pro_expressions:[['Expressions de bureau à compléter. Vous les avez subies, vous pouvez bien les finir.','{def}, on ne vous demande pas d’y croire. Juste de les terminer.','{att}, mettez-vous en ordre de marche, on déroule.'],['{lose}, ce n’est pas un échec, c’est un apprentissage. On dit ça aussi.']],
  pro_anglicismes:[['Les anglicismes au bureau ! Il faut le dire en français. Oui, il existe un mot. On a vérifié.','{def}, je vous rappelle le brief… pardon, la consigne.','{att}, un mot d’anglais, et l’Académie française débarque avec les épées.'],['{lose}, so sorry. Pardon : vraiment navré.']],
  pro_agile:[['Vocabulaire agile ! Il y a plus de mots pour en parler que de projets livrés à l’heure.','{def}, vous estimez votre défense à combien de points ?','{att}, livrez vite, trompez-vous souvent. Enfin, non, pas ce soir.'],['{lose}, rendez-vous à la rétrospective. Prévoyez des post-it. Beaucoup de post-it.']],
  pro_pratiques:[['Rôles, rituels et pratiques. Ça sonne comme une secte, mais avec des post-it.','{def}, ces rituels, vous y assistez tous les jours. Caméra coupée, certes.','{att}, debout, quinze minutes maximum, et sans débattre. Voilà, vous êtes prêt.'],['{lose}, ce sujet est remis au prochain sprint. Comme les huit précédents.']],
  pro_raccourcis:[['Raccourcis clavier ! On va enfin démasquer ceux qui font clic droit, copier, clic droit, coller.','{def}, vos doigts connaissent la réponse. Demandez-leur poliment.','{att}, ici, il n’y a pas de retour en arrière possible. Je sais, c’est cruel.'],['{lose}, il n’y a pas de raccourci pour effacer ce qui vient de se passer.']],
  pro_sigles:[['Les sigles du métier ! Vous hochez la tête depuis des années en réunion, il est temps de payer.','{def}, le sigle, tout le monde l’a. C’est la suite qui est gênante.','{att}, vous pouvez toujours demander : « On parle bien du même ? » Ça fait gagner deux secondes.'],['{lose}, on vous enverra le glossaire. Quarante pages, en pièce jointe.']],
  pro_vrac:[['Le jargon en vrac. Les lettres sont rangées comme le dossier partagé.','{def}, remettez tout en ordre. Pour une fois que quelqu’un s’en occupe.','{att}, en désordre ou pas, ce jargon reste incompréhensible. Ne vous inquiétez pas.'],['{lose}, c’est rangé dans « Nouveau dossier (2) ». Avec le reste.']],
  pro_extensions:[['Les extensions de fichiers ! La catégorie la plus palpitante de l’histoire de la télévision.','{def}, « ça s’ouvre pas » n’est pas un type de fichier.','{att}, attention à ce que vous ouvrez, on ne sait pas d’où ça vient.'],['{lose}, défaite_finale_V3_vraiment_finale. C’est enregistré.']],
  pro_design:[['Design et UX ! Merci de ne pas demander si on peut « agrandir le logo ».','{def}, on veut une défense simple, moderne et épurée. Mais qui en jette.','{att}, c’est bien, mais est-ce que vous l’avez en un peu plus bleu ?'],['{lose}, l’expérience utilisateur a été désagréable. On fera un test avec cinq personnes.']],
  pro_termes:[['Le bon terme de design ! « Le petit truc, là, en haut » : c’est fini, tout ça.','{def}, soyez précis au pixel près. Quelqu’un ici le remarquera, je vous l’assure.','{att}, vous allez devoir choisir vos mots avec plus de soin que vos polices.'],['{lose}, retour client : « On préférait la première version. »']],
  pro_objets:[['Les objets du bureau ! Ceux que vous n’avez jamais rapportés chez vous. N’est-ce pas ?','{def}, regardez bien : l’un d’eux a disparu de l’étage la semaine dernière. Une idée ?','{att}, tout le monde se sert de ces objets. Personne ne les remet à leur place.'],['{lose}, vous pouvez rendre votre badge à l’accueil. Et l’agrafeuse, aussi.']],
  pro_musee:[['Musée de l’informatique ! Certaines pièces sont encore en service dans vos entreprises.','{def}, si vous avez connu ces objets neufs, souriez. Ça ne se voit presque pas.','{att}, ces machines avaient moins de mémoire que vous. Prouvez-le.'],['{lose}, veuillez patienter pendant la mise à jour. Temps restant : onze ans.']]
},
"anim.pro":{
  prep:[[
    'Bonsoir et bienvenue dans l’édition Pro de Sur le carreau ! Ce soir, pas de petits des animaux : du jargon, des mails et des réunions. Une journée normale, mais avec un chrono.',
    'Bienvenue à cette réunion que personne n’a demandée : Sur le carreau, édition Pro ! Ordre du jour : s’éliminer entre collègues, dans la bonne humeur.'
  ],[
    'Rappel des règles, pour ceux qui n’ont pas lu le mail : on attaque un voisin, dans SA catégorie, quarante secondes chacun.',
    'Ce qui se passe sur le carreau reste sur le carreau : rien de ce soir ne sera retenu à l’entretien annuel.'
  ]],
  attente:[[
    'Le plateau est allumé, l’open space est prêt. Petit tour de table : prénom et catégorie, on n’est pas en séminaire !'
  ],[
    'Pas de blocage ? Alors on y va : lancez le tirage !'
  ]],
  choix:[[
    '{ch}, prenez le lead : qui challengez-vous parmi {foes} ?'
  ],[
    'On n’attaque pas un collègue, on saisit une opportunité.'
  ]],
  choixSol:[[],[
    'Continuer ou retourner sur le sol ? Vous pouvez aussi proposer de « reprogrammer ». Non ? Dommage.'
  ]],
  or:[[],[
    'Trois duels d’affilée : ça s’appelle dépasser ses objectifs. La case d’or, c’est votre prime.'
  ]],
  dernier:[[],[
    'Plus que deux : arbitrage final. Pas de comité, pas d’escalade, juste quarante secondes.'
  ]],
  defi:[[],[
    'C’est un sujet. On le traite maintenant, en quarante secondes, sans point de suivi.'
  ]],
  avant:[[],[
    'Petit point rapide de quarante secondes chacun. Pas de slides, pas de questions diverses.'
  ]],
  fin:[[
    '{win} a livré ! Dans les temps, et sans dépasser le budget.'
  ],[
    '{lose}, merci pour votre contribution. On garde ça en tête.'
  ]],
  tirage:[[],[
    'Le hasard tranche. Comme en comité, mais en plus rapide.'
  ]],
  sacre:[[
    'Livré en production, et sans régression ! {win}, vous êtes le grand vainqueur de Sur le carreau, édition Pro !'
  ],[
    'Merci à tous pour cette réunion très productive. Le compte rendu suivra. Ou pas.'
  ]]
},
"anim.script":[
  ['Mode d’emploi',[
    ['p','Des répliques à piocher, pas à lire mot pour mot. L’encadré « À dire » de la régie en propose deux à chaque étape, avec les vrais prénoms ; ici, tout le script.']]],
  ['1. L’ouverture',[
    ['p','Version funky, pendant ou juste après l’intro :'],
    ['q','Mesdames et messieurs, les petits, les grands, les mauvais perdants et les très mauvais perdants… bonsoir et bienvenue sur le plateau le plus impitoyable du salon : Sur le carreau !'],
    ['q','Ce soir, [nombre] candidats vont se partager ce sol. Chacun commence avec une seule case, et chaque case cache une catégorie. Votre case, c’est votre maison, votre royaume, votre spécialité. Mais attention : à la fin de la soirée, il n’en restera qu’un. Un seul pour régner sur tout le carreau !'],
    ['q','Les autres ? Ils finiront… sur le carreau. (Pause. On laisse rire, ou pas.)'],
    ['q','Pour veiller au grain, notre arbitre, [prénom de l’arbitre], incorruptible, impartial, et uniquement sensible aux chocolats. Son téléphone, c’est la loi. Si l’arbitre dit « Bonne réponse », c’est une bonne réponse. Si l’arbitre dit « Passé »… on ne discute pas.'],
    ['q','Alors, êtes-vous prêts ? Je n’ai pas entendu. ÊTES-VOUS PRÊTS ? Alors… que le carreau commence !'],
    ['p','Version sérieuse, plus courte :'],
    ['q','Bonsoir à tous. [Nombre] candidats, [nombre] cases, [nombre] catégories. Une seule règle : répondre plus vite que son adversaire. Un seul objectif : conquérir tout le carreau. Le dernier debout l’emporte. Candidats, à vos places.']]],
  ['2. Les règles, dites par l’animateur',[
    ['p','Pendant la préparation de la partie, ou juste avant la première partie.'],
    ['q','Le principe est simple. Chacun a sa case et sa catégorie.'],
    ['q','Quand c’est votre tour, vous attaquez un voisin, une case qui touche la vôtre, sur le côté, pas en diagonale. Et attention, le piège : on joue dans la catégorie de celui qu’on attaque. Vous voulez prendre la case de votre petite sœur ? Il faudra jouer sur son terrain.'],
    ['q','Le duel : chacun a 40 secondes. Une image ou un mot apparaît, le premier répond à voix haute. Bonne réponse ? La main passe à l’autre, et c’est son chrono qui tourne. Vous séchez ? Dites « Passé » : on vous montre la réponse, mais ça vous coûte 3 secondes. Celui dont le chrono tombe à zéro a perdu.'],
    ['q','Le gagnant prend toutes les cases du perdant. Et ensuite, il choisit : il attaque encore, ou il retourne sur le sol et le hasard désigne le prochain joueur.'],
    ['q','Enfin, la case d’or : gagnez trois duels d’affilée et vous gagnez 5 secondes de bonus, à utiliser quand vous voulez dans un duel suivant. Mais si vous retournez sur le sol, votre série repart à zéro. À vous de voir si vous êtes plutôt fourmi ou cigale.']]],
  ['3. Présenter les candidats',[
    ['q','Sur la case en haut à gauche, voici [prénom], dont la catégorie est [catégorie]. [Prénom], une question simple : sur une échelle de 1 à 10, à quel point êtes-vous mauvais perdant ?'],
    ['p','Questions brise-glace à piocher :'],
    ['ul',['Votre stratégie ce soir : attaquer tout le monde ou vous faire oublier dans votre coin ?','Qui, dans cette pièce, avez-vous envie d’éliminer en premier ? Vous avez le droit de mentir.','Votre catégorie, c’est [catégorie] : bonne nouvelle ou catastrophe ?','Si vous gagnez ce soir, à qui dédiez-vous la victoire ?','Votre cri de victoire, on peut l’entendre maintenant, pour l’ambiance ?','Quel est votre super-pouvoir caché : mémoire d’éléphant, rapidité de guépard, ou mauvaise foi olympique ?','(Pour un enfant) Tu as déjà battu tes parents à un jeu ? Ce soir, ça va recommencer ?','(Pour un adulte) Vous sentez la pression face à [enfant], qui a révisé toute la semaine ?','Citez une seule chose que vous savez sur [catégorie]. Une seule. Prenez votre temps…','Préparez votre excuse dès maintenant : la fatigue, le bruit, ou « de mon temps, on ne l’apprenait pas » ?']],
    ['p','Si l’arbitre a attribué des catégories (« Joueurs et spécialités ») :'],
    ['q','Et ce soir, nous avons des spécialistes : [prénom] en [catégorie], [prénom] en [catégorie]. Les attaquer chez eux, c’est du courage… ou de l’inconscience !'],
    ['q','Merci à tous. Vous avez l’air charmants. Dans dix minutes, vous ne vous parlerez plus.'],
    ['p','Le plateau reste allumé et attend : quand tout le monde est présenté, l’arbitre appuie sur « Lancer le tirage » et le hasard désigne le premier attaquant.']]],
  ['4. Avant chaque duel',[
    ['q','[Prénom], c’est à vous. Vos voisins sont [A], [B] et [C]. Regardez-les bien… Lequel a l’air le plus fragile ?'],
    ['ul',['On ne se presse pas, on réfléchit… mais pas trop non plus.','[A] fait des yeux de chiot. Ça marche sur vous ?','Attention, vous attaquez [B] en [catégorie]. Vous savez ce que c’est, au moins, [catégorie] ?','Vengeance personnelle ou choix stratégique ? On veut savoir.']],
    ['p','Une fois le choix fait, au défenseur :'],
    ['q','[B], vous êtes attaqué chez vous, dans votre catégorie. Un mot pour votre adversaire ?'],
    ['p','L’arbitre lit la consigne affichée (« Annoncez : … »), puis :'],
    ['q','Duel ! [A] contre [B], en [catégorie]. Quarante secondes chacun. Et c’est [A] qui commence. Silence dans la salle… Trois… deux… un…'],
    ['p','Selon le type de catégorie :'],
    ['ul',['Photos : « Une photo va apparaître. Vous la reconnaissez, vous la dites. Ouvrez grand les yeux. »','Emojis : « Des petits dessins, à vous de les déchiffrer. Ceux qui envoient des emojis toute la journée sont avantagés. Ou pas. »','Mot à trous : « Il manque des lettres. Votre cerveau, lui, ne doit rien manquer. »','Indices : « Plusieurs indices à l’écran, une seule réponse. Jouez les détectives. »','Lettres mélangées : « Les lettres ont fait la fête toute la nuit, elles sont dans le désordre. Remettez-les en place. »','Titres à l’envers : « Un titre célèbre, mais chaque mot a été remplacé par son contraire. « Départ vers le passé »… Retour vers le futur ! À vous. »','Association : « Un mot va apparaître, et la règle est simple : donnez le petit de l’animal (ou le contraire, la capitale… selon la catégorie). Pas le temps de réfléchir ! »','Silhouette : « Une forme va apparaître à l’écran : c’est un pays, vu du ciel, sans aucun nom. À vous de le reconnaître ! »']]]],
  ['5. Pendant le duel',[
    ['p','Parler peu (les joueurs doivent entendre et réfléchir), mais réagir vite.'],
    ['ul',['Série de bonnes réponses : « Ça va vite, ça va très vite ! », « Ping, pong, ping, pong ! », « Ils sont chauds ce soir ! », « Ils ont révisé, c’est louche. », « On dirait qu’ils se connaissent. Ah oui, c’est vrai. »','Sur un « Passé » : « Ouh, trois secondes qui s’envolent… », « Pas de honte à passer. Enfin, un petit peu quand même. », « La réponse était juste là. Derrière vous. Loin derrière vous. », « Tout le canapé le savait. Le canapé sait toujours tout, après. »','Chrono au rouge : « Attention, ça devient rouge, ça devient chaud ! », « Cinq secondes… vous entendez le tic-tac ? », « Il transpire, elle transpire, même le chrono transpire. »','Le niveau monte : « On monte d’un niveau ! Fini l’échauffement. », « Là, ça commence à piquer. », « Jusqu’ici, c’était cadeau. Le cadeau est terminé. »','Grand silence : « Prenez votre temps. Ah non, justement. », « On entend quelqu’un réfléchir. Ça grince un peu. »','Réponse absurde : « Non. Mais on la garde, elle est magnifique. », « L’arbitre dit non. L’arbitre pleure de rire, mais il dit non. »']]]],
  ['6. Après le duel',[
    ['q','Et c’est [A] qui l’emporte ! [A] prend toutes les cases de [B]. Regardez la vague sur le plateau… Ce territoire est à vous ! Comment vous vous sentez ?'],
    ['ul',['Un duel de patron. Rien à dire.','Il vous restait combien, deux secondes ? On appelle ça une victoire au mental.','Votre territoire grandit… Vos voisins commencent à transpirer.']],
    ['p','Pour le perdant, toujours gentiment :'],
    ['q','[B], c’est terminé pour vous ce soir. Mais vous partez la tête haute. Une dernière déclaration ?'],
    ['ul',['Vous êtes éliminé, mais vous gardez un rôle essentiel : supporter officiel. Choisissez votre camp.','Un tonnerre d’applaudissements pour [B] !','(Pour un enfant) Tu as été super courageux. La prochaine partie, c’est toi qui gagnes, d’accord ?']],
    ['p','Attaquer ou retourner sur le sol :'],
    ['q','[A], la question qui tue : vous continuez sur votre lancée, ou vous retournez sur le sol et vous laissez le hasard choisir ?']]],
  ['7. La case d’or',[
    ['q','Arrêtez tout ! [Prénom] vient de gagner trois duels de suite… et décroche la case d’or ! Cinq secondes de bonus à utiliser quand il le voudra. Regardez son territoire : il brille !'],
    ['ul',['Vous la gardez précieusement ou vous la sortez tout de suite ?','Tout le monde veut votre case d’or. Méfiez-vous de vos voisins.','Quand il l’utilise : « Il sort l’arme secrète ! Quarante-cinq secondes au lieu de quarante ! »','S’il est éliminé avec : « Oh non… la case d’or part avec lui. Quel gâchis. »']]]],
  ['8. Le dernier duel et la victoire',[
    ['q','Nous y sommes. Il ne reste plus que deux candidats sur le carreau : [A] et [C]. Tout ce que vous voyez à l’écran va revenir à l’un d’eux. Est-ce que tout le monde est bien assis ? Bien réveillé ? Alors… dernier duel !'],
    ['q','Mesdames et messieurs, le carreau a un maître… ou une maîtresse ! [Prénom], vous êtes le grand vainqueur de Sur le carreau ! Le plateau entier est à vous ! Un discours ? Des remerciements ? Des excuses à vos victimes ?']]],
  ['9. Petites scènes',[
    ['p','L’enfant contre le parent :'],
    ['q','[Enfant], tu peux attaquer Papa ou [prénom]. Qui tu choisis ? — Papa ! — Ouh, règlement de comptes en famille ! Papa, confiant ? — Très confiant. — Il est très confiant. On note. On en reparle dans quarante secondes. (Si l’enfant gagne) Papa, vous étiez « très confiant ». Vous voulez reformuler ?'],
    ['p','La catégorie que personne ne connaît :'],
    ['q','Vous attaquez [B] en Instruments de musique. Vous jouez d’un instrument ? — De la flûte en CM1. — De la flûte en CM1. Le carreau a vu des débuts de carrière plus impressionnants. On y va ?'],
    ['p','Le duel au finish :'],
    ['q','Trois secondes contre quatre ! Personne ne respire ! (Il passe et perd) Ohhh ! Perdu à une seconde près. Mais c’était beau.'],
    ['p','La contestation :'],
    ['q','Mais j’ai dit la bonne réponse ! — Je me tourne vers l’arbitre. Votre décision ? — La décision est maintenue. — Sur le carreau, l’arbitre a toujours raison, et quand il a tort, il a quand même raison. Duel suivant !']]],
  ['10. Animations entre les duels',[
    ['ul',['Le pronostic du public : avant chaque duel, les éliminés votent à main levée. Le meilleur pronostiqueur gagne le titre de « Voyant du carreau ».','La phrase de défi : chaque joueur dit une phrase d’intimidation à son adversaire, sans être méchant. Le public applaudit la meilleure.','Le commentateur invité : un éliminé commente le duel suivant façon match de foot, à voix basse.','Le roi du « Passé » : compter les « Passé » de chacun ; titre honorifique à la fin.','La question du public : un éliminé pose une question bonus à l’oral (sans effet sur le jeu).','Le portrait-minute : demander à celui qui vient de conquérir un gros territoire comment il va appeler son royaume.']]]],
  ['11. Petites phrases sous le coude',[
    ['ul',['Sur le carreau, on ne pleure pas. Ou alors en silence.','Un territoire, ça se gagne, ça se perd, ça se reprend.','La catégorie de l’autre, c’est toujours plus dur que la sienne.','Le chrono ne ment jamais.','Vous avez la main… et le stress qui va avec.','Le hasard fait bien les choses. Parfois.','On applaudit le courage, on applaudit le talent, et on applaudit aussi quand on ne comprend pas ce qui s’est passé.','Il y a ceux qui savent, ceux qui ne savent pas, et ceux qui disent « je l’avais ».','On ne se moque pas. On constate, avec le sourire.','C’était la bonne réponse. À une autre question, mais c’était la bonne réponse.','Le règlement est clair. Personne ne l’a lu, mais il est clair.']]]],
  ['12. La clôture',[
    ['q','C’est la fin de cette partie de Sur le carreau. Merci à nos candidats, merci à notre arbitre, et merci au public, qui a crié juste ce qu’il fallait. Revanche dans cinq minutes pour ceux qui ont des comptes à régler ! Bonne soirée à tous… et à bientôt sur le carreau !']]]
],
// Aide (js/aide.js) et aide à l’animation (js/animation.js) : textes hors des blocs
"guide.aria":"Guide de l’arbitre, page {i} sur {n}",
"guide.parti":"C’est parti",
"guide.ferme":"Guide fermé.",
"guide.termine":"Guide terminé.",
"anim.spec":"{nom} en « {cat} »",
"anim.afficher":"Afficher",
"anim.script.pro.titre":"13. Édition Pro",
"anim.script.pro.p":"Quand l’écran est en édition Pro, l’encadré « À dire » ajoute ces répliques aux habituelles. Humour sur les situations de bureau, jamais sur un collègue.",
"anim.prenom":"[Prénom]",
// Son (sons.js), intro (intro.js), rendu des éléments (perso.js)
"plein.entrer":"Plein écran",
"plein.sortir":"Quitter le plein écran",
"plein.aide.titre":"Le jeu en plein écran",
"plein.aide.intro":"Sur iPhone, il faut d’abord ajouter le jeu à l’écran d’accueil :",
"plein.aide.1":"Touchez « Partager » (dans le menu ••• sur les iPhone récents).",
"plein.aide.2":"Choisissez « Sur l’écran d’accueil ».",
"plein.aide.3":"Ouvrez le jeu avec sa nouvelle icône, puis tournez le téléphone.",
"plein.aide.ok":"Compris",
"son.couper":"Couper les sons du jeu",
"son.activer":"Activer les sons du jeu",
"son.actives":"Sons du jeu : activés",
"son.coupes":"Sons du jeu : coupés",
"son.bloque":"<span aria-hidden=\"true\">🔇</span> Appuyez sur <b>OK</b> pour le son",
"son.bloque.aria":"Son bloqué par le navigateur : appuyez ici pour activer le son du jeu",
"intro.son.on":"🔊 Son",
"intro.son.off":"🔇 Son",
"intro.son.couper":"Couper le son",
"intro.son.activer":"Activer le son",
"intro.passer":"Passer l’intro",
"trous.trou":" trou ",
"indices.aria":"Indices : {liste}",
},
/* Anglais britannique (story 13.4, epic E13) : interface de l'écran et de la régie, aide, consignes des types.
   Mêmes clés que fr. Orthographe britannique (colour, favourite) ; vocabulaire du jeu : board (plateau), tile (case),
   golden tile (case d'or), referee (arbitre), control (régie), draw (tirage), « Back to the tiles » (retourner sur le
   sol), Pass (Passé). Nom anglais « On the Tiles » (story 13.9 : logo-en.webp, titre de la page, répliques), avec le sous-titre. Répliques et script
   de l'animateur (anim, anim.type, anim.script, anim.spec) adaptés pour un animateur britannique en story 13.8, pas
   traduits mot à mot. Restent en français, faute d'édition Pro en anglais : anim.pro, anim.prenom, anim.script.pro.*. */
en:{
// Régie and players fix (18/12/2026).
"reglages.aria":"Settings: {r}. Change",
"prep.joueurs":"Players and categories",
"prep.recap":"{nb} · {ns} · {nh}",
"nb.hasard":"{n} random",
"spec.cat.aria.hasard":"{nom}'s category: {cat}, random. Choose a speciality",
"spec.cat.aria.spec":"{nom}'s category: {cat}, speciality. Change the speciality",
"spec.relancer.aria":"New draw for {nom}",
"spec.retirer.aria":"Put {nom} back on random",
"spec.appui":"Press and hold a drawn category to make it the player's speciality.",
"spec.choix.titre":"{nom}'s speciality",
"spec.choix.recherche":"Search for a category",
"spec.choix.garder":"🔒 Keep {cat}",
"spec.choix.fermer":"Close",
"spec.choix.aucune":"No category found.",
"spec.verrou.note":"{cat} is now {nom}'s speciality.",
"spec.relance.note":"{nom}: new category, {cat}.",
"spec.theme.note":"{a} and {b} have two similar categories ({ca}, {cb}): your call.",
"spec.horscat.note":"{cat} isn't available here: {nom} plays at random.",
"domaine.autre":"Other",
"regie.rejouer":"Play again with the same players",
"regie.nouveaux":"New players",
"regie.rejouer.note":"Same players and specialities, new draw for the others.",
"regie.nouveaux.note":"New players: enter the names.",
"type.emoji.nom":"Pictures",
"type.emoji.consigne":"Name what the picture shows.",
"type.trous.nom":"Missing letters",
"type.trous.consigne":"Find the whole word.",
"type.photo.nom":"Photos",
"type.photo.consigne":"Name what the photo shows.",
"type.indices.nom":"Clues",
"type.indices.consigne":"Find the answer that links all the clues.",
"type.melange.nom":"Scrambled letters",
"type.melange.consigne":"Put the letters back in order.",
"type.envers.nom":"Opposite titles",
"type.envers.consigne":"Find the real title, written with opposite words.",
"type.assoc.nom":"Word association",
"type.assoc.consigne":"Give the word that goes with it.",
"type.silhouette.nom":"Silhouette",
"type.silhouette.consigne":"Name the country.",
"nom":"On the Tiles",
"badge.pro":"Pro edition",
"accueil.soustitre":"", // vide depuis le logo « On the Tiles » (story 13.9) : le nom anglais suffit
"accueil.scan":"Scan with your phone to take control",
"accueil.code":"Code",
"accueil.code.aria":"Screen code",
"accueil.wifi":"📶 Phone and screen on the same wifi",
"accueil.prep":"Game being set up on the phone…",
"accueil.options":"More options",
"accueil.retour":"← Back",
"attente.prep":"Game being set up…",
"attente.guillemets":"“{t}”",
"attente.repliques":[
  ['Nice to see you, to see you nice!','Bruce Forsyth'],
  ['Fingers on buzzers.','Bamber Gascoigne'],
  ['I’ve started, so I’ll finish.','Magnus Magnusson'],
  ['Is that your final answer?','Chris Tarrant'],
  ['You are the weakest link. Goodbye!','Anne Robinson'],
  ['One day you’re in, and the next day you’re out.','Heidi Klum']
],
"etapes":"Steps",
"accueil.etape1":"1. Connect",
"accueil.etape2":"2. Set up",
"accueil.etape3":"3. Play",
"lancement":"Start-up",
"lancement.funky":"Funky",
"lancement.serieux":"Serious",
"edition":"Edition",
"edition.famille":"Family",
"edition.pro":"Pro",
"edition.apres":"Change the edition after the game",
"accueil.local":"Set up on this screen",
"accueil.editeur":"Create my categories",
"accueil.regie":"Open the control here",
"edition.pro.long":"Pro (colleagues)",
"prep.mode":"Game mode",
"prep.mode.grille":"Territory grid",
"prep.temps":"Time per player",
"prep.mode.duel":"Two-player duel",
"lancement.ecran":"Start-up on the screen",
"lancement.funky.long":"Funky (intro and sound)",
"prep.joueur1":"Player 1",
"prep.joueur2":"Player 2",
"prep.categorie":"Category",
"taille.m5":"5-player",
"taille.m5.forme":"Pinwheel",
"taille.m6":"6-player",
"taille.m6.forme":"Twin pinwheel",
"taille.m7":"7-player",
"taille.m7.forme":"Rosette",
"taille.m8":"8-player",
"taille.m8.forme":"Grand pinwheel",
"prep.taille":"Grid size",
"prep.categories":"Categories for this game",
"prep.tirage":"🎲 New draw",
"prep.editeur":"✏️ Create my categories (missing letters, photos, clues)",
"prep.credits":"📷 Photo credits",
"prep.telephone":"📱 Set up from the phone",
"duel.demarrer":"Start the duel",
"regie.connecter":"Connect the control",
"retour.grille":"Back to the grid",
"fin.titre":"Final",
"fin.manche":"Round {n}",
"fin.decisive":"Deciding round",
"fin.bascule":"The final is coming…",
"fin.legende":"Best-of-three final: choices are made on the control phone.",
"fin.score.aria":"Score: {a} {x}, {b} {y}",
"fin.remporte.manche":"wins the round!",
"fin.remporte.finale":"wins the final!",
"fin.ordre":"{nom} has the most territory: they pick the category for round 1 and go first.",
"fin.ordre.egal":"Equal territories: {nom}, who won the last duel, picks the category for round 1 and goes first.",
"fin.cat.de":"{nom}’s category",
"fin.pret":"{manche} in “{cat}”: {nom} goes first.",
"fin.lancer":"Start round {n}",
"fin.mystere":"{x} – {y}: deciding round. Choose a category that hasn’t been played yet, then who goes first.",
"fin.rejoue":"Every category has already been played: replay one of the two final categories.",
"fin.categorie":"Category",
"fin.choisir":"Choose a category…",
"fin.commence":"Who goes first?",
"fin.lancer.decisive":"Start the deciding round",
"duel.element":"Item to find",
"partie.nouvelle":"New game",
"duel.reponse":"Your answer",
"duel.valider":"Submit",
"duel.passer":"Pass (−3 s)",
"sacre.conquis":"has conquered all the tiles!",
"plateau.details":"Details",
"partie.quitter":"Leave the game",
"pair.code":"Referee code",
"pair.continuer":"Continue",
"pair.nouveau":"New code",
"pair.badge":"Referee",
"regie.aide":"Help: the referee's guide",
"regie.menu":"Menu: host's script, stop the game, change screen",
"anim.script.titre":"The host's script",
"partie.arreter":"Stop the game",
"regie.changer":"Change screen",
"regie":"Control",
"wifi.reessayer":"Try again",
"son.regie":"🔇 The TV isn't allowed to play sound yet: press <b>OK</b> once on the TV remote.",
"regie.etape1":"Connect",
"regie.etape2":"Set up",
"regie.etape3":"Play",
"guide.passer":"Skip",
"verdict.bonne":"Correct",
"verdict.passe":"Pass (−3 s)",
"guide.precedent":"Back",
"guide.suivant":"Next",
"regie.code":"Code shown on the game screen",
"regie.seconnecter":"Connect to the screen",
"retour":"Back",
"lancement.note":"Serious mode, with no intro, works better on TVs. In funky mode, the TV stays silent until someone presses OK once on its remote.",
"regie.changeradv":"Change opponent",
"duel.contre":"v",
"regie.element":"Item shown on the screen",
"regie.attendue":"Expected answer",
"anim.titre":"To say",
"anim.autre":"↻ Another idea",
"anim.masquer":"Hide",
"anim.tout":"The whole script",
"fermer":"Close",
"langue":"Language",
"langue.apres":"Change the language after the game",
"langue.pro":"The Pro edition is French only",
"langue.note":"{langue}: new draw of {nb}.",
"regie.langue":"Control language",
"regie.langue.ecran":"Same as screen",
"cfg.langue":"The game screen is set to “{langue}”: the phone's setup has been redone for that language. Check it, then try again.",
"cfg.horslangue":"Category not available in {langue}: {cats}.",
"cfg.encours":"A game is already running on the game screen.",
"pair.comment.qr":"Scan the QR code with the phone. Or open the game on the phone, tap “Open the control here” and enter the code.",
"pair.comment":"On the phone, open the game, tap “Open the control here” and enter the code.",
"pair.connectee.ok":"Control connected ✓",
"pair.nonconnectee":"Control not connected",
"pair.connectee":"Control connected",
"pair.badge.aria":"{etat}: open the control connection",
"code.creation":"Creating the code…",
"attente.telephone":"Waiting for the phone…",
"pair.continuer.sans":"Continue without waiting",
"attente.duel.ok":"Control connected. Start here or on the phone.",
"attente.duel.non":"The control (the phone) isn't connected.",
"accueil.reconnectez":"Reconnect the phone",
"accueil.connecte":"Phone connected ✓",
"accueil.reliee":"Control linked · {code}",
"accueil.deconnectee":"The control has disconnected: reconnect the phone.",
"accueil.lancement":"Starting…",
"retour.plateau.dans":" Back to the board in {s} s.",
"info.duel":"{a} v {b} · {cat}",
"code.impossible":"Couldn't create a code: reload the page.",
"cfg.illisible":"Unreadable setup.",
"cfg.edition":"The game screen is on the {ed} edition: the phone's setup has been redone for that edition. Check it, then try again.",
"joueur.n":"Player {n}",
"cfg.taille":"Unknown grid size.",
"cfg.inconnues":"Category unknown on the game screen: {cats}. Reload both devices.",
"cfg.horsedition":"Category not in the {ed} edition: {cats}.",
"cfg.nombre":"A {taille} grid needs {nb} categories ({recues} received).",
"cfg.spec.absente":"The speciality {cat} isn't in this game's categories.",
"cfg.spec.double":"{cat} is given to two players.",
"cfg.inconnue":"Category unknown on the game screen. Reload both devices.",
"cfg.mode":"Unknown game mode.",
"duel.photo.alt":"Photo to name",
"duel.envers":"“{titre}”",
"duel.trouve":"{n} found",
"duel.trouves":"{n} found",
"duel.depart":"Starting in {n}…",
"duel.ajouer":"{nom}'s turn (level {niveau})",
"duel.fin":"End of the duel",
"duel.gagne":"{nom} wins",
"duel.prets":"Ready?",
"duel.remporte":"wins the duel!",
"duel.bilan":"{a}: {na}. {b}: {nb}.",
"duel.prend.case":" {a} takes {b}'s tile.",
"duel.prend.cases":" {a} takes {b}'s {n} tiles.",
"duel.or.gagne":" {nom} wins the golden tile: +{s} s to use at the start of a later duel.",
"duel.cetait":"It was: {rep} (−3 s)",
"duel.passe.band":"Pass · {nom} −3 s",
"spec.raz":"Set everyone back to random",
"spec.raz.note":"All players are on random.",
"liaison.ok":"Link between devices: active",
"liaison.relais":"Link between devices: active, through the backup relay",
"liaison.wait":"Link between devices: ready, waiting for the referee",
"liaison.search":"Link between devices: looking for the screen… check the code, and that the phone is on the same wifi as the screen",
"liaison.down":"Link between devices: interrupted, trying again…",
"liaison.blocked":"Game found, but the direct connection can't get through (blocking network): try the same wifi for both devices",
"liaison.connexion":"Link between devices: connecting…",
"liaison.locale":"Link between devices: unavailable (only tabs in the same browser can see each other)",
"prep.titre":"Set up the game",
"spec.hasard.option":"🎲 Random",
"duel.commence":"{nom} starts",
"nb.element":"{n} item",
"nb.elements":"{n} items",
"nb.categorie":"{n} category",
"nb.categories":"{n} categories",
"nb.specialite":"{n} speciality",
"nb.specialites":"{n} specialities",
"spec.attribuee":"{cat} given to {nom}.",
"spec.hasard":"{nom} is back on random.",
"avert.peu":"only {nb}, some may come back during the duel",
"avert.drapeaux":"flags show as letters on Windows",
"prep.manque":"{nb} missing for a {taille} grid: choose a smaller grid.",
"prep.impossible.manque":"Can't start: {nb} missing.",
"prep.tirage.note":"New draw: {nb}.",
"prep.tirage.note.spec":"New draw: {nb} ({ns} kept).",
"prep.tirage.note.specs":"New draw: {nb} ({ns} kept).",
"prep.commencer":"Start the game",
"prep.lancer.duel":"Start the duel",
"prep.lead.grille":"One player per tile, each with their own category. Duels are played out loud and judged by a referee: the winner takes the loser's tiles and challenges a neighbour, until only one player is left.",
"prep.lead.duel":"A two-player duel, out loud, judged by a referee: name the pictures as fast as you can. Each correct answer passes the turn to your opponent, and whoever's time runs out loses.",
"prep.taille.option":"{taille} ({n} players)",
"prep.taille.option.peu":"{taille} ({n} players): not enough categories",
"prep.erreur.pro":"No categories in the Pro edition: the file packs/pro.js is missing or empty.",
"prep.erreur":"The categories couldn't be loaded: the file categories.js is missing or empty.",
"edition.note":"{ed} edition: new draw of {nb}.",
"plateau.aria":"Game board",
"plateau.case.or":", golden tile",
"plateau.case.adversaire":", possible opponent",
"tirage.commence":"{nom} starts!",
"tirage.main":"{nom} takes over!",
"plateau.allume":"The board is lighting up…",
"plateau.pret":"The board is ready",
"plateau.conquis":"{nom} has conquered all the tiles!",
"tirage.qui":"Draw: who starts?",
"tirage.sol":"Back to the tiles…",
"plateau.choisit":"{nom} chooses an opponent",
"plateau.presentez":"Introduce the players, then start the draw for the first attacker.",
"plateau.toutes":"Every tile is theirs.",
"tirage.legende.ouverture":"Draw for the first attacker among all the players.",
"tirage.legende.frais":"Draw among the players who haven't played yet.",
"tirage.legende.lice":"Draw among the players still in the game.",
"plateau.legende":"{nom}'s territory: purple. Possible opponents: light blue.",
"plateau.legende.or":"{nom}'s territory: yellow (golden tile). Possible opponents: light blue.",
"plateau.legende.jaune":" In yellow: {nom} (golden tile).",
"plateau.sol":"Back to the tiles",
"tirage.lancer":"🎲 Start the draw",
"tirage.attaquant":"Drawing the first attacker…",
"tirage.candidat":"Drawing a player…",
"plateau.defie":"{a} challenges {b} in “{cat}”.",
"plateau.defie.type":"{a} challenges {b} in “{cat}” ({type}).",
"or.utilise":"{nom} uses the golden tile (+{s} s)",
"plateau.choisissez":"Choose the opponent on the referee's phone (or tap a light blue tile), or go back to the tiles to hand over to another player.",
"or.detient":"★ {nom} holds the golden tile (+{s} s, to use before a duel). ",
"or.serie":"Streak: {k} win in a row, {reste} more for the golden tile. Going back to the tiles resets the streak.",
"or.serie.n":"Streak: {k} wins in a row, {reste} more for the golden tile. Going back to the tiles resets the streak.",
"plateau.enlice":"{n} player still in",
"plateau.enlice.n":"{n} players still in",
"et":" and ",
"or.commence":"★ Golden tile: {noms} starts with +{s} s",
"or.commencent":"★ Golden tile: {noms} start with +{s} s",
"plateau.herite":"{nom} takes over the {cat} category.",
"or.gagne":"★ {nom} wins the golden tile: {n} wins in a row, +{s} s to use at the start of a later duel.",
"or.plus3d":"+{s} s",
"plateau.details.masquer":"Hide details",
"clavier.non":"No, try again",
"regie.attente.duel":"Waiting for the duel…",
"regie.niveau":" · level {niveau}",
"regie.termine":"Duel over",
"regie.arepondre":"{nom} to answer",
"regie.aussi":"Also accepted: {rep}",
"regie.pasdemarre":"The duel hasn't started yet",
"regie.aans":"{nom} (level {niveau}) · answer: {rep}",
"consigne.annoncez":"Announce: ",
"consigne.annonce":"{nom}, {consigne}",
"regie.ecran.ok":"Screen {code} ✓",
"regie.ecran.connexion":"Screen {code} · connecting…",
"regie.connexion":"Connecting to screen {code}…",
"regie.local":"The game is being set up on the game screen.",
"regie.local.bouton":"Set up from the phone",
"regie.lancement":"Connected ✓ Starting on the game screen…",
"regie.connecte":"Connected ✓",
"regie.mini.attente":"Board: {n} players",
"regie.mini":"Board: {nom} in purple, possible opponents in light blue",
"regie.choisit":" chooses an opponent",
"regie.defie":" challenges an opponent",
"regie.presentez":"Introduce the players, then start the draw whenever you like.",
"regie.touchez":"Tap the opponent the player calls out:",
"regie.foe.or":" · ★ golden tile",
"regie.defier.aria":"Challenge {nom} in {cat}",
"regie.or.detient":"★ {nom} holds the golden tile (+{s} s).",
"regie.serie":"Streak: {k} win in a row, {reste} more for the golden tile.",
"regie.serie.n":"Streak: {k} wins in a row, {reste} more for the golden tile.",
"regie.defie.cat":"{nom} challenges {adv} in “{cat}”.",
"regie.defie.adv":"{nom} challenges an opponent.",
"cfg.envoi":"Sending to the screen…",
"cfg.pasdereponse":"The game screen isn't answering: check the link and try again.",
"cfg.refusee":"Setup refused by the game screen.",
"wifi.introuvable":"Screen {code} can't be found: check the code shown on the screen. ",
"wifi.joindre":"The phone can't reach the screen. ",
"wifi.meme":"Put it on the same wifi as the screen (turn off 4G/5G), then try again.",
"regie.code.4":"The code has 4 characters.",
"partie.arreter.confirm":"Stop the current game?",
"guide.aria":"The referee's guide, page {i} of {n}",
"guide.parti":"Let's go",
"guide.ferme":"Guide closed.",
"guide.termine":"Guide finished.",
"anim.afficher":"Show",
"anim.spec":"{nom} on “{cat}”",
// Host’s lines (story 13.8): adapted for a British game-show host, not translated word for word. Same steps, groups and
// {fields} as the French blocks. Spoken to the players, so read in the content language (LANGC), whatever the control’s.
"anim":{
  prep:[[
    'Ladies and gentlemen, boys and girls, bad losers and very bad losers… good evening and welcome to the most ruthless show in the living room: On the Tiles!',
    'Everyone starts with a single tile, and every tile hides a category. By the end, only one of you will rule the whole board. The rest? Swept off the tiles.',
    'Keeping order tonight, our referee: incorruptible, impartial, and open only to bribes in chocolate. If the referee says “Pass”… there’s no arguing.',
    'Good evening, everyone. One rule: answer faster than your opponent. One goal: conquer the whole board. Contestants, take your places.',
    'Welcome to On the Tiles, the show that asks the great question of our time: who in this room actually knows things, and who just says them loudly?',
    'Good evening! We searched the nation for its sharpest minds. They were busy. So please welcome… this lot.',
    'Good evening and welcome to On the Tiles. We promised the audience brains, glamour and drama. We can still manage the drama.',
    'Phones away, excuses ready, and somebody put the kettle on. Welcome to On the Tiles!',
    'A gentle reminder: shouting the answer from the sofa has never won anybody anything. It has, however, ended several marriages. Good evening!',
    'Tonight, friendships will be tested, families divided, and someone will say “I was just about to say that”. We all know who.'
  ],[
    'The rules: you attack a neighbour, but you play in THEIR category. Forty seconds each; a “Pass” costs three seconds; whoever hits zero is out.',
    'Win three duels in a row and you get the golden tile: five bonus seconds. But going back to the tiles resets your streak. Are you a saver or a spender?',
    'A question for each contestant: on a scale of one to ten, how bad a loser are you?',
    'Your strategy tonight: attack everyone, or keep your head down in your corner?',
    'Who in this room would you most like to knock out first? You’re allowed to lie.',
    'Can we hear your victory cry now, just to get us in the mood?',
    'What’s your hidden superpower: a memory like an elephant, the speed of a cheetah, or world-class cheek?',
    'Do prepare your excuse now, it saves time later. “I was tired” is taken. “It’s only a game” is banned until you’ve lost.',
    'Hands up if you think you’ll win tonight. Lovely. Now look around. Isn’t confidence a marvellous thing?',
    'Has anyone revised? No? Splendid. It’s so refreshing to see people come as they are.',
    'No whispering to your other half. And no mouthing the answer either. We can see you. We can all see you.'
  ]],
  choix:[[
    '{ch}, over to you. Your neighbours: {foes}. Take a good look… Which one looks the most nervous?',
    '{ch} has control! Who’s next for the chop: {foes}?',
    '{ch}, who are you going to attack? And remember: you play in the category of the person you attack.',
    '{ch}, on the menu tonight: {foes}. Do help yourself, but please, no playing with your food.',
    '{ch}, time to ruin somebody’s evening. Your options: {foes}. Politely, of course. We’re not animals.',
    'Right then, {ch}. {foes}: which of these lovely people would you like to stop being invited round by?',
    '{ch}, choose wisely. Whatever you do, it will be brought up every Christmas until the end of time.',
    '{ch}, you may now invade a neighbour. Historically, we’re rather good at it, and people do still mention it.'
  ],[
    'No rush, have a think… but not too long.',
    'Personal grudge or clever tactics? We want to know.',
    '{foe1} is doing puppy-dog eyes. Is it working on you, {ch}?',
    'Somebody else’s category always looks harder than your own.',
    '{foe1} is sitting on “{cat1}”. Guarding it fiercely, or just having a sit-down? Only one way to find out.',
    'Not that I’d ever interfere, {ch}, but {foe1} went terribly pale when I mentioned “{cat1}”.',
    '“{cat1}”, currently looked after by {foe1}. And I use the words “looked after” quite loosely.',
    '{foe1} is trying very hard not to make eye contact. How wonderfully British.',
    'Take your time, {ch}. We’ve only got the sofa until Tuesday.',
    'I’d help you, {ch}, but I’m contractually obliged to just stand here and enjoy it.'
  ]],
  choixSol:[[
    '{ch}, the big question: do you keep going while you’re on a roll, or go back to the tiles and let fate decide?',
    '{ch}, will you press on, or go back to the tiles for a nice lie-down? No judgement. Well, some judgement.',
    '{ch}, stick or twist? One is sensible, the other makes better television.',
    'One more duel, {ch}? It’s like biscuits: nobody has ever stopped at the right moment.'
  ],[
    'If they keep going: “Somebody’s hungry! Who’s next on the list?”',
    'If they go back to the tiles: “Very wise. Fate will now choose our next player…”',
    'If they keep going: “Brave. That’s what we say in this country when we mean something else.”',
    'If they go back to the tiles: “Quitting while you’re ahead. Your grandmother would be proud. The audience, less so.”'
  ]],
  or:[[
    'Stop everything! {ch} has just won three duels in a row… and lands the golden tile! Five bonus seconds. Look at that territory: it’s glowing!',
    'Three in a row! The golden tile goes to {ch}, with five bonus seconds. Once is luck, twice is skill, three times is frankly showing off.',
    'The golden tile for {ch}! Five extra seconds. We’ll never hear the end of this, so I suggest we all get comfortable.'
  ],[
    '{ch}, are you saving it for later, or using it straight away?',
    'Everyone wants your golden tile, {ch}. Keep an eye on your neighbours.',
    '{ch}, five bonus seconds. Just enough time to panic a little more thoroughly.',
    '{ch}, do try to stay humble. I realise there’s no evidence you’ve done it before.'
  ]],
  dernier:[[
    'This is it. Only two contestants left on the board: {ch} and {foe1}. Everything you see on that screen goes to one of them. The final duel!',
    'The final duel! {ch} against {foe1}, for the whole board. Is everybody still awake?',
    'The final duel: {ch} against {foe1}. One will win. The other will explain, at some length, why they should have.'
  ],[
    'The audience holds its breath!',
    'Territory: you win it, you lose it, you win it back. But not this time. No second chances.',
    'Shake hands, please. It may be the last time you’re on speaking terms this week.'
  ]],
  defi:[[
    '{foe}, you’re under attack on home turf, in “{cat}”. Any words for your opponent?',
    '{foe}, {ch} is coming for you on your own ground, in “{cat}”. Feeling confident?',
    '{ch} against {foe}, in “{cat}”. {ch}, do you even know what “{cat}” is?',
    'Knock knock, {foe}. It’s {ch}, and it’s not about borrowing some sugar. It’s about “{cat}”.',
    '{ch} takes on {foe} in “{cat}”. A bold choice. And when I say “bold”, I’m being terribly polite.',
    '{foe}, defend “{cat}” as if it were the last biscuit in the tin. {ch} already has a hand in there.',
    '“{cat}”: {foe} is playing at home, {ch} is playing with fire, and I’m having a lovely time.',
    '{ch} has challenged {foe} in “{cat}”. With the greatest respect, one of you is about to look very silly.'
  ],[
    'A word of intimidation each? Nothing nasty!',
    'Those who are out: hands up for your predictions. Who’s going to win?',
    'You’ve got control… and the nerves that come with it.',
    '{ch}, look {foe} in the eye and say something menacing. Lovely. I’ve been more frightened by a cucumber sandwich.',
    '{foe}, how good are you at “{cat}”, out of ten? I see. And if your mother were listening?',
    '{ch}, did you pick “{cat}”, or did you pick {foe}? Think carefully, one of those is going to be awkward.'
  ]],
  defiOr:[[
    '{orq} brings out the secret weapon: the golden tile! Forty-five seconds instead of forty!',
    'Out comes the golden tile, the secret weapon! Five extra seconds for {orq}. And one fewer excuse.',
    '{orq} plays the golden tile, that secret weapon we’ve heard so much about! Forty-five seconds. Losing now would take real commitment.'
  ],[]],
  avant:[[
    'Duel! {a} against {b}, in “{cat}”. Forty seconds each. And {a} goes first. Quiet, please…',
    '{a} against {b}, in “{cat}”. The clock never lies. Ready?',
    '{a} against {b}, in “{cat}”. Deep breaths, everybody. It’s only your entire reputation.',
    '“{cat}”, forty seconds each, and {a} goes first against {b}. Would the sofa kindly keep its answers to itself.',
    '{a}, {b}, take your places for “{cat}”. I want a good clean duel: no tutting, no sighing, no “well, obviously”.',
    'In “{cat}”, on my left, {a}; on my right, {b}; and in the middle, a very British silence. {a} to start!'
  ],null], // the 2nd line depends on the game type (ANIM_TYPE)
  fin:[[
    'And it’s {win} who takes it! That duel is yours! How are you feeling?',
    'A masterclass, {win}. Nothing more to say.',
    'Victory for {win}! That’s what we call winning on nerve.',
    '{win} wins! Do look at that modest little smile. It isn’t modest at all, is it?',
    '{win} takes it! Not bad. And from me, that’s practically a knighthood.',
    'It’s {win}! A triumph in “{cat}”. Utterly useless in everyday life, but tonight you’re a giant.',
    'A win for {win}! You may gloat for ten seconds. Eleven would be vulgar.',
    '{win} does it! Somewhere, an old schoolteacher is absolutely astonished.'
  ],[
    '{lose}, that’s the end of the road for you tonight. But you leave with your head held high. Any last words?',
    'A huge round of applause for {lose}!',
    '{lose}, you’re out, but you still have a vital job: official supporter. Pick your side.',
    '{lose}, it’s the taking part that counts. A phrase invented, I believe, by somebody who’d just lost.',
    '{lose}, you knew that one, of course. It was on the tip of your tongue. We all believe you. Don’t we? …Don’t we?',
    '{lose}, the sofa awaits. It’s warm, it’s soft, and it has never once asked you a question.',
    '{lose}, you were magnificent. Not at the answers. But the facial expressions were superb.',
    '{lose}, there’s no shame in it. There’s a bit of embarrassment, some light teasing, and you’re on tea duty.'
  ]],
  // Board lit, before “Start the draw” (story 7.1): the host introduces the players.
  attente:[[
    '{nb} contestants, {nb} categories, one winner! Before the first duel, let’s meet our players.',
    'The board is lit and the contestants are in place. Introductions, please: your name and your category!',
    'Take a good look at them: in a few minutes, they won’t be speaking to each other. Contestants, introduce yourselves!',
    'Introductions, please: name, category, and who you’ll be blaming when it all goes wrong.',
    '{nb} contestants stand before you. {nb} enormous egos. Only one will leave with theirs intact. Introduce yourselves!',
    'Introduce yourselves in one sentence, and do enjoy it. For some of you, this is as good as tonight gets.'
  ],[
    'Your category: good news or disaster?',
    'On a scale of one to ten, how bad a loser are you?',
    'Your strategy tonight: attack everyone, or keep your head down in your corner?',
    'If you win tonight, who are you dedicating it to?',
    'Once everyone has been introduced, start the draw: fate picks the first attacker.',
    'Tell us one fact about your category. Just the one. No hurry… No, really. One would do.',
    'When did you last win anything? The village raffle counts. Coming second in the village raffle does not.',
    'Which neighbour frightens you most? And which one doesn’t frighten you in the slightest? Ooh, don’t point.',
    'You look very confident. I do so admire optimism in the face of the evidence.'
  ]],
  // Specialists (story 9.1): {spec} = “Léa on “Animals” and Dad on “Acronyms””.
  specialistes:[[
    'And tonight we have specialists: {spec}. Attacking them on home turf takes courage… or madness!',
    'Careful, there are experts on the board: {spec}. Don’t take them on in their own category without thinking!',
    'Our specialists have been revising, apparently: {spec}. Who’s brave enough to go after them?',
    'We have specialists among us: {spec}. Should they lose at home, we shall be very kind about it. For about four seconds.',
    'Our self-appointed experts this evening: {spec}. No qualifications have been checked.'
  ]],
  tirage:[[
    'Fate will now choose our next player… Here comes the draw…',
    'Fate knows what it’s doing. Sometimes.',
    'Here comes the draw! Would those who don’t want to be picked kindly stop hiding behind the cushions.',
    'And fate will choose… For once, it’s nobody’s fault. We’ll find someone to blame all the same.'
  ],[
    'Who’ll be next to attack? Place your bets!',
    'Look at them. Half are praying to be picked, half are praying not to be, and one has gone to put the kettle on.',
    'Fate has no favourites. Unlike your parents.'
  ]],
  sacre:[[
    'Ladies and gentlemen, the board has a champion! {win}, you are the winner of On the Tiles! A speech? An apology to your victims?',
    '{win}, you are the winner of On the Tiles! The whole floor is yours. So, technically, you’re the one who hoovers it.',
    'The winner of On the Tiles is… {win}! A triumph we’ll be hearing about at breakfast, lunch and dinner. Until roughly next Christmas.'
  ],[
    'Thank you to our contestants, thank you to our referee, and thank you to our audience. Rematch in five minutes for anyone with a score to settle!',
    'To everyone else: you lost with grace and dignity. Not all of you. But I’m far too polite to name names.',
    'Complaints should be made in writing, in triplicate, and popped straight in the recycling. Good night!'
  ]],
  // Final, best of three (story 16.1): {ch} picks the order of the categories, against {foe1}.
  finOrdre:[[
    'It’s the final! {ch} against {foe1}, first to two rounds. Everyone else has been swept off the tiles, and seems suspiciously comfortable about it.',
    'The final! {ch} and {foe1}, the last two standing. First to two rounds, and no excuses accepted after nine o’clock.',
    'There were so many of them, and now there are two: {ch} and {foe1}. First to two rounds wins. Modesty is optional.'
  ],[
    '{ch}, the hard part: choosing the first category. Yours, to show off, or theirs, to be thoroughly unpleasant?',
    'Those who are out, pick your finalist. And do be brave about it: the other one will remember.',
    '{foe1}, a kind word for {ch}? I said a kind one.'
  ]],
  // Round ready: {a} goes first, against {b}, in “{cat}” (the category’s own lines come first).
  finPret:[[
    'The next round is “{cat}”! {a} goes first, while {b} does a very fair impression of someone who’s calm.',
    'Next up in the final: “{cat}”. {a} starts, {b} waits. Knees may tremble, but only discreetly.',
    '“{cat}”, for a round of the final. {a} against {b}. Even the sofa is sitting up straight.'
  ],[
    'Quiet, please. Auntie, that includes you.',
    'At this level it’s no longer a game. Well, it is. But nobody tell them.'
  ]],
  finMystere:[[
    'One round each for {a} and {b}! It all comes down to a category nobody has seen tonight.',
    'All square! We can’t separate {a} and {b}. One deciding round, one surprise category, and nobody is allowed to go to the loo.',
    'One all! {a}, {b}, the decider is coming, and neither of you could have revised for it. So, no change there.'
  ],[
    'The referee will now choose the category. An excellent moment to compliment the referee’s jumper.',
    'One round, one throne, and one person who’ll still be mentioning it at Easter.'
  ]],
  // End of a round of the final: nobody is out, the game may go on.
  finManche:[[
    'The round goes to {win}! Everybody stay calm. I said calm. That includes the grandparents.',
    '{win} takes the round! Somebody is already writing their speech, and that’s how accidents happen.',
    'That round belongs to {win}! Tense, dramatic, and I’ve eaten all the peanuts.'
  ],[
    '{lose}, breathe, have a sip of water, and blame the lighting.',
    '{lose}, the crowd is right behind you. Well, some of the crowd. A cousin.',
    '{lose}, not your round. But do keep that furious little stare, it’s coming along beautifully.'
  ]]
},
"anim.type":{
  photo:['A photo is about to appear. You know it, you say it. Eyes peeled.','A photo is about to appear. “Ooh, it’s one of those things” will not be accepted.','Photos, and nothing but photos. If you’ve left your glasses upstairs, now’s the time to be psychic.'],
  emoji:['Little pictures, and you have to decode them. Anyone who texts in emojis all day has the edge. Or not.','Emojis, to be put into proper English. Teenagers, this is your moment. Parents, chin up: they’re only little drawings.','Five thousand years ago, people wrote in little pictures. And look how far we’ve come. Decode away!'],
  trous:['Some letters have gone missing. Make sure your brain doesn’t.','Letters are missing. No, the television isn’t broken. Give us the full word.','The word has gaps in it. So does your memory. Let’s see which is worse.'],
  indices:['Several clues on screen, just one answer. Time to play detective.','Clues on screen, one answer. Do read them all before shouting something daft. Or don’t, it’s funnier.','It’s all up there in black and white. Should you still not get it, we’ll be terribly nice about it to your face.'],
  melange:['The letters have been out all night and they’ve come home in a right muddle. Put them back in order.','The letters are about as tidy as a teenager’s bedroom. Off you go.','All the letters are there, I promise. They’re simply not on speaking terms. Patch things up.'],
  envers:['A famous title, but every word has been swapped for its opposite. “Front from the Past”… Back to the Future! Over to you.','Titles, but every word is now its opposite. A rare advantage for anyone who’s contrary all year round.','Every word has been turned into its opposite. Think backwards. For some of you, no adjustment will be needed.'],
  // {consigne}: the category’s instruction (or the type’s), lower case, with its full stop (“name the baby.”).
  assoc:['A word is about to appear, and the rule is simple: {consigne} No time to think!','Only one thing to remember: {consigne} It’s perfectly simple. The last pair thought so too.','Do listen, because I’ll only say this once: {consigne} All right, I’ll say it again. But I shall sigh.'],
  silhouette:['A shape is about to appear: it’s a country, seen from above, with no name on it. Can you tell which one?','A country is about to appear, outline only. “It looks like a potato” is not an answer, however true.','The outline of a country: no name, no sat nav. If you get lost popping out for milk, my sympathies.']
},
// Lines for one category (story 1.6), same shape as the French block: [[before the duel], [after it, for the loser]].
// {att} = the attacker, {def} = the player attacked on home turf (missing in the final: the line is then skipped).
// Written for a British host: understatement, mock politeness, teasing without malice. Nothing that really helps with the answers.
"anim.cat":{
  en_films:[['Films, told in emojis. Still easier to follow than most sequels.','{def}, you’re the one who asks “who’s that?” all the way through. Tonight, that’s our job.','{att}, attacking in films. I do hope you’ve seen more than the trailers.'],['{lose}, cut! And no, there won’t be a sequel. The first one didn’t do well enough.']],
  en_jeux:[['Video games! The children are smiling. The parents are looking for the exit.','{def}, all those hours in your bedroom with the curtains closed have led to this.','{att}, a word of warning: you can’t switch it off at the wall when you’re losing.'],['{lose}, game over. And I’m afraid you hadn’t saved.']],
  en_metiers:[['Jobs, in emojis. At last, a chance to find out what your uncle actually does.','{def}, do take your time. “Something in an office” is not a job. Well, it is, but not here.','{att}, get this wrong and we’ll discuss your future with the careers adviser.'],['{lose}, thank you for your application. We’ll keep your details on file. We won’t, but it’s nice to say.']],
  en_fetes:[['Celebrations! The category for people who arrive early, stay late, and bring nothing.','{def}, you’ve never missed a party. Mostly because of the buffet.','{att}, careful. Forgetting one of these is how people end up sleeping in the spare room.'],['{lose}, the party’s over. Your coat’s on the bed, and do take some cake.']],
  en_corps:[['The human body! You’ve each got one, so nobody can say they haven’t revised.','{def}, if you’re stuck, have a little pat about. It’s in there somewhere.','{att}, scratching your head is allowed. It may even be a clue.'],['{lose}, only your pride is hurt. Sadly, that’s the one bit we can’t put a plaster on.']],
  en_capitales:[['Capitals! We all know them, right up until somebody asks.','{def}, a word of advice: it isn’t always the biggest city. There, now you’re doubting everything.','{att}, “I’ve been there, it was lovely” is not an answer. It’s a postcard.'],['{lose}, a capital effort. Just not a capital result.']],
  en_contraires:[['Opposites! Ask any teenager, they train every single day.','{def}, simply think of whatever your other half would say.','{att}, you disagree? Marvellous. That’s the whole idea.'],['{lose}, you’ve found the opposite of winning. Full marks for that, at least.']],
  en_pays_silhouette:[['Countries in silhouette. Tilting your head won’t help, but please do, it’s charming.','{def}, you’re the one who says “I don’t need the map”. Well. Here we are.','{att}, remember, they all look like a cloud if you’re frightened enough.'],['{lose}, you’re lost. Do stop and ask someone. Oh no, of course, you’d never.']],
  en_petits:[['Baby animals! The sweetest category, for the cruellest of duels.','{def}, “a little one” is not going to be enough, I’m afraid.','{att}, every child in this room knows these. Don’t look at them. They can smell fear.'],['{lose}, back to the nest with you. Someone will be along with a warm bottle.']],
  en_auteurs:[['Who wrote…? For people with a lovely bookcase. And, separately, people who’ve read what’s on it.','{def}, you’ve read them all, of course. Or you’ve nodded while someone else talked about them. Equally valid.','{att}, “I did it at school” means “I read the back cover”. We all know.'],['{lose}, that’s your chapter closed. I’m told the reviews will be mixed.']],
  en_envers_films:[['Opposite film titles. Like watching a film backwards, but with less popcorn.','{def}, you’ve disagreed with everyone your entire life. It was all leading here.','{att}, if you’re completely baffled, you’ve understood it perfectly.'],['{lose}, look on the bright side: in opposite land, you’ve won.']],
  en_envers_livres:[['Opposite books and tales. Hold the book the right way up, it’s the title that’s wonky.','{def}, do you read a lot? The back of the cereal packet is half a point.','{att}, once upon a time, somebody was terribly sure of themselves. Let’s see how it ends.'],['{lose}, and they all lived happily ever after. Well, they did. You’re on the sofa.']],
  en_envers_chansons:[['Opposite song titles. No singing, please. It’s not a rule, it’s a plea.','{def}, you’ve been getting the words wrong for years. Tonight, at last, it’s encouraged.','{att}, if you must hum, hum in your head. Further in. Lovely.'],['{lose}, you knew the tune, you nearly had the words, and that’s quite enough karaoke.']],
  en_vrac_animaux:[['Scrambled animals. Someone’s left the zoo gate open and the alphabet’s got out too.','{def}, there’s a beast hidden in every word. Do approach from downwind.','{att}, they don’t bite. In this state, they can barely stand.'],['{lose}, eaten alive. By a jumbled-up word. We’ll tell people it was a lion.']],
  en_vrac_sports:[['Scrambled sports! And for some of you, the only exercise since school.','{def}, do you play much sport? Shouting at it doesn’t count.','{att}, do warm up first. We don’t want anyone pulling a vowel.'],['{lose}, you gave it a hundred and ten per cent. Shame about which hundred and ten.']],
  en_capitales_monde:[['Capital cities! If you slept through geography, this is your alarm clock.','{def}, are you well travelled, or have you just seen everybody else’s photos?','{att}, “somewhere hot” is not specific enough. I do sympathise.'],['{lose}, have a safe journey home. Would you like someone to draw you a map?']],
  en_villes:[['Towns and cities of the UK! Years of sitting in traffic, staring at road signs, finally pay off.','{def}, do you know the towns, or just the services on the way to them?','{att}, remember: it’s never pronounced the way it’s spelt. We do it on purpose.'],['{lose}, this contestant terminates here. Please take all your belongings with you.']],
  en_comtes:[['Counties of the UK! Where people will fight you over how to put jam on a scone.','{def}, I trust you know which one you’re in. We’ll start there and work outwards.','{att}, get one wrong and an entire county will write a very stern letter.'],['{lose}, you’ve lost the county, the country house and the good sheepdog.']],
  en_geographie:[['Rivers, seas and mountains: some water, some rocks, and a great deal of misplaced confidence.','{def}, sea or mountains? Deckchair. Of course. Silly me.','{att}, you’re about to be out of your depth. It’s the right category for it.'],['{lose}, up the creek, no paddle, and it’s started to drizzle.']],
  en_histoire:[['Historical figures! Some of you will be remembering them from class. As classmates.','{def}, you must have met a few of these personally.','{att}, these people built empires. We’re only asking you for a name.'],['{lose}, you’ve gone down in history. The emphasis being on “down”.']],
  en_mythologie:[['Mythology: huge families, endless feuds and somebody always turning into a goose. So, much like Christmas.','{def}, you’ll have a weak heel somewhere. {att} intends to find it.','{att}, even the gods have stopped answering your calls.'],['{lose}, you flew a little close to the sun. In this country, too, which takes some doing.']],
  en_peintres:[['Painters and sculptors! For everyone who’s ever stood in a gallery and said “I could do that”.','{def}, your last exhibition was on the fridge door. Mixed reviews, I gather.','{att}, stand back, squint, nod slowly. It won’t help, but you’ll look the part.'],['{lose}, not so much a masterpiece. More of a still life.']],
  en_fromages:[['Cheeses! Now we come to something this nation takes seriously.','{def}, everyone’s counting on you. One wrong answer and we take back the crackers.','{att}, tread softly, and breathe through your mouth.'],['{lose}, hard cheese.']],
  en_desserts:[['Puddings and cakes! Finally, your weakness is a qualification.','{def}, you have to name them, not just point and say “ooh, go on then, a small one”.','{att}, mind the soggy bottom. I mean the cake. Mostly.'],['{lose}, no pudding for you. We’ll all have a bit more, to help you get over it.']],
  en_anatomie:[['Anatomy! Like the human body, only in Latin and more alarming.','{def}, every one of these is inside you. Do try to bring them up. Not literally.','{att}, “it hurts just here” is not a medical term.'],['{lose}, the diagnosis is a severe case of losing. Plenty of rest, plenty of fluids, plenty of teasing.']],
  en_musique:[['Musical genres and terms. Singing in the shower carries no extra credit.','{def}, last time you sang, the neighbours put up a taller fence.','{att}, everyone’s listening for the wrong note. No pressure at all.'],['{lose}, you lost the beat, then the tune, then the duel. At least it was in the right order.']],
  en_ind_villes:[['World cities! Your fridge is covered in magnets. Time to prove you’ve been.','{def}, your furthest trip this year was to the big supermarket, wasn’t it?','{att}, off to visit {def}. We’ve only booked you a single.'],['{lose}, we regret to announce that your trip has been cancelled. This is due to the wrong kind of answers.']],
  en_ind_pays:[['Countries, from clues. Guess correctly and you may complain about the weather there, too.','{def}, you once ordered in the local language and got a chair. Let’s see if things have improved.','{att}, you’re entering foreign territory. Passport, please, and no jokes at the desk.'],['{lose}, your visa has just expired. Do join the queue. You’ll like that, at least.']],
  en_ind_films:[['Films, from clues. Much like Dad saying “you know, the one with the chap, in the thing”.','{def}, have you seen all these films, or have you slept through all these films?','{att}, normally you talk through the whole film. Tonight, for once, please do.'],['{lose}, the credits are rolling. Don’t get up, there’s nothing afterwards.']],
  en_ind_series:[['TV shows and cartoons! A category for anyone who’s ever said “just one more” at midnight.','{def}, don’t pretend you only watch cartoons “for the children”. The children have gone to bed.','{att}, forty seconds. I know you usually need forty episodes.'],['{lose}, you’ve been cancelled after one series. The critics were very kind about your hair.']],
  en_ind_personnages:[['Characters from books and tales. Having seen the film doesn’t count as reading. Although here, secretly, it does.','{def}, did you read all those books, or are they holding up the wobbly table?','{att}, one of these characters is brave, clever and modest. You’ll recognise them by contrast.'],['{lose}, every good story needs someone who doesn’t make it to the last page.']],
  en_vrac_pays:[['Scrambled countries: geography, as tidied up by a three-year-old.','{def}, the borders have moved, and so have the letters. The paperwork will be dreadful.','{att}, if you invent a new country, we’ll need to see a flag and an anthem.'],['{lose}, you’ve been all round the world without ever finding the airport.']],
  en_vrac_cuisine:[['Scrambled food. So, very much like your Sunday evenings.','{def}, all the ingredients are there. Just follow the recipe. Yes, I know. That’s where it usually goes wrong.','{att}, give the letters a good stir, and do keep an eye on the smoke alarm.'],['{lose}, burnt to a crisp. Never mind, we’ll scrape the black bits off and say no more about it.']],
  en_habitants:[['Demonyms! What you call the people from a place. Politely, I mean.','{def}, “that lot over there” will not be accepted.','{att}, when in doubt, add “-ish” and hope. It’s how most of our foreign policy was done.'],['{lose}, there’s a very offended delegation in the hallway. I’ve offered them tea.']],
  en_sigles:[['Acronyms! Everybody uses them, nobody knows what they mean. Tonight, we check.','{def}, you do say them with such confidence in conversation. How exciting to find out.','{att}, making up something plausible is cheating. Hugely entertaining, but cheating.'],['{lose}, in three letters: O, U, T. Well. O, W might be kinder.']],
  en_expressions:[['Finish the saying! Your gran should be playing this one. She’d destroy the lot of you.','{def}, the real ending, please, not the one you’ve been saying wrong for twenty years.','{att}, think before you speak. Actually, no, you’ve only got forty seconds.'],['{lose}, as the old saying goes: you’ve lost. It’s not one of the poetic ones.']],
  en_pluriels:[['Irregular plurals! Proof that English was made up by a committee, late on a Friday.','{def}, adding an “s” and hoping will not do. That’s what they want you to do.','{att}, your primary school teacher is watching. Somewhere. With a red pen.'],['{lose}, one mistake, two… whatever the plural is. You see the problem.']],
  en_ind_litterature:[['English literature! Your old English teacher has just sat bolt upright, somewhere in Dorset.','{def}, you’ve got the whole set at home. Uncracked spines, beautifully dusted.','{att}, to answer, or not to answer? Answer, please. There’s a clock.'],['{lose}, a Shakespearean ending. Everyone’s fond of you, and you’re flat on the floor.']],
  en_ind_politiques:[['Political figures! One rule: we name them, we don’t discuss them. There’s pudding to get through.','{def}, a straight answer to a straight question. You’ll be the first in this category.','{att}, no dodging, no waffling, and no blaming the previous contestant.'],['{lose}, you’re off to spend more time with your family. They’re just there, on the sofa.']],
  en_ind_olympiques:[['Olympic champions! People who got up at five every morning. You got up at ten, for toast.','{def}, every four years you become an expert in the pommel horse. This is one of those years.','{att}, limber up. The last time you ran, the bus still left.'],['{lose}, it’s the taking part that counts. That’s what we tell the ones who lose.']],
  en_ind_jeuxvideo:[['Video games, from clues! No controller, no cheat codes, and no little brother to blame.','{def}, you told your mother those hours would come in useful one day. Ring her.','{att}, try not to press all the buttons at once. It’s worked before, I know.'],['{lose}, you’ve run out of lives. And no, we don’t take coins.']],
  en_ind_fleuves:[['Rivers! They always find their way to the sea. Let’s see if you can find your way to an answer.','{def}, do go with the flow. Just not over the waterfall.','{att}, “the wet one, with the bridge” narrows it down rather less than you’d think.'],['{lose}, swept away. We’ll look for you somewhere around the estuary.']],
  en_acteurs_uk:[['British actors! There are about twelve of them, and they’ve all been in everything.','{def}, you know the face, you know the voice, and you know they were once in a Poirot. Now, the name.','{att}, “him off that thing, with her from the other thing” is a family tradition, not an answer.'],['{lose}, a brave performance. The Academy has asked you to leave by the side door.']],
  en_acteurs_monde:[['International actors! Bigger teeth, bigger trailers, same forty seconds.','{def}, you practise your acceptance speech in the bathroom mirror. We’ve all heard it.','{att}, red carpet, flashing lights, everyone watching. Do try not to trip on the rug.'],['{lose}, and the award goes to… the other one. Keep smiling, the camera’s still on you.']],
  en_chanteurs:[['Who sings…? In the car, it’s you. That’s rather why we’re asking for the original.','{def}, you know every word of the chorus and nothing whatsoever about whoever’s singing it.','{att}, only the name, please. The neighbours have been so patient.'],['{lose}, that’s your microphone switched off. There was a small round of applause.']],
  en_chansons_lieux:[['Songs and places! It’s like a road trip, but nobody’s asking to stop for the loo.','{def}, you sing it at every wedding. Tonight we find out whether you know where it is.','{att}, if in doubt, somewhere in America. They’ve put a song on nearly all of it.'],['{lose}, you missed your stop. This service now runs non-stop to the kitchen.']],
  en_tubes:[['One-hit wonders! One glorious summer, one dreadful dance, and a lifetime of regional radio.','{def}, you did the dance. In public. There’s a video, and I’ve been promised a copy.','{att}, you’ve only got to remember one name. They’ve only got one song to help you.'],['{lose}, you were huge, briefly. We’ll always have the first ten seconds.']],
  en_ind_groupes:[['Bands and groups! They argued, they split up, they reformed for the money. Like any family, really.','{def}, you were in a band yourself once. Three rehearsals and a falling-out over the name.','{att}, still got the T-shirt? Does it still go over your head?'],['{lose}, you’re leaving the group. Officially, it’s “musical differences”.']],
  en_ind_musicales:[['Musicals! Where people with a problem stop, turn to the front, and make it everybody’s problem.','{def}, bursting into song won’t buy you time. We’ve checked with the referee.','{att}, chin up, big smile, jazz hands. The rest is just knowing the answer.'],['{lose}, the curtain falls. Slightly on top of you, I’m afraid.']],
  en_repliques:[['Film quotes! You’ve been shouting them across the room for years. Now they’re finally wanted.','{def}, no need to do the voice. You’re going to do the voice, aren’t you?','{att}, we’re after the film. We all know you know the line. You say it every Christmas.'],['{lose}, you had us at hello. You lost us shortly afterwards.']],
  en_persos_films:[['Film characters! You remember their names perfectly. You called your own nephew “thingy” at lunch.','{def}, every film has a hero, a villain, and someone who goes to investigate the noise. Which are you?','{att}, name the film, and please don’t tell us how it ends. Gran’s only halfway through.'],['{lose}, your character has been written out. It was very quick. Hardly any dialogue.']],
  en_ind_scifi:[['Sci-fi characters! Robots, aliens and people in silver trousers. The future looked chilly.','{def}, do you come in peace? You never do at Monopoly.','{att}, resistance isn’t futile, but it is on a timer.'],['{lose}, beam yourself up. Or take the stairs, they’re more reliable.']],
  en_ind_tv80:[['TV of the 80s! Four channels, big hair, and you had to get up to change over.','{def}, you say you’re far too young for this one. Your face said something else at the theme tune.','{att}, no pause, no rewind, no catch-up. Blink and you’ve missed it, like the good old days.'],['{lose}, time for the national anthem and the little white dot. Night night.']],
  en_slogans:[['Slogans! You can’t remember your own PIN, but you know these. Somebody was paid a fortune for that.','{def}, you always make the tea during the adverts. Tonight, that may prove costly.','{att}, terms and conditions apply. Mostly to you.'],['{lose}, returned to the shop. Unwanted gift, slight damage to the pride.']],
  en_acolytes:[['Trusty sidekicks! For those who do all the work and never get their name on the poster.','{def}, which one are you at home, the hero or the one holding the coats?','{att}, tonight you’re on your own. No faithful friend, no loyal horse. There’s the cat, but she’s neutral.'],['{lose}, every hero needs someone to say “never mind”. Never mind.']],
  en_ind_restos:[['Fast food and restaurants! You said you’d cook more this year. Your loyalty cards say otherwise.','{def}, “I’m not that hungry, I’ll just have some of yours.” We’ve all sat opposite you.','{att}, order at the counter, answer at the table, and no sauce on the furniture.'],['{lose}, would you like that defeat as a meal? It comes with a small toy.']],
  en_ind_jeunesse:[['Children’s books! You’ve read some of these four hundred times. In one week. In February.','{def}, doing all the voices is optional, but the children will be marking you.','{att}, no skipping pages. They always, always notice.'],['{lose}, one last page, light off, and straight to bed. You can have a glass of water.']],
  en_loisirs:[['Hobbies! That thing you bought all the equipment for, in January.','{def}, watching the telly isn’t on the list. I’m sorry. I know how hard you’ve trained.','{att}, it’s all just for fun. Until somebody keeps score, and somebody’s keeping score.'],['{lose}, might I suggest a new hobby? Something quiet, with no opponents.']],
  en_pho_animaux:[['Animals! Please remain calm, they’re more nervous than you are.','{def}, a lifetime of watching cat videos finally counts as training.','{att}, if one of them looks like you, say nothing. We’ll say it for you.'],['{lose}, nature can be so cruel. Beautifully filmed, though.']],
  en_pho_fruits:[['Fruit and veg! Those colourful things you push to the side of the plate.','{def}, will you recognise them? They haven’t been turned into chips, I should warn you.','{att}, five a day is the minimum. In forty seconds, we’re hoping for rather more.'],['{lose}, you’ve gone a bit pear-shaped. It’s perfectly natural.']],
  en_pho_transports:[['Transport! Unlike the real thing, this will start on time.','{def}, do hop in. And no asking “are we nearly there yet?”.','{att}, please mind the gap between your confidence and your ability.'],['{lose}, there’s now a rail replacement bus to the sofa.']],
  en_pho_drapeaux:[['Flags! Three stripes and the end of a beautiful friendship.','{def}, everybody gets the first few. Then it’s stripes, stripes and despair.','{att}, “the one with the stars” isn’t an answer. There’s quite a queue of those.'],['{lose}, there’s one flag left for you. It’s the plain white one.']],
  en_pho_sports:[['Sport and games! We invented most of them, then taught everyone else how to beat us.','{def}, do you take part, or do you mostly provide the commentary?','{att}, it’s a team game. Oh. No, you’re on your own. Best of luck.'],['{lose}, high hopes, a brave start, and then… that. You could play for the nation.']],
  en_pho_musique:[['Musical instruments. Let us take a moment to remember every parent who bought a recorder.','{def}, do you play anything? A car horn is not a woodwind instrument.','{att}, please don’t blow your own trumpet just yet.'],['{lose}, a lovely little tune, in a minor key. We won’t be asking for an encore.']],
  en_pho_nature:[['Nature! Like a screensaver, but with midges.','{def}, take only photographs, leave only footprints. And try to leave with your square.','{att}, follow the path, shut the gate, and mind the cow.'],['{lose}, you’ve wandered off the footpath. We’ll send someone out with a flask.']],
  en_pho_espace:[['Space and science! If your head’s always in the clouds, this is your home fixture.','{def}, in space, no one can hear you say “Pass”. In here, we all can.','{att}, it’s not rocket science. Oh. Some of it is, actually. Sorry.'],['{lose}, welcome back to Earth. Bit of a bump on landing, I’m afraid.']],
  en_pho_chiens:[['Dog breeds! Cat owners, please keep your opinions to yourselves.','{def}, “who’s a good boy?” is a question, not an answer.','{att}, no throwing sticks at the screen. It’s been tried.'],['{lose}, off to your basket. You can take a biscuit with you.']],
  en_pho_meteo:[['The weather! As a nation, we have been training for this our whole lives.','{def}, “a bit grim out” will not be accepted, however accurate.','{att}, eyes on the sky. The one on the screen, not the one leaking on the patio.'],['{lose}, rain stopped play. And it only rained on you.']],
  en_pho_epices:[['Herbs, spices and sauces! Some of these have been in your cupboard since the last coronation.','{def}, salt and pepper is a start. There are thirty-eight more.','{att}, this could get hot. There’s milk in the fridge if you need it.'],['{lose}, you couldn’t cut the mustard. We’ll put you back in the rack.']],
  en_pho_medical:[['Medical equipment! Please take a seat. Your name will be called in about four hours.','{def}, just a sharp scratch. You won’t feel a thing. That’s what they all say.','{att}, looking it up online at two in the morning does not make you a doctor.'],['{lose}, we did everything we could. Take two biscuits and call us in the morning.']],
  en_pho_tiroir:[['The junk drawer! Every kitchen has one. Nobody has ever seen the bottom of it.','{def}, don’t look so innocent. We know about yours.','{att}, “it might come in handy” is not an answer. Tell us what it is.'],['{lose}, back in the drawer with you, between the dead batteries and the mystery key.']],
  en_pho_vetements:[['Clothes and accessories! I’ll make no comment on tonight’s outfits. It’s costing me a great deal.','{def}, that jumper: a choice, or a gift? Let’s concentrate on the photos.','{att}, pull your socks up. And do name them while you’re down there.'],['{lose}, it wasn’t a good fit. Do you still have the receipt?']],
  en_pho_insectes:[['Insects, in extreme close-up. Slippers are not permitted on set.','{def}, should anyone scream or climb on a chair, the clock will keep running.','{att}, they’re more scared of you than you are of them. Allegedly. I haven’t seen it in writing.'],['{lose}, squashed. A harsh word, but it’s on theme.']],
  en_pho_histoire:[['Historical portraits. Nobody’s smiling. The British have always felt that was sensible.','{def}, look closely at these faces. No, it isn’t your family album.','{att}, “the grumpy one with the beard” is half of British history. Do be specific.'],['{lose}, we’ll hang your portrait in the gallery. The corridor by the loos.']],
  en_pho_monuments:[['Landmarks! You certainly have a photo of yourself pretending to hold one of them up.','{def}, did you see the monuments, or did you go straight to the tea room?','{att}, some of these ruins have stood for two thousand years. We’re asking you for forty seconds.'],['{lose}, a national treasure, in ruins. We’ll charge for parking.']],
  en_pho_fromages:[['Cheeses, in glorious close-up! The smell has been removed on medical advice.','{def}, “the smelly one” won’t do. That’s most of them.','{att}, no nibbling, no sniffing, and please mind the crackers.'],['{lose}, you’ve been grated. We’ll wrap you up and put you at the back of the fridge.']],
  en_pho_plats:[['Food and treats! No licking the screen. The referee has a cloth, and will use it.','{def}, we’re not asking whether you’d like one. We’re asking what it is.','{att}, if your stomach answers first, the referee may accept it.'],['{lose}, you’ve bitten off more than you could chew. Still, lovely manners.']],
  en_pho_outils:[['Tools! In some homes this category begins with “it’ll only take five minutes”.','{def}, the shelf in the hall still slopes, but we have every faith in you.','{att}, “pass me the thingy” won’t be accepted, even with the hand gesture.'],['{lose}, there were three screws left over. That does explain the collapse.']],
  en_pho_techno:[['Gadgets and appliances! Bad news for anyone who has to ring their children to change the channel.','{def}, have you tried turning yourself off and on again?','{att}, “the whatsit in the kitchen”: we know exactly what you mean, and no.'],['{lose}, you’ve stopped working. Just the one day after the guarantee ran out. Typical.']],
  en_pho_panneaux:[['UK road signs! Every driver in this room is suddenly very quiet.','{def}, how long since you passed your test? The signs have been wondering where you’ve been.','{att}, get this wrong and the children are driving home.'],['{lose}, wrong way, dead end, and there’s somebody behind you flashing their lights. Politely.']]
},
"anim.script":[
  ['How to use it',[
    ['p','Lines to pick from, not to read word for word. The “To say” box on the control suggests two at each step, with the real names; here is the whole script.']]],
  ['1. The opening',[
    ['p','The funky version, during or just after the intro:'],
    ['q','Ladies and gentlemen, boys and girls, bad losers and very bad losers… good evening and welcome to the most ruthless show in the living room: On the Tiles!'],
    ['q','Tonight, [number] contestants will fight over this board. Everyone starts with a single tile, and every tile hides a category. Your tile is your home, your kingdom, your specialist subject. But be warned: by the end of the evening, there can be only one. One player to rule the whole board!'],
    ['q','The rest? Swept off the tiles. (Pause. Wait for the laugh, or don’t.)'],
    ['q','Keeping order tonight, our referee, [referee’s name]: incorruptible, impartial, and open only to bribes in chocolate. Their phone is the law. If the referee says “Correct”, it’s correct. If the referee says “Pass”… there’s no arguing.'],
    ['q','So, are you ready? I can’t hear you. ARE YOU READY? Then… let’s play On the Tiles!'],
    ['p','The serious version, shorter:'],
    ['q','Good evening, everyone. [Number] contestants, [number] tiles, [number] categories. One rule: answer faster than your opponent. One goal: conquer the whole board. Last one standing wins. Contestants, take your places.']]],
  ['2. The rules, as the host says them',[
    ['p','While the game is being set up, or just before the first game.'],
    ['q','It’s very simple. Everyone has a tile and a category.'],
    ['q','When it’s your turn, you attack a neighbour: a tile that touches yours, side by side, not diagonally. And here’s the catch: you play in the category of the person you attack. Fancy your little sister’s tile? You’ll have to beat her on her own ground.'],
    ['q','The duel: you each have 40 seconds. A picture or a word appears, and the first player answers out loud. Correct? Control passes to the other player, and now their clock is running. Stuck? Say “Pass”: we show you the answer, but it costs you 3 seconds. Whoever’s clock hits zero is out.'],
    ['q','The winner takes all the loser’s tiles. Then they choose: attack again, or go back to the tiles and let fate pick the next player.'],
    ['q','And finally, the golden tile: win three duels in a row and you earn 5 bonus seconds, to use whenever you like in a later duel. But if you go back to the tiles, your streak starts again from zero. Are you a saver or a spender?']]],
  ['3. Introducing the contestants',[
    ['q','On the top-left tile, it’s [name], and their category is [category]. [Name], a simple question: on a scale of one to ten, how bad a loser are you?'],
    ['p','Ice-breakers to pick from:'],
    ['ul',['Your strategy tonight: attack everyone, or keep your head down in your corner?','Who in this room would you most like to knock out first? You’re allowed to lie.','Your category is [category]: good news or disaster?','If you win tonight, who are you dedicating it to?','Can we hear your victory cry now, just to get us in the mood?','What’s your hidden superpower: a memory like an elephant, the speed of a cheetah, or world-class cheek?','(For a child) Have you ever beaten your mum or dad at a game? Is it going to happen again tonight?','(For a grown-up) Feeling the pressure against [child], who’s been revising all week?','Tell us one fact about [category]. Just the one. No hurry…','Do prepare your excuse now, it saves time later. “I was tired” is taken.']],
    ['p','If the referee has given out categories (“Players and specialities”):'],
    ['q','And tonight we have specialists: [name] on [category], [name] on [category]. Attacking them on home turf takes courage… or madness!'],
    ['q','Thank you all. You seem lovely. In ten minutes, you won’t be speaking to each other.'],
    ['p','The board stays lit and waits: once everyone has been introduced, the referee presses “Start the draw” and fate picks the first attacker.']]],
  ['4. Before each duel',[
    ['q','[Name], over to you. Your neighbours are [A], [B] and [C]. Take a good look… Which one looks the most nervous?'],
    ['ul',['No rush, have a think… but not too long.','[A] is doing puppy-dog eyes. Is it working on you?','Careful, you’re attacking [B] in [category]. Do you even know what [category] is?','Personal grudge or clever tactics? We want to know.']],
    ['p','Once the choice is made, to the defender:'],
    ['q','[B], you’re under attack on home turf, in your own category. Any words for your opponent?'],
    ['p','The referee reads out the instruction on screen (“Announce: …”), then:'],
    ['q','Duel! [A] against [B], in [category]. Forty seconds each. And [A] goes first. Quiet, please… Three… two… one…'],
    ['p','Depending on the type of category:'],
    ['ul',['Photos: “A photo is about to appear. You know it, you say it. Eyes peeled.”','Pictures: “Little pictures, and you have to decode them. Anyone who texts in emojis all day has the edge. Or not.”','Missing letters: “Some letters have gone missing. Make sure your brain doesn’t.”','Clues: “Several clues on screen, just one answer. Time to play detective.”','Scrambled letters: “The letters have been out all night and they’ve come home in a right muddle. Put them back in order.”','Opposite titles: “A famous title, but every word has been swapped for its opposite. ‘Front from the Past’… Back to the Future! Over to you.”','Word association: “A word is about to appear, and the rule is simple: name the baby (or the opposite, the capital… depending on the category). No time to think!”','Silhouette: “A shape is about to appear: it’s a country, seen from above, with no name on it. Can you tell which one?”']]]],
  ['5. During the duel',[
    ['p','Say little (the players need to hear and think), but react fast.'],
    ['ul',['A run of correct answers: “It’s quick, it’s very quick!”, “Ping, pong, ping, pong!”, “They’re on fire tonight!”, “They’ve revised. How very suspicious.”, “Steady on, some of us are trying to feel superior.”','On a “Pass”: “Ooh, three seconds gone…”, “No shame in passing. Well, a little.”, “The answer was right behind you. Quite a long way behind you.”, “The whole sofa knew that one. The sofa always knows, afterwards.”','Clock in the red: “It’s going red, it’s getting hot!”, “Five seconds… can you hear it ticking?”, “Don’t panic. That’s an order, not a prediction.”','The level goes up: “Up a level! The warm-up is over.”, “Now it starts to sting.”, “So far we’ve been nice. That’s over.”','A long silence: “Take your time. Oh, no, wait. Don’t.”, “I can hear somebody thinking. It needs oiling.”','A ridiculous answer: “No. But I’m having it framed.”, “The referee says no. The referee is crying with laughter, but says no.”']]]],
  ['6. After the duel',[
    ['q','And it’s [A] who takes it! [A] takes all of [B]’s tiles. Watch the wave on the board… That territory is yours! How are you feeling?'],
    ['ul',['A masterclass. Nothing more to say.','How long did you have left, two seconds? That’s what we call winning on nerve.','Your territory is growing… Your neighbours are starting to sweat.']],
    ['p','For the loser, always kindly:'],
    ['q','[B], that’s the end of the road for you tonight. But you leave with your head held high. Any last words?'],
    ['ul',['You’re out, but you still have a vital job: official supporter. Pick your side.','A huge round of applause for [B]!','(For a child) You were really brave. Next game, you win, deal?']],
    ['p','Attack or go back to the tiles:'],
    ['q','[A], the big question: do you keep going while you’re on a roll, or go back to the tiles and let fate decide?']]],
  ['7. The golden tile',[
    ['q','Stop everything! [Name] has just won three duels in a row… and lands the golden tile! Five bonus seconds, to use whenever they like. Look at that territory: it’s glowing!'],
    ['ul',['Are you saving it for later, or using it straight away?','Everyone wants your golden tile. Keep an eye on your neighbours.','When they use it: “Out comes the secret weapon! Forty-five seconds instead of forty!”','If they are knocked out holding it: “Oh no… the golden tile goes with them. What a waste.”']]]],
  ['8. The final duel and the win',[
    ['q','This is it. Only two contestants left on the board: [A] and [C]. Everything you see on that screen goes to one of them. Is everybody sitting comfortably? Still awake? Then… the final duel!'],
    ['q','Ladies and gentlemen, the board has a champion! [Name], you are the winner of On the Tiles! The whole board is yours! A speech? Some thank-yous? An apology to your victims?']]],
  ['9. Little scenes',[
    ['p','Child against parent:'],
    ['q','[Child], you can attack Dad or [name]. Who do you choose? — Dad! — Ooh, a family feud! Dad, feeling confident? — Very confident. — He’s very confident. We’ll make a note of that. Let’s talk again in forty seconds. (If the child wins) Dad, you were “very confident”. Would you like to rephrase that?'],
    ['p','The category nobody knows:'],
    ['q','You’re attacking [B] in Musical instruments. Do you play anything? — The recorder, in Year 4. — The recorder, in Year 4. The board has seen more impressive starts to a career. Shall we?'],
    ['p','The photo finish:'],
    ['q','Three seconds against four! Nobody breathe! (They pass and lose) Ohhh! Beaten by a single second. But it was beautiful.'],
    ['p','The protest:'],
    ['q','But I said the right answer! — Let’s go to the referee. Your decision? — The decision stands. — On the Tiles, the referee is always right, and when they’re wrong, they’re still right. Next duel!']]],
  ['10. Games between duels',[
    ['ul',['The audience prediction: before each duel, those who are out vote with a show of hands. The best forecaster earns the title of “Mystic of the Tiles”.','The fighting talk: each player says one line to intimidate their opponent, nothing nasty. The audience applauds the best one.','The guest commentator: someone who is out commentates on the next duel like a football match, in a whisper.','The Pass master: count everyone’s “Pass”; an honorary title at the end.','The audience question: someone who is out asks a bonus question out loud (it doesn’t count).','The one-minute portrait: ask whoever has just conquered a big territory what they’ll call their kingdom.']]]],
  ['11. Handy one-liners',[
    ['ul',['On the tiles, we don’t cry. Or only quietly.','Territory: you win it, you lose it, you win it back.','Somebody else’s category always looks harder than your own.','The clock never lies.','You’ve got control… and the nerves that come with it.','Fate knows what it’s doing. Sometimes.','We applaud courage, we applaud talent, and we applaud when nobody quite knows what just happened.','There are those who know, those who don’t, and those who “were just about to say that”.','We’re not laughing at you. We’re laughing near you.','That was the right answer. To a different question, but the right answer.','With the greatest respect… and you know what that means.']]]],
  ['12. The close',[
    ['q','That’s the end of this game of On the Tiles. Thank you to our contestants, thank you to our referee, and thank you to our audience, who shouted just the right amount. Rematch in five minutes for anyone with a score to settle! Goodnight, everybody… and see you on the tiles!']]]
],
"plein.entrer":"Full screen",
"plein.sortir":"Exit full screen",
"plein.aide.titre":"Play in full screen",
"plein.aide.intro":"On an iPhone, first add the game to your Home Screen:",
"plein.aide.1":"Tap ‘Share’ (inside the ••• menu on newer iPhones).",
"plein.aide.2":"Choose ‘Add to Home Screen’.",
"plein.aide.3":"Open the game from its new icon, then turn your phone sideways.",
"plein.aide.ok":"Got it",
"son.couper":"Mute the game sounds",
"son.activer":"Turn on the game sounds",
"son.actives":"Game sounds: on",
"son.coupes":"Game sounds: off",
"son.bloque":"<span aria-hidden=\"true\">🔇</span> Press <b>OK</b> for sound",
"son.bloque.aria":"Sound blocked by the browser: press here to turn on the game sound",
"intro.son.on":"🔊 Sound",
"intro.son.off":"🔇 Sound",
"intro.son.couper":"Mute",
"intro.son.activer":"Turn sound on",
"intro.passer":"Skip the intro",
"trous.trou":" blank ",
"indices.aria":"Clues: {liste}",
"aide":{
  // The referee's guide, on the phone (UX §3.7). mini: the real buttons, in miniature.
  guide:[
    {titre:'You are the referee',texte:'Players answer out loud; you decide.',note:'📶 Phone and screen on the same wifi.'},
    {titre:'Set up',texte:'Choose the mode, the players and the categories, then start the game. In grid mode, you also choose the duels.'},
    {titre:'Judge',texte:'During a duel, tap the button that matches the player\'s answer:',mini:true}
  ],
  // Board banner (UX §3.2). {n}: player name(s), in bold.
  bandeau:{
    choix:'{n} chooses who to attack (highlighted tile).',
    defie:'{n} challenges {d} in “{c}”.',
    or:'{n} can use the golden tile: +{orsec} s.',
    or2:'{n} can use their golden tiles: +{orsec} s.',
    victoire:'{n} wins the duel: challenge a neighbour or go back to the tiles?',
    tirage:'Back to the tiles: a new attacker is being drawn…',
    allumage:'The board is lighting up…',
    pret:'The board is ready: the referee starts the draw.',
    ouverture:'Draw: who attacks first?',
    commence:'{n} starts!',
    main:'{n} takes over!',
    fin:'{n} has conquered all the tiles!',
    finale:'The final: best of three rounds.'
  }
},
}};
const TXT_MANQUE=new Set(); // clés déjà signalées absentes d'une langue (un seul avertissement par clé)
const txtManque=(l,k,bloc)=>{if(!TXT_MANQUE.has(l+'|'+k)){TXT_MANQUE.add(l+'|'+k);console.warn((bloc?'Bloc de textes absent en ':'Texte absent en ')+l+' : '+k)}};
function T(k,p,lang){
  const l=lang||LANG,d=TXT[l]||TXT.fr;let s=d[k];
  if(typeof s!=='string'){
    if(l!=='fr'&&typeof TXT.fr[k]==='string')txtManque(l,k);else console.error('Texte inconnu : '+k);
    s=typeof TXT.fr[k]==='string'?TXT.fr[k]:k;
  }
  return p?s.replace(/\{(\w+)\}/g,(m,n)=>Object.prototype.hasOwnProperty.call(p,n)?String(p[n]):m):s;
}
function TB(k,lang){
  const l=lang||LANG,d=TXT[l]||TXT.fr;
  if(d[k]!==undefined)return d[k];
  if(TXT.fr[k]!==undefined){if(l!=='fr')txtManque(l,k,true);return TXT.fr[k]}
  console.error('Bloc de textes inconnu : '+k);return null;
}
/* Copie d'un bloc de textes où « {nom} » est remplacé par params.nom, pour les seuls noms de params (les autres restent). */
function textesRemplir(b,p){
  if(typeof b==='string')return b.replace(/\{(\w+)\}/g,(m,n)=>Object.prototype.hasOwnProperty.call(p,n)?String(p[n]):m);
  if(Array.isArray(b))return b.map(x=>textesRemplir(x,p));
  if(b&&typeof b==='object'){const o={};for(const k of Object.keys(b))o[k]=textesRemplir(b[k],p);return o}
  return b;
}
/* Remplit le balisage (data-t, data-ta) dans la langue en cours. root : document par défaut. */
function textesAppliquer(root){
  root=root||document;
  root.querySelectorAll('[data-t]').forEach(el=>{
    const s=T(el.dataset.t);
    if(/</.test(s)){if(el.innerHTML!==s)el.innerHTML=s;return}
    // Premier texte non vide de l'élément (seul texte d'un élément simple ; dans <label>Texte<select>, seulement
    // « Texte »), en gardant les espaces qui l'entourent dans le HTML. Élément vide : son texte.
    for(const n of el.childNodes)if(n.nodeType===3&&n.data.trim()){const m=n.data.match(/^(\s*)[\s\S]*?(\s*)$/);const v=m[1]+s+m[2];if(n.data!==v)n.data=v;return}
    if(!el.children.length&&el.textContent!==s)el.textContent=s;
  });
  root.querySelectorAll('[data-ta]').forEach(el=>{
    el.dataset.ta.split(';').forEach(p=>{const i=p.indexOf(':');if(i<1)return;const a=p.slice(0,i).trim(),s=T(p.slice(i+1).trim());if(el.getAttribute(a)!==s)el.setAttribute(a,s)});
  });
}
