// Gli attrezzi della storia.
//
// La storia si disegna soprattutto con il tempo. Qui le linee del tempo sono
// IN SCALA: ogni anno occupa lo stesso spazio, così si vede davvero quanto è
// lunga la storia antica e quanto è breve l'età contemporanea. Gli anni prima
// di Cristo sono numeri negativi (−509 vuol dire 509 a.C.), e l'anno zero non
// esiste: dopo l'1 a.C. viene l'1 d.C. Per questo dal 27 a.C. al 476 d.C.
// passano 502 anni, non 503. Gli attrezzi prendono anni, mai pixel, e si
// rifiutano di disegnare una data impossibile.
//
// Il punto di una scritta è il suo CENTRO: Figura.tsx mette la linea di base
// 0,35 · corpo più in basso.
import type { Prim, Punto, Tinta } from './figure';

const P = (x: number, y: number): Punto => ({ x, y });
const arrotonda = (v: number): number => Math.round(v * 100) / 100;

// ---------------------------------------------------------------------------
// Anni, durate e secoli
// ---------------------------------------------------------------------------

function controllaAnno(a: number): void {
  if (!Number.isFinite(a) || a === 0) throw new Error('l anno zero non esiste: dopo l 1 a.C. viene l 1 d.C.');
}

// La numerazione degli astronomi, che ha l'anno zero: 1 a.C. = 0, 2 a.C. = −1.
// Serve solo per fare le sottrazioni giuste.
export function astronomico(a: number): number {
  controllaAnno(a);
  return a < 0 ? a + 1 : a;
}

// Quanti anni passano da una data all'altra.
export function durata(da: number, a: number): number {
  return astronomico(a) - astronomico(da);
}

// Come si scrive un anno in una figura. Il numero è un testo uguale in ogni
// lingua; l'era no: « a.C. » in italiano, « av. J.-C. » in francese,
// « v. Chr. » in tedesco, « BC » in inglese. Per questo l'era viaggia come
// parola del dizionario: −509 → « 509 » + sto.aC. Con dc: 476 → « 476 » + sto.dC.
export function etichettaAnno(a: number, op: { dc?: boolean } = {}): { testo: string; chiave?: string } {
  controllaAnno(a);
  if (!Number.isInteger(a)) throw new Error('si scrivono solo anni interi');
  if (a < 0) return { testo: String(-a), chiave: 'sto.aC' };
  return op.dc ? { testo: String(a), chiave: 'sto.dC' } : { testo: String(a) };
}

// Il secolo di un anno: dall'1 al 100 il I secolo, dal 101 al 200 il II.
// Prima di Cristo il numero è negativo: il 500 a.C. sta nel V secolo a.C.
export function secolo(a: number): number {
  controllaAnno(a);
  if (!Number.isInteger(a)) throw new Error('il secolo si chiede per un anno intero');
  const n = Math.floor((Math.abs(a) - 1) / 100) + 1;
  return a > 0 ? n : -n;
}

// I numeri romani dei secoli.
export function romano(n: number): string {
  if (!Number.isInteger(n) || n < 1 || n > 3999) throw new Error('i numeri romani vanno da 1 a 3999');
  const valori: [number, string][] = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
    [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ];
  let resto = n;
  let s = '';
  for (const [v, r] of valori) while (resto >= v) { s += r; resto -= v; }
  return s;
}

// ---------------------------------------------------------------------------
// La linea del tempo in scala
// ---------------------------------------------------------------------------

// Dove cade un anno su una linea che va da « da » (in x0) ad « a » (in x1).
// Accetta anche frazioni d'anno: il 28 giugno 1914 è circa 1914,49.
export function scalaTempo(x0: number, x1: number, da: number, a: number): (t: number) => number {
  const A = astronomico(da);
  const B = astronomico(a);
  if (!(B > A) || !(x1 > x0)) throw new Error('una linea del tempo va dal passato al futuro, da sinistra a destra');
  return (t: number) => {
    const T = astronomico(t);
    if (T < A - 1e-9 || T > B + 1e-9) throw new Error(`l anno ${t} sta fuori dalla linea del tempo`);
    return arrotonda(x0 + ((T - A) / (B - A)) * (x1 - x0));
  };
}

// L'asse: una linea con la freccia verso il futuro, le tacche agli anni dati
// e le loro scritte sotto.
export function asseTempo(
  X: (t: number) => number, y: number, da: number, a: number, tacche: number[],
  op: { corpo?: number; scritte?: boolean; sotto?: number; tinta?: Tinta; freccia?: boolean; dc?: boolean } = {},
): Prim[] {
  const out: Prim[] = [];
  const fine = op.freccia === false ? X(a) : X(a) + 10;
  if (op.freccia === false) out.push({ t: 'linea', da: P(X(da), y), a: P(fine, y), tinta: op.tinta ?? 'base', spessore: 1.8 });
  else out.push({ t: 'freccia', da: P(X(da), y), a: P(fine, y), tinta: op.tinta ?? 'base', spessore: 1.8 });
  for (const t of tacche) {
    const x = X(t);
    out.push({ t: 'linea', da: P(x, y - 4), a: P(x, y + 4), tinta: op.tinta ?? 'base', spessore: 1.4 });
    if (op.scritte !== false) {
      out.push({ t: 'testo', p: P(x, y + (op.sotto ?? 13)), ...etichettaAnno(t, { dc: op.dc }), corpo: op.corpo ?? 9, tinta: 'tenue', ancora: 'mezzo' });
    }
  }
  return out;
}

// Un periodo: una fascia colorata da un anno all'altro, alta « alto ».
export function fascia(X: (t: number) => number, y: number, alto: number, da: number, a: number, riempi: Tinta, bordo: Tinta): Prim {
  const xa = X(da);
  const xb = X(a);
  return { t: 'poly', punti: [P(xa, y - alto / 2), P(xb, y - alto / 2), P(xb, y + alto / 2), P(xa, y + alto / 2)], riempi, bordo, spessore: 1.4, chiusa: true };
}

// ---------------------------------------------------------------------------
// Riquadri, segni e omini
// ---------------------------------------------------------------------------

// Un riquadro con la sua scritta al centro.
export function scatola(
  x: number, y: number, w: number, h: number,
  op: { chiave?: string; testo?: string; riempi?: Tinta; bordo?: Tinta; corpo?: number; peso?: 'forte' | 'normale'; tinta?: Tinta; spessore?: number },
): Prim[] {
  if (!(w > 0) || !(h > 0)) throw new Error('un riquadro ha larghezza e altezza positive');
  return [
    { t: 'poly', punti: [P(x, y), P(x + w, y), P(x + w, y + h), P(x, y + h)], riempi: op.riempi ?? 'chiaro', bordo: op.bordo ?? 'base', spessore: op.spessore ?? 1.4, chiusa: true },
    { t: 'testo', p: P(arrotonda(x + w / 2), arrotonda(y + h / 2)), testo: op.testo ?? '', chiave: op.chiave, corpo: op.corpo ?? 10, peso: op.peso ?? 'forte', tinta: op.tinta ?? op.bordo ?? 'base', ancora: 'mezzo' },
  ];
}

// Il segno di « sì, confermato » e quello di « no ».
export function spunta(c: Punto, s: number, tinta: Tinta = 'verde'): Prim {
  return { t: 'poly', punti: [P(c.x - s, c.y), P(arrotonda(c.x - s / 3), arrotonda(c.y + s * 0.7)), P(c.x + s, arrotonda(c.y - s * 0.8))], bordo: tinta, spessore: 2.6, chiusa: false };
}
export function croce(c: Punto, s: number, tinta: Tinta = 'rosso'): Prim[] {
  return [
    { t: 'linea', da: P(c.x - s, c.y - s), a: P(c.x + s, c.y + s), tinta, spessore: 2.6 },
    { t: 'linea', da: P(c.x - s, c.y + s), a: P(c.x + s, c.y - s), tinta, spessore: 2.6 },
  ];
}

// Un omino stilizzato alto « alto », con i piedi in (cx, piedi): la testa e
// un busto arrotondato. Serve per contare le persone.
export function omino(cx: number, piedi: number, alto: number, op: { riempi: Tinta; bordo: Tinta }): Prim[] {
  const r = arrotonda(alto * 0.17);
  const collo = piedi - alto + 2 * r + 1;
  const spalle = arrotonda(alto * 0.28);
  return [
    { t: 'cerchio', c: P(cx, arrotonda(piedi - alto + r)), r, riempi: op.riempi, bordo: op.bordo, spessore: 1 },
    { t: 'path', d: `M ${arrotonda(cx - spalle)} ${piedi} L ${arrotonda(cx - spalle)} ${arrotonda(collo + spalle * 0.6)} Q ${arrotonda(cx - spalle)} ${arrotonda(collo)} ${cx} ${arrotonda(collo)} Q ${arrotonda(cx + spalle)} ${arrotonda(collo)} ${arrotonda(cx + spalle)} ${arrotonda(collo + spalle * 0.6)} L ${arrotonda(cx + spalle)} ${piedi} Z`, riempi: op.riempi, bordo: op.bordo, spessore: 1 },
  ];
}

// ---------------------------------------------------------------------------
// La carta del mondo
// ---------------------------------------------------------------------------

// La carta più semplice del mondo: un grado di longitudine e uno di
// latitudine valgono lo stesso spazio (proiezione equirettangolare). Deforma
// le terre vicino ai poli, ma tiene ogni luogo al suo posto e ogni rotta
// nella sua direzione. Il punto (latNord, −180°) sta in (x0, y0).
export function cartaMondo(x0: number, y0: number, pxGrado: number, latNord: number): (lat: number, lon: number) => Punto {
  if (!(pxGrado > 0)) throw new Error('la scala di una carta è positiva');
  return (lat: number, lon: number) => {
    if (Math.abs(lat) > 90 || Math.abs(lon) > 180) throw new Error(`coordinate impossibili: ${lat}, ${lon}`);
    return P(arrotonda(x0 + (lon + 180) * pxGrado), arrotonda(y0 + (latNord - lat) * pxGrado));
  };
}

// Una rotta che attraversa il meridiano di 180° si spezza in due pezzi: esce
// da un bordo della carta e rientra dall'altro. I punti sono [lat, lon].
export function spezzaRotta(punti: [number, number][]): [number, number][][] {
  const pezzi: [number, number][][] = [[punti[0]]];
  for (let i = 1; i < punti.length; i++) {
    const [la0, lo0] = punti[i - 1];
    const [la1, lo1] = punti[i];
    if (Math.abs(lo1 - lo0) > 180) {
      // Si attraversa il 180°: si calcola dove, e si chiude il pezzo sul bordo.
      const verso = lo0 > 0 ? 1 : -1;
      const lo1b = lo1 + 360 * verso;
      const t = (180 * verso - lo0) / (lo1b - lo0);
      const laX = la0 + (la1 - la0) * t;
      pezzi[pezzi.length - 1].push([laX, 180 * verso]);
      pezzi.push([[laX, -180 * verso], punti[i]]);
    } else {
      pezzi[pezzi.length - 1].push(punti[i]);
    }
  }
  return pezzi;
}
