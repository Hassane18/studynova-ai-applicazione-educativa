// Gli attrezzi di disegno della chimica.
//
// In chimica tornano sempre le stesse cose: un atomo con il nucleo e gli
// elettroni intorno, una molecola fatta di palline e legami, una scatola di
// particelle per i tre stati della materia, una freccia di reazione, una
// casella della tavola periodica. Disegnarle a mano ogni volta porterebbe a
// nuclei con un protone in più e a legami che non toccano le palline.
//
// Niente numeri casuali: la disposizione delle particelle è calcolata, quindi
// la stessa figura si ridisegna sempre identica, sullo schermo e sulla carta.
import type { Prim, Punto, Tinta } from './figure';

const P = (x: number, y: number): Punto => ({ x, y });

// ---------------------------------------------------------------------------
// Gli elementi
// ---------------------------------------------------------------------------

// Colore e raggio di ogni elemento. I colori seguono la convenzione usata nei
// libri di chimica: ossigeno rosso, carbonio scuro, idrogeno chiaro.
type Aspetto = { riempi: Tinta; testo: Tinta; r: number };

const ELEMENTI: Record<string, Aspetto> = {
  H: { riempi: 'chiaro', testo: 'inchiostro', r: 11 },
  O: { riempi: 'rosso', testo: 'chiaro', r: 17 },
  C: { riempi: 'grigio', testo: 'chiaro', r: 17 },
  N: { riempi: 'blu', testo: 'chiaro', r: 16 },
  S: { riempi: 'giallo', testo: 'base', r: 18 },
  Cl: { riempi: 'verde', testo: 'chiaro', r: 19 },
  Na: { riempi: 'viola', testo: 'chiaro', r: 19 },
  Fe: { riempi: 'viola', testo: 'chiaro', r: 19 },
  He: { riempi: 'celeste', testo: 'chiaro', r: 14 },
};

export function aspetto(el: string): Aspetto {
  return ELEMENTI[el] ?? { riempi: 'grigio', testo: 'chiaro', r: 16 };
}

// Una pallina con il simbolo dentro.
export function pallina(p: Punto, el: string, scala = 1): Prim[] {
  const a = aspetto(el);
  const r = a.r * scala;
  return [
    { t: 'cerchio', c: p, r, riempi: a.riempi, bordo: 'base', spessore: 1.4 },
    { t: 'testo', p: { x: p.x, y: p.y + r * 0.37 }, testo: el, corpo: Math.round(r * 1.05), peso: 'forte', tinta: a.testo, ancora: 'mezzo' },
  ];
}

// Un legame fra due palline: si ferma sul bordo, non entra dentro. Il doppio e
// il triplo legame sono righe parallele, come si scrivono in chimica.
export function legame(a: Punto, b: Punto, elA: string, elB: string, ordine = 1, scala = 1): Prim[] {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l = Math.hypot(dx, dy) || 1;
  const u = { x: dx / l, y: dy / l };
  const perp = { x: -u.y, y: u.x };
  const ra = aspetto(elA).r * scala - 1;
  const rb = aspetto(elB).r * scala - 1;
  const da = { x: a.x + u.x * ra, y: a.y + u.y * ra };
  const ad = { x: b.x - u.x * rb, y: b.y - u.y * rb };
  const out: Prim[] = [];
  const passo = 3.4;
  for (let i = 0; i < ordine; i++) {
    const s = (i - (ordine - 1) / 2) * passo;
    out.push({
      t: 'linea',
      da: { x: da.x + perp.x * s, y: da.y + perp.y * s },
      a: { x: ad.x + perp.x * s, y: ad.y + perp.y * s },
      spessore: ordine > 1 ? 2 : 2.6,
    });
  }
  return out;
}

export type AtomoMol = { el: string; x: number; y: number };
export type LegameMol = [number, number] | [number, number, number];

// Una molecola intera: prima i legami, poi le palline sopra, così i legami
// spariscono sotto e non si vedono spuntare.
export function molecola(atomi: AtomoMol[], legami: LegameMol[], scala = 1): Prim[] {
  const out: Prim[] = [];
  for (const [i, j, ordine] of legami) {
    out.push(...legame(P(atomi[i].x, atomi[i].y), P(atomi[j].x, atomi[j].y), atomi[i].el, atomi[j].el, ordine ?? 1, scala));
  }
  for (const a of atomi) out.push(...pallina(P(a.x, a.y), a.el, scala));
  return out;
}

// ---------------------------------------------------------------------------
// L'atomo: nucleo ed elettroni
// ---------------------------------------------------------------------------

// Quante particelle stanno su ogni anello del nucleo, dal centro in fuori.
// Serve una disposizione calcolata, non casuale: un nucleo che cambia a ogni
// ridisegno non è un disegno didattico.
function anelliNucleo(quante: number): { anello: number; posti: number }[] {
  const out: { anello: number; posti: number }[] = [];
  let resto = quante;
  let anello = 0;
  while (resto > 0) {
    const posti = anello === 0 ? Math.min(resto, 1) : Math.min(resto, anello * 6);
    out.push({ anello, posti });
    resto -= posti;
    anello++;
  }
  return out;
}

// Il nucleo: protoni e neutroni mescolati, impacchettati su anelli concentrici.
export function nucleo(c: Punto, protoni: number, neutroni: number, raggioParticella = 7): Prim[] {
  const totale = protoni + neutroni;
  const posizioni: Punto[] = [];
  for (const { anello, posti } of anelliNucleo(totale)) {
    const r = anello * raggioParticella * 1.75;
    for (let i = 0; i < posti; i++) {
      const ang = (2 * Math.PI * i) / posti + (anello % 2 ? Math.PI / posti : 0);
      posizioni.push(P(c.x + r * Math.cos(ang), c.y + r * Math.sin(ang)));
    }
  }
  // Protoni e neutroni si alternano, così il nucleo non ha due metà separate.
  const out: Prim[] = [];
  let p = protoni;
  let n = neutroni;
  for (let i = 0; i < posizioni.length; i++) {
    const metti = p > 0 && (n === 0 || i % 2 === 0) ? 'p' : n > 0 ? 'n' : 'p';
    if (metti === 'p') p--;
    else n--;
    out.push({
      t: 'cerchio',
      c: posizioni[i],
      r: raggioParticella,
      riempi: metti === 'p' ? 'rosso' : 'celeste',
      bordo: 'base',
      spessore: 0.9,
    });
    out.push({
      t: 'testo',
      p: { x: posizioni[i].x, y: posizioni[i].y + raggioParticella * 0.42 },
      testo: metti === 'p' ? '+' : '',
      corpo: Math.round(raggioParticella * 1.5),
      peso: 'forte',
      tinta: 'chiaro',
      ancora: 'mezzo',
    });
  }
  return out;
}

// Come si riempiono gli strati elettronici nella scuola media: 2, poi 8, poi 8.
export function gusci(elettroni: number): number[] {
  const capienza = [2, 8, 8, 18];
  const out: number[] = [];
  let resto = elettroni;
  for (const c of capienza) {
    if (resto <= 0) break;
    out.push(Math.min(resto, c));
    resto -= c;
  }
  return out;
}

// Un atomo completo: nucleo al centro, orbite come cerchi tratteggiati,
// elettroni come palline arancioni sulle orbite.
export function atomo(
  c: Punto,
  op: { protoni: number; neutroni: number; elettroni?: number; r0?: number; passo?: number; raggioParticella?: number },
): Prim[] {
  const elettroni = op.elettroni ?? op.protoni;
  const r0 = op.r0 ?? 42;
  const passo = op.passo ?? 26;
  const out: Prim[] = [...nucleo(c, op.protoni, op.neutroni, op.raggioParticella ?? 7)];
  gusci(elettroni).forEach((quanti, g) => {
    const r = r0 + g * passo;
    out.push({ t: 'cerchio', c, r, bordo: 'tenue', spessore: 1.1, tratteggio: true });
    for (let i = 0; i < quanti; i++) {
      const ang = (2 * Math.PI * i) / quanti - Math.PI / 2 + g * 0.3;
      const p = P(c.x + r * Math.cos(ang), c.y + r * Math.sin(ang));
      out.push({ t: 'cerchio', c: p, r: 5.5, riempi: 'arancio', bordo: 'base', spessore: 0.9 });
    }
  });
  return out;
}

// ---------------------------------------------------------------------------
// I tre stati della materia
// ---------------------------------------------------------------------------

// Una scatola con dentro le particelle disposte come nello stato richiesto:
// ordinate e attaccate nel solido, vicine ma in disordine nel liquido, poche e
// lontane nel gas.
export function scatolaParticelle(
  x: number,
  y: number,
  w: number,
  h: number,
  stato: 'solido' | 'liquido' | 'gas',
  op: { tinta?: Tinta; riempi?: Tinta; r?: number } = {},
): Prim[] {
  const r = op.r ?? 7;
  const out: Prim[] = [
    { t: 'poly', punti: [P(x, y), P(x + w, y), P(x + w, y + h), P(x, y + h)], bordo: 'base', spessore: 2, chiusa: true, riempi: op.riempi },
  ];
  const tinta = op.tinta ?? 'blu';
  const metti = (px: number, py: number) => out.push({ t: 'cerchio', c: P(px, py), r, riempi: tinta, bordo: 'base', spessore: 0.8 });

  if (stato === 'solido') {
    const passo = r * 2.3;
    const col = Math.floor((w - 12) / passo);
    const rig = Math.floor((h - 12) / passo);
    const x0 = x + (w - (col - 1) * passo) / 2;
    const y0 = y + (h - (rig - 1) * passo) / 2;
    for (let i = 0; i < rig; i++) for (let j = 0; j < col; j++) metti(x0 + j * passo, y0 + i * passo);
  } else if (stato === 'liquido') {
    // Stessa quantità di particelle del solido, ma sfalsate e solo nella metà
    // bassa: un liquido prende la forma del recipiente e ha un pelo libero.
    const passo = r * 2.45;
    const col = Math.floor((w - 12) / passo);
    const rig = Math.max(2, Math.floor((h / 2 - 6) / passo));
    const x0 = x + (w - (col - 1) * passo) / 2;
    const y0 = y + h - 10 - (rig - 1) * passo;
    for (let i = 0; i < rig; i++) {
      for (let j = 0; j < col; j++) {
        const sfalso = (i % 2) * passo * 0.5;
        const px = x0 + j * passo + sfalso;
        if (px > x + w - r - 3) continue;
        metti(px, y0 + i * passo + (j % 3) * 1.6);
      }
    }
  } else {
    // Il gas riempie tutto il recipiente, con poche particelle molto distanti.
    const punti: [number, number][] = [[0.2, 0.22], [0.62, 0.14], [0.85, 0.42], [0.35, 0.5], [0.72, 0.72], [0.18, 0.78], [0.5, 0.88]];
    for (const [a, b] of punti) metti(x + w * a, y + h * b);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Reazioni e tavola periodica
// ---------------------------------------------------------------------------

// La freccia « diventa » di una reazione, con una scritta sopra se serve.
export function frecciaReazione(da: Punto, lung: number, op: { sopra?: string; chiaveSopra?: string; tinta?: Tinta } = {}): Prim[] {
  const out: Prim[] = [{ t: 'freccia', da, a: P(da.x + lung, da.y), tinta: op.tinta ?? 'base', spessore: 1.8 }];
  if (op.sopra || op.chiaveSopra) {
    out.push({ t: 'testo', p: P(da.x + lung / 2, da.y - 9), testo: op.sopra ?? '', chiave: op.chiaveSopra, corpo: 11, tinta: op.tinta ?? 'base', ancora: 'mezzo' });
  }
  return out;
}

// Una casella della tavola periodica, come si legge sul libro: numero atomico
// in alto, simbolo grande in mezzo, nome sotto.
export function casella(
  x: number,
  y: number,
  w: number,
  h: number,
  el: { z?: number; simbolo: string; nome?: string; chiaveNome?: string },
  op: { riempi?: Tinta; bordo?: Tinta; corpoSimbolo?: number } = {},
): Prim[] {
  const out: Prim[] = [
    { t: 'poly', punti: [P(x, y), P(x + w, y), P(x + w, y + h), P(x, y + h)], riempi: op.riempi, bordo: op.bordo ?? 'base', spessore: 1.3, chiusa: true },
  ];
  if (el.z !== undefined) out.push({ t: 'testo', p: P(x + 4, y + 12), testo: String(el.z), corpo: 10, tinta: 'tenue', ancora: 'inizio' });
  const corpo = op.corpoSimbolo ?? Math.round(h * 0.42);
  const conNome = Boolean(el.nome || el.chiaveNome);
  out.push({ t: 'testo', p: P(x + w / 2, y + h * (conNome ? 0.62 : 0.68)), testo: el.simbolo, corpo, peso: 'forte', ancora: 'mezzo' });
  if (conNome) out.push({ t: 'testo', p: P(x + w / 2, y + h - 6), testo: el.nome ?? '', chiave: el.chiaveNome, corpo: 9, tinta: 'tenue', ancora: 'mezzo' });
  return out;
}

// La griglia muta della tavola periodica: 7 periodi, 18 gruppi, con le caselle
// che non esistono lasciate vuote. Serve a mostrare la forma, non gli elementi.
export const FORMA_TAVOLA: number[][] = [
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1],
  [1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
];

// Disegna la griglia, chiedendo a « tintaDi » che colore dare a ogni casella.
// Le 118 caselle NON si disegnano una per una: diventerebbero 118 elementi
// SVG e la figura peserebbe quattro volte tanto. Le caselle dello stesso
// colore finiscono tutte in un unico tracciato, quindi gli elementi sono
// quanti sono i colori usati: due o tre.
export function tavolaPeriodica(
  x0: number,
  y0: number,
  lato: number,
  tintaDi: (gruppo: number, periodo: number) => Tinta | undefined,
  spazio = 1.5,
): Prim[] {
  const gruppi = new Map<string, string[]>();
  FORMA_TAVOLA.forEach((riga, i) => {
    riga.forEach((c, j) => {
      if (!c) return;
      const x = Math.round((x0 + j * (lato + spazio)) * 10) / 10;
      const y = Math.round((y0 + i * (lato + spazio)) * 10) / 10;
      const t = tintaDi(j + 1, i + 1);
      const chiave = t ?? '';
      const d = `M${x} ${y}L${x + lato} ${y}L${x + lato} ${y + lato}L${x} ${y + lato}Z`;
      const elenco = gruppi.get(chiave);
      if (elenco) elenco.push(d);
      else gruppi.set(chiave, [d]);
    });
  });
  return [...gruppi.entries()].map(([chiave, pezzi]) => ({
    t: 'path' as const,
    d: pezzi.join(''),
    riempi: chiave === '' ? undefined : (chiave as Tinta),
    bordo: 'tenue' as Tinta,
    spessore: 0.7,
  }));
}

// La superficie di un cubo di lato « lato » tagliato in « parti » per ogni
// spigolo: diventa parti³ cubetti e la superficie totale cresce di « parti »
// volte (6 · lato² · parti), mentre la quantità di sostanza resta la stessa.
// È il motivo per cui la segatura brucia in un attimo e il tronco piano.
export function superficieTagliata(lato: number, parti: number): { pezzi: number; intera: number; tagliata: number; volte: number } {
  if (!(lato > 0) || !Number.isInteger(parti) || parti < 1) throw new Error('un cubo si taglia in un numero intero di parti per spigolo');
  const pezzi = parti ** 3;
  const piccolo = lato / parti;
  const intera = 6 * lato * lato;
  const tagliata = pezzi * 6 * piccolo * piccolo;
  return { pezzi, intera, tagliata, volte: Math.round((tagliata / intera) * 1e9) / 1e9 };
}
