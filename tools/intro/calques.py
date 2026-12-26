#!/usr/bin/env python3
"""Calques et générique de l'intro « Allumage » (story 5.6).

Lancer depuis la racine du dépôt :   python3 tools/intro/calques.py
Prérequis : Python 3 avec Pillow et NumPy ; ffmpeg pour le générique.

Sources (tools/intro/sources/, visuels générés par IA et générique fournis par Ced) :
  cand-01.webp … cand-12.webp, decor.webp (1280×720), generique-15s.mp3 (« The Grand Reveal », 15 s) ;
  host-1.webp … host-4.webp : les 4 poses de l'animateur (1 main au menton, 2 bras ouvert, 3 présente l'écran,
  4 pointe le public ; story 5.7), déjà alignées : même toile (1052×1400), de la tête aux pieds, milieu des pieds
  au centre, pour qu'il ne bouge pas d'une pose à l'autre (images fournies par Ced, recadrées une fois pour toutes) ;
  sans tête depuis la story 14.11, avec host-1-main.webp (la main au menton, à remettre par-dessus le carreau) ;
  carreau-1.webp … carreau-5.webp : la tête au carré, une face par pose (tools/intro/carreau.js).
Produit dans assets/intro/ (les logos, logo.webp et logo-en.webp pour l'anglais, ne sont pas touchés) :
  - <nom>.webp       personne étalonnée « plateau » : teinte bleue, pieds dans l'ombre, liseré de contre-jour ;
  - <nom>-nuit.webp  silhouette éteinte (presque noire) avec le liseré, avant l'allumage ;
  - <nom>-ref.webp   reflet au sol : moitié basse retournée, fondue et floutée ;
    (animateur : host-1 … host-5, toile de 1052×1470, 70 px de plus en haut pour le carreau ; host-5 = pose 3, fissurée) ;
  - ../intro3d/hote-1.webp … hote-4.webp, hote-1-main.webp : l'animateur sans tête, pour l'intro 3D ;
  - decor.webp       plateau coupé au pied du mur (1280×512 : le sol peint disparaît, l'intro dessine le sien),
                     écran central vidé de son logo peint (le logo s'y allume au coup final), et opaque (la source est
                     semi-transparente presque partout : on l'aplatit sur la nuit du plateau, story 5.7) ;
  - generique.mp3    générique allongé à 20 s : la mesure de 2,06 à 6,06 s est jouée deux fois (le morceau bat à un temps
                     par seconde), puis écho rythmé d'une demi-seconde après le coup final (16,06 s), fondu jusqu'à 20,5 s.
Tout est fait ici, à l'avance : rien de tout cela ne coûte à la TV pendant l'intro.
"""
import os, subprocess
import numpy as np
from PIL import Image, ImageFilter

RACINE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(RACINE, 'tools', 'intro', 'sources')
OUT = os.path.join(RACINE, 'assets', 'intro')
OUT3D = os.path.join(RACINE, 'assets', 'intro3d')


def arr(im):
    return np.asarray(im).astype(np.float32) / 255


def img(a):
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8), 'RGBA')


def liseré(alpha, r):
    """Bord intérieur de la silhouette (contre-jour), adouci."""
    a = Image.fromarray((alpha * 255).astype(np.uint8))
    bord = np.clip(alpha - arr(a.filter(ImageFilter.MinFilter(2 * r + 1))), 0, 1)
    return arr(Image.fromarray((bord * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r * .6)))


def source(nom):
    return arr(Image.open(os.path.join(SRC, nom + '.webp')).convert('RGBA'))


def etalonner(a, r):
    rgb, al = a[..., :3], a[..., 3]
    h = al.shape[0]
    yy = np.linspace(0, 1, h)[:, None]
    g = rgb * np.array([.74, .82, 1.0]) + np.array([0, .01, .05]) * (1 - rgb)  # bleu de plateau
    lum = g.mean(-1, keepdims=True)
    g = lum + (g - lum) * .85                                                    # un peu moins saturé
    g *= (1 - .45 * np.clip((yy - .78) / .22, 0, 1))[..., None]                  # pieds dans l'ombre
    g *= (1 - .18 * np.clip((.25 - yy) / .25, 0, 1))[..., None]                  # haut hors du faisceau principal
    rm = liseré(al, r)[..., None]
    allume = np.clip(g + rm * (1 - .7 * yy[..., None]) * np.array([.55, .72, 1.0]) * .45, 0, 1)
    nuit = np.clip(g * .10 + rm * np.array([.45, .55, 1.0]) * .9, 0, 1)
    return np.dstack([allume, al]), np.dstack([nuit, al])


def personne(nom, r=4):
    ecrire(nom, *etalonner(source(nom), r))


def ecrire(nom, allume, nuit):
    h = allume.shape[0]
    img(allume).save(os.path.join(OUT, nom + '.webp'), quality=82)
    img(nuit).save(os.path.join(OUT, nom + '-nuit.webp'), quality=82)
    bas = allume[h // 2:][::-1].copy()
    hh = bas.shape[0]
    bas[..., 3] *= np.clip(.30 * (1 - np.linspace(0, 1, hh) / .8), 0, 1)[:, None]
    img(bas).filter(ImageFilter.GaussianBlur(2.5)).save(os.path.join(OUT, nom + '-ref.webp'), quality=70)


# Tête au carré : centre (px, dans l'image de 1052×1400) et inclinaison (degrés) par pose ; mêmes valeurs que js/carreau3d.js.
TETE = {1: (436, 114, 8), 2: (502, 114, 13), 3: (426, 110, 9), 4: (482, 112, 9)}
COTE, HAUT = 268, 70


def carreau(face, pose):
    """Calque de la taille de l'animateur (agrandie en haut), avec le carreau et sa tranche."""
    cx, cy, angle = TETE[pose]
    t = Image.new('RGBA', (COTE + 60, COTE + 60))
    f = Image.open(os.path.join(SRC, 'carreau-%d.webp' % face)).convert('RGBA').resize((COTE, COTE), Image.LANCZOS)
    for d in range(14, 0, -1):                                                    # tranche, vers la droite
        t.paste((150, 142, 134, 255), (30 + d, 30, 30 + d + COTE, 30 + COTE))
    t.paste(f, (30, 30))
    t = t.rotate(angle, Image.BICUBIC)
    c = Image.new('RGBA', (1052, 1400 + HAUT))
    c.paste(t, (cx - t.width // 2, cy + HAUT - t.height // 2))
    return c


def animateur():
    main = source('host-1-main')
    for k in range(1, 5):
        a = source('host-%d' % k)
        img(etalonner(a, 5)[0]).save(os.path.join(OUT3D, 'hote-%d.webp' % k), quality=86)
    img(etalonner(main, 5)[0]).save(os.path.join(OUT3D, 'hote-1-main.webp'), quality=86)
    for n, pose in [(1, 1), (2, 2), (3, 3), (4, 4), (5, 3)]:
        allume, nuit = etalonner(source('host-%d' % pose), 5)
        tete = carreau(n, pose)
        calques = []
        for corps, eteint in ((allume, 0), (nuit, 1)):
            c = Image.new('RGBA', tete.size)
            c.paste(img(corps), (0, HAUT))
            t = arr(tete).copy()
            if eteint:                                                            # carreau éteint, bord en contre-jour
                rm = liseré(t[..., 3], 5)[..., None]
                t[..., :3] = np.clip(t[..., :3] * .08 + rm * np.array([.45, .55, 1.0]) * .9, 0, 1)
            c.alpha_composite(img(t))
            if pose == 1:                                                         # la main repasse devant
                c.alpha_composite(img(etalonner(main, 5)[eteint]), (0, HAUT))
            calques.append(arr(c))
        ecrire('host-%d' % n, *calques)


def decor():
    d = Image.open(os.path.join(SRC, 'decor.webp')).convert('RGBA')
    a = np.asarray(d).astype(np.float32)
    x0, x1, y0, y1 = 404, 876, 216, 440           # intérieur de l'écran central
    top = a[y0 + 4:y0 + 14, x0 + 10:x1 - 10, :3].reshape(-1, 3).mean(0)
    bot = a[y1 - 14:y1 - 4, x0 + 10:x1 - 10, :3].reshape(-1, 3).mean(0)
    lef = a[y0 + 20:y1 - 20, x0 + 4:x0 + 14, :3].reshape(-1, 3).mean(0)
    H, W = y1 - y0, x1 - x0
    yy, xx = np.mgrid[0:H, 0:W]
    r = np.clip(np.sqrt(((xx / W - .5) * 2) ** 2 * .8 + ((yy / H - .5) * 2) ** 2), 0, 1.2)[..., None]
    fond = np.array([40, 90, 235.]) * (1 - r ** 1.4) + (top + bot + lef) / 3 * r ** 1.4
    grille = ((xx % 24 < 1) | (yy % 24 < 1)) * 10.
    fond = np.clip(fond + grille[..., None] * np.array([.3, .5, 1]), 0, 255)
    m = np.clip(np.minimum.reduce([xx, W - 1 - xx, yy, H - 1 - yy]).astype(np.float32) / 10, 0, 1)[..., None]
    a[y0:y1, x0:x1, :3] = a[y0:y1, x0:x1, :3] * (1 - m) + fond * m
    im = Image.fromarray(a.astype(np.uint8), 'RGBA').crop((0, 0, 1280, 512))
    fond = Image.new('RGBA', im.size, (3, 4, 14, 255))                            # nuit du plateau, opaque
    fond.alpha_composite(im)
    fond.convert('RGB').save(os.path.join(OUT, 'decor.webp'), quality=82)


def generique():
    s = os.path.join(SRC, 'generique-15s.mp3')
    f = ('[0]atrim=0:6.09,asetpts=N/SR/TB[a];[1]atrim=2.06:15,asetpts=N/SR/TB[b];'
         '[a][b]acrossfade=d=0.03:c1=tri:c2=tri,apad=pad_dur=2,atrim=0:20.5[m];[m]asplit[m1][m2];'
         '[m1]atrim=0:16,asetpts=N/SR/TB[h];'
         '[m2]atrim=16,asetpts=N/SR/TB,aecho=0.9:0.9:500|1000|1500|2000:0.45|0.3|0.2|0.12,afade=t=out:st=3.3:d=1.2[q];'
         '[h][q]concat=n=2:v=0:a=1[o]')
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', s, '-i', s, '-filter_complex', f, '-map', '[o]',
                    '-t', '20.5', '-b:a', '160k', os.path.join(OUT, 'generique.mp3')], check=True)


if __name__ == '__main__':
    for k in range(1, 13):
        personne('cand-%02d' % k)
    animateur()
    decor()
    generique()
    print('Calques et générique écrits dans', OUT)
