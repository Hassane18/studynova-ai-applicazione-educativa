// Le figure degli elementi: la tavola periodica completa, la casella spiegata
// e una striscia di schede per ogni famiglia, con il suo posto nella tavola.
//
// La tavola completa sta in DUE disegni, come nei libri: sopra i sette periodi,
// sotto le due righe dei lantanidi e degli attinidi con la legenda. Non è una
// scelta di gusto: ogni disegno finisce anche dentro un PDF e deve restare
// sotto i 12 000 caratteri, e 118 simboli in un disegno solo li superano.
//
// Tutto viene da elementi.ts: il posto di una casella si calcola dal numero
// atomico, il colore dalla categoria, il nome e la massa dal dizionario. Un
// disegno non può quindi mettere il ferro nel gruppo sbagliato o dargli la
// massa del cobalto: dovrebbe sbagliare i dati, e i dati hanno i loro test.
//
// Il punto di una scritta è il suo centro (vedi CLAUDE.md): le scritte stanno
// al centro delle caselle e delle righe, non sulla linea di base.
import { registra, type Figura, type Prim, type Punto, type Tinta } from './figure';
import {
  ASPETTO_CATEGORIA,
  CATEGORIE,
  ELEMENTI,
  chiaveCategoria,
  chiaveMassa,
  chiaveNome,
  elemento,
  posizione,
  type Categoria,
} from './elementi';

const P = (x: number, y: number): Punto => ({ x, y });
// Le coordinate con un decimale: il disegno per la carta le scrive così come
// sono, e 31.499999999999996 peserebbe il triplo di 31.5.
const d1 = (v: number): number => Math.round(v * 10) / 10;

function fig(w: number, h: number, prims: Prim[], didascaliaChiave?: string): Figura {
  return { w, h, prims, didascaliaChiave };
}

// Tanti quadrati in UN tracciato: le caselle dello stesso colore diventano un
// elemento SVG solo, invece di uno per casella.
function quadrati(angoli: Punto[], lato: number, riempi: Tinta | undefined, bordo: Tinta = 'tenue', spessore = 0.7): Prim {
  const d = angoli.map(({ x, y }) => `M${d1(x)} ${d1(y)}H${d1(x + lato)}V${d1(y + lato)}H${d1(x)}Z`).join('');
  return { t: 'path', d, riempi, bordo, spessore };
}

// ---------------------------------------------------------------------------
// 1. La tavola: i sette periodi
// ---------------------------------------------------------------------------

// La griglia della tavola grande: caselle di 26 che si toccano, come in una
// tavola stampata, tutto a numeri interi. Il disegno deve stare sotto i 12 000
// caratteri con 88 simboli dentro, e due accorgimenti lo permettono:
// - i colori sono rettangoli che coprono le caselle vicine della stessa
//   categoria (45 rettangoli invece di 90 quadrati), e le righe delle caselle
//   sono UN tracciato solo, la griglia, con i bordi in comune disegnati una volta;
// - con il corpo 10 e il centro a mezza unità, la linea di base cade su un
//   intero (0,35 · 10 = 3,5), quindi le coordinate si scrivono corte.
export const GRIGLIA = { lato: 26, x0: 22, y0: 22 } as const;

export type Griglia = { lato: number; x0: number; y0: number };

export function angoloCasella(riga: number, colonna: number, g: Griglia = GRIGLIA): Punto {
  return P(g.x0 + (colonna - 1) * g.lato, g.y0 + (riga - 1) * g.lato);
}

// Il centro di una casella, mezza unità più su: vedi sopra.
function centro(riga: number, colonna: number, g: Griglia = GRIGLIA): Punto {
  const a = angoloCasella(riga, colonna, g);
  return P(a.x + g.lato / 2, a.y + g.lato / 2 - 0.5);
}

export type Casella = { riga: number; colonna: number; categoria: Categoria };

// I colori (un rettangolo per ogni fila di caselle vicine della stessa
// categoria) e la griglia delle righe, con i bordi in comune una volta sola.
export function blocchi(caselle: readonly Casella[], g: Griglia = GRIGLIA): Prim[] {
  const chiave = (r: number, c: number) => `${r}:${c}`;
  const dove = new Map(caselle.map((x) => [chiave(x.riga, x.colonna), x]));
  if (dove.size !== caselle.length) throw new Error('due caselle nello stesso posto');
  const righe = [...new Set(caselle.map((x) => x.riga))].sort((a, b) => a - b);
  const colonne = [...new Set(caselle.map((x) => x.colonna))].sort((a, b) => a - b);
  // I colori: per ogni riga, le file di caselle vicine con la stessa categoria.
  const tratti = new Map<Categoria, string[]>();
  for (const r of righe) {
    const qui = caselle.filter((x) => x.riga === r).sort((a, b) => a.colonna - b.colonna);
    let i = 0;
    while (i < qui.length) {
      let j = i;
      while (j + 1 < qui.length && qui[j + 1].colonna === qui[j].colonna + 1 && qui[j + 1].categoria === qui[i].categoria) j++;
      const a = angoloCasella(r, qui[i].colonna, g);
      const b = angoloCasella(r + 1, qui[j].colonna + 1, g);
      const d = `M${a.x} ${a.y}H${b.x}V${b.y}H${a.x}Z`;
      const l = tratti.get(qui[i].categoria);
      if (l) l.push(d);
      else tratti.set(qui[i].categoria, [d]);
      i = j + 1;
    }
  }
  const out: Prim[] = CATEGORIE.filter((c) => tratti.has(c)).map((c) => ({ t: 'path' as const, d: (tratti.get(c) ?? []).join(''), riempi: ASPETTO_CATEGORIA[c].riempi }));
  // La griglia: un bordo orizzontale esiste dove c'è una casella sopra o sotto,
  // uno verticale dove ce n'è una a sinistra o a destra. I pezzi vicini si
  // uniscono in un segmento solo.
  const pezzi: string[] = [];
  const unisci = (presenti: number[], disegna: (da: number, a: number) => string) => {
    let i = 0;
    while (i < presenti.length) {
      let j = i;
      while (j + 1 < presenti.length && presenti[j + 1] === presenti[j] + 1) j++;
      pezzi.push(disegna(presenti[i], presenti[j]));
      i = j + 1;
    }
  };
  for (let r = righe[0]; r <= righe[righe.length - 1] + 1; r++) {
    const presenti = colonne.filter((c) => dove.has(chiave(r - 1, c)) || dove.has(chiave(r, c)));
    unisci(presenti, (da, a) => {
      const p = angoloCasella(r, da, g);
      return `M${p.x} ${p.y}H${angoloCasella(r, a + 1, g).x}`;
    });
  }
  for (let c = colonne[0]; c <= colonne[colonne.length - 1] + 1; c++) {
    const presenti = righe.filter((r) => dove.has(chiave(r, c - 1)) || dove.has(chiave(r, c)));
    unisci(presenti, (da, a) => {
      const p = angoloCasella(da, c, g);
      return `M${p.x} ${p.y}V${angoloCasella(a + 1, c, g).y}`;
    });
  }
  out.push({ t: 'path', d: pezzi.join(''), bordo: 'tenue', spessore: 0.7 });
  return out;
}

// La prima riga occupata da ogni gruppo: lì sopra va il suo numero.
export function primaRigaDelGruppo(gruppo: number): number {
  if (gruppo === 1 || gruppo === 18) return 1;
  if (gruppo === 2 || gruppo >= 13) return 2;
  return 4;
}

// I due rimandi alle righe in basso, nel gruppo 3 dei periodi 6 e 7.
export const RIMANDI = [
  { riga: 6, colonna: 3, categoria: 'lantanide', testo: '57–71' },
  { riga: 7, colonna: 3, categoria: 'attinide', testo: '89–103' },
] as const;

{
  const caselle: Casella[] = [];
  const scritte: Prim[] = [];
  for (const e of ELEMENTI) {
    const pos = posizione(e.z);
    if (pos.riga > 7) continue;
    caselle.push({ riga: pos.riga, colonna: pos.colonna, categoria: e.categoria });
    scritte.push({ t: 'testo', p: centro(pos.riga, pos.colonna), testo: e.simbolo, corpo: 10, tinta: ASPETTO_CATEGORIA[e.categoria].testo, ancora: 'mezzo' });
  }
  for (const r of RIMANDI) {
    caselle.push({ riga: r.riga, colonna: r.colonna, categoria: r.categoria });
    const c = centro(r.riga, r.colonna);
    scritte.push({ t: 'testo', p: P(c.x, c.y + 0.5), testo: r.testo, corpo: 6, tinta: ASPETTO_CATEGORIA[r.categoria].testo, ancora: 'mezzo' });
  }
  // I numeri dei gruppi in blu e quelli dei periodi in verde, come nella
  // figura chi-tavola; le due parole stanno nel vuoto sopra i metalli di
  // transizione, dove nessuna casella le copre.
  for (let gr = 1; gr <= 18; gr++) {
    const a = angoloCasella(primaRigaDelGruppo(gr), gr);
    scritte.push({ t: 'testo', p: P(a.x + GRIGLIA.lato / 2, a.y - 7), testo: String(gr), corpo: 8, tinta: 'blu', ancora: 'mezzo' });
  }
  for (let p = 1; p <= 7; p++) {
    const a = angoloCasella(p, 1);
    scritte.push({ t: 'testo', p: P(a.x - 6, a.y + GRIGLIA.lato / 2 - 0.5), testo: String(p), corpo: 10, tinta: 'verde', ancora: 'fine' });
  }
  scritte.push({ t: 'testo', p: P(204, 44), testo: '', chiave: 'chi.gruppi', corpo: 10, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  scritte.push({ t: 'testo', p: P(204, 62), testo: '', chiave: 'chi.periodi', corpo: 10, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  registra('chi-el-tavola', fig(500, 210, [...blocchi(caselle), ...scritte], 'chi.el.tavolaDid'));
}

// ---------------------------------------------------------------------------
// 2. Le due righe in basso e la legenda dei colori
// ---------------------------------------------------------------------------

{
  const g: Griglia = { lato: GRIGLIA.lato, x0: GRIGLIA.x0, y0: 10 - 7 * GRIGLIA.lato };
  const caselle: Casella[] = [];
  const scritte: Prim[] = [];
  for (const e of ELEMENTI) {
    const pos = posizione(e.z);
    if (pos.riga <= 7) continue;
    caselle.push({ riga: pos.riga, colonna: pos.colonna, categoria: e.categoria });
    scritte.push({ t: 'testo', p: centro(pos.riga, pos.colonna, g), testo: e.simbolo, corpo: 10, peso: 'forte', tinta: ASPETTO_CATEGORIA[e.categoria].testo, ancora: 'mezzo' });
  }
  // Il nome di ogni riga, a sinistra, allineato a destra contro la prima casella.
  for (const [riga, categoria] of [[8, 'lantanide'], [9, 'attinide']] as const) {
    const c = centro(riga, 3, g);
    scritte.push({ t: 'testo', p: P(c.x - g.lato / 2 - 6, c.y), testo: '', chiave: chiaveCategoria(categoria), corpo: 8.5, tinta: 'tenue', ancora: 'fine' });
  }
  // La legenda: due colonne di cinque categorie.
  const legenda: Prim[] = [];
  CATEGORIE.forEach((c, i) => {
    const x = i < 5 ? 22 : 262;
    const y = 80 + (i % 5) * 17;
    legenda.push({ t: 'poly', punti: [P(x, y), P(x + 12, y), P(x + 12, y + 12), P(x, y + 12)], riempi: ASPETTO_CATEGORIA[c].riempi, bordo: 'tenue', spessore: 0.8, chiusa: true });
    legenda.push({ t: 'testo', p: P(x + 18, y + 6), testo: '', chiave: chiaveCategoria(c), corpo: 9.5, ancora: 'inizio' });
  });
  registra('chi-el-tavola-f', fig(500, 172, [...blocchi(caselle, g), ...scritte, ...legenda], 'chi.el.tavolaFDid'));
}

// ---------------------------------------------------------------------------
// 3. Che cosa dice una casella completa
// ---------------------------------------------------------------------------

// Una scheda: numero atomico in alto a sinistra, simbolo grande, nome e massa
// sotto. I corpi e le distanze dipendono dall'altezza, così la stessa scheda
// serve grande (la casella spiegata) e piccola (le strisce delle famiglie).
export type Scheda = { x: number; y: number; w: number; h: number };

export function scheda(z: number, s: Scheda, op: { nascosto?: boolean } = {}): Prim[] {
  const e = elemento(z);
  const aspetto = ASPETTO_CATEGORIA[e.categoria];
  const k = s.h / 76;
  const { x, y, w, h } = s;
  const out: Prim[] = [
    { t: 'poly', punti: [P(x, y), P(x + w, y), P(x + w, y + h), P(x, y + h)], riempi: aspetto.riempi, bordo: 'base', spessore: 1, chiusa: true },
    { t: 'testo', p: P(d1(x + 5 * k), d1(y + 10 * k)), testo: String(e.z), corpo: d1(9 * k), tinta: aspetto.secondo, ancora: 'inizio' },
    { t: 'testo', p: P(d1(x + w / 2), d1(y + 31 * k)), testo: op.nascosto ? '?' : e.simbolo, corpo: d1(20 * k), peso: 'forte', tinta: aspetto.testo, ancora: 'mezzo' },
  ];
  // Nell'esercizio il nome resta nascosto: direbbe la risposta.
  if (!op.nascosto) out.push({ t: 'testo', p: P(d1(x + w / 2), d1(y + 53 * k)), testo: '', chiave: chiaveNome(e.simbolo), corpo: d1(8 * k), tinta: aspetto.secondo, ancora: 'mezzo' });
  out.push({ t: 'testo', p: P(d1(x + w / 2), d1(y + 65 * k)), testo: '', chiave: chiaveMassa(e.simbolo), corpo: d1(8 * k), tinta: aspetto.secondo, ancora: 'mezzo' });
  return out;
}

{
  const prims: Prim[] = [...scheda(26, { x: 24, y: 18, w: 116, h: 132 })];
  // Le quattro frecce: da ogni parola alla cosa che nomina.
  const voci: [number, number, string, Tinta][] = [
    [35.4, 66, 'chi.numeroAtomico', 'rosso'],
    [72, 128, 'chi.simbolo', 'blu'],
    [110.1, 124, 'chi.nome', 'verde'],
    [130.9, 124, 'chi.el.massaAtomica', 'viola'],
  ];
  for (const [y, punta, chiave, tinta] of voci) {
    prims.push({ t: 'freccia', da: P(190, y), a: P(punta, y), tinta, spessore: 1.3 });
    prims.push({ t: 'testo', p: P(196, y), testo: '', chiave, corpo: 11, peso: 'forte', tinta, ancora: 'inizio' });
  }
  // Un elemento radioattivo: la massa fra parentesi quadre.
  prims.push(...scheda(84, { x: 24, y: 166, w: 62, h: 76 }));
  prims.push({ t: 'freccia', da: P(110, 231), a: P(74, 231), tinta: 'arancio', spessore: 1.3 });
  prims.push({ t: 'testo', p: P(116, 215), testo: '', chiave: 'chi.el.parentesiA', corpo: 9.5, tinta: 'arancio', ancora: 'inizio' });
  prims.push({ t: 'testo', p: P(116, 231), testo: '', chiave: 'chi.el.parentesiB', corpo: 9.5, tinta: 'arancio', ancora: 'inizio' });
  registra('chi-el-casella', fig(420, 254, prims, 'chi.el.casellaDid'));
}

// ---------------------------------------------------------------------------
// 4. Le famiglie: le schede e il loro posto nella tavola
// ---------------------------------------------------------------------------

// Una tavola in miniatura: le caselle di una famiglia piene di blu, tutte le
// altre neutre. Il blu è uguale per tutte, anche se la famiglia mescola più
// categorie (l'idrogeno con gli alcalini): qui conta DOVE stanno, e un colore
// chiaro su caselle così piccole non si vedeva. A numeri interi: sono 120
// quadratini e devono pesare poco.
export function mappa(x0: number, y0: number, evidenziati: readonly number[], lato = 6, passo = 7): Prim[] {
  const scelti = new Set(evidenziati);
  const neutre: Punto[] = [];
  const blu: Punto[] = [];
  const angolo = (riga: number, colonna: number) => P(x0 + (colonna - 1) * passo, y0 + (riga - 1) * passo + (riga > 7 ? Math.round(passo / 2) : 0));
  for (const e of ELEMENTI) {
    const pos = posizione(e.z);
    const a = angolo(pos.riga, pos.colonna);
    if (scelti.has(e.z)) blu.push(a);
    else neutre.push(a);
  }
  neutre.push(angolo(6, 3), angolo(7, 3));
  return [quadrati(neutre, lato, 'sfondo', 'tenue', 0.5), quadrati(blu, lato, 'blu', 'blu', 0.6)];
}

export const SCHEDA = { w: 62, h: 76, gap: 5, margine: 12 } as const;

// Le famiglie delle lezioni, nell'ordine in cui le schede compaiono.
const daA = (da: number, a: number): number[] => Array.from({ length: a - da + 1 }, (_, i) => da + i);
export const FAMIGLIE: Readonly<Record<string, { zs: readonly number[]; perRiga: number; did: string }>> = {
  'chi-el-alcalini': { zs: [1, 3, 11, 19, 37, 55, 87], perRiga: 4, did: 'chi.el.alcaliniDid' },
  'chi-el-alcalino-terrosi': { zs: [4, 12, 20, 38, 56, 88], perRiga: 3, did: 'chi.el.alcalinoTerrosiDid' },
  'chi-el-transizione-4': { zs: daA(21, 30), perRiga: 5, did: 'chi.el.transizione4Did' },
  'chi-el-transizione-5': { zs: daA(39, 48), perRiga: 5, did: 'chi.el.transizione5Did' },
  'chi-el-transizione-6': { zs: daA(72, 80), perRiga: 5, did: 'chi.el.transizione6Did' },
  'chi-el-superpesanti': { zs: daA(104, 112), perRiga: 5, did: 'chi.el.superpesantiDid' },
  'chi-el-lantanidi': { zs: daA(57, 71), perRiga: 5, did: 'chi.el.lantanidiDid' },
  'chi-el-attinidi': { zs: daA(89, 103), perRiga: 5, did: 'chi.el.attinidiDid' },
  'chi-el-gruppo-boro': { zs: [5, 13, 31, 49, 81, 113], perRiga: 3, did: 'chi.el.gruppoBoroDid' },
  'chi-el-gruppo-carbonio': { zs: [6, 14, 32, 50, 82, 114], perRiga: 3, did: 'chi.el.gruppoCarbonioDid' },
  'chi-el-gruppo-azoto': { zs: [7, 15, 33, 51, 83, 115], perRiga: 3, did: 'chi.el.gruppoAzotoDid' },
  'chi-el-gruppo-ossigeno': { zs: [8, 16, 34, 52, 84, 116], perRiga: 3, did: 'chi.el.gruppoOssigenoDid' },
  'chi-el-alogeni': { zs: [9, 17, 35, 53, 85, 117], perRiga: 3, did: 'chi.el.alogeniDid' },
  'chi-el-gas-nobili': { zs: [2, 10, 18, 36, 54, 86, 118], perRiga: 4, did: 'chi.el.gasNobiliDid' },
};

// La striscia di una famiglia: le schede a righe di « perRiga », e a destra la
// tavola in miniatura. Con « nascosto » una scheda mostra « ? » al posto del
// simbolo e niente nome: è la figura dell'esercizio.
export function striscia(zs: readonly number[], perRiga: number, nascosto?: number): { prims: Prim[]; w: number; h: number } {
  const { w, h, gap, margine } = SCHEDA;
  const prims: Prim[] = [];
  zs.forEach((z, i) => {
    const x = margine + (i % perRiga) * (w + gap);
    const y = margine + Math.floor(i / perRiga) * (h + gap);
    prims.push(...scheda(z, { x, y, w, h }, { nascosto: z === nascosto }));
  });
  const righe = Math.ceil(zs.length / perRiga);
  const xMappa = margine + perRiga * (w + gap) - gap + 20;
  prims.push(...mappa(xMappa, margine, zs));
  const larghezza = xMappa + 18 * 7 - 1 + margine;
  const altezza = Math.max(margine + righe * (h + gap) - gap, margine + 9 * 7 + 3) + margine;
  return { prims, w: larghezza, h: altezza };
}

for (const [nome, f] of Object.entries(FAMIGLIE)) {
  const s = striscia(f.zs, f.perRiga);
  registra(nome, fig(s.w, s.h, s.prims, f.did));
}

// ---------------------------------------------------------------------------
// 5. Le figure degli esercizi
// ---------------------------------------------------------------------------

// In ogni famiglia una scheda senza simbolo: « quale elemento manca? ».
// La scelta è fissa e scritta qui, perché la risposta sta nel database.
export const NASCOSTI: Readonly<Record<string, number>> = {
  'chi-el-alcalini': 19,
  'chi-el-alcalino-terrosi': 20,
  'chi-el-transizione-4': 26,
  'chi-el-transizione-5': 47,
  'chi-el-transizione-6': 79,
  'chi-el-superpesanti': 104,
  'chi-el-lantanidi': 60,
  'chi-el-attinidi': 92,
  'chi-el-gruppo-boro': 13,
  'chi-el-gruppo-carbonio': 14,
  'chi-el-gruppo-azoto': 15,
  'chi-el-gruppo-ossigeno': 16,
  'chi-el-alogeni': 17,
  'chi-el-gas-nobili': 10,
};

for (const [nome, z] of Object.entries(NASCOSTI)) {
  const f = FAMIGLIE[nome];
  const s = striscia(f.zs, f.perRiga, z);
  registra(`es-${nome}`, fig(s.w, s.h, s.prims));
}

// « Dove sta? »: la tavola senza simboli, con una casella rossa da riconoscere
// dal suo gruppo e dal suo periodo, che sono scritti ai bordi.
export const DOVE: readonly string[] = ['Ca', 'Fe', 'Cl', 'Ne', 'Au'];

for (const simbolo of DOVE) {
  const e = elemento(simbolo);
  // Caselle di 15 che si toccano, come nella tavola grande.
  const g: Griglia = { lato: 15, x0: 30, y0: 26 };
  const caselle: Casella[] = [];
  let rosso: Punto | undefined;
  for (const x of ELEMENTI) {
    const pos = posizione(x.z);
    if (pos.riga > 7) continue;
    if (x.z === e.z) rosso = angoloCasella(pos.riga, pos.colonna, g);
    caselle.push({ riga: pos.riga, colonna: pos.colonna, categoria: 'altroMetallo' });
  }
  for (const r of RIMANDI) caselle.push({ riga: r.riga, colonna: r.colonna, categoria: 'altroMetallo' });
  const prims: Prim[] = blocchi(caselle, g);
  if (rosso) prims.push(quadrati([rosso], g.lato, 'rosso', 'base', 1));
  for (let n = 1; n <= 18; n++) {
    const a = angoloCasella(primaRigaDelGruppo(n), n, g);
    prims.push({ t: 'testo', p: P(d1(a.x + g.lato / 2), d1(a.y - 6)), testo: String(n), corpo: 7, tinta: 'blu', ancora: 'mezzo' });
  }
  for (let p = 1; p <= 7; p++) {
    const a = angoloCasella(p, 1, g);
    prims.push({ t: 'testo', p: P(d1(a.x - 6), d1(a.y + g.lato / 2)), testo: String(p), corpo: 8, tinta: 'verde', ancora: 'fine' });
  }
  prims.push({ t: 'testo', p: P(135, 38), testo: '', chiave: 'chi.gruppi', corpo: 9, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  prims.push({ t: 'testo', p: P(135, 52), testo: '', chiave: 'chi.periodi', corpo: 9, peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  registra(`es-chi-el-dove-${simbolo}`, fig(318, 138, prims));
}
