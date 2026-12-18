// Sur le carreau : la finale en deux manches gagnantes (story 16.1, epic E16, docs/stories/16.1-finale.md).
/* ---------- Finale ----------
   Quand un duel laisse deux joueurs, la vague de capture se joue comme d'habitude, puis le plateau bascule en finale
   (ambiance « Rubis », classe slc-finale sur <html>). État G.fin :
     ph     : 'bascule' (vague en cours), 'ordre', 'pret', 'mystere' (1 – 1, manche décisive à choisir), 'duel', 'fin' ;
     a, b   : les deux finalistes (a = plus grand territoire ; à égalité, le vainqueur du dernier duel) ; egal : égalité ;
     cats   : [catégorie de a, catégorie de b] ; ordre : catégories des manches 1 et 2 ;
     m      : manche à jouer (0, 1, 2) ; sc : manches gagnées [a, b] ; cat : catégorie de la manche ; first : 0 = a commence.
   Tous les choix (ordre, catégorie de la manche décisive, premier joueur) se font sur la régie (ou dans « Détails ») ;
   la TV n'affiche que la manche, sa catégorie une fois connue, et le score (décision de Ced du 18/12/2026). */
const FINALE=(()=>{try{const m=/[?&]finale=([01])/.exec(location.search);if(m)return m[1]==='1';return localStorage.getItem('slc-finale')!=='0'}catch(e){return true}})();
const FIN_MIN=20; // éléments minimum d'une catégorie proposée pour la manche décisive
const FC={a:'#C8203A',b:'#5E6273'}; // territoires des deux finalistes sur le plateau
const gfinActive=()=>!!(G&&G.fin&&!G.over&&G.fin.ph!=='bascule');
const gfinNom=i=>G.players[i].name;
const gfinLabel=k=>(DATA[k]||{}).label||'';
const gfinManche=F=>F.m>=2?T('fin.decisive'):T('fin.manche',{n:F.m+1});

// Duel qui laisse deux joueurs (gridAfterDuel) : la finale se prépare pendant la vague.
function gfinPrepare(){
  const v=G.players.map((_,i)=>i).filter(i=>G.players[i].alive),n=i=>G.cells.filter(c=>c.owner===i).length;
  let[a,b]=v[0]===G.ch?v:[v[1],v[0]]; // à égalité, le vainqueur du dernier duel choisit
  if(n(b)>n(a))[a,b]=[b,a];
  G.players.forEach(p=>{p.gold=false;p.streak=0});G.use.clear();
  if(G.anim)G.anim.or=false;G.note='';
  G.fin={ph:'bascule',a,b,egal:n(a)===n(b),cats:[G.cells[a].cat,G.cells[b].cat],ordre:null,m:0,sc:[0,0],cat:null,first:0};
}
// Fin de la vague : bascule en finale.
function gfinale(){
  if(!G||!G.fin||G.fin.ph!=='bascule')return;
  G.fin.ph='ordre';
  document.documentElement.classList.add('slc-finale');
  snd('select');gridRender();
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
    F.cat=c;F.first=f;
  }
  const cat=DATA[F.cat],st=F.first?F.b:F.a,au=F.first?F.a:F.b,sc=i=>F.sc[i===F.a?0:1];
  F.ph='duel';$('gfin').hidden=true;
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
    G.cells.forEach((c,i)=>{if(from[0]<0&&c.owner===l){const j=G.cells.findIndex((e,k)=>e.owner===w&&gadj(G.size,i,k));if(j>=0)from=[i,j]}});
    G.cells.forEach((c,i)=>{if(c.owner===l){c.owner=w;cells.push(i)}});
    G.anim={cells,old:l,to:w,from};
    G.players[l].alive=false;G.ch=w;G.sel=null;G.over=true;F.ph='fin';
    gretour();return;
  }
  if(F.m===1){F.cat=F.ordre[1];F.first=1;F.ph='pret'} // manche 2 : l'autre catégorie, l'autre commence
  else{F.cat=null;F.first=0;F.ph='mystere'}
  G.anim=null;gretour();
}
// Le vainqueur de cette manche gagnerait-il la finale ? (texte de fin de manche)
const gfinGagne=w=>!!(G&&G.fin&&G.fin.sc[w===G.fin.a?0:1]+1>=2);
// Partie arrêtée, nouvelle partie, sacre : on quitte l'ambiance de la finale.
function gfinStop(){document.documentElement.classList.remove('slc-finale');const b=$('gfin');if(b)b.hidden=true}

/* ---------- TV : carton de la finale ----------
   « Finale », « Deux manches gagnantes » ; puis la manche et sa catégorie ; toujours le score : noms, pastilles, « 1 – 0 ». */
function gfinPips(n){return'●●'.slice(0,n)+'○○'.slice(0,2-n)}
function gfinRender(){
  const box=$('gfin'),F=G&&G.fin,on=gfinActive()&&F.ph!=='duel'&&F.ph!=='fin';
  box.hidden=!on;if(!on)return;
  let big,mid;
  if(F.ph==='ordre'){big=T('fin.titre');mid=T('fin.deux')} // les noms et « 0 – 0 » sont sur la ligne du score
  else{big=gfinManche(F);mid=F.ph==='pret'?gfinLabel(F.cat):''}
  $('gfbig').textContent=big;$('gfmid').textContent=mid;$('gfmid').hidden=!mid;
  $('gfna').textContent=gfinNom(F.a);$('gfnb').textContent=gfinNom(F.b);
  $('gfpa').textContent=gfinPips(F.sc[0]);$('gfpb').textContent=gfinPips(F.sc[1]);
  $('gfsc').textContent=F.sc[0]+' – '+F.sc[1];
  $('gfs').setAttribute('aria-label',T('fin.score.aria',{a:gfinNom(F.a),x:F.sc[0],b:gfinNom(F.b),y:F.sc[1]}));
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
