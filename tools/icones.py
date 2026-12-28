"""Icônes de l'application (story 17.6) : le logo du jeu sur un carreau bleu, dans assets/icones/.
Usage, depuis la racine du dépôt :   python3 tools/icones.py   (Pillow)
Le logo reste dans le disque central de 80 % : Android peut découper l'icône en rond (« maskable »)."""
from PIL import Image, ImageDraw, ImageFilter
N = 1024
fond = Image.new('RGB', (N, N), '#0A1F7A')
halo = Image.new('L', (N, N), 0)
ImageDraw.Draw(halo).ellipse((120, 120, N - 120, N - 120), fill=255)
fond.paste(Image.new('RGB', (N, N), '#2353E0'), mask=halo.filter(ImageFilter.GaussianBlur(150)))
d = ImageDraw.Draw(fond)
for k in (0, N - 1):  # bords du carreau
    d.line((k, 0, k, N), fill='#A24DFF', width=44)
    d.line((0, k, N, k), fill='#A24DFF', width=44)
logo = Image.open('assets/intro/logo.webp').convert('RGBA')
logo = logo.crop(logo.getchannel('A').point(lambda a: 255 if a > 40 else 0).getbbox())
L = int(N * .74)
logo = logo.resize((L, round(L * logo.height / logo.width)), Image.LANCZOS)
fond.paste(logo, ((N - logo.width) // 2, (N - logo.height) // 2), logo)
for t in (512, 192, 180):
    fond.resize((t, t), Image.LANCZOS).save(f'assets/icones/icone-{t}.png')
