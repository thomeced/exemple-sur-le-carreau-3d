// Sur le carreau : grille de territoires (état G, case d'or, voisinage, noms des joueurs).
/* ---------- Grille de territoires ----------
   Une case par joueur, chacune avec une catégorie tirée au sort. Le joueur « qui a la main » défie
   le propriétaire d'une case voisine ; le duel se joue dans la catégorie de cette case. Le perdant
   est éliminé, le gagnant prend toutes ses cases et a la main pour le duel suivant. La catégorie jouée sort du jeu :
   un défenseur vainqueur hérite de celle de l'attaquant (voir gridAfterDuel). */
let G=null;
/* Case d'or : un joueur qui gagne GOLD_STREAK duels d'affilée (en attaque comme en défense) reçoit la case d'or,
   un bonus de GOLD_SEC secondes qu'il peut ajouter à son chrono au début d'un duel ultérieur (décidé avant le duel).
   Retourner sur le sol remet la série à zéro. Un seul bonus à la fois : une 3e victoire en le détenant déjà est
   sans effet (sauf s'il vient de servir dans ce duel). Le bonus est consommé à la fin du duel où il a servi ; il disparaît avec son détenteur s'il est éliminé. */
const GOLD_STREAK=3,GOLD_SEC=5;
// Plateaux à 5 et 6 joueurs (stories 12.3 et 12.4) : 2 victoires suffisent, il n'y a que trois ou quatre duels avant la finale.
const gserie=()=>G&&G.plan?G.plan.serie:GOLD_STREAK;
// Le gagnant de ce duel obtiendrait-il la case d'or ? (Pas lors du dernier duel : la partie est finie ; ni lors de celui qui mène à la finale, où le bonus est interdit.)
function goldEarns(w){if(!G||w==null)return false;const p=G.players[w],spent=S&&S.goldUse&&S.goldUse.includes(w);return(!p.gold||spent)&&(p.streak||0)+1>=gserie()&&G.players.filter(q=>q.alive).length>(FINALE?3:2)} // ni avant la finale (story 16.1)
/* Tailles de grille : valeur de #gsize → [colonnes, rangs]. 4×3 = 12 joueurs (4 colonnes, 3 rangs, plus large que
   profonde : elle remplit mieux un écran 16:9) ; 5×4 = 20 joueurs. G.size = nombre de colonnes (longueur d'un rang), G.rows = nombre de rangs ;
   la case i est au rang floor(i / G.size), colonne i % G.size. */
const GTAILLES={'2':[2,2],'3':[3,3],'4x3':[4,3],'4':[4,4],'5x4':[5,4],'m5':[5,1],'m6':[6,1],'m7':[7,1],'m8':[8,1]},GORDRE=['2','m5','m6','m7','m8','3','4x3','4','5x4']; // ordre d'affichage (les clés numériques passent sinon en tête)
const gdim=v=>GTAILLES[String(v)]||null;
/* Plateaux à cases rectangulaires de 5 à 8 joueurs (stories 12.3 et 12.4, valeurs 'm5' à 'm8') : toutes les cases ont une
   surface de 1, et jamais quatre coins au même point, pour que chacun ait au moins trois voisins. G.plan décrit le plateau ;
   null pour une grille.
     m5 moulinet : un carré au centre, quatre rectangles qui tournent autour (8 paires de voisins) ;
     m6 double moulinet : deux cases au centre, quatre autour (11 paires) ;
     m7 rosace : deux, trois et deux cases ; celle du centre touche les six autres (12 paires) ;
     m8 grand moulinet : deux cases au centre, six autour (15 paires).
   Champs : cote et rangs = largeur et profondeur du sol (G.size et G.rows) ; rects : [x, y, largeur, profondeur] de chaque
   case, y = 0 au fond ; bords (calculés par gbords) : [case a, case b ou -1, x1, y1, x2, y2], a au-dessus ou à gauche de b ;
   ordre : allumage, et extinction en finale (l'avant d'abord, le centre en dernier) ; nom : cases préférées pour le nom d'un
   finaliste ; serie : victoires d'affilée pour la case d'or (2 quand il y a peu de duels avant la finale). */
function gbords(R,W,H){
  const E=1e-6,out=[],eq=(a,b)=>Math.abs(a-b)<E;
  R.forEach(([x,y,l,p],i)=>{
    if(eq(y,0))out.push([-1,i,x,y,x+l,y]);if(eq(x,0))out.push([-1,i,x,y,x,y+p]);
    if(eq(y+p,H))out.push([i,-1,x,H,x+l,H]);if(eq(x+l,W))out.push([i,-1,W,y,W,y+p]);
    R.forEach(([u,v,m,q],j)=>{
      if(eq(y+p,v)){const a=Math.max(x,u),b=Math.min(x+l,u+m);if(b-a>E)out.push([i,j,a,v,b,v])}
      if(eq(x+l,u)){const a=Math.max(y,v),b=Math.min(y+p,v+q);if(b-a>E)out.push([i,j,u,a,u,b])}});
  });
  return out;
}
const gplan=(cle,libelle,forme,serie,W,H,rects,ordre,nom)=>({cle,libelle,forme,cote:W,rangs:H,serie,ordre,nom,rects,bords:gbords(rects,W,H)});
const GPLANS={
  // A = nombre d'or, B = 1/A ; côté A + B = √5. Cases : 0 fond, 1 droite, 2 avant, 3 gauche, 4 centre.
  m5:(()=>{const A=(1+Math.sqrt(5))/2,B=A-1,C=A+B;
    return gplan('m5','taille.m5','taille.m5.forme',2,C,C,[[0,0,A,B],[A,0,B,A],[B,A,A,B],[0,B,B,A],[B,B,1,1]],[2,3,0,1,4],[2,4,1,3,0])})(),
  // r = largeur des cases de côté, q = 2 + √3 pour que les deux cases du centre fassent aussi 1. Mêmes numéros, 4 et 5 au centre.
  m6:(()=>{const r=.62,q=2+Math.sqrt(3),A=q*r,s=1/r,t=1/A,W=A+r,H=s+t,c=(A-r)/2;
    return gplan('m6','taille.m6','taille.m6.forme',2,W,H,[[0,0,A,t],[A,0,r,s],[r,s,A,t],[0,t,r,s],[r,t,c,s-t],[r+c,t,c,s-t]],[2,3,0,1,4,5],[4,5,2,1,3,0])})(),
  // Trois rangées : 0 et 1 au fond, 2, 3 (centre) et 4, puis 5 et 6 à l'avant.
  m7:(()=>{const W=3.2,a=W/2,b=W/3,p=1/a,m=1/b;
    return gplan('m7','taille.m7','taille.m7.forme',3,W,2*p+m,[[0,0,a,p],[a,0,a,p],[0,p,b,m],[b,p,b,m],[2*b,p,b,m],[0,p+m,a,p],[a,p+m,a,p]],[5,6,2,4,0,1,3],[3,5,6,2,4,0,1])})(),
  // Comme m6, avec deux cases au fond (0, 1) et deux à l'avant (3, 4) ; 2 droite, 5 gauche, 6 et 7 au centre.
  m8:(()=>{const r=.65,q=(5+Math.sqrt(17))/2,A=q*r,a=A/2,s=1/r,t=1/a,W=A+r,H=s+t,c=(A-r)/2;
    return gplan('m8','taille.m8','taille.m8.forme',3,W,H,[[0,0,a,t],[a,0,a,t],[A,0,r,s],[r,s,a,t],[r+a,s,a,t],[0,t,r,s],[r,t,c,s-t],[r+c,t,c,s-t]],[3,4,5,2,0,1,6,7],[6,7,3,4,2,5,0,1])})()};
// Deux cases voisines (un côté en commun), sur une grille ou sur un plan.
const gvoisin=(i,j)=>G.plan?G.plan.bords.some(b=>b[0]===i&&b[1]===j||b[0]===j&&b[1]===i):gadj(G.size,i,j);
// Allumage : nombre d'étapes (rangs, ou cases d'un plan) et étape de la case i (0 = la première, à l'avant).
const grangs=()=>G.plan?G.plan.ordre.length:G.rows||G.size;
const grangDe=i=>G.plan?G.plan.ordre.indexOf(i):grangs()-1-Math.floor(i/G.size);
const gdimNom=v=>{if(GPLANS[v])return T(GPLANS[v].libelle);const d=gdim(v)||[2,2];return d[0]+'×'+d[1]};
const gadj=(size,a,b)=>Math.abs(Math.floor(a/size)-Math.floor(b/size))+Math.abs(a%size-b%size)===1;
// Adversaires possibles : joueurs dont le territoire touche celui du joueur en cours.
function gfoes(){const f=new Set();G.cells.forEach((c,i)=>{if(c.owner!==G.ch&&G.cells.some((d,j)=>d.owner===G.ch&&gvoisin(i,j)))f.add(c.owner)});return[...f]}
// Cases cliquables : toutes les cases de ces adversaires (on attaque un joueur, pas une case).
function gtargets(){const f=gfoes();return G.cells.map((_,i)=>i).filter(i=>f.includes(G.cells[i].owner))}
/* ---------- Joueurs et spécialités (story 9.1) ----------
   Sous chaque nom, une catégorie attribuée (« spécialiste » de sa case) ou « Au hasard ». Noms et spécialités des
   20 places sont retenus sur l'appareil qui configure (localStorage slc-joueurs) ; une grille réduite cache les
   joueurs du bout sans les oublier. Une spécialité inconnue sur cet appareil ou hors de l'édition en cours (catégorie perso pas encore arrivée,
   ou supprimée) est ignorée sans être effacée. Le lien avec PICK est dans js/choix-categories.js (pspecMet…). */
const GMAX=20;
/* Spécialités par édition (story 11.2) et par langue (story 13.3) : SPECS = {famille: {fr, en}, pro: {fr}}, SPEC =
   celles de l'édition et de la langue du contenu en cours (PACK, LANGC). Les noms sont communs à tout.
   Anciens formats repris en français : spec en liste (avant 11.2) = Famille ; {famille: [...], pro: [...]} (11.2). */
const specLue=a=>Array.from({length:GMAX},(_,i)=>Array.isArray(a)&&typeof a[i]==='string'?a[i]:'');
const SPEC_LANGUES={famille:['fr','en'],pro:['fr']};
let NOMS=Array(GMAX).fill(''),SPECS={famille:{fr:specLue(),en:specLue()},pro:{fr:specLue()}};
try{const m=JSON.parse(localStorage.getItem('slc-joueurs')||'null');
  if(m&&Array.isArray(m.names))NOMS=Array.from({length:GMAX},(_,i)=>typeof m.names[i]==='string'?m.names[i].slice(0,14):'');
  if(m&&Array.isArray(m.spec))SPECS.famille.fr=specLue(m.spec);
  else if(m&&m.spec&&typeof m.spec==='object')for(const p of Object.keys(SPEC_LANGUES)){
    const v=m.spec[p];if(Array.isArray(v)){SPECS[p].fr=specLue(v);continue}
    if(v&&typeof v==='object')for(const l of SPEC_LANGUES[p])SPECS[p][l]=specLue(v[l]);
  }
}catch(e){}
// Spécialités de l'édition et de la langue demandées (une combinaison sans liste, comme Pro en anglais, en reçoit une vide, non retenue).
const specDe=(p,l)=>SPECS[p]&&SPECS[p][l]||specLue();
let SPEC=specDe(PACK,LANGC);
function joueursSave(){try{localStorage.setItem('slc-joueurs',JSON.stringify({names:NOMS,spec:SPECS}))}catch(e){}}
const gnb=()=>{const d=gdim($('gsize').value)||[2,2];return d[0]*d[1]};
const nomDe=i=>NOMS[i].trim()||T('joueur.n',{n:i+1});
// Spécialités en jeu : une par joueur affiché, catégorie connue ici, la première attribution d'une catégorie l'emporte.
function specs(){
  const n=gnb(),out=Array(n).fill(null),vu=new Set();
  for(let i=0;i<n;i++){const k=SPEC[i];if(k&&enCatalogue(k)&&!vu.has(k)){out[i]=k;vu.add(k)}}
  return out;
}
const specKeys=()=>specs().filter(Boolean);
const specQui=k=>specs().indexOf(k); // joueur qui a cette spécialité, ou -1
/* Une ligne par joueur (correctif régie et joueurs, 18/12/2026) : le nom, puis la catégorie de sa place.
   - spécialité 🔒 : choisie dans une liste rangée par domaine, avec une recherche ; ✕ remet la place au hasard ;
   - « Au hasard » : la ligne montre la catégorie tirée (« 🎲 Cuisine ») ; 🎲 relance ce seul joueur ; un appui long
     sur la catégorie la verrouille (elle devient sa spécialité ; au clavier : « Garder » en tête de la liste). */
const APPUI_LONG=600;
function gnamesRender(focus){
  const n=gnb(),box=$('gnames');
  gchoixFermer();box.textContent='';
  for(let i=0;i<n;i++){
    const row=document.createElement('div'),l=document.createElement('label'),inp=document.createElement('input');
    const cat=document.createElement('button'),de=document.createElement('button'),x=document.createElement('button');
    row.className='gpl';row.dataset.i=i;l.className='sr';l.htmlFor='gn'+i;l.textContent=T('joueur.n',{n:i+1});
    inp.maxLength=14;inp.placeholder=T('joueur.n',{n:i+1});inp.autocomplete='off';inp.value=NOMS[i];inp.id='gn'+i;
    cat.type='button';cat.id='gc'+i;cat.className='gcat';cat.setAttribute('aria-haspopup','dialog');
    de.type='button';de.id='gd'+i;de.className='gico alt';de.textContent='🎲';
    x.type='button';x.id='gx'+i;x.className='gico alt';x.textContent='✕';
    inp.oninput=()=>{NOMS[i]=inp.value;joueursSave()};
    inp.onchange=()=>{gspecMaj();pickRender()}; // le nouveau nom apparaît dans les libellés et dans le récapitulatif
    de.onclick=()=>tirerPlace(i);
    x.onclick=()=>{pspecMet(i,'');$('gc'+i).focus()};
    // Appui long : verrouille la catégorie tirée ; le clic qui suit l'appui long n'ouvre pas la liste.
    let t=null,long=false;const fin=()=>{clearTimeout(t);t=null};
    cat.onpointerdown=()=>{long=false;fin();if(specs()[i])return;t=setTimeout(()=>{t=null;long=true;verrouiller(i);if(navigator.vibrate)try{navigator.vibrate(30)}catch(e){}},APPUI_LONG)};
    cat.onpointerup=cat.onpointerleave=cat.onpointercancel=fin;
    cat.oncontextmenu=e=>e.preventDefault(); // pas de menu du navigateur sur l'appui long
    cat.onclick=e=>{if(long){long=false;e.preventDefault();return}gchoixOuvrir(i)};
    row.append(l,inp,cat,de,x);box.appendChild(row);
  }
  const bas=document.createElement('div'),raz=document.createElement('button'),aide=document.createElement('p');
  bas.className='gbas';aide.className='rnote gaide';aide.textContent=T('spec.appui');
  raz.type='button';raz.id='gsraz';raz.className='lnk';raz.textContent=T('spec.raz');
  raz.onclick=()=>{SPEC.fill('');joueursSave();PTOUCH=true;pdraw();pnote(T('spec.raz.note'));gspecMaj();pickRender();$('pdraw').focus()};
  bas.append(raz);box.append(aide,bas);
  gspecMaj();
  if(focus){const el=$(focus);if(el)el.focus()}
}
// Met les lignes à jour sans les refaire (le focus reste où il est) : catégorie de chaque place, boutons 🎲 et ✕,
// libellés pour les lecteurs d'écran, bouton « Tout remettre au hasard », liste de choix ouverte.
function gspecMaj(){
  const sp=specs(),pl=places();
  sp.forEach((k,i)=>{
    const c=$('gc'+i);if(!c)return;const v=pl[i],nom=nomDe(i),lab=v&&DATA[v]?plabel(v):T('spec.hasard.option');
    const txt=(k?'🔒 ':'🎲 ')+(v&&DATA[v]?lab:'…');let t=c.firstElementChild; // texte sur 2 lignes au plus, changé seulement s'il change
    if(!t){t=document.createElement('span');t.className='gct';c.append(t)}if(t.textContent!==txt)t.textContent=txt;
    c.setAttribute('aria-label',T(k?'spec.cat.aria.spec':'spec.cat.aria.hasard',{nom,cat:lab}));
    $('gd'+i).hidden=!!k;$('gx'+i).hidden=!k;
    $('gd'+i).setAttribute('aria-label',T('spec.relancer.aria',{nom}));$('gx'+i).setAttribute('aria-label',T('spec.retirer.aria',{nom}));
    c.closest('.gpl').classList.toggle('spec',!!k);
  });
  const raz=$('gsraz');if(raz)raz.hidden=!sp.some(Boolean);
  if(GCHOIX.i!=null)gchoixListe();
}
/* Liste de choix d'une spécialité : sous la ligne du joueur, recherche puis catégories rangées par domaine.
   Une catégorie déjà prise par un autre joueur est grisée avec son nom (story 9.1). Échap ou « Fermer » la referme. */
const GCHOIX={i:null,q:''};
const domNom=d=>{const t=PACK==='pro'&&typeof DOMAINES_PRO!=='undefined'?DOMAINES_PRO:typeof DOMAINES!=='undefined'?DOMAINES:{};return own(t,d)?t[d]:T('domaine.autre')};
function gchoixOuvrir(i){
  if(GCHOIX.i===i)return gchoixFermer(true);
  gchoixFermer();GCHOIX.i=i;GCHOIX.q='';
  const row=$('gc'+i).closest('.gpl'),p=document.createElement('div'),h=document.createElement('p'),q=document.createElement('input'),l=document.createElement('div'),f=document.createElement('button');
  p.id='gchoix';p.className='gchoix';p.setAttribute('role','dialog');p.setAttribute('aria-labelledby','gchoixt');
  h.id='gchoixt';h.className='gchoixt';h.textContent=T('spec.choix.titre',{nom:nomDe(i)});
  q.type='search';q.id='gchoixq';q.autocomplete='off';q.placeholder=T('spec.choix.recherche');q.setAttribute('aria-label',T('spec.choix.recherche'));
  q.oninput=()=>{GCHOIX.q=q.value;gchoixListe()};
  l.id='gchoixl';l.className='gchoixl';
  f.type='button';f.className='alt';f.textContent=T('spec.choix.fermer');f.onclick=()=>gchoixFermer(true);
  p.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();gchoixFermer(true)}};
  p.append(h,q,l,f);row.after(p);$('gc'+i).setAttribute('aria-expanded','true');
  gchoixListe();q.focus();
}
function gchoixFermer(retour){
  const i=GCHOIX.i,p=$('gchoix');GCHOIX.i=null;if(p)p.remove();
  if(i!=null&&$('gc'+i)){$('gc'+i).setAttribute('aria-expanded','false');if(retour)$('gc'+i).focus()}
}
function gchoixListe(){
  const i=GCHOIX.i,l=$('gchoixl');if(i==null||!l)return;
  const sp=specs(),k0=sp[i],tire=!k0&&places()[i],q=norm(GCHOIX.q||''),f=document.activeElement&&l.contains(document.activeElement)?document.activeElement.dataset.k:null;
  l.textContent='';
  const btn=(txt,k,on)=>{const b=document.createElement('button');b.type='button';b.className='gchoixb';b.textContent=txt;b.dataset.k=k;b.onclick=on;return b};
  if(tire&&DATA[tire])l.append(btn(T('spec.choix.garder',{cat:plabel(tire)}),'@garder',()=>{gchoixFermer();verrouiller(i);$('gc'+i).focus()}));
  const par={};for(const k of catalogue())if(!q||norm(plabel(k)).includes(q))(par[domaineDe(k)]=par[domaineDe(k)]||[]).push(k);
  const doms=Object.keys(par).sort((a,b)=>domNom(a).localeCompare(domNom(b),'fr'));
  for(const d of doms){
    const g=document.createElement('div'),h=document.createElement('h4');g.className='gchoixg';g.setAttribute('role','group');h.textContent=domNom(d);g.setAttribute('aria-label',domNom(d));g.append(h);
    for(const k of par[d].sort((a,b)=>plabel(a).localeCompare(plabel(b),'fr'))){
      const j=sp.indexOf(k),autre=j>=0&&j!==i,ty=TYPES[DATA[k].type],b=btn((ty&&ty.icone?ty.icone+' ':'')+plabel(k)+(autre?' · '+nomDe(j):''),k,()=>{gchoixFermer();pspecMet(i,k);$('gc'+i).focus()});
      b.disabled=autre;if(k===k0)b.setAttribute('aria-current','true');g.append(b);
    }
    l.append(g);
  }
  if(!doms.length){const p=document.createElement('p');p.className='pinfo';p.textContent=T('spec.choix.aucune');l.append(p)}
  if(f){const b=l.querySelector('[data-k="'+f+'"]');if(b)b.focus()}
}
