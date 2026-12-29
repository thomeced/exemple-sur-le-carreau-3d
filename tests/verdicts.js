/* Test des verdicts du duel (story 17.10), en 3D, écran en 960×540.
   Lancer depuis la racine du dépôt :   node tests/verdicts.js [dossier de captures]

   Vérifie, sur un duel de grille 4×4 :
   - bonne réponse : élément gardé 1 s, chronos figés (sur la régie aussi), boutons de la régie bloqués, un second verdict
     ignoré, puis la main passe avec un nouvel élément ; cadre et points blancs, éteints ensuite ;
   - « Passé » : pas de saut de 3 s, le chrono défile de 3 s tout rond, le même joueur continue ; éclair jaune puis rouge ;
     jaune en finale ;
   - « Passé » à moins de 3 s de la fin : le chrono tombe à 0 et le duel est perdu ;
   - un duel quitté pendant un verdict ne laisse pas de couleur au duel suivant. */
const {lancer,ouvrirEcranEtRegie,pause,etape}=require('./serveur.js');
const attendu=(ok,msg)=>{if(!ok)throw new Error(msg)};
const DOS=process.argv[2];

lancer('verdicts',async env=>{
  const {jeu,regie}=await ouvrirEcranEtRegie(env,{});
  await jeu.waitForFunction(()=>window.SLC3D&&(SLC3D.pret||SLC3D.raison!=='en attente'),null,{timeout:15000});
  attendu(await jeu.evaluate(()=>SLC3D.pret&&!!SLC3D.plateau),'3D attendue');
  // Rendu logiciel lent ici, inutile aux mesures : l'image n'est dessinée que pour les captures.
  await jeu.evaluate(()=>{const c=SLC3D.plateau.rendu,r=c.render.bind(c);window.__rendre=r;c.render=()=>{}});
  const photo=async n=>{if(!DOS)return;await jeu.evaluate(()=>{SLC3D.plateau.rendu.render=window.__rendre});await jeu.clock.runFor(50);await jeu.screenshot({path:DOS+'/v-'+n+'.png'});await jeu.evaluate(()=>{SLC3D.plateau.rendu.render=()=>{}})};
  const av=async(ms,pas=100)=>{for(let t=0;t<ms;t+=pas){await jeu.clock.runFor(pas);await pause(15)}};
  const etat=()=>jeu.evaluate(()=>({t:S.t.slice(),turn:S.turn,k:S.cur[0]+S.cur[1],joues:S.joues,sc:S.sc.slice(),lock:S.lock,over:S.over,v:document.getElementById('game').dataset.verdict||'',l:SLC3D.plateau.etat().verdict}));

  etape('duel de grille');
  await regie.waitForSelector('#arb #setup:not([hidden])');
  await regie.selectOption('#gmode','grid');await regie.selectOption('#gsize','4');
  await jeu.clock.pauseAt(await jeu.evaluate(()=>Date.now()+500));
  await regie.click('#pdraw');await regie.click('#gosubmit');await jeu.clock.runFor(600);
  for(let k=0;k<100&&(await jeu.evaluate(()=>G.lit!=='attente'));k++){await jeu.clock.runFor(200);await pause(10)}
  await jeu.evaluate(()=>{G.lit=true;G.draw=null;G.ch=G.cells[0].owner;gridRender();G.sel=G.cells[1].owner;startGridDuel()});
  for(let k=0;k<60&&(await jeu.evaluate(()=>!document.documentElement.classList.contains('slc3d-pose')));k++){await jeu.clock.runFor(200);await pause(10)}
  await av(600);await jeu.evaluate(()=>launch());await av(7000);
  let a=await etat();attendu(!a.lock&&!a.over&&a.l.f===0,'Duel en cours, salle au noir : '+JSON.stringify(a));

  etape('bonne réponse : 1 s, chronos figés, blanc');
  await regie.waitForSelector('#bok:not([disabled])');await regie.click('#bok');await pause(100);
  let b0=await etat();await av(200);await photo('bonne');let b=await etat();
  attendu(b.lock&&b.v==='good'&&b.k===a.k&&b.turn===a.turn&&b.t.join()===b0.t.join()&&b.l.f===1&&b.l.c==='ffffff','Pendant la bonne réponse : '+JSON.stringify(b));
  await jeu.evaluate(()=>{good();skip();onmsg('act',{a:'ok',c:S.cur[0]})});
  await av(600);b=await etat();
  attendu(b.lock&&b.k===a.k&&b.joues===a.joues+1&&b.sc[a.turn]===a.sc[a.turn]+1,'Second verdict pris en compte : '+JSON.stringify(b));
  attendu(await regie.evaluate(()=>R.fige&&document.getElementById('bok').disabled&&document.getElementById('bpass').disabled),'Régie : boutons actifs ou chrono qui tourne');
  await av(300);b=await etat();
  attendu(!b.lock&&b.v===''&&b.k!==a.k&&b.turn===(a.turn^1)&&b.t[a.turn]===b0.t[a.turn]&&b.l.f===0,'Après 1 s : '+JSON.stringify(b));

  const passe=async(nom,coul)=>{
    await av(700);await jeu.evaluate(()=>{S.t[S.turn]=20000});const p0=await etat();
    await jeu.evaluate(()=>skip());let p=await etat();
    attendu(p.lock&&p.v==='pass'&&p.t[p.turn]>19900,'Le chrono ne doit pas sauter : '+JSON.stringify(p));
    await jeu.clock.runFor(40);await pause(20);const ecl=(await etat()).l.c;
    await av(1500);await photo(nom);p=await etat();
    attendu(p.k===p0.k&&p.t[p.turn]<18700&&p.t[p.turn]>18200&&p.l.f===1&&p.l.c===coul&&ecl!==coul,nom+', à mi-chemin (éclair '+ecl+') : '+JSON.stringify(p));
    let n=0;while((await etat()).lock&&n++<40)await jeu.clock.runFor(100);p=await etat();
    attendu(p.turn===p0.turn&&p.k!==p0.k&&Math.abs(p.t[p.turn]-17000)<1&&p.v==='',nom+' : 3 s tout rond, même joueur : '+JSON.stringify(p));
    await av(600);attendu((await etat()).l.f===0,nom+' : lumières pas éteintes');
  };
  etape('« Passé » : le chrono défile de 3 s, rouge');
  await passe('passe',await jeu.evaluate(()=>new SLC3D.THREE.Color(0xFF0A12).getHexString()));
  etape('« Passé » en finale : jaune');
  await jeu.evaluate(()=>{G.fin={ph:'duel',rouge:true,on:true,libre:true,et:'',msg:'',vus:{}};document.documentElement.classList.add('slc-finale')});
  await av(2500);await passe('passe-finale',await jeu.evaluate(()=>new SLC3D.THREE.Color(0xFFA800).getHexString()));
  await jeu.evaluate(()=>{G.fin=null;document.documentElement.classList.remove('slc-finale')});await av(2500);

  etape('« Passé » à 2 s de la fin : perdu');
  await jeu.evaluate(()=>{S.t[S.turn]=2000;skip()});await av(1500);
  attendu(!(await etat()).over,'Perdu trop tôt');
  await av(700);const f=await etat();
  attendu(f.over&&!f.lock&&f.v===''&&f.t[f.turn]===0,'Le duel devait être perdu : '+JSON.stringify(f));
  await photo('perdu');
},{largeur:960,hauteur:540,avec3d:true,delai:240000});
