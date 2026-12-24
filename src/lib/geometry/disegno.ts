// Gli attrezzi del capitolo « Disegno geometrico » (scuola media): le
// costruzioni con riga, squadre e compasso, il disegno in scala, le proiezioni
// ortogonali di un solido fatto di cubetti e gli sviluppi dei solidi.
//
// Le costruzioni seguono gli Elementi di Euclide (I.9 bisettrice, I.10 asse,
// I.22 triangolo dai tre lati, I.23 trasporto di un angolo, IV.15 esagono,
// VI.9 divisione in parti uguali; la tangente con il cerchio di diametro OP,
// III.18 e III.31). Ogni punto nasce come intersezione di cerchi e rette, cioè
// come lo trova chi disegna: le intersezioni sono quelle del laboratorio di
// geometria (vec.ts), non rifatte qui.
//
// Funzioni pure, senza React: i test le rifanno per un'altra strada.
import { add, circleCircle, cross, dist, intersectLines, lineThrough, midpoint, perp, scale, sub, unit, type Line, type P } from './vec';
import { triangoloEsiste } from './geometriaEuclidea';

// ---------------------------------------------------------------------------
// Strumenti
// ---------------------------------------------------------------------------

// Gli angoli delle due squadre della scuola.
export const SQUADRE = { isoscele: [45, 45, 90], scalena: [30, 60, 90] } as const;

// Gli angoli (fra 1° e 180°) che si ottengono con una squadra sola, oppure con
// un angolo di ciascuna squadra, accostati (somma) o sovrapposti (differenza).
export function angoliConLeSquadre(): number[] {
  const a = [...new Set(SQUADRE.isoscele)];
  const b = [...new Set(SQUADRE.scalena)];
  const tutti = new Set<number>([...a, ...b]);
  for (const x of a) for (const y of b) {
    tutti.add(x + y);
    tutti.add(Math.abs(x - y));
  }
  return [...tutti].filter((g) => g > 0 && g <= 180).sort((p, q) => p - q);
}

// ---------------------------------------------------------------------------
// Scegliere fra due intersezioni
// ---------------------------------------------------------------------------

// Fra i punti dati, quello che sta dalla parte indicata della retta da a verso b:
// +1 dove il prodotto vettoriale (b − a) × (p − a) è positivo, −1 dove è negativo.
// Chi disegna sceglie così « sopra » o « sotto » il segmento, in ogni sistema di assi.
export function dallaParte(punti: P[], a: P, b: P, lato: 1 | -1): P {
  const buoni = punti.filter((p) => Math.sign(cross(sub(b, a), sub(p, a))) === lato);
  if (buoni.length !== 1) throw new Error('nessun punto, o più di uno, da quella parte');
  return buoni[0];
}

// ---------------------------------------------------------------------------
// Parallele e perpendicolari
// ---------------------------------------------------------------------------

// La parallela a r per p: con riga e squadra si fa scorrere la squadra lungo la
// riga, e la direzione del lato appoggiato su r non cambia.
export function parallelaPer(p: P, r: Line): Line {
  return { p, d: r.d };
}

// La perpendicolare a r per p: un cateto della squadra su r, l'altro per p.
export function perpendicolarePer(p: P, r: Line): Line {
  return { p, d: perp(r.d) };
}

// La stessa perpendicolare con il solo compasso (Euclide I.12, come nel laboratorio):
// un cerchio di centro p taglia r in X e Y; due cerchi di centri X e Y con raggio XY
// si tagliano in Q e R; la retta QR passa per p.
export function perpendicolareColCompasso(p: P, r: Line, raggio: number): { X: P; Y: P; Q: P; R: P } {
  const d = unit(r.d);
  const t = (p.x - r.p.x) * d.x + (p.y - r.p.y) * d.y;
  const piede = add(r.p, scale(d, t));
  const h = dist(p, piede);
  if (raggio <= h) throw new Error('il cerchio non taglia la retta');
  const mezza = Math.sqrt(raggio * raggio - h * h);
  const X = sub(piede, scale(d, mezza));
  const Y = add(piede, scale(d, mezza));
  const xy = dist(X, Y);
  const [Q, R] = circleCircle(X, xy, Y, xy);
  return { X, Y, Q, R };
}

// ---------------------------------------------------------------------------
// Trasportare un angolo (Euclide I.23)
// ---------------------------------------------------------------------------

// L'angolo AVB si copia sulla semiretta da V2 verso A2: un arco di raggio r di
// centro V taglia i lati in P e Q; lo stesso arco di centro V2 taglia la
// semiretta in P2; con apertura PQ e centro P2 si trova Q2. L'angolo A2 V2 Q2 è
// uguale ad AVB.
export function trasportaAngolo(V: P, A: P, B: P, V2: P, A2: P, r: number, lato: 1 | -1): { P: P; Q: P; P2: P; Q2: P; apertura: number } {
  const Pp = add(V, scale(unit(sub(A, V)), r));
  const Q = add(V, scale(unit(sub(B, V)), r));
  const P2 = add(V2, scale(unit(sub(A2, V2)), r));
  const apertura = dist(Pp, Q);
  const Q2 = dallaParte(circleCircle(V2, r, P2, apertura), V2, P2, lato);
  return { P: Pp, Q, P2, Q2, apertura };
}

// ---------------------------------------------------------------------------
// Bisettrice (Euclide I.9)
// ---------------------------------------------------------------------------

// Un arco di centro V e raggio r taglia i lati in D ed E; due archi di centri D
// ed E con la stessa apertura s si tagliano in F, dentro l'angolo; VF è la
// bisettrice. Con s = r il quadrilatero VDFE è un rombo.
export function bisettrice(V: P, A: P, B: P, r: number, s: number): { D: P; E: P; F: P } {
  const D = add(V, scale(unit(sub(A, V)), r));
  const E = add(V, scale(unit(sub(B, V)), r));
  if (2 * s <= dist(D, E)) throw new Error('i due archi non si incontrano');
  const punti = circleCircle(D, s, E, s);
  // Dei due punti si prende quello più lontano da V: l'altro, se esiste, sta dalla parte di V.
  const F = punti.reduce((m, p) => (dist(p, V) > dist(m, V) ? p : m));
  return { D, E, F };
}

// ---------------------------------------------------------------------------
// Asse di un segmento (Euclide I.10)
// ---------------------------------------------------------------------------

// Due cerchi di centri A e B e raggio r (più della metà di AB) si tagliano in P,
// da una parte, e in Q, dall'altra; la retta PQ è l'asse e taglia AB nel punto medio M.
export function asse(A: P, B: P, r: number): { P: P; Q: P; M: P } {
  if (2 * r <= dist(A, B)) throw new Error('con un raggio così i cerchi non si tagliano');
  const punti = circleCircle(A, r, B, r);
  const Pp = dallaParte(punti, A, B, 1);
  const Q = dallaParte(punti, A, B, -1);
  const M = intersectLines(lineThrough(Pp, Q), lineThrough(A, B));
  if (!M) throw new Error('asse parallelo al segmento');
  return { P: Pp, Q, M };
}

// ---------------------------------------------------------------------------
// Triangolo dai tre lati (Euclide I.22)
// ---------------------------------------------------------------------------

// Base AB già disegnata; C è a distanza b da A e a distanza a da B, dalla parte
// indicata. Con i nomi della scuola: a = BC, b = CA, c = AB.
export function triangoloDaiLati(A: P, B: P, b: number, a: number, lato: 1 | -1): P {
  if (!triangoloEsiste(a, b, dist(A, B))) throw new Error('con questi tre lati il triangolo non si chiude');
  return dallaParte(circleCircle(A, b, B, a), A, B, lato);
}

// ---------------------------------------------------------------------------
// Esagono regolare inscritto (Euclide IV.15)
// ---------------------------------------------------------------------------

// Con il compasso aperto come il raggio si fanno sei passi sulla circonferenza:
// ogni tacca è l'intersezione della circonferenza con il cerchio di centro la
// tacca precedente. Il verso dice da che parte si gira (+1 come la scuola: antiorario
// negli assi con la y in alto).
export function esagonoInscritto(O: P, r: number, inizio: P, verso: 1 | -1): P[] {
  if (Math.abs(dist(O, inizio) - r) > 1e-9 * Math.max(1, r)) throw new Error('il punto di partenza non sta sulla circonferenza');
  const tacche = [inizio];
  for (let k = 1; k < 6; k++) {
    const prima = tacche[k - 1];
    tacche.push(dallaParte(circleCircle(O, r, prima, r), O, prima, verso));
  }
  return tacche;
}

// Prendere una tacca sì e una no dà il triangolo equilatero inscritto.
export function unaSiUnaNo<T>(tacche: T[]): T[] {
  return tacche.filter((_, i) => i % 2 === 0);
}

// ---------------------------------------------------------------------------
// Dividere un segmento in parti uguali (Euclide VI.9, teorema di Talete)
// ---------------------------------------------------------------------------

// Da A si traccia una semiretta qualsiasi e, con il compasso fisso, si segnano n
// tacche uguali: la prima è T1. Si unisce l'ultima tacca con B e si tracciano
// le parallele per le altre: tagliano AB in n parti uguali.
export function dividiSegmento(A: P, B: P, n: number, T1: P): { tacche: P[]; punti: P[] } {
  if (!Number.isInteger(n) || n < 2) throw new Error('servono almeno due parti');
  const passo = sub(T1, A);
  if (Math.abs(cross(passo, sub(B, A))) < 1e-9) throw new Error('la semiretta non deve stare sulla retta AB');
  const tacche = Array.from({ length: n }, (_, i) => add(A, scale(passo, i + 1)));
  const ultima = tacche[n - 1];
  const direzione = sub(B, ultima);
  const ab = lineThrough(A, B);
  const punti = tacche.slice(0, n - 1).map((t) => {
    const p = intersectLines({ p: t, d: direzione }, ab);
    if (!p) throw new Error('parallela che non taglia AB');
    return p;
  });
  return { tacche, punti };
}

// ---------------------------------------------------------------------------
// Tangenti da un punto esterno
// ---------------------------------------------------------------------------

// Il cerchio di diametro OP (centro M, il punto medio) taglia la circonferenza
// nei due punti di tangenza: l'angolo OTP è retto perché sta in una
// semicirconferenza, e la tangente è perpendicolare al raggio.
export function tangentiDaPunto(O: P, r: number, Pp: P): { M: P; T: [P, P]; lunghezza: number } {
  const d = dist(O, Pp);
  if (d <= r) throw new Error('il punto deve stare fuori dalla circonferenza');
  const M = midpoint(O, Pp);
  const punti = circleCircle(M, d / 2, O, r);
  const T1 = dallaParte(punti, O, Pp, 1);
  const T2 = dallaParte(punti, O, Pp, -1);
  return { M, T: [T1, T2], lunghezza: lunghezzaTangente(d, r) };
}

// La lunghezza del segmento di tangenza PT, con Pitagora nel triangolo OTP.
export function lunghezzaTangente(d: number, r: number): number {
  if (!(r > 0) || !(d > r)) throw new Error('serve d > r > 0');
  return Math.sqrt(d * d - r * r);
}

// ---------------------------------------------------------------------------
// Scala
// ---------------------------------------------------------------------------

// Una scala « disegno : realtà », per esempio 1:50 (riduzione) o 5:1 (ingrandimento).
export type Scala = { disegno: number; realta: number };

function controlla(s: Scala): void {
  if (!(s.disegno > 0) || !(s.realta > 0)) throw new Error('una scala ha due numeri positivi');
}

// La misura sul disegno di una lunghezza vera (nella stessa unità).
export function sulDisegno(reale: number, s: Scala): number {
  controlla(s);
  return (reale * s.disegno) / s.realta;
}

// La misura vera di una lunghezza letta sul disegno (nella stessa unità).
export function nellaRealta(disegno: number, s: Scala): number {
  controlla(s);
  return (disegno * s.realta) / s.disegno;
}

function mcd(a: number, b: number): number {
  return b === 0 ? a : mcd(b, a % b);
}

// La scala ridotta ai minimi termini, dalle due misure nella stessa unità
// (accetta fino a tre decimali).
export function scalaDa(disegno: number, reale: number): Scala {
  if (!(disegno > 0) || !(reale > 0)) throw new Error('due misure positive');
  const x = Math.round(disegno * 1000);
  const y = Math.round(reale * 1000);
  const m = mcd(x, y);
  return { disegno: x / m, realta: y / m };
}

export function eRiduzione(s: Scala): boolean {
  controlla(s);
  return s.disegno < s.realta;
}

// Le lunghezze si moltiplicano per k = disegno / realtà, le aree per k².
export function fattoreAree(s: Scala): number {
  controlla(s);
  const k = s.disegno / s.realta;
  return k * k;
}

// ---------------------------------------------------------------------------
// Proiezioni ortogonali di un solido fatto di cubetti
// ---------------------------------------------------------------------------

// Un cubetto: x verso destra, y verso il fondo (lontano da chi guarda il prospetto), z in alto.
export type Cubo = [number, number, number];

function senzaDoppi(celle: [number, number][]): [number, number][] {
  const visti = new Set<string>();
  const fuori: [number, number][] = [];
  for (const c of celle) {
    const k = c.join(',');
    if (!visti.has(k)) { visti.add(k); fuori.push(c); }
  }
  return fuori.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
}

function controllaCubi(cubi: Cubo[]): void {
  const k = new Set(cubi.map((c) => c.join(',')));
  if (k.size !== cubi.length) throw new Error('due cubetti nello stesso posto');
  for (const [x, y, z] of cubi) {
    if (![x, y, z].every((v) => Number.isInteger(v) && v >= 0)) throw new Error('coordinate intere e non negative');
    if (z > 0 && !k.has([x, y, z - 1].join(','))) throw new Error('un cubetto non può stare sospeso');
  }
}

// Il prospetto (vista di fronte): le celle [x, z] che contengono almeno un cubetto.
export function prospetto(cubi: Cubo[]): [number, number][] {
  controllaCubi(cubi);
  return senzaDoppi(cubi.map(([x, , z]) => [x, z]));
}

// La pianta (vista dall'alto): le celle [x, y].
export function pianta(cubi: Cubo[]): [number, number][] {
  controllaCubi(cubi);
  return senzaDoppi(cubi.map(([x, y]) => [x, y]));
}

// Il fianco (vista da sinistra): le celle [y, z].
export function fianco(cubi: Cubo[]): [number, number][] {
  controllaCubi(cubi);
  return senzaDoppi(cubi.map(([, y, z]) => [y, z]));
}

// Le facce scoperte di un cubetto che si vedono nel disegno in prospettiva
// cavaliera che sale verso sinistra: davanti (y più piccola), sopra e a sinistra.
export function facceVisibili(cubi: Cubo[], c: Cubo): { davanti: boolean; sopra: boolean; sinistra: boolean } {
  const k = new Set(cubi.map((q) => q.join(',')));
  const [x, y, z] = c;
  return { davanti: !k.has([x, y - 1, z].join(',')), sopra: !k.has([x, y, z + 1].join(',')), sinistra: !k.has([x - 1, y, z].join(',')) };
}

// L'ordine del pittore: prima i cubetti in fondo, poi dal basso in alto, poi da destra a sinistra.
export function ordinePittore(cubi: Cubo[]): Cubo[] {
  return [...cubi].sort((p, q) => q[1] - p[1] || p[2] - q[2] || q[0] - p[0]);
}

// ---------------------------------------------------------------------------
// Sviluppi
// ---------------------------------------------------------------------------

// Una casella dello sviluppo: [colonna, riga].
export type Cella = [number, number];

type Dado = { sotto: string; sopra: string; nord: string; sud: string; est: string; ovest: string };

// Rotolare il cubo di una casella verso est, ovest, nord o sud.
function rotola(d: Dado, verso: 'est' | 'ovest' | 'nord' | 'sud'): Dado {
  switch (verso) {
    case 'est': return { ...d, sotto: d.est, est: d.sopra, sopra: d.ovest, ovest: d.sotto };
    case 'ovest': return { ...d, sotto: d.ovest, ovest: d.sopra, sopra: d.est, est: d.sotto };
    case 'nord': return { ...d, sotto: d.nord, nord: d.sopra, sopra: d.sud, sud: d.sotto };
    default: return { ...d, sotto: d.sud, sud: d.sopra, sopra: d.nord, nord: d.sotto };
  }
}

// Si fa rotolare un cubo sulle caselle dello sviluppo: se ogni casella riceve
// una faccia diversa (sempre la stessa, da qualunque parte si arrivi), lo
// sviluppo si chiude in un cubo. Restituisce la faccia di ogni casella, o null.
export function piegaCubo(celle: Cella[]): string[] | null {
  if (celle.length !== 6) return null;
  const chiave = (c: Cella) => c.join(',');
  const indice = new Map(celle.map((c, i) => [chiave(c), i] as const));
  if (indice.size !== 6) return null;
  const facce: (string | null)[] = celle.map(() => null);
  const dadi: (Dado | null)[] = celle.map(() => null);
  dadi[0] = { sotto: 'giu', sopra: 'su', nord: 'retro', sud: 'fronte', est: 'destra', ovest: 'sinistra' };
  facce[0] = 'giu';
  const coda = [0];
  const passi: [number, number, 'est' | 'ovest' | 'nord' | 'sud'][] = [[1, 0, 'est'], [-1, 0, 'ovest'], [0, -1, 'nord'], [0, 1, 'sud']];
  while (coda.length) {
    const i = coda.shift() as number;
    const [c, r] = celle[i];
    for (const [dc, dr, verso] of passi) {
      const j = indice.get(chiave([c + dc, r + dr]));
      if (j === undefined) continue;
      const nuovo = rotola(dadi[i] as Dado, verso);
      if (facce[j] === null) {
        facce[j] = nuovo.sotto;
        dadi[j] = nuovo;
        coda.push(j);
      } else if (facce[j] !== nuovo.sotto) return null;
    }
  }
  if (facce.some((f) => f === null)) return null; // caselle staccate
  if (new Set(facce).size !== 6) return null;
  return facce as string[];
}

// La forma « normale » di un insieme di caselle: spostata nell'angolo in alto a
// sinistra e scelta la più piccola fra le 8 rotazioni e riflessioni.
export function formaNormale(celle: Cella[]): string {
  const trasf: ((c: Cella) => Cella)[] = [
    ([x, y]) => [x, y], ([x, y]) => [-x, y], ([x, y]) => [x, -y], ([x, y]) => [-x, -y],
    ([x, y]) => [y, x], ([x, y]) => [-y, x], ([x, y]) => [y, -x], ([x, y]) => [-y, -x],
  ];
  const forme = trasf.map((t) => {
    const q = celle.map(t);
    const mx = Math.min(...q.map((c) => c[0]));
    const my = Math.min(...q.map((c) => c[1]));
    return q.map(([x, y]) => [x - mx, y - my] as Cella).sort((a, b) => a[1] - b[1] || a[0] - b[0]).map((c) => c.join(',')).join(' ');
  });
  return forme.sort()[0];
}

// Tutti gli esamini (forme di 6 quadratini uniti per un lato), contati una volta
// sola a meno di rotazioni e riflessioni; e quanti di loro si chiudono in un cubo.
export function esaminiESviluppi(): { esamini: Cella[][]; sviluppi: Cella[][] } {
  let livello = new Map<string, Cella[]>([['0,0', [[0, 0]]]]);
  for (let n = 2; n <= 6; n++) {
    const prossimo = new Map<string, Cella[]>();
    for (const forma of livello.values()) {
      const occupate = new Set(forma.map((c) => c.join(',')));
      for (const [x, y] of forma) {
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nuova: Cella = [x + dx, y + dy];
          if (occupate.has(nuova.join(','))) continue;
          const f = [...forma, nuova];
          const k = formaNormale(f);
          if (!prossimo.has(k)) prossimo.set(k, f);
        }
      }
    }
    livello = prossimo;
  }
  const esamini = [...livello.values()];
  return { esamini, sviluppi: esamini.filter((f) => piegaCubo(f) !== null) };
}

// Facce, vertici e spigoli dei tre solidi della lezione (e il conto di Eulero F + V − S = 2).
export const SOLIDI = {
  cubo: { facce: 6, vertici: 8, spigoli: 12 },
  prismaTriangolare: { facce: 5, vertici: 6, spigoli: 9 },
  piramideQuadrata: { facce: 5, vertici: 5, spigoli: 8 },
} as const;

// L'area dello sviluppo di una piramide a base quadrata di lato l, con le facce
// laterali di altezza a (l'apotema): l² + 4 · (l · a / 2).
export function areaSviluppoPiramide(l: number, a: number): number {
  if (!(l > 0) || !(a > 0)) throw new Error('misure positive');
  return l * l + 2 * l * a;
}

// L'area dello sviluppo di un prisma retto: due basi più il perimetro di base per l'altezza.
export function areaSviluppoPrisma(areaBase: number, perimetroBase: number, h: number): number {
  if (!(areaBase > 0) || !(perimetroBase > 0) || !(h > 0)) throw new Error('misure positive');
  return 2 * areaBase + perimetroBase * h;
}
