// Gli attrezzi delle figure di economia.
//
// Due tipi di attrezzi. I conti: profitto, interesse semplice e composto,
// punto di pareggio e costo medio, prezzo di equilibrio fra la retta della
// domanda e quella dell'offerta, aumento di un prezzo, costo a rate, bilancio,
// PIL per abitante, partecipazione ai costi della cassa malati. Ogni figura li
// usa al posto dei numeri scritti a mano, così un disegno non può dire altro
// dal conto della sua lezione. E i piccoli disegni: moneta, banconota,
// salvadanaio, negozio, fabbrica, palazzo, cartellino, tazza, gelato, zaino,
// autobus, letto, bicchiere, pallone, nota, telefono, pillola, ingranaggio,
// orologio, spiga, sacco, pane, scarpa, pesce, fulmine, sasso, maglietta,
// cesto, controller.
//
// Nessun disegno di questo file usa il bianco fisso (« chiaro »): nel tema
// scuro le scritte e le linee diventano chiare e sul bianco sparirebbero.
import type { Prim, Punto, Tinta } from './figure';

const P = (x: number, y: number): Punto => ({ x, y });
const decimo = (v: number): number => Math.round(v * 10) / 10;

// ---------------------------------------------------------------------------
// I conti
// ---------------------------------------------------------------------------

// I soldi si scrivono al centesimo: 1157,625 diventa 1157,63.
export const centesimi = (v: number): number => Math.round((v + Number.EPSILON) * 100) / 100;

// Una scala lineare: un valore diventa una coordinata del disegno. Le figure
// non scrivono mai una lunghezza a mano: 900 franchi di ricavi sono lunghi
// quanto dice la scala, non quanto sembra giusto a occhio.
export function scala(v0: number, v1: number, x0: number, x1: number): (v: number) => number {
  if (v1 === v0) throw new Error('una scala ha bisogno di due valori diversi');
  return (v: number) => decimo(x0 + ((v - v0) * (x1 - x0)) / (v1 - v0));
}

function controllaTasso(tasso: number): void {
  if (!(tasso > 0 && tasso < 1)) throw new Error(`il tasso si scrive in forma decimale (4% è 0,04), non ${tasso}`);
}

// Il profitto: ricavi meno costi. Se è negativo è una perdita.
export function profitto(ricavi: number, costi: number): number {
  if (!(ricavi >= 0 && costi >= 0)) throw new Error('ricavi e costi non sono mai negativi');
  return ricavi - costi;
}

// L'interesse semplice, I = C · i · t: si calcola sempre sul capitale iniziale.
export function interesseSemplice(capitale: number, tasso: number, anni: number): number {
  controllaTasso(tasso);
  if (!(capitale > 0 && anni >= 0)) throw new Error('capitale positivo, tempo in anni non negativo');
  return centesimi(capitale * tasso * anni);
}

// Il capitale anno per anno, dall'anno 0 all'ultimo compreso. Con l'interesse
// semplice ogni anno si aggiunge la stessa somma; con quello composto gli
// interessi dell'anno entrano nel capitale e l'anno dopo producono interessi.
export function capitaliSemplici(capitale: number, tasso: number, anni: number): number[] {
  controllaTasso(tasso);
  if (!Number.isInteger(anni) || anni < 0) throw new Error('gli anni si contano con un numero intero');
  return Array.from({ length: anni + 1 }, (_, t) => centesimi(capitale + capitale * tasso * t));
}
export function capitaliComposti(capitale: number, tasso: number, anni: number): number[] {
  controllaTasso(tasso);
  if (!Number.isInteger(anni) || anni < 0) throw new Error('gli anni si contano con un numero intero');
  const out = [capitale];
  // Niente arrotondamenti a metà strada: il conto vero è C · (1 + i)^t, e
  // si arrotonda solo il numero che si scrive.
  for (let t = 1; t <= anni; t++) out.push(out[t - 1] * (1 + tasso));
  return out;
}

// Il punto di pareggio: ogni pezzo venduto lascia « prezzo − costo del pezzo »
// per coprire i costi fissi.
export function pareggio(costiFissi: number, costoUnitario: number, prezzo: number): number {
  if (!(prezzo > costoUnitario)) throw new Error('se il prezzo non supera il costo di un pezzo, il pareggio non arriva mai');
  if (!(costiFissi >= 0)) throw new Error('i costi fissi non sono negativi');
  return costiFissi / (prezzo - costoUnitario);
}
export function costoTotale(costiFissi: number, costoUnitario: number, quantita: number): number {
  if (!(quantita >= 0)) throw new Error('la quantità prodotta non è negativa');
  return costiFissi + costoUnitario * quantita;
}
export function costoMedio(costiFissi: number, costoUnitario: number, quantita: number): number {
  if (!(quantita > 0)) throw new Error('il costo medio si calcola su almeno un pezzo');
  return costoTotale(costiFissi, costoUnitario, quantita) / quantita;
}

// Una retta del prezzo in funzione della quantità: p = p0 + pendenza · q.
// La domanda scende (pendenza negativa), l'offerta sale (pendenza positiva).
export type Retta = { p0: number; pendenza: number };
export function prezzoAllaQuantita(r: Retta, quantita: number): number {
  return r.p0 + r.pendenza * quantita;
}
export function quantitaAlPrezzo(r: Retta, prezzo: number): number {
  if (r.pendenza === 0) throw new Error('una retta piatta dà la stessa quantità a ogni prezzo');
  return (prezzo - r.p0) / r.pendenza;
}
export function equilibrio(domanda: Retta, offerta: Retta): { q: number; p: number } {
  if (!(domanda.pendenza < 0)) throw new Error('la domanda scende quando il prezzo sale');
  if (!(offerta.pendenza > 0)) throw new Error('l’offerta sale quando il prezzo sale');
  const q = (domanda.p0 - offerta.p0) / (offerta.pendenza - domanda.pendenza);
  if (!(q > 0)) throw new Error('domanda e offerta non si incontrano a una quantità positiva');
  return { q, p: prezzoAllaQuantita(domanda, q) };
}
// Un raccolto ridotto: a ogni prezzo si offre solo una parte di prima (metà
// del raccolto, metà delle patate offerte), quindi la retta diventa più ripida.
export function offertaRidotta(offerta: Retta, parte: number): Retta {
  if (!(parte > 0 && parte < 1)) throw new Error('una riduzione è una parte fra 0 e 1');
  return { p0: offerta.p0, pendenza: offerta.pendenza / parte };
}

// Un prezzo dopo un aumento in percentuale: 4 franchi + 5% = 4,20.
export function conAumento(prezzo: number, tasso: number): number {
  controllaTasso(tasso);
  return centesimi(prezzo * (1 + tasso));
}

// Quanto si spende pagando a rate.
export function costoARate(numeroRate: number, rata: number): number {
  if (!Number.isInteger(numeroRate) || numeroRate < 1) throw new Error('le rate si contano con un numero intero');
  if (!(rata > 0)) throw new Error('una rata è positiva');
  return numeroRate * rata;
}

// Entrate meno uscite: positivo è attivo, negativo è passivo.
export const bilancio = (entrate: number, uscite: number): number => entrate - uscite;

// Lordo meno trattenute uguale netto.
export function netto(lordo: number, trattenute: number): number {
  if (!(trattenute >= 0 && trattenute <= lordo)) throw new Error('le trattenute stanno fra zero e il salario lordo');
  return lordo - trattenute;
}

// Il PIL diviso per gli abitanti.
export function perAbitante(pil: number, abitanti: number): number {
  if (!(abitanti > 0)) throw new Error('un paese ha almeno un abitante');
  return pil / abitanti;
}

// La parte delle spese mediche di un anno che paga l'assicurato: prima la
// franchigia intera, poi una quota del resto fino a un tetto (UFSP: 300
// franchi, 10%, 700 franchi all'anno per un adulto). Il resto lo paga la cassa.
export function partecipazione(spese: number, franchigia: number, quota: number, tetto: number): { franchigia: number; quota: number; cassa: number } {
  if (!(spese >= 0 && franchigia >= 0 && tetto >= 0)) throw new Error('spese, franchigia e tetto non sono negativi');
  controllaTasso(quota);
  const f = Math.min(spese, franchigia);
  const q = centesimi(Math.min((spese - f) * quota, tetto));
  return { franchigia: f, quota: q, cassa: centesimi(spese - f - q) };
}

// ---------------------------------------------------------------------------
// I piccoli disegni
// ---------------------------------------------------------------------------

const rett = (x0: number, y0: number, x1: number, y1: number, riempi: Tinta | undefined, bordo: Tinta | undefined, spessore = 1): Prim => ({
  t: 'poly', punti: [P(decimo(x0), decimo(y0)), P(decimo(x1), decimo(y0)), P(decimo(x1), decimo(y1)), P(decimo(x0), decimo(y1))], riempi, bordo, spessore: bordo ? spessore : 0, chiusa: true,
});

// Una moneta vista di fronte: un disco ocra con un anello inciso.
export function moneta(c: Punto, r: number): Prim[] {
  return [
    { t: 'cerchio', c, r, riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.2 },
    { t: 'cerchio', c, r: decimo(r * 0.62), bordo: 'ocra', spessore: 0.8 },
  ];
}

// Una pila di monete viste di lato, dalla base in su.
export function pilaMonete(x: number, yBase: number, n: number, largo = 20): Prim[] {
  if (!Number.isInteger(n) || n < 1) throw new Error('una pila ha almeno una moneta');
  const out: Prim[] = [];
  for (let i = 0; i < n; i++) {
    const y = decimo(yBase - 3 - i * 4.5);
    out.push({ t: 'ellisse', c: P(x, y), rx: decimo(largo / 2), ry: 3, riempi: 'pienoOcra', bordo: 'ocra', spessore: 1 });
  }
  return out;
}

// Una banconota: un rettangolo verde chiaro con un ovale e, se c'è, il valore.
export function banconota(x0: number, y0: number, w: number, h: number, valore = ''): Prim[] {
  const out: Prim[] = [
    rett(x0, y0, x0 + w, y0 + h, 'pienoVerde', 'verde', 1.2),
    { t: 'ellisse', c: P(decimo(x0 + w * 0.3), decimo(y0 + h / 2)), rx: decimo(h * 0.28), ry: decimo(h * 0.3), bordo: 'verde', spessore: 0.9 },
  ];
  if (valore) out.push({ t: 'testo', p: P(decimo(x0 + w * 0.7), decimo(y0 + h / 2)), testo: valore, corpo: decimo(h * 0.5), peso: 'forte', tinta: 'verde', ancora: 'mezzo' });
  return out;
}

// Un salvadanaio a maialino che guarda a destra: corpo, orecchio, muso,
// zampe e la fessura per le monete.
export function salvadanaio(c: Punto, largo: number): Prim[] {
  const rx = decimo(largo / 2);
  const ry = decimo(largo * 0.36);
  const zampa = (dx: number): Prim => rett(c.x + dx - 2.5, c.y + ry * 0.7, c.x + dx + 2.5, c.y + ry + 4, 'pienoRosso', 'rosa', 1);
  return [
    zampa(-rx * 0.5), zampa(rx * 0.45),
    { t: 'ellisse', c, rx, ry, riempi: 'pienoRosso', bordo: 'rosa', spessore: 1.4 },
    { t: 'poly', punti: [P(decimo(c.x + rx * 0.35), decimo(c.y - ry * 0.8)), P(decimo(c.x + rx * 0.55), decimo(c.y - ry * 1.35)), P(decimo(c.x + rx * 0.7), decimo(c.y - ry * 0.6))], riempi: 'pienoRosso', bordo: 'rosa', spessore: 1, chiusa: true },
    { t: 'ellisse', c: P(decimo(c.x + rx + 2), decimo(c.y + 1)), rx: 3, ry: decimo(ry * 0.4), riempi: 'pienoRosso', bordo: 'rosa', spessore: 1 },
    { t: 'cerchio', c: P(decimo(c.x + rx * 0.62), decimo(c.y - ry * 0.25)), r: 1.3, riempi: 'base' },
    { t: 'linea', da: P(decimo(c.x - rx * 0.25), decimo(c.y - ry + 2)), a: P(decimo(c.x + rx * 0.15), decimo(c.y - ry + 2)), tinta: 'rosa', spessore: 2 },
  ];
}

// Uno o più negozi uguali: muro, tenda a strisce, vetrina e porta. (x, y) di
// ogni base è il centro del lato in basso; un negozio è largo « largo » e alto
// 0,8 volte tanto. Ogni parte (muri, tende, strisce, vetrine, porte) è un
// solo tracciato con un rettangolo per negozio: dieci negozi restano leggeri.
export function negozi(basi: Punto[], largo: number, tinta: Tinta = 'rosso'): Prim[] {
  const m = largo / 2;
  const alto = largo * 0.8;
  const r = (x0: number, y0: number, x1: number, y1: number): string => `M ${decimo(x0)} ${decimo(y0)} H ${decimo(x1)} V ${decimo(y1)} H ${decimo(x0)} Z`;
  const muri: string[] = [];
  const tende: string[] = [];
  const strisce: string[] = [];
  const vetrine: string[] = [];
  const porte: string[] = [];
  for (const b of basi) {
    const cima = b.y - alto;
    const tenda = cima + alto * 0.3;
    const s = (largo + 4) / 4;
    muri.push(r(b.x - m, cima + alto * 0.12, b.x + m, b.y));
    tende.push(r(b.x - m - 2, cima, b.x + m + 2, tenda));
    // Due strisce piene su quattro: la tenda a righe.
    strisce.push(r(b.x - m - 2, cima, b.x - m - 2 + s, tenda), r(b.x - m - 2 + 2 * s, cima, b.x - m - 2 + 3 * s, tenda));
    vetrine.push(r(b.x - m * 0.8, tenda + alto * 0.12, b.x - m * 0.05, tenda + alto * 0.42));
    porte.push(r(b.x + m * 0.2, tenda + alto * 0.12, b.x + m * 0.75, b.y));
  }
  return [
    { t: 'path', d: muri.join(' '), riempi: 'pienoOcra', bordo: 'base', spessore: 1 },
    { t: 'path', d: tende.join(' '), riempi: 'pienoRosso', bordo: tinta, spessore: 0.8 },
    { t: 'path', d: strisce.join(' '), riempi: tinta },
    { t: 'path', d: vetrine.join(' '), riempi: 'pieno', bordo: 'base', spessore: 0.8 },
    { t: 'path', d: porte.join(' '), riempi: 'grigio', bordo: 'base', spessore: 0.8 },
  ];
}
export const negozio = (x: number, yBase: number, largo: number, tinta: Tinta = 'rosso'): Prim[] => negozi([P(x, yBase)], largo, tinta);

// Una fabbrica: capannone, tetto a denti di sega e camino.
export function fabbrica(x: number, yBase: number, largo: number): Prim[] {
  const m = largo / 2;
  const muro = yBase - largo * 0.42;
  const dente = largo * 0.22;
  const punti: Punto[] = [P(decimo(x - m), decimo(muro))];
  for (let i = 0; i < 3; i++) {
    const x0 = x - m + ((largo * 0.75) * i) / 3;
    const x1 = x - m + ((largo * 0.75) * (i + 1)) / 3;
    punti.push(P(decimo(x0), decimo(muro - dente)), P(decimo(x1), decimo(muro)));
  }
  return [
    rett(x + m * 0.55, muro - largo * 0.42, x + m * 0.85, muro, 'grigio', 'base', 1),
    rett(x - m, muro, x + m, yBase, 'pieno', 'base', 1.2),
    { t: 'poly', punti, riempi: 'grigio', bordo: 'base', spessore: 1, chiusa: true },
    rett(x - m * 0.6, yBase - largo * 0.24, x - m * 0.15, yBase, 'arancio', 'base', 0.8),
  ];
}

// Un palazzo pubblico: frontone, quattro colonne e il gradino.
export function palazzo(x: number, yBase: number, largo: number): Prim[] {
  const m = largo / 2;
  const alto = largo * 0.78;
  const architrave = yBase - alto * 0.72;
  const out: Prim[] = [
    { t: 'poly', punti: [P(decimo(x - m - 2), decimo(architrave)), P(decimo(x + m + 2), decimo(architrave)), P(x, decimo(yBase - alto))], riempi: 'pieno', bordo: 'base', spessore: 1, chiusa: true },
    rett(x - m - 2, yBase - 4, x + m + 2, yBase, 'pieno', 'base', 1),
  ];
  for (let i = 0; i < 4; i++) {
    const cx = x - m + largo * (0.14 + (0.72 * i) / 3);
    out.push(rett(cx - largo * 0.06, architrave, cx + largo * 0.06, yBase - 4, 'pieno', 'base', 0.9));
  }
  return out;
}

// Un cartellino del prezzo, con la punta a sinistra e il buco per lo spago.
export function cartellino(x0: number, y0: number, largo: number, alto: number, tinta: Tinta = 'ocra'): Prim[] {
  const m = alto / 2;
  return [
    { t: 'poly', punti: [P(x0, decimo(y0 + m)), P(decimo(x0 + m), y0), P(decimo(x0 + largo), y0), P(decimo(x0 + largo), decimo(y0 + alto)), P(decimo(x0 + m), decimo(y0 + alto))], riempi: 'pienoOcra', bordo: tinta, spessore: 1.2, chiusa: true },
    { t: 'cerchio', c: P(decimo(x0 + m * 0.9), decimo(y0 + m)), r: decimo(alto * 0.1), bordo: tinta, spessore: 1 },
  ];
}

// Una tazza vista di lato, con il manico a destra e il caffè in cima.
export function tazza(x: number, yBase: number, largo: number, tinta: Tinta = 'ocra'): Prim[] {
  const m = largo / 2;
  const alto = largo * 0.8;
  const cima = yBase - alto;
  return [
    { t: 'path', d: `M ${decimo(x + m * 0.9)} ${decimo(cima + alto * 0.2)} Q ${decimo(x + m * 1.55)} ${decimo(cima + alto * 0.25)} ${decimo(x + m * 1.5)} ${decimo(cima + alto * 0.5)} Q ${decimo(x + m * 1.45)} ${decimo(cima + alto * 0.72)} ${decimo(x + m * 0.75)} ${decimo(cima + alto * 0.7)}`, bordo: 'base', spessore: 1.4 },
    { t: 'path', d: `M ${decimo(x - m)} ${decimo(cima)} L ${decimo(x + m)} ${decimo(cima)} L ${decimo(x + m * 0.8)} ${decimo(yBase - 3)} Q ${x} ${decimo(yBase + 1)} ${decimo(x - m * 0.8)} ${decimo(yBase - 3)} Z`, riempi: 'pieno', bordo: 'base', spessore: 1.2 },
    { t: 'ellisse', c: P(x, decimo(cima + 1.5)), rx: decimo(m * 0.92), ry: 1.6, riempi: tinta },
  ];
}

// Un cono gelato: la cialda e una pallina.
export function gelato(x: number, yBase: number, alto: number, pallina: Tinta = 'rosa'): Prim[] {
  const r = decimo(alto * 0.24);
  const bocca = decimo(yBase - alto * 0.62);
  return [
    { t: 'poly', punti: [P(decimo(x - r * 0.95), bocca), P(decimo(x + r * 0.95), bocca), P(x, yBase)], riempi: 'pienoOcra', bordo: 'ocra', spessore: 1, chiusa: true },
    { t: 'cerchio', c: P(x, decimo(bocca - r * 0.55)), r, riempi: pallina, bordo: pallina, spessore: 1 },
  ];
}

// Uno zaino visto di fronte: corpo, patta, tasca e maniglia.
export function zaino(c: Punto, largo: number): Prim[] {
  const m = largo / 2;
  const alto = largo * 1.25;
  const y0 = c.y - alto / 2;
  const y1 = c.y + alto / 2;
  return [
    { t: 'path', d: `M ${decimo(c.x - m * 0.4)} ${decimo(y0)} Q ${c.x} ${decimo(y0 - 7)} ${decimo(c.x + m * 0.4)} ${decimo(y0)}`, bordo: 'base', spessore: 1.6 },
    { t: 'path', d: `M ${decimo(c.x - m)} ${decimo(y1)} L ${decimo(c.x - m)} ${decimo(y0 + m * 0.7)} Q ${decimo(c.x - m)} ${decimo(y0)} ${c.x} ${decimo(y0)} Q ${decimo(c.x + m)} ${decimo(y0)} ${decimo(c.x + m)} ${decimo(y0 + m * 0.7)} L ${decimo(c.x + m)} ${decimo(y1)} Z`, riempi: 'pieno', bordo: 'blu', spessore: 1.4 },
    { t: 'path', d: `M ${decimo(c.x - m)} ${decimo(y0 + alto * 0.36)} Q ${c.x} ${decimo(y0 + alto * 0.5)} ${decimo(c.x + m)} ${decimo(y0 + alto * 0.36)}`, bordo: 'blu', spessore: 1.2 },
    rett(c.x - m * 0.55, y0 + alto * 0.62, c.x + m * 0.55, y1 - alto * 0.08, 'pieno', 'blu', 1.1),
  ];
}

// Un autobus visto di lato, che va verso destra.
export function autobus(x0: number, yBase: number, largo: number, tinta: Tinta = 'verde'): Prim[] {
  const alto = largo * 0.48;
  const cima = yBase - alto - 4;
  const out: Prim[] = [
    { t: 'path', d: `M ${decimo(x0)} ${decimo(yBase - 4)} L ${decimo(x0)} ${decimo(cima + 3)} Q ${decimo(x0)} ${decimo(cima)} ${decimo(x0 + 3)} ${decimo(cima)} L ${decimo(x0 + largo - 6)} ${decimo(cima)} Q ${decimo(x0 + largo)} ${decimo(cima)} ${decimo(x0 + largo)} ${decimo(cima + 6)} L ${decimo(x0 + largo)} ${decimo(yBase - 4)} Z`, riempi: 'pienoVerde', bordo: tinta, spessore: 1.4 },
  ];
  // Quattro finestrini e il parabrezza.
  for (let i = 0; i < 4; i++) {
    const a = x0 + 3 + i * (largo - 10) / 4.6;
    out.push(rett(a, cima + 3, a + (largo - 10) / 5.4, cima + alto * 0.48, 'pieno', 'base', 0.8));
  }
  out.push({ t: 'cerchio', c: P(decimo(x0 + largo * 0.22), decimo(yBase - 3)), r: decimo(largo * 0.08), riempi: 'grigio', bordo: 'base', spessore: 1 });
  out.push({ t: 'cerchio', c: P(decimo(x0 + largo * 0.78), decimo(yBase - 3)), r: decimo(largo * 0.08), riempi: 'grigio', bordo: 'base', spessore: 1 });
  return out;
}

// Un letto visto di lato: testiera, materasso, cuscino e coperta.
export function letto(x0: number, yBase: number, largo: number): Prim[] {
  const alto = largo * 0.5;
  return [
    rett(x0, yBase - alto, x0 + 4, yBase, 'pienoOcra', 'ocra', 1),
    rett(x0 + 4, yBase - alto * 0.45, x0 + largo, yBase - alto * 0.2, 'pieno', 'base', 1),
    { t: 'ellisse', c: P(decimo(x0 + 11), decimo(yBase - alto * 0.55)), rx: decimo(largo * 0.13), ry: decimo(alto * 0.13), riempi: 'pieno', bordo: 'base', spessore: 1 },
    rett(x0 + largo * 0.4, yBase - alto * 0.6, x0 + largo, yBase - alto * 0.45, 'pienoViola', 'viola', 1),
    { t: 'linea', da: P(decimo(x0 + largo - 1), decimo(yBase - alto * 0.2)), a: P(decimo(x0 + largo - 1), yBase), tinta: 'ocra', spessore: 2 },
  ];
}

// Un bicchiere d'acqua: un trapezio con l'acqua dentro.
export function bicchiere(x: number, yBase: number, alto: number): Prim[] {
  const w = alto * 0.62;
  return [
    { t: 'poly', punti: [P(decimo(x - w * 0.42), decimo(yBase - alto * 0.62)), P(decimo(x + w * 0.42), decimo(yBase - alto * 0.62)), P(decimo(x + w * 0.36), yBase), P(decimo(x - w * 0.36), yBase)], riempi: 'celeste', chiusa: true },
    { t: 'poly', punti: [P(decimo(x - w / 2), decimo(yBase - alto)), P(decimo(x + w / 2), decimo(yBase - alto)), P(decimo(x + w * 0.36), yBase), P(decimo(x - w * 0.36), yBase)], bordo: 'base', spessore: 1.2, chiusa: true },
  ];
}

// Un pallone: un cerchio con le cuciture.
export function pallone(c: Punto, r: number): Prim[] {
  return [
    { t: 'cerchio', c, r, riempi: 'pieno', bordo: 'base', spessore: 1.2 },
    { t: 'poly', punti: [0, 1, 2, 3, 4].map((i) => P(decimo(c.x + r * 0.42 * Math.cos(-Math.PI / 2 + (2 * Math.PI * i) / 5)), decimo(c.y + r * 0.42 * Math.sin(-Math.PI / 2 + (2 * Math.PI * i) / 5)))), riempi: 'base', chiusa: true },
  ];
}

// Una nota musicale (una croma): testa, gambo e bandierina.
export function notaMusicale(x: number, yBase: number, alto: number, tinta: Tinta = 'viola'): Prim[] {
  const r = alto * 0.2;
  const gambo = decimo(x + r * 0.95);
  return [
    { t: 'ellisse', c: P(x, decimo(yBase - r * 0.8)), rx: decimo(r * 1.15), ry: decimo(r * 0.85), riempi: tinta, bordo: tinta, spessore: 1 },
    { t: 'linea', da: P(gambo, decimo(yBase - r)), a: P(gambo, decimo(yBase - alto)), tinta, spessore: 1.6 },
    { t: 'path', d: `M ${gambo} ${decimo(yBase - alto)} Q ${decimo(gambo + r * 1.8)} ${decimo(yBase - alto * 0.75)} ${decimo(gambo + r * 1.2)} ${decimo(yBase - alto * 0.45)}`, bordo: tinta, spessore: 1.6 },
  ];
}

// Un telefono: cornice, schermo e tasto.
export function telefono(x0: number, y0: number, largo: number, alto: number): Prim[] {
  return [
    rett(x0, y0, x0 + largo, y0 + alto, 'grigio', 'base', 1.2),
    rett(x0 + 2, y0 + 4, x0 + largo - 2, y0 + alto - 6, 'pieno', 'base', 0.8),
    { t: 'cerchio', c: P(decimo(x0 + largo / 2), decimo(y0 + alto - 3)), r: 1.2, riempi: 'pieno' },
  ];
}

// Una capsula di medicinale, sdraiata: metà colorata e metà chiara.
export function pillola(c: Punto, largo: number, tinta: Tinta = 'rosso'): Prim[] {
  const r = decimo(largo * 0.22);
  const m = decimo(largo / 2 - r);
  return [
    { t: 'path', d: `M ${c.x} ${decimo(c.y - r)} L ${decimo(c.x - m)} ${decimo(c.y - r)} A ${r} ${r} 0 0 0 ${decimo(c.x - m)} ${decimo(c.y + r)} L ${c.x} ${decimo(c.y + r)} Z`, riempi: tinta, bordo: tinta, spessore: 1 },
    { t: 'path', d: `M ${c.x} ${decimo(c.y - r)} L ${decimo(c.x + m)} ${decimo(c.y - r)} A ${r} ${r} 0 0 1 ${decimo(c.x + m)} ${decimo(c.y + r)} L ${c.x} ${decimo(c.y + r)} Z`, riempi: 'pienoRosso', bordo: tinta, spessore: 1 },
  ];
}

// Un ingranaggio: una ruota dentata con il foro in mezzo.
export function ingranaggio(c: Punto, r: number, denti = 8, tinta: Tinta = 'grigio'): Prim[] {
  const punti: Punto[] = [];
  for (let i = 0; i < denti * 4; i++) {
    const a = (2 * Math.PI * i) / (denti * 4);
    const rr = i % 4 < 2 ? r : r * 0.74;
    punti.push(P(decimo(c.x + rr * Math.cos(a)), decimo(c.y + rr * Math.sin(a))));
  }
  return [
    { t: 'poly', punti, riempi: tinta, bordo: 'base', spessore: 1, chiusa: true },
    { t: 'cerchio', c, r: decimo(r * 0.3), riempi: 'sfondo', bordo: 'base', spessore: 1 },
  ];
}

// Un orologio da polso: cinturino, cassa, quadrante e lancette.
export function orologio(c: Punto, r: number): Prim[] {
  return [
    rett(c.x - r * 0.55, c.y - r * 1.9, c.x + r * 0.55, c.y + r * 1.9, 'pienoOcra', 'ocra', 1),
    { t: 'cerchio', c, r, riempi: 'pieno', bordo: 'base', spessore: 1.6 },
    { t: 'linea', da: c, a: P(c.x, decimo(c.y - r * 0.65)), tinta: 'base', spessore: 1.4 },
    { t: 'linea', da: c, a: P(decimo(c.x + r * 0.5), decimo(c.y + r * 0.2)), tinta: 'base', spessore: 1.2 },
  ];
}

// Una spiga di grano: il gambo e i chicchi a coppie.
export function spiga(x: number, yBase: number, alto: number): Prim[] {
  const out: Prim[] = [{ t: 'linea', da: P(x, yBase), a: P(x, decimo(yBase - alto * 0.9)), tinta: 'ocra', spessore: 1.4 }];
  for (let i = 0; i < 4; i++) {
    const y = decimo(yBase - alto * (0.4 + i * 0.13));
    for (const s of [-1, 1]) out.push({ t: 'ellisse', c: P(decimo(x + s * 3), y), rx: 2.4, ry: 4, riempi: 'ocra' });
  }
  out.push({ t: 'ellisse', c: P(x, decimo(yBase - alto * 0.93)), rx: 2.2, ry: 4, riempi: 'ocra' });
  return out;
}

// Un sacco di farina, legato in cima.
export function sacco(x: number, yBase: number, largo: number): Prim[] {
  const m = largo / 2;
  const alto = largo * 1.1;
  return [
    { t: 'path', d: `M ${decimo(x - m * 0.5)} ${decimo(yBase - alto)} L ${decimo(x + m * 0.5)} ${decimo(yBase - alto)} Q ${decimo(x + m * 1.15)} ${decimo(yBase - alto * 0.4)} ${decimo(x + m)} ${yBase} L ${decimo(x - m)} ${yBase} Q ${decimo(x - m * 1.15)} ${decimo(yBase - alto * 0.4)} ${decimo(x - m * 0.5)} ${decimo(yBase - alto)} Z`, riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.2 },
    { t: 'linea', da: P(decimo(x - m * 0.55), decimo(yBase - alto * 0.82)), a: P(decimo(x + m * 0.55), decimo(yBase - alto * 0.82)), tinta: 'ocra', spessore: 1.6 },
  ];
}

// Una pagnotta con i tagli.
export function pane(c: Punto, largo: number): Prim[] {
  const m = decimo(largo / 2);
  const out: Prim[] = [{ t: 'path', d: `M ${decimo(c.x - m)} ${decimo(c.y + 4)} Q ${decimo(c.x - m)} ${decimo(c.y - largo * 0.42)} ${c.x} ${decimo(c.y - largo * 0.42)} Q ${decimo(c.x + m)} ${decimo(c.y - largo * 0.42)} ${decimo(c.x + m)} ${decimo(c.y + 4)} Z`, riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.4 }];
  for (const dx of [-0.45, 0, 0.45]) out.push({ t: 'linea', da: P(decimo(c.x + dx * m - 3), decimo(c.y - 2)), a: P(decimo(c.x + dx * m + 3), decimo(c.y - largo * 0.24)), tinta: 'ocra', spessore: 1.2 });
  return out;
}

// Una scarpa vista di lato, con la punta a destra.
export function scarpa(x0: number, yBase: number, largo: number, tinta: Tinta = 'ocra'): Prim[] {
  const alto = largo * 0.45;
  return [{
    t: 'path',
    d: `M ${decimo(x0)} ${yBase} L ${decimo(x0)} ${decimo(yBase - alto)} L ${decimo(x0 + largo * 0.32)} ${decimo(yBase - alto)} Q ${decimo(x0 + largo * 0.45)} ${decimo(yBase - alto * 0.45)} ${decimo(x0 + largo * 0.78)} ${decimo(yBase - alto * 0.4)} Q ${decimo(x0 + largo)} ${decimo(yBase - alto * 0.35)} ${decimo(x0 + largo)} ${yBase} Z`,
    riempi: 'pienoOcra', bordo: tinta, spessore: 1.4,
  }];
}

// Un pesce che guarda a sinistra: corpo, coda e occhio.
export function pesce(c: Punto, largo: number, tinta: Tinta = 'celeste'): Prim[] {
  const rx = decimo(largo * 0.36);
  const ry = decimo(largo * 0.2);
  return [
    { t: 'poly', punti: [P(decimo(c.x + rx * 0.8), c.y), P(decimo(c.x + largo / 2), decimo(c.y - ry)), P(decimo(c.x + largo / 2), decimo(c.y + ry))], riempi: tinta, chiusa: true },
    { t: 'ellisse', c: P(decimo(c.x - largo * 0.1), c.y), rx, ry, riempi: tinta },
    { t: 'cerchio', c: P(decimo(c.x - largo * 0.3), decimo(c.y - ry * 0.25)), r: 1.2, riempi: 'sfondo' },
  ];
}

// Un fulmine: l'energia.
export function fulmine(c: Punto, alto: number): Prim {
  const s = alto / 20;
  const p = (x: number, y: number): Punto => P(decimo(c.x + x * s), decimo(c.y + y * s));
  return { t: 'poly', punti: [p(2, -10), p(-6, 1), p(-1, 1), p(-3, 10), p(6, -2), p(1, -2), p(4, -10)], riempi: 'giallo', bordo: 'ocra', spessore: 1, chiusa: true };
}

// Un sasso: le materie prime.
export function sasso(c: Punto, largo: number): Prim {
  const s = largo / 20;
  const p = (x: number, y: number): Punto => P(decimo(c.x + x * s), decimo(c.y + y * s));
  return { t: 'poly', punti: [p(-10, 5), p(-8, -3), p(-2, -7), p(6, -5), p(10, 2), p(7, 6)], riempi: 'grigio', bordo: 'base', spessore: 1, chiusa: true };
}

// Una maglietta: i beni di consumo.
export function maglietta(c: Punto, largo: number, tinta: Tinta = 'blu'): Prim {
  const s = largo / 20;
  const p = (x: number, y: number): Punto => P(decimo(c.x + x * s), decimo(c.y + y * s));
  return { t: 'poly', punti: [p(-3, -8), p(-10, -5), p(-8, 0), p(-6, -1), p(-6, 9), p(6, 9), p(6, -1), p(8, 0), p(10, -5), p(3, -8), p(0, -6)], riempi: 'pieno', bordo: tinta, spessore: 1.2, chiusa: true };
}

// Un cesto della spesa: il paniere.
export function cesto(x: number, yBase: number, largo: number): Prim[] {
  const m = largo / 2;
  const alto = largo * 0.42;
  return [
    { t: 'path', d: `M ${decimo(x - m * 0.7)} ${decimo(yBase - alto)} Q ${x} ${decimo(yBase - alto * 2.4)} ${decimo(x + m * 0.7)} ${decimo(yBase - alto)}`, bordo: 'ocra', spessore: 2 },
    { t: 'poly', punti: [P(decimo(x - m), decimo(yBase - alto)), P(decimo(x + m), decimo(yBase - alto)), P(decimo(x + m * 0.8), yBase), P(decimo(x - m * 0.8), yBase)], riempi: 'pienoOcra', bordo: 'ocra', spessore: 1.4, chiusa: true },
    { t: 'linea', da: P(decimo(x - m * 0.9), decimo(yBase - alto * 0.5)), a: P(decimo(x + m * 0.9), decimo(yBase - alto * 0.5)), tinta: 'ocra', spessore: 1 },
  ];
}

// Il controller di un videogioco: corpo, croce e due tasti.
export function controller(c: Punto, largo: number, tinta: Tinta = 'blu'): Prim[] {
  const m = decimo(largo / 2);
  const h = decimo(largo * 0.3);
  return [
    { t: 'path', d: `M ${decimo(c.x - m + h)} ${decimo(c.y - h)} L ${decimo(c.x + m - h)} ${decimo(c.y - h)} A ${h} ${h} 0 0 1 ${decimo(c.x + m - h)} ${decimo(c.y + h)} L ${decimo(c.x - m + h)} ${decimo(c.y + h)} A ${h} ${h} 0 0 1 ${decimo(c.x - m + h)} ${decimo(c.y - h)} Z`, riempi: 'pieno', bordo: tinta, spessore: 1.4 },
    { t: 'linea', da: P(decimo(c.x - m * 0.72), c.y), a: P(decimo(c.x - m * 0.32), c.y), tinta, spessore: 2 },
    { t: 'linea', da: P(decimo(c.x - m * 0.52), decimo(c.y - m * 0.2)), a: P(decimo(c.x - m * 0.52), decimo(c.y + m * 0.2)), tinta, spessore: 2 },
    { t: 'cerchio', c: P(decimo(c.x + m * 0.4), decimo(c.y - 2)), r: 1.8, riempi: 'rosso' },
    { t: 'cerchio', c: P(decimo(c.x + m * 0.62), decimo(c.y + 2)), r: 1.8, riempi: 'verde' },
  ];
}
