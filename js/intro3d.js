// Sur le carreau v2 : intro « Allumage » en 3D (story 14.8, epic E14).
/* Importé par js/scene3d.js une fois la scène prête (jamais en mode allégé, avec prefers-reduced-motion ni sur la régie :
   l'intro v1 d'intro.js reste alors en place, à l'identique). intro.js garde tout le reste : boutons « Son » et
   « Passer l'intro », musique, synchro de l'image sur la musique, fin. Il appelle SLC3D.intro :
   - charger({perso, hote, main, logo}) : construit la scène et charge les photos ; promesse rejetée si une image manque
     (intro.js passe alors à l'intro v1) ;
   - debut() : affiche le canvas par-dessus le jeu (html.slc3d-intro) et met en pause le rendu du plateau ;
   - image(t) : dessine l'intro au temps t du générique (tout se calcule à partir de t) ;
   - fin() : rend le canvas au plateau et libère la scène de l'intro.
   Maquette validée par Ced le 17/12/2026 : https://claude.ai/artifact/8oD7BMUDWci8qJFJuL7Y3W (rendu « photo »).

   Mise en scène « Traversée » (story 5.7), mêmes repères du générique : salle dans le noir, 20 candidats en photo, un
   par case d'un sol de 4 × 5, posés en décalage (certains dans le couloir) ; la famille de Ced en caméo sur le rebord ;
   le bord violet et le 1er rang s'allument sur le coup d'entrée (1,56 s), les autres rangs sur les coups de 2, 3, 4 et
   5 s, relance à 5,43 s. La caméra serpente dans le couloir jusqu'à l'animateur (photo, une par pose, sans halo),
   allumé à 9,06 s, qui change de pose sur les coups ; elle passe à côté de lui (12,1 à 15,9 s) et arrive face au
   grand écran ; logo en fondu dès 14,5 s, plein sur le coup final (16,06 s), puis rebonds sur les échos.
   Story 14.11 : l'animateur a pour tête un carreau du plateau (js/carreau3d.js), qui se fissure à partir de 12,15 s. */
export function monter(S3){
  const THREE=S3.THREE,R=S3.renderer,root=document.documentElement;
  // Repères du générique (generique.mp3, mêmes valeurs qu'intro.js).
  const T={ROWS:[1.56,2.05,3.05,4.05,5.06],RELANCE:5.43,HOST:9.06,POSES:[[9.06,1],[10.05,2],[10.81,4],[11.81,3]], // host-1 menton, 2 bras ouvert, 4 pointe le public, 3 présente l'écran
    ACC:[10.81,11.81],ARRET:12.1,ROLL:13.06,PEN:[14,15.5],LOGO:14.5,HIT:16.06,ECHO:[16.56,17.06,17.55,18.05,18.55,19.05,19.55]};
  // Sol de l'intro : 4 colonnes × 5 rangs ; f = 0 : rang de devant.
  const nx=4,ny=5,S=1.5,W=nx*S,D=ny*S,k=1,zS=-D/2-4.2,hT=.12,top=hT/2,hD=.3,zHost=zS+2.4;
  const zRang=f=>D/2-S/2-f*S;
  let I=null; // la scène de l'intro, construite à la demande et libérée à la fin

  function construire(src){
    const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(36,1,.05,200);
    scene.background=new THREE.Color(0x03040E);scene.fog=new THREE.Fog(0x03040E,30,70);
    {const pm=new THREE.PMREMGenerator(R);scene.environment=pm.fromScene(new THREE.RoomEnvironment(),.04).texture;scene.environmentIntensity=.2;pm.dispose()}
    const comp=new THREE.EffectComposer(R,new THREE.WebGLRenderTarget(1,1,{samples:4,type:THREE.HalfFloatType}));
    comp.addPass(new THREE.RenderPass(scene,cam));const bloom=new THREE.UnrealBloomPass(new THREE.Vector2(1,1),.45,.3,1.0);comp.addPass(bloom);comp.addPass(new THREE.OutputPass());
    const hemi=new THREE.HemisphereLight(0x8FA8FF,0x0A0F30,.5),dirL=new THREE.DirectionalLight(0xffffff,1);dirL.position.set(0,12,8);scene.add(hemi,dirL);
    const BLEU=new THREE.Color(0x3D7BFF),OR=new THREE.Color(0xFFB938);
    const teinte=(ph,c=new THREE.Color())=>{const v=.5+.5*Math.sin(ph),e=v*v*(3-2*v);return c.copy(BLEU).lerp(OR,e)};
    const LUM=[],luminaire=(f,ph)=>{const m=new THREE.MeshBasicMaterial({color:teinte(ph).multiplyScalar(f),toneMapped:false});LUM.push({c:m.color,ph,f});return m};
    const halo=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);
      g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
    const faisceauMat=col=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{teinte:{value:col}},
      vertexShader:'varying vec2 vUv;varying vec3 vN;varying vec3 vV;void main(){vUv=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
      fragmentShader:'uniform vec3 teinte;varying vec2 vUv;varying vec3 vN;varying vec3 vV;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){float bord=pow(abs(dot(normalize(vN),normalize(vV))),2.2);float lon=pow(vUv.y,1.6)*.85+.15*smoothstep(0.,.25,vUv.y);vec3 c=teinte*bord*lon+(h(gl_FragCoord.xy)-.5)/255.;gl_FragColor=vec4(max(c,0.),1.);}'});
    const cone=(haut,bas,rayon,col)=>{const d=bas.clone().sub(haut),h=d.length();d.normalize();
      const m=new THREE.Mesh(new THREE.ConeGeometry(rayon,h,48,16,true),faisceauMat(col));m.position.copy(haut).addScaledVector(d,h/2);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,-1,0),d);scene.add(m);return m};

    /* ---------- Salle, estrade et grand écran (mêmes formes que js/salle3d.js) ---------- */
    let POINTS,ECRAN;
    {
      const gr=new THREE.GridHelper(90,90,0x1B2A78,0x101A52);gr.position.y=-.02;scene.add(gr);
      {const n=900,p=new Float32Array(n*3),rg=pseudo(7);for(let i=0;i<n;i++){const th=rg()*Math.PI*2,ph=rg()*1.1,r=75;p.set([r*Math.sin(ph)*Math.cos(th),r*Math.cos(ph),r*Math.sin(ph)*Math.sin(th)-15],i*3)}
       const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));scene.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xDDE6FF,size:.16,fog:false})))}
      const zMur=zS-5.4*k,Rm=W*.5+9*k,arc=1.25,haut=8*k;
      const mg=new THREE.Mesh(new THREE.CylinderGeometry(Rm,Rm,haut,64,1,true,Math.PI-arc,arc*2),new THREE.MeshStandardMaterial({color:0x050820,roughness:.95,side:THREE.BackSide}));mg.position.set(0,haut/2,zMur+Rm);scene.add(mg);
      const cols=70,rangs=11,pts=new THREE.InstancedMesh(new THREE.SphereGeometry(.045*k,8,6),new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false}),cols*rangs),mt=new THREE.Matrix4();let n=0;
      for(let r=0;r<rangs;r++)for(let c=0;c<cols;c++){const a=Math.PI-arc+.04+(c+(r%2)*.5)/cols*(arc*2-.08);mt.makeTranslation(Math.sin(a)*(Rm-.15),1.4*k+r*.55*k,zMur+Rm+Math.cos(a)*(Rm-.15));pts.setMatrixAt(n,mt);pts.setColorAt(n,teinte(c/cols*Math.PI*2));n++}
      scene.add(pts);POINTS={m:pts,cols};
      const bg=new THREE.BoxGeometry(.12*k,3.2*k,.12*k);
      for(const s of[-1,1])for(let g=0;g<3;g++)for(let b=0;b<3;b++){const m=new THREE.Mesh(bg,luminaire(2.2,g*1.3+(s>0?Math.PI:0)));m.position.set(s*(W/2+3.2+g*2.6*k)+s*b*.32*k,2.6*k,zS+1.5*k-g*2.4*k+b*.18*k);m.rotation.y=s*-.5;scene.add(m)}
      const mur=new THREE.MeshStandardMaterial({color:0x060A24,roughness:.9});
      for(const s of[-1,1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(30,haut),mur);m.position.set(s*(W/2+9*k),haut/2,zS+2);m.rotation.y=-s*Math.PI/2.6;scene.add(m)}
      const proj=(x,z,tx,tz,ph,l)=>{const c=teinte(ph).multiplyScalar(.34);LUM.push({c,ph,f:.34});const ht=new THREE.Vector3(x,9.5*k,z);cone(ht,new THREE.Vector3(tx,0,tz),l,c);
        const sm=new THREE.SpriteMaterial({map:halo,color:teinte(ph).multiplyScalar(1.6),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});LUM.push({c:sm.color,ph,f:1.6});
        const sp=new THREE.Sprite(sm);sp.scale.setScalar(1.1*k);const d=new THREE.Vector3(tx,0,tz).sub(ht).normalize();sp.position.copy(ht).addScaledVector(d,.25*k);scene.add(sp)};
      for(const s of[-1,1]){proj(s*7.5*k,zS+1.5*k,-s*1.6*k,zS+.5*k,0,.75*k);proj(s*9*k,zS+2.5*k,-s*2.5*k,zS+3*k,Math.PI,.9*k);proj(s*(W/2+5),-D*.6,s*(W/2+1.2),-D*.3,Math.PI/2,.85*k);proj(s*(W/2+5),D*.15,s*(W/2+1.2),D*.3,Math.PI*1.5,.85*k)}
      const Rd=3.1*k,duel=new THREE.Group();duel.position.z=zS;scene.add(duel);
      const di=new THREE.Mesh(new THREE.CylinderGeometry(Rd,Rd+.08*k,hD,64),new THREE.MeshStandardMaterial({color:0x0A1240,roughness:.45,metalness:.6}));di.position.y=hD/2;duel.add(di);
      for(const[r,y,e,ph,f]of[[Rd+.02,hD,.03,0,1.35],[Rd*.62,hD+.01,.022,Math.PI,1.15],[Rd+1.1,.02,.026,Math.PI/2,1.1]]){const m=new THREE.Mesh(new THREE.TorusGeometry(r,e,8,96),luminaire(f,ph));m.rotation.x=Math.PI/2;m.position.y=y;duel.add(m)}
      const rr=(w,h,r)=>{const p=new THREE.Path(),x=-w/2,y=-h/2;p.moveTo(x+r,y);p.lineTo(x+w-r,y);p.quadraticCurveTo(x+w,y,x+w,y+r);p.lineTo(x+w,y+h-r);p.quadraticCurveTo(x+w,y+h,x+w-r,y+h);p.lineTo(x+r,y+h);p.quadraticCurveTo(x,y+h,x,y+h-r);p.lineTo(x,y+r);p.quadraticCurveTo(x,y,x+r,y);return p};
      const ecran=new THREE.Group();ecran.position.set(0,2.75*k,zS-3.3*k);scene.add(ecran);const w=6.2,h=2.8;
      const fo=new THREE.Shape(rr(w+.2,h+.2,.12).getPoints(48));fo.holes.push(new THREE.Path(rr(w+.01,h+.01,.05).getPoints(24)));
      const ca=new THREE.Mesh(new THREE.ExtrudeGeometry(fo,{depth:.04,bevelEnabled:true,bevelThickness:.02,bevelSize:.018,bevelSegments:4,curveSegments:16}),new THREE.MeshPhysicalMaterial({color:0x7B52E6,metalness:.65,roughness:.32,clearcoat:.3,emissive:0x220E55}));ca.position.z=.03;
      const c2=document.createElement('canvas');c2.width=1024;c2.height=512;const x=c2.getContext('2d'),g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,'#2353E0');g.addColorStop(1,'#0B1F8A');x.fillStyle=g;x.fillRect(0,0,1024,512);
      const ft=new THREE.CanvasTexture(c2);ft.colorSpace=THREE.SRGBColorSpace;
      const fondMat=new THREE.MeshBasicMaterial({map:ft}),fond=new THREE.Mesh(new THREE.PlaneGeometry(w,h),fondMat);fond.position.z=.06;
      const logoMat=new THREE.MeshBasicMaterial({transparent:true,toneMapped:false,opacity:0}),logo=new THREE.Mesh(new THREE.PlaneGeometry(h*1.5,h*.75),logoMat);logo.position.z=.1;
      const li=new THREE.Shape(rr(w+.3,h+.3,.16).getPoints(48));li.holes.push(new THREE.Path(rr(w+.24,h+.24,.14).getPoints(48)));
      const lisMat=new THREE.MeshBasicMaterial({color:0xC07BFF,toneMapped:false}),lis=new THREE.Mesh(new THREE.ShapeGeometry(li,16),lisMat);lis.position.z=-.03;
      const dos=new THREE.Mesh(new THREE.BoxGeometry(w+.16,h+.16,.08),new THREE.MeshStandardMaterial({color:0x0A0E2E,roughness:.6}));
      ecran.add(dos,ca,fond,logo,lis);
      ECRAN={g:ecran,logo,logoMat,fondMat,lisMat,w,h};
    }

    /* ---------- Sol : dalles sombres qui s'allument rang par rang, bord violet, lignes blanches ---------- */
    const dalles=[];let NEON,LIGNES;
    {const metalS=new THREE.MeshStandardMaterial({color:0x0B1030,roughness:.35,metalness:.8});
     const lit=new THREE.Mesh(new THREE.BoxGeometry(W+.5,.1,D+.5),metalS);lit.position.y=-.07;scene.add(lit);
     const geo=new THREE.BoxGeometry(S,hT,S);
     for(let f=0;f<ny;f++)for(let c=0;c<nx;c++){const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:0x2457D6,roughness:.88,emissive:0x2457D6,emissiveIntensity:.45,envMapIntensity:.05}));
       m.position.set((c-(nx-1)/2)*S,0,zRang(f));m.userData={f};scene.add(m);dalles.push(m)}
     const b=.14,X=W/2+b/2,Z=D/2+b/2,y=top+.03,cp=new THREE.CurvePath(),q=[[-X,-Z],[X,-Z],[X,Z],[-X,Z],[-X,-Z]].map(([a,z])=>new THREE.Vector3(a,y,z));
     for(let i=0;i<4;i++)cp.add(new THREE.LineCurve3(q[i],q[i+1]));
     NEON=new THREE.MeshBasicMaterial({color:0x000000,toneMapped:false});scene.add(new THREE.Mesh(new THREE.TubeGeometry(cp,400,.02,8,false),NEON));
     const p=[];for(let c=0;c<=nx;c++)p.push((c-nx/2)*S,top+.004,-D/2,(c-nx/2)*S,top+.004,D/2);for(let f=0;f<=ny;f++)p.push(-W/2,top+.004,f*S-D/2,W/2,top+.004,f*S-D/2);
     const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
     LIGNES=new THREE.LineBasicMaterial({color:0x000000,transparent:true,toneMapped:false});scene.add(new THREE.LineSegments(g,LIGNES))}

    /* ---------- Personnages : photos découpées, posées debout sur les cases, tournées vers la caméra ---------- */
    const FS=`uniform sampler2D map;uniform float uLight,uFlash;uniform vec3 uAmb;varying vec2 vUv;
      void main(){vec4 c=texture2D(map,vUv);float a=(c.a-.5)/max(fwidth(c.a),1e-4)+.5;if(a<.01)discard;
        vec3 col=gl_FrontFacing?c.rgb*(uAmb+uLight):vec3(.012,.016,.04);gl_FragColor=vec4(col+vec3(1.,.97,.92)*uFlash*c.a*.35,clamp(a,0.,1.));}`;
    const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
    const gCarte=new THREE.PlaneGeometry(1,1);gCarte.translate(0,.5,0);
    const ombreTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(0,0,0,.75)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
    const carte=taille=>{
      const u={map:{value:null},uLight:{value:0},uFlash:{value:0},uAmb:{value:new THREE.Color(.012,.016,.04)}};
      const m=new THREE.Mesh(gCarte,new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:FS,side:THREE.DoubleSide,alphaToCoverage:true}));
      const g=new THREE.Group();g.add(m);
      const o=new THREE.Mesh(new THREE.PlaneGeometry(1,.45),new THREE.MeshBasicMaterial({map:ombreTex,transparent:true,depthWrite:false,opacity:0}));o.rotation.x=-Math.PI/2;o.position.y=.003;o.renderOrder=4;g.add(o);
      scene.add(g);return{g,m,u,o,taille,cap:0}};
    const habiller=(p,t)=>{p.u.map.value=t;const asp=t.image.width/t.image.height;p.m.scale.set(p.taille*asp,p.taille,1);p.o.scale.set(p.taille*asp*1.2,1,1)};
    const LD=new THREE.TextureLoader(),TEX=[];
    const tex=url=>new Promise((ok,ko)=>LD.load(url,t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;TEX.push(t);ok(t)},undefined,()=>ko(new Error('image '+url))));
    // Trajet de la caméra : une courbe douce qui serpente dans le couloir et revient au centre avant l'estrade.
    const xCouloir=z=>.42*Math.sin(.95*z+.6)*Math.min(1,Math.max(0,(z+2.2)/1.6));
    // Placement de la maquette validée (tirage stable) : un par case, en décalage, à au moins 0,58 m du trajet de la caméra.
    const CAND=[];{
      const rg=pseudo(91),noms=[...Array(20)].map((_,i)=>'perso-'+String(i+1).padStart(2,'0'));
      for(let i=noms.length-1;i>0;i--){const j=Math.floor(rg()*(i+1));[noms[i],noms[j]]=[noms[j],noms[i]]}
      const pos=[];let h=0;
      const libre=(x,z)=>Math.abs(x-xCouloir(z))>.58&&pos.every(p=>Math.hypot(p[0]-x,p[1]-z)>.62);
      for(let f=0;f<ny;f++)for(let c=0;c<nx;c++){let x,z,n=0;
        do{x=(c-(nx-1)/2)*S+(rg()-.5)*.6;z=zRang(f)+(rg()-.5)*.7;
          if((c===1||c===2)&&rg()<.5)x=xCouloir(z)+(c===1?-1:1)*(.6+rg()*.2); // dans le couloir, à côté du trajet
          n++}while(!libre(x,z)&&n<80);
        pos.push([x,z,f,src.perso(noms[h++]),1.72*(.97+rg()*.1)])}
      // La famille en caméo, debout sur le rebord du sol.
      for(const[f,s,nm,hm]of[[1,-1,'famille-ben',1.62],[1,1,'famille-emi',1.62],[3,1,'famille-kt',1.62],[3,-1,'famille-oli',1.5]])pos.push([s*(W/2+.42),zRang(f)+(rg()-.5)*.4,f,src.perso(nm),hm]);
      for(const[x,z,f,url,hm]of pos){const p=carte(hm);p.f=f;p.ph=rg()*6.28;p.g.position.set(x,top,z);p.url=url;
        const col=new THREE.Color(0,0,0);cone(new THREE.Vector3(x*.92,6.5,z-.5),new THREE.Vector3(x,top,z),.6,col);p.coneCol=col;CAND.push(p)}
    }
    const HOST=carte(1.8);HOST.g.position.set(0,hD,zHost);
    // Tête au carré (story 14.11), et main de la pose « menton » redessinée par-dessus le carreau.
    const TETE=S3.monterCarreau(THREE,HOST.g),MAIN=new THREE.Mesh(gCarte,HOST.m.material.clone());
    MAIN.material.uniforms.uAmb.value=HOST.u.uAmb.value;MAIN.material.depthTest=false;MAIN.renderOrder=6;MAIN.visible=false;HOST.g.add(MAIN);
    const hostCol=new THREE.Color(0,0,0);cone(new THREE.Vector3(0,7.5,zHost+.6),new THREE.Vector3(0,hD,zHost),.95,hostCol);
    const tourner=(p,lim)=>{const g=p.g.position;p.g.rotation.y=Math.max(-lim,Math.min(lim,Math.atan2(cam.position.x-g.x,cam.position.z-g.z)))};
    const pret=Promise.all([Promise.all(CAND.map(p=>tex(p.url))),Promise.all([1,2,3,4].map(i=>tex(src.hote(i)))),tex(src.logo),tex(src.main)])
      .then(([cands,poses,lg,mn])=>{MAIN.material.uniforms.map.value=mn;CAND.forEach((p,i)=>habiller(p,cands[i]));HOST.tx=poses;ECRAN.logoMat.map=lg;ECRAN.logoMat.needsUpdate=true});

    /* ---------- Caméra : traversée du couloir, arrêt sur l'animateur, passage sur son côté, face à l'écran ---------- */
    const CIBLE=new THREE.Vector3(),tmp=new THREE.Vector3();
    const bez=(a,b,c,d,u,o)=>{const v=1-u;return o.set(0,0,0).addScaledVector(a,v*v*v).addScaledVector(b,3*v*v*u).addScaledVector(c,3*v*u*u).addScaledVector(d,u*u*u)};
    function camera(t){
      const asp=innerWidth/Math.max(1,innerHeight),fov0=36,th=Math.tan(THREE.MathUtils.degToRad(fov0/2))*asp;
      const z0=zRang(0)+(S/2+.45)/th,y0=1.55; // départ serré : le 1er rang au bord du cadre
      const torse=new THREE.Vector3(0,hD+1.2,zHost),ecr=ECRAN.g.position;
      const pA=new THREE.Vector3(0,1.62,zHost+2.7),pB=new THREE.Vector3(0,1.64,zHost+2.35);
      let fov=fov0;
      if(t<T.ARRET){
        // Traversée (0,4 → 10,6 s), puis léger rapprochement jusqu'à l'arrêt.
        const q=on(t,.4,10.2),u=(1-Math.cos(Math.PI*Math.pow(q,1.25)))/2,w=ease(on(t,10.6,1.5));
        const zc=z0+(pA.z-z0)*u;cam.position.set(xCouloir(zc),y0+(pA.y-y0)*u,zc).lerp(pB,w);
        CIBLE.set(xCouloir(zc-1.6)*1.4,1.35,zS-3).lerp(torse,ease(on(t,6.5,3.2)));
      }else{
        // Un seul mouvement lent à hauteur de visage : il sort du cadre par le côté, on arrive face à l'écran ; le champ
        // s'élargit pour que l'écran tienne dans l'image (la caméra est forcément derrière l'animateur, donc assez près).
        const u=eio(on(t,T.ARRET,15.9-T.ARRET)),pD=new THREE.Vector3(0,ecr.y,zHost-.7);
        bez(pB,new THREE.Vector3(.9,1.7,zHost+1.5),new THREE.Vector3(1.7,2.35,zHost-.15),pD,u,cam.position);
        CIBLE.copy(torse).lerp(tmp.copy(ecr).add(new THREE.Vector3(0,-.05,0)),eio(on(t,12.4,3.3)));
        const dist=pD.z-ecr.z,fh=2*Math.atan(ECRAN.w*1.14/2/dist),fv=Math.min(75,THREE.MathUtils.radToDeg(2*Math.atan(Math.tan(fh/2)/asp)));
        fov=fov0+(Math.max(fov0,fv)-fov0)*eio(on(t,13,2.9));
        cam.position.y+=Math.sin((t-T.HIT)*.6)*.03*on(t,T.HIT,2);
      }
      if(cam.fov!==fov||cam.aspect!==asp){cam.fov=fov;cam.aspect=asp;cam.updateProjectionMatrix()}
      cam.lookAt(CIBLE);
    }

    /* ---------- Une image au temps t ---------- */
    const BLANC=new THREE.Color(1,.97,.92),cT=new THREE.Color();
    function image(t){
      const rang=T.ROWS.map(b=>on(t,b,.18)),flashR=T.ROWS.map(b=>pop(t,b,7)),nbR=rang.reduce((a,b)=>a+b,0)/ny,hote=on(t,T.HOST,.15);
      const acc=Math.max(...T.ACC.map(b=>pop(t,b,6)),.7*pop(t,T.RELANCE,6)),poseP=Math.max(0,...T.POSES.map(([b])=>pop(t,b,9)));
      let echo=0;[T.HIT,...T.ECHO].forEach((b,n)=>{echo=Math.max(echo,pop(t,b,6)*(1-n*.12))});
      let pen=on(t,T.PEN[0],.7)*(1-.35*on(t,T.PEN[1],.5));pen*=1-on(t,T.HIT,.12);
      const roll=on(t,T.ROLL,.8)*(1-on(t,T.PEN[0],.6));
      let sal=(.03+.42*nbR+.15*hote+.3*roll)*(1-.8*pen);if(t>=T.HIT)sal=Math.max(sal,.55+.45*on(t,T.HIT,.1));
      const eclat=Math.max(acc*.9,echo,.4*roll*(.5+.5*Math.sin(t*28)));
      // Salle : lumières qui passent du bleu à l'or, mur de points.
      const w=t*.7;for(const L of LUM)teinte(L.ph+w,L.c).multiplyScalar(L.f*sal*(1+eclat*.8));
      {const{m,cols}=POINTS;for(let i=0;i<m.count;i++){const r=Math.floor(i/cols);teinte((i%cols)/(cols-1)*Math.PI*2+w,cT).multiplyScalar(1.25*sal*(1+eclat*.6)*(t<T.HIT?1:.85+.15*Math.sin(r*.9-t*4)));m.setColorAt(i,cT)}m.instanceColor.needsUpdate=true}
      hemi.intensity=.08+.42*sal;dirL.intensity=.1+.9*sal;
      // Sol : rangs allumés avec un éclair, pénombre, rebonds sur les échos ; bord violet allumé avec le 1er rang.
      const dim=1-.7*pen;
      dalles.forEach(d=>{const f=d.userData.f,b=(.05+.95*rang[f])*dim*(1+.35*echo);
        d.material.color.setHex(0x2457D6).multiplyScalar((f===0?.85:1)*b);d.material.emissive.setHex(0x2457D6).multiplyScalar(b).add(cT.copy(BLANC).multiplyScalar(flashR[f]*.5+echo*.18))});
      NEON.color.setHex(0xA77BE0).multiplyScalar(1.2*rang[0]*dim*(1+flashR[0]*1.5+echo*.8));
      LIGNES.color.setHex(0xE9EDF8);LIGNES.opacity=.85*nbR*dim;
      // Personnages : lumière de leur rang, projecteur discret, ombre au sol, légère respiration.
      const rel=pop(t,T.RELANCE,5);
      CAND.forEach(p=>{const l=rang[p.f],v=l*(1-.55*pen)+flashR[p.f]*.15;
        p.u.uLight.value=v*(1+eclat*.35+rel*.3);p.u.uFlash.value=flashR[p.f]*.18;
        p.coneCol.setRGB(.35,.5,1).multiplyScalar(.07*v*(1+eclat*.5+rel));p.o.material.opacity=.8*l;
        p.m.position.y=.004*Math.sin(t*2.1+p.ph);tourner(p,.75)});
      // Animateur : allumé à 9,06 s, une photo par pose, changée sur les coups ; pas de halo.
      {const v=hote*(1-.5*pen);HOST.u.uLight.value=v*1.1*(1+poseP*.4);HOST.u.uFlash.value=poseP*.25;
       hostCol.setRGB(1,.85,.6).multiplyScalar(.05*v);HOST.o.material.opacity=.8*hote;
       let n=0;T.POSES.forEach(([b],i)=>{if(t>=b)n=i});const q=T.POSES[n][1];if(HOST.tx&&HOST.cap!==q){HOST.cap=q;habiller(HOST,HOST.tx[q-1])}tourner(HOST,.5);
       TETE.image(t,HOST.cap,HOST.u.uLight.value,poseP);
       MAIN.visible=HOST.cap===1&&t>=T.HOST; // pas avant l'allumage : sans test de profondeur, elle passerait devant les candidats
       MAIN.scale.copy(HOST.m.scale);MAIN.material.uniforms.uLight.value=HOST.u.uLight.value;MAIN.material.uniforms.uFlash.value=HOST.u.uFlash.value}
      // Grand écran : fond qui s'éclaire avec la salle, logo en fondu dès 14,5 s, plein sur le coup final, rebonds.
      ECRAN.fondMat.color.setScalar(.1+.55*Math.max(sal,hote*.8));
      ECRAN.logoMat.opacity=ECRAN.logoMat.map?on(t,T.LOGO,1.5)*.55+on(t,T.HIT,.08)*.45:0;
      ECRAN.logo.scale.setScalar(.92+.08*on(t,T.LOGO,1.56)+.06*echo);ECRAN.logoMat.color.setScalar(1+.5*pop(t,T.HIT,5));
      ECRAN.lisMat.color.setHex(0xC07BFF).multiplyScalar(.2+1.1*sal*(1+eclat*.8));
      bloom.strength=.45+1.0*pop(t,T.HIT,5)+.3*echo+.25*acc;
      camera(t);comp.render();
    }
    const taille=()=>{const w=innerWidth,h=innerHeight;comp.setSize(w,h);bloom.setSize(w,h)};
    return{scene,comp,image,taille,pret,TEX,liberer:TETE.liberer,etat:()=>({tete:TETE.etat(),cam:cam.position.toArray(),logo:ECRAN.logoMat.opacity,pose:HOST.cap,
      lum:CAND.map(p=>p.u.uLight.value),cartes:CAND.length})};
  }

  function liberer(){
    if(!I)return;removeEventListener('resize',I.taille);
    I.scene.traverse(o=>{if(o.geometry)o.geometry.dispose();for(const m of[].concat(o.material||[])){if(m.map)m.map.dispose();m.dispose()}});
    I.TEX.forEach(t=>t.dispose());I.liberer();if(I.scene.environment)I.scene.environment.dispose();I.comp.dispose();I=null;
  }
  S3.intro={
    charger(src){liberer();try{I=construire(src)}catch(e){I=null;return Promise.reject(e)}return I.pret.catch(e=>{liberer();throw e})},
    debut(){if(!I)return;S3.introActive=true;root.classList.add('slc3d-intro');I.taille();addEventListener('resize',I.taille)},
    image(t){if(I)I.image(t)},
    fin(){root.classList.remove('slc3d-intro');S3.introActive=false;liberer();S3.rendre()},
    etat:()=>I?I.etat():null};
}
const clamp=v=>Math.max(0,Math.min(1,v)),on=(t,b,d)=>clamp((t-b)/d),pop=(t,b,k)=>t>=b?Math.exp(-(t-b)*k):0;
const eio=u=>u<=0?0:u>=1?1:u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2,ease=u=>{u=clamp(u);return u*u*(3-2*u)};
function pseudo(s){return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296}}
