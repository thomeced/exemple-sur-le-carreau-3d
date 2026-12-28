/* Test de l'aide à l'animation dans la régie (story 1.5), régie en 390×844.
   Lancer depuis la racine du dépôt :   node tests/animation.js
   (Playwright vient de l'environnement ; rien à installer dans le dépôt. Voir tests/README.md.)

   Vérifie :
   - encadré « 🎤 À dire » (#ranim) : 2 répliques au plus à chaque étape d'une grille 2×2 jouée depuis la régie
     (préparation, choix de l'adversaire, adversaire choisi, avant le départ, fin du duel, fin de la partie), avec les
     vrais prénoms et catégories et sans crochet ni accolade ; masqué pendant le compte à rebours et le duel ;
   - « ↻ Autre idée » change les répliques ; « Masquer » replie l'encadré, choix retenu après un rechargement ;
   - étapes rares calculées directement (animLignes) : case d'or gagnée, case d'or mise en jeu, dernier duel, chaque type ;
   - script complet (#rscript) : ouvert depuis l'encadré et depuis le menu « ⋯ », titre focalisé, 13 parties,
     fermé par Échap et par « Fermer », focus rendu ;
   - édition Pro (story 11.6) : chaque réplique Pro proposée à son étape en Pro (avec « Autre idée »), aucune en Famille,
     2 répliques au plus, partie « 13. Édition Pro » du script complet seulement en Pro ;
   - anglais (story 13.8) : mêmes étapes, groupes et champs qu'en français, chaque réplique et chaque type proposés sans
     texte français ; encadré et script en anglais avec un écran en anglais, y compris sur une régie réglée en français
     (seule l'interface de la régie reste en français) ; spécialistes « Léa on “Animals” and Dad on “Acronyms” » ;
   - répliques par catégorie (story 1.6) : chaque catégorie des trois catalogues a les siennes, dans sa langue ; proposées en
     premier à l'adversaire choisi et à la fin du duel, après la phrase du type avant le départ ; sans rôle en finale ;
   - finale (story 1.6) : répliques à chaque étape, et jamais « éliminé » à la fin d'une manche ;
   - boutons d'au moins 44 px.
   Le test échoue à la moindre erreur JavaScript ou console.error, dans l'un ou l'autre onglet. */
const {ouvrirReglages,lancer,ouvrirEcranEtRegie,pause,etape,allumerEtTirer}=require('./serveur.js');
const attendu=(ok,msg)=>{if(!ok)throw new Error(msg)};
const NOMS=['Léa','Tom','Papa','Zoé'];

async function avancerJusqua(jeu,page,cond,{pas=1000,max=120000,quoi='condition'}={}){
  for(let t=0;t<=max;t+=pas){
    if(await page.evaluate(cond))return;
    await jeu.clock.runFor(pas);
    await pause(40);
  }
  throw new Error('Toujours pas atteint après '+max/1000+' s simulées : '+quoi);
}
// Répliques affichées (vide si l'encadré est masqué).
const lignes=regie=>regie.evaluate(()=>document.getElementById('ranim').hidden?[]:[...document.querySelectorAll('#ranl li')].map(l=>l.textContent));
async function verifier(regie,quoi,doit=[]){
  await regie.waitForFunction(()=>!document.getElementById('ranim').hidden&&document.querySelectorAll('#ranl li').length>0,null,{timeout:5000}).catch(()=>{throw new Error('Encadré « À dire » absent : '+quoi)});
  await pause(150);
  const l=await lignes(regie),t=l.join(' ');
  attendu(l.length>=1&&l.length<=2,quoi+' : '+l.length+' répliques');
  attendu(!/[\[\]{}]/.test(t),quoi+' : crochet ou accolade dans « '+t+' »');
  for(const d of doit)attendu(t.includes(d),quoi+' : « '+d+' » absent de « '+t+' »');
  return l;
}

lancer('animation',async env=>{
  const {jeu,regie}=await ouvrirEcranEtRegie(env,{});
  await regie.setViewportSize({width:390,height:844});
  await regie.waitForSelector('#arb #setup:not([hidden])');

  etape('préparation');
  const l0=await verifier(regie,'préparation');
  const h=await regie.evaluate(()=>['#ranext','#ranhide','#ranfull'].map(s=>document.querySelector(s).getBoundingClientRect().height));
  attendu(h.every(x=>x>=44),'Bouton de l’encadré trop petit : '+h.join(', '));
  await regie.click('#ranext');
  const l1=await lignes(regie);
  attendu(l1.join()!==l0.join(),'« Autre idée » ne change rien : '+l1.join(' / '));

  etape('masquer, retenu après un rechargement');
  await regie.click('#ranhide');
  attendu(await regie.isHidden('#ranbody')&&(await regie.textContent('#ranhide'))==='Afficher'&&await regie.getAttribute('#ranhide','aria-expanded')==='false','« Masquer » ne replie pas l’encadré');
  attendu(await regie.evaluate(()=>localStorage.getItem('slc-anim'))==='0','Choix « Masquer » pas retenu');
  await regie.reload();
  await regie.waitForSelector('#arb #setup:not([hidden])');
  await regie.waitForSelector('#ranim:not([hidden])');
  attendu(await regie.isHidden('#ranbody'),'Encadré déplié après un rechargement');
  await regie.click('#ranhide');
  attendu(await regie.isVisible('#ranl li'),'« Afficher » ne déplie pas l’encadré');

  etape('script complet');
  await regie.click('#ranfull');
  await regie.waitForSelector('#rscript:not([hidden])');
  attendu(await regie.evaluate(()=>document.activeElement.id)==='rsct','Titre du script pas focalisé');
  attendu(await regie.locator('#rscbody section').count()===13,'Script : '+await regie.locator('#rscbody section').count()+' parties');
  await regie.keyboard.press('Escape');
  attendu(await regie.isHidden('#rscript')&&await regie.evaluate(()=>document.activeElement.id)==='ranfull','Échap ne ferme pas le script ou ne rend pas le focus');
  await regie.click('#rmenu');
  await regie.click('#rscr');
  await regie.waitForSelector('#rscript:not([hidden])');
  await regie.click('#rscclose');
  attendu(await regie.isHidden('#rscript')&&await regie.evaluate(()=>document.activeElement.id)==='rmenu','« Fermer » ne rend pas le focus au menu');

  etape('étapes rares et types (animLignes)');
  const rares=await regie.evaluate(()=>{
    const v={ch:'Léa',foes:'Tom et Zoé',foe1:'Tom',foe:'Tom',cat:'Pays',orq:'Léa'};
    const r={or:animLignes({k:'or',suite:'choix',...v}),defiOr:animLignes({k:'defiOr',suite:'defi',...v}),dernier:animLignes({k:'dernier',...v}),tirage:animLignes({k:'tirage'})};
    for(const t of Object.keys(TYPES))r['avant-'+t]=animLignes({k:'avant',a:'Léa',b:'Tom',cat:'Pays',type:t,consigne:'donnez le mot qui va avec.'}); // consigne : donnée par animCtx (story 8.1)
    return r;
  });
  attendu(/case d’or/i.test(rares.or[0])&&rares.or[1].includes('Léa'),'Case d’or gagnée : '+rares.or.join(' / '));
  attendu(/arme secrète/.test(rares.defiOr[0])&&rares.defiOr[1].includes('Tom'),'Case d’or mise en jeu : '+rares.defiOr.join(' / '));
  attendu(/[Dd]ernier duel/.test(rares.dernier[0]),'Dernier duel : '+rares.dernier.join(' / '));
  for(const[k,l]of Object.entries(rares)){
    attendu(l.length>=1&&l.length<=2&&!/[\[\]{}]/.test(l.join()),k+' : '+JSON.stringify(l));
    if(k.startsWith('avant-'))attendu(l.length===2,k+' : pas de phrase propre au type');
  }

  etape('répliques par catégorie et finale (story 1.6)');
  const cat=await regie.evaluate(()=>{
    const pb=[],roles={att:'Léa',def:'Tom',lose:'Tom'},sauve=GS,sr=R;
    for(const[l,edi,la]of[['famille','famille','fr'],['pro','pro','fr'],['anglais','famille','en']]){
      const C=TXT[la]['anim.cat'];
      for(const k of catalogue(edi,la)){
        if(DATA[k].perso)continue;
        const c=C[k];if(!c){pb.push(l+' : '+k+' sans réplique');continue}
        if(c.length!==2||c[0].length<3||c[1].length<1)pb.push(k+' : '+c.map(x=>x.length));
        for(const m of c[0])if(animFill(m,{att:'x',def:'x'})===null||/\{lose\}/.test(m))pb.push(k+' : champ inconnu avant le duel : '+m);
        for(const m of c[1])if(!m.includes('{lose}')||animFill(m,{lose:'x'})===null||/éliminé|knocked out/.test(m))pb.push(k+' : après le duel : '+m);
      }
      for(const k of Object.keys(C))if(!DATA[k])pb.push('catégorie inconnue : '+k);
    }
    const lab=DATA.pho_fruits.label,etapes={};
    const lire=()=>{const c=animCtx();return c&&{k:c.k,l:animLignes(c),att:c.att,ck:c.ck}};
    R=null;
    for(const f of[{ph:'bascule'},{ph:'ordre'},{ph:'pret',first:'Zoé',cat:lab},{ph:'mystere'}]){GS={phase:'play',grid:{fin:{a:'Léa',b:'Zoé',sc:[0,0],...f}}};etapes[f.ph]=lire()}
    GS={phase:'play',grid:null};
    R={names:['Zoé','Léa'],cat:lab,type:'photo',consigne:'',t:[0,9000],over:false,md:2};etapes.avant=lire();
    R={...R,md:1};etapes.avantGrille=lire();
    const manches=[];R={...R,over:true,md:2};for(let n=0;n<20;n++){ANIMST.n=n;manches.push(...lire().l)}ANIMST.n=0;etapes.manche=lire();
    R={...R,cat:'Ma catégorie perso'};etapes.perso=lire();
    GS=sauve;R=sr;
    return{pb,etapes,manches};
  });
  attendu(!cat.pb.length,'Répliques par catégorie : '+cat.pb.join(' | '));
  const ce=cat.etapes,deux=x=>x&&x.l.length===2&&!/[{}\[\]]/.test(x.l.join());
  attendu(ce.bascule===null&&ce.ordre.k==='finOrdre'&&ce.pret.k==='finPret'&&ce.mystere.k==='finMystere'&&ce.manche.k==='finManche','Étapes de la finale : '+JSON.stringify(ce));
  attendu(['ordre','pret','mystere','avant','avantGrille','manche','perso'].every(k=>deux(ce[k])),'2 répliques attendues : '+JSON.stringify(ce));
  attendu(!ce.avant.att&&ce.avantGrille.att==='Zoé'&&ce.perso.ck==='','Rôles : absents en finale, présents en grille ; catégorie perso sans clé : '+JSON.stringify(ce));
  attendu(!/éliminé|terminé pour vous/.test(cat.manches.join()),'« Éliminé » à la fin d’une manche de la finale');

  etape('grille 2×2 avec des prénoms');
  await regie.selectOption('#gsize','2');
  await regie.click('#pdraw');
  const champs=regie.locator('#gnames .gpl input');
  for(let i=0;i<4;i++)await champs.nth(i).fill(NOMS[i]);
  await regie.click('#gosubmit');
  await jeu.waitForSelector('#grid:not([hidden])');
  // Plateau allumé, avant le tirage (story 7.1) : présenter les joueurs.
  await avancerJusqua(jeu,jeu,()=>G.lit==='attente',{pas:250,max:8000,quoi:'plateau allumé'});
  await regie.waitForFunction(()=>/présent/i.test(document.getElementById('ranl').textContent));
  const pres=await regie.evaluate(()=>({l:animLignes({k:'attente',nb:'4'}),vide:animLignes({k:'attente',nb:''}).length,nb:animFill(ANIM.attente[0][0],{nb:'4'})}));
  attendu(pres.l.length===2&&pres.vide===2&&pres.nb.startsWith('4 candidats, 4 catégories'),'Répliques de présentation : '+JSON.stringify(pres));
  await allumerEtTirer(jeu,regie);
  let duels=0;
  for(;;){
    await avancerJusqua(jeu,jeu,()=>!G.draw&&!document.getElementById('gpanel').textContent.includes('Tirage au sort'),{quoi:'fin du tirage'});
    await jeu.clock.runFor(2000);await pause(100);
    if(await jeu.evaluate(()=>G.over))break;
    await regie.waitForFunction(()=>document.querySelector('#rgrid:not([hidden]) [data-f^="sel"]'));
    const st=await jeu.evaluate(()=>({ch:G.players[G.ch].name,foes:gfoes().map(q=>[q,G.players[q].name,DATA[G.cells[q].cat].label]),vivants:G.players.filter(p=>p.alive).length}));
    etape('choix de l’adversaire ('+st.ch+')');
    await verifier(regie,'choix de l’adversaire',st.vivants===2?[st.ch,st.foes[0][1]]:[st.ch]);
    const[q,foe,cat]=st.foes[0];
    await regie.click('#rgrid [data-f="sel'+q+'"]');
    await regie.waitForSelector('#rgrid [data-f="duel"]');
    const la=await verifier(regie,'adversaire choisi',[foe]);
    // Story 1.6 : la 2e réplique parle de la catégorie du duel.
    attendu(await regie.evaluate(([cat,t,att,def])=>{const k=animCle(cat);return !!k&&ANIM_CAT[k][0].some(m=>animFill(m,{att,def})===t)},[cat,la[1],st.ch,foe]),'Réplique sans lien avec « '+cat+' » : '+la[1]);
    await regie.click('#rgrid [data-f="duel"]');
    await regie.waitForSelector('#rgo:not([hidden])');
    etape('avant le départ');
    const noms=await jeu.evaluate(()=>S.names);
    await verifier(regie,'avant le départ',[noms[0],noms[1],cat]);
    await regie.click('#rgo');
    await avancerJusqua(jeu,regie,()=>document.getElementById('ranim').hidden,{pas:200,max:3000,quoi:'encadré masqué au compte à rebours'});
    await avancerJusqua(jeu,jeu,()=>/de jouer/.test(document.getElementById('who').textContent),{max:10000,quoi:'début du duel'});
    await regie.waitForSelector('#bok:not([disabled])');
    attendu(await regie.isHidden('#ranim'),'Encadré visible pendant le duel');
    await avancerJusqua(jeu,jeu,()=>!document.getElementById('end').hidden,{pas:2000,quoi:'fin du duel'});
    duels++;
    await regie.waitForSelector('#ragain:not([hidden])');
    const w=await jeu.evaluate(()=>{const i=S.t[0]>S.t[1]?0:1;return[S.names[i],S.names[1-i]]});
    etape('fin du duel ('+w[0]+')');
    const lf=await verifier(regie,'fin du duel',w);
    attendu(await regie.evaluate(([cat,t,lose])=>ANIM_CAT[animCle(cat)][1].some(m=>animFill(m,{lose})===t),[cat,lf[1],w[1]]),'Fin du duel sans lien avec « '+cat+' » : '+lf[1]);
    await regie.click('#ragain');
    await jeu.waitForSelector('#grid:not([hidden])');
  }
  attendu(duels===3,'Une grille 2×2 doit se jouer en 3 duels, joués : '+duels);
  await regie.waitForSelector('#rnew:not([hidden])');
  const champion=await jeu.evaluate(()=>G.players.find(p=>p.alive).name);
  const fin=await verifier(regie,'fin de la partie',[champion]);
  attendu(/grand vainqueur/.test(fin.join(' ')),'Pas de sacre en fin de partie : '+fin.join(' / '));

  etape('édition Pro (story 11.6)');
  const pro=await regie.evaluate(()=>{
    const v={ch:'Léa',foes:'Tom et Papa',foe1:'Tom',foe:'Tom',cat:'Pays',win:'Léa',lose:'Tom',nb:'4',a:'Léa',b:'Tom',type:'trous',consigne:'donnez le mot.'};
    const toutes=ed=>{PACK=ed;const vu=new Set();let trop=0,acc=0;
      for(const k of Object.keys(ANIM))for(let n=0;n<40;n++){ANIMST.n=n;const l=animLignes({k,...v});if(l.length>2)trop++;for(const t of l){vu.add(t);if(/[{}\[\]]/.test(t))acc++}}
      ANIMST.n=0;return{vu,trop,acc}};
    const attendues=[];for(const k of Object.keys(ANIM_PRO))for(const g of ANIM_PRO[k])for(const m of g){const t=animFill(m,v);if(t)attendues.push(t)}
    const avant=PACK,p=toutes('pro'),f=toutes('famille');PACK=avant;
    // Script complet : la partie « Édition Pro » seulement en Pro.
    const parties=ed=>{PACK=ed;scriptConstruire();const t=[...document.querySelectorAll('#rscbody h3')].map(h=>h.textContent);PACK=avant;return t};
    const sp=parties('pro'),sf=parties('famille');scriptConstruire();
    return{manquent:attendues.filter(t=>!p.vu.has(t)),enFamille:attendues.filter(t=>f.vu.has(t)),n:attendues.length,trop:p.trop+f.trop,acc:p.acc+f.acc,sp:sp.length,spro:sp[sp.length-1],sf:sf.length,sfin:sf[sf.length-1],
      cles:['Pas de blocage','Petit point rapide','Livré en production'].map(x=>attendues.some(t=>t.startsWith(x)))};
  });
  attendu(!pro.manquent.length,'Répliques Pro jamais proposées en Pro : '+pro.manquent.join(' | '));
  attendu(!pro.enFamille.length,'Répliques Pro proposées en Famille : '+pro.enFamille.join(' | '));
  attendu(!pro.trop&&!pro.acc,'Plus de 2 répliques ou champ non rempli : '+pro.trop+' / '+pro.acc);
  attendu(pro.cles.every(Boolean),'Répliques du plan absentes : '+JSON.stringify(pro.cles));
  attendu(pro.sp===14&&pro.spro==='13. Édition Pro'&&pro.sf===13&&pro.sfin!=='13. Édition Pro','Script complet : Pro '+pro.sp+' parties ('+pro.spro+'), Famille '+pro.sf+' ('+pro.sfin+')');
  console.log('Édition Pro : '+pro.n+' répliques en plus, toutes proposées en Pro, aucune en Famille ; script complet en 14 parties en Pro');

  /* Anglais (story 13.8) : écran en ?lang=en. Les répliques suivent la langue du contenu (LANGC), même sur une régie
     réglée en français ; mêmes étapes, groupes et champs qu'en français ; aucune réplique française. */
  etape('anglais : structure des blocs');
  const e2=await ouvrirEcranEtRegie(env,{params:'&lang=en'});
  const R2=e2.regie;
  await R2.setViewportSize({width:390,height:844});
  await R2.waitForFunction(()=>LANGC==='en'&&LANG==='en');
  await R2.waitForSelector('#arb #setup:not([hidden])');
  const en=await R2.evaluate(()=>{
    const F=TXT.fr,E=TXT.en,champs=g=>g==null?'null':[...new Set(g.join(' ').match(/\{\w+\}/g)||[])].sort().join(),pb=[];
    for(const k of Object.keys(F.anim)){const f=F.anim[k],e=E.anim[k];
      if(!e){pb.push('étape absente : '+k);continue}
      [0,1].forEach(i=>{if(champs(f[i])!==champs(e[i]))pb.push(k+'['+i+'] : '+champs(f[i])+' / '+champs(e[i]));if((f[i]==null)!==(e[i]==null)||f[i]&&!f[i].length!==!e[i].length)pb.push(k+'['+i+'] : groupe vide ou absent')})}
    for(const k of Object.keys(E.anim))if(!F.anim[k])pb.push('étape en trop : '+k);
    for(const t of Object.keys(TYPES))if(!(E['anim.type'][t]||[]).length||champs(E['anim.type'][t])!==champs(F['anim.type'][t]))pb.push('type : '+t);
    // Toutes les répliques proposées, à chaque étape (« Autre idée » × 40) et pour chaque type.
    const v={ch:'Léa',foes:'Tom and Zoé',foe1:'Tom',cat1:'Films',att:'Léa',def:'Tom',foe:'Tom',cat:'Countries',orq:'Léa',win:'Léa',lose:'Tom',nb:'4',spec:'Léa on “Animals”',a:'Léa',b:'Tom',consigne:'give the opposite.'},vu=new Set();
    const ctx=[...Object.keys(E.anim).filter(k=>k!=='avant').map(k=>({k,...v})),{k:'or',suite:'choix',...v},{k:'defiOr',suite:'defi',...v},{k:'attente',suite:'specialistes',...v},...Object.keys(TYPES).map(t=>({k:'avant',type:t,...v}))];
    for(const ck of Object.keys(E['anim.cat']))for(const k of['defi','fin'])ctx.push({k,ck,...v});
    for(const c of ctx)for(let n=0;n<40;n++){ANIMST.n=n;const l=animLignes(c);if(!l.length||l.length>2)pb.push(c.k+' : '+l.length+' répliques');l.forEach(t=>vu.add(t))}
    ANIMST.n=0;
    // Aucune réplique française : ni les modèles (sans leurs champs), ni l'accent typographique « », ni « Sur le carreau ! » à la française.
    const morceaux=JSON.stringify([F.anim,F['anim.type'],F['anim.cat'],F['anim.script']]).match(/[^"{}\[\],]{12,}/g).flatMap(m=>m.split(/\{\w+\}/)).map(x=>x.trim()).filter(x=>x.length>=15&&/ /.test(x)); // bouts de phrase (pas « Sur le carreau » ni « incorruptible »)
    const tout=[...vu].join('\n')+'\n'+JSON.stringify(E['anim.script']);
    const fr=morceaux.filter(m=>tout.includes(m));
    if(/[«»]| [!?:;]/.test(tout))pb.push('ponctuation française : '+(tout.match(/.{0,30}([«»]| [!?:;]).{0,10}/)||[''])[0]);
    return{pb,fr:fr.slice(0,5),n:vu.size,sacre:animLignes({k:'sacre',...v}),or:animLignes({k:'or',suite:'choix',...v}),defiOr:animLignes({k:'defiOr',suite:'defi',...v}),assoc:animLignes({k:'avant',type:'assoc',...v})[1]};
  });
  attendu(!en.pb.length,'Répliques anglaises : '+en.pb.join(' | '));
  attendu(!en.fr.length,'Répliques françaises en anglais : '+en.fr.join(' | '));
  attendu(/golden tile/i.test(en.or[0])&&/secret weapon/.test(en.defiOr[0])&&/winner of On the Tiles/.test(en.sacre[0]),'Répliques clés : '+JSON.stringify([en.or[0],en.defiOr[0],en.sacre[0]]));
  attendu(/: give the opposite\. /.test(en.assoc),'Phrase du type association : '+en.assoc);

  etape('anglais : encadré « To say » et script, régie en anglais puis en français');
  const ecran=async(quoi,titre)=>{
    const l=await verifier(R2,quoi);
    attendu(await R2.evaluate(l=>{const m=TXT.en.anim.prep.flat();return l.every(t=>m.includes(t))},l),quoi+' : pas en anglais : '+l.join(' / '));
    await R2.click('#ranfull');await R2.waitForSelector('#rscript:not([hidden])');
    const s=await R2.evaluate(()=>({h:[...document.querySelectorAll('#rscbody h3')].map(h=>h.textContent),t:document.getElementById('rsct').textContent,corps:document.getElementById('rscbody').innerText}));
    await R2.keyboard.press('Escape');
    attendu(s.h.length===13&&s.h[0]==='How to use it'&&s.h[12]==='12. The close'&&!/[«»]/.test(s.corps),quoi+' : script '+s.h.length+' parties ('+s.h[0]+')');
    attendu(s.t===titre,quoi+' : titre du script « '+s.t+' »');
  };
  await ecran('régie en anglais','The host\'s script');
  await R2.click('#rmenu');await R2.click('[data-rl="fr"]');
  await R2.waitForFunction(()=>LANG==='fr'&&LANGC==='en');
  await R2.keyboard.press('Escape');
  await ecran('régie en français, écran en anglais','Script de l’animateur'); // interface de la régie en français, paroles en anglais
  attendu((await R2.textContent('#ranhide'))==='Masquer','Bouton « Masquer » pas en français sur une régie en français');
  // Spécialistes : « Léa on “Animals” and Dad on “Acronyms” », dans la langue du contenu même si la régie est en français.
  const sp=await R2.evaluate(()=>{const g=GS;GS={phase:'play',grid:{attente:1,nb:4,spec:[['Léa','Animals'],['Dad','Acronyms']]}};const c=animCtx(),l=animLignes(c);GS=g;return{spec:c.spec,l}});
  attendu(sp.spec==='Léa on “Animals” and Dad on “Acronyms”'&&sp.l.length===2&&sp.l[1].includes(sp.spec),'Spécialistes en anglais : '+JSON.stringify(sp));
  await R2.click('#rmenu');await R2.click('[data-rl=""]');await R2.keyboard.press('Escape');
  console.log('Anglais : '+en.n+' répliques différentes, mêmes étapes et champs qu’en français, en anglais même sur une régie en français');
  console.log('Animation : 3 duels commentés, dernière réplique « '+fin[0].slice(0,60)+'… »');
});
