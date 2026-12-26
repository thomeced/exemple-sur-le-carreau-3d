// Sur le carreau v2 : « la tête au carré » de l'animateur dans l'intro (story 14.11, epic E14).
/* La tête de l'animateur est un carreau du plateau, en faïence : bleu, violet (la case du joueur qui a la main) quand il
   pointe le public, or (la case d'or) quand il présente l'écran ; puis le carreau se fissure, sans casser, et il s'en
   rend compte. Importé par js/scene3d.js, monté sur la photo de l'animateur (sans tête : assets/intro3d/hote-*.webp)
   par js/intro3d.js. L'intro v1 utilise les mêmes dessins, exportés par tools/intro/carreau.js.
   Maquette validée par Ced le 26/12/2026 : https://claude.ai/artifact/Nznr15Q18w1WuFuszZwozB */
const U=1.8/700; // mètres par unité (photo de 526 x 700 unités, 1,80 m de haut)
export const GAG={FELE:12.15,FEND:12.55,OUPS:12.85};
// Fêlure principale, dans le coin en haut à droite (repère de la face, de -1 à 1, y vers le haut).
const CASSE=[[.12,1],[.2,.8],[.36,.76],[.4,.56],[.58,.5],[.66,.3],[.84,.27],[1,.1]];

/* ---------- Faces : couleurs des cases du plateau, visage en émail blanc ---------- */
const TEINTES={bleu:['#4C86F5','#1B45B8'],violet:['#9A62F0','#5624AE'],or:['#EDBE3E','#B47C0E']};
// Faces du carreau : [visage, couleur, fissures (0 aucune, 1 le coin, 2 tout le carreau)].
export const FACES={1:[1,'bleu',0],2:[2,'bleu',0],4:[4,'violet',0],3:[3,'or',0],30:[3,'or',1],31:[3,'or',2],5:[5,'or',2]};
export function dessiner(cle){
  const [n,teinte,fente]=FACES[cle];
  const c=document.createElement('canvas');c.width=c.height=804;const x=c.getContext('2d'),[a,b]=TEINTES[teinte],g=x.createLinearGradient(0,0,804,804);
  x.fillStyle='#C6CDDC';x.fillRect(0,0,804,804);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.beginPath();x.roundRect(40,40,724,724,26);x.fill();
  x.strokeStyle='rgba(10,20,70,.35)';x.lineWidth=5;x.stroke();
  x.strokeStyle='rgba(255,255,255,.28)';x.lineWidth=7;x.beginPath();x.moveTo(56,740);x.lineTo(56,74);x.quadraticCurveTo(56,56,74,56);x.lineTo(740,56);x.stroke();
  x.save();x.translate(402,412);x.scale(6.9,6.9);
  const encre=teinte==='or'?'#2A1A02':'#D9E0F2',blanc='#CDD3E0';
  const l=(...p)=>{x.beginPath();p.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.stroke()},pt=(u,v,r=5)=>{x.beginPath();x.arc(u,v,r,0,7);x.fill()},
    cb=(p,q,r,s)=>{x.beginPath();x.moveTo(...p);x.bezierCurveTo(...q,...r,...s);x.stroke()};
  x.lineCap=x.lineJoin='round';x.strokeStyle=x.fillStyle=encre;x.lineWidth=4.6;
  if(n===1){pt(-20,-12);pt(20,-14);l([-32,-26],[-10,-25]);cb([8,-34],[16,-41],[28,-39],[33,-32]);cb([-14,20],[-4,15],[6,22],[16,16])}
  if(n===2){cb([-31,-10],[-27,-23],[-15,-23],[-11,-10]);cb([11,-10],[15,-23],[27,-23],[31,-10]);
    x.beginPath();x.moveTo(-32,8);x.bezierCurveTo(-22,44,22,44,32,8);x.closePath();x.fillStyle=blanc;x.fill();x.strokeStyle='#0B1A55';x.stroke();x.lineWidth=3;l([-27,18],[27,18]);for(const u of[-13,0,13])l([u,9],[u,28])}
  if(n===3){pt(-20,-13);l([12,-18],[28,-12],[12,-7]);l([-32,-29],[-12,-32]);cb([-20,14],[-6,30],[14,28],[26,8])}
  if(n===4){pt(-19,-10);pt(19,-10);l([-34,-30],[-10,-20]);l([34,-30],[10,-20]);l([-20,20],[12,20],[22,14])}
  if(n===5){for(const s of[-20,14]){x.beginPath();x.arc(s,-8,12,0,7);x.fillStyle=blanc;x.fill();x.stroke();x.fillStyle=encre;pt(s+5,-13,4.6)}
    l([-34,-31],[-14,-34]);l([8,-34],[28,-31]);x.beginPath();x.ellipse(-1,25,7,9,0,0,7);x.fill()}
  x.restore();
  // Fêlures : la ligne du coin, puis des branches qui gagnent tout le carreau. Il se fend mais ne casse pas.
  if(fente){const tr=(pts,w)=>{for(const[k,s,d]of[['rgba(20,10,0,.8)',w,0],['rgba(255,255,255,.4)',w*.4,4]]){x.strokeStyle=k;x.lineWidth=s;x.beginPath();pts.forEach(([u,v],i)=>x[i?'lineTo':'moveTo']((u+1)*402+d,(1-v)*402+d));x.stroke()}};
    tr(CASSE,9);if(fente>1){tr([[.36,.76],[.56,.84],[.7,1]],6);tr([[.22,.2],[.06,.04],[.02,-.2],[-.12,-.34]],5);tr([[.66,-.34],[.78,-.6],[.7,-1]],6);tr([[.0,.72],[-.14,.78],[-.36,.7],[-.52,.82],[-.6,1]],5);tr([[.4,.56],[.26,.42],[.22,.2]],7);tr([[.66,.3],[.62,.08],[.72,-.14],[.66,-.34]],7);tr([[.2,.8],[.0,.72]],6)}}
  return c;
}

export function monterCarreau(THREE,groupe){
  const L=134*U,P=.1,h=L/2;
  const POSE={1:[218,57,8],2:[251,57,13],3:[213,55,9],4:[241,56,9]}; // centre et inclinaison par pose
  const boite=new THREE.Group();groupe.add(boite);boite.visible=false;
  const VIS={};for(const k in FACES){const t=new THREE.CanvasTexture(dessiner(k));t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/L,1/L);t.offset.set(.5,.5);VIS[k]=t}

  /* ---------- Volume ---------- */
  const forme=p=>new THREE.ExtrudeGeometry(new THREE.Shape(p.map(([u,v])=>new THREE.Vector2(u*h,v*h))),{depth:P,bevelEnabled:false}).translate(0,0,-P/2);
  const mFace=new THREE.MeshBasicMaterial({map:VIS[1]}),mBord=new THREE.MeshBasicMaterial({color:0xffffff});
  const corps=new THREE.Mesh(forme([[-1,-1],[1,-1],[1,1],[-1,1]]),[mFace,mBord]);
  boite.add(corps);
  // Reflet qui glisse sur l'émail quand il bouge.
  const cR=document.createElement('canvas');cR.width=256;cR.height=256;{const x=cR.getContext('2d'),g=x.createLinearGradient(60,40,196,170);g.addColorStop(.2,'rgba(0,0,0,1)');g.addColorStop(.38,'#4a5470');g.addColorStop(.52,'#4a5470');g.addColorStop(.56,'#000');g.addColorStop(.62,'#2a3146');g.addColorStop(.68,'#000');x.fillStyle=g;x.fillRect(0,0,256,256)}
  const tR=new THREE.CanvasTexture(cR);tR.repeat.set(1/L,1/L);tR.offset.set(.5,.5);
  const mR=new THREE.MeshBasicMaterial({map:tR,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}),fR=corps.geometry.clone().translate(0,0,.002);
  const reflet=new THREE.Mesh(fR,[mR,new THREE.MeshBasicMaterial({visible:false})]);boite.add(reflet);

  let pose=0,face=0;
  function image(t,cap,lum,eclat){
    if(!cap)return;boite.visible=true;
    if(pose!==cap){pose=cap;const[x,y]=POSE[cap];boite.position.set((x-263)*U,(700-y)*U,0)}
    // Il vibre à chaque changement de pose, et à chaque fêlure.
    let w=0;for(const b of[9.06,10.05,10.81,11.81,GAG.FELE,GAG.FEND])if(t>=b)w=Math.exp(-(t-b)*5.5)*Math.sin((t-b)*24)*(b===GAG.FELE?.6:1);
    boite.rotation.set(0,w*.09,POSE[cap][2]*Math.PI/180+w*.05);
    const v=cap!==3?cap:t>=GAG.OUPS?5:t>=GAG.FEND?31:t>=GAG.FELE?30:3;if(face!==v){mFace.map=VIS[v];face=v}
    const f=(.012+lum)*(1+eclat*.15)*.93;mFace.color.setScalar(f);mBord.color.setRGB(.60,.56,.52).multiplyScalar(f);
    mR.color.setScalar(f*.3);tR.offset.x=.5+.22*Math.sin(t*1.3)+w*.3;
  }
  return{image,etat:()=>+face,liberer(){for(const k in VIS)VIS[k].dispose();tR.dispose()}};
}
