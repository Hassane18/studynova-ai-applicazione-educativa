#!/usr/bin/env python3
# Genera src/lib/geometry/cantoniGeo.ts dai confini generalizzati dei cantoni
# dell'Ufficio federale di statistica (UST GEOSTAT, basati su swisstopo), nella
# forma TopoJSON del pacchetto npm « swiss-maps » (licenza BSD-3, anno 2026).
#
# Uso: python3 -I scripts/genera-cantoni.py <cartella swiss-maps/2026> > src/lib/geometry/cantoniGeo.ts
#
# Che cosa fa:
# 1. decodifica gli archi TopoJSON (coordinate WGS84 quantizzate e a differenze)
#    e ricostruisce gli anelli dei 26 cantoni e dei 22 laghi;
# 2. trova i nodi, cioè i punti in cui cambia chi sta ai due lati del confine
#    (tre cantoni, o due cantoni e l'estero), e taglia gli anelli lì: ogni tratto
#    fra due nodi è un confine fra gli stessi due vicini, preso una volta sola;
# 3. proietta ogni punto nelle coordinate svizzere LV95 con le formule
#    approssimate ufficiali di swisstopo (errore di circa 1 m);
# 4. semplifica ogni tratto con Douglas-Peucker, sempre nello stesso verso e con
#    gli estremi fermi: i due cantoni che lo condividono ricevono la stessa linea,
#    quindi continuano a toccarsi senza buchi né sovrapposizioni;
# 5. scrive i tratti in decimi di chilometro a partire da E 2480 km, N 1070 km.
# Usa solo la libreria standard.
import json, math, os, struct, sys
from collections import defaultdict

D = sys.argv[1]
TOLLERANZA_KM = 0.2
E0, N0 = 2480.0, 1070.0

def lv95(lat, lon):
    """WGS84 → LV95 in km (swisstopo, formule approssimate per la proiezione cilindrica obliqua svizzera)."""
    f = (lat * 3600 - 169028.66) / 10000
    l = (lon * 3600 - 26782.5) / 10000
    e = 2600072.37 + 211455.93 * l - 10938.51 * l * f - 0.36 * l * f * f - 44.54 * l ** 3
    n = 1200147.07 + 308807.95 * f + 3745.25 * l * l + 76.63 * f * f - 194.56 * l * l * f + 119.79 * f ** 3
    return e / 1000, n / 1000

def dbf(percorso):
    """Le righe di un file .dbf (dBase III, testo UTF-8) come liste di stringhe."""
    b = open(percorso, 'rb').read()
    n, testa, lung = struct.unpack('<xxxxIHH', b[:12])
    campi = []
    i = 32
    while b[i] != 0x0D:
        campi.append(b[i + 16])
        i += 32
    righe = []
    for r in range(n):
        p = testa + r * lung + 1
        riga = []
        for l in campi:
            riga.append(b[p:p + l].replace(b'\0', b'').decode('utf-8').strip())
            p += l
        righe.append(riga)
    return righe

def douglas(punti, tol):
    if len(punti) < 3:
        return punti
    a, b = punti[0], punti[-1]
    dx, dy = b[0] - a[0], b[1] - a[1]
    L = math.hypot(dx, dy)
    massimo, k = -1, 0
    for i in range(1, len(punti) - 1):
        p = punti[i]
        d = abs(dy * (p[0] - a[0]) - dx * (p[1] - a[1])) / L if L > 0 else math.hypot(p[0] - a[0], p[1] - a[1])
        if d > massimo:
            massimo, k = d, i
    if massimo <= tol:
        return [a, b]
    return douglas(punti[:k + 1], tol)[:-1] + douglas(punti[k:], tol)

t = json.load(open(os.path.join(D, 'ch-combined.json')))
sx, sy = t['transform']['scale']
tx, ty = t['transform']['translate']
# Gli archi in coordinate intere quantizzate: servono per confrontare i punti in modo esatto.
archi_q = []
for arco in t['arcs']:
    x = y = 0
    pts = []
    for dx, dy in arco:
        x += dx
        y += dy
        pts.append((x, y))
    archi_q.append(pts)

def anelli(geom):
    if geom['type'] == 'Polygon':
        return list(geom['arcs'])
    return [r for poly in geom['arcs'] for r in poly]

def punti_anello(r):
    out = []
    for i in r:
        a = archi_q[i] if i >= 0 else archi_q[~i][::-1]
        out += a if not out else a[1:]
    assert out[0] == out[-1], 'anello non chiuso'
    return out[:-1]

cantoni = sorted(t['objects']['cantons']['geometries'], key=lambda g: g['id'])
laghi = t['objects']['lakes']['geometries']
assert [g['id'] for g in cantoni] == list(range(1, 27)), 'servono i cantoni 1-26'
nome_lago = {int(r[0]): r[1] for r in dbf(os.path.join(D, 'lakes.dbf'))}

def topologia(gruppi):
    """gruppi: lista di liste di anelli (punti). Restituisce i tratti e, per ogni gruppo, gli anelli come tratti con segno."""
    vicini = defaultdict(set)
    for anelli_g in gruppi:
        for pts in anelli_g:
            n = len(pts)
            for i, p in enumerate(pts):
                a, b = pts[i - 1], pts[(i + 1) % n]
                vicini[p].add((a, b) if a < b else (b, a))
    nodo = {p for p, s in vicini.items() if len(s) > 1}
    tratti = []
    indice = {}
    def registra(pezzo, chiuso):
        if chiuso:
            k = pezzo.index(min(pezzo))
            pezzo = pezzo[k:] + pezzo[:k] + [pezzo[k]]
            alt = list(reversed(pezzo))
            pezzo = min(pezzo, alt)
            chiave = tuple(pezzo)
            if chiave not in indice:
                indice[chiave] = len(tratti)
                tratti.append(pezzo)
            return indice[chiave]
        diretto = tuple(pezzo)
        inverso = tuple(reversed(pezzo))
        if diretto in indice:
            return indice[diretto]
        if inverso in indice:
            return ~indice[inverso]
        if diretto <= inverso:
            indice[diretto] = len(tratti)
            tratti.append(list(pezzo))
            return indice[diretto]
        indice[inverso] = len(tratti)
        tratti.append(list(inverso))
        return ~indice[inverso]
    risultato = []
    for anelli_g in gruppi:
        rr = []
        for pts in anelli_g:
            tagli = [i for i, p in enumerate(pts) if p in nodo]
            if not tagli:
                rr.append([registra(list(pts), True)])
                continue
            pts2 = pts[tagli[0]:] + pts[:tagli[0]]
            tagli = [i - tagli[0] for i in tagli]
            anello = []
            for j, s in enumerate(tagli):
                e = tagli[j + 1] if j + 1 < len(tagli) else len(pts2)
                pezzo = pts2[s:e + 1] if e < len(pts2) else pts2[s:] + [pts2[0]]
                anello.append(registra(pezzo, False))
            rr.append(anello)
        risultato.append(rr)
    return tratti, risultato

def km(q):
    x, y = q
    return lv95(ty + y * sy, tx + x * sx)

tratti_c, anelli_c = topologia([[punti_anello(r) for r in anelli(g)] for g in cantoni])
tratti_l, anelli_l = topologia([[punti_anello(r) for r in anelli(g)] for g in laghi])
prima = dopo = 0
archi = []
for pezzo in tratti_c + tratti_l:
    pts = [km(q) for q in pezzo]
    s = douglas(pts, TOLLERANZA_KM)
    if len(s) < 4 and pezzo[0] == pezzo[-1]:
        n = len(pts)
        s = [pts[0], pts[n // 3], pts[2 * n // 3], pts[-1]]
    prima += len(pts)
    dopo += len(s)
    flat = []
    for e, n in s:
        flat += [round((e - E0) * 10), round((n - N0) * 10)]
    archi.append(flat)
sposta = len(tratti_c)
anelli_l = [[[(i + sposta) if i >= 0 else ~(~i + sposta) for i in r] for r in rr] for rr in anelli_l]

sigle = ['ZH', 'BE', 'LU', 'UR', 'SZ', 'OW', 'NW', 'GL', 'ZG', 'FR', 'SO', 'BS', 'BL', 'SH', 'AR', 'AI',
         'SG', 'GR', 'AG', 'TG', 'TI', 'VD', 'VS', 'NE', 'GE', 'JU']
out = [
    '// FILE GENERATO da scripts/genera-cantoni.py: non modificarlo a mano.',
    '//',
    '// Confini generalizzati dei 26 cantoni e dei 22 laghi principali, UST GEOSTAT su dati swisstopo,',
    '// anno 2026, nella forma TopoJSON del pacchetto npm « swiss-maps » 4.7.0 (BSD-3). Coordinate svizzere',
    '// LV95 (formule approssimate di swisstopo) in decimi di km, a partire da E 2480 km e N 1070 km: x verso est,',
    '// y verso nord. Ogni tratto va da un nodo all\'altro (un punto in cui cambiano i vicini) ed è semplificato',
    f'// con Douglas-Peucker a {TOLLERANZA_KM} km tenendo fermi gli estremi: un confine comune a due cantoni è un tratto',
    '// solo. Un anello è una lista di tratti: un indice negativo ~i vuol dire il tratto i percorso al contrario.',
    f'// I tratti dei cantoni sono i primi {sposta}, poi vengono quelli dei laghi. Punti: {prima} nei dati, {dopo} dopo la semplificazione.',
    '',
    'export const ORIGINE_KM = { e: %d, n: %d };' % (E0, N0),
    'export const TRATTI_CANTONI = %d;' % sposta,
    'export const ARCHI: number[][] = [',
]
out += ['  [' + ','.join(map(str, a)) + '],' for a in archi]
out += ['];', '', '// I cantoni nell\'ordine della Costituzione federale (numero UST = posizione + 1).',
        'export const CANTONI_GEO: { sigla: string; anelli: number[][] }[] = [']
out += ['  { sigla: %s, anelli: %s },' % (json.dumps(s), json.dumps(rr, separators=(',', ':'))) for s, rr in zip(sigle, anelli_c)]
out += ['];', '', 'export const LAGHI_GEO: { nome: string; anelli: number[][] }[] = [']
out += ['  { nome: %s, anelli: %s },' % (json.dumps(nome_lago[g['id']], ensure_ascii=False), json.dumps(rr, separators=(',', ':'))) for g, rr in zip(laghi, anelli_l)]
out += ['];']
print('\n'.join(out))
print(f'tratti cantoni {len(tratti_c)}, tratti laghi {len(tratti_l)}, punti {prima} -> {dopo}', file=sys.stderr)
