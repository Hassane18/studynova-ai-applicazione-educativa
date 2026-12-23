// Le figure del capitolo « Statistica descrittiva » (liceo, primo anno): due
// gruppi con la stessa media e dispersione diversa, la tabella di frequenze
// con le colonne per la media e la varianza, lo stipendio molto alto che tira
// la media lontano dalla mediana, e le figure degli esercizi.
//
// Tutti i numeri vengono da statisticaLiceo.ts e statistica.ts; i test
// rileggono i disegni e rifanno i conti.
import { registra, type Figura, type Prim, type Punto, type Tinta } from './figure';
import { retta } from './numeri';
import { media, mediana, puntiImpilati, somma } from './statistica';
import { deviazioneStandard, espandi, mediaFrequenze, varianzaFrequenze } from './statisticaLiceo';

const P = (x: number, y: number): Punto => ({ x, y });
const d1 = (v: number): number => Math.round(v * 10) / 10;

function fig(w: number, h: number, prims: Prim[], didascaliaChiave?: string): Figura {
  return { w, h, prims, didascaliaChiave };
}

function scritta(x: number, y: number, testo: string, op: { chiave?: string; corpo?: number; tinta?: Tinta; peso?: 'normale' | 'forte'; ancora?: 'inizio' | 'mezzo' | 'fine' } = {}): Prim {
  return { t: 'testo', p: P(d1(x), d1(y)), testo, chiave: op.chiave, corpo: op.corpo ?? 12, tinta: op.tinta, peso: op.peso ?? 'forte', ancora: op.ancora ?? 'mezzo' };
}

// Un intero, o niente: le figure di questo capitolo scrivono solo numeri
// interi, perché un decimale dentro un disegno non seguirebbe la lingua.
function intero(v: number, cosa: string): number {
  const r = Math.round(v);
  if (Math.abs(v - r) > 1e-9) throw new Error(`${cosa} deve essere un numero intero, non ${v}`);
  return r;
}

// ---------------------------------------------------------------------------
// I dati delle lezioni, scritti una volta sola
// ---------------------------------------------------------------------------

// 150. Due gruppi di 8 dati con la stessa media 5: A più sparso (σ = 2),
// B più raccolto (σ = 1).
export const GRUPPI = [
  { nome: 'A', valori: [2, 4, 4, 4, 5, 5, 7, 9], y: 104 },
  { nome: 'B', valori: [4, 4, 4, 4, 6, 6, 6, 6], y: 222 },
];
export const SCALA_GRUPPI = { x0: 70, x1: 410, da: 0, a: 10 };
export const PALLINI = { raggio: 6, passo: 14, primo: 10 };

// 151. Quanti libri ha letto in estate ciascuno di 16 ragazzi.
export const TABELLA = { x: [0, 1, 2, 3, 4], f: [1, 4, 6, 4, 1] };
export const X_COLONNE = [40, 96, 160, 256];
export const Y_INTESTAZIONE = 24;
export const Y_RIGHE_TAB = [62, 88, 114, 140, 166];
export const Y_TOTALE = 198;
export const BARRE = { x0: 364, passo: 28, largo: 18, yBase: 180, unita: 20 };

// 152. Gli stipendi (in migliaia di franchi al mese) dei 7 dipendenti di una
// piccola ditta: sei vicini fra loro e quello del titolare, molto più alto.
export const STIPENDI = [4, 4, 5, 5, 6, 6, 19];
export const SCALA_STIPENDI = { x0: 40, x1: 420, y: 130, da: 0, a: 20 };

// Le figure degli esercizi.
export const PUNTI_ESERCIZIO = [2, 4, 5, 6, 8];
export const TABELLA_ESERCIZIO = { x: [1, 2, 3, 4], f: [2, 3, 4, 1] };
export const X_ESERCIZIO = [90, 150, 210, 270];

// ---------------------------------------------------------------------------
// 150. Varianza e deviazione standard: stessa media, dispersione diversa
// ---------------------------------------------------------------------------

{
  const prims: Prim[] = [];
  const medie = GRUPPI.map((g) => media(g.valori));
  if (medie.some((m) => m !== medie[0])) throw new Error('i due gruppi devono avere la stessa media');
  const m = intero(medie[0], 'la media');
  GRUPPI.forEach((g, i) => {
    const r = retta({ ...SCALA_GRUPPI, y: g.y });
    const s = intero(deviazioneStandard(g.valori), 'la deviazione standard');
    // La fascia da media − σ a media + σ, sotto l'asse.
    prims.push(...r.zona(m - s, m + s, { tinta: 'verde', spessore: 4 }));
    prims.push(...r.asse(), ...r.tacche(1));
    // La media: una linea rossa tratteggiata, dalla cima della pila all'asse.
    const alto = i === 0 ? 40 : 150;
    prims.push({ t: 'linea', da: P(r.X(m), alto), a: P(r.X(m), g.y), tinta: 'rosso', spessore: 2, tratteggio: true });
    prims.push(...puntiImpilati((v) => r.X(v), g.y, g.valori, PALLINI));
    prims.push(scritta(36, g.y - 20, g.nome, { corpo: 18 }));
    prims.push(scritta(446, g.y - 30, `σ = ${s}`, { corpo: 14, tinta: 'verde', ancora: 'fine' }));
  });
  prims.push(scritta(SCALA_GRUPPI.x0 + ((m - SCALA_GRUPPI.da) / (SCALA_GRUPPI.a - SCALA_GRUPPI.da)) * (SCALA_GRUPPI.x1 - SCALA_GRUPPI.x0), 26, '', { chiave: 'mat.sta.media5', corpo: 13, tinta: 'rosso' }));
  registra('mat-sta-varianza', fig(460, 256, prims, 'mat.sta.varianzaDid'));
}

// ---------------------------------------------------------------------------
// 151. La tabella di frequenze: media e varianza riga per riga
// ---------------------------------------------------------------------------

// Le righe di una tabella aperta: una riga forte sotto l'intestazione, righe
// sottili fra i dati, una riga forte sopra il totale.
function righeTabella(x0: number, x1: number, yForte: number[], ySottili: number[]): Prim[] {
  return [
    ...yForte.map((y): Prim => ({ t: 'linea', da: P(x0, y), a: P(x1, y), tinta: 'base', spessore: 1.6 })),
    ...ySottili.map((y): Prim => ({ t: 'linea', da: P(x0, y), a: P(x1, y), tinta: 'tenue', spessore: 1 })),
  ];
}
{
  const { x, f } = TABELLA;
  const prims: Prim[] = [];
  const n = espandi(x, f).length;
  const m = intero(mediaFrequenze(x, f), 'la media della tabella');
  const v = intero(varianzaFrequenze(x, f), 'la varianza della tabella');
  const xf = x.map((k, i) => k * f[i]);
  const qf = x.map((k, i) => (k - m) * (k - m) * f[i]);
  prims.push(...righeTabella(12, 320, [42, 180], [75, 101, 127, 153]));
  // La riga verticale fra i dati (x, f) e le colonne calcolate.
  prims.push({ t: 'linea', da: P(124, 8), a: P(124, 212), tinta: 'base', spessore: 1.6 });
  ['x', 'f', 'x · f', `(x − ${m})² · f`].forEach((t, j) => prims.push(scritta(X_COLONNE[j], Y_INTESTAZIONE, t, { corpo: 14 })));
  x.forEach((k, i) => {
    const y = Y_RIGHE_TAB[i];
    prims.push(scritta(X_COLONNE[0], y, String(k), { corpo: 14 }));
    prims.push(scritta(X_COLONNE[1], y, String(f[i]), { corpo: 14, tinta: 'blu' }));
    prims.push(scritta(X_COLONNE[2], y, String(xf[i]), { corpo: 14, peso: 'normale' }));
    prims.push(scritta(X_COLONNE[3], y, String(qf[i]), { corpo: 14, peso: 'normale' }));
  });
  prims.push(scritta(X_COLONNE[0], Y_TOTALE, 'Σ', { corpo: 15 }));
  prims.push(scritta(X_COLONNE[1], Y_TOTALE, String(n), { corpo: 15, tinta: 'blu' }));
  prims.push(scritta(X_COLONNE[2], Y_TOTALE, String(somma(xf)), { corpo: 15, tinta: 'rosso' }));
  prims.push(scritta(X_COLONNE[3], Y_TOTALE, String(somma(qf)), { corpo: 15, tinta: 'verde' }));
  // Le colonne delle frequenze, con il triangolo rosso sotto la media: il
  // punto in cui il grafico sta in equilibrio.
  const { x0, passo, largo, yBase, unita } = BARRE;
  x.forEach((k, i) => {
    const xc = x0 + i * passo;
    const top = yBase - f[i] * unita;
    prims.push({ t: 'poly', punti: [P(xc - largo / 2, yBase), P(xc + largo / 2, yBase), P(xc + largo / 2, top), P(xc - largo / 2, top)], riempi: 'pieno', bordo: 'blu', spessore: 1.6, chiusa: true });
    prims.push(scritta(xc, yBase + 14, String(k), { corpo: 12, peso: 'normale' }));
  });
  prims.push({ t: 'linea', da: P(x0 - passo / 2 - 4, yBase), a: P(x0 + (x.length - 0.5) * passo + 4, yBase), tinta: 'base', spessore: 1.6 });
  const xm = x0 + (m - x[0]) * passo;
  prims.push({ t: 'poly', punti: [P(xm, yBase + 24), P(xm + 7, yBase + 35), P(xm - 7, yBase + 35)], riempi: 'rosso', bordo: 'rosso', spessore: 1, chiusa: true });
  prims.push(scritta(12, 236, '', { chiave: 'mat.sta.mediaTab', corpo: 13, tinta: 'rosso', ancora: 'inizio' }));
  prims.push(scritta(12, 258, '', { chiave: 'mat.sta.varianzaTab', corpo: 13, tinta: 'verde', ancora: 'inizio' }));
  if (v !== somma(qf) / n) throw new Error('la varianza non torna con la tabella');
  registra('mat-sta-frequenze', fig(500, 272, prims, 'mat.sta.frequenzeDid'));
}

// ---------------------------------------------------------------------------
// 152. Media o mediana: uno stipendio molto alto
// ---------------------------------------------------------------------------

{
  const prims: Prim[] = [];
  const r = retta(SCALA_STIPENDI);
  const m = intero(media(STIPENDI), 'la media degli stipendi');
  const me = intero(mediana(STIPENDI), 'la mediana degli stipendi');
  const massimo = Math.max(...STIPENDI);
  prims.push(...r.asse(), ...r.tacche(1, { etichette: false, salta: (k) => k % 5 === 0 }), ...r.tacche(5));
  const y0 = SCALA_STIPENDI.y;
  prims.push({ t: 'linea', da: P(r.X(me), 50), a: P(r.X(me), y0), tinta: 'verde', spessore: 2, tratteggio: true });
  prims.push({ t: 'linea', da: P(r.X(m), 50), a: P(r.X(m), y0), tinta: 'rosso', spessore: 2, tratteggio: true });
  prims.push(...puntiImpilati((k) => r.X(k), y0, STIPENDI.filter((k) => k !== massimo), PALLINI));
  prims.push(...puntiImpilati((k) => r.X(k), y0, STIPENDI.filter((k) => k === massimo), { ...PALLINI, riempi: 'rosso', bordo: 'rosso' }));
  prims.push(scritta(r.X(me) - 4, 36, '', { chiave: 'mat.sta.mediana5', corpo: 13, tinta: 'verde', ancora: 'fine' }));
  prims.push(scritta(r.X(m) + 4, 36, '', { chiave: 'mat.sta.media7', corpo: 13, tinta: 'rosso', ancora: 'inizio' }));
  prims.push(scritta(440, 64, '', { chiave: 'mat.sta.migliaia', corpo: 11, tinta: 'tenue', peso: 'normale', ancora: 'fine' }));
  registra('mat-sta-scegliere', fig(460, 170, prims, 'mat.sta.scegliereDid'));
}

// ---------------------------------------------------------------------------
// Le figure degli esercizi
// ---------------------------------------------------------------------------

{
  const r = retta({ x0: 40, x1: 320, y: 78, da: 0, a: 10 });
  const prims: Prim[] = [...r.asse(), ...r.tacche(1), ...puntiImpilati((v) => r.X(v), 78, PUNTI_ESERCIZIO, PALLINI)];
  registra('es-mat-sta-punti', fig(360, 116, prims));
}
{
  const { x, f } = TABELLA_ESERCIZIO;
  espandi(x, f);
  const prims: Prim[] = [
    { t: 'linea', da: P(12, 50), a: P(296, 50), tinta: 'base', spessore: 1.6 },
    { t: 'linea', da: P(56, 10), a: P(56, 90), tinta: 'base', spessore: 1.6 },
    scritta(32, 30, 'x', { corpo: 15 }),
    scritta(32, 70, 'f', { corpo: 15, tinta: 'blu' }),
  ];
  x.forEach((k, i) => {
    prims.push(scritta(X_ESERCIZIO[i], 30, String(k), { corpo: 15 }));
    prims.push(scritta(X_ESERCIZIO[i], 70, String(f[i]), { corpo: 15, tinta: 'blu' }));
  });
  registra('es-mat-sta-tabella', fig(310, 100, prims));
}
