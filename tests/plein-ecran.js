/* Test du plein écran et de l'anti-veille (story 17.6, js/plein-ecran.js).
   Lancer depuis la racine du dépôt :   node tests/plein-ecran.js
   (Playwright vient de l'environnement ; rien à installer dans le dépôt. Voir tests/README.md.)

   Vérifie :
   - bouton : présent sur l'écran du jeu, au moins 40 px, sans recouvrir celui des sons ; absent de la régie, d'une TV et du
     jeu ouvert comme une application ; un appui entre en plein écran, un autre en sort ;
   - repos : plein écran ou non, les boutons (sons, plein écran, « Détails » fermé) et le pointeur s'effacent après 3 s et
     reviennent à la souris, au clavier ou au doigt ; un appui sur un bouton effacé ne le déclenche pas ; aussi sur une TV ;
   - téléphone Android simulé : écran bloqué en paysage à l'entrée en plein écran ;
   - iPhone simulé (pas de plein écran) : le bouton ouvre l'aide, qui tient en 667×375, fermée par « Compris » et Échap ;
   - anti-veille : rien sur l'accueil, demandé dès que la régie est reliée, redemandé au retour sur la page, rendu à la fin ;
     sur la régie, demandé pendant la partie ;
   - manifest.webmanifest lisible, icônes présentes, à la bonne taille. */
const {lancer,ouvrirEcranEtRegie,pause,etape,reveiller}=require('./serveur.js');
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
  const repos=async p=>{await p.waitForSelector('html.slc-repos',{state:'attached',timeout:6000});await pause(500)};
  const visibles=async(p,quoi,oui)=>{await pause(600);const l=await p.evaluate(()=>['.slc-fs-btn','.slc-snd-btn','#gdet:not(.on)'].map(s=>document.querySelector(s)).filter(Boolean).map(e=>getComputedStyle(e).opacity));attendu(l.length&&l.every(v=>v===(oui?'1':'0')),'Boutons '+(oui?'effacés':'affichés')+' ('+quoi+') : '+l)};
  const plein=p=>p.evaluate(()=>!!document.fullscreenElement);

  etape('bouton');
  const o=await ouvrir('ordinateur');
  const b=await o.evaluate(()=>['.slc-fs-btn','.slc-snd-btn'].map(s=>{const r=document.querySelector(s).getBoundingClientRect();return{l:r.left,r:r.right,w:r.width,h:r.height}}));
  attendu(b[0].w>=40&&b[0].h>=40&&b[0].r<=b[1].l,'Bouton trop petit ou sur celui des sons : '+JSON.stringify(b));
  attendu(await o.getAttribute('.slc-fs-btn','aria-label')==='Plein écran','Nom du bouton');
  await o.click('.slc-fs-btn');await o.waitForFunction(()=>!!document.fullscreenElement);
  await o.waitForFunction(()=>document.querySelector('.slc-fs-btn').getAttribute('aria-label')==='Quitter le plein écran');
  await repos(o);await reveiller(o);await visibles(o,'plein écran',true);
  await o.click('.slc-fs-btn');await o.waitForFunction(()=>!document.fullscreenElement);
  etape('repos hors plein écran');
  await repos(o);await visibles(o,'fenêtre',false);
  attendu(await o.evaluate(()=>getComputedStyle(document.body).cursor)==='none','Pointeur encore visible');
  await o.evaluate(()=>dispatchEvent(new PointerEvent('pointermove',{screenX:9,screenY:404})));
  await o.evaluate(()=>dispatchEvent(new PointerEvent('pointermove',{screenX:9,screenY:404})));await repos(o);
  await o.evaluate(()=>dispatchEvent(new PointerEvent('pointermove',{screenX:9,screenY:404})));
  attendu(await o.evaluate(()=>document.documentElement.classList.contains('slc-repos')),'Boutons réveillés sans mouvement');
  await o.keyboard.press('Shift');await visibles(o,'clavier',true);
  await o.close();
  const tv=await ouvrir('TV au repos',TV);await repos(tv);await tv.keyboard.press('ArrowDown');await visibles(tv,'TV',true);await tv.close();
  const tc=await env.navigateur.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true}),t=await tc.newPage();
  await t.route(u=>!u.href.startsWith(env.url),r=>r.fulfill({status:200,body:''}));
  await t.goto(env.url+'index.html?mode=serieux&3d=0');await repos(t);
  const son=()=>t.getAttribute('.slc-snd-btn','aria-pressed'),av=await son(),bs=await t.evaluate(()=>{const r=document.querySelector('.slc-snd-btn').getBoundingClientRect();return[r.left+20,r.top+20]});
  await t.touchscreen.tap(...bs);await visibles(t,'doigt',true);attendu(await son()===av,'Appui passé sur un bouton effacé');
  await t.touchscreen.tap(...bs);await pause(100);attendu(await son()!==av,'Bouton des sons sans effet au doigt');await tc.close();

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
  await repos(jeu);await visibles(jeu,'plateau',false);
  await reveiller(jeu);await jeu.click('#gdet');await repos(jeu);
  attendu(await jeu.evaluate(()=>getComputedStyle(document.getElementById('gdet')).opacity)==='1','« Masquer les détails » effacé, panneau ouvert');
  attendu(!await regie.evaluate(()=>document.documentElement.classList.contains('slc-repos')),'Repos sur la régie');
  attendu(await jeu.evaluate(()=>V.actif)===1,'Écran : veille rendue pendant la partie');

  etape('manifeste et icônes');
  const m=await jeu.evaluate(async()=>{const u=document.querySelector('link[rel=manifest]').href,j=await(await fetch(u)).json(),t=[];
    for(const s of[...j.icons.map(x=>[new URL(x.src,u).href,parseInt(x.sizes)]),[document.querySelector('link[rel=apple-touch-icon]').href,180]]){const im=new Image();im.src=s[0];await im.decode();t.push(im.naturalWidth===s[1])}
    return{d:j.display,s:new URL(j.start_url,u).pathname,t}});
  attendu(m.d==='fullscreen'&&/index\.html$/.test(m.s)&&m.t.every(Boolean),'Manifeste : '+JSON.stringify(m));
});
