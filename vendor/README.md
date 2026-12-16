# Bibliothèques copiées dans le dépôt

Le site reste 100 % statique (GitHub Pages, sans étape de build) : les bibliothèques sont copiées ici, déjà prêtes, plutôt que chargées depuis un CDN.

## three.js (story 14.1)
- `three.module.min.js` : three.js r187 (`three@0.187.0`), licence MIT (`LICENSE-three.txt`). Chargé par `js/scene3d.js` seulement quand la 3D est possible (jamais en mode allégé ni sur la régie).
- Le paquet npm ne fournit plus de fichier minifié unique (`three.module.js` importe `three.core.js`). Fabrication, hors du dépôt :
  ```
  npm pack three@0.187.0 && tar -xzf three-0.187.0.tgz
  npx esbuild package/build/three.module.js --bundle --minify --format=esm --legal-comments=none --outfile=three.module.min.js
  ```
  puis recopier le fichier ici, avec sa ligne de licence en tête, et la licence dans `LICENSE-three.txt`.
- Pour changer de version : refaire ces deux étapes, mettre à jour ce fichier et la ligne de licence, lancer toute la suite de tests.
