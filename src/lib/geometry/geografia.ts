// Gli attrezzi della geografia.
//
// In geografia un disegno sbagliato insegna una cosa falsa: un confine
// inventato, un'altitudine messa a caso. Per questo qui non si disegnano
// carte « a occhio ». Gli attrezzi prendono dati veri e verificati (le norme
// climatiche di MeteoSvizzera, le cifre dell'Ufficio federale di statistica,
// le superfici dei continenti) e li trasformano in disegni esatti: il
// climogramma, le barre, la barra divisa in parti, il globo visto di lato con
// paralleli e meridiani al loro posto, la striscia dei fusi orari. Dove serve
// uno schema invece di una carta, la figura lo dice.
//
// Il punto di una scritta è il suo CENTRO: Figura.tsx mette la linea di base
// 0,35 · corpo più in basso.
import type { Prim, Punto, Tinta } from './figure';
import { numero } from './numeri';
import { asseVerticale, scala, somma } from './statistica';

const P = (x: number, y: number): Punto => ({ x, y });
const arrotonda = (v: number): number => Math.round(v * 100) / 100;
const GRADI = Math.PI / 180;

// ---------------------------------------------------------------------------
// La scala di una carta
// ---------------------------------------------------------------------------

// Quanti chilometri veri fa un centimetro sulla carta a scala 1:n. Un
// chilometro sono 100 000 centimetri.
export function kmPerCm(n: number): number {
  if (!(n > 0)) throw new Error('una scala si scrive 1:n, con n positivo');
  return n / 100000;
}

// ---------------------------------------------------------------------------
// Il globo visto di lato
// ---------------------------------------------------------------------------

// Il globo guardato da lontano, da un punto sopra l'equatore (proiezione
// ortografica). Un punto a latitudine φ e a longitudine λ, contata dal
// meridiano che sta in mezzo al disegno, finisce a
//   x = R · cos φ · sin λ,    y = − R · sin φ.
// Così i paralleli diventano segmenti orizzontali, l'equatore passa dal
// centro, e i meridiani sono mezze ellissi. Sul bordo del disco l'angolo fra
// l'equatore e un raggio è proprio la latitudine.
export function suGlobo(cx: number, cy: number, R: number, lat: number, lon: number): Punto {
  if (Math.abs(lat) > 90) throw new Error('la latitudine va da 90° sud a 90° nord');
  if (Math.abs(lon) > 90) throw new Error('del globo si vede solo la metà rivolta verso di noi');
  return P(arrotonda(cx + R * Math.cos(lat * GRADI) * Math.sin(lon * GRADI)), arrotonda(cy - R * Math.sin(lat * GRADI)));
}

// Il disco del globo con i suoi paralleli e meridiani. L'equatore e il
// meridiano centrale si disegnano a parte, da chi usa il globo, con il
// colore che serve alla lezione.
export function globo(cx: number, cy: number, R: number, op: { paralleli?: number[]; meridiani?: number[] } = {}): Prim[] {
  const out: Prim[] = [{ t: 'cerchio', c: P(cx, cy), r: R, riempi: 'pieno', bordo: 'blu', spessore: 1.8 }];
  for (const lat of op.paralleli ?? [-60, -30, 30, 60]) {
    out.push({ t: 'linea', da: suGlobo(cx, cy, R, lat, -90), a: suGlobo(cx, cy, R, lat, 90), tinta: 'tenue', spessore: 0.8 });
  }
  for (const lon of op.meridiani ?? [-60, -30, 30, 60]) {
    if (lon === 0 || Math.abs(lon) > 90) throw new Error('un meridiano visibile sta fra −90° e 90°, escluso quello centrale');
    // Una mezza ellisse dal polo nord al polo sud: a destra per l'est, a
    // sinistra per l'ovest.
    const rx = arrotonda(Math.abs(R * Math.sin(lon * GRADI)));
    out.push({ t: 'path', d: `M ${cx} ${cy - R} A ${rx} ${R} 0 0 ${lon > 0 ? 1 : 0} ${cx} ${cy + R}`, bordo: 'tenue', spessore: 0.8 });
  }
  return out;
}

// Una fascia del globo fra due paralleli, colorata: la parte di disco fra le
// latitudini « da » e « a ». Serve per le fasce climatiche.
export function fasciaGlobo(cx: number, cy: number, R: number, da: number, a: number, riempi: Tinta): Prim {
  if (!(a > da) || da < -90 || a > 90) throw new Error('una fascia va da una latitudine a una più a nord');
  const sx1 = suGlobo(cx, cy, R, da, -90);
  const dx1 = suGlobo(cx, cy, R, da, 90);
  const dx2 = suGlobo(cx, cy, R, a, 90);
  const sx2 = suGlobo(cx, cy, R, a, -90);
  return {
    t: 'path',
    d: `M ${sx1.x} ${sx1.y} L ${dx1.x} ${dx1.y} A ${R} ${R} 0 0 0 ${dx2.x} ${dx2.y} L ${sx2.x} ${sx2.y} A ${R} ${R} 0 0 0 ${sx1.x} ${sx1.y} Z`,
    riempi,
  };
}

// ---------------------------------------------------------------------------
// Una carta piccola, in scala
// ---------------------------------------------------------------------------

// Per una regione di qualche decina di chilometri basta una proiezione
// semplice. Un grado di latitudine vale sempre circa 111,2 km; un grado di
// longitudine si accorcia andando verso i poli: 111,32 · cos(latitudine) km,
// a Lugano circa 77 km. La funzione restituita trasforma latitudine e
// longitudine in un punto del disegno: il nord in alto, l'est a destra, il
// punto (nord, ovest) nell'angolo (x0, y0), « pxKm » unità per chilometro.
export const KM_GRADO_LAT = 111.2;
export function kmGradoLon(lat: number): number {
  if (Math.abs(lat) >= 90) throw new Error('ai poli un grado di longitudine non ha lunghezza');
  return 111.32 * Math.cos(lat * GRADI);
}
export function cartaLocale(op: { nord: number; ovest: number; latMedia: number; x0: number; y0: number; pxKm: number }): (lat: number, lon: number) => Punto {
  if (!(op.pxKm > 0)) throw new Error('la scala di una carta è positiva');
  const kx = kmGradoLon(op.latMedia) * op.pxKm;
  const ky = KM_GRADO_LAT * op.pxKm;
  return (lat: number, lon: number) => P(arrotonda(op.x0 + (lon - op.ovest) * kx), arrotonda(op.y0 + (op.nord - lat) * ky));
}

// ---------------------------------------------------------------------------
// I fusi orari
// ---------------------------------------------------------------------------

// Un orologio piccolo, da mettere in fila con altri: dodici tacche (più
// lunghe a 12, 3, 6 e 9), niente numeri, le due lancette. L'orologio delle
// misure è pensato per un raggio grande: con un raggio di 24 la sua lancetta
// delle ore avrebbe lunghezza negativa e punterebbe all'ora opposta.
export function orologino(c: Punto, r: number, ore: number, minuti = 0): Prim[] {
  if (!Number.isInteger(ore) || ore < 0 || ore > 23) throw new Error('le ore vanno da 0 a 23');
  if (minuti < 0 || minuti >= 60) throw new Error('i minuti vanno da 0 a 59');
  if (r < 12) throw new Error('un orologio così piccolo non si legge');
  const su = (g: number, d: number) => P(arrotonda(c.x + d * Math.cos(g * GRADI)), arrotonda(c.y - d * Math.sin(g * GRADI)));
  const out: Prim[] = [{ t: 'cerchio', c, r, riempi: 'chiaro', bordo: 'base', spessore: 1.8 }];
  for (let i = 0; i < 12; i++) {
    const g = 90 - i * 30;
    out.push({ t: 'linea', da: su(g, r - (i % 3 === 0 ? 7 : 4)), a: su(g, r), tinta: 'inchiostro', spessore: i % 3 === 0 ? 1.8 : 1.1 });
  }
  // I minuti: 6 gradi al minuto. Le ore: 30 gradi all'ora, più mezzo grado
  // al minuto.
  out.push({ t: 'linea', da: c, a: su(90 - minuti * 6, r - 6), tinta: 'blu', spessore: 1.8 });
  out.push({ t: 'linea', da: c, a: su(90 - ((ore % 12) * 30 + minuti * 0.5), r * 0.55), tinta: 'rosso', spessore: 2.8 });
  out.push({ t: 'cerchio', c, r: 2.2, riempi: 'inchiostro', bordo: 'inchiostro', spessore: 1 });
  return out;
}

// L'ora in un fuso, sapendo l'ora in un altro: verso est si aggiunge un'ora
// per fuso, verso ovest si toglie. Il risultato resta fra 0 e 23.
export function oraNelFuso(ora: number, fusoDi: number, fusoA: number): number {
  if (!Number.isInteger(ora) || ora < 0 || ora > 23) throw new Error('le ore vanno da 0 a 23');
  return (((ora + fusoA - fusoDi) % 24) + 24) % 24;
}

// ---------------------------------------------------------------------------
// Il climogramma
// ---------------------------------------------------------------------------

// Il climogramma: le precipitazioni di ogni mese come barre (scala in mm a
// destra) e la temperatura media come linea (scala in °C a sinistra). Dodici
// valori per tipo, né uno di più né uno di meno: un anno ha dodici mesi.
export function climogramma(
  x0: number, yBasso: number, larghezza: number, altezza: number,
  temperature: number[], piogge: number[],
  op: { tMin: number; tMax: number; tPasso: number; pMax: number; pPasso: number },
): Prim[] {
  if (temperature.length !== 12 || piogge.length !== 12) throw new Error('un climogramma vuole dodici mesi');
  if (piogge.some((p) => p < 0 || p > op.pMax)) throw new Error('una barra di pioggia esce dal grafico');
  if (temperature.some((t) => t < op.tMin || t > op.tMax)) throw new Error('la linea della temperatura esce dal grafico');
  const yAlto = yBasso - altezza;
  const Yt = scala(op.tMin, op.tMax, yBasso, yAlto);
  const Yp = scala(0, op.pMax, yBasso, yAlto);
  const posto = larghezza / 12;
  const out: Prim[] = [...asseVerticale(x0, yBasso, yAlto, op.tMin, op.tMax, op.tPasso, { xFine: x0 + larghezza, corpo: 9 })];
  // La scala delle piogge, a destra.
  const xD = x0 + larghezza;
  const n = Math.round(op.pMax / op.pPasso);
  for (let i = 0; i <= n; i++) {
    const y = arrotonda(Yp(i * op.pPasso));
    out.push({ t: 'linea', da: P(xD, y), a: P(xD + 4, y), tinta: 'blu', spessore: 1.2 });
    out.push({ t: 'testo', p: P(xD + 7, y), testo: numero(i * op.pPasso), corpo: 9, tinta: 'blu', ancora: 'inizio' });
  }
  out.push({ t: 'linea', da: P(xD, yBasso), a: P(xD, yAlto - 8), tinta: 'blu', spessore: 1.6 });
  // Le barre della pioggia, poi la linea della temperatura sopra.
  piogge.forEach((p, i) => {
    const xa = arrotonda(x0 + i * posto + posto * 0.15);
    const xb = arrotonda(x0 + (i + 1) * posto - posto * 0.15);
    const y = arrotonda(Yp(p));
    if (p > 0) out.push({ t: 'poly', punti: [P(xa, yBasso), P(xb, yBasso), P(xb, y), P(xa, y)], riempi: 'pieno', bordo: 'blu', spessore: 1.2, chiusa: true });
    out.push({ t: 'testo', p: P(arrotonda(x0 + (i + 0.5) * posto), yBasso + 12), testo: String(i + 1), corpo: 9, tinta: 'tenue', ancora: 'mezzo' });
  });
  const punti = temperature.map((t, i) => P(arrotonda(x0 + (i + 0.5) * posto), arrotonda(Yt(t))));
  out.push({ t: 'poly', punti, bordo: 'rosso', spessore: 2.2, chiusa: false });
  for (const q of punti) out.push({ t: 'cerchio', c: q, r: 2.6, riempi: 'rosso', bordo: 'rosso', spessore: 1 });
  out.push({ t: 'linea', da: P(x0, yBasso), a: P(xD, yBasso), tinta: 'base', spessore: 1.6 });
  out.push({ t: 'testo', p: P(x0, yAlto - 16), testo: '°C', corpo: 10, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
  out.push({ t: 'testo', p: P(xD, yAlto - 16), testo: 'mm', corpo: 10, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  return out;
}

// ---------------------------------------------------------------------------
// Le barre con i valori e la barra divisa in parti
// ---------------------------------------------------------------------------

export type VoceValore = { valore: number; chiave?: string; testo?: string; riempi?: Tinta; bordo?: Tinta; scritta?: string };

// Le barre orizzontali con una scala sotto: il nome a sinistra, il valore in
// fondo alla barra. Orizzontali perché i nomi (« America del Nord »,
// « Basilea ») sono lunghi e sotto una barra verticale non ci starebbero.
export function barreValori(
  x0: number, y0: number, larghezza: number, voci: VoceValore[],
  op: { massimo: number; passo: number; alto?: number; distanza?: number; decimali?: number; corpo?: number; formato?: (v: number) => string },
): Prim[] {
  if (!voci.length || voci.some((v) => v.valore < 0 || v.valore > op.massimo)) throw new Error('una barra esce dalla scala');
  const scrivi = op.formato ?? ((v: number) => numero(v, op.decimali ?? 1));
  const n = Math.round(op.massimo / op.passo);
  if (op.passo <= 0 || Math.abs(n * op.passo - op.massimo) > 1e-9) throw new Error('il passo deve stare un numero intero di volte nella scala');
  const alto = op.alto ?? 18;
  const distanza = op.distanza ?? 8;
  const X = scala(0, op.massimo, x0, x0 + larghezza);
  const yScala = y0 + voci.length * (alto + distanza) - distanza + 6;
  const out: Prim[] = [];
  // Niente griglia: il valore è scritto in fondo a ogni barra, e le righe
  // tratteggiate passerebbero in mezzo alle sue cifre.
  voci.forEach((v, i) => {
    const y = y0 + i * (alto + distanza);
    const xb = arrotonda(X(v.valore));
    if (v.valore > 0) out.push({ t: 'poly', punti: [P(x0, y), P(xb, y), P(xb, y + alto), P(x0, y + alto)], riempi: v.riempi ?? 'pieno', bordo: v.bordo ?? 'blu', spessore: 1.4, chiusa: true });
    out.push({ t: 'testo', p: P(x0 - 7, y + alto / 2), testo: v.testo ?? '', chiave: v.chiave, corpo: op.corpo ?? 11, peso: 'forte', tinta: v.bordo ?? 'base', ancora: 'fine' });
    out.push({ t: 'testo', p: P(xb + 5, y + alto / 2), testo: v.scritta ?? scrivi(v.valore), corpo: op.corpo ?? 11, peso: 'forte', tinta: v.bordo ?? 'blu', ancora: 'inizio' });
  });
  out.push({ t: 'linea', da: P(x0, y0 - 4), a: P(x0, yScala), tinta: 'base', spessore: 1.6 });
  out.push({ t: 'linea', da: P(x0, yScala), a: P(x0 + larghezza + 6, yScala), tinta: 'base', spessore: 1.6 });
  for (let i = 0; i <= n; i++) {
    const x = arrotonda(X(i * op.passo));
    out.push({ t: 'linea', da: P(x, yScala), a: P(x, yScala + 4), tinta: 'base', spessore: 1.2 });
    out.push({ t: 'testo', p: P(x, yScala + 13), testo: scrivi(i * op.passo), corpo: 9, tinta: 'tenue', ancora: 'mezzo' });
  }
  return out;
}

// Un numero intero con lo spazio fra le migliaia, come si scrive in Svizzera
// italiana: 421 878. Lo spazio è uno solo, quindi il disegno lo mostra.
export function migliaia(v: number): string {
  if (!Number.isInteger(v) || v < 0) throw new Error('le migliaia si separano nei numeri interi positivi');
  return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

// Una barra divisa in parti proporzionali. Le parti devono fare il totale,
// di solito 100: una barra che rappresenta un intero non può avanzare né
// mancare. La scritta di una parte va al suo centro; le parti troppo strette
// per una scritta la ricevono da chi usa la barra, fuori.
export function barraImpilata(
  x0: number, y: number, larghezza: number, alto: number,
  parti: { valore: number; riempi: Tinta; bordo?: Tinta; testo?: string; tinta?: Tinta }[],
  op: { totale?: number; corpo?: number } = {},
): Prim[] {
  const totale = op.totale ?? 100;
  if (!parti.length || parti.some((p) => p.valore < 0)) throw new Error('le parti di una barra non sono negative');
  if (Math.abs(somma(parti.map((p) => p.valore)) - totale) > 1e-9) {
    throw new Error(`le parti fanno ${somma(parti.map((p) => p.valore))}, non ${totale}: la barra rappresenta un intero`);
  }
  const blocchi: Prim[] = [];
  const scritte: Prim[] = [];
  let x = x0;
  for (const p of parti) {
    const w = (larghezza * p.valore) / totale;
    if (w > 0) blocchi.push({ t: 'poly', punti: [P(arrotonda(x), y), P(arrotonda(x + w), y), P(arrotonda(x + w), y + alto), P(arrotonda(x), y + alto)], riempi: p.riempi, bordo: p.bordo ?? 'base', spessore: 1.4, chiusa: true });
    if (p.testo) scritte.push({ t: 'testo', p: P(arrotonda(x + w / 2), y + alto / 2), testo: p.testo, corpo: op.corpo ?? 12, peso: 'forte', tinta: p.tinta, ancora: 'mezzo' });
    x += w;
  }
  return [...blocchi, ...scritte];
}
