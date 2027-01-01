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
import { campo } from './figureFisicaP9';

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
  prims.push(scritta(c.x - 6, c.y - r - 24, '', { chiave: 'fis.p10.nordCarta', corpo: 11, tinta: 'verde', ancora: 'fine' }));
  const t = P(c.x + dir.x * (r + 14), c.y + dir.y * (r + 14));
  prims.push(scritta(t.x + 6, t.y - 6, '', { chiave: 'fis.p10.nordAgo', corpo: 11, tinta: 'rosso', ancora: 'inizio' }));
  prims.push(scritta(c.x, c.y + r + 18, '', { chiave: 'fis.p10.lugano', corpo: 11 }));
  prims.push(scritta(c.x, c.y + r + 36, '', { chiave: 'fis.p10.ingrandito', corpo: 10, peso: 'normale' }));
  registra('fis-p10-declinazione', fig(400, 290, prims, 'fis.p10.declinazioneDid'));
}
