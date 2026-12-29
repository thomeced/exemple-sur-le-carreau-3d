#!/usr/bin/env python3
"""Sons du duel, de l'allumage et du tirage (story 17.11), choisis par Ced le 29/12/2026 sur le banc d'écoute
https://claude.ai/artifact/8YbTTZYyAhuGDcRYmw4Wz2.
Synthèse originale (numpy, scipy) : aucun échantillon, rien de repris de l'émission. Les sons nous appartiennent.

Installation : pip install numpy scipy soundfile ; ffmpeg pour le MP3.
Lancer depuis la racine du dépôt :   python3 tools/sons/duel_plateau.py
Les volumes se règlent dans sons.js (FICHIERS), pas ici. Puis : python3 tools/version.py.
"""
import os, subprocess, tempfile
import numpy as np, scipy.signal as ss, soundfile as sf

SR = 44100
OUT = 'assets/sons'
rng = np.random.default_rng(7)

def T(d): return np.arange(int(d*SR))/SR
def bp(x, a, b): return ss.sosfilt(ss.butter(2, [a, b], 'band', fs=SR, output='sos'), x)
def lp(x, f): return ss.sosfilt(ss.butter(2, f, 'low', fs=SR, output='sos'), x)
def bruit(d): return rng.standard_normal(int(d*SR))

def mix(d, *parts):
    """Assemble des couples (début en s, son) sur d secondes."""
    y = np.zeros(int(d*SR))
    for at, x in parts:
        i = int(at*SR); x = x[:len(y)-i]; y[i:i+len(x)] += x
    return y

def salle(x, w=.18, d=.9):
    """Petite réverbération synthétique."""
    ir = lp(bruit(d)*np.exp(-T(d)*6/d), 5000); ir /= np.sqrt((ir**2).sum())
    return x + w*ss.fftconvolve(x, ir)[:len(x)]

# ---------- Briques ----------
def tic(f, d=.09, g=1):
    t = T(d); n = bruit(d)
    return g*(bp(n, f*.8, f*1.6)*np.exp(-t*110)*1.4 + .5*np.sin(2*np.pi*f*t)*np.exp(-t*90) + .35*bp(n, 6000, 11000)*np.exp(-t*220))

def buzz(f, d):
    t = T(d); ph = 2*np.pi*f*t
    y = sum(ss.sawtooth(ph*k)*a for k, a in ((1, .6), (1.5, .45), (2.012, .4)))
    return np.tanh(1.6*lp(y, 5200))*np.minimum(1, t/.006)*np.minimum(1, (d-t)/.05)

def coup(f, d=.5, g=1):
    t = T(d)
    return g*np.sin(2*np.pi*np.cumsum(42+(f-42)*np.exp(-t*28))/SR)*np.exp(-t*8)*np.minimum(1, t/.002)

def note(f, d, g=1, c=1400):
    t = T(d); y = sum(ss.sawtooth(2*np.pi*f*(1+e)*t) for e in (-.004, 0, .004))/3
    return g*lp(y, c)*np.exp(-t*3.2/d)*np.minimum(1, t/.012)

def verre(f, d=.9, g=1):
    t = T(d)
    return g*sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*k) for r, a, k in ((1, 1, 5), (2.76, .3, 11), (5.4, .12, 20)))*np.minimum(1, t/.002)

def souffle(d, a, b, g=1):
    """Bruit filtré qui monte de a à b Hz."""
    n = bruit(d); t = T(d); y = np.zeros(len(n)); m = 8
    for i in range(m):
        c = a*(b/a)**((i+.5)/m); y += bp(n, c*.8, c*1.25)*np.exp(-((t/d*m-i-.5)/.9)**2)
    return g*y*np.minimum(1, (d-t)/.03)

# ---------- Sons : nom → (signal, crête en dB) ----------
S = {}
S['bonne-reponse'] = (salle(mix(1.6, (0, coup(150, .4, 1.1)), (0, verre(1318.5, 1.2, .8)), (.01, verre(1975.5, 1, .35)), (0, tic(2600, g=.3))), .2), -6)
# « Passé » : le buzz à l'appui, puis un coup par seconde qui tombe, de plus en plus grave (déclenchés par le chrono)
S['passe'] = (salle(mix(1.1, (0, buzz(92, .42)), (0, coup(120, .5, .9))), .12), -5)
for i in (1, 2, 3):
    S[f'passe-{i}'] = (salle(mix(.8, (0, coup(95-i*12, .5, .8)), (0, tic(1200-i*180, g=.5))), .12), -9)
# 5 dernières secondes : une note de basse qui monte (le fichier porte le nombre de secondes restantes)
for s in range(5, 0, -1):
    k = 5-s
    S[f'fin-{s}'] = (salle(mix(.9, (0, note(110*2**(k/12), .45, .6, 900+k*350)), (0, coup(80, .4, .6)), (0, tic(820+k*60, g=.35))), .15), -12+k*1.2)
S['temps-ecoule'] = (salle(mix(2.6, (0, note(73.4, 2.2, 1, 1100)), (0, note(77.8, 2.2, .7, 900)), (0, coup(110, .9, 1.3))), .3, 1.6), -5)
# Allumage : nappe pendant le liseré, puis un accord qui s'ouvre, un fichier par rang (5 au plus)
t = T(2.4)
S['allumage'] = (mix(2.4, (0, sum(np.sin(2*np.pi*f*t) for f in (55, 82.5, 110.3, 165))*.25*np.sin(np.pi*t/2.4)**1.3), (0, souffle(1.8, 900, 3500, .12))), -12)
for i, f in enumerate((110, 146.8, 164.8, 220, 277.2)):
    S[f'allumage-{i+1}'] = (salle(mix(2.2, (0, note(f, 2, .8, 1500+i*350)), (0, note(f*1.5, 2, .35, 1500)), (0, verre(f*4, 1, .16)), (0, coup(80, .5, .7))), .3, 1.4), -10+i*.8)
# Tirage : 4 toms qui alternent, et une montée de 6 s (durée du tirage, gtirage de js/plateau.js)
for i, f in enumerate((120, 95, 140, 82)):
    S[f'tirage-{i+1}'] = (mix(.3, (0, coup(f*1.5, .28)), (0, .35*bp(bruit(.05), 900, 3500)*np.exp(-T(.05)*70))), -8)
t = T(6)
S['tirage-montee'] = (mix(6.1, (0, souffle(6, 180, 4200, .7)*(t/6)**1.5), (0, .35*np.sin(2*np.pi*np.cumsum(55*2**(t/6))/SR)*(t/6))), -14)

os.makedirs(OUT, exist_ok=True)
with tempfile.TemporaryDirectory() as tmp:
    for nom, (y, db) in S.items():
        y = y*np.minimum(1, (len(y)-np.arange(len(y)))/600)      # fin sans clic
        y = y/np.abs(y).max()*10**(db/20)
        w = os.path.join(tmp, nom+'.wav'); sf.write(w, y, SR, 'PCM_16')
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', w, '-c:a', 'libmp3lame', '-b:a', '128k', f'{OUT}/{nom}.mp3'], check=True)
print(len(S), 'sons dans', OUT)
