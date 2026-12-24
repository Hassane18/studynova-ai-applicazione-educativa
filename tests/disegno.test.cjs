// I controlli del capitolo « Disegno geometrico » (scuola media, mat-dg-*).
//
// Primo: gli attrezzi (disegno.ts), rifatti per un'altra strada: angoli misurati
// con il prodotto scalare, distanze, coordinate calcolate con il teorema del
// coseno, viste contate su una griglia di cubetti, e gli 11 sviluppi del cubo
// scritti a mano (MathWorld, « Net »).
// Secondo: ogni figura, riletta dal disegno.
// Terzo e quarto: le parole e le scritte nelle quattro lingue.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const A = require('./aiuti-figure.cjs');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const D = require(path.join(dir, 'geometry', 'disegno.js'));
const FD = require(path.join(dir, 'geometry', 'figureDisegno.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

const LINGUE = ['it', 'fr', 'de', 'en'];
const NOMI = F.nomiFigure().filter((n) => /^mat-dg-/.test(n));
const grezze = (nome) => F.figura(nome).prims;
const prims = (nome) => F.espandi(grezze(nome));
const scritta = A.scrittaDi(DICT);
const vicino = (a, b, t = 1e-9) => Math.abs(a - b) <= t;
const P = (x, y) => ({ x, y });
const dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
const uguale = (p, q, t = 1e-9) => dist(p, q) <= t;
const meno = (a, b) => P(a.x - b.x, a.y - b.y);
const scal = (u, v) => u.x * v.x + u.y * v.y;
const vett = (u, v) => u.x * v.y - u.y * v.x;
// L'angolo in v fra le direzioni verso a e verso b, in gradi (fra 0 e 180).
const angolo = (v, a, b) => {
  const u = meno(a, v); const w = meno(b, v);
  const c = scal(u, w) / (Math.hypot(u.x, u.y) * Math.hypot(w.x, w.y));
  return (Math.acos(Math.max(-1, Math.min(1, c))) * 180) / Math.PI;
};
// L'angolo fra due rette date da due punti ciascuna, fra 0 e 90.
const fraRette = (a1, b1, a2, b2) => { const g = angolo(P(0, 0), meno(b1, a1), meno(b2, a2)); return Math.min(g, 180 - g); };
// La distanza di p dalla retta per a e b.
const daRetta = (p, a, b) => Math.abs(vett(meno(b, a), meno(p, a))) / dist(a, b);
const area = (pt) => Math.abs(pt.reduce((s, p, i) => { const q = pt[(i + 1) % pt.length]; return s + p.x * q.y - q.x * p.y; }, 0)) / 2;
function casuale(seme) {
  let s = seme;
  return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
}

// ---------------------------------------------------------------------------
// Primo: gli attrezzi
// ---------------------------------------------------------------------------

test('le squadre: con una squadra o con due angoli accostati o sovrapposti si fanno i multipli di 15° fino a 180°, tranne 165°', () => {
  assert.deepEqual([...D.SQUADRE.isoscele], [45, 45, 90]);
  assert.deepEqual([...D.SQUADRE.scalena], [30, 60, 90]);
  assert.equal(D.SQUADRE.isoscele.reduce((s, a) => s + a, 0), 180);
  assert.equal(D.SQUADRE.scalena.reduce((s, a) => s + a, 0), 180);
  assert.deepEqual(D.angoliConLeSquadre(), [15, 30, 45, 60, 75, 90, 105, 120, 135, 150, 180]);
});

test('parallela e perpendicolare: la squadra che scorre e la costruzione con il compasso danno la stessa retta', () => {
  const r = casuale(3);
  for (let prova = 0; prova < 200; prova++) {
    const retta = { p: P(r() * 10 - 5, r() * 10 - 5), d: P(r() * 2 - 1, r() * 2 - 1) };
    const p = P(r() * 10 - 5, r() * 10 - 5);
    const h = daRetta(p, retta.p, P(retta.p.x + retta.d.x, retta.p.y + retta.d.y));
    if (h < 0.1) continue;
    const s = D.parallelaPer(p, retta);
    assert.ok(vicino(vett(s.d, retta.d), 0, 1e-12) && uguale(s.p, p));
    const q = D.perpendicolarePer(p, retta);
    assert.ok(vicino(scal(q.d, retta.d), 0, 1e-12) && uguale(q.p, p));
    const apertura = h + 0.5 + r() * 3;
    const k = D.perpendicolareColCompasso(p, retta, apertura);
    const raggio = () => apertura;
    // X e Y stanno sulla retta, alla stessa distanza da p; la retta QR passa per p ed è perpendicolare a r.
    for (const t of [k.X, k.Y]) assert.ok(vicino(daRetta(t, retta.p, P(retta.p.x + retta.d.x, retta.p.y + retta.d.y)), 0, 1e-9));
    assert.ok(vicino(dist(k.X, p), dist(k.Y, p), 1e-9) && vicino(dist(k.X, p), raggio(), 1e-9), 'X e Y stanno sul cerchio di centro p');
    assert.ok(vicino(daRetta(p, k.Q, k.R), 0, 1e-9), 'QR passa per p');
    assert.ok(vicino(scal(meno(k.R, k.Q), retta.d), 0, 1e-9), 'QR perpendicolare a r');
    assert.throws(() => D.perpendicolareColCompasso(p, retta, h * 0.9));
  }
});

test('trasportare un angolo: la copia misura quanto l’originale, per angoli fra 5° e 175°', () => {
  const r = casuale(7);
  for (let prova = 0; prova < 300; prova++) {
    const g = 5 + r() * 170;
    const V = P(r() * 4, r() * 4);
    const a0 = r() * 360;
    const dir = (t) => P(Math.cos((t * Math.PI) / 180), Math.sin((t * Math.PI) / 180));
    const A0 = P(V.x + 3 * dir(a0).x, V.y + 3 * dir(a0).y);
    const B0 = P(V.x + 5 * dir(a0 + g).x, V.y + 5 * dir(a0 + g).y);
    const V2 = P(10 + r() * 4, r() * 4);
    const b0 = r() * 360;
    const A2 = P(V2.x + 2 * dir(b0).x, V2.y + 2 * dir(b0).y);
    const raggio = 0.5 + r() * 2;
    for (const lato of [1, -1]) {
      const k = D.trasportaAngolo(V, A0, B0, V2, A2, raggio, lato);
      assert.ok(vicino(angolo(V2, A2, k.Q2), angolo(V, A0, B0), 1e-7), `${g}°`);
      assert.ok(vicino(dist(V2, k.Q2), raggio, 1e-9) && vicino(dist(k.P2, k.Q2), dist(k.P, k.Q), 1e-9));
      assert.equal(Math.sign(vett(meno(k.P2, V2), meno(k.Q2, V2))), lato);
    }
  }
});

test('la bisettrice: F divide l’angolo in due parti uguali, e con s = r il quadrilatero VDFE è un rombo', () => {
  const r = casuale(11);
  for (let prova = 0; prova < 300; prova++) {
    const g = 5 + r() * 170;
    const V = P(r() * 4, r() * 4);
    const a0 = r() * 360;
    const dir = (t) => P(Math.cos((t * Math.PI) / 180), Math.sin((t * Math.PI) / 180));
    const A0 = P(V.x + 4 * dir(a0).x, V.y + 4 * dir(a0).y);
    const B0 = P(V.x + 6 * dir(a0 + g).x, V.y + 6 * dir(a0 + g).y);
    const raggio = 0.5 + r() * 3;
    const s = raggio;
    const { D: Dd, E, F: Ff } = D.bisettrice(V, A0, B0, raggio, s);
    assert.ok(vicino(angolo(V, A0, Ff), g / 2, 1e-7) && vicino(angolo(V, Ff, B0), g / 2, 1e-7), `${g}°`);
    assert.ok(uguale(Ff, P(Dd.x + E.x - V.x, Dd.y + E.y - V.y), 1e-9), 'rombo');
    const de = dist(Dd, E);
    const altro = D.bisettrice(V, A0, B0, raggio, de * (0.51 + r()));
    assert.ok(vicino(angolo(V, A0, altro.F), g / 2, 1e-7), 'anche con un’altra apertura');
    assert.throws(() => D.bisettrice(V, A0, B0, raggio, de * 0.49));
  }
});

test('l’asse: P e Q distano r da A e da B, PQ taglia AB nel punto medio e ad angolo retto', () => {
  const r = casuale(13);
  for (let prova = 0; prova < 300; prova++) {
    const A0 = P(r() * 10, r() * 10); const B0 = P(r() * 10, r() * 10);
    const ab = dist(A0, B0);
    if (ab < 0.5) continue;
    const raggio = ab / 2 + 0.1 + r() * 4;
    const k = D.asse(A0, B0, raggio);
    for (const q of [k.P, k.Q]) assert.ok(vicino(dist(q, A0), raggio, 1e-9) && vicino(dist(q, B0), raggio, 1e-9));
    assert.ok(uguale(k.M, P((A0.x + B0.x) / 2, (A0.y + B0.y) / 2), 1e-9));
    assert.ok(vicino(scal(meno(k.Q, k.P), meno(B0, A0)), 0, 1e-8));
    assert.ok(vett(meno(B0, A0), meno(k.P, A0)) > 0 && vett(meno(B0, A0), meno(k.Q, A0)) < 0, 'P da una parte, Q dall’altra');
    assert.throws(() => D.asse(A0, B0, ab / 2));
  }
});

test('il triangolo dai tre lati: il terzo vertice è quello del teorema del coseno, e 3, 4, 8 o 3, 4, 7 non si chiudono', () => {
  for (let a = 1; a <= 9; a++) for (let b = 1; b <= 9; b++) for (let c = 1; c <= 9; c++) {
    const esiste = a + b > c && a + c > b && b + c > a;
    if (!esiste) { assert.throws(() => D.triangoloDaiLati(P(0, 0), P(c, 0), b, a, 1), `${a}, ${b}, ${c}`); continue; }
    const C = D.triangoloDaiLati(P(0, 0), P(c, 0), b, a, 1);
    // Con il teorema del coseno: x = b · cos(α), y = b · sin(α), cos(α) = (b² + c² − a²) / (2bc).
    const cosA = (b * b + c * c - a * a) / (2 * b * c);
    assert.ok(uguale(C, P(b * cosA, b * Math.sqrt(1 - cosA * cosA)), 1e-9), `${a}, ${b}, ${c}`);
    assert.ok(vicino(dist(C, P(c, 0)), a, 1e-9));
  }
  assert.throws(() => D.triangoloDaiLati(P(0, 0), P(8, 0), 3, 4, 1));
  assert.throws(() => D.triangoloDaiLati(P(0, 0), P(7, 0), 3, 4, 1));
});

test('l’esagono: sei passi di compasso aperto come il raggio fanno il giro esatto; una tacca sì e una no dà il triangolo equilatero', () => {
  const r = casuale(17);
  for (let prova = 0; prova < 100; prova++) {
    const O = P(r() * 10, r() * 10); const raggio = 0.5 + r() * 5; const a0 = r() * 2 * Math.PI;
    const inizio = P(O.x + raggio * Math.cos(a0), O.y + raggio * Math.sin(a0));
    for (const verso of [1, -1]) {
      const t = D.esagonoInscritto(O, raggio, inizio, verso);
      assert.equal(t.length, 6);
      t.forEach((q, k) => {
        assert.ok(vicino(dist(O, q), raggio, 1e-9));
        assert.ok(vicino(dist(q, t[(k + 1) % 6]), raggio, 1e-9), 'lato = raggio');
        // L'angolo al centro fra due tacche vicine è 60°, girando sempre dalla stessa parte.
        assert.ok(vicino(angolo(O, q, t[(k + 1) % 6]), 60, 1e-7));
        assert.equal(Math.sign(vett(meno(q, O), meno(t[(k + 1) % 6], O))), verso);
      });
      const tri = D.unaSiUnaNo(t);
      assert.equal(tri.length, 3);
      tri.forEach((q, k) => assert.ok(vicino(dist(q, tri[(k + 1) % 3]), raggio * Math.sqrt(3), 1e-9)));
    }
    assert.throws(() => D.esagonoInscritto(O, raggio, P(O.x + raggio * 1.1, O.y), 1));
  }
});

test('dividere un segmento: con qualunque semiretta i punti cadono a k/n di AB', () => {
  const r = casuale(19);
  for (let prova = 0; prova < 200; prova++) {
    const A0 = P(r() * 10, r() * 10); const B0 = P(10 + r() * 10, r() * 10);
    const n = 2 + Math.floor(r() * 8);
    const T1 = P(A0.x + r() * 2 - 1, A0.y + r() * 2 - 1);
    if (Math.abs(vett(meno(T1, A0), meno(B0, A0))) < 0.05) continue;
    const { tacche, punti } = D.dividiSegmento(A0, B0, n, T1);
    assert.equal(tacche.length, n);
    assert.equal(punti.length, n - 1);
    tacche.forEach((q, k) => assert.ok(uguale(q, P(A0.x + (k + 1) * (T1.x - A0.x), A0.y + (k + 1) * (T1.y - A0.y)), 1e-9)));
    punti.forEach((q, k) => assert.ok(uguale(q, P(A0.x + ((k + 1) / n) * (B0.x - A0.x), A0.y + ((k + 1) / n) * (B0.y - A0.y)), 1e-7), `n = ${n}`));
  }
  assert.throws(() => D.dividiSegmento(P(0, 0), P(10, 0), 1, P(1, 1)));
  assert.throws(() => D.dividiSegmento(P(0, 0), P(10, 0), 3, P(1, 0)));
});

test('le tangenti: OT è perpendicolare a PT, T sta sulla circonferenza e PT è lungo √(d² − r²)', () => {
  const r = casuale(23);
  for (let prova = 0; prova < 300; prova++) {
    const O = P(r() * 10, r() * 10); const raggio = 0.5 + r() * 3;
    const a = r() * 2 * Math.PI; const d = raggio * (1.05 + r() * 4);
    const Pp = P(O.x + d * Math.cos(a), O.y + d * Math.sin(a));
    const k = D.tangentiDaPunto(O, raggio, Pp);
    for (const T of k.T) {
      assert.ok(vicino(dist(O, T), raggio, 1e-9));
      assert.ok(vicino(scal(meno(T, O), meno(Pp, T)), 0, 1e-8), 'angolo retto in T');
      assert.ok(vicino(dist(Pp, T), k.lunghezza, 1e-9));
    }
    assert.ok(vicino(k.lunghezza ** 2 + raggio ** 2, d ** 2, 1e-8));
    assert.ok(!uguale(k.T[0], k.T[1], 1e-6));
    assert.throws(() => D.tangentiDaPunto(O, raggio, P(O.x + raggio * 0.5, O.y)));
  }
  assert.ok(vicino(D.lunghezzaTangente(10, 3), Math.sqrt(91), 1e-12));
  assert.equal(D.lunghezzaTangente(5, 3), 4);
  assert.throws(() => D.lunghezzaTangente(3, 3));
});

test('la scala: sul disegno e nella realtà, la scala da due misure, e le aree che cambiano con il quadrato', () => {
  assert.equal(D.sulDisegno(800, { disegno: 1, realta: 200 }), 4);
  assert.equal(D.nellaRealta(6, { disegno: 1, realta: 25000 }), 150000);
  assert.deepEqual(D.scalaDa(4, 800), { disegno: 1, realta: 200 });
  assert.deepEqual(D.scalaDa(30, 6), { disegno: 5, realta: 1 });
  assert.deepEqual(D.scalaDa(2.5, 1000), { disegno: 1, realta: 400 });
  assert.equal(D.eRiduzione({ disegno: 1, realta: 50 }), true);
  assert.equal(D.eRiduzione({ disegno: 5, realta: 1 }), false);
  const r = casuale(29);
  for (let prova = 0; prova < 200; prova++) {
    const s = { disegno: 1 + Math.floor(r() * 5), realta: 1 + Math.floor(r() * 500) };
    const reale = r() * 1000;
    assert.ok(vicino(D.nellaRealta(D.sulDisegno(reale, s), s), reale, 1e-9));
    // Un rettangolo w × h in scala: l'area disegnata divisa per l'area vera.
    const w = 1 + r() * 9; const h = 1 + r() * 9;
    assert.ok(vicino((D.sulDisegno(w, s) * D.sulDisegno(h, s)) / (w * h), D.fattoreAree(s), 1e-12));
  }
  assert.throws(() => D.sulDisegno(5, { disegno: 0, realta: 10 }));
});

// Le viste contate su una griglia 3D di cubetti, guardando lungo un asse.
function vistaPerScansione(cubi, asse) {
  const pieno = new Set(cubi.map((c) => c.join(',')));
  const max = [0, 1, 2].map((i) => Math.max(...cubi.map((c) => c[i])));
  const altri = [0, 1, 2].filter((i) => i !== asse);
  const fuori = [];
  for (let u = 0; u <= max[altri[0]]; u++) for (let v = 0; v <= max[altri[1]]; v++) {
    let visto = false;
    for (let w = 0; w <= max[asse] && !visto; w++) {
      const c = [0, 0, 0]; c[altri[0]] = u; c[altri[1]] = v; c[asse] = w;
      if (pieno.has(c.join(','))) visto = true;
    }
    if (visto) fuori.push([u, v]);
  }
  return fuori.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
}

test('le proiezioni: prospetto, pianta e fianco del solido di 9 cubetti, contati guardando lungo gli assi', () => {
  const C = FD.CUBETTI;
  assert.equal(C.length, 9);
  assert.deepEqual(D.prospetto(C), vistaPerScansione(C, 1));
  assert.deepEqual(D.pianta(C), vistaPerScansione(C, 2));
  assert.deepEqual(D.fianco(C), vistaPerScansione(C, 0));
  assert.deepEqual([D.prospetto(C).length, D.pianta(C).length, D.fianco(C).length], [6, 5, 5]);
  // Le facce che si vedono nel disegno in prospettiva: tante quante le caselle delle viste.
  const facce = C.map((c) => D.facceVisibili(C, c));
  // Cubetto per cubetto: una faccia si vede se dalla sua parte (davanti y − 1, sopra z + 1, a sinistra x − 1) non c'è un altro cubetto.
  const c3 = (x, y, z) => C.some((q) => q[0] === x && q[1] === y && q[2] === z);
  C.forEach(([x, y, z], i) => {
    assert.equal(facce[i].davanti, !c3(x, y - 1, z), `davanti ${x},${y},${z}`);
    assert.equal(facce[i].sopra, !c3(x, y, z + 1), `sopra ${x},${y},${z}`);
    assert.equal(facce[i].sinistra, !c3(x - 1, y, z), `sinistra ${x},${y},${z}`);
  });
  assert.equal(facce.filter((f) => f.davanti).length, 6);
  assert.equal(facce.filter((f) => f.sopra).length, 5);
  assert.equal(facce.filter((f) => f.sinistra).length, 5);
  // L'ordine del pittore: nessun cubetto viene dopo uno che sta più avanti.
  const o = D.ordinePittore(C);
  for (let i = 1; i < o.length; i++) assert.ok(o[i][1] <= o[i - 1][1]);
  assert.throws(() => D.pianta([[0, 0, 0], [0, 0, 0]]), /stesso posto/);
  assert.throws(() => D.pianta([[0, 0, 1]]), /sospeso/);
  // Altri solidi a caso, costruiti a pile: le viste coincidono con la scansione.
  const r = casuale(31);
  for (let prova = 0; prova < 50; prova++) {
    const cubi = [];
    for (let x = 0; x < 4; x++) for (let y = 0; y < 3; y++) { const h = Math.floor(r() * 4); for (let z = 0; z < h; z++) cubi.push([x, y, z]); }
    if (!cubi.length) continue;
    assert.deepEqual(D.prospetto(cubi), vistaPerScansione(cubi, 1));
    assert.deepEqual(D.pianta(cubi), vistaPerScansione(cubi, 2));
    assert.deepEqual(D.fianco(cubi), vistaPerScansione(cubi, 0));
  }
});

// Gli 11 sviluppi del cubo, scritti a mano (MathWorld, « Net »): 6 del tipo 1-4-1,
// 3 del tipo 2-3-1, uno 2-2-2 e uno 3-3. Ogni riga è una fila di caselle.
const UNDICI = [
  ['#...', '####', '#...'], ['#...', '####', '.#..'], ['#...', '####', '..#.'], ['#...', '####', '...#'],
  ['.#..', '####', '.#..'], ['.#..', '####', '..#.'],
  ['##..', '.###', '.#..'], ['##..', '.###', '..#.'], ['##..', '.###', '...#'],
  ['##..', '.##.', '..##'],
  ['###..', '..###'],
];
const celle = (righe) => righe.flatMap((riga, y) => [...riga].map((c, x) => (c === '#' ? [x, y] : null)).filter(Boolean));

test('gli sviluppi del cubo: gli 11 scritti a mano si chiudono, e sono gli unici fra i 35 esamini', () => {
  const mano = UNDICI.map(celle);
  for (const s of mano) assert.ok(D.piegaCubo(s), s.join(' '));
  const forme = new Set(mano.map(D.formaNormale));
  assert.equal(forme.size, 11, 'undici forme diverse');
  const { esamini, sviluppi } = D.esaminiESviluppi();
  assert.equal(esamini.length, 35);
  assert.equal(sviluppi.length, 11);
  assert.deepEqual(new Set(sviluppi.map(D.formaNormale)), forme);
  // Alcuni che non si chiudono: sei in fila, il rettangolo 2 × 3, quattro attorno a un vertice.
  for (const no of [['######'], ['###', '###'], ['##.', '##.', '.##'], ['#####', '#....']]) assert.equal(D.piegaCubo(celle(no)), null, no.join(' '));
  assert.equal(D.piegaCubo(celle(['#####'])), null, 'cinque caselle');
  assert.equal(D.piegaCubo(celle(['###.', '....', '.###'])), null, 'caselle staccate');
  // Ogni sviluppo che si chiude mette sotto ogni casella una faccia diversa.
  for (const s of mano) assert.equal(new Set(D.piegaCubo(s)).size, 6);
});

test('facce, vertici e spigoli: Eulero F + V − S = 2; le aree degli sviluppi di piramide e prisma', () => {
  for (const s of Object.values(D.SOLIDI)) assert.equal(s.facce + s.vertici - s.spigoli, 2);
  assert.deepEqual(D.SOLIDI.cubo, { facce: 6, vertici: 8, spigoli: 12 });
  assert.equal(D.areaSviluppoPiramide(6, 5), 36 + 60);
  assert.equal(D.areaSviluppoPrisma(6, 12, 10), 12 + 120);
  assert.throws(() => D.areaSviluppoPiramide(0, 5));
});

// ---------------------------------------------------------------------------
// Secondo: le figure rilette
// ---------------------------------------------------------------------------

const linee = (nome, tinta, op = {}) => grezze(nome).filter((q) => q.t === 'linea' && q.tinta === tinta && (op.tratteggio === undefined || !!q.tratteggio === op.tratteggio));
const poligoni = (nome, riempi) => grezze(nome).filter((q) => q.t === 'poly' && q.chiusa && q.riempi === riempi);
const puntini = (nome, tinta) => grezze(nome).filter((q) => q.t === 'cerchio' && q.riempi === tinta && q.r <= 4).map((q) => q.c);
// Gli archi (path con un solo comando A): estremi e raggio.
const archi = (nome, tinta) => grezze(nome).filter((q) => q.t === 'path' && q.bordo === tinta && /^M [\d.-]+ [\d.-]+ A /.test(q.d)).map((q) => {
  const n = q.d.match(/[\d.-]+/g).map(Number);
  return { da: P(n[0], n[1]), r: n[2], a: P(n[7], n[8]) };
});
// Un arco è del compasso puntato in c se i suoi estremi distano r da c.
const centratoIn = (k, c, t = 0.2) => vicino(dist(k.da, c), k.r, t) && vicino(dist(k.a, c), k.r, t);
const testo = (nome, t) => grezze(nome).find((q) => q.t === 'testo' && q.testo === t);

test('gli strumenti: un centimetro ogni 25 px sulla riga, le squadre con gli angoli giusti, il goniometro che segna 60°', () => {
  const S = FD.STRUMENTI;
  const tacche = grezze('mat-dg-strumenti').find((q) => q.t === 'path' && q.d.startsWith(`M ${S.riga.zero} `));
  const coppie = tacche.d.match(/M [\d.]+ [\d.]+ L [\d.]+ [\d.]+/g).map((s) => s.match(/[\d.]+/g).map(Number));
  const lunghe = coppie.filter((c) => c[3] - c[1] === 11).map((c) => c[0]);
  assert.equal(lunghe.length, 12, 'da 0 a 11 cm');
  lunghe.forEach((x, i) => assert.ok(vicino(x, S.riga.zero + i * 25, 0.05)));
  assert.equal(coppie.length, 23, 'una tacca ogni mezzo centimetro');
  for (let c = 0; c <= 10; c++) assert.ok(vicino(testo('mat-dg-strumenti', String(c)).p.x, lunghe[c], 0.05), `${c}`);
  const sq = poligoni('mat-dg-strumenti', 'pieno').filter((q) => q.punti.length === 3);
  assert.equal(sq.length, 2);
  const angoli = sq.map((q) => q.punti.map((v, i) => angolo(v, q.punti[(i + 1) % 3], q.punti[(i + 2) % 3])).sort((a, b) => a - b));
  assert.ok(angoli.some((a) => [45, 45, 90].every((g, i) => vicino(a[i], g, 0.1))), 'squadra di 45°');
  assert.ok(angoli.some((a) => [30, 60, 90].every((g, i) => vicino(a[i], g, 0.1))), 'squadra di 30° e 60°');
  const rossi = linee('mat-dg-strumenti', 'rosso');
  assert.equal(rossi.length, 2);
  assert.ok(vicino(angolo(S.gonio.C, rossi[0].a, rossi[1].a), S.gonio.misura, 0.2));
  const gradi = grezze('mat-dg-strumenti').find((q) => q.t === 'path' && q.d.startsWith(`M ${S.gonio.C.x + S.gonio.r} `));
  assert.equal(gradi.d.match(/M /g).length, 19, 'una tacca ogni 10° da 0° a 180°');
});

test('parallela e perpendicolare: la retta rossa per P è parallela a r a sinistra e perpendicolare a destra', () => {
  const [p1, p2] = puntini('mat-dg-parallele', 'rosso').sort((a, b) => a.x - b.x);
  const nere = linee('mat-dg-parallele', 'base').sort((a, b) => a.da.x - b.da.x);
  const rosse = linee('mat-dg-parallele', 'rosso').sort((a, b) => a.da.x - b.da.x);
  assert.equal(nere.length, 2); assert.equal(rosse.length, 2);
  assert.ok(vicino(fraRette(nere[0].da, nere[0].a, rosse[0].da, rosse[0].a), 0, 0.1), 'parallela');
  assert.ok(vicino(daRetta(p1, rosse[0].da, rosse[0].a), 0, 0.15), 'per P');
  assert.ok(daRetta(p1, nere[0].da, nere[0].a) > 50, 'P fuori da r');
  assert.ok(vicino(fraRette(nere[1].da, nere[1].a, rosse[1].da, rosse[1].a), 90, 0.1), 'perpendicolare');
  assert.ok(vicino(daRetta(p2, rosse[1].da, rosse[1].a), 0, 0.15), 'per P');
  // La squadra nella seconda posizione ha un lato sulla parallela: è lì che si traccia.
  const squadra = poligoni('mat-dg-parallele', 'pieno').find((q) => q.punti.every((v) => v.x < 230));
  assert.ok(squadra.punti.filter((v) => daRetta(v, rosse[0].da, rosse[0].a) < 0.2).length === 2);
});

test('il trasporto: l’angolo rosso è uguale a quello nero, e l’arco verde ha l’apertura PQ', () => {
  const { V, V2, gradi, r } = FD.ANGOLO;
  const rossa = linee('mat-dg-angolo', 'rosso')[0];
  const base2 = linee('mat-dg-angolo', 'base').find((q) => uguale(q.da, V2, 0.05));
  assert.ok(vicino(angolo(V2, base2.a, rossa.a), gradi, 0.1));
  const nere = linee('mat-dg-angolo', 'base').filter((q) => uguale(q.da, V, 0.05));
  assert.ok(vicino(angolo(V, nere[0].a, nere[1].a), gradi, 0.1));
  const pq = linee('mat-dg-angolo', 'verde')[0];
  const verde = archi('mat-dg-angolo', 'verde')[0];
  assert.ok(vicino(verde.r, dist(pq.da, pq.a), 0.15), 'apertura PQ');
  const blu = archi('mat-dg-angolo', 'blu');
  assert.ok(centratoIn(blu[0], V) && centratoIn(blu[1], V2) && vicino(blu[0].r, r, 0.05) && vicino(blu[1].r, r, 0.05));
  const P2 = puntini('mat-dg-angolo', 'blu').find((q) => q.x > V2.x);
  assert.ok(centratoIn(verde, P2), 'l’arco verde è puntato in P′');
});

test('la bisettrice: la semiretta rossa fa due angoli di 35°, e gli archi verdi sono puntati in D e in E', () => {
  const { V, gradi } = FD.BISETTRICE;
  const nere = linee('mat-dg-bisettrice', 'base');
  const rossa = linee('mat-dg-bisettrice', 'rosso')[0];
  assert.equal(nere.length, 2);
  const g1 = angolo(V, nere[0].a, rossa.a); const g2 = angolo(V, nere[1].a, rossa.a);
  assert.ok(vicino(g1, gradi / 2, 0.1) && vicino(g2, gradi / 2, 0.1), `${g1}, ${g2}`);
  const [d, e] = puntini('mat-dg-bisettrice', 'blu');
  const verdi = archi('mat-dg-bisettrice', 'verde');
  assert.equal(verdi.length, 2);
  assert.ok(verdi.some((k) => centratoIn(k, d)) && verdi.some((k) => centratoIn(k, e)));
  const f = puntini('mat-dg-bisettrice', 'rosso')[0];
  assert.ok(vicino(dist(d, f), dist(e, f), 0.15), 'F alla stessa distanza da D e da E');
  assert.ok(testo('mat-dg-bisettrice', '35°') && grezze('mat-dg-bisettrice').filter((q) => q.testo === '35°').length === 2);
});

test('l’asse: la retta rossa è perpendicolare ad AB nel punto medio, P sopra e Q sotto alla stessa distanza da A e da B', () => {
  const { A: A0, B: B0, r } = FD.ASSE;
  const rossa = linee('mat-dg-asse', 'rosso')[0];
  const ab = linee('mat-dg-asse', 'base')[0];
  assert.ok(vicino(fraRette(rossa.da, rossa.a, ab.da, ab.a), 90, 0.05));
  const M = P((A0.x + B0.x) / 2, (A0.y + B0.y) / 2);
  assert.ok(vicino(daRetta(M, rossa.da, rossa.a), 0, 0.05));
  const rossi = puntini('mat-dg-asse', 'rosso');
  const pq = rossi.filter((q) => !uguale(q, M, 0.1));
  assert.equal(pq.length, 2);
  for (const q of pq) assert.ok(vicino(dist(q, A0), r, 0.1) && vicino(dist(q, B0), r, 0.1));
  const sopra = pq.find((q) => q.y < M.y);
  const lp = testo('mat-dg-asse', 'P');
  assert.ok(dist(lp.p, sopra) < 20, 'la lettera P sta vicino al punto sopra AB');
  for (const k of archi('mat-dg-asse', 'blu')) assert.ok(centratoIn(k, A0));
  for (const k of archi('mat-dg-asse', 'verde')) assert.ok(centratoIn(k, B0));
});

test('il triangolo: i lati misurano 6, 5 e 4 volte 40 px, e le scritte stanno accanto al lato giusto', () => {
  const { cm } = FD.TRIANGOLO;
  const lato = (tinta) => { const q = linee('mat-dg-triangolo', tinta)[0]; return { q, l: dist(q.da, q.a) / cm }; };
  const ab = lato('base'); const ac = lato('blu'); const bc = lato('verde');
  assert.ok(vicino(ab.l, 6, 0.01) && vicino(ac.l, 5, 0.01) && vicino(bc.l, 4, 0.01), `${ab.l} ${ac.l} ${bc.l}`);
  for (const [t, s] of [['6 cm', ab], ['5 cm', ac], ['4 cm', bc]]) {
    const q = testo('mat-dg-triangolo', t);
    const m = P((s.q.da.x + s.q.a.x) / 2, (s.q.da.y + s.q.a.y) / 2);
    assert.ok(dist(q.p, m) < 22, t);
  }
  const C = puntini('mat-dg-triangolo', 'rosso')[0];
  assert.ok(centratoIn(archi('mat-dg-triangolo', 'blu')[0], FD.TRIANGOLO.A), 'arco di 5 cm puntato in A');
  assert.ok(vicino(archi('mat-dg-triangolo', 'blu')[0].r, 5 * cm, 0.05) && vicino(archi('mat-dg-triangolo', 'verde')[0].r, 4 * cm, 0.05));
  assert.ok(vicino(dist(C, FD.TRIANGOLO.A), 5 * cm, 0.1));
});

test('l’esagono: sei vertici rossi sulla circonferenza blu, ognuno a distanza r dal vicino', () => {
  const { O, r } = FD.ESAGONO;
  const esa = grezze('mat-dg-esagono').find((q) => q.t === 'poly' && q.bordo === 'rosso');
  assert.equal(esa.punti.length, 6);
  esa.punti.forEach((v, i) => {
    assert.ok(vicino(dist(v, O), r, 0.1));
    assert.ok(vicino(dist(v, esa.punti[(i + 1) % 6]), r, 0.15));
  });
  const verdi = archi('mat-dg-esagono', 'verde');
  assert.equal(verdi.length, 6);
  for (const k of verdi) assert.ok(vicino(k.r, r, 0.05) && esa.punti.some((v) => centratoIn(k, v)), 'ogni arco è puntato in un vertice, con apertura r');
});

test('Talete: i punti rossi dividono AB in 5 parti uguali, le tacche verdi sono uguali e le tratteggiate parallele alla blu', () => {
  const { A: A0, B: B0, n } = FD.TALETE;
  const rossi = puntini('mat-dg-talete', 'rosso').sort((a, b) => a.x - b.x);
  assert.equal(rossi.length, n - 1);
  const tutti = [A0, ...rossi, B0];
  for (let i = 1; i < tutti.length; i++) assert.ok(vicino(dist(tutti[i - 1], tutti[i]), dist(A0, B0) / n, 0.15));
  const verdi = puntini('mat-dg-talete', 'verde').sort((a, b) => a.x - b.x);
  const passi = [A0, ...verdi].slice(1).map((q, i) => dist(q, [A0, ...verdi][i]));
  for (const p of passi) assert.ok(vicino(p, passi[0], 0.15));
  const blu = linee('mat-dg-talete', 'blu')[0];
  const tratt = linee('mat-dg-talete', 'verde', { tratteggio: true });
  assert.equal(tratt.length, n - 1);
  for (const q of tratt) assert.ok(vicino(fraRette(q.da, q.a, blu.da, blu.a), 0, 0.1));
});

test('le tangenti: le rette rosse passano per P e distano r da O; i raggi ai punti di contatto sono perpendicolari', () => {
  const { O, cm, r, d } = FD.TANGENTE;
  const Pp = P(O.x + d * cm, O.y);
  const rosse = linee('mat-dg-tangente', 'rosso');
  assert.equal(rosse.length, 2);
  for (const q of rosse) {
    assert.ok(uguale(q.da, Pp, 0.05));
    assert.ok(vicino(daRetta(O, q.da, q.a), r * cm, 0.15), 'tangente');
  }
  const contatti = puntini('mat-dg-tangente', 'rosso');
  assert.equal(contatti.length, 2);
  for (const T of contatti) {
    assert.ok(vicino(angolo(T, O, Pp), 90, 0.2));
    assert.ok(vicino(dist(T, Pp) / cm, Math.sqrt(d * d - r * r), 0.01));
  }
  const thales = grezze('mat-dg-tangente').find((q) => q.t === 'cerchio' && q.bordo === 'verde');
  assert.ok(uguale(thales.c, P((O.x + Pp.x) / 2, O.y), 0.05) && vicino(thales.r, (d * cm) / 2, 0.05), 'cerchio di diametro OP');
});

test('la scala: in 1:100 la stanza è lunga il doppio che in 1:200 e ha l’area quadrupla; le scritte dicono i centimetri giusti', () => {
  const { cm } = FD.SCALA;
  const rett = poligoni('mat-dg-scala', 'pieno').sort((a, b) => area(a.punti) - area(b.punti));
  assert.equal(rett.length, 2);
  const lati = rett.map((q) => [dist(q.punti[0], q.punti[1]) / cm, dist(q.punti[1], q.punti[2]) / cm]);
  assert.deepEqual(lati, [[4, 3], [8, 6]]);
  assert.ok(vicino(area(rett[1].punti) / area(rett[0].punti), 4, 1e-9));
  for (const t of ['4 cm', '3 cm', '8 cm', '6 cm', '12 cm²', '48 cm²', '1:200', '1:100']) assert.ok(testo('mat-dg-scala', t), t);
  // 8 m in scala 1:200 sono 4 cm, in scala 1:100 sono 8 cm.
  assert.equal(D.sulDisegno(800, { disegno: 1, realta: 200 }), 4);
  assert.equal(D.sulDisegno(800, { disegno: 1, realta: 100 }), 8);
});

test('le proiezioni: le tre viste disegnate sono quelle del solido, nel metodo europeo', () => {
  const { u, prospetto: pr, fianco: fi, pianta: pi } = FD.PROIEZIONI.viste;
  const quadrati = (riempi, dove) => poligoni('mat-dg-proiezioni', riempi).filter((q) => q.punti.length === 4 && vicino(area(q.punti), u * u, 0.5) && q.punti.every(dove));
  const C = FD.CUBETTI;
  // Il prospetto: caselle [x, z] contate dal basso a sinistra.
  const vp = quadrati('pieno', (v) => v.x >= pr.x - 0.1 && v.x <= fi.x - 1).map((q) => [Math.round((Math.min(...q.punti.map((v) => v.x)) - pr.x) / u), Math.round((pr.y - Math.max(...q.punti.map((v) => v.y))) / u)]);
  assert.deepEqual(vp.sort((a, b) => a[0] - b[0] || a[1] - b[1]), vistaPerScansione(C, 1));
  // Il fianco sinistro a destra del prospetto: il fondo del solido vicino al prospetto.
  const profondo = Math.max(...C.map((c) => c[1]));
  const vf = quadrati('pienoOcra', (v) => v.x >= fi.x - 0.1).map((q) => [profondo - Math.round((Math.min(...q.punti.map((v) => v.x)) - fi.x) / u), Math.round((fi.y - Math.max(...q.punti.map((v) => v.y))) / u)]);
  assert.deepEqual(vf.sort((a, b) => a[0] - b[0] || a[1] - b[1]), vistaPerScansione(C, 0));
  // La pianta sotto il prospetto, allineata: il fondo in alto.
  const vt = quadrati('pienoVerde', (v) => v.x >= pi.x - 0.1 && v.y >= pi.y - 0.1).map((q) => [Math.round((Math.min(...q.punti.map((v) => v.x)) - pi.x) / u), profondo - Math.round((Math.min(...q.punti.map((v) => v.y)) - pi.y) / u)]);
  assert.deepEqual(vt.sort((a, b) => a[0] - b[0] || a[1] - b[1]), vistaPerScansione(C, 2));
  assert.equal(pi.x, pr.x, 'pianta e prospetto allineati in verticale');
  assert.ok(pi.y > pr.y && fi.x > pr.x && fi.y === pr.y, 'pianta sotto, fianco a destra');
  // Nel disegno in prospettiva: 6 facce davanti, 5 sopra, 5 a sinistra.
  const cav = (riempi) => poligoni('mat-dg-proiezioni', riempi).filter((q) => q.punti.every((v) => v.x < pr.x - 20)).length;
  assert.deepEqual([cav('pieno'), cav('pienoVerde'), cav('pienoOcra')], [6, 5, 5]);
});

test('gli sviluppi: la croce si chiude in un cubo, il prisma e la piramide hanno i lati che combaciano', () => {
  const { cubo, prisma, piramide } = FD.SVILUPPI;
  // Il cubo: le caselle lette dai quadrati azzurri.
  const q = poligoni('mat-dg-sviluppi', 'pieno');
  assert.equal(q.length, 6);
  const lette = q.map((p) => [Math.round((p.punti[0].x - cubo.O.x) / cubo.u), Math.round((p.punti[0].y - cubo.O.y) / cubo.u)]);
  assert.ok(new Set(UNDICI.map(celle).map(D.formaNormale)).has(D.formaNormale(lette)), 'è uno degli 11 sviluppi');
  // Le pieghe (tratteggiate) e il contorno: 5 pieghe nel cubo, 4 nel prisma e 4 nella piramide.
  const tratt = linee('mat-dg-sviluppi', 'base', { tratteggio: true });
  const fra = (a, b) => tratt.filter((s) => [s.da, s.a].every((v) => v.x >= a && v.x <= b)).length;
  assert.equal(fra(0, 160), 5); assert.equal(fra(160, 300), 4); assert.equal(fra(300, 470), 4);
  // Il prisma: 3 rettangoli e 2 triangoli equilateri con il lato uguale alla larghezza dei rettangoli.
  const verdi = poligoni('mat-dg-sviluppi', 'pienoVerde');
  const tri = verdi.filter((p) => p.punti.length === 3);
  assert.equal(tri.length, 2); assert.equal(verdi.length, 5);
  for (const t of tri) t.punti.forEach((v, i) => assert.ok(vicino(dist(v, t.punti[(i + 1) % 3]), prisma.lato, 0.15)));
  // La piramide: i lati obliqui che si incontrano piegando sono tutti uguali.
  const gialle = poligoni('mat-dg-sviluppi', 'pienoOcra').filter((p) => p.punti.length === 3);
  assert.equal(gialle.length, 4);
  const obliqui = gialle.flatMap((t) => [dist(t.punti[0], t.punti[1]), dist(t.punti[1], t.punti[2])]);
  for (const l of obliqui) assert.ok(vicino(l, obliqui[0], 0.05));
  assert.ok(vicino(obliqui[0], Math.hypot(piramide.lato / 2, piramide.apotema), 0.05));
  // L'area dello sviluppo della piramide misurata sul disegno è quella della formula.
  const tutte = poligoni('mat-dg-sviluppi', 'pienoOcra').reduce((s, p) => s + area(p.punti), 0);
  assert.ok(vicino(tutte, D.areaSviluppoPiramide(piramide.lato, piramide.apotema), 1e-6));
});

// ---------------------------------------------------------------------------
// Terzo: le parole
// ---------------------------------------------------------------------------

test('le parole: tutte le chiavi mat.dg.* nelle quattro lingue, con gli stessi numeri', () => {
  const chiavi = Object.keys(DICT.it).filter((k) => k.startsWith('mat.dg.'));
  assert.equal(chiavi.length, 29);
  for (const k of chiavi) {
    const numeri = LINGUE.map((l) => {
      assert.ok(DICT[l][k], `${k} (${l})`);
      return (DICT[l][k].match(/\d+/g) || []).sort().join(' ');
    });
    for (const n of numeri) assert.equal(n, numeri[0], k);
  }
  // Le figure usano solo chiavi che esistono.
  for (const nome of NOMI) for (const q of grezze(nome)) if (q.chiave) assert.ok(DICT.it[q.chiave], `${nome}: ${q.chiave}`);
  assert.equal(DICT.de['mat.dg.asse'], 'Mittelsenkrechte');
  assert.equal(DICT.fr['mat.dg.asse'], 'médiatrice');
  assert.equal(DICT.de['mat.dg.pianta'], 'Grundriss');
});

// ---------------------------------------------------------------------------
// Quarto: le scritte
// ---------------------------------------------------------------------------

function senza(nome, togli) {
  const out = [];
  for (const q of grezze(nome)) for (const e of F.espandi([q])) out.push(togli(e) ? { t: 'nulla' } : e);
  return out;
}
const puntino = (e) => e.t === 'cerchio' && e.r <= 6 && e.riempi && e.riempi !== 'sfondo';
// Le scritte dentro una squadra, la riga o il goniometro stanno su un riempimento chiaro: il loro
// contorno non è una linea da evitare, mentre le tacche e i lati sì.
const sfondoStrumento = (e) => e.t === 'poly' && e.chiusa && typeof e.riempi === 'string' && e.riempi.startsWith('pieno') && !e.bordo;

test('nessuna scritta si sovrappone a un’altra, in nessuna lingua', () => {
  assert.deepEqual(A.scritteSovrapposte(NOMI, prims, scritta), []);
});

test('nessuna scritta tocca una linea, un arco o un cerchio, in nessuna lingua', () => {
  assert.deepEqual(A.scritteSuiContorni(NOMI, (n) => senza(n, (e) => puntino(e) || sfondoStrumento(e)), scritta), []);
});

test('nessuna scritta sta su un colore pieno', () => {
  assert.deepEqual(A.scritteSuPieni(NOMI, prims, scritta), []);
});

test('le figure sono quelle delle lezioni, tutte registrate', () => {
  assert.deepEqual(NOMI.slice().sort(), [
    'mat-dg-angolo', 'mat-dg-asse', 'mat-dg-bisettrice', 'mat-dg-esagono', 'mat-dg-parallele', 'mat-dg-proiezioni',
    'mat-dg-scala', 'mat-dg-strumenti', 'mat-dg-sviluppi', 'mat-dg-talete', 'mat-dg-tangente', 'mat-dg-triangolo',
  ]);
});
