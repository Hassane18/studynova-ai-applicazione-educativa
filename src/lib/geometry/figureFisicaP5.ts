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

// ---------------------------------------------------------------------------
// Lezioni 6–10 (posizioni 506–510)
// ---------------------------------------------------------------------------

// Fonti: OpenStax, College Physics 2e, 7.4 (energia potenziale della molla ½kx², l'area sotto il grafico F-x; energia
// meccanica = cinetica + potenziale, che resta costante se agiscono solo forze conservative), 7.5 (l'attrito trasforma
// energia meccanica in energia termica), 7.6 (l'energia totale resta costante), 7.7 (P = W : t, il watt; una lampadina
// a incandescenza da 60 W ne trasforma in luce solo 5). La molla di 200 N/m, la palla di 1 kg, la bambina sullo scivolo,
// la centrale e Anna e Ben sulle scale sono conti nostri.
export const DATI_P5B = {
  elastica: { k: 200, allungamenti: [0.1, 0.2], pxCm: 12, pxN: 4 },
  meccanica: { massa: 1, g: 10, h0: 20, altezze: [20, 15, 10, 5, 0], pxJ: 0.8 },
  scivolo: { massa: 30, g: 10, h: 2.5, termica: 210, pxJ: 0.2 },
  potenza: { massa: 60, g: 10, h: 3, tempi: [3, 6], pxJ: 0.1, pxW: 0.3 },
};

// Una colonna di rettangoli impilati dal basso, alti in proporzione ai joule.
function pila(x: number, base: number, largo: number, pezzi: { joule: number; riempi: Tinta; bordo: Tinta }[], px: number): Prim[] {
  const out: Prim[] = [];
  let y = base;
  for (const p of pezzi) {
    const h = d1(p.joule * px);
    if (h > 0) out.push(rettangolo(x - largo / 2, d1(y - h), largo, h, p.riempi, p.bordo, 1.6));
    y = d1(y - h);
  }
  return out;
}

// Una legenda con un quadratino colorato e il nome: niente scritte sopra i colori pieni.
function legendaQuadrati(y: number, voci: [Tinta, Tinta, string][], x0: number, passo: number, corpo = 10): Prim[] {
  const out: Prim[] = [];
  voci.forEach(([riempi, bordo, chiave], i) => {
    const x = x0 + i * passo;
    out.push(rettangolo(x, y - 6, 12, 12, riempi, bordo, 1.2));
    out.push(scritta(x + 18, y, '', { chiave, corpo, peso: 'normale', ancora: 'inizio' }));
  });
  return out;
}

// Lezione 6: l'energia potenziale elastica. Il grafico F-Δl di una molla di 200 N/m (2 N per cm), disegnato a mano: 12
// punti per cm, 4 punti per newton. L'area del triangolo sotto la retta è il lavoro fatto per allungarla, cioè l'energia
// immagazzinata (OpenStax 7.4): fino a 10 cm 1 J (verde), fino a 20 cm 4 J (verde + giallo): allungamento doppio, energia
// quattro volte.
export const MOLLA = { o: { x: 60, y: 220 }, finoX: 20, finoY: 40, legenda: 252 };
{
  const { k, allungamenti, pxCm, pxN } = DATI_P5B.elastica;
  const { o, finoX, finoY, legenda } = MOLLA;
  const X = (cm: number) => o.x + cm * pxCm;
  const Y = (n: number) => o.y - n * pxN;
  const F = (cm: number) => (k * cm) / 100;
  const prims: Prim[] = [];
  const [a, b] = allungamenti.map((m) => m * 100);
  prims.push({ t: 'poly', punti: [P(X(a), o.y), P(X(b), o.y), P(X(b), Y(F(b))), P(X(a), Y(F(a)))], riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.2, chiusa: true });
  prims.push({ t: 'poly', punti: [P(o.x, o.y), P(X(a), o.y), P(X(a), Y(F(a)))], riempi: 'pienoVerde', bordo: 'verde', spessore: 1.2, chiusa: true });
  prims.push(segmento(P(o.x, Y(F(a))), P(X(a), Y(F(a))), 'tenue', 1, true));
  prims.push(freccia(P(o.x, o.y), P(X(finoX) + 26, o.y), 'base', 1.6));
  prims.push(freccia(P(o.x, o.y), P(o.x, Y(finoY) - 20), 'base', 1.6));
  for (let cm = 5; cm <= finoX; cm += 5) {
    prims.push(segmento(P(X(cm), o.y - 4), P(X(cm), o.y + 4), 'base', 1.2));
    prims.push(scritta(X(cm), o.y + 14, String(cm), { corpo: 11, peso: 'normale' }));
  }
  for (let n = 10; n <= finoY; n += 10) {
    prims.push(segmento(P(o.x - 4, Y(n)), P(o.x + 4, Y(n)), 'base', 1.2));
    prims.push(scritta(o.x - 9, Y(n), String(n), { corpo: 11, peso: 'normale', ancora: 'fine' }));
  }
  prims.push(scritta(o.x - 9, o.y + 10, '0', { corpo: 11, peso: 'normale', ancora: 'fine' }));
  prims.push(scritta(X(finoX) + 32, o.y, 'Δl (cm)', { corpo: 11, ancora: 'inizio' }));
  prims.push(scritta(o.x + 8, Y(finoY) - 18, 'F (N)', { corpo: 11, ancora: 'inizio' }));
  prims.push(segmento(P(o.x, o.y), P(X(finoX), Y(F(finoX))), 'blu', 2.2));
  prims.push(scritta(X(finoX) - 30, Y(F(finoX)) - 4, '', { chiave: 'fis.p5.kMolla', corpo: 11, tinta: 'blu', ancora: 'fine' }));
  prims.push(...legendaQuadrati(legenda, [['pienoVerde', 'verde', 'fis.p5.elaVerde']], 20, 0, 11));
  prims.push(...legendaQuadrati(legenda + 18, [['pienoOcra', 'ocra', 'fis.p5.elaGialla']], 20, 0, 11));
  prims.push(scritta(20, legenda + 38, '', { chiave: 'fis.p5.elaTotale', corpo: 11, ancora: 'inizio' }));
  registra('fis-p5-elastica', fig(400, legenda + 50, prims, 'fis.p5.elasticaDid'));
}

// Lezione 7: l'energia meccanica. Una palla di 1 kg cade da 20 m (g = 10 N/kg, senza aria): a 20, 15, 10, 5 e 0 m
// l'energia potenziale (blu) cala, quella cinetica (rosso) cresce, e la somma resta 200 J. Le barre sono in scala,
// 0,8 punti per joule; sotto ogni barra l'altezza e la velocità v = √(2 · g · (20 − h)).
export const MECCANICA = { base: 226, centri: [80, 150, 220, 290, 360], largo: 40 };
export const velocitaCaduta = (h: number): number => Math.sqrt(2 * DATI_P5B.meccanica.g * (DATI_P5B.meccanica.h0 - h));
{
  const { massa, g, h0, altezze, pxJ } = DATI_P5B.meccanica;
  const { base, centri, largo } = MECCANICA;
  const prims: Prim[] = [];
  const totale = massa * g * h0;
  prims.push(...legendaQuadrati(16, [['pieno', 'blu', 'fis.p5.legEp'], ['pienoRosso', 'rosso', 'fis.p5.legEc']], 20, 190));
  prims.push(segmento(P(40, d1(base - totale * pxJ)), P(395, d1(base - totale * pxJ)), 'tenue', 1.2, true));
  prims.push(scritta(200, d1(base - totale * pxJ) - 14, '', { chiave: 'fis.p5.emTotale', corpo: 11 }));
  prims.push(segmento(P(40, base), P(395, base), 'base', 2));
  altezze.forEach((h, i) => {
    const ep = massa * g * h;
    prims.push(...pila(centri[i], base, largo, [{ joule: ep, riempi: 'pieno', bordo: 'blu' }, { joule: totale - ep, riempi: 'pienoRosso', bordo: 'rosso' }], pxJ));
    prims.push(scritta(centri[i], base + 14, `h = ${h} m`, { corpo: 10 }));
    const v = velocitaCaduta(h);
    const intera = Math.abs(v - Math.round(v)) < 1e-9;
    prims.push(scritta(centri[i], base + 28, intera ? `v = ${Math.round(v)} m/s` : '', { chiave: intera ? undefined : `fis.p5.v${Math.round(v * 10)}`, corpo: 10, peso: 'normale' }));
  });
  registra('fis-p5-meccanica', fig(400, base + 40, prims, 'fis.p5.meccanicaDid'));
}

// Lezione 8: la conservazione dell'energia. Una bambina di 30 kg in cima a uno scivolo alto 2,5 m ha 750 J di energia
// potenziale. In fondo, senza attrito, sono 750 J di energia cinetica; con l'attrito 540 J cinetici (v = 6 m/s) e 210 J
// termici. Il totale è sempre 750 J. In scala, 0,2 punti per joule.
export const SCIVOLO = { base: 214, centri: [80, 200, 320], largo: 56 };
{
  const { massa, g, h, termica, pxJ } = DATI_P5B.scivolo;
  const { base, centri, largo } = SCIVOLO;
  const totale = massa * g * h;
  const prims: Prim[] = [];
  prims.push(...legendaQuadrati(16, [['pieno', 'blu', 'fis.p5.legEp'], ['pienoRosso', 'rosso', 'fis.p5.legEc'], ['pienoOcra', 'ocra', 'fis.p5.legTermica']], 8, 132));
  const colonne: { joule: number; riempi: Tinta; bordo: Tinta }[][] = [
    [{ joule: totale, riempi: 'pieno', bordo: 'blu' }],
    [{ joule: totale, riempi: 'pienoRosso', bordo: 'rosso' }],
    [{ joule: totale - termica, riempi: 'pienoRosso', bordo: 'rosso' }, { joule: termica, riempi: 'pienoOcra', bordo: 'ocra' }],
  ];
  const yTot = d1(base - totale * pxJ);
  prims.push(segmento(P(20, yTot), P(395, yTot), 'tenue', 1.2, true));
  prims.push(scritta(200, yTot - 14, '', { chiave: 'fis.p5.totaleScivolo', corpo: 11 }));
  prims.push(segmento(P(20, base), P(395, base), 'base', 2));
  colonne.forEach((pezzi, i) => {
    prims.push(...pila(centri[i], base, largo, pezzi, pxJ));
    let y = base;
    for (const p of pezzi) {
      const hh = p.joule * pxJ;
      prims.push(scritta(centri[i] + largo / 2 + 5, d1(y - hh / 2), `${p.joule} J`, { corpo: 10, ancora: 'inizio' }));
      y -= hh;
    }
  });
  const sotto: [string, string][] = [['fis.p5.inCima', 'fis.p5.scivoloAlto'], ['fis.p5.inFondo', 'fis.p5.senzaAttrito'], ['fis.p5.inFondo', 'fis.p5.conAttrito']];
  sotto.forEach(([k1, k2], i) => {
    prims.push(scritta(centri[i], base + 14, '', { chiave: k1, corpo: 10 }));
    prims.push(scritta(centri[i], base + 27, '', { chiave: k2, corpo: 10, peso: 'normale' }));
  });
  registra('fis-p5-scivolo', fig(400, base + 38, prims, 'fis.p5.scivoloDid'));
}

// Lezione 9: le trasformazioni dell'energia in una centrale idroelettrica, dall'acqua in alto alla luce di una lampadina.
// Ogni riquadro dice dove sta l'energia e in che forma; le frecce verso destra sono la parte che diventa calore a ogni
// passaggio (OpenStax 7.6: non tutta l'energia va nelle forme volute; 7.7: una lampadina da 60 W dà 5 W di luce).
export const CATENA = { x: 20, largo: 280, alto: 44, cime: [12, 90, 168, 246], perdite: [1, 2, 3] };
{
  const { x, largo, alto, cime, perdite } = CATENA;
  const colori: Tinta[] = ['blu', 'rosso', 'viola', 'ocra'];
  const prims: Prim[] = [];
  cime.forEach((y, i) => {
    prims.push(rettangolo(x, y, largo, alto, undefined, colori[i], 2));
    prims.push(scritta(x + largo / 2, y + 15, '', { chiave: `fis.p5.tr${i + 1}a`, corpo: 11 }));
    prims.push(scritta(x + largo / 2, y + 31, '', { chiave: `fis.p5.tr${i + 1}b`, corpo: 11, tinta: colori[i], peso: 'normale' }));
    if (i < cime.length - 1) prims.push(freccia(P(x + largo / 2, y + alto + 2), P(x + largo / 2, cime[i + 1] - 3), 'base', 2));
  });
  for (const i of perdite) {
    const y = cime[i] + alto / 2;
    prims.push(freccia(P(x + largo + 2, y), P(x + largo + 32, y), 'tenue', 1.6));
    prims.push(scritta(x + largo + 38, y, '', { chiave: 'fis.p5.calore', corpo: 10, peso: 'normale', ancora: 'inizio' }));
  }
  registra('fis-p5-trasformazioni', fig(400, cime[cime.length - 1] + alto + 12, prims, 'fis.p5.trasformazioniDid'));
}

// Lezione 10: la potenza. Anna e Ben, 60 kg ciascuno, salgono le stesse scale alte 3 m: Anna in 3 s, Ben in 6 s. Il lavoro
// è lo stesso, m · g · h = 1800 J (barre verdi, 0,1 punti per joule); la potenza P = L : t è 600 W per Anna e 300 W per Ben
// (barre rosse, 0,3 punti per watt). La scala è disegnata a 40 punti per metro.
export const SCALE = { x0: 20, base: 150, gradini: 6, pedata: 18, pxMetro: 40, barre: { x: 128, righe: [192, 210, 246, 264], alto: 12 } };
{
  const { massa, g, h, tempi, pxJ, pxW } = DATI_P5B.potenza;
  const { x0, base, gradini, pedata, pxMetro, barre } = SCALE;
  const prims: Prim[] = [];
  const alzata = (h * pxMetro) / gradini;
  const punti: Punto[] = [P(x0 - 10, base)];
  for (let i = 0; i < gradini; i++) {
    punti.push(P(x0 + i * pedata, d1(base - i * alzata)), P(x0 + i * pedata, d1(base - (i + 1) * alzata)));
  }
  punti.push(P(x0 + gradini * pedata + 40, base - h * pxMetro));
  prims.push({ t: 'poly', punti, bordo: 'base', spessore: 2, chiusa: false });
  const xq = x0 + gradini * pedata + 54;
  prims.push(segmento(P(xq, base - h * pxMetro), P(xq, base), 'base', 1.2));
  prims.push(segmento(P(xq - 5, base - h * pxMetro), P(xq + 5, base - h * pxMetro), 'base', 1.2));
  prims.push(segmento(P(xq - 5, base), P(xq + 5, base), 'base', 1.2));
  prims.push(scritta(xq + 8, base - (h * pxMetro) / 2, `h = ${h} m`, { corpo: 11, ancora: 'inizio' }));
  prims.push(scritta(240, 40, '', { chiave: 'fis.p5.scaleDati', corpo: 11, ancora: 'inizio' }));
  prims.push(scritta(240, 60, '', { chiave: 'fis.p5.scaleAnna', corpo: 11, ancora: 'inizio' }));
  prims.push(scritta(240, 78, '', { chiave: 'fis.p5.scaleBen', corpo: 11, ancora: 'inizio' }));
  const lavoro = massa * g * h;
  tempi.forEach((t, i) => {
    const [yL, yP] = [barre.righe[2 * i], barre.righe[2 * i + 1]];
    const potenza = lavoro / t;
    prims.push(scritta(20, (yL + yP) / 2, '', { chiave: i === 0 ? 'fis.p5.anna' : 'fis.p5.ben', corpo: 11, ancora: 'inizio' }));
    prims.push(scritta(barre.x - 6, yL, '', { chiave: 'fis.p5.lavoroBreve', corpo: 10, peso: 'normale', ancora: 'fine' }));
    prims.push(scritta(barre.x - 6, yP, '', { chiave: 'fis.p5.potenzaBreve', corpo: 10, peso: 'normale', ancora: 'fine' }));
    prims.push(rettangolo(barre.x, yL - barre.alto / 2, d1(lavoro * pxJ), barre.alto, 'pienoVerde', 'verde', 1.2));
    prims.push(rettangolo(barre.x, yP - barre.alto / 2, d1(potenza * pxW), barre.alto, 'pienoRosso', 'rosso', 1.2));
    prims.push(scritta(barre.x + d1(lavoro * pxJ) + 6, yL, `${lavoro} J`, { corpo: 10, ancora: 'inizio' }));
    prims.push(scritta(barre.x + d1(potenza * pxW) + 6, yP, `${potenza} W`, { corpo: 10, ancora: 'inizio' }));
  });
  registra('fis-p5-potenza', fig(400, 280, prims, 'fis.p5.potenzaDid'));
}
