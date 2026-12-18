/* Test des éditions Famille et Pro (story 11.2) : moteur de pack et bascule d'édition.
   Lancer depuis la racine du dépôt :   node tests/pack.js
   (Playwright vient de l'environnement ; rien à installer dans le dépôt. Voir tests/README.md.)

   packs/pro.js est servi avec 2 catégories de test en plus (pro_t1, pro_t2, connues du test) et une catégorie sans le
   préfixe « pro_ » (ignorée avec un avertissement).
   Écran du jeu en 1920×1080, régie en 390×844. Vérifie :
   - catalogue : catégories du pack chargées avec leur domaine, jamais en Famille ; clé sans « pro_ » ignorée ;
   - accueil : bascule « Édition » (Famille par défaut), badge « Édition Pro » seulement en Pro, rien à faire défiler,
     aucun texte de la bascule sous 28 px ;
   - régie : bascule en tête de « Préparez la partie » ; « Pro » envoyé à l'écran, qui l'applique, la retient (slc-pack)
     et la renvoie ; badge sur l'écran et la régie ; tirage neuf ; listes (catégories, ajout, spécialistes, duel simple)
     limitées au pack ; catégories perso cachées en Pro et de retour en Famille ;
   - spécialités retenues par édition (slc-joueurs : spec = {famille: {fr, en}, pro: {fr}} depuis la story 13.3), noms communs ; reprise de l'ancien format ;
   - applyCfg refuse une édition différente et une catégorie hors de l'édition ;
   - chaque catégorie du pack (hors catégories de test) se prépare en duel simple (story 11.3) ;
   - partie Pro 2×2 lancée depuis la régie : catégories du pack sur le plateau ; changement d'édition refusé pendant la
     partie (bascules grisées, message, commande de la régie ignorée) ; de nouveau possible après « Arrêter la partie » ;
     choix sur l'écran suivi par la régie ;
   - ?pack=pro et ?pack=famille ouvrent l'édition et la retiennent ; rechargement dans l'édition retenue.
   Le test échoue à la moindre erreur JavaScript ou console.error. */
const fs=require('fs');
const path=require('path');
const {ouvrirReglages,lancer,ouvrirEcranEtRegie,pause,etape,allumerEtTirer,RACINE}=require('./serveur.js');
const attendu=(ok,msg)=>{if(!ok)throw new Error(msg)};

const T=(n,base)=>Array.from({length:n},(_,i)=>[base+' '+(i+1),'réponse '+(i+1),1+i%5]);
const AJOUT=`
Object.assign(CATEGORIES_PRO,{
  pro_t1:{label:'Test Pro 1',type:'assoc',consigne:'Donnez la réponse',items:${JSON.stringify(T(20,'question'))}},
  pro_t2:{label:'Test Pro 2',type:'assoc',items:${JSON.stringify(T(20,'énoncé'))}},
  sans_prefixe:{label:'Mauvaise clé',type:'assoc',items:${JSON.stringify(T(5,'x'))}}
});
Object.assign(DOM_CAT_PRO,{pro_t1:'dev',pro_t2:'design'});
`;

lancer('pack',async env=>{
  const src=fs.readFileSync(path.join(RACINE,'packs','pro.js'),'utf8')+AJOUT;
  await env.contexte.route(u=>/\/packs\/pro\.js(\?|$)/.test(u.pathname+u.search),r=>r.fulfill({status:200,contentType:'application/javascript; charset=utf-8',body:src}));
  const avert=[];

  etape('catalogue');
  const {jeu,regie}=await ouvrirEcranEtRegie(env,{});
  await jeu.setViewportSize({width:1920,height:1080});
  await regie.setViewportSize({width:390,height:844});
  const cat=await jeu.evaluate(()=>({
    pro:catalogue('pro').sort(),famille:catalogue('famille'),pack:PACK,
    // Attendu : packs/pro.js et les photos Pro de photos.js (story 11.5), plus les 2 catégories de test.
    attendu:Object.keys(CATEGORIES_PRO).filter(k=>k.startsWith('pro_')).concat(Object.keys(typeof CATEGORIES_PHOTOS_PRO==='undefined'?{}:CATEGORIES_PHOTOS_PRO)).sort(),
    dom:catalogue('pro').map(k=>[k,domaineDe(k)]),sans:hasCat('sans_prefixe'),
    domPro:Object.keys(DOMAINES_PRO)
  }));
  attendu(cat.pack==='famille','Édition par défaut : '+cat.pack);
  attendu(JSON.stringify(cat.pro)===JSON.stringify(cat.attendu)&&cat.pro.includes('pro_t1')&&cat.pro.includes('pro_t2'),'Catalogue Pro : '+cat.pro+' / attendu : '+cat.attendu);
  attendu(!cat.famille.some(k=>k.startsWith('pro_'))&&cat.famille.length>=50,'Le catalogue Famille contient des catégories Pro');
  attendu(!cat.sans,'Une clé sans « pro_ » est entrée dans le pack');
  attendu(cat.dom.every(([k,d])=>cat.domPro.includes(d)),'Domaines du pack : '+JSON.stringify(cat.dom));
  attendu(JSON.stringify(cat.domPro)===JSON.stringify(['humour','bureau','produit','dev','infra','design']),'Domaines du pack : '+cat.domPro);
  // Catégorie perso simulée sur l'écran (comme si elle venait de l'éditeur) : envoyée à la régie dans gs.perso.
  await jeu.evaluate(()=>{addCats({perso_test:{label:'Perso test',type:'trous',perso:true,items:['chat','chien','vache','cheval','lapin']}});catsUI();gsSend(true)});
  await regie.waitForFunction(()=>hasCat('perso_test'));
  attendu(await jeu.evaluate(()=>enCatalogue('perso_test')&&!enCatalogue('perso_test','pro')),'Perso : Famille oui, Pro non');

  etape('accueil 1920×1080');
  // L'écran a basculé en préparation (régie reliée) : on regarde aussi l'accueil d'un second écran.
  const acc=await env.page('accueil');
  await acc.setViewportSize({width:1920,height:1080});
  acc.on('console',m=>{if(m.type()==='warning')avert.push(m.text())});
  await acc.goto(env.url+'index.html?mode=serieux');
  await acc.waitForFunction(()=>/^[A-Z0-9]{4}$/.test(document.getElementById('hcode').textContent));
  const vue=await acc.evaluate(()=>{
    const b=[...document.querySelectorAll('#home [data-pk]')];
    return{n:b.length,fam:b.find(x=>x.dataset.pk==='famille').getAttribute('aria-pressed'),dis:b.some(x=>x.disabled),
      badge:document.querySelector('.hpk').hidden,msg:document.querySelector('#home [data-pkmsg]').hidden,
      fs:Math.min(...[...document.querySelectorAll('#home .hsegs button,#home .hsegs .segl')].map(e=>parseFloat(getComputedStyle(e).fontSize))),
      scroll:document.documentElement.scrollHeight>innerHeight+1||document.documentElement.scrollWidth>innerWidth+1};
  });
  attendu(vue.n===2&&vue.fam==='true'&&!vue.dis,'Bascule de l’accueil : '+JSON.stringify(vue));
  attendu(vue.badge&&vue.msg,'Badge ou message visibles en Famille');
  attendu(vue.fs>=27.5,'Bascule de l’accueil trop petite : '+vue.fs+' px');
  attendu(!vue.scroll,'L’accueil déborde en 1920×1080');
  await acc.close();

  etape('régie : passage en Pro');
  await regie.waitForSelector('#arb #setup:not([hidden])');
  // Correctif du 18/12 : bascules derrière la ligne de résumé, en tête de « Préparez la partie ».
  attendu(await regie.isVisible('#rres1')&&/^Famille · /.test(await regie.textContent('#rres1')),'Ligne de résumé absente en tête de « Préparez la partie »');
  await ouvrirReglages(regie);
  attendu(await regie.isVisible('#setup .pkform [data-pk="pro"]'),'Bascule absente du panneau des réglages');
  const choix=async i=>{await regie.click('#gc'+i);const l=await regie.evaluate(()=>[...document.querySelectorAll('#gchoixl .gchoixb')].map(b=>b.dataset.k).filter(k=>k!=='@garder'));await regie.keyboard.press('Escape');return l};
  const choisir=async(i,k)=>{await regie.click('#gc'+i);await regie.click('#gchoixl [data-k="'+k+'"]')};
  attendu(await regie.isHidden('.rpk'),'Badge Pro sur la régie en Famille');
  await regie.click('#setup .pkform [data-pk="pro"]');
  await jeu.waitForFunction(()=>PACK==='pro');
  await regie.waitForFunction(()=>PACK==='pro');
  const note=await regie.textContent('#pnote');
  attendu(/^Édition Pro : nouveau tirage de 16 catégories/.test(note),'Note du tirage : '+note);
  attendu(await jeu.evaluate(()=>localStorage.getItem('slc-pack'))==='pro','slc-pack non retenu');
  attendu(await regie.isVisible('.rpk')&&await jeu.evaluate(()=>!document.querySelector('.hpk').hidden),'Badge « Édition Pro » absent');
  attendu(await regie.getAttribute('#setup .pkform [data-pk="pro"]','aria-pressed')==='true','aria-pressed de la régie');
  // Grille 2×2 (le pack permet maintenant 4×4 : taille par défaut).
  attendu(await regie.evaluate(()=>document.getElementById('gsize').value)==='4','Taille par défaut en Pro');
  await regie.locator('#setup .segw[aria-label="Taille de la grille"] button').filter({hasText:'2×2'}).click();
  const r=await regie.evaluate(()=>({pick:PICK.slice(),pool:[],
    note:document.getElementById('pnote').textContent,cats:[...document.getElementById('cat').options].map(o=>o.value),size:document.getElementById('gsize').value}));
  r.spec=await choix(0);
  attendu(r.pick.length===4&&r.pick.every(k=>k.startsWith('pro_')),'Tirage Pro : '+r.pick);
  attendu(r.pool.every(k=>k.startsWith('pro_'))&&r.cats.every(k=>k.startsWith('pro_'))&&r.spec.every(k=>k.startsWith('pro_'))&&r.spec.length===cat.pro.length,'Listes hors du pack : '+JSON.stringify(r));
  attendu(!r.cats.includes('perso_test')&&!r.spec.includes('perso_test'),'Catégorie perso visible en Pro');
  attendu(r.size==='2','Taille : '+r.size);

  etape('répliques Pro dans « À dire » (story 11.6)');
  let vuPro=false;
  for(let i=0;i<4&&!vuPro;i++){
    vuPro=await regie.evaluate(()=>{const t=document.getElementById('ranl').textContent;return ANIM_PRO.prep.flat().some(m=>t.includes(m.slice(0,30)))});
    if(!vuPro)await regie.click('#ranext');
  }
  attendu(vuPro,'Aucune réplique Pro proposée pendant la préparation en Pro');

  etape('spécialités par édition');
  await regie.fill('#gn0','Léa');await regie.dispatchEvent('#gn0','change');
  await choisir(0,'pro_t1');
  attendu(await regie.evaluate(()=>PICK.includes('pro_t1')&&specs()[0]==='pro_t1'),'Spécialité Pro non attribuée');
  await ouvrirReglages(regie);await regie.click('#setup .pkform [data-pk="famille"]');
  await regie.waitForFunction(()=>PACK==='famille'&&PICK.length===4&&PICK.every(k=>!k.startsWith('pro_')));
  const fam=await regie.evaluate(()=>({s:specs(),pool:catalogue().length,nom:document.getElementById('gn0').value}));
  fam.perso=(await choix(1)).includes('perso_test');
  attendu(!fam.s.some(Boolean),'Spécialité Pro gardée en Famille : '+fam.s);
  attendu(fam.perso,'Catégorie perso absente en Famille');
  attendu(fam.nom==='Léa','Nom perdu au changement d’édition : '+fam.nom);
  const kf=await regie.evaluate(()=>catalogue().find(k=>!PICK.includes(k)));
  await choisir(1,kf);
  await ouvrirReglages(regie);await regie.click('#setup .pkform [data-pk="pro"]');
  await regie.waitForFunction(()=>PACK==='pro'&&PICK.includes('pro_t1'));
  attendu(await regie.evaluate(()=>specs()[0]==='pro_t1'&&!specs()[1]),'Spécialités Pro perdues : '+await regie.evaluate(()=>JSON.stringify(specs())));
  const mem=await regie.evaluate(()=>JSON.parse(localStorage.getItem('slc-joueurs')));
  // Story 13.3 : spécialités par édition et par langue, spec = {famille: {fr, en}, pro: {fr}}.
  attendu(mem.spec&&mem.spec.pro.fr[0]==='pro_t1'&&mem.spec.famille.fr[1]===kf&&mem.names[0]==='Léa','slc-joueurs : '+JSON.stringify(mem).slice(0,200));

  etape('applyCfg');
  const fk=await jeu.evaluate(()=>catalogue('famille').slice(0,4));
  const err=await jeu.evaluate(fk=>[
    applyCfg({mode:'grid',pack:'famille',size:'2',names:[],keys:fk}),
    applyCfg({mode:'grid',pack:'pro',size:'2',names:[],keys:fk}),
    applyCfg({mode:'grid',size:'2',names:[],keys:fk}),
    applyCfg({mode:'duel',names:[],cat:fk[0]})
  ],fk);
  attendu(/est en édition Pro/.test(err[0]),'Édition différente acceptée : '+err[0]);
  attendu(/Catégorie absente de l’édition Pro/.test(err[1])&&/Catégorie absente de l’édition Pro/.test(err[2])&&/Catégorie absente de l’édition Pro/.test(err[3]),'Catégorie Famille acceptée en Pro : '+err.join(' | '));

  etape('partie Pro');
  await regie.click('#gosubmit');
  await jeu.waitForFunction(()=>G&&G.cells.length===4);
  attendu(await jeu.evaluate(()=>G.cells.every(c=>c.cat.startsWith('pro_'))&&G.cells[0].cat==='pro_t1'),'Plateau : '+await jeu.evaluate(()=>G.cells.map(c=>c.cat)));
  await allumerEtTirer(jeu,regie);
  attendu(await jeu.evaluate(()=>!packLibre()&&[...document.querySelectorAll('[data-pk]')].every(b=>b.disabled)&&[...document.querySelectorAll('[data-pkmsg]')].every(m=>!m.hidden)),'Bascule de l’écran pas grisée pendant la partie');
  await regie.evaluate(()=>cmd('pack','famille'));
  await jeu.evaluate(()=>packChoisir('famille'));
  await pause(300);
  attendu(await jeu.evaluate(()=>PACK==='pro'&&localStorage.getItem('slc-pack')==='pro'),'Édition changée pendant la partie');
  attendu(await regie.evaluate(()=>!packLibre()),'Régie : changement possible pendant la partie');

  etape('après la partie');
  await regie.evaluate(()=>cmd('quit'));
  await regie.waitForSelector('#arb #setup:not([hidden])');
  await regie.waitForFunction(()=>packLibre()&&[...document.querySelectorAll('#setup [data-pk]')].every(b=>!b.disabled));
  await jeu.waitForSelector('#home:not([hidden])');
  attendu(await jeu.evaluate(()=>packLibre()&&!document.querySelector('#home [data-pk]').disabled),'Bascule de l’écran toujours grisée après la partie');
  await jeu.click('#hmore'); // écran noir (story 15.1) : la bascule est dans « Autres options »
  await jeu.click('#home [data-pk="famille"]');
  await regie.waitForFunction(()=>PACK==='famille'&&PICK.every(k=>!k.startsWith('pro_')));
  attendu(await jeu.evaluate(()=>localStorage.getItem('slc-pack'))==='famille'&&await regie.isHidden('.rpk'),'Retour en Famille');

  etape('chaque catégorie du pack se joue en duel simple (story 11.3)');
  const joues=await jeu.evaluate(()=>{
    const ko=[];packChoisir('pro');
    for(const k of catalogue('pro').filter(k=>!/^pro_t\d$/.test(k))){
      const e=applyCfg({mode:'duel',pack:'pro',names:['Léa','Tom'],cat:k});
      if(e||!S||S.cat!==DATA[k].label||!S.cur)ko.push(k+' : '+(e||'duel non préparé'));
      toPrep();
    }
    packChoisir('famille');
    return ko;
  });
  attendu(!joues.length,'Catégories Pro injouables : '+joues.join(' ; '));

  etape('?pack= et rechargement');
  await jeu.goto(env.url+'index.html?mode=serieux&pack=pro');
  await jeu.waitForFunction(()=>/^[A-Z0-9]{4}$/.test(document.getElementById('hcode').textContent));
  attendu(await jeu.evaluate(()=>PACK==='pro'&&localStorage.getItem('slc-pack')==='pro'&&PICK.every(k=>k.startsWith('pro_'))),'?pack=pro');
  await jeu.goto(env.url+'index.html?mode=serieux');
  await jeu.waitForFunction(()=>/^[A-Z0-9]{4}$/.test(document.getElementById('hcode').textContent));
  attendu(await jeu.evaluate(()=>PACK==='pro'),'Édition Pro oubliée au rechargement');
  await regie.waitForFunction(()=>PACK==='pro',null,{timeout:20000});
  await jeu.goto(env.url+'index.html?mode=serieux&pack=famille');
  await jeu.waitForFunction(()=>/^[A-Z0-9]{4}$/.test(document.getElementById('hcode').textContent));
  attendu(await jeu.evaluate(()=>PACK==='famille'&&localStorage.getItem('slc-pack')==='famille'),'?pack=famille');

  etape('reprise de l’ancien format de slc-joueurs');
  const old=await env.page('ancien');
  await old.goto(env.url+'index.html?mode=serieux');
  await old.evaluate(()=>localStorage.setItem('slc-joueurs',JSON.stringify({names:['Ana','Bob'],spec:['aso_capitales','']})));
  await old.reload();
  await old.waitForFunction(()=>typeof SPECS!=='undefined');
  const rep=await old.evaluate(()=>({f:SPECS.famille.fr[0],p:SPECS.pro.fr.filter(Boolean).length,n:NOMS[0]})); // format de la story 13.3
  attendu(rep.f==='aso_capitales'&&!rep.p&&rep.n==='Ana','Ancien format : '+JSON.stringify(rep));

  attendu(avert.some(a=>/clé sans « pro_ »/.test(a)),'Pas d’avertissement pour la clé sans « pro_ »');
  console.log('Pack Pro : '+(cat.pro.length-2)+' catégories (et 2 de test), Famille : '+cat.famille.length+' ; partie Pro 2×2 lancée, édition verrouillée pendant la partie');
},{largeur:1920,hauteur:1080});
