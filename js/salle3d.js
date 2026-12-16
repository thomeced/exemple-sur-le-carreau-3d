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
  const BLEU=new THREE.Color(0x3D7BFF),OR=new THREE.Color(0xFFB938);
  R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.setClearColor(0x03040E,1);
  scene.background=new THREE.Color(0x03040E);scene.fog=new THREE.Fog(0x03040E,30,70);
  cam.fov=36;cam.near=.1;cam.far=200;cam.updateProjectionMatrix();
  {const pm=new THREE.PMREMGenerator(R);scene.environment=pm.fromScene(new THREE.RoomEnvironment(),.04).texture;scene.environmentIntensity=.28;pm.dispose()}
  // Rendu : tampon multi-échantillonné (anticrénelage) puis lueur des néons (bloom, seuil 1 : seuls les éléments lumineux brillent).
  const comp=new THREE.EffectComposer(R,new THREE.WebGLRenderTarget(1,1,{samples:4,type:THREE.HalfFloatType}));
  comp.addPass(new THREE.RenderPass(scene,cam));
  const bloom=new THREE.UnrealBloomPass(new THREE.Vector2(1,1),.45,.3,1.0);comp.addPass(bloom);comp.addPass(new THREE.OutputPass());
  scene.add(new THREE.HemisphereLight(0x8FA8FF,0x0A0F30,.5));
  {const k=new THREE.DirectionalLight(0xFFFFFF,1.0);k.position.set(0,12,8);scene.add(k)}

  // Couleur figée d'une lumière d'après sa phase : mélange bleu et or (ambiance « Alterné » de la maquette, à t = 0).
  const teinte=ph=>{const v=.5+.5*Math.sin(ph),e=v*v*(3-2*v);return BLEU.clone().lerp(OR,e)};
  const luminaire=(force,ph,o={})=>new THREE.MeshBasicMaterial({color:teinte(ph).multiplyScalar(force),toneMapped:false,...o});
  const halo=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
  const salle=new THREE.Group(),duel=new THREE.Group(),plat=new THREE.Group(),ecran=new THREE.Group();scene.add(salle,duel,plat,ecran);
  const vider=g=>{g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material.map&&o.material.map!==halo&&o.material.map.userData.jetable)o.material.map.dispose()});g.clear()};
  const S=1.5;

  /* ---------- Salle ---------- */
  function construireSalle(W,D,zS,k){
    vider(salle);
    const gr=new THREE.GridHelper(90,90,0x1B2A78,0x101A52);gr.position.y=-.02;salle.add(gr);
    {const n=900,p=new Float32Array(n*3),rg=pseudo(7);for(let i=0;i<n;i++){const th=rg()*Math.PI*2,ph=rg()*1.1,r=75;p.set([r*Math.sin(ph)*Math.cos(th),r*Math.cos(ph),r*Math.sin(ph)*Math.sin(th)-15],i*3)}
     const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));salle.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xDDE6FF,size:.16,fog:false})))}
    const mur=new THREE.MeshStandardMaterial({color:0x060A24,roughness:.9});
    const zMur=zS-5.4*k,Rm=W*.5+9*k,arc=1.25,haut=8*k;
    const mg=new THREE.Mesh(new THREE.CylinderGeometry(Rm,Rm,haut,64,1,true,Math.PI-arc,arc*2),new THREE.MeshStandardMaterial({color:0x050820,roughness:.95,side:THREE.BackSide}));mg.position.set(0,haut/2,zMur+Rm);salle.add(mg);
    const cols=70,rangs=11,pts=new THREE.InstancedMesh(new THREE.SphereGeometry(.045*k,8,6),new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false}),cols*rangs),mt=new THREE.Matrix4();let n=0;
    for(let r=0;r<rangs;r++)for(let c=0;c<cols;c++){const a=Math.PI-arc+.04+(c+(r%2)*.5)/cols*(arc*2-.08);mt.makeTranslation(Math.sin(a)*(Rm-.15),1.4*k+r*.55*k,zMur+Rm+Math.cos(a)*(Rm-.15));pts.setMatrixAt(n,mt);pts.setColorAt(n,teinte(c/cols*Math.PI*2).multiplyScalar(1.25));n++}
    salle.add(pts);
    const bg=new THREE.BoxGeometry(.12*k,3.2*k,.12*k);
    for(const s of[-1,1])for(let g=0;g<3;g++)for(let b=0;b<3;b++){const m=new THREE.Mesh(bg,luminaire(2.2,g*1.3+(s>0?Math.PI:0)));m.position.set(s*(W/2+3.2+g*2.6*k)+s*b*.32*k,2.6*k,zS+1.5*k-g*2.4*k+b*.18*k);m.rotation.y=s*-.5;salle.add(m)}
    for(const s of[-1,1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(26,haut),mur);m.position.set(s*(W/2+9*k),haut/2,zS);m.rotation.y=-s*Math.PI/2.6;salle.add(m)}
    // Faisceaux volumétriques : estompés vers les bords (face au regard) et en s'éloignant du projecteur, grain contre l'effet d'escalier.
    const faisceau=(ph,f)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{teinte:{value:teinte(ph).multiplyScalar(f)}},
      vertexShader:'varying vec2 vUv;varying vec3 vN;varying vec3 vV;void main(){vUv=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
      fragmentShader:'uniform vec3 teinte;varying vec2 vUv;varying vec3 vN;varying vec3 vV;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){float bord=pow(abs(dot(normalize(vN),normalize(vV))),2.2);float lon=pow(vUv.y,1.6)*.85+.15*smoothstep(0.,.25,vUv.y);vec3 c=teinte*bord*lon+(h(gl_FragCoord.xy)-.5)/255.;gl_FragColor=vec4(max(c,0.),1.);}'});
    const cone=(x,z,tx,tz,ph,l)=>{const ht=new THREE.Vector3(x,9.5*k,z),bs=new THREE.Vector3(tx,0,tz),d=bs.clone().sub(ht),h=d.length();d.normalize();
      const m=new THREE.Mesh(new THREE.ConeGeometry(l,h,64,24,true),faisceau(ph,.34));m.position.copy(ht).addScaledVector(d,h/2);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,-1,0),d);salle.add(m);
      const t=new THREE.Mesh(new THREE.CylinderGeometry(.22*k,.3*k,.4*k,24),new THREE.MeshStandardMaterial({color:0x10142E,roughness:.4,metalness:.6}));t.position.copy(ht);t.quaternion.copy(m.quaternion);salle.add(t);
      const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:halo,color:teinte(ph).multiplyScalar(1.6),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));sp.scale.setScalar(1.1*k);sp.position.copy(ht).addScaledVector(d,.25*k);salle.add(sp);
      const ta=new THREE.Mesh(new THREE.CircleGeometry(l*1.15,48),new THREE.MeshBasicMaterial({map:halo,color:teinte(ph).multiplyScalar(.22),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));ta.rotation.x=-Math.PI/2;ta.position.set(tx,.012,tz);salle.add(ta)};
    for(const s of[-1,1]){cone(s*7.5*k,zS+1.5*k,-s*1.6*k,zS+.5*k,0,.75*k);cone(s*9*k,zS+2.5*k,-s*2.5*k,zS+3*k,Math.PI,.9*k);cone(s*(W/2+5),-D*.9,s*(W/2+1.2),-D*.55,Math.PI/2,.85*k)}
  }

  /* ---------- Estrade du duel ---------- */
  function construireDuel(k){
    vider(duel);
    const metal=new THREE.MeshStandardMaterial({color:0x14205A,roughness:.35,metalness:.5}),blanc=new THREE.MeshStandardMaterial({color:0xE8ECFF,roughness:.3,metalness:.2});
    const Rd=3.1*k,hD=.3*k;
    const di=new THREE.Mesh(new THREE.CylinderGeometry(Rd,Rd+.08*k,hD,64),new THREE.MeshStandardMaterial({color:0x0A1240,roughness:.45,metalness:.6}));di.position.y=hD/2;duel.add(di);
    const anneau=(r,y,e,ph,f)=>{const m=new THREE.Mesh(new THREE.TorusGeometry(r,e,8,96),luminaire(f,ph));m.rotation.x=Math.PI/2;m.position.y=y;duel.add(m)};
    anneau(Rd+.02*k,hD,.03*k,0,1.35);anneau(Rd*.62,hD+.01,.022*k,Math.PI,1.15);anneau(Rd+1.1*k,.02,.026*k,Math.PI/2,1.1);
    for(let i=0;i<2;i++){const h=hD/2*(i+1),m=new THREE.Mesh(new THREE.BoxGeometry(2.2*k,h,.45*k),metal);m.position.set(0,h/2,Rd+.2*k-i*.45*k);duel.add(m)}
    const arcF=(r1,r2,a)=>{const s=new THREE.Shape();s.absarc(0,0,r2,Math.PI/2-a,Math.PI/2+a,false);s.absarc(0,0,r1,Math.PI/2+a,Math.PI/2-a,true);return s};
    const ext=(sh,d,mat,y)=>{const m=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false,curveSegments:24}),mat);m.rotation.x=Math.PI/2;m.position.set(0,y,-1.5*k);duel.add(m)};
    ext(arcF(.95*k,1.3*k,.62),1.05*k,metal,hD+1.05*k);ext(arcF(.9*k,1.38*k,.66),.06*k,blanc,hD+1.11*k);ext(arcF(1.3*k,1.34*k,.6),.12*k,luminaire(1.3,0),hD+.62*k);
    for(const s of[-1,1]){
      const g=new THREE.Group();g.position.set(s*2.45*k,hD,.95*k);g.rotation.y=-s*.5;duel.add(g);
      const c=new THREE.Mesh(new THREE.CylinderGeometry(.42*k,.3*k,1.0*k,6),metal);c.position.y=.5*k;g.add(c);
      const t=new THREE.Mesh(new THREE.CylinderGeometry(.55*k,.48*k,.07*k,6),blanc);t.position.y=1.03*k;g.add(t);
      const l=new THREE.Mesh(new THREE.TorusGeometry(.5*k,.02*k,6,6),luminaire(1.4,s>0?Math.PI:0));l.rotation.x=Math.PI/2;l.rotation.z=Math.PI/6;l.position.y=1.0*k;g.add(l);
      const f=new THREE.Mesh(new THREE.BoxGeometry(.06*k,.7*k,.02*k),luminaire(1.2,s>0?Math.PI:0));f.position.set(0,.52*k,.39*k);f.rotation.x=-.12;g.add(f);
    }
    // Silhouettes stylisées, sans visage : l'animateur derrière sa console, un candidat à chaque pupitre.
    const corps=new THREE.MeshStandardMaterial({color:0x2A3160,roughness:.55,emissive:0x0A0F30});
    const pers=(x,z,ry,h)=>{const p=new THREE.Group();p.position.set(x,hD,z);p.rotation.y=ry;
      const b=new THREE.Mesh(new THREE.CapsuleGeometry(.22*k,h*.55*k,6,12),corps);b.position.y=h*.5*k;p.add(b);
      const t=new THREE.Mesh(new THREE.SphereGeometry(.15*k,16,12),corps);t.position.y=h*.98*k;p.add(t);duel.add(p)};
    pers(0,-1.2*k,0,1.85);pers(-2.68*k,.4*k,.5,1.8);pers(2.68*k,.4*k,-.5,1.74);
    const face=new THREE.SpotLight(0xFFF1DC,26*k*k,9*k,.5,.8,1.6);face.position.set(0,3.2*k,6*k);face.target.position.set(0,.6*k,-.4*k);duel.add(face,face.target);
    const contre=new THREE.PointLight(0x5A8CFF,18*k*k,8*k,1.6);contre.position.set(0,3*k,-3*k);duel.add(contre);
  }

  /* ---------- Grand écran : cadre fin violet, logo ---------- */
  const rr=(W,H,r)=>{const p=new THREE.Path(),x=-W/2,y=-H/2;p.moveTo(x+r,y);p.lineTo(x+W-r,y);p.quadraticCurveTo(x+W,y,x+W,y+r);p.lineTo(x+W,y+H-r);p.quadraticCurveTo(x+W,y+H,x+W-r,y+H);p.lineTo(x+r,y+H);p.quadraticCurveTo(x,y+H,x,y+H-r);p.lineTo(x,y+r);p.quadraticCurveTo(x,y,x+r,y);return p};
  let logoMat=null;
  {const w=6.2,h=2.8;
   const fo=new THREE.Shape(rr(w+.2,h+.2,.12).getPoints(48));fo.holes.push(new THREE.Path(rr(w+.01,h+.01,.05).getPoints(24)));
   const ca=new THREE.Mesh(new THREE.ExtrudeGeometry(fo,{depth:.04,bevelEnabled:true,bevelThickness:.02,bevelSize:.018,bevelSegments:4,curveSegments:16}),new THREE.MeshPhysicalMaterial({color:0x7B52E6,metalness:.65,roughness:.32,clearcoat:.3,clearcoatRoughness:.3,emissive:0x220E55}));ca.position.z=.03;
   const dos=new THREE.Mesh(new THREE.BoxGeometry(w+.16,h+.16,.08),new THREE.MeshStandardMaterial({color:0x0A0E2E,roughness:.6,metalness:.3}));dos.position.z=-.01;
   const c2=document.createElement('canvas');c2.width=1024;c2.height=512;const x=c2.getContext('2d'),g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,'#2353E0');g.addColorStop(1,'#0B1F8A');x.fillStyle=g;x.fillRect(0,0,1024,512);
   const rg=x.createRadialGradient(512,230,40,512,256,560);rg.addColorStop(0,'rgba(120,170,255,.35)');rg.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=rg;x.fillRect(0,0,1024,512);
   const ft=new THREE.CanvasTexture(c2);ft.colorSpace=THREE.SRGBColorSpace;
   const fond=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:ft}));fond.position.z=.06;
   logoMat=new THREE.MeshBasicMaterial({transparent:true,toneMapped:false,opacity:0});
   const logo=new THREE.Mesh(new THREE.PlaneGeometry(h*1.5,h*.75),logoMat);logo.position.z=.08;
   const li=new THREE.Shape(rr(w+.3,h+.3,.16).getPoints(48));li.holes.push(new THREE.Path(rr(w+.24,h+.24,.14).getPoints(48)));
   const lis=new THREE.Mesh(new THREE.ShapeGeometry(li,16),new THREE.MeshBasicMaterial({color:new THREE.Color(GC0.neon).multiplyScalar(1.15),toneMapped:false}));lis.position.z=-.03;
   ecran.add(dos,ca,fond,logo,lis);}
  // Logo de la langue de l'écran (même fichier que l'accueil : <img data-logo>, js/accueil.js).
  function chargerLogo(){
    const img=document.querySelector('img[data-logo]');if(!img)return;
    new THREE.TextureLoader().load(img.currentSrc||img.src,t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(logoMat.map)logoMat.map.dispose();logoMat.map=t;logoMat.opacity=1;logoMat.needsUpdate=true;rendre()});
  }

  /* ---------- Plateau : dalles, lignes, liseré, étiquettes posées au sol ---------- */
  let P=null; // {nx, ny, dalles[], lignes[], contours[], etiq: Map, sig}
  const matLigne=new THREE.MeshBasicMaterial({color:new THREE.Color(0xE9EDF8).multiplyScalar(.9),toneMapped:false});
  // Contour du joueur en cours et focus : juste sous le seuil de la lueur (1), pour un trait net presque sans halo (retour de Ced, 16/12).
  const matContour=new THREE.MeshBasicMaterial({color:new THREE.Color(0xF4F7FF).multiplyScalar(.97),toneMapped:false});
  const matFocus=new THREE.MeshBasicMaterial({color:new THREE.Color(0xF4F7FF).multiplyScalar(.97),toneMapped:false,transparent:true,opacity:.9});
  function construirePlateau(nx,ny){
    vider(plat);
    const W=nx*S,D=ny*S,hT=.12,top=hT/2,pos=i=>new THREE.Vector3((i%nx-(nx-1)/2)*S,0,(Math.floor(i/nx)-(ny-1)/2)*S);
    const metalS=new THREE.MeshStandardMaterial({color:0x0B1030,roughness:.35,metalness:.8});
    const lit=new THREE.Mesh(new THREE.BoxGeometry(W+.5,.1,D+.5),metalS);lit.position.y=-.07;plat.add(lit);
    const b=.14,hb=.1;
    for(const[x,z,lx,lz]of[[0,-D/2-b/2,W+2*b,b],[0,D/2+b/2,W+2*b,b],[-W/2-b/2,0,b,D],[W/2+b/2,0,b,D]]){const r=new THREE.Mesh(new THREE.BoxGeometry(lx,hb,lz),metalS);r.position.set(x,top-hb/2+.02,z);plat.add(r)}
    const geoD=new THREE.BoxGeometry(S,hT,S),dalles=[];
    for(let i=0;i<nx*ny;i++){const m=new THREE.Mesh(geoD,new THREE.MeshStandardMaterial({color:0x0B1548,roughness:.88,metalness:0,emissive:0x0B1548,emissiveIntensity:.06,envMapIntensity:.05}));
      m.position.copy(pos(i));m.userData={i,de:new THREE.Color(0x0B1548),vers:new THREE.Color(0x0B1548),t0:0,d:0,fond:Math.floor(i/nx)===0?.85:1};plat.add(m);dalles.push(m)}
    // Une barre par bord de la grille, dans l'ordre de GV.E (js/plateau.js : bords horizontaux, puis verticaux).
    const L=.032,lignes=[],contours=[];
    const barre=(x,z,lx,lz)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(lx,.004,lz),matLigne);m.position.set(x,top+.002,z);m.visible=false;plat.add(m);lignes.push(m);
      const c=new THREE.Mesh(new THREE.BoxGeometry(lx+(lx>lz?.03:0),.006,lz+(lz>lx?.03:0)).scale(lx>lz?1:1.5,1,lx>lz?1.5:1),matContour);c.position.set(x,top+.004,z);c.visible=false;plat.add(c);contours.push(c)};
    for(let y=0;y<=ny;y++)for(let x=0;x<nx;x++)barre((x-(nx-1)/2)*S,(y-ny/2)*S,S+L,L);
    for(let y=0;y<ny;y++)for(let x=0;x<=nx;x++)barre((x-nx/2)*S,(y-(ny-1)/2)*S,L,S+L);
    // Liseré violet : fin tube néon sur le rebord.
    const neon=new THREE.MeshBasicMaterial({color:new THREE.Color(0xA77BE0).multiplyScalar(.95),toneMapped:false}),rt=.016,yN=top+.02+rt*.6,o=b/2;
    for(const[x,z,len,rot]of[[0,-D/2-o,W+2*o,0],[0,D/2+o,W+2*o,0],[-W/2-o,0,D+2*o,1],[W/2+o,0,D+2*o,1]]){const t=new THREE.Mesh(new THREE.CylinderGeometry(rt,rt,len,12),neon);t.rotation.z=Math.PI/2;if(rot)t.rotation.y=Math.PI/2;t.position.set(x,yN,z);plat.add(t)}
    for(const sx of[-1,1])for(const sz of[-1,1]){const s=new THREE.Mesh(new THREE.SphereGeometry(rt,12,8),neon);s.position.set(sx*(W/2+o),yN,sz*(D/2+o));plat.add(s)}
    // Contour de la case qui a le focus clavier.
    const fg=new THREE.Group();for(const[x,z,lx,lz]of[[0,-S/2,S,.05],[0,S/2,S,.05],[-S/2,0,.05,S],[S/2,0,.05,S]]){const m=new THREE.Mesh(new THREE.BoxGeometry(lx*.7+(lx>lz?lx*.3:0),.008,lz*.7+(lz>lx?lz*.3:0)),matFocus);m.position.set(x,top+.006,z);fg.add(m)}
    fg.visible=false;plat.add(fg);
    P={nx,ny,W,D,top,pos,dalles,lignes,contours,focus:fg,etiq:new Map(),sig:''};
  }
  // Étiquette posée à plat sur la case, comme imprimée dans le sol.
  function etiquette(nom,lignes){
    const c=document.createElement('canvas'),k=2;c.width=512*k;c.height=256*k;const x=c.getContext('2d');x.scale(k,k);x.textAlign='center';x.textBaseline='middle';
    const ecrit=(t,y,px,poids,col)=>{x.font=poids+' '+px+'px Poppins, sans-serif';let p=px;while(x.measureText(t).width>470&&p>20){p-=2;x.font=poids+' '+p+'px Poppins, sans-serif'}
      x.shadowColor='rgba(3,6,30,.85)';x.shadowBlur=16;x.shadowOffsetY=4;x.lineJoin='round';x.lineWidth=p*.14;x.strokeStyle='rgba(6,12,52,.55)';x.strokeText(t,256,y);x.shadowColor='transparent';x.fillStyle=col;x.fillText(t,256,y)};
    const l=lignes.slice(0,2),h=96+l.length*58,y0=128-h/2;ecrit(nom,y0+46,96,700,'#FFFFFF');l.forEach((t,i)=>ecrit(t,y0+124+i*60,54,600,'#E4EBFF'));
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=R.capabilities.getMaxAnisotropy();t.userData.jetable=true;
    const m=new THREE.Mesh(new THREE.PlaneGeometry(S*.98,S*.49),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2}));
    m.rotation.x=-Math.PI/2;m.renderOrder=3;return m;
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
    if(!P||P.nx!==nx||P.ny!==ny)disposer(nx,ny);
    const now=performance.now();
    GV.zones.forEach((z,i)=>{const d=P.dalles[i];if(!d)return;const f=z.getAttribute('fill');if(!f||f===d.userData.f)return;
      const[dur,del]=lireTransition(z);d.userData.f=f;
      d.userData.de.copy(d.material.color).multiplyScalar(1/d.userData.fond);d.userData.vers.set(f);d.userData.t0=now+del;d.userData.d=dur;
      if(!dur){appliquer(d,1)}else anime()});
    GV.E.forEach((e,k)=>{const cl=e.el.getAttribute('class')||'';if(P.lignes[k])P.lignes[k].visible=/\b(fr|bd)\b/.test(cl);if(P.contours[k])P.contours[k].visible=e.ol.classList.contains('on')});
    // Étiquettes : une par texte de GV.gl (case d'origine de chaque joueur en lice), masquée tant que sa case est éteinte.
    const txt=[...GV.gl.querySelectorAll('text')].map(t=>({i:+t.getAttribute('data-i'),cache:t.style.opacity==='0',nom:(t.querySelector('.gn')||{}).textContent||'',lignes:[...t.querySelectorAll('.gc')].map(s=>s.textContent)}));
    const sig=txt.map(t=>t.i+'|'+t.nom+'|'+t.lignes.join('/')).join('§');
    if(sig!==P.sig){P.sig=sig;P.etiq.forEach(m=>{m.material.map.dispose();m.geometry.dispose();plat.remove(m)});P.etiq.clear();
      txt.forEach(t=>{const m=etiquette(t.nom,t.lignes);m.position.copy(P.pos(t.i));m.position.y=P.top+.004;plat.add(m);P.etiq.set(t.i,m)})}
    txt.forEach(t=>{const m=P.etiq.get(t.i);if(m)m.visible=!t.cache});
    const a=document.activeElement,fi=a&&a.closest&&a.closest('#gboard')&&a.getAttribute('data-i');
    if(fi!=null&&fi!==''&&P.dalles[+fi]){P.focus.visible=true;P.focus.position.copy(P.pos(+fi))}else P.focus.visible=false;
    rendre();
  }
  function appliquer(d,u){couleur.copy(d.userData.de).lerp(d.userData.vers,u);d.material.color.copy(couleur).multiplyScalar(d.userData.fond);d.material.emissive.copy(couleur)}
  let boucle=0;
  function anime(){if(boucle)return;boucle=requestAnimationFrame(pas)}
  function pas(now){boucle=0;let encore=false;
    for(const d of P.dalles){const u=d.userData;if(u.d===null)continue;if(!u.d){continue}
      const p=Math.min(1,Math.max(0,(now-u.t0)/u.d));appliquer(d,p*p*(3-2*p));if(p<1)encore=true;else u.d=0}
    rendre();if(encore)anime()}
  function disposer(nx,ny){
    const k=Math.max(nx,ny)/4,W=nx*S,D=ny*S,zS=-D/2-4.2*k;
    construirePlateau(nx,ny);construireDuel(k);construireSalle(W,D,zS,k);
    duel.position.z=zS;ecran.scale.setScalar(k);ecran.position.set(0,2.75*k,zS-3.3*k);
    P.k=k;P.zS=zS;cadrer();
  }
  // Vue des gradins : le plateau occupe environ la moitié basse de l'écran, l'estrade et le grand écran derrière.
  function cadrer(){
    if(!P)return;const asp=innerWidth/Math.max(1,innerHeight),fovH=2*Math.atan(Math.tan(THREE.MathUtils.degToRad(cam.fov/2))*asp);
    const d=Math.max((P.W*2.05)/(2*Math.tan(fovH/2)),P.D*2.05);
    cam.aspect=asp;cam.updateProjectionMatrix();cam.position.set(0,d*.5,d*.86+P.D*.2);cam.lookAt(0,1.15*P.k,-P.D*.36);
  }

  /* ---------- Rendu, affichage et clics ---------- */
  let attente=false,visible=false;
  function rendre(){if(!visible||attente)return;attente=true;requestAnimationFrame(()=>{attente=false;if(visible)comp.render()})}
  function taille(){const w=innerWidth,h=innerHeight;comp.setSize(w,h);bloom.setSize(w,h);cadrer();rendre()}
  addEventListener('resize',taille);
  const grid=document.getElementById('grid'),root=document.documentElement;
  function majVisible(){
    const v=!grid.hidden;if(v===visible)return;visible=v;root.classList.toggle('slc3d-grid',v);
    if(v){if(!logoMat.map)chargerLogo();recopier();taille()}
  }
  new MutationObserver(majVisible).observe(grid,{attributes:true,attributeFilter:['hidden']});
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
  document.fonts&&document.fonts.ready.then(()=>{if(P)P.sig='';plus()});
  S3.rendre=rendre;
  S3.plateau={recopier,focus:()=>P&&P.focus.visible?P.focus.position.clone():null,dalles:()=>P?P.dalles:[],etiquettes:()=>P?P.etiq:new Map(),lignes:()=>P?P.lignes:[],camera:cam,visible:()=>visible};
  majVisible();
}
// Générateur pseudo-aléatoire stable (étoiles identiques d'une partie à l'autre).
function pseudo(s){return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296}}
