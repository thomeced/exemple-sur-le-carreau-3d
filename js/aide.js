// Sur le carreau : aide à la prise en main : textes (AIDE_TXT, une seule source), répliques d'attente de la préparation, bandeau du plateau, guide de l'arbitre.
/* Chargé juste avant main.js : les textes reprennent les constantes du jeu (DUEL_SEC, GOLD_STREAK, GOLD_SEC). */
/* Textes du guide de l'arbitre et du bandeau : bloc « aide » de js/textes.js (story 13.2), dans la langue en
   cours, avec les constantes du jeu ({duelsec} : DUEL_SEC, {serie} : GOLD_STREAK, {orsec} : GOLD_SEC). */
const AIDE_C={lang:null,v:null};
Object.defineProperty(window,'AIDE_TXT',{get(){if(AIDE_C.lang!==LANG){AIDE_C.lang=LANG;AIDE_C.v=textesRemplir(TB('aide'),{duelsec:DUEL_SEC,serie:GOLD_STREAK,orsec:GOLD_SEC})}return AIDE_C.v}});

/* Répliques d'animateurs sur l'écran noir de la préparation (#hnprep, story 15.1), à la place des cartes « Comment jouer ».
   Une nouvelle toutes les 7 s (fondu sortant puis entrant de 1,2 s ; changement sec en mouvement réduit), dans la langue
   de l'écran (bloc « attente.repliques » de js/textes.js) ; ordre tiré au hasard, sans répétition avant que toutes
   soient passées (ni deux fois de suite d'un tour à l'autre). repliques() démarre (sans effet si elles tournent déjà
   dans la langue en cours : appelé à chaque rafraîchissement de l'accueil) ; repliquesStop() arrête, sans minuterie. */
const AIDE={gagne:null};
const aideReduit=()=>!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const REPL={on:false,lang:null,sac:[],der:-1,t:0,f:0};
const REPL_TEMPS={pas:7000,fondu:1200};
function replPeindre(){
  const L=TB('attente.repliques')||[];if(!L.length)return;
  if(!REPL.sac.length){
    REPL.sac=shuffle(L.map((_,k)=>k));
    const n=REPL.sac.length;if(n>1&&REPL.sac[n-1]===REPL.der)[REPL.sac[0],REPL.sac[n-1]]=[REPL.sac[n-1],REPL.sac[0]];
  }
  const k=REPL.der=REPL.sac.pop(),q=L[k];
  $('hnqt').textContent=T('attente.guillemets',{t:q[0]});$('hnqw').textContent=q[1];
}
function replPlanifier(){
  clearTimeout(REPL.t);clearTimeout(REPL.f);
  if(aideReduit()){REPL.t=setTimeout(()=>{replPeindre();replPlanifier()},REPL_TEMPS.pas);return}
  // La réplique s'efface 1,2 s avant son remplacement, puis la suivante apparaît en 1,2 s.
  REPL.t=setTimeout(()=>{
    $('hnq').classList.add('out');
    REPL.f=setTimeout(()=>{replPeindre();$('hnq').classList.remove('out');replPlanifier()},REPL_TEMPS.fondu);
  },REPL_TEMPS.pas-REPL_TEMPS.fondu);
}
function repliques(){
  if(REPL.on&&REPL.lang===LANG)return;
  repliquesStop();
  REPL.on=true;REPL.lang=LANG;REPL.sac=[];
  replPeindre();replPlanifier();
}
function repliquesStop(){
  clearTimeout(REPL.t);clearTimeout(REPL.f);REPL.t=REPL.f=0;REPL.on=false;
  $('hnq').classList.remove('out');
}

/* Bandeau d'aide du plateau (#gaide, un seul nœud aria-live) : une phrase par étape de la grille.
   aideBandeau(t) n'agit que si la phrase change (gridRender est appelé souvent) ; fondu court, aucun en mouvement réduit. */
const BANDEAU={t:null,f:0};
// Vainqueur du dernier duel, pour la phrase « gagne le duel » (gardée tant qu'il n'a pas choisi la suite).
function aideVictoire(w){AIDE.gagne={g:G,w}}
function aideTexteGrille(){
  const B=AIDE_TXT.bandeau,nom=i=>G.players[i].name;
  if(G.over)return[B.fin,nom(G.ch)];
  if(G.fin)return[B.finale,'']; // finale (story 16.1)
  if(G.lit===false)return[B.allumage,''];   // ouverture du plateau (story 7.1)
  if(G.lit==='attente')return[B.pret,''];
  if(G.draw)return[G.drawOpen?B.ouverture:B.tirage,''];
  if(G.sel!=null){
    if(AIDE.gagne)AIDE.gagne=null;
    const or=[G.ch,G.sel].filter(q=>G.players[q].gold).map(nom);
    if(or.length)return[or.length>1?B.or2:B.or,or.join(T('et'))];
    return[B.defie.replace('{d}',nom(G.sel)).replace('{c}',DATA[G.cells[G.sel].cat].label),nom(G.ch)];
  }
  if(AIDE.gagne&&AIDE.gagne.g===G&&AIDE.gagne.w===G.ch)return[B.victoire,nom(G.ch)];
  return[B.choix,nom(G.ch)];
}
function aideBandeau([modele,n]){
  const k=modele+'|'+n;if(k===BANDEAU.t)return;BANDEAU.t=k;
  const el=$('gaide'),peindre=()=>{
    el.textContent='';
    modele.split('{n}').forEach((part,i)=>{if(i){const b=document.createElement('strong');b.textContent=n;el.append(b)}if(part)el.append(part)});
    el.classList.remove('out');
  };
  clearTimeout(BANDEAU.f);
  if(aideReduit()||!el.textContent)return peindre();
  el.classList.add('out');BANDEAU.f=setTimeout(peindre,180);
}

/* Guide de l'arbitre (#rguide, téléphone) : 3 pages par-dessus la régie, qui continue de tourner dessous
   (arbRender ne touche pas au guide). guideArbitre(false) : seulement si ce téléphone ne l'a jamais vu ou passé
   (localStorage slc-guide-vu) ; guideArbitre(true) : bouton « ? ». */
const GUIDE={i:0,ouvert:false,retour:null};
function guideVu(){try{return localStorage.getItem('slc-guide-vu')==='1'}catch(e){return false}}
function guidePage(i){
  const P=AIDE_TXT.guide,n=P.length;GUIDE.i=Math.max(0,Math.min(n-1,i));
  const p=P[GUIDE.i];
  $('rgt').textContent=p.titre;$('rgp').textContent=p.texte;$('rgmini').hidden=!p.mini;
  $('rgnote').hidden=!p.note;$('rgnote').textContent=p.note||''; // rappel du même wifi (story 2.10)
  $('rguide').setAttribute('aria-label',T('guide.aria',{i:GUIDE.i+1,n}));
  [...$('rgdots').children].forEach((d,k)=>d.className=k===GUIDE.i?'on':'');
  $('rgprev').hidden=GUIDE.i===0;
  $('rgnext').textContent=GUIDE.i===n-1?T('guide.parti'):T('guide.suivant');
  $('rgt').focus();
}
function guideArbitre(force){
  if(GUIDE.ouvert||(!force&&guideVu()))return;
  GUIDE.ouvert=true;GUIDE.retour=force?$('rhelp'):null;$('rgst').textContent='';
  $('rguide').hidden=false;document.documentElement.classList.add('slc-guide');
  guidePage(0);
}
function guideFermer(msg){
  if(!GUIDE.ouvert)return;
  GUIDE.ouvert=false;try{localStorage.setItem('slc-guide-vu','1')}catch(e){}
  $('rguide').hidden=true;document.documentElement.classList.remove('slc-guide');
  $('rgst').textContent=msg;
  const r=GUIDE.retour&&!GUIDE.retour.hidden?GUIDE.retour:$('rhelp');r.focus();
}
$('rhelp').onclick=()=>guideArbitre(true);
$('rgskip').onclick=()=>guideFermer(T('guide.ferme'));
$('rgprev').onclick=()=>guidePage(GUIDE.i-1);
$('rgnext').onclick=()=>GUIDE.i===AIDE_TXT.guide.length-1?guideFermer(T('guide.termine')):guidePage(GUIDE.i+1);
// Glisser à gauche ou à droite pour changer de page ; flèches et Échap au clavier.
(()=>{let x0=null,y0=0;const g=$('rguide');
  g.addEventListener('touchstart',e=>{const t=e.changedTouches[0];x0=t.clientX;y0=t.clientY},{passive:true});
  g.addEventListener('touchend',e=>{if(x0==null)return;const t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;x0=null;
    if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy))guidePage(GUIDE.i+(dx<0?1:-1))});
  g.addEventListener('keydown',e=>{if(e.key==='Escape')guideFermer(T('guide.ferme'));else if(e.key==='ArrowRight')guidePage(GUIDE.i+1);else if(e.key==='ArrowLeft')guidePage(GUIDE.i-1)});
})();
