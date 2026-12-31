/* Test des plateaux à 6, 7 et 8 joueurs en 3D (story 12.4), sur le modèle de cinq3d.js. Écran en 960×540.
   Lancer depuis la racine du dépôt :   node tests/plans3d.js   (N=7 : une seule taille)
   Vérifie : dalles aux dimensions du plan et à la couleur de leur zone SVG ; un trait par bord marqué ; un nom par joueur,
   qui tient dans son territoire (allumage, vue Grille, après chaque capture, finale) ; clic sur une dalle ; vague ; passage
   d'une grille 2×2 au plateau et retour. Photos dans le dossier PHOTOS, s'il est donné. */
const {lancer,ouvrirEcranEtRegie,pause,etape}=require('./serveur.js');
const attendu=(ok,msg)=>{if(!ok)throw new Error(msg)};
const partie=n=>lancer('plans3d ('+n+' joueurs)',async env=>{
  const N=n;
  const {jeu}=await ouvrirEcranEtRegie(env,{});
  const photo=async n=>{if(process.env.PHOTOS)await jeu.screenshot({path:process.env.PHOTOS+'/'+N+'-'+n+'.png'})};
  const avancer=async(ms,pas=200)=>{for(let t=0;t<ms;t+=pas){await jeu.clock.fastForward(pas);await pause(15)}};
  const jusqua=async(f,quoi,max=60000)=>{for(let t=0;t<max;t+=250){if(await jeu.evaluate(f))return;await jeu.clock.fastForward(250);await pause(15)}throw new Error('Pas atteint : '+quoi)};
  await jeu.waitForFunction(()=>window.SLC3D&&SLC3D.pret&&SLC3D.plateau,null,{timeout:20000});
  await jeu.clock.pauseAt(await jeu.evaluate(()=>Date.now()+500));
  const lance=t=>jeu.evaluate(t=>{const n=t[0]==='m'?+t[1]:4;return applyCfg({mode:'grid',size:t,names:['Léa','Bartholomé','Papa','Marie-Antoinet','Max','Zoé','Jean-Philippe','Tom'].slice(0,n),keys:['capitales','fromages','jeuxvideo',...catalogue()].filter((k,i,a)=>DATA[k]&&enCatalogue(k)&&a.indexOf(k)===i).slice(0,n)})},t);
  // Chaque nom (largeur du texte comprise) reste dans le territoire de son joueur.
  const noms=async q=>{const r=await jeu.evaluate(()=>{const S1=SLC3D.plateau.dalles()[0].geometry.parameters.width/G.plan.rects[0][2],C=G.plan.cote,D=G.plan.rangs,out=[];
      SLC3D.plateau.etiquettes().forEach((m,o)=>{if(!m.visible)return;const lt=m.material.userData.lt,w=.98*lt*m.scale.x/2,h=.21*m.scale.y,x=m.position.x/S1+C/2,y=m.position.z/S1+D/2;
        for(const[a,b]of[[-w,-h],[w,-h],[w,h],[-w,h],[0,0]])if(!G.plan.rects.some((r,i)=>G.cells[i].owner===o&&x+a>=r[0]-.01&&x+a<=r[0]+r[2]+.01&&y+b>=r[1]-.01&&y+b<=r[1]+r[3]+.01))out.push(G.players[o].name+' '+[x,y,w,h].map(v=>v.toFixed(2)))});
      return{n:SLC3D.plateau.etiquettes().size,out}});
    attendu(r.n===await jeu.evaluate(()=>G.players.filter(p=>p.alive).length),q+' : '+r.n+' noms');attendu(!r.out.length,q+' : nom hors de son territoire : '+r.out.join(' ; '))};
  const copie=async q=>{const r=await jeu.evaluate(()=>{const c=new SLC3D.THREE.Color(),z=[...document.querySelectorAll('#gboard path.gz')];
      return{d:SLC3D.plateau.dalles().filter((d,i)=>{c.set(z[i].getAttribute('fill'));return Math.abs(d.material.color.r-c.r)+Math.abs(d.material.color.g-c.g)+Math.abs(d.material.color.b-c.b)>.02}).length,
        t:SLC3D.plateau.lignes().filter(t=>t.visible).length,s:document.querySelectorAll('#gboard path.ge.fr,#gboard path.ge.bd').length}});
    attendu(!r.d&&r.t===r.s,q+' : dalles ou traits différents du plateau SVG : '+JSON.stringify(r))};

  etape('2×2 puis plateau');
  await lance('2');await jusqua(()=>G&&G.lit==='attente','2×2 allumé');
  attendu(await jeu.evaluate(()=>SLC3D.plateau.dalles().length)===4,'4 dalles en 2×2');
  await jeu.evaluate(()=>backToStart());await avancer(500);
  attendu(await lance('m'+N)==='','Plateau refusé');
  await jusqua(()=>G.litRows===3,'trois cases allumées');await avancer(300,100);await photo('3d-allumage');
  await jusqua(()=>G.lit==='attente','plateau allumé');await avancer(1500);
  const d=await jeu.evaluate(()=>SLC3D.plateau.dalles().map(x=>[x.geometry.parameters.width,x.geometry.parameters.depth]));
  attendu(d.length===N&&d.every(q=>Math.abs(q[0]*q[1]-d[0][0]*d[0][1])<1e-6),'Dalles : '+JSON.stringify(d));
  await noms('Gradins');await copie('Gradins');await photo('3d-gradins');

  etape('vue Grille');
  await jeu.evaluate(()=>gdrawOpen());await jusqua(()=>!G.draw,'tirage fini');await avancer(1500);
  await noms('Grille');await copie('Grille');await photo('3d-grille');
  const cible=await jeu.evaluate(()=>{const f=gfoes()[0],p=SLC3D.plateau.dalles()[f].position.clone().project(SLC3D.plateau.camera);return{f,x:(p.x+1)/2*innerWidth,y:(1-p.y)/2*innerHeight}});
  await jeu.mouse.click(cible.x,cible.y);
  attendu(await jeu.evaluate(()=>G.sel)===cible.f,'Clic sur une dalle : G.sel');await avancer(600);await photo('3d-choix');

  etape('captures');
  const capture=async(w,n)=>{await jeu.evaluate(g=>{if(G.sel==null){G.sel=gfoes()[0]}startGridDuel();const a=G.ch,b=G.sel;S.over=true;S.started=true;S.winP=g==='a'?a:b;S.loseP=g==='a'?b:a;gridAfterDuel()},w);
    await jusqua(()=>!!G.vague,'vague');await avancer(1000,100);await photo('3d-vague'+n);await jusqua(()=>!G.vague&&!gAnimT,'fin de la vague');await avancer(4500)};
  const serie=await jeu.evaluate(()=>gserie());
  for(let k=1;k<=N-3;k++){await capture('a',k);await noms('capture '+k);await copie('capture '+k);await photo('3d-capture'+k);
    if(k===serie)attendu(await jeu.evaluate(()=>G.players[G.ch].gold),'Case d’or')}
  etape('finale');
  await capture('a',N-2);await jusqua(()=>G.fin&&G.fin.libre,'finale');await avancer(2500);await noms('Finale');await photo('3d-finale');
  await jeu.evaluate(()=>backToStart());await avancer(500);await lance('2');await jusqua(()=>G&&G.lit==='attente','2×2 de nouveau');
  attendu(await jeu.evaluate(()=>SLC3D.plateau.dalles().length)===4,'Retour à 4 dalles');
},{largeur:960,hauteur:540,avec3d:true,finale:true,delai:600000});
// Une taille par processus : le code de sortie est mauvais dès qu'une seule échoue.
if(process.env.N)partie(+process.env.N);
else for(const n of[6,7,8])if(require('child_process').spawnSync(process.execPath,[__filename],{stdio:'inherit',env:{...process.env,N:String(n)}}).status)process.exitCode=1;
