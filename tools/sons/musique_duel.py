#!/usr/bin/env python3
"""Musique du duel et battement de cœur (story 17.13) : mélodie chantée par Ced le 31/12/2026, version piano choisie à l'écoute.
Synthèse originale (numpy, scipy), aucun échantillon : les sons nous appartiennent.

Installation : pip install numpy scipy soundfile ; ffmpeg pour le MP3.
Lancer depuis la racine du dépôt :   python3 tools/sons/musique_duel.py
Les volumes se règlent dans sons.js (FICHIERS), pas ici. Puis : python3 tools/version.py.

musique-duel.mp3 : boucle de 32 s, une croche = 0,25 s, un temps fort par seconde. 1 s de la fin est recopiée avant et 1 s du
début après : sons.js boucle entre 1 et 33 s, loin des bords, car le MP3 ajoute un silence aux deux bouts.
coeur.wav : un battement (« boum-boum ») d'une seconde, joué par le chrono.
"""
import os, subprocess, tempfile
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt

SR, U, DUREE = 44100, .25, 32
N = SR*DUREE
OUT = 'assets/sons'
rng = np.random.default_rng(3)

def hz(m): return 440*2**((m-69)/12)
def lp(x, f): return sosfilt(butter(2, f, fs=SR, output='sos'), x)
def rms(b): return np.sqrt((b**2).mean())

# Une phrase de 4 s : note longue, puis six brèves, note haute tenue, silence. (basse, note haute), notes MIDI.
PHRASES = [(47, 55), (47, 55), (45, 52), (43, 52)]*2
ACCORDS = [(52, 55, 59), (52, 55, 59), (52, 57, 60), (52, 55, 60)]*2
MELODIE = [((p*16+s)*U, d*U, m, v) for p, (r, h) in enumerate(PHRASES) for s, d, m, v in
           ((0, 1.9, r, 1), (2, .9, r, .7), (3, .9, 48, .72), (4, .9, 50, .9), (5, .9, r, .65), (6, .9, h, .85), (7, .9, h, .8), (8, 2.2, h, 1))]

def pose(b, t, x, pan=0):
    """Ajoute x à t secondes ; ce qui dépasse la fin revient au début (boucle sans couture)."""
    i = (int(t*SR)+np.arange(len(x))) % N
    a = (pan+1)*np.pi/4
    np.add.at(b[0], i, x*np.cos(a)*1.41); np.add.at(b[1], i, x*np.sin(a)*1.41)

def scie(f, n, det):
    t = np.arange(n)/SR; f *= 2**(det/1200); ph = rng.random()*6.28
    return .6*sum(np.sin(2*np.pi*k*f*t+k*ph)/k for k in range(1, min(40, int(9000/f))+1))

def salle(b, sec, mix, coupe):
    """Réverbération circulaire."""
    n = int(sec*3*SR); t = np.arange(n)/SR; o = b.copy()
    for c in (0, 1):
        ir = lp(rng.standard_normal(n)*np.exp(-t/(sec/2.2)), coupe); ir[:int(.012*SR)] = 0; ir /= np.sqrt((ir**2).sum())
        o[c] += mix*np.fft.irfft(np.fft.rfft(b[c], N)*np.fft.rfft(ir, N), N)
    return o

def nappe(g, coupe):
    b = np.zeros((2, N))
    for p, notes in enumerate(ACCORDS):
        for j, m in enumerate(notes):
            n = int(5.2*SR); t = np.arange(n)/SR
            e = np.clip(t/1.2, 0, 1)*np.clip((5.2-t)/1.2, 0, 1)
            pose(b, p*4-.6, lp(scie(hz(m+12), n, -7)+scie(hz(m+12), n, 6), coupe)*e*g, (j-1)*.6)
    return b

def piano():
    b = np.zeros((2, N))
    for t0, d, m, v in MELODIE:
        for o, g, pan in ((0, .75, -.2), (12, .8, .2), (24, .12, .4)):
            f = hz(m+o); n = int(2.2*SR); t = np.arange(n)/SR; x = np.zeros(n)
            for k in range(1, 14):
                fk = k*f*np.sqrt(1+.0004*k*k)
                if fk > 8000: break
                x += np.sin(2*np.pi*fk*t+rng.random()*.5)*np.exp(-(k-1)*(.55-.2*v))*np.exp(-t*(1.3+.5*k))
            x += .06*lp(rng.standard_normal(n), 1200)*np.exp(-t/.015)
            fin = d*1.05
            pose(b, t0+rng.uniform(0, .005), x*np.minimum(1, t/.003)*np.where(t < fin, 1, np.exp(-(t-fin)/.12))*v*g, pan)
    return salle(b+nappe(.05, 700), 2.4, .5, 3500)

def second_tour():
    """Second tour (16 à 32 s) : basse plus profonde et courte réponse aiguë dans les silences."""
    def note(m, d, chute):
        n = int(d*SR); t = np.arange(n)/SR; f = hz(m)
        return sum(np.sin(2*np.pi*k*f*t)*np.exp(-(k-1)*.75)*np.exp(-t*chute*(.6+.4*k)) for k in range(1, 8))*np.minimum(1, t/.004)*np.clip((d-t)/.2, 0, 1)
    b = np.zeros((2, N))
    for p in range(4, 8):
        r, h = PHRASES[p]
        pose(b, p*4, note(r-12 if r >= 45 else r, 3.6, .8)*.5, -.1)
        for s, m, v in ((11, h+24, .2), (12, h+(22 if p < 6 else 20), .17), (13, 71 if p % 2 else 74, .2)):
            pose(b, p*4+s*U, note(m, 1.8, 1.6)*v, .45)
    return salle(b, 2.4, .5, 3500)

def coeur():
    t = np.arange(SR)/SR; x = np.zeros(SR)
    for dt, v, f in ((0, 1, 58), (.27, .68, 70)):
        u = np.clip(t-dt, 0, None); on = t >= dt
        ph = 2*np.pi*np.cumsum(np.where(on, f*(1+1.1*np.exp(-u/.02)), 0))/SR
        # Les harmoniques et le choc feutré le rendent audible sur de petites enceintes
        s = np.sin(ph)+.6*np.sin(2*ph)+.45*np.sin(3*ph)*np.exp(-u/.06)+.3*np.sin(4*ph)*np.exp(-u/.045)
        x += on*np.tanh(1.7*(s*np.exp(-u/.095)+1.6*lp(rng.standard_normal(SR), 420)*np.exp(-u/.018))*np.minimum(1, u/.003))*v
    return x*np.clip((1-t)/.05, 0, 1)

C = coeur()
M = piano()+second_tour()
# Le piano baisse un peu sous chaque battement
t = np.arange(SR)/SR
creux = 1-.3*np.exp(-t/.09)-.2*np.where(t > .27, np.exp(-(t-.27)/.08), 0)
creux = np.convolve(np.r_[creux[-400:], creux], np.ones(401)/401, 'valid')
M = M*np.tile(creux, DUREE); M -= M.mean(1, keepdims=True); M *= .84/np.abs(M).max()

os.makedirs(OUT, exist_ok=True)
with tempfile.TemporaryDirectory() as tmp:
    w = os.path.join(tmp, 'm.wav'); sf.write(w, np.concatenate([M[:, -SR:], M, M[:, :SR]], 1).T, SR, 'PCM_16')
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', w, '-c:a', 'libmp3lame', '-b:a', '128k', f'{OUT}/musique-duel.mp3'], check=True)
sf.write(f'{OUT}/coeur.wav', C*.84/np.abs(C).max(), SR, 'PCM_16')
print('musique-duel.mp3 et coeur.wav dans', OUT)
