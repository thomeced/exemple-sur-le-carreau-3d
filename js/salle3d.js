// Sur le carreau v2 : salle et plateau en 3D, sans animation propre (story 14.2, epic E14).
/* Importé par js/scene3d.js une fois la scène prête (jamais en mode allégé ni sur la régie).
   Maquette validée par Ced le 16/12/2026 : https://claude.ai/artifact/CYZZQJEVYb7fodq2aHgCLp (plans/epic-14-v2-3d.md).

   Principe : le plateau SVG de la v1 (js/plateau.js) reste la référence. Il garde les règles, le clavier, les
   animations existantes et l'accessibilité ; en 3D il est seulement rendu invisible (style.css, html.slc3d-grid).
   Ce module recopie ce qu'il affiche, à chaque changement : couleur de chaque case (attribut fill, avec la transition
   éventuelle de la vague case par case), lignes blanches entre joueurs (classes fr/bd), contour du joueur en cours
   (.go.on), case qui a le focus clavier, noms et catégories (textes de GV.gl). Un clic sur le canvas vise la case
   sous le pointeur et la transmet à la zone SVG correspondante.

   Décor : salle (mur de points lumineux, barres de lumière, faisceaux volumétriques), estrade du duel (disque,
   anneaux, console de l'animateur, pupitres, silhouettes) et grand écran au cadre violet avec le logo. Lumières figées
   sur le mélange bleu et or de la maquette (l'alternance animée viendra avec les animations). Vue des gradins seulement :
   les vues Grille et Duel et les transitions sont la story 14.5. */
export function monter(S3){
  const THREE=S3.THREE,R=S3.renderer,scene=S3.scene,cam=S3.camera;
  const GC0={neon:0xC07BFF};
  const BLEU=new THREE.Color(0x3D7BFF),OR=new THREE.Color(0xFFB938),RUBIS=new THREE.Color(0xFF1E3C);
  R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.setClearColor(0x03040E,1);
  scene.background=new THREE.Color(0x03040E);scene.fog=new THREE.Fog(0x03040E,30,70);
  cam.fov=36;cam.near=.1;cam.far=200;cam.updateProjectionMatrix();
  {const pm=new THREE.PMREMGenerator(R);scene.environment=pm.fromScene(new THREE.RoomEnvironment(),.04).texture;scene.environmentIntensity=.28;pm.dispose()}
  // Rendu : tampon multi-échantillonné (anticrénelage) puis lueur des néons (bloom, seuil 1 : seuls les éléments lumineux brillent).
  const comp=new THREE.EffectComposer(R,new THREE.WebGLRenderTarget(1,1,{samples:4,type:THREE.HalfFloatType}));
  comp.addPass(new THREE.RenderPass(scene,cam));
  const bloom=new THREE.UnrealBloomPass(new THREE.Vector2(1,1),.45,.3,1.0);comp.addPass(bloom);comp.addPass(new THREE.OutputPass());
  const HEMI=new THREE.HemisphereLight(0x8FA8FF,0x0A0F30,.5),DIRL=new THREE.DirectionalLight(0xFFFFFF,1.0);DIRL.position.set(0,12,8);scene.add(HEMI,DIRL);

  /* Lumières de la salle (story 14.3) : chaque lumière a une phase ; sa couleur passe lentement du bleu à l'or (ambiance
     « Alterné » de la maquette) et elle s'allume en cascade, dans l'ordre des phases, à la fin de l'allumage du plateau.
     LUM : {c (couleur à mettre à jour), ph, f (force)} ; recalculées à chaque image par couleurs(). */
  const teinte=(ph,c=new THREE.Color())=>{const v=.5+.5*Math.sin(ph),e=v*v*(3-2*v);return c.copy(BLEU).lerp(OR,e)};
  let LUM=[];
  const lumiere=(c,ph,f)=>{LUM.push({c,ph,f});return c};
  const luminaire=(force,ph,o={})=>{const m=new THREE.MeshBasicMaterial({color:teinte(ph).multiplyScalar(force),toneMapped:false,...o});lumiere(m.color,ph,force);return m};
  const halo=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
  /* Bascule en finale (story 16.2), réglée par finaleAnim : sal = projecteurs et mur de points, lum = éclairage général,
     lis = liseré tracé (0 à 1), ecl = éclat sur « Finale » ; tout vaut 1 (ecl : 0) hors de la finale. */
  const FB={sal:1,lum:1,lis:1,cadre:1,logo:1,ecl:0,gros:0,on:false};
  let POINTS=null,LAMPES=[],LISERE=null,ANIM=null,GRILLE=null,CORPS=null,CADRE=null,CONTRE=null;
  const salle=new THREE.Group(),duel=new THREE.Group(),plat=new THREE.Group(),ecran=new THREE.Group();scene.add(salle,duel,plat,ecran);
  const vider=g=>{g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material.map&&o.material.map!==halo&&o.material.map.userData.jetable)o.material.map.dispose()});g.clear()};
  const S=1.5;

  // Dessin des faisceaux volumétriques (salle, et projecteurs de la finale).
  const FAIS={v:'varying vec2 vUv;varying vec3 vN;varying vec3 vV;void main(){vUv=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
    f:'uniform vec3 teinte;varying vec2 vUv;varying vec3 vN;varying vec3 vV;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){float bord=pow(abs(dot(normalize(vN),normalize(vV))),2.2);float lon=pow(vUv.y,1.6)*.85+.15*smoothstep(0.,.25,vUv.y);vec3 c=teinte*bord*lon+(h(gl_FragCoord.xy)-.5)/255.;gl_FragColor=vec4(max(c,0.),1.);}'};

  /* ---------- Salle ---------- */
  function construireSalle(W,D,zS,k){
    vider(salle);
    const gr=new THREE.GridHelper(90,90,0x1B2A78,0x101A52);gr.position.y=-.02;salle.add(gr);
    {const n=900,p=new Float32Array(n*3),rg=pseudo(7);for(let i=0;i<n;i++){const th=rg()*Math.PI*2,ph=rg()*1.1,r=75;p.set([r*Math.sin(ph)*Math.cos(th),r*Math.cos(ph),r*Math.sin(ph)*Math.sin(th)-15],i*3)}
     const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));salle.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xDDE6FF,size:.16,fog:false})))}
    GRILLE=gr.material;const mur=new THREE.MeshStandardMaterial({color:0x060A24,roughness:.9});
    const zMur=zS-5.4*k,Rm=W*.5+9*k,arc=1.25,haut=8*k;
    const mg=new THREE.Mesh(new THREE.CylinderGeometry(Rm,Rm,haut,64,1,true,Math.PI-arc,arc*2),new THREE.MeshStandardMaterial({color:0x050820,roughness:.95,side:THREE.BackSide}));mg.position.set(0,haut/2,zMur+Rm);salle.add(mg);
    const cols=70,rangs=11,pts=new THREE.InstancedMesh(new THREE.SphereGeometry(.045*k,8,6),new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false}),cols*rangs),mt=new THREE.Matrix4();let n=0;
    for(let r=0;r<rangs;r++)for(let c=0;c<cols;c++){const a=Math.PI-arc+.04+(c+(r%2)*.5)/cols*(arc*2-.08);mt.makeTranslation(Math.sin(a)*(Rm-.15),1.4*k+r*.55*k,zMur+Rm+Math.cos(a)*(Rm-.15));pts.setMatrixAt(n,mt);pts.setColorAt(n,teinte(c/cols*Math.PI*2).multiplyScalar(1.25));n++}
    salle.add(pts);POINTS={m:pts,cols};
    const bg=new THREE.BoxGeometry(.12*k,3.2*k,.12*k);
    for(const s of[-1,1])for(let g=0;g<3;g++)for(let b=0;b<3;b++){const m=new THREE.Mesh(bg,luminaire(2.2,g*1.3+(s>0?Math.PI:0)));m.position.set(s*(W/2+3.2+g*2.6*k)+s*b*.32*k,2.6*k,zS+1.5*k-g*2.4*k+b*.18*k);m.rotation.y=s*-.5;salle.add(m)}
    for(const s of[-1,1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(26,haut),mur);m.position.set(s*(W/2+9*k),haut/2,zS);m.rotation.y=-s*Math.PI/2.6;salle.add(m)}
    // Faisceaux volumétriques : estompés vers les bords (face au regard) et en s'éloignant du projecteur, grain contre l'effet d'escalier.
    const faisceau=(ph,f)=>{const u={teinte:{value:teinte(ph).multiplyScalar(f)}};lumiere(u.teinte.value,ph,f);return new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:u,
      vertexShader:FAIS.v,fragmentShader:FAIS.f})};
    const cone=(x,z,tx,tz,ph,l)=>{const ht=new THREE.Vector3(x,9.5*k,z),bs=new THREE.Vector3(tx,0,tz),d=bs.clone().sub(ht),h=d.length();d.normalize();
      const m=new THREE.Mesh(new THREE.ConeGeometry(l,h,64,24,true),faisceau(ph,.34));m.position.copy(ht).addScaledVector(d,h/2);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,-1,0),d);salle.add(m);
      const t=new THREE.Mesh(new THREE.CylinderGeometry(.22*k,.3*k,.4*k,24),new THREE.MeshStandardMaterial({color:0x10142E,roughness:.4,metalness:.6}));t.position.copy(ht);t.quaternion.copy(m.quaternion);salle.add(t);
      const sm=new THREE.SpriteMaterial({map:halo,color:teinte(ph).multiplyScalar(1.6),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});lumiere(sm.color,ph,1.6);const sp=new THREE.Sprite(sm);sp.scale.setScalar(1.1*k);sp.position.copy(ht).addScaledVector(d,.25*k);salle.add(sp);
      const tm=new THREE.MeshBasicMaterial({map:halo,color:teinte(ph).multiplyScalar(.22),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});lumiere(tm.color,ph,.22);const ta=new THREE.Mesh(new THREE.CircleGeometry(l*1.15,48),tm);ta.rotation.x=-Math.PI/2;ta.position.set(tx,.012,tz);salle.add(ta)};
    for(const s of[-1,1]){cone(s*7.5*k,zS+1.5*k,-s*1.6*k,zS+.5*k,0,.75*k);cone(s*9*k,zS+2.5*k,-s*2.5*k,zS+3*k,Math.PI,.9*k);cone(s*(W/2+5),-D*.9,s*(W/2+1.2),-D*.55,Math.PI/2,.85*k)}
  }

  /* ---------- Estrade du duel ---------- */
  // Finale : l'estrade s'élargit avec le grand écran, pour que les candidats restent de part et d'autre (tailleEcran).
  let LARGES=[];
  function construireDuel(k){
    vider(duel);LARGES=[];
    const metal=new THREE.MeshStandardMaterial({color:0x14205A,roughness:.35,metalness:.5}),blanc=new THREE.MeshStandardMaterial({color:0xE8ECFF,roughness:.3,metalness:.2});
    const Rd=3.1*k,hD=.3*k;
    const di=new THREE.Mesh(new THREE.CylinderGeometry(Rd,Rd+.08*k,hD,64),new THREE.MeshStandardMaterial({color:0x0A1240,roughness:.45,metalness:.6}));di.position.y=hD/2;duel.add(di);LARGES.push([di,0]);
    const anneau=(r,y,e,ph,f)=>{const m=new THREE.Mesh(new THREE.TorusGeometry(r,e,8,96),luminaire(f,ph));m.rotation.x=Math.PI/2;m.position.y=y;duel.add(m);LARGES.push([m,0])};
    anneau(Rd+.02*k,hD,.03*k,0,1.35);anneau(Rd*.62,hD+.01,.022*k,Math.PI,1.15);anneau(Rd+1.1*k,.02,.026*k,Math.PI/2,1.1);
    for(let i=0;i<2;i++){const h=hD/2*(i+1),m=new THREE.Mesh(new THREE.BoxGeometry(2.2*k,h,.45*k),metal);m.position.set(0,h/2,Rd+.2*k-i*.45*k);duel.add(m)}
    const arcF=(r1,r2,a)=>{const s=new THREE.Shape();s.absarc(0,0,r2,Math.PI/2-a,Math.PI/2+a,false);s.absarc(0,0,r1,Math.PI/2+a,Math.PI/2-a,true);return s};
    const ext=(sh,d,mat,y)=>{const m=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false,curveSegments:24}),mat);m.rotation.x=Math.PI/2;m.position.set(0,y,-1.5*k);duel.add(m)};
    ext(arcF(.95*k,1.3*k,.62),1.05*k,metal,hD+1.05*k);ext(arcF(.9*k,1.38*k,.66),.06*k,blanc,hD+1.11*k);ext(arcF(1.3*k,1.34*k,.6),.12*k,luminaire(1.3,0),hD+.62*k);
    for(const s of[-1,1]){
      const g=new THREE.Group();g.position.set(s*2.45*k,hD,.95*k);g.rotation.y=-s*.5;duel.add(g);LARGES.push([g,g.position.x]);
      const c=new THREE.Mesh(new THREE.CylinderGeometry(.42*k,.3*k,1.0*k,6),metal);c.position.y=.5*k;g.add(c);
      const t=new THREE.Mesh(new THREE.CylinderGeometry(.55*k,.48*k,.07*k,6),blanc);t.position.y=1.03*k;g.add(t);
      const l=new THREE.Mesh(new THREE.TorusGeometry(.5*k,.02*k,6,6),luminaire(1.4,s>0?Math.PI:0));l.rotation.x=Math.PI/2;l.rotation.z=Math.PI/6;l.position.y=1.0*k;g.add(l);
      const f=new THREE.Mesh(new THREE.BoxGeometry(.06*k,.7*k,.02*k),luminaire(1.2,s>0?Math.PI:0));f.position.set(0,.52*k,.39*k);f.rotation.x=-.12;g.add(f);
    }
    // Silhouettes stylisées, sans visage : l'animateur derrière sa console, un candidat à chaque pupitre.
    const corps=new THREE.MeshStandardMaterial({color:0x2A3160,roughness:.55,emissive:0x0A0F30});CORPS=corps;
    const pers=(x,z,ry,h)=>{const p=new THREE.Group();p.position.set(x,hD,z);p.rotation.y=ry;
      const b=new THREE.Mesh(new THREE.CapsuleGeometry(.22*k,h*.55*k,6,12),corps);b.position.y=h*.5*k;p.add(b);
      const t=new THREE.Mesh(new THREE.SphereGeometry(.15*k,16,12),corps);t.position.y=h*.98*k;p.add(t);duel.add(p);return p};
    // L'animateur (story 14.6) sort à droite quand la caméra arrive en vue Duel : il ne cache plus le grand écran.
    ANIM=pers(0,-1.2*k,0,1.85);ANIM.userData={x0:0,t0:0,k};for(const p of[pers(-2.68*k,.4*k,.5,1.8),pers(2.68*k,.4*k,-.5,1.74)])LARGES.push([p,p.position.x]);
    const face=new THREE.SpotLight(0xFFF1DC,26*k*k,9*k,.5,.8,1.6);LAMPES=[[face,26*k*k]];face.position.set(0,3.2*k,6*k);face.target.position.set(0,.6*k,-.4*k);duel.add(face,face.target);
    const contre=new THREE.PointLight(0x5A8CFF,18*k*k,8*k,1.6);LAMPES.push([contre,18*k*k]);CONTRE=contre;contre.position.set(0,3*k,-3*k);duel.add(contre);
  }

  /* ---------- Finale : grand écran rouge (story 16.2) ----------
     Trois calques devant le fond bleu : fond (noir, puis rouge profond), ligne qui bat dans le noir, message. Ils sont
     réglés à chaque image par finaleAnim. */
  const FE={fond:null,texte:null,ligne:null,cv:null,vu:'|',but:'|',t0:0,k:0};
  function construireFinale(w,h){
    const plan=(L,H,z,o)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(L,H),new THREE.MeshBasicMaterial({transparent:true,opacity:0,toneMapped:false,depthWrite:false,...o}));m.position.z=z;m.visible=false;return m};
    const image=(W,H,f)=>{const c=document.createElement('canvas');c.width=W;c.height=H;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;f(c.getContext('2d'),W,H);return t};
    FE.fond=plan(w,h,.07,{map:image(512,232,(x,W,H)=>{x.fillStyle='#180206';x.fillRect(0,0,W,H);const g=x.createRadialGradient(W/2,H*.45,0,W/2,H*.45,W*.55);g.addColorStop(0,'#7A0E20');g.addColorStop(1,'rgba(24,2,6,0)');x.fillStyle=g;x.fillRect(0,0,W,H)})});
    FE.ligne=plan(w,h*.34,.08,{map:image(8,128,(x,W,H)=>{const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(255,45,74,0)');g.addColorStop(.47,'rgba(255,45,74,.75)');g.addColorStop(.48,'#FFD0D5');g.addColorStop(.52,'#FFD0D5');g.addColorStop(.53,'rgba(255,45,74,.75)');g.addColorStop(1,'rgba(255,45,74,0)');x.fillStyle=g;x.fillRect(0,0,W,H)}),blending:THREE.AdditiveBlending});
    const t=image(1772,800,()=>{});FE.cv=t.image;FE.texte=plan(w,h,.085,{map:t});FE.texte.renderOrder=4; // devant les faisceaux, pour rester lisible
  }
  // Message « titre|catégorie » ; a : opacité de la catégorie, qui arrive après le titre.
  function ecrireFinale(cle,a){
    const[big,mid]=cle.split('|'),W=FE.cv.width,H=FE.cv.height,x=FE.cv.getContext('2d');x.clearRect(0,0,W,H);x.textAlign='center';x.textBaseline='middle';x.shadowColor='#FF2D4A';
    const ecrit=(t,y,px,col,lignes)=>{let p=px,l=[t];const f=()=>x.font='800 '+p+'px Poppins, sans-serif',large=()=>Math.max(...l.map(q=>x.measureText(q).width))>W*.88;f();
      // Titre long : deux lignes à peu près égales, puis plus petit.
      if(lignes>1&&large()&&t.includes(' ')){const m=t.split(' ');let best=1e9;for(let k=1;k<m.length;k++){const q=[m.slice(0,k).join(' '),m.slice(k).join(' ')],v=Math.max(...q.map(z=>x.measureText(z).width));if(v<best){best=v;l=q}}p*=.8;f()}
      while(large()&&p>50){p-=4;f()}
      x.fillStyle=col;x.shadowBlur=p*.28;l.forEach((q,k)=>x.fillText(q,W/2,y+(k-(l.length-1)/2)*p*1.08))};
    if(!mid)ecrit(big,H*.52,300,'#FFFFFF',2);
    else{ecrit(big,H*.23,120,'#FFD5DA',1);x.globalAlpha=a;ecrit(mid,H*.61,230,'#FFFFFF',2);x.globalAlpha=1}
    FE.texte.material.map.needsUpdate=true;
  }

  /* ---------- Grand écran : cadre fin violet, logo ---------- */
  const rr=(W,H,r)=>{const p=new THREE.Path(),x=-W/2,y=-H/2;p.moveTo(x+r,y);p.lineTo(x+W-r,y);p.quadraticCurveTo(x+W,y,x+W,y+r);p.lineTo(x+W,y+H-r);p.quadraticCurveTo(x+W,y+H,x+W-r,y+H);p.lineTo(x+r,y+H);p.quadraticCurveTo(x,y+H,x,y+H-r);p.lineTo(x,y+r);p.quadraticCurveTo(x,y,x+r,y);return p};
  let logoMat=null,LOGO=null,CART=null;const ECW=6.2,ECH=2.8;
  {const w=ECW,h=ECH;
   const fo=new THREE.Shape(rr(w+.2,h+.2,.12).getPoints(48));fo.holes.push(new THREE.Path(rr(w+.01,h+.01,.05).getPoints(24)));
   const ca=new THREE.Mesh(new THREE.ExtrudeGeometry(fo,{depth:.04,bevelEnabled:true,bevelThickness:.02,bevelSize:.018,bevelSegments:4,curveSegments:16}),new THREE.MeshPhysicalMaterial({color:0x7B52E6,metalness:.65,roughness:.32,clearcoat:.3,clearcoatRoughness:.3,emissive:0x220E55}));ca.position.z=.03;CADRE=ca.material;
   const dos=new THREE.Mesh(new THREE.BoxGeometry(w+.16,h+.16,.08),new THREE.MeshStandardMaterial({color:0x0A0E2E,roughness:.6,metalness:.3}));dos.position.z=-.01;
   const c2=document.createElement('canvas');c2.width=1024;c2.height=512;const x=c2.getContext('2d'),g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,'#2353E0');g.addColorStop(1,'#0B1F8A');x.fillStyle=g;x.fillRect(0,0,1024,512);
   const rg=x.createRadialGradient(512,230,40,512,256,560);rg.addColorStop(0,'rgba(120,170,255,.35)');rg.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=rg;x.fillRect(0,0,1024,512);
   const ft=new THREE.CanvasTexture(c2);ft.colorSpace=THREE.SRGBColorSpace;
   const fond=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:ft}));fond.position.z=.06;
   logoMat=new THREE.MeshBasicMaterial({transparent:true,toneMapped:false,opacity:0,depthWrite:false}); // depthWrite : effacé, il masquait le message de la finale
   const logo=new THREE.Mesh(new THREE.PlaneGeometry(h*1.5,h*.75),logoMat);logo.position.z=.1;LOGO=logo;
   // Carton du sacre (story 14.5), dessiné au moment du sacre ; le logo reste devant et remonte en haut du carton.
   const cc=document.createElement('canvas');cc.width=2214;cc.height=1000;const ct=new THREE.CanvasTexture(cc);ct.colorSpace=THREE.SRGBColorSpace;ct.anisotropy=8;
   CART=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:ct,transparent:true,opacity:0,toneMapped:false,depthWrite:false}));CART.position.z=.09;
   construireFinale(w,h);CART.visible=false;CART.userData.c=cc;
   const li=new THREE.Shape(rr(w+.3,h+.3,.16).getPoints(48));li.holes.push(new THREE.Path(rr(w+.24,h+.24,.14).getPoints(48)));
   const lis=new THREE.Mesh(new THREE.ShapeGeometry(li,16),new THREE.MeshBasicMaterial({color:new THREE.Color(GC0.neon).multiplyScalar(1.15),toneMapped:false}));lis.position.z=-.03;LISERE=lis.material;
   ecran.add(dos,ca,fond,FE.fond,FE.texte,FE.ligne,CART,logo,lis);}
  // Logo de la langue de l'écran (même fichier que l'accueil : <img data-logo>, js/accueil.js).
  function chargerLogo(){
    const img=document.querySelector('img[data-logo]');if(!img)return;
    new THREE.TextureLoader().load(img.currentSrc||img.src,t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(logoMat.map)logoMat.map.dispose();logoMat.map=t;logoMat.opacity=1;logoMat.needsUpdate=true;rendre()});
  }

  /* ---------- Matériau des dalles (story 14.4) ----------
     Celui de la 14.2, plus trois effets calculés au pixel (onBeforeCompile), réglés par des valeurs partagées (VG) :
     - la vague de capture : sous un front organique (même formule que la vague SVG de la v1, gblob) la dalle prend la
       couleur du gagnant, avec une crête blanche lumineuse ; seules les dalles prises la reçoivent (cap) ;
     - le reflet doré : une bande de lumière qui balaie les dalles de la case d'or (gold = 1) ;
     - la pulsation de la mise en jeu de la case d'or (gold = 2). */
  const VG={uO:{value:new THREE.Vector2()},uR:{value:0},uT:{value:0},uPh:{value:new THREE.Vector4()},uNew:{value:new THREE.Color()},uCr:{value:1},uS:{value:-99},uSA:{value:0},uPu:{value:0}};
  const TETE='uniform vec2 uO;uniform float uR,uT,uCr,uS,uSA,uPu,uCap,uGold;uniform vec4 uPh;uniform vec3 uNew;varying vec3 vWp;float vIn=0.,vCrt=0.;\n';
  function matCase(){
    const m=new THREE.MeshStandardMaterial({color:0x0B1548,roughness:.88,metalness:0,emissive:0x0B1548,emissiveIntensity:.06,envMapIntensity:.05});
    m.userData.cap={value:0};m.userData.gold={value:0};
    m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,VG,{uCap:m.userData.cap,uGold:m.userData.gold});
      sh.vertexShader='varying vec3 vWp;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.0)).xyz;');
      sh.fragmentShader=TETE+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        if(uCap>.5&&uR>0.){vec2 d=vWp.xz-uO;float a=atan(d.y,d.x);
          float m=1.+.16*sin(3.*a+uPh.x+uT*2.2)+.09*sin(5.*a+uPh.y-uT*3.1)+.05*sin(9.*a+uPh.z+uT*4.7)+.03*sin(14.*a+uPh.w-uT*6.);
          float e=uR*m-length(d);vIn=smoothstep(-.012,.012,e);vCrt=exp(-pow(e/.09,2.))*.9+smoothstep(.5,0.,e)*step(0.,e)*.18;diffuseColor.rgb=mix(diffuseColor.rgb,uNew,vIn);}`)
        .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
        totalEmissiveRadiance=mix(totalEmissiveRadiance,uNew*.06,vIn)+vec3(.9,.94,1.)*vCrt*uCr*1.6;
        if(uGold>.5){float b=exp(-pow((dot(vWp.xz,vec2(.8,-.6))-uS)/.42,2.));totalEmissiveRadiance+=vec3(1.,.82,.45)*b*uSA+vec3(1.,.78,.3)*uPu*step(1.5,uGold);}`)};
    return m;
  }

  /* ---------- Plateau : dalles, lignes, liseré, étiquettes posées au sol ---------- */
  let P=null; // {nx, ny, dalles[], lignes[], contours[], etiq: Map, sortants: Set}
  /* Lignes, contours et focus (retouches de la 14.3, captures de Ced) : dessinés dans une image posée sur le sol, lissée
     comme une texture (mipmaps, filtrage anisotrope), au lieu de fines barres 3D qui crénelaient vues de loin. Traits de
     même épaisseur partout ; le contour du joueur en cours est à peine plus épais, avec une lueur douce. Le plateau reste plat. */
  const PXC=320; // pixels par case
  function construirePlateau(nx,ny,plan){
    vider(plat);
    // Rectangle [x, y, l, p] de chaque case, en unités de plateau : carrés d'une grille, ou cases d'un plan (moulinet, story 12.3).
    const RC=plan?plan.rects:Array.from({length:nx*ny},(_,i)=>[i%nx,Math.floor(i/nx),1,1]);
    const W=nx*S,D=ny*S,hT=.12,top=hT/2,pos=i=>{const[x,y,l,p]=RC[i];return new THREE.Vector3((x+l/2-nx/2)*S,0,(y+p/2-ny/2)*S)};
    const metalS=new THREE.MeshStandardMaterial({color:0x0B1030,roughness:.35,metalness:.8});
    const lit=new THREE.Mesh(new THREE.BoxGeometry(W+.5,.1,D+.5),metalS);lit.position.y=-.07;plat.add(lit);
    const b=.14,hb=.1;
    for(const[x,z,lx,lz]of[[0,-D/2-b/2,W+2*b,b],[0,D/2+b/2,W+2*b,b],[-W/2-b/2,0,b,D],[W/2+b/2,0,b,D]]){const r=new THREE.Mesh(new THREE.BoxGeometry(lx,hb,lz),metalS);r.position.set(x,top-hb/2+.02,z);plat.add(r)}
    const geoD=new THREE.BoxGeometry(S,hT,S),dalles=[];
    for(let i=0;i<RC.length;i++){const m=new THREE.Mesh(plan?new THREE.BoxGeometry(RC[i][2]*S,hT,RC[i][3]*S):geoD,matCase());
      m.position.copy(pos(i));m.userData={i,de:new THREE.Color(0x0B1548),vers:new THREE.Color(0x0B1548),t0:0,d:0,fond:1,fl:0,pk:0,py:0};plat.add(m);dalles.push(m)}
    // Calque des traits : une image de la taille du plateau (plus une marge pour le bord), redessinée seulement quand les traits changent.
    // Un trait par bord de la grille, dans l'ordre de GV.E (js/plateau.js : bords horizontaux, puis verticaux).
    const pad=.08,cv=document.createElement('canvas');cv.width=Math.round((W+2*pad)/S*PXC);cv.height=Math.round((D+2*pad)/S*PXC);
    const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=R.capabilities.getMaxAnisotropy();tx.generateMipmaps=true;tx.minFilter=THREE.LinearMipmapLinearFilter;
    const calque=new THREE.Mesh(new THREE.PlaneGeometry(W+2*pad,D+2*pad),new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1}));
    calque.rotation.x=-Math.PI/2;calque.position.y=top+.002;calque.renderOrder=2;plat.add(calque);
    const traits=[],trait=(h,x,y,x2,y2)=>traits.push({h,x,y,x2,y2,visible:false,contour:false,pale:false});
    if(plan)plan.bords.forEach(b=>trait(b[3]===b[5]?1:0,b[2],b[3],b[4],b[5]));else{
    for(let y=0;y<=ny;y++)for(let x=0;x<nx;x++)trait(1,x,y,x+1,y);
    for(let y=0;y<ny;y++)for(let x=0;x<=nx;x++)trait(0,x,y,x,y+1)}
    // Liseré violet : fin tube néon sur le rebord.
    const neon=new THREE.MeshBasicMaterial({color:new THREE.Color(0xA77BE0).multiplyScalar(.95),toneMapped:false}),rt=.016,yN=top+.02+rt*.6,o=b/2;
    // Deux demi-tubes partant de l'avant au centre et se rejoignant au fond : l'allumage révèle leur longueur (story 14.3).
    const X=W/2+o,Z=D/2+o,demi=sx=>{const c=new THREE.CurvePath(),q=[[0,Z],[sx*X,Z],[sx*X,-Z],[0,-Z]].map(([x,z])=>new THREE.Vector3(x,yN,z));
      for(let k=0;k<3;k++)c.add(new THREE.LineCurve3(q[k],q[k+1]));const m=new THREE.Mesh(new THREE.TubeGeometry(c,600,rt,8,false),neon);plat.add(m);return m};
    const neons=[demi(-1),demi(1)];
    P={nx,ny,plan,rects:RC,W,D,top,pos,dalles,traits,calque:{cv,tx,pad},focusI:null,sigT:'',neons,etiq:new Map(),sortants:new Set(),vue:'gradins',use:new Set(),fOld:1,gain:null,plus:null,vk:null};
  }
  // Étiquette posée à plat sur la case, comme imprimée dans le sol.
  function etiquette(nom,lignes){
    const c=document.createElement('canvas'),k=2;c.width=512*k;c.height=256*k;const x=c.getContext('2d');x.scale(k,k);x.textAlign='center';x.textBaseline='middle';
    let lt=0;const ecrit=(t,y,px,poids,col)=>{x.font=poids+' '+px+'px Poppins, sans-serif';let p=px;while(x.measureText(t).width>470&&p>20){p-=2;x.font=poids+' '+p+'px Poppins, sans-serif'}lt=Math.max(lt,x.measureText(t).width/512);
      x.shadowColor='rgba(3,6,30,.85)';x.shadowBlur=16;x.shadowOffsetY=4;x.lineJoin='round';x.lineWidth=p*.14;x.strokeStyle='rgba(6,12,52,.55)';x.strokeText(t,256,y);x.shadowColor='transparent';x.fillStyle=col;x.fillText(t,256,y)};
    // Finale (story 16.2) : pastilles du score sous le nom, un point plein par manche gagnée.
    if(/^[●○]+$/.test(lignes[0]||'')){ecrit(nom,92,104,800,'#FFFFFF');
      [...lignes[0]].forEach((c,i)=>{const px=256+(i-(lignes[0].length-1)/2)*66;x.beginPath();x.arc(px,190,21,0,Math.PI*2);x.lineWidth=7;x.strokeStyle='#FFFFFF';x.shadowColor='rgba(3,2,6,.8)';x.shadowBlur=12;x.stroke();if(c==='●'){x.fillStyle='#FFFFFF';x.shadowColor='#FFFFFF';x.shadowBlur=16;x.fill()}x.shadowColor='transparent'})}else{
    // Nom un peu plus petit qu'en 14.3 (80 px au lieu de 96, demande de Ced), catégorie inchangée.
    const l=lignes.slice(0,2),h=80+l.length*58,y0=128-h/2;ecrit(nom,y0+40,80,700,'#FFFFFF');l.forEach((t,i)=>ecrit(t,y0+108+i*60,54,600,'#E4EBFF'))}
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=R.capabilities.getMaxAnisotropy();t.userData.jetable=true;
    const m=new THREE.Mesh(new THREE.PlaneGeometry(S*.98,S*.49),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2}));
    m.material.userData.lt=lt;m.rotation.x=-Math.PI/2;m.renderOrder=3;return m;
  }

  function dessinerTraits(){
    const{cv,tx,pad}=P.calque,x=cv.getContext('2d'),k=PXC/S,o=pad*k,L=.03*k;
    x.clearRect(0,0,cv.width,cv.height);x.lineCap='round';
    const seg=(t,w,a)=>{x.globalAlpha=a;x.lineWidth=w;x.beginPath();x.moveTo(o+t.x*PXC,o+t.y*PXC);x.lineTo(o+t.x2*PXC,o+t.y2*PXC);x.stroke()};
    x.strokeStyle='#E9EDF8';
    // Cases encore éteintes (allumage) : leurs bords restent dessinés, pâles, pour garder la forme du plateau.
    for(const t of P.traits)if(t.pale&&!t.visible)seg(t,L*.8,.22);
    for(const t of P.traits)if(t.visible&&!t.contour)seg(t,L,.95);
    // Contour du joueur en cours : à peine plus épais, avec une lueur douce.
    x.save();x.shadowColor='rgba(255,255,255,.7)';x.shadowBlur=L*1.6;x.strokeStyle='#FFFFFF';
    for(const t of P.traits)if(t.contour)seg(t,L*1.3,1);x.restore();
    // Focus clavier : cadre arrondi à l'intérieur de la case.
    if(P.focusI!=null){const r=P.rects[P.focusI],cx=o+r[0]*PXC,cy=o+r[1]*PXC,m=L*1.6;x.globalAlpha=1;x.strokeStyle='#FFFFFF';x.lineWidth=L*.9;
      x.beginPath();x.roundRect(cx+m,cy+m,r[2]*PXC-2*m,r[3]*PXC-2*m,L*1.5);x.stroke()}
    x.globalAlpha=1;tx.needsUpdate=true;
  }

  /* ---------- Recopie du plateau SVG ---------- */
  const couleur=new THREE.Color();
  function lireTransition(z){
    // Transition de la vague case par case (js/plateau-lite.js) : « fill 700ms ease 260ms » ; « none » : changement immédiat.
    const t=z.style.transition||'';if(t==='none')return[0,0];
    const m=/fill\s+(\d+)ms\s+\S+\s+(\d+)ms/.exec(t);return m?[+m[1],+m[2]]:[450,0];
  }
  function recopier(){
    if(typeof GV==='undefined'||!GV||typeof G==='undefined'||!G)return;
    const nx=G.size,ny=G.rows||G.size;
    if(!P||P.nx!==nx||P.ny!==ny||P.plan!==(G.plan||null))disposer(nx,ny,G.plan||null);
    const now=performance.now();
    const sombre=(GC.dark||'#0B1548').toLowerCase(),V=G.vague||G.anim,retenue=gainRetenu(V);
    GV.zones.forEach((z,i)=>{const d=P.dalles[i];if(!d)return;d.userData.pk=z.classList.contains('pick')?1:0;
      const f=retenue&&retenue.has(i)?GC.me:z.getAttribute('fill');
      d.material.userData.gold.value=/^#(e0ac22|f2c44e)$/i.test(f||'')?1:0;
      if(!f||f===d.userData.f)return;
      const[dur,del]=lireTransition(z),avant=d.userData.f;d.userData.f=f;
      // Allumage : une case qui sort du noir monte avec un éclair blanc (story 14.3).
      if(G.lit===false&&avant&&avant.toLowerCase()===sombre&&f.toLowerCase()!==sombre||avant===FNOIR&&f!==FNOIR)d.userData.fl=now; // aussi : territoire rallumé en finale (story 16.2)
      d.userData.de.copy(d.material.color).multiplyScalar(1/d.userData.fond);d.userData.vers.set(f);d.userData.t0=now+del;d.userData.d=dur;
      if(!dur)appliquer(d,1)});
    // Étapes de l'allumage lues dans G (js/plateau.js) : liseré tracé, puis cascade des lumières une fois tous les rangs allumés.
    if(G.lit===false&&!G.litTrace){P.ts=0;P.cs=0}
    if(G.lit===false&&G.litTrace&&!P.ts)P.ts=now;
    if(G.lit===false&&(G.litRows||0)>=grangs()&&!P.cs)P.cs=now;
    const noire=i=>i>=0&&P.dalles[i]&&(P.dalles[i].userData.f||'').toLowerCase()===sombre;
    GV.E.forEach((e,k)=>{const t=P.traits[k];if(!t)return;const cl=e.el.getAttribute('class')||'';t.visible=/\b(fr|bd)\b/.test(cl);t.contour=e.ol.classList.contains('on');t.pale=G.lit===false&&(noire(e.a)||noire(e.b))});
    // Étiquettes : une par texte de GV.gl (case d'origine de chaque joueur en lice), masquée tant que sa case est éteinte.
    const txt=[...GV.gl.querySelectorAll('text')].map(t=>({i:+t.getAttribute('data-i'),cache:t.style.opacity==='0',nom:(t.querySelector('.gn')||{}).textContent||'',lignes:[...t.querySelectorAll('.gc')].map(s=>s.textContent)}));
    /* Étiquettes gardées d'un rendu à l'autre (correctif du 18/12) : avant, tout changement de la liste (joueur éliminé,
       catégorie héritée) les recréait toutes d'un coup à leur nouvelle place, sans fondu. Maintenant : un joueur qui sort
       s'efface (0,3 s), un nouveau apparaît en fondu, et celui dont le texte ou le territoire change passe par le fondu
       sur place ci-dessous. */
    const vus=new Set(txt.map(t=>t.i)),premier=!P.etiq.size;
    P.etiq.forEach((m,i)=>{if(!vus.has(i)){P.etiq.delete(i);if(m.visible&&G.lit===true){m.userData.sort=now;P.sortants.add(m)}else jeter(m)}});
    txt.forEach(t=>{if(P.etiq.has(t.i))return;const m=etiquette(t.nom,t.lignes),c=centreNom(t.i);m.position.copy(c);
      m.userData={i:t.i,cle:t.nom+'|'+t.lignes.join('/'),t:t.cache?0:premier?now-2000:now,cible:c};plat.add(m);P.etiq.set(t.i,m)});
    // Police chargée après le premier dessin : textes redessinés sur place, sans fondu.
    if(P.refaire){P.refaire=false;txt.forEach(t=>{const m=P.etiq.get(t.i);if(m)remplacer(m,{nom:t.nom,lignes:t.lignes}).userData.cle=t.nom+'|'+t.lignes.join('/')})}
    // Nom centré sur le territoire de son joueur (story 14.4, méthode « loin des bords ») ; quand le territoire ou le texte
    // change, fondu sur place (choix de Ced) : il s'efface (0,3 s) puis réapparaît au nouvel endroit (0,4 s).
    txt.forEach(t=>{let m=P.etiq.get(t.i);if(t.cache)m.userData.t=0;else if(!m.userData.t)m.userData.t=now;
      const c=centreNom(t.i),cle=t.nom+'|'+t.lignes.join('/'),bouge=c.distanceToSquared(m.userData.cible)>=1e-6,texte=cle!==m.userData.cle;
      if(!bouge&&!texte)return;m.userData.cible=c;m.userData.cle=cle;const nouv=texte?{nom:t.nom,lignes:t.lignes}:null;
      if(G.lit!==true||!m.visible){if(nouv)m=remplacer(m,nouv);m.position.copy(c);m.userData.fx=null}else{m.userData.fx={t0:now,vers:c,nouv};m.userData.fxT=now}}); // fxT : dernier fondu (tests)
    txt.forEach(t=>{const m=P.etiq.get(t.i);if(m)tailleNom(t.i,m)});
    // Mise en jeu de la case d'or (+5 s) : pulsation du territoire et « +5 s » qui monte, pour chaque joueur ajouté à G.use.
    const use=new Set([...(G.use||[])].filter(q=>G.players[q]&&G.players[q].gold));
    for(const q of use)if(!P.use.has(q)&&G.lit===true)P.plus={t0:now,q};P.use=use;
    const a=document.activeElement,fi=a&&a.closest&&a.closest('#gboard')&&a.getAttribute('data-i');
    // Cadre de focus seulement pour le clavier (:focus-visible), pas après un clic.
    P.focusI=fi!=null&&fi!==''&&P.dalles[+fi]&&a.matches(':focus-visible')?+fi:null;
    const sigT=P.traits.map(t=>(t.visible?1:0)+(t.contour?2:0)+(t.pale?4:0)).join('')+'|'+P.focusI;
    if(sigT!==P.sigT){P.sigT=sigT;dessinerTraits()}
    demander();
  }
  function jeter(m){if(!m)return;m.material.map.dispose();m.geometry.dispose();plat.remove(m)}
  // Nouveau texte pour une étiquette (catégorie héritée) : même place dans P.etiq, mêmes réglages d'animation.
  function remplacer(m,nouv){const n=etiquette(nouv.nom,nouv.lignes);n.position.copy(m.position);n.scale.copy(m.scale);n.userData=m.userData;n.visible=m.visible;n.material.opacity=m.material.opacity;
    plat.add(n);P.etiq.set(m.userData.i,n);jeter(m);return n}
  // Territoire de chaque joueur ; pendant le retour et la vague, les cases prises comptent encore pour le perdant.
  function proprio(i){const V=G.vague||G.anim;return V&&V.cells.includes(i)?V.old:G.cells[i].owner}
  /* Centre du nom : point du territoire le plus éloigné de ses frontières (bord du plateau compris), penché vers le centre
     de gravité (maquette https://claude.ai/artifact/EyEeHPrp7HdLkqZFNZTEFK, méthode C retenue par Ced). Échantillonné
     tous les 1/8 de case ; mis en cache par forme de territoire. */
  const CENTRES=new Map();
  function centreNom(o){
    if(P.plan){const p=placePlan(o);return new THREE.Vector3((p[0]-P.nx/2)*S,P.top+.004,(p[1]-P.ny/2)*S)}
    const nx=P.nx,ny=P.ny,cs=[];for(let i=0;i<nx*ny;i++)if(G.cells[i]&&proprio(i)===o)cs.push(i);
    if(!cs.length)cs.push(o);
    const cle=nx+'x'+ny+':'+cs.join(',');let p=CENTRES.get(cle);
    if(!p){const s=new Set(cs),dans=(x,y)=>x>=0&&y>=0&&x<nx&&y<ny&&s.has(y*nx+x);let gx=0,gy=0;cs.forEach(i=>{gx+=i%nx+.5;gy+=Math.floor(i/nx)+.5});gx/=cs.length;gy/=cs.length;
      const hors=[];for(let y=-1;y<=ny;y++)for(let x=-1;x<=nx;x++)if(!dans(x,y))hors.push([x,y]);
      let sc=-1e9;for(let y=0;y<=ny*8;y++)for(let x=0;x<=nx*8;x++){const px=x/8,py=y/8;if(!dans(Math.min(nx-1,Math.floor(px)),Math.min(ny-1,Math.floor(py))))continue;
        let d=1e9;for(const[hx,hy]of hors){const dx=Math.max(hx-px,0,px-hx-1),dy=Math.max(hy-py,0,py-hy-1);d=Math.min(d,Math.hypot(dx,dy))}
        const v=d-.25*Math.hypot(px-gx,py-gy);if(v>sc+1e-9){sc=v;p=[px,py,d]}}
      CENTRES.set(cle,p)}
    return new THREE.Vector3((p[0]-nx/2)*S,P.top+.004,(p[1]-ny/2)*S);
  }
  /* Plan (moulinet, story 12.3, maquette https://claude.ai/artifact/TMLP4qdfFsRatQwiYpV8Ki) : place du nom dans le territoire
     de o, [x, y, largeur libre, profondeur libre]. Point le plus loin des autres cases (un nom est deux fois plus large que
     haut), un peu tiré vers l'avant quand le territoire a plusieurs cases ; puis recentré dans la place libre. */
  function placePlan(o){
    const cs=P.rects.map((_,i)=>i).filter(i=>G.cells[i]&&proprio(i)===o);if(!cs.length)cs.push(o);
    const cle=P.plan.cle+':'+cs.join(',');let p=CENTRES.get(cle);if(p)return p;
    const N=40,pas=P.nx/N,dans=(x,y)=>cs.some(i=>{const[a,b,l,h]=P.rects[i];return x>=a&&x<=a+l&&y>=b&&y<=b+h}),ins=[],hors=[];
    for(let i=-1;i<=N;i++)for(let j=-1;j<=N;j++){const q=[(i+.5)*pas,(j+.5)*pas];(dans(...q)?ins:hors).push(q)}
    const gx=ins.reduce((s,q)=>s+q[0],0)/ins.length,gy=ins.reduce((s,q)=>s+q[1],0)/ins.length;let b=ins[0],sc=-1e9,db=0;
    for(const q of ins){let d=1e9;for(const h of hors)d=Math.min(d,Math.max(Math.abs(q[0]-h[0])/2,Math.abs(q[1]-h[1])));
      const v=d+(cs.length>1?.05*q[1]:0)-.02*Math.hypot(q[0]-gx,q[1]-gy);if(v>sc){sc=v;b=q;db=d}}
    let[x0,y0]=b,[x1,y1]=b;const e=.01;while(dans(x0-e,b[1]))x0-=e;while(dans(x1+e,b[1]))x1+=e;while(dans(b[0],y0-e))y0-=e;while(dans(b[0],y1+e))y1+=e;
    p=[(x0+x1)/2,(y0+y1)/2,x1-x0,y1-y0];
    // Angle rentrant (story 12.4) : si recentrer fait sortir le cadre trouvé (2d × d de part et d'autre), on reste au point trouvé.
    if(!tientPlan(cs,p[0],p[1],db*1.8,db*.9))p=[b[0],b[1],2*Math.min(b[0]-x0,x1-b[0]),2*Math.min(b[1]-y0,y1-b[1])];
    p.cs=cs;CENTRES.set(cle,p);return p;
  }
  // Le rectangle centré en (x, y), de demi-côtés w et h, est-il tout entier dans les cases cs ?
  function tientPlan(cs,x,y,w,h){
    for(let i=-4;i<=4;i++)for(let j=-2;j<=2;j++){const u=x+w*i/4,v=y+h*j/2;if(!cs.some(k=>{const[a,b,l,p]=P.rects[k];return u>=a-.005&&u<=a+l+.005&&v>=b-.005&&v<=b+p+.005}))return false}
    return true;
  }
  // Taille du nom sur un plan : le texte (lt : part de l'étiquette qu'il occupe) tient dans la place libre.
  function taillePlan(o,m){
    if(m.userData.fx&&!gfinRouge())return; // en plein fondu : la taille change avec la place
    const p=placePlan(o),f=gfinRouge(),lt=m.material.userData.lt||.92,v=f?1.45:1;let e=Math.min(p[2]*.9/(.98*lt),p[3]*.88/(.42*v),f?1.9:1.15);
    while(e>.3&&!tientPlan(p.cs,p[0],p[1],.49*lt*e,.21*e*v))e*=.96;
    m.scale.set(e,e*v,1);
  }
  // Finale : noms agrandis à la mesure du territoire, et étirés vers le fond (la caméra est basse).
  function tailleNom(o,m){
    if(P.plan)return taillePlan(o,m);
    const f=gfinRouge();if(!f){m.scale.set(1,1,1);return}
    let cs=[];for(let i=0;i<P.nx*P.ny;i++)if(G.cells[i]&&proprio(i)===o)cs.push(i);
    const p=CENTRES.get(P.nx+'x'+P.ny+':'+cs.join(',')),e=Math.max(1,Math.min(2.4,(p?p[2]:.5)/.46));m.scale.set(e,e*1.45,1);
  }
  // Gain de la case d'or : les anciennes cases du gagnant restent violettes jusqu'au reflet qui les passe à l'or.
  function gainRetenu(V){
    if(P.gain)return P.gain.ret;
    if(!V||!V.or)return null;const r=new Set();G.cells.forEach((c,i)=>{if(c.owner===V.to&&!V.cells.includes(i))r.add(i)});return r;
  }
  // Fin de la vague (appelée par gcapture3d) : les dalles prises gardent la couleur du gagnant ; gain de la case d'or.
  function finVague(){
    const V=G&&G.vague;if(!P||!V)return;const now=performance.now();
    V.cells.forEach(i=>{const d=P.dalles[i];if(!d)return;d.userData.vers.set(V.col);d.userData.de.copy(d.userData.vers);d.userData.d=0;d.userData.f=V.col;appliquer(d,1)});
    P.dalles.forEach(d=>d.material.userData.cap.value=0);VG.uR.value=0;P.vk=null;
    if(V.or){const ret=gainRetenu(V),terr=[];G.cells.forEach((c,i)=>{if(c.owner===V.to)terr.push(i)});
      P.gain={t0:now,ret,terr,de:[...ret].map(i=>P.dalles[i].material.emissive.clone())}}
    demander();
  }
  function appliquer(d,u){couleur.copy(d.userData.de).lerp(d.userData.vers,u);d.material.color.copy(couleur).multiplyScalar(d.userData.fond);d.material.emissive.copy(couleur)}
  /* ---------- Animations (story 14.3) ----------
     Une seule boucle : couleurs des cases, éclairs et montée de l'allumage, noms qui apparaissent, liseré tracé, cascade
     et alternance des lumières, salle baissée pendant le tirage, case tirée qui monte, glissement de caméra entre les vues.
     Elle tourne à chaque image tant que quelque chose bouge, puis à 15 images par seconde pour l'alternance lente des lumières. */
  const ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u),blanc=new THREE.Color(0xFFFFFF);
  const TRACE=1650,CASCADE=2500; // liseré fini juste avant le premier rang (LIT3D.trace = 1,8 s, js/plateau.js)
  let tamis=1,niv=1,anc=0,orForce=0,logoD=1,rubis=0;
  const allume=ph=>Math.max(0,Math.min(1,(niv*(Math.PI*2+1.2)-(ph%(Math.PI*2)+Math.PI*2)%(Math.PI*2))/1.2));
  /* Verdicts du duel (story 17.10) : dans la salle au noir, le cadre de l'écran et le mur de points claquent en blanc
     (bonne réponse) ou passent au rouge (« Passé » ; jaune en finale, déjà rouge). Réglage : verdictLum, js/duel.js. */
  const VL={f:0,pts:0,em:0,c:new THREE.Color()},V_BON=new THREE.Color(0xFFFFFF),V_CADRE=new THREE.Color(0x7E8394),V_PASSE=new THREE.Color(0xFF0A12),V_JAUNE=new THREE.Color(0xFFA800);
  function verdictAnim(now){
    const v=P&&P.vue==='duel'&&enDuel()?verdictLum(now):null,av=VL.f;VL.f=v?v.f:0;VL.pts=0;
    if(VL.f){const fin=gfinRouge();VL.c.copy(v.k==='good'?V_BON:fin?(v.eclair?V_BON:V_JAUNE):v.eclair?V_JAUNE:V_PASSE);
      // Blanc bien plus lumineux que le rouge à valeur égale : dosé plus bas, pour que le halo ne voile pas la photo.
      VL.em=v.k==='good'?.5:.4+.25*v.bat;VL.pts=VL.f*(v.k==='good'?1.12:v.eclair?1.4:fin?1.25+.6*v.bat:1.6+1*v.bat)}
    return VL.f>0||av>0;
  }
  function couleurs(now){
    const w=now/1400,sb=(1-SB.pen*.8)*(1+SB.ecl*.6);
    // orForce (story 14.4) : la salle vire à l'or au gain de la case d'or, et brièvement à sa mise en jeu.
    // Zoom de la vue Duel (story 14.10) : projecteurs, faisceaux et mur de points s'éteignent avec le zoom (salle au noir).
    const nz=1-ZD.v;
    // Finale (story 16.1) : projecteurs, mur de points et liseré virent au rouge rubis, de la bascule au sacre.
    /* Story 16.2 : le rouge remplace le bleu d'un coup, pendant le noir ; les projecteurs gardent alors une couleur fixe,
       rubis ou blanc chaud. Le retour (sacre) reste un fondu. */
    {const r=gfinRouge()?1:0;if(r&&FB.sal<.02)rubis=1;else rubis+=(r-rubis)*.08;if(rubis<.002)rubis=0}
    const rub=ph=>(.5-.5*Math.cos(ph)>.6?RUB.copy(CHAUD).multiplyScalar(.3):RUB.copy(RUBIS)),am=(1-SB.pen*.7)*FB.lum;
    for(const l of LUM){teinte(l.ph+w,l.c).lerp(rub(l.ph),rubis).lerp(OR,orForce).multiplyScalar(l.f*allume(l.ph)*tamis*(1+orForce*.35)*sb*nz*FB.sal)}
    if(POINTS){const{m,cols}=POINTS,c=new THREE.Color();for(let i=0;i<m.count;i++){const x=(i%cols)/(cols-1),on=Math.max(0,Math.min(1,(niv*1.25-Math.abs(x-.5)*2)/.25));
      // Sacre : le mur de points ondule doucement, rang par rang, une fois la salle dorée.
      const ond=SB.ond?1-SB.ond*.35+SB.ond*.35*(.5+.5*Math.sin(Math.floor(i/cols)*.9-now/260)):1;
      teinte(x*Math.PI*2+w,c).lerp(RUBIS,rubis).lerp(OR,orForce).multiplyScalar(1.25*on*(.4+.6*tamis)*sb*ond*nz*FB.sal*(1-VL.f));if(VL.pts)c.add(VLC.copy(VL.c).multiplyScalar(VL.pts));m.setColorAt(i,c)}m.instanceColor.needsUpdate=true}
    LAMPES.forEach(([l,i])=>l.intensity=i*(.15+.85*niv)*am);HEMI.intensity=.5*am;DIRL.intensity=am;
    ambiance();
    if(LISERE)LISERE.color.set(GC0.neon).lerp(RUBIS,rubis).multiplyScalar(1.15*Math.min(1,.25+niv)*(1+SB.ecl*.8+FB.ecl*.8)*FB.cadre);
  }
  // Teintes fixes du décor (fond, grille du sol, cadre de l'écran, liseré du plateau, lumières d'appoint) : du bleu au rubis.
  const VLC=new THREE.Color(),RUB=new THREE.Color(),CHAUD=new THREE.Color(0xFFD9CC),mel=(c,a,b,v)=>c.setHex(a).lerp(RUB.setHex(b),v);let ambVu='',ambP=null;
  function ambiance(){
    const cle=rubis.toFixed(3)+FB.lum.toFixed(3)+FB.cadre.toFixed(3)+(P===ambP)+(VL.f?VL.f.toFixed(3)+VL.c.getHex()+VL.pts.toFixed(2):'');if(cle===ambVu)return;ambVu=cle;ambP=P;const r=rubis,l=FB.lum;
    mel(scene.background,0x03040E,0x0B0204,r).multiplyScalar(.15+.85*l);scene.fog.color.copy(scene.background);mel(HEMI.color,0x8FA8FF,0xFFA0A8,r);mel(HEMI.groundColor,0x0A0F30,0x2A0408,r);scene.environmentIntensity=.28*l*(1-.6*r);
    if(CONTRE)mel(CONTRE.color,0x5A8CFF,0xFF4A5E,r);if(GRILLE)mel(GRILLE.color,0xFFFFFF,0xFF1C22,r).multiplyScalar(l);
    if(CORPS){mel(CORPS.color,0x2A3160,0x4A1822,r).multiplyScalar(.1+.9*l);mel(CORPS.emissive,0x0A0F30,0x1C0408,r).multiplyScalar(l)}
    if(CADRE){mel(CADRE.color,0x7B52E6,0xC81E38,r).multiplyScalar(FB.cadre);mel(CADRE.emissive,0x220E55,0x5A0814,r).multiplyScalar(FB.cadre);
      if(VL.f){CADRE.color.lerp(VL.c.r===VL.c.b?V_CADRE:VL.c,VL.f);CADRE.emissive.lerp(VLC.copy(VL.c).multiplyScalar(VL.em),VL.f)}}
    if(P)mel(P.neons[0].material.color,0xA77BE0,0xFF3350,r).multiplyScalar(.95);
  }
  /* ---------- Bascule en finale (story 16.2) ----------
     Horloge de js/finale.js (FT, G.fin.t0) : la salle s'éteint avec le sol, deux battements sur l'écran noir, liseré
     retracé, un projecteur par finaliste, « Finale » qui claque. Ensuite : message de l'écran (gfinMsg) en fondu, coup de
     projecteur sur le gagnant d'une manche (G.fin.coup), lumière baissée avant la manche décisive. */
  const SPOTS=[0,1].map(i=>{const c=i?CHAUD:RUBIS,sp=new THREE.SpotLight(c,0,0,.2,.55,0),g=new THREE.ConeGeometry(1,1,64,24,true);g.translate(0,-.5,0);
    const u={teinte:{value:new THREE.Color()}},m=new THREE.Mesh(g,null);m.visible=false;m.frustumCulled=false;sp.castShadow=false;scene.add(sp,sp.target,m);return{c,sp,m,u,cle:''}});
  function viser(k,o,f){
    const q=SPOTS[k];if(!q.m.material||!q.m.material.uniforms){q.m.material=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:q.u,vertexShader:FAIS.v,fragmentShader:FAIS.f})}
    q.m.visible=f>.01;q.sp.intensity=f*2.6;if(!q.m.visible)return;
    const b=centreNom(o),cle=[o,b.x,b.z,P.k].join();
    if(cle!==q.cle){q.cle=cle;const cs=G.cells.filter(c=>c.owner===o).length,l=S*(cs<2?.5:cs<5?.75:1.05),h=new THREE.Vector3((k?1:-1)*(P.W*.62+2*P.k),9*P.k,-P.D*.35),d=b.clone().sub(h),n=d.length();
      q.m.position.copy(h);q.m.scale.set(l,n,l);q.m.quaternion.setFromUnitVectors(new THREE.Vector3(0,-1,0),d.normalize());
      q.sp.position.copy(h);q.sp.target.position.copy(b);q.sp.angle=Math.atan(l*1.15/n);q.sp.target.updateMatrixWorld()}
    q.u.teinte.value.copy(q.c).multiplyScalar(.6*f);
  }
  function finaleAnim(now){
    const F=gfinActive()?G.fin:null,rouge=!!(F&&F.rouge);let actif=false;
    if(!F){
      if(FB.on){FB.on=false;FB.sal=FB.lum=FB.lis=FB.cadre=FB.logo=1;FB.ecl=0;FE.vu=FE.but='|';FE.texte.visible=FE.ligne.visible=false;SPOTS.forEach((q,k)=>{q.m.visible=false;q.sp.intensity=0});bloom.strength=.45}
      // Sacre compris : l'écran garde sa taille de finale jusqu'à la partie suivante.
      const c=typeof G!=='undefined'&&G&&G.fin&&G.fin.rouge?1:0;if(FB.gros!==c){FB.gros=c;tailleEcran();cadrer();actif=true}
      // Sacre ou partie arrêtée : l'écran reprend son fond bleu en fondu.
      if(FE.k>0){FE.k=Math.max(0,FE.k-.04);FE.fond.material.opacity=FE.k;FE.fond.visible=FE.k>0;actif=true}
      return actif;
    }
    FB.on=true;
    const e=F.t0?now-F.t0:1e9,seq=F.t0&&!F.tFin,ap=F.tFin?now-F.tFin:0,s=(t,b,d)=>ease((t-b)/d),bat=(t,b)=>t<b?0:Math.exp(-(t-b)/170)+(t<b+260?0:.55*Math.exp(-(t-b-260)/130));
    let f0=0,f1=0,msg=0;
    /* Écran agrandi une seule fois, dès que la salle est noire et avant le premier battement, puis de taille fixe jusqu'au
       bout de la finale, duels et sacre compris (correctif du 29/12) : seule la caméra bouge. */
    {const c=rouge||(seq&&e>=FT.noir)?1:0;if(FB.gros!==c){FB.gros=c;tailleEcran();actif=true}}
    if(seq){
      const nuit=s(e,FT.rangs,FT.eteint);actif=true;
      if(!rouge){FB.sal=1-nuit;FB.lum=1-nuit;FB.cadre=1-nuit;FB.lis=e<FT.rangs+FT.eteint?1:0;FB.logo=1-s(e,FT.rangs+FT.eteint*.6,300);FE.k=s(e,FT.rangs+FT.eteint*.6,300)}
      else{f0=F.on[0]?1+Math.exp(-(e-FT.a)/220):0;f1=F.on[1]?1+Math.exp(-(e-FT.b)/220):0;
        FB.sal=0;FB.lum=(F.on[0]?.4:0)+(F.on[1]?.3:0);FB.cadre=0;FB.lis=s(e,FT.neon,FT.trace);FB.logo=0;FE.k=1}
      const l=bat(e,FT.bat[0])+bat(e,FT.bat[1]);FE.ligne.material.opacity=Math.min(1,l);FE.ligne.visible=l>.01;
      FE.fond.material.color.setScalar(0);bloom.strength=.45+.5*Math.min(1,l);
    }else{
      // Salle en Rubis ; elle retombe tant que la catégorie de la manche décisive n'est pas choisie.
      const bas=F.ph==='mystere'&&F.msg?.3:1,v=(c,d)=>{const x=c+(d-c)*.07;if(Math.abs(d-x)>.004){actif=true;return x}return d};
      if(ap<1500){const m=s(ap,0,900);FB.sal=m;FB.lum=.7+.3*m;actif=true}else{FB.sal=v(FB.sal,bas);FB.lum=v(FB.lum,.45+.55*bas)}
      FB.lis=FB.cadre=1;FE.ligne.visible=false;FE.k=1;FE.fond.material.color.setScalar(1);
      FB.ecl=F.t0&&ap<900?Math.exp(-ap/170):0;bloom.strength=.45+.9*FB.ecl;if(FB.ecl>.01)actif=true;
      if(F.t0&&ap<1600)f0=f1=1-s(ap,500,1000);
      const c=F.coup,h=c&&F.ph!=='duel'?Math.max(0,1-(now-c.t0)/1500):0;if(h>0){actif=true;if(c.i)f1=Math.max(f1,1.6*h);else f0=Math.max(f0,1.6*h)}
      // Message : l'ancien s'efface (0,4 s), le nouveau s'allume ; la catégorie suit 0,6 s après le titre.
      const but=gfinMsg().join('|');
      if(but!==FE.but){FE.but=but;FE.t0=now}
      const q=now-FE.t0,meme=FE.vu===but;
      if(!meme&&(FE.vu==='|'?FB.logo<.05:q>=400)){FE.vu=but;FE.t0=now;if(but!=='|')ecrireFinale(but,0);FE.cat=0;actif=true}
      else if(!meme){msg=FE.vu==='|'?0:1-q/400;actif=true}
      if(FE.vu===but&&but!=='|'){const u=now-FE.t0,a=s(u,FT.cat,400);msg=F.t0&&ap<400?1:Math.min(1,.15+u/160);if(but.split('|')[1]&&a!==FE.cat){FE.cat=a;ecrireFinale(but,a)}if(u<FT.cat+450)actif=true;FE.texte.scale.setScalar(1+.2*Math.exp(-u/110))}
      // Logo seulement quand l'écran n'a rien à dire (retour d'une manche), jamais sous un message.
      const lo=FE.vu==='|'&&but==='|'?1:0;FB.logo+=(lo-FB.logo)*.16;if(Math.abs(lo-FB.logo)>.01)actif=true;else FB.logo=lo;
    }
    FE.fond.visible=FE.k>0;FE.fond.material.opacity=FE.k;FE.texte.visible=msg>.01;FE.texte.material.opacity=msg;
    if(P.vue==='duel'&&enDuel())f0=f1=0,FE.texte.visible=false;
    viser(0,F.a,f0);viser(1,F.b,f1);
    return actif;
  }
  /* Zoom de la vue Duel (story 14.10, démo validée par Ced le 18/12/2026) : une fois la caméra posée en vue Duel, quand
     l'animateur commence à sortir (début du compte à rebours), elle avance vers le grand écran jusqu'à ce qu'il remplisse
     l'espace au-dessus du bandeau ; la salle passe au noir. À la fin du duel, elle recule au cadrage de départ (avant le
     retour au plateau, 4 s après la fin). ZD.v : 0 (cadrage de départ) à 1 (zoom), déjà adouci. */
  const ZD={v:0,de:0,vers:0,t0:0,d:1,fin:0};
  function zoomDuel(now){
    const enVue=P.vue==='duel'&&!anc&&!SC&&enDuel(),t0=ANIM&&ANIM.userData.t0,fin=enVue&&/\bph-end\b/.test(GAME.className),Z=DUEL.zoom;
    if(!fin)ZD.fin=0;else if(!ZD.fin)ZD.fin=now;
    /* Fin du duel (correctif du 18/12) : le texte de victoire reste Z.recul, puis l'écran rebascule sur le logo
       (slc3d-logo : le contenu HTML s'efface, le logo 3D revient) ; la caméra ne recule qu'une fois le fondu fini (Z.fondu),
       sinon le texte HTML gardait sa taille pendant que l'écran 3D rapetissait. */
    ZD.logo=!!(fin&&ZD.fin&&now-ZD.fin>=Z.recul);
    const cible=enVue&&t0&&(fin?now-ZD.fin<Z.recul+Z.fondu:now-t0>=Z.retard)?1:0;
    if(cible!==ZD.vers){ZD.de=ZD.v;ZD.vers=cible;ZD.t0=now;ZD.d=cible?Z.duree:enVue?Z.retour:600}
    ZD.v=ZD.de+(ZD.vers-ZD.de)*ease((now-ZD.t0)/ZD.d);
    // Les retours en arrière (fin du duel, recul) se décident au fil du temps : on reste éveillé tant qu'un zoom est en cours ou à venir.
    return ZD.v!==ZD.vers||(enVue&&t0&&cible===0&&!fin)||(fin&&cible===1);
  }
  function poseDuel(){const q=poses();if(ZD.v<=0)return q.duel;return{p:q.duel.p.clone().lerp(q.zoom.p,ZD.v),c:q.duel.c.clone().lerp(q.zoom.c,ZD.v)}}
  function majAnim(now){
    if(!P)return false;let actif=false;
    const enAllumage=typeof G!=='undefined'&&G&&G.lit===false;
    // Cases : couleur (transition recopiée), éclair et montée de l'allumage, montée de la case tirée.
    for(const d of P.dalles){const u=d.userData;
      if(u.d){const p=Math.min(1,Math.max(0,(now-u.t0)/u.d));appliquer(d,ease(p));if(p<1)actif=true;else u.d=0}
      // Plateau toujours plat. Allumage : la case sort du noir par un éclair blanc qui s'éteint en 0,9 s, avec un léger
      // décalage du centre vers les bords du rang. Case tirée : lumière qui pulse doucement.
      const dec=P.plan?0:Math.abs((u.i%P.nx)-(P.nx-1)/2)*70,fl=u.fl?(now-u.fl-dec)/900:9;
      if(fl<0){couleur.set(gfinActive()?FNOIR:GC.dark||'#0B1548');d.material.color.copy(couleur).multiplyScalar(u.fond);d.material.emissive.copy(couleur);d.material.emissiveIntensity=.06;actif=true}
      else if(fl<1){const f=Math.pow(1-fl,1.8);if(!u.d){couleur.copy(u.vers);d.material.color.copy(couleur).lerp(blanc,f*.7).multiplyScalar(u.fond);d.material.emissive.copy(couleur).lerp(blanc,f)}
        d.material.emissiveIntensity=.06+f*.8;actif=true}
      else if(u.pk){d.material.emissiveIntensity=.06+.22*(.5+.5*Math.sin(now/170));actif=true}
      else if(d.material.emissiveIntensity!==.06){d.material.emissiveIntensity=.06;if(!u.d)appliquer(d,1)}
      d.position.y=0}
    // Noms : apparaissent en fondu (0,6 s) ; fondu sur place quand leur territoire change (story 14.4).
    /* Nom du perdant effacé par le front de la vague : il le reste (fOld retenu sur l'étiquette). Avant (correctif du 18/12),
       il revenait un quart de seconde à la fin de la vague, le temps que le joueur sorte de la liste et parte en fondu. */
    if(vagueAnim(now))actif=true;
    P.etiq.forEach(m0=>{let m=m0;const t=m.userData.t,fx=m.userData.fx;let o=t?ease((now-t-200)/600):0;if(P.vk&&m.userData.i===P.vk.old)m.userData.fOld=Math.min(m.userData.fOld==null?1:m.userData.fOld,P.fOld);if(m.userData.fOld!=null)o*=m.userData.fOld;
      if(fx){const e=now-fx.t0;if(e<300)o*=1-ease(e/300);else{if(fx.nouv){m=remplacer(m,fx.nouv);fx.nouv=null}m.position.copy(fx.vers);if(P.plan&&!fx.pose){fx.pose=1;m.userData.fx=null;taillePlan(m.userData.i,m);m.userData.fx=fx}o*=ease((e-300)/400);if(e>=700)m.userData.fx=null}actif=true}
      m.visible=o>0;m.material.opacity=o;if(t&&o<1)actif=true});
    // Étiquettes des joueurs éliminés : fondu sortant de 0,3 s depuis leur opacité du moment, puis libérées.
    P.sortants.forEach(m=>{const e=now-m.userData.sort;if(e>=300){P.sortants.delete(m);jeter(m);return}
      if(m.userData.o0==null)m.userData.o0=m.material.opacity;m.material.opacity=m.userData.o0*(1-ease(e/300));m.visible=m.material.opacity>0;actif=true});
    if(orAnim(now))actif=true;
    if(sacreAnim(now))actif=true;
    // Liseré : tracé en 1,8 s depuis l'avant, pendant l'allumage.
    const tr0=!enAllumage?1:!P.ts?0:ease((now-P.ts)/TRACE);if(tr0<1&&P.ts)actif=true;
    if(finaleAnim(now))actif=true;
    P.neons.forEach(m=>{const n=m.geometry.index.count,tr=enAllumage?tr0:FB.lis;m.geometry.setDrawRange(0,tr>=1?n:Math.floor(n*tr/48)*48)});
    // Salle : éteinte pendant l'allumage, puis cascade de 2,5 s ; logo à la fin. Baissée pendant le tirage.
    niv=P.cs?ease((now-P.cs)/CASCADE):enAllumage?0:1;if(P.cs&&now-P.cs<CASCADE+1400)actif=true;
    logoMat.opacity=logoMat.map?(P.cs?ease((now-P.cs-1200)/1200):enAllumage?0:1):0;
    // Vue Duel (story 14.6) : le logo reste sur le grand écran pendant l'attente, puis s'efface sous l'élément du duel.
    {const g=enDuel()&&/\bph-(cd|run|end)\b/.test(GAME.className)&&!ZD.logo?0:1;logoD+=(g-logoD)*.18;if(Math.abs(g-logoD)>.004)actif=true;else logoD=g;logoMat.opacity*=logoD*FB.logo}
    if(animAnim(now))actif=true;
    // Salle baissée pendant le tirage ; plus encore en vue Duel (retour de Ced, 17/12/2026 : les projecteurs éblouissaient l'écran).
    const tg=P&&P.vue==='duel'?DUEL.tamis:typeof G!=='undefined'&&G&&G.draw?.65:1;tamis+=(tg-tamis)*.08;if(Math.abs(tg-tamis)>.003)actif=true;else tamis=tg;
    // Caméra : vue des gradins pendant l'allumage, vue Grille dès que le tirage commence et jusqu'au duel.
    if(!SC&&vueVoulue()!==P.vue)vers(vueVoulue());
    if(anc){const u=Math.min(1,(now-anc.t0)/anc.d),e=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
      if(anc.pc){const a=(1-e)*(1-e),b=2*(1-e)*e,c=e*e;cam.position.set(0,0,0).addScaledVector(anc.p0,a).addScaledVector(anc.pc,b).addScaledVector(anc.p1,c);
        // Le regard part du plateau et se redresse vers l'écran un peu après la caméra (il ne quitte pas les cases trop tôt).
        const r=anc.versDuel?Math.pow(e,1.6):1-Math.pow(1-e,1.6);CIBLE.lerpVectors(anc.c0,anc.c1,r)}
      else{cam.position.lerpVectors(anc.p0,anc.p1,e);cam.position.y+=Math.sin(e*Math.PI)*1.2*P.k;CIBLE.lerpVectors(anc.c0,anc.c1,e)}
      cam.lookAt(CIBLE);
      if(u>=1)anc=0;else actif=true}
    if(zoomDuel(now))actif=true;
    if(verdictAnim(now))actif=true;
    if(!SC&&!anc&&P.vue==='duel'&&(ZD.v>0||ZD.vers)){const q=poseDuel();cam.position.copy(q.p);CIBLE.copy(q.c);cam.lookAt(CIBLE)}
    return actif||enAllumage;
  }
  /* ---------- Capture et case d'or (story 14.4) ---------- */
  // Vague : rayon final assez grand pour que le creux le plus profond du front couvre toutes les dalles prises (comme gcapture).
  function vagueAnim(now){
    const V=typeof G!=='undefined'&&G&&G.vague;
    if(!V){if(P.vk){P.vk=null;VG.uR.value=0;P.dalles.forEach(d=>d.material.userData.cap.value=0)}return false}
    if(P.vk!==V){P.vk=V;const a=P.pos(V.from[0]>=0?V.from[0]:V.cells[0]),b=V.from[1]>=0?P.pos(V.from[1]):a;VG.uO.value.set((a.x+b.x)/2,(a.z+b.z)/2);
      // Plan : cases de tailles différentes, la vague part du milieu du bord commun.
      const bc=P.plan&&P.plan.bords.find(q=>q[0]===V.from[0]&&q[1]===V.from[1]||q[0]===V.from[1]&&q[1]===V.from[0]);if(bc)VG.uO.value.set(((bc[2]+bc[4])/2-P.nx/2)*S,((bc[3]+bc[5])/2-P.ny/2)*S);
      let R=0;V.cells.forEach(i=>{const p=P.pos(i),rc=P.rects[i];for(const dx of[-.5,.5])for(const dz of[-.5,.5])R=Math.max(R,Math.hypot(p.x+dx*S*rc[2]-VG.uO.value.x,p.z+dz*S*rc[3]-VG.uO.value.y))});P.vR=R/.67+.05;
      const rg=pseudo((G.seed||1)^(V.cells.length*7919+V.to+1));VG.uPh.value.set(rg()*6.28,rg()*6.28,rg()*6.28,rg()*6.28);VG.uNew.value.set(V.col);
      P.dalles.forEach((d,i)=>d.material.userData.cap.value=V.cells.includes(i)?1:0)}
    const u=Math.max(0,Math.min(1,(now-V.t0)/V.dur)),r=P.vR*(1-Math.cos(Math.PI*u))/2;VG.uR.value=r;VG.uT.value=(now-V.t0)/1000;VG.uCr.value=u<.8?1:(1-u)/.2;
    // Le nom du perdant (encore affiché dans le SVG pendant la vague) s'efface au passage du front.
    const mo=P.etiq.get(V.old);P.fOld=mo?1-ease((r-Math.hypot(mo.position.x-VG.uO.value.x,mo.position.z-VG.uO.value.y)+.2)/.5):1;
    return true;
  }
  // Case d'or : gain (reflet qui passe le territoire à l'or, salle dorée 3,6 s, paillettes), reflet discret toutes les 6 s
  // tant qu'on la détient, mise en jeu (pulsation et « +5 s »).
  const OR3=new THREE.Color(GC.gold),K=()=>P.W/2*.8+P.D/2*.6+.6;
  function orAnim(now){
    let actif=false,f=0;VG.uSA.value=0;
    const g=P.gain;
    if(g){const e=now-g.t0,u=Math.min(1,e/1300);VG.uS.value=-K()+2*K()*ease(u);VG.uSA.value=u<1?1.4:0;
      [...g.ret].forEach((i,k)=>{const p=P.pos(i),v=ease((VG.uS.value-(p.x*.8-p.z*.6)+.6)/1.2),c=g.de[k].clone().lerp(OR3,v),d=P.dalles[i];
        d.material.color.copy(c).multiplyScalar(d.userData.fond);d.material.emissive.copy(c)});
      g.terr.forEach(i=>P.dalles[i].material.userData.gold.value=1);
      const v=e/3600;f=v<.12?ease(v/.12):v<.7?1:1-ease((v-.7)/.3);paillettes(now,g);
      if(e>=3600){P.gain=null;g.ret.forEach(i=>{P.dalles[i].userData.f=null});P.refletT=now;recopier()}actif=true}
    else if(P.dalles.some(d=>d.material.userData.gold.value)){if(!P.refletT||now-P.refletT>7600)P.refletT=now;const e=now-P.refletT-6000;
      if(e>=0&&e<1600){VG.uS.value=-K()+2*K()*e/1600;VG.uSA.value=.35;actif=true}}
    if(P.plus){const e=now-P.plus.t0,q=P.plus.q,m=P.etiq.get(q);
      G.cells.forEach((c,i)=>{if(c.owner===q)P.dalles[i].material.userData.gold.value=e<1400?2:1});
      VG.uPu.value=e<1400?Math.pow(Math.max(0,Math.sin(e/1400*Math.PI*2)),2)*.45:0;
      f=Math.max(f,e<1500?Math.sin(e/1500*Math.PI)*.8:0);
      if(!PLUS.visible)montrerPlus(m?m.position:P.pos(q));
      const u=e/1900;PLUS.position.y=.9*P.k+ease(u)*.8*P.k;PLUS.material.opacity=u<.2?u/.2:1-ease((u-.55)/.45);
      if(e>=1900){P.plus=null;PLUS.visible=false;VG.uPu.value=0}actif=true}
    orForce=f;return actif;
  }
  const NP=120,pg=new THREE.BufferGeometry(),pp=new Float32Array(NP*3);pg.setAttribute('position',new THREE.BufferAttribute(pp,3));
  const pmat=new THREE.PointsMaterial({map:halo,color:new THREE.Color(0xFFD27A).multiplyScalar(2),size:.16,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,opacity:0});
  const PAIL=new THREE.Points(pg,pmat);PAIL.visible=false;PAIL.frustumCulled=false;scene.add(PAIL);
  function paillettes(now,g){
    if(!g.p){const rg=pseudo(11);g.p=[];for(let n=0;n<NP;n++){const i=g.terr[Math.floor(rg()*g.terr.length)],p=P.pos(i),rc=P.rects[i];g.p.push([p.x+(rg()-.5)*S*rc[2],P.top+rg()*.2,p.z+(rg()-.5)*S*rc[3],.5+rg()*1.2,rg()*.5])}}
    const u=(now-g.t0-1300)/2200;PAIL.visible=u>0&&u<1;if(!PAIL.visible)return;
    g.p.forEach(([x,y,z,v,d],n)=>pp.set([x,y+Math.max(0,u-d*.4)*v*1.6,z],n*3));pg.attributes.position.needsUpdate=true;pmat.opacity=u<.15?u/.15:1-ease((u-.4)/.6);
  }
  const PLUS=(()=>{const c=document.createElement('canvas');c.width=512;c.height=256;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,depthTest:false,toneMapped:false,opacity:0}));sp.visible=false;sp.renderOrder=5;scene.add(sp);sp.userData.c=c;return sp})();
  function montrerPlus(p){
    const c=PLUS.userData.c,x=c.getContext('2d');x.clearRect(0,0,512,256);x.font='800 150px Poppins, sans-serif';x.textAlign='center';x.textBaseline='middle';
    x.shadowColor='rgba(255,190,60,.9)';x.shadowBlur=30;x.fillStyle='#FFE08A';x.fillText(T('or.plus3d',{s:GOLD_SEC}),256,132);PLUS.material.map.needsUpdate=true;
    PLUS.scale.set(3*P.k,1.5*P.k,1);PLUS.position.set(p.x,.9*P.k,p.z);PLUS.visible=true;
  }
  /* ---------- Sacre (story 14.5) ----------
     Maquette validée par Ced le 16/12/2026, variante A (carton sur le grand écran), salle qui reste dorée :
     https://claude.ai/artifact/AFTXEH6Msv5e1RbHddZubP. js/transitions.js (gsacre) donne le temps t du générique
     (sacre({t,nom}) à chaque image, jusqu'à 21 s ; sacre(null) pour arrêter) ; ici, t est prolongé ensuite à l'horloge.
     Repères (SAC, js/transitions.js) : accents des projecteurs (10,05, 10,81, 11,81 s) pendant la dernière vague,
     scintillement des cases sur le roulement, pénombre (14 à 15,5 s), coup final (16,06 s) : éclair, salle dorée,
     toutes les cases s'allument, puis pulsations sur les échos. La caméra va de la vue Grille jusqu'au grand écran
     (12,7 à 16,06 s) puis flotte doucement ; le logo de l'écran rapetisse et monte en haut du carton (14,3 à 15,9 s). */
  let SC=null;const SB={pen:0,ecl:0,ond:0},ACC=[10.05,10.81,11.81];
  const eio=u=>u<=0?0:u>=1?1:u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2,sur=(t,b,d)=>Math.max(0,Math.min(1,(t-b)/d)),pop=(t,b,k)=>t>=b?Math.exp(-(t-b)*k):0;
  function dessinerCarton(nom){
    const cc=CART.userData.c,W=cc.width,H=cc.height,x=cc.getContext('2d'),g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#2353E0');g.addColorStop(1,'#0B1F8A');x.fillStyle=g;x.fillRect(0,0,W,H);
    const rg=x.createRadialGradient(W/2,H*.62,0,W/2,H*.62,W*.5);rg.addColorStop(0,'rgba(255,200,90,.22)');rg.addColorStop(1,'rgba(255,200,90,0)');x.fillStyle=rg;x.fillRect(0,0,W,H);
    // Coupe dorée (même dessin que l'icône .dcup du carton v1, en plein).
    x.save();x.translate(W/2,452);x.scale(1.35,1.35);const og=x.createLinearGradient(-45,-60,45,70);og.addColorStop(0,'#FFE7A0');og.addColorStop(.5,'#F2C44E');og.addColorStop(1,'#B9841C');
    x.shadowColor='rgba(255,197,61,.7)';x.shadowBlur=30;x.fillStyle=og;x.strokeStyle=og;x.lineWidth=9;
    x.beginPath();x.moveTo(-42,-55);x.lineTo(42,-55);x.lineTo(42,-15);x.quadraticCurveTo(42,30,0,32);x.quadraticCurveTo(-42,30,-42,-15);x.closePath();x.fill();
    x.beginPath();x.arc(-42,-28,19,Math.PI*.5,Math.PI*1.5);x.stroke();x.beginPath();x.arc(42,-28,19,-Math.PI*.5,Math.PI*.5);x.stroke();
    x.fillRect(-7,30,14,24);x.beginPath();x.roundRect(-30,52,60,13,4);x.fill();x.restore();
    x.textAlign='center';x.textBaseline='middle';
    let p=190;x.font='800 '+p+'px Poppins, sans-serif';while(x.measureText(nom).width>W-240&&p>80){p-=6;x.font='800 '+p+'px Poppins, sans-serif'}
    x.shadowColor='rgba(255,197,61,.65)';x.shadowBlur=50;x.fillStyle='#FFC53D';x.fillText(nom,W/2,680);
    let q=82;x.shadowBlur=0;x.fillStyle='#FFFFFF';const l=T('sacre.conquis');x.font='700 '+q+'px Poppins, sans-serif';while(x.measureText(l).width>W-200&&q>40){q-=4;x.font='700 '+q+'px Poppins, sans-serif'}x.fillText(l,W/2,860);
    CART.material.map.needsUpdate=true;
  }
  function sacre(o){
    const now=performance.now();
    if(!o){if(!SC)return;SC=null;SB.pen=SB.ecl=SB.ond=0;CART.visible=false;CART.material.opacity=0;CART.scale.setScalar(1);LOGO.scale.setScalar(1);LOGO.position.y=0;bloom.strength=.45;
      if(P){P.dalles.forEach(d=>{d.userData.sf=0;appliquer(d,1)});P.vue=vueVoulue();anc=0;cadrer()}demander();return}
    if(!SC||SC.nom!==o.nom){SC={nom:o.nom,fired:new Set(),der:now};dessinerCarton(o.nom);CART.visible=true;anc=0;if(P){P.vue='sacre';P.dalles.forEach(d=>d.userData.sf=0)}}
    SC.t=o.t;SC.at=now;demander();
  }
  function sacreAnim(now){
    if(!SC||!P)return false;
    const t=SC.t+(now-SC.at)/1000,dt=now-SC.der;SC.der=now;
    const S0=SC,fire=(k,f)=>{if(!S0.fired.has(k)){S0.fired.add(k);f()}},fl=(i,a)=>{const u=P.dalles[i].userData;u.sf=Math.max(u.sf||0,a)},n=P.dalles.length;
    SAC.BEATS.forEach((b,k)=>{if(t>=b)fire(b,()=>{const r=pseudo(((G&&G.seed)||1)+k*977);P.dalles.map((_,i)=>[r(),i]).sort((a,b)=>a[0]-b[0]).slice(0,Math.ceil(n*(.35+k*.15))).forEach(([,i])=>fl(i,.55))})});
    if(t>=SAC.HIT)fire(SAC.HIT,()=>P.dalles.forEach((_,i)=>fl(i,.85)));
    SAC.ECHO.forEach((b,k)=>{if(t>=b)fire(b,()=>P.dalles.forEach((_,i)=>fl(i,.3-k*.03)))});
    let acc=0;ACC.forEach(b=>{acc=Math.max(acc,pop(t,b,7))});
    let p=0;[SAC.HIT,...SAC.ECHO].forEach((b,k)=>{p=Math.max(p,pop(t,b,6)*(1-k*.1))});
    SB.pen=t<SAC.HIT?.8*sur(t,14,1.2):.8-.8*sur(t,SAC.HIT,.25);SB.ecl=Math.max(p,.7*acc);SB.ond=sur(t,SAC.HIT,1);
    // Salle dorée à partir du coup final, qui reste dorée ensuite (choix de Ced).
    orForce=t<SAC.HIT?Math.max(orForce,.35*acc):Math.max(.6,1-.4*sur(t,SAC.HIT+1,4));
    bloom.strength=.45+.9*pop(t,SAC.HIT,5)+.25*p;
    // Cases (seulement une fois la dernière vague finie) : pénombre et éclairs blancs qui s'éteignent en 0,2 s environ.
    if(!G.vague){const k=Math.exp(-dt/220),l=1-SB.pen*.55;P.dalles.forEach(d=>{const u=d.userData,f=Math.min(1,u.sf||0);
      d.material.color.copy(u.vers).multiplyScalar(u.fond*l);d.material.emissive.copy(u.vers).multiplyScalar(l).lerp(blanc,f);d.material.emissiveIntensity=.06+f*1.2;u.sf=(u.sf||0)*k})}
    // Grand écran : le logo remonte, le carton apparaît en fondu, plein sur le coup final, et pulse sur les échos.
    const co=sur(t,14.5,1.4)*.85+sur(t,SAC.HIT,.1)*.15,v=eio(sur(t,14.3,1.6));
    CART.material.opacity=co;CART.scale.setScalar(1+.02*p);LOGO.scale.setScalar(1+(.386-1)*v+.02*p);LOGO.position.y=.92*v;
    // Caméra : un seul mouvement lent de la vue Grille jusqu'à l'écran, puis léger flottement.
    const Q=poses(),g=Q.grille,e=Q.ecran,u=eio(sur(t,12.7,SAC.HIT-12.7)),fx=sur(t,SAC.HIT,2);SC.u=u;
    cam.position.lerpVectors(g.p,e.p,u);cam.position.y+=Math.sin(u*Math.PI)*1.4*P.k;CIBLE.lerpVectors(g.c,e.c,u);
    cam.position.x+=Math.sin((t-SAC.HIT)*.35)*.35*P.k*fx;cam.position.y+=Math.sin((t-SAC.HIT)*.5)*.08*P.k*fx;cam.lookAt(CIBLE);
    return true;
  }
  let id=0,minu=0;
  function demander(){if(!visible||id)return;clearTimeout(minu);minu=0;id=requestAnimationFrame(tic)}
  function tic(){id=0;if(!visible||S3.introActive)return; /* intro 3D en cours (story 14.8) : elle a le canvas */const now=performance.now(),actif=majAnim(now);couleurs(now);majEcran();comp.render();
    if(actif)demander();else if(!minu)minu=setTimeout(()=>{minu=0;demander()},66)}
  function tailleEcran(){const q=mesureEcran();ecran.scale.setScalar(q.k);ecran.position.copy(q.c);
    const l=1+GROS*FB.gros;for(const[m,x]of LARGES){if(x)m.position.x=x*l;else m.scale.x=l}}
  // Échelle et centre du grand écran, à sa taille du moment (agrandi en finale, posé sur le même bas).
  function mesureEcran(){const g=GROS*FB.gros,c=P.ec.clone();c.y+=g*ECH/2*P.k;return{k:P.k*(1+g),c}}
  function disposer(nx,ny,plan){
    const k=Math.max(nx,ny)/4,W=nx*S,D=ny*S,zS=-D/2-4.2*k;
    LUM=[];construirePlateau(nx,ny,plan);construireDuel(k);construireSalle(W,D,zS,k);
    duel.position.z=zS;P.k=k;P.ec=new THREE.Vector3(0,2.75*k,zS-3.3*k);tailleEcran();
    P.zS=zS;P.vue=vueVoulue();anc=0;cadrer();
  }
  /* Vues (story 14.3 ; vue Duel : 14.6). Gradins : le plateau dans la moitié basse, l'estrade et l'écran derrière.
     Grille : vue presque de dessus, inclinée de 13°, pour lire les catégories. */
  const CIBLE=new THREE.Vector3();
  const GAME=document.getElementById('game');
  // Vue Duel : l'écran du duel est affiché (pas pendant sa sortie, .dsort) et une partie en grille est en cours.
  const ecranDuel=()=>!!(GAME&&!GAME.hidden&&typeof G!=='undefined'&&G),enDuel=()=>ecranDuel()&&!GAME.classList.contains('dsort')&&!GAME.classList.contains('dsort3');
  // Vue Finale (story 16.2) : dès que la bascule recule vers le grand écran, et entre les manches.
  const vueVoulue=()=>enDuel()?'duel':gfinActive()&&G.fin.ecran?'finale':typeof G!=='undefined'&&G&&G.lit===true?'grille':'gradins';
  /* Cadrage de la finale : la caméra, à hauteur fixe au-dessus du plateau, recule jusqu'à ce que le haut de l'écran, le bord
     avant du plateau et sa largeur tiennent dans l'image ; le regard est centré entre les deux. */
  const GROS=.5; // grand écran agrandi en finale (posé sur le même bas), de la bascule au sacre
  function poseFinale(asp,t){
    const ec=P.ec,g=1+GROS,haut=ec.y+(GROS*ECH/2+(ECH/2+.12)*g)*P.k,zE=ec.z,zB=P.D/2+.2,fy=Math.atan(t);
    let q=null;for(let z=zB+1;z<zB+60;z+=.1){const y=P.D*.62+(z-zB)*.3,aH=Math.atan2(haut-y,z-zE),aB=Math.atan2(-y,z-zB),ouv=aH-aB;
      if(ouv/2>fy*.94)continue;const m=(aH+aB)/2,d=Math.hypot(y,z-zB)*Math.cos(aB-m);if((P.W/2+.2)/d>t*asp*.94)continue;
      q={p:new THREE.Vector3(0,y,z),c:new THREE.Vector3(0,y+Math.tan(m)*10,z-10)};break}
    return q||{p:new THREE.Vector3(0,P.D,P.D*3),c:new THREE.Vector3(0,ec.y*.5,0)};
  }
  function poses(){
    const asp=innerWidth/Math.max(1,innerHeight),t=Math.tan(THREE.MathUtils.degToRad(cam.fov/2)),fovH=2*Math.atan(t*asp),{k,c:ec}=mesureEcran();
    const d=Math.max((P.W*2.05)/(2*Math.tan(fovH/2)),P.D*2.05),dh=Math.max(P.D*1.22/(2*t),P.W*1.2/(2*Math.tan(fovH/2))),a=THREE.MathUtils.degToRad(13);
    return{gradins:{p:new THREE.Vector3(0,d*.5,d*.86+P.D*.2),c:new THREE.Vector3(0,1.15*P.k,-P.D*.36)},
      /* Finale (story 16.2) : le grand écran en haut et le plateau en bas, dans la même image. */
      finale:poseFinale(asp,t),
      grille:{p:new THREE.Vector3(0,dh*Math.cos(a)*1.04,dh*Math.sin(a)*1.04),c:new THREE.Vector3(0,0,-P.D*.02)},
      /* Duel (story 14.6, photo de l'émission fournie par Ced) : face au grand écran, à hauteur d'homme, l'écran occupe
         environ 58 % de la largeur et le haut de l'image ; les candidats sont sur les côtés, le bandeau du duel en bas. */
      duel:(()=>{const de=Math.max(ECW*k/DUEL.larg/(2*Math.tan(fovH/2)),ECH*k/.5/(2*t));
        return{p:new THREE.Vector3(0,ec.y-DUEL.bas*k,ec.z+de),c:new THREE.Vector3(0,ec.y-DUEL.vise*k,ec.z)}})(),
      /* Zoom de la vue Duel (story 14.10) : l'écran, cadre compris, remplit l'espace entre une marge en haut et le haut du
         bandeau (au plus zoom.larg de la largeur) ; caméra abaissée face à l'écran, sans inclinaison (pas d'effet de trapèze). */
      zoom:(()=>{const Z=DUEL.zoom,b=document.querySelector('#game .dband'),r=b&&b.getBoundingClientRect(),H=Math.max(1,innerHeight);
        const bas=(r&&r.height?r.top/H:.72)-Z.ecart,haut=Z.marge,Ef=(ECW+.3)*k,Eh=(ECH+.3)*k;
        let h=Math.max(.2,bas-haut);if(h*(Ef/Eh)/asp>Z.larg)h=Z.larg*asp*Eh/Ef;
        const d=Eh/(2*h*t),y=ec.y-(1-(haut+bas))*t*d;
        return{p:new THREE.Vector3(0,y,ec.z+d),c:new THREE.Vector3(0,y,ec.z)}})(),
      // Sacre (story 14.5) : face au grand écran, un peu au-dessus ; l'écran occupe environ 70 % de la largeur.
      ecran:(()=>{const de=Math.max(ECW*k*1.42/(2*Math.tan(fovH/2)),ECH*k*1.9/(2*t)),dir=new THREE.Vector3(0,.2,1).normalize();
        return{p:ec.clone().addScaledVector(dir,de),c:ec.clone().add(new THREE.Vector3(0,-.12*k,0))}})()};
  }
  function cadrer(){
    if(!P)return;cam.aspect=innerWidth/Math.max(1,innerHeight);cam.updateProjectionMatrix();
    if(SC)return; // sacre : la caméra est placée à chaque image par sacreAnim
    if(anc){const q=poses()[P.vue];anc.p1=q.p;anc.c1=q.c;return}
    const q=P.vue==='duel'?poseDuel():poses()[P.vue];cam.position.copy(q.p);CIBLE.copy(q.c);cam.lookAt(CIBLE);
  }
  // Glissement de caméra (1,8 s) vers une vue ; renvoie le temps qu'il reste avant d'y être (0 si on y est déjà).
  function vers(v){
    if(!P||SC)return 0;const now=performance.now();
    if(P.vue===v)return anc?Math.max(0,anc.t0+anc.d-now):0;
    const de=P.vue;P.vue=v;const q=poses()[v];
    if(!visible){anc=0;cadrer();return 0}
    anc={t0:now,d:v==='finale'?FT.camD:1800,p0:cam.position.clone(),c0:CIBLE.clone(),p1:q.p,c1:q.c};
    /* Plateau ↔ duel (story 14.6) : la caméra plonge vers le grand écran en passant au-dessus du fond du plateau
       (courbe de Bézier), et revient par le même chemin. */
    if(v==='duel'||de==='duel'){const a=v==='duel'?anc.p0:anc.p1,b=v==='duel'?anc.p1:anc.p0,M=DUEL.voies[DUEL.voie];
      anc.d=M.d;anc.versDuel=v==='duel';anc.pc=new THREE.Vector3(0,b.y+(a.y-b.y)*M.h,b.z+(a.z-b.z)*M.z)}
    if(v==='duel'&&ANIM)ANIM.userData.t0=0;
    demander();return anc.d;
  }

  /* Réglages de la vue Duel (story 14.6). voie : chemin de la caméra (h, z : point de contrôle, entre l'arrivée (0) et le
     départ (1), en hauteur et en profondeur ; d : durée en ms) ; sortie : départ de l'animateur, en part du trajet. */
  /* Choix de Ced (17/12/2026) : chemin « Survol » en 4 s ; l'animateur reste à sa console pendant l'attente et sort
     lentement (2,6 s) quand le compte à rebours commence ; salle tamisée (tamis) pendant le duel. */
  const DUEL={larg:.58,bas:.55,vise:.3,voie:'survol',marche:2600,tamis:.45,
    voies:{plongee:{h:.55,z:.1,d:2200},survol:{h:.02,z:.55,d:4000}},
    /* Zoom (story 14.10) : départ 0,5 s après le début de la sortie de l'animateur, en 2 s (fini à la fin du compte à rebours) ;
       retour au logo 1,5 s après la fin du duel (fondu de 0,5 s), puis recul en 1,6 s ; marges en part de la hauteur de l'image. */
    zoom:{retard:500,duree:2000,recul:1500,fondu:500,retour:1600,marge:.03,ecart:.025,larg:.96}};
  // Animateur : au début du compte à rebours (t0, posé par l'observateur de #game), se tourne vers la droite et sort en marchant, puis disparaît ; reprend sa place hors de la vue Duel.
  function animAnim(now){
    if(!ANIM)return false;const u=ANIM.userData;
    if(P.vue!=='duel'){if(!anc&&(ANIM.position.x!==u.x0||!ANIM.visible)){ANIM.position.x=u.x0;ANIM.position.y=.3*u.k;ANIM.rotation.y=0;ANIM.visible=true}return false}
    if(!u.t0)return false;const e=(now-u.t0)/DUEL.marche;if(e>=1){ANIM.visible=false;return false}
    ANIM.rotation.y=-Math.PI/2*ease(Math.min(1,e*4));ANIM.position.x=u.x0+Math.pow(e,1.25)*5.5*u.k;ANIM.position.y=.3*u.k+Math.abs(Math.sin(e*Math.PI*7))*.05*u.k;return true;
  }
  /* Contenu HTML du duel (.dscreen) incrusté dans le grand écran (story 14.6, revu le 29/12) : il est mis en page une fois
     pour toutes à la taille qu'a l'écran en fin de zoom (--e3w, --e3h), puis déformé par --e3m (matrix3d) pour que ses quatre
     coins tombent sur ceux de l'écran 3D. Textes et photos suivent donc la caméra, taille et perspective comprises, comme
     une image diffusée sur une télévision. html.slc3d-pose : la caméra est arrivée. */
  const C4=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>new THREE.Vector3(x,y,0)),pv=new THREE.Vector3(),camZ=new THREE.PerspectiveCamera();
  // Coins de l'écran vus par une caméra, en pixels : bas gauche, bas droit, haut droit, haut gauche.
  const coins=c=>C4.map(v=>{pv.set(v.x*ECW/2,v.y*ECH/2,.06).applyMatrix4(ecran.matrixWorld).project(c);return[(pv.x+1)/2*innerWidth,(1-pv.y)/2*innerHeight]});
  // Transformation projective du rectangle w × h (origine en haut à gauche) vers quatre coins, au format matrix3d.
  function projection(w,h,[[x3,y3],[x2,y2],[x1,y1],[x0,y0]]){
    const dx1=x1-x2,dx2=x3-x2,sx=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,sy=y0-y1+y2-y3,D=dx1*dy2-dx2*dy1;
    if(Math.abs(D)<1e-6)return'none';
    const g=(sx*dy2-dx2*sy)/D,i=(dx1*sy-sx*dy1)/D,n=v=>+v.toFixed(9);
    return'matrix3d('+[(x1-x0+g*x1)/w,(y1-y0+g*y1)/w,0,g/w,(x3-x0+i*x3)/h,(y3-y0+i*y3)/h,0,i/h,0,0,1,0,x0,y0,0,1].map(n).join()+')';
  }
  function majEcran(){
    const duelV=visible&&ecranDuel(),pose=duelV&&enDuel()&&P&&P.vue==='duel'&&!anc;
    // slc3d-quitte : la caméra quitte la vue Duel, le bandeau et l'écran s'effacent en fondu (correctif du 18/12).
    root.classList.toggle('slc3d-quitte',duelV&&!pose&&(root.classList.contains('slc3d-pose')||root.classList.contains('slc3d-quitte')));
    root.classList.toggle('slc3d-duel',duelV);root.classList.toggle('slc3d-pose',!!pose);root.classList.toggle('slc3d-logo',!!(duelV&&ZD.logo));
    if(!duelV||!P)return;
    ecran.updateMatrixWorld();cam.updateMatrixWorld();
    const z=poses().zoom;camZ.fov=cam.fov;camZ.aspect=cam.aspect;camZ.near=cam.near;camZ.far=cam.far;camZ.updateProjectionMatrix();camZ.position.copy(z.p);camZ.lookAt(z.c);camZ.updateMatrixWorld();
    const f=coins(camZ),w=Math.round(f[1][0]-f[0][0]),h=Math.round(f[0][1]-f[3][1]),st=root.style;if(w<1||h<1)return;
    st.setProperty('--e3w',w+'px');st.setProperty('--e3h',h+'px');st.setProperty('--e3m',projection(w,h,coins(cam)));
  }
  /* ---------- Rendu, affichage et clics ---------- */
  let visible=false;
  const rendre=()=>demander();
  function taille(){const w=innerWidth,h=innerHeight;comp.setSize(w,h);bloom.setSize(w,h);cadrer();rendre()}
  addEventListener('resize',taille);
  const grid=document.getElementById('grid'),root=document.documentElement;
  function majVisible(){
    // Story 14.6 : la salle reste affichée pendant le duel d'une partie en grille (vue Duel).
    const v=!grid.hidden||enDuel();majEcran();if(v===visible)return;visible=v;root.classList.toggle('slc3d-grid',v);if(!v)majEcran();
    if(v){if(!logoMat.map)chargerLogo();recopier();taille()}
  }
  new MutationObserver(majVisible).observe(grid,{attributes:true,attributeFilter:['hidden']});
  // Écran du duel : affiché, masqué, phase (attente, compte à rebours, élément, fin), sortie (.dsort).
  if(GAME)new MutationObserver(()=>{majVisible();
    if(ANIM&&P&&P.vue==='duel'&&!ANIM.userData.t0&&/\bph-(cd|run|end)\b/.test(GAME.className))ANIM.userData.t0=performance.now();
    if(visible)demander()}).observe(GAME,{attributes:true,attributeFilter:['hidden','class']});
  // Tout changement du plateau SVG (couleurs, classes des bords, textes, nouveau plateau) est recopié à l'image suivante.
  let prevu=false;const plus=()=>{if(prevu)return;prevu=true;requestAnimationFrame(()=>{prevu=false;if(visible)recopier()})};
  const gb=document.getElementById('gboard');
  new MutationObserver(plus).observe(gb,{subtree:true,childList:true,attributes:true,attributeFilter:['fill','class','style']});
  gb.addEventListener('focusin',plus);gb.addEventListener('focusout',plus);
  // Changement de langue de l'écran : le logo change (js/accueil.js remplace la source de l'image).
  const im=document.querySelector('img[data-logo]');if(im)new MutationObserver(()=>{if(visible)chargerLogo();else{logoMat.map=null;logoMat.opacity=0}}).observe(im,{attributes:true,attributeFilter:['src']});
  // Clic : la case sous le pointeur reçoit le clic de sa zone SVG (seules les zones ciblables, .gz.t, réagissent).
  const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();
  grid.addEventListener('click',e=>{
    if(!visible||!P||e.target.closest('button,a,input,.gdetails,.gsacre'))return;
    ndc.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);ray.setFromCamera(ndc,cam);
    const h=ray.intersectObjects(P.dalles,false)[0];if(!h)return;
    const z=GV&&GV.zones[h.object.userData.i];if(z&&z.classList.contains('t'))z.dispatchEvent(new MouseEvent('click',{bubbles:true}));
  });
  document.fonts&&document.fonts.ready.then(()=>{if(P)P.refaire=true;plus()});
  S3.rendre=rendre;
  S3.plateau={recopier,finVague,sacre,duel:DUEL,vers:()=>P&&visible?vers(vueVoulue()):0,
    rendu:comp, // tests : rendu suspendu entre deux captures
    ecran:()=>P?{k:ecran.scale.x/P.k,coins:coins(cam)}:null, // taille relative et coins à l'image (tests)
    finale:()=>({...FB,rubis,vu:FE.vu,spots:SPOTS.map(q=>q.sp.intensity)}),etat:()=>({niv,tamis,verdict:{f:VL.f,pts:VL.pts,c:VL.c.getHexString()},zoom:ZD.v,vue:P&&P.vue,glisse:!!anc,anim:ANIM?{x:ANIM.position.x,vu:ANIM.visible}:null,trace:P&&P.neons?Math.min(1,P.neons[0].geometry.drawRange.count/P.neons[0].geometry.index.count):0,logo:logoMat.opacity,vague:VG.uR.value,sacre:SC?{t:SC.t,carton:CART.material.opacity,pen:SB.pen,or:orForce,ecran:SC.u}:null,or:orForce,gain:!!(P&&P.gain),plus:!!(P&&P.plus),perdant:P&&P.vk?P.fOld:1}),focus:()=>P&&P.focusI!=null?P.pos(P.focusI):null,dalles:()=>P?P.dalles:[],etiquettes:()=>P?P.etiq:new Map(),sortants:()=>P?P.sortants:new Set(),lignes:()=>P?P.traits:[],camera:cam,visible:()=>visible};
  majVisible();
}
// Générateur pseudo-aléatoire stable (étoiles identiques d'une partie à l'autre).
function pseudo(s){return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296}}
