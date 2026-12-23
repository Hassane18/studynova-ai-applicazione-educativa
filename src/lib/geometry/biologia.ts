// Gli attrezzi di disegno della biologia.
//
// Come per la chimica: le cose che tornano sempre si disegnano una volta e
// bene. Una cellula con i suoi organuli, la doppia elica con le coppie di
// basi, un quadrato di Punnett, una catena alimentare, un neurone.
//
// Tutto calcolato, niente a caso: la stessa figura si ridisegna identica, e
// una cellula con il nucleo fuori posto non è esprimibile.
import type { Prim, Punto, Tinta } from './figure';

const P = (x: number, y: number): Punto => ({ x, y });

// ---------------------------------------------------------------------------
// La cellula e i suoi organuli
// ---------------------------------------------------------------------------

// Il corpo della cellula. Quella animale è tondeggiante e irregolare, quella
// vegetale è squadrata perché la parete rigida le dà la forma.
export function corpoCellula(c: Punto, rx: number, ry: number, vegetale: boolean): Prim[] {
  if (!vegetale) {
    return [{ t: 'ellisse', c, rx, ry, riempi: 'pienoOcra', bordo: 'base', spessore: 2.4 }];
  }
  // La parete esterna, e dentro la membrana: sono due cose diverse, ed è un
  // errore classico confonderle.
  const x0 = c.x - rx;
  const y0 = c.y - ry;
  return [
    { t: 'poly', punti: [P(x0, y0), P(x0 + 2 * rx, y0), P(x0 + 2 * rx, y0 + 2 * ry), P(x0, y0 + 2 * ry)], riempi: 'pienoVerde', bordo: 'verde', spessore: 3.4, chiusa: true },
    { t: 'poly', punti: [P(x0 + 7, y0 + 7), P(x0 + 2 * rx - 7, y0 + 7), P(x0 + 2 * rx - 7, y0 + 2 * ry - 7), P(x0 + 7, y0 + 2 * ry - 7)], riempi: 'pienoOcra', bordo: 'base', spessore: 1.8, chiusa: true },
  ];
}

// Il nucleo: un cerchio con dentro il nucleolo e un po' di cromatina.
export function nucleoCellula(c: Punto, r: number): Prim[] {
  return [
    { t: 'cerchio', c, r, riempi: 'pienoViola', bordo: 'viola', spessore: 2 },
    { t: 'cerchio', c: P(c.x + r * 0.22, c.y - r * 0.18), r: r * 0.3, riempi: 'viola', bordo: 'viola', spessore: 1 },
  ];
}

// Il mitocondrio: un ovale con la cresta ripiegata dentro. È la forma che lo
// rende riconoscibile in qualunque libro.
export function mitocondrio(c: Punto, rx = 20, ry = 11, inclina = 0): Prim[] {
  const cos = Math.cos(inclina);
  const sin = Math.sin(inclina);
  const ruota = (dx: number, dy: number): Punto => P(c.x + dx * cos - dy * sin, c.y + dx * sin + dy * cos);
  const cresta: Punto[] = [];
  const passi = 7;
  for (let i = 0; i <= passi; i++) {
    const dx = -rx * 0.68 + (i * rx * 1.36) / passi;
    const dy = (i % 2 === 0 ? -1 : 1) * ry * 0.32;
    cresta.push(ruota(dx, dy));
  }
  return [
    { t: 'ellisse', c, rx, ry, riempi: 'pienoRosso', bordo: 'rosso', spessore: 2.2 },
    { t: 'poly', punti: cresta, bordo: 'rosso', spessore: 1.3, chiusa: false },
  ];
}

// Il cloroplasto: un ovale verde con i dischi di clorofilla dentro.
export function cloroplasto(c: Punto, rx = 19, ry = 11): Prim[] {
  const out: Prim[] = [{ t: 'ellisse', c, rx, ry, riempi: 'pienoVerde', bordo: 'verde', spessore: 1.8 }];
  for (let i = -1; i <= 1; i++) {
    out.push({ t: 'ellisse', c: P(c.x + i * rx * 0.5, c.y), rx: rx * 0.17, ry: ry * 0.5, riempi: 'verde', bordo: 'verde', spessore: 0.8 });
  }
  return out;
}

// Il vacuolo: la grande riserva d'acqua delle cellule vegetali.
export function vacuolo(c: Punto, rx: number, ry: number): Prim[] {
  return [{ t: 'ellisse', c, rx, ry, riempi: 'pieno', bordo: 'celeste', spessore: 1.8 }];
}

// Una linea di richiamo con il nome dell'organulo: parte dall'organulo e
// arriva fuori dalla cellula, dove c'è spazio per scrivere.
export function richiamo(da: Punto, a: Punto, chiave: string, verso: 'destra' | 'sinistra', tinta: Tinta = 'base'): Prim[] {
  return [
    { t: 'linea', da, a, tinta: 'tenue', spessore: 1.1 },
    { t: 'cerchio', c: da, r: 2.2, riempi: 'tenue', bordo: 'tenue', spessore: 0.5 },
    {
      t: 'testo',
      p: P(a.x + (verso === 'destra' ? 5 : -5), a.y + 4),
      testo: '',
      chiave,
      corpo: 10,
      peso: 'forte',
      tinta,
      ancora: verso === 'destra' ? 'inizio' : 'fine',
    },
  ];
}

// ---------------------------------------------------------------------------
// Il DNA
// ---------------------------------------------------------------------------

export const COPPIE: Record<string, string> = { A: 'T', T: 'A', C: 'G', G: 'C' };
const COLORE_BASE: Record<string, Tinta> = { A: 'verde', T: 'rosso', C: 'blu', G: 'ocra' };

// La doppia elica: due catene a onda e i gradini che le uniscono. Le onde sono
// spezzate fitte, non curve: restano leggere e misurabili.
export function doppiaElica(x0: number, y0: number, larghezza: number, altezza: number, basi: string[]): Prim[] {
  const out: Prim[] = [];
  const n = basi.length;
  const passoY = altezza / n;
  const onda = (fase: number): Punto[] => {
    const pts: Punto[] = [];
    for (let i = 0; i <= n * 4; i++) {
      const y = y0 + (i * altezza) / (n * 4);
      const x = x0 + larghezza / 2 + (larghezza / 2) * Math.sin((i / (n * 4)) * Math.PI * 2 + fase);
      pts.push(P(Math.round(x * 10) / 10, Math.round(y * 10) / 10));
    }
    return pts;
  };
  const sinistra = onda(Math.PI);
  const destra = onda(0);
  // I gradini vanno disegnati prima, così le catene li coprono agli estremi.
  for (let i = 0; i < n; i++) {
    const t = Math.round(((i + 0.5) * (n * 4)) / n);
    const a = sinistra[t];
    const b = destra[t];
    const base = basi[i].toUpperCase();
    const coppia = COPPIE[base] ?? base;
    out.push({ t: 'linea', da: a, a: b, tinta: 'tenue', spessore: 1.4 });
    out.push({ t: 'testo', p: P(a.x + (b.x - a.x) * 0.26, a.y + 4), testo: base, corpo: 10, peso: 'forte', tinta: COLORE_BASE[base] ?? 'base', ancora: 'mezzo' });
    out.push({ t: 'testo', p: P(a.x + (b.x - a.x) * 0.74, a.y + 4), testo: coppia, corpo: 10, peso: 'forte', tinta: COLORE_BASE[coppia] ?? 'base', ancora: 'mezzo' });
  }
  out.push({ t: 'poly', punti: sinistra, bordo: 'viola', spessore: 2.6, chiusa: false });
  out.push({ t: 'poly', punti: destra, bordo: 'rosa', spessore: 2.6, chiusa: false });
  void passoY;
  return out;
}

// Due filamenti affiancati, per mostrare la regola A-T e C-G senza l'elica.
export function basiAppaiate(x0: number, y: number, passo: number, sequenza: string[]): Prim[] {
  const out: Prim[] = [];
  sequenza.forEach((b, i) => {
    const base = b.toUpperCase();
    const coppia = COPPIE[base] ?? '?';
    const x = x0 + i * passo;
    const pastiglia = (yy: number, testo: string) => {
      out.push({ t: 'poly', punti: [P(x - 13, yy - 12), P(x + 13, yy - 12), P(x + 13, yy + 12), P(x - 13, yy + 12)], riempi: COLORE_BASE[testo] ? 'pienoOcra' : undefined, bordo: COLORE_BASE[testo] ?? 'base', spessore: 1.6, chiusa: true });
      out.push({ t: 'testo', p: P(x, yy + 6), testo, corpo: 15, peso: 'forte', tinta: COLORE_BASE[testo] ?? 'base', ancora: 'mezzo' });
    };
    out.push({ t: 'linea', da: P(x, y + 12), a: P(x, y + 46), tinta: 'tenue', spessore: 1.4 });
    pastiglia(y, base);
    pastiglia(y + 58, coppia);
  });
  return out;
}

// ---------------------------------------------------------------------------
// Genetica: il quadrato di Punnett
// ---------------------------------------------------------------------------

// Il quadrato che incrocia i due genitori. Le caselle si calcolano, non si
// scrivono a mano: un 3:1 sbagliato insegnerebbe il contrario della lezione.
export function punnett(x0: number, y0: number, lato: number, padre: [string, string], madre: [string, string]): Prim[] {
  const out: Prim[] = [];
  const cella = (i: number, j: number) => P(x0 + (j + 1) * lato, y0 + (i + 1) * lato);
  // Le intestazioni.
  padre.forEach((g, j) => {
    out.push({ t: 'testo', p: P(x0 + (j + 1.5) * lato, y0 + lato * 0.7), testo: g, corpo: 17, peso: 'forte', tinta: 'blu', ancora: 'mezzo' });
  });
  madre.forEach((g, i) => {
    out.push({ t: 'testo', p: P(x0 + lato * 0.5, y0 + (i + 1.7) * lato), testo: g, corpo: 17, peso: 'forte', tinta: 'rosa', ancora: 'mezzo' });
  });
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
      const p = cella(i, j);
      // Il dominante (maiuscolo) va scritto per primo: è la convenzione.
      const coppia = [padre[j], madre[i]].sort((a, b) => (a === a.toUpperCase() ? -1 : 1) - (b === b.toUpperCase() ? -1 : 1)).join('');
      const dominante = coppia.split('').some((c) => c === c.toUpperCase());
      out.push({ t: 'poly', punti: [p, P(p.x + lato, p.y), P(p.x + lato, p.y + lato), P(p.x, p.y + lato)], riempi: dominante ? 'pienoVerde' : 'pienoOcra', bordo: 'base', spessore: 1.4, chiusa: true });
      out.push({ t: 'testo', p: P(p.x + lato / 2, p.y + lato * 0.62), testo: coppia, corpo: 16, peso: 'forte', ancora: 'mezzo' });
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Ecosistemi
// ---------------------------------------------------------------------------

// Una catena alimentare: gli anelli in fila con la freccia che vuol dire
// « è mangiato da », nel verso in cui passa l'energia.
export function catena(x0: number, y: number, passo: number, anelli: string[], raggio = 24): Prim[] {
  const out: Prim[] = [];
  const tinte: Tinta[] = ['verde', 'ocra', 'celeste', 'viola', 'rosso'];
  anelli.forEach((chiave, i) => {
    const x = x0 + i * passo;
    const sfondi: Tinta[] = ['pienoVerde', 'pienoOcra', 'pieno', 'pienoViola', 'pienoRosso'];
    out.push({ t: 'cerchio', c: P(x, y), r: raggio, riempi: sfondi[i % sfondi.length], bordo: tinte[i % tinte.length], spessore: 2 });
    out.push({ t: 'testo', p: P(x, y + raggio + 15), testo: '', chiave, corpo: 10, peso: 'forte', tinta: tinte[i % tinte.length], ancora: 'mezzo' });
    if (i < anelli.length - 1) {
      out.push({ t: 'freccia', da: P(x + raggio + 4, y), a: P(x + passo - raggio - 4, y), tinta: 'base', spessore: 1.6 });
    }
  });
  return out;
}

// La piramide dell'energia: ogni livello tiene circa un decimo di quello
// sotto, ed è per questo che i predatori in cima sono pochi.
export function piramideEnergia(cx: number, yBase: number, larghezzaBase: number, altezza: number, livelli: number): Prim[] {
  const out: Prim[] = [];
  const h = altezza / livelli;
  for (let i = 0; i < livelli; i++) {
    const wGiu = (larghezzaBase * (livelli - i)) / livelli;
    const wSu = (larghezzaBase * (livelli - i - 1)) / livelli;
    const yGiu = yBase - i * h;
    const ySu = yGiu - h;
    out.push({
      t: 'poly',
      punti: [P(cx - wGiu / 2, yGiu), P(cx + wGiu / 2, yGiu), P(cx + wSu / 2, ySu), P(cx - wSu / 2, ySu)],
      riempi: (['pienoVerde', 'pienoOcra', 'pienoRosso', 'pienoViola'] as Tinta[])[i % 4],
      bordo: 'base',
      spessore: 1.6,
      chiusa: true,
    });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Il neurone
// ---------------------------------------------------------------------------

// Corpo cellulare con i dendriti ramificati da una parte e l'assone lungo
// dall'altra: la forma dice già a che cosa serve.
export function neurone(c: Punto, lungAssone: number): Prim[] {
  const out: Prim[] = [];
  for (let i = 0; i < 5; i++) {
    const ang = Math.PI * (0.62 + (i * 0.76) / 4);
    const p1 = P(c.x + 18 * Math.cos(ang), c.y + 18 * Math.sin(ang));
    const p2 = P(c.x + 40 * Math.cos(ang), c.y + 40 * Math.sin(ang));
    const p3 = P(c.x + 54 * Math.cos(ang - 0.18), c.y + 54 * Math.sin(ang - 0.18));
    const p4 = P(c.x + 54 * Math.cos(ang + 0.18), c.y + 54 * Math.sin(ang + 0.18));
    out.push({ t: 'poly', punti: [p1, p2], bordo: 'viola', spessore: 2, chiusa: false });
    out.push({ t: 'poly', punti: [p2, p3], bordo: 'viola', spessore: 1.5, chiusa: false });
    out.push({ t: 'poly', punti: [p2, p4], bordo: 'viola', spessore: 1.5, chiusa: false });
  }
  out.push({ t: 'linea', da: P(c.x + 16, c.y), a: P(c.x + lungAssone, c.y), tinta: 'viola', spessore: 3 });
  // Le guaine lungo l'assone.
  for (let i = 0; i < 4; i++) {
    out.push({ t: 'ellisse', c: P(c.x + 36 + i * (lungAssone - 50) / 4, c.y), rx: (lungAssone - 50) / 11, ry: 7, riempi: 'pienoViola', bordo: 'viola', spessore: 1.4 });
  }
  out.push({ t: 'cerchio', c, r: 18, riempi: 'pienoViola', bordo: 'viola', spessore: 2.2 });
  out.push({ t: 'cerchio', c, r: 7, riempi: 'viola', bordo: 'viola', spessore: 1 });
  return out;
}
