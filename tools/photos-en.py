#!/usr/bin/env python3
"""Sur le carreau : catégories photo en anglais (story 13.6, édition anglaise) → langues/photos-en.js.

    python3 tools/photos-en.py             # écrit langues/photos-en.js
    python3 tools/photos-en.py --verifier  # contrôle seulement, n'écrit rien (code de sortie 1 si pas à jour)

Les catégories anglaises reprennent les **mêmes images** que les catégories françaises de photos.js : rien n'est
téléchargé ni recopié, et les crédits (PHOTO_CREDITS, credits.html) restent ceux des photos françaises. Seules les
réponses et les niveaux changent ; ils sont lus dans tools/photos-commons/reponses-en.txt :
    ## clé anglaise | Libellé | catégorie française | domaine
    fichier ; niveau ; réponse|variantes
Le fichier est le nom de la photo dans assets/photos/<catégorie française>/. Le script vérifie que chaque photo
existe dans la catégorie française de photos.js, qu'aucune n'est citée deux fois, et que chaque photo française a
sa réponse anglaise.

Sortie : langues/photos-en.js (à ne pas modifier à la main) avec CATEGORIES_PHOTOS_EN (format de categories.js,
type « photo », clés « en_* ») et DOM_CAT_PHOTOS_EN (domaine de chaque catégorie, parmi les 11 de DOMAINES).
Chargé par index.html après langues/en.js, validé par addCats(…, 'famille', 'en') dans js/base.js.
À relancer après chaque passage de tools/photos-js.py, qui peut renommer ou remplacer des photos.
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LISTE = os.path.join(ROOT, 'tools', 'photos-commons', 'reponses-en.txt')
SORTIE = os.path.join(ROOT, 'langues', 'photos-en.js')
DOMAINES = {'geo', 'histoire', 'cinema', 'musique', 'sport', 'sciences', 'animaux', 'cuisine', 'arts', 'langue', 'quotidien'}


def photos_fr():
    """Photos de chaque catégorie française d'après photos.js : {catégorie: {fichier: [adresse, réponse, niveau]}}."""
    src = open(os.path.join(ROOT, 'photos.js'), encoding='utf-8').read()
    cats, cle = {}, None
    for ligne in src.split('\n'):
        m = re.match(r'^  (\w+): \{$', ligne)
        if m:
            cle = m.group(1)
            cats[cle] = {}
            continue
        m = re.match(r'^\s+(\["assets/photos/.*\]),$', ligne)
        if m and cle:
            it = json.loads(m.group(1))
            cats[cle][os.path.basename(it[0])] = it
        if ligne.startswith('const PHOTO_CREDITS'):
            break
    return cats


def lire_liste():
    cats, cat, erreurs = [], None, []
    for n, ligne in enumerate(open(LISTE, encoding='utf-8'), 1):
        ligne = ligne.strip()
        if not ligne or ligne.startswith('# '):
            continue
        if ligne.startswith('## '):
            champs = [c.strip() for c in ligne[3:].split('|')]
            if len(champs) != 4 or not champs[0].startswith('en_') or champs[3] not in DOMAINES:
                erreurs.append(f'ligne {n} : « ## en_clé | Libellé | catégorie française | domaine » attendu')
                cat = None
                continue
            cat = {'cle': champs[0], 'label': champs[1], 'fr': champs[2], 'dom': champs[3], 'items': [], 'n': n}
            cats.append(cat)
            continue
        champs = [c.strip() for c in ligne.split(';')]
        if cat is None or len(champs) != 3 or not re.fullmatch(r'[1-5]', champs[1]) or not champs[2]:
            erreurs.append(f'ligne {n} : « fichier ; niveau ; réponse|variantes » attendu')
            continue
        cat['items'].append((champs[0], int(champs[1]), champs[2], n))
    return cats, erreurs


def main():
    verifier = '--verifier' in sys.argv
    fr = photos_fr()
    cats, erreurs = lire_liste()
    cles = [c['cle'] for c in cats]
    if len(set(cles)) != len(cles):
        erreurs.append('clé anglaise en double')
    blocs, doms = [], {}
    for c in cats:
        photos = fr.get(c['fr'])
        if photos is None:
            erreurs.append(f'{c["cle"]} : catégorie française {c["fr"]} absente de photos.js')
            continue
        vus, items = set(), []
        for fichier, niv, rep, n in c['items']:
            if fichier not in photos:
                erreurs.append(f'ligne {n} : {fichier} absente de {c["fr"]} dans photos.js')
            elif fichier in vus:
                erreurs.append(f'ligne {n} : {fichier} citée deux fois')
            else:
                vus.add(fichier)
                items.append([photos[fichier][0], rep, niv])
        oublis = sorted(set(photos) - vus)
        if oublis:
            erreurs.append(f'{c["cle"]} : sans réponse anglaise : ' + ', '.join(oublis))
        par_niv = [sum(1 for i in items if i[2] == l) for l in range(1, 6)]
        print(f'{c["cle"]:<18} {c["label"]:<26} {len(items)} photos, par niveau {"/".join(map(str, par_niv))}')
        items.sort(key=lambda i: (i[2], i[1].lower()))
        blocs.append('  %s: {\n    label: %s, type: "photo",\n    items: [\n%s\n    ],\n  },' % (
            c['cle'], json.dumps(c['label'], ensure_ascii=False),
            '\n'.join('      %s,' % json.dumps(i, ensure_ascii=False) for i in items)))
        doms[c['cle']] = c['dom']
    if erreurs:
        sys.exit('Erreurs dans reponses-en.txt :\n  ' + '\n  '.join(erreurs))
    js = ('/* Catégories photo en anglais de « Sur le carreau » (story 13.6) : mêmes images que les catégories françaises\n'
          ' * (photos.js), réponses et niveaux de tools/photos-commons/reponses-en.txt. FICHIER GÉNÉRÉ par\n'
          ' * tools/photos-en.py : ne pas modifier à la main, corriger la liste et relancer le script.\n'
          ' * Crédits : ceux des photos françaises (PHOTO_CREDITS de photos.js, credits.html). */\n'
          'const CATEGORIES_PHOTOS_EN = {\n' + '\n'.join(blocs) + '\n};\n'
          'const DOM_CAT_PHOTOS_EN = ' + json.dumps(doms, ensure_ascii=False) + ';\n')
    if verifier:
        actuel = open(SORTIE, encoding='utf-8').read() if os.path.exists(SORTIE) else ''
        sys.exit(0 if actuel == js else 'langues/photos-en.js n’est pas à jour : relancer python3 tools/photos-en.py')
    open(SORTIE, 'w', encoding='utf-8').write(js)
    print(f'Écrit : langues/photos-en.js ({len(blocs)} catégories)')


if __name__ == '__main__':
    main()
