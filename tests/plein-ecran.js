/* Test du plein écran et de l'anti-veille (story 17.6, js/plein-ecran.js).
   Lancer depuis la racine du dépôt :   node tests/plein-ecran.js
   (Playwright vient de l'environnement ; rien à installer dans le dépôt. Voir tests/README.md.)

   Vérifie :
   - bouton : présent sur l'écran du jeu, au moins 40 px, sans recouvrir celui des sons ; absent de la régie, d'une TV et du
     jeu ouvert comme une application ; un appui entre en plein écran, un autre en sort ; il s'efface après 3 s, revient au
     premier geste ;
   - téléphone Android simulé : écran bloqué en paysage à l'entrée en plein écran ;
   - iPhone simulé (pas de plein écran) : le bouton ouvre l'aide, qui tient en 667×375, fermée par « Compris » et Échap ;
   - anti-veille : rien sur l'accueil, demandé dès que la régie est reliée, redemandé au retour sur la page, rendu à la fin ;
     sur la régie, demandé pendant la partie ;
   - manifest.webmanifest lisible, icônes présentes, à la bonne taille. */
const {lancer,ouvrirEcranEtRegie,pause,etape}=require('./serveur.js');
const attendu=(ok,msg)=>{if(!ok)throw new Error(msg)};
// Faux verrou de veille, compté dans window.V.
const VEILLE=()=>{window.V={n:0,actif:0,dernier:null};Object.defineProperty(navigator,'wakeLock',{configurable:true,value:{request:async()=>{V.n++;V.actif++;const e=new EventTarget();let fini=false;e.release=async()=>{if(fini)return;fini=true;V.actif--;e.dispatchEvent(new Event('release'))};V.dernier=e;return e}}})};
const IPHONE=()=>{for(const k of['fullscreenEnabled','webkitFullscreenEnabled'])Object.defineProperty(Document.prototype,k,{configurable:true,get:()=>false});Object.defineProperty(navigator,'standalone',{configurable:true,value:false})};
const APPLI=()=>Object.defineProperty(navigator,'standalone',{configurable:true,value:true});
const TV=()=>Object.defineProperty(navigator,'userAgent',{configurable:true,value:'Mozilla/5.0 (SMART-TV; LINUX; Tizen 7.0) AppleWebKit/537.36 Chrome/94 TV Safari/537.36'});
const ANDROID=()=>{const m=window.matchMedia.bind(window);window.matchMedia=q=>/pointer:coarse/.test(q)?{matches:true,addEventListener(){}}:m(q);Object.defineProperty(screen,'width',{value:844});Object.defineProperty(screen,'height',{value:390});
  window.LOCK=[];Object.defineProperty(screen,'orientation',{configurable:true,value:{lock:async o=>{LOCK.push(o)}}})};

lancer('plein-ecran',async env=>{
  const ouvrir=async(nom,prepa,suite='index.html?mode=serieux')=>{const p=await env.page(nom);if(prepa)await p.addInitScript(prepa);await p.goto(env.url+suite);await p.waitForFunction(()=>typeof isArb!=='undefined'&&document.readyState==='complete');await pause(150);return p};
  const plein=p=>p.evaluate(()=>!!document.fullscreenElement);

  etape('bouton');
  const o=await ouvrir('ordinateur');
  const b=await o.evaluate(()=>['.slc-fs-btn','.slc-snd-btn'].map(s=>{const r=document.querySelector(s).getBoundingClientRect();return{l:r.left,r:r.right,w:r.width,h:r.height}}));
  attendu(b[0].w>=40&&b[0].h>=40&&b[0].r<=b[1].l,'Bouton trop petit ou sur celui des sons : '+JSON.stringify(b));
  attendu(await o.getAttribute('.slc-fs-btn','aria-label')==='Plein écran','Nom du bouton');
  await o.click('.slc-fs-btn');await o.waitForFunction(()=>!!document.fullscreenElement);
  await o.waitForFunction(()=>document.querySelector('.slc-fs-btn').getAttribute('aria-label')==='Quitter le plein écran');
  await o.waitForSelector('.slc-fs-btn.repos',{state:'attached',timeout:6000});
  await o.mouse.move(300,300);await o.waitForSelector('.slc-fs-btn:not(.repos)');await pause(500);
  await o.click('.slc-fs-btn');await o.waitForFunction(()=>!document.fullscreenElement);
  await o.close();

  etape('pas de bouton : régie, TV, application');
  for(const [n,p,s] of [['régie',null,'index.html#arbitre'],['TV',TV],['application',APPLI]]){
    const x=await ouvrir(n,p,s);attendu(!await x.$('.slc-fs-btn'),'Bouton présent : '+n);await x.close()}

  etape('téléphone Android');
  const a=await ouvrir('android',ANDROID);
  await a.click('.slc-fs-btn');await a.waitForFunction(()=>LOCK.length>0);
  attendu((await a.evaluate(()=>LOCK.join()))==='landscape'&&await plein(a),'Paysage non demandé');
  await a.close();

  etape('iPhone');
  const i=await ouvrir('iphone',IPHONE);await i.setViewportSize({width:667,height:375});
  await i.click('.slc-fs-btn');await i.waitForSelector('#fsaide:not([hidden])');
  const r=await i.evaluate(()=>{const q=document.querySelector('#fsaide .panel').getBoundingClientRect();return[q.top,q.bottom,innerHeight,document.activeElement.id]});
  attendu(r[0]>=0&&r[1]<=r[2]&&r[3]==='fsok','Aide de l’iPhone coupée ou sans focus : '+r.join(', '));
  await i.keyboard.press('Escape');await i.waitForSelector('#fsaide',{state:'hidden'});
  await i.click('.slc-fs-btn');await i.click('#fsok');await i.waitForSelector('#fsaide',{state:'hidden'});
  attendu(await i.evaluate(()=>document.activeElement.className==='slc-fs-btn'),'Focus non rendu au bouton');
  await i.close();

  etape('anti-veille');
  await env.contexte.addInitScript(VEILLE);
  const seul=await ouvrir('accueil');await pause(3500);
  attendu(await seul.evaluate(()=>V.n)===0,'Veille bloquée sur l’accueil sans régie');await seul.close();
  const {jeu,regie}=await ouvrirEcranEtRegie(env,{horloge:false});
  await jeu.waitForFunction(()=>V.actif===1,null,{timeout:8000});
  attendu(await regie.evaluate(()=>V.n)===0,'Régie : veille bloquée avant la partie');
  await jeu.evaluate(()=>V.dernier.release());await jeu.waitForFunction(()=>V.actif===1&&V.n===2,null,{timeout:8000});
  await regie.selectOption('#gsize','2');await regie.click('#pdraw');await regie.click('#gosubmit');
  await jeu.waitForSelector('#grid:not([hidden])');
  await regie.waitForFunction(()=>V.actif===1,null,{timeout:8000});
  attendu(await jeu.evaluate(()=>V.actif)===1,'Écran : veille rendue pendant la partie');

  etape('manifeste et icônes');
  const m=await jeu.evaluate(async()=>{const u=document.querySelector('link[rel=manifest]').href,j=await(await fetch(u)).json(),t=[];
    for(const s of[...j.icons.map(x=>[new URL(x.src,u).href,parseInt(x.sizes)]),[document.querySelector('link[rel=apple-touch-icon]').href,180]]){const im=new Image();im.src=s[0];await im.decode();t.push(im.naturalWidth===s[1])}
    return{d:j.display,s:new URL(j.start_url,u).pathname,t}});
  attendu(m.d==='fullscreen'&&/index\.html$/.test(m.s)&&m.t.every(Boolean),'Manifeste : '+JSON.stringify(m));
});
