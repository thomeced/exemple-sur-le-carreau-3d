/* Test des plateaux à 6, 7 et 8 joueurs (story 12.4). Écran en 1920×1080, régie en 390×844.
   Lancer depuis la racine du dépôt :   node tests/plans.js   (N=7 : une seule taille)

   Vérifie, pour chaque taille :
   - géométrie : cases de même surface qui couvrent le sol sans se chevaucher, paires de voisins, trois voisins au moins ;
   - configuration sur la régie (bouton, libellé, noms) et sélecteur de tailles lisible ;
   - plateau sans défiler ; allumage case par case ; chacun garde sa catégorie ; aucune catégorie du catalogue coupée ;
   - mini-plateau de la régie sans chevauchement ;
   - partie jouée depuis la régie jusqu'à la finale (voisins seulement, case d'or à la bonne série), puis au sacre.
   Photos dans le dossier PHOTOS, s'il est donné. */
const {lancer,ouvrirEcranEtRegie,pause,etape,allumerEtTirer}=require('./serveur.js');
const attendu=(ok,msg)=>{if(!ok)throw new Error(msg)};
const photo=async(p,n)=>{if(process.env.PHOTOS)await p.screenshot({path:process.env.PHOTOS+'/'+n+'.png'})};
const PLANS={6:{paires:11,serie:2,forme:'Double moulinet'},7:{paires:12,serie:3,forme:'Rosace'},8:{paires:15,serie:3,forme:'Grand moulinet'}};
const NOMS=['Léa','Bartholomé','Papa','Marie-Antoinet','Max','Zoé','Jean-Philippe','Tom'];

async function avancerJusqua(jeu,cond,{pas=500,max=120000,quoi='condition'}={}){
  for(let t=0;t<=max;t+=pas){if(await jeu.evaluate(cond))return;await jeu.clock.runFor(pas);await pause(40)}
  throw new Error('Toujours pas atteint après '+max/1000+' s simulées : '+quoi);
}

const partie=n=>lancer('plans ('+n+' joueurs)',async env=>{
  const A=PLANS[n],{jeu,regie}=await ouvrirEcranEtRegie(env,{});
  await jeu.setViewportSize({width:1920,height:1080});
  await regie.setViewportSize({width:390,height:844});
  await regie.waitForSelector('#arb #setup:not([hidden])');
  await regie.selectOption('#gmode','grid');

  etape(n+' : géométrie');
  const g=await jeu.evaluate(n=>{const p=GPLANS['m'+n],B=p.bords.filter(b=>b[0]>=0&&b[1]>=0),R=p.rects;let ch=0;
    R.forEach((a,i)=>R.forEach((b,j)=>{if(j<i&&Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0])>1e-6&&Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1])>1e-6)ch++}));
    return{s:R.map(r=>r[2]*r[3]),sol:p.cote*p.rangs,ch,paires:new Set(B.map(b=>[b[0],b[1]].sort().join())).size,nb:B.length,v:R.map((_,i)=>B.filter(b=>b[0]===i||b[1]===i).length),
      ordre:[...p.ordre].sort().join(),nom:[...p.nom].sort().join(),long:Math.min(...B.map(b=>Math.hypot(b[4]-b[2],b[5]-b[3])))}},n);
  const tous=Array.from({length:n},(_,i)=>i).join();
  attendu(g.s.length===n&&g.s.every(x=>Math.abs(x-1)<1e-9)&&Math.abs(g.sol-n)<1e-9&&!g.ch,'Surfaces : '+JSON.stringify(g));
  attendu(g.paires===A.paires&&g.nb===A.paires&&Math.min(...g.v)>=3&&g.long>.2,'Voisins : '+JSON.stringify(g));
  attendu(g.ordre===tous&&g.nom===tous,'Ordres : '+JSON.stringify(g));

  etape(n+' : configuration');
  await regie.locator('#setup .segw[aria-label="Taille de la grille"] button').filter({hasText:n+' joueurs'}).click();
  attendu(await regie.evaluate(()=>document.querySelector('#gsize').selectedOptions[0].textContent)===A.forme+' ('+n+' joueurs)','Libellé de la liste');
  attendu(await regie.evaluate(()=>PICK.length)===n&&await regie.locator('#gnames .gpl').count()===n,n+' places attendues');
  for(let i=0;i<n;i++){await regie.fill('#gn'+i,NOMS[i]);await regie.dispatchEvent('#gn'+i,'change')}
  const voulu=await regie.evaluate(()=>Object.fromEntries(places().map((k,i)=>[nomDe(i),k])));
  const deborde=await regie.evaluate(()=>[...document.querySelectorAll('#setup .segw button')].filter(b=>b.scrollWidth>b.clientWidth+1||b.offsetHeight<44).map(b=>b.textContent));
  attendu(!deborde.length,'Boutons trop étroits : '+deborde);
  await photo(regie,n+'-regie-prep');
  await regie.click('#gosubmit');

  etape(n+' : allumage');
  await jeu.waitForFunction(n=>!!G&&!!G.plan&&G.cells.length===n,n);
  const vus=new Set();
  for(let k=0;k<160&&!(await jeu.evaluate(()=>G.lit==='attente'));k++){
    vus.add(await jeu.evaluate(()=>document.getElementById('grid').hidden?-1:document.querySelectorAll('#gboard path.gz:not([fill="#0B1548"])').length));
    await jeu.clock.runFor(100);await pause(10)}
  for(let k=0;k<=n;k++)attendu(vus.has(k),'Allumage case par case : '+[...vus]);
  const b=await jeu.evaluate(()=>({z:document.querySelectorAll('#gboard path.gz').length,t:document.querySelectorAll('#gboard text.gl').length,
    bas:document.querySelector('#gboard svg').getBoundingClientRect().bottom,scroll:document.documentElement.scrollHeight<=innerHeight+1,
    cat:Object.fromEntries(G.cells.map(c=>[G.players[c.owner].name,c.cat]))}));
  attendu(b.z===n&&b.t===n&&b.scroll&&b.bas<=1080,'Plateau : '+JSON.stringify(b));
  attendu(JSON.stringify(Object.entries(b.cat).sort())===JSON.stringify(Object.entries(voulu).sort()),'Catégories des joueurs : '+JSON.stringify([voulu,b.cat]));
  const coupes=await jeu.evaluate(()=>{const g=G.cells.map(c=>c.cat),out=[];for(const k of catalogue()){G.cells.forEach(c=>c.cat=k);gpaint(i=>G.cells[i].owner);
    document.querySelectorAll('#gboard text.gl').forEach(t=>{const B=t.getBBox(),C=GV.cells[+t.dataset.i];if([...t.querySelectorAll('.gc')].map(s=>s.textContent).join(' ')!==DATA[k].label||B.width>C.w||B.height>C.h)out.push(DATA[k].label+' ('+t.dataset.i+')')})}
    G.cells.forEach((c,i)=>c.cat=g[i]);gridRender();return out});
  attendu(!coupes.length,'Catégories coupées ou trop grandes : '+coupes.join(', '));
  await photo(jeu,n+'-jeu-allume');

  etape(n+' : mini-plateau');
  await regie.waitForSelector('#rgrid .rmini.m'+n);
  const m=await regie.evaluate(()=>{const c=document.querySelector('#rgrid .rmini').getBoundingClientRect();return[...document.querySelectorAll('#rgrid .rmini span')].map(e=>{const r=e.getBoundingClientRect();return[r.left-c.left,r.top-c.top,r.right-c.left,r.bottom-c.top,c.width,c.height]})});
  attendu(m.length===n&&m.every(r=>r[2]-r[0]>10&&r[3]-r[1]>10&&r[0]>=3&&r[1]>=3&&r[2]<=r[4]-3&&r[3]<=r[5]-3),'Mini-plateau : '+JSON.stringify(m));
  for(let i=0;i<n;i++)for(let j=0;j<i;j++)attendu(m[i][2]<=m[j][0]||m[j][2]<=m[i][0]||m[i][3]<=m[j][1]||m[j][3]<=m[i][1],'Mini-plateau, chevauchement : '+i+' et '+j);

  // Joue un duel depuis la régie, gagné par l'attaquant ('a') ou par le défenseur ('d').
  const duel=async(gagne,nom)=>{
    await avancerJusqua(jeu,()=>!G.draw&&!G.hold&&!gAnimT&&!document.getElementById('grid').hidden,{quoi:'plateau prêt'});
    await jeu.clock.runFor(500);await pause(60);
    await regie.waitForSelector('#rgrid:not([hidden]) [data-f^="sel"]');
    const f=await regie.evaluate(()=>[...document.querySelectorAll('#rgrid [data-f^="sel"]')].map(b=>+b.dataset.f.slice(3)));
    const v=await jeu.evaluate(()=>[...new Set(G.plan.bords.filter(b=>b[0]>=0&&b[1]>=0).map(b=>[G.cells[b[0]].owner,G.cells[b[1]].owner]).filter(o=>o[0]!==o[1]&&o.includes(G.ch)).map(o=>o[0]===G.ch?o[1]:o[0]))]);
    attendu(f.slice().sort().join()===v.sort().join(),'Adversaires proposés '+f+', voisins '+v);
    if(nom){await photo(jeu,nom);await photo(regie,nom+'-regie')}
    await regie.click('#rgrid [data-f="sel'+f[0]+'"]');await regie.click('#rgrid [data-f="duel"]');
    await regie.waitForSelector('#rgo:not([hidden])');await regie.click('#rgo');
    await avancerJusqua(jeu,()=>S&&S.started,{quoi:'duel commencé'});
    await jeu.evaluate(g=>{const p=G.ch,k=S.pid.indexOf(p),perd=g==='a'?1-k:k;S.turn=perd;S.t[perd]=200},gagne);
    await avancerJusqua(jeu,()=>!document.getElementById('end').hidden,{quoi:'fin du duel'});
    await avancerJusqua(jeu,()=>!document.getElementById('grid').hidden,{max:15000,quoi:'retour au plateau'});
    await avancerJusqua(jeu,()=>!G.hold&&!gAnimT,{pas:200,max:15000,quoi:'fin de la vague'});
  };
  etape(n+' : duels jusqu’à la finale');
  await allumerEtTirer(jeu,regie);
  for(let k=1;k<=n-2;k++){
    await duel(k===n-2?'d':'a',n+'-jeu-tour'+k);
    if(k<=A.serie)attendu(await jeu.evaluate(()=>!!G.players[G.ch].gold)===(k===A.serie),'Case d’or après '+k+' victoire(s)');
  }
  await avancerJusqua(jeu,()=>!!G.fin&&G.fin.libre,{quoi:'finale'});await jeu.clock.runFor(800);await pause(60);
  attendu(await jeu.evaluate(()=>document.querySelectorAll('#gboard text.gl').length===2),'Finale à deux');
  await photo(jeu,n+'-jeu-finale');
  etape(n+' : finale, puis sacre');
  await regie.waitForSelector('#rgrid [data-f="ford0"]');await regie.click('#rgrid [data-f="ford0"]');
  for(let k=0;k<2;k++){
    await avancerJusqua(jeu,()=>G.fin.libre&&document.getElementById('game').hidden,{quoi:'manche libre'});
    await regie.waitForSelector('#rgrid [data-f="fman"]');await regie.click('#rgrid [data-f="fman"]');
    await regie.waitForSelector('#rgo:not([hidden])');await regie.click('#rgo');
    await avancerJusqua(jeu,()=>S&&S.started,{quoi:'manche commencée'});
    await jeu.evaluate(()=>{const p=S.pid.indexOf(G.fin.b);S.turn=p;S.t[p]=200});
    await avancerJusqua(jeu,()=>!document.getElementById('end').hidden,{quoi:'fin de la manche'});
    await avancerJusqua(jeu,()=>!document.getElementById('grid').hidden,{max:15000,quoi:'retour'});
  }
  await avancerJusqua(jeu,()=>!!G.sacreFait,{max:30000,quoi:'sacre'});
  attendu(await jeu.evaluate(()=>new Set(G.cells.map(c=>c.owner)).size===1),'Le vainqueur doit tout avoir');
},{largeur:1920,hauteur:1080,finale:true,delai:300000});
// Une taille par processus : le code de sortie est mauvais dès qu'une seule échoue.
if(process.env.N)partie(+process.env.N);
else for(const n of[6,7,8])if(require('child_process').spawnSync(process.execPath,[__filename],{stdio:'inherit',env:{...process.env,N:String(n)}}).status)process.exitCode=1;
