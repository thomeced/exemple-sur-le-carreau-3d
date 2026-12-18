# Avatars 3D des candidats (Blender)

Outil exploratoire (piste de l'epic 14) : construit un candidat en 3D à partir de la base humaine
Quaternius, l'habille par script, rend des images d'aperçu et exporte un `.glb` pour Three.js.
Rien dans le jeu ne l'utilise encore. Suivi de la piste : `plans/avatars-3d-blender.md` (projet claude.ai).

## Prérequis
- Le pack **Quaternius « Universal Base Characters »** (version gratuite Standard, licence CC0),
  pas dans le dépôt : <https://quaternius.itch.io/universal-base-characters>. Dézipper le dossier
  `Universal Base Characters[Standard]` **à côté de ce script** (il est ignoré par Git), ou donner son
  chemin dans la variable `QUATERNIUS_PACK` ou dans la fiche (`"pack"`).
- **Blender 5** installé, ou le module Python `bpy` (`pip install bpy`, Python 3.13).

## Lancer
```bash
# avec Blender installé (Windows : chemin complet de blender.exe si besoin)
blender -b -P candidat_blender.py -- fiches/amy.json

# avec le module bpy
python3 candidat_blender.py fiches/amy.json
```
Résultat dans `sortie/<nom de la fiche>/` (ignoré par Git) : `face.png`, `trois_quarts.png`,
`visage.png`, `candidat.blend` et le `.glb`. Environ 20 à 60 s selon la machine.

## La fiche
| Champ | Valeurs |
|---|---|
| `g` | `f` ou `h` (base femme ou homme) |
| `peau`, `cheveuxC`, `haut`, `bas` | couleurs `#rrggbb` |
| `cheveux` | une coupe du pack (`Hair_Long`, `Hair_Buns`, `Hair_BuzzedFemale`, `Hair_Buzzed`, `Hair_SimpleParted`) ou `chignon_boucle` (sur mesure) |
| `hautType` | `tshirt`, `chemise` (ceinture, col, boutons), `tunique`, `pull` (poignets, col rond) |
| `jeanLarge` | `true` pour un jean large |
| `chaussures` | `baskets` ou `boots` |
| `lunettes` | `rondes` (facultatif) |
| `creoles`, `barbe` | `true` (facultatif) |
| `bras` | épaisseur des bras, 0,8 à 1 (par défaut 0,92 femme, 0,8 homme) |
| `shots` | vues à rendre : `face`, `trois_quarts`, `visage` (liste vide : aucune) |
| `samples` | qualité du rendu Cycles (par défaut 48) |
| `glb` | nom du fichier exporté |

## Dans Three.js
- Le `.glb` est en pose en T, avec son squelette (noms Quaternius : `upperarm_l`, `Head`…). La pose
  d'attente et les attitudes se font en tournant les os.
- Couleurs réglables sans repasser par Blender (`material.color`) : `MI_Superhero*` (peau, sur la
  texture claire), `MI_Hair*` (cheveux du pack, couleur × 1,7), `CheveuxPerso`, `Haut`, `Bas`.

## Limites connues
- Le pack gratuit n'a que des corps « Superhero » (très musclés, adultes). Les ados se font en
  réduisant la taille ; les corps « Regular » et « Teen » sont dans la version payante.
- Le visage reste celui de la base : la ressemblance vient de la silhouette (coiffure, lunettes,
  vêtements, couleurs).
- Les vêtements sont tirés du corps : ils restent assez ajustés.
