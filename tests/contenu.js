/* Test du contenu et du tirage équilibré (stories 4.1 et 4.2, EF18 à EF21).
   Lancer depuis la racine du dépôt :   node tests/contenu.js            (objectifs de quantité affichés)
                                         node tests/contenu.js --strict   (objectifs de quantité exigés)
   (Playwright vient de l'environnement ; rien à installer dans le dépôt. Voir tests/README.md.)

   Charge le jeu dans le navigateur, pour vérifier les catégories avec la vraie validation (normItem, addCats). Vérifie :
   - aucun élément ignoré au chargement (format invalide, doublon) : avertissements de la console ;
   - chaque catégorie de categories.js et de photos.js a un domaine de DOMAINES dans DOM_CAT, et DOM_CAT ne cite
     aucune catégorie inexistante ; de même pour le pack Pro (DOM_CAT_PRO) et les catégories anglaises (DOM_CAT_EN,
     langues/en.js, story 13.5) ;
   - quantités face aux objectifs d'E4 : types texte 60 éléments (12 par niveau), photos, emojis et « Le petit de l'animal » 40 (8 par niveau) ;
     affichées seulement, sauf avec --strict ;
   - masquage du mot à trous : part de lettres cachées croissante du niveau 1 au niveau 5 (story 4.2) ;
   - tirage équilibré (ptirer, pdraw, placesSync), sans deux catégories du même thème : en 2×2, 3×3, 4×4 et 5×4, sur 300 tirages chacun, chaque domaine apparaît
     autant de fois que les autres, à une près ; en anglais, seulement les tailles que le catalogue anglais remplit. */
const {lancer,etape}=require('./serveur.js');
const attendu=(ok,msg)=>{if(!ok)throw new Error(msg)};
const STRICT=process.argv.includes('--strict');

lancer('contenu',async env=>{
  const jeu=await env.page('jeu');
  const avert=[];
  jeu.on('console',m=>{if(m.type()==='warning'&&/ignoré|ignorée/.test(m.text()))avert.push(m.text())});
  await jeu.goto(env.url+'index.html?mode=serieux');
  await jeu.waitForFunction(()=>typeof ptirer==='function'&&Object.keys(DATA).length>0);

  etape('éléments ignorés à la validation');
  attendu(!avert.length,avert.length+' élément(s) ou catégorie(s) ignoré(s) au chargement :\n'+avert.join('\n'));

  etape('domaines');
  const dom=await jeu.evaluate(()=>{
    const cles=catalogue('famille','fr').filter(k=>!DATA[k].perso),pro=catalogue('pro','fr'),en=catalogue('famille','en');
    return {
      sans:cles.filter(k=>domaineDe(k)==='autre'||!own(DOM_CAT,k)).concat(pro.filter(k=>domaineDe(k)==='autre'||!own(DOM_CAT_PRO,k)),
        en.filter(k=>domaineDe(k)==='autre'||!own(DOM_CAT_EN,k))),
      inconnues:Object.keys(DOM_CAT).filter(k=>!cles.includes(k)).concat(Object.keys(DOM_CAT_PRO).filter(k=>!pro.includes(k)),
        Object.keys(DOM_CAT_EN).filter(k=>!en.includes(k))),
      invalides:Object.entries(DOM_CAT).filter(([k,d])=>!DOMAINES[d]).concat(Object.entries(DOM_CAT_PRO).filter(([k,d])=>!DOMAINES_PRO[d]),
        Object.entries(DOM_CAT_EN).filter(([k,d])=>!DOMAINES[d])).map(([k,d])=>k+' → '+d),
      parDom:Object.keys(DOMAINES).map(d=>[DOMAINES[d],cles.filter(k=>domaineDe(k)===d).length]),
      parDomPro:Object.keys(DOMAINES_PRO).map(d=>[DOMAINES_PRO[d],pro.filter(k=>domaineDe(k)===d).length]),
      parDomEn:Object.keys(DOMAINES).map(d=>[DOMAINES[d],en.filter(k=>domaineDe(k)===d).length]).filter(([n,c])=>c),nEn:en.length
    };
  });
  attendu(!dom.sans.length,'Catégories sans domaine dans DOM_CAT (DOM_CAT_PRO pour le pack Pro, DOM_CAT_EN en anglais) : '+dom.sans.join(', '));
  attendu(!dom.inconnues.length,'DOM_CAT, DOM_CAT_PRO ou DOM_CAT_EN cite des catégories inexistantes ou d’une autre édition ou langue : '+dom.inconnues.join(', '));
  attendu(!dom.invalides.length,'Domaines inconnus dans DOM_CAT, DOM_CAT_PRO ou DOM_CAT_EN : '+dom.invalides.join(', '));
  console.log('Catégories par domaine : '+dom.parDom.map(([n,c])=>n+' '+c).join(' · '));
  console.log('Édition Pro (packs/pro.js), par domaine : '+dom.parDomPro.map(([n,c])=>n+' '+c).join(' · '));
  console.log('En anglais (langues/en.js), '+dom.nEn+' catégories, par domaine : '+dom.parDomEn.map(([n,c])=>n+' '+c).join(' · '));

  etape('quantités');
  // Famille et pack Pro (story 11.2) : mêmes objectifs (texte 60, photo et emoji 40) ; les exceptions du pack à 40 viendront avec la story 11.3.
  const qte=await jeu.evaluate(()=>Object.keys(DATA).filter(k=>!DATA[k].perso).map(k=>{
    // Exception (story 8.2) : « Le petit de l'animal » vise 40 (8 par niveau), faute de noms de petits attestés en assez grand nombre.
    // Pack Pro (story 11.3) : visio, raccourcis et extensions visent aussi 40 (plan E11 : 60 aurait forcé des éléments artificiels).
    // Story 17.4 : les chaînes de restaurants aussi (40), faute de chaînes assez connues en France.
    const d=DATA[k],img=d.type==='photo'||d.type==='emoji'||['aso_petits','pro_visio','pro_raccourcis','pro_extensions','ind_restos'].includes(k),obj=img?40:60,parNiv=img?8:12;
    const niv=LVLS.map(l=>d.items.filter(it=>it[2]===l).length);
    return {k,label:(d.pack==='pro'?'[Pro] ':'')+(d.langue==='en'?'[EN] ':'')+d.label,type:d.type,n:d.items.length,niv,obj,parNiv,ok:d.items.length>=obj&&niv.every(x=>x>=parNiv)};
  }));
  const manque=qte.filter(c=>!c.ok);
  console.log('Quantités (objectif : texte 60, 12 par niveau ; photo, emoji, « Le petit de l’animal », visio, raccourcis et extensions 40, 8 par niveau) : '+(qte.length-manque.length)+'/'+qte.length+' catégories à l’objectif');
  for(const c of manque)console.log('  à compléter : '+c.label+' ('+c.type+') '+c.n+'/'+c.obj+', par niveau '+c.niv.join('-'));
  if(STRICT)attendu(!manque.length,manque.length+' catégorie(s) sous l’objectif (--strict)');

  etape('tirage équilibré');
  const tir=await jeu.evaluate(()=>{
    const ecarts=[],themes=[],dispo={};let doms;
    /* Équilibré : deux domaines ne diffèrent jamais de plus d'une catégorie, sauf si le moins représenté n'a plus
       rien à donner (édition Pro, story 11.3 : domaines de 1 à 6 catégories, le 4×4 prend tout le pack). */
    const verif=(choix,n,quoi)=>{
      if(choix.length!==n||new Set(choix).size!==n)return ecarts.push(quoi+' : '+choix.length+' catégories au lieu de '+n+' distinctes');
      const c={};for(const k of choix){const d=domaineDe(k);c[d]=(c[d]||0)+1}
      const max=Math.max(...[...doms].map(d=>c[d]||0));
      if([...doms].some(d=>(c[d]||0)<max-1&&(c[d]||0)<dispo[d]))ecarts.push(quoi+' : '+JSON.stringify(c));
    };
    const D=new Set(catalogue('famille','fr').map(domaineDe)).size,DP=new Set(catalogue('pro','fr').map(domaineDe)).size,
      DE=new Set(catalogue('famille','en').map(domaineDe)).size,tailles=[];
    // Anglais d'abord (story 13.5), puis Pro, puis Famille en français en dernier : le formulaire (pdraw, placesSync) reste
    // dans l'édition et la langue par défaut. En anglais, seules les tailles que le catalogue remplit (52 catégories depuis la story 13.7, 53 avec les UK road signs).
    for(const [ed,lg] of [['famille','en'],['pro','fr'],['famille','fr']]){
    PACK=ed;LANGC=lg;doms=new Set(catalogue().map(domaineDe));for(const k in dispo)delete dispo[k];
    for(const d of doms)dispo[d]=catalogue().filter(k=>domaineDe(k)===d).length;
    for(const t of [2,3,4,5]){
      const n=t===5?20:t*t;if(n>catalogue().length)continue;tailles.push(lg+' '+ed+' '+(t===5?'5×4':t+'×'+t)); // t = 5 : grille 5×4 (story 12.2)
      for(let i=0;i<300;i++){
        const tir1=ptirer(n,[]);verif(tir1,n,ed+' '+lg+' : ptirer '+t+'×'+t);
        // Thèmes (correctif du 18/12) : pas deux catégories du même thème quand le catalogue a assez de thèmes.
        if(new Set(catalogue().map(themeDe)).size>=n&&new Set(tir1.map(themeDe)).size<n)themes.push(ed+' '+lg+' '+t+'×'+t+' : '+tir1.filter((k,j)=>tir1.findIndex(x=>themeDe(x)===themeDe(k))!==j).join(', '));
        if(ed==='pro'&&ptirer(n,[]).some(k=>DATA[k].pack!=='pro'))ecarts.push('tirage Pro hors du pack');
        if(ptirer(n,[]).some(k=>(DATA[k].langue||'fr')!==lg))ecarts.push('tirage '+lg+' hors de sa langue');
        // complément : partir de la grille plus petite et compléter
        const a=ptirer((t-1)*(t-1),[]);verif(a.concat(ptirer(n-a.length,a)),n,ed+' '+lg+' : complément '+(t-1)+'×'+(t-1)+' → '+t+'×'+t);
      }
    }
    }
    // pdraw (formulaire réel, taille par défaut) et placesSync (places vidées puis complétées)
    pdraw();verif(PICK.slice(),pneed(),'pdraw');
    TIRE.fill('',3);placesSync();verif(PICK.slice(),pneed(),'placesSync');const ajout=TIRE.slice(0,pneed()).filter(Boolean).length;
    return {ecarts:ecarts.slice(0,5),nb:ecarts.length,D,DP,DE,tailles,besoin:pneed(),ajout,themes:themes.slice(0,5),nt:themes.length};
  });
  attendu(!tir.nb,tir.nb+' tirage(s) déséquilibré(s), par exemple :\n'+tir.ecarts.join('\n'));
  attendu(tir.ajout===tir.besoin,'placesSync a laissé des places vides : '+tir.ajout+' sur '+tir.besoin);
  attendu(!tir.nt,tir.nt+' tirage(s) avec deux catégories du même thème, par exemple :\n'+tir.themes.join('\n'));
  console.log('Tirage : Famille '+tir.D+' domaines, Pro '+tir.DP+' domaines, anglais '+tir.DE+' domaines ; '+(tir.tailles.length*600).toLocaleString('fr-FR')+' tirages équilibrés ('+tir.tailles.join(', ')+', et compléments)');

  etape('masquage du mot à trous selon le niveau');
  // Story 4.2 : la part de lettres cachées monte avec le niveau, de 1 à 5, et chaque mot garde une lettre visible.
  const msq=await jeu.evaluate(()=>{
    const mots=['Ouagadougou','Charleville-Mézières','Toulouse','Brillat-Savarin','Quetzalcoatl'],moy=[];let tousCaches=[];
    for(const l of LVLS){
      let cach=0,tot=0;
      for(const w of mots)for(let i=0;i<200;i++){
        const m=SLC_PERSO.masque(w,l);
        for(const mot of m.split(/[\s'’-]+/))if(mot.length>2&&/^_+$/.test(mot))tousCaches.push(w+' niveau '+l+' : '+m);
        cach+=[...m].filter(c=>c==='_').length;tot+=[...m].filter(c=>/\p{L}|_/u.test(c)).length;
      }
      moy.push(Math.round(100*cach/tot));
    }
    return {moy,tousCaches:tousCaches.slice(0,3)};
  });
  attendu(msq.moy.every((x,i)=>!i||x>msq.moy[i-1]),'Lettres cachées par niveau (%) : '+msq.moy.join(', ')+' : devraient monter de 1 à 5');
  attendu(!msq.tousCaches.length,'Mot entièrement caché : '+msq.tousCaches.join(' ; '));
  console.log('Masquage du mot à trous, lettres cachées par niveau : '+msq.moy.join(' %, ')+' %');
});
