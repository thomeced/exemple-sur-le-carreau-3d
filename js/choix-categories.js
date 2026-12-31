// Sur le carreau : catégories de la partie (une par place de joueur : spécialité ou tirage) et démarrage de la grille (startGrid).
/* ---------- Catégories de la grille (correctif régie et joueurs, 18/12/2026) ----------
   La taille de la grille fixe le nombre de places ; chaque place a un joueur et une catégorie : sa spécialité
   (SPEC, js/grille.js) ou une catégorie tirée au hasard (TIRE). PICK, la liste envoyée au jeu, se calcule à partir
   des places : il y a donc toujours autant de catégories que de joueurs. Chaque catégorie arrive sur la case de son joueur. */
let PICK=[],PTOUCH=false,PNOTE='';
const TIRE=Array(GMAX).fill(''); // catégorie tirée de chaque place (retenue en mémoire pour la soirée, pas sur l'appareil)
const PFEW=15; // en dessous, avertissement : des éléments risquent de revenir pendant un duel
const psize=()=>gdimNom($('gsize').value);
const pneed=()=>gnb();
const ptypes=()=>{const o=Object.keys(TYPES),u=[...new Set(catalogue().map(k=>DATA[k].type))];return u.sort((a,b)=>o.indexOf(a)-o.indexOf(b))};
const pkeys=(t,keys)=>(keys||catalogue()).filter(k=>DATA[k].type===t).sort((a,b)=>DATA[a].label.localeCompare(DATA[b].label,'fr'));
const plabel=k=>DATA[k].label+(DATA[k].perso?' (perso)':'');
const pnote=t=>{PNOTE=t};
const pplural=(n,w)=>T('nb.'+w+(n>1?'s':''),{n}); // w : element, categorie, specialite
/* Tirage équilibré (story 4.1, EF21) : n catégories prises hors de `deja`, en commençant toujours par le domaine
   le moins représenté (catégories déjà choisies comprises, spécialités incluses) ; égalités et catégorie dans le
   domaine : au hasard. Revient à prendre une catégorie par domaine différent avant de reprendre un domaine.
   Thèmes (themeDe, js/base.js) : parmi les domaines les moins représentés, on préfère une catégorie dont le thème
   n'est pas déjà dans la partie (pas d'Animaux en photo avec Animaux en vrac) ; sinon on prend quand même. */
function ptirer(n,deja,exclure){
  const cpt={},dispo={},vus=new Set(deja.map(themeDe)),hors=new Set([...deja,...(exclure||[])]);
  for(const k of deja){const d=domaineDe(k);cpt[d]=(cpt[d]||0)+1}
  for(const k of shuffle(catalogue().filter(k=>!hors.has(k)))){const d=domaineDe(k);(dispo[d]=dispo[d]||[]).push(k)}
  const res=[];
  while(res.length<n){
    const doms=Object.keys(dispo).filter(d=>dispo[d].length);if(!doms.length)break;
    const min=Math.min(...doms.map(d=>cpt[d]||0)),mins=doms.filter(x=>(cpt[x]||0)===min);
    const libres=mins.filter(d=>dispo[d].some(k=>!vus.has(themeDe(k)))),d=shuffle(libres.length?libres:mins)[0];
    const l=dispo[d],j=l.findIndex(k=>!vus.has(themeDe(k))),k=l.splice(j>=0?j:l.length-1,1)[0];
    res.push(k);cpt[d]=(cpt[d]||0)+1;vus.add(themeDe(k));
  }
  return res;
}
// Catégorie de chaque place affichée : spécialité, sinon catégorie tirée.
function places(){const sp=specs();return sp.map((k,i)=>k||TIRE[i]||'')}
/* Complète les places « Au hasard » sans catégorie valable (place nouvelle, catégorie devenue la spécialité d'un
   autre, hors du catalogue…), sans toucher aux autres, puis recalcule PICK. */
function placesSync(){
  const n=pneed(),sp=specs(),pris=new Set(sp.filter(Boolean)),manque=[];
  for(let i=0;i<n;i++){if(sp[i])continue;const k=TIRE[i];if(k&&enCatalogue(k)&&!pris.has(k))pris.add(k);else{TIRE[i]='';manque.push(i)}}
  const add=ptirer(manque.length,[...pris]);manque.forEach((i,j)=>{TIRE[i]=add[j]||''});
  PICK=places().filter(Boolean);
}
// Nouveau tirage de toutes les places « Au hasard » ; les spécialités restent (story 9.1).
function pdraw(){const n=pneed(),sp=specs();for(let i=0;i<n;i++)if(!sp[i])TIRE[i]='';placesSync()}
// Nouveau tirage d'une seule place : une autre catégorie que l'actuelle, en tenant compte de toutes les autres.
function tirerPlace(i){
  const sp=specs();if(sp[i])return;const autres=places().filter((k,j)=>k&&j!==i);
  const k=ptirer(1,autres,[TIRE[i]])[0];if(k){TIRE[i]=k;PTOUCH=true}
  placesSync();pnote(T('spec.relance.note',{nom:nomDe(i),cat:plabel(TIRE[i])}));gspecMaj();pickRender();
}
// Appui long sur la catégorie tirée : elle devient la spécialité du joueur.
function verrouiller(i){const k=places()[i];if(k&&!specs()[i])pspecMet(i,k,true)}
// Deux spécialités du même thème : simple note, l'arbitre décide (pas de blocage).
function pthemeNote(){
  const sp=specs();for(let i=0;i<sp.length;i++)for(let j=i+1;j<sp.length;j++)if(sp[i]&&sp[j]&&themeDe(sp[i])===themeDe(sp[j]))
    return' '+T('spec.theme.note',{a:nomDe(i),b:nomDe(j),ca:plabel(sp[i]),cb:plabel(sp[j])});
  return'';
}
// Choix d'une spécialité pour le joueur i (k = '' : au hasard). verrou : la catégorie tirée de la place devient sa spécialité.
function pspecMet(i,k,verrou){
  const avant=specs()[i]||'';
  if(k&&specQui(k)>=0&&specQui(k)!==i){gspecMaj();return} // déjà prise (liste grisée : ne devrait pas arriver)
  SPEC[i]=k;joueursSave();PTOUCH=true;
  if(!k&&avant)TIRE[i]=avant; // la place garde la catégorie, désormais au hasard (le joueur peut la relancer)
  // Une place au hasard sur le même thème que la nouvelle spécialité est tirée à nouveau (pas deux variantes d'un sujet).
  if(k){const sp=specs();for(let j=0;j<pneed();j++)if(j!==i&&!sp[j]&&TIRE[j]&&themeDe(TIRE[j])===themeDe(k))TIRE[j]=''}
  placesSync();
  if(k)pnote(T(verrou?'spec.verrou.note':'spec.attribuee',{cat:plabel(k),nom:nomDe(i)})+pthemeNote());
  else pnote(T('spec.hasard',{nom:nomDe(i)}));
  gspecMaj();pickRender();
}
/* Après un (re)chargement des catégories : on garde les places, ou on refait le tirage si l'arbitre n'y a pas touché
   (ainsi les catégories perso, chargées un peu après, entrent dans le tirage de départ). Une spécialité retenue mais
   absente du catalogue (catégorie perso pas arrivée, autre édition) fait jouer sa place au hasard, avec une note. */
function pickSync(){
  if(!PTOUCH)pdraw();else placesSync();
  const n=pneed(),hors=[];for(let i=0;i<n;i++){const k=SPEC[i];if(k&&!enCatalogue(k))hors.push(T('spec.horscat.note',{cat:DATA[k]?DATA[k].label:k,nom:nomDe(i)}))}
  if(hors.length)pnote(hors.join(' '));
  pickRender();
}
// Avertissements non bloquants sur une catégorie choisie.
const flagRe=/[\u{1F1E6}-\u{1F1FF}]{2}/u;
// Les drapeaux dépendent de l'appareil qui affiche le jeu : sur la régie, c'est l'écran du jeu qui compte.
const scrWin=()=>isArb?!!(GS&&GS.win):/Windows/.test(navigator.userAgent);
function pwarnOf(k){
  const v=DATA[k],w=[];
  if(v.items.length<PFEW)w.push(T('avert.peu',{nb:pplural(v.items.length,'element')}));
  if(v.type==='emoji'&&scrWin()&&v.items.some(it=>flagRe.test(it[0])))w.push(T('avert.drapeaux'));
  return w;
}
/* « Catégories de la partie » : récapitulatif replié (« 16 catégories · 5 spécialités · 11 au hasard »), qui
   montre la liste en lecture seule une fois déplié. Pour imposer une catégorie, on la donne à un joueur. */
function pickRender(){
  const grid=$('gmode').value==='grid',need=pneed(),n=PICK.length,total=catalogue().length;
  const go=$('gosubmit'),why=$('gowhy');
  if(!grid||!total){why.hidden=true;if(total)go.disabled=false;return}
  const ns=specKeys().length;
  $('pcount').textContent=T('prep.recap',{nb:pplural(n,'categorie'),ns:pplural(ns,'specialite'),nh:T('nb.hasard',{n:n-ns})});
  $('pnote').textContent=PNOTE;PNOTE='';
  const box=$('pchosen');box.textContent='';
  const warns=[];
  for(const t of ptypes()){
    const ks=pkeys(t,PICK);if(!ks.length)continue;
    const g=document.createElement('div'),h=document.createElement('h3'),c=document.createElement('ul');
    g.className='pgroup';c.className='chips';h.textContent=(TYPES[t].icone?TYPES[t].icone+' ':'')+TYPES[t].nom+' ('+ks.length+')';
    for(const k of ks){
      const w=pwarnOf(k),j=specQui(k),q=j>=0?j:places().indexOf(k),ch=document.createElement('li');
      ch.className='chip'+(w.length?' warn':'')+(j>=0?' spec':'');ch.dataset.k=k;
      ch.textContent=(w.length?'⚠ ':'')+(j>=0?'🔒 ':'🎲 ')+plabel(k)+(q>=0?' · '+nomDe(q):'');ch.title=pplural(DATA[k].items.length,'element');
      c.appendChild(ch);
      for(const m of w)warns.push(plabel(k)+' : '+m+'.');
    }
    g.append(h,c);box.appendChild(g);
  }
  const ul=$('pwarn');ul.textContent='';ul.hidden=!warns.length;
  for(const m of warns){const li=document.createElement('li');li.textContent=m;ul.appendChild(li)}
  // Catalogue trop petit pour la grille (cas extrême) : lancement bloqué, avec la raison.
  const err=n<need?T('prep.manque',{nb:pplural(need-n,'categorie'),taille:psize()}):'';
  $('perr').textContent=err;$('perr').hidden=!err;
  go.disabled=!!err;why.hidden=!err;why.textContent=err?T('prep.impossible.manque',{nb:pplural(need-n,'categorie')}):'';
}
$('pdraw').onclick=()=>{PTOUCH=true;pdraw();const g=specKeys().length;pnote(g?T(g>1?'prep.tirage.note.specs':'prep.tirage.note.spec',{nb:pplural(PICK.length,'categorie'),ns:pplural(g,'specialite')}):T('prep.tirage.note',{nb:pplural(PICK.length,'categorie')}));gspecMaj();pickRender()};
function gmodeRender(){
  const grid=$('gmode').value==='grid';
  $('duelfields').hidden=grid;$('gridfields').hidden=!grid;
  $('gosubmit').textContent=grid?T('prep.commencer'):T('prep.lancer.duel');
  $('lead').textContent=grid
    ?T('prep.lead.grille')
    :T('prep.lead.duel');
  if(grid)gnamesRender();
  pickRender();
}
// Listes de catégories et tailles de grille : remplies avec categories.js, puis complétées par les catégories perso.
function catsUI(){
  const nCat=catalogue().length,cur=$('cat').value;
  $('cat').textContent='';
  // Liste du duel à deux : catégories rangées par type de jeu.
  for(const t of ptypes()){
    const g=document.createElement('optgroup');g.label=(TYPES[t].icone?TYPES[t].icone+' ':'')+TYPES[t].nom;
    for(const k of pkeys(t)){const v=DATA[k],o=document.createElement('option');o.value=k;o.textContent=v.label+(v.perso?' (perso)':'');g.appendChild(o)}
    $('cat').appendChild(g);
  }
  if(cur&&enCatalogue(cur))$('cat').value=cur;
  const prev=$('gsize').value;
  const nb=v=>gdim(v)[0]*gdim(v)[1];
  $('gsize').innerHTML=GORDRE.map(v=>'<option value="'+v+'"'+(nb(v)>nCat?' disabled':'')+'>'+T(nb(v)>nCat?'prep.taille.option.peu':'prep.taille.option',{taille:GPLANS[v]?T(GPLANS[v].forme):gdimNom(v),n:nb(v)})+'</option>').join('');
  $('gsize').value=prev&&gdim(prev)&&nb(prev)<=nCat?prev:nCat>=16?'4':nCat>=12?'4x3':nCat>=9?'3':'2';
  const none=!nCat;$('cerr').hidden=!none;
  if(none)$('cerr').textContent=PACK==='pro'?T('prep.erreur.pro'):T('prep.erreur');
  $('form').querySelector('button[type=submit]').disabled=none;
  pickSync();
  if($('gmode').value==='grid')gnamesRender();
}
$('gmode').onchange=gmodeRender;
$('gsize').onchange=()=>{
  // Une place par case : les places masquées gardent nom, spécialité et tirage ; les nouvelles sont tirées au hasard.
  placesSync();gnamesRender();pickRender();
};
gmodeRender();
catsUI();
if(window.SLC_PERSO&&!isArb)SLC_PERSO.load().then(p=>{if(Object.keys(p).length){addCats(p);catsUI()}}).catch(e=>console.warn('Catégories perso indisponibles :',e));
/* Change l'édition sur cet appareil (story 11.2, sans la retenir : voir packChoisir et la régie). Listes refaites et
   tirage neuf dans la nouvelle édition, avec ses spécialistes (spécialités retenues par édition, js/grille.js). */
function packMet(p){
  if(!PACKS[p]||p===PACK)return false;
  PACK=p;SPEC=specDe(p,LANGC);PTOUCH=false;
  catsUI();if($('gmode').value!=='grid')gnamesRender(); // listes des spécialistes prêtes même en duel simple
  gspecMaj();
  pnote(T('edition.note',{ed:PACKS[p],nb:pplural(PICK.length,'categorie')}));pickRender();
  if(typeof packRender==='function')packRender();
  document.dispatchEvent(new CustomEvent('slc:pack',{detail:p}));
  return true;
}
/* Change la langue du contenu sur cet appareil (story 13.3, sans la retenir : voir langueChoisir et la régie). Comme
   packMet : listes refaites et tirage neuf dans la langue, avec ses spécialistes. Sur l'écran, l'interface suit
   (langueUI, js/accueil.js) ; sur la régie, elle suit seulement si sa préférence est « comme l'écran ». */
function langueMet(l){
  if(!LANGUES[l]||l===LANGC)return false;
  LANGC=l;SPEC=specDe(PACK,l);PTOUCH=false;
  if(!isArb||!REG_LANGUE)LANG=l;
  if(typeof langueUI==='function')langueUI();
  catsUI();if($('gmode').value!=='grid')gnamesRender();
  gspecMaj();
  pnote(T('langue.note',{langue:LANGUES[l],nb:pplural(PICK.length,'categorie')}));pickRender();
  if(typeof packRender==='function')packRender();
  document.dispatchEvent(new CustomEvent('slc:langue',{detail:l}));
  return true;
}
// o = {size, names, keys, spec, place} (size : valeur de #gsize, '2', 'm5' à 'm8', '3', '4x3', '4' ou '5x4', voir GTAILLES) : depuis l'écran de départ (gridFromForm) ou depuis la régie (cfg).
function startGrid(o){
  if(S){clearInterval(S.h);clearInterval(S.cd)}
  repliquesStop();
  const d=gdim(o.size)||[2,2],n=d[0]*d[1],plan=GPLANS[o.size]||null,size=plan?plan.cote:d[0],rows=plan?plan.rangs:d[1];let names=o.names;
  // Spécialistes (story 9.1) : chacun reçoit sa catégorie sur sa case ; les autres catégories sont mélangées sur les autres.
  // Places (correctif du 18/12) : la catégorie tirée de chaque place arrive aussi sur sa case (o.place, vérifié par applyCfg).
  let spec=Array.isArray(o.spec)?o.spec:[];const keys=shuffle(o.keys.filter(k=>!spec.includes(k)));
  let cat=Array.isArray(o.place)&&o.place.length===n?o.place.slice():names.map((_,i)=>spec[i]||keys.shift());
  // Plateaux de 5 à 8 joueurs (story 12.3) : places tirées au sort, le centre a plus de voisins ; chacun garde sa catégorie.
  if(plan){const o5=shuffle(names.map((_,i)=>i)),m=a=>o5.map(i=>a[i]);names=m(names);cat=m(cat);spec=m(spec)}
  G={size,rows,n,plan,players:names.map((name,i)=>({name,alive:true,streak:0,gold:false,spec:!!spec[i]})),cells:names.map((_,i)=>({cat:cat[i],owner:i})),
     ch:0,sel:null,anim:null,draw:false,drawOpen:false,drawT:null,played:new Set(),jouees:new Set(),fin:null,use:new Set(),note:'',seed:Math.floor(Math.random()*4294967296),shape:null,over:false,T:TEMPS*1000,oral:true,lit:false,litRows:0,litT:null};
  S=null;
  gallumage(); // le plateau s'allume rang par rang, puis attend « Lancer le tirage » (story 7.1) avant le tirage du premier attaquant (gdrawOpen)
}
