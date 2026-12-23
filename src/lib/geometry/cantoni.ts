// Gli attrezzi delle carte dei 26 cantoni.
//
// I confini vengono da cantoniGeo.ts (UST GEOSTAT / swisstopo, anno 2026), già
// in coordinate svizzere LV95: x verso est e y verso nord, in decimi di km a
// partire da E 2480 km, N 1070 km. Qui si leggono i tratti, si ricompongono gli
// anelli, si semplificano per la scala di una carta e si trasformano in punti
// del disegno. I vicini di un cantone non si scrivono a mano: si ricavano dai
// tratti che due cantoni hanno in comune.
import type { Punto } from './figure';
import { ARCHI, CANTONI_GEO, LAGHI_GEO, ORIGINE_KM, TRATTI_CANTONI } from './cantoniGeo';

export type PuntoKm = { e: number; n: number };

export const SIGLE = CANTONI_GEO.map((c) => c.sigla);

function geo(sigla: string) {
  const c = CANTONI_GEO.find((x) => x.sigla === sigla);
  if (!c) throw new Error(`cantone sconosciuto: ${sigla}`);
  return c;
}

// I punti di un tratto, in km LV95.
export function tratto(i: number): PuntoKm[] {
  const a = ARCHI[i < 0 ? ~i : i];
  if (!a) throw new Error(`tratto inesistente: ${i}`);
  const out: PuntoKm[] = [];
  for (let k = 0; k < a.length; k += 2) out.push({ e: ORIGINE_KM.e + a[k] / 10, n: ORIGINE_KM.n + a[k + 1] / 10 });
  return i < 0 ? out.reverse() : out;
}

// Douglas-Peucker: toglie i punti che stanno a meno di « tol » km dalla linea
// che li salta. Gli estremi restano: così un confine comune resta comune.
export function semplifica(punti: PuntoKm[], tol: number): PuntoKm[] {
  if (punti.length < 3 || tol <= 0) return punti.slice();
  const a = punti[0];
  const b = punti[punti.length - 1];
  const dx = b.e - a.e;
  const dy = b.n - a.n;
  const L = Math.hypot(dx, dy);
  let massimo = -1;
  let k = 0;
  for (let i = 1; i < punti.length - 1; i++) {
    const p = punti[i];
    const d = L > 0 ? Math.abs(dy * (p.e - a.e) - dx * (p.n - a.n)) / L : Math.hypot(p.e - a.e, p.n - a.n);
    if (d > massimo) { massimo = d; k = i; }
  }
  if (massimo <= tol) return [a, b];
  return [...semplifica(punti.slice(0, k + 1), tol).slice(0, -1), ...semplifica(punti.slice(k), tol)];
}

// Un tratto semplificato; un tratto chiuso (un'isola, un lago intero) tiene
// almeno quattro punti, perché un anello di due punti uguali non è niente.
// Si semplifica sempre nel verso in cui il tratto è scritto, poi lo si gira se
// serve: così un confine percorso in versi opposti da due cantoni resta
// esattamente la stessa linea.
export function trattoSemplice(i: number, tol: number): PuntoKm[] {
  const pts = tratto(i < 0 ? ~i : i);
  let s = semplifica(pts, tol);
  const chiuso = pts[0].e === pts[pts.length - 1].e && pts[0].n === pts[pts.length - 1].n;
  if (chiuso && s.length < 4) {
    const n = pts.length;
    s = [pts[0], pts[Math.floor(n / 3)], pts[Math.floor((2 * n) / 3)], pts[n - 1]];
  }
  return i < 0 ? s.reverse() : s;
}

// Un anello: i suoi tratti uno dopo l'altro, senza ripetere i punti di attacco.
export function anello(r: number[], tol = 0): PuntoKm[] {
  const out: PuntoKm[] = [];
  for (const i of r) {
    const pts = trattoSemplice(i, tol);
    out.push(...(out.length ? pts.slice(1) : pts));
  }
  return out.slice(0, -1);
}

export function anelliCantone(sigla: string, tol = 0): PuntoKm[][] {
  return geo(sigla).anelli.map((r) => anello(r, tol));
}

export function anelliLago(nome: string, tol = 0): PuntoKm[][] {
  const l = LAGHI_GEO.find((x) => x.nome === nome);
  if (!l) throw new Error(`lago sconosciuto: ${nome}`);
  return l.anelli.map((r) => anello(r, tol));
}

// L'area con segno di un anello (formula dell'area di Gauss, in km²).
export function areaAnello(pts: PuntoKm[]): number {
  let s = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const q = pts[(i + 1) % pts.length];
    s += p.e * q.n - q.e * p.n;
  }
  return s / 2;
}

// La superficie di un cantone: gli anelli esterni e i buchi hanno versi
// opposti, quindi basta sommare le aree con il segno.
export function superficieKm2(sigla: string): number {
  return Math.abs(anelliCantone(sigla).reduce((s, r) => s + areaAnello(r), 0));
}

// Il baricentro dell'anello più grande: un punto in mezzo al cantone, per
// scriverci la sigla (per i cantoni a forma di « C » si sceglie a mano).
export function baricentro(sigla: string): PuntoKm {
  const r = anelliCantone(sigla).reduce((a, b) => (Math.abs(areaAnello(b)) > Math.abs(areaAnello(a)) ? b : a));
  const A = areaAnello(r);
  let ce = 0;
  let cn = 0;
  for (let i = 0; i < r.length; i++) {
    const p = r[i];
    const q = r[(i + 1) % r.length];
    const f = p.e * q.n - q.e * p.n;
    ce += (p.e + q.e) * f;
    cn += (p.n + q.n) * f;
  }
  return { e: ce / (6 * A), n: cn / (6 * A) };
}

// Chi usa ogni tratto di confine: uno o due cantoni. Un tratto usato da un
// cantone solo è un confine con l'estero.
function proprietari(): Map<number, string[]> {
  const m = new Map<number, string[]>();
  for (const c of CANTONI_GEO) {
    for (const r of c.anelli) {
      for (const i of r) {
        const k = i < 0 ? ~i : i;
        const l = m.get(k) ?? [];
        if (!l.includes(c.sigla)) l.push(c.sigla);
        m.set(k, l);
      }
    }
  }
  return m;
}

// I cantoni che hanno un tratto di confine in comune con questo, in ordine di
// numero UST.
export function vicini(sigla: string): string[] {
  geo(sigla);
  const v = new Set<string>();
  for (const l of proprietari().values()) if (l.includes(sigla)) for (const s of l) if (s !== sigla) v.add(s);
  return SIGLE.filter((s) => v.has(s));
}

// La lunghezza del confine con l'estero (km, sui dati non semplificati).
export function confineEsteroKm(sigla: string): number {
  let L = 0;
  for (const [k, l] of proprietari()) {
    if (l.length === 1 && l[0] === sigla && k < TRATTI_CANTONI) {
      const pts = tratto(k);
      for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i].e - pts[i - 1].e, pts[i].n - pts[i - 1].n);
    }
  }
  return L;
}

// Il riquadro (in km) di un insieme di cantoni.
export function riquadro(sigle: string[]): { e0: number; e1: number; n0: number; n1: number } {
  let e0 = Infinity; let e1 = -Infinity; let n0 = Infinity; let n1 = -Infinity;
  for (const s of sigle) for (const r of anelliCantone(s)) for (const p of r) {
    e0 = Math.min(e0, p.e); e1 = Math.max(e1, p.e); n0 = Math.min(n0, p.n); n1 = Math.max(n1, p.n);
  }
  return { e0, e1, n0, n1 };
}

// La trasformazione da km a punti del disegno: il riquadro dato entra nel
// rettangolo (x, y, w, h) con la stessa scala in orizzontale e in verticale,
// centrato, con il nord in alto.
export function scalaCarta(r: { e0: number; e1: number; n0: number; n1: number }, x: number, y: number, w: number, h: number): { px: (p: PuntoKm) => Punto; pxKm: number } {
  const pxKm = Math.min(w / (r.e1 - r.e0), h / (r.n1 - r.n0));
  const ox = x + (w - (r.e1 - r.e0) * pxKm) / 2;
  const oy = y + (h - (r.n1 - r.n0) * pxKm) / 2;
  const t = (v: number) => Math.round(v * 10) / 10;
  return { pxKm, px: (p: PuntoKm) => ({ x: t(ox + (p.e - r.e0) * pxKm), y: t(oy + (r.n1 - p.n) * pxKm) }) };
}

// Un percorso SVG (solo comandi assoluti M e L, e Z per gli anelli chiusi).
// Dopo M i punti seguenti sono righe (L implicita): il percorso resta corto.
// Due punti uguali di fila (dopo l'arrotondamento) si scrivono una volta sola.
export function percorso(linee: Punto[][], chiuse: boolean, decimali = 1): string {
  const f = 10 ** decimali;
  const n = (v: number) => String(Math.round(v * f) / f);
  return linee
    .map((l) => l.map((p) => `${n(p.x)} ${n(p.y)}`).filter((c, i, a) => i === 0 || c !== a[i - 1]))
    .filter((l) => l.length > 1)
    .map((l) => 'M ' + l.join(' ') + (chiuse ? ' Z' : ''))
    .join(' ');
}

// Tutti i confini fra cantoni (i tratti usati da due cantoni) e il confine di
// Stato (i tratti usati da uno solo), ognuno disegnato una volta sola.
// Con « stessoGruppo » si tengono fra gli interni solo i confini fra due
// cantoni dello stesso gruppo (per esempio della stessa grande regione).
export function lineeDiConfine(tol: number, px: (p: PuntoKm) => Punto, stessoGruppo?: (a: string, b: string) => boolean): { interni: Punto[][]; esterni: Punto[][] } {
  const interni: Punto[][] = [];
  const esterni: Punto[][] = [];
  for (const [k, l] of proprietari()) {
    if (k >= TRATTI_CANTONI) continue;
    if (l.length > 1 && stessoGruppo && !stessoGruppo(l[0], l[1])) continue;
    const linea = trattoSemplice(k, tol).map(px);
    (l.length > 1 ? interni : esterni).push(linea);
  }
  return { interni, esterni };
}

export const NOMI_LAGHI = LAGHI_GEO.map((l) => l.nome);

// Il contorno di un gruppo di cantoni (una grande regione): i tratti usati da
// un solo cantone del gruppo, attaccati uno dopo l'altro. I confini interni al
// gruppo spariscono. Gli estremi dei tratti sono gli stessi nei dati e nella
// versione semplificata, quindi si attaccano in modo esatto.
export function contornoGruppo(sigle: string[], tol = 0): PuntoKm[][] {
  const conta = new Map<number, number>();
  const usi: number[] = [];
  for (const s of sigle) {
    for (const r of geo(s).anelli) {
      for (const i of r) {
        const k = i < 0 ? ~i : i;
        conta.set(k, (conta.get(k) ?? 0) + 1);
        usi.push(i);
      }
    }
  }
  const bordo = usi.filter((i) => conta.get(i < 0 ? ~i : i) === 1);
  const chiave = (p: PuntoKm) => `${p.e},${p.n}`;
  const daInizio = new Map<string, number[]>();
  for (const i of bordo) {
    const k = chiave(tratto(i)[0]);
    daInizio.set(k, [...(daInizio.get(k) ?? []), i]);
  }
  const usati = new Set<number>();
  const anelli: PuntoKm[][] = [];
  for (const primo of bordo) {
    if (usati.has(primo)) continue;
    const r: PuntoKm[] = [];
    let i: number | undefined = primo;
    while (i !== undefined && !usati.has(i)) {
      usati.add(i);
      const pts = trattoSemplice(i, tol);
      r.push(...(r.length ? pts.slice(1) : pts));
      const fine = chiave(tratto(i)[tratto(i).length - 1]);
      i = (daInizio.get(fine) ?? []).find((j) => !usati.has(j));
    }
    anelli.push(r.slice(0, -1));
  }
  return anelli;
}

// ---------------------------------------------------------------------------
// Dove scrivere una scritta sulla carta
// ---------------------------------------------------------------------------

export type Scatola = { x0: number; x1: number; y0: number; y1: number };

// Le linee come sono disegnate: percorso() arrotonda i punti ai decimali dati,
// e le scritte si misurano sulle linee vere del disegno.
export function arrotonda(linee: Punto[][], decimali = 0): Punto[][] {
  const f = 10 ** decimali;
  return linee.map((l) => l.map((p) => ({ x: Math.round(p.x * f) / f, y: Math.round(p.y * f) / f })));
}

// Un punto dentro un gruppo di anelli, con la regola pari-dispari: un buco
// (un lago chiuso, un'enclave) conta come fuori.
export function dentroAnelli(p: Punto, anelli: Punto[][]): boolean {
  let dentro = false;
  for (const r of anelli) {
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const a = r[i];
      const b = r[j];
      if ((a.y > p.y) !== (b.y > p.y) && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) dentro = !dentro;
    }
  }
  return dentro;
}

// Un segmento che entra in una scatola, anche solo in parte (Liang–Barsky).
export function segmentoInScatola(s: Scatola, a: Punto, b: Punto): boolean {
  let t0 = 0;
  let t1 = 1;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const prova = (p: number, q: number) => {
    if (p === 0) return q >= 0;
    const r = q / p;
    if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; }
    return true;
  };
  return prova(-dx, a.x - s.x0) && prova(dx, s.x1 - a.x) && prova(-dy, a.y - s.y0) && prova(dy, s.y1 - a.y);
}

export function distanzaSegmento(p: Punto, a: Punto, b: Punto): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l2 = dx * dx + dy * dy;
  const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
}

// I segmenti di un gruppo di linee; gli anelli chiusi anche dall'ultimo punto al primo.
export function segmenti(linee: Punto[][], chiuse: boolean): [Punto, Punto][] {
  const out: [Punto, Punto][] = [];
  for (const l of linee) {
    for (let i = 1; i < l.length; i++) out.push([l[i - 1], l[i]]);
    if (chiuse && l.length > 2) out.push([l[l.length - 1], l[0]]);
  }
  return out;
}

// Il centro di una scritta larga w e alta h che sta tutta dentro gli anelli e
// non tocca nessun segmento, con « aria » di margine (un segmento può portare
// la sua: una linea più spessa ne vuole di più): fra tutti i posti buoni (una
// griglia con il passo dato) quello più lontano dalle linee. Se la scritta non
// ci sta, null: allora va scritta fuori, con una lineetta. Con w = h = 0 e
// aria 0 dà il punto più « interno » del cantone, dove arriva la lineetta.
export function posaScritta(anelli: Punto[][], linee: ([Punto, Punto] | [Punto, Punto, number])[], w: number, h: number, aria: number, passo = 0.5): Punto | null {
  let x0 = Infinity; let x1 = -Infinity; let y0 = Infinity; let y1 = -Infinity;
  for (const r of anelli) for (const p of r) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
  const vicine = linee.filter(([a, b]) => Math.max(a.x, b.x) >= x0 - w && Math.min(a.x, b.x) <= x1 + w && Math.max(a.y, b.y) >= y0 - h && Math.min(a.y, b.y) <= y1 + h);
  let meglio: Punto | null = null;
  let distanza = -1;
  for (let y = Math.ceil(y0 / passo) * passo; y <= y1; y += passo) {
    for (let x = Math.ceil(x0 / passo) * passo; x <= x1; x += passo) {
      const c = { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
      if (!dentroAnelli(c, anelli)) continue;
      const scatola = (m: number) => ({ x0: c.x - w / 2 - m, x1: c.x + w / 2 + m, y0: c.y - h / 2 - m, y1: c.y + h / 2 + m });
      if (vicine.some(([a, b, m]) => segmentoInScatola(scatola(m ?? aria), a, b))) continue;
      const d = Math.min(...vicine.map(([a, b]) => distanzaSegmento(c, a, b)));
      if (d > distanza) { distanza = d; meglio = c; }
    }
  }
  return meglio;
}

// Un anello ritagliato da un rettangolo (Sutherland–Hodgman): quello che sta
// fuori dalla cornice della carta non si disegna. Serve per i laghi che
// escono dalla carta (il Lago Maggiore continua in Italia) e per i cantoni
// vicini nelle carte di un solo cantone.
export function ritaglia(punti: Punto[], s: Scatola): Punto[] {
  const lati: [(p: Punto) => boolean, (a: Punto, b: Punto) => Punto][] = [
    [(p) => p.x >= s.x0, (a, b) => ({ x: s.x0, y: a.y + ((b.y - a.y) * (s.x0 - a.x)) / (b.x - a.x) })],
    [(p) => p.x <= s.x1, (a, b) => ({ x: s.x1, y: a.y + ((b.y - a.y) * (s.x1 - a.x)) / (b.x - a.x) })],
    [(p) => p.y >= s.y0, (a, b) => ({ x: a.x + ((b.x - a.x) * (s.y0 - a.y)) / (b.y - a.y), y: s.y0 })],
    [(p) => p.y <= s.y1, (a, b) => ({ x: a.x + ((b.x - a.x) * (s.y1 - a.y)) / (b.y - a.y), y: s.y1 })],
  ];
  let out = punti;
  for (const [dentro, taglio] of lati) {
    const prima = out;
    out = [];
    for (let i = 0; i < prima.length; i++) {
      const a = prima[(i + prima.length - 1) % prima.length];
      const b = prima[i];
      if (dentro(b)) {
        if (!dentro(a)) out.push(taglio(a, b));
        out.push(b);
      } else if (dentro(a)) out.push(taglio(a, b));
    }
    if (!out.length) break;
  }
  return out;
}

// Linee che si toccano agli estremi, attaccate in catene più lunghe: ogni
// catena si scrive con un solo « M », e il disegno resta più corto. Le linee
// possono essere girate; i punti restano quelli di prima.
export function incatena(linee: Punto[][]): Punto[][] {
  const k = (p: Punto) => `${p.x},${p.y}`;
  const resto = linee.filter((l) => l.length > 1).map((l) => [...l]);
  const out: Punto[][] = [];
  while (resto.length) {
    const c = resto.shift()!;
    let cresce = true;
    while (cresce) {
      cresce = false;
      for (let i = 0; i < resto.length; i++) {
        const l = resto[i];
        const a = k(l[0]);
        const b = k(l[l.length - 1]);
        if (a === k(c[c.length - 1])) c.push(...l.slice(1));
        else if (b === k(c[c.length - 1])) c.push(...[...l].reverse().slice(1));
        else if (b === k(c[0])) c.unshift(...l.slice(0, -1));
        else if (a === k(c[0])) c.unshift(...[...l].reverse().slice(0, -1));
        else continue;
        resto.splice(i, 1);
        cresce = true;
        break;
      }
    }
    out.push(c);
  }
  return out;
}

// Dai gradi WGS84 alle coordinate svizzere LV95, in km, con le formule
// approssimate di swisstopo (« Formeln und Konstanten für die Berechnung der
// Schweizerischen schiefachsigen Zylinderprojektion », errore sotto il metro).
export function daGradi(lat: number, lon: number): PuntoKm {
  const f = (lat * 3600 - 169028.66) / 10000;
  const l = (lon * 3600 - 26782.5) / 10000;
  const e = 2600072.37 + 211455.93 * l - 10938.51 * l * f - 0.36 * l * f * f - 44.54 * l * l * l;
  const n = 1200147.07 + 308807.95 * f + 3745.25 * l * l + 76.63 * f * f - 194.56 * l * l * f + 119.79 * f * f * f;
  return { e: e / 1000, n: n / 1000 };
}

// Una linea ritagliata da un rettangolo: i pezzi che stanno dentro, uno per
// ogni tratto continuo (Liang–Barsky su ogni segmento).
export function ritagliaLinea(linea: Punto[], s: Scatola): Punto[][] {
  const out: Punto[][] = [];
  let corrente: Punto[] = [];
  const chiudi = () => { if (corrente.length > 1) out.push(corrente); corrente = []; };
  for (let i = 1; i < linea.length; i++) {
    const a = linea[i - 1];
    const b = linea[i];
    let t0 = 0;
    let t1 = 1;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    let dentro = true;
    for (const [p, q] of [[-dx, a.x - s.x0], [dx, s.x1 - a.x], [-dy, a.y - s.y0], [dy, s.y1 - a.y]]) {
      if (p === 0) { if (q < 0) { dentro = false; break; } continue; }
      const r = q / p;
      if (p < 0) { if (r > t1) { dentro = false; break; } if (r > t0) t0 = r; } else { if (r < t0) { dentro = false; break; } if (r < t1) t1 = r; }
    }
    if (!dentro) { chiudi(); continue; }
    const da = { x: a.x + t0 * dx, y: a.y + t0 * dy };
    const fino = { x: a.x + t1 * dx, y: a.y + t1 * dy };
    if (t0 > 0) chiudi();
    if (!corrente.length) corrente.push(da);
    corrente.push(fino);
    if (t1 < 1) chiudi();
  }
  chiudi();
  return out;
}

// I confini attorno a un cantone, senza i suoi: quelli fra due altri cantoni
// e il confine di Stato degli altri cantoni. Servono alla carta di un cantone,
// dove il suo contorno si disegna a parte.
export function lineeAttorno(sigla: string, tol: number, px: (p: PuntoKm) => Punto): { interni: Punto[][]; esterni: Punto[][] } {
  const interni: Punto[][] = [];
  const esterni: Punto[][] = [];
  for (const [k, l] of proprietari()) {
    if (k >= TRATTI_CANTONI || l.includes(sigla)) continue;
    (l.length > 1 ? interni : esterni).push(trattoSemplice(k, tol).map(px));
  }
  return { interni, esterni };
}
