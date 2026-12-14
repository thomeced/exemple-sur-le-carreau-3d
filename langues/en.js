/* Sur le carreau : catégories en anglais (epic E13, édition anglaise ; story 13.3, puis lots de contenu 13.5 à 13.7).
   Même format que categories.js : {clé: {label, type, consigne?, items}}. Clés « en_* » obligatoires (une autre clé est
   ignorée avec un avertissement). Chargé par index.html après packs/pro.js (et après silhouettes.js, pour SILHOUETTES_PAYS_EN, et langues/photos-en.js,
   catégories photo générées par tools/photos-en.py, story 13.6, dont les domaines sont repris dans DOM_CAT_EN), validé par addCats(…, 'famille', 'en') :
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
  ]},
  // Countries in silhouette (plans/epic-13-contenu/countries-in-silhouette.md, validé le 14/12/2026) : mêmes contours que
  // « Pays en silhouette » ; éléments générés dans silhouettes.js (SILHOUETTES_PAYS_EN, champ « en: » de
  // tools/silhouettes/liste.txt). Irlande au niveau 2 et Cuba au niveau 3 ; England n'est pas accepté pour le Royaume-Uni.
  en_pays_silhouette:{label:'Countries in silhouette',type:'silhouette',
    items:typeof SILHOUETTES_PAYS_EN!=='undefined'?SILHOUETTES_PAYS_EN:[]},
  // Jobs in emojis (plans/epic-13-contenu/emoji-jobs.md, validé le 14/12/2026) : mêmes emojis que « Métiers »
  en_metiers:{label:'Jobs in emojis',type:'emoji',items:[
    ['🧑‍🍳','chef|cook',1],['🧑‍⚕️','doctor|GP',1],['👮','police officer|policeman|policewoman|police',1],['🧑‍🚒','firefighter|fireman',1],
    ['🧑‍🏫','teacher',1],['🧑‍🌾','farmer',1],['💇✂️','hairdresser|barber',1],['📮✉️','postman|postwoman|postal worker|postie',1],
    ['🧑‍✈️','pilot',2],['🧑‍🔧','mechanic',2],['🧑‍🎨','painter|artist',2],['💂',"royal guard|King's Guard|Queen's Guard|guardsman|soldier|Beefeater",2],
    ['🧑‍🚀','astronaut',2],['👷','builder|construction worker',2],['🧑‍🎤','singer|pop star',2],['🧑‍💻','programmer|developer|software engineer',2],
    ['🧑‍⚖️','judge',3],['🕵️','detective|spy',3],['🧑‍🔬','scientist|researcher',3],['🤹','juggler|circus performer',3],
    ['🧙','wizard|magician',3],['🦷🧑‍⚕️','dentist',3],['🥖🧑‍🍳','baker',3],['🐶🩺','vet|veterinarian|veterinary surgeon',3],
    ['📷🧑','photographer',4],['🔧🚽','plumber',4],['💡🔌','electrician|sparky',4],['📚🤫','librarian',4],
    ['🌻✂️','gardener',4],['🥩🔪','butcher',4],['🚕🧑','taxi driver|cab driver|cabbie',4],['📐🏠','architect',4],
    ['🐝🍯','beekeeper|apiarist',5],['⌚🔧','watchmaker|clockmaker|horologist',5],['🎻🔨','violin maker|luthier',5],['👞🔨','cobbler|shoemaker',5],
    ['🍷👃','sommelier|wine taster',5],['💊🧑‍⚕️','pharmacist|chemist',5],['🌦️📺','weather presenter|weatherman|weather forecaster|meteorologist',5],['🔭⭐','astronomer',5]
  ]},
  // The human body in emojis (plans/epic-13-contenu/emoji-human-body.md, validé le 14/12/2026) : mêmes emojis que « Corps
  // humain », sauf la chair de poule (🥶🐔 → 🥶🪿, goosebumps ; emoji de 2022, à vérifier sur la TV)
  en_corps:{label:'The human body in emojis',type:'emoji',items:[
    ['👁️','eye|eyes',1],['👂','ear',1],['👃','nose',1],['👄','mouth|lips',1],['🦷','tooth|teeth',1],['🖐️','hand',1],['🦶','foot|feet',1],['🧠','brain',1],
    ['🦴','bone',2],['💪','biceps|muscle|arm',2],['🫀','heart',2],['🫁','lungs|lung',2],['👅','tongue',2],['🦵','leg',2],['😴','sleep|sleeping',2],['🤧','sneeze|sneezing|cold',2],
    ['🩸','blood|drop of blood',3],['👣','footprints|footsteps',3],['🩻','X-ray',3],['💅','nail varnish|nail polish|nails|manicure',3],
    ['🧔','beard',3],['💇','hair|haircut',3],['😓💦','sweat|sweating|perspiration',3],['🤕','injury|bump|bandage|head injury',3],
    ['🦻','hearing aid',4],['🦾','mechanical arm|prosthetic arm|bionic arm|prosthesis',4],['🦿','mechanical leg|prosthetic leg|prosthesis',4],
    ['🥶🪿','goosebumps|goose pimples|goose bumps',4],['🧬','DNA|gene|genes',4],['🦠','germ|virus|bacteria|microbe',4],
    ['💉','injection|jab|vaccine|needle',4],['🩹','plaster|sticking plaster|bandage|Band-Aid',4],
    ['🩸🅰️','blood group|blood type',5],['🦵🔨','reflex|knee-jerk reflex|knee jerk',5],['👁️🎨','colour blindness|color blindness|colour-blind',5],
    ['🫁💨','breathing|breath|respiration',5],['🧬👨‍👩‍👧','heredity|genetics|inheritance',5],['💓📈','pulse|heart rate|heartbeat',5],
    ['🤧🌸','hay fever|allergy',5],['🧠💭','memory|thought|thinking',5]
  ]},
  // Baby animals (plans/epic-13-contenu/baby-animals.md, validé le 14/12/2026) : 60 (40 en français), « baby X » refusé
  en_petits:{label:'Baby animals',type:'assoc',consigne:'Name the baby',items:[
    ['cow','calf',1],['cat','kitten',1],['dog','puppy|pup',1],['horse','foal|colt|filly',1],['sheep','lamb',1],['hen','chick',1],
    ['pig','piglet',1],['lion','cub',1],['duck','duckling',1],['bear','cub',1],['goat','kid',1],['frog','tadpole|froglet',1],
    ['rabbit','kit|kitten|bunny',2],['deer','fawn',2],['goose','gosling',2],['kangaroo','joey',2],['swan','cygnet',2],['fox','cub|kit',2],
    ['owl','owlet',2],['wolf','pup|cub',2],['elephant','calf',2],['whale','calf',2],['tiger','cub',2],['butterfly','caterpillar',2],
    ['eagle','eaglet',3],['seal','pup',3],['donkey','foal',3],['badger','cub',3],['hare','leveret',3],['otter','pup|kit|cub',3],
    ['fish','fry',3],['koala','joey',3],['giraffe','calf',3],['zebra','foal',3],['hippo','calf',3],['camel','calf',3],
    ['salmon','parr|smolt|fry|alevin',4],['ferret','kit',4],['beaver','kit|kitten',4],['rat','pup|kitten',4],['mouse','pup|pinkie',4],['turkey','poult',4],
    ['pigeon','squab',4],['llama','cria',4],['squirrel','kit|kitten',4],['cod','codling',4],['crocodile','hatchling',4],['toad','tadpole|toadlet',4],
    ['hedgehog','hoglet',5],['oyster','spat',5],['peacock','peachick',5],['guinea fowl','keet',5],['partridge','cheeper',5],['platypus','puggle',5],
    ['eel','elver',5],['hawk','eyas',5],['jellyfish','ephyra|polyp',5],['spider','spiderling',5],['newt','eft',5],['louse','nit',5]
  ]},
  // Who wrote…? (plans/epic-13-contenu/who-wrote.md, validé le 14/12/2026) : le nom de famille suffit ; auteurs vivants admis
  // dans la réponse (décision de Ced du 09/12/2026)
  en_auteurs:{label:'Who wrote…?',type:'assoc',consigne:'Name the author of this book',items:[
    ['Harry Potter','J. K. Rowling|Rowling',1],['Romeo and Juliet','William Shakespeare|Shakespeare',1],
    ['Charlie and the Chocolate Factory','Roald Dahl|Dahl',1],['The Lord of the Rings','J. R. R. Tolkien|Tolkien',1],
    ['A Christmas Carol','Charles Dickens|Dickens',1],['The Tale of Peter Rabbit','Beatrix Potter|Potter',1],
    ['Winnie-the-Pooh','A. A. Milne|Milne',1],['The Gruffalo','Julia Donaldson|Donaldson',1],
    ['A Bear Called Paddington','Michael Bond|Bond',1],["Alice's Adventures in Wonderland",'Lewis Carroll|Carroll',1],
    ['The Hound of the Baskervilles','Arthur Conan Doyle|Conan Doyle|Doyle',1],['Hamlet','William Shakespeare|Shakespeare',1],
    ['Oliver Twist','Charles Dickens|Dickens',2],['Pride and Prejudice','Jane Austen|Austen',2],['The Jungle Book','Rudyard Kipling|Kipling',2],
    ['Treasure Island','Robert Louis Stevenson|Stevenson',2],['Matilda','Roald Dahl|Dahl',2],
    ['The Lion, the Witch and the Wardrobe','C. S. Lewis|Lewis',2],['Peter Pan','J. M. Barrie|Barrie',2],['Frankenstein','Mary Shelley|Shelley',2],
    ['Dracula','Bram Stoker|Stoker',2],['Nineteen Eighty-Four','George Orwell|Orwell',2],['The Very Hungry Caterpillar','Eric Carle|Carle',2],
    ['The Hobbit','J. R. R. Tolkien|Tolkien',2],
    ['Animal Farm','George Orwell|Orwell',3],['Jane Eyre','Charlotte Brontë|Brontë|Bronte',3],['Wuthering Heights','Emily Brontë|Brontë|Bronte',3],
    ['Murder on the Orient Express','Agatha Christie|Christie',3],['Robinson Crusoe','Daniel Defoe|Defoe',3],
    ["Gulliver's Travels",'Jonathan Swift|Swift',3],['The Wind in the Willows','Kenneth Grahame|Grahame',3],
    ['Great Expectations','Charles Dickens|Dickens',3],['The Adventures of Tom Sawyer','Mark Twain|Twain',3],
    ['Casino Royale','Ian Fleming|Fleming',3],['Around the World in Eighty Days','Jules Verne|Verne',3],['Les Misérables','Victor Hugo|Hugo',3],
    ['Brave New World','Aldous Huxley|Huxley',4],['Lord of the Flies','William Golding|Golding',4],['Of Mice and Men','John Steinbeck|Steinbeck',4],
    ['To Kill a Mockingbird','Harper Lee|Lee',4],['The Great Gatsby','F. Scott Fitzgerald|Fitzgerald',4],['Emma','Jane Austen|Austen',4],
    ["The Hitchhiker's Guide to the Galaxy",'Douglas Adams|Adams',4],['The Colour of Magic','Terry Pratchett|Pratchett',4],
    ['The Picture of Dorian Gray','Oscar Wilde|Wilde',4],['The Old Man and the Sea','Ernest Hemingway|Hemingway',4],
    ['The Little Prince','Antoine de Saint-Exupéry|Saint-Exupéry|Saint Exupery',4],['Middlemarch','George Eliot|Eliot',4],
    ["Tess of the d'Urbervilles",'Thomas Hardy|Hardy',5],['Mrs Dalloway','Virginia Woolf|Woolf',5],['Ulysses','James Joyce|Joyce',5],
    ['The Canterbury Tales','Geoffrey Chaucer|Chaucer',5],['Paradise Lost','John Milton|Milton',5],
    ['Vanity Fair','William Makepeace Thackeray|Thackeray',5],['Brideshead Revisited','Evelyn Waugh|Waugh',5],['Wolf Hall','Hilary Mantel|Mantel',5],
    ['Atonement','Ian McEwan|McEwan',5],['The Remains of the Day','Kazuo Ishiguro|Ishiguro',5],['Don Quixote','Miguel de Cervantes|Cervantes',5],
    ['Candide','Voltaire',5]
  ]},
  // Opposite titles: Films (plans/epic-13-contenu/opposite-titles-films.md, validé le 14/12/2026) : environ 40 % de films
  // britanniques ; le vrai titre, l'article peut manquer
  en_envers_films:{label:'Opposite titles: Films',type:'envers',items:[
    ['Front to the Past','Back to the Future',1],['Star Peace','Star Wars',1],['Melted','Frozen',1],['Down','Up',1],
    ['The Big Merman','The Little Mermaid',1],['Outside In','Inside Out',1],['Losing Nemo','Finding Nemo',1],['The Lion Queen','The Lion King',1],
    ['Admirable You','Despicable Me',1],['Fire Age','Ice Age',1],['Mission: Possible','Mission: Impossible',1],['Away Together','Home Alone',1],
    ['The Bad, the Good and the Beautiful','The Good, the Bad and the Ugly',2],['The Noise of the Wolves','The Silence of the Lambs',2],
    ["It's a Terrible Death","It's a Wonderful Life",2],['Women in White','Men in Black',2],['The Ordinary Four','Fantastic Four|The Fantastic Four',2],
    ['Day at the Museum','Night at the Museum',2],['Big Men','Little Women',2],['Four Funerals and a Wedding','Four Weddings and a Funeral',2],
    ['Hate Actually','Love Actually',2],['The Feast Games','The Hunger Games',2],['Ugly Man','Pretty Woman',2],['Good Girls','Bad Boys',2],
    ['The Servant of the Rings','The Lord of the Rings',3],['Twice Upon a Time in the East','Once Upon a Time in the West',3],
    ['Defenders of the Found Ark','Raiders of the Lost Ark',3],['The Shortest Night','The Longest Day',3],['Living Poets Society','Dead Poets Society',3],
    ['Losing Public Ryan','Saving Private Ryan',3],['Die and Let Live','Live and Let Die',3],['Found in Translation','Lost in Translation',3],
    ['Many Bad Women','A Few Good Men',3],['None Hate It Cold','Some Like It Hot',3],['The Silence of Noise','The Sound of Music',3],
    ['The First Element','The Fifth Element',3],
    ['Long Separation','Brief Encounter',4],['Ladies Reject Brunettes','Gentlemen Prefer Blondes',4],['The Little Capture','The Great Escape',4],
    ['The Gentleman Appears','The Lady Vanishes',4],['South by Southeast','North by Northwest',4],['Front Door','Rear Window',4],
    ["Dinner at Tiffany's","Breakfast at Tiffany's",4],['The Short Bad Monday','The Long Good Friday',4],['Chariots of Ice','Chariots of Fire',4],
    ['The Empty Monty','The Full Monty',4],['Sound Asleep in Seattle','Sleepless in Seattle',4],
    ["Many Walked Under the Cuckoo's Nest","One Flew Over the Cuckoo's Nest",4],
    ['Stayed Without the Calm','Gone with the Wind',5],['Genesis Later','Apocalypse Now',5],['The First Woman','The Third Man',5],
    ['Cruel Hearts and Coronets','Kind Hearts and Coronets',5],['Sunrise Boulevard','Sunset Boulevard',5],['Low Midnight','High Noon',5],
    ['The Little Wake','The Big Sleep',5],['Friends off a Train','Strangers on a Train',5],['The Found Weekday','The Lost Weekend',5],
    ['Nothing Loud on the Eastern Back','All Quiet on the Western Front',5],['Paths of Shame','Paths of Glory',5],['Putting Down Grandad','Bringing Up Baby',5]
  ]},
  // Scrambled animals (plans/epic-13-contenu/scrambled-animals.md, validé le 14/12/2026) : niveaux d'après la longueur
  // (5 lettres ou moins → 1, 6-7 → 2, 8-9 → 3, 10-11 → 4, 12 et plus → 5), même orthographe au Royaume-Uni et aux États-Unis
  en_vrac_animaux:{label:'Scrambled animals',type:'melange',items:[
    ['tiger',1],['horse',1],['sheep',1],['zebra',1],['lion',1],['bear',1],['mouse',1],['duck',1],['camel',1],['snake',1],['goat',1],['whale',1],
    ['rabbit',2],['monkey',2],['donkey',2],['giraffe',2],['dolphin',2],['penguin',2],['turtle',2],['gorilla',2],['parrot',2],['ostrich',2],['chicken',2],['hamster',2],
    ['elephant',3],['kangaroo',3],['squirrel',3],['crocodile',3],['flamingo',3],['butterfly',3],['tortoise',3],['hedgehog',3],['porcupine',3],['antelope',3],['reindeer',3],['alligator',3],
    ['chimpanzee',4],['salamander',4],['chinchilla',4],['rhinoceros',4],['woodpecker',4],['grasshopper',4],['caterpillar',4],['hummingbird',4],['kingfisher',4],['nightingale',4],['wildebeest',4],['red squirrel',4],
    ['hippopotamus',5],['tyrannosaurus',5],['brontosaurus',5],['praying mantis',5],['hammerhead shark',5],['Komodo dragon',5],['emperor penguin',5],['duck-billed platypus',5],['humpback whale',5],['loggerhead turtle',5],['Tasmanian devil',5],['Highland cattle',5]
  ]},
  // Scrambled sports (plans/epic-13-contenu/scrambled-sports.md, validé le 14/12/2026) : mêmes règles de niveau ;
  // « artistic swimming » plutôt que « synchronised swimming » (une seule orthographe possible)
  en_vrac_sports:{label:'Scrambled sports',type:'melange',items:[
    ['golf',1],['judo',1],['rugby',1],['darts',1],['polo',1],['yoga',1],['chess',1],['pool',1],['sumo',1],['bowls',1],['luge',1],['rally',1],
    ['tennis',2],['boxing',2],['skiing',2],['rowing',2],['hockey',2],['squash',2],['cycling',2],['netball',2],['cricket',2],['surfing',2],['fencing',2],['snooker',2],
    ['football',3],['swimming',3],['handball',3],['climbing',3],['baseball',3],['marathon',3],['triathlon',3],['badminton',3],['lacrosse',3],['canoeing',3],['rounders',3],['wrestling',3],
    ['volleyball',4],['basketball',4],['gymnastics',4],['horse riding',4],['showjumping',4],['table tennis',4],['kickboxing',4],['windsurfing',4],['paragliding',4],['heptathlon',4],['pentathlon',4],['motorsport',4],
    ['weightlifting',5],['skateboarding',5],['snowboarding',5],['trampolining',5],['orienteering',5],['mountaineering',5],['artistic swimming',5],['steeplechase',5],['figure skating',5],['Nordic combined',5],['rhythmic gymnastics',5],['cross-country skiing',5]
  ]}
};
const DOM_CAT_EN=Object.assign({
  en_capitales:'geo',en_pays_silhouette:'geo',en_contraires:'langue',en_metiers:'quotidien',en_corps:'sciences',
  en_petits:'animaux',en_vrac_animaux:'animaux',en_auteurs:'arts',en_envers_films:'cinema',en_vrac_sports:'sport'
},typeof DOM_CAT_PHOTOS_EN!=='undefined'?DOM_CAT_PHOTOS_EN:{}); // catégories photo : domaines de langues/photos-en.js (story 13.6)
