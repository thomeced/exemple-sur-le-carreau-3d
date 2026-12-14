/* Textes de l'interface de « Sur le carreau » (story 13.2, epic E13 édition anglaise).
   Tous les textes que lisent les joueurs et l'arbitre sont ici, et nulle part ailleurs dans le code : écran du jeu,
   régie, aide, aide à l'animation, consignes des types. Ne sont pas ici : le contenu des catégories (categories.js,
   photos.js, packs/), les messages de la console (pour les développeurs), l'éditeur et la page des crédits.
   Chargé en premier (dans le <head> d'index.html) : il ne dépend de rien, et intro.js, sons.js et perso.js s'en servent.

   - T('clé', {params}) : le texte de la clé dans la langue en cours ; « {nom} » est remplacé par params.nom.
     Une clé absente de la langue en cours donne le texte français (avec un console.warn) ; absente aussi en français :
     la clé elle-même, avec un console.error (c'est une erreur du code : tous les tests échouent sur un console.error).
   - TB('clé') : un bloc de textes (liste ou objet : répliques, script de l'animateur, cartes d'aide, consignes des types),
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
"accueil.scan":"Scannez avec votre téléphone pour prendre la main",
"accueil.code":"Code",
"accueil.code.aria":"Code de l’écran",
"accueil.wifi":"📶 Téléphone et écran sur le même wifi",
"accueil.prep":"Partie en préparation sur le téléphone…",
"aide.carrousel":"carrousel",
"aide.cartes.titre":"Comment jouer",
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
"prep.mode.duel":"Duel à deux",
"lancement.ecran":"Lancement sur l’écran",
"lancement.funky.long":"Funky (intro et son)",
"prep.joueur1":"Joueur 1",
"prep.joueur2":"Joueur 2",
"prep.categorie":"Catégorie",
"prep.taille":"Taille de la grille",
"prep.categories":"Catégories de la partie",
"prep.tirage":"🎲 Nouveau tirage",
"prep.ajouter":"Ajouter…",
"prep.completer":"Compléter au hasard",
"prep.retirer":"Retirer au hasard",
"prep.noms":"Saisir les noms",
"prep.editeur":"✏️ Créer mes catégories (mots à trous, photos, indices)",
"prep.credits":"📷 Crédits photos",
"prep.telephone":"📱 Configurer depuis le téléphone",
"duel.demarrer":"Démarrer le duel",
"regie.connecter":"Connecter la régie",
"retour.grille":"Retour à la grille",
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
"duel.trouve":"{n} trouvé",
"duel.trouves":"{n} trouvés",
"duel.depart":"Départ dans {n}…",
"duel.ajouer":"À {nom} de jouer (niveau {niveau})",
"duel.fin":"Fin du duel",
"duel.gagne":"{nom} gagne",
"duel.prets":"Prêts ?",
"duel.niveau":"Niveau {niveau} · à {nom} de répondre",
"duel.remporte":"remporte le duel !",
"duel.bilan":"{a} : {na}. {b} : {nb}.",
"duel.prend.case":" {a} prend la case de {b}.",
"duel.prend.cases":" {a} prend les {n} cases de {b}.",
"duel.or.gagne":" {nom} gagne la case d’or : +{s} s à utiliser au début d’un prochain duel.",
"duel.cetait":"C'était : {rep} (−3 s)",
"duel.passe.band":"Passé · {nom} −3 s",
"spec.aria":"Catégorie de {nom}",
"spec.raz":"Tout remettre au hasard",
"spec.raz.note":"Tous les joueurs sont au hasard.",
"liaison.ok":"Liaison entre appareils : active",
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
"spec.attribuee.retiree":"{cat} attribuée à {nom}, {out} retirée.",
"spec.hasard":"{nom} repasse au hasard.",
"spec.hasard.reste":"{nom} repasse au hasard ({cat} reste dans la partie).",
"avert.peu":"seulement {nb}, certains risquent de revenir pendant le duel",
"avert.drapeaux":"les drapeaux s’affichent en lettres sous Windows",
"prep.aucune":"Aucune catégorie choisie.",
"prep.retirer.aria":"Retirer {cat}",
"prep.retirer.spec.aria":"Retirer {cat}, spécialité de {nom}",
"spec.retiree":"{cat} retirée : {nom} repasse au hasard.",
"prep.manque":"Il manque {nb} pour une grille {taille} : ajoutez-en ci-dessous ou cliquez sur « Compléter au hasard ».",
"prep.trop":"{nb} de trop pour une grille {taille} : retirez-en {n} (✕) ou cliquez sur « Retirer au hasard ».",
"prep.impossible.manque":"Impossible de commencer : il manque {nb}.",
"prep.impossible.trop":"Impossible de commencer : {nb} en trop.",
"prep.ajouter.titre":"Ajouter une catégorie",
"prep.complete":"La grille est complète : retirez une catégorie pour en ajouter une autre.",
"prep.ajouter.aria":"Ajouter {cat}, {nb}",
"prep.ajouter.avert.aria":"Ajouter {cat}, {nb} ; attention : {avert}",
"prep.toutes":"Toutes les catégories sont déjà choisies.",
"prep.tirage.note":"Nouveau tirage : {nb}.",
"prep.tirage.note.spec":"Nouveau tirage : {nb} ({ns} gardée).",
"prep.tirage.note.specs":"Nouveau tirage : {nb} ({ns} gardées).",
"prep.ajoutee":"{nb} ajoutée au hasard.",
"prep.ajoutees":"{nb} ajoutées au hasard.",
"prep.retiree":"{nb} retirée au hasard.",
"prep.retirees":"{nb} retirées au hasard.",
"prep.commencer":"Commencer la partie",
"prep.lancer.duel":"Lancer le duel",
"prep.lead.grille":"Un joueur par case, chacune avec sa catégorie. Les duels se jouent à l’oral, validés par un arbitre : le gagnant prend les cases du perdant et défie un voisin, jusqu’au dernier joueur en lice.",
"prep.lead.duel":"Un duel à deux, à l’oral, validé par un arbitre : nommez les images le plus vite possible. Chaque bonne réponse passe la main à l’adversaire, et celui dont le temps tombe à zéro perd.",
"prep.taille.option":"{taille} ({n} joueurs)",
"prep.taille.option.peu":"{taille} ({n} joueurs) : pas assez de catégories",
"prep.erreur.pro":"Aucune catégorie dans l’édition Pro : le fichier packs/pro.js est introuvable ou vide.",
"prep.erreur":"Les catégories n’ont pas pu être chargées : le fichier categories.js est introuvable ou vide.",
"prep.ajoutee.grille":"{nb} ajoutée au hasard pour la grille {taille}.",
"prep.ajoutees.grille":"{nb} ajoutées au hasard pour la grille {taille}.",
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
"or.gagne":"★ {nom} gagne la case d’or : {n} victoires d’affilée, +{s} s à utiliser au début d’un prochain duel.",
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
"regie.voir.moins":"Voir moins",
"regie.voir.autres":"Voir les {n} autres",
"regie.fermer.liste":"Fermer la liste",
"regie.joueurs.masquer":"Masquer les joueurs",
"regie.joueurs":"Joueurs et spécialités",
// Aide à la prise en main (js/aide.js, AIDE_TXT) : cartes « Comment jouer », guide de l’arbitre, bandeau du plateau.
// {duelsec}, {serie}, {orsec} : constantes du jeu ; {n}, {d}, {c} : noms et catégorie, remplis par le bandeau.
"aide":{
  // Cartes « Comment jouer » (spec UX §3.1). grille : seulement en mode grille de territoires.
  cartes:[
    {pic:'duel',titre:'Le duel',texte:'Deux joueurs, une catégorie. On répond à voix haute.'},
    {pic:'chronos',titre:'Les chronos',texte:'Chacun a {duelsec} s. Seul le chrono de celui qui a la main tourne. Bonne réponse : la main passe.'},
    {pic:'passe',titre:'Passé',texte:'Bloqué ? Dites « Passé » : la réponse s’affiche, et vous perdez 3 s.'},
    {pic:'territoire',titre:'Le territoire',texte:'Le gagnant prend toutes les cases du perdant, puis attaque un voisin ou retourne sur le sol.',grille:true},
    {pic:'or',titre:'La case d’or',texte:'{serie} duels gagnés d’affilée : +{orsec} s à utiliser plus tard.',grille:true}
  ],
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
    fin:'{n} a conquis tout le sol !'
  }
},
// Aide à l'animation (js/animation.js) : répliques par étape ([1re réplique, 2e réplique], des modèles : {a}, {b}… remplacés
// par animCtx() ; un modèle dont un champ manque est écarté), phrase par type, répliques Pro, script complet.
"anim":{
  prep:[[
    'Mesdames et messieurs, les petits, les grands, les mauvais perdants et les très mauvais perdants… bonsoir et bienvenue sur le plateau le plus impitoyable du salon : Sur le carreau !',
    'Chacun commence avec une seule case, et chaque case cache une catégorie. À la fin, il n’en restera qu’un pour régner sur tout le carreau. Les autres ? Ils finiront… sur le carreau.',
    'Pour veiller au grain, notre arbitre : incorruptible, impartial, et uniquement sensible aux chocolats. Si l’arbitre dit « Passé »… on ne discute pas.',
    'Bonsoir à tous. Une seule règle : répondre plus vite que son adversaire. Un seul objectif : conquérir tout le carreau. Candidats, à vos places.'
  ],[
    'Les règles : on attaque un voisin, mais on joue dans SA catégorie. 40 secondes chacun ; « Passé » coûte 3 secondes ; celui qui tombe à zéro a perdu.',
    'Trois duels gagnés d’affilée, et c’est la case d’or : 5 secondes de bonus. Mais retourner sur le sol remet la série à zéro. Plutôt fourmi ou cigale ?',
    'Question pour chaque candidat : sur une échelle de 1 à 10, à quel point êtes-vous mauvais perdant ?',
    'Votre stratégie ce soir : attaquer tout le monde ou vous faire oublier dans votre coin ?',
    'Qui, dans cette pièce, avez-vous envie d’éliminer en premier ? Vous avez le droit de mentir.',
    'Votre cri de victoire, on peut l’entendre maintenant, pour l’ambiance ?',
    'Quel est votre super-pouvoir caché : mémoire d’éléphant, rapidité de guépard, ou mauvaise foi olympique ?'
  ]],
  choix:[[
    '{ch}, c’est à vous. Vos voisins : {foes}. Regardez-les bien… Lequel a l’air le plus fragile ?',
    '{ch} a la main ! Qui sera la prochaine victime : {foes} ?',
    '{ch}, vous attaquez qui ? Et attention : on joue dans la catégorie de celui qu’on attaque.'
  ],[
    'On ne se presse pas, on réfléchit… mais pas trop non plus.',
    'Vengeance personnelle ou choix stratégique ? On veut savoir.',
    '{foe1} fait des yeux de chiot. Ça marche sur vous, {ch} ?',
    'La catégorie de l’autre, c’est toujours plus dur que la sienne.'
  ]],
  choixSol:[[
    '{ch}, la question qui tue : vous continuez sur votre lancée, ou vous retournez sur le sol et vous laissez le hasard choisir ?'
  ],[
    'S’il continue : « Il a faim ! Qui sera le prochain sur la liste ? »',
    'S’il retourne sur le sol : « Sage décision. Le hasard va désigner notre prochain joueur… »'
  ]],
  or:[[
    'Arrêtez tout ! {ch} vient de gagner trois duels de suite… et décroche la case d’or ! Cinq secondes de bonus. Regardez son territoire : il brille !'
  ],[
    '{ch}, vous la gardez précieusement ou vous la sortez tout de suite ?',
    'Tout le monde veut votre case d’or, {ch}. Méfiez-vous de vos voisins.'
  ]],
  dernier:[[
    'Nous y sommes. Il ne reste plus que deux candidats sur le carreau : {ch} et {foe1}. Tout ce que vous voyez à l’écran va revenir à l’un d’eux. Dernier duel !',
    'Dernier duel ! {ch} contre {foe1}, pour tout le carreau. Est-ce que tout le monde est bien réveillé ?'
  ],[
    'Le public retient son souffle !',
    'Un territoire, ça se gagne, ça se perd, ça se reprend. Mais là, plus de deuxième chance.'
  ]],
  defi:[[
    '{foe}, vous êtes attaqué chez vous, en « {cat} ». Un mot pour votre adversaire ?',
    '{foe}, {ch} vient vous chercher sur votre terrain, en « {cat} ». Confiant ?',
    '{ch} contre {foe}, en « {cat} ». {ch}, vous savez ce que c’est, au moins, « {cat} » ?'
  ],[
    'Une phrase d’intimidation chacun ? Sans être méchant !',
    'Les éliminés, vos pronostics à main levée : qui va gagner ?',
    'Vous avez la main… et le stress qui va avec.'
  ]],
  defiOr:[[
    '{orq} sort l’arme secrète : la case d’or ! Quarante-cinq secondes au lieu de quarante !'
  ],[]],
  avant:[[
    'Duel ! {a} contre {b}, en « {cat} ». Quarante secondes chacun. Et c’est {a} qui commence. Silence dans la salle…',
    '{a} contre {b}, en « {cat} ». Le chrono ne ment jamais. Prêts ?'
  ],null], // la 2e réplique dépend du type de jeu (ANIM_TYPE)
  fin:[[
    'Et c’est {win} qui l’emporte ! Ce duel est à vous ! Comment vous vous sentez ?',
    'Un duel de patron, {win}. Rien à dire.',
    'Victoire de {win} ! On appelle ça une victoire au mental.'
  ],[
    '{lose}, c’est terminé pour vous ce soir. Mais vous partez la tête haute. Une dernière déclaration ?',
    'Un tonnerre d’applaudissements pour {lose} !',
    '{lose}, vous êtes éliminé, mais vous gardez un rôle essentiel : supporter officiel. Choisissez votre camp.'
  ]],
  // Plateau allumé, avant « Lancer le tirage » (story 7.1) : l'animateur présente les joueurs.
  attente:[[
    '{nb} candidats, {nb} catégories, un seul vainqueur ! Avant le premier duel, présentons nos joueurs.',
    'Le plateau est allumé, les candidats sont à leur place. Faisons les présentations : chacun dit son prénom et sa catégorie !',
    'Regardez-les bien : dans quelques minutes, ils ne se parleront plus. Présentez-vous, candidats !'
  ],[
    'Votre catégorie : bonne nouvelle ou catastrophe ?',
    'Sur une échelle de 1 à 10, à quel point êtes-vous mauvais perdant ?',
    'Votre stratégie ce soir : attaquer tout le monde ou vous faire oublier dans votre coin ?',
    'Si vous gagnez ce soir, à qui dédiez-vous la victoire ?',
    'Quand tout le monde est présenté, lancez le tirage : le hasard désigne le premier attaquant.'
  ]],
  // Spécialistes (story 9.1) : remplace la 2e réplique de l'attente quand des joueurs ont une catégorie attribuée.
  // {spec} = « Léa en « Animaux » et Papa en « Les sigles » ».
  specialistes:[[
    'Et ce soir, nous avons des spécialistes : {spec}. Les attaquer chez eux, c’est du courage… ou de l’inconscience !',
    'Attention, il y a des experts sur le plateau : {spec}. On ne les défie pas sur leur terrain sans réfléchir !',
    'Nos spécialistes ont révisé, paraît-il : {spec}. Qui osera aller les chercher ?'
  ]],
  tirage:[[
    'Le hasard va désigner notre prochain joueur… Tirage…',
    'Le hasard fait bien les choses. Parfois.'
  ],[
    'Qui sera le prochain à attaquer ? Les paris sont ouverts !'
  ]],
  sacre:[[
    'Mesdames et messieurs, le carreau a un maître… ou une maîtresse ! {win}, vous êtes le grand vainqueur de Sur le carreau ! Un discours ? Des excuses à vos victimes ?'
  ],[
    'Merci à nos candidats, merci à notre arbitre, et merci au public. Revanche dans cinq minutes pour ceux qui ont des comptes à régler !'
  ]]
},
"anim.type":{
  photo:['Une photo va apparaître. Vous la reconnaissez, vous la dites. Ouvrez grand les yeux.'],
  emoji:['Des petits dessins, à vous de les déchiffrer. Ceux qui envoient des emojis toute la journée sont avantagés. Ou pas.'],
  trous:['Il manque des lettres. Votre cerveau, lui, ne doit rien manquer.'],
  indices:['Plusieurs indices à l’écran, une seule réponse. Jouez les détectives.'],
  melange:['Les lettres ont fait la fête toute la nuit, elles sont dans le désordre. Remettez-les en place.'],
  envers:['Un titre célèbre, mais chaque mot a été remplacé par son contraire. « Départ vers le passé »… Retour vers le futur ! À vous.'],
  // Association (story 8.1) : {consigne} = consigne de la catégorie (ou du type), sans majuscule, avec sa ponctuation finale
  // (« donnez la capitale. », « que veut dire ce sigle ? »).
  assoc:['Un mot va apparaître, et la règle est simple : {consigne} Pas le temps de réfléchir !'],
  silhouette:['Une forme va apparaître à l’écran : c’est un pays, vu du ciel, sans aucun nom. À vous de le reconnaître !']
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
    ['p','Pendant les cartes « Comment jouer » sur l’écran, ou juste avant la première partie.'],
    ['q','Le principe est simple. Chacun a sa case et sa catégorie.'],
    ['q','Quand c’est votre tour, vous attaquez un voisin, une case qui touche la vôtre, sur le côté, pas en diagonale. Et attention, le piège : on joue dans la catégorie de celui qu’on attaque. Vous voulez prendre la case de votre petite sœur ? Il faudra jouer sur son terrain.'],
    ['q','Le duel : chacun a 40 secondes. Une image ou un mot apparaît, le premier répond à voix haute. Bonne réponse ? La main passe à l’autre, et c’est son chrono qui tourne. Vous séchez ? Dites « Passé » : on vous montre la réponse, mais ça vous coûte 3 secondes. Celui dont le chrono tombe à zéro a perdu.'],
    ['q','Le gagnant prend toutes les cases du perdant. Et ensuite, il choisit : il attaque encore, ou il retourne sur le sol et le hasard désigne le prochain joueur.'],
    ['q','Enfin, la case d’or : gagnez trois duels d’affilée et vous gagnez 5 secondes de bonus, à utiliser quand vous voulez dans un duel suivant. Mais si vous retournez sur le sol, votre série repart à zéro. À vous de voir si vous êtes plutôt fourmi ou cigale.']]],
  ['3. Présenter les candidats',[
    ['q','Sur la case en haut à gauche, voici [prénom], dont la catégorie est [catégorie]. [Prénom], une question simple : sur une échelle de 1 à 10, à quel point êtes-vous mauvais perdant ?'],
    ['p','Questions brise-glace à piocher :'],
    ['ul',['Votre stratégie ce soir : attaquer tout le monde ou vous faire oublier dans votre coin ?','Qui, dans cette pièce, avez-vous envie d’éliminer en premier ? Vous avez le droit de mentir.','Votre catégorie, c’est [catégorie] : bonne nouvelle ou catastrophe ?','Si vous gagnez ce soir, à qui dédiez-vous la victoire ?','Votre cri de victoire, on peut l’entendre maintenant, pour l’ambiance ?','Quel est votre super-pouvoir caché : mémoire d’éléphant, rapidité de guépard, ou mauvaise foi olympique ?','(Pour un enfant) Tu as déjà battu tes parents à un jeu ? Ce soir, ça va recommencer ?','(Pour un adulte) Vous sentez la pression face à [enfant], qui a révisé toute la semaine ?']],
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
    ['ul',['Série de bonnes réponses : « Ça va vite, ça va très vite ! », « Ping, pong, ping, pong ! », « Ils sont chauds ce soir ! »','Sur un « Passé » : « Ouh, trois secondes qui s’envolent… », « Pas de honte à passer. Enfin, un petit peu quand même. »','Chrono au rouge : « Attention, ça devient rouge, ça devient chaud ! », « Cinq secondes… vous entendez le tic-tac ? »','Le niveau monte : « On monte d’un niveau ! Fini l’échauffement. », « Là, ça commence à piquer. »']]]],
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
    ['ul',['Sur le carreau, on ne pleure pas. Ou alors en silence.','Un territoire, ça se gagne, ça se perd, ça se reprend.','La catégorie de l’autre, c’est toujours plus dur que la sienne.','Le chrono ne ment jamais.','Vous avez la main… et le stress qui va avec.','Le hasard fait bien les choses. Parfois.','On applaudit le courage, on applaudit le talent, et on applaudit aussi quand on ne comprend pas ce qui s’est passé.']]]],
  ['12. La clôture',[
    ['q','C’est la fin de cette partie de Sur le carreau. Merci à nos candidats, merci à notre arbitre, et merci au public, qui a crié juste ce qu’il fallait. Revanche dans cinq minutes pour ceux qui ont des comptes à régler ! Bonne soirée à tous… et à bientôt sur le carreau !']]]
],
// Aide (js/aide.js) et aide à l’animation (js/animation.js) : textes hors des blocs
"aide.cartes.aria":"Comment jouer : carte {i} sur {n}",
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
