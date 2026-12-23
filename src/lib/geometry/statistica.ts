// Gli attrezzi di « Statistica e probabilità ».
//
// Come negli altri capitoli si parla in dati, non in pixel. `istogramma`
// riceve classi e frequenze e calcola da sé l'altezza delle colonne; `torta`
// riceve le parti e calcola gli angoli; `grigliaDadi` colora le 36 caselle
// con una regola, non a mano; `colonneMedia` livella le colonne sulla media
// che calcola lei. Se i dati non hanno senso (classi che non si toccano, una
// torta che non fa l'intero, una probabilità fuori da 0 e 1), l'attrezzo si
// rifiuta di disegnare: meglio un errore subito che un grafico sbagliato.
//
// Il punto di una scritta è il suo CENTRO: Figura.tsx mette la linea di base
// 0,35 · corpo più in basso. Le scritte dentro un riquadro vanno quindi al
// centro del riquadro, non sul suo bordo di sotto.
import type { Prim, Punto, Tinta } from './figure';
import { mcd, numero } from './numeri';

const P = (x: number, y: number): Punto => ({ x, y });
const arrotonda = (v: number): number => Math.round(v * 100) / 100;

// ---------------------------------------------------------------------------
// I conti
// ---------------------------------------------------------------------------

export function somma(valori: number[]): number {
  return valori.reduce((s, v) => s + v, 0);
}

export function media(valori: number[]): number {
  if (!valori.length) throw new Error('la media di nessun valore non esiste');
  return somma(valori) / valori.length;
}

// La mediana si cerca nella lista ORDINATA: saltare l'ordinamento è
// l'errore più comune, e qui non si può fare.
export function mediana(valori: number[]): number {
  if (!valori.length) throw new Error('la mediana di nessun valore non esiste');
  const o = [...valori].sort((a, b) => a - b);
  const m = Math.floor(o.length / 2);
  return o.length % 2 === 1 ? o[m] : (o[m - 1] + o[m]) / 2;
}

// La moda: il valore (o i valori) che compare più volte. Se ogni valore
// compare una volta sola, la moda non c'è.
export function moda(valori: number[]): number[] {
  if (!valori.length) throw new Error('la moda di nessun valore non esiste');
  const conta = new Map<number, number>();
  for (const v of valori) conta.set(v, (conta.get(v) ?? 0) + 1);
  const massimo = Math.max(...conta.values());
  if (massimo === 1 && conta.size > 1) return [];
  return [...conta.entries()].filter(([, n]) => n === massimo).map(([v]) => v).sort((a, b) => a - b);
}

// Valore per peso, si somma tutto, si divide per la somma dei PESI, non per
// quanti valori ci sono.
export function mediaPesata(valori: number[], pesi: number[]): number {
  if (!valori.length || valori.length !== pesi.length) throw new Error('ogni valore vuole il suo peso');
  if (pesi.some((p) => p < 0)) throw new Error('un peso non può essere negativo');
  const totale = somma(pesi);
  if (totale <= 0) throw new Error('la somma dei pesi deve essere positiva');
  return somma(valori.map((v, i) => v * pesi[i])) / totale;
}

// Il valore più grande meno il più piccolo.
export function campoVariazione(valori: number[]): number {
  if (!valori.length) throw new Error('il campo di variazione di nessun valore non esiste');
  return Math.max(...valori) - Math.min(...valori);
}

// Le frequenze relative: ognuna divisa per il totale. Le frequenze assolute
// sono conteggi: interi, non negativi, e non tutti zero.
export function frequenzeRelative(assolute: number[]): number[] {
  if (!assolute.length || assolute.some((f) => f < 0 || !Number.isInteger(f))) {
    throw new Error('le frequenze assolute sono conteggi: interi e non negativi');
  }
  const totale = somma(assolute);
  if (totale === 0) throw new Error('senza dati non ci sono frequenze');
  return assolute.map((f) => f / totale);
}

// Una frazione ridotta ai minimi termini, scritta come a scuola: « 2/5 ».
export function frazione(n: number, d: number): string {
  if (!Number.isInteger(n) || !Number.isInteger(d) || d <= 0) {
    throw new Error('una frazione vuole due interi e un denominatore positivo');
  }
  const m = mcd(n, d) || 1;
  const a = n / m;
  const b = d / m;
  return b === 1 ? numero(a, 0) : `${numero(a, 0)}/${b}`;
}

// La probabilità di un evento: casi favorevoli su casi possibili. Fuori da
// 0 e 1 non esiste.
export function probabilita(favorevoli: number, possibili: number): number {
  if (!Number.isInteger(favorevoli) || !Number.isInteger(possibili) || possibili <= 0 || favorevoli < 0 || favorevoli > possibili) {
    throw new Error('i casi favorevoli stanno fra zero e i casi possibili');
  }
  return favorevoli / possibili;
}

// Una scala lineare: dal valore al punto del disegno.
export function scala(v0: number, v1: number, p0: number, p1: number): (v: number) => number {
  if (v1 === v0) throw new Error('una scala vuole due valori diversi');
  return (v: number) => p0 + ((v - v0) / (v1 - v0)) * (p1 - p0);
}

// Le coppie di due dadi che rispettano una regola, contate una per una.
export function contaCoppie(regola: (a: number, b: number) => boolean): number {
  let n = 0;
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (regola(a, b)) n++;
  return n;
}

// ---------------------------------------------------------------------------
// Le scritte « parola = valore »
// ---------------------------------------------------------------------------

// La parola cambia lunghezza con la lingua (« media », « Mittelwert »), il
// valore no. Si scrivono come due scritte che si toccano in x: la parola
// finisce lì, il valore comincia lì. Così « media = 5,8 » resta attaccato in
// tutte e quattro le lingue senza calcolare quanto è lunga la parola.
export function parolaValore(x: number, y: number, chiave: string, valore: string, op: { tinta?: Tinta; corpo?: number } = {}): Prim[] {
  const corpo = op.corpo ?? 12;
  return [
    { t: 'testo', p: P(x - 2, y), chiave, testo: '', corpo, peso: 'forte', tinta: op.tinta, ancora: 'fine' },
    { t: 'testo', p: P(x + 2, y), testo: `= ${valore}`, corpo, peso: 'forte', tinta: op.tinta, ancora: 'inizio' },
  ];
}

// ---------------------------------------------------------------------------
// Gli assi
// ---------------------------------------------------------------------------

// L'asse verticale di un grafico, da « da » ad « a » con una tacca ogni
// « passo ». La griglia, tratteggiata e chiara perché sta dietro, arriva
// fino a « xFine ». Va disegnato PRIMA delle colonne, che la coprono.
export function asseVerticale(
  x: number, yBasso: number, yAlto: number, da: number, a: number, passo: number,
  op: { xFine?: number; corpo?: number; etichette?: boolean; decimali?: number } = {},
): Prim[] {
  if (a <= da || passo <= 0) throw new Error('un asse va dal basso verso l alto, con un passo positivo');
  const n = Math.round((a - da) / passo);
  if (Math.abs(n * passo - (a - da)) > 1e-9) throw new Error('il passo deve stare un numero intero di volte nell asse');
  const Y = scala(da, a, yBasso, yAlto);
  const out: Prim[] = [];
  for (let i = 0; i <= n; i++) {
    const v = da + i * passo;
    const y = arrotonda(Y(v));
    if (op.xFine !== undefined && i > 0) {
      out.push({ t: 'linea', da: P(x, y), a: P(op.xFine, y), tinta: 'tenue', spessore: 0.6, tratteggio: true });
    }
    out.push({ t: 'linea', da: P(x - 4, y), a: P(x, y), tinta: 'base', spessore: 1.2 });
    if (op.etichette !== false) {
      out.push({ t: 'testo', p: P(x - 7, y), testo: numero(v, op.decimali ?? 2), corpo: op.corpo ?? 10, tinta: 'tenue', ancora: 'fine' });
    }
  }
  out.push({ t: 'linea', da: P(x, yBasso), a: P(x, arrotonda(yAlto - 8)), tinta: 'base', spessore: 1.6 });
  return out;
}

// ---------------------------------------------------------------------------
// L'istogramma e il grafico a barre
// ---------------------------------------------------------------------------

export type Classe = [number, number];

// L'istogramma: le colonne sono ATTACCATE, perché le classi sono continue:
// dove finisce una comincia la successiva. Se due classi non si toccano, o
// si sovrappongono, non è un istogramma e l'attrezzo si rifiuta.
export function istogramma(
  x0: number, yBasso: number, larghezza: number, altezza: number,
  classi: Classe[], frequenze: number[],
  op: { cima?: number; passo?: number; evidenzia?: number } = {},
): Prim[] {
  if (!classi.length || classi.length !== frequenze.length) throw new Error('ogni classe vuole la sua frequenza');
  classi.forEach(([a, b], i) => {
    if (!(b > a)) throw new Error(`la classe ${a}–${b} è vuota o rovesciata`);
    if (i > 0 && classi[i - 1][1] !== a) {
      throw new Error(`le classi ${classi[i - 1][0]}–${classi[i - 1][1]} e ${a}–${b} non si toccano: non è un istogramma`);
    }
  });
  if (frequenze.some((f) => f < 0)) throw new Error('una frequenza non può essere negativa');
  const cima = op.cima ?? Math.max(...frequenze);
  if (Math.max(...frequenze) > cima) throw new Error('una colonna esce dal grafico');
  const X = scala(classi[0][0], classi[classi.length - 1][1], x0, x0 + larghezza);
  const Y = scala(0, cima, yBasso, yBasso - altezza);
  const out: Prim[] = [...asseVerticale(x0, yBasso, yBasso - altezza, 0, cima, op.passo ?? 1, { xFine: x0 + larghezza })];
  classi.forEach(([a, b], i) => {
    const f = frequenze[i];
    const su = i === op.evidenzia;
    const xa = arrotonda(X(a));
    const xb = arrotonda(X(b));
    const yf = arrotonda(Y(f));
    if (f > 0) {
      out.push({
        t: 'poly', punti: [P(xa, yBasso), P(xb, yBasso), P(xb, yf), P(xa, yf)],
        riempi: su ? 'pienoVerde' : 'pieno', bordo: su ? 'verde' : 'blu', spessore: 1.6, chiusa: true,
      });
    }
    out.push({ t: 'testo', p: P(arrotonda((xa + xb) / 2), yf - 10), testo: numero(f), corpo: 12, peso: 'forte', tinta: su ? 'verde' : 'blu', ancora: 'mezzo' });
  });
  out.push({ t: 'linea', da: P(x0, yBasso), a: P(x0 + larghezza + 10, yBasso), tinta: 'base', spessore: 1.6 });
  // Sotto l'asse si scrivono i CONFINI delle classi, dove una finisce e
  // l'altra comincia.
  const confini = [classi[0][0], ...classi.map((c) => c[1])];
  for (const v of confini) {
    const x = arrotonda(X(v));
    out.push({ t: 'linea', da: P(x, yBasso), a: P(x, yBasso + 4), tinta: 'base', spessore: 1.2 });
    out.push({ t: 'testo', p: P(x, yBasso + 14), testo: numero(v), corpo: 10, tinta: 'tenue', ancora: 'mezzo' });
  }
  return out;
}

export type Voce = { valore: number; testo?: string; chiave?: string; riempi?: Tinta; bordo?: Tinta };

// Il grafico a barre: le barre sono SEPARATE, perché le categorie lo sono.
// « base » è il valore da cui parte l'asse, di solito 0. Un asse che parte
// più in alto ingrandisce le differenze: è proprio il trucco che la lezione
// insegna a riconoscere, e qui lo si può disegnare apposta.
export function barre(
  x0: number, yBasso: number, larghezza: number, altezza: number, voci: Voce[],
  op: { cima: number; passo: number; base?: number; vuoto?: number; valori?: boolean; corpo?: number; etichetteAsse?: boolean },
): Prim[] {
  const base = op.base ?? 0;
  if (!voci.length) throw new Error('un grafico a barre vuole almeno una barra');
  if (voci.some((v) => v.valore < base || v.valore > op.cima)) throw new Error('una barra esce dall asse');
  const Y = scala(base, op.cima, yBasso, yBasso - altezza);
  const posto = larghezza / voci.length;
  const vuoto = op.vuoto ?? 0.4;
  if (vuoto <= 0) throw new Error('in un grafico a barre le barre stanno separate');
  const w = posto * (1 - vuoto);
  const out: Prim[] = [...asseVerticale(x0, yBasso, yBasso - altezza, base, op.cima, op.passo, { xFine: x0 + larghezza, corpo: op.corpo, etichette: op.etichetteAsse })];
  voci.forEach((v, i) => {
    const xa = arrotonda(x0 + posto * i + (posto - w) / 2);
    const xb = arrotonda(xa + w);
    const y = arrotonda(Y(v.valore));
    if (v.valore > base) {
      out.push({ t: 'poly', punti: [P(xa, yBasso), P(xb, yBasso), P(xb, y), P(xa, y)], riempi: v.riempi ?? 'pieno', bordo: v.bordo ?? 'blu', spessore: 1.6, chiusa: true });
    }
    if (op.valori) {
      out.push({ t: 'testo', p: P(arrotonda((xa + xb) / 2), y - 9), testo: numero(v.valore), corpo: op.corpo ?? 11, peso: 'forte', tinta: v.bordo ?? 'blu', ancora: 'mezzo' });
    }
    if (v.testo || v.chiave) {
      out.push({ t: 'testo', p: P(arrotonda((xa + xb) / 2), yBasso + 13), testo: v.testo ?? '', chiave: v.chiave, corpo: op.corpo ?? 10, tinta: v.bordo ?? 'base', ancora: 'mezzo' });
    }
  });
  out.push({ t: 'linea', da: P(x0, yBasso), a: P(x0 + larghezza + 6, yBasso), tinta: 'base', spessore: 1.6 });
  return out;
}

// Le barre orizzontali in percento: la scala sotto va da 0 a 100.
export function barrePercento(
  x0: number, y0: number, larghezza: number,
  voci: { percento: number; chiave?: string; testo?: string; riempi?: Tinta; bordo?: Tinta }[],
  op: { alto?: number; distanza?: number } = {},
): Prim[] {
  if (!voci.length || voci.some((v) => v.percento < 0 || v.percento > 100)) throw new Error('una percentuale sta fra 0 e 100');
  const alto = op.alto ?? 22;
  const distanza = op.distanza ?? 12;
  const X = scala(0, 100, x0, x0 + larghezza);
  const out: Prim[] = [];
  const yScala = y0 + voci.length * (alto + distanza);
  // La griglia ogni 10, dietro le barre.
  for (let p = 10; p <= 100; p += 10) {
    out.push({ t: 'linea', da: P(arrotonda(X(p)), y0 - 6), a: P(arrotonda(X(p)), yScala), tinta: 'tenue', spessore: 0.6, tratteggio: true });
  }
  voci.forEach((v, i) => {
    const y = y0 + i * (alto + distanza);
    const xb = arrotonda(X(v.percento));
    out.push({ t: 'poly', punti: [P(x0, y), P(xb, y), P(xb, y + alto), P(x0, y + alto)], riempi: v.riempi ?? 'pieno', bordo: v.bordo ?? 'blu', spessore: 1.6, chiusa: true });
    out.push({ t: 'testo', p: P(x0 - 8, y + alto / 2), testo: v.testo ?? '', chiave: v.chiave, corpo: 11, peso: 'forte', tinta: v.bordo ?? 'base', ancora: 'fine' });
    out.push({ t: 'testo', p: P(xb + 6, y + alto / 2), testo: `${numero(v.percento)}%`, corpo: 12, peso: 'forte', tinta: v.bordo ?? 'blu', ancora: 'inizio' });
  });
  out.push({ t: 'linea', da: P(x0, y0 - 6), a: P(x0, yScala), tinta: 'base', spessore: 1.6 });
  out.push({ t: 'linea', da: P(x0, yScala), a: P(x0 + larghezza + 8, yScala), tinta: 'base', spessore: 1.6 });
  for (let p = 0; p <= 100; p += 10) {
    const x = arrotonda(X(p));
    out.push({ t: 'linea', da: P(x, yScala), a: P(x, yScala + (p % 20 === 0 ? 5 : 3)), tinta: 'base', spessore: 1.2 });
    if (p % 20 === 0) out.push({ t: 'testo', p: P(x, yScala + 14), testo: `${p}%`, corpo: 9, tinta: 'tenue', ancora: 'mezzo' });
  }
  return out;
}

// ---------------------------------------------------------------------------
// La torta
// ---------------------------------------------------------------------------

// Un punto sul bordo della torta. Gli angoli si contano in gradi, in senso
// orario a partire da mezzogiorno, come le lancette.
export function suTorta(cx: number, cy: number, r: number, gradi: number): Punto {
  const a = (gradi * Math.PI) / 180;
  return P(arrotonda(cx + r * Math.sin(a)), arrotonda(cy - r * Math.cos(a)));
}

// La torta: ogni fetta è proporzionale alla sua parte. Se « totale » è dato
// (100 per le percentuali), le parti devono farlo esattamente: una torta è
// un intero, e fette che non lo fanno lascerebbero un buco o sborderebbero.
// È la condizione della lezione: la torta solo per parti che sommano a 100%.
export function torta(
  cx: number, cy: number, r: number,
  parti: { valore: number; riempi: Tinta; bordo?: Tinta; testo?: string }[],
  op: { totale?: number; corpo?: number } = {},
): Prim[] {
  if (!parti.length || parti.some((p) => p.valore < 0)) throw new Error('una torta vuole parti non negative');
  const tot = somma(parti.map((p) => p.valore));
  if (tot <= 0) throw new Error('una torta vuota non si disegna');
  if (op.totale !== undefined && Math.abs(tot - op.totale) > 1e-9) {
    throw new Error(`le parti fanno ${tot}, non ${op.totale}: una torta deve fare l intero`);
  }
  const fette: Prim[] = [];
  const scritte: Prim[] = [];
  let da = 0;
  for (const p of parti) {
    const ampiezza = (360 * p.valore) / tot;
    const a = da + ampiezza;
    if (ampiezza >= 360 - 1e-9) {
      fette.push({ t: 'cerchio', c: P(cx, cy), r, riempi: p.riempi, bordo: p.bordo ?? 'base', spessore: 1.4 });
    } else if (ampiezza > 0) {
      const p0 = suTorta(cx, cy, r, da);
      const p1 = suTorta(cx, cy, r, a);
      fette.push({
        t: 'path',
        d: `M ${cx} ${cy} L ${p0.x} ${p0.y} A ${r} ${r} 0 ${ampiezza > 180 ? 1 : 0} 1 ${p1.x} ${p1.y} Z`,
        riempi: p.riempi, bordo: p.bordo ?? 'base', spessore: 1.4,
      });
    }
    // Le scritte si disegnano dopo TUTTE le fette, o la fetta seguente le
    // coprirebbe.
    if (p.testo && ampiezza > 0) {
      scritte.push({ t: 'testo', p: suTorta(cx, cy, r * 0.62, da + ampiezza / 2), testo: p.testo, corpo: op.corpo ?? 10, peso: 'forte', ancora: 'mezzo' });
    }
    da = a;
  }
  return [...fette, ...scritte];
}

// ---------------------------------------------------------------------------
// I punti sulla retta e le colonne della media
// ---------------------------------------------------------------------------

// I pallini impilati sopra la retta: uno per ogni dato, uno sopra l'altro
// quando un valore si ripete. Così la moda si vede: è la pila più alta.
export function puntiImpilati(
  X: (v: number) => number, yRetta: number, valori: number[],
  op: { raggio?: number; passo?: number; primo?: number; riempi?: Tinta; bordo?: Tinta } = {},
): Prim[] {
  const r = op.raggio ?? 6;
  const passo = op.passo ?? 2 * r + 2;
  const primo = op.primo ?? r + 4;
  const conta = new Map<number, number>();
  const out: Prim[] = [];
  for (const v of valori) {
    const k = conta.get(v) ?? 0;
    conta.set(v, k + 1);
    out.push({ t: 'cerchio', c: P(arrotonda(X(v)), arrotonda(yRetta - primo - k * passo)), r, riempi: op.riempi ?? 'blu', bordo: op.bordo ?? 'blu', spessore: 1.4 });
  }
  return out;
}

// Le colonne livellate sulla media. La parte che sporge sopra la media
// (rossa) riempie esattamente i vuoti sotto la media (tratteggiati in
// verde): è questo che vuol dire « media », pareggiare. Le colonne sono
// alte « unita » punti per ogni unità del valore.
export function colonneMedia(
  x0: number, yBasso: number, unita: number, valori: number[],
  op: { larghezza?: number; distanza?: number } = {},
): { prims: Prim[]; m: number; yMedia: number; xFine: number; centri: number[] } {
  if (valori.some((v) => v < 0)) throw new Error('una colonna non può essere negativa');
  const m = media(valori);
  const w = op.larghezza ?? 40;
  const d = op.distanza ?? 26;
  const Y = (v: number) => arrotonda(yBasso - v * unita);
  const yM = Y(m);
  const out: Prim[] = [];
  const centri: number[] = [];
  valori.forEach((v, i) => {
    const xa = x0 + i * (w + d);
    const xb = xa + w;
    centri.push(xa + w / 2);
    const fino = Math.min(v, m);
    // La colonna fino alla media, o tutta, se è più bassa della media.
    if (fino > 0) {
      out.push({ t: 'poly', punti: [P(xa, yBasso), P(xb, yBasso), P(xb, Y(fino)), P(xa, Y(fino))], riempi: 'pieno', bordo: 'blu', spessore: 1.6, chiusa: true });
    }
    if (v > m) {
      out.push({ t: 'poly', punti: [P(xa, yM), P(xb, yM), P(xb, Y(v)), P(xa, Y(v))], riempi: 'pienoRosso', bordo: 'rosso', spessore: 1.6, chiusa: true });
    }
    if (v < m) {
      out.push({ t: 'poly', punti: [P(xa, Y(v)), P(xb, Y(v)), P(xb, yM), P(xa, yM)], bordo: 'verde', spessore: 1.6, chiusa: true, tratteggio: true });
    }
    out.push({ t: 'testo', p: P(xa + w / 2, yBasso + 14), testo: numero(v), corpo: 13, peso: 'forte', ancora: 'mezzo' });
  });
  const xFine = x0 + valori.length * (w + d) - d;
  out.push({ t: 'linea', da: P(x0 - 10, yBasso), a: P(xFine + 10, yBasso), tinta: 'base', spessore: 1.6 });
  out.push({ t: 'linea', da: P(x0 - 10, yM), a: P(xFine + 10, yM), tinta: 'rosso', spessore: 1.8, tratteggio: true });
  return { prims: out, m, yMedia: yM, xFine, centri };
}

// ---------------------------------------------------------------------------
// I dadi e il sacchetto
// ---------------------------------------------------------------------------

// Le 36 coppie di due dadi in una griglia 6 × 6: la colonna è il primo dado,
// la riga il secondo. Le caselle si colorano con una regola, non a mano.
export function grigliaDadi(
  x0: number, y0: number, lato: number, regola: (a: number, b: number) => boolean,
  op: { si?: [Tinta, Tinta]; no?: [Tinta, Tinta]; numeri?: [Tinta, Tinta] } = {},
): Prim[] {
  const [riSi, boSi] = op.si ?? ['pienoVerde', 'verde'];
  const [riNo, boNo] = op.no ?? ['pieno', 'blu'];
  const [tA, tB] = op.numeri ?? ['rosso', 'blu'];
  const out: Prim[] = [];
  for (let a = 1; a <= 6; a++) {
    for (let b = 1; b <= 6; b++) {
      const x = x0 + (a - 1) * lato;
      const y = y0 + (b - 1) * lato;
      const si = regola(a, b);
      out.push({ t: 'poly', punti: [P(x, y), P(x + lato, y), P(x + lato, y + lato), P(x, y + lato)], riempi: si ? riSi : riNo, bordo: si ? boSi : boNo, spessore: 1, chiusa: true });
    }
  }
  for (let k = 1; k <= 6; k++) {
    out.push({ t: 'testo', p: P(x0 + (k - 0.5) * lato, y0 - 10), testo: String(k), corpo: 11, peso: 'forte', tinta: tA, ancora: 'mezzo' });
    out.push({ t: 'testo', p: P(x0 - 10, y0 + (k - 0.5) * lato), testo: String(k), corpo: 11, peso: 'forte', tinta: tB, ancora: 'mezzo' });
  }
  return out;
}

// Un sacchetto di biglie. Le biglie stanno a file di « perRiga », nel numero
// esatto di ogni colore: contarle nel disegno dà i casi della lezione.
export function sacchetto(
  cx: number, yAlto: number, biglie: { n: number; riempi: Tinta; bordo?: Tinta }[],
  op: { perRiga?: number; raggio?: number } = {},
): Prim[] {
  if (!biglie.length || biglie.some((b) => b.n < 0 || !Number.isInteger(b.n))) throw new Error('le biglie si contano: numeri interi');
  const tot = somma(biglie.map((b) => b.n));
  if (tot === 0) throw new Error('un sacchetto vuoto non serve');
  const per = op.perRiga ?? 5;
  const r = op.raggio ?? 8;
  const passo = 2 * r + 5;
  const righe = Math.ceil(tot / per);
  const w = per * passo + 18;
  const h = righe * passo + 22;
  const xa = arrotonda(cx - w / 2);
  const xb = arrotonda(cx + w / 2);
  const yb = yAlto + h;
  const k = 16;
  const out: Prim[] = [];
  // Il collo, la pancia e il laccio.
  out.push({ t: 'poly', punti: [P(cx - 22, yAlto), P(cx - 12, yAlto - 14), P(cx + 12, yAlto - 14), P(cx + 22, yAlto)], riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.6, chiusa: true });
  out.push({
    t: 'path',
    d: `M ${xa + k} ${yAlto} H ${xb - k} Q ${xb} ${yAlto} ${xb} ${yAlto + k} V ${yb - k} Q ${xb} ${yb} ${xb - k} ${yb} H ${xa + k} Q ${xa} ${yb} ${xa} ${yb - k} V ${yAlto + k} Q ${xa} ${yAlto} ${xa + k} ${yAlto} Z`,
    riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.8,
  });
  out.push({ t: 'linea', da: P(cx - 16, yAlto - 6), a: P(cx + 16, yAlto - 6), tinta: 'ocra', spessore: 2.4 });
  let i = 0;
  for (const b of biglie) {
    for (let j = 0; j < b.n; j++, i++) {
      const col = i % per;
      const riga = Math.floor(i / per);
      out.push({
        t: 'cerchio', c: P(arrotonda(xa + 9 + passo / 2 + col * passo), arrotonda(yAlto + 11 + passo / 2 + riga * passo)), r,
        riempi: b.riempi, bordo: b.bordo ?? 'base', spessore: 1.2,
      });
    }
  }
  return out;
}
