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
   - boutons d'au moins 44 px.
   Le test échoue à la moindre erreur JavaScript ou console.error, dans l'un ou l'autre onglet. */
const {lancer,ouvrirEcranEtRegie,pause,etape,allumerEtTirer}=require('./serveur.js');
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
  attendu(/case d’or/.test(rares.or[0])&&rares.or[1].includes('Léa'),'Case d’or gagnée : '+rares.or.join(' / '));
  attendu(/arme secrète/.test(rares.defiOr[0])&&rares.defiOr[1].includes('Tom'),'Case d’or mise en jeu : '+rares.defiOr.join(' / '));
  attendu(/[Dd]ernier duel/.test(rares.dernier[0]),'Dernier duel : '+rares.dernier.join(' / '));
  for(const[k,l]of Object.entries(rares)){
    attendu(l.length>=1&&l.length<=2&&!/[\[\]{}]/.test(l.join()),k+' : '+JSON.stringify(l));
    if(k.startsWith('avant-'))attendu(l.length===2,k+' : pas de phrase propre au type');
  }

  etape('grille 2×2 avec des prénoms');
  await regie.selectOption('#gsize','2');
  await regie.click('#pdraw');
  if(await regie.isHidden('#gnames'))await regie.click('#gnbtn');
  const champs=regie.locator('#gnames input');
  for(let i=0;i<4;i++)await champs.nth(i).fill(NOMS[i]);
  await regie.click('#gosubmit');
  await jeu.waitForSelector('#grid:not([hidden])');
  // Plateau allumé, avant le tirage (story 7.1) : présenter les joueurs.
  await avancerJusqua(jeu,jeu,()=>G.lit==='attente',{pas:250,max:8000,quoi:'plateau allumé'});
  await regie.waitForFunction(()=>/présent/.test(document.getElementById('ranl').textContent));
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
    await verifier(regie,'adversaire choisi',[foe]);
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
    await verifier(regie,'fin du duel',w);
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
      for(const k of Object.keys(ANIM))for(let n=0;n<30;n++){ANIMST.n=n;const l=animLignes({k,...v});if(l.length>2)trop++;for(const t of l){vu.add(t);if(/[{}\[\]]/.test(t))acc++}}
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
  console.log('Animation : 3 duels commentés, dernière réplique « '+fin[0].slice(0,60)+'… »');
});
