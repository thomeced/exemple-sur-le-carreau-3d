// Sur le carreau : la finale en deux manches gagnantes (story 16.1, epic E16, docs/stories/16.1-finale.md).
/* ---------- Finale ----------
   Quand un duel laisse deux joueurs, la vague de capture se joue comme d'habitude, puis le plateau bascule en finale
   (ambiance « Rubis », classe slc-finale sur <html>). État G.fin :
     ph     : 'bascule' (vague en cours), 'ordre', 'pret', 'mystere' (1 – 1, manche décisive à choisir), 'duel', 'fin' ;
     a, b   : les deux finalistes (a = plus grand territoire ; à égalité, le vainqueur du dernier duel) ; egal : égalité ;
     cats   : [catégorie de a, catégorie de b] ; ordre : catégories des manches 1 et 2 ;
     m      : manche à jouer (0, 1, 2) ; sc : manches gagnées [a, b] ; cat : catégorie de la manche ; first : 0 = a commence.
   Mise en scène « Le noir complet » (story 16.2), lue aussi par js/plateau.js et js/salle3d.js :
     t0     : début de la bascule (performance.now), 0 en mouvement réduit ; tFin : instant où « Finale » s'allume ;
     et     : rangs éteints, depuis l'avant ; rouge : les couleurs Rubis ont remplacé le bleu (pendant le noir) ;
     on     : finalistes rallumés [a, b] ; ecran : le grand écran est en vue ;
     msg    : l'écran peut afficher un message ; libre : une manche peut se lancer (sinon attente garde l'ordre reçu) ;
     vus    : pastilles allumées [a, b] (en retard sur sc, le temps du retour au plateau) ; coup : {i, t0} projecteur du point.
   Tous les choix (ordre, catégorie de la manche décisive, premier joueur) se font sur la régie (ou dans « Détails ») ;
   la TV n'affiche que la manche, sa catégorie une fois connue, et le score (décision de Ced du 18/12/2026). */
const FINALE=(()=>{try{const m=/[?&]finale=([01])/.exec(location.search);if(m)return m[1]==='1';return localStorage.getItem('slc-finale')!=='0'}catch(e){return true}})();
const FIN_MIN=20; // éléments minimum d'une catégorie proposée pour la manche décisive
const FC={a:'#C8203A',b:'#5E6273'}; // territoires des deux finalistes sur le plateau
const FNOIR='#020204'; // case éteinte pendant la bascule
/* Minutage de la bascule (ms), d'après la maquette validée par Ced le 28/12/2026, version « Le noir complet » :
   https://claude.ai/artifact/GXBqqQUM54uKkvRTRa1yGX. bat : battements de la ligne rouge ; msg : durée minimale de « Finale ». */
const FT={cam:700,camD:2300,rangs:1300,eteint:1100,noir:2600,bat:[3000,3800],rouge:3400,neon:4400,trace:900,a:4900,b:5350,titre:5900,msg:2000,
  point:300,suite:1700,cat:600,lance:1800,revele:2600};
const gfinActive=()=>!!(G&&G.fin&&!G.over&&G.fin.ph!=='bascule');
const gfinNom=i=>G.players[i].name;
const gfinRouge=()=>gfinActive()&&!!G.fin.rouge;
// Case éteinte : rang déjà éteint, ou territoire pas encore rallumé (js/plateau.js, gdark).
const gfinNoire=i=>{if(!gfinActive())return false;const F=G.fin;
  if(F.rouge)return!F.on[G.cells[i].owner===F.a?0:1];return grangDe(i)<F.et};
const gfinLabel=k=>(DATA[k]||{}).label||'';
const gfinManche=F=>F.m>=2?T('fin.decisive'):T('fin.manche',{n:F.m+1});

// Duel qui laisse deux joueurs (gridAfterDuel) : la finale se prépare pendant la vague.
function gfinPrepare(){
  const v=G.players.map((_,i)=>i).filter(i=>G.players[i].alive),n=i=>G.cells.filter(c=>c.owner===i).length;
  let[a,b]=v[0]===G.ch?v:[v[1],v[0]]; // à égalité, le vainqueur du dernier duel choisit
  if(n(b)>n(a))[a,b]=[b,a];
  G.players.forEach(p=>{p.gold=false;p.streak=0});G.use.clear();
  if(G.anim)G.anim.or=false;G.note='';
  G.fin={ph:'bascule',a,b,egal:n(a)===n(b),cats:[G.cells[a].cat,G.cells[b].cat],ordre:null,m:0,sc:[0,0],cat:null,first:0,
    t0:0,tFin:0,et:0,rouge:false,on:[false,false],ecran:false,msg:false,libre:false,attente:null,vus:[0,0],coup:null};
}
// Étapes de la mise en scène : chacune ne joue que si la même finale est encore en cours.
let FINT=[];
function gfinDans(ms,f){const F=G.fin;FINT.push(setTimeout(()=>{if(G&&G.fin===F&&!G.over)f(F)},ms))}
function gfinTStop(){FINT.forEach(clearTimeout);FINT=[]}
// Repeint le plateau sans le reconstruire (couleurs, traits, noms et pastilles).
function gfinPeindre(){if(GV&&!$('grid').hidden)gpaint(i=>G.cells[i].owner);gfinRender()}
/* Fin de la vague : bascule en finale. Le sol s'éteint rang par rang, noir et deux battements, puis le liseré, un
   projecteur par finaliste et « Finale » sur le grand écran. La régie peut choisir l'ordre dès le début : la TV ne le
   montre qu'après « Finale ». Mouvement réduit : fondu au noir, puis au rouge. */
function gfinale(){
  if(!G||!G.fin||G.fin.ph!=='bascule')return;
  const F=G.fin,R=document.documentElement.classList,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,ny=grangs();
  gfinTStop();F.ph='ordre';
  const rouge=()=>{F.rouge=true;F.ecran=true;R.add('slc-finale')};
  const titre=()=>{F.on=[true,true];F.tFin=performance.now();F.msg=true;R.remove('slc-fin-noir','slc-fin-bat')};
  const libre=()=>{F.libre=true;gfinRender();gfinPartir()};
  if(reduce){
    F.et=ny;R.add('slc-fin-noir');gridRender();
    gfinDans(400,()=>{rouge();titre();gridRender()});
    gfinDans(400+FT.msg,libre);return;
  }
  F.t0=performance.now();gridRender();
  gfinDans(FT.cam,()=>{F.ecran=true;if(g3d()&&SLC3D.plateau.visible())SLC3D.plateau.vers()});
  for(let k=0;k<ny;k++)gfinDans(FT.rangs+Math.round(k*FT.eteint/ny),()=>{F.et=k+1;snd(k%2?'tock':'tick');gfinPeindre()});
  gfinDans(FT.rangs+FT.eteint,()=>R.add('slc-fin-noir'));
  // Dans le noir : couleurs Rubis et, sans 3D, place faite au grand écran (rien ne se voit).
  gfinDans(FT.rouge,()=>{rouge();gridRender()});
  FT.bat.forEach(b=>{gfinDans(b,()=>{R.remove('slc-fin-bat');void document.documentElement.offsetWidth;R.add('slc-fin-bat')})});
  gfinDans(FT.neon,()=>{R.add('slc-fin-neon');if(GV){GV.svg.setAttribute('class','goff');void GV.svg.getBoundingClientRect();GV.svg.setAttribute('class','gtrace')}});
  gfinDans(FT.a,()=>{F.on=[true,false];snd('tock');gfinPeindre()});
  gfinDans(FT.b,()=>{F.on=[true,true];snd('tock');gfinPeindre()});
  gfinDans(FT.titre,()=>{titre();R.remove('slc-fin-neon');snd('impact');gfinPeindre()});
  gfinDans(FT.titre+FT.msg,libre);
}
/* Retour au plateau après une manche (D : ms avant la fin du retour) : la pastille du gagnant (i) s'allume dans le sol,
   puis l'écran annonce la suite. */
function gfinRetour(D,i){
  gfinDans(D+FT.point,F=>{F.vus=F.sc.slice();F.coup={i,t0:performance.now()};snd('select');gfinPeindre()});
  gfinDans(D+FT.suite,F=>{F.msg=true;F.libre=true;gfinRender();gfinPartir()});
}
// Manche demandée trop tôt par la régie : elle part une fois son annonce lue.
function gfinPartir(){
  if(G.fin.attente)gfinDans(FT.lance,F=>{if(F.attente){F.attente=null;gfinLancer()}});
}
// Ordre des manches : i = 0, la catégorie de a d'abord ; 1, celle de b.
function gfinOrdre(i){
  const F=G.fin;if(!F||F.ph!=='ordre'||!(i===0||i===1))return;
  F.ordre=i?[F.cats[1],F.cats[0]]:[F.cats[0],F.cats[1]];
  F.m=0;F.cat=F.ordre[0];F.first=0;F.ph='pret';gridRender();
}
// Catégories proposées pour la manche décisive : jamais jouées dans la partie, ni détenues par les finalistes.
function gfinCands(){
  const F=G.fin,ex=new Set([...G.jouees,...F.cats]);
  const c=catalogue().filter(k=>!ex.has(k)&&DATA[k].items&&DATA[k].items.length>=FIN_MIN);
  F.rejoue=!c.length;
  return(c.length?c:F.cats.slice()).sort((x,y)=>gfinLabel(x).localeCompare(gfinLabel(y),LANGC));
}
// Lance la manche : p = {cat, first} pour la manche décisive (choisis sur la régie).
function gfinLancer(p){
  const F=G.fin;if(!F||!(F.ph==='pret'||F.ph==='mystere'))return;
  if(F.ph==='mystere'){
    const c=p&&p.cat,f=p?+p.first:-1;
    if(!gfinCands().includes(c)||!(f===0||f===1))return;
    // La catégorie de la manche décisive se révèle sur la TV, puis la manche part.
    F.cat=c;F.first=f;F.ph='pret';F.libre=false;F.attente=true;gfinTStop();F.vus=F.sc.slice();F.msg=true;snd('impact');gridRender();
    gfinDans(matchMedia('(prefers-reduced-motion: reduce)').matches?1200:FT.revele,()=>{F.libre=true;F.attente=null;gfinLancer()});return;
  }
  if(!F.libre){F.attente=true;return}
  const cat=DATA[F.cat],st=F.first?F.b:F.a,au=F.first?F.a:F.b,sc=i=>F.sc[i===F.a?0:1];
  F.ph='duel';F.attente=null;gfinTStop();$('gfin').hidden=true;
  startDuel({names:[gfinNom(st),gfinNom(au)],pid:[st,au],turn:0,src:cat.items,cat:cat.label,type:cat.type,consigne:cat.consigne,affichage:cat.affichage,
    T:G.T,oral:G.oral,bonus:[0,0],goldUse:[],gold:'',tab:gfinManche(F)+' · '+cat.label,court:cat.label,fin:{sc:[sc(st),sc(au)]}});
}
// Fin d'une manche (gridAfterDuel, minuterie de 4 s ou « Retour à la grille ») : score, puis manche suivante ou fin.
function gfinApres(){
  const F=G.fin,w=S.winP,l=S.loseP,iw=w===F.a?0:1;
  G.jouees.add(F.cat);F.sc[iw]++;F.m++;
  if(F.sc[iw]>=2){
    // Finale gagnée : le vainqueur prend le territoire de l'autre (dernière vague), puis le sacre (gcapture).
    const cells=[];let from=[-1,-1];
    G.cells.forEach((c,i)=>{if(from[0]<0&&c.owner===l){const j=G.cells.findIndex((e,k)=>e.owner===w&&gvoisin(i,k));if(j>=0)from=[i,j]}});
    G.cells.forEach((c,i)=>{if(c.owner===l){c.owner=w;cells.push(i)}});
    G.anim={cells,old:l,to:w,from};
    G.players[l].alive=false;G.ch=w;G.sel=null;G.over=true;F.ph='fin';
    gretour();return;
  }
  if(F.m===1){F.cat=F.ordre[1];F.first=1;F.ph='pret'} // manche 2 : l'autre catégorie, l'autre commence
  else{F.cat=null;F.first=0;F.ph='mystere'}
  G.anim=null;F.msg=false;F.libre=false;F.attente=null;
  gfinRetour(gretour(),iw);
}
// Le vainqueur de cette manche gagnerait-il la finale ? (texte de fin de manche)
const gfinGagne=w=>!!(G&&G.fin&&G.fin.sc[w===G.fin.a?0:1]+1>=2);
// Partie arrêtée, nouvelle partie, sacre : on quitte l'ambiance de la finale.
function gfinStop(){gfinTStop();document.documentElement.classList.remove('slc-finale','slc-fin-noir','slc-fin-bat','slc-fin-neon');const b=$('gfin');if(b)b.hidden=true}

/* ---------- TV : grand écran de la finale (story 16.2) ----------
   Un seul message à la fois : « Finale », puis la manche et sa catégorie. En 3D, il est dessiné sur l'écran du décor
   (js/salle3d.js lit gfinMsg) et #gfin n'est plus qu'un texte pour les lecteurs d'écran ; sans 3D, #gfin est cet écran,
   au-dessus du plateau. Le score est dans le sol, sous les noms (gfinPips, dessiné par gpaint) ; ici, il est seulement lu. */
function gfinPips(n){return'●●'.slice(0,n)+'○○'.slice(0,2-n)}
// Pastilles du joueur o, sous son nom.
const gfinPoints=o=>gfinPips(G.fin.vus[o===G.fin.a?0:1]);
// Case du territoire du joueur o où écrire son nom sans 3D : celle qui a le plus de voisines à lui, la plus en avant.
function gfinCase(o){
  if(G.plan)return G.plan.nom.find(i=>G.cells[i].owner===o)??o;
  const n=G.size,N=G.cells.length,moi=j=>j>=0&&j<N&&G.cells[j].owner===o;let best=o,sc=-1;
  for(let i=0;i<N;i++){if(!moi(i))continue;const x=i%n;let s=i/N*.5;
    if(x>0&&moi(i-1))s++;if(x<n-1&&moi(i+1))s++;if(moi(i-n))s++;if(moi(i+n))s++;if(s>sc){sc=s;best=i}}
  return best;
}
// Message de l'écran : [grand titre, catégorie] ; ['', ''] tant que rien ne doit s'afficher.
function gfinMsg(){
  const F=G&&G.fin;if(!gfinActive()||F.ph==='duel'||F.ph==='fin'||!F.msg)return['',''];
  if(F.ph==='ordre'||(F.m===0&&!F.libre))return[T('fin.titre').toUpperCase(),''];
  return[gfinManche(F),F.ph==='pret'?gfinLabel(F.cat):''];
}
function gfinRender(){
  const box=$('gfin'),F=G&&G.fin,on=gfinRouge()&&F.ph!=='duel'&&F.ph!=='fin';
  box.hidden=!on;if(!on)return;
  const[big,mid]=gfinMsg(),B=$('gfbig'),M=$('gfmid'),dit=(e,t)=>{if(e.textContent===t)return;e.textContent=t;e.classList.remove('va');void e.offsetWidth;e.classList.add('va')};
  dit(B,big);dit(M,mid);M.hidden=!mid;B.classList.toggle('petit',!!mid);
  $('gfs').textContent=T('fin.score.aria',{a:gfinNom(F.a),x:F.vus[0],b:gfinNom(F.b),y:F.vus[1]});
}
const gfinTitre=()=>{const F=G.fin;return F.ph==='bascule'?T('fin.bascule'):F.ph==='ordre'?T('fin.titre'):gfinManche(F)};

/* ---------- Choix : panneau « Détails » de l'écran et régie ----------
   Mêmes choix des deux côtés (un écran sans régie reste jouable) ; sur la régie, la sélection de la manche décisive
   reste locale jusqu'à « Lancer la manche décisive ». */
// État envoyé à la régie (gridState).
function gfinState(){
  const F=G.fin,o={ph:F.ph,a:gfinNom(F.a),b:gfinNom(F.b),sc:F.sc,m:F.m,egal:F.egal?1:0};
  if(F.ph==='ordre')o.cats=F.cats.map((k,i)=>[gfinLabel(k),gfinNom(i?F.b:F.a)]);
  if(F.ph==='pret'){o.cat=gfinLabel(F.cat);o.first=gfinNom(F.first?F.b:F.a)}
  if(F.ph==='mystere'){o.cands=gfinCands().map(k=>[k,gfinLabel(k),(TYPES[DATA[k].type]||{}).icone||'']);o.rejoue=F.rejoue?1:0}
  return o;
}
// Construit les choix dans box. f : {ph, a, b, sc, m, egal, cats, cat, first, cands, rejoue} (gfinState) ;
// envoi(c, p) : commande ; sel : sélection de la manche décisive {cat, first} ; maj() : à rappeler quand sel change.
function finChoix(box,f,envoi,sel,maj,big){
  const el=(t,txt,cl)=>{const e=document.createElement(t);if(txt!=null)e.textContent=txt;if(cl)e.className=cl;return e};
  const btn=(txt,cl,fid,on)=>{const b=el('button',txt,cl);b.type='button';b.dataset.f=fid;b.onclick=on;return b};
  const tip=t=>box.append(el('p',t,'rtip'));
  if(f.ph==='bascule'){tip(T('fin.bascule'));return}
  if(f.ph==='ordre'){
    tip(f.egal?T('fin.ordre.egal',{nom:f.a}):T('fin.ordre',{nom:f.a}));
    const l=el('div',null,'rfoes');
    f.cats.forEach(([lab,qui],i)=>{const b=btn(lab,'','ford'+i,()=>envoi('ford',i));b.append(el('small',T('fin.cat.de',{nom:qui})));l.append(b)});
    box.append(l);return;
  }
  if(f.ph==='pret'){
    tip(T('fin.pret',{manche:f.m>=2?T('fin.decisive'):T('fin.manche',{n:f.m+1}),cat:f.cat,nom:f.first}));
    box.append(btn(T('fin.lancer',{n:f.m+1}),big,'fman',()=>envoi('fman')));return;
  }
  if(f.ph==='mystere'){
    tip(T('fin.mystere',{x:f.sc[0],y:f.sc[1]}));
    if(f.rejoue)box.append(el('p',T('fin.rejoue')));
    const lab=el('label',T('fin.categorie'),'rfcat'),s=el('select');s.dataset.f='fcat';
    const o0=el('option',T('fin.choisir'));o0.value='';s.append(o0);
    for(const[k,l,ic]of f.cands){const o=el('option',(ic?ic+' ':'')+l);o.value=k;s.append(o)}
    if(sel.cat&&!f.cands.some(c=>c[0]===sel.cat))sel.cat=null;
    s.value=sel.cat||'';s.onchange=()=>{sel.cat=s.value||null;maj()};
    lab.append(s);box.append(lab);
    box.append(el('p',T('fin.commence'),'rtip'));
    const l=el('div',null,'rfoes rfirst');
    [f.a,f.b].forEach((n,i)=>{const b=btn(n,sel.first===i?'on':'','ffirst'+i,()=>{sel.first=i;maj()});b.setAttribute('aria-pressed',sel.first===i?'true':'false');l.append(b)});
    box.append(l);
    const go=btn(T('fin.lancer.decisive'),big,'fman',()=>{if(sel.cat&&sel.first!=null)envoi('fman',{cat:sel.cat,first:sel.first})});
    go.disabled=!(sel.cat&&sel.first!=null);box.append(go);
  }
}
// Écran : panneau « Détails ».
const GFSEL={cat:null,first:null};
function gfinPanel(p){
  const f=gfinState();
  if(f.ph!=='mystere'){GFSEL.cat=null;GFSEL.first=null}
  const maj=()=>{const fid=document.activeElement&&document.activeElement.dataset.f;gridRender();const b=fid&&$('gpanel').querySelector('[data-f="'+fid+'"]');if(b)b.focus()};
  finChoix(p,f,(c,x)=>gridCmd({c,p:x}),GFSEL,maj,'');
}
// Régie : vue de la finale dans #rgrid (gridView de js/regie.js).
const RFSEL={cat:null,first:null};
function finView(box,f){
  if(f.ph!=='mystere'){RFSEL.cat=null;RFSEL.first=null}
  const top=document.createElement('div');top.className='rgtop rfin';
  const h=document.createElement('h3');h.textContent=T('fin.titre');
  const s=document.createElement('p');s.className='rfsc';s.textContent=f.a+' '+gfinPips(f.sc[0])+'  '+f.sc[0]+' – '+f.sc[1]+'  '+gfinPips(f.sc[1])+' '+f.b;
  s.setAttribute('aria-label',T('fin.score.aria',{a:f.a,x:f.sc[0],b:f.b,y:f.sc[1]}));
  top.append(h,s);box.append(top);
  finChoix(box,f,(c,p)=>cmd(c,p),RFSEL,()=>{const fid=document.activeElement&&document.activeElement.dataset.f;RGK='';gridView(GS&&GS.grid);const b=fid&&box.querySelector('[data-f="'+fid+'"]');if(b)b.focus()},'big');
}
