// Gli attrezzi per i rapporti, le percentuali e il calcolo letterale.
//
// Due idee li governano, come negli altri moduli.
// La prima: si parla in numeri, non in pixel. `barraPercentuale(200, 25)`
// taglia la barra dove cade davvero il 25 %.
// La seconda, nuova qui: gli attrezzi CONTROLLANO i dati che ricevono. Una
// tabella dichiarata direttamente proporzionale i cui rapporti non
// coincidono viene rifiutata invece che disegnata. Così una figura che
// insegna una proporzionalità falsa non è esprimibile.
import { type Prim, type Punto, type Tinta } from './figure';

const P = (x: number, y: number): Punto => ({ x, y });

export function numero(v: number, decimali = 2): string {
  const f = Math.pow(10, decimali);
  const r = Math.round(v * f) / f;
  return String(r).replace('.', ',').replace('-', '−');
}

// ---------------------------------------------------------------------------
// Le percentuali
// ---------------------------------------------------------------------------

// Una barra tagliata nel punto giusto: la parte colorata è la percentuale
// indicata, calcolata, non messa a occhio.
export function barraPercentuale(
  x: number, y: number, w: number, h: number, percento: number,
  op: { parte?: Tinta; resto?: Tinta; bordo?: Tinta } = {},
): Prim[] {
  if (percento < 0 || percento > 100) throw new Error('una percentuale sta fra 0 e 100');
  const out: Prim[] = [];
  const taglio = (w * percento) / 100;
  if (percento > 0) {
    out.push({
      t: 'poly', punti: [P(x, y), P(x + taglio, y), P(x + taglio, y + h), P(x, y + h)],
      riempi: op.parte ?? 'pienoRosso', bordo: op.bordo ?? 'base', spessore: 0, chiusa: true,
    });
  }
  if (percento < 100) {
    out.push({
      t: 'poly', punti: [P(x + taglio, y), P(x + w, y), P(x + w, y + h), P(x + taglio, y + h)],
      riempi: op.resto ?? 'pienoVerde', bordo: op.bordo ?? 'base', spessore: 0, chiusa: true,
    });
  }
  out.push({ t: 'poly', punti: [P(x, y), P(x + w, y), P(x + w, y + h), P(x, y + h)], bordo: op.bordo ?? 'base', spessore: 1.8, chiusa: true });
  if (percento > 0 && percento < 100) {
    out.push({ t: 'linea', da: P(x + taglio, y), a: P(x + taglio, y + h), tinta: op.bordo ?? 'base', spessore: 1.8 });
  }
  return out;
}

// Dove cade il taglio, per potervi appoggiare una quota o una scritta.
export function tagliaPercentuale(x: number, w: number, percento: number): number {
  return x + (w * percento) / 100;
}

// ---------------------------------------------------------------------------
// Le tabelle di proporzionalità
// ---------------------------------------------------------------------------

export type Coppia = [number, number];

// Una tabella di coppie, con il controllo che siano davvero proporzionali nel
// modo dichiarato: diretta vuol dire rapporto costante, inversa vuol dire
// prodotto costante. Se i dati non lo sono, l'attrezzo si ferma.
export function tabellaProporzionale(
  x: number, y: number, w: number,
  intestazioni: [string, string],
  coppie: Coppia[],
  tipo: 'diretta' | 'inversa',
  op: { tinta?: Tinta; chiaveIntestazioni?: [string, string]; corpo?: number } = {},
): Prim[] {
  if (coppie.length < 2) throw new Error('una tabella di proporzionalità ha almeno due coppie');
  const costante = tipo === 'diretta' ? coppie[0][1] / coppie[0][0] : coppie[0][0] * coppie[0][1];
  for (const [a, b] of coppie) {
    if (a === 0) throw new Error('il primo valore di una coppia non può essere zero');
    const q = tipo === 'diretta' ? b / a : a * b;
    if (Math.abs(q - costante) > 1e-9) {
      throw new Error(
        `la coppia (${a}, ${b}) non è ${tipo === 'diretta' ? 'direttamente' : 'inversamente'} proporzionale alle altre: ` +
        `${tipo === 'diretta' ? 'rapporto' : 'prodotto'} ${q} invece di ${costante}`,
      );
    }
  }
  const out: Prim[] = [];
  const tinta = op.tinta ?? 'blu';
  const corpo = op.corpo ?? 12;
  const altRiga = 26;
  const mezzo = x + w / 2;
  // L'intestazione.
  out.push({ t: 'poly', punti: [P(x, y), P(x + w, y), P(x + w, y + altRiga), P(x, y + altRiga)], riempi: 'pieno', bordo: tinta, spessore: 1.8, chiusa: true });
  const testaSinistra = op.chiaveIntestazioni?.[0];
  const testaDestra = op.chiaveIntestazioni?.[1];
  out.push({ t: 'testo', p: P(x + w / 4, y + altRiga / 2), testo: testaSinistra ? '' : intestazioni[0], chiave: testaSinistra, corpo, peso: 'forte', tinta, ancora: 'mezzo' });
  out.push({ t: 'testo', p: P(x + (3 * w) / 4, y + altRiga / 2), testo: testaDestra ? '' : intestazioni[1], chiave: testaDestra, corpo, peso: 'forte', tinta, ancora: 'mezzo' });
  // Le righe.
  coppie.forEach(([a, b], i) => {
    const yy = y + altRiga * (i + 1);
    out.push({ t: 'poly', punti: [P(x, yy), P(x + w, yy), P(x + w, yy + altRiga), P(x, yy + altRiga)], riempi: i % 2 === 0 ? 'sfondo' : 'pieno', bordo: tinta, spessore: 1.2, chiusa: true });
    out.push({ t: 'testo', p: P(x + w / 4, yy + altRiga / 2), testo: numero(a), corpo, ancora: 'mezzo' });
    out.push({ t: 'testo', p: P(x + (3 * w) / 4, yy + altRiga / 2), testo: numero(b), corpo, ancora: 'mezzo' });
  });
  // La riga verticale che divide le due colonne.
  out.push({ t: 'linea', da: P(mezzo, y), a: P(mezzo, y + altRiga * (coppie.length + 1)), tinta, spessore: 1.8 });
  return out;
}

// La costante di una tabella: il rapporto se è diretta, il prodotto se è
// inversa. Serve per scriverla accanto alla tabella senza ricalcolarla a mano.
export function costanteProporzionale(coppie: Coppia[], tipo: 'diretta' | 'inversa'): number {
  if (!coppie.length) throw new Error('servono delle coppie');
  return tipo === 'diretta' ? coppie[0][1] / coppie[0][0] : coppie[0][0] * coppie[0][1];
}

// ---------------------------------------------------------------------------
// I modelli ad area del calcolo letterale
// ---------------------------------------------------------------------------

// Il quadrato di un binomio come area: (a + b)² si vede come quattro pezzi,
// a², due volte ab, e b². Le dimensioni dei pezzi sono calcolate da a e b, non
// disegnate a occhio: ecco perché il doppio prodotto è DOPPIO.
export function quadratoBinomio(
  x: number, y: number, lato: number, a: number, b: number,
  op: { etichette?: [string, string] } = {},
): Prim[] {
  if (a <= 0 || b <= 0) throw new Error('i due termini devono essere positivi');
  const out: Prim[] = [];
  const tot = a + b;
  const la = (lato * a) / tot;
  const lb = (lato * b) / tot;
  const [na, nb] = op.etichette ?? ['a', 'b'];
  // I quattro pezzi, ognuno con il suo nome.
  const pezzo = (px: number, py: number, pw: number, ph: number, riempi: Tinta, testo: string) => {
    out.push({ t: 'poly', punti: [P(px, py), P(px + pw, py), P(px + pw, py + ph), P(px, py + ph)], riempi, bordo: 'base', spessore: 1.6, chiusa: true });
    out.push({ t: 'testo', p: P(px + pw / 2, py + ph / 2), testo, corpo: Math.min(17, Math.max(11, Math.min(pw, ph) / 2.4)), peso: 'forte', ancora: 'mezzo' });
  };
  pezzo(x, y, la, la, 'pienoVerde', `${na}²`);
  pezzo(x + la, y, lb, la, 'pienoOcra', `${na}${nb}`);
  pezzo(x, y + la, la, lb, 'pienoOcra', `${na}${nb}`);
  pezzo(x + la, y + la, lb, lb, 'pienoViola', `${nb}²`);
  // Le quote dei due lati.
  out.push({ t: 'quota', da: P(x, y - 4), a: P(x + la, y - 4), testo: na, tinta: 'verde', scarto: -14, corpo: 12 });
  out.push({ t: 'quota', da: P(x + la, y - 4), a: P(x + lato, y - 4), testo: nb, tinta: 'viola', scarto: -14, corpo: 12 });
  return out;
}

// Un rettangolo che mostra un raccoglimento a fattor comune: il lato corto è
// il fattore, il lato lungo è quello che resta fra parentesi.
export function rettangoloFattori(
  x: number, y: number, larghezza: number, altezza: number,
  pezzi: { testo: string; parte: number; riempi: Tinta }[],
  fattore: string,
  op: { corpo?: number } = {},
): Prim[] {
  const somma = pezzi.reduce((s, p) => s + p.parte, 0);
  if (somma <= 0) throw new Error('le parti devono sommare a un numero positivo');
  const out: Prim[] = [];
  let cx = x;
  for (const p of pezzi) {
    const w = (larghezza * p.parte) / somma;
    out.push({ t: 'poly', punti: [P(cx, y), P(cx + w, y), P(cx + w, y + altezza), P(cx, y + altezza)], riempi: p.riempi, bordo: 'base', spessore: 1.6, chiusa: true });
    out.push({ t: 'testo', p: P(cx + w / 2, y + altezza / 2), testo: p.testo, corpo: op.corpo ?? 16, peso: 'forte', ancora: 'mezzo' });
    cx += w;
  }
  // Il fattore comune, scritto come altezza del rettangolo.
  // Per una quota verticale dall alto in basso la perpendicolare punta a
  // sinistra: lo scarto positivo la porta fuori, a sinistra del rettangolo.
  out.push({ t: 'quota', da: P(x - 6, y), a: P(x - 6, y + altezza), testo: fattore, tinta: 'blu', scarto: 14, corpo: 13 });
  return out;
}
