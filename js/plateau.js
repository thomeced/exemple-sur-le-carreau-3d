// Sur le carreau : plateau SVG, vague de capture, « Retourner sur le sol » (gdraw), rendu de la grille et enchaînement des duels.
/* ---------- Plateau SVG ----------
   Le plateau est un quadrillage droit : une case par joueur au départ. Les formes irrégulières
   (façon pièces de Tetris) naissent des captures : les cases d'un même joueur sont fusionnées
   visuellement (même couleur, frontière blanche seulement entre joueurs différents).
   Story 5.3 (docs/ux.md §5.4) : plateau vu en perspective, comme depuis les gradins. Chaque point de la grille est
   projeté (gproj) : le rang du fond est 1,6 fois plus étroit que le premier. Ce sont de simples polygones SVG
   (pas de transformation 3D en CSS, mal gérée par la TV Samsung) ; les étiquettes restent droites, plus petites au fond. */
const GNS='http://www.w3.org/2000/svg';
const sv=(tag,at,par)=>{const e=document.createElementNS(GNS,tag);for(const k in at)e.setAttribute(k,at[k]);if(par)par.appendChild(e);return e};
function grng(seed){let s=(seed>>>0)||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296}}
function gshape(){
  if(G.shape)return G.shape;
  const nx=G.size,ny=G.rows||G.size,P=[],H=[],V=[];
  for(let y=0;y<=ny;y++){P[y]=[];H[y]=[];V[y]=[];for(let x=0;x<=nx;x++){P[y][x]=[x,y];H[y][x]=V[y][x]=[0,0]}}
  return G.shape={P,H,V};
}
/* Projection en perspective d'un point (x, y) de la grille nx×ny (x de 0 à nx, y de 0 à ny, y = 0 au fond) vers l'écran (largeur Wd au
   premier rang, hauteur Ht). K : profondeur (le fond est 1+K fois plus étroit que le premier rang). */
function gproj(nx,ny,Wd,Ht,K){
  const s=v=>1/(1+K*(1-v)),s0=s(0);
  return q=>{const u=q[0]/nx,v=q[1]/ny,k=s(v);return[Wd/2+(u-.5)*Wd*k,Ht*(k-s0)/(1-s0)]};
}
/* Couleurs du plateau : un bleu unique pour toutes les cases, violet pour le joueur en cours,
   bleu clair pour les adversaires qu'il peut défier, plus clair encore pour l'adversaire choisi. */
const GC={dark:'#0B1548',gold:'#E0AC22',goldSel:'#F2C44E',base:'#2457D6',me:'#7A3FD8',foe:'#5B95F5',sel:'#A9C8FF',pick:'#7A3FD8',flash:['#4F86F7','#6E9BFF','#3F74E8','#8DB0FF','#5A8FFF']};
// Le détenteur de la case d'or garde son territoire en jaune (plus clair s'il est l'adversaire choisi).
function gfill(o,foes){
  if(gfinRouge())return o===G.fin.a?FC.a:o===G.fin.b?FC.b:GC.base; // finale (story 16.1)
  if(G.players[o].gold&&!G.over)return G.sel===o?GC.goldSel:GC.gold;
  if(G.draw||G.lit!==true)return GC.base; // allumage et attente du tirage (story 7.1) : personne n'a encore la main
  if(o===G.ch)return GC.me;
  if(G.sel===o)return GC.sel;
  return foes.includes(o)?GC.foe:GC.base;
}
let GV=null,gAnimT=null;
const gctx=document.createElement('canvas').getContext('2d');
const gmeasure=(t,px,w)=>{gctx.font=w+' '+px+'px Poppins,"DM Sans",system-ui,sans-serif';return gctx.measureText(t).width};
function gfit(t,px,w,max){
  if(gmeasure(t,px,w)<=max)return t;
  let a=0,b=t.length;while(a<b){const m=(a+b+1)>>1;gmeasure(t.slice(0,m).trimEnd()+'…',px,w)<=max?a=m:b=m-1}
  return t.slice(0,Math.max(1,a)).trimEnd()+'…';
}
function gwrap(t,px,w,max,lines){
  const words=t.split(' '),out=[];let cur='';
  for(let k=0;k<words.length;k++){
    const tryL=cur?cur+' '+words[k]:words[k];
    if(gmeasure(tryL,px,w)<=max||!cur){cur=tryL;continue}
    if(out.length===lines-1){cur+=' '+words.slice(k).join(' ');break}
    out.push(cur);cur=words[k];
  }
  out.push(cur);
  return out.map(l=>gfit(l,px,w,max));
}
/* Dessin complet du plateau. own(i) donne le propriétaire affiché de la case i (pendant une capture,
   les cases prises gardent l'ancien propriétaire jusqu'au passage de la vague). */
// Téléphone en paysage (story 17.5, même condition que style.css) : plateau large, jamais la forme haute des écrans étroits.
const PAYSAGE=matchMedia('(orientation:landscape) and (max-height:500px)');
function gboardBuild(tg){
  const box=$('gboard'),n=G.size,ny=G.rows||n,{P,H,V}=gshape();
  /* Grille moins profonde que large (4×3) : plateau moins haut qu'en 4×4 (rapport (ny/n)^0,3, cases un peu plus profondes
     pour remplir l'écran 16:9) ; --gr (style.css) règle sa largeur maximale d'après sa hauteur. */
  const prof=Math.pow(ny/n,.3);
  box.style.setProperty('--gr',(.04+.5*prof).toFixed(3));
  const Wd=Math.max(260,Math.round(box.clientWidth||700)),narrow=Wd<560&&!PAYSAGE.matches,Ht=Math.round(Wd*(narrow?.85:.5)*prof);
  const sx=Wd/n,sy=Ht/ny,pt=gproj(n,ny,Wd,Ht,narrow?.35:.6),f=v=>Math.round(v*10)/10;
  // Un bord : de A à B, deux points de contrôle décalés perpendiculairement (forme en S).
  const edge=(A,B,o)=>{const dx=B[0]-A[0],dy=B[1]-A[1],L=Math.hypot(dx,dy)||1,px=-dy/L,py=dx/L;
    return[A,[A[0]+dx/3+px*o[0],A[1]+dy/3+py*o[0]],[A[0]+2*dx/3+px*o[1],A[1]+2*dy/3+py*o[1]],B].map(pt)};
  const E=[],cellE=G.cells.map(()=>[]);
  const addE=(c,a,b)=>{const e={c,a,b,d:'M'+c[0].map(f)+'C'+c[1].map(f)+' '+c[2].map(f)+' '+c[3].map(f)};E.push(e);if(a>=0)cellE[a].push(e);if(b>=0)cellE[b].push(e);return e};
  const hE=[],vE=[],pl=G.plan;
  // Plan (moulinet, story 12.3) : un bord par trait de G.plan.bords, une case par rectangle. Même suite qu'en grille ensuite.
  if(pl)pl.bords.forEach(([a,b,x1,y1,x2,y2])=>addE(edge([x1,y1],[x2,y2],[0,0]),a,b));else{
  for(let y=0;y<=ny;y++){hE[y]=[];for(let x=0;x<n;x++)hE[y][x]=addE(edge(P[y][x],P[y][x+1],H[y][x]),y>0?(y-1)*n+x:-1,y<ny?y*n+x:-1)}
  for(let y=0;y<ny;y++){vE[y]=[];for(let x=0;x<=n;x++)vE[y][x]=addE(edge(P[y][x],P[y+1][x],V[y][x]),x>0?y*n+x-1:-1,x<n?y*n+x:-1)}
  }
  const seg=(e,rev)=>{const c=rev?[...e.c].reverse():e.c;return'C'+c[1].map(f)+' '+c[2].map(f)+' '+c[3].map(f)};
  const cells=G.cells.map((_,i)=>{
    const y=Math.floor(i/n),x=i%n,r=pl&&pl.rects[i],co=(r?[[r[0],r[1]],[r[0]+r[2],r[1]],[r[0]+r[2],r[1]+r[3]],[r[0],r[1]+r[3]]]:[P[y][x],P[y][x+1],P[y+1][x+1],P[y+1][x]]).map(pt);
    return{d:pl?'M'+co.map(q=>q.map(f)).join('L')+'Z':'M'+co[0].map(f)+seg(hE[y][x])+seg(vE[y][x+1])+seg(hE[y+1][x],1)+seg(vE[y][x],1)+'Z',
      cx:co.reduce((a,q)=>a+q[0],0)/4,cy:co.reduce((a,q)=>a+q[1],0)/4,
      w:(co[1][0]-co[0][0]+co[2][0]-co[3][0])/2,h:co[3][1]-co[0][1]}; // largeur et hauteur de la case à l'écran
  });
  box.textContent='';
  const M=Math.round(Wd*.03),svg=sv('svg',{viewBox:(-M)+' '+(-M)+' '+(Wd+2*M)+' '+(Ht+2*M),role:'group','aria-label':T('plateau.aria')},box);
  // Allumage (story 7.1) : liseré pas encore tracé (goff), puis liseré qui « respire » une fois le plateau allumé (gresp).
  svg.setAttribute('class',G.lit===false&&!G.litTrace?'goff':G.lit===false?'gtrace':!G.draw&&!G.over?'gresp':'');
  const defs=sv('defs',{},svg);
  const glow=sv('filter',{id:'gglow',x:'-20%',y:'-20%',width:'140%',height:'140%'},defs);
  sv('feGaussianBlur',{stdDeviation:'4',result:'b'},glow);
  const fm=sv('feMerge',{},glow);sv('feMergeNode',{in:'b'},fm);sv('feMergeNode',{in:'SourceGraphic'},fm);
  // Rang du fond légèrement assombri (profondeur).
  const lg=sv('linearGradient',{id:'gsheen',x1:0,y1:0,x2:0,y2:1},defs);
  sv('stop',{offset:0,'stop-color':'#03040E','stop-opacity':.5},lg);sv('stop',{offset:.45,'stop-color':'#03040E','stop-opacity':0},lg);
  const mb=pl?.06:.12; // marge du liseré, en cases (celles du moulinet sont plus grandes)
  // Liseré violet néon autour du sol (halo flou hors mode allégé).
  const poly=m=>[[-m,-m],[n+m,-m],[n+m,ny+m],[-m,ny+m]].map(q=>pt(q).map(f).join(',')).join(' ');
  sv('polygon',{points:poly(mb),fill:'none',stroke:'#A24DFF','stroke-width':Math.max(8,Wd*.012),'stroke-opacity':.85,filter:'url(#gglow)',class:'gneon',pathLength:1},svg);
  sv('polygon',{points:poly(mb),fill:'#0E1E66',stroke:'#C07BFF','stroke-width':Math.max(3,Wd*.004),'stroke-linejoin':'round',class:'gbed',pathLength:1},svg);
  const gz=sv('g',{},svg),gsh=sv('polygon',{points:poly(0),fill:'url(#gsheen)','pointer-events':'none'},svg);
  // Éclairs blancs de l'allumage, un par case (seulement pendant l'allumage, hors mode allégé).
  const fl=G.lit===false&&!LITE?cells.map(c=>sv('path',{d:c.d,class:'gfl'},svg)):null;
  const gan=sv('g',{'pointer-events':'none'},svg),ge=sv('g',{},svg),go=sv('g',{filter:'url(#gglow)'},svg),gt=sv('g',{},svg),gl=sv('g',{},svg);
  const zones=cells.map((c,i)=>{
    const isT=tg.includes(i),z=sv('path',{d:c.d,class:'gz'+(isT?' t':''),'data-i':i},gz);
    if(isT){
      z.setAttribute('tabindex','0');z.setAttribute('role','button');
      const pick=()=>{const o=G.cells[i].owner;G.sel=G.sel===o?null:o;gridRender();const again=GV&&GV.zones[i];if(again)again.focus()};
      z.addEventListener('click',pick);
      z.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick()}});
      const o=sv('path',{d:c.d,class:'gt'},gt);
      z.addEventListener('focus',()=>o.classList.add('foc'));z.addEventListener('blur',()=>o.classList.remove('foc'));
    }
    return z;
  });
  E.forEach(e=>{e.el=sv('path',{d:e.d,class:'ge'},ge);e.ol=sv('path',{d:e.d,class:'go'},go)});
  GV={svg,zones,cells,E,cellE,gan,gl,gt,fl,Wd,Ht,sx,sy,narrow};
}
// Couleurs, frontières, contours et étiquettes, d'après own(i).
// Allumage (story 7.1) : une case est encore éteinte tant que son rang n'est pas allumé (G.litRows rangs, depuis l'avant).
const gdark=i=>G.lit===false&&grangDe(i)>=(G.litRows||0)||gfinNoire(i); // ou éteinte par la bascule en finale (story 16.2)
function gedges(own){
  const lit=G.lit===true;
  GV.E.forEach(e=>{
    const oa=e.a<0?-1:own(e.a),ob=e.b<0?-1:own(e.b),dk=(e.a>=0&&gdark(e.a))||(e.b>=0&&gdark(e.b));
    e.el.setAttribute('class','ge '+(dk?'in':e.a<0||e.b<0?'bd':oa===ob?'in':'fr'));
    e.ol.classList.toggle('on',lit&&!G.over&&!G.draw&&!gfinActive()&&((oa===G.ch)!==(ob===G.ch)||(G.sel!=null&&(oa===G.sel)!==(ob===G.sel))));
  });
}
function gpaint(own){
  const V0=GV,foes=G.over||G.draw||G.lit!==true?[]:gfoes();
  V0.zones.forEach((z,i)=>z.setAttribute('fill',gdark(i)?(gfinActive()?FNOIR:GC.dark):gfill(own(i),foes)));
  gedges(own);
  /* Étiquettes : seulement sur la case d'origine de chaque joueur en lice (nom + catégorie d'origine).
     Les catégories des cases conquises disparaissent : un joueur ne peut être attaqué que sur la sienne. */
  V0.gl.textContent='';
  // Étiquette dont le texte change en cours de partie (catégorie héritée) : fondu d'entrée de 0,4 s (correctif du 18/12).
  const now=performance.now(),prev=GLCLE&&GLCLE.g===G?GLCLE:null,suiv={g:G,cle:new Map(),t:new Map()};GLCLE=suiv;
  const size={};G.cells.forEach((_,i)=>{size[own(i)]=(size[own(i)]||0)+1});
  // Tailles d'après la largeur de la case à l'écran (plus petites au fond) : 44 et 30 px au premier rang en 4×4 sur une TV.
  const near=V0.Wd/G.size,base=Math.min(G.plan?64:48,near*.115),hn=G.plan?.36:.26,hc=G.plan?.24:.17; // moulinet : cinq noms, donc plus grands
  G.cells.forEach((c,i)=>{
    const o=own(i);
    V0.zones[i].setAttribute('aria-label',G.players[o].name+', '+DATA[G.cells[o].cat].label+(G.players[o].gold?T('plateau.case.or'):'')+(V0.zones[i].classList.contains('t')?T('plateau.case.adversaire'):''));
    if(o!==i)return;
    // Finale (story 16.2) : nom en grand, sur la case la mieux entourée de son territoire, pastilles du score dessous.
    const FN=gfinRouge(),C=V0.cells[FN?gfinCase(i):i],k=Math.pow(C.w/near,G.plan?.3:.6),max=C.w*(FN?.94:.84);
    let cp=Math.max(11,Math.min(C.h*hc,base*.68*k)),cat=FN?[gfinPoints(i)]:gwrap(DATA[c.cat].label,cp,500,max,2); // en finale : les pastilles du score
    let np=Math.max(13,Math.min(C.h*hn,base*k))*Math.min(1.35,1+.08*(size[o]-1));
    if(FN)np=G.plan?Math.min(C.h*.46,V0.Wd*.07):C.h*.46;
    const full=G.players[o].name;while(np>11&&gmeasure(full,np,700)>max)np-=.5;const nm=gfit(full,np,700,max);
    if(FN)cp=Math.min(np*.8,C.h*.34);// Moulinet : catégorie jamais coupée dans une case étroite, on la rapetisse plutôt.
    while(G.plan&&!FN&&cp>11&&cat.join(' ')!==DATA[c.cat].label){cp-=.5;cat=gwrap(DATA[c.cat].label,cp,500,max,2)}
    // Cases peu profondes du fond (story 12.4) : nom et catégorie réduits ensemble pour tenir en hauteur.
    if(G.plan&&!FN){const h=(C.h*.92-4)/(np*1.15+cat.length*cp*1.2);if(h<1){np*=h;cp*=h}}
    const tot=np*1.15+4+cat.length*cp*1.2;let y=C.cy-tot/2;
    const cle=full+'|'+cat.join('/'),t0=prev&&prev.cle.has(i)?(prev.cle.get(i)!==cle&&G.lit===true?now:prev.t.get(i)):0;suiv.cle.set(i,cle);suiv.t.set(i,t0);
    const t=sv('text',{class:'gl','stroke-width':4,'data-i':i},V0.gl);if(gdark(i))t.style.opacity='0';
    if(t0&&now-t0<400){t.classList.add('gl-in');t.style.animationDelay=-Math.round(now-t0)+'ms'}
    sv('tspan',{x:f1(C.cx),y:f1(y+np*.9),class:'gn','font-size':f1(np)},t).textContent=nm;y+=np*1.15+4;
    cat.forEach(l=>{sv('tspan',{x:f1(C.cx),y:f1(y+cp*.95),class:FN?'gc gfpt':'gc','font-size':f1(cp)},t).textContent=l;y+=cp*1.2});
  });
}
let GLCLE=null; // textes des étiquettes au rendu précédent (gpaint)
const f1=v=>Math.round(v*10)/10;
/* Capture : une vague de la couleur du gagnant part du bord où s'est joué le duel et recouvre les cases
   prises. Son front est organique (rayon modulé par plusieurs sinusoïdes qui ondulent pendant
   l'avancée), découpé aux cases capturées ; puis les frontières intérieures s'effacent.
   Sans animation si « animations réduites ». */
function gblob(ox,oy,r,t,ph){
  // Contour fermé lissé (milieux reliés par des courbes quadratiques) autour de (ox,oy).
  const N=72,pts=[];
  for(let k=0;k<N;k++){
    const a=k/N*Math.PI*2;
    const m=1+.16*Math.sin(3*a+ph[0]+t*2.2)+.09*Math.sin(5*a+ph[1]-t*3.1)+.05*Math.sin(9*a+ph[2]+t*4.7)+.03*Math.sin(14*a+ph[3]-t*6);
    pts.push([ox+Math.cos(a)*r*m,oy+Math.sin(a)*r*m]);
  }
  const mid=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],f=v=>Math.round(v*10)/10;
  let d='M'+mid(pts[N-1],pts[0]).map(f);
  for(let k=0;k<N;k++)d+='Q'+pts[k].map(f)+' '+mid(pts[k],pts[(k+1)%N]).map(f);
  return d+'Z';
}
function gcapture(A){
  const V0=GV,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fin=()=>{gAnimT=null;
    if(GV===V0){V0.gan.textContent='';V0.gt.classList.remove('wait');gpaint(i=>G.cells[i].owner)}
    if(G&&G.over&&!G.sacreFait){G.sacreFait=true;gsacre(G.ch)} // dernière vague finie : sacre (story 7.3, js/transitions.js)
    if(G&&G.fin&&G.fin.ph==='bascule')gfinale(); // deux joueurs restants : la finale commence (story 16.1, js/finale.js)
  };
  if(reduce||!A.cells.length)return fin();
  const sh=V0.E.find(e=>(e.a===A.from[0]&&e.b===A.from[1])||(e.a===A.from[1]&&e.b===A.from[0]));
  const ox=sh?(sh.c[0][0]+sh.c[3][0])/2:V0.cells[A.cells[0]].cx,oy=sh?(sh.c[0][1]+sh.c[3][1])/2:V0.cells[A.cells[0]].cy;
  // Mode allégé (TV) : vague case par case, sans clip-path ni flou (js/plateau-lite.js).
  if(LITE)return gcaptureLite(A,V0,ox,oy,G.players[A.to].gold?GC.gold:GC.me,fin);
  // En 3D (story 14.4) : la vague est dessinée sur les dalles par js/salle3d.js, qui lit G.vague.
  if(window.SLC3D&&SLC3D.plateau&&SLC3D.plateau.visible())return gcapture3d(A,V0,G.players[A.to].gold?GC.gold:GC.me,fin);
  // Rayon final : assez grand pour que même le creux le plus profond du front couvre toutes les cases.
  let R=0;A.cells.forEach(i=>{const c=V0.cells[i];for(const dx of[-.5,.5])for(const dy of[-.5,.5])R=Math.max(R,Math.hypot(c.cx+dx*c.w-ox,c.cy+dy*c.h-oy))});R=R/.67+4;
  const rr=grng(G.seed^(A.cells.length*7919+A.to)),ph=[0,0,0,0].map(()=>rr()*Math.PI*2);
  const cp=sv('clipPath',{id:'gcap'},V0.svg.querySelector('defs'));
  A.cells.forEach(i=>sv('path',{d:V0.cells[i].d},cp));
  const g=sv('g',{'clip-path':'url(#gcap)'},V0.gan),col=G.players[A.to].gold?GC.gold:GC.me;
  const glowB=sv('path',{d:'',fill:'#BFD0FF','fill-opacity':.55,filter:'url(#gglow)'},g);
  const body=sv('path',{d:'',fill:col},g);
  const ring=sv('path',{d:'',fill:'none',stroke:'#EAF0FF','stroke-width':6,filter:'url(#gglow)'},g);
  V0.gt.classList.add('wait');
  const dur=Math.min(3000,2000+120*A.cells.length),t0=performance.now(); // 2 à 3 s (story 5.3 : la vague était trop rapide)
  snd('capture');
  const step=now=>{
    if(GV!==V0)return;
    const p=Math.max(0,Math.min(1,(now-t0)/dur)),e=(1-Math.cos(Math.PI*p))/2,t=(now-t0)/1000,r=R*e;
    body.setAttribute('d',gblob(ox,oy,r,t,ph));
    glowB.setAttribute('d',gblob(ox,oy,r+Math.min(22,V0.sx*.12),t,ph));
    ring.setAttribute('d',gblob(ox,oy,r,t,ph));const fade=p<.8?1:(1-p)/.2;ring.setAttribute('stroke-opacity',Math.round(fade*100)/100);
    glowB.setAttribute('fill-opacity',Math.round(.6*fade*100)/100);
    if(p<1){gAnimT=requestAnimationFrame(step);return}
    // Les cases prennent leur nouvelle couleur sous la vague, puis la vague disparaît.
    V0.zones.forEach((z,i)=>{if(A.cells.includes(i)){z.style.transition='none';z.setAttribute('fill',col);z.getBoundingClientRect();z.style.transition=''}});
    fin();
  };
  gAnimT=requestAnimationFrame(step);
}
/* Vague de capture en 3D (story 14.4, maquette validée par Ced le 16/12/2026) : même durée que la vague SVG (2 à 3 s) et
   même front organique, dessiné au pixel sur les dalles par js/salle3d.js à partir de G.vague
   ({cells, from, to, old, col, or, t0, dur} ; or : la case d'or vient d'être gagnée). Les zones SVG gardent l'ancienne
   couleur jusqu'à la fin, puis la prennent d'un coup (les dalles l'ont déjà, SLC3D.plateau.finVague). */
function gcapture3d(A,V0,col,fin){
  V0.gt.classList.add('wait');
  snd('capture');
  let dur=Math.min(3000,2000+120*A.cells.length);const t0=performance.now();
  // Dernière vague (story 14.5) : plus longue, et le sacre (musique dès 9 s du générique) part avec elle.
  if(G.over&&!G.sacreFait){dur=SAC3.VAGUE;G.sacreFait=true;gsacre(G.ch,true)}
  G.vague={cells:A.cells,from:A.from,to:A.to,old:A.old,col,or:!!A.or,t0,dur};
  const step=now=>{
    if(GV!==V0)return;
    if(now-t0<dur){gAnimT=requestAnimationFrame(step);return}
    SLC3D.plateau.finVague();G.vague=null;
    V0.zones.forEach((z,i)=>{if(A.cells.includes(i)){z.style.transition='none';z.setAttribute('fill',col);z.getBoundingClientRect();z.style.transition=''}});
    fin();
  };
  gAnimT=requestAnimationFrame(step);
}
/* ---------- Retourner sur le sol ----------
   Le joueur en cours rend la main : un autre candidat est tiré au sort, en priorité parmi ceux qui
   n'ont pas encore joué. 6 s de clignotement aléatoire (sons tic/tac), puis 2 s de mise en avant
   du candidat tiré (son d'impact), qui devient le joueur en cours. */
function gdrawPool(){
  const alive=G.players.map((_,i)=>i).filter(i=>G.players[i].alive&&i!==G.ch),fresh=alive.filter(i=>!G.played.has(i));
  return{pool:fresh.length?fresh:alive,fresh:fresh.length>0};
}
function gdraw(){
  if(G.draw||G.over||gAnimT)return;
  const{pool,fresh}=gdrawPool();if(!pool.length)return;
  G.players[G.ch].streak=0;G.note='';
  gtirage(pool,fresh,false);
}
/* Tirage du premier attaquant à l'ouverture du plateau (story 5.5) : même animation, parmi tous les candidats. */
function gdrawOpen(){
  if(!G||G.draw||G.over||G.lit!=='attente')return false; // seulement quand le plateau allumé attend l'arbitre (story 7.1)
  G.lit=true;
  gtirage(G.players.map((_,i)=>i),true,true);
  return true;
}
/* ---------- Ouverture du plateau (story 7.1, docs/ux.md §6.1) ----------
   Fondu au noir (0,8 s), plateau éteint, liseré tracé en 0,9 s (son select), puis rangs allumés de l'avant vers le fond,
   0,32 s par rang (case au bleu, éclair blanc, nom et catégorie ; sons tick/tock). Le plateau attend ensuite l'arbitre
   (G.lit = 'attente') : le tirage du premier attaquant ne part que sur « Lancer le tirage » (régie ou « Détails »).
   G.lit : false pendant l'allumage, 'attente', puis true une fois le tirage lancé. Mode allégé : ni éclair ni halo ;
   mouvement réduit : plateau entier en fondu de 0,3 s. */
const LIT0={noir:800,pause:500,trace:950,rang:320,fin:500};
/* En 3D (story 14.3, js/salle3d.js), l'allumage dure environ 10 s (choix de Ced) : liseré tracé en 1,8 s, un rang toutes
   les 0,6 s, puis 2,7 s pour la cascade des lumières de la salle et le logo avant d'attendre l'arbitre. */
const LIT3D={noir:800,pause:700,trace:1800,rang:600,fin:2700};
const g3d=()=>!!(window.SLC3D&&SLC3D.pret&&SLC3D.plateau);
function gallumage(){
  const g0=G,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,n=grangs(),noir=$('gnoir'),LIT=g3d()?LIT3D:LIT0;
  G.lit=false;G.litRows=0;G.litTrace=false;
  const ok=()=>G===g0&&G.lit===false;
  const at=(ms,f)=>{G.litT=setTimeout(()=>{if(ok())f()},ms)};
  const pret=()=>{G.lit='attente';noir.classList.remove('on');$('gboard').classList.remove('gfade');gridRender()};
  if(reduce){
    G.litRows=n;G.litTrace=true;show('grid');$('gboard').classList.add('gfade');gridRender();
    return at(300,pret);
  }
  noir.classList.add('on');
  at(LIT.noir,()=>{
    show('grid');gridRender();noir.classList.remove('on');
    at(LIT.pause,()=>{
      G.litTrace=true;GV.svg.setAttribute('class','gtrace');snd('trace');
      at(LIT.trace,()=>{
        const rang=()=>{
          const r=G.litRows,V0=GV;G.litRows++;
          for(let i=0;i<G.cells.length;i++){
            if(grangDe(i)!==r)continue;const o=G.cells[i].owner;
            V0.zones[i].setAttribute('fill',gfill(o,[]));
            if(V0.fl){const f=V0.fl[i];f.classList.remove('on');f.getBoundingClientRect();f.classList.add('on')}
            const t=V0.gl.querySelector('[data-i="'+i+'"]');if(t)t.style.opacity='';
          }
          gedges(i=>G.cells[i].owner);
          snd('rang',G.litRows);
          at(G.litRows<n?LIT.rang:LIT.rang+LIT.fin,G.litRows<n?rang:pret);
        };
        rang();
      });
    });
  });
}
function gallumageStop(){
  if(G)clearTimeout(G.litT);
  $('gnoir').classList.remove('on');$('gboard').classList.remove('gfade');
}
// Clignotement aléatoire puis mise en avant du candidat tiré, qui devient le joueur en cours. ouv : tirage d'ouverture.
function gtirage(pool,fresh,ouv){
  const g0=G,pick=pool[Math.floor(Math.random()*pool.length)],reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  G.draw=true;G.drawOpen=ouv;G.drawFresh=fresh;G.sel=null;gridRender();
  const V0=GV,DUREE=reduce?600:6000,H=2000;let t0d=performance.now();
  const cellsOf=o=>G.cells.map((c,i)=>c.owner===o?i:-1).filter(i=>i>=0);
  const paint=(o,col)=>cellsOf(o).forEach(i=>{const z=V0.zones[i];z.style.transition='none';z.setAttribute('fill',col)});
  const clear=()=>V0.zones.forEach((z,i)=>{z.style.transition='none';z.setAttribute('fill',G.players[G.cells[i].owner].gold?GC.gold:GC.base)});
  let last=-1,k=0;
  const alive=()=>G===g0&&GV===V0&&G.draw;
  // En 3D (story 14.3), le tirage se joue en vue Grille : on attend que la caméra y soit arrivée (1,8 s).
  const cam3d=g3d()?SLC3D.plateau.vers():0;
  const monte=()=>{if(!reduce)try{SLC_SND.montee(()=>alive()&&performance.now()-t0d<DUREE)}catch(e){}};
  const land=()=>{
    if(!alive())return;
    clear();paint(pick,GC.pick);cellsOf(pick).forEach(i=>V0.zones[i].classList.add('pick'));
    V0.E.forEach(e=>{const a=e.a>=0&&G.cells[e.a].owner===pick,b=e.b>=0&&G.cells[e.b].owner===pick;e.ol.classList.toggle('on',a!==b)});
    $('gtitle').textContent=T(ouv?'tirage.commence':'tirage.main',{nom:G.players[pick].name});
    aideBandeau([ouv?AIDE_TXT.bandeau.commence:AIDE_TXT.bandeau.main,G.players[pick].name]);
    if(typeof gsSend==='function')gsSend();
    snd('impact');
    G.drawT=setTimeout(()=>{if(!alive())return;G.draw=false;G.drawOpen=false;G.drawT=null;G.ch=pick;G.sel=null;gridRender()},H);
  };
  const step=()=>{
    if(!alive())return;
    const el=performance.now()-t0d;if(el>=DUREE)return land();
    if(reduce){G.drawT=setTimeout(step,DUREE-el);return} // mouvement réduit : pas de clignotement, la phrase du tirage reste 0,6 s
    clear();
    const n=pool.length>3&&Math.random()<.35?2:1,lit=[];
    for(let m=0;m<n;m++){
      let o,guard=0;do{o=pool[Math.floor(Math.random()*pool.length)]}while(pool.length>n&&(o===last||lit.includes(o))&&++guard<20);
      lit.push(o);paint(o,GC.flash[Math.floor(Math.random()*GC.flash.length)]);
    }
    last=lit[0];snd('tirage',k++);
    const p=el/DUREE;G.drawT=setTimeout(step,75+185*p*p);
  };
  if(cam3d)G.drawT=setTimeout(()=>{if(!alive())return;t0d=performance.now();monte();step()},cam3d+100);else{monte();step()}
}
/* Annonce du plateau (#gnote : catégorie héritée, case d'or gagnée) : visible 5 s, puis fondu sortant de 0,5 s
   (correctif du 18/12) ; elle est alors retirée de G.note pour ne pas revenir au rendu suivant. */
const NOTE={vue:5000,fondu:500};let gNoteT=null;
function gnoteMaj(txt){
  const el=$('gnote');if(txt===el.dataset.txt)return;
  clearTimeout(gNoteT);gNoteT=null;el.dataset.txt=txt;el.textContent=txt;el.classList.remove('sort');if(!txt)return;
  const g0=G,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  gNoteT=setTimeout(()=>{el.classList.add('sort');
    gNoteT=setTimeout(()=>{gNoteT=null;if(G===g0&&G.note===txt)G.note='';if(el.dataset.txt===txt){el.dataset.txt='';el.textContent='';el.classList.remove('sort')}},reduce?0:NOTE.fondu)},NOTE.vue);
}
function gbtn(txt,cls,fn){const b=document.createElement('button');b.type='button';b.textContent=txt;if(cls)b.className=cls;b.onclick=fn;return b}
function gridRender(){
  const alive=G.players.filter(p=>p.alive).length,tg=G.over||G.fin||G.draw||G.lit!==true?[]:gtargets();
  $('gtitle').textContent=G.fin&&!G.over?gfinTitre():G.lit===false?T('plateau.allume'):G.lit==='attente'?T('plateau.pret'):G.over?T('plateau.conquis',{nom:G.players[G.ch].name}):G.draw?(G.drawOpen?T('tirage.qui'):T('tirage.sol')):T('plateau.choisit',{nom:G.players[G.ch].name});
  $('ghint').textContent=G.fin&&!G.over?T('fin.legende'):G.lit!==true?T('plateau.presentez'):G.over?T('plateau.toutes'):G.draw?(G.drawOpen?T('tirage.legende.ouverture'):G.drawFresh?T('tirage.legende.frais'):T('tirage.legende.lice')):T(G.players[G.ch].gold?'plateau.legende.or':'plateau.legende',{nom:G.players[G.ch].name})+G.players.filter((q,i)=>q.alive&&q.gold&&i!==G.ch).map(q=>T('plateau.legende.jaune',{nom:q.name})).join('');
  if(G.sel==null)G.use.clear();else for(const q of G.use)if(q!==G.ch&&q!==G.sel)G.use.delete(q);
  // Sons (sons.js) : adversaire choisi, case d'or mise en jeu (+5 s), quel que soit l'endroit du choix (écran ou régie).
  if(G.sel!=null&&G.sel!==G.sndSel&&!G.draw&&!G.over)snd('select');G.sndSel=G.sel;
  if(G.use.size>(G.sndUse||0))snd('bonus');G.sndUse=G.use.size;
  gnoteMaj(G.over?'':G.note);
  if(gAnimT){cancelAnimationFrame(gAnimT);gAnimT=null;G.vague=null}
  // Pendant le retour au plateau (story 7.2, G.hold), la vague attend la fin du dézoom : on garde G.anim.
  const A=G.anim;if(!G.hold)G.anim=null;
  gboardBuild(tg);
  gpaint(A?i=>A.cells.includes(i)?A.old:G.cells[i].owner:i=>G.cells[i].owner);
  if(A&&!G.hold)gcapture(A);
  const p=$('gpanel');p.textContent='';
  const sol=()=>gdrawPool().pool.length?gbtn(T('plateau.sol'),'alt',gdraw):null;
  if(G.lit!==true){
    const t=document.createElement('p');t.textContent=G.lit===false?T('plateau.allume'):T('plateau.presentez');p.append(t);
    if(G.lit==='attente'){const b=gbtn(T('tirage.lancer'),'',gdrawOpen);b.id='gtirage';p.append(b)}
  }else if(G.fin&&!G.over){
    gfinPanel(p); // finale (story 16.1) : mêmes choix que sur la régie
  }else if(G.over){
    p.append(gbtn(T('partie.nouvelle'),'',gnouvelle)); // fondu au noir et logo, puis préparation (story 7.3)
  }else if(G.draw){
    const t=document.createElement('p');t.textContent=G.drawOpen?T('tirage.attaquant'):T('tirage.candidat');p.append(t);
  }else if(G.sel!=null){
    const a=G.players[G.ch],d=G.players[G.sel],t=document.createElement('p');
    const dc=DATA[G.cells[G.sel].cat];
    t.textContent=typeName(dc.type)?T('plateau.defie.type',{a:a.name,b:d.name,cat:dc.label,type:typeName(dc.type).toLowerCase()}):T('plateau.defie',{a:a.name,b:d.name,cat:dc.label});
    p.append(t);
    // Case d'or : chaque détenteur concerné décide avant le duel s'il l'utilise.
    [G.ch,G.sel].forEach(q=>{
      if(!G.players[q].gold)return;
      const on=G.use.has(q),b=gbtn((on?'★ ':'☆ ')+T('or.utilise',{nom:G.players[q].name,s:GOLD_SEC}),'alt',()=>{G.use.has(q)?G.use.delete(q):G.use.add(q);gridRender();const f=[...$('gpanel').querySelectorAll('button')].find(x=>x.dataset.q==q);if(f)f.focus()});
      b.dataset.q=q;b.setAttribute('aria-pressed',on?'true':'false');p.append(b);
    });
    p.append(gbtn(T('prep.lancer.duel'),'',startGridDuel),gbtn(T('regie.changeradv'),'alt',()=>{G.sel=null;gridRender()}));
  }else{
    const t=document.createElement('p');t.textContent=T('plateau.choisissez');
    p.append(t);
    const me=G.players[G.ch],k=me.streak||0,s=document.createElement('p');
    s.textContent=(me.gold?T('or.detient',{nom:me.name,s:GOLD_SEC}):'')+
      (k&&!me.gold?T(k>1?'or.serie.n':'or.serie',{k,reste:gserie()-k}):'');
    if(s.textContent)p.append(s);
    const b=sol();if(b)p.append(b);
  }
  $('gstat').textContent=T(alive>1?'plateau.enlice.n':'plateau.enlice',{n:alive});
  gfinRender(); // grand écran de la finale (story 16.2)
  aideBandeau(aideTexteGrille()); // bandeau d'aide (js/aide.js)
  gsSend(); // la régie suit les choix en grille (story 2.8)
}
function startGridDuel(){
  // On attaque un joueur : le duel se joue dans sa catégorie, affichée sur sa case de départ (héritée s'il a gagné en défense).
  const a=G.ch,d=G.sel,cat=DATA[G.cells[d].cat];
  const use=[a,d].filter(q=>G.use.has(q)&&G.players[q].gold);
  const gold=use.map(q=>G.players[q].name).join(T('et'));
  G.note='';
  startDuel({names:[G.players[a].name,G.players[d].name],pid:[a,d],src:cat.items,cat:cat.label,type:cat.type,consigne:cat.consigne,affichage:cat.affichage,T:G.T,oral:G.oral,
    bonus:[a,d].map(q=>use.includes(q)?GOLD_SEC*1000:0),goldUse:use,
    gold:gold?T(use.length>1?'or.commencent':'or.commence',{noms:gold,s:GOLD_SEC}):''});
}
function gridAfterDuel(){
  if(!S||!G||S.retourFait)return; // une seule fois : minuterie de 4 s ou « Retour à la grille » (story 7.2)
  S.retourFait=true;clearTimeout(S.retourT);
  if(G.fin&&G.fin.ph==='duel')return gfinApres(); // fin d'une manche de la finale (story 16.1)
  const w=S.winP,l=S.loseP,a=G.ch,d=G.sel,cells=[];
  // Bord du duel : une case du défenseur voisine d'une case de l'attaquant (départ de la vague de capture).
  let from=[-1,-1];G.cells.forEach((c,i)=>{if(from[0]<0&&c.owner===d){const j=G.cells.findIndex((e,k)=>e.owner===a&&gvoisin(i,k));if(j>=0)from=[i,j]}});
  G.played.add(a);G.played.add(d);
  G.cells.forEach((c,i)=>{if(c.owner===l){c.owner=w;cells.push(i)}});
  // Une catégorie ne se joue qu'une fois : celle du duel (case d'origine du défenseur) sort du jeu. Le gagnant garde
  // la catégorie non jouée ; un défenseur vainqueur hérite donc de celle de l'attaquant (étiquette de sa case d'origine).
  G.jouees.add(G.cells[d].cat); // catégories jouées dans la partie (manche décisive de la finale, story 16.1)
  const herite=w===d;if(herite)G.cells[d].cat=G.cells[a].cat;
  G.anim={cells,old:l,to:w,from};
  const earn=goldEarns(w),W=G.players[w];
  S.goldUse.forEach(q=>{G.players[q].gold=false});
  G.players[l].alive=false;G.players[l].gold=false;G.players[l].streak=0;G.ch=w;G.sel=null;G.use.clear();
  G.over=G.players.filter(p=>p.alive).length===1;
  W.streak=(W.streak||0)+1;G.note=herite?T('plateau.herite',{nom:W.name,cat:DATA[G.cells[d].cat].label}):'';
  if(W.streak>=gserie()){W.streak=0;if(earn){W.gold=true;G.anim.or=true;G.note=(G.note?G.note+' ':'')+T('or.gagne',{nom:W.name,n:gserie(),s:GOLD_SEC})}}
  // Deux joueurs restants : la finale se prépare (story 16.1), elle démarre à la fin de la vague (gcapture).
  if(!G.over&&FINALE&&G.players.filter(p=>p.alive).length===2)gfinPrepare();
  aideVictoire(w);
  const D=gretour(); // transition vers le plateau, puis la vague de capture
  if(earn){const g0=G;setTimeout(()=>{if(G===g0)snd('gold')},D+900)}
  // Partie gagnée : le sacre (story 7.3) part à la fin de la dernière vague (gcapture), avec la musique ou le son « win ».
}
/* ---------- Retour au plateau (story 7.2, docs/ux.md §6.2) ----------
   Le grand écran du duel (#game, figé à sa place en position fixe) plonge en 0,9 s vers le bord entre les cases des
   deux duellistes ; le plateau apparaît zoomé ×2,2 sur ce point et se dézoome en 1,3 s ; puis la vague de capture part.
   Seules transform et opacity sont animées (mode allégé : mêmes mouvements, sans flou). Mouvement réduit : fondu de
   0,3 s et vague immédiate. Renvoie la durée avant la vague (ms). */
const RET={plonge:900,zoom:1300,decal:450,Z:2.2};
function gretour(){
  const g0=G,game=$('game'),board=$('gboard'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  gretourStop();
  if(reduce){
    show('grid');$('grid').classList.add('gfade');gridRender();
    G.retT=setTimeout(()=>$('grid').classList.remove('gfade'),350);
    return 0;
  }
  const duel=!game.hidden,r=game.getBoundingClientRect();
  /* En 3D (story 14.6) : le contenu du duel s'efface (0,45 s) pendant que la caméra revient de la vue Duel à la vue
     Grille par le chemin de l'aller ; la vague part une fois la caméra arrivée. */
  if(window.SLC3D&&SLC3D.pret&&SLC3D.plateau&&SLC3D.plateau.visible()&&duel){
    G.hold=true;show('grid');game.hidden=false;$('end').hidden=false;game.classList.add('dsort3');gridRender();
    const D=Math.max(450,SLC3D.plateau.vers());
    G.retT=setTimeout(()=>{if(G!==g0||!G.hold)return;gretourStop();G.hold=false;const A2=G.anim;G.anim=null;if(A2&&GV)gcapture(A2)},D);
    return D;
  }
  G.hold=true;show('grid');gridRender();
  // Le duel reste affiché par-dessus, à sa place, le temps de plonger (s'il était à l'écran).
  if(duel){game.hidden=false;$('end').hidden=false;game.classList.add('dsort');Object.assign(game.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'})}
  // Point visé : milieu du bord entre une case du perdant et une case du gagnant (départ de la vague).
  const A=G.anim,V0=GV,br=board.getBoundingClientRect();
  let px=br.left+br.width/2,py=br.top+br.height/2;
  const sh=A&&V0.E.find(e=>(e.a===A.from[0]&&e.b===A.from[1])||(e.a===A.from[1]&&e.b===A.from[0]));
  if(sh){const ctm=V0.svg.getScreenCTM(),q=V0.svg.createSVGPoint();q.x=(sh.c[0][0]+sh.c[3][0])/2;q.y=(sh.c[0][1]+sh.c[3][1])/2;const s=q.matrixTransform(ctm);px=s.x;py=s.y}
  board.style.transformOrigin=(px-br.left)+'px '+(py-br.top)+'px';
  board.style.transition='none';board.style.transform='scale('+RET.Z+')';board.style.opacity='0';
  if(duel){
    game.style.transformOrigin='50% 45%';void game.offsetWidth;
    game.style.transition='transform '+RET.plonge/1000+'s cubic-bezier(.5,0,.7,.4),opacity .6s .3s';
    game.style.transform='translate('+Math.round(px-(r.left+r.width/2))+'px,'+Math.round(py-(r.top+r.height*.45))+'px) scale(.12)';game.style.opacity='0';
  }
  const ok=()=>G===g0&&G.hold;
  G.retT=setTimeout(()=>{
    if(!ok())return;
    board.style.transition='transform '+RET.zoom/1000+'s cubic-bezier(.2,.7,.2,1),opacity .5s';board.style.transform='';board.style.opacity='';
    G.retT=setTimeout(()=>{
      if(!ok())return;
      gretourDuel(); // duel masqué, ses styles remis ; le plateau finit de se dézoomer
      G.retT=setTimeout(()=>{
        if(!ok())return;
        gretourStop();G.hold=false;const A2=G.anim;G.anim=null;
        if(A2&&GV)gcapture(A2);
      },RET.decal+RET.zoom-RET.plonge);
    },RET.plonge-RET.decal);
  },RET.decal);
  return RET.decal+RET.zoom;
}
// Remet le duel et le plateau dans leur état normal (fin de la transition, partie arrêtée).
function gretourDuel(){
  const game=$('game');
  if(game.classList.contains('dsort')||game.classList.contains('dsort3')){game.classList.remove('dsort','dsort3');game.removeAttribute('style');if(!$('grid').hidden){game.hidden=true;$('end').hidden=true}}
}
function gretourStop(){
  const board=$('gboard');
  if(G)clearTimeout(G.retT);
  gretourDuel();
  board.style.transition='';board.style.transform='';board.style.opacity='';board.style.transformOrigin='';
}
$('wback').onclick=()=>{
  if(!S||!S.pid||S.started||S.counting)return;
  S.over=true;push();G.sel=null;show('grid');gridRender();
};
$('gquit').onclick=backToStart;
/* Bouton « Détails » (story 5.3) : prochain duel, légende, joueurs en lice et boutons, dans un panneau en bas de l'écran,
   fermé par défaut. Il reste ouvert ou fermé d'un duel à l'autre. */
let GDET=false;
function gdetRender(){
  $('gdetails').hidden=!GDET;$('gdet').setAttribute('aria-expanded',String(GDET));
  $('gdett').textContent=GDET?T('plateau.details.masquer'):T('plateau.details');$('gdet').classList.toggle('on',GDET);
}
$('gdet').onclick=()=>{GDET=!GDET;gdetRender()};
gdetRender();
// Le plateau est dessiné à la largeur réelle de l'écran : on le redessine si elle change, et une fois la police chargée.
{let rt=0,lw=0;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{const w=$('gboard').clientWidth;if(G&&!$('grid').hidden&&!gAnimT&&!G.draw&&G.lit!==false&&!G.hold&&w!==lw){lw=w;gridRender()}},150)})}
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{if(G&&!$('grid').hidden&&!gAnimT&&!G.draw&&G.lit!==false&&!G.hold)gridRender()});
$('f2').onsubmit=e=>{
  e.preventDefault();
  if(!S.started||S.lock||S.over)return;
  const v=$('ans').value;$('ans').value='';
  if(isOk(v,S.cur[1].split('|')))good();
  else{if(v.trim())flash('ko',T('clavier.non'));render()}
};
$('pass').onclick=skip;
$('go').onclick=launch;
$('again').onclick=()=>{if(S&&S.pid&&S.over&&G&&S.winP!=null)gridAfterDuel();else backToStart()};

