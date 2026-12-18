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
// Finale (story 16.1, js/finale.js) : carton de la TV, choix de la régie et du panneau « Détails »
"fin.titre":"Finale",
"fin.deux":"Deux manches gagnantes",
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
"regie.voir.moins":"Voir moins",
"regie.voir.autres":"Voir les {n} autres",
"regie.fermer.liste":"Fermer la liste",
"regie.joueurs.masquer":"Masquer les joueurs",
"regie.joueurs":"Joueurs et spécialités",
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
    ['p','Pendant la préparation de la partie, ou juste avant la première partie.'],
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
},
/* Anglais britannique (story 13.4, epic E13) : interface de l'écran et de la régie, aide, consignes des types.
   Mêmes clés que fr. Orthographe britannique (colour, favourite) ; vocabulaire du jeu : board (plateau), tile (case),
   golden tile (case d'or), referee (arbitre), control (régie), draw (tirage), « Back to the tiles » (retourner sur le
   sol), Pass (Passé). Nom anglais « On the Tiles » (story 13.9 : logo-en.webp, titre de la page, répliques), avec le sous-titre. Répliques et script
   de l'animateur (anim, anim.type, anim.script, anim.spec) adaptés pour un animateur britannique en story 13.8, pas
   traduits mot à mot. Restent en français, faute d'édition Pro en anglais : anim.pro, anim.prenom, anim.script.pro.*. */
en:{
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
"prep.mode.duel":"Two-player duel",
"lancement.ecran":"Start-up on the screen",
"lancement.funky.long":"Funky (intro and sound)",
"prep.joueur1":"Player 1",
"prep.joueur2":"Player 2",
"prep.categorie":"Category",
"prep.taille":"Grid size",
"prep.categories":"Categories for this game",
"prep.tirage":"🎲 New draw",
"prep.ajouter":"Add…",
"prep.completer":"Fill at random",
"prep.retirer":"Remove at random",
"prep.noms":"Enter the names",
"prep.editeur":"✏️ Create my categories (missing letters, photos, clues)",
"prep.credits":"📷 Photo credits",
"prep.telephone":"📱 Set up from the phone",
"duel.demarrer":"Start the duel",
"regie.connecter":"Connect the control",
"retour.grille":"Back to the grid",
"fin.titre":"Final",
"fin.deux":"Best of three rounds",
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
"duel.niveau":"Level {niveau} · {nom} to answer",
"duel.remporte":"wins the duel!",
"duel.bilan":"{a}: {na}. {b}: {nb}.",
"duel.prend.case":" {a} takes {b}'s tile.",
"duel.prend.cases":" {a} takes {b}'s {n} tiles.",
"duel.or.gagne":" {nom} wins the golden tile: +{s} s to use at the start of a later duel.",
"duel.cetait":"It was: {rep} (−3 s)",
"duel.passe.band":"Pass · {nom} −3 s",
"spec.aria":"{nom}'s category",
"spec.raz":"Set everyone back to random",
"spec.raz.note":"All players are on random.",
"liaison.ok":"Link between devices: active",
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
"spec.attribuee.retiree":"{cat} given to {nom}, {out} removed.",
"spec.hasard":"{nom} is back on random.",
"spec.hasard.reste":"{nom} is back on random ({cat} stays in the game).",
"avert.peu":"only {nb}, some may come back during the duel",
"avert.drapeaux":"flags show as letters on Windows",
"prep.aucune":"No category chosen.",
"prep.retirer.aria":"Remove {cat}",
"prep.retirer.spec.aria":"Remove {cat}, {nom}'s speciality",
"spec.retiree":"{cat} removed: {nom} is back on random.",
"prep.manque":"{nb} missing for a {taille} grid: add some below or click “Fill at random”.",
"prep.trop":"{nb} too many for a {taille} grid: remove {n} (✕) or click “Remove at random”.",
"prep.impossible.manque":"Can't start: {nb} missing.",
"prep.impossible.trop":"Can't start: {nb} too many.",
"prep.ajouter.titre":"Add a category",
"prep.complete":"The grid is full: remove a category to add another.",
"prep.ajouter.aria":"Add {cat}, {nb}",
"prep.ajouter.avert.aria":"Add {cat}, {nb}; warning: {avert}",
"prep.toutes":"All the categories are already chosen.",
"prep.tirage.note":"New draw: {nb}.",
"prep.tirage.note.spec":"New draw: {nb} ({ns} kept).",
"prep.tirage.note.specs":"New draw: {nb} ({ns} kept).",
"prep.ajoutee":"{nb} added at random.",
"prep.ajoutees":"{nb} added at random.",
"prep.retiree":"{nb} removed at random.",
"prep.retirees":"{nb} removed at random.",
"prep.commencer":"Start the game",
"prep.lancer.duel":"Start the duel",
"prep.lead.grille":"One player per tile, each with their own category. Duels are played out loud and judged by a referee: the winner takes the loser's tiles and challenges a neighbour, until only one player is left.",
"prep.lead.duel":"A two-player duel, out loud, judged by a referee: name the pictures as fast as you can. Each correct answer passes the turn to your opponent, and whoever's time runs out loses.",
"prep.taille.option":"{taille} ({n} players)",
"prep.taille.option.peu":"{taille} ({n} players): not enough categories",
"prep.erreur.pro":"No categories in the Pro edition: the file packs/pro.js is missing or empty.",
"prep.erreur":"The categories couldn't be loaded: the file categories.js is missing or empty.",
"prep.ajoutee.grille":"{nb} added at random for the {taille} grid.",
"prep.ajoutees.grille":"{nb} added at random for the {taille} grid.",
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
"regie.voir.moins":"Show fewer",
"regie.voir.autres":"Show the other {n}",
"regie.fermer.liste":"Close the list",
"regie.joueurs.masquer":"Hide the players",
"regie.joueurs":"Players and specialities",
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
    'Good evening, everyone. One rule: answer faster than your opponent. One goal: conquer the whole board. Contestants, take your places.'
  ],[
    'The rules: you attack a neighbour, but you play in THEIR category. Forty seconds each; a “Pass” costs three seconds; whoever hits zero is out.',
    'Win three duels in a row and you get the golden tile: five bonus seconds. But going back to the tiles resets your streak. Are you a saver or a spender?',
    'A question for each contestant: on a scale of one to ten, how bad a loser are you?',
    'Your strategy tonight: attack everyone, or keep your head down in your corner?',
    'Who in this room would you most like to knock out first? You’re allowed to lie.',
    'Can we hear your victory cry now, just to get us in the mood?',
    'What’s your hidden superpower: a memory like an elephant, the speed of a cheetah, or world-class cheek?'
  ]],
  choix:[[
    '{ch}, over to you. Your neighbours: {foes}. Take a good look… Which one looks the most nervous?',
    '{ch} has control! Who’s next for the chop: {foes}?',
    '{ch}, who are you going to attack? And remember: you play in the category of the person you attack.'
  ],[
    'No rush, have a think… but not too long.',
    'Personal grudge or clever tactics? We want to know.',
    '{foe1} is doing puppy-dog eyes. Is it working on you, {ch}?',
    'Somebody else’s category always looks harder than your own.'
  ]],
  choixSol:[[
    '{ch}, the big question: do you keep going while you’re on a roll, or go back to the tiles and let fate decide?'
  ],[
    'If they keep going: “Somebody’s hungry! Who’s next on the list?”',
    'If they go back to the tiles: “Very wise. Fate will now choose our next player…”'
  ]],
  or:[[
    'Stop everything! {ch} has just won three duels in a row… and lands the golden tile! Five bonus seconds. Look at that territory: it’s glowing!'
  ],[
    '{ch}, are you saving it for later, or using it straight away?',
    'Everyone wants your golden tile, {ch}. Keep an eye on your neighbours.'
  ]],
  dernier:[[
    'This is it. Only two contestants left on the board: {ch} and {foe1}. Everything you see on that screen goes to one of them. The final duel!',
    'The final duel! {ch} against {foe1}, for the whole board. Is everybody still awake?'
  ],[
    'The audience holds its breath!',
    'Territory: you win it, you lose it, you win it back. But not this time. No second chances.'
  ]],
  defi:[[
    '{foe}, you’re under attack on home turf, in “{cat}”. Any words for your opponent?',
    '{foe}, {ch} is coming for you on your own ground, in “{cat}”. Feeling confident?',
    '{ch} against {foe}, in “{cat}”. {ch}, do you even know what “{cat}” is?'
  ],[
    'A word of intimidation each? Nothing nasty!',
    'Those who are out: hands up for your predictions. Who’s going to win?',
    'You’ve got control… and the nerves that come with it.'
  ]],
  defiOr:[[
    '{orq} brings out the secret weapon: the golden tile! Forty-five seconds instead of forty!'
  ],[]],
  avant:[[
    'Duel! {a} against {b}, in “{cat}”. Forty seconds each. And {a} goes first. Quiet, please…',
    '{a} against {b}, in “{cat}”. The clock never lies. Ready?'
  ],null], // the 2nd line depends on the game type (ANIM_TYPE)
  fin:[[
    'And it’s {win} who takes it! That duel is yours! How are you feeling?',
    'A masterclass, {win}. Nothing more to say.',
    'Victory for {win}! That’s what we call winning on nerve.'
  ],[
    '{lose}, that’s the end of the road for you tonight. But you leave with your head held high. Any last words?',
    'A huge round of applause for {lose}!',
    '{lose}, you’re out, but you still have a vital job: official supporter. Pick your side.'
  ]],
  // Board lit, before “Start the draw” (story 7.1): the host introduces the players.
  attente:[[
    '{nb} contestants, {nb} categories, one winner! Before the first duel, let’s meet our players.',
    'The board is lit and the contestants are in place. Introductions, please: your name and your category!',
    'Take a good look at them: in a few minutes, they won’t be speaking to each other. Contestants, introduce yourselves!'
  ],[
    'Your category: good news or disaster?',
    'On a scale of one to ten, how bad a loser are you?',
    'Your strategy tonight: attack everyone, or keep your head down in your corner?',
    'If you win tonight, who are you dedicating it to?',
    'Once everyone has been introduced, start the draw: fate picks the first attacker.'
  ]],
  // Specialists (story 9.1): {spec} = “Léa on “Animals” and Dad on “Acronyms””.
  specialistes:[[
    'And tonight we have specialists: {spec}. Attacking them on home turf takes courage… or madness!',
    'Careful, there are experts on the board: {spec}. Don’t take them on in their own category without thinking!',
    'Our specialists have been revising, apparently: {spec}. Who’s brave enough to go after them?'
  ]],
  tirage:[[
    'Fate will now choose our next player… Here comes the draw…',
    'Fate knows what it’s doing. Sometimes.'
  ],[
    'Who’ll be next to attack? Place your bets!'
  ]],
  sacre:[[
    'Ladies and gentlemen, the board has a champion! {win}, you are the winner of On the Tiles! A speech? An apology to your victims?'
  ],[
    'Thank you to our contestants, thank you to our referee, and thank you to our audience. Rematch in five minutes for anyone with a score to settle!'
  ]]
},
"anim.type":{
  photo:['A photo is about to appear. You know it, you say it. Eyes peeled.'],
  emoji:['Little pictures, and you have to decode them. Anyone who texts in emojis all day has the edge. Or not.'],
  trous:['Some letters have gone missing. Make sure your brain doesn’t.'],
  indices:['Several clues on screen, just one answer. Time to play detective.'],
  melange:['The letters have been out all night and they’ve come home in a right muddle. Put them back in order.'],
  envers:['A famous title, but every word has been swapped for its opposite. “Front from the Past”… Back to the Future! Over to you.'],
  // {consigne}: the category’s instruction (or the type’s), lower case, with its full stop (“name the baby.”).
  assoc:['A word is about to appear, and the rule is simple: {consigne} No time to think!'],
  silhouette:['A shape is about to appear: it’s a country, seen from above, with no name on it. Can you tell which one?']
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
    ['ul',['Your strategy tonight: attack everyone, or keep your head down in your corner?','Who in this room would you most like to knock out first? You’re allowed to lie.','Your category is [category]: good news or disaster?','If you win tonight, who are you dedicating it to?','Can we hear your victory cry now, just to get us in the mood?','What’s your hidden superpower: a memory like an elephant, the speed of a cheetah, or world-class cheek?','(For a child) Have you ever beaten your mum or dad at a game? Is it going to happen again tonight?','(For a grown-up) Feeling the pressure against [child], who’s been revising all week?']],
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
    ['ul',['A run of correct answers: “It’s quick, it’s very quick!”, “Ping, pong, ping, pong!”, “They’re on fire tonight!”','On a “Pass”: “Ooh, three seconds gone…”, “No shame in passing. Well, a little.”','Clock in the red: “It’s going red, it’s getting hot!”, “Five seconds… can you hear it ticking?”','The level goes up: “Up a level! The warm-up is over.”, “Now it starts to sting.”']]]],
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
    ['ul',['On the tiles, we don’t cry. Or only quietly.','Territory: you win it, you lose it, you win it back.','Somebody else’s category always looks harder than your own.','The clock never lies.','You’ve got control… and the nerves that come with it.','Fate knows what it’s doing. Sometimes.','We applaud courage, we applaud talent, and we applaud when nobody quite knows what just happened.']]]],
  ['12. The close',[
    ['q','That’s the end of this game of On the Tiles. Thank you to our contestants, thank you to our referee, and thank you to our audience, who shouted just the right amount. Rematch in five minutes for anyone with a score to settle! Goodnight, everybody… and see you on the tiles!']]]
],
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
