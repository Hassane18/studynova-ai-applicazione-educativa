// Gli attrezzi dell'educazione civica.
//
// Le istituzioni si disegnano con i loro numeri: 200 seggi al Consiglio
// nazionale, 46 al Consiglio degli Stati, 7 consiglieri federali, 23 voti
// cantonali, 50 000 firme in 100 giorni. Qui ogni numero passa per un conto:
// l'emiciclo mette davvero 200 posti (né 199 né 201), i 46 seggi sono
// 20 × 2 + 6 × 1, la doppia maggioranza guarda il popolo E i cantoni, e la
// ripartizione proporzionale fa le divisioni del metodo usato in Svizzera.
// Gli attrezzi prendono numeri, mai pixel, e si rifiutano di fare un conto
// impossibile: gruppi di seggi che non tornano, mezzo voto dove non c'è,
// un pareggio da tirare a sorte.
//
// Il punto di una scritta è il suo CENTRO: Figura.tsx mette la linea di base
// 0,35 · corpo più in basso.
import type { Prim, Punto, Tinta } from './figure';

const P = (x: number, y: number): Punto => ({ x, y });
const decimo = (v: number): number => Math.round(v * 10) / 10;

// ---------------------------------------------------------------------------
// L'emiciclo: i seggi di una camera
// ---------------------------------------------------------------------------

// Il raggio della fila i (0 è la più interna) su « file » file.
function raggioFila(i: number, file: number, rInterno: number, rEsterno: number): number {
  return file === 1 ? (rInterno + rEsterno) / 2 : rInterno + (i * (rEsterno - rInterno)) / (file - 1);
}

// Quanti seggi in ogni fila. Una fila è lunga quanto il suo raggio, quindi i
// seggi vanno divisi in proporzione ai raggi: così i posti stanno alla stessa
// distanza in tutte le file. I resti vanno alle file con la parte decimale
// più grande, e il totale è sempre n.
export function seggiPerFila(n: number, file: number, rInterno: number, rEsterno: number): number[] {
  if (!Number.isInteger(n) || n < 1) throw new Error('una camera ha almeno un seggio');
  if (!Number.isInteger(file) || file < 1 || file > n) throw new Error('le file sono almeno una e non più dei seggi');
  if (!(rInterno > 0 && rEsterno > rInterno)) throw new Error('la fila esterna sta fuori da quella interna');
  const raggi = Array.from({ length: file }, (_, i) => raggioFila(i, file, rInterno, rEsterno));
  const somma = raggi.reduce((a, b) => a + b, 0);
  const quote = raggi.map((r) => (n * r) / somma);
  const seggi = quote.map((q) => Math.floor(q));
  let resto = n - seggi.reduce((a, b) => a + b, 0);
  const ordine = quote.map((q, i) => ({ i, f: q - Math.floor(q) })).sort((a, b) => b.f - a.f || b.i - a.i);
  for (const { i } of ordine) {
    if (resto === 0) break;
    seggi[i] += 1;
    resto -= 1;
  }
  return seggi;
}

// I seggi di un emiciclo con il centro in c, in « file » file da rInterno a
// rEsterno. Ogni fila va da sinistra (180°) a destra (0°) con i posti alla
// stessa distanza. I seggi escono in ordine da sinistra a destra, fila per
// fila allo stesso angolo: chi prende i primi k disegna uno spicchio. Con
// « perFila » si sceglie quanti posti ha ogni fila: con due file uguali i
// posti fanno coppie allo stesso angolo, una coppia per cantone.
export function emiciclo(n: number, c: Punto, rInterno: number, rEsterno: number, file: number, perFila?: number[]): Punto[] {
  if (perFila && (perFila.length !== file || perFila.some((k) => !Number.isInteger(k) || k < 1) || perFila.reduce((a, b) => a + b, 0) !== n)) {
    throw new Error(`le file devono essere ${file} e fare insieme ${n} seggi`);
  }
  const quanti = perFila ?? seggiPerFila(n, file, rInterno, rEsterno);
  const posti: { a: number; r: number; p: Punto }[] = [];
  quanti.forEach((k, i) => {
    const r = raggioFila(i, file, rInterno, rEsterno);
    for (let j = 0; j < k; j++) {
      const a = k === 1 ? Math.PI / 2 : Math.PI * (1 - j / (k - 1));
      posti.push({ a, r, p: P(decimo(c.x + r * Math.cos(a)), decimo(c.y - r * Math.sin(a))) });
    }
  });
  posti.sort((u, v) => v.a - u.a || u.r - v.r);
  return posti.map((q) => q.p);
}

// Divide i posti, nell'ordine, in gruppi consecutivi: 36 a Zurigo, 8 al
// Ticino, 1 a Uri, il resto agli altri. I gruppi devono fare esattamente
// tutti i posti: un seggio in più o in meno è un errore, non un dettaglio.
export function dividi<T>(posti: T[], gruppi: number[]): T[][] {
  if (gruppi.some((g) => !Number.isInteger(g) || g < 0)) throw new Error('un gruppo ha un numero intero di seggi');
  const somma = gruppi.reduce((a, b) => a + b, 0);
  if (somma !== posti.length) throw new Error(`i gruppi fanno ${somma} seggi, ma la camera ne ha ${posti.length}`);
  const out: T[][] = [];
  let i = 0;
  for (const g of gruppi) {
    out.push(posti.slice(i, i + g));
    i += g;
  }
  return out;
}

// Tanti quadratini uguali in un solo tracciato, uno per centro: 246 seggi
// restano sotto il limite di peso del disegno stampato.
export function quadratini(centri: Punto[], lato: number, largo = lato): string {
  if (!(lato > 0) || !(largo > 0)) throw new Error('un quadratino ha i lati positivi');
  const mx = largo / 2;
  const my = lato / 2;
  return centri.map((c) => `M${decimo(c.x - mx)} ${decimo(c.y - my)}H${decimo(c.x + mx)}V${decimo(c.y + my)}H${decimo(c.x - mx)}Z`).join('');
}

// Tanti pallini uguali in un solo tracciato: ogni pallino è un trattino
// lungo un decimo con le punte arrotondate (il disegno le arrotonda sempre),
// largo quanto il diametro. Su un arco i quadratini si toccherebbero negli
// angoli; i pallini no, e 246 seggi restano leggeri.
export function puntini(centri: Punto[]): string {
  return centri.map((c) => `M${decimo(c.x)} ${decimo(c.y)}L${decimo(c.x + 0.1)} ${decimo(c.y)}`).join('');
}

// ---------------------------------------------------------------------------
// I cantoni e la doppia maggioranza
// ---------------------------------------------------------------------------

// I 26 cantoni. Venti hanno due seggi al Consiglio degli Stati e un voto
// cantonale; sei (Obvaldo, Nidvaldo, Basilea Città, Basilea Campagna,
// Appenzello Esterno e Appenzello Interno: i « semicantoni » delle lezioni)
// hanno un seggio e mezzo voto (Costituzione federale, art. 142 cpv. 4 e
// art. 150 cpv. 2).
export const CANTONI = { interi: 20, semicantoni: 6 } as const;

function contaCantoni(interi: number, semicantoni: number): void {
  if (!Number.isInteger(interi) || !Number.isInteger(semicantoni) || interi < 0 || semicantoni < 0) {
    throw new Error('i cantoni si contano con numeri interi');
  }
}
export function seggiAgliStati(interi: number, semicantoni: number): number {
  contaCantoni(interi, semicantoni);
  return 2 * interi + semicantoni;
}
export function votiCantonali(interi: number, semicantoni: number): number {
  contaCantoni(interi, semicantoni);
  return interi + semicantoni / 2;
}

// La maggioranza dei cantoni: più della metà dei voti cantonali. I voti vanno
// a mezzi, quindi con 23 voti ne servono almeno 12: undici e mezzo contro
// undici e mezzo è un pareggio, e un pareggio non basta.
export function maggioranzaCantoni(votiSi: number, totale: number): boolean {
  if (!Number.isInteger(totale * 2) || totale <= 0) throw new Error('il totale dei voti cantonali va a mezzi');
  if (!Number.isInteger(votiSi * 2) || votiSi < 0 || votiSi > totale) throw new Error(`${votiSi} voti cantonali su ${totale}: impossibile`);
  return votiSi > totale / 2;
}
// Il minimo di voti cantonali che fa la maggioranza.
export function votiNecessari(totale: number): number {
  if (!Number.isInteger(totale * 2) || totale <= 0) throw new Error('il totale dei voti cantonali va a mezzi');
  return totale / 2 + 0.5;
}
// La doppia maggioranza: più della metà dei votanti E più della metà dei
// voti cantonali (art. 142 cpv. 2). Basta un no per respingere.
export function doppiaMaggioranza(quotaSiPopolo: number, votiSiCantoni: number, totaleCantoni: number): boolean {
  if (!(quotaSiPopolo >= 0 && quotaSiPopolo <= 1)) throw new Error('la quota dei sì del popolo va da 0 a 1');
  const cantoni = maggioranzaCantoni(votiSiCantoni, totaleCantoni);
  return quotaSiPopolo > 0.5 && cantoni;
}

// ---------------------------------------------------------------------------
// La ripartizione proporzionale dei seggi
// ---------------------------------------------------------------------------

// La « prima approssimazione » della lezione: la percentuale dei voti
// applicata ai seggi (il 30% di 10 seggi fa 3 seggi).
export function quotaDiSeggi(percento: number, seggi: number): number {
  if (!(percento >= 0 && percento <= 100) || !Number.isInteger(seggi) || seggi < 1) throw new Error('una percentuale fra 0 e 100 di un numero intero di seggi');
  return (percento * seggi) / 100;
}

// Il calcolo vero. Per il Consiglio nazionale la Svizzera usa il metodo di
// Hagenbach-Bischoff, che dà gli stessi seggi del metodo delle medie più alte
// (D'Hondt): i seggi si assegnano uno alla volta, ogni volta al partito con
// il quoziente voti / (seggi già presi + 1) più grande. Se più partiti sono
// pari e i seggi rimasti bastano per tutti, ne prende uno ciascuno; se non
// bastano decide la sorte, e qui ci si rifiuta.
export function ripartizione(voti: number[], seggi: number): number[] {
  if (!voti.length || voti.some((v) => !(v >= 0))) throw new Error('i voti sono numeri non negativi');
  if (!Number.isInteger(seggi) || seggi < 1) throw new Error('si ripartisce almeno un seggio');
  const presi = voti.map(() => 0);
  let dati = 0;
  while (dati < seggi) {
    const quozienti = voti.map((v, i) => v / (presi[i] + 1));
    const massimo = Math.max(...quozienti);
    const pari = quozienti.flatMap((q, i) => (Math.abs(q - massimo) < 1e-9 ? [i] : []));
    if (pari.length > seggi - dati) throw new Error('pareggio per gli ultimi seggi: decide la sorte, non il conto');
    for (const i of pari) presi[i] += 1;
    dati += pari.length;
  }
  return presi;
}

// ---------------------------------------------------------------------------
// Posti attorno a un tavolo
// ---------------------------------------------------------------------------

// n posti alla stessa distanza attorno al centro c, a partire da « inizio »
// gradi (0 a destra, 90 in basso: le y crescono verso il basso), in senso
// orario.
export function attorno(c: Punto, r: number, n: number, inizio = -90): Punto[] {
  if (!Number.isInteger(n) || n < 1 || !(r > 0)) throw new Error('almeno un posto, a distanza positiva');
  return Array.from({ length: n }, (_, i) => {
    const a = ((inizio + (360 * i) / n) * Math.PI) / 180;
    return P(decimo(c.x + r * Math.cos(a)), decimo(c.y + r * Math.sin(a)));
  });
}

// ---------------------------------------------------------------------------
// I piccoli disegni
// ---------------------------------------------------------------------------

const rett = (x0: number, y0: number, x1: number, y1: number, riempi: Tinta | undefined, bordo: Tinta | undefined, spessore = 1): Prim => ({
  t: 'poly', punti: [P(decimo(x0), decimo(y0)), P(decimo(x1), decimo(y0)), P(decimo(x1), decimo(y1)), P(decimo(x0), decimo(y1))], riempi, bordo, spessore: bordo ? spessore : 0, chiusa: true,
});

// Una freccia curva (un arco di parabola) con la punta a una o a entrambe le
// estremità. « piega » sposta il punto di controllo perpendicolarmente alla
// corda: positivo a sinistra di chi va da « da » ad « a ».
export function frecciaCurva(da: Punto, a: Punto, piega: number, tinta: Tinta = 'base', doppia = false, spessore = 1.4): Prim[] {
  const mx = (da.x + a.x) / 2;
  const my = (da.y + a.y) / 2;
  const dx = a.x - da.x;
  const dy = a.y - da.y;
  const l = Math.hypot(dx, dy);
  if (!(l > 0)) throw new Error('una freccia va da un punto a un altro');
  const ctrl = P(decimo(mx + (dy / l) * piega), decimo(my - (dx / l) * piega));
  // La punta: un triangolo lungo 6 nella direzione della curva all'arrivo.
  const punta = (fine: Punto, verso: Punto): Prim => {
    const vx = fine.x - verso.x;
    const vy = fine.y - verso.y;
    const v = Math.hypot(vx, vy);
    const ux = vx / v;
    const uy = vy / v;
    return {
      t: 'poly',
      punti: [fine, P(decimo(fine.x - ux * 6 - uy * 3), decimo(fine.y - uy * 6 + ux * 3)), P(decimo(fine.x - ux * 6 + uy * 3), decimo(fine.y - uy * 6 - ux * 3))],
      riempi: tinta, bordo: tinta, spessore: 1, chiusa: true,
    };
  };
  const out: Prim[] = [{ t: 'path', d: `M ${da.x} ${da.y} Q ${ctrl.x} ${ctrl.y} ${a.x} ${a.y}`, bordo: tinta, spessore }, punta(a, ctrl)];
  if (doppia) out.push(punta(da, ctrl));
  return out;
}

// Il Palazzo del Parlamento: un corpo con le finestre, la cupola al centro e
// la lanterna in cima. (x, yBase) è il centro del gradino in basso.
export function parlamento(x: number, yBase: number, largo: number, tinta: Tinta = 'verde'): Prim[] {
  const m = largo / 2;
  const corpo = yBase - largo * 0.34;
  const r = decimo(largo * 0.2);
  const out: Prim[] = [
    { t: 'path', d: `M ${decimo(x - r)} ${decimo(corpo)} A ${r} ${r} 0 0 1 ${decimo(x + r)} ${decimo(corpo)} Z`, riempi: 'pienoVerde', bordo: tinta, spessore: 1.1 },
    rett(x - 1.5, corpo - r - 5, x + 1.5, corpo - r + 0.5, tinta, tinta, 0.8),
    rett(x - m, corpo, x + m, yBase - 3, 'pienoVerde', tinta, 1.1),
    rett(x - m - 2, yBase - 3, x + m + 2, yBase, 'pienoVerde', tinta, 1),
  ];
  const finestre: string[] = [];
  for (let i = 0; i < 5; i++) {
    const cx = x - m + (largo * (i + 0.5)) / 5;
    finestre.push(`M ${decimo(cx - largo * 0.04)} ${decimo(corpo + largo * 0.08)} H ${decimo(cx + largo * 0.04)} V ${decimo(yBase - largo * 0.1)} H ${decimo(cx - largo * 0.04)} Z`);
  }
  out.push({ t: 'path', d: finestre.join(' '), riempi: tinta });
  return out;
}

// Una bilancia della giustizia: piede, colonna, giogo e due piatti appesi.
// (x, y) è il perno in cima alla colonna.
export function bilancia(x: number, y: number, largo: number, tinta: Tinta = 'ocra'): Prim[] {
  const m = largo / 2;
  const alto = largo * 0.85;
  const filo = largo * 0.42;
  const piatto = largo * 0.2;
  const out: Prim[] = [
    { t: 'poly', punti: [P(decimo(x - largo * 0.22), decimo(y + alto)), P(decimo(x + largo * 0.22), decimo(y + alto)), P(decimo(x + largo * 0.08), decimo(y + alto - 5)), P(decimo(x - largo * 0.08), decimo(y + alto - 5))], riempi: tinta, bordo: tinta, spessore: 1, chiusa: true },
    { t: 'linea', da: P(x, decimo(y + 2)), a: P(x, decimo(y + alto - 5)), tinta, spessore: 1.8 },
    { t: 'linea', da: P(decimo(x - m), decimo(y + 2)), a: P(decimo(x + m), decimo(y + 2)), tinta, spessore: 1.8 },
  ];
  for (const s of [-1, 1]) {
    const cx = x + s * m;
    out.push(
      { t: 'linea', da: P(decimo(cx), decimo(y + 2)), a: P(decimo(cx - piatto * 0.8), decimo(y + filo)), tinta, spessore: 0.8 },
      { t: 'linea', da: P(decimo(cx), decimo(y + 2)), a: P(decimo(cx + piatto * 0.8), decimo(y + filo)), tinta, spessore: 0.8 },
      { t: 'path', d: `M ${decimo(cx - piatto)} ${decimo(y + filo)} A ${decimo(piatto)} ${decimo(piatto * 0.5)} 0 0 0 ${decimo(cx + piatto)} ${decimo(y + filo)} Z`, riempi: 'pienoOcra', bordo: tinta, spessore: 1 },
    );
  }
  out.push({ t: 'cerchio', c: P(x, decimo(y + 1)), r: 2.2, riempi: tinta, bordo: tinta, spessore: 1 });
  return out;
}

// Un libro chiuso della legge, visto di fronte: copertina, dorso e il segno
// del paragrafo (§). (x0, y0) è l'angolo in alto a sinistra.
export function libroLegge(x0: number, y0: number, largo: number, alto: number, tinta: Tinta = 'viola'): Prim[] {
  return [
    rett(x0, y0, x0 + largo, y0 + alto, 'pienoViola', tinta, 1.3),
    rett(x0, y0, x0 + largo * 0.16, y0 + alto, tinta, tinta, 1),
    { t: 'testo', p: P(decimo(x0 + largo * 0.58), decimo(y0 + alto / 2)), testo: '§', corpo: decimo(alto * 0.5), peso: 'forte', tinta, ancora: 'mezzo' },
  ];
}

// Una corona: la fascia e tre punte, con una pallina su ognuna.
export function corona(x: number, yBase: number, largo: number, tinta: Tinta = 'ocra'): Prim[] {
  const m = largo / 2;
  const h = largo * 0.62;
  const punte = [P(decimo(x - m), decimo(yBase)), P(decimo(x - m), decimo(yBase - h)), P(decimo(x - m * 0.5), decimo(yBase - h * 0.45)),
    P(x, decimo(yBase - h)), P(decimo(x + m * 0.5), decimo(yBase - h * 0.45)), P(decimo(x + m), decimo(yBase - h)), P(decimo(x + m), decimo(yBase))];
  return [
    { t: 'poly', punti: punte, riempi: 'pienoOcra', bordo: tinta, spessore: 1.2, chiusa: true },
    ...[-m, 0, m].map((dx): Prim => ({ t: 'cerchio', c: P(decimo(x + dx), decimo(yBase - h - 1.6)), r: 1.6, riempi: tinta, bordo: tinta, spessore: 0.8 })),
  ];
}

// Un'urna per le schede, con la fessura e una scheda che sta entrando.
// (x, yBase) è il centro del lato in basso.
export function urna(x: number, yBase: number, largo: number, tinta: Tinta = 'blu'): Prim[] {
  const m = largo / 2;
  const alto = largo * 0.78;
  const cima = yBase - alto;
  return [
    rett(x - largo * 0.18, cima - largo * 0.32, x + largo * 0.18, cima + 1, 'pieno', tinta, 1),
    { t: 'linea', da: P(decimo(x - largo * 0.1), decimo(cima - largo * 0.2)), a: P(decimo(x + largo * 0.1), decimo(cima - largo * 0.2)), tinta, spessore: 0.8 },
    rett(x - m, cima, x + m, yBase, 'pieno', tinta, 1.3),
    { t: 'linea', da: P(decimo(x - largo * 0.24), decimo(cima + 4)), a: P(decimo(x + largo * 0.24), decimo(cima + 4)), tinta, spessore: 2 },
  ];
}

// Un foglio di firme: le righe con gli scarabocchi delle firme.
// (x0, y0) è l'angolo in alto a sinistra.
export function foglioFirme(x0: number, y0: number, largo: number, alto: number, righe: number, tinta: Tinta = 'blu'): Prim[] {
  if (!Number.isInteger(righe) || righe < 1) throw new Error('un foglio di firme ha almeno una riga');
  const passo = (alto - 6) / righe;
  const linee: string[] = [];
  const firme: string[] = [];
  for (let i = 0; i < righe; i++) {
    const y = y0 + 5 + passo * (i + 0.75);
    linee.push(`M ${decimo(x0 + 4)} ${decimo(y)} H ${decimo(x0 + largo - 4)}`);
    const a = x0 + 6;
    const b = x0 + 6 + (largo - 14) * (0.55 + 0.15 * (i % 3));
    const q = (b - a) / 4;
    firme.push(`M ${decimo(a)} ${decimo(y - 1)} Q ${decimo(a + q)} ${decimo(y - passo * 0.55)} ${decimo(a + 2 * q)} ${decimo(y - 1.5)} Q ${decimo(a + 3 * q)} ${decimo(y + 0.5)} ${decimo(b)} ${decimo(y - passo * 0.45)}`);
  }
  return [
    rett(x0, y0, x0 + largo, y0 + alto, 'pieno', 'base', 1.2),
    { t: 'path', d: linee.join(' '), bordo: 'tenue', spessore: 0.7 },
    { t: 'path', d: firme.join(' '), bordo: tinta, spessore: 1 },
  ];
}

// Una scheda elettorale con caselle: « righe » caselle, la prima segnata.
export function scheda(x0: number, y0: number, largo: number, alto: number, righe: number, tinta: Tinta = 'blu'): Prim[] {
  if (!Number.isInteger(righe) || righe < 1) throw new Error('una scheda ha almeno una casella');
  const passo = (alto - 8) / righe;
  const caselle: string[] = [];
  const linee: string[] = [];
  for (let i = 0; i < righe; i++) {
    const cy = y0 + 4 + passo * (i + 0.5);
    caselle.push(`M ${decimo(x0 + 5)} ${decimo(cy - 3)} H ${decimo(x0 + 11)} V ${decimo(cy + 3)} H ${decimo(x0 + 5)} Z`);
    linee.push(`M ${decimo(x0 + 15)} ${decimo(cy)} H ${decimo(x0 + largo - 5)}`);
  }
  const prima = y0 + 4 + passo * 0.5;
  return [
    rett(x0, y0, x0 + largo, y0 + alto, 'pieno', 'base', 1.2),
    { t: 'path', d: caselle.join(' '), bordo: 'base', spessore: 0.9 },
    { t: 'path', d: linee.join(' '), bordo: 'tenue', spessore: 1.2 },
    { t: 'poly', punti: [P(decimo(x0 + 5.5), decimo(prima)), P(decimo(x0 + 7.8), decimo(prima + 2.6)), P(decimo(x0 + 12), decimo(prima - 4))], bordo: tinta, spessore: 1.6, chiusa: false },
  ];
}

// Una bandierina su un'asta: (x, yBase) è il piede dell'asta.
export function bandierina(x: number, yBase: number, alto: number, tinta: Tinta): Prim[] {
  const cima = yBase - alto;
  return [
    { t: 'linea', da: P(x, decimo(yBase)), a: P(x, decimo(cima)), tinta: 'base', spessore: 1.2 },
    rett(x, cima, x + alto * 0.62, cima + alto * 0.4, tinta, tinta, 1),
  ];
}

// Un territorio: una terra dal contorno irregolare, con il confine
// tratteggiato tutto intorno. (x, y) è il centro, « largo » la larghezza.
export function territorio(x: number, y: number, largo: number, tinta: Tinta = 'verde'): Prim[] {
  const m = largo / 2;
  const h = largo * 0.26;
  const d = `M ${decimo(x - m)} ${decimo(y + h * 0.1)} Q ${decimo(x - m * 0.9)} ${decimo(y - h * 0.9)} ${decimo(x - m * 0.35)} ${decimo(y - h * 0.75)}`
    + ` Q ${decimo(x - m * 0.05)} ${decimo(y - h * 1.25)} ${decimo(x + m * 0.4)} ${decimo(y - h * 0.85)}`
    + ` Q ${decimo(x + m * 1.05)} ${decimo(y - h * 0.7)} ${decimo(x + m)} ${decimo(y + h * 0.05)}`
    + ` Q ${decimo(x + m * 0.95)} ${decimo(y + h * 0.95)} ${decimo(x + m * 0.3)} ${decimo(y + h * 0.8)}`
    + ` Q ${decimo(x - m * 0.2)} ${decimo(y + h * 1.2)} ${decimo(x - m * 0.6)} ${decimo(y + h * 0.85)}`
    + ` Q ${decimo(x - m * 1.05)} ${decimo(y + h * 0.75)} ${decimo(x - m)} ${decimo(y + h * 0.1)} Z`;
  return [{ t: 'path', d, riempi: 'pienoVerde', bordo: tinta, spessore: 1.6, tratteggio: true }];
}
