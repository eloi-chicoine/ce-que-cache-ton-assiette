"""Génère les animations Lottie du site (bodymovin 5.x, formes vectorielles uniquement).

Stop-motion : 12 images/s et clés « hold » (h: 1), comme les éléments papier animés en GSAP.
Couleurs : tokens de la DA (design-tokens.md). Sortie : assets/lottie/*.json
Lancer : python3 scripts/build-lottie.py
"""
import json, math, pathlib

FR = 12
OUT = pathlib.Path(__file__).resolve().parent.parent / 'assets' / 'lottie'

def rgb(h):
    h = h.lstrip('#')
    return [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)] + [1]

EAU, EAU_FONCE, FRANGE, ENCRE, OMBRE = rgb('#6fa3bf'), rgb('#2f6e8e'), rgb('#fbf7ef'), rgb('#2a211c'), [0.165, 0.129, 0.11, 0.2]

def statique(v):
    return {'a': 0, 'k': v}

def anime(cles):
    """cles : [(image, valeur)] ; toutes en « hold » sauf la dernière."""
    k = [{'t': t, 's': v if isinstance(v, list) else [v], 'h': 1} for t, v in cles[:-1]]
    t, v = cles[-1]
    k.append({'t': t, 's': v if isinstance(v, list) else [v]})
    return {'a': 1, 'k': k}

def transfo(p=None, s=None, o=None, r=None):
    return {
        'o': o or statique(100), 'r': r or statique(0),
        'p': p or statique([0, 0, 0]), 'a': statique([0, 0, 0]), 's': s or statique([100, 100, 100]),
    }

def groupe(*items):
    return {'ty': 'gr', 'it': list(items) + [{
        'ty': 'tr', 'p': statique([0, 0]), 'a': statique([0, 0]), 's': statique([100, 100]),
        'r': statique(0), 'o': statique(100), 'sk': statique(0), 'sa': statique(0)}]}

def chemin(points, ferme=True):
    """Polygone lissé grossièrement (tangentes nulles : bord « découpé »)."""
    n = len(points)
    return {'ty': 'sh', 'ks': statique({'c': ferme, 'v': points, 'i': [[0, 0]] * n, 'o': [[0, 0]] * n})}

def ellipse(w, h, x=0, y=0):
    return {'ty': 'el', 'p': statique([x, y]), 's': statique([w, h])}

def remplir(c):
    return {'ty': 'fl', 'c': statique(c), 'o': statique(100), 'r': 1}

def trait(c, w):
    return {'ty': 'st', 'c': statique(c), 'o': statique(100), 'w': statique(w), 'lc': 2, 'lj': 2}

def calque(ind, nom, formes, ks, ip, op):
    return {'ddd': 0, 'ind': ind, 'ty': 4, 'nm': nom, 'sr': 1, 'ks': ks, 'ao': 0,
            'shapes': formes, 'ip': ip, 'op': op, 'st': 0, 'bm': 0}

def anim(nom, w, h, op, calques):
    return {'v': '5.7.4', 'fr': FR, 'ip': 0, 'op': op, 'w': w, 'h': h, 'nm': nom, 'ddd': 0,
            'assets': [], 'layers': calques}

def goutte_points(r=22):
    """Goutte en papier : pointe en haut, bord légèrement irrégulier."""
    pts = [[0, -2.2 * r]]
    for i in range(1, 16):
        a = math.pi * (i / 16) * 2 - math.pi / 2
        if -math.pi / 2 < a < math.pi * 1.5:
            x = r * math.cos(a) * (1 + 0.04 * math.sin(i * 2.3))
            y = r * math.sin(a) * 1.05 + r * 0.2
            if y > -r * 0.6:
                pts.append([round(x, 1), round(y, 1)])
    return pts

def goutte():
    """La vapeur devient une goutte qui tombe et éclabousse (lien climat → eau). 36 images, 3 s."""
    W, H, SOL = 240, 360, 300
    calques = []
    # 1. la goutte : chute en paliers puis écrasement à l'impact
    ys = [60, 66, 78, 96, 120, 150, 186, 228, 276]
    pos = [(i, [W / 2, y, 0]) for i, y in enumerate(ys)]
    ech = [(0, [100, 100, 100]), (8, [100, 100, 100]), (9, [135, 55, 100]), (10, [160, 30, 100])]
    opa = [(0, 100), (10, 100), (11, 0)]
    forme = groupe(chemin(goutte_points()), trait(FRANGE, 4), remplir(EAU))
    ombre = groupe(chemin(goutte_points()), remplir(OMBRE))
    ombre['it'][-1]['p'] = statique([3, 4])
    calques.append(calque(1, 'goutte', [forme, ombre],
                          transfo(p=anime(pos + [(10, [W / 2, SOL, 0])]), s=anime(ech), o=anime(opa)), 0, 36))
    # 2. éclaboussures : 5 gouttelettes projetées en arc, en paliers
    for k, (dx, hauteur) in enumerate([(-70, 70), (-38, 100), (0, 115), (38, 100), (70, 70)]):
        cles = []
        for j, t in enumerate(range(10, 22)):
            u = j / 11
            cles.append((t, [W / 2 + dx * u, SOL - 4 * hauteur * u * (1 - u), 0]))
        taille = 14 if k == 2 else 10
        calques.append(calque(2 + k, f'eclat-{k}', [groupe(ellipse(taille, taille * 1.2), trait(FRANGE, 2), remplir(EAU))],
                              transfo(p=anime(cles), o=anime([(10, 100), (20, 100), (22, 0)])), 10, 36))
    # 3. ronds dans l'eau : deux anneaux qui s'élargissent
    for k, debut in enumerate((10, 15)):
        calques.append(calque(8 + k, f'rond-{k}', [groupe(ellipse(60, 16), trait(EAU_FONCE, 3))],
                              transfo(p=statique([W / 2, SOL + 6, 0]),
                                      s=anime([(debut + i, [100 + 45 * i, 100 + 45 * i, 100]) for i in range(0, 13, 2)]),
                                      o=anime([(debut, 100), (debut + 8, 60), (debut + 12, 0)])), debut, 36))
    return anim('goutte', W, H, 36, calques)

def fleche():
    """Flèche « descends » : rebond en 4 paliers, en boucle (1 s)."""
    W, H = 60, 80
    forme = groupe(chemin([[0, -22], [0, 16]], ferme=False), trait(ENCRE, 4))
    pointe = groupe(chemin([[-12, 4], [0, 18], [12, 4]], ferme=False), trait(ENCRE, 4))
    p = anime([(0, [30, 34, 0]), (3, [30, 40, 0]), (6, [30, 46, 0]), (9, [30, 40, 0]), (12, [30, 34, 0])])
    return anim('fleche', W, H, 12, [calque(1, 'fleche', [forme, pointe], transfo(p=p), 0, 12)])

OUT.mkdir(parents=True, exist_ok=True)
for nom, data in (('goutte', goutte()), ('fleche', fleche())):
    (OUT / f'{nom}.json').write_text(json.dumps(data, separators=(',', ':')))
    print(nom, len(json.dumps(data)), 'octets')
