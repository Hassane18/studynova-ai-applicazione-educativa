// Gli attrezzi delle figure di scienze.
//
// Due tipi di attrezzi. I conti: quadretti per le percentuali, la scala della
// Terra in profondità, la crescita di una popolazione con e senza freno, le
// ore su un quadrante di 24 ore, la potenza che diventa energia. Ogni figura
// li usa al posto dei numeri scritti a mano, così un disegno non può dire
// altro dal conto. E i piccoli disegni: sole, nuvola, albero, casetta,
// goccia, fiamma, freccia ondulata, termometro.
//
// Nessun disegno di questo file usa il bianco fisso (« chiaro »): nel tema
// scuro le scritte e le linee diventano chiare e sul bianco sparirebbero.
import type { Prim, Punto, Tinta } from './figure';

const P = (x: number, y: number): Punto => ({ x, y });
const decimo = (v: number): number => Math.round(v * 10) / 10;

// ---------------------------------------------------------------------------
// I conti
// ---------------------------------------------------------------------------

// Un tutto diviso in quadretti uguali, colorati gruppo per gruppo in ordine di
// lettura: restituisce, per ogni quadretto, il numero del suo gruppo. I
// quadretti devono essere esattamente quelli della griglia: cento parti sono
// cento quadretti, non novantanove più un arrotondamento nascosto.
export function quadretti(conteggi: number[], colonne: number): number[] {
  if (!Number.isInteger(colonne) || colonne < 1) throw new Error('una griglia ha almeno una colonna');
  if (conteggi.some((n) => !Number.isInteger(n) || n < 0)) throw new Error('i quadretti si contano con numeri interi');
  const totale = conteggi.reduce((s, n) => s + n, 0);
  if (totale === 0 || totale % colonne !== 0) throw new Error(`${totale} quadretti non riempiono righe di ${colonne}`);
  const out: number[] = [];
  conteggi.forEach((n, g) => { for (let i = 0; i < n; i++) out.push(g); });
  return out;
}

// La Terra in scala: una profondità in chilometri diventa il raggio, in unità
// del disegno, del cerchio che segna quel confine.
export const RAGGIO_TERRA_KM = 6371;
export function raggioAProfondita(profonditaKm: number, raggioDisegno: number): number {
  if (!(profonditaKm >= 0 && profonditaKm <= RAGGIO_TERRA_KM)) throw new Error(`nessun punto della Terra sta a ${profonditaKm} km di profondità`);
  return (raggioDisegno * (RAGGIO_TERRA_KM - profonditaKm)) / RAGGIO_TERRA_KM;
}

// Una popolazione anno per anno. Senza freno cresce sempre dello stesso
// tasso (crescita esponenziale); con un freno, cioè con i nemici naturali e lo
// spazio che finisce, la stessa crescita rallenta vicino al « tetto » che
// l'ambiente sopporta (crescita logistica). Il tasso è lo stesso: cambia solo
// il freno.
export function crescitaLibera(iniziale: number, anni: number, tasso: number): number[] {
  if (!(iniziale > 0) || !Number.isInteger(anni) || anni < 1 || !(tasso > 0)) throw new Error('crescita senza senso');
  const out = [iniziale];
  for (let t = 0; t < anni; t++) out.push(out[t] * (1 + tasso));
  return out;
}
export function crescitaFrenata(iniziale: number, anni: number, tasso: number, tetto: number): number[] {
  if (!(iniziale > 0) || !(tetto > iniziale) || !Number.isInteger(anni) || anni < 1 || !(tasso > 0) || tasso > 1) throw new Error('crescita senza senso');
  const out = [iniziale];
  for (let t = 0; t < anni; t++) out.push(out[t] + tasso * out[t] * (1 - out[t] / tetto));
  return out;
}

// Il quadrante di 24 ore: la mezzanotte in alto, le ore in senso orario,
// quindici gradi l'ora. Restituisce il punto del bordo per un'ora.
export function suQuadrante24(c: Punto, r: number, ora: number): Punto {
  const a = ((ora / 24) * 360 - 90) * (Math.PI / 180);
  return P(decimo(c.x + r * Math.cos(a)), decimo(c.y + r * Math.sin(a)));
}
// Quante ore ci sono da un'ora all'altra, anche passando la mezzanotte.
export function oreFra(da: number, a: number): number {
  if (da < 0 || da >= 24 || a < 0 || a >= 24) throw new Error('le ore vanno da 0 a 24');
  return ((a - da) % 24 + 24) % 24;
}
// L'arco di un quadrante di 24 ore, dall'ora « da » all'ora « a ».
export function arcoOre(c: Punto, r: number, da: number, a: number): string {
  const ore = oreFra(da, a);
  if (ore === 0) throw new Error('un arco di zero ore non si disegna');
  const p1 = suQuadrante24(c, r, da);
  const p2 = suQuadrante24(c, r, a);
  return `M ${p1.x} ${p1.y} A ${r} ${r} 0 ${ore > 12 ? 1 : 0} 1 ${p2.x} ${p2.y}`;
}

// La potenza tenuta per un giorno intero diventa energia: watt per ore.
export function kWhAlGiorno(watt: number): number {
  if (!(watt >= 0)) throw new Error('una potenza negativa non esiste');
  return (watt * 24) / 1000;
}

// Le condizioni di due gruppi di un esperimento: restituisce le cose in cui
// differiscono. In un esperimento controllato deve essere una sola.
export function differenze(a: Record<string, string>, b: Record<string, string>): string[] {
  const chiavi = [...new Set([...Object.keys(a), ...Object.keys(b)])];
  return chiavi.filter((k) => a[k] !== b[k]).sort();
}

// Il livello di un termometro: da una temperatura all'altezza del liquido,
// su una scala lineare fra il fondo (tMin) e la cima (tMax) del tubo.
export function livelloTermometro(t: number, tMin: number, tMax: number, yFondo: number, yCima: number): number {
  if (!(tMax > tMin)) throw new Error('una scala vuole due temperature diverse');
  if (t < tMin || t > tMax) throw new Error(`${t} °C esce dal termometro`);
  return decimo(yFondo + ((t - tMin) / (tMax - tMin)) * (yCima - yFondo));
}

// ---------------------------------------------------------------------------
// Piccoli disegni
// ---------------------------------------------------------------------------

// Il sole: un disco giallo con i raggi tutto intorno.
export function sole(c: Punto, r: number, raggi = 8): Prim[] {
  const out: Prim[] = [{ t: 'cerchio', c, r, riempi: 'giallo', bordo: 'giallo', spessore: 1 }];
  for (let i = 0; i < raggi; i++) {
    const a = (2 * Math.PI * i) / raggi;
    out.push({ t: 'linea', da: P(decimo(c.x + r * 1.3 * Math.cos(a)), decimo(c.y + r * 1.3 * Math.sin(a))), a: P(decimo(c.x + r * 1.7 * Math.cos(a)), decimo(c.y + r * 1.7 * Math.sin(a))), tinta: 'giallo', spessore: 1.8 });
  }
  return out;
}

// Una nuvola: tre cerchi e una base piatta dello stesso colore, senza bordo,
// così non si vedono le giunture. È larga « w » e alta circa 0,45 · w; il
// punto « c » è il centro della sua base piatta, alzato di 0,05 · w.
export function nuvola(c: Punto, w: number, tinta: Tinta = 'grigio'): Prim[] {
  if (!(w >= 20)) throw new Error('una nuvola così piccola non si vede');
  const r = (k: number) => decimo(w * k);
  return [
    { t: 'cerchio', c: P(decimo(c.x - w * 0.24), decimo(c.y + w * 0.05)), r: r(0.15), riempi: tinta },
    { t: 'cerchio', c: P(decimo(c.x + w * 0.25), decimo(c.y + w * 0.04)), r: r(0.16), riempi: tinta },
    { t: 'cerchio', c: P(c.x, decimo(c.y - w * 0.04)), r: r(0.23), riempi: tinta },
    { t: 'poly', punti: [P(decimo(c.x - w * 0.24), decimo(c.y + w * 0.05)), P(decimo(c.x + w * 0.25), decimo(c.y + w * 0.05)), P(decimo(c.x + w * 0.25), decimo(c.y + w * 0.2)), P(decimo(c.x - w * 0.24), decimo(c.y + w * 0.2))], riempi: tinta, chiusa: true },
  ];
}
// Gli estremi di una nuvola, per tenerle le scritte lontane.
export function ingombroNuvola(c: Punto, w: number): { x0: number; x1: number; y0: number; y1: number } {
  return { x0: c.x - w * 0.39, x1: c.x + w * 0.41, y0: c.y - w * 0.27, y1: c.y + w * 0.21 };
}

// Un albero: tronco e chioma tonda, con i piedi in (x, y).
export function albero(x: number, y: number, alto: number): Prim[] {
  const chioma = decimo(alto * 0.32);
  const tronco = decimo(alto * 0.4);
  return [
    { t: 'poly', punti: [P(decimo(x - alto * 0.05), y), P(decimo(x + alto * 0.05), y), P(decimo(x + alto * 0.05), decimo(y - tronco)), P(decimo(x - alto * 0.05), decimo(y - tronco))], riempi: 'ocra', bordo: 'ocra', spessore: 1, chiusa: true },
    { t: 'cerchio', c: P(x, decimo(y - alto + chioma)), r: chioma, riempi: 'verde', bordo: 'verde', spessore: 1 },
  ];
}

// Una casetta: muri e tetto a punta, con i piedi in (x, y) al centro.
export function casetta(x: number, y: number, largo: number, op: { muro?: Tinta; tetto?: Tinta } = {}): Prim[] {
  const alto = decimo(largo * 0.7);
  const m = decimo(largo / 2);
  return [
    { t: 'poly', punti: [P(decimo(x - m), y), P(decimo(x + m), y), P(decimo(x + m), decimo(y - alto)), P(decimo(x - m), decimo(y - alto))], riempi: op.muro ?? 'pienoOcra', bordo: 'base', spessore: 1.2, chiusa: true },
    { t: 'poly', punti: [P(decimo(x - m - 3), decimo(y - alto)), P(decimo(x + m + 3), decimo(y - alto)), P(x, decimo(y - alto - largo * 0.5))], riempi: op.tetto ?? 'rosso', bordo: op.tetto ?? 'rosso', spessore: 1, chiusa: true },
  ];
}

// Una goccia con la punta in alto: un cerchio sotto e due curve che salgono.
export function goccia(c: Punto, r: number, tinta: Tinta = 'celeste'): Prim {
  const x0 = decimo(c.x - r);
  const x1 = decimo(c.x + r);
  const punta = decimo(c.y - r * 2.2);
  return { t: 'path', d: `M ${x0} ${c.y} A ${r} ${r} 0 0 0 ${x1} ${c.y} Q ${x1} ${decimo(c.y - r)} ${c.x} ${punta} Q ${x0} ${decimo(c.y - r)} ${x0} ${c.y} Z`, riempi: tinta, bordo: tinta, spessore: 1 };
}

// Una fiamma con la base in (x, y), alta « alto »: fuori arancione, dentro gialla.
export function fiamma(x: number, y: number, alto: number): Prim[] {
  const f = (k: number, tinta: Tinta): Prim => {
    const h = alto * k;
    const w = h * 0.36;
    return { t: 'path', d: `M ${x} ${y} Q ${decimo(x - w * 1.6)} ${decimo(y - h * 0.45)} ${x} ${decimo(y - h)} Q ${decimo(x + w * 1.6)} ${decimo(y - h * 0.45)} ${x} ${y} Z`, riempi: tinta, bordo: tinta, spessore: 1 };
  };
  return [f(1, 'arancio'), f(0.55, 'giallo')];
}

// Una freccia ondulata, da « da » ad « a »: l'onda corre lungo la retta e si
// ferma prima della punta, che resta dritta sulla direzione della freccia.
export function frecciaOndulata(da: Punto, a: Punto, op: { ampiezza?: number; onde?: number; tinta?: Tinta; spessore?: number } = {}): Prim[] {
  const dx = a.x - da.x;
  const dy = a.y - da.y;
  const l = Math.hypot(dx, dy);
  if (!(l > 14)) throw new Error('una freccia ondulata così corta non si vede');
  const u = P(dx / l, dy / l);
  const n = P(-u.y, u.x);
  const amp = op.ampiezza ?? 3;
  const onde = op.onde ?? Math.max(1, Math.round((l - 7) / 14));
  const tratto = l - 7;
  const punti: Punto[] = [];
  const campioni = Math.max(12, onde * 10);
  for (let i = 0; i <= campioni; i++) {
    const s = (tratto * i) / campioni;
    const o = amp * Math.sin((2 * Math.PI * onde * i) / campioni);
    punti.push(P(decimo(da.x + u.x * s + n.x * o), decimo(da.y + u.y * s + n.y * o)));
  }
  const tinta = op.tinta ?? 'rosso';
  const base = P(da.x + u.x * tratto, da.y + u.y * tratto);
  return [
    { t: 'poly', punti, bordo: tinta, spessore: op.spessore ?? 1.8, chiusa: false },
    { t: 'poly', punti: [P(decimo(a.x), decimo(a.y)), P(decimo(base.x + n.x * 3.2), decimo(base.y + n.y * 3.2)), P(decimo(base.x - n.x * 3.2), decimo(base.y - n.y * 3.2))], riempi: tinta, chiusa: true },
  ];
}

// Un termometro: tubo, bulbo e liquido rosso fino alla temperatura « t ».
// Il tubo va da yCima (tMax) a yFondo (tMin); il bulbo sta sotto il fondo.
export function termometro(x: number, yCima: number, yFondo: number, t: number, tMin: number, tMax: number): Prim[] {
  const livello = livelloTermometro(t, tMin, tMax, yFondo, yCima);
  return [
    { t: 'poly', punti: [P(x - 5, yCima), P(x + 5, yCima), P(x + 5, yFondo + 4), P(x - 5, yFondo + 4)], riempi: 'sfondo', bordo: 'base', spessore: 1.2, chiusa: true },
    { t: 'cerchio', c: P(x, yFondo + 10), r: 9, riempi: 'rosso', bordo: 'base', spessore: 1.2 },
    { t: 'poly', punti: [P(x - 2.5, livello), P(x + 2.5, livello), P(x + 2.5, yFondo + 4), P(x - 2.5, yFondo + 4)], riempi: 'rosso', chiusa: true },
  ];
}
