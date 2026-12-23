// Le figure dei capitoli « Calcolo combinatorio » e « Probabilità » (liceo,
// secondo anno): strade e albero delle scelte, le sei file di tre palline, gli
// anagrammi di ANNA, il podio, il lucchetto a quattro rotelle, le coppie
// ordinate e non ordinate, il triangolo di Tartaglia, l'albero di (a + b)³, lo
// schema « quale formula? », i percorsi su un reticolo; poi lo spazio campione
// di tre monete, due eventi di un dado, la somma di due dadi, la frequenza
// relativa di 600 lanci, la regola dell'unione, la schedina dello Swiss Lotto,
// l'albero di due lanci, la tabella pioggia–ritardo, il quadrato
// dell'indipendenza e l'urna della verifica.
//
// I numeri vengono da probabilita.ts; i test rileggono i disegni.
import { registra, type Figura, type Prim, type Punto, type Tinta } from './figure';
import { frazione } from './statistica';
import {
  anagrammi, bigliettiSwissLotto, combinazioni, disposizioni, disposizioniConRipetizione, elencaAnagrammi, elencaCombinazioni,
  elencaPermutazioni, fattoriale, frequenzaCumulata, lanciDado, paroleAB, percorsiReticolo, principioMoltiplicazione,
  rigaTartaglia, spazioMonete, totaliTabella, type Tabella2x2,
} from './probabilita';

const P = (x: number, y: number): Punto => ({ x, y });
const d1 = (v: number): number => Math.round(v * 10) / 10;

function fig(w: number, h: number, prims: Prim[], didascaliaChiave?: string): Figura {
  return { w, h, prims, didascaliaChiave };
}

function scritta(x: number, y: number, testo: string, op: { chiave?: string; corpo?: number; tinta?: Tinta; peso?: 'normale' | 'forte'; ancora?: 'inizio' | 'mezzo' | 'fine'; corsivo?: boolean } = {}): Prim {
  return { t: 'testo', p: P(d1(x), d1(y)), testo, chiave: op.chiave, corpo: op.corpo ?? 12, tinta: op.tinta, peso: op.peso ?? 'forte', ancora: op.ancora ?? 'mezzo', corsivo: op.corsivo };
}

function rett(x0: number, y0: number, x1: number, y1: number, op: { riempi?: Tinta; bordo?: Tinta; spessore?: number; tratteggio?: boolean } = {}): Prim {
  return { t: 'poly', punti: [P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)], chiusa: true, riempi: op.riempi, bordo: op.bordo, spessore: op.spessore, tratteggio: op.tratteggio };
}

// Una griglia di righe sottili in un solo path: le caselle di una tabella.
function griglia(xs: number[], ys: number[], tinta: Tinta = 'tenue', spessore = 1): Prim {
  const pezzi: string[] = [];
  for (const y of ys) pezzi.push(`M ${xs[0]} ${y} L ${xs[xs.length - 1]} ${y}`);
  for (const x of xs) pezzi.push(`M ${x} ${ys[0]} L ${x} ${ys[ys.length - 1]}`);
  return { t: 'path', d: pezzi.join(' '), bordo: tinta, spessore };
}

// Un ramo d'albero che non tocca le scritte dei due nodi: parte a « via » unità
// dal primo e arriva a « fino » unità dal secondo.
function ramo(a: Punto, b: Punto, via: number, fino: number, tinta: Tinta = 'grigio', spessore = 1.5): Prim {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l = Math.hypot(dx, dy);
  return { t: 'linea', da: P(d1(a.x + (dx / l) * via), d1(a.y + (dy / l) * via)), a: P(d1(b.x - (dx / l) * fino), d1(b.y - (dy / l) * fino)), tinta, spessore };
}

// Un'espressione « a · b · c » con il suo risultato.
const prodottoScritto = (fattori: number[], risultato: number): string => `${fattori.join(' · ')} = ${risultato}`;

// ---------------------------------------------------------------------------
// 224. Il principio di moltiplicazione: 3 strade e poi 2 strade
// ---------------------------------------------------------------------------

export const STRADE = {
  A: P(60, 62), B: P(220, 62), C: P(380, 62),
  primo: ['1', '2', '3'], secondo: ['a', 'b'],
  // Di quanto si scosta dalla linea dritta il punto di mezzo di ogni strada.
  scartiAB: [-22, 0, 22], scartiBC: [-17, 17],
  radice: P(220, 140), yPrimo: 195, xPrimo: [100, 220, 340], yFoglie: 262, xFoglie: [60, 140, 180, 260, 300, 380],
};
{
  const s = STRADE;
  const prims: Prim[] = [];
  const strada = (da: Punto, a: Punto, scarto: number, tinta: Tinta, nome: string): void => {
    // Una curva quadratica il cui punto di mezzo sta a « scarto » dalla retta.
    const cx = (da.x + a.x) / 2;
    const cy = da.y + 2 * scarto;
    prims.push({ t: 'path', d: `M ${da.x} ${da.y} Q ${cx} ${cy} ${a.x} ${a.y}`, bordo: tinta, spessore: 2.4 });
    const ym = da.y + scarto;
    const fuori = scarto < 0 ? -11 : scarto > 0 ? 11 : -11;
    prims.push(scritta(cx, ym + fuori, nome, { tinta, corpo: 12 }));
  };
  s.scartiAB.forEach((k, i) => strada(s.A, s.B, k, 'blu', s.primo[i]));
  s.scartiBC.forEach((k, i) => strada(s.B, s.C, k, 'verde', s.secondo[i]));
  for (const q of [s.A, s.B, s.C]) prims.push({ t: 'cerchio', c: q, r: 5, riempi: 'base' });
  prims.push(scritta(s.A.x - 13, s.A.y, 'A', { corpo: 14, ancora: 'fine' }));
  prims.push(scritta(s.B.x, s.B.y + 24, 'B', { corpo: 14 }));
  prims.push(scritta(s.C.x + 13, s.C.y, 'C', { corpo: 14, ancora: 'inizio' }));
  // L'albero delle scelte: dalla radice A ai tre primi tratti, poi alle sei foglie.
  prims.push(scritta(s.radice.x, s.radice.y, 'A', { corpo: 13 }));
  s.xPrimo.forEach((x, i) => {
    prims.push(ramo(s.radice, P(x, s.yPrimo), 9, 9, 'blu'));
    prims.push(scritta(x, s.yPrimo, s.primo[i], { tinta: 'blu', corpo: 13 }));
    s.secondo.forEach((b, j) => {
      const xf = s.xFoglie[i * 2 + j];
      prims.push(ramo(P(x, s.yPrimo), P(xf, s.yFoglie), 9, 9, 'verde'));
      prims.push(scritta(xf, s.yFoglie, `${s.primo[i]}${b}`, { corpo: 13 }));
    });
  });
  const n = principioMoltiplicazione([s.primo.length, s.secondo.length]);
  prims.push(scritta(220, 296, prodottoScritto([s.primo.length, s.secondo.length], n), { corpo: 14, tinta: 'rosso' }));
  registra('mat-cb-moltiplicazione', fig(440, 310, prims, 'mat.pr.moltiplicazioneDid'));
}

// ---------------------------------------------------------------------------
// 225. Le permutazioni: le 6 file di tre palline
// ---------------------------------------------------------------------------

export const PALLINE: Tinta[] = ['rosso', 'blu', 'verde'];
export const FILE = { x0: 150, passo: 36, y0: 46, dy: 38, r: 12, radice: P(34, 141), xNodi: 78, xFine: 124 };
{
  const f = FILE;
  const prims: Prim[] = [];
  const file = elencaPermutazioni([0, 1, 2]);
  prims.push({ t: 'cerchio', c: f.radice, r: 4, riempi: 'base' });
  [0, 1, 2].forEach((g) => {
    const yg = f.y0 + (2 * g + 0.5) * f.dy;
    prims.push(ramo(f.radice, P(f.xNodi, yg), 5, 7, 'grigio'));
    prims.push({ t: 'cerchio', c: P(f.xNodi, d1(yg)), r: 6, riempi: PALLINE[g], bordo: PALLINE[g] });
  });
  file.forEach((fila, i) => {
    const y = f.y0 + i * f.dy;
    const yg = f.y0 + (2 * Math.floor(i / 2) + 0.5) * f.dy;
    prims.push(ramo(P(f.xNodi, yg), P(f.xFine, y), 7, 0, 'grigio'));
    fila.forEach((c, j) => prims.push({ t: 'cerchio', c: P(f.x0 + j * f.passo, y), r: f.r, riempi: PALLINE[c], bordo: PALLINE[c] }));
  });
  [1, 2, 3].forEach((k, j) => prims.push(scritta(f.x0 + j * f.passo, 18, String(k), { corpo: 11, tinta: 'grigio' })));
  prims.push(scritta(330, 128, prodottoScritto([3, 2, 1], fattoriale(3)), { corpo: 14, tinta: 'rosso' }));
  prims.push(scritta(330, 156, `3! = ${fattoriale(3)}`, { corpo: 14, tinta: 'rosso' }));
  registra('mat-cb-permutazioni', fig(420, 262, prims, 'mat.pr.permutazioniDid'));
}

// ---------------------------------------------------------------------------
// 226. Le permutazioni con ripetizione: gli anagrammi di ANNA
// ---------------------------------------------------------------------------

export const PAROLA = 'ANNA';
export const TESSERE = { lato: 26, passo: 30, yParola: 34, colonne: [34, 164, 294], righe: [100, 150] };
export const TINTE_LETTERE: Record<string, Tinta> = { A: 'rosso', N: 'blu' };
{
  const t = TESSERE;
  const prims: Prim[] = [];
  const parola = (x0: number, y: number, s: string): void => {
    [...s].forEach((c, i) => {
      const x = x0 + i * t.passo;
      prims.push(rett(x, y - t.lato / 2, x + t.lato, y + t.lato / 2, { riempi: 'sfondo', bordo: TINTE_LETTERE[c], spessore: 1.6 }));
      prims.push(scritta(x + t.lato / 2, y, c, { corpo: 15, tinta: TINTE_LETTERE[c] }));
    });
  };
  const larga = (PAROLA.length - 1) * t.passo + t.lato;
  parola(220 - larga / 2, t.yParola, PAROLA);
  const tutti = elencaAnagrammi(PAROLA);
  tutti.forEach((s, i) => parola(t.colonne[i % 3], t.righe[Math.floor(i / 3)], s));
  const n = PAROLA.length;
  prims.push(scritta(220, 204, `${n}! : (2! · 2!) = ${fattoriale(n)} : 4 = ${anagrammi(PAROLA)}`, { corpo: 14, tinta: 'rosso' }));
  registra('mat-cb-anagrammi', fig(440, 222, prims, 'mat.pr.anagrammiDid'));
}

// ---------------------------------------------------------------------------
// 227. Le disposizioni semplici: il podio di una finale con 8 corridori
// ---------------------------------------------------------------------------

export const PODIO = {
  corridori: 8, base: 210,
  // Posto, sinistra, destra e cima di ogni gradino.
  gradini: [
    { posto: 1, x0: 160, x1: 240, cima: 110 },
    { posto: 2, x0: 80, x1: 160, cima: 140 },
    { posto: 3, x0: 240, x1: 320, cima: 160 },
  ],
};
{
  const p = PODIO;
  const prims: Prim[] = [];
  const scelte: number[] = [];
  p.gradini.forEach((g) => {
    const x = (g.x0 + g.x1) / 2;
    prims.push(rett(g.x0, g.cima, g.x1, p.base, { riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.6 }));
    prims.push(scritta(x, (g.cima + p.base) / 2, String(g.posto), { corpo: 22, tinta: 'ocra' }));
    // Chi sale qui può essere uno qualsiasi dei corridori rimasti.
    const quanti = p.corridori - (g.posto - 1);
    scelte.push(quanti);
    prims.push({ t: 'cerchio', c: P(x, g.cima - 26), r: 16, riempi: 'pieno', bordo: 'blu', spessore: 1.6 });
    prims.push(scritta(x, g.cima - 26, String(quanti), { corpo: 15, tinta: 'blu' }));
  });
  prims.push({ t: 'linea', da: P(60, p.base), a: P(340, p.base), tinta: 'grigio', spessore: 2 });
  prims.push(scritta(200, 240, prodottoScritto(scelte, disposizioni(p.corridori, p.gradini.length)), { corpo: 15, tinta: 'rosso' }));
  registra('mat-cb-disposizioni', fig(400, 258, prims, 'mat.pr.disposizioniDid'));
}

// ---------------------------------------------------------------------------
// 228. Le disposizioni con ripetizione: un lucchetto a quattro rotelle
// ---------------------------------------------------------------------------

export const LUCCHETTO = { rotelle: 4, cifre: 10, mostrate: [3, 0, 7, 2], x: [125, 175, 225, 275], corpo: { x0: 70, x1: 330, y0: 90, y1: 200 }, ruota: { mezza: 18, y0: 100, y1: 190 }, righe: [118, 145, 172] };
{
  const l = LUCCHETTO;
  const prims: Prim[] = [];
  // L'arco del lucchetto, poi il corpo.
  prims.push({ t: 'path', d: `M 140 ${l.corpo.y0} L 140 60 A 60 40 0 0 1 260 60 L 260 ${l.corpo.y0}`, bordo: 'grigio', spessore: 9 });
  prims.push(rett(l.corpo.x0, l.corpo.y0, l.corpo.x1, l.corpo.y1, { riempi: 'pienoOcra', bordo: 'ocra', spessore: 2 }));
  l.x.forEach((x, i) => {
    prims.push(rett(x - l.ruota.mezza, l.ruota.y0, x + l.ruota.mezza, l.ruota.y1, { riempi: 'sfondo', bordo: 'base', spessore: 1.2 }));
    const c = l.mostrate[i];
    const vicine = [(c + l.cifre - 1) % l.cifre, c, (c + 1) % l.cifre];
    vicine.forEach((v, j) => prims.push(scritta(x, l.righe[j], String(v), j === 1 ? { corpo: 17 } : { corpo: 11, tinta: 'grigio', peso: 'normale' })));
  });
  prims.push(rett(l.x[0] - l.ruota.mezza - 8, l.righe[1] - 13, l.x[l.x.length - 1] + l.ruota.mezza + 8, l.righe[1] + 13, { bordo: 'rosso', spessore: 1.6 }));
  const fattori = l.x.map(() => l.cifre);
  const n = disposizioniConRipetizione(l.cifre, l.rotelle);
  if (n !== 10 ** 4) throw new Error('il lucchetto deve avere 10⁴ combinazioni');
  prims.push(scritta(200, 228, `${fattori.join(' · ')} = 10⁴`, { corpo: 15, tinta: 'rosso' }));
  registra('mat-cb-codice', fig(400, 246, prims, 'mat.pr.codiceDid'));
}

// ---------------------------------------------------------------------------
// 229. Le combinazioni: coppie ordinate e coppie senza ordine
// ---------------------------------------------------------------------------

export const LETTERE = ['A', 'B', 'C', 'D'];
export const GRIGLIA = { x0: 48, y0: 44, lato: 40, xLista: 318, yLista: 52, passoLista: 26 };
export const TINTE_COPPIE: Tinta[] = ['blu', 'verde', 'rosso', 'ocra', 'viola', 'arancio'];
{
  const g = GRIGLIA;
  const prims: Prim[] = [];
  const coppie = elencaCombinazioni([0, 1, 2, 3], 2);
  const tinta = (i: number, j: number): Tinta => TINTE_COPPIE[coppie.findIndex((c) => c.includes(i) && c.includes(j))];
  const xs = [0, 1, 2, 3, 4].map((k) => g.x0 + k * g.lato);
  const ys = [0, 1, 2, 3, 4].map((k) => g.y0 + k * g.lato);
  prims.push(griglia(xs, ys));
  LETTERE.forEach((L, k) => {
    prims.push(scritta(g.x0 + (k + 0.5) * g.lato, g.y0 - 14, L, { corpo: 13, tinta: 'grigio' }));
    prims.push(scritta(g.x0 - 14, g.y0 + (k + 0.5) * g.lato, L, { corpo: 13, tinta: 'grigio' }));
  });
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      const cx = g.x0 + (j + 0.5) * g.lato;
      const cy = g.y0 + (i + 0.5) * g.lato;
      if (i === j) prims.push({ t: 'path', d: `M ${cx - 12} ${cy + 12} L ${cx + 12} ${cy - 12}`, bordo: 'grigio', spessore: 1.2 });
      else prims.push(scritta(cx, cy, `${LETTERE[i]}${LETTERE[j]}`, { corpo: 13, tinta: tinta(i, j) }));
    }
  }
  coppie.forEach(([i, j], k) => prims.push(scritta(g.xLista, g.yLista + k * g.passoLista, `${LETTERE[i]}${LETTERE[j]}`, { corpo: 14, tinta: TINTE_COPPIE[k] })));
  const ordinate = disposizioni(4, 2);
  prims.push(scritta(128, 236, prodottoScritto([4, 3], ordinate), { corpo: 14, tinta: 'rosso' }));
  prims.push(scritta(g.xLista, 236, `${ordinate} : 2 = ${combinazioni(4, 2)}`, { corpo: 14, tinta: 'rosso' }));
  registra('mat-cb-combinazioni', fig(420, 254, prims, 'mat.pr.combinazioniDid'));
}

// ---------------------------------------------------------------------------
// 230. Il triangolo di Tartaglia: righe da 0 a 6
// ---------------------------------------------------------------------------

export const TARTAGLIA = { righe: 7, cx: 210, y0: 40, dy: 38, dx: 48, r: 16, xN: 22, xSomma: 398, somma: { riga: 5, k: 2 } };
export const centroTartaglia = (n: number, k: number): Punto => P(TARTAGLIA.cx + (k - n / 2) * TARTAGLIA.dx, TARTAGLIA.y0 + n * TARTAGLIA.dy);
{
  const t = TARTAGLIA;
  const prims: Prim[] = [];
  const evidenziati = new Set([`${t.somma.riga - 1},${t.somma.k - 1}`, `${t.somma.riga - 1},${t.somma.k}`, `${t.somma.riga},${t.somma.k}`]);
  for (let n = 0; n < t.righe; n++) {
    const riga = rigaTartaglia(n);
    riga.forEach((v, k) => {
      const c = centroTartaglia(n, k);
      const ev = evidenziati.has(`${n},${k}`);
      prims.push({ t: 'cerchio', c, r: t.r, riempi: ev ? 'pienoRosso' : 'sfondo', bordo: ev ? 'rosso' : 'tenue', spessore: 1.2 });
      prims.push(scritta(c.x, c.y, String(v), { corpo: 12, tinta: ev ? 'rosso' : 'base' }));
    });
    prims.push(scritta(t.xN, t.y0 + n * t.dy, String(n), { corpo: 12, tinta: 'viola' }));
    prims.push(scritta(t.xSomma, t.y0 + n * t.dy, String(riga.reduce((a, b) => a + b, 0)), { corpo: 12, tinta: 'verde' }));
  }
  // Il « + » fra i due numeri che, sommati, danno quello sotto.
  const a = centroTartaglia(t.somma.riga - 1, t.somma.k - 1);
  const b = centroTartaglia(t.somma.riga - 1, t.somma.k);
  prims.push(scritta((a.x + b.x) / 2, a.y, '+', { corpo: 14, tinta: 'rosso' }));
  prims.push(scritta(t.xN, 14, 'n', { corpo: 12, tinta: 'viola', corsivo: true }));
  prims.push(scritta(t.xSomma, 14, 'Σ', { corpo: 13, tinta: 'verde' }));
  registra('mat-cb-tartaglia', fig(420, 300, prims, 'mat.pr.tartagliaDid'));
}

// ---------------------------------------------------------------------------
// 231. Lo sviluppo del binomio: l'albero delle scelte di (a + b)³
// ---------------------------------------------------------------------------

export const ALBERO_AB = { n: 3, larghezza: 440, y: [26, 80, 136, 196], tinteB: ['blu', 'verde', 'ocra', 'rosso'] as Tinta[], yGruppi: 232, xGruppi: [70, 170, 270, 370], yFormula: 266 };
export const xNodoAB = (livello: number, i: number): number => (ALBERO_AB.larghezza * (2 * i + 1)) / 2 ** (livello + 1);
{
  const a = ALBERO_AB;
  const prims: Prim[] = [];
  for (let l = 0; l < a.n; l++) {
    for (let i = 0; i < 2 ** l; i++) {
      const da = P(xNodoAB(l, i), a.y[l]);
      prims.push({ t: 'cerchio', c: P(d1(da.x), da.y), r: 3, riempi: 'base' });
      [0, 1].forEach((s) => {
        const fino = P(xNodoAB(l + 1, 2 * i + s), a.y[l + 1]);
        prims.push(ramo(da, fino, 4, l + 1 === a.n ? 10 : 4, 'grigio', 1.4));
        // La lettera del ramo, fuori dal ramo, spostata perpendicolarmente:
        // « a » sopra a sinistra, « b » sopra a destra.
        const m = P((da.x + fino.x) / 2, (da.y + fino.y) / 2);
        const dx = fino.x - da.x;
        const dy = fino.y - da.y;
        const lung = Math.hypot(dx, dy);
        const nx = (s === 0 ? -dy : dy) / lung;
        const ny = (s === 0 ? dx : -dx) / lung;
        prims.push(scritta(m.x + nx * 11, m.y + ny * 11, s === 0 ? 'a' : 'b', { corpo: 11, tinta: 'viola', corsivo: true }));
      });
    }
  }
  paroleAB(a.n).forEach((w, i) => {
    const nb = [...w].filter((c) => c === 'b').length;
    prims.push(scritta(xNodoAB(a.n, i), a.y[a.n], w, { corpo: 12, tinta: a.tinteB[nb], corsivo: true }));
  });
  const coeff = rigaTartaglia(a.n);
  const termini = ['a³', 'a²b', 'ab²', 'b³'];
  coeff.forEach((c, k) => prims.push(scritta(a.xGruppi[k], a.yGruppi, `${c} · ${termini[k]}`, { corpo: 13, tinta: a.tinteB[k] })));
  prims.push(scritta(220, a.yFormula, '(a + b)³ = a³ + 3a²b + 3ab² + b³', { corpo: 14 }));
  registra('mat-cb-binomio', fig(440, 282, prims, 'mat.pr.binomioDid'));
}

// ---------------------------------------------------------------------------
// 232. Quale formula? Lo schema delle due domande
// ---------------------------------------------------------------------------

export const SCHEMA = {
  d1: { c: P(230, 42), hw: 112, hh: 28, chiave: 'mat.pr.ordine' },
  d2: { c: P(230, 140), hw: 112, hh: 28, chiave: 'mat.pr.ripetere' },
  scatole: [
    { c: P(80, 262), nome: 'mat.pr.disposizioni', tipo: 'mat.pr.conRipetizione', formula: 'nᵏ' },
    { c: P(230, 262), nome: 'mat.pr.disposizioni', tipo: 'mat.pr.semplici', formula: 'n! : (n − k)!' },
    { c: P(380, 262), nome: 'mat.pr.combinazioni', tipo: 'mat.pr.semplici', formula: 'n! : (k! · (n − k)!)' },
  ],
  w: 140, h: 72,
  // Le quattro uscite: da quale rombo, con quale risposta, lungo quali punti.
  uscite: [
    { da: 'd1', risposta: 'mat.pr.si', punti: [P(230, 70), P(230, 112)], etichetta: P(240, 92), ancora: 'inizio' as const },
    { da: 'd1', risposta: 'mat.pr.no', punti: [P(342, 42), P(380, 42), P(380, 226)], etichetta: P(361, 31), ancora: 'mezzo' as const },
    { da: 'd2', risposta: 'mat.pr.si', punti: [P(118, 140), P(80, 140), P(80, 226)], etichetta: P(99, 129), ancora: 'mezzo' as const },
    { da: 'd2', risposta: 'mat.pr.no', punti: [P(230, 168), P(230, 226)], etichetta: P(240, 198), ancora: 'inizio' as const },
  ],
};
{
  const s = SCHEMA;
  const prims: Prim[] = [];
  for (const d of [s.d1, s.d2]) {
    prims.push({ t: 'poly', punti: [P(d.c.x, d.c.y - d.hh), P(d.c.x + d.hw, d.c.y), P(d.c.x, d.c.y + d.hh), P(d.c.x - d.hw, d.c.y)], chiusa: true, riempi: 'pienoViola', bordo: 'viola', spessore: 1.6 });
    prims.push(scritta(d.c.x, d.c.y, '', { chiave: d.chiave, corpo: 12 }));
  }
  for (const u of s.uscite) {
    for (let i = 0; i + 2 < u.punti.length; i++) prims.push({ t: 'linea', da: u.punti[i], a: u.punti[i + 1], tinta: 'grigio', spessore: 1.6 });
    prims.push({ t: 'freccia', da: u.punti[u.punti.length - 2], a: u.punti[u.punti.length - 1], tinta: 'grigio', spessore: 1.6 });
    prims.push(scritta(u.etichetta.x, u.etichetta.y, '', { chiave: u.risposta, corpo: 11, tinta: 'viola', ancora: u.ancora }));
  }
  for (const b of s.scatole) {
    prims.push(rett(b.c.x - s.w / 2, b.c.y - s.h / 2, b.c.x + s.w / 2, b.c.y + s.h / 2, { riempi: 'pieno', bordo: 'blu', spessore: 1.6 }));
    prims.push(scritta(b.c.x, b.c.y - 21, '', { chiave: b.nome, corpo: 12 }));
    prims.push(scritta(b.c.x, b.c.y - 3, '', { chiave: b.tipo, corpo: 11, peso: 'normale' }));
    prims.push(scritta(b.c.x, b.c.y + 20, b.formula, { corpo: 12, tinta: 'rosso' }));
  }
  registra('mat-cb-scegliere', fig(460, 310, prims, 'mat.pr.scegliereDid'));
}

// ---------------------------------------------------------------------------
// 233. Verifica: i percorsi più corti su un reticolo 4 × 3
// ---------------------------------------------------------------------------

export const RETICOLO = { destra: 4, su: 3, x0: 50, y0: 236, passo: 60, percorso: 'DSDDSSD' };
{
  const r = RETICOLO;
  const prims: Prim[] = [];
  const X = (i: number): number => r.x0 + i * r.passo;
  const Y = (j: number): number => r.y0 - j * r.passo;
  const xs = Array.from({ length: r.destra + 1 }, (_, i) => X(i));
  const ys = Array.from({ length: r.su + 1 }, (_, j) => Y(r.su - j));
  prims.push(griglia(xs, ys, 'grigio', 3));
  const punti: Punto[] = [P(X(0), Y(0))];
  let i = 0;
  let j = 0;
  for (const c of r.percorso) {
    if (c === 'D') i++;
    else j++;
    punti.push(P(X(i), Y(j)));
  }
  if (i !== r.destra || j !== r.su) throw new Error('il percorso deve arrivare in B');
  prims.push({ t: 'poly', punti, bordo: 'rosso', spessore: 5, chiusa: false });
  prims.push({ t: 'cerchio', c: P(X(0), Y(0)), r: 6, riempi: 'base' });
  prims.push({ t: 'cerchio', c: P(X(r.destra), Y(r.su)), r: 6, riempi: 'base' });
  prims.push(scritta(X(0) - 14, Y(0) + 14, 'A', { corpo: 15 }));
  prims.push(scritta(X(r.destra) + 14, Y(r.su) - 14, 'B', { corpo: 15 }));
  // Le due mosse permesse: a destra e in su.
  prims.push({ t: 'freccia', da: P(304, 252), a: P(330, 252), tinta: 'viola', spessore: 1.6 });
  prims.push({ t: 'freccia', da: P(304, 252), a: P(304, 226), tinta: 'viola', spessore: 1.6 });
  if (percorsiReticolo(r.destra, r.su) !== combinazioni(r.destra + r.su, r.su)) throw new Error('percorsi');
  registra('mat-cb-verifica', fig(340, 270, prims, 'mat.pr.verificaCbDid'));
}

// ---------------------------------------------------------------------------
// 234. Lo spazio campione di tre monete e l'evento « almeno due teste »
// ---------------------------------------------------------------------------

export const MONETE = { n: 3, colonne: [80, 172, 264, 356], righe: [82, 150], scarto: 22, r: 8, omega: { x0: 20, y0: 30, x1: 420, y1: 190 }, anello: { x0: 42, y0: 62, x1: 400, y1: 102 } };
export const almenoDueTeste = (e: number[]): boolean => e.reduce((a, b) => a + b, 0) >= 2;
{
  const m = MONETE;
  const prims: Prim[] = [];
  const moneta = (x: number, y: number, testa: boolean): void => {
    prims.push({ t: 'cerchio', c: P(x, y), r: m.r, riempi: testa ? 'ocra' : 'sfondo', bordo: 'ocra', spessore: 1.8 });
  };
  prims.push(rett(m.omega.x0, m.omega.y0, m.omega.x1, m.omega.y1, { bordo: 'base', spessore: 1.4 }));
  const esiti = spazioMonete(m.n);
  const dentro = esiti.filter(almenoDueTeste);
  const fuori = esiti.filter((e) => !almenoDueTeste(e));
  [dentro, fuori].forEach((riga, r) => riga.forEach((e, c) => e.forEach((v, k) => moneta(m.colonne[c] + (k - 1) * m.scarto, m.righe[r], v === 1))));
  const a = m.anello;
  prims.push({ t: 'path', d: `M ${a.x0 + 10} ${a.y0} L ${a.x1 - 10} ${a.y0} Q ${a.x1} ${a.y0} ${a.x1} ${a.y0 + 10} L ${a.x1} ${a.y1 - 10} Q ${a.x1} ${a.y1} ${a.x1 - 10} ${a.y1} L ${a.x0 + 10} ${a.y1} Q ${a.x0} ${a.y1} ${a.x0} ${a.y1 - 10} L ${a.x0} ${a.y0 + 10} Q ${a.x0} ${a.y0} ${a.x0 + 10} ${a.y0} Z`, bordo: 'rosso', spessore: 1.6, tratteggio: true });
  prims.push(scritta(30, (a.y0 + a.y1) / 2, 'A', { corpo: 15, tinta: 'rosso' }));
  prims.push(scritta(34, 174, 'Ω', { corpo: 16 }));
  // La leggenda: moneta piena = testa, moneta vuota = croce.
  moneta(60, 214, true);
  prims.push(scritta(76, 214, '', { chiave: 'mat.pr.testa', corpo: 12, ancora: 'inizio' }));
  moneta(220, 214, false);
  prims.push(scritta(236, 214, '', { chiave: 'mat.pr.croce', corpo: 12, ancora: 'inizio' }));
  registra('mat-pr-spazio-campione', fig(440, 232, prims, 'mat.pr.spazioDid'));
}

// ---------------------------------------------------------------------------
// 235. L'algebra degli eventi: A = « pari », B = « più di 3 » con un dado
// ---------------------------------------------------------------------------

export const DADO_EVENTI = {
  A: [2, 4, 6], B: [4, 5, 6], cA: P(160, 120), cB: P(240, 120), r: 80, omega: { x0: 16, y0: 22, x1: 384, y1: 222 },
  posti: { 1: P(52, 196), 2: P(112, 120), 3: P(348, 196), 4: P(200, 96), 5: P(288, 120), 6: P(200, 146) } as Record<number, Punto>,
};
// La lente comune a due cerchi uguali con i centri sulla stessa orizzontale.
function lente(cA: Punto, cB: Punto, r: number): string {
  const xm = (cA.x + cB.x) / 2;
  const h = Math.sqrt(r * r - ((cB.x - cA.x) / 2) ** 2);
  return `M ${d1(xm)} ${d1(cA.y - h)} A ${r} ${r} 0 0 1 ${d1(xm)} ${d1(cA.y + h)} A ${r} ${r} 0 0 1 ${d1(xm)} ${d1(cA.y - h)} Z`;
}
{
  const e = DADO_EVENTI;
  const prims: Prim[] = [];
  prims.push(rett(e.omega.x0, e.omega.y0, e.omega.x1, e.omega.y1, { bordo: 'base', spessore: 1.4 }));
  prims.push({ t: 'path', d: lente(e.cA, e.cB, e.r), riempi: 'pieno' });
  prims.push({ t: 'cerchio', c: e.cA, r: e.r, bordo: 'blu', spessore: 2 });
  prims.push({ t: 'cerchio', c: e.cB, r: e.r, bordo: 'verde', spessore: 2 });
  for (let v = 1; v <= 6; v++) prims.push(scritta(e.posti[v].x, e.posti[v].y, String(v), { corpo: 16 }));
  prims.push(scritta(110, 40, 'A', { corpo: 16, tinta: 'blu' }));
  prims.push(scritta(290, 40, 'B', { corpo: 16, tinta: 'verde' }));
  prims.push(scritta(36, 40, 'Ω', { corpo: 16 }));
  registra('mat-pr-eventi', fig(400, 240, prims, 'mat.pr.eventiDid'));
}

// ---------------------------------------------------------------------------
// 236. La probabilità di Laplace: la somma di due dadi
// ---------------------------------------------------------------------------

export const DADI = { x0: 150, y0: 58, lato: 40, somma: 7, altra: 10 };
{
  const d = DADI;
  const prims: Prim[] = [];
  for (let r = 1; r <= 6; r++) {
    for (let c = 1; c <= 6; c++) {
      const s = r + c;
      const x = d.x0 + (c - 1) * d.lato;
      const y = d.y0 + (r - 1) * d.lato;
      if (s === d.somma || s === d.altra) prims.push(rett(x, y, x + d.lato, y + d.lato, { riempi: s === d.somma ? 'pienoRosso' : 'pieno' }));
      prims.push(scritta(x + d.lato / 2, y + d.lato / 2, String(s), { corpo: 13, tinta: s === d.somma ? 'rosso' : s === d.altra ? 'blu' : 'base' }));
    }
  }
  const linee = [0, 1, 2, 3, 4, 5, 6];
  prims.push(griglia(linee.map((k) => d.x0 + k * d.lato), linee.map((k) => d.y0 + k * d.lato)));
  for (let k = 1; k <= 6; k++) {
    prims.push(scritta(d.x0 + (k - 0.5) * d.lato, d.y0 - 14, String(k), { corpo: 13, tinta: 'viola' }));
    prims.push(scritta(d.x0 - 14, d.y0 + (k - 0.5) * d.lato, String(k), { corpo: 13, tinta: 'viola' }));
  }
  prims.push(scritta(d.x0 + 3 * d.lato, 22, '', { chiave: 'mat.primoDado', corpo: 12, tinta: 'viola' }));
  prims.push(scritta(70, d.y0 + 3 * d.lato, '', { chiave: 'mat.secondoDado', corpo: 12, tinta: 'viola' }));
  registra('mat-pr-laplace', fig(410, 312, prims, 'mat.pr.laplaceDid'));
}

// ---------------------------------------------------------------------------
// 237. La frequenza relativa: 600 lanci simulati con un seme fisso
// ---------------------------------------------------------------------------

// Il seme 103 dà esattamente 100 sei su 600 lanci, con grandi oscillazioni
// all'inizio: proprio quello che la legge dei grandi numeri racconta.
export const SIMULAZIONE = { seme: 103, lanci: 600, faccia: 6, tutti: 30, ogni: 3, x0: 64, x1: 420, y0: 214, y1: 34, fMax: 0.5, tacche: [100, 200, 300, 400, 500, 600], frazioni: [[1, 6], [1, 3], [1, 2]] as [number, number][] };
export const xLanci = (n: number): number => SIMULAZIONE.x0 + (n / SIMULAZIONE.lanci) * (SIMULAZIONE.x1 - SIMULAZIONE.x0);
export const yFrequenza = (f: number): number => SIMULAZIONE.y0 - (f / SIMULAZIONE.fMax) * (SIMULAZIONE.y0 - SIMULAZIONE.y1);
{
  const s = SIMULAZIONE;
  const prims: Prim[] = [];
  const f = frequenzaCumulata(lanciDado(s.lanci, s.seme), s.faccia);
  prims.push({ t: 'freccia', da: P(s.x0, s.y0), a: P(s.x1 + 10, s.y0), tinta: 'base', spessore: 1.4 });
  prims.push({ t: 'freccia', da: P(s.x0, s.y0), a: P(s.x0, s.y1 - 10), tinta: 'base', spessore: 1.4 });
  for (const n of s.tacche) {
    prims.push({ t: 'path', d: `M ${d1(xLanci(n))} ${s.y0 - 4} L ${d1(xLanci(n))} ${s.y0 + 4}`, bordo: 'base', spessore: 1.2 });
    prims.push(scritta(xLanci(n), s.y0 + 14, String(n), { corpo: 11, peso: 'normale' }));
  }
  for (const [a, b] of s.frazioni) {
    const y = d1(yFrequenza(a / b));
    prims.push({ t: 'path', d: `M ${s.x0 - 4} ${y} L ${s.x0 + 4} ${y}`, bordo: 'base', spessore: 1.2 });
    prims.push(scritta(s.x0 - 8, y, `${a}/${b}`, { corpo: 11, peso: 'normale', ancora: 'fine', tinta: a === 1 && b === s.faccia ? 'rosso' : 'base' }));
  }
  prims.push(scritta(s.x0 - 8, s.y0, '0', { corpo: 11, peso: 'normale', ancora: 'fine' }));
  const y6 = d1(yFrequenza(1 / s.faccia));
  prims.push({ t: 'linea', da: P(s.x0, y6), a: P(s.x1, y6), tinta: 'rosso', spessore: 1.4, tratteggio: true });
  const punti: Punto[] = [];
  f.forEach((v, i) => {
    const n = i + 1;
    if (n <= s.tutti || n % s.ogni === 0) punti.push(P(d1(xLanci(n)), d1(yFrequenza(v))));
  });
  prims.push({ t: 'poly', punti, bordo: 'blu', spessore: 1.6, chiusa: false });
  prims.push(scritta(xLanci(s.lanci / 2), 244, '', { chiave: 'mat.pr.lanci', corpo: 12 }));
  prims.push(scritta(s.x0 + 14, 14, '', { chiave: 'mat.pr.frequenza6', corpo: 12, ancora: 'inizio' }));
  registra('mat-pr-frequenza', fig(440, 256, prims, 'mat.pr.frequenzaDid'));
}

// ---------------------------------------------------------------------------
// 238. La regola dell'unione: 100 biglietti, A e B
// ---------------------------------------------------------------------------

export const BIGLIETTI = { n: 100, soloA: 30, entrambi: 20, soloB: 20, fuori: 30, cA: P(160, 112), cB: P(240, 112), r: 80, omega: { x0: 16, y0: 22, x1: 384, y1: 200 }, posti: { soloA: P(112, 112), entrambi: P(200, 112), soloB: P(288, 112), fuori: P(348, 180) } };
{
  const b = BIGLIETTI;
  if (b.soloA + b.entrambi + b.soloB + b.fuori !== b.n) throw new Error('i biglietti devono essere 100');
  const prims: Prim[] = [];
  prims.push(rett(b.omega.x0, b.omega.y0, b.omega.x1, b.omega.y1, { bordo: 'base', spessore: 1.4 }));
  prims.push({ t: 'path', d: lente(b.cA, b.cB, b.r), riempi: 'pieno' });
  prims.push({ t: 'cerchio', c: b.cA, r: b.r, bordo: 'blu', spessore: 2 });
  prims.push({ t: 'cerchio', c: b.cB, r: b.r, bordo: 'verde', spessore: 2 });
  for (const k of ['soloA', 'entrambi', 'soloB', 'fuori'] as const) prims.push(scritta(b.posti[k].x, b.posti[k].y, String(b[k]), { corpo: 16 }));
  prims.push(scritta(100, 40, 'A', { corpo: 16, tinta: 'blu' }));
  prims.push(scritta(300, 40, 'B', { corpo: 16, tinta: 'verde' }));
  prims.push(scritta(36, 40, 'Ω', { corpo: 16 }));
  const pA = b.soloA + b.entrambi;
  const pB = b.soloB + b.entrambi;
  prims.push(scritta(200, 226, `P(A ∪ B) = ${pA}/${b.n} + ${pB}/${b.n} − ${b.entrambi}/${b.n} = ${pA + pB - b.entrambi}/${b.n}`, { corpo: 12, tinta: 'rosso' }));
  registra('mat-pr-assiomi', fig(400, 242, prims, 'mat.pr.assiomiDid'));
}

// ---------------------------------------------------------------------------
// 239. Probabilità e calcolo combinatorio: la schedina dello Swiss Lotto
// ---------------------------------------------------------------------------

export const SCHEDINA = { x0: 24, y0: 44, colonne: 7, lw: 42, lh: 32, scelti: [3, 11, 17, 25, 32, 40], fx: 352, fortunato: 4 };
export const centroNumero = (v: number): Punto => P(SCHEDINA.x0 + (((v - 1) % SCHEDINA.colonne) + 0.5) * SCHEDINA.lw, SCHEDINA.y0 + (Math.floor((v - 1) / SCHEDINA.colonne) + 0.5) * SCHEDINA.lh);
export const centroFortunato = (v: number): Punto => P(SCHEDINA.fx + SCHEDINA.lw / 2, SCHEDINA.y0 + (v - 0.5) * SCHEDINA.lh);
{
  const s = SCHEDINA;
  const prims: Prim[] = [];
  const righe = 42 / s.colonne;
  prims.push(griglia(Array.from({ length: s.colonne + 1 }, (_, i) => s.x0 + i * s.lw), Array.from({ length: righe + 1 }, (_, j) => s.y0 + j * s.lh)));
  prims.push(griglia([s.fx, s.fx + s.lw], Array.from({ length: 7 }, (_, j) => s.y0 + j * s.lh)));
  for (let v = 1; v <= 42; v++) {
    const c = centroNumero(v);
    prims.push(scritta(c.x, c.y, String(v), { corpo: 12, peso: 'normale' }));
    if (s.scelti.includes(v)) prims.push({ t: 'cerchio', c, r: 13, bordo: 'rosso', spessore: 2 });
  }
  for (let v = 1; v <= 6; v++) {
    const c = centroFortunato(v);
    prims.push(scritta(c.x, c.y, String(v), { corpo: 12, peso: 'normale', tinta: 'ocra' }));
    if (v === s.fortunato) prims.push({ t: 'cerchio', c, r: 13, bordo: 'rosso', spessore: 2 });
  }
  prims.push(scritta(s.x0 + (s.colonne * s.lw) / 2, 24, '', { chiave: 'mat.pr.numeri', corpo: 12 }));
  prims.push(scritta(s.fx + s.lw / 2, 24, '', { chiave: 'mat.pr.fortunato', corpo: 12, tinta: 'ocra' }));
  if (bigliettiSwissLotto() !== combinazioni(42, 6) * 6) throw new Error('lotto');
  prims.push(scritta(210, 262, '', { chiave: 'mat.pr.lottoConto', corpo: 13, tinta: 'rosso' }));
  registra('mat-pr-combinatoria', fig(440, 280, prims, 'mat.pr.combinatoriaDid'));
}

// ---------------------------------------------------------------------------
// 240. Prove ripetute: l'albero di due lanci di un dado
// ---------------------------------------------------------------------------

export const DUE_LANCI = { p: [1, 6] as [number, number], radice: P(30, 136), x1: 160, y1: [72, 200], x2: 300, y2: [40, 104, 168, 232], xProdotti: 340, scarto: 34, yFormula: 264 };
{
  const t = DUE_LANCI;
  const prims: Prim[] = [];
  const [a, b] = t.p;
  const pSi = frazione(a, b);
  const pNo = frazione(b - a, b);
  const etichettaRamo = (da: Punto, fino: Punto, testo: string, sopra: boolean): void => {
    const m = P((da.x + fino.x) / 2, (da.y + fino.y) / 2);
    prims.push(scritta(m.x - 10, m.y + (sopra ? -12 : 12), testo, { corpo: 11, tinta: 'viola' }));
  };
  prims.push({ t: 'cerchio', c: t.radice, r: 4, riempi: 'base' });
  t.y1.forEach((y, i) => {
    const nodo = P(t.x1, y);
    const fine = P(t.x1 - t.scarto, y);
    prims.push(ramo(t.radice, fine, 5, 0));
    etichettaRamo(t.radice, fine, i === 0 ? pSi : pNo, i === 0);
    prims.push(i === 0 ? scritta(nodo.x, nodo.y, String(b), { corpo: 13 }) : scritta(nodo.x, nodo.y, '', { chiave: 'mat.pr.non6', corpo: 12 }));
    [0, 1].forEach((j) => {
      const y2 = t.y2[2 * i + j];
      const da = P(t.x1 + t.scarto, y);
      const fino = P(t.x2 - t.scarto, y2);
      prims.push(ramo(da, fino, 0, 0));
      etichettaRamo(da, fino, j === 0 ? pSi : pNo, j === 0);
      prims.push(j === 0 ? scritta(t.x2, y2, String(b), { corpo: 13 }) : scritta(t.x2, y2, '', { chiave: 'mat.pr.non6', corpo: 12 }));
      const num = (i === 0 ? a : b - a) * (j === 0 ? a : b - a);
      const conSei = i === 0 || j === 0;
      prims.push(scritta(t.xProdotti, y2, `${num}/${b * b}`, { corpo: 12, tinta: conSei ? 'rosso' : 'grigio', ancora: 'inizio' }));
    });
  });
  prims.push(scritta(t.x1, 14, '', { chiave: 'mat.pr.lancio1', corpo: 11, tinta: 'grigio' }));
  prims.push(scritta(t.x2, 14, '', { chiave: 'mat.pr.lancio2', corpo: 11, tinta: 'grigio' }));
  const nessuno = (b - a) * (b - a);
  prims.push(scritta(200, t.yFormula, `1 − ${nessuno}/${b * b} = ${b * b - nessuno}/${b * b}`, { corpo: 13, tinta: 'rosso' }));
  registra('mat-pr-albero', fig(400, 278, prims, 'mat.pr.alberoDid'));
}

// ---------------------------------------------------------------------------
// 241. La probabilità condizionata: pioggia e ritardi in 100 giorni
// ---------------------------------------------------------------------------

// A = « piove », B = « il bus è in ritardo ».
export const RITARDI: Tabella2x2 = { aB: 18, aNonB: 12, nonAB: 14, nonANonB: 56 };
export const TABELLA = { xs: [12, 136, 226, 316, 404], ys: [20, 54, 88, 122, 156], yFormula: 184 };
{
  const t = TABELLA;
  const r = RITARDI;
  const tot = totaliTabella(r);
  const prims: Prim[] = [];
  prims.push(rett(t.xs[0], t.ys[1], t.xs[4], t.ys[2], { riempi: 'pieno' }));
  prims.push(rett(t.xs[1], t.ys[1], t.xs[2], t.ys[2], { riempi: 'pienoRosso' }));
  prims.push(griglia(t.xs, t.ys));
  const cx = (c: number): number => (t.xs[c] + t.xs[c + 1]) / 2;
  const cy = (rr: number): number => (t.ys[rr] + t.ys[rr + 1]) / 2;
  ['mat.pr.ritardo', 'mat.pr.puntuale', 'mat.pr.totale'].forEach((k, c) => prims.push(scritta(cx(c + 1), cy(0), '', { chiave: k, corpo: 12, tinta: 'grigio' })));
  ['mat.pr.piove', 'mat.pr.nonPiove', 'mat.pr.totale'].forEach((k, rr) => prims.push(scritta(cx(0), cy(rr + 1), '', { chiave: k, corpo: 12, tinta: 'grigio' })));
  const valori = [[r.aB, r.aNonB, tot.a], [r.nonAB, r.nonANonB, tot.nonA], [tot.b, tot.nonB, tot.n]];
  valori.forEach((riga, rr) => riga.forEach((v, c) => prims.push(scritta(cx(c + 1), cy(rr + 1), String(v), { corpo: 13, tinta: rr === 0 && c === 0 ? 'rosso' : 'base' }))));
  prims.push(scritta((t.xs[0] + t.xs[4]) / 2, t.yFormula, `${r.aB}/${tot.a} = ${frazione(r.aB, tot.a)}`, { corpo: 14, tinta: 'rosso' }));
  registra('mat-pr-condizionata', fig(416, 200, prims, 'mat.pr.condizionataDid'));
}

// ---------------------------------------------------------------------------
// 242. Eventi indipendenti: il quadrato delle probabilità
// ---------------------------------------------------------------------------

// A = « testa » con una moneta, B = « 6 » con un dado.
export const AREA = { x0: 80, y0: 40, lato: 240, pA: [1, 2] as [number, number], pB: [1, 6] as [number, number] };
{
  const q = AREA;
  const prims: Prim[] = [];
  const xA = q.x0 + (q.lato * q.pA[0]) / q.pA[1];
  const yB = q.y0 + (q.lato * q.pB[0]) / q.pB[1];
  const x1 = q.x0 + q.lato;
  const y1 = q.y0 + q.lato;
  prims.push(rett(q.x0, q.y0, xA, y1, { riempi: 'pieno' }));
  prims.push(rett(xA, q.y0, x1, yB, { riempi: 'pienoVerde' }));
  prims.push(rett(q.x0, q.y0, xA, yB, { riempi: 'pienoRosso' }));
  prims.push(rett(q.x0, q.y0, x1, y1, { bordo: 'base', spessore: 1.6 }));
  prims.push({ t: 'path', d: `M ${xA} ${q.y0} L ${xA} ${y1}`, bordo: 'blu', spessore: 1.6 });
  prims.push({ t: 'path', d: `M ${q.x0} ${yB} L ${x1} ${yB}`, bordo: 'verde', spessore: 1.6 });
  prims.push(scritta((q.x0 + xA) / 2, 26, frazione(q.pA[0], q.pA[1]), { corpo: 12, tinta: 'blu' }));
  prims.push(scritta((xA + x1) / 2, 26, frazione(q.pA[1] - q.pA[0], q.pA[1]), { corpo: 12, tinta: 'grigio' }));
  prims.push(scritta(q.x0 - 10, (q.y0 + yB) / 2, frazione(q.pB[0], q.pB[1]), { corpo: 12, tinta: 'verde', ancora: 'fine' }));
  prims.push(scritta(q.x0 - 10, (yB + y1) / 2, frazione(q.pB[1] - q.pB[0], q.pB[1]), { corpo: 12, tinta: 'grigio', ancora: 'fine' }));
  prims.push(scritta((q.x0 + xA) / 2, (q.y0 + yB) / 2, frazione(q.pA[0] * q.pB[0], q.pA[1] * q.pB[1]), { corpo: 13, tinta: 'rosso' }));
  prims.push(scritta((q.x0 + xA) / 2, (yB + y1) / 2, 'A', { corpo: 18, tinta: 'blu' }));
  prims.push(scritta((xA + x1) / 2, (q.y0 + yB) / 2, 'B', { corpo: 18, tinta: 'verde' }));
  registra('mat-pr-indipendenti', fig(340, 296, prims, 'mat.pr.indipendentiDid'));
}

// ---------------------------------------------------------------------------
// 243. Verifica: un'urna con 5 palline rosse e 3 blu, due estrazioni
// ---------------------------------------------------------------------------

export const URNA = {
  rosse: 5, blu: 3,
  palline: [P(48, 220), P(76, 220), P(104, 220), P(132, 220), P(62, 194), P(90, 194), P(118, 194), P(90, 168)],
  colori: ['rosso', 'blu', 'rosso', 'rosso', 'blu', 'rosso', 'rosso', 'blu'] as Tinta[],
  r: 12, radice: P(186, 136), x1: 250, y1: [80, 192], x2: 330, y2: [48, 112, 160, 224], xProdotti: 350,
};
{
  const u = URNA;
  const prims: Prim[] = [];
  prims.push({ t: 'path', d: 'M 30 150 L 30 220 Q 30 238 48 238 L 132 238 Q 150 238 150 220 L 150 150', bordo: 'grigio', spessore: 2.4 });
  u.palline.forEach((c, i) => prims.push({ t: 'cerchio', c, r: u.r, riempi: u.colori[i], bordo: u.colori[i] }));
  const tot = u.rosse + u.blu;
  const nomi = ['R', 'B'];
  const tinte: Tinta[] = ['rosso', 'blu'];
  const quante = [u.rosse, u.blu];
  prims.push({ t: 'cerchio', c: u.radice, r: 4, riempi: 'base' });
  const etichetta = (da: Punto, fino: Punto, testo: string, sopra: boolean): void => {
    const m = P((da.x + fino.x) / 2, (da.y + fino.y) / 2);
    prims.push(scritta(m.x - 8, m.y + (sopra ? -11 : 11), testo, { corpo: 11, tinta: 'viola' }));
  };
  [0, 1].forEach((i) => {
    const fino = P(u.x1 - 10, u.y1[i]);
    prims.push(ramo(u.radice, fino, 5, 0));
    etichetta(u.radice, fino, `${quante[i]}/${tot}`, i === 0);
    prims.push(scritta(u.x1, u.y1[i], nomi[i], { corpo: 13, tinta: tinte[i] }));
    [0, 1].forEach((j) => {
      // Senza rimettere dentro: una pallina in meno, e una in meno del colore uscito.
      const rimaste = quante[j] - (i === j ? 1 : 0);
      const y2 = u.y2[2 * i + j];
      const da = P(u.x1 + 10, u.y1[i]);
      const f2 = P(u.x2 - 10, y2);
      prims.push(ramo(da, f2, 0, 0));
      etichetta(da, f2, `${rimaste}/${tot - 1}`, j === 0);
      prims.push(scritta(u.x2, y2, nomi[j], { corpo: 13, tinta: tinte[j] }));
      prims.push(scritta(u.xProdotti, y2, `${quante[i] * rimaste}/${tot * (tot - 1)}`, { corpo: 12, ancora: 'inizio' }));
    });
  });
  registra('mat-pr-verifica', fig(400, 252, prims, 'mat.pr.verificaPrDid'));
}
