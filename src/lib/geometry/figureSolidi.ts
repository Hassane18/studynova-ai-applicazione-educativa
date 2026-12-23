// I solidi, disegnati in proiezione obliqua: la faccia davanti in vera forma,
// e la stessa faccia ripetuta più indietro, spostata in alto a destra. È il modo
// in cui i solidi si disegnano sui libri di scuola media, e ha un vantaggio
// didattico: la faccia davanti conserva le misure vere, quindi « lato × lato »
// si vede davvero sul disegno.
//
// Gli spigoli che il solido nasconde sono tratteggiati. Serve a far capire che
// il solido è pieno, e che dietro c'è uno spigolo che esiste ma non si vede.
import { registra, type Figura, type Prim, type Punto } from './figure';

const P = (x: number, y: number): Punto => ({ x, y });

function fig(w: number, h: number, prims: Prim[]): Figura {
  return { w, h, prims };
}

// Lo spostamento della faccia di dietro: destra e un po' in alto.
const DX = 38;
const DY = 30;

const dietro = (p: Punto): Punto => P(p.x + DX, p.y - DY);

// Un prisma a base rettangolare, dai quattro vertici della faccia davanti.
// Restituisce le primitive e i punti, così chi lo usa può aggiungere le quote.
function prisma(A: Punto, B: Punto, C: Punto, D: Punto, riempi: 'pieno' | 'blu' = 'pieno') {
  const A2 = dietro(A);
  const B2 = dietro(B);
  const C2 = dietro(C);
  const D2 = dietro(D);
  const prims: Prim[] = [
    // La faccia di sopra e quella di destra, più chiare: danno il volume.
    { t: 'poly', punti: [A, A2, B2, B], riempi, bordo: 'base', spessore: 1.6, chiusa: true },
    { t: 'poly', punti: [B, B2, C2, C], riempi, bordo: 'base', spessore: 1.6, chiusa: true },
    // La faccia davanti, in primo piano.
    { t: 'poly', punti: [A, B, C, D], riempi, bordo: 'base', spessore: 2.2, chiusa: true },
    // Gli spigoli nascosti: ci sono, ma non si vedono.
    { t: 'linea', da: D, a: D2, tinta: 'tenue', spessore: 1.2, tratteggio: true },
    { t: 'linea', da: D2, a: A2, tinta: 'tenue', spessore: 1.2, tratteggio: true },
    { t: 'linea', da: D2, a: C2, tinta: 'tenue', spessore: 1.2, tratteggio: true },
  ];
  return { prims, A2, B2, C2, D2 };
}

// ---------------------------------------------------------------------------
// Cubo e prisma
// ---------------------------------------------------------------------------

registra(
  'cubo',
  fig(300, 212, (() => {
    const A = P(55, 65);
    const B = P(155, 65);
    const C = P(155, 165);
    const D = P(55, 165);
    const { prims } = prisma(A, B, C, D);
    return [
      ...prims,
      { t: 'quota', da: D, a: C, scarto: 22, testo: 's', chiave: 'fig.spigolo', tinta: 'blu' },
      { t: 'quota', da: D, a: A, scarto: -26, testo: 's', tinta: 'blu' },
      { t: 'testo', p: P(262, 70), testo: 'V = s³', corpo: 14, peso: 'forte', tinta: 'rosso', ancora: 'fine' },
      { t: 'testo', p: P(262, 94), testo: 'A = 6 · s²', corpo: 12, peso: 'forte', tinta: 'verde', ancora: 'fine' },
    ];
  })()),
);

registra(
  'prisma-rettangolare',
  fig(320, 200, (() => {
    const A = P(50, 75);
    const B = P(180, 75);
    const C = P(180, 160);
    const D = P(50, 160);
    const { prims, B2 } = prisma(A, B, C, D);
    return [
      ...prims,
      { t: 'quota', da: D, a: C, scarto: 22, testo: 'a', tinta: 'blu' },
      { t: 'quota', da: C, a: B, scarto: 26, testo: 'h', chiave: 'fig.altezza', tinta: 'verde' },
      { t: 'linea', da: B, a: B2, tinta: 'ocra', spessore: 2 },
      { t: 'testo', p: P(222, 56), testo: 'b', tinta: 'ocra', corpo: 12, peso: 'forte', ancora: 'mezzo' },
      { t: 'testo', p: P(300, 110), testo: 'V = a · b · h', corpo: 12, peso: 'forte', tinta: 'rosso', ancora: 'fine' },
      { t: 'testo', p: P(300, 132), testo: '', chiave: 'fig.areaBasePerH', corpo: 10, tinta: 'viola', ancora: 'fine' },
    ];
  })()),
);

// Il prisma e la piramide affiancati: stessa base, stessa altezza, e la
// piramide ne contiene un terzo. È il senso della lezione, e un disegno lo
// spiega meglio di una frase.
registra(
  'prisma-piramide-terzo',
  fig(340, 210, (() => {
    const A = P(30, 80);
    const B = P(120, 80);
    const C = P(120, 165);
    const D = P(30, 165);
    const { prims } = prisma(A, B, C, D);
    // La piramide, con la stessa base e la stessa altezza.
    const bA = P(200, 165);
    const bB = P(290, 165);
    const bB2 = dietro(bB);
    const bA2 = dietro(bA);
    const vertice = P((bA.x + bB2.x) / 2, 80 - DY / 2);
    return [
      ...prims,
      { t: 'poly', punti: [bA, bB, bB2, bA2], riempi: 'pieno', bordo: 'base', spessore: 1.6, chiusa: true },
      { t: 'poly', punti: [bA, bB, vertice], riempi: 'pieno', bordo: 'base', spessore: 2, chiusa: true },
      { t: 'poly', punti: [bB, bB2, vertice], riempi: 'pieno', bordo: 'base', spessore: 1.6, chiusa: true },
      { t: 'linea', da: bA2, a: vertice, tinta: 'tenue', spessore: 1.2, tratteggio: true },
      { t: 'linea', da: bA2, a: bA, tinta: 'tenue', spessore: 1.2, tratteggio: true },
      { t: 'linea', da: bA2, a: bB2, tinta: 'tenue', spessore: 1.2, tratteggio: true },
      { t: 'testo', p: P(75, 195), testo: 'V = Ab · h', corpo: 12, peso: 'forte', tinta: 'blu', ancora: 'mezzo' },
      { t: 'testo', p: P(248, 195), testo: 'V = Ab · h : 3', corpo: 12, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' },
      { t: 'testo', p: P(170, 40), testo: '', chiave: 'fig.unTerzo', corpo: 11, tinta: 'viola', peso: 'forte', ancora: 'mezzo' },
    ];
  })()),
);

registra(
  'piramide',
  fig(300, 210, (() => {
    const A = P(60, 170);
    const B = P(190, 170);
    const B2 = dietro(B);
    const A2 = dietro(A);
    const centro = P((A.x + B2.x) / 2, (A.y + B2.y) / 2);
    const vertice = P(centro.x, 40);
    return [
      { t: 'poly', punti: [A, B, B2, A2], riempi: 'pieno', bordo: 'base', spessore: 1.6, chiusa: true },
      { t: 'poly', punti: [A, B, vertice], riempi: 'pieno', bordo: 'base', spessore: 2, chiusa: true },
      { t: 'poly', punti: [B, B2, vertice], riempi: 'pieno', bordo: 'base', spessore: 1.6, chiusa: true },
      { t: 'linea', da: A2, a: vertice, tinta: 'tenue', spessore: 1.2, tratteggio: true },
      { t: 'linea', da: A2, a: A, tinta: 'tenue', spessore: 1.2, tratteggio: true },
      { t: 'linea', da: A2, a: B2, tinta: 'tenue', spessore: 1.2, tratteggio: true },
      // L'altezza: dal vertice al centro della base, e l'angolo retto.
      { t: 'linea', da: vertice, a: centro, tinta: 'blu', spessore: 1.8, tratteggio: true },
      { t: 'angoloRetto', v: centro, a: vertice, b: B, lato: 9, tinta: 'blu' },
      { t: 'testo', p: P(centro.x - 6, 110), testo: 'h', tinta: 'blu', corpo: 13, peso: 'forte', ancora: 'fine' },
      { t: 'quota', da: A, a: B, scarto: 22, testo: 'l', chiave: 'fig.lato', tinta: 'verde' },
      { t: 'testo', p: P(290, 70), testo: 'V = Ab · h : 3', corpo: 12, peso: 'forte', tinta: 'rosso', ancora: 'fine' },
    ];
  })()),
);

// ---------------------------------------------------------------------------
// Solidi rotondi
// ---------------------------------------------------------------------------

const q = (v: number) => Math.round(v * 10) / 10;

// La metà di un'ellisse: « sotto » è la parte che si vede, « sopra » quella che
// il solido nasconde. Servono per cilindro e cono: il bordo della base davanti
// si vede, quello dietro no.
function mezzaEllisse(c: Punto, rx: number, ry: number, meta: 'sotto' | 'sopra'): string {
  const sx = c.x - rx;
  const dx = c.x + rx;
  const verso = meta === 'sotto' ? 0 : 1;
  return `M ${q(sx)} ${q(c.y)} A ${q(rx)} ${q(ry)} 0 0 ${verso} ${q(dx)} ${q(c.y)}`;
}

registra(
  'cilindro',
  fig(300, 210, (() => {
    const cx = 120;
    const rx = 62;
    const ry = 20;
    const alto = P(cx, 55);
    const basso = P(cx, 165);
    return [
      // Il corpo: il rettangolo fra le due basi.
      { t: 'poly', punti: [P(cx - rx, alto.y), P(cx + rx, alto.y), P(cx + rx, basso.y), P(cx - rx, basso.y)], riempi: 'pieno', bordo: 'base', spessore: 0, chiusa: true },
      { t: 'linea', da: P(cx - rx, alto.y), a: P(cx - rx, basso.y), tinta: 'base', spessore: 2 },
      { t: 'linea', da: P(cx + rx, alto.y), a: P(cx + rx, basso.y), tinta: 'base', spessore: 2 },
      // La base di sotto: davanti si vede, dietro no.
      { t: 'path', d: mezzaEllisse(basso, rx, ry, 'sotto'), bordo: 'base', spessore: 2 },
      { t: 'path', d: mezzaEllisse(basso, rx, ry, 'sopra'), bordo: 'tenue', spessore: 1.2, tratteggio: true },
      // La base di sopra si vede tutta.
      { t: 'ellisse', c: alto, rx, ry, riempi: 'pieno', bordo: 'base', spessore: 2 },
      { t: 'linea', da: alto, a: P(cx + rx, alto.y), tinta: 'blu', spessore: 1.8 },
      { t: 'testo', p: P(cx + 30, alto.y - 8), testo: 'r', tinta: 'blu', corpo: 12, peso: 'forte', ancora: 'mezzo' },
      { t: 'quota', da: P(cx + rx + 16, basso.y), a: P(cx + rx + 16, alto.y), scarto: 0, testo: 'h', chiave: 'fig.altezza', tinta: 'verde' },
      { t: 'testo', p: P(292, 92), testo: 'V = r² · π · h', corpo: 12, peso: 'forte', tinta: 'rosso', ancora: 'fine' },
    ];
  })()),
);

registra(
  'cono-apotema',
  fig(300, 215, (() => {
    const cx = 120;
    const rx = 64;
    const ry = 20;
    const base = P(cx, 170);
    const vertice = P(cx, 45);
    const destra = P(cx + rx, base.y);
    const sinistra = P(cx - rx, base.y);
    return [
      { t: 'poly', punti: [sinistra, vertice, destra], riempi: 'pieno', bordo: 'base', spessore: 2, chiusa: true },
      { t: 'path', d: mezzaEllisse(base, rx, ry, 'sotto'), bordo: 'base', spessore: 2 },
      { t: 'path', d: mezzaEllisse(base, rx, ry, 'sopra'), bordo: 'tenue', spessore: 1.2, tratteggio: true },
      // Il triangolo rettangolo dentro il cono: altezza, raggio, apotema.
      { t: 'linea', da: vertice, a: base, tinta: 'blu', spessore: 1.8, tratteggio: true },
      { t: 'linea', da: base, a: destra, tinta: 'verde', spessore: 2.2 },
      { t: 'linea', da: vertice, a: destra, tinta: 'rosso', spessore: 2.6 },
      { t: 'angoloRetto', v: base, a: vertice, b: destra, lato: 11, tinta: 'blu' },
      { t: 'testo', p: P(cx - 8, 110), testo: 'h', tinta: 'blu', corpo: 13, peso: 'forte', ancora: 'fine' },
      { t: 'testo', p: P(cx + 32, base.y - 12), testo: 'r', tinta: 'verde', corpo: 13, peso: 'forte', ancora: 'mezzo' },
      { t: 'testo', p: P(cx + 44, 100), testo: 'a', chiave: 'fig.apotema', tinta: 'rosso', corpo: 12, peso: 'forte', ancora: 'inizio' },
      { t: 'testo', p: P(290, 190), testo: 'a² = h² + r²', corpo: 12, peso: 'forte', tinta: 'rosso', ancora: 'fine' },
    ];
  })()),
);

registra(
  'sfera',
  fig(280, 200, (() => {
    const c = P(110, 100);
    const r = 72;
    return [
      { t: 'cerchio', c, r, riempi: 'pieno', bordo: 'base', spessore: 2.4 },
      // L'equatore: davanti si vede, dietro è nascosto.
      { t: 'path', d: mezzaEllisse(c, r, 22, 'sotto'), bordo: 'base', spessore: 1.6 },
      { t: 'path', d: mezzaEllisse(c, r, 22, 'sopra'), bordo: 'tenue', spessore: 1.2, tratteggio: true },
      { t: 'linea', da: c, a: P(c.x + r, c.y), tinta: 'blu', spessore: 2 },
      { t: 'cerchio', c, r: 3, riempi: 'base', bordo: 'base' },
      { t: 'testo', p: P(c.x + 36, c.y - 10), testo: 'r', tinta: 'blu', corpo: 13, peso: 'forte', ancora: 'mezzo' },
      { t: 'testo', p: P(272, 80), testo: 'V = 4/3 · π · r³', corpo: 12, peso: 'forte', tinta: 'rosso', ancora: 'fine' },
      { t: 'testo', p: P(272, 104), testo: 'A = 4 · π · r²', corpo: 12, peso: 'forte', tinta: 'verde', ancora: 'fine' },
    ];
  })()),
);
