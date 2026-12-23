// Le figure degli esercizi.
//
// Qui vale una regola in più rispetto al catalogo generale: il disegno deve
// corrispondere ai dati dell'esercizio, numero per numero. Un esercizio che
// dice « cateti di 6 cm e 8 cm » con accanto un triangolo qualsiasi insegna a
// non guardare il disegno.
//
// Per questo le figure non si disegnano a mano una per una, ma si costruiscono
// dai numeri: si passano le misure vere e il costruttore calcola la scala. Così
// un triangolo 6-8-10 è davvero più lungo che alto nel giusto rapporto, e
// aggiungere un esercizio costa una riga.
import { registra, puntoSuCerchio, type Prim, type Punto } from './figure';

const P = (x: number, y: number): Punto => ({ x, y });

// ---------------------------------------------------------------------------
// Triangolo rettangolo quotato
// ---------------------------------------------------------------------------

// a = cateto verticale, b = cateto orizzontale, c = ipotenusa.
// « ignota » dice quale misura l'esercizio chiede: quella si mostra come « ? ».
function triangoloRettangolo(
  nome: string,
  dati: { a: number; b: number; c: number; unita?: string; ignota?: 'a' | 'b' | 'c'; segniUguali?: boolean },
): void {
  const unita = dati.unita ?? ' cm';
  const scala = 150 / Math.max(dati.a, dati.b);
  const aPx = dati.a * scala;
  const bPx = dati.b * scala;
  const x0 = 95;
  const y0 = 40;
  const C = P(x0, y0 + aPx);
  const A = P(x0, y0);
  const B = P(x0 + bPx, y0 + aPx);
  const etichetta = (quale: 'a' | 'b' | 'c', valore: number) =>
    dati.ignota === quale ? '?' : `${valore}${unita}`;
  const prims: Prim[] = [
    { t: 'poly', punti: [A, C, B], riempi: 'pieno', bordo: 'base', spessore: 2, chiusa: true },
    { t: 'angoloRetto', v: C, a: A, b: B, lato: 13 },
    { t: 'linea', da: A, a: B, tinta: dati.ignota === 'c' ? 'rosso' : 'base', spessore: 2.4 },
    { t: 'quota', da: C, a: A, scarto: -24, testo: etichetta('a', dati.a), tinta: dati.ignota === 'a' ? 'rosso' : 'blu', corpo: 12 },
    { t: 'quota', da: C, a: B, scarto: 26, testo: etichetta('b', dati.b), tinta: dati.ignota === 'b' ? 'rosso' : 'verde', corpo: 12 },
    {
      t: 'testo',
      p: P((A.x + B.x) / 2 + 26, (A.y + B.y) / 2 - 10),
      testo: etichetta('c', dati.c),
      tinta: dati.ignota === 'c' ? 'rosso' : 'base',
      corpo: 13,
      peso: 'forte',
      ancora: 'inizio',
    },
  ];
  if (dati.segniUguali) {
    prims.push({ t: 'segni', da: C, a: A, quanti: 1, tinta: 'blu' });
    prims.push({ t: 'segni', da: C, a: B, quanti: 1, tinta: 'blu' });
    prims.push({ t: 'angolo', v: A, a: B, b: C, r: 20, testo: '45°', tinta: 'ocra' });
    prims.push({ t: 'angolo', v: B, a: C, b: A, r: 20, testo: '45°', tinta: 'ocra' });
  }
  registra(nome, { w: Math.round(x0 + bPx + 86), h: Math.round(y0 + aPx + 58), prims });
}

triangoloRettangolo('es-pitagora-3-4', { a: 3, b: 4, c: 5, ignota: 'c' });
triangoloRettangolo('es-pitagora-6-10', { a: 6, b: 8, c: 10, ignota: 'b' });
triangoloRettangolo('es-isoscele-6', { a: 6, b: 6, c: 8.49, ignota: 'c', segniUguali: true });
triangoloRettangolo('es-isoscele-4', { a: 4, b: 4, c: 5.66, ignota: 'c', segniUguali: true });

// ---------------------------------------------------------------------------
// Cerchio e settore quotati
// ---------------------------------------------------------------------------

function cerchioQuotato(nome: string, r: number, unita = ''): void {
  const R = 74;
  const c = P(100, 100);
  registra(nome, {
    w: 260,
    h: 200,
    prims: [
      { t: 'cerchio', c, r: R, riempi: 'pieno', bordo: 'base', spessore: 2.4 },
      { t: 'linea', da: c, a: puntoSuCerchio(c, R, 40), tinta: 'blu', spessore: 2.2 },
      { t: 'cerchio', c, r: 3, riempi: 'base', bordo: 'base' },
      { t: 'testo', p: P(c.x + 28, c.y - 32), testo: `r = ${r}${unita}`, tinta: 'blu', corpo: 12, peso: 'forte', ancora: 'inizio' },
      { t: 'testo', p: P(c.x, c.y + 14), testo: 'A = ?', tinta: 'rosso', corpo: 14, peso: 'forte', ancora: 'mezzo' },
    ],
  });
}

cerchioQuotato('es-cerchio-r2', 2);

function settoreQuotato(nome: string, gradi: number, r: number, unita = ''): void {
  const R = 76;
  const c = P(105, 108);
  const da = 90 - gradi / 2;
  const a = 90 + gradi / 2;
  const q = (v: number) => Math.round(v * 10) / 10;
  const p1 = puntoSuCerchio(c, R, da);
  const p2 = puntoSuCerchio(c, R, a);
  const ampio = gradi > 180 ? 1 : 0;
  const d = `M ${q(c.x)} ${q(c.y)} L ${q(p1.x)} ${q(p1.y)} A ${q(R)} ${q(R)} 0 ${ampio} 0 ${q(p2.x)} ${q(p2.y)} Z`;
  registra(nome, {
    w: 280,
    h: 215,
    prims: [
      { t: 'cerchio', c, r: R, riempi: 'pieno', bordo: 'base', spessore: 2 },
      { t: 'path', d, riempi: 'blu', bordo: 'blu', spessore: 2 },
      { t: 'linea', da: c, a: p1, tinta: 'base', spessore: 1.6 },
      { t: 'linea', da: c, a: p2, tinta: 'base', spessore: 1.6 },
      { t: 'angolo', v: c, a: p1, b: p2, r: 26, testo: `${gradi}°`, tinta: 'ocra' },
      { t: 'testo', p: P(c.x + 26, c.y + 44), testo: `r = ${r}${unita}`, tinta: 'verde', corpo: 12, peso: 'forte', ancora: 'inizio' },
      { t: 'testo', p: P(272, 40), testo: 'A = ?', tinta: 'rosso', corpo: 14, peso: 'forte', ancora: 'fine' },
    ],
  });
}

settoreQuotato('es-settore-90-6', 90, 6);

// ---------------------------------------------------------------------------
// Solidi quotati
// ---------------------------------------------------------------------------

const DX = 38;
const DY = 30;
const dietro = (p: Punto): Punto => P(p.x + DX, p.y - DY);

function prismaQuotato(nome: string, dati: { a: number; b: number; h: number; unita?: string; cubo?: boolean }): void {
  const unita = dati.unita ?? ' cm';
  // Larghezza e altezza del disegno seguono il rapporto fra le misure vere.
  const scala = 120 / Math.max(dati.a, dati.h);
  const larg = Math.max(60, dati.a * scala);
  const alt = Math.max(50, dati.h * scala);
  const A = P(62, 60);
  const B = P(62 + larg, 60);
  const C = P(62 + larg, 60 + alt);
  const D = P(62, 60 + alt);
  const A2 = dietro(A);
  const B2 = dietro(B);
  const C2 = dietro(C);
  const D2 = dietro(D);
  const prims: Prim[] = [
    { t: 'poly', punti: [A, A2, B2, B], riempi: 'pieno', bordo: 'base', spessore: 1.6, chiusa: true },
    { t: 'poly', punti: [B, B2, C2, C], riempi: 'pieno', bordo: 'base', spessore: 1.6, chiusa: true },
    { t: 'poly', punti: [A, B, C, D], riempi: 'pieno', bordo: 'base', spessore: 2.2, chiusa: true },
    { t: 'linea', da: D, a: D2, tinta: 'tenue', spessore: 1.2, tratteggio: true },
    { t: 'linea', da: D2, a: A2, tinta: 'tenue', spessore: 1.2, tratteggio: true },
    { t: 'linea', da: D2, a: C2, tinta: 'tenue', spessore: 1.2, tratteggio: true },
    { t: 'quota', da: D, a: C, scarto: 22, testo: `${dati.a}${unita}`, tinta: 'blu', corpo: 11 },
    { t: 'quota', da: D, a: A, scarto: -24, testo: `${dati.h}${unita}`, tinta: 'verde', corpo: 11 },
    { t: 'testo', p: P(C2.x + 46, C2.y - 6), testo: 'V = ?', tinta: 'rosso', corpo: 13, peso: 'forte', ancora: 'fine' },
  ];
  if (!dati.cubo) {
    prims.push({ t: 'linea', da: B, a: B2, tinta: 'ocra', spessore: 2 });
    prims.push({ t: 'testo', p: P(B.x + DX / 2 + 8, B.y - DY / 2 - 6), testo: `${dati.b}${unita}`, tinta: 'ocra', corpo: 11, peso: 'forte', ancora: 'inizio' });
  }
  registra(nome, { w: Math.round(62 + larg + DX + 70), h: Math.round(60 + alt + 54), prims });
}

prismaQuotato('es-prisma-50-80', { a: 50, b: 50, h: 80 });
prismaQuotato('es-cubo-10', { a: 10, b: 10, h: 10, cubo: true });
prismaQuotato('es-cubo-2dm', { a: 2, b: 2, h: 2, unita: ' dm', cubo: true });

function conoQuotato(nome: string, dati: { r: number; h: number; unita?: string; chiede: 'apotema' | 'volume' }): void {
  const unita = dati.unita ?? ' cm';
  const scala = 110 / Math.max(dati.r * 2, dati.h);
  const rx = Math.max(42, dati.r * scala);
  const alt = Math.max(70, dati.h * scala);
  const ry = Math.max(14, rx * 0.3);
  const cx = 110;
  const base = P(cx, 50 + alt);
  const vertice = P(cx, 50);
  const destra = P(cx + rx, base.y);
  const sinistra = P(cx - rx, base.y);
  const q = (v: number) => Math.round(v * 10) / 10;
  const mezza = (meta: 'sotto' | 'sopra') =>
    `M ${q(cx - rx)} ${q(base.y)} A ${q(rx)} ${q(ry)} 0 0 ${meta === 'sotto' ? 0 : 1} ${q(cx + rx)} ${q(base.y)}`;
  registra(nome, {
    w: Math.round(cx + rx + 110),
    h: Math.round(50 + alt + ry + 36),
    prims: [
      { t: 'poly', punti: [sinistra, vertice, destra], riempi: 'pieno', bordo: 'base', spessore: 2, chiusa: true },
      { t: 'path', d: mezza('sotto'), bordo: 'base', spessore: 2 },
      { t: 'path', d: mezza('sopra'), bordo: 'tenue', spessore: 1.2, tratteggio: true },
      { t: 'linea', da: vertice, a: base, tinta: 'blu', spessore: 1.8, tratteggio: true },
      { t: 'linea', da: base, a: destra, tinta: 'verde', spessore: 2.2 },
      { t: 'linea', da: vertice, a: destra, tinta: dati.chiede === 'apotema' ? 'rosso' : 'base', spessore: 2.4 },
      { t: 'angoloRetto', v: base, a: vertice, b: destra, lato: 10, tinta: 'blu' },
      { t: 'testo', p: P(cx - 8, (50 + base.y) / 2), testo: `${dati.h}${unita}`, tinta: 'blu', corpo: 11, peso: 'forte', ancora: 'fine' },
      { t: 'testo', p: P(cx + rx / 2, base.y - 12), testo: `${dati.r}${unita}`, tinta: 'verde', corpo: 11, peso: 'forte', ancora: 'mezzo' },
      {
        t: 'testo',
        p: P(cx + rx + 12, (50 + base.y) / 2 - 6),
        testo: dati.chiede === 'apotema' ? 'a = ?' : 'V = ?',
        tinta: 'rosso',
        corpo: 13,
        peso: 'forte',
        ancora: 'inizio',
      },
    ],
  });
}

conoQuotato('es-cono-3-4-apotema', { r: 3, h: 4, chiede: 'apotema' });
conoQuotato('es-cono-3-4-volume', { r: 3, h: 4, chiede: 'volume' });

function cilindroQuotato(nome: string, dati: { r: number; h: number; unita?: string }): void {
  const unita = dati.unita ?? ' cm';
  const scala = 110 / Math.max(dati.r * 2, dati.h);
  const rx = Math.max(40, dati.r * scala);
  const alt = Math.max(70, dati.h * scala);
  const ry = Math.max(14, rx * 0.32);
  const cx = 110;
  const alto = P(cx, 48);
  const basso = P(cx, 48 + alt);
  const q = (v: number) => Math.round(v * 10) / 10;
  const mezza = (meta: 'sotto' | 'sopra') =>
    `M ${q(cx - rx)} ${q(basso.y)} A ${q(rx)} ${q(ry)} 0 0 ${meta === 'sotto' ? 0 : 1} ${q(cx + rx)} ${q(basso.y)}`;
  registra(nome, {
    w: Math.round(cx + rx + 110),
    h: Math.round(48 + alt + ry + 34),
    prims: [
      { t: 'poly', punti: [P(cx - rx, alto.y), P(cx + rx, alto.y), P(cx + rx, basso.y), P(cx - rx, basso.y)], riempi: 'pieno', bordo: 'base', spessore: 0, chiusa: true },
      { t: 'linea', da: P(cx - rx, alto.y), a: P(cx - rx, basso.y), tinta: 'base', spessore: 2 },
      { t: 'linea', da: P(cx + rx, alto.y), a: P(cx + rx, basso.y), tinta: 'base', spessore: 2 },
      { t: 'path', d: mezza('sotto'), bordo: 'base', spessore: 2 },
      { t: 'path', d: mezza('sopra'), bordo: 'tenue', spessore: 1.2, tratteggio: true },
      { t: 'ellisse', c: alto, rx, ry, riempi: 'pieno', bordo: 'base', spessore: 2 },
      { t: 'linea', da: alto, a: P(cx + rx, alto.y), tinta: 'blu', spessore: 2 },
      { t: 'testo', p: P(cx + rx / 2, alto.y - 11), testo: `${dati.r}${unita}`, tinta: 'blu', corpo: 11, peso: 'forte', ancora: 'mezzo' },
      { t: 'quota', da: P(cx + rx + 18, basso.y), a: P(cx + rx + 18, alto.y), scarto: 0, testo: `${dati.h}${unita}`, tinta: 'verde', corpo: 11 },
      { t: 'testo', p: P(cx + rx + 104, 70), testo: 'V = ?', tinta: 'rosso', corpo: 13, peso: 'forte', ancora: 'fine' },
    ],
  });
}

cilindroQuotato('es-cilindro-2-5', { r: 2, h: 5 });

function sferaQuotata(nome: string, r: number, unita = ' cm'): void {
  const R = 72;
  const c = P(100, 100);
  const q = (v: number) => Math.round(v * 10) / 10;
  const mezza = (meta: 'sotto' | 'sopra') =>
    `M ${q(c.x - R)} ${q(c.y)} A ${q(R)} ${q(22)} 0 0 ${meta === 'sotto' ? 0 : 1} ${q(c.x + R)} ${q(c.y)}`;
  registra(nome, {
    w: 280,
    h: 200,
    prims: [
      { t: 'cerchio', c, r: R, riempi: 'pieno', bordo: 'base', spessore: 2.4 },
      { t: 'path', d: mezza('sotto'), bordo: 'base', spessore: 1.6 },
      { t: 'path', d: mezza('sopra'), bordo: 'tenue', spessore: 1.2, tratteggio: true },
      { t: 'linea', da: c, a: P(c.x + R, c.y), tinta: 'blu', spessore: 2 },
      { t: 'cerchio', c, r: 3, riempi: 'base', bordo: 'base' },
      { t: 'testo', p: P(c.x + R / 2, c.y - 10), testo: `${r}${unita}`, tinta: 'blu', corpo: 11, peso: 'forte', ancora: 'mezzo' },
      { t: 'testo', p: P(272, 60), testo: 'V = ?', tinta: 'rosso', corpo: 14, peso: 'forte', ancora: 'fine' },
    ],
  });
}

sferaQuotata('es-sfera-3', 3);

function piramideQuotata(nome: string, dati: { l: number; h: number; unita?: string }): void {
  const unita = dati.unita ?? ' cm';
  const scala = 110 / Math.max(dati.l, dati.h);
  const larg = Math.max(70, dati.l * scala);
  const alt = Math.max(60, dati.h * scala);
  const A = P(55, 60 + alt);
  const B = P(55 + larg, 60 + alt);
  const A2 = dietro(A);
  const B2 = dietro(B);
  const centro = P((A.x + B2.x) / 2, (A.y + B2.y) / 2);
  const vertice = P(centro.x, 60 + alt - alt);
  return registra(nome, {
    w: Math.round(55 + larg + DX + 76),
    h: Math.round(60 + alt + 52),
    prims: [
      { t: 'poly', punti: [A, B, B2, A2], riempi: 'pieno', bordo: 'base', spessore: 1.6, chiusa: true },
      { t: 'poly', punti: [A, B, vertice], riempi: 'pieno', bordo: 'base', spessore: 2, chiusa: true },
      { t: 'poly', punti: [B, B2, vertice], riempi: 'pieno', bordo: 'base', spessore: 1.6, chiusa: true },
      { t: 'linea', da: A2, a: vertice, tinta: 'tenue', spessore: 1.2, tratteggio: true },
      { t: 'linea', da: A2, a: A, tinta: 'tenue', spessore: 1.2, tratteggio: true },
      { t: 'linea', da: A2, a: B2, tinta: 'tenue', spessore: 1.2, tratteggio: true },
      { t: 'linea', da: vertice, a: centro, tinta: 'blu', spessore: 1.8, tratteggio: true },
      { t: 'angoloRetto', v: centro, a: vertice, b: B, lato: 9, tinta: 'blu' },
      { t: 'testo', p: P(centro.x - 7, (vertice.y + centro.y) / 2), testo: `${dati.h}${unita}`, tinta: 'blu', corpo: 11, peso: 'forte', ancora: 'fine' },
      { t: 'quota', da: A, a: B, scarto: 22, testo: `${dati.l}${unita}`, tinta: 'verde', corpo: 11 },
      { t: 'testo', p: P(55 + larg + DX + 70, 76), testo: 'V = ?', tinta: 'rosso', corpo: 13, peso: 'forte', ancora: 'fine' },
    ],
  });
}

piramideQuotata('es-piramide-6-4', { l: 6, h: 4 });

// ---------------------------------------------------------------------------
// Poligoni e angoli degli esercizi
// ---------------------------------------------------------------------------

function poligonoQuotato(nome: string, n: number, nota: string, chiede: string): void {
  const c = P(105, 105);
  const r = 76;
  const v = Array.from({ length: n }, (_, i) => puntoSuCerchio(c, r, 90 + (360 * i) / n));
  return registra(nome, {
    w: 280,
    h: 210,
    prims: [
      { t: 'poly', punti: v, riempi: 'pieno', bordo: 'base', spessore: 2, chiusa: true },
      { t: 'angolo', v: v[0], a: v[1], b: v[n - 1], r: 20, tinta: 'ocra' },
      { t: 'testo', p: P(105, 198), testo: nota, corpo: 12, peso: 'forte', ancora: 'mezzo' },
      { t: 'testo', p: P(272, 70), testo: chiede, tinta: 'rosso', corpo: 13, peso: 'forte', ancora: 'fine' },
    ],
  });
}

poligonoQuotato('es-pentagono', 5, 'n = 5', '? °');
poligonoQuotato('es-esagono', 6, 'n = 6', '? °');
poligonoQuotato('es-nonagono', 9, 'n = 9', '? °');

// Un parallelogramma con un angolo dato e quello consecutivo da trovare.
function parallelogrammaAngolo(nome: string, gradi: number): void {
  const A = P(80, 38);
  const B = P(240, 38);
  const C = P(200, 128);
  const D = P(40, 128);
  return registra(nome, {
    w: 300,
    h: 185,
    prims: [
      { t: 'poly', punti: [A, B, C, D], riempi: 'pieno', bordo: 'base', spessore: 2, chiusa: true },
      { t: 'angolo', v: A, a: B, b: D, r: 24, testo: `${gradi}°`, tinta: 'blu' },
      { t: 'angolo', v: B, a: C, b: A, r: 24, testo: '?', tinta: 'rosso' },
      { t: 'segni', da: A, a: B, quanti: 1, tinta: 'tenue' },
      { t: 'segni', da: D, a: C, quanti: 1, tinta: 'tenue' },
      { t: 'segni', da: A, a: D, quanti: 2, tinta: 'tenue' },
      { t: 'segni', da: B, a: C, quanti: 2, tinta: 'tenue' },
      { t: 'testo', p: P(150, 166), testo: '', chiave: 'fig.consecutiviSupplementari', corpo: 11, tinta: 'viola', ancora: 'mezzo' },
    ],
  });
}

parallelogrammaAngolo('es-parallelogramma-70', 70);

// Il quadrato dell'esercizio, con il lato dato e l'area da trovare.
function quadratoQuotato(nome: string, lato: number, unita = ' cm'): void {
  const A = P(70, 30);
  const B = P(190, 30);
  const C = P(190, 150);
  const D = P(70, 150);
  return registra(nome, {
    w: 280,
    h: 200,
    prims: [
      { t: 'poly', punti: [A, B, C, D], riempi: 'pieno', bordo: 'base', spessore: 2, chiusa: true },
      { t: 'angoloRetto', v: A, a: B, b: D, lato: 11, tinta: 'ocra' },
      { t: 'segni', da: A, a: B, quanti: 1, tinta: 'blu' },
      { t: 'segni', da: B, a: C, quanti: 1, tinta: 'blu' },
      { t: 'segni', da: C, a: D, quanti: 1, tinta: 'blu' },
      { t: 'segni', da: D, a: A, quanti: 1, tinta: 'blu' },
      { t: 'quota', da: D, a: C, scarto: 24, testo: `${lato}${unita}`, tinta: 'blu', corpo: 12 },
      { t: 'testo', p: P(130, 92), testo: 'A = ?', corpo: 15, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' },
    ],
  });
}

quadratoQuotato('es-quadrato-5', 5);

// Due triangoli rettangoli simili: il secondo è il primo ingrandito.
function similiQuotati(nome: string): void {
  // Primo: cateto 3, ipotenusa 5 (quindi l'altro cateto è 4).
  const s = 18;
  const A1 = P(30, 40 + 4 * s);
  const C1 = P(30, 40);
  const B1 = P(30 + 3 * s, 40 + 4 * s);
  // Secondo: tutto il doppio.
  const s2 = 18;
  const A2 = P(150, 40 + 8 * s2 * 0.55);
  const C2 = P(150, 40);
  const B2 = P(150 + 6 * s2 * 0.55, 40 + 8 * s2 * 0.55);
  return registra(nome, {
    w: 320,
    h: 190,
    prims: [
      { t: 'poly', punti: [C1, A1, B1], riempi: 'pieno', bordo: 'base', spessore: 2, chiusa: true },
      { t: 'angoloRetto', v: A1, a: C1, b: B1, lato: 10 },
      { t: 'testo', p: P(22, 40 + 2 * s), testo: '4', tinta: 'blu', corpo: 12, peso: 'forte', ancora: 'fine' },
      { t: 'testo', p: P(30 + 1.5 * s, 40 + 4 * s + 16), testo: '3', tinta: 'verde', corpo: 12, peso: 'forte', ancora: 'mezzo' },
      { t: 'testo', p: P(30 + 2 * s + 10, 40 + 1.6 * s), testo: '5', tinta: 'rosso', corpo: 12, peso: 'forte', ancora: 'inizio' },
      { t: 'poly', punti: [C2, A2, B2], riempi: 'pieno', bordo: 'base', spessore: 2, chiusa: true },
      { t: 'angoloRetto', v: A2, a: C2, b: B2, lato: 10 },
      { t: 'testo', p: P(142, 40 + 2.2 * s2), testo: '?', tinta: 'rosso', corpo: 14, peso: 'forte', ancora: 'fine' },
      { t: 'testo', p: P(150 + 1.7 * s2, 40 + 8 * s2 * 0.55 + 16), testo: '?', tinta: 'rosso', corpo: 13, peso: 'forte', ancora: 'mezzo' },
      { t: 'testo', p: P(150 + 3.4 * s2 + 8, 40 + 1.9 * s2), testo: '10', tinta: 'rosso', corpo: 12, peso: 'forte', ancora: 'inizio' },
      { t: 'testo', p: P(290, 164), testo: '10 : 5 = 2', corpo: 12, peso: 'forte', tinta: 'viola', ancora: 'fine' },
    ],
  });
}

similiQuotati('es-simili-3-5-10');

// Due angoli complementari con uno dato: quello che manca è da trovare.
function complementareQuotato(nome: string, gradi: number): void {
  const v = P(60, 130);
  const orizz = P(210, 130);
  const vert = P(60, 20);
  const mezzo = puntoSuCerchio(v, 118, gradi);
  return registra(nome, {
    w: 300,
    h: 170,
    prims: [
      { t: 'linea', da: v, a: orizz, tinta: 'base', spessore: 2 },
      { t: 'linea', da: v, a: vert, tinta: 'base', spessore: 2 },
      { t: 'linea', da: v, a: mezzo, tinta: 'viola', spessore: 2 },
      { t: 'angolo', v, a: orizz, b: mezzo, r: 32, testo: `${gradi}°`, tinta: 'blu' },
      { t: 'angolo', v, a: mezzo, b: vert, r: 56, testo: '?', tinta: 'rosso' },
      { t: 'angoloRetto', v, a: orizz, b: vert, lato: 13, tinta: 'ocra' },
      { t: 'testo', p: P(290, 150), testo: `${gradi}° + ? = 90°`, corpo: 12, peso: 'forte', ancora: 'fine' },
    ],
  });
}

complementareQuotato('es-complementare-35', 35);

function supplementareQuotato(nome: string, gradi: number): void {
  const v = P(150, 118);
  const destra = P(290, 118);
  const sinistra = P(20, 118);
  const alto = puntoSuCerchio(v, 100, gradi);
  return registra(nome, {
    w: 310,
    h: 165,
    prims: [
      { t: 'linea', da: sinistra, a: destra, tinta: 'base', spessore: 2 },
      { t: 'linea', da: v, a: alto, tinta: 'viola', spessore: 2 },
      { t: 'angolo', v, a: destra, b: alto, r: 36, testo: `${gradi}°`, tinta: 'blu' },
      { t: 'angolo', v, a: alto, b: sinistra, r: 22, testo: '?', tinta: 'rosso' },
      { t: 'testo', p: P(155, 150), testo: `${gradi}° + ? = 180°`, corpo: 12, peso: 'forte', ancora: 'mezzo' },
    ],
  });
}

supplementareQuotato('es-supplementare-110', 110);
