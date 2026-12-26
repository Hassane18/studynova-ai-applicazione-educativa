// Le figure del corso completo di fisica, parte 5 « Lavoro, energia e potenza »
// (fis-p5-* nelle lezioni, es-fis-p5-* negli esercizi).
//
// Stesse regole delle parti 1–4:
//  · una scritta ha il suo punto p al CENTRO visivo (Figura.tsx disegna la linea di base a
//    p.y + 0,35 · corpo), quindi dentro un riquadro sta a y + h / 2;
//  · le parole passano dal dizionario (chiavi fis.p5.*); numeri interi e simboli restano testo,
//    i numeri con la virgola e le formule con il simbolo del lavoro (L in italiano, W nelle altre
//    lingue) stanno nelle chiavi;
//  · le misure disegnate sono vere: le frecce delle forze sono lunghe in proporzione ai newton,
//    le barre in proporzione ai joule, la scala dell'energia va per potenze di dieci;
//  · al massimo 400 punti di larghezza (sul telefono la figura si stringe a circa 330).
// I dati che le lezioni citano stanno in DATI_P5A, così i test li rileggono.
import { registra, type Figura, type Prim, type Punto, type Tinta } from './figure';

const P = (x: number, y: number): Punto => ({ x, y });
const d1 = (v: number): number => Math.round(v * 10) / 10;

function fig(w: number, h: number, prims: Prim[], didascaliaChiave?: string): Figura {
  return { w, h, prims, didascaliaChiave };
}

type OpScritta = { chiave?: string; corpo?: number; tinta?: Tinta; peso?: 'normale' | 'forte'; ancora?: 'inizio' | 'mezzo' | 'fine'; corsivo?: boolean };
function scritta(x: number, y: number, testo: string, op: OpScritta = {}): Prim {
  return { t: 'testo', p: P(d1(x), d1(y)), testo, chiave: op.chiave, corpo: op.corpo ?? 12, tinta: op.tinta, peso: op.peso ?? 'forte', ancora: op.ancora ?? 'mezzo', corsivo: op.corsivo };
}
const segmento = (a: Punto, b: Punto, tinta: Tinta = 'base', spessore = 2, tratteggio = false): Prim =>
  ({ t: 'linea', da: P(d1(a.x), d1(a.y)), a: P(d1(b.x), d1(b.y)), tinta, spessore, tratteggio: tratteggio || undefined });
const rettangolo = (x: number, y: number, w: number, h: number, riempi?: Tinta, bordo: Tinta = 'base', spessore = 1.6, tratteggio = false): Prim =>
  ({ t: 'poly', punti: [P(x, y), P(x + w, y), P(x + w, y + h), P(x, y + h)], riempi, bordo, spessore, chiusa: true, tratteggio: tratteggio || undefined });
const freccia = (a: Punto, b: Punto, tinta: Tinta, spessore = 2.4): Prim =>
  ({ t: 'freccia', da: P(d1(a.x), d1(a.y)), a: P(d1(b.x), d1(b.y)), tinta, spessore });

// ---------------------------------------------------------------------------
// Lezioni 1–5 (posizioni 501–505)
// ---------------------------------------------------------------------------

// Fonti: OpenStax, College Physics 2e, 7.1 (lavoro = componente della forza lungo lo spostamento per lo
// spostamento; nessun lavoro tenendo fermo un carico o portandolo in piano; 1 J alza una mela di 100 g di circa
// 1 m), 7.2 (Ec = ½ · m · v²; a 100 km/h un'auto ha quattro volte l'energia cinetica che ha a 50 km/h), 7.3
// (Ep = m · g · h; il livello zero si sceglie; conta solo il dislivello, non il percorso) e 7.6, tabella 7.1
// (energie di oggetti e fenomeni, in joule). La cassa, la slitta, l'auto a 10, 20 e 30 m/s e il pacco sullo
// scaffale sono conti nostri.
export const DATI_P5A = {
  lavoro: { forza: 50, spostamento: 4, pxN: 0.8, pxMetro: 18 },
  angolo: { forza: 50, orizzontale: 40, verticale: 30, spostamento: 10, pxN: 2, pxMetro: 25 },
  energie: {
    voci: [
      { chiave: 'fis.p5.eZanzara', joule: 1.3e-6 },
      { chiave: 'fis.p5.eMela', joule: 1 },
      { chiave: 'fis.p5.eTennis', joule: 22 },
      { chiave: 'fis.p5.eAuto', joule: 3.1e5 },
      { chiave: 'fis.p5.eCibo', joule: 1.2e7 },
      { chiave: 'fis.p5.eCasa', joule: 7e7 },
    ],
    min: -6,
    max: 8,
    pxDecade: 19,
  },
  cinetica: { massa: 1000, velocita: [10, 20, 30], pxKJ: 0.4 },
  potenziale: { massa: 10, g: 10, h: 2, pxMetro: 80 },
};

// Lezione 1: che cos'è il lavoro. Tre riquadri, come nella figura 7.2 di OpenStax: spingi la cassa lungo il
// pavimento (forza e spostamento nello stesso verso: L = F · s), la tieni ferma (s = 0) e la porti in piano
// (forza verticale, spostamento orizzontale). La forza (rosso) è in scala, 0,8 punti per newton; lo spostamento
// (verde) in scala, 18 punti per metro, con la cassa tratteggiata nella posizione finale.
export const LAVORO = { divisori: [133, 267], suolo: 140, largo: 36, alto: 28, centri: [32, 200, 297], aria: 60 };
{
  const { forza, spostamento, pxN, pxMetro } = DATI_P5A.lavoro;
  const { divisori, suolo, largo, alto, centri, aria } = LAVORO;
  const s = spostamento * pxMetro;
  const lungaF = forza * pxN;
  const prims: Prim[] = [];
  for (const x of divisori) prims.push(segmento(P(x, 8), P(x, 196), 'tenue', 1.2, true));
  for (const [x0, x1] of [[4, 129], [137, 263], [271, 396]]) prims.push(segmento(P(x0, suolo), P(x1, suolo), 'base', 2.2));
  const titoli = ['fis.p5.spingi', 'fis.p5.tieni', 'fis.p5.porti'];
  titoli.forEach((k, i) => prims.push(scritta(67 + i * 133, 14, '', { chiave: k, corpo: 10 })));
  // 1 – spingi la cassa: forza e spostamento verso destra; la cassa tratteggiata è dove arriva.
  {
    const c = centri[0];
    const y = suolo - alto / 2;
    prims.push(rettangolo(c - largo / 2, suolo - alto, largo, alto, 'pienoOcra', 'ocra'));
    prims.push(rettangolo(c + s - largo / 2, suolo - alto, largo, alto, undefined, 'tenue', 1.2, true));
    prims.push(freccia(P(c, y), P(c + lungaF, y), 'rosso', 2.6));
    prims.push(scritta(c + lungaF / 2 + 4, suolo - alto - 12, `F = ${forza} N`, { corpo: 11, tinta: 'rosso' }));
    prims.push(freccia(P(c, suolo + 12), P(c + s, suolo + 12), 'verde', 2.2));
    prims.push(scritta(c + s / 2, suolo + 25, `s = ${spostamento} m`, { corpo: 11, tinta: 'verde' }));
    prims.push(scritta(67, 186, '', { chiave: 'fis.p5.calcoloLavoro', corpo: 11 }));
  }
  // 2 – tieni la cassa ferma: la forza della mano verso l'alto, nessuno spostamento.
  {
    const c = centri[1];
    const y = aria + alto / 2;
    prims.push(rettangolo(c - largo / 2, aria, largo, alto, 'pienoOcra', 'ocra'));
    prims.push(freccia(P(c, y), P(c, y - lungaF), 'rosso', 2.6));
    prims.push(scritta(c + 8, y - lungaF + 4, `F = ${forza} N`, { corpo: 11, tinta: 'rosso', ancora: 'inizio' }));
    prims.push(scritta(c, 112, 's = 0', { corpo: 11, tinta: 'verde' }));
    prims.push(scritta(c, 186, '', { chiave: 'fis.p5.lavoroZero', corpo: 11 }));
  }
  // 3 – la porti in piano: la forza verso l'alto, lo spostamento in orizzontale.
  {
    const c = centri[2];
    const y = aria + alto / 2;
    prims.push(rettangolo(c - largo / 2, aria, largo, alto, 'pienoOcra', 'ocra'));
    prims.push(rettangolo(c + s - largo / 2, aria, largo, alto, undefined, 'tenue', 1.2, true));
    prims.push(freccia(P(c, y), P(c, y - lungaF), 'rosso', 2.6));
    prims.push(scritta(c + 8, y - lungaF + 4, `F = ${forza} N`, { corpo: 11, tinta: 'rosso', ancora: 'inizio' }));
    prims.push(freccia(P(c, 104), P(c + s, 104), 'verde', 2.2));
    prims.push(scritta(c + s / 2, 117, `s = ${spostamento} m`, { corpo: 11, tinta: 'verde' }));
    prims.push(scritta(333, 160, 'F ⊥ s', { corpo: 11 }));
    prims.push(scritta(333, 186, '', { chiave: 'fis.p5.lavoroZero', corpo: 11 }));
  }
  registra('fis-p5-lavoro', fig(400, 200, prims, 'fis.p5.lavoroDid'));
}

// Lezione 2: forza e spostamento. La slitta è tirata da una fune obliqua con 50 N; la forza (rosso) si scompone
// (parte 4, lezione 16) in 40 N lungo lo spostamento (blu) e 30 N verso l'alto (viola): 30² + 40² = 50². Lavora solo
// la componente lungo lo spostamento: L = 40 · 10 = 400 J. Forze in scala, 2 punti per newton; spostamento in scala,
// 25 punti per metro.
export const ANGOLO = { suolo: 120, slitta: { x: 50, largo: 60, alto: 20 } };
{
  const { forza, orizzontale, verticale, spostamento, pxN, pxMetro } = DATI_P5A.angolo;
  const { suolo, slitta } = ANGOLO;
  const prims: Prim[] = [];
  prims.push(segmento(P(10, suolo), P(390, suolo), 'base', 2.2));
  const A = P(slitta.x + slitta.largo, suolo - slitta.alto / 2 - 5);
  const s = spostamento * pxMetro;
  prims.push(rettangolo(slitta.x, suolo - slitta.alto, slitta.largo, slitta.alto, 'pienoOcra', 'ocra'));
  prims.push(rettangolo(slitta.x + s, suolo - slitta.alto, slitta.largo, slitta.alto, undefined, 'tenue', 1.2, true));
  const H = P(A.x + orizzontale * pxN, A.y);
  const V = P(A.x, A.y - verticale * pxN);
  const T = P(H.x, V.y);
  prims.push(segmento(H, T, 'tenue', 1.2, true));
  prims.push(segmento(V, T, 'tenue', 1.2, true));
  prims.push(freccia(A, H, 'blu', 2.4));
  prims.push(freccia(A, V, 'viola', 2.4));
  prims.push(freccia(A, T, 'rosso', 2.6));
  prims.push(scritta(T.x + 6, T.y - 6, `${forza} N`, { corpo: 11, tinta: 'rosso', ancora: 'inizio' }));
  prims.push(scritta((A.x + H.x) / 2 + 14, A.y - 10, `${orizzontale} N`, { corpo: 11, tinta: 'blu' }));
  prims.push(scritta(A.x - 6, (A.y + V.y) / 2, `${verticale} N`, { corpo: 11, tinta: 'viola', ancora: 'fine' }));
  const c = slitta.x + slitta.largo / 2;
  prims.push(freccia(P(c, suolo + 14), P(c + s, suolo + 14), 'verde', 2.2));
  prims.push(scritta(c + s / 2, suolo + 28, `s = ${spostamento} m`, { corpo: 11, tinta: 'verde' }));
  prims.push(scritta(200, suolo + 50, '', { chiave: 'fis.p5.calcoloAngolo', corpo: 12 }));
  registra('fis-p5-angolo', fig(400, suolo + 62, prims, 'fis.p5.angoloDid'));
}

// Lezione 3: l'energia. Una scala per potenze di dieci (parte 1, lezioni 10 e 11), da 10⁻⁶ a 10⁸ joule, con sei
// energie della tabella 7.1 di OpenStax e la mela di 100 g alzata di 1 m della sezione 7.1. Ogni pallino sta
// all'altezza del logaritmo decimale della sua energia: 19 punti per ogni potenza di dieci.
export const ENERGIE = { asse: 70, basso: 286, testo: 90 };
export const yEnergia = (joule: number): number => d1(ENERGIE.basso - (Math.log10(joule) - DATI_P5A.energie.min) * DATI_P5A.energie.pxDecade);
{
  const { voci, min, max } = DATI_P5A.energie;
  const { asse, basso, testo } = ENERGIE;
  const prims: Prim[] = [];
  const alto = yEnergia(10 ** max);
  prims.push(freccia(P(asse, basso + 6), P(asse, alto - 12), 'base', 1.8));
  prims.push(scritta(asse + 12, alto - 10, 'J', { corpo: 11, ancora: 'inizio' }));
  const esponente = (e: number) => (e === 0 ? '1' : `10${String(e).replace('-', '⁻').replace(/\d/g, (c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)])}`);
  for (let e = min; e <= max; e += 2) {
    const y = yEnergia(10 ** e);
    prims.push(segmento(P(asse - 5, y), P(asse + 5, y), 'base', 1.4));
    prims.push(scritta(asse - 10, y, esponente(e), { corpo: 11, peso: 'normale', ancora: 'fine' }));
  }
  voci.forEach((v) => {
    const y = yEnergia(v.joule);
    prims.push(segmento(P(asse, y), P(testo - 4, y), 'tenue', 1));
    prims.push({ t: 'cerchio', c: P(asse, y), r: 3.5, riempi: 'rosso', bordo: 'rosso', spessore: 1 });
    prims.push(scritta(testo, y, '', { chiave: v.chiave, corpo: 11, peso: 'normale', ancora: 'inizio' }));
  });
  registra('fis-p5-energie', fig(400, basso + 14, prims, 'fis.p5.energieDid'));
}

// Lezione 4: l'energia cinetica. La stessa auto di 1000 kg a 10, 20 e 30 m/s: Ec = ½ · m · v² vale 50, 200 e
// 450 kJ. Con velocità doppia l'energia è quattro volte, con velocità tripla nove volte (OpenStax 7.2 fa lo stesso
// confronto fra 50 e 100 km/h). Barre in scala, 0,4 punti per kJ.
export const CINETICA = { base: 234, centri: [100, 200, 300], largo: 56 };
{
  const { massa, velocita, pxKJ } = DATI_P5A.cinetica;
  const { base, centri, largo } = CINETICA;
  const prims: Prim[] = [];
  prims.push(segmento(P(40, base), P(360, base), 'base', 2));
  prims.push(scritta(20, 16, '', { chiave: 'fis.p5.auto1000', corpo: 11, ancora: 'inizio' }));
  velocita.forEach((v, i) => {
    const kj = (massa * v * v) / 2 / 1000;
    const h = kj * pxKJ;
    const x = centri[i];
    prims.push(rettangolo(x - largo / 2, d1(base - h), largo, d1(h), 'pieno', 'blu', 1.6));
    prims.push(scritta(x, d1(base - h - 11), `${kj} kJ`, { corpo: 12, tinta: 'blu' }));
    prims.push(scritta(x, base + 14, `${v} m/s`, { corpo: 11 }));
    prims.push(scritta(x, base + 29, `${Math.round(v * 3.6)} km/h`, { corpo: 10, peso: 'normale' }));
  });
  registra('fis-p5-cinetica', fig(400, base + 40, prims, 'fis.p5.cineticaDid'));
}

// Lezione 5: l'energia potenziale gravitazionale. Un pacco di 10 kg va dal pavimento (il livello zero) alla terrazza,
// 2 m più in alto, per due strade: in verticale (verde) o sulla rampa (blu). Il dislivello è lo stesso, quindi
// l'energia potenziale guadagnata è la stessa: 10 · 10 · 2 = 200 J (OpenStax 7.3: conta solo l'altezza). In scala,
// 80 punti per metro.
export const POTENZIALE = { suolo: 222, terrazza: { x0: 210, x1: 320 }, rampa: 90, scatola: { largo: 36, alto: 28 }, partenza: 58, quota: 334 };
{
  const { massa, h, pxMetro } = DATI_P5A.potenziale;
  const { suolo, terrazza, rampa, scatola, partenza, quota } = POTENZIALE;
  const alto = suolo - h * pxMetro;
  const prims: Prim[] = [];
  prims.push(segmento(P(10, suolo), P(390, suolo), 'base', 2.2));
  prims.push({ t: 'poly', punti: [P(terrazza.x0, suolo), P(terrazza.x0, alto), P(terrazza.x1, alto), P(terrazza.x1, suolo)], bordo: 'ocra', spessore: 2, chiusa: false });
  prims.push({ t: 'poly', punti: [P(rampa, suolo), P(terrazza.x0, alto)], bordo: 'ocra', spessore: 2, chiusa: false });
  const arrivo = (terrazza.x0 + terrazza.x1) / 2;
  prims.push(rettangolo(partenza - scatola.largo / 2, suolo - scatola.alto, scatola.largo, scatola.alto, undefined, 'blu', 1.6));
  prims.push(scritta(partenza, suolo - scatola.alto / 2, `${massa} kg`, { corpo: 10, peso: 'normale' }));
  prims.push(rettangolo(arrivo - scatola.largo / 2, alto - scatola.alto, scatola.largo, scatola.alto, undefined, 'blu', 1.6));
  prims.push(scritta(arrivo, alto - scatola.alto / 2, `${massa} kg`, { corpo: 10, peso: 'normale' }));
  // Strada 1: in verticale, poi sulla terrazza.
  const yv = alto - scatola.alto / 2;
  prims.push(segmento(P(partenza, suolo - scatola.alto), P(partenza, yv), 'verde', 2, true));
  prims.push(freccia(P(partenza, yv), P(arrivo - scatola.largo / 2 - 2, yv), 'verde', 2));
  prims.push(scritta(partenza + 8, 100, '', { chiave: 'fis.p5.inVerticale', corpo: 11, tinta: 'verde', ancora: 'inizio' }));
  // Strada 2: sulla rampa, una freccia parallela a lei, spostata di 10 punti dalla parte di fuori.
  const ux = (terrazza.x0 - rampa) / Math.hypot(terrazza.x0 - rampa, suolo - alto), uy = (alto - suolo) / Math.hypot(terrazza.x0 - rampa, suolo - alto);
  const nx = uy, ny = -ux;
  const off = 10;
  prims.push(freccia(P(rampa + ux * 20 + nx * off, suolo + uy * 20 + ny * off), P(terrazza.x0 - ux * 14 + nx * off, alto - uy * 14 + ny * off), 'blu', 2));
  // La scritta sta sotto la rampa, fra la rampa e la terrazza: a sinistra la tratteggiata verde lascerebbe troppo poco posto.
  prims.push(scritta(118, 200, '', { chiave: 'fis.p5.sullaRampa', corpo: 11, tinta: 'blu', ancora: 'inizio' }));
  // Il dislivello.
  prims.push(segmento(P(quota, alto), P(quota, suolo), 'base', 1.2));
  prims.push(segmento(P(quota - 5, alto), P(quota + 5, alto), 'base', 1.2));
  prims.push(segmento(P(quota - 5, suolo), P(quota + 5, suolo), 'base', 1.2));
  prims.push(scritta(quota + 8, (alto + suolo) / 2, `h = ${h} m`, { corpo: 11, ancora: 'inizio' }));
  prims.push(scritta(150, suolo + 14, '', { chiave: 'fis.p5.livelloZero', corpo: 10, peso: 'normale' }));
  prims.push(scritta(20, 16, '', { chiave: 'fis.p5.calcoloPotenziale', corpo: 12, ancora: 'inizio' }));
  registra('fis-p5-potenziale', fig(400, suolo + 26, prims, 'fis.p5.potenzialeDid'));
}
