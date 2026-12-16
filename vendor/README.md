# Bibliothèques copiées dans le dépôt

Le site reste 100 % statique (GitHub Pages, sans étape de build) : les bibliothèques sont copiées ici, déjà prêtes, plutôt que chargées depuis un CDN.

## three.js (story 14.1)
- `three.module.min.js` : three.js r187 (`three@0.187.0`), licence MIT (`LICENSE-three.txt`). Chargé par `js/scene3d.js` seulement quand la 3D est possible (jamais en mode allégé ni sur la régie).
- Le fichier contient aussi, depuis la story 14.2, les modules d'`examples/jsm` dont le plateau a besoin : `EffectComposer`, `RenderPass`, `UnrealBloomPass` (lueur des néons), `OutputPass` et `RoomEnvironment` (reflets des métaux). Ils s'importent du même fichier (`import {EffectComposer} from '../vendor/three.module.min.js'`).
- Fabrication, hors du dépôt (le paquet npm n'a pas de fichier minifié unique) :
  ```
  npm pack three@0.187.0 && mkdir x && tar -xzf three-0.187.0.tgz -C x
  cat > entree.js <<'FIN'
  export * from './x/package/build/three.module.js';
  export {EffectComposer} from './x/package/examples/jsm/postprocessing/EffectComposer.js';
  export {RenderPass} from './x/package/examples/jsm/postprocessing/RenderPass.js';
  export {UnrealBloomPass} from './x/package/examples/jsm/postprocessing/UnrealBloomPass.js';
  export {OutputPass} from './x/package/examples/jsm/postprocessing/OutputPass.js';
  export {RoomEnvironment} from './x/package/examples/jsm/environments/RoomEnvironment.js';
  FIN
  npx esbuild entree.js --bundle --minify --format=esm --legal-comments=none --alias:three=./x/package/build/three.module.js --outfile=three.module.min.js
  ```
  puis recopier le fichier ici, avec sa ligne de licence en tête, et la licence dans `LICENSE-three.txt`.
- Pour changer de version : refaire ces deux étapes, mettre à jour ce fichier et la ligne de licence, lancer toute la suite de tests.
