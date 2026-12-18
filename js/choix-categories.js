// Sur le carreau : choix des catégories de la partie (PICK, tirage, ajout, retrait) et démarrage de la grille (startGrid).
/* ---------- Choix des catégories de la grille ----------
   Autant de catégories que de cases, tirées au hasard (tirage pur) puis modifiables : ✕ pour retirer,
   « + » pour ajouter. Le lancement est bloqué tant que le compte n'est pas exact. Les catégories
   choisies sont ensuite placées au hasard sur le plateau. */
let PICK=[],PTOUCH=false,PNOTE='';
const POPEN=new Set();
const PFEW=15; // en dessous, avertissement : des éléments risquent de revenir pendant un duel
const psize=()=>gdimNom($('gsize').value);
const pneed=()=>gnb();
const ptypes=()=>{const o=Object.keys(TYPES),u=[...new Set(catalogue().map(k=>DATA[k].type))];return u.sort((a,b)=>o.indexOf(a)-o.indexOf(b))};
const pkeys=(t,keys)=>(keys||catalogue()).filter(k=>DATA[k].type===t).sort((a,b)=>DATA[a].label.localeCompare(DATA[b].label,'fr'));
const plabel=k=>DATA[k].label+(DATA[k].perso?' (perso)':'');
const pnote=t=>{PNOTE=t};
const pplural=(n,w)=>T('nb.'+w+(n>1?'s':''),{n}); // w : element, categorie, specialite
/* Tirage équilibré (story 4.1, EF21) : n catégories prises hors de `deja`, en commençant toujours par le domaine
   le moins représenté (catégories déjà choisies comprises) ; égalités et catégorie dans le domaine : au hasard.
   Revient à prendre une catégorie par domaine différent avant de reprendre un domaine. */
function ptirer(n,deja){
  const cpt={},dispo={};
  for(const k of deja){const d=domaineDe(k);cpt[d]=(cpt[d]||0)+1}
  for(const k of shuffle(catalogue().filter(k=>!deja.includes(k)))){const d=domaineDe(k);(dispo[d]=dispo[d]||[]).push(k)}
  const res=[];
  while(res.length<n){
    const doms=Object.keys(dispo).filter(d=>dispo[d].length);if(!doms.length)break;
    const min=Math.min(...doms.map(d=>cpt[d]||0)),d=shuffle(doms.filter(x=>(cpt[x]||0)===min))[0];
    res.push(dispo[d].pop());cpt[d]=(cpt[d]||0)+1;
  }
  return res;
}
// Les catégories attribuées à un joueur (story 9.1, specKeys dans js/grille.js) restent toujours dans PICK :
// le tirage complète autour d'elles, et « Retirer au hasard » ne les touche pas.
function pdraw(){const sp=specKeys();PICK=sp.concat(ptirer(Math.max(0,pneed()-sp.length),sp))}
function pfill(){const add=ptirer(Math.max(0,pneed()-PICK.length),PICK);PICK.push(...add);return add.length}
function ptrim(){
  const sp=specKeys(),n=Math.max(0,PICK.length-pneed());let r=0;
  for(;r<n;r++){const libres=PICK.filter(k=>!sp.includes(k));if(!libres.length)break;PICK.splice(PICK.indexOf(libres[Math.floor(Math.random()*libres.length)]),1)}
  return r;
}
/* Met une catégorie attribuée dans PICK si elle n'y est pas. Grille complète : elle prend la place de `ancienne`
   (l'ancienne spécialité du joueur, si elle est encore là et libre), sinon d'une catégorie libre prise au hasard.
   Renvoie la catégorie retirée, ou ''. */
function pspecAjoute(k,ancienne){
  if(!k||PICK.includes(k))return'';
  let out='';
  if(PICK.length>=pneed()){
    const sp=specKeys(),libres=PICK.filter(x=>!sp.includes(x));
    out=libres.includes(ancienne)?ancienne:libres.length?libres[Math.floor(Math.random()*libres.length)]:'';
    if(out)PICK.splice(PICK.indexOf(out),1);
  }
  PICK.push(k);return out;
}
// Toutes les spécialités en jeu dans PICK (catégories perso arrivées plus tard, grille agrandie…).
function pspecTout(){for(const k of specKeys())pspecAjoute(k,'')}
// Choix d'une catégorie pour le joueur i dans sa liste (k = '' : au hasard).
function pspecMet(i,k){
  const avant=specs()[i]||'';
  if(k&&specQui(k)>=0&&specQui(k)!==i){gspecMaj();return} // déjà prise (liste grisée : ne devrait pas arriver)
  SPEC[i]=k;joueursSave();PTOUCH=true;
  if(k){const out=pspecAjoute(k,avant);pnote(out?T('spec.attribuee.retiree',{cat:plabel(k),nom:nomDe(i),out:plabel(out)}):T('spec.attribuee',{cat:plabel(k),nom:nomDe(i)}))}
  else pnote(avant?T('spec.hasard.reste',{nom:nomDe(i),cat:plabel(avant)}):T('spec.hasard',{nom:nomDe(i)}));
  gspecMaj();pickRender();
}
// Après un (re)chargement des catégories : on garde le choix du joueur, ou on refait le tirage s'il n'y a pas touché
// (ainsi les catégories perso, chargées un peu après, entrent dans le tirage de départ).
function pickSync(){PICK=PICK.filter(k=>enCatalogue(k));if(!PTOUCH)pdraw();else pspecTout();pickRender()}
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
function pickRender(focus){
  const grid=$('gmode').value==='grid',need=pneed(),n=PICK.length,total=catalogue().length;
  const go=$('gosubmit'),why=$('gowhy');
  if(!grid||!total){why.hidden=true;if(total)go.disabled=false;return}
  const pc=$('pcount');pc.textContent=n+' / '+pplural(need,'categorie');pc.className='pcount '+(n===need?'ok':n<need?'short':'over');
  $('pnote').textContent=PNOTE;PNOTE='';
  // Catégories choisies, par type de jeu.
  const box=$('pchosen');box.textContent='';
  if(!n){const p=document.createElement('p');p.className='pinfo';p.textContent=T('prep.aucune');box.appendChild(p)}
  const warns=[];
  for(const t of ptypes()){
    const ks=pkeys(t,PICK);if(!ks.length)continue;
    const g=document.createElement('div'),h=document.createElement('h3'),c=document.createElement('div');
    g.className='pgroup';c.className='chips';h.textContent=(TYPES[t].icone?TYPES[t].icone+' ':'')+TYPES[t].nom+' ('+ks.length+')';
    for(const k of ks){
      const w=pwarnOf(k),ch=document.createElement('span'),nm=document.createElement('span'),ct=document.createElement('span'),x=document.createElement('button');
      const j=specQui(k); // catégorie attribuée à un joueur (story 9.1) : son nom sur la puce
      ch.className='chip'+(w.length?' warn':'')+(j>=0?' spec':'');nm.className='cn';ct.className='ci';
      nm.textContent=(w.length?'⚠ ':'')+plabel(k)+(j>=0?' · '+nomDe(j):'');ct.textContent=DATA[k].items.length;ct.title=pplural(DATA[k].items.length,'element');
      x.type='button';x.textContent='✕';x.dataset.k=k;x.setAttribute('aria-label',j>=0?T('prep.retirer.spec.aria',{cat:plabel(k),nom:nomDe(j)}):T('prep.retirer.aria',{cat:plabel(k)}));
      x.onclick=()=>{
        const i=PICK.indexOf(k),q=specQui(k);PTOUCH=true;PICK.splice(i,1);
        if(q>=0){SPEC[q]='';joueursSave();gspecMaj();pnote(T('spec.retiree',{cat:plabel(k),nom:nomDe(q)}))}
        pickRender('rm:'+k);
      };
      ch.append(nm,ct,x);c.appendChild(ch);
      for(const m of w)warns.push(plabel(k)+' : '+m+'.');
    }
    g.append(h,c);box.appendChild(g);
  }
  const ul=$('pwarn');ul.textContent='';ul.hidden=!warns.length;
  for(const m of warns){const li=document.createElement('li');li.textContent=m;ul.appendChild(li)}
  // Boutons et message d'erreur.
  $('pfill').hidden=n>=need;$('ptrim').hidden=n<=need;
  let err='';
  if(n<need)err=T('prep.manque',{nb:pplural(need-n,'categorie'),taille:psize()});
  else if(n>need)err=T('prep.trop',{nb:pplural(n-need,'categorie'),taille:psize(),n:n-need});
  $('perr').textContent=err;$('perr').hidden=!err;
  go.disabled=!!err;why.hidden=!err;why.textContent=err?(n<need?T('prep.impossible.manque',{nb:pplural(need-n,'categorie')}):T('prep.impossible.trop',{nb:pplural(n-need,'categorie')})):'';
  // Catégories à ajouter, par type de jeu (sections repliables).
  const pool=$('ppool'),full=n>=need;pool.textContent='';
  const rest=catalogue().filter(k=>!PICK.includes(k));
  if(rest.length){
    const h=document.createElement('h3');h.textContent=T('prep.ajouter.titre');pool.appendChild(h);
    if(full){const p=document.createElement('p');p.className='pinfo';p.textContent=T('prep.complete');pool.appendChild(p)}
    for(const t of ptypes()){
      const ks=pkeys(t,rest);if(!ks.length)continue;
      const d=document.createElement('details'),sm=document.createElement('summary'),c=document.createElement('div');
      d.open=POPEN.has(t);d.ontoggle=()=>{d.open?POPEN.add(t):POPEN.delete(t)};
      sm.textContent=(TYPES[t].icone?TYPES[t].icone+' ':'')+TYPES[t].nom+' ('+ks.length+')';c.className='chips';
      for(const k of ks){
        const b=document.createElement('button'),w=pwarnOf(k);
        b.type='button';b.className='padd';b.dataset.k=k;b.disabled=full;
        b.textContent='+ '+plabel(k)+' · '+DATA[k].items.length+(w.length?' ⚠':'');
        b.title=w.length?w.join(' ; '):pplural(DATA[k].items.length,'element');
        b.setAttribute('aria-label',w.length?T('prep.ajouter.avert.aria',{cat:plabel(k),nb:pplural(DATA[k].items.length,'element'),avert:w.join(' ; ')}):T('prep.ajouter.aria',{cat:plabel(k),nb:pplural(DATA[k].items.length,'element')}));
        b.onclick=()=>{if(PICK.length>=pneed())return;PTOUCH=true;PICK.push(k);pickRender('add:'+t)};
        c.appendChild(b);
      }
      d.append(sm,c);pool.appendChild(d);
    }
  }else{const p=document.createElement('p');p.className='pinfo';p.textContent=T('prep.toutes');pool.appendChild(p)}
  // Rendre le focus clavier à un endroit logique après un ajout ou un retrait.
  if(focus){
    let el=null;
    if(focus.startsWith('rm:'))el=box.querySelector('.chip button')||$('pdraw');
    else if(focus.startsWith('add:'))el=[...pool.querySelectorAll('.padd')].find(b=>!b.disabled&&DATA[b.dataset.k].type===focus.slice(4))||box.querySelector('.chip button:last-of-type');
    if(el)el.focus();
  }
}
$('pdraw').onclick=()=>{PTOUCH=true;pdraw();const g=specKeys().length;pnote(g?T(g>1?'prep.tirage.note.specs':'prep.tirage.note.spec',{nb:pplural(PICK.length,'categorie'),ns:pplural(g,'specialite')}):T('prep.tirage.note',{nb:pplural(PICK.length,'categorie')}));pickRender()};
$('pfill').onclick=()=>{PTOUCH=true;const n=pfill();pnote(T(n>1?'prep.ajoutees':'prep.ajoutee',{nb:pplural(n,'categorie')}));pickRender();$('pdraw').focus()};
$('ptrim').onclick=()=>{PTOUCH=true;const n=ptrim();pnote(T(n>1?'prep.retirees':'prep.retiree',{nb:pplural(n,'categorie')}));pickRender();$('pdraw').focus()};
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
  $('gsize').innerHTML=GORDRE.map(v=>'<option value="'+v+'"'+(nb(v)>nCat?' disabled':'')+'>'+T(nb(v)>nCat?'prep.taille.option.peu':'prep.taille.option',{taille:gdimNom(v),n:nb(v)})+'</option>').join('');
  $('gsize').value=prev&&gdim(prev)&&nb(prev)<=nCat?prev:nCat>=16?'4':nCat>=12?'4x3':nCat>=9?'3':'2';
  const none=!nCat;$('cerr').hidden=!none;
  if(none)$('cerr').textContent=PACK==='pro'?T('prep.erreur.pro'):T('prep.erreur');
  $('form').querySelector('button[type=submit]').disabled=none;
  if($('gmode').value==='grid')gnamesRender();
  pickSync();
}
$('gmode').onchange=gmodeRender;
$('gsize').onchange=()=>{
  gnamesRender();pspecTout(); // les joueurs qui réapparaissent retrouvent leur spécialité
  // Grille agrandie : on complète au hasard. Grille réduite : rien n'est retiré sans l'accord du joueur.
  const n=pfill();if(n)pnote(T(n>1?'prep.ajoutees.grille':'prep.ajoutee.grille',{nb:pplural(n,'categorie'),taille:psize()}));
  pickRender();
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
// o = {size, names, keys} (size : valeur de #gsize, '2', '3', '4x3' ou '4', voir GTAILLES) : depuis l'écran de départ (gridFromForm) ou depuis la régie (cfg).
function startGrid(o){
  if(S){clearInterval(S.h);clearInterval(S.cd)}
  repliquesStop();
  const d=gdim(o.size)||[2,2],size=d[0],rows=d[1],n=size*rows,names=o.names;
  // Spécialistes (story 9.1) : chacun reçoit sa catégorie sur sa case ; les autres catégories sont mélangées sur les autres.
  const spec=Array.isArray(o.spec)?o.spec:[],keys=shuffle(o.keys.filter(k=>!spec.includes(k)));
  const cat=names.map((_,i)=>spec[i]||keys.shift());
  G={size,rows,n,players:names.map((name,i)=>({name,alive:true,streak:0,gold:false,spec:!!spec[i]})),cells:names.map((_,i)=>({cat:cat[i],owner:i})),
     ch:0,sel:null,anim:null,draw:false,drawOpen:false,drawT:null,played:new Set(),jouees:new Set(),fin:null,use:new Set(),note:'',seed:Math.floor(Math.random()*4294967296),shape:null,over:false,T:DUEL_SEC*1000,oral:true,lit:false,litRows:0,litT:null};
  S=null;
  gallumage(); // le plateau s'allume rang par rang, puis attend « Lancer le tirage » (story 7.1) avant le tirage du premier attaquant (gdrawOpen)
}
