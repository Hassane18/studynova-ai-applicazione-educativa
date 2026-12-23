// Gli attrezzi di disegno della fisica.
//
// Le cose che tornano in ogni lezione: un vettore forza con la sua etichetta,
// un blocco su un piano, gli elementi di un circuito, un'onda, un raggio di
// luce che rimbalza su uno specchio, un magnete con le sue linee di campo.
//
// Una regola sopra le altre: dove la figura mostra numeri, le proporzioni
// devono essere vere. Se una forza è il doppio dell'altra, la sua freccia è
// lunga il doppio; se un braccio di leva è il triplo, è disegnato triplo.
// Altrimenti il disegno insegna a diffidare del disegno.
import type { Prim, Punto, Tinta } from './figure';

const P = (x: number, y: number): Punto => ({ x, y });

// ---------------------------------------------------------------------------
// Forze e vettori
// ---------------------------------------------------------------------------

// Un vettore forza: una freccia la cui LUNGHEZZA è proporzionale all'intensità.
// « scala » dice quanti pixel vale un newton, e resta la stessa dentro una
// figura: è questo che rende confrontabili due frecce.
export function vettore(
  da: Punto,
  gradi: number,
  intensita: number,
  op: { scala?: number; tinta?: Tinta; etichetta?: string; chiave?: string; corpo?: number } = {},
): Prim[] {
  const scala = op.scala ?? 1;
  const r = (gradi * Math.PI) / 180;
  const a = P(da.x + Math.cos(r) * intensita * scala, da.y - Math.sin(r) * intensita * scala);
  const out: Prim[] = [{ t: 'freccia', da, a, tinta: op.tinta ?? 'rosso', spessore: 2.6 }];
  if (op.etichetta || op.chiave) {
    // L'etichetta sta oltre la punta, nella direzione della freccia.
    const e = P(da.x + Math.cos(r) * (intensita * scala + 16), da.y - Math.sin(r) * (intensita * scala + 16));
    out.push({
      t: 'testo', p: P(e.x, e.y + 4), testo: op.etichetta ?? '', chiave: op.chiave,
      corpo: op.corpo ?? 12, peso: 'forte', tinta: op.tinta ?? 'rosso',
      ancora: Math.cos(r) > 0.3 ? 'inizio' : Math.cos(r) < -0.3 ? 'fine' : 'mezzo',
    });
  }
  return out;
}

// Un blocco, con o senza etichetta dentro.
export function blocco(c: Punto, w: number, h: number, op: { riempi?: Tinta; bordo?: Tinta; testo?: string; chiave?: string } = {}): Prim[] {
  const out: Prim[] = [{
    t: 'poly',
    punti: [P(c.x - w / 2, c.y - h / 2), P(c.x + w / 2, c.y - h / 2), P(c.x + w / 2, c.y + h / 2), P(c.x - w / 2, c.y + h / 2)],
    riempi: op.riempi ?? 'pienoOcra', bordo: op.bordo ?? 'base', spessore: 2, chiusa: true,
  }];
  if (op.testo || op.chiave) {
    out.push({ t: 'testo', p: P(c.x, c.y + 5), testo: op.testo ?? '', chiave: op.chiave, corpo: 12, peso: 'forte', ancora: 'mezzo' });
  }
  return out;
}

// Il terreno: una linea con il tratteggio sotto, come si disegna sui libri.
export function suolo(x0: number, x1: number, y: number): Prim[] {
  const out: Prim[] = [{ t: 'linea', da: P(x0, y), a: P(x1, y), spessore: 2.4 }];
  for (let x = x0 + 5; x < x1; x += 11) {
    out.push({ t: 'linea', da: P(x, y), a: P(x - 6, y + 7), tinta: 'tenue', spessore: 1.2 });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Onde
// ---------------------------------------------------------------------------

// Un'onda sinusoidale come spezzata fitta: resta leggera e il test sa misurarla.
export function onda(x0: number, y: number, larghezza: number, ampiezza: number, cicli: number, op: { tinta?: Tinta; spessore?: number; campioni?: number } = {}): Prim {
  const n = op.campioni ?? Math.max(40, Math.round(cicli * 28));
  const punti: Punto[] = [];
  for (let i = 0; i <= n; i++) {
    const x = x0 + (larghezza * i) / n;
    const yy = y - ampiezza * Math.sin((2 * Math.PI * cicli * i) / n);
    punti.push(P(Math.round(x * 10) / 10, Math.round(yy * 10) / 10));
  }
  return { t: 'poly', punti, bordo: op.tinta ?? 'blu', spessore: op.spessore ?? 2.4, chiusa: false };
}

// ---------------------------------------------------------------------------
// Ottica
// ---------------------------------------------------------------------------

// Uno specchio: la linea più il tratteggio dietro, che dice da che parte è.
export function specchio(da: Punto, a: Punto, lato: 1 | -1 = 1): Prim[] {
  const dx = a.x - da.x;
  const dy = a.y - da.y;
  const l = Math.hypot(dx, dy) || 1;
  const u = P(dx / l, dy / l);
  const perp = P(-u.y * lato, u.x * lato);
  const out: Prim[] = [{ t: 'linea', da, a, spessore: 3 }];
  for (let s = 6; s < l; s += 10) {
    const b = P(da.x + u.x * s, da.y + u.y * s);
    out.push({ t: 'linea', da: b, a: P(b.x + perp.x * 8 - u.x * 5, b.y + perp.y * 8 - u.y * 5), tinta: 'tenue', spessore: 1.2 });
  }
  return out;
}

// Un raggio di luce con la punta a metà, per far vedere il verso.
export function raggio(da: Punto, a: Punto, op: { tinta?: Tinta; tratteggio?: boolean } = {}): Prim[] {
  const m = P(da.x + (a.x - da.x) * 0.58, da.y + (a.y - da.y) * 0.58);
  return [
    { t: 'linea', da, a, tinta: op.tinta ?? 'giallo', spessore: 2.2, tratteggio: op.tratteggio },
    { t: 'freccia', da: P(da.x + (a.x - da.x) * 0.42, da.y + (a.y - da.y) * 0.42), a: m, tinta: op.tinta ?? 'giallo', spessore: 2.2 },
  ];
}

// Una lente: due archi di cerchio affrontati. Convergente se è grossa al
// centro, divergente se è sottile.
export function lente(c: Punto, h: number, convergente: boolean): Prim[] {
  const pancia = convergente ? 13 : 5;
  const rientro = convergente ? 0 : 11;
  const sx: Punto[] = [];
  const dx: Punto[] = [];
  const n = 14;
  for (let i = 0; i <= n; i++) {
    const t = -1 + (2 * i) / n;
    const y = c.y + (t * h) / 2;
    const gonfio = Math.cos((t * Math.PI) / 2);
    sx.push(P(c.x - pancia * gonfio - rientro * (1 - gonfio), y));
    dx.push(P(c.x + pancia * gonfio + rientro * (1 - gonfio), y));
  }
  return [{ t: 'poly', punti: [...sx, ...dx.reverse()], riempi: 'pieno', bordo: 'celeste', spessore: 2, chiusa: true }];
}

// ---------------------------------------------------------------------------
// Circuiti
// ---------------------------------------------------------------------------

// La pila: due coppie di sbarrette, lunga e corta, con i segni.
export function pila(c: Punto, verticale = false): Prim[] {
  const out: Prim[] = [];
  const barra = (off: number, lungo: boolean) => {
    const mezzo = lungo ? 13 : 7;
    if (verticale) out.push({ t: 'linea', da: P(c.x - mezzo, c.y + off), a: P(c.x + mezzo, c.y + off), spessore: lungo ? 2.6 : 4 });
    else out.push({ t: 'linea', da: P(c.x + off, c.y - mezzo), a: P(c.x + off, c.y + mezzo), spessore: lungo ? 2.6 : 4 });
  };
  barra(-5, true);
  barra(5, false);
  if (verticale) {
    out.push({ t: 'testo', p: P(c.x + 20, c.y - 4), testo: '+', corpo: 14, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
    out.push({ t: 'testo', p: P(c.x + 20, c.y + 16), testo: '−', corpo: 14, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  } else {
    out.push({ t: 'testo', p: P(c.x - 5, c.y - 20), testo: '+', corpo: 14, peso: 'forte', tinta: 'rosso', ancora: 'mezzo' });
    out.push({ t: 'testo', p: P(c.x + 7, c.y - 20), testo: '−', corpo: 14, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  }
  return out;
}

// La lampadina: cerchio con la croce dentro, simbolo standard.
export function lampadina(c: Punto, r = 13, accesa = true): Prim[] {
  const d = r * 0.7;
  return [
    { t: 'cerchio', c, r, riempi: accesa ? 'pienoOcra' : undefined, bordo: 'base', spessore: 2 },
    { t: 'linea', da: P(c.x - d, c.y - d), a: P(c.x + d, c.y + d), spessore: 1.6 },
    { t: 'linea', da: P(c.x - d, c.y + d), a: P(c.x + d, c.y - d), spessore: 1.6 },
  ];
}

// La resistenza: il rettangolino del simbolo europeo.
export function resistenza(c: Punto, w = 34, h = 14): Prim[] {
  return [{ t: 'poly', punti: [P(c.x - w / 2, c.y - h / 2), P(c.x + w / 2, c.y - h / 2), P(c.x + w / 2, c.y + h / 2), P(c.x - w / 2, c.y + h / 2)], riempi: 'sfondo', bordo: 'base', spessore: 2, chiusa: true }];
}

// L'interruttore: la levetta alzata se è aperto.
export function interruttore(c: Punto, aperto: boolean): Prim[] {
  return [
    { t: 'cerchio', c: P(c.x - 13, c.y), r: 3, riempi: 'base', bordo: 'base', spessore: 1 },
    { t: 'cerchio', c: P(c.x + 13, c.y), r: 3, riempi: 'base', bordo: 'base', spessore: 1 },
    { t: 'linea', da: P(c.x - 13, c.y), a: aperto ? P(c.x + 9, c.y - 15) : P(c.x + 13, c.y), spessore: 2.4 },
  ];
}

// I fili: una spezzata ad angoli retti, come si disegnano gli schemi.
export function fili(punti: [number, number][]): Prim {
  return { t: 'poly', punti: punti.map(([x, y]) => P(x, y)), bordo: 'base', spessore: 2.2, chiusa: false };
}

// ---------------------------------------------------------------------------
// Magnetismo
// ---------------------------------------------------------------------------

// Un magnete a barra: metà rossa nord, metà blu sud, con le lettere.
// Un magnete a barra. `scambia` mette il sud per primo: serve per far
// affacciare due poli uguali, che si respingono. Senza questa possibilità
// due magneti disegnati uno accanto all'altro si affacciano sempre con
// poli diversi, cioè si attraggono.
export function magnete(
  c: Punto,
  w: number,
  h: number,
  op: { verticale?: boolean; scambia?: boolean } = {},
): Prim[] {
  const out: Prim[] = [];
  // Il primo polo è quello a sinistra (o in alto, se il magnete è in piedi).
  const primo = op.scambia ? 'S' : 'N';
  const secondo = op.scambia ? 'N' : 'S';
  const riempiPrimo: Tinta = op.scambia ? 'pieno' : 'pienoRosso';
  const riempiSecondo: Tinta = op.scambia ? 'pienoRosso' : 'pieno';
  const tintaPrimo: Tinta = op.scambia ? 'blu' : 'rosso';
  const tintaSecondo: Tinta = op.scambia ? 'rosso' : 'blu';
  if (!op.verticale) {
    out.push({ t: 'poly', punti: [P(c.x - w / 2, c.y - h / 2), P(c.x, c.y - h / 2), P(c.x, c.y + h / 2), P(c.x - w / 2, c.y + h / 2)], riempi: riempiPrimo, bordo: 'base', spessore: 1.8, chiusa: true });
    out.push({ t: 'poly', punti: [P(c.x, c.y - h / 2), P(c.x + w / 2, c.y - h / 2), P(c.x + w / 2, c.y + h / 2), P(c.x, c.y + h / 2)], riempi: riempiSecondo, bordo: 'base', spessore: 1.8, chiusa: true });
    out.push({ t: 'testo', p: P(c.x - w / 4, c.y + 6), testo: primo, corpo: 15, peso: 'forte', tinta: tintaPrimo, ancora: 'mezzo' });
    out.push({ t: 'testo', p: P(c.x + w / 4, c.y + 6), testo: secondo, corpo: 15, peso: 'forte', tinta: tintaSecondo, ancora: 'mezzo' });
  } else {
    out.push({ t: 'poly', punti: [P(c.x - w / 2, c.y - h / 2), P(c.x + w / 2, c.y - h / 2), P(c.x + w / 2, c.y), P(c.x - w / 2, c.y)], riempi: riempiPrimo, bordo: 'base', spessore: 1.8, chiusa: true });
    out.push({ t: 'poly', punti: [P(c.x - w / 2, c.y), P(c.x + w / 2, c.y), P(c.x + w / 2, c.y + h / 2), P(c.x - w / 2, c.y + h / 2)], riempi: riempiSecondo, bordo: 'base', spessore: 1.8, chiusa: true });
    out.push({ t: 'testo', p: P(c.x, c.y - h / 4 + 6), testo: primo, corpo: 15, peso: 'forte', tinta: tintaPrimo, ancora: 'mezzo' });
    out.push({ t: 'testo', p: P(c.x, c.y + h / 4 + 6), testo: secondo, corpo: 15, peso: 'forte', tinta: tintaSecondo, ancora: 'mezzo' });
  }
  return out;
}

// Una bobina avvolta attorno a un nucleo: le spire come archi alternati.
export function bobina(x0: number, y: number, larghezza: number, altezza: number, spire: number): Prim[] {
  const out: Prim[] = [];
  const passo = larghezza / spire;
  for (let i = 0; i < spire; i++) {
    const x = x0 + i * passo + passo / 2;
    out.push({ t: 'ellisse', c: P(x, y), rx: passo * 0.42, ry: altezza / 2, bordo: 'ocra', spessore: 2.2 });
  }
  return out;
}
