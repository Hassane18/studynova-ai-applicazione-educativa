// Le figure del corso completo di fisica, parte 10 « Magnetismo ed elettromagnetismo » (fis-p10-*, es-fis-p10-*).
// Disegnate con la regola del centro: il punto p di una scritta è il suo centro visivo.
// Un magnete è una sbarra con la metà nord rossa chiara (N) e la metà sud azzurra (S), come nella parte 4.
// Fonti: Wikipedia (English) « Magnet » (due poli, poli uguali si respingono e opposti si attraggono; spezzando un magnete si
// ottengono due magneti completi; materiali ferromagnetici: ferro, acciaio, nichel, cobalto; l'alluminio è attirato
// debolissimamente, rame, acqua e plastica respinti ancora più debolmente; si smagnetizza scaldando oltre la temperatura di Curie o
// con colpi), « Magnetic domain » (Weiss, 1906: domini con i momenti allineati, direzioni diverse da un dominio all'altro),
// « Magnetic field » (le linee escono dal nord ed entrano nel sud, non si incrociano, l'ago di una bussola è tangente a esse),
// « Earth's magnetic field » (un dipolo inclinato di circa 11° sull'asse di rotazione; il polo nord geomagnetico è un polo sud del
// campo), « Magnetic declination » e swisstopo (la declinazione è l'angolo fra nord magnetico e nord geografico).
import { arcoPath, registra, type Figura, type Prim, type Punto, type Tinta } from './figure';
import { campo, carica, pilaSimbolo } from './figureFisicaP9';
import { lampadina, interruttore } from './fisica';

const P = (x: number, y: number): Punto => ({ x, y });
const d1 = (v: number): number => Math.round(v * 10) / 10;
const GR = Math.PI / 180;

function fig(w: number, h: number, prims: Prim[], didascaliaChiave?: string): Figura {
  return { w, h, prims, didascaliaChiave };
}

type OpScritta = { chiave?: string; corpo?: number; tinta?: Tinta; peso?: 'normale' | 'forte'; ancora?: 'inizio' | 'mezzo' | 'fine' };
function scritta(x: number, y: number, testo: string, op: OpScritta = {}): Prim {
  return { t: 'testo', p: P(d1(x), d1(y)), testo, chiave: op.chiave, corpo: op.corpo ?? 12, tinta: op.tinta, peso: op.peso ?? 'forte', ancora: op.ancora ?? 'mezzo' };
}
const segmento = (a: Punto, b: Punto, tinta: Tinta = 'base', spessore = 2, tratteggio = false): Prim =>
  ({ t: 'linea', da: P(d1(a.x), d1(a.y)), a: P(d1(b.x), d1(b.y)), tinta, spessore, tratteggio: tratteggio || undefined });
const freccia = (a: Punto, b: Punto, tinta: Tinta, spessore = 2.4): Prim =>
  ({ t: 'freccia', da: P(d1(a.x), d1(a.y)), a: P(d1(b.x), d1(b.y)), tinta, spessore });
const cerchio = (c: Punto, r: number, riempi: Tinta | undefined, bordo: Tinta, spessore = 1.4): Prim =>
  ({ t: 'cerchio', c: P(d1(c.x), d1(c.y)), r, riempi, bordo, spessore });
const rettangolo = (x0: number, y0: number, x1: number, y1: number, riempi?: Tinta, bordo?: Tinta, spessore = 1.2): Prim =>
  ({ t: 'poly', punti: [P(d1(x0), d1(y0)), P(d1(x1), d1(y0)), P(d1(x1), d1(y1)), P(d1(x0), d1(y1))], riempi, bordo, spessore, chiusa: true });

// Un magnete a sbarra di centro c, lungo e alto; angolo in gradi è la direzione in cui sta il nord (0 = a destra, 90 = in basso,
// con y verso il basso come nell'SVG). La metà nord è rossa chiara con la N rossa, la metà sud azzurra con la S blu.
export function magnete(c: Punto, lungo: number, alto: number, angolo: number, corpo = 14): Prim[] {
  const u = P(Math.cos(angolo * GR), Math.sin(angolo * GR));
  const v = P(-u.y, u.x);
  const pt = (s: number, t: number) => P(d1(c.x + u.x * s + v.x * t), d1(c.y + u.y * s + v.y * t));
  const L = lungo / 2;
  const H = alto / 2;
  return [
    { t: 'poly', punti: [pt(0, -H), pt(L, -H), pt(L, H), pt(0, H)], riempi: 'pienoRosso', bordo: 'base', spessore: 1.6, chiusa: true },
    { t: 'poly', punti: [pt(-L, -H), pt(0, -H), pt(0, H), pt(-L, H)], riempi: 'pieno', bordo: 'base', spessore: 1.6, chiusa: true },
    scritta(pt(L / 2, 0).x, pt(L / 2, 0).y, 'N', { corpo, tinta: 'rosso' }),
    scritta(pt(-L / 2, 0).x, pt(-L / 2, 0).y, 'S', { corpo, tinta: 'blu' }),
  ];
}
// I due poli « puntiformi » di un magnete, rientrati di « dentro » dalle estremità: il nord vale +1, il sud −1.
export function poliDi(c: Punto, lungo: number, angolo: number, dentro: number): { c: Punto; q: number }[] {
  const u = P(Math.cos(angolo * GR), Math.sin(angolo * GR));
  const s = lungo / 2 - dentro;
  return [{ c: P(c.x + u.x * s, c.y + u.y * s), q: 1 }, { c: P(c.x - u.x * s, c.y - u.y * s), q: -1 }];
}
// L'ago di una bussola: rombo con la metà nord rossa (punta verso dir) e la metà sud grigia.
export function ago(c: Punto, lungo: number, dir: Punto, largo = 4): Prim[] {
  const l = Math.hypot(dir.x, dir.y);
  const u = P(dir.x / l, dir.y / l);
  const v = P(-u.y, u.x);
  const punta = P(d1(c.x + (u.x * lungo) / 2), d1(c.y + (u.y * lungo) / 2));
  const coda = P(d1(c.x - (u.x * lungo) / 2), d1(c.y - (u.y * lungo) / 2));
  const a = P(d1(c.x + v.x * largo), d1(c.y + v.y * largo));
  const b = P(d1(c.x - v.x * largo), d1(c.y - v.y * largo));
  return [
    { t: 'poly', punti: [punta, a, b], riempi: 'rosso', bordo: 'base', spessore: 0.8, chiusa: true },
    { t: 'poly', punti: [coda, a, b], riempi: 'grigio', bordo: 'base', spessore: 0.8, chiusa: true },
  ];
}

// Segue una linea del campo di più poli (nord +1, sud −1) dal punto di partenza, a passi piccoli lungo il campo, finché arriva
// vicino a un polo sud o esce dal riquadro (l'ultimo punto allora sta sul bordo).
export type Riquadro = { x0: number; y0: number; x1: number; y1: number };
export function traccia(poli: { c: Punto; q: number }[], inizio: Punto, riquadro: Riquadro, passo: number, arrivo: number): Punto[] {
  let p = inizio;
  const punti: Punto[] = [p];
  const dir = (q: Punto) => { const e = campo(poli, q); const l = Math.hypot(e.x, e.y); return P(e.x / l, e.y / l); };
  for (let i = 0; i < 6000; i++) {
    const k1 = dir(p);
    const k2 = dir(P(p.x + (k1.x * passo) / 2, p.y + (k1.y * passo) / 2));
    const n = P(p.x + k2.x * passo, p.y + k2.y * passo);
    const fuori = n.x < riquadro.x0 || n.x > riquadro.x1 || n.y < riquadro.y0 || n.y > riquadro.y1;
    if (fuori) {
      let t = 1;
      if (n.x < riquadro.x0) t = Math.min(t, (riquadro.x0 - p.x) / (n.x - p.x));
      if (n.x > riquadro.x1) t = Math.min(t, (riquadro.x1 - p.x) / (n.x - p.x));
      if (n.y < riquadro.y0) t = Math.min(t, (riquadro.y0 - p.y) / (n.y - p.y));
      if (n.y > riquadro.y1) t = Math.min(t, (riquadro.y1 - p.y) / (n.y - p.y));
      punti.push(P(p.x + (n.x - p.x) * t, p.y + (n.y - p.y) * t));
      break;
    }
    p = n;
    punti.push(p);
    if (poli.some((s) => s.q < 0 && Math.hypot(p.x - s.c.x, p.y - s.c.y) <= arrivo)) break;
  }
  return punti;
}
// Toglie dalla linea i pezzi dentro i magneti (rettangoli allineati agli assi): resta il tratto fra il primo e l'ultimo punto
// fuori, con i due punti di bordo calcolati esattamente.
export function fuoriDai(punti: Punto[], scatole: Riquadro[]): Punto[] {
  const dentro = (p: Punto) => scatole.some((s) => p.x >= s.x0 && p.x <= s.x1 && p.y >= s.y0 && p.y <= s.y1);
  const bordo = (a: Punto, b: Punto): Punto => {
    // a fuori, b dentro: dimezza finché il punto trovato sta a meno di 0,01 dal bordo.
    let lo = a, hi = b;
    for (let k = 0; k < 30; k++) { const m = P((lo.x + hi.x) / 2, (lo.y + hi.y) / 2); if (dentro(m)) hi = m; else lo = m; }
    return lo;
  };
  const i0 = punti.findIndex((p) => !dentro(p));
  let i1 = punti.length - 1;
  while (i1 > i0 && dentro(punti[i1])) i1--;
  const out = punti.slice(i0, i1 + 1);
  if (i0 > 0) out.unshift(bordo(punti[i0], punti[i0 - 1]));
  if (i1 < punti.length - 1) out.push(bordo(punti[i1], punti[i1 + 1]));
  return out;
}
// Un punto ogni tanto, ma sempre il primo e l'ultimo, arrotondati al decimo.
function diradato(punti: Punto[], ogni: number): Punto[] {
  const out = punti.filter((_, i) => i % ogni === 0);
  if (out[out.length - 1] !== punti[punti.length - 1]) out.push(punti[punti.length - 1]);
  return out.map((p) => P(d1(p.x), d1(p.y)));
}
// La linea disegnata, con una punta di freccia a metà nel verso del campo.
function lineaConFreccia(punti: Punto[], tinta: Tinta, ogni = 5): Prim[] {
  const out: Prim[] = [{ t: 'poly', punti: diradato(punti, ogni), bordo: tinta, spessore: 1.4, chiusa: false }];
  const m = Math.floor(punti.length / 2);
  const a = punti[m];
  const b = punti[Math.min(m + 5, punti.length - 1)];
  out.push(freccia(a, b, tinta, 1.4));
  return out;
}
const scatola = (c: Punto, lungo: number, alto: number): Riquadro => ({ x0: c.x - lungo / 2, y0: c.y - alto / 2, x1: c.x + lungo / 2, y1: c.y + alto / 2 });

// ---------------------------------------------------------------------------
// Lezioni 1–4 (posizioni 1001–1004)
// ---------------------------------------------------------------------------
export const DATI_P10A = {
  // Tre coppie di magneti: per ogni riga, in che direzione sta il nord del magnete di sinistra e di quello di destra.
  poli: {
    lungo: 110, alto: 28, xa: 95, xb: 305,
    righe: [
      { y: 40, nordA: 0, nordB: 0, chiave: 'fis.p10.attraggono' },
      { y: 118, nordA: 0, nordB: 180, chiave: 'fis.p10.respingonoN' },
      { y: 196, nordA: 180, nordB: 0, chiave: 'fis.p10.respingonoS' },
    ],
  },
  materiali: {
    magnete: { c: P(200, 38), lungo: 140, alto: 28 },
    attirati: ['fis.p10.ferro', 'fis.p10.acciaio', 'fis.p10.nichel', 'fis.p10.cobalto'],
    nonAttirati: ['fis.p10.alluminio', 'fis.p10.rame', 'fis.p10.plastica', 'fis.p10.acqua'],
    righe: [118, 152, 186, 220], sinistra: [40, 170], destra: [230, 360], alto: 26,
  },
  domini: {
    sbarre: [{ x0: 14, x1: 184 }, { x0: 216, x1: 386 }], y0: 60, y1: 150, colonne: 5, righe: 3, lungo: 20,
    // Le direzioni dei 15 magneti elementari del ferro non magnetizzato (in gradi): scelte a caso una volta per tutte.
    angoli: [20, 250, 135, 310, 70, 190, 345, 110, 230, 45, 160, 290, 15, 205, 95],
  },
  spezzato: {
    alto: 30,
    righe: [
      { y: 44, pezzi: [[80, 320]], chiave: 'fis.p10.intero' },
      { y: 110, pezzi: [[60, 180], [220, 340]], chiave: 'fis.p10.dueMagneti' },
      { y: 176, pezzi: [[40, 100], [120, 180], [220, 280], [300, 360]], chiave: 'fis.p10.quattroMagneti' },
    ],
  },
  linee: {
    magnete: { c: P(200, 136), lungo: 110, alto: 26 }, dentro: 8,
    riquadro: { x0: 4, y0: 4, x1: 396, y1: 268 }, passo: 1, arrivo: 3,
    // Le partenze dal nord (angoli in gradi, verso destra = 0, in basso positivo) e una linea che arriva al sud da sinistra.
    partenze: [0, 73, -73, 90, -90, 110, -110, 135, -135],
    daSinistra: P(4, 136),
    aghi: [P(200, 70), P(200, 202), P(60, 136), P(340, 136), P(96, 64), P(304, 208)], lungoAgo: 26,
  },
  dueMagneti: {
    lungo: 110, alto: 24, xa: 95, xb: 305, dentro: 8, passo: 1, arrivo: 3,
    sopra: { y: 88, riquadro: { x0: 4, y0: 28, x1: 396, y1: 148 }, nordB: 0, partenze: [0, 25, -25, 50, -50] },
    sotto: { y: 240, riquadro: { x0: 4, y0: 180, x1: 396, y1: 300 }, nordB: 180, partenze: [20, -20, 45, -45, 75, -75] },
  },
  terra: {
    c: P(200, 132), R: 62, inclinazione: 11, asse: 36, magnete: { lungo: 64, alto: 18 },
    // Linee del dipolo r = L · R · sin²θ, fuori dal globo, per questi L.
    gusci: [1.7, 2.35, 2.9],
  },
  declinazione: {
    c: P(200, 150), r: 92, disegnato: 15, vero: 3.7, ago: 150,
  },
};

// Lezione 1 — i poli: nord e sud si attraggono, poli uguali si respingono.
{
  const D = DATI_P10A.poli;
  const prims: Prim[] = [];
  for (const rg of D.righe) {
    prims.push(...magnete(P(D.xa, rg.y), D.lungo, D.alto, rg.nordA), ...magnete(P(D.xb, rg.y), D.lungo, D.alto, rg.nordB));
    const a1 = D.xa + D.lungo / 2;
    const b0 = D.xb - D.lungo / 2;
    const polo = (nord: number, lato: 'destra' | 'sinistra') => ((nord === 0) === (lato === 'destra') ? 'N' : 'S');
    const si = polo(rg.nordA, 'destra') !== polo(rg.nordB, 'sinistra');
    if (si) {
      prims.push(freccia(P(a1 + 4, rg.y), P(a1 + 34, rg.y), 'verde'), freccia(P(b0 - 4, rg.y), P(b0 - 34, rg.y), 'verde'));
    } else {
      const a0 = D.xa - D.lungo / 2;
      const b1 = D.xb + D.lungo / 2;
      prims.push(freccia(P(a0 - 4, rg.y), P(a0 - 32, rg.y), 'rosso'), freccia(P(b1 + 4, rg.y), P(b1 + 32, rg.y), 'rosso'));
    }
    prims.push(scritta(200, rg.y + 30, '', { chiave: rg.chiave, corpo: 11, tinta: si ? 'verde' : 'rosso' }));
  }
  registra('fis-p10-poli', fig(400, 244, prims, 'fis.p10.poliDid'));
}

// Lezione 1 — i materiali: ferro, acciaio, nichel e cobalto sono attirati; su alluminio, rame, plastica e acqua non si nota nulla.
{
  const D = DATI_P10A.materiali;
  const prims: Prim[] = [...magnete(D.magnete.c, D.magnete.lungo, D.magnete.alto, 0)];
  const xs = (D.sinistra[0] + D.sinistra[1]) / 2;
  const xd = (D.destra[0] + D.destra[1]) / 2;
  prims.push(scritta(xs, 86, '', { chiave: 'fis.p10.attirati', corpo: 11, tinta: 'verde' }));
  prims.push(scritta(xd, 86, '', { chiave: 'fis.p10.nonAttirati', corpo: 11 }));
  D.righe.forEach((y, i) => {
    prims.push(rettangolo(D.sinistra[0], y - D.alto / 2, D.sinistra[1], y + D.alto / 2, 'pienoVerde', 'verde', 1.4));
    prims.push(scritta(xs, y, '', { chiave: D.attirati[i], corpo: 12, peso: 'normale' }));
    prims.push(rettangolo(D.destra[0], y - D.alto / 2, D.destra[1], y + D.alto / 2, undefined, 'tenue', 1.4));
    prims.push(scritta(xd, y, '', { chiave: D.nonAttirati[i], corpo: 12, peso: 'normale' }));
  });
  registra('fis-p10-materiali', fig(400, 240, prims, 'fis.p10.materialiDid'));
}

// Lezione 2 — i magneti elementari: nel ferro non magnetizzato sono in disordine, in quello magnetizzato puntano tutti da S a N.
{
  const D = DATI_P10A.domini;
  const prims: Prim[] = [];
  const titoli = [['fis.p10.ferroNon', 'fis.p10.disordine'], ['fis.p10.ferroMagn', 'fis.p10.ordine']];
  D.sbarre.forEach((s, k) => {
    prims.push(rettangolo(s.x0, D.y0, s.x1, D.y1, 'pienoOcra', 'ocra', 1.6));
    const xm = (s.x0 + s.x1) / 2;
    prims.push(scritta(xm, 22, '', { chiave: titoli[k][0], corpo: 12 }));
    prims.push(scritta(xm, 40, '', { chiave: titoli[k][1], corpo: 10, peso: 'normale' }));
    const dx = (s.x1 - s.x0) / D.colonne;
    const dy = (D.y1 - D.y0) / D.righe;
    for (let r = 0; r < D.righe; r++) for (let c = 0; c < D.colonne; c++) {
      const a = (k === 0 ? D.angoli[r * D.colonne + c] : 0) * GR;
      const m = P(s.x0 + dx * (c + 0.5), D.y0 + dy * (r + 0.5));
      const h = P((Math.cos(a) * D.lungo) / 2, (Math.sin(a) * D.lungo) / 2);
      prims.push(freccia(P(m.x - h.x, m.y - h.y), P(m.x + h.x, m.y + h.y), 'rosso', 1.8));
    }
  });
  // Il ferro magnetizzato ha il sud a sinistra e il nord a destra, dove puntano le frecce.
  const s = D.sbarre[1];
  prims.push(scritta(s.x0 + 10, D.y1 + 16, 'S', { corpo: 14, tinta: 'blu' }), scritta(s.x1 - 10, D.y1 + 16, 'N', { corpo: 14, tinta: 'rosso' }));
  prims.push(freccia(P(96, 200), P(122, 200), 'rosso', 1.8));
  prims.push(scritta(130, 200, '', { chiave: 'fis.p10.legendaElementare', corpo: 11, peso: 'normale', ancora: 'inizio' }));
  registra('fis-p10-domini', fig(400, 218, prims, 'fis.p10.dominiDid'));
}

// Lezione 2 — spezzando un magnete si ottengono sempre magneti completi, ognuno con il suo nord e il suo sud.
{
  const D = DATI_P10A.spezzato;
  const prims: Prim[] = [];
  for (const rg of D.righe) {
    for (const [x0, x1] of rg.pezzi) prims.push(...magnete(P((x0 + x1) / 2, rg.y), x1 - x0, D.alto, 0, x1 - x0 < 100 ? 12 : 14));
    prims.push(scritta(200, rg.y - 28, '', { chiave: rg.chiave, corpo: 11 }));
  }
  // La crepa del primo magnete, proprio in mezzo.
  const y = D.righe[0].y;
  const h = D.alto / 2 + 5;
  prims.push({ t: 'poly', punti: [P(200, y - h), P(204, y - h / 2), P(197, y), P(204, y + h / 2), P(200, y + h)], bordo: 'base', spessore: 1.4, chiusa: false });
  registra('fis-p10-spezzato', fig(400, 198, prims, 'fis.p10.spezzatoDid'));
}

// Lezione 3 — le linee di campo di un magnete a sbarra: escono dal nord ed entrano nel sud; gli aghi di bussola le seguono.
{
  const D = DATI_P10A.linee;
  const { c, lungo, alto } = D.magnete;
  const poli = poliDi(c, lungo, 0, D.dentro);
  const nord = poli[0].c;
  const box = scatola(c, lungo, alto);
  const prims: Prim[] = [];
  for (const a of D.partenze) {
    const inizio = P(nord.x + Math.cos(a * GR) * 0.5, nord.y + Math.sin(a * GR) * 0.5);
    prims.push(...lineaConFreccia(fuoriDai(traccia(poli, inizio, D.riquadro, D.passo, D.arrivo), [box]), 'arancio', 6));
  }
  prims.push(...lineaConFreccia(fuoriDai(traccia(poli, D.daSinistra, D.riquadro, D.passo, D.arrivo), [box]), 'arancio', 6));
  prims.push(...magnete(c, lungo, alto, 0));
  for (const q of D.aghi) prims.push(...ago(q, D.lungoAgo, campo(poli, q)));
  prims.push(scritta(200, 286, '', { chiave: 'fis.p10.lineeNS', corpo: 11 }));
  registra('fis-p10-linee', fig(400, 300, prims, 'fis.p10.lineeDid'));
}

// Lezione 3 — due magneti vicini: con poli opposti le linee passano dall'uno all'altro, con poli uguali si scansano.
{
  const D = DATI_P10A.dueMagneti;
  const prims: Prim[] = [];
  for (const [pannello, chiave] of [[D.sopra, 'fis.p10.lineeAttrazione'], [D.sotto, 'fis.p10.lineeRepulsione']] as const) {
    const ca = P(D.xa, pannello.y);
    const cb = P(D.xb, pannello.y);
    const poli = [...poliDi(ca, D.lungo, 0, D.dentro), ...poliDi(cb, D.lungo, pannello.nordB, D.dentro)];
    const scatole = [scatola(ca, D.lungo, D.alto), scatola(cb, D.lungo, D.alto)];
    const nordA = poli[0].c;
    const nordB = poli[2].c;
    for (const a of pannello.partenze) {
      const inizio = P(nordA.x + Math.cos(a * GR) * 0.5, nordA.y + Math.sin(a * GR) * 0.5);
      prims.push(...lineaConFreccia(fuoriDai(traccia(poli, inizio, pannello.riquadro, D.passo, D.arrivo), scatole), 'arancio', 10));
      if (pannello.nordB === 180) {
        // Con i due nord affacciati, la stessa linea rispecchiata parte dal nord di destra.
        const b = 180 - a;
        const inizioB = P(nordB.x + Math.cos(b * GR) * 0.5, nordB.y + Math.sin(b * GR) * 0.5);
        prims.push(...lineaConFreccia(fuoriDai(traccia(poli, inizioB, pannello.riquadro, D.passo, D.arrivo), scatole), 'arancio', 10));
      }
    }
    prims.push(...magnete(ca, D.lungo, D.alto, 0), ...magnete(cb, D.lungo, D.alto, pannello.nordB));
    prims.push(scritta(200, pannello.riquadro.y0 - 14, '', { chiave, corpo: 11 }));
  }
  registra('fis-p10-due-magneti', fig(400, 304, prims, 'fis.p10.dueMagnetiDid'));
}

// Lezione 4 — la Terra come un grande magnete: l'asse magnetico è inclinato di circa 11° su quello di rotazione; vicino al polo
// nord geografico c'è un polo sud magnetico, per questo il nord dell'ago vi punta.
export function lineaDipolo(c: Punto, R: number, L: number, inclinazione: number, lato: 1 | -1, n = 40): Punto[] {
  // θ dall'asse magnetico (verso il polo che sta in alto); r = L · R · sin²θ; il tratto fuori dal globo va da θ₀ a 180° − θ₀.
  const t0 = Math.asin(Math.sqrt(1 / L));
  const u = P(-Math.sin(inclinazione * GR), -Math.cos(inclinazione * GR)); // verso l'alto, inclinato a sinistra
  const v = P(-u.y, u.x); // perpendicolare
  const out: Punto[] = [];
  for (let i = 0; i <= n; i++) {
    const t = t0 + ((Math.PI - 2 * t0) * i) / n;
    const r = L * R * Math.sin(t) ** 2;
    out.push(P(c.x + r * (Math.cos(t) * u.x + lato * Math.sin(t) * v.x), c.y + r * (Math.cos(t) * u.y + lato * Math.sin(t) * v.y)));
  }
  return out;
}
{
  const D = DATI_P10A.terra;
  const { c, R, inclinazione } = D;
  const u = P(-Math.sin(inclinazione * GR), -Math.cos(inclinazione * GR));
  const prims: Prim[] = [];
  for (const L of D.gusci) for (const lato of [1, -1] as const) {
    // Fuori dal globo il campo va dall'emisfero sud a quello nord: la linea si percorre dal basso verso l'alto.
    const punti = lineaDipolo(c, R, L, inclinazione, lato).reverse();
    prims.push({ t: 'poly', punti: punti.map((p) => P(d1(p.x), d1(p.y))), bordo: 'arancio', spessore: 1.4, chiusa: false });
    const m = punti[Math.floor(punti.length / 2)];
    prims.push(freccia(P(m.x - u.x * 5, m.y - u.y * 5), P(m.x + u.x * 5, m.y + u.y * 5), 'arancio', 1.4));
  }
  prims.push(cerchio(c, R, 'pienoVerde', 'verde', 1.6));
  const h = R + D.asse;
  // I due assi, tratteggiati fuori dal globo: quello di rotazione (verticale) e quello magnetico (inclinato).
  for (const s of [1, -1]) {
    prims.push(segmento(P(c.x, c.y - s * R), P(c.x, c.y - s * h), 'base', 1.2, true));
    prims.push(segmento(P(c.x + s * u.x * R, c.y + s * u.y * R), P(c.x + s * u.x * h, c.y + s * u.y * h), 'viola', 1.2, true));
  }
  // Il magnete dentro la Terra: il suo nord guarda verso il sud geografico.
  const angoloNord = Math.atan2(-u.y, -u.x) / GR;
  prims.push(...magnete(c, D.magnete.lungo, D.magnete.alto, angoloNord, 12));
  prims.push(scritta(c.x, c.y - h - 14, '', { chiave: 'fis.p10.nordGeo', corpo: 11 }));
  prims.push(scritta(c.x, c.y + h + 14, '', { chiave: 'fis.p10.sudGeo', corpo: 11 }));
  const pm = P(c.x + u.x * h, c.y + u.y * h);
  prims.push(scritta(pm.x - 8, pm.y + 4, '', { chiave: 'fis.p10.nordMagn', corpo: 11, tinta: 'viola', ancora: 'fine' }));
  // L'angolo fra i due assi.
  prims.push({ t: 'path', d: arcoPath(c, R + 16, 90, 90 + inclinazione), bordo: 'viola', spessore: 1.2 });
  // Fra i due assi non c'è posto: la scritta sta subito a destra dell'asse di rotazione.
  const b = (90 - inclinazione) * GR;
  prims.push(scritta(c.x + Math.cos(b) * (R + 16) + 2, c.y - Math.sin(b) * (R + 16), `${inclinazione}°`, { corpo: 11, tinta: 'viola' }));
  registra('fis-p10-terra', fig(400, 264, prims, 'fis.p10.terraDid'));
}

// Lezione 4 — la declinazione: l'ago punta al nord magnetico, un po' a est del nord geografico (a Lugano circa 3,7° nel 2027,
// disegnato ingrandito a 15°).
{
  const D = DATI_P10A.declinazione;
  const { c, r } = D;
  const prims: Prim[] = [cerchio(c, r, undefined, 'base', 1.6)];
  for (let k = 0; k < 36; k++) {
    const a = k * 10 * GR;
    const l = k % 9 === 0 ? 10 : 5;
    prims.push(segmento(P(c.x + Math.sin(a) * r, c.y - Math.cos(a) * r), P(c.x + Math.sin(a) * (r - l), c.y - Math.cos(a) * (r - l)), 'base', 1));
  }
  prims.push(scritta(c.x + r - 24, c.y, '', { chiave: 'fis.p10.est', corpo: 14 }));
  prims.push(scritta(c.x - r + 24, c.y, '', { chiave: 'fis.p10.ovest', corpo: 14 }));
  prims.push(scritta(c.x, c.y + r - 24, 'S', { corpo: 14 }));
  // Il nord geografico (quello della carta), in verde, e l'ago che punta al nord magnetico.
  prims.push(segmento(P(c.x, c.y), P(c.x, c.y - r - 30), 'verde', 1.6, true));
  const a = D.disegnato * GR;
  const dir = P(Math.sin(a), -Math.cos(a));
  prims.push({ t: 'path', d: arcoPath(c, 62, 90 - D.disegnato, 90), bordo: 'ocra', spessore: 1.4 });
  const b = (90 - D.disegnato / 2) * GR;
  prims.push(scritta(c.x + Math.cos(b) * 74, c.y - Math.sin(b) * 74, 'δ', { corpo: 13, tinta: 'ocra' }));
  prims.push(...ago(c, D.ago, dir, 6));
  prims.push(cerchio(c, 3, 'base', 'base', 1));
  prims.push(scritta(c.x - 6, c.y - r - 24, '', { chiave: 'fis.p10.nordVero', corpo: 11, tinta: 'verde', ancora: 'fine' }));
  const t = P(c.x + dir.x * (r + 14), c.y + dir.y * (r + 14));
  prims.push(scritta(t.x + 6, t.y - 6, '', { chiave: 'fis.p10.nordAgo', corpo: 11, tinta: 'rosso', ancora: 'inizio' }));
  prims.push(scritta(c.x, c.y + r + 18, '', { chiave: 'fis.p10.lugano', corpo: 11 }));
  prims.push(scritta(c.x, c.y + r + 36, '', { chiave: 'fis.p10.ingrandito', corpo: 10, peso: 'normale' }));
  registra('fis-p10-declinazione', fig(400, 290, prims, 'fis.p10.declinazioneDid'));
}

// ---------------------------------------------------------------------------
// Lezioni 5–8 (posizioni 1005–1008)
// ---------------------------------------------------------------------------
// Fonti: Wikipedia (English) « Hans Christian Ørsted » (1820: un ago di bussola deviato da una corrente vicina), « Right-hand
// rule » e « Magnetic field » (intorno a un filo diritto le linee sono cerchi concentrici, verso dato dalla regola della mano destra,
// più deboli lontano; in una bobina le linee dentro vanno tutte nello stesso verso ed escono dall'estremità nord, quella indicata dal
// pollice se le dita seguono la corrente), « Relay » (bobina su un nucleo di ferro dolce, ancora mobile, contatti; un circuito di
// comando a bassa potenza ne comanda un altro), « Lorentz force » (forza perpendicolare alla velocità e al campo; su un filo F = I · ℓ
// × B), « Aurora » e MeteoSvizzera (particelle cariche del Sole deviate dal campo terrestre verso i poli; zona delle aurore attorno a
// 67° di latitudine), « Electric motor » e « Commutator (electric) » (la forza sulla corrente fa girare il rotore; il commutatore
// inverte la corrente a ogni mezzo giro).

// La sezione di un filo visto di punta: cerchio con il punto se la corrente viene verso di noi, con la croce se va lontano.
export function filoSezione(c: Punto, r: number, verso: 'fuori' | 'dentro'): Prim[] {
  const out: Prim[] = [cerchio(c, r, 'pienoOcra', 'base', 1.6)];
  if (verso === 'fuori') out.push(cerchio(c, 2.6, 'base', 'base', 1));
  else {
    const d = r * 0.62;
    out.push(segmento(P(c.x - d, c.y - d), P(c.x + d, c.y + d), 'base', 1.6), segmento(P(c.x - d, c.y + d), P(c.x + d, c.y - d), 'base', 1.6));
  }
  return out;
}
// Un campo che entra nel foglio: tante crocette leggere.
// Si salta ogni crocetta troppo vicina a un ostacolo (frecce, fili, scritte), dato come punti con il loro raggio di rispetto.
function crocette(x0: number, y0: number, x1: number, y1: number, passo: number, ostacoli: { p: Punto; r: number }[]): Prim {
  let d = '';
  for (let y = y0; y <= y1 + 0.1; y += passo) for (let x = x0; x <= x1 + 0.1; x += passo) {
    if (ostacoli.some((o) => Math.hypot(o.p.x - x, o.p.y - y) < o.r + 7)) continue;
    d += `M${x - 4} ${y - 4}L${x + 4} ${y + 4}M${x - 4} ${y + 4}L${x + 4} ${y - 4}`;
  }
  return { t: 'path', d, bordo: 'tenue', spessore: 1.2 };
}
// I punti di un segmento, ogni 4 unità, come ostacoli.
function lungo(a: Punto, b: Punto, r: number): { p: Punto; r: number }[] {
  const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 4));
  return Array.from({ length: n + 1 }, (_, i) => ({ p: P(a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n), r }));
}
// Una freccia su un cerchio, nel punto dell'angolo dato (gradi, in senso matematico, y verso l'alto), che gira nel verso indicato.
function frecciaSuCerchio(c: Punto, r: number, gradi: number, antiorario: boolean, tinta: Tinta): Prim {
  const a = gradi * GR;
  const p = P(c.x + r * Math.cos(a), c.y - r * Math.sin(a));
  const s = antiorario ? 1 : -1;
  const t = P(-Math.sin(a) * s, -Math.cos(a) * s); // tangente nel verso di rotazione, in coordinate SVG
  return freccia(P(p.x - t.x * 5, p.y - t.y * 5), P(p.x + t.x * 5, p.y + t.y * 5), tinta, 1.6);
}

export const DATI_P10B = {
  oersted: {
    bussole: [P(100, 124), P(300, 124)], r: 56, ago: 86, filo: { y0: 34, y1: 214 },
    // Con la corrente il campo del filo sotto di sé (verso ovest) è circa 2,7 volte la parte orizzontale del campo terrestre:
    // l'ago gira di atan(2,7) ≈ 70° verso ovest (numero scelto da noi per il disegno).
    rapporto: 2.75,
  },
  filo: { centri: [P(100, 122), P(300, 122)], versi: ['fuori', 'dentro'] as const, raggi: [20, 36, 58, 86], rFilo: 9 },
  bobina: {
    x0: 124, x1: 276, yAlto: 104, yBasso: 160, spire: 6, rFilo: 8,
    dentro: [120, 132, 144], poli: { dentro: 14 }, riquadro: { x0: 12, y0: 8, x1: 388, y1: 234 }, passo: 1, arrivo: 3,
    partenze: [95, -95, 108, -108, 125, -125],
  },
  rele: {
    nucleo: [152, 116, 188, 190] as [number, number, number, number],
    perno: P(134, 110), mobile: P(250, 114), fisso: P(250, 122), rContatto: 3.5,
    molla: { x: 226, y0: 56 },
    comando: { pila: P(56, 156), interruttore: P(104, 190), yAlto: 130, yBasso: 190, xSx: 56 },
    lampada: { pila: P(306, 206), lampadina: P(362, 118), yAlto: 40, yBasso: 206, xDx: 362, xContatto: 250 },
  },
  lorentz: {
    campi: [[24, 56, 176, 200], [224, 56, 376, 200]] as [number, number, number, number][],
    filo: { y: 128, x0: 14, x1: 186, I: { da: P(40, 142), a: P(80, 142) }, F: { da: P(100, 128), a: P(100, 74) } },
    carica: { c: P(240, 120), R: 70, gradi: 50, fine: 150, rCarica: 9 },
  },
  aurora: {
    c: P(230, 140), R: 62, zona: 67, svizzera: 46, L: [1.6, 2.2],
  },
  motore: {
    nord: [24, 50, 74, 214] as [number, number, number, number], sud: [326, 50, 376, 214] as [number, number, number, number],
    c: P(200, 132), r: 62, rFilo: 11, linee: [64, 200],
  },
};

// Lezione 5 — l'esperienza di Ørsted: senza corrente l'ago punta a nord lungo il filo; con la corrente verso nord, in un filo che passa
// sopra l'ago, l'ago gira verso ovest.
{
  const D = DATI_P10B.oersted;
  const prims: Prim[] = [];
  D.bussole.forEach((c, k) => {
    prims.push(cerchio(c, D.r, undefined, 'base', 1.6));
    prims.push(scritta(c.x - 18, c.y - D.r + 16, 'N', { corpo: 12 }));
    const a = k === 0 ? 0 : Math.atan(D.rapporto);
    prims.push(...ago(c, D.ago, P(-Math.sin(a), -Math.cos(a)), 5));
    prims.push(cerchio(c, 3, 'base', 'base', 1));
    // Il filo passa sopra la bussola: si disegna dopo l'ago.
    prims.push(segmento(P(c.x, D.filo.y0), P(c.x, D.filo.y1), 'ocra', 4));
    prims.push(scritta(c.x, 18, '', { chiave: k === 0 ? 'fis.p10.spenta' : 'fis.p10.accesa', corpo: 11, tinta: k === 0 ? 'base' : 'rosso' }));
  });
  const c1 = D.bussole[1];
  const sotto = c1.y + D.r;
  prims.push(freccia(P(c1.x + 12, D.filo.y1), P(c1.x + 12, sotto + 6), 'rosso', 2));
  prims.push(scritta(c1.x + 24, (D.filo.y1 + sotto) / 2 + 3, 'I', { corpo: 13, tinta: 'rosso' }));
  prims.push(scritta(200, 236, '', { chiave: 'fis.p10.filoSopra', corpo: 11, peso: 'normale' }));
  registra('fis-p10-oersted', fig(400, 248, prims, 'fis.p10.oerstedDid'));
}

// Lezione 5 — le linee intorno a un filo diritto: cerchi che si allargano; verso antiorario se la corrente viene verso di noi.
{
  const D = DATI_P10B.filo;
  const prims: Prim[] = [];
  D.centri.forEach((c, k) => {
    for (const r of D.raggi) {
      prims.push(cerchio(c, r, undefined, 'arancio', 1.4));
      prims.push(frecciaSuCerchio(c, r, 90, D.versi[k] === 'fuori', 'arancio'));
      prims.push(frecciaSuCerchio(c, r, 270, D.versi[k] === 'fuori', 'arancio'));
    }
    prims.push(...filoSezione(c, D.rFilo, D.versi[k]));
    prims.push(scritta(c.x, 20, '', { chiave: D.versi[k] === 'fuori' ? 'fis.p10.versoDiTe' : 'fis.p10.lontanoDaTe', corpo: 11 }));
  });
  prims.push(scritta(200, 224, '', { chiave: 'fis.p10.piuLontano', corpo: 11, peso: 'normale' }));
  registra('fis-p10-filo', fig(400, 236, prims, 'fis.p10.filoDid'));
}

// Lezione 6 — la bobina vista in sezione: sopra la corrente esce dal foglio, sotto entra; dentro il campo va verso destra, dove c'è
// il nord; fuori le linee tornano dal nord al sud.
{
  const D = DATI_P10B.bobina;
  const prims: Prim[] = [];
  const c = P((D.x0 + D.x1) / 2, (D.yAlto + D.yBasso) / 2);
  const lungo = D.x1 - D.x0;
  const poli = poliDi(c, lungo, 0, D.poli.dentro);
  const scatolaBobina: Riquadro = { x0: D.x0, y0: D.yAlto - D.rFilo, x1: D.x1, y1: D.yBasso + D.rFilo };
  for (const a of D.partenze) {
    const inizio = P(poli[0].c.x + Math.cos(a * GR) * 0.5, poli[0].c.y + Math.sin(a * GR) * 0.5);
    prims.push(...lineaConFreccia(fuoriDai(traccia(poli, inizio, D.riquadro, D.passo, D.arrivo), [scatolaBobina]), 'arancio', 6));
  }
  for (const y of D.dentro) {
    prims.push({ t: 'poly', punti: [P(D.x0 + 6, y), P(D.x1 - 6, y)], bordo: 'arancio', spessore: 1.4, chiusa: false });
    prims.push(freccia(P(c.x - 6, y), P(c.x + 6, y), 'arancio', 1.4));
  }
  const passo = lungo / D.spire;
  for (let i = 0; i < D.spire; i++) {
    const x = D.x0 + passo * (i + 0.5);
    prims.push(...filoSezione(P(x, D.yAlto), D.rFilo, 'fuori'), ...filoSezione(P(x, D.yBasso), D.rFilo, 'dentro'));
  }
  prims.push(scritta(D.x1 + 18, c.y, 'N', { corpo: 15, tinta: 'rosso' }), scritta(D.x0 - 18, c.y, 'S', { corpo: 15, tinta: 'blu' }));
  prims.push(scritta(200, 250, '', { chiave: 'fis.p10.manoDestra', corpo: 11, peso: 'normale' }));
  registra('fis-p10-bobina', fig(400, 262, prims, 'fis.p10.bobinaDid'));
}

// Lezione 6 — il relè: il circuito di comando (pila, interruttore chiuso, bobina) magnetizza il nucleo, che tira giù l'ancora; i
// contatti si toccano e si chiude il circuito della lampada, separato dal primo.
{
  const D = DATI_P10B.rele;
  const prims: Prim[] = [];
  const [x0, y0, x1, y1] = D.nucleo;
  prims.push(rettangolo(x0, y0, x1, y1, 'grigio', 'base', 1.6));
  // Le spire della bobina, diagonali sul nucleo.
  for (let y = y0 + 12; y <= y1 - 8; y += 12) prims.push(segmento(P(x0 - 4, y + 4), P(x1 + 4, y - 4), 'rosso', 2));
  const Co = D.comando;
  prims.push(fili([[x0 - 4, Co.yAlto], [Co.xSx, Co.yAlto], [Co.xSx, Co.pila.y - 4]]));
  prims.push(fili([[Co.xSx, Co.pila.y + 4], [Co.xSx, Co.yBasso], [Co.interruttore.x - 13, Co.yBasso]]));
  prims.push(fili([[Co.interruttore.x + 13, Co.yBasso], [x0 - 4, Co.yBasso], [x0 - 4, y1 - 12]]));
  prims.push(...pilaSimbolo(Co.pila, true), ...interruttore(Co.interruttore, false));
  // L'ancora, attirata sul nucleo, con la molla che la tirerebbe su.
  prims.push(segmento(D.perno, D.mobile, 'base', 4));
  prims.push(cerchio(D.perno, 3, 'base', 'base', 1));
  const yMolla = D.perno.y + ((D.molla.x - D.perno.x) / (D.mobile.x - D.perno.x)) * (D.mobile.y - D.perno.y);
  const zig: Punto[] = [P(D.molla.x, yMolla)];
  const n = 8;
  for (let i = 1; i < n; i++) zig.push(P(D.molla.x + (i % 2 ? 5 : -5), yMolla - ((yMolla - D.molla.y0) * i) / n));
  zig.push(P(D.molla.x, D.molla.y0));
  prims.push({ t: 'poly', punti: zig.map((p) => P(d1(p.x), d1(p.y))), bordo: 'base', spessore: 1.4, chiusa: false });
  prims.push(segmento(P(D.molla.x - 10, D.molla.y0), P(D.molla.x + 10, D.molla.y0), 'base', 2));
  prims.push(cerchio(D.mobile, D.rContatto, 'base', 'base', 1), cerchio(D.fisso, D.rContatto, 'base', 'base', 1));
  // Il circuito della lampada: dal perno dell'ancora, alla lampadina, alla sua pila, al contatto fisso.
  const La = D.lampada;
  prims.push(fili([[D.perno.x, D.perno.y], [D.perno.x, La.yAlto], [La.xDx, La.yAlto], [La.xDx, La.lampadina.y - 13]]));
  prims.push(fili([[La.xDx, La.lampadina.y + 13], [La.xDx, La.yBasso], [La.pila.x + 4, La.yBasso]]));
  prims.push(fili([[La.pila.x - 4, La.yBasso], [La.xContatto, La.yBasso], [La.xContatto, D.fisso.y + D.rContatto]]));
  prims.push(...pilaSimbolo(La.pila, false), ...lampadina(La.lampadina, 13, true));
  prims.push(scritta(98, 230, '', { chiave: 'fis.p10.comando', corpo: 11 }));
  prims.push(scritta(306, 230, '', { chiave: 'fis.p10.circuitoLampada', corpo: 11 }));
  prims.push(scritta((x0 + x1) / 2, y1 + 16, '', { chiave: 'fis.p10.bobinaNucleo', corpo: 10, peso: 'normale' }));
  prims.push(scritta(190, 88, '', { chiave: 'fis.p10.ancora', corpo: 10, peso: 'normale' }));
  prims.push(scritta(D.molla.x + 16, D.molla.y0 + 16, '', { chiave: 'fis.p10.molla', corpo: 10, peso: 'normale', ancora: 'inizio' }));
  registra('fis-p10-rele', fig(400, 244, prims, 'fis.p10.releDid'));
}
function fili(punti: [number, number][]): Prim {
  return { t: 'poly', punti: punti.map(([x, y]) => P(d1(x), d1(y))), bordo: 'base', spessore: 2, chiusa: false };
}

// Lezione 7 — la forza di Lorentz: con il campo che entra nel foglio, un filo con la corrente verso destra è spinto verso l'alto; una
// carica positiva che va verso destra curva verso l'alto e gira in cerchio.
{
  const D = DATI_P10B.lorentz;
  const prims: Prim[] = [];
  const f = D.filo;
  const q = D.carica;
  const punto = (g: number) => P(q.c.x + q.R * Math.sin(g * GR), q.c.y + q.R * Math.cos(g * GR));
  const pq = punto(q.gradi);
  const v = P(Math.cos(q.gradi * GR), -Math.sin(q.gradi * GR));
  const verso = P((q.c.x - pq.x) / q.R, (q.c.y - pq.y) / q.R);
  const pV = P(pq.x + v.x * 54, pq.y + v.y * 54);
  const pF = P(pq.x + verso.x * 44 - 12, pq.y + verso.y * 44 - 2);
  const ostacoli = [
    ...lungo(P(f.x0, f.y), P(f.x1, f.y), 4), ...lungo(f.F.da, f.F.a, 4),
    ...lungo(f.I.da, f.I.a, 4), { p: P(60, f.y + 28), r: 8 }, { p: P(f.F.a.x + 14, f.F.a.y + 8), r: 8 },
    ...Array.from({ length: q.fine / 5 + 1 }, (_, i) => ({ p: punto(i * 5), r: 2 })),
    ...lungo(pq, P(pq.x + v.x * 44, pq.y + v.y * 44), 4), ...lungo(pq, P(pq.x + verso.x * 44, pq.y + verso.y * 44), 4),
    { p: pq, r: q.rCarica }, { p: pV, r: 8 }, { p: pF, r: 8 },
  ];
  for (const [x0, y0, x1, y1] of D.campi) prims.push(crocette(x0, y0, x1, y1, 24, ostacoli));
  prims.push(segmento(P(f.x0, f.y), P(f.x1, f.y), 'ocra', 5));
  prims.push(freccia(f.I.da, f.I.a, 'rosso', 2.2), scritta(60, f.y + 28, 'I', { corpo: 13, tinta: 'rosso' }));
  prims.push(freccia(f.F.da, f.F.a, 'verde', 2.6), scritta(f.F.a.x + 14, f.F.a.y + 8, 'F', { corpo: 13, tinta: 'verde' }));
  const arco: Punto[] = [];
  for (let g = 0; g <= q.fine; g += 5) arco.push(punto(g));
  prims.push({ t: 'poly', punti: arco.map((p) => P(d1(p.x), d1(p.y))), bordo: 'blu', spessore: 1.6, chiusa: false, tratteggio: true });
  prims.push(freccia(P(pq.x + v.x * 12, pq.y + v.y * 12), P(pq.x + v.x * 44, pq.y + v.y * 44), 'blu', 2.2));
  prims.push(freccia(P(pq.x + verso.x * 12, pq.y + verso.y * 12), P(pq.x + verso.x * 44, pq.y + verso.y * 44), 'verde', 2.6));
  prims.push(...carica(pq, q.rCarica, '+'));
  prims.push(scritta(pV.x, pV.y, 'v', { corpo: 13, tinta: 'blu' }));
  prims.push(scritta(pF.x, pF.y, 'F', { corpo: 13, tinta: 'verde' }));
  prims.push(scritta(100, 22, '', { chiave: 'fis.p10.suFilo', corpo: 11 }), scritta(300, 22, '', { chiave: 'fis.p10.suCarica', corpo: 11 }));
  prims.push(scritta(200, 222, '', { chiave: 'fis.p10.campoEntra', corpo: 11, peso: 'normale' }));
  registra('fis-p10-lorentz', fig(400, 234, prims, 'fis.p10.lorentzDid'));
}

// Lezione 7 — l'aurora: le particelle del vento solare seguono le linee del campo terrestre e scendono verso le zone polari, attorno
// a 67° di latitudine; la Svizzera, a 46°, di solito ne resta fuori.
{
  const D = DATI_P10B.aurora;
  const { c, R } = D;
  const prims: Prim[] = [];
  for (const L of D.L) for (const lato of [1, -1] as const) {
    const punti = lineaDipolo(c, R, L, 0, lato);
    prims.push({ t: 'poly', punti: punti.map((p) => P(d1(p.x), d1(p.y))), bordo: 'arancio', spessore: 1.2, chiusa: false });
  }
  prims.push(cerchio(c, R, 'pienoVerde', 'verde', 1.6));
  // Il vento solare da sinistra.
  for (const y of [70, 140, 210]) prims.push(freccia(P(8, y), P(58, y), 'ocra', 2));
  prims.push(scritta(40, 232, '', { chiave: 'fis.p10.ventoSolare', corpo: 11, tinta: 'ocra' }));
  // Le zone delle aurore: una fascia attorno a 67° di latitudine, a nord e a sud, su entrambi i lati del globo.
  const puntoLat = (lat: number, lato: 1 | -1) => P(c.x + lato * R * Math.cos(lat * GR), c.y - R * Math.sin(lat * GR));
  for (const centro of [D.zona, 180 - D.zona, -D.zona, -180 + D.zona]) {
    prims.push({ t: 'path', d: arcoPath(c, R + 4, centro - 3, centro + 3), bordo: 'verde', spessore: 4 });
  }
  // Una particella che arriva dal lato del Sole e scende a spirale verso la zona nord, lungo una linea di campo.
  const Lp = 1 / Math.sin((90 - D.zona) * GR) ** 2;
  const linea = lineaDipolo(c, R, Lp, 0, -1, 160).filter((p) => p.x >= 4 && p.y >= 4 && p.y <= c.y);
  const sp: Punto[] = [];
  linea.forEach((p, i) => {
    const q = linea[Math.min(i + 1, linea.length - 1)];
    const r0 = linea[Math.max(i - 1, 0)];
    const t = P(q.x - r0.x, q.y - r0.y);
    const l = Math.hypot(t.x, t.y) || 1;
    const amp = 4 * Math.sin(i * 0.9);
    sp.push(P(p.x - (t.y / l) * amp, p.y + (t.x / l) * amp));
  });
  prims.push({ t: 'poly', punti: sp.map((p) => P(d1(p.x), d1(p.y))), bordo: 'rosso', spessore: 1.4, chiusa: false });
  const ch = puntoLat(D.svizzera, 1);
  prims.push(cerchio(ch, 4, 'rosso', 'base', 1));
  prims.push(scritta(282, 78, '', { chiave: 'fis.p10.svizzera46', corpo: 10, ancora: 'inizio' }));
  prims.push(scritta(300, 24, '', { chiave: 'fis.p10.zonaAurore', corpo: 11, tinta: 'verde' }));
  registra('fis-p10-aurora', fig(400, 280, prims, 'fis.p10.auroraDid'));
}

// Lezione 8 — il motore visto di punta: fra il nord e il sud il campo va verso destra; nel lato destro della spira la corrente esce dal
// foglio ed è spinta in alto, nel lato sinistro entra ed è spinta in basso: la spira gira in senso antiorario.
{
  const D = DATI_P10B.motore;
  const prims: Prim[] = [];
  prims.push(rettangolo(D.nord[0], D.nord[1], D.nord[2], D.nord[3], 'pienoRosso', 'base', 1.6));
  prims.push(rettangolo(D.sud[0], D.sud[1], D.sud[2], D.sud[3], 'pieno', 'base', 1.6));
  prims.push(scritta((D.nord[0] + D.nord[2]) / 2, (D.nord[1] + D.nord[3]) / 2, 'N', { corpo: 16, tinta: 'rosso' }));
  prims.push(scritta((D.sud[0] + D.sud[2]) / 2, (D.sud[1] + D.sud[3]) / 2, 'S', { corpo: 16, tinta: 'blu' }));
  for (const y of D.linee) {
    prims.push({ t: 'poly', punti: [P(D.nord[2], y), P(D.sud[0], y)], bordo: 'arancio', spessore: 1.2, chiusa: false, tratteggio: true });
    prims.push(freccia(P(200 - 8, y), P(200 + 8, y), 'arancio', 1.4));
  }
  prims.push(scritta(112, D.linee[0] - 12, 'B', { corpo: 13, tinta: 'arancio' }));
  const { c, r } = D;
  prims.push(cerchio(c, r, undefined, 'tenue', 1.2));
  // La spira: una sbarretta fra i due lati, come la si vede di punta.
  prims.push(segmento(P(c.x - r, c.y), P(c.x + r, c.y), 'ocra', 2.4));
  prims.push(...filoSezione(P(c.x + r, c.y), D.rFilo, 'fuori'), ...filoSezione(P(c.x - r, c.y), D.rFilo, 'dentro'));
  prims.push(freccia(P(c.x + r, c.y - D.rFilo - 3), P(c.x + r, c.y - D.rFilo - 40), 'verde', 2.6));
  prims.push(freccia(P(c.x - r, c.y + D.rFilo + 3), P(c.x - r, c.y + D.rFilo + 40), 'verde', 2.6));
  prims.push(scritta(c.x + r + 14, c.y - D.rFilo - 26, 'F', { corpo: 13, tinta: 'verde' }), scritta(c.x - r - 14, c.y + D.rFilo + 26, 'F', { corpo: 13, tinta: 'verde' }));
  // Il verso di rotazione: un arco antiorario con la punta, sopra la spira.
  const rr = r - 22;
  prims.push({ t: 'path', d: arcoPath(c, rr, 20, 150), bordo: 'viola', spessore: 1.6 });
  const fine = 150 * GR;
  const pf = P(c.x + rr * Math.cos(fine), c.y - rr * Math.sin(fine));
  prims.push(freccia(P(pf.x + 6 * Math.sin(fine), pf.y + 6 * Math.cos(fine)), P(pf.x - 0.5 * Math.sin(fine), pf.y - 0.5 * Math.cos(fine)), 'viola', 1.6));
  prims.push(scritta(200, 236, '', { chiave: 'fis.p10.commutatoreNota', corpo: 11, peso: 'normale' }));
  registra('fis-p10-motore', fig(400, 250, prims, 'fis.p10.motoreDid'));
}

// ---------------------------------------------------------------------------
// Lezioni 9–13 (posizioni 1009–1013)
// ---------------------------------------------------------------------------
// Fonti: Wikipedia (English) « Electromagnetic induction » (Faraday 1831: correnti brevi quando una sbarra magnetica entra o esce
// da una bobina), « Lenz's law » (la corrente indotta si oppone alla variazione che la produce), « Induction cooking » (bobina di
// rame con corrente alternata a circa 25–50 kHz sotto la vetroceramica; correnti parassite nel fondo di una pentola di ferro o di
// certi acciai inossidabili), « Electric generator » (una spira che gira in un campo dà una corrente che cambia verso a ogni mezzo
// giro), « Transformer » (rapporto delle tensioni = rapporto delle spire), Swissgrid « Netzebenen » (livelli 1, 3, 5, 7: 380/220 kV,
// 36–150 kV, 1–36 kV, sotto 1 kV fino a 400/230 V; livelli 2, 4, 6 di trasformazione), « Electromagnetic spectrum » (dalle onde
// radio ai raggi gamma; luce visibile fra 380 e 760 nm), « Microwave oven » (2,45 GHz, circa 12,2 cm), « X-ray » (da 10 nm a 10 pm).

// Il campo di fili lunghi perpendicolari al foglio, nel riferimento del disegno (y in basso): s = +1 per la corrente verso chi
// guarda, −1 per quella che si allontana.
export function campoFili(fili: { c: Punto; s: number }[], p: Punto): Punto {
  let x = 0, y = 0;
  for (const f of fili) {
    const dx = p.x - f.c.x, dy = p.y - f.c.y, r2 = dx * dx + dy * dy;
    x += (f.s * dy) / r2; y -= (f.s * dx) / r2;
  }
  return P(x, y);
}
// Una linea del campo di più fili, seguita a piccoli passi finché si richiude sul punto di partenza.
export function lineaFili(fili: { c: Punto; s: number }[], inizio: Punto, passo: number, maxPassi = 4000): Punto[] {
  const dir = (p: Punto) => { const b = campoFili(fili, p); const l = Math.hypot(b.x, b.y) || 1; return P(b.x / l, b.y / l); };
  const out: Punto[] = [inizio];
  let p = inizio;
  for (let i = 0; i < maxPassi; i++) {
    const d1v = dir(p);
    const m = P(p.x + (d1v.x * passo) / 2, p.y + (d1v.y * passo) / 2);
    const d2 = dir(m);
    p = P(p.x + d2.x * passo, p.y + d2.y * passo);
    out.push(p);
    if (i > 30 && Math.hypot(p.x - inizio.x, p.y - inizio.y) < passo * 1.5) { out.push(inizio); break; }
  }
  return out;
}

// I pezzi di una linea che stanno fuori dalle scatole, ognuno con i suoi punti di bordo calcolati esattamente.
export function pezziFuori(punti: Punto[], scatole: Riquadro[]): Punto[][] {
  const dentro = (p: Punto) => scatole.some((s) => p.x >= s.x0 && p.x <= s.x1 && p.y >= s.y0 && p.y <= s.y1);
  const bordo = (a: Punto, b: Punto): Punto => {
    let lo = a, hi = b;
    for (let k = 0; k < 30; k++) { const m = P((lo.x + hi.x) / 2, (lo.y + hi.y) / 2); if (dentro(m)) hi = m; else lo = m; }
    return lo;
  };
  const out: Punto[][] = [];
  let pezzo: Punto[] = [];
  punti.forEach((p, i) => {
    if (!dentro(p)) {
      if (pezzo.length === 0 && i > 0) pezzo.push(bordo(p, punti[i - 1]));
      pezzo.push(p);
    } else if (pezzo.length) {
      pezzo.push(bordo(punti[i - 1], p));
      out.push(pezzo);
      pezzo = [];
    }
  });
  if (pezzo.length) out.push(pezzo);
  return out.filter((q) => q.length > 3);
}

export const DATI_P10C = {
  induzione: {
    colonne: [70, 200, 330], moto: [1, 0, -1] as const, galv: { y: 62, r: 26, deviazione: 40, ago: 30 },
    bobina: { y0: 100, y1: 158, largo: 44, spire: 6 }, magnete: { y: 200, lungo: 64, alto: 22 },
  },
  lenz: {
    pannelli: [{ yc: 70, moto: 1 }, { yc: 180, moto: -1 }] as const,
    magnete: { x: 72, lungo: 90, alto: 24 }, bobina: { x0: 232, x1: 342, spire: 4, mezzo: 22, rFilo: 8 },
  },
  fornello: {
    pentola: [100, 56, 300, 110] as [number, number, number, number], fondo: [100, 110, 300, 128] as [number, number, number, number],
    vetro: [50, 134, 350, 144] as [number, number, number, number],
    bobina: { y: 164, sinistra: [132, 152, 172], destra: [228, 248, 268], rFilo: 7 },
    parassite: { y: 119, sinistra: [152, 172], destra: [228, 248], rFilo: 6 },
    partenze: [180, 183, 185], passo: 1.5,
  },
  generatore: {
    nord: [8, 24, 32, 84] as [number, number, number, number], sud: [368, 24, 392, 84] as [number, number, number, number],
    angoli: [0, 90, 180, 270, 360], yMini: 54, rMini: 16, x0: 50, x1: 350, y0: 184, ampiezza: 44, linee: [32, 76],
  },
  trasformatore: {
    nucleo: { x0: 120, y0: 40, x1: 280, y1: 190, spessore: 40 }, N1: 12, N2: 3, U1: 24, U2: 6,
    primario: { y0: 52, y1: 178 }, secondario: [85, 115, 145], generatore: P(50, 115), lampada: P(350, 115),
  },
  rete: {
    livelli: [{ n: 1, tensione: '380 / 220 kV', h: 150 }, { n: 3, tensione: '36–150 kV', h: 108 }, { n: 5, tensione: '1–36 kV', h: 68 }, { n: 7, tensione: '400 / 230 V', h: 30 }],
    trasformatori: [2, 4, 6], x0: 34, largo: 56, spazio: 36, base: 200,
  },
  spettro: {
    x0: 20, perDecade: 24, lMax: 3, barra: [96, 116] as [number, number], visibile: [760e-9, 380e-9] as [number, number], forno: 0.122,
    nomi: [
      { chiave: 'fis.p10.radio', l: 10 ** 1.5, riga: 86, ancora: 'mezzo' }, { chiave: 'fis.p10.microonde', l: 1e-2, riga: 86, ancora: 'mezzo' },
      { chiave: 'fis.p10.infrarosso', l: 10 ** -4.6, riga: 52, ancora: 'mezzo' }, { chiave: 'fis.p10.visibile', l: 5.4e-7, riga: 34, ancora: 'mezzo' },
      { chiave: 'fis.p10.ultravioletto', l: 10 ** -7.4, riga: 70, ancora: 'inizio' }, { chiave: 'fis.p10.raggiX', l: 10 ** -9.5, riga: 86, ancora: 'mezzo' },
      { chiave: 'fis.p10.gamma', l: 10 ** -11.75, riga: 52, ancora: 'fine' },
    ] as { chiave: string; l: number; riga: number; ancora: 'mezzo' | 'inizio' | 'fine' }[],
    tacche: [{ e: 3, t: '1 km' }, { e: 0, t: '1 m' }, { e: -3, t: '1 mm' }, { e: -6, t: '1 μm' }, { e: -9, t: '1 nm' }, { e: -12, t: '1 pm' }],
  },
};
export const xSpettro = (l: number) => DATI_P10C.spettro.x0 + (DATI_P10C.spettro.lMax - Math.log10(l)) * DATI_P10C.spettro.perDecade;

// Lezione 9 — l'induzione: un magnete che entra in una bobina fa deviare l'ago del galvanometro da una parte, fermo lo lascia a zero,
// uscendo lo fa deviare dall'altra.
{
  const D = DATI_P10C.induzione;
  const prims: Prim[] = [];
  const titoli = ['fis.p10.entra', 'fis.p10.fermo', 'fis.p10.esce'];
  D.colonne.forEach((x, k) => {
    const g = D.galv;
    prims.push(scritta(x, 16, '', { chiave: titoli[k], corpo: 11 }));
    prims.push(cerchio(P(x, g.y), g.r, undefined, 'base', 1.6));
    prims.push({ t: 'path', d: arcoPath(P(x, g.y + 12), 20, 90 - 52, 90 + 52), bordo: 'tenue', spessore: 1.2 });
    prims.push(segmento(P(x, g.y + 12 - 20), P(x, g.y + 12 - 25), 'tenue', 1.2));
    const a = D.moto[k] * D.galv.deviazione * GR;
    const perno = P(x, g.y + 12);
    prims.push(segmento(perno, P(perno.x + g.ago * 0.8 * Math.sin(a), perno.y - g.ago * 0.8 * Math.cos(a)), 'rosso', 2));
    prims.push(cerchio(perno, 2.5, 'base', 'base', 1));
    // I fili: dal galvanometro alle due estremità della bobina.
    const b = D.bobina;
    prims.push(fili([[x - 10, g.y + g.r - 2], [x - b.largo / 2, b.y0]]));
    prims.push(fili([[x + 10, g.y + g.r - 2], [x + b.largo / 2 + 12, b.y0 - 10], [x + b.largo / 2 + 12, b.y1 - 6], [x + b.largo / 2, b.y1 - 6]]));
    const passo = (b.y1 - b.y0) / (b.spire - 1);
    for (let i = 0; i < b.spire; i++) {
      const y = b.y0 + passo * i;
      prims.push(segmento(P(x - b.largo / 2, y), P(x + b.largo / 2, y - 6), 'ocra', 2.2));
    }
    const yM = D.magnete.y;
    prims.push(...magnete(P(x, yM), D.magnete.lungo, D.magnete.alto, -90, 11));
    if (D.moto[k] !== 0) {
      const y1 = yM + 20, y2 = yM - 20;
      prims.push(D.moto[k] > 0 ? freccia(P(x - 30, y1), P(x - 30, y2), 'blu', 2.2) : freccia(P(x - 30, y2), P(x - 30, y1), 'blu', 2.2));
    }
  });
  prims.push(scritta(200, 254, '', { chiave: 'fis.p10.galvanometroNota', corpo: 11, peso: 'normale' }));
  registra('fis-p10-induzione', fig(400, 266, prims, 'fis.p10.induzioneDid'));
}

// Lezione 10 — la legge di Lenz: la bobina chiusa si oppone al moto del magnete; se il nord si avvicina, sulla faccia vicina
// nasce un nord che lo respinge; se si allontana, nasce un sud che lo trattiene.
{
  const D = DATI_P10C.lenz;
  const prims: Prim[] = [];
  D.pannelli.forEach((pan, k) => {
    const yc = pan.yc;
    const m = D.magnete, b = D.bobina;
    prims.push(scritta(200, yc - 50, '', { chiave: k === 0 ? 'fis.p10.siAvvicina' : 'fis.p10.siAllontana', corpo: 11 }));
    prims.push(...magnete(P(m.x, yc), m.lungo, m.alto, 0, 13));
    const xa = m.x - 30, xb = m.x + 30;
    prims.push(pan.moto > 0 ? freccia(P(xa, yc - 28), P(xb, yc - 28), 'blu', 2.2) : freccia(P(xb, yc - 28), P(xa, yc - 28), 'blu', 2.2));
    prims.push(scritta(xb + 12, yc - 28, 'v', { corpo: 13, tinta: 'blu' }));
    prims.push(pan.moto > 0 ? freccia(P(xb, yc + 28), P(xa, yc + 28), 'verde', 2.2) : freccia(P(xa, yc + 28), P(xb, yc + 28), 'verde', 2.2));
    prims.push(scritta(xb + 12, yc + 28, 'F', { corpo: 13, tinta: 'verde' }));
    // La bobina in sezione: la corrente indotta fa un campo che si oppone alla variazione.
    const passo = (b.x1 - b.x0) / b.spire;
    const sopra = pan.moto > 0 ? 'dentro' : 'fuori';
    const sotto = pan.moto > 0 ? 'fuori' : 'dentro';
    for (let i = 0; i < b.spire; i++) {
      const x = b.x0 + passo * (i + 0.5);
      prims.push(...filoSezione(P(x, yc - b.mezzo), b.rFilo, sopra), ...filoSezione(P(x, yc + b.mezzo), b.rFilo, sotto));
    }
    const nordSinistra = pan.moto > 0;
    prims.push(scritta(b.x0 - 14, yc, nordSinistra ? 'N' : 'S', { corpo: 15, tinta: nordSinistra ? 'rosso' : 'blu' }));
    prims.push(scritta(b.x1 + 14, yc, nordSinistra ? 'S' : 'N', { corpo: 15, tinta: nordSinistra ? 'blu' : 'rosso' }));
  });
  registra('fis-p10-lenz', fig(400, 228, prims, 'fis.p10.lenzDid'));
}

// Lezione 10 — il fornello a induzione: la bobina sotto la vetroceramica, con la corrente alternata, fa un campo che attraversa il
// fondo della pentola e vi induce correnti parassite, che la scaldano.
{
  const D = DATI_P10C.fornello;
  const prims: Prim[] = [];
  const b = D.bobina;
  const filiB = [...b.sinistra.map((x) => ({ c: P(x, b.y), s: 1 })), ...b.destra.map((x) => ({ c: P(x, b.y), s: -1 }))];
  const scatolaPentola: Riquadro = { x0: D.pentola[0], y0: D.pentola[1], x1: D.pentola[2], y1: D.pentola[3] };
  prims.push(rettangolo(D.vetro[0], D.vetro[1], D.vetro[2], D.vetro[3], 'pieno', 'base', 1.2));
  prims.push({ t: 'poly', punti: [P(D.pentola[0], D.pentola[1]), P(D.pentola[0], D.pentola[3]), P(D.pentola[2], D.pentola[3]), P(D.pentola[2], D.pentola[1])], bordo: 'base', spessore: 2.4, chiusa: false });
  prims.push(rettangolo(D.fondo[0], D.fondo[1], D.fondo[2], D.fondo[3], 'grigio', 'base', 1.2));
  // Le linee del campo passano sopra il vetro e dentro il fondo: si fermano solo dove comincia l'interno della pentola.
  for (const x0 of D.partenze) for (const lato of [1, -1]) {
    const inizio = P(200 + (x0 - 200) * lato, b.y);
    for (const pezzo of pezziFuori(lineaFili(filiB, inizio, D.passo), [scatolaPentola])) prims.push(...lineaConFreccia(pezzo, 'arancio', 6));
  }
  prims.push(segmento(P(D.pentola[2], D.pentola[1] + 10), P(D.pentola[2] + 60, D.pentola[1] + 4), 'base', 4));
  for (const f of filiB) prims.push(...filoSezione(f.c, b.rFilo, f.s > 0 ? 'fuori' : 'dentro'));
  const q = D.parassite;
  for (const x of q.sinistra) prims.push(...filoSezione(P(x, q.y), q.rFilo, 'dentro'));
  for (const x of q.destra) prims.push(...filoSezione(P(x, q.y), q.rFilo, 'fuori'));
  prims.push(scritta(200, 96, '', { chiave: 'fis.p10.parassite', corpo: 10 }));
  prims.push(scritta(200, 40, '', { chiave: 'fis.p10.pentola', corpo: 11 }));
  prims.push(segmento(P(D.vetro[0] - 10, (D.vetro[1] + D.vetro[3]) / 2), P(D.vetro[0] - 10, 238), 'tenue', 1));
  prims.push(segmento(P(D.vetro[0] - 10, (D.vetro[1] + D.vetro[3]) / 2), P(D.vetro[0], (D.vetro[1] + D.vetro[3]) / 2), 'tenue', 1));
  prims.push(scritta(D.vetro[0] - 20, 248, '', { chiave: 'fis.p10.vetroceramica', corpo: 10, peso: 'normale', ancora: 'inizio' }));
  prims.push(scritta(200, 270, '', { chiave: 'fis.p10.bobinaAlternata', corpo: 11, peso: 'normale' }));
  registra('fis-p10-fornello', fig(400, 282, prims, 'fis.p10.fornelloDid'));
}

// Lezione 11 — il generatore: una spira che gira fra il nord e il sud; la tensione è zero quando la spira è perpendicolare al campo
// (0°, 180°, 360°) e massima quando è parallela (90°, 270°), con versi opposti: una tensione alternata, U = U max · sin θ.
{
  const D = DATI_P10C.generatore;
  const prims: Prim[] = [];
  prims.push(rettangolo(D.nord[0], D.nord[1], D.nord[2], D.nord[3], 'pienoRosso', 'base', 1.4));
  prims.push(rettangolo(D.sud[0], D.sud[1], D.sud[2], D.sud[3], 'pieno', 'base', 1.4));
  prims.push(scritta((D.nord[0] + D.nord[2]) / 2, (D.nord[1] + D.nord[3]) / 2, 'N', { corpo: 13, tinta: 'rosso' }));
  prims.push(scritta((D.sud[0] + D.sud[2]) / 2, (D.sud[1] + D.sud[3]) / 2, 'S', { corpo: 13, tinta: 'blu' }));
  const xTheta = (t: number) => D.x0 + ((D.x1 - D.x0) * t) / 360;
  for (const y of D.linee) {
    prims.push({ t: 'poly', punti: [P(D.nord[2], y), P(D.sud[0], y)], bordo: 'arancio', spessore: 1.2, chiusa: false, tratteggio: true });
    prims.push(freccia(P(xTheta(135) - 6, y), P(xTheta(135) + 6, y), 'arancio', 1.4));
  }
  for (const t of D.angoli) {
    const c = P(xTheta(t), D.yMini);
    const d = P(-Math.sin(t * GR), -Math.cos(t * GR)); // a 0° la spira è verticale; gira in senso antiorario
    prims.push(cerchio(c, D.rMini, undefined, 'tenue', 1));
    prims.push(segmento(P(c.x - d.x * D.rMini, c.y - d.y * D.rMini), P(c.x + d.x * D.rMini, c.y + d.y * D.rMini), 'ocra', 2.4));
    prims.push(cerchio(P(c.x + d.x * D.rMini, c.y + d.y * D.rMini), 3.5, 'rosso', 'base', 1));
    prims.push(segmento(P(c.x, D.yMini + D.rMini + 4), P(c.x, D.y0 + D.ampiezza + 4), 'tenue', 1, true));
    prims.push(scritta(c.x, D.y0 + D.ampiezza + 18, `${t}°`, { corpo: 11, peso: 'normale' }));
  }
  // Gli assi e la curva della tensione.
  prims.push(freccia(P(D.x0, D.y0), P(D.x1 + 24, D.y0), 'base', 1.4));
  prims.push(freccia(P(D.x0 - 20, D.y0 + D.ampiezza + 6), P(D.x0 - 20, D.y0 - D.ampiezza - 14), 'base', 1.4));
  prims.push(scritta(D.x1 + 28, D.y0 - 10, 'θ', { corpo: 13 }));
  prims.push(scritta(D.x0 - 32, D.y0 - D.ampiezza - 10, 'U', { corpo: 13 }));
  const curva: Punto[] = [];
  for (let t = 0; t <= 360; t += 5) curva.push(P(d1(xTheta(t)), d1(D.y0 - D.ampiezza * Math.sin(t * GR))));
  prims.push({ t: 'poly', punti: curva, bordo: 'blu', spessore: 2.2, chiusa: false });
  prims.push(scritta(200, 266, '', { chiave: 'fis.p10.alternataNota', corpo: 11, peso: 'normale' }));
  registra('fis-p10-generatore', fig(400, 278, prims, 'fis.p10.generatoreDid'));
}

// Lezione 12 — il trasformatore: 12 spire al primario, 3 al secondario sullo stesso nucleo di ferro; 24 V diventano 6 V.
{
  const D = DATI_P10C.trasformatore;
  const prims: Prim[] = [];
  const n = D.nucleo, s = n.spessore;
  prims.push(rettangolo(n.x0, n.y0, n.x0 + s, n.y1, 'grigio', 'base', 1.2));
  prims.push(rettangolo(n.x1 - s, n.y0, n.x1, n.y1, 'grigio', 'base', 1.2));
  prims.push(rettangolo(n.x0 + s, n.y0, n.x1 - s, n.y0 + s, 'grigio', 'base', 1.2));
  prims.push(rettangolo(n.x0 + s, n.y1 - s, n.x1 - s, n.y1, 'grigio', 'base', 1.2));
  const passo1 = (D.primario.y1 - D.primario.y0) / (D.N1 - 1);
  for (let i = 0; i < D.N1; i++) {
    const y = D.primario.y0 + passo1 * i;
    prims.push(segmento(P(n.x0 - 6, y + 4), P(n.x0 + s + 6, y - 4), 'rosso', 2));
  }
  for (const y of D.secondario) prims.push(segmento(P(n.x1 - s - 6, y + 4), P(n.x1 + 6, y - 4), 'blu', 2));
  const g = D.generatore;
  prims.push(cerchio(g, 16, undefined, 'base', 1.6));
  prims.push({ t: 'path', d: `M${g.x - 9} ${g.y}C${g.x - 6} ${g.y - 9} ${g.x - 2} ${g.y - 9} ${g.x} ${g.y}C${g.x + 2} ${g.y + 9} ${g.x + 6} ${g.y + 9} ${g.x + 9} ${g.y}`, bordo: 'base', spessore: 1.6 });
  const yA = D.primario.y0 + 4, yB = D.primario.y1 + 4;
  prims.push(fili([[g.x, g.y - 16], [g.x, yA], [n.x0 - 6, yA]]));
  prims.push(fili([[g.x, g.y + 16], [g.x, yB], [n.x0 - 6, yB]]));
  const L = D.lampada;
  const yC = D.secondario[0] - 4, yD = D.secondario[D.secondario.length - 1] - 4;
  prims.push(fili([[n.x1 + 6, yC], [L.x, yC], [L.x, L.y - 13]]));
  prims.push(fili([[n.x1 + 6, yD], [L.x, yD], [L.x, L.y + 13]]));
  prims.push(...lampadina(L, 13, true));
  prims.push(scritta(g.x, 30, `U₁ = ${D.U1} V`, { corpo: 11 }));
  prims.push(scritta(L.x, 30, `U₂ = ${D.U2} V`, { corpo: 11 }));
  prims.push(scritta(n.x0 + s / 2, 24, `N₁ = ${D.N1}`, { corpo: 11, tinta: 'rosso' }));
  prims.push(scritta(n.x1 - s / 2, 24, `N₂ = ${D.N2}`, { corpo: 11, tinta: 'blu' }));
  prims.push(scritta(n.x0 + s / 2, n.y1 + 16, '', { chiave: 'fis.p10.primario', corpo: 10, peso: 'normale' }));
  prims.push(scritta(n.x1 - s / 2, n.y1 + 16, '', { chiave: 'fis.p10.secondario', corpo: 10, peso: 'normale' }));
  prims.push(scritta(200, n.y1 + 34, '', { chiave: 'fis.p10.nucleoFerro', corpo: 10, peso: 'normale' }));
  registra('fis-p10-trasformatore', fig(400, 236, prims, 'fis.p10.trasformatoreDid'));
}

// Lezione 12 — i livelli della rete svizzera (Swissgrid): la tensione scende a gradini, un trasformatore per ogni gradino.
{
  const D = DATI_P10C.rete;
  const prims: Prim[] = [];
  prims.push(scritta(200, 18, '', { chiave: 'fis.p10.reteTitolo', corpo: 11 }));
  D.livelli.forEach((l, i) => {
    const x = D.x0 + i * (D.largo + D.spazio);
    prims.push(rettangolo(x, D.base - l.h, x + D.largo, D.base, 'pieno', 'base', 1.4));
    prims.push(scritta(x + D.largo / 2, D.base - l.h - 10, l.tensione, { corpo: 10 }));
    prims.push(scritta(x + D.largo / 2, D.base + 14, `${l.n}`, { corpo: 11 }));
    if (i < D.trasformatori.length) {
      const xt = x + D.largo + D.spazio / 2, yt = D.base - 12;
      prims.push(cerchio(P(xt - 5, yt), 8, undefined, 'viola', 1.6), cerchio(P(xt + 5, yt), 8, undefined, 'viola', 1.6));
      prims.push(scritta(xt, D.base + 14, `${D.trasformatori[i]}`, { corpo: 11, tinta: 'viola' }));
    }
  });
  prims.push(scritta(200, D.base + 36, '', { chiave: 'fis.p10.livelliNota', corpo: 10, peso: 'normale' }));
  registra('fis-p10-rete', fig(400, 248, prims, 'fis.p10.reteDid'));
}

// Lezione 13 — lo spettro elettromagnetico su una scala logaritmica delle lunghezze d'onda, da 1 km a 1 pm.
{
  const D = DATI_P10C.spettro;
  const prims: Prim[] = [];
  const [y0, y1] = D.barra;
  prims.push(rettangolo(D.x0, y0, xSpettro(10 ** (D.lMax - 15)), y1, 'pieno', 'base', 1.2));
  const xv0 = xSpettro(D.visibile[0]), xv1 = xSpettro(D.visibile[1]);
  const colori: Tinta[] = ['rosso', 'arancio', 'giallo', 'verde', 'celeste', 'blu', 'viola'];
  const w = (xv1 - xv0) / colori.length;
  colori.forEach((c, i) => prims.push({ t: 'poly', punti: [P(d1(xv0 + i * w), y0), P(d1(xv0 + (i + 1) * w), y0), P(d1(xv0 + (i + 1) * w), y1), P(d1(xv0 + i * w), y1)], riempi: c, chiusa: true }));
  for (const t of D.tacche) {
    const x = xSpettro(10 ** t.e);
    prims.push(segmento(P(x, y1), P(x, y1 + 6), 'base', 1.2));
    prims.push(scritta(x, y1 + 16, t.t, { corpo: 10, peso: 'normale' }));
  }
  for (const nm of D.nomi) {
    const x = xSpettro(nm.l);
    const xs = nm.ancora === 'inizio' ? x - 12 : nm.ancora === 'fine' ? 380 : x;
    prims.push(scritta(xs, nm.riga, '', { chiave: nm.chiave, corpo: 10, ancora: nm.ancora }));
    prims.push(segmento(P(x, nm.riga + 7), P(x, y0 - 2), 'tenue', 1));
  }
  const xf = xSpettro(D.forno);
  prims.push({ t: 'poly', punti: [P(d1(xf), y1 + 24), P(d1(xf - 5), y1 + 32), P(d1(xf + 5), y1 + 32)], riempi: 'rosso', chiusa: true });
  prims.push(scritta(xf, y1 + 44, '', { chiave: 'fis.p10.forno', corpo: 10, peso: 'normale' }));
  prims.push(freccia(P(60, 192), P(340, 192), 'viola', 1.6));
  prims.push(scritta(200, 206, '', { chiave: 'fis.p10.energiaCresce', corpo: 10, peso: 'normale', tinta: 'viola' }));
  prims.push(scritta(200, 14, '', { chiave: 'fis.p10.lunghezzaOnda', corpo: 11 }));
  registra('fis-p10-spettro', fig(400, 220, prims, 'fis.p10.spettroDid'));
}

// ---------------------------------------------------------------------------
// Ripasso della parte 10 (posizione 1090): la mappa dei sei blocchi, come nei ripassi delle parti 1–9.
// ---------------------------------------------------------------------------
export const MAPPA_P10 = {
  blocchi: [
    { chiave: 'fis.p10.bMagneti', lezioni: 'fis.p10.lezMagneti', numeri: [1, 2], riempi: 'pienoOcra', bordo: 'ocra' },
    { chiave: 'fis.p10.bCampo', lezioni: 'fis.p10.lezCampo', numeri: [3, 4], riempi: 'pieno', bordo: 'blu' },
    { chiave: 'fis.p10.bCorrente', lezioni: 'fis.p10.lezCorrente', numeri: [5, 6], riempi: 'pienoVerde', bordo: 'verde' },
    { chiave: 'fis.p10.bForza', lezioni: 'fis.p10.lezForza', numeri: [7, 8], riempi: 'pieno', bordo: 'celeste' },
    { chiave: 'fis.p10.bInduzione', lezioni: 'fis.p10.lezInduzione', numeri: [9, 10, 11], riempi: 'pienoViola', bordo: 'viola' },
    { chiave: 'fis.p10.bOnde', lezioni: 'fis.p10.lezOnde', numeri: [12, 13], riempi: 'pienoRosso', bordo: 'rosso' },
  ] as { chiave: string; lezioni: string; numeri: number[]; riempi: Tinta; bordo: Tinta }[],
  centri: [[200, 32], [308, 110], [308, 230], [200, 308], [92, 230], [92, 110]] as [number, number][],
  largo: 176,
  alto: 44,
  centro: { x: 200, y: 170, rx: 46, ry: 21 },
};
{
  const { blocchi, centri, largo, alto, centro } = MAPPA_P10;
  const prims: Prim[] = [];
  centri.forEach((c) => {
    const l = Math.hypot(c[0] - centro.x, c[1] - centro.y);
    const v = P((c[0] - centro.x) / l, (c[1] - centro.y) / l);
    // Dal bordo dell'ellisse al bordo del riquadro.
    const te = 1 / Math.hypot(v.x / centro.rx, v.y / centro.ry);
    const tr = Math.min(largo / 2 / Math.abs(v.x || 1e-9), alto / 2 / Math.abs(v.y || 1e-9));
    prims.push(segmento(P(centro.x + v.x * te, centro.y + v.y * te), P(c[0] - v.x * tr, c[1] - v.y * tr), 'tenue', 1.6));
  });
  prims.push({ t: 'ellisse', c: P(centro.x, centro.y), rx: centro.rx, ry: centro.ry, riempi: 'pieno', bordo: 'base', spessore: 1.8 });
  prims.push(scritta(centro.x, centro.y, '', { chiave: 'fis.p10.mappaCentro', corpo: 15 }));
  blocchi.forEach((b, i) => {
    const [x, y] = centri[i];
    prims.push(rettangolo(x - largo / 2, y - alto / 2, x + largo / 2, y + alto / 2, b.riempi, b.bordo, 1.6));
    prims.push(scritta(x, y - 8, String(i + 1), { chiave: b.chiave, corpo: 12 }));
    prims.push(scritta(x, y + 10, '', { chiave: b.lezioni, corpo: 11, peso: 'normale' }));
  });
  registra('fis-p10-mappa', fig(400, 340, prims, 'fis.p10.mappaDid'));
}
