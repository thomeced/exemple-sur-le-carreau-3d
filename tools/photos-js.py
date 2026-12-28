#!/usr/bin/env python3
"""Sur le carreau : verse les photos Wikimedia Commons dans le dépôt et génère photos.js.

Entrée : le dossier produit par photos-commons.py (manifest.json, photos/, et facultativement
photos-ecartees.txt : une ligne « catégorie/élément  raison » par photo refusée à la relecture).

    python3 tools/photos-js.py CHEMIN/photos-commons

Sortie, à la racine du dépôt :
  - assets/photos/<catégorie>/<élément>.jpg (ou .png pour les drapeaux) ;
  - photos.js : CATEGORIES_PHOTOS (format de categories.js, type « photo »), CATEGORIES_PHOTOS_PRO (les catégories
    dont la clé commence par « pro_ » : édition Pro, story 11.5, jamais mélangées à la Famille) et PHOTO_CREDITS
    (auteur, licence, lien de chaque photo), lu par le jeu et par credits.html ; CATEGORIES_PHOTOS_EN_PROPRES (clés « en_ » :
    catégories anglaises à images propres, UK road signs, story 13.6).
Les catégories absentes du manifeste sont reprises telles quelles de l'ancien photos.js (réponses, crédits et photos) :
un manifeste qui ne contient que la nouvelle catégorie suffit ; celles qui ne sont plus
retenues dans une catégorie traitée sont supprimées.
Chaque photo est réduite à 640 px (JPEG qualité 70, PNG optimisé pour les drapeaux et les panneaux), avec Pillow ;
une image à fond transparent est posée sur un fond blanc (aplatir). Une photo
déjà dans le dépôt et venant de la même page Commons (d'après l'ancien photos.js) n'est pas réécrite : on
évite ainsi de réencoder les photos inchangées à chaque passage.
Ensuite, relancer python3 tools/photos-en.py : les catégories anglaises (langues/photos-en.js, story 13.6)
reprennent ces photos par leur nom de fichier.
"""
import json, os, re, sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MIN = 5
MAXPX = 640       # plus grand côté des photos du dépôt (la TV et le téléphone n'ont pas besoin de plus)


def anciennes_sources():
    """Page Commons de chaque photo d'après le photos.js actuel : {chemin: page}."""
    path = os.path.join(ROOT, 'photos.js')
    if not os.path.exists(path):
        return {}
    src = {}
    for line in open(path, encoding='utf-8'):
        m = re.match(r'^\s*("assets/photos/[^"]+"): (\{.*\}),$', line)
        if m:
            src[json.loads(m.group(1))] = json.loads(m.group(2)).get('s', '')
    return src


def anciennes_categories():
    """Catégories et crédits du photos.js actuel : ({clé: {label, type, items}}, {chemin: crédit})."""
    path = os.path.join(ROOT, 'photos.js')
    cats, credits, cur = {}, {}, None
    for line in open(path, encoding='utf-8') if os.path.exists(path) else []:
        m = re.match(r'^  (\w+): \{$', line)
        if m:
            cur = cats[m.group(1)] = {'label': '', 'type': 'photo', 'items': []}
            continue
        m = re.match(r'^    label: (".*"), type: "photo",$', line)
        if m and cur:
            cur['label'] = json.loads(m.group(1))
        m = re.match(r'^      (\["assets/photos/.*\]),$', line)
        if m and cur:
            cur['items'].append(json.loads(m.group(1)))
        m = re.match(r'^  ("assets/photos/[^"]+"): (\{.*\}),$', line)
        if m:
            credits[json.loads(m.group(1))] = json.loads(m.group(2))
    return cats, credits


def aplatir(im):
    """Image en RGB. Une image à fond transparent (panneau rond ou triangulaire rendu depuis un SVG, story 10.4)
    est posée sur un fond blanc, avec une marge de 6 % : sans cela, convert('RGB') rend le fond noir."""
    if im.mode == 'P' and 'transparency' in im.info:
        im = im.convert('RGBA')
    if im.mode in ('RGBA', 'LA') and im.getchannel('A').getextrema()[0] < 255:
        im = im.convert('RGBA')
        w, h = im.size
        m = round(max(w, h) * .06)
        fond = Image.new('RGB', (w + 2 * m, h + 2 * m), (255, 255, 255))
        fond.paste(im, (m, m), im)
        return fond
    return im.convert('RGB')


def reduire(src, dst):
    """Copie réduite à MAXPX : JPEG qualité 70 progressif, ou PNG optimisé (drapeaux, panneaux)."""
    im = aplatir(Image.open(src))
    im.thumbnail((MAXPX, MAXPX), Image.LANCZOS)
    if dst.endswith('.png'):
        im.save(dst, 'PNG', optimize=True)
    else:
        im.save(dst, 'JPEG', quality=70, optimize=True, progressive=True)


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    src = sys.argv[1]
    man = json.load(open(os.path.join(src, 'manifest.json'), encoding='utf-8'))
    out_ex = set()
    ex_path = os.path.join(src, 'photos-ecartees.txt')
    if os.path.exists(ex_path):
        for line in open(ex_path, encoding='utf-8'):
            line = line.strip()
            if line and not line.startswith('#'):
                out_ex.add(line.split()[0])
    old = anciennes_sources()
    kept, skipped, written = 0, [], 0
    cats, credits = anciennes_categories()
    for key in man:
        if key in cats:
            cats[key]['items'] = []
        credits = {k: v for k, v in credits.items() if not k.startswith('assets/photos/%s/' % key)}
    for key, cat in man.items():
        items = []
        dest_dir = os.path.join(ROOT, 'assets', 'photos', key)
        os.makedirs(dest_dir, exist_ok=True)
        wanted = set()
        for it in sorted(cat['items'], key=lambda x: (x['l'], x['a'])):
            ref = key + '/' + it['slug']
            if it.get('status') != 'ok' or ref in out_ex:
                skipped.append(ref)
                continue
            name = os.path.basename(it['chemin'])
            path = 'assets/photos/%s/%s' % (key, name)
            dst = os.path.join(dest_dir, name)
            if not (os.path.exists(dst) and old.get(path) and old.get(path) == it.get('page')):
                reduire(os.path.join(src, 'photos', it['chemin']), dst)
                written += 1
            wanted.add(name)
            items.append([path, it['a'], it['l']])
            auteur = re.sub(r'(?i)^(auteur inconnu|unknown author|unknown)(\s+(unknown author|auteur inconnu))?$', '',
                            (it.get('auteur') or '').strip())
            credits[path] = {'a': auteur[:160], 'l': it.get('licence', ''),
                             'u': it.get('licenceUrl', ''), 's': it.get('page', '')}
            kept += 1
        for f in os.listdir(dest_dir):
            if f not in wanted:
                os.remove(os.path.join(dest_dir, f))
        if len(items) >= MIN:
            cats[key] = {'label': cat['label'], 'type': 'photo', 'items': items}
        else:
            cats.pop(key, None)
    js = ['/* Catégories en photos de « Sur le carreau » : photos de Wikimedia Commons, sous licence libre.',
          ' * FICHIER GÉNÉRÉ par tools/photos-js.py (à partir du manifeste de photos-commons.py) : ne pas modifier',
          ' * à la main, corriger la liste et relancer les deux scripts.',
          ' * CATEGORIES_PHOTOS : même format que categories.js ([adresse, "réponse|variante", niveau 1 à 5]).',
          ' * PHOTO_CREDITS : auteur (a), licence (l), lien de la licence (u) et page Commons (s) de chaque photo,',
          ' * affichés dans credits.html (attribution exigée par les licences CC BY et CC BY-SA).',
          ' * CATEGORIES_PHOTOS_PRO : celles de l\'édition Pro (clés pro_*, story 11.5), chargées par js/base.js dans le pack Pro.',
          ' * CATEGORIES_PHOTOS_EN_PROPRES : catégories anglaises à images propres (clés en_*, UK road signs, story 13.6),',
          ' * chargées par js/base.js en anglais ; les autres catégories photo anglaises sont dans langues/photos-en.js. */',
          'const CATEGORIES_PHOTOS = {']

    def bloc(keys):
        for key in keys:
            c = cats[key]
            js.append('  %s: {' % key)
            js.append('    label: %s, type: "photo",' % json.dumps(c['label'], ensure_ascii=False))
            js.append('    items: [')
            js.extend('      %s,' % json.dumps(i, ensure_ascii=False) for i in c['items'])
            js.append('    ],')
            js.append('  },')
    bloc([k for k in cats if not k.startswith(('pro_', 'en_'))])
    js.append('};')
    js.append('const CATEGORIES_PHOTOS_PRO = {')
    bloc([k for k in cats if k.startswith('pro_')])
    js.append('};')
    js.append('const CATEGORIES_PHOTOS_EN_PROPRES = {')
    bloc([k for k in cats if k.startswith('en_')])
    js.append('};')
    js.append('const PHOTO_CREDITS = {')
    js += ['  %s: %s,' % (json.dumps(k, ensure_ascii=False), json.dumps(v, ensure_ascii=False)) for k, v in credits.items()]
    js.append('};')
    open(os.path.join(ROOT, 'photos.js'), 'w', encoding='utf-8').write('\n'.join(js) + '\n')
    print('%d photos dans %d catégories (%d écrites, les autres inchangées) ; écartées : %d'
          % (kept, len(man), written, len(skipped)))
    for s in skipped:
        print('  -', s)


if __name__ == '__main__':
    main()
