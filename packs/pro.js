/* Édition Pro de « Sur le carreau » (epic E11) : pack de catégories pour une soirée entre collègues.
 *
 * Même format que categories.js (voir l'en-tête de ce fichier), avec trois différences :
 *   - les clés commencent par « pro_ » (une clé sans ce préfixe est ignorée, avec un avertissement) ;
 *   - ces catégories ne servent qu'en édition Pro : elles n'entrent jamais dans l'édition Famille, et inversement ;
 *   - les marques sont autorisées (Jira, Excel, Teams…), décision de Ced du 09/12/2026.
 * Contenu rédigé et validé dans le projet claude.ai « The Floor Hess » (plans/epic-11-contenu/), versé ici :
 * 2 catégories en story 11.2, les 16 catégories texte en story 11.3, les 2 en photos en story 11.5.
 * Domaine : chaque catégorie a un domaine de DOMAINES_PRO dans DOM_CAT_PRO, en bas de ce fichier.
 * Humour sur des métiers et des situations, jamais sur des personnes (ni genre, ni âge, ni origine, ni collègue,
 * entreprise ou client identifiables).
 */
const CATEGORIES_PRO = {
  pro_mail: {
    label: "Le mail passif-agressif",
    type: "assoc",
    consigne: "Complétez le mail",
    items: [
      ["Comme indiqué dans mon précédent…", "mail|message|e-mail", 1],
      ["Merci d'avance pour votre…", "retour|réponse", 1],
      ["Je me permets de vous…", "relancer", 1],
      ["Je reste à votre…", "disposition", 1],
      ["Bien…", "cordialement", 1],
      ["Vous trouverez ci-…", "joint", 1],
      ["Sauf erreur de…", "ma part", 1],
      ["N'hésitez pas si vous avez des…", "questions", 1],
      ["Désolé pour la réponse…", "tardive", 1],
      ["Objet : Petite…", "relance", 1],
      ["Je vous mets en…", "copie", 1],
      ["Pour…, la date limite est demain.", "rappel", 1],
      ["N'hésitez pas à revenir vers…", "moi", 2],
      ["Comme convenu lors de notre dernier…", "échange|point|rendez-vous", 2],
      ["Merci de bien vouloir respecter les…", "délais", 2],
      ["Pour rappel, la deadline était…", "hier", 2],
      ["Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations…", "distinguées", 2],
      ["Votre réponse a dû passer entre les mailles du…", "filet", 2],
      ["Je me permets d'insister, le sujet est…", "urgent", 2],
      ["Je suis surpris de ne pas avoir eu de…", "nouvelles", 2],
      ["Afin d'éviter tout…", "malentendu", 2],
      ["Merci de me tenir…", "informé|au courant", 2],
      ["Je vous transfère pour…", "information|info", 2],
      ["Le présent mail fait…", "suite", 2],
      ["Je fais remonter ce mail en haut de votre…", "boîte|boîte de réception", 3],
      ["Vous trouverez ci-joint, une fois de…", "plus", 3],
      ["Je pars du principe que, sans réponse, c'est…", "validé|OK", 3],
      ["Sans retour d'ici vendredi : qui ne dit mot…", "consent", 3],
      ["Je vous remets mon mail du 3 mars, au cas où il se serait…", "perdu|égaré", 3],
      ["Je ne doute pas que vous l'avez bien…", "reçu|lu", 3],
      ["Je ne suis pas sûr de bien…", "comprendre", 3],
      ["Je me permets de corriger une petite…", "erreur|coquille", 3],
      ["Tout le monde n'ayant visiblement pas lu le compte…", "rendu", 3],
      ["Je reprends les points évoqués, pour que les choses soient…", "claires", 3],
      ["Je fais suite à notre conversation…", "téléphonique", 3],
      ["Suite à notre échange de ce matin, je vous confirme…", "par écrit", 3],
      ["Afin que nous soyons tous sur la même…", "longueur d'onde|page", 4],
      ["Je mets mon N+1 dans la…", "boucle", 4],
      ["Je reviens vers vous sur ce sujet, resté lettre…", "morte", 4],
      ["Je me permets de vous signaler que le délai est…", "dépassé", 4],
      ["Merci pour votre réponse, qui ne répond cependant pas à ma…", "question", 4],
      ["Est-ce que quelqu'un pourrait prendre le…", "lead|sujet", 4],
      ["Comme évoqué à plusieurs…", "reprises", 4],
      ["Bien reçu, je prends…", "note|bonne note", 4],
      ["Je reste dans l'…", "attente", 4],
      ["Je vous laisse en prendre…", "connaissance", 4],
      ["Je voulais m'assurer que mon message n'avait pas fini dans les…", "spams|indésirables", 4],
      ["Veuillez excuser mon…", "insistance", 4],
      ["Je vous saurais gré de bien vouloir me…", "répondre", 5],
      ["Je me permets de porter à votre…", "attention|connaissance", 5],
      ["Le dossier semble s'être enlisé : pourriez-vous m'indiquer où nous en…", "sommes", 5],
      ["Je ne manquerai pas de revenir vers vous en cas de…", "besoin", 5],
      ["Je vous serais reconnaissant de bien vouloir accuser…", "réception", 5],
      ["Je le rappelle ici pour la bonne…", "forme", 5],
      ["Je prends acte de votre…", "silence", 5],
      ["Je le précise à toutes fins…", "utiles", 5],
      ["Je me permets de vous rappeler, si besoin…", "était", 5],
      ["Je vous remercie par avance de votre…", "diligence", 5],
      ["En vous remerciant de l'attention que vous porterez à ma…", "demande|requête", 5],
      ["Sauf avis…", "contraire", 5],
    ]
  },
  pro_bingo: {
    label: "Le bingo du consultant",
    type: "trous",
    items: [
      ["synergie", 1], ["livrable", 1], ["feuille de route", 1], ["valeur ajoutée", 1], ["bienveillance", 1], ["transversal", 1], ["collaboratif", 1], ["innovation", 1], ["performance", 1], ["objectif", 1], ["priorité", 1], ["efficacité", 1],
      ["quick win", 2], ["roadmap", 2], ["levier", 2], ["impact", 2], ["agilité", 2], ["transformation", 2], ["écosystème", 2], ["expérience client", 2], ["gouvernance", 2], ["opportunité", 2], ["résilience", 2], ["alignement", 2],
      ["scalabilité", 3], ["disruptif", 3], ["paradigme", 3], ["holistique", 3], ["proactif", 3], ["cœur de métier", 3], ["mutualisation", 3], ["chaîne de valeur", 3], ["parties prenantes", 3], ["conduite du changement", 3], ["retour sur investissement", 3], ["pain point", 3],
      ["empowerment", 4], ["sérendipité", 4], ["co-construction", 4], ["intelligence collective", 4], ["excellence opérationnelle", 4], ["customer centric", 4], ["time to market", 4], ["socle commun", 4], ["proposition de valeur", 4], ["point de bascule", 4], ["matrice SWOT", 4], ["design thinking", 4],
      ["ubérisation", 5], ["omnicanal", 5], ["phygital", 5], ["glocal", 5], ["entreprise libérée", 5], ["holacratie", 5], ["océan bleu", 5], ["cygne noir", 5], ["growth hacking", 5], ["test and learn", 5], ["coopétition", 5], ["approche bottom-up", 5],
    ]
  },
};

/* Domaines du pack (tirage équilibré, comme DOMAINES de categories.js) : clé → nom affichable. */
const DOMAINES_PRO = {
  humour: "Humour de bureau", bureau: "Vie de bureau", produit: "Produit et agilité",
  dev: "Dev", infra: "Infra et données", design: "Design"
};
const DOM_CAT_PRO = {
  pro_mail: "humour", pro_bingo: "humour"
};
