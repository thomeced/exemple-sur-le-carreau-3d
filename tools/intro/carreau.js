/* Faces de la tête au carré (story 14.11), exportées de js/carreau3d.js vers tools/intro/sources/carreau-1..5.webp pour
   l'intro v1. À relancer si les dessins changent, avant tools/intro/calques.py.
   Lancer depuis la racine du dépôt :   node tools/intro/carreau.js   (Playwright vient de l'environnement) */
const fs=require('fs'),path=require('path'),{lancer}=require('../../tests/serveur.js');
lancer('carreau',async env=>{
  const p=await env.page('faces');await p.goto(env.url+'credits.html');
  for(const k of [1,2,3,4,5]){ // face 1 à 5 : une par pose de la v1 (5 : fissuré)
    const u=await p.evaluate(async k=>(await import('./js/carreau3d.js')).dessiner(k).toDataURL('image/webp',.92),k);
    fs.writeFileSync(path.join(__dirname,'sources','carreau-'+k+'.webp'),Buffer.from(u.split(',')[1],'base64'));
  }
});
