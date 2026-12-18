/* Sur le carreau : catégories en anglais (epic E13, édition anglaise ; story 13.3, puis lots de contenu 13.5 à 13.7 : 37 catégories texte).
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
  ]},
  // ——— Lot 2 (story 13.7) : brouillons validés par Ced le 14/12/2026 (recommandations « à trancher » retenues) ———
  // Capital cities (plans/epic-13-contenu/world-capitals.md, story 13.7)
  en_capitales_monde:{label:'Capital cities',type:'trous',items:[
    ['London',1],['Paris',1],['Rome',1],['Madrid',1],['Berlin',1],['Dublin',1],['Washington',1],['Tokyo',1],['Moscow',1],['Athens',1],['Edinburgh',1],['Beijing|Peking',1],
    ['Amsterdam',2],['Brussels',2],['Lisbon',2],['Cardiff',2],['Vienna',2],['Prague',2],['Ottawa',2],['Cairo',2],['Canberra',2],['Stockholm',2],['Oslo',2],['Copenhagen',2],
    ['Belfast',3],['Warsaw',3],['Helsinki',3],['Budapest',3],['Bern|Berne',3],['Seoul',3],['Buenos Aires',3],['Mexico City',3],['Bangkok',3],['New Delhi|Delhi',3],['Wellington',3],['Nairobi',3],
    ['Reykjavik',4],['Bucharest',4],['Ankara',4],['Brasilia|Brasília',4],['Lima',4],['Santiago',4],['Bogota|Bogotá',4],['Hanoi',4],['Tehran',4],['Kyiv|Kiev',4],['Rabat',4],['Valletta',4],
    ['Ljubljana',5],['Bratislava',5],['Vilnius',5],['Tallinn',5],['Riga',5],['Montevideo',5],['Asuncion|Asunción',5],['Addis Ababa',5],['Antananarivo',5],['Ouagadougou',5],['Kathmandu',5],['Ulaanbaatar|Ulan Bator',5]
  ]},
  // Towns and cities of the UK (plans/epic-13-contenu/uk-towns-and-cities.md, story 13.7)
  en_villes:{label:'Towns and cities of the UK',type:'trous',items:[
    ['London',1],['Manchester',1],['Liverpool',1],['Birmingham',1],['Edinburgh',1],['Glasgow',1],['Cardiff',1],['Belfast',1],['Bristol',1],['Leeds',1],['Oxford',1],['Cambridge',1],
    ['Newcastle',2],['Sheffield',2],['Nottingham',2],['Brighton',2],['Southampton',2],['Plymouth',2],['Aberdeen',2],['York',2],['Bath',2],['Leicester',2],['Swansea',2],['Blackpool',2],
    ['Portsmouth',3],['Norwich',3],['Canterbury',3],['Exeter',3],['Dundee',3],['Inverness',3],['Coventry',3],['Derby',3],['Stoke-on-Trent|Stoke',3],['Hull|Kingston upon Hull',3],['Bournemouth',3],['Chester',3],
    ['Durham',4],['Lincoln',4],['Winchester',4],['Salisbury',4],['Stirling',4],['Carlisle',4],['Gloucester',4],['Wolverhampton',4],['Sunderland',4],['Middlesbrough',4],['Armagh',4],['Aberystwyth',4],
    ['Shrewsbury',5],['Kidderminster',5],['Loughborough',5],['Peterborough',5],['Scunthorpe',5],['Llandudno',5],['Kirkcaldy',5],['Enniskillen',5],['Lerwick',5],['Stornoway',5],['Penzance',5],['Ely',5]
  ]},
  // Counties of the UK (plans/epic-13-contenu/uk-counties.md, story 13.7)
  en_comtes:{label:'Counties of the UK',type:'trous',items:[
    ['Kent',1],['Yorkshire',1],['Cornwall',1],['Devon',1],['Essex',1],['Surrey',1],['Sussex',1],['Norfolk',1],['Lancashire',1],['Cumbria',1],['Dorset',1],['Somerset',1],
    ['Suffolk',2],['Hampshire',2],['Oxfordshire',2],['Cheshire',2],['Lincolnshire',2],['Wiltshire',2],['Gloucestershire',2],['Durham|County Durham',2],['Northumberland',2],['Berkshire',2],['Derbyshire',2],['Merseyside',2],
    ['Cambridgeshire',3],['Hertfordshire',3],['Buckinghamshire',3],['Nottinghamshire',3],['Staffordshire',3],['Shropshire',3],['Herefordshire',3],['Worcestershire',3],['Warwickshire',3],['Leicestershire',3],['Northamptonshire',3],['Isle of Wight',3],
    ['Bedfordshire',4],['Rutland',4],['Middlesex',4],['Fife',4],['Aberdeenshire',4],['Pembrokeshire',4],['Anglesey|Isle of Anglesey',4],['Gwynedd',4],['Powys',4],['Antrim|County Antrim',4],['Down|County Down',4],['Argyll',4],
    ['Huntingdonshire',5],['Westmorland',5],['Cumberland',5],['Monmouthshire',5],['Ceredigion',5],['Carmarthenshire',5],['Denbighshire',5],['Fermanagh',5],['Tyrone',5],['Kincardineshire',5],['Clackmannanshire',5],['Caithness',5]
  ]},
  // Rivers, seas and mountains (plans/epic-13-contenu/rivers-seas-mountains.md, story 13.7)
  en_geographie:{label:'Rivers, seas and mountains',type:'trous',items:[
    ['Thames',1],['Nile',1],['Amazon',1],['Alps',1],['Himalayas',1],['Mediterranean',1],['Atlantic',1],['Pacific',1],['Everest|Mount Everest',1],['Sahara',1],['Ben Nevis',1],['Loch Ness',1],
    ['Severn',2],['Danube',2],['Rhine',2],['Mississippi',2],['Andes',2],['Kilimanjaro',2],['Etna|Mount Etna',2],['Vesuvius',2],['Snowdon|Yr Wyddfa',2],['Pennines',2],['Seine',2],['North Sea',2],
    ['Ganges',3],['Volga',3],['Baltic',3],['Caribbean',3],['Rockies|Rocky Mountains',3],['Greenland',3],['Madagascar',3],['Fuji|Mount Fuji',3],['Matterhorn',3],['Lake District',3],['Red Sea',3],['Irish Sea',3],
    ['Mekong',4],['Yangtze',4],['Zambezi',4],['Urals|Ural Mountains',4],['Atlas',4],['Gobi',4],['Kalahari',4],['Aconcagua',4],['Titicaca|Lake Titicaca',4],['Caspian|Caspian Sea',4],['Niger',4],['Cairngorms',4],
    ['Orinoco',5],['Yenisei',5],['Brahmaputra',5],['Euphrates',5],['Carpathians',5],['Appalachians',5],['Atacama',5],['Kamchatka',5],['Annapurna',5],['Elbrus',5],['Okavango',5],['Scafell Pike',5]
  ]},
  // Historical figures (plans/epic-13-contenu/historical-figures.md, story 13.7)
  en_histoire:{label:'Historical figures',type:'trous',items:[
    ['Henry VIII',1],['Queen Victoria|Victoria',1],['Elizabeth I',1],['Napoleon',1],['Julius Caesar|Caesar',1],['Cleopatra',1],['Winston Churchill|Churchill',1],['Shakespeare|William Shakespeare',1],['Einstein|Albert Einstein',1],['Christopher Columbus|Columbus',1],['Leonardo da Vinci|da Vinci|Leonardo',1],['Florence Nightingale',1],
    ['William the Conqueror',2],['Joan of Arc',2],['Isaac Newton|Newton',2],['Charles Darwin|Darwin',2],['Gandhi',2],['Abraham Lincoln|Lincoln',2],['Nelson Mandela|Mandela',2],['Martin Luther King',2],['Marie Curie',2],['Captain Cook|James Cook',2],['Guy Fawkes',2],['Admiral Nelson|Horatio Nelson|Nelson',2],
    ['Boudicca|Boadicea',3],['Alfred the Great',3],['Richard the Lionheart',3],['Oliver Cromwell',3],['Anne Boleyn',3],['Walter Raleigh|Sir Walter Raleigh',3],['Francis Drake|Sir Francis Drake',3],['Mary Queen of Scots',3],['Robert the Bruce',3],['Duke of Wellington|Wellington',3],['Emmeline Pankhurst',3],['Genghis Khan',3],
    ['Henry V',4],['Thomas Becket',4],['William Wallace',4],['Bonnie Prince Charlie',4],['Isambard Kingdom Brunel|Brunel',4],['Mary Seacole',4],['Grace Darling',4],['Hannibal',4],['Attila',4],['Charlemagne',4],['Magellan',4],['Galileo',4],
    ['Ethelred|Æthelred',5],['Cnut|Canute',5],['Harold Godwinson|Harold II',5],['Owain Glyndwr|Owain Glyndŵr',5],['Thomas Cromwell',5],['Elizabeth Fry',5],['Simon de Montfort',5],['Eleanor of Aquitaine',5],['Saladin',5],['Suleiman the Magnificent|Suleiman',5],['Ramesses II|Ramesses|Ramses',5],['Peter the Great',5]
  ]},
  // Mythology (plans/epic-13-contenu/mythology.md, story 13.7)
  en_mythologie:{label:'Mythology',type:'trous',items:[
    ['Zeus',1],['Hercules|Heracles',1],['Thor',1],['Medusa',1],['Minotaur',1],['Pegasus',1],['Cupid|Eros',1],['Achilles',1],['Odysseus|Ulysses',1],['Poseidon',1],['Aphrodite',1],['Cyclops',1],
    ['Hera',2],['Athena|Athene',2],['Apollo',2],['Hades',2],['Hermes',2],['Icarus',2],['Pandora',2],['Odin',2],['Loki',2],['Centaur',2],['Sphinx',2],['Cerberus',2],
    ['Dionysus',3],['Ares',3],['Artemis',3],['Perseus',3],['Theseus',3],['Prometheus',3],['Orpheus',3],['Narcissus',3],['Osiris',3],['Anubis',3],['Jason',3],['Atlas',3],
    ['Hephaestus',4],['Hector',4],['Sisyphus',4],['Isis',4],['Demeter',4],['Persephone',4],['Hydra',4],['Chimera',4],['Valhalla',4],['Andromeda',4],['Horus',4],['Bastet',4],
    ['Cronus|Kronos',5],['Uranus|Ouranos',5],['Gaia',5],['Hesperides',5],['Tantalus',5],['Oedipus',5],['Penelope',5],['Ariadne',5],['Daedalus',5],['Charybdis',5],['Freya|Freyja',5],['Quetzalcoatl',5]
  ]},
  // Painters and sculptors (plans/epic-13-contenu/painters-and-sculptors.md, story 13.7)
  en_peintres:{label:'Painters and sculptors',type:'trous',items:[
    ['Picasso',1],['Van Gogh',1],['Monet',1],['Michelangelo',1],['Dali|Dalí',1],['Rembrandt',1],['Turner',1],['Constable',1],['Warhol|Andy Warhol',1],['Frida Kahlo|Kahlo',1],['Lowry',1],['Rodin',1],
    ['Renoir',2],['Matisse',2],['Cezanne|Cézanne',2],['Degas',2],['Manet',2],['Vermeer',2],['Botticelli',2],['Raphael',2],['Klimt',2],['Munch',2],['Magritte',2],['Gainsborough',2],
    ['Gauguin',3],['Goya',3],['Caravaggio',3],['Velazquez|Velázquez',3],['Kandinsky',3],['Toulouse-Lautrec|Lautrec',3],['Seurat',3],['Pollock',3],['Hogarth',3],['Henry Moore|Moore',3],['Rubens',3],['Hokusai',3],
    ['Chagall',4],['Modigliani',4],['Miro|Miró',4],['Mondrian',4],['Bruegel|Brueghel',4],['Durer|Dürer',4],['El Greco',4],['Bosch',4],['Titian',4],['Stubbs',4],['Barbara Hepworth|Hepworth',4],['Francis Bacon|Bacon',4],
    ['Delacroix',5],['Courbet',5],['Pissarro',5],['Giacometti',5],['Holbein',5],['Van Eyck',5],['Schiele',5],['Klee',5],['Rossetti',5],['Millais',5],['William Blake|Blake',5],['Joshua Reynolds|Reynolds',5]
  ]},
  // Cheeses (plans/epic-13-contenu/cheeses.md, story 13.7)
  en_fromages:{label:'Cheeses',type:'trous',items:[
    ['Cheddar',1],['Brie',1],['Camembert',1],['Mozzarella',1],['Parmesan',1],['Feta',1],['Stilton',1],['Edam',1],['Gouda',1],['Halloumi',1],['Red Leicester',1],['Wensleydale',1],
    ['Double Gloucester',2],['Lancashire',2],['Cheshire',2],['Caerphilly',2],['Roquefort',2],['Gruyere|Gruyère',2],['Emmental',2],['Mascarpone',2],['Ricotta',2],['Gorgonzola',2],['Paneer',2],['Manchego',2],
    ['Shropshire Blue',3],['Stinking Bishop',3],['Cornish Yarg|Yarg',3],['Pecorino',3],['Comte|Comté',3],['Raclette',3],['Taleggio',3],['Burrata',3],['Provolone',3],['Reblochon',3],['Fontina',3],['Danish Blue',3],
    ['Dorset Blue Vinney|Blue Vinney',4],['Sage Derby',4],['Swaledale',4],['Single Gloucester',4],['Beaufort',4],['Munster',4],['Epoisses|Époisses',4],['Pont-l\'Eveque|Pont-l\'Évêque',4],['Morbier',4],['Mimolette',4],['Limburger',4],['Tete de Moine|Tête de Moine',4],
    ['Dunlop',5],['Caboc',5],['Cotherstone',5],['Teifi',5],['Lanark Blue',5],['Beenleigh Blue',5],['Chaource',5],['Brillat-Savarin',5],['Valencay|Valençay',5],['Ossau-Iraty',5],['Selles-sur-Cher',5],['Crottin de Chavignol|Crottin',5]
  ]},
  // Puddings and cakes (plans/epic-13-contenu/puddings-and-cakes.md, story 13.7)
  en_desserts:{label:'Puddings and cakes',type:'trous',items:[
    ['trifle',1],['crumble',1],['cheesecake',1],['brownie',1],['tiramisu',1],['scone',1],['pancake',1],['doughnut|donut',1],['cupcake',1],['jelly',1],['mince pie',1],['apple pie',1],
    ['Victoria sponge',2],['Eton mess',2],['sticky toffee pudding',2],['Bakewell tart',2],['Christmas pudding',2],['Swiss roll',2],['rice pudding',2],['banoffee pie',2],['carrot cake',2],['shortbread',2],['flapjack',2],['creme brulee|crème brûlée',2],
    ['spotted dick',3],['jam roly-poly',3],['Battenberg',3],['Eccles cake',3],['Chelsea bun',3],['bread and butter pudding',3],['treacle tart',3],['lemon drizzle',3],['profiteroles',3],['pavlova',3],['Black Forest gateau|Black Forest gâteau|Black Forest cake',3],['millionaire\'s shortbread',3],
    ['summer pudding',4],['knickerbocker glory',4],['Arctic roll',4],['Dundee cake',4],['Simnel cake',4],['bara brith',4],['Welsh cakes',4],['cranachan',4],['syllabub',4],['gooseberry fool',4],['queen of puddings',4],['tarte Tatin',4],
    ['parkin',5],['clootie dumpling',5],['Manchester tart',5],['Sussex pond pudding',5],['Tottenham cake',5],['Sally Lunn|Sally Lunn bun',5],['lardy cake',5],['Bedfordshire clanger',5],['Banbury cake',5],['malt loaf',5],['Bakewell pudding',5],['Sachertorte|Sacher torte',5]
  ]},
  // Anatomy (plans/epic-13-contenu/anatomy.md, story 13.7)
  en_anatomie:{label:'Anatomy',type:'trous',items:[
    ['skull',1],['belly button|navel',1],['wrist',1],['ankle',1],['calf',1],['stomach',1],['eyelid',1],['nostril',1],['jaw',1],['biceps',1],['liver',1],['knee',1],
    ['kneecap|patella',2],['thigh bone|femur',2],['shin bone|shinbone|tibia',2],['vertebra',2],['pelvis',2],['intestine|intestines|gut',2],['tendon',2],['triceps',2],['pupil',2],['eardrum',2],['shoulder blade|scapula',2],['breastbone|sternum',2],
    ['collarbone|clavicle',3],['tailbone|coccyx',3],['cartilage',3],['ligament',3],['retina',3],['spleen',3],['pancreas',3],['diaphragm',3],['oesophagus|esophagus|gullet',3],['humerus',3],['phalanx|phalanges',3],['aorta',3],
    ['fibula',4],['thyroid',4],['radius',4],['ulna',4],['larynx|voice box',4],['windpipe|trachea',4],['cornea',4],['duodenum',4],['gall bladder|gallbladder',4],['appendix',4],['carotid|carotid artery',4],['mandible',4],
    ['pituitary|pituitary gland',5],['hippocampus',5],['cerebellum',5],['sacrum',5],['metacarpal|metacarpus',5],['talus|ankle bone',5],['meniscus',5],['epiglottis',5],['jejunum',5],['alveoli|alveolus',5],['hypothalamus',5],['pylorus',5]
  ]},
  // Music: genres and terms (plans/epic-13-contenu/music-genres-and-terms.md, story 13.7)
  en_musique:{label:'Music: genres and terms',type:'trous',items:[
    ['piano',1],['guitar',1],['drums',1],['violin',1],['song',1],['concert',1],['rock',1],['rap',1],['jazz',1],['opera',1],['chorus',1],['choir',1],
    ['orchestra',2],['symphony',2],['accordion',2],['trumpet',2],['flute',2],['saxophone',2],['reggae',2],['disco',2],['blues',2],['sheet music',2],['karaoke',2],['bagpipes',2],
    ['soprano',3],['tenor',3],['baritone',3],['harmonica',3],['xylophone',3],['metronome',3],['crescendo',3],['tempo',3],['rhythm',3],['melody',3],['harmony',3],['waltz',3],
    ['double bass',4],['harpsichord',4],['oboe',4],['bassoon',4],['octave',4],['arpeggio',4],['staccato',4],['fugue',4],['sonata',4],['minuet',4],['cantata',4],['brass band',4],
    ['pizzicato',5],['glissando',5],['counterpoint',5],['oratorio',5],['madrigal',5],['tessitura',5],['tuning fork',5],['fortissimo',5],['chromatic scale',5],['polyphony',5],['rhapsody',5],['vibrato',5]
  ]},
  // World cities (plans/epic-13-contenu/clues-world-cities.md, story 13.7)
  en_ind_villes:{label:'World cities',type:'indices',items:[
    [['Eiffel Tower','Seine','Capital of France'],'Paris',1],[['Big Ben','Thames','Red double-decker buses'],'London',1],[['Statue of Liberty','Yellow cabs','Central Park'],'New York',1],[['Colosseum','Vatican','Trevi Fountain'],'Rome',1],
    [['Gondolas','Canals','Rialto Bridge'],'Venice',1],[['Castle on an old volcano','Kilts','Capital of Scotland'],'Edinburgh',1],[['Sagrada Família','Las Ramblas','Catalonia'],'Barcelona',1],[['Capital of Japan','Shibuya Crossing','Mount Fuji on the horizon'],'Tokyo',1],
    [['The Beatles','The Mersey','Albert Dock'],'Liverpool',1],[['Hollywood','Film studios','Pacific beaches'],'Los Angeles|LA',1],[['Leaning tower','Tuscany','Square of Miracles'],'Pisa',1],[['Opera house shaped like sails','Harbour Bridge','Australia'],'Sydney',1],
    [['Canals','Bicycles','Anne Frank\'s house'],'Amsterdam',2],[['Red Square','Kremlin','Onion-domed cathedral'],'Moscow',2],[['Christ the Redeemer','Carnival','Copacabana beach'],'Rio de Janeiro|Rio',2],[['Pyramids of Giza at the edge of the city','Nile','Capital of Egypt'],'Cairo',2],
    [['Brandenburg Gate','Wall that fell in 1989','Capital of Germany'],'Berlin',2],[['The Liffey','Trinity College','Capital of Ireland'],'Dublin',2],[['Castle in the city centre','The Senedd on the bay','Capital of Wales'],'Cardiff',2],[['Acropolis','Parthenon','First modern Olympic Games'],'Athens',2],
    [['Duomo','Renaissance','Ponte Vecchio'],'Florence',2],[['Golden Gate','Cable cars','Alcatraz'],'San Francisco',2],[['Forbidden City','Tiananmen Square','Peking duck'],'Beijing|Peking',2],[['Dreaming spires','Bodleian Library','Boat Race against Cambridge'],'Oxford',2],
    [['Bosphorus','Straddles two continents','Once called Constantinople'],'Istanbul',3],[['Hermitage Museum','White nights','Founded by Peter the Great'],'St Petersburg|Saint Petersburg',3],[['Charles Bridge','Astronomical clock','Vltava'],'Prague',3],[['Yellow trams','Tagus','Belém Tower'],'Lisbon',3],
    [['Former imperial capital','Thousands of temples','Gion district'],'Kyoto',3],[['Jemaa el-Fna square','Souks','The Red City'],'Marrakesh|Marrakech',3],[['Tallest tower in the world','Palm-shaped islands','United Arab Emirates'],'Dubai',3],[['Aztecs','Zócalo','Mariachis'],'Mexico City',3],
    [['Western Wall','Dome of the Rock','Church of the Holy Sepulchre'],'Jerusalem',3],[['Roman baths','Royal Crescent','Jane Austen'],'Bath',3],[['Minster','Vikings','The Shambles'],'York',3],[['The Titanic was built here','River Lagan','Capital of Northern Ireland'],'Belfast',3],
    [['Canals','Lace','Venice of the North'],'Bruges',4],[['Mali','Mud-brick mosques','Gateway to the desert'],'Timbuktu',4],[['Tierra del Fuego','The end of the world','Departure point for Antarctica'],'Ushuaia',4],[['Alhambra','Andalusia','Almost the name of a Caribbean island'],'Granada',4],
    [['Mozart\'s birthplace','The Sound of Music','Austria'],'Salzburg',4],[['French Quarter','Jazz','Mouth of the Mississippi'],'New Orleans',4],[['Taj Mahal','Red Fort','India'],'Agra',4],[['Lake Léman','Jet d\'Eau fountain','International organisations'],'Geneva',4],
    [['Former British colony','Skyscrapers','Handed back to China in 1997'],'Hong Kong',4],[['Medieval walled city','Double ramparts','South of France'],'Carcassonne',4],[['Flamenco','Alcázar','Andalusia'],'Seville',4],[['Palace of the Popes','Broken bridge','Theatre festival'],'Avignon',4],
    [['Silk Road','Registan','Uzbekistan'],'Samarkand',5],[['Former Inca capital','Andes','Machu Picchu nearby'],'Cusco|Cuzco',5],[['The blue city','Rif mountains','Morocco'],'Chefchaouen',5],[['Highest capital in the world','Bolivia'],'La Paz',5],
    [['Old Ottoman bridge','Bridge divers','Bosnia'],'Mostar',5],[['Potala Palace','Tibet'],'Lhasa',5],[['Funiculars','Colourful houses','Port in Chile'],'Valparaiso|Valparaíso',5],[['Sulphur baths','Georgia'],'Tbilisi',5],
    [['Royal square','Blue mosques','Iran'],'Isfahan',5],[['Largest medina in the world','Tanneries','Morocco'],'Fez|Fès',5],[['City walls on the Adriatic','Croatia','King\'s Landing in a famous series'],'Dubrovnik',5],[['City-state','Lion with a fish\'s tail','Futuristic gardens'],'Singapore',5]
  ]},
  // Countries (plans/epic-13-contenu/clues-countries.md, story 13.7)
  en_ind_pays:{label:'Countries',type:'indices',items:[
    [['Boot-shaped','Pizza','Rome'],'Italy',1],[['Rising sun','Sushi','Samurai'],'Japan',1],[['Pyramids','Pharaohs','Nile'],'Egypt',1],[['Football','Amazon','Carnival'],'Brazil',1],
    [['Kangaroos','Island continent','Sydney Opera House'],'Australia',1],[['Great Wall','Pandas','Beijing'],'China',1],[['Maple leaf','Maple syrup','Mounties'],'Canada',1],[['Eiffel Tower','Baguettes','Croissants'],'France',1],
    [['Taj Mahal','Ganges','Most populous country in the world'],'India',1],[['Flamenco','Paella','Madrid'],'Spain',1],[['Fifty stars','Statue of Liberty','White House'],'United States|USA|US|America',1],[['Bagpipes','Loch Ness','Haggis'],'Scotland',1],
    [['Acropolis','Islands','Ancient Olympic Games'],'Greece',2],[['Mayan pyramids','Sombrero','Tacos'],'Mexico',2],[['Tulips','Windmills','Clogs'],'Netherlands|Holland',2],[['Chocolate','Four official languages','Neutrality'],'Switzerland',2],
    [['Fjords','Vikings','Northern lights'],'Norway',2],[['Machu Picchu','Llamas','Paddington\'s homeland'],'Peru',2],[['Fado','Salt cod','Great navigators'],'Portugal',2],[['Kiwi','Maori','Haka'],'New Zealand',2],
    [['Tagine','Medinas','Atlas Mountains'],'Morocco',2],[['Safari','Maasai','Nairobi'],'Kenya',2],[['Shamrock','St Patrick\'s Day','Emerald Isle'],'Ireland',2],[['Red dragon on the flag','Daffodils and leeks','Cardiff'],'Wales',2],
    [['Bangkok','Tuk-tuks','Pad thai'],'Thailand',3],[['Waffles','Comic strips','Brussels'],'Belgium',3],[['Baobabs','Lemurs','Big island in the Indian Ocean'],'Madagascar',3],[['Steppe','Yurts','Genghis Khan'],'Mongolia',3],
    [['Tango','Pampas','Patagonia'],'Argentina',3],[['Ha Long Bay','Terraced rice fields','Ho Chi Minh City'],'Vietnam|Viet Nam',3],[['Angkor temples','Mekong','Khmers'],'Cambodia',3],[['Petra','Dead Sea','Wadi Rum desert'],'Jordan',3],
    [['A thousand lakes','Saunas','Lapland'],'Finland',3],[['Everest','Kathmandu','A flag that isn\'t rectangular'],'Nepal',3],[['Volcanoes','Geysers','No army'],'Iceland',3],[['Bosphorus','Cappadocia','Hot-air balloons'],'Turkey|Türkiye',3],
    [['Easter Island','Atacama Desert','A very long, narrow country'],'Chile',4],[['Cigars','Havana','Old American cars'],'Cuba',4],[['Ceylon tea','Teardrop-shaped island','Colombo'],'Sri Lanka',4],[['Atolls','Indian Ocean','Malé'],'Maldives',4],
    [['Dracula','Carpathians','Bucharest'],'Romania',4],[['Coffee','Two oceans','Bogotá'],'Colombia',4],[['Rugby','End of apartheid','Cape Town'],'South Africa',4],[['Pierogi','Kraków','Warsaw'],'Poland',4],
    [['Dalmatia','Red and white chequerboard','Dubrovnik'],'Croatia',4],[['Goulash','Danube','Budapest'],'Hungary',4],[['Uyuni salt flat','La Paz','Lake Titicaca'],'Bolivia',4],[['Carthage','Djerba','Jasmine'],'Tunisia',4],
    [['Gross National Happiness','Himalayas','Dragon on the flag'],'Bhutan',5],[['Birthplace of coffee','Lucy','Addis Ababa'],'Ethiopia',5],[['Vaduz','Between Switzerland and Austria','No airport'],'Liechtenstein',5],[['Mountain kingdom','Completely surrounded by South Africa','Maseru'],'Lesotho',5],
    [['Samarkand','Former Soviet republic'],'Uzbekistan',5],[['Montevideo','Between Argentina and Brazil'],'Uruguay',5],[['Landlocked','Mekong','Vientiane'],'Laos',5],[['Mount Ararat','Yerevan'],'Armenia',5],
    [['Ouagadougou','African film festival'],'Burkina Faso',5],[['Galápagos','Crossed by the line it is named after'],'Ecuador',5],[['Tallinn','Northernmost Baltic state'],'Estonia',5],[['Red dunes','Namib Desert','Windhoek'],'Namibia',5]
  ]},
  // Films (plans/epic-13-contenu/clues-films.md, story 13.7)
  en_ind_films:{label:'Films',type:'indices',items:[
    [['Ocean liner','Iceberg','Sank in 1912'],'Titanic',1],[['Lion cub','Savannah','Uncle who betrays his brother'],'The Lion King',1],[['Young wizard','Lightning-bolt scar','School of magic'],'Harry Potter|Harry Potter and the Philosopher\'s Stone|Harry Potter and the Sorcerer\'s Stone',1],[['Two sisters','Ice powers','Talking snowman'],'Frozen',1],
    [['Clownfish','A father searches for his son','Coral reef'],'Finding Nemo|Nemo',1],[['Theme park','Dinosaurs brought back to life','Island'],'Jurassic Park',1],[['Toys that come to life','Cowboy','Space ranger'],'Toy Story',1],[['Visitor from the stars','Flying bicycle','He wants to phone home'],'E.T.|E.T. the Extra-Terrestrial',1],
    [['Green ogre','Talking donkey','Princess to rescue'],'Shrek',1],[['Mowgli','Baloo the bear','Shere Khan the tiger'],'The Jungle Book',1],[['Little yellow creatures','Goggles','Looking for an evil master'],'Minions',1],[['Bear from darkest Peru','Marmalade sandwiches','London railway station'],'Paddington',1],
    [['Rat','Kitchen','Paris restaurant'],'Ratatouille',2],[['Shark','Beach','Police chief'],'Jaws',2],[['Time-travelling car','1955','Mad scientist'],'Back to the Future',2],[['Ruby slippers','Yellow brick road','Scarecrow'],'The Wizard of Oz',2],
    [['Distant moon','Blue-skinned giants','Sacred tree'],'Avatar',2],[['Ring to destroy','Hobbits','Mount Doom'],'The Lord of the Rings',2],[['Mexico','Day of the Dead','Guitar'],'Coco',2],[['Family of superheroes','Red costumes','Stretchy arms'],'The Incredibles',2],
    [['Flying umbrella','Chimney sweeps','A spoonful of sugar'],'Mary Poppins',2],[['Red racing car','Route 66','Rusty tow truck'],'Cars',2],[['Plasticine','Inventor and his dog','Cheese'],'Wallace & Gromit|Wallace and Gromit',2],[['Lightsabers','Jedi','Death Star'],'Star Wars',2],
    [['Cannibal psychiatrist','Young FBI agent','Serial killer'],'The Silence of the Lambs',3],[['Dreams within dreams','Spinning top','Planting an idea'],'Inception',3],[['Red pill or blue pill','Virtual world','Dodging bullets in slow motion'],'The Matrix',3],[['Mafia family','Horse\'s head','An offer he can\'t refuse'],'The Godfather',3],
    [['Chickens','Escape from a farm','Pie machine'],'Chicken Run',3],[['Miner\'s son','Ballet','Strike in County Durham'],'Billy Elliot',3],[['Travel bookshop','Portobello Road','Hollywood star'],'Notting Hill',3],[['Greek island','ABBA songs','Three possible fathers'],'Mamma Mia!|Mamma Mia',3],
    [['Divorced dad','Disguised as a Scottish nanny','San Francisco'],'Mrs Doubtfire',3],[['Boy left behind at Christmas','Two burglars','Booby traps'],'Home Alone',3],[['Ghosts','Proton packs','Giant marshmallow man'],'Ghostbusters',3],[['Ancient Rome','General turned slave','Arena'],'Gladiator',3],
    [['Black hole','Planet covered in water','Cornfields'],'Interstellar',4],[['Western','Gold hidden in a cemetery','Three men'],'The Good, the Bad and the Ugly',4],[['Factory','Giant cogs','Worker tightening bolts'],'Modern Times',4],[['Philadelphia boxer','Museum steps','Punching sides of beef'],'Rocky',4],
    [['Spaceship','Creature bursting out of a chest','Lieutenant Ripley'],'Alien',4],[['Isolated hotel in winter','Hedge maze','Writer losing his mind'],'The Shining',4],[['Boy who sees ghosts','Child psychologist','Twist at the end'],'The Sixth Sense',4],[['Night-time taxi','New York','Vietnam veteran'],'Taxi Driver',4],
    [['Edinburgh','"Choose life"','The worst toilet in Scotland'],'Trainspotting',4],[['Gold bullion robbery','Turin traffic jam','Coach hanging over a cliff'],'The Italian Job',4],[['Zombies','North London','Hiding in the pub'],'Shaun of the Dead',4],[['Motel','Shower scene','Stuffed mother'],'Psycho',4],
    [['Newspaper tycoon','Last word: "Rosebud"'],'Citizen Kane',5],[['Morocco during the war','American bar','Letters of transit'],'Casablanca',5],[['City of the future','Robot woman','German silent film'],'Metropolis',5],[['Rocket in the Moon\'s eye','Film from 1902'],'A Trip to the Moon|Le Voyage dans la Lune',5],
    [['Barnsley schoolboy','Kestrel'],'Kes',5],[['Desert','Arab revolt','British officer in white robes'],'Lawrence of Arabia',5],[['Two out-of-work actors','Cottage in the Lake District','"We\'ve gone on holiday by mistake"'],'Withnail and I|Withnail & I',5],[['Nuclear bomb','War room','Riding the bomb like a rodeo'],'Dr. Strangelove|Dr Strangelove',5],
    [['Spy chase across Scotland','Forth Bridge','Mr Memory'],'The 39 Steps|The Thirty-Nine Steps',5],[['Scottish island','Shipwreck','Cargo of whisky'],'Whisky Galore!|Whisky Galore',5],[['Scottish island','Pagan festival','Police sergeant'],'The Wicker Man',5],[['Monolith','HAL the computer','Apes'],'2001: A Space Odyssey|2001',5]
  ]},
  // TV shows and cartoons (plans/epic-13-contenu/clues-tv-shows.md, story 13.7)
  en_ind_series:{label:'TV shows and cartoons',type:'indices',items:[
    [['Yellow family','Springfield','Doughnuts'],'The Simpsons|Simpsons',1],[['Sponge','Pineapple under the sea','Bikini Bottom'],'SpongeBob SquarePants|SpongeBob',1],[['Little pink pig','Muddy puddles','Little brother George'],'Peppa Pig|Peppa',1],[['Rescue puppies','Ryder','Adventure Bay'],'Paw Patrol',1],
    [['Cat and mouse','Chases','Frying pans'],'Tom and Jerry',1],[['Cowardly dog','Van','Unmasked ghosts'],'Scooby-Doo|Scooby',1],[['Pikachu','Trainer','Gotta catch \'em all'],'Pokémon|Pokemon',1],[['Blue heeler puppy','Brisbane','Little sister Bingo'],'Bluey',1],
    [['Black and white cat','Greendale','Red van'],'Postman Pat',1],[['Blue engine','Island of Sodor','The Fat Controller'],'Thomas the Tank Engine|Thomas & Friends|Thomas',1],[['Tubby custard','Baby in the sun','Four colourful creatures'],'Teletubbies',1],[['Teddy bear','Small green car with a padlock','Hardly says a word'],'Mr Bean',1],
    [['Little blue creatures','Mushroom houses','Gargamel'],'The Smurfs|Smurfs',2],[['Six friends','Central Perk café','New York'],'Friends',2],[['Time Lord','TARDIS','Daleks'],'Doctor Who',2],[['Pontypandy','Fire engine Jupiter','Norman Price'],'Fireman Sam',2],
    [['"Can we fix it?"','Scoop the digger','Wendy'],'Bob the Builder',2],[['1980s','The Upside Down','Girl with powers'],'Stranger Things',2],[['Detective','Baker Street','Dr Watson'],'Sherlock|Sherlock Holmes',2],[['Iron Throne','Dragons','Winter is coming'],'Game of Thrones',2],
    [['Torquay hotel','Spanish waiter Manuel','"Don\'t mention the war"'],'Fawlty Towers',2],[['Peckham','Yellow three-wheeled van','Del Boy'],'Only Fools and Horses',2],[['Frog','Pig','Theatre'],'The Muppet Show|The Muppets|Muppets',2],[['Badges','Children\'s magazine show','"Here\'s one I made earlier"'],'Blue Peter',2],
    [['Boy with a quiff','White dog','Captain Haddock'],'Tintin|The Adventures of Tintin',3],[['Chemistry teacher','New Mexico desert','Camper van'],'Breaking Bad',3],[['Plane crash','Mysterious island','Hatch'],'Lost',3],[['Detective','Raincoat','"Just one more thing"'],'Columbo',3],
    [['Frozen delivery boy','Year 3000','Bender the robot'],'Futurama',3],[['Gifted boy','Three brothers','Bossy mother'],'Malcolm in the Middle|Malcolm',3],[['Deadly children\'s games','Green tracksuits','Korea'],'Squid Game',3],[['Dalí masks','Red jumpsuits','Royal Mint of Spain'],'Money Heist|La Casa de Papel',3],
    [['Yorkshire estate','The Crawleys','Upstairs, downstairs'],'Downton Abbey',3],[['Baldrick','A cunning plan','From the Middle Ages to the trenches'],'Blackadder',3],[['Home Guard','Walmington-on-Sea','"Don\'t panic!"'],'Dad\'s Army',3],[['Secret-agent mouse','Penfold the hamster','Baron Greenback'],'Danger Mouse',3],
    [['Laura Palmer','FBI agent','Cherry pie'],'Twin Peaks',4],[['Number 6','The Village','Giant white ball'],'The Prisoner',4],[['Advertising agency','1960s','New York'],'Mad Men',4],[['Limping doctor','Diagnoses','Team of young doctors'],'House|Dr House|House M.D.',4],
    [['Four elements','Monk with a blue arrow'],'Avatar: The Last Airbender|Avatar',4],[['Birmingham','Razor-blade caps','Family gang'],'Peaky Blinders',4],[['Technology','Stand-alone episodes','Screens'],'Black Mirror',4],[['Seven magic balls','Boy with a monkey\'s tail','Kamehameha'],'Dragon Ball',4],
    [['Wimbledon Common','Recycling rubbish','Great Uncle Bulgaria'],'The Wombles|Wombles',4],[['Saggy old cloth cat','Emily\'s shop','Mice and the mouse organ'],'Bagpuss',4],[['AC-12','Bent coppers','"Now we\'re sucking diesel"'],'Line of Duty',4],[['Gadgets','Helicopter hat','Dr Claw'],'Inspector Gadget',4],
    [['Pink knitted creatures','Small blue moon','The Soup Dragon'],'The Clangers|Clangers',5],[['British spies','Bowler hat and umbrella','Emma Peel'],'The Avengers',5],[['Space odyssey','Little robot Nono','Gods of Olympus'],'Ulysses 31',5],[['Esteban','The Golden Condor','Medallions'],'The Mysterious Cities of Gold',5],
    [['London comprehensive school','Tucker Jenkins','"Just Say No"'],'Grange Hill',5],[['Dougal the dog','Zebedee','Florence'],'The Magic Roundabout',5],[['Firemen Pugh, Pugh, Barney McGrew…','Town clock','Windy Miller\'s neighbours'],'Trumpton',5],[['International Rescue','Tracy Island','Puppets'],'Thunderbirds',5],
    [['Secret agents','Train','Gadgets in the Wild West'],'The Wild Wild West',5],[['Mr Spoon','A moon made of a button'],'Button Moon',5],[['Zippy','George','Bungle'],'Rainbow',5],[['Cowboy faster than his shadow','The Daltons','Jolly Jumper'],'Lucky Luke',5]
  ]},
  // Characters from books and tales (plans/epic-13-contenu/clues-characters.md, story 13.7)
  en_ind_personnages:{label:'Characters from books and tales',type:'indices',items:[
    [['Glass slipper','Pumpkin turned into a coach','The prince\'s ball','Midnight','Stepmother and stepsisters'],'Cinderella',1],[['Basket for grandma','Girl walking through the woods','Wolf in disguise','Grandmother\'s bed','What big teeth you have!'],'Little Red Riding Hood|Red Riding Hood',1],[['Orphan raised by his aunt and uncle','Cupboard under the stairs','Round glasses','Hogwarts','Broomstick'],'Harry Potter|Harry',1],[['Poisoned apple','Seven dwarfs','Magic mirror','Jealous queen','Glass coffin'],'Snow White',1],
    [['Wooden puppet','Nose that grows','Liar','Geppetto','Talking cricket'],'Pinocchio',1],[['Boy who won\'t grow up','Neverland','Tinker Bell','Captain Hook','He can fly'],'Peter Pan',1],[['White rabbit in a hurry','Rabbit hole','Mad Hatter','Queen of Hearts','Wonderland'],'Alice',1],[['Spindle','Asleep for a hundred years','Fairy left off the guest list','Castle covered in briars','Woken by a prince'],'Sleeping Beauty|Aurora|Briar Rose',1],
    [['Bear from darkest Peru','Marmalade sandwiches','Duffel coat','Railway station','The Brown family'],'Paddington|Paddington Bear',1],[['Bear of very little brain','Honey','Hundred Acre Wood','Piglet','Christopher Robin'],'Winnie-the-Pooh|Pooh|Pooh Bear',1],[['Girl who loves books','Miss Honey','Miss Trunchbull','Moves things with her eyes','Roald Dahl'],'Matilda',1],[['Chocolate factory','Golden tickets','Oompa-Loompas','Top hat','Roald Dahl'],'Willy Wonka|Wonka',1],
    [['Man-cub','Raised by wolves','Baloo the bear','Bagheera the panther'],'Mowgli',2],[['Three bears','Porridge too hot','Little bed','Golden-haired girl'],'Goldilocks',2],[['Magic lamp','Genie','Cave','One Thousand and One Nights'],'Aladdin',2],[['Woodcutter','Forty thieves','"Open, Sesame!"','Brother Cassim'],'Ali Baba',2],
    [['Detective','Pipe and magnifying glass','Dr Watson','Conan Doyle'],'Sherlock Holmes|Sherlock|Holmes',2],[['Knight of the Sorrowful Face','Windmills mistaken for giants','Squire Sancho Panza','Cervantes'],'Don Quixote',2],[['Shipwrecked','Lilliputians','Tied down by tiny people','Jonathan Swift'],'Gulliver|Lemuel Gulliver',2],[['Castaway on an island','Man Friday','Twenty-eight years alone','Daniel Defoe'],'Robinson Crusoe|Crusoe',2],
    [['Wager at the Reform Club','Valet Passepartout','Eighty days','Jules Verne'],'Phileas Fogg|Fogg',2],[['Submarine Nautilus','Twenty thousand leagues','Mysterious commander','Jules Verne'],'Captain Nemo|Nemo',2],[['Toad Hall','Motor cars','Ratty and Mole','The Wind in the Willows'],'Mr Toad|Toad',2],[['Mr McGregor\'s garden','Blue jacket','Flopsy, Mopsy and Cottontail','Beatrix Potter'],'Peter Rabbit',2],
    [['Bell-ringer','Hunchback','In love with Esmeralda'],'Quasimodo',3],[['Count from Transylvania','Castle','Drinks blood'],'Dracula|Count Dracula',3],[['Very strong girl','Red pigtails','Lifts her own horse'],'Pippi Longstocking|Pippi',3],[['Boy from the Mississippi','Fence to whitewash','Friend of Huckleberry Finn'],'Tom Sawyer',3],
    [['Orphan','Swiss Alps','Grandfather in a chalet'],'Heidi',3],[['Ship\'s cook','Wooden leg','Parrot called Captain Flint'],'Long John Silver|John Silver|Silver',3],[['Bloodstained key','Forbidden room','Wives who disappeared'],'Bluebeard',3],[['Daughter of the sea king','Swaps her voice for legs','Sea witch'],'The Little Mermaid|Little Mermaid|Ariel',3],
    [['Miser','Christmas ghosts','"Bah! Humbug!"'],'Ebenezer Scrooge|Scrooge',3],[['Workhouse orphan','Gang of pickpockets','"Please, sir, I want some more"'],'Oliver Twist|Oliver',3],[['Made by a scientist','Body stitched together','Mary Shelley'],'Frankenstein\'s monster|Frankenstein|the monster',3],[['Pemberley','Proud bachelor','Elizabeth Bennet'],'Mr Darcy|Darcy|Fitzwilliam Darcy',3],
    [['Prisoner in the Château d\'If','Abbé Faria\'s treasure','Revenge under a count\'s title'],'Edmond Dantès|Dantès|The Count of Monte Cristo|Monte Cristo',4],[['Mocked in the farmyard','A hard winter','Becomes a swan'],'The Ugly Duckling|Ugly Duckling',4],[['London doctor','Potion','Turns into a cruel man at night'],'Dr Jekyll|Jekyll|Mr Hyde',4],[['Whaling captain','Leg made from a whale\'s jawbone','Obsessed with a white whale'],'Captain Ahab|Ahab',4],
    [['Former convict','The bishop\'s candlesticks','Cosette'],'Jean Valjean|Valjean',4],[['Gascon musketeer','Athos, Porthos and Aramis','The queen\'s diamonds'],'D\'Artagnan',4],[['Jilted bride','Stopped clocks','Rotting wedding cake'],'Miss Havisham',4],[['Foundling','Yorkshire moors','Love for Catherine Earnshaw'],'Heathcliff',4],
    [['Orphan governess','Mr Rochester','The madwoman in the attic'],'Jane Eyre',4],[['Naive young man','Tutor Pangloss','"We must cultivate our garden"'],'Candide',4],[['Pickpocket','Fagin\'s gang','Top hat'],'The Artful Dodger|Artful Dodger|Jack Dawkins',4],[['Lawyer in Alabama','Defends a black man in court','Father of Scout'],'Atticus Finch|Atticus',4],
    [['Country doctor\'s wife','Poisons herself with arsenic'],'Emma Bovary|Madame Bovary|Bovary',5],[['Russian aristocrat','Throws herself under a train'],'Anna Karenina|Karenina',5],[['Kills a man on a beach in Algiers','Indifferent to his mother\'s death'],'Meursault',5],[['Gentleman thief','The Hollow Needle at Étretat'],'Arsène Lupin|Lupin',5],
    [['Paris street urchin','Barricade'],'Gavroche',5],[['"Ever so \'umble"','Clerk to Mr Wickfield'],'Uriah Heep',5],[['Ambitious orphan','Vanity Fair'],'Becky Sharp|Rebecca Sharp',5],[['Dairymaid at Talbothays','Angel Clare'],'Tess|Tess Durbeyfield',5],
    [['The club named after him','Sam Weller'],'Mr Pickwick|Pickwick|Samuel Pickwick',5],[['His valet Jeeves','The Drones Club'],'Bertie Wooster|Wooster',5],[['Portrait that grows old for him','Oscar Wilde'],'Dorian Gray|Dorian',5],[['Born in Newgate prison','Daniel Defoe'],'Moll Flanders|Moll',5]
  ]},
  // Scrambled countries (plans/epic-13-contenu/scrambled-countries.md, story 13.7)
  en_vrac_pays:{label:'Scrambled countries',type:'melange',items:[
    ['Italy',1],['China',1],['Japan',1],['Spain',1],['India',1],['Chile',1],['Peru',1],['Cuba',1],['Wales',1],['Egypt',1],['Kenya',1],['Nepal',1],
    ['France',2],['Greece',2],['Mexico',2],['Canada',2],['Brazil',2],['Sweden',2],['Norway',2],['Poland',2],['Russia',2],['Turkey',2],['Ireland',2],['Morocco',2],
    ['Scotland',3],['Portugal',3],['Thailand',3],['Colombia',3],['Cambodia',3],['Bulgaria',3],['Argentina',3],['Australia',3],['Indonesia',3],['Venezuela',3],['Singapore',3],['Lithuania',3],
    ['New Zealand',4],['Switzerland',4],['South Africa',4],['South Korea',4],['Netherlands',4],['Philippines',4],['Madagascar',4],['Luxembourg',4],['Bangladesh',4],['Afghanistan',4],['Mozambique',4],['Kazakhstan',4],
    ['United States',5],['United Kingdom',5],['Northern Ireland',5],['Liechtenstein',5],['Turkmenistan',5],['Czech Republic',5],['Dominican Republic',5],['Papua New Guinea',5],['Equatorial Guinea',5],['Trinidad and Tobago',5],['United Arab Emirates',5],['Bosnia and Herzegovina',5]
  ]},
  // Scrambled food (plans/epic-13-contenu/scrambled-food.md, story 13.7)
  en_vrac_cuisine:{label:'Scrambled food',type:'melange',items:[
    ['bread',1],['pizza',1],['pasta',1],['salad',1],['soup',1],['cake',1],['toast',1],['honey',1],['gravy',1],['curry',1],['scone',1],['chips',1],
    ['butter',2],['cheese',2],['sausage',2],['crumpet',2],['trifle',2],['custard',2],['biscuit',2],['pancake',2],['crumble',2],['haggis',2],['noodles',2],['chicken',2],
    ['sandwich',3],['porridge',3],['flapjack',3],['marmalade',3],['chocolate',3],['spaghetti',3],['croissant',3],['mushroom',3],['dumpling',3],['meatballs',3],['coleslaw',3],['cranberry',3],
    ['cheesecake',4],['mayonnaise',4],['gingerbread',4],['shortbread',4],['strawberry',4],['hot cross bun',4],['cottage pie',4],['bread sauce',4],['treacle tart',4],['fish fingers',4],['cauliflower',4],['jelly beans',4],
    ['fish and chips',5],['black pudding',5],['jacket potato',5],['beans on toast',5],['Welsh rarebit',5],['bubble and squeak',5],['apple crumble',5],['toad in the hole',5],['Cornish pasty',5],['chicken tikka masala',5],['Yorkshire pudding',5],['sticky toffee pudding',5]
  ]},
  // Opposite titles: Books and tales (plans/epic-13-contenu/opposite-titles-books.md, story 13.7)
  en_envers_livres:{label:'Opposite titles: Books and tales',type:'envers',items:[
    ['The Big Prince','The Little Prince',1],['The Slightly Full Caterpillar','The Very Hungry Caterpillar',1],['The Tiny Crocodile','The Enormous Crocodile',1],['Black Snow and the Seven Giants','Snow White and the Seven Dwarfs|Snow White',1],
    ['The Three Big Pigs','The Three Little Pigs',1],['Big Green Walking Hood','Little Red Riding Hood',1],['The Pretty Duckling','The Ugly Duckling',1],['The Gingerbread Woman','The Gingerbread Man',1],
    ['Where the Tame Things Are','Where the Wild Things Are',1],['The Little Unfriendly Dwarf','The BFG|The Big Friendly Giant',1],['The Dog out of the Hat','The Cat in the Hat',1],['Alice in Boringland','Alice in Wonderland|Alice\'s Adventures in Wonderland',1],
    ['The Desert Book','The Jungle Book',2],['The Dreadful Witch of Oz','The Wonderful Wizard of Oz|The Wizard of Oz',2],['Rubbish Island','Treasure Island',2],['The Public Garden','The Secret Garden',2],
    ['James and the Tiny Peach','James and the Giant Peach',2],['Ordinary Mrs Fox','Fantastic Mr Fox',2],['The Wizards','The Witches',2],['Oliver Straight','Oliver Twist',2],
    ['The Pauper and the Watermelon','The Princess and the Pea',2],['The Peasant\'s Old Clothes','The Emperor\'s New Clothes',2],['Twenty Thousand Leagues Above the Land','Twenty Thousand Leagues Under the Sea|Twenty Thousand Leagues Under the Seas',2],['Around the Street in Eighty Nights','Around the World in Eighty Days|Around the World in 80 Days',2],
    ['A Midwinter Day\'s Nightmare','A Midsummer Night\'s Dream',3],['Small Disappointments','Great Expectations',3],['White Beast','Black Beauty',3],['The Lenders','The Borrowers',3],
    ['The Unknown Five','The Famous Five',3],['Danny, the Loser of the World','Danny, the Champion of the World|Danny the Champion of the World',3],['Cowardly Old World','Brave New World',3],['Human Town','Animal Farm',3],
    ['Of Cats and Women','Of Mice and Men',3],['Journey to the Edge of the Sky','Journey to the Centre of the Earth|Journey to the Center of the Earth',3],['The Young Woman and the Land','The Old Man and the Sea',3],['The Railway Adults','The Railway Children',3],
    ['Humility and Open-Mindedness','Pride and Prejudice',4],['Nonsense and Insensibility','Sense and Sensibility',4],['Peace and War','War and Peace',4],['Little Ado About Everything','Much Ado About Nothing',4],
    ['As You Hate It','As You Like It',4],['The Calm','The Tempest',4],['The Geniuses','The Twits',4],['Easy Times','Hard Times',4],
    ['The Generous Dwarf','The Selfish Giant',4],['The Sad Pauper','The Happy Prince',4],['One Hundred Years of Company','One Hundred Years of Solitude',4],['The Beginnings of the Night','The Remains of the Day',4],
    ['Good Deed and Reward','Crime and Punishment',5],['Hell Found','Paradise Lost',5],['Things Come Together','Things Fall Apart',5],['Close to the Calm Individual','Far from the Madding Crowd',5],
    ['The Wilding of the Sweetheart','The Taming of the Shrew',5],['Nothing\'s Bad That Starts Badly','All\'s Well That Ends Well',5],['The Irrelevance of Being Frivolous','The Importance of Being Earnest',5],['Warm Discomfort Farm','Cold Comfort Farm',5],
    ['The New Indifference Shop','The Old Curiosity Shop',5],['Cheerful House','Bleak House',5],['The Grapes of Calm','The Grapes of Wrath',5],['Still Depths','Wuthering Heights',5]
  ]},
  // Opposite titles: Songs (plans/epic-13-contenu/opposite-titles-songs.md, story 13.7)
  en_envers_chansons:{label:'Opposite titles: Songs',type:'envers',items:[
    ['Twinkle, Twinkle, Big Star','Twinkle, Twinkle, Little Star',1],['Sad Birthday to You','Happy Birthday to You|Happy Birthday',1],['London Bridge Is Rising Up','London Bridge Is Falling Down',1],['Baa, Baa, White Sheep','Baa, Baa, Black Sheep',1],
    ['Noisy Day','Silent Night',1],['Tomorrow','Yesterday',1],['First Christmas','Last Christmas',1],['Hold It Back','Let It Go',1],
    ['There Goes the Moon','Here Comes the Sun',1],['Sitting King','Dancing Queen',1],['We Wish You a Miserable Christmas','We Wish You a Merry Christmas',1],['Young MacDonald Lost a Farm','Old MacDonald Had a Farm|Old MacDonald',1],
    ['Purple Submarine','Yellow Submarine',2],['Do Start Me Later','Don\'t Stop Me Now',2],['Nowhere Under the Rainbow','Somewhere Over the Rainbow|Over the Rainbow',2],['I Will Perish','I Will Survive',2],
    ['Boys Just Want to Be Bored','Girls Just Want to Have Fun',2],['An Easy Night\'s Day','A Hard Day\'s Night',2],['Nothing I Want for Christmas Is Me','All I Want for Christmas Is You',2],['Do Worry, Be Sad','Don\'t Worry, Be Happy',2],
    ['We Are the Losers','We Are the Champions',2],['Sour Caroline','Sweet Caroline',2],['Downtown Boy','Uptown Girl',2],['Goodbye, Hello','Hello, Goodbye',2],
    ['Mrs Darkside','Mr Brightside',3],['Sour Adult of Yours','Sweet Child o\' Mine|Sweet Child of Mine',3],['Villains','Heroes',3],['Death on Venus','Life on Mars|Life on Mars?',3],
    ['Lifesaver King','Killer Queen',3],['Hate Me Rough','Love Me Tender',3],['Nothing You Want Is Hate','All You Need Is Love',3],['The Short and Straight Road','The Long and Winding Road',3],
    ['Miserable Xmas Nobody','Merry Xmas Everybody',3],['True Story of Old York','Fairytale of New York',3],['Always Gonna Take You Down','Never Gonna Give You Up',3],['Leavin\' Dead','Stayin\' Alive',3],
    ['Do Look Forward in Joy','Don\'t Look Back in Anger',4],['You\'re Already Sitting','I\'m Still Standing',4],['I\'m a Doubter','I\'m a Believer',4],['Heartmend Motel','Heartbreak Hotel',4],
    ['Lift to Hell','Stairway to Heaven',4],['Earth Normality','Space Oddity',4],['Over Relaxation','Under Pressure',4],['Tunnel Under Calm Land','Bridge Over Troubled Water',4],
    ['Away for Bad','Back for Good',4],['Front to White','Back to Black',4],['Scrub It White','Paint It Black',4],['Walking Down This Valley','Running Up That Hill',4],
    ['Died to Walk','Born to Run',5],['With a Big Hindrance from Your Enemies','With a Little Help from My Friends',5],['I Missed Him Sitting Here','I Saw Her Standing There',5],['Waterloo Sunrise','Waterloo Sunset',5],
    ['Let Me Sleep After You Stop-Stop','Wake Me Up Before You Go-Go',5],['Rare Person','Common People',5],['City Flat','Country House',5],['Sweet Bitter Cacophony','Bitter Sweet Symphony',5],
    ['I Can Get Some Frustration','(I Can\'t Get No) Satisfaction|Satisfaction',5],['Radio Saved the Video Nobody','Video Killed the Radio Star',5],['Complicatedly the Worst','Simply the Best|The Best',5],['Bad Stillness','Good Vibrations',5]
  ]},
  // Films in emojis (plans/epic-13-contenu/emoji-films.md, story 13.7)
  en_films:{label:'Films in emojis',type:'emoji',items:[
    ['🦈','Jaws',1],['❄️👸','Frozen',1],['🦁👑','The Lion King',1],['🐠🔍','Finding Nemo|Nemo',1],
    ['🚢🧊','Titanic',1],['🧸🤠','Toy Story',1],['👽📞','E.T.|E.T. the Extra-Terrestrial',1],['🕷️🕸️','Spider-Man|Spiderman',1],
    ['💍🧙','The Lord of the Rings',2],['🍫🏭','Charlie and the Chocolate Factory|Willy Wonka',2],['🏠🎈','Up',2],['🧞🏜️','Aladdin',2],
    ['🌹🕯️','Beauty and the Beast',2],['⚡👓','Harry Potter',2],['⭐⚔️','Star Wars',2],['🚗⚡','Cars',2],
    ['🦖🏝️','Jurassic Park|Jurassic World',3],['🐼🥋','Kung Fu Panda',3],['💀🚢','Pirates of the Caribbean',3],['🕶️💊','The Matrix',3],
    ['🦍🏙️','King Kong',3],['🌪️👠','The Wizard of Oz',3],['💀🎸','Coco',3],['🐜👑','A Bug\'s Life',3],
    ['🐀🍲','Ratatouille',4],['🐯🌊','Life of Pi',4],['👹🚪','Monsters, Inc.|Monsters Inc',4],['🧊🐿️','Ice Age',4],
    ['👻🚫','Ghostbusters',4],['🦇🃏','Batman|The Dark Knight',4],['🧜‍♀️🐚','The Little Mermaid',4],['🐉🧒','How to Train Your Dragon',4],
    ['🥁🎷','Whiplash',5],['🛸🌾','Signs',5],['🏔️🤠','Brokeback Mountain',5],['🐧💃','Happy Feet',5],
    ['🐦🐦🐦','The Birds',5],['🌌🛰️','Gravity',5],['⏰🐊','Peter Pan',5],['🍫🏃','Forrest Gump',5]
  ]},
  // Video games in emojis (plans/epic-13-contenu/emoji-video-games.md, story 13.7)
  en_jeux:{label:'Video games in emojis',type:'emoji',items:[
    ['🍄','Super Mario|Mario',1],['⛏️','Minecraft',1],['🟡👻','Pac-Man|Pacman',1],['🧱','Tetris',1],
    ['🐦🐷','Angry Birds',1],['🏎️🍌','Mario Kart',1],['⚽🎮','FIFA|EA FC|EA Sports FC',1],['⚡🔴','Pokémon|Pokemon',1],
    ['🧝🗡️','Zelda|The Legend of Zelda',2],['🦔💨','Sonic|Sonic the Hedgehog',2],['🍬','Candy Crush',2],['🧟🌱','Plants vs. Zombies|Plants vs Zombies',2],
    ['🦝🏝️','Animal Crossing',2],['🚀🔴','Among Us',2],['🏃🚇','Subway Surfers',2],['💃🕺','Just Dance',2],
    ['🚗🚓','GTA|Grand Theft Auto',3],['🦍🛢️','Donkey Kong',3],['👾','Space Invaders',3],['⚽🚗','Rocket League',3],
    ['🐔🛣️','Crossy Road',3],['🐍🍎','Snake',3],['🐤🟩','Flappy Bird',3],['🎸🎮','Guitar Hero',3],
    ['🏓','Pong',4],['🐺⚔️','The Witcher|Witcher',4],['🌀🔫','Portal',4],['🌾🎣','Stardew Valley',4],
    ['😈🔥','Diablo',4],['🐛💣','Worms',4],['⚰️🗺️','Tomb Raider',4],['🥋👊','Street Fighter',4],
    ['🐹🪂','Lemmings',5],['🐸🚗','Frogger',5],['🏰⚔️','Age of Empires',5],['✋🦶','Rayman',5],
    ['🤴🏜️','Prince of Persia',5],['🗡️🦅','Assassin\'s Creed',5],['🔚🧚','Final Fantasy',5],['🏠💎','The Sims|Sims',5]
  ]},
  // Celebrations in emojis (plans/epic-13-contenu/emoji-celebrations.md, story 13.7)
  en_fetes:{label:'Celebrations in emojis',type:'emoji',items:[
    ['🎂','birthday cake|cake',1],['🎄','Christmas tree',1],['🎃','pumpkin|jack-o\'-lantern|Halloween',1],['🎁','present|gift',1],
    ['🎈','balloon',1],['🎉','party popper|party|confetti',1],['🎆','fireworks|firework',1],['🎅','Father Christmas|Santa|Santa Claus',1],
    ['🕯️','candle',2],['🥂','cheers|toast|champagne|champagne glasses',2],['🍾','bottle of champagne|champagne|bubbly',2],['🐣','chick|Easter chick',2],
    ['💐','bouquet|bunch of flowers|flowers',2],['🪅','piñata|pinata',2],['🐰🥚','Easter|Easter bunny|Easter eggs',2],['🥞🍋','Pancake Day|Shrove Tuesday|pancakes',2],
    ['🧨','firecracker|banger',3],['🏮','lantern|paper lantern|Chinese lantern',3],['💒💍','wedding',3],['💘🌹','Valentine\'s Day',3],
    ['🎓📜','graduation',3],['🎭','masks|theatre|carnival',3],['🔥🎆','Bonfire Night|Guy Fawkes Night|Fireworks Night',3],['🤡📅','April Fools\' Day|April Fool\'s Day|April Fool',3],
    ['🪔','Diwali|diya|oil lamp',4],['🎐','wind chime',4],['🧧','Chinese New Year|Lunar New Year|red envelope',4],['🐉🥁','dragon dance',4],
    ['🕎','Hanukkah|Chanukah|menorah',4],['🍀🎩','St Patrick\'s Day|Saint Patrick\'s Day',4],['🌙🕌','Ramadan|Eid',4],['🥊📦','Boxing Day',4],
    ['🎑','moon festival|moon-viewing|Tsukimi',5],['🎏','carp streamers|koinobori|Children\'s Day',5],['🎋','Tanabata|wishing tree',5],['🎍','kadomatsu|Japanese New Year decoration',5],
    ['💀🌼','Day of the Dead|Día de los Muertos',5],['🌈🎨','Holi|festival of colours',5],['🍺🥨','Oktoberfest|beer festival',5],['🦃🍂','Thanksgiving',5]
  ]},
  // Demonyms (plans/epic-13-contenu/demonyms.md, story 13.7)
  en_habitants:{label:'Demonyms',type:'assoc',consigne:'Name the people from here',items:[
    ['France','French|Frenchman|Frenchwoman|French people',1],['Italy','Italian|Italians',1],['Spain','Spanish|Spaniard|Spaniards',1],['Germany','German|Germans',1],
    ['Scotland','Scottish|Scot|Scots|Scotsman|Scotswoman',1],['Wales','Welsh|Welshman|Welshwoman',1],['England','English|Englishman|Englishwoman',1],['Ireland','Irish|Irishman|Irishwoman',1],
    ['London','Londoner|Londoners',1],['Japan','Japanese',1],['United States','American|Americans',1],['China','Chinese',1],
    ['Canada','Canadian|Canadians',2],['Australia','Australian|Australians|Aussie|Aussies',2],['New Zealand','New Zealander|New Zealanders|Kiwi|Kiwis',2],['Greece','Greek|Greeks',2],
    ['Portugal','Portuguese',2],['Brazil','Brazilian|Brazilians',2],['Mexico','Mexican|Mexicans',2],['Netherlands','Dutch|Dutchman|Dutchwoman',2],
    ['Belgium','Belgian|Belgians',2],['Switzerland','Swiss',2],['Paris','Parisian|Parisians',2],['New York','New Yorker|New Yorkers',2],
    ['Denmark','Danish|Dane|Danes',3],['Sweden','Swedish|Swede|Swedes',3],['Finland','Finnish|Finn|Finns',3],['Poland','Polish|Pole|Poles',3],
    ['Norway','Norwegian|Norwegians',3],['Philippines','Filipino|Filipina|Filipinos',3],['Iceland','Icelandic|Icelander|Icelanders',3],['Thailand','Thai|Thais',3],
    ['Cornwall','Cornish',3],['Liverpool','Liverpudlian|Liverpudlians|Scouser|Scousers',3],['Newcastle','Geordie|Geordies|Novocastrian',3],['Moscow','Muscovite|Muscovites',3],
    ['Manchester','Mancunian|Mancunians|Manc',4],['Glasgow','Glaswegian|Glaswegians',4],['Birmingham','Brummie|Brummies|Brummy',4],['Aberdeen','Aberdonian|Aberdonians',4],
    ['Dundee','Dundonian|Dundonians',4],['Cyprus','Cypriot|Cypriots',4],['Monaco','Monegasque|Monégasque',4],['Madagascar','Malagasy',4],
    ['Bangladesh','Bangladeshi|Bangladeshis',4],['Madrid','Madrileño|Madrileno|Madrilenian',4],['Sydney','Sydneysider|Sydneysiders',4],['Venice','Venetian|Venetians',4],
    ['Oxford','Oxonian|Oxonians',5],['Cambridge','Cantabrigian|Cantabrigians',5],['Plymouth','Plymothian|Plymothians',5],['Halifax','Haligonian|Haligonians',5],
    ['Isle of Man','Manx|Manxman|Manxwoman',5],['Sunderland','Mackem|Mackems',5],['Lancashire','Lancastrian|Lancastrians',5],['Shetland','Shetlander|Shetlanders',5],
    ['Edinburgh','Edinburgher|Edinburghers',5],['Hamburg','Hamburger|Hamburgers',5],['Naples','Neapolitan|Neapolitans',5],['Florence','Florentine|Florentines',5]
  ]},
  // Acronyms (plans/epic-13-contenu/acronyms.md, story 13.7)
  en_sigles:{label:'Acronyms',type:'assoc',consigne:'Say what it stands for',items:[
    ['UK','United Kingdom',1],['EU','European Union',1],['UN','United Nations',1],['NHS','National Health Service',1],
    ['MP','Member of Parliament',1],['UFO','Unidentified Flying Object',1],['DIY','Do It Yourself',1],['PE','Physical Education',1],
    ['ASAP','As Soon As Possible',1],['PS','Postscript|Post scriptum',1],['ID','Identification|Identity',1],['TV','Television',1],
    ['RSVP','Répondez s\'il vous plaît|Please reply',2],['PTO','Please Turn Over',2],['FAQ','Frequently Asked Questions',2],['DNA','Deoxyribonucleic Acid',2],
    ['GP','General Practitioner',2],['OAP','Old Age Pensioner',2],['VIP','Very Important Person',2],['CV','Curriculum Vitae',2],
    ['MOT','Ministry of Transport|Ministry of Transport test',2],['A&E','Accident and Emergency',2],['PIN','Personal Identification Number',2],['USA','United States of America',2],
    ['NATO','North Atlantic Treaty Organisation|North Atlantic Treaty Organization',3],['WHO','World Health Organisation|World Health Organization',3],['VAT','Value Added Tax',3],['GCSE','General Certificate of Secondary Education',3],
    ['RAF','Royal Air Force',3],['RNLI','Royal National Lifeboat Institution',3],['MRI','Magnetic Resonance Imaging',3],['GDP','Gross Domestic Product',3],
    ['AWOL','Absent Without Leave',3],['ETA','Estimated Time of Arrival',3],['PAYE','Pay As You Earn',3],['UV','Ultraviolet',3],
    ['UNESCO','United Nations Educational, Scientific and Cultural Organization|Organisation',4],['UNICEF','United Nations Children\'s Fund|United Nations International Children\'s Emergency Fund',4],['OPEC','Organization of the Petroleum Exporting Countries|Organisation of the Petroleum Exporting Countries',4],['IMF','International Monetary Fund',4],
    ['NASA','National Aeronautics and Space Administration',4],['AIDS','Acquired Immune Deficiency Syndrome|Acquired Immunodeficiency Syndrome',4],['NGO','Non-Governmental Organisation|Non-Governmental Organization',4],['RSPCA','Royal Society for the Prevention of Cruelty to Animals',4],
    ['DVLA','Driver and Vehicle Licensing Agency',4],['HMRC','His Majesty\'s Revenue and Customs|Her Majesty\'s Revenue and Customs',4],['QED','Quod erat demonstrandum',4],['CCTV','Closed-Circuit Television',4],
    ['LASER','Light Amplification by Stimulated Emission of Radiation',5],['RADAR','Radio Detection and Ranging',5],['SCUBA','Self-Contained Underwater Breathing Apparatus',5],['CERN','Conseil européen pour la recherche nucléaire|European Organization for Nuclear Research|European Council for Nuclear Research',5],
    ['HTML','HyperText Markup Language',5],['URL','Uniform Resource Locator',5],['NB','Nota bene',5],['OBE','Officer of the Order of the British Empire',5],
    ['RSPB','Royal Society for the Protection of Birds',5],['GMT','Greenwich Mean Time',5],['NIMBY','Not In My Back Yard',5],['TARDIS','Time And Relative Dimension In Space|Time And Relative Dimensions In Space',5]
  ]},
  // Finish the saying (plans/epic-13-contenu/finish-the-saying.md, story 13.7)
  en_expressions:{label:'Finish the saying',type:'assoc',consigne:'Finish the saying',items:[
    ['It\'s raining cats and…','dogs',1],['It\'s a piece of…','cake',1],['Better late than…','never',1],['Practice makes…','perfect',1],
    ['The early bird catches the…','worm',1],['An apple a day keeps the doctor…','away',1],['Don\'t cry over spilt…','milk|spilled milk',1],['Actions speak louder than…','words',1],
    ['Pigs might…','fly',1],['Once in a blue…','moon',1],['Two heads are better than…','one',1],['Good things come to those who…','wait',1],
    ['Let the cat out of the…','bag',2],['Kill two birds with one…','stone',2],['Don\'t count your chickens before they…','hatch|hatch out',2],['Every cloud has a silver…','lining',2],
    ['Hit the nail on the…','head',2],['You\'re barking up the wrong…','tree',2],['It cost an arm and a…','leg',2],['Don\'t bite off more than you can…','chew',2],
    ['I\'m feeling a bit under the…','weather',2],['The ball is in your…','court',2],['Don\'t judge a book by its…','cover',2],['Curiosity killed the…','cat',2],
    ['A watched pot never…','boils',3],['Too many cooks spoil the…','broth',3],['Rome wasn\'t built in a…','day',3],['People in glass houses shouldn\'t throw…','stones',3],
    ['Don\'t put all your eggs in one…','basket',3],['A bird in the hand is worth two in the…','bush',3],['You can lead a horse to water, but you can\'t make it…','drink',3],['Burning the midnight…','oil',3],
    ['Let sleeping dogs…','lie',3],['Don\'t spill the…','beans',3],['Time to bite the…','bullet',3],['Every dog has its…','day',3],
    ['Don\'t look a gift horse in the…','mouth',4],['The proof of the pudding is in the…','eating',4],['Many hands make light…','work',4],['Birds of a feather flock…','together',4],
    ['Fortune favours the…','brave|bold',4],['Still waters run…','deep',4],['Beggars can\'t be…','choosers',4],['A stitch in time saves…','nine|9',4],
    ['Absence makes the heart grow…','fonder',4],['Out of the frying pan, into the…','fire',4],['Mind your Ps and…','Qs',4],['…and Bob\'s your…','uncle',4],
    ['Hoist with his own…','petard',5],['Neither fish nor…','fowl',5],['In for a penny, in for a…','pound',5],['That\'s the pot calling the kettle…','black',5],
    ['By hook or by…','crook',5],['It\'s not over till the fat lady…','sings',5],['He was sent to…','Coventry',5],['As happy as…','Larry',5],
    ['It\'s gone for a…','burton',5],['Ne\'er cast a clout till May be…','out',5],['Fine words butter no…','parsnips',5],['All my eye and Betty…','Martin',5]
  ]},
  // Irregular plurals (plans/epic-13-contenu/irregular-plurals.md, story 13.7)
  en_pluriels:{label:'Irregular plurals',type:'assoc',consigne:'Give the plural (it may be the same word)',items:[
    ['mouse','mice',1],['child','children',1],['man','men',1],['woman','women',1],
    ['foot','feet',1],['tooth','teeth',1],['goose','geese',1],['person','people',1],
    ['sheep','sheep',1],['fish','fish|fishes',1],['knife','knives',1],['leaf','leaves',1],
    ['wolf','wolves',2],['half','halves',2],['loaf','loaves',2],['wife','wives',2],
    ['life','lives',2],['ox','oxen',2],['deer','deer',2],['potato','potatoes',2],
    ['tomato','tomatoes',2],['scarf','scarves|scarfs',2],['shelf','shelves',2],['calf','calves',2],
    ['thief','thieves',3],['elf','elves',3],['hoof','hooves|hoofs',3],['cactus','cacti|cactuses',3],
    ['fungus','fungi|funguses',3],['die','dice',3],['louse','lice',3],['hero','heroes',3],
    ['echo','echoes',3],['crisis','crises',3],['aircraft','aircraft',3],['salmon','salmon',3],
    ['nucleus','nuclei',4],['radius','radii',4],['analysis','analyses',4],['thesis','theses',4],
    ['axis','axes',4],['oasis','oases',4],['phenomenon','phenomena',4],['criterion','criteria',4],
    ['bacterium','bacteria',4],['appendix','appendices|appendixes',4],['index','indices|indexes',4],['larva','larvae',4],
    ['stimulus','stimuli',5],['alumnus','alumni',5],['formula','formulae|formulas',5],['antenna','antennae|antennas',5],
    ['vertebra','vertebrae',5],['cherub','cherubim|cherubs',5],['seraph','seraphim|seraphs',5],['ovum','ova',5],
    ['corpus','corpora',5],['genus','genera',5],['matrix','matrices',5],['opus','opera|opuses',5]
  ]}
};
const DOM_CAT_EN=Object.assign({
  en_capitales:'geo',en_pays_silhouette:'geo',en_contraires:'langue',en_metiers:'quotidien',en_corps:'sciences',
  en_petits:'animaux',en_vrac_animaux:'animaux',en_auteurs:'arts',en_envers_films:'cinema',en_vrac_sports:'sport',
  // lot 2 (story 13.7)
  en_capitales_monde:'geo',en_villes:'geo',en_comtes:'geo',en_geographie:'geo',en_histoire:'histoire',en_mythologie:'arts',
  en_peintres:'arts',en_fromages:'cuisine',en_desserts:'cuisine',en_anatomie:'sciences',en_musique:'musique',en_ind_villes:'geo',
  en_ind_pays:'geo',en_ind_films:'cinema',en_ind_series:'cinema',en_ind_personnages:'arts',en_vrac_pays:'geo',en_vrac_cuisine:'cuisine',
  en_envers_livres:'arts',en_envers_chansons:'musique',en_films:'cinema',en_jeux:'sport',en_fetes:'quotidien',en_habitants:'geo',
  en_sigles:'langue',en_expressions:'langue',en_pluriels:'langue',
  en_pho_panneaux:'quotidien' // UK road signs : images propres (CATEGORIES_PHOTOS_EN_PROPRES de photos.js, story 13.6)
},typeof DOM_CAT_PHOTOS_EN!=='undefined'?DOM_CAT_PHOTOS_EN:{}); // catégories photo : domaines de langues/photos-en.js (story 13.6)
// Thèmes (comme THEME_CAT de categories.js) : catégories sur un même sujet, à ne pas tirer ensemble.
const THEME_CAT_EN={
  en_pho_animaux:'animaux',en_vrac_animaux:'animaux',en_petits:'animaux',
  en_capitales:'capitales',en_capitales_monde:'capitales',
  en_ind_pays:'pays',en_vrac_pays:'pays',en_pays_silhouette:'pays',en_pho_drapeaux:'pays',
  en_villes:'villes',en_ind_villes:'villes',
  en_films:'films',en_ind_films:'films',en_envers_films:'films',
  en_corps:'corps',en_anatomie:'corps',
  en_musique:'musique',en_pho_musique:'musique',
  en_desserts:'plats',en_pho_plats:'plats',en_vrac_cuisine:'plats',
  en_vrac_sports:'sports',en_pho_sports:'sports',
  en_histoire:'histoire',en_pho_histoire:'histoire',
  en_envers_livres:'livres',en_ind_personnages:'livres',en_auteurs:'livres'
};
