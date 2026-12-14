/* Sur le carreau : catégories en anglais (epic E13, édition anglaise ; story 13.3, puis lots de contenu 13.5 à 13.7).
   Même format que categories.js : {clé: {label, type, consigne?, items}}. Clés « en_* » obligatoires (une autre clé est
   ignorée avec un avertissement). Chargé par index.html après packs/pro.js, validé par addCats(…, 'famille', 'en') :
   DATA[k].langue = 'en'. Ces catégories ne se jouent que quand l'écran du jeu est en anglais (LANGC), jamais mêlées
   aux catégories françaises. Domaines : les 11 de DOMAINES (categories.js), dans DOM_CAT_EN.
   Contenu relu et validé par Ced dans plans/epic-13-contenu/ (projet claude.ai) : anglais britannique, variantes
   américaines après « | ». Pas de personne vivante ni de marque (mêmes règles qu'en français). */
const CATEGORIES_EN={
  // Capitals (plans/epic-13-contenu/capitals.md, validé le 14/12/2026)
  en_capitales:{label:'Capitals',type:'assoc',consigne:'Name the capital',items:[
    ['France','Paris',1],['Italy','Rome',1],['Spain','Madrid',1],['Germany','Berlin',1],['United Kingdom','London',1],['Japan','Tokyo',1],
    ['Belgium','Brussels',1],['Portugal','Lisbon',1],['Russia','Moscow',1],['Greece','Athens',1],['Ireland','Dublin',1],['China','Beijing|Peking',1],
    ['United States','Washington|Washington DC|Washington, D.C.',2],['Canada','Ottawa',2],['Switzerland','Bern|Berne',2],['Austria','Vienna',2],
    ['Egypt','Cairo',2],['Netherlands','Amsterdam',2],['Mexico','Mexico City',2],['Argentina','Buenos Aires',2],['Morocco','Rabat',2],
    ['Poland','Warsaw',2],['Sweden','Stockholm',2],['Norway','Oslo',2],
    ['Australia','Canberra',3],['Brazil','Brasília|Brasilia',3],['Turkey','Ankara',3],['Denmark','Copenhagen',3],['Finland','Helsinki',3],
    ['Hungary','Budapest',3],['Czech Republic','Prague',3],['India','New Delhi|Delhi',3],['Senegal','Dakar',3],['Algeria','Algiers',3],
    ['New Zealand','Wellington',3],['Tunisia','Tunis',3],
    ['South Korea','Seoul',4],['Peru','Lima',4],['Chile','Santiago',4],['Colombia','Bogotá|Bogota',4],['Romania','Bucharest',4],['Bulgaria','Sofia',4],
    ['Croatia','Zagreb',4],['Iceland','Reykjavík|Reykjavik',4],['Thailand','Bangkok',4],['Kenya','Nairobi',4],['Vietnam','Hanoi',4],['Iran','Tehran',4],
    ['Burkina Faso','Ouagadougou',5],['Kazakhstan','Astana',5],['Mongolia','Ulaanbaatar|Ulan Bator',5],['Slovenia','Ljubljana',5],['Latvia','Riga',5],
    ['Lithuania','Vilnius',5],['Estonia','Tallinn',5],['Bolivia','Sucre|La Paz',5],['Nigeria','Abuja',5],['Pakistan','Islamabad',5],
    ['Myanmar','Naypyidaw|Nay Pyi Taw',5],['Malaysia','Kuala Lumpur',5]
  ]},
  // Opposites (plans/epic-13-contenu/opposites.md, validé le 14/12/2026)
  en_contraires:{label:'Opposites',type:'assoc',consigne:'Give the opposite',items:[
    ['hot','cold',1],['big','small|little',1],['day','night',1],['up','down',1],['open','closed|shut',1],['true','false',1],
    ['full','empty',1],['black','white',1],['fast','slow',1],['young','old',1],['left','right',1],['happy','sad',1],
    ['heavy','light',2],['clean','dirty',2],['rich','poor',2],['easy','hard|difficult',2],['inside','outside',2],['win','lose',2],
    ['buy','sell',2],['switch on','switch off|turn off',2],['enter','exit|leave',2],['long','short',2],['wet','dry',2],['always','never',2],
    ['front','back|behind',3],['friend','enemy|foe',3],['beginning','end|ending',3],['thick','thin',3],['wide','narrow',3],['before','after',3],
    ['present','absent',3],['often','rarely|seldom',3],['accept','refuse|reject',3],['love','hate',3],['early','late',3],['forget','remember',3],
    ['generous','mean|stingy|selfish',4],['brave','cowardly|scared|fearful',4],['optimist','pessimist',4],['major','minor',4],['ancient','modern|new',4],
    ['obey','disobey',4],['increase','decrease|reduce',4],['build','destroy|demolish',4],['attack','defence|defend|defense',4],['maximum','minimum',4],
    ['victory','defeat',4],['careful','careless',4],
    ['temporary','permanent',5],['concave','convex',5],['abstract','concrete',5],['selfless','selfish',5],['verbose','concise|succinct',5],
    ['innate','acquired|learned|learnt',5],['anterior','posterior',5],['exhaustive','partial|incomplete',5],['centrifugal','centripetal',5],
    ['zenith','nadir',5],['synonym','antonym',5],['diurnal','nocturnal',5]
  ]}
};
const DOM_CAT_EN={en_capitales:'geo',en_contraires:'langue'};
