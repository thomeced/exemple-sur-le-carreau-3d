/* Test de l'affichage des raccourcis clavier en touches (story 11.4) : catégorie « Raccourcis clavier » du pack Pro
   (`affichage: "touches"`), écran du jeu en 1920×1080 et régie en 390×844.
   Lancer depuis la racine du dépôt :   node tests/raccourcis.js
   (Playwright vient de l'environnement ; rien à installer dans le dépôt. Voir tests/README.md.)

   Vérifie :
   - lecture du texte (SLC_PERSO.touches) : touche simple, équivalent Mac d'une touche « Ctrl (⌘) », combinaison Mac
     entière « Alt + Tab (⌘ + Tab) », touche de plusieurs mots « Retour arrière » ;
   - champ « affichage » : ignoré (avec un avertissement) hors association ou avec une autre valeur ;
   - les 40 raccourcis sur l'écran du duel : une tuile par touche, la ligne Mac quand il y en a une, tout dans le grand
     écran, aucune touche coupée sur deux lignes, tuiles de 48 px de texte au moins (lisible à 3 m) ;
   - duel réel lancé depuis la régie : touches dans la vignette de la régie, dans son cadre ; la consigne reste annoncée ;
   - les autres associations (Sigles du métier) gardent leur affichage ;
   - mode allégé (?lite=1) : mêmes touches, sans erreur.
   Le test échoue à la moindre erreur JavaScript ou console.error. */
const {lancer,ouvrirEcranEtRegie,pause,etape}=require('./serveur.js');
const attendu=(ok,msg)=>{if(!ok)throw new Error(msg)};

// Les 40 raccourcis affichés un par un sur l'écran du duel (sans régie : rendu seulement).
const tousLesRaccourcis=p=>p.evaluate(async()=>{
  const ko=[];let min=1e9,mac=0;
  const err=applyCfg({mode:'duel',pack:'pro',names:['Léa','Tom'],cat:'pro_raccourcis'});if(err)return{ko:[err]};
  S.started=true;
  for(const it of DATA.pro_raccourcis.items){
    S.cur=it;S.disp=it[3].aso;render();showCard();
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    const c=document.getElementById('card'),sc=c.closest('.dscreen').getBoundingClientRect(),r=SLC_PERSO.touches(it[3].aso);
    const k1=c.querySelectorAll('.slck-l:not(.slck-mac) > .slck-g > kbd.slck').length,km=c.querySelectorAll('.slck-mac > .slck-g > kbd.slck').length;
    if(!c.classList.contains('touches')||k1!==r.win.length||km!==(r.mac?r.mac.length:0))ko.push(it[3].aso+' : touches '+k1+'/'+r.win.length+', Mac '+km);
    if(r.mac)mac++;
    for(const e of c.querySelectorAll('kbd,.slck-p')){const b=e.getBoundingClientRect();if(b.left<sc.left-1||b.right>sc.right+1||b.top<sc.top-1||b.bottom>sc.bottom+1){ko.push(it[3].aso+' : déborde');break}}
    for(const k of c.querySelectorAll('kbd.slck')){if(k.getClientRects().length>1){ko.push(it[3].aso+' : touche coupée');break}}
    const first=c.querySelector('.slck-l:not(.slck-mac) kbd.slck');if(first)min=Math.min(min,parseFloat(getComputedStyle(first).fontSize));
  }
  toPrep();
  return{ko,min,mac};
});

lancer('raccourcis',async env=>{
  const jeu0=await env.page('rendu');
  const avert=[];
  jeu0.on('console',m=>{if(m.type()==='warning')avert.push(m.text())});
  await jeu0.goto(env.url+'index.html?mode=serieux&pack=pro');
  await jeu0.waitForFunction(()=>typeof applyCfg==='function'&&PACK==='pro');

  etape('lecture du texte');
  const lu=await jeu0.evaluate(()=>['F2','Ctrl (⌘) + Maj + T','Alt + Tab (⌘ + Tab)','Ctrl + Retour arrière (Option + Retour arrière)','Windows + point (Ctrl + ⌘ + Espace)'].map(t=>SLC_PERSO.touches(t)));
  attendu(JSON.stringify(lu[0])==='{"win":[{"k":"F2"}],"mac":null}','F2 : '+JSON.stringify(lu[0]));
  attendu(JSON.stringify(lu[1])==='{"win":[{"k":"Ctrl","alt":"⌘"},{"k":"Maj"},{"k":"T"}],"mac":null}','Ctrl (⌘) + Maj + T : '+JSON.stringify(lu[1]));
  attendu(JSON.stringify(lu[2])==='{"win":[{"k":"Alt"},{"k":"Tab"}],"mac":[{"k":"⌘"},{"k":"Tab"}]}','Alt + Tab (⌘ + Tab) : '+JSON.stringify(lu[2]));
  attendu(lu[3].win[1].k==='Retour arrière'&&lu[3].mac[0].k==='Option','Retour arrière : '+JSON.stringify(lu[3]));
  attendu(lu[4].mac.length===3&&lu[4].win[1].k==='point','Windows + point : '+JSON.stringify(lu[4]));

  etape('champ affichage');
  const aff=await jeu0.evaluate(()=>{
    addCats({t_trous:{label:'T',type:'trous',affichage:'touches',items:['chat','chien']},t_aso:{label:'T2',type:'assoc',affichage:'gros',items:[['a','b',1]]}});
    return [DATA.pro_raccourcis.affichage,DATA.t_trous.affichage,DATA.t_aso.affichage,DATA.pro_sigles.affichage];
  });
  attendu(JSON.stringify(aff)==='["touches","","",""]','Champ affichage : '+JSON.stringify(aff));
  attendu(avert.filter(a=>/Affichage ignoré/.test(a)).length===2,'Avertissements : '+avert.join(' | '));

  etape('les 40 raccourcis sur l’écran 1920×1080');
  const tous=await tousLesRaccourcis(jeu0);
  attendu(!tous.ko.length,tous.ko.length+' raccourci(s) mal affiché(s) :\n'+tous.ko.slice(0,8).join('\n'));
  attendu(tous.min>=48,'Touches trop petites pour une TV : '+tous.min+' px');

  etape('autres associations inchangées');
  const sig=await jeu0.evaluate(()=>{applyCfg({mode:'duel',pack:'pro',names:['A','B'],cat:'pro_sigles'});S.started=true;const it=DATA.pro_sigles.items[0];S.cur=it;S.disp=it[3].aso;render();showCard();
    const c=document.getElementById('card'),r={cls:c.className,kbd:c.querySelectorAll('kbd').length,aso:!!c.querySelector('.slcaso')};toPrep();return r});
  attendu(sig.cls==='aso'&&!sig.kbd&&sig.aso,'Sigles du métier : '+JSON.stringify(sig));
  await jeu0.close();

  etape('mode allégé');
  const lite=await env.page('allégé');
  await lite.setViewportSize({width:1920,height:1080});
  await lite.goto(env.url+'index.html?mode=serieux&pack=pro&lite=1');
  await lite.waitForFunction(()=>typeof applyCfg==='function'&&LITE);
  const tl=await tousLesRaccourcis(lite);
  attendu(!tl.ko.length,'Mode allégé :\n'+tl.ko.slice(0,5).join('\n'));
  await lite.evaluate(()=>localStorage.removeItem('slc-lite'));
  await lite.close();

  etape('duel réel : vignette de la régie');
  const {jeu,regie}=await ouvrirEcranEtRegie(env,{params:'&pack=pro'});
  await jeu.setViewportSize({width:1920,height:1080});
  await regie.setViewportSize({width:390,height:844});
  await regie.waitForSelector('#arb #setup:not([hidden])');
  await regie.waitForFunction(()=>PACK==='pro');
  await regie.selectOption('#gmode','duel');
  await regie.selectOption('#cat','pro_raccourcis');
  await regie.click('#gosubmit');
  await regie.waitForSelector('#rgo:not([hidden])');
  attendu(/que fait ce raccourci/i.test(await regie.textContent('#atype')),'Consigne : '+await regie.textContent('#atype'));
  await regie.click('#rgo');
  for(let t=0;t<15000&&!(await jeu.evaluate(()=>S&&S.started&&!S.counting));t+=500){await jeu.clock.runFor(500);await pause(40)}
  await regie.waitForFunction(()=>document.querySelector('#acard kbd.slck'));
  const v=await regie.evaluate(()=>{
    const c=document.getElementById('acard'),b=c.getBoundingClientRect(),r=SLC_PERSO.touches(R.disp);
    return{n:c.querySelectorAll('.slck-l:not(.slck-mac) > .slck-g > kbd.slck').length,att:r.win.length,
      dedans:[...c.querySelectorAll('kbd,.slck-p')].every(e=>{const x=e.getBoundingClientRect();return x.left>=b.left-1&&x.right<=b.right+1&&x.top>=b.top-1&&x.bottom<=b.bottom+1}),
      cons:!!c.querySelector('.slcaso-c'),disp:R.disp};
  });
  attendu(v.n===v.att&&v.dedans,'Vignette de la régie : '+JSON.stringify(v));
  attendu(!v.cons,'La vignette de la régie répète la consigne');
  const ecran=await jeu.evaluate(()=>({disp:S.disp,n:document.querySelectorAll('#card kbd.slck').length}));
  attendu(ecran.disp===v.disp&&ecran.n>0,'Écran et régie différents : '+JSON.stringify(ecran)+' / '+v.disp);
  console.log('Raccourcis : 40 affichés en touches ('+tous.mac+' avec la ligne Mac), touches de '+tous.min+' px au moins en 1920×1080 ; vignette de la régie : « '+v.disp+' »');
},{largeur:1920,hauteur:1080});
