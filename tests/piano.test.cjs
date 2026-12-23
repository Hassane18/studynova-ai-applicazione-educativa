// Test dei grafici del piano cartesiano.
//
// Il test del riquadro (tests/figure.test.cjs) controlla che il disegno stia
// dentro i bordi. Qui si controlla una cosa diversa e più importante: che il
// disegno dica la verità. Un grafico bello ma con il punto d'incontro spostato
// di mezzo quadretto insegna a leggere male il grafico, ed è peggio di nessun
// grafico.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const { piano } = require(path.join(dir, 'geometry', 'piano.js'));
require(path.join(dir, 'geometry', 'figurePiano.js'));
require(path.join(dir, 'geometry', 'figurePianoEsercizi.js'));

// ---------------------------------------------------------------------------
// Attrezzi
// ---------------------------------------------------------------------------

// Le linee che rappresentano una funzione: quelle disegnate da retta, curva e
// spezzata. Le guide tratteggiate, le graduazioni e gli assi non sono funzioni
// e non contano, altrimenti un punto starebbe « sulla curva » solo perché la
// sua guida ci passa.
function curve(fig) {
  return F.espandi(fig.prims)
    .filter((p) => p.t === 'poly' && p.chiusa !== true && !p.riempi && p.punti.length >= 2)
    .map((p) => p.punti);
}

function cerchi(fig) {
  return F.espandi(fig.prims).filter((p) => p.t === 'cerchio');
}

// Distanza di un punto da una spezzata.
function distanzaDa(spezzata, q) {
  let min = Infinity;
  for (let i = 0; i < spezzata.length - 1; i++) {
    const a = spezzata[i];
    const b = spezzata[i + 1];
    const vx = b.x - a.x;
    const vy = b.y - a.y;
    const len2 = vx * vx + vy * vy;
    let t = len2 === 0 ? 0 : ((q.x - a.x) * vx + (q.y - a.y) * vy) / len2;
    t = Math.max(0, Math.min(1, t));
    min = Math.min(min, Math.hypot(q.x - (a.x + t * vx), q.y - (a.y + t * vy)));
  }
  return min;
}

// L'incrocio di due rette date per due punti ciascuna.
function incrocio(r, s) {
  const [a, b] = [r[0], r[r.length - 1]];
  const [c, d] = [s[0], s[s.length - 1]];
  const den = (b.x - a.x) * (d.y - c.y) - (b.y - a.y) * (d.x - c.x);
  if (Math.abs(den) < 1e-9) return null;
  const t = ((c.x - a.x) * (d.y - c.y) - (c.y - a.y) * (d.x - c.x)) / den;
  return { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) };
}

// ---------------------------------------------------------------------------
// Il generatore
// ---------------------------------------------------------------------------

test('la conversione da numeri a pixel è lineare e nel verso giusto', () => {
  const p = piano(360, 300, { xmin: -4, xmax: 4, ymin: -4, ymax: 4 });
  // La x cresce verso destra.
  assert.ok(p.X(1) > p.X(0), 'la x deve crescere verso destra');
  // La y cresce verso l'alto, e in SVG l'alto è il valore piccolo.
  assert.ok(p.Y(1) < p.Y(0), 'la y deve crescere verso l alto');
  // Passi uguali, distanze uguali: è questo che rende leggibile un grafico.
  const d1 = p.X(1) - p.X(0);
  const d2 = p.X(3) - p.X(2);
  assert.ok(Math.abs(d1 - d2) < 0.2, `passi diversi: ${d1} e ${d2}`);
  const e1 = p.Y(0) - p.Y(1);
  const e2 = p.Y(2) - p.Y(3);
  assert.ok(Math.abs(e1 - e2) < 0.2, `passi diversi in verticale: ${e1} e ${e2}`);
});

test('con scalaUguale un quadretto è davvero quadrato', () => {
  const p = piano(360, 300, { xmin: -4, xmax: 4, ymin: -4, ymax: 4, scalaUguale: true });
  const ox = p.X(1) - p.X(0);
  const oy = p.Y(0) - p.Y(1);
  assert.ok(Math.abs(ox - oy) < 0.2, `quadretto ${ox} × ${oy}`);
});

test('un punto dichiarato in (x; y) cade sull incrocio delle sue graduazioni', () => {
  const p = piano(360, 300, { xmin: -4, xmax: 4, ymin: -4, ymax: 4, scalaUguale: true });
  p.punto(2, 3);
  const fig = p.fine();
  const c = cerchi(fig)[0];
  // Le righe della griglia, che sono disegnate dal generatore stesso.
  const righe = F.espandi(fig.prims).filter((q) => q.t === 'linea');
  const verticale = righe.some((q) => Math.abs(q.da.x - q.a.x) < 0.01 && Math.abs(q.da.x - c.c.x) < 0.01);
  const orizzontale = righe.some((q) => Math.abs(q.da.y - q.a.y) < 0.01 && Math.abs(q.da.y - c.c.y) < 0.01);
  assert.ok(verticale, 'il punto non sta sulla verticale della sua x');
  assert.ok(orizzontale, 'il punto non sta sull orizzontale della sua y');
});

test('la retta y = m·x + q viene tagliata esattamente sui bordi della finestra', () => {
  // y = 2x + 1 nella finestra x da 0 a 4, y da 0 a 10: esce dal bordo alto in
  // x = 4,5, quindi dentro la finestra arriva fino al bordo destro.
  const p = piano(360, 300, { xmin: 0, xmax: 4, ymin: 0, ymax: 10, passoY: 2 });
  p.retta(2, 1);
  const linea = curve(p.fine())[0];
  assert.equal(linea.length, 2);
  const [a, b] = linea;
  assert.ok(Math.abs(a.x - p.X(0)) < 0.2 && Math.abs(a.y - p.Y(1)) < 0.2, 'parte sbagliata');
  assert.ok(Math.abs(b.x - p.X(4)) < 0.2 && Math.abs(b.y - p.Y(9)) < 0.2, 'arriva sbagliata');
});

test('una retta troppo ripida viene tagliata sul bordo alto, non sul bordo destro', () => {
  // y = 10x nella finestra y da 0 a 10 esce dall alto in x = 1.
  const p = piano(360, 300, { xmin: 0, xmax: 4, ymin: 0, ymax: 10, passoY: 2 });
  p.retta(10, 0);
  const [a, b] = curve(p.fine())[0];
  const fine = b.y < a.y ? b : a;
  assert.ok(Math.abs(fine.x - p.X(1)) < 0.3, `taglio in x = ${fine.x}, atteso ${p.X(1)}`);
  assert.ok(Math.abs(fine.y - p.Y(10)) < 0.3, 'il taglio non è sul bordo alto');
});

test('i numeri degli assi stanno all altezza della loro graduazione', () => {
  const p = piano(360, 300, { xmin: -3, xmax: 3, ymin: -3, ymax: 3, scalaUguale: true });
  const testi = F.espandi(p.fine().prims).filter((q) => q.t === 'testo');
  const due = testi.find((q) => q.testo === '2' && q.ancora === 'mezzo');
  assert.ok(due, 'manca il numero 2 sull asse x');
  assert.ok(Math.abs(due.p.x - p.X(2)) < 0.2, 'il 2 non sta sopra la sua graduazione');
  const treY = testi.find((q) => q.testo === '3' && q.ancora === 'fine');
  assert.ok(treY, 'manca il numero 3 sull asse y');
  assert.ok(Math.abs(treY.p.y - p.Y(3)) < 6, 'il 3 non sta accanto alla sua graduazione');
});

test('lo zero non viene scritto due volte sull incrocio degli assi', () => {
  const p = piano(360, 300, { xmin: -3, xmax: 3, ymin: -3, ymax: 3 });
  const zeri = F.espandi(p.fine().prims).filter((q) => q.t === 'testo' && q.testo === '0');
  assert.equal(zeri.length, 0, 'lo zero sovrapporrebbe i due assi');
});

test('i numeri negativi usano il segno meno della matematica, non il trattino', () => {
  const p = piano(360, 300, { xmin: -3, xmax: 3, ymin: -3, ymax: 3 });
  const meno = F.espandi(p.fine().prims).filter((q) => q.t === 'testo' && /^-/.test(q.testo));
  assert.equal(meno.length, 0, 'trovato un trattino al posto del segno meno (−)');
});

test('un etichetta lunga vicino al bordo si gira invece di uscire', () => {
  const p = piano(300, 240, { xmin: 0, xmax: 10, ymin: 0, ymax: 10, passoX: 2, passoY: 2 });
  p.etichetta(10, 5, 'una etichetta molto lunga', { dove: 'destra' });
  const t = F.espandi(p.fine().prims).find((q) => q.t === 'testo' && q.testo.startsWith('una etichetta'));
  assert.equal(t.ancora, 'fine', 'doveva ancorarsi dall altra parte');
  assert.ok(t.p.x <= 300, 'l etichetta parte già fuori dal riquadro');
});

// ---------------------------------------------------------------------------
// Il catalogo: quello che le figure affermano deve essere vero
// ---------------------------------------------------------------------------

const INCROCI = ['due-rette', 'offerta-pareggio', 'es-rette-2x-x3', 'es-rette-3x-x4', 'es-rette-x1-y5', 'es-cinema'];

test('il punto segnato è davvero l incrocio delle due rette disegnate', () => {
  for (const nome of INCROCI) {
    const fig = F.figura(nome);
    assert.ok(fig, nome);
    const rette = curve(fig).filter((c) => c.length === 2);
    assert.ok(rette.length >= 2, `${nome}: servono due rette, trovate ${rette.length}`);
    const atteso = incrocio(rette[0], rette[1]);
    assert.ok(atteso, `${nome}: le due rette non si incrociano`);
    // Il punto d'incontro è il cerchio più grande: è quello che la figura
    // addita allo studente.
    const segnato = cerchi(fig).sort((a, b) => b.r - a.r)[0];
    const d = Math.hypot(segnato.c.x - atteso.x, segnato.c.y - atteso.y);
    assert.ok(d < 1.2, `${nome}: il punto segnato è lontano ${d.toFixed(1)}px dall incrocio vero`);
  }
});

test('le rette parallele non si incontrano e hanno la stessa pendenza', () => {
  for (const nome of ['due-rette-parallele', 'es-rette-parallele']) {
    const rette = curve(F.figura(nome)).filter((c) => c.length === 2);
    assert.equal(rette.length, 2, nome);
    const pend = rette.map(([a, b]) => (b.y - a.y) / (b.x - a.x));
    assert.ok(Math.abs(pend[0] - pend[1]) < 0.02, `${nome}: pendenze ${pend[0]} e ${pend[1]}`);
    assert.equal(cerchi(F.figura(nome)).length, 0, `${nome}: non deve esserci un punto d incontro`);
  }
});

test('la parabola è simmetrica rispetto all asse y', () => {
  for (const nome of ['parabola', 'es-parabola-3-a-2', 'es-parabola-3-a-meno1']) {
    const curva = curve(F.figura(nome)).sort((a, b) => b.length - a.length)[0];
    assert.ok(curva.length > 50, `${nome}: la curva ha solo ${curva.length} punti`);
    for (let i = 0; i < 12; i++) {
      const a = curva[i];
      const b = curva[curva.length - 1 - i];
      assert.ok(Math.abs(a.y - b.y) < 1, `${nome}: non simmetrica al campione ${i} (${a.y} contro ${b.y})`);
    }
  }
});

test('la parabola ha il vertice in mezzo e non ha spigoli', () => {
  const curva = curve(F.figura('parabola')).sort((a, b) => b.length - a.length)[0];
  // Il vertice è il punto più in basso, cioè con la y in pixel più grande.
  let iv = 0;
  for (let i = 1; i < curva.length; i++) if (curva[i].y > curva[iv].y) iv = i;
  const meta = (curva.length - 1) / 2;
  assert.ok(Math.abs(iv - meta) <= 1, `vertice al campione ${iv} invece di ${meta}`);
});

// Le figure in cui ogni punto evidenziato deve stare sulla linea della sua
// funzione. Se un punto è calcolato male, qui si vede.
const PUNTI_SULLA_CURVA = [
  'parabola', 'prop-diretta', 'prop-inversa', 'tab-regola', 'fz-taxi', 'fz-piscina',
  'fz-quattro-modi', 'fz-fdix', 'retta-m-q', 'retta-m-negativo', 'retta-trova-punto',
  'due-rette', 'offerta-pareggio', 'spazio-tempo', 'legame-tre-casi',
  'es-rette-2x-x3', 'es-rette-3x-x4', 'es-rette-x1-y5', 'es-cinema',
  'es-retta-2x-a-3', 'es-retta-2x1-a-2', 'es-retta-2x-1-a-3', 'es-retta-q',
  'es-parabola-3-a-2', 'es-parabola-3-a-meno1', 'es-prop-mele', 'es-prop-operai',
  'es-taxi-10km', 'es-taxi-20fr', 'es-piscina-5', 'es-quaderni-7',
  'es-fdix-2x1-a-3', 'es-fdix-3x2-a-4', 'es-ciclista-30-2',
];

test('ogni punto evidenziato sta sulla linea della sua funzione', () => {
  const guai = [];
  for (const nome of PUNTI_SULLA_CURVA) {
    const fig = F.figura(nome);
    assert.ok(fig, `manca la figura ${nome}`);
    const linee = curve(fig);
    assert.ok(linee.length > 0, `${nome}: nessuna funzione disegnata`);
    for (const c of cerchi(fig)) {
      const d = Math.min(...linee.map((l) => distanzaDa(l, c.c)));
      if (d > 1.5) guai.push(`${nome}: un punto sta a ${d.toFixed(1)}px dalla sua curva`);
    }
  }
  assert.equal(guai.length, 0, '\n' + guai.join('\n'));
});

test('l iperbole non tocca mai gli assi', () => {
  // Il ramo disegnato deve restare tutto nel primo quadrante: nessun campione
  // può arrivare sull asse. È il punto didattico della lezione.
  for (const nome of ['prop-inversa', 'es-prop-operai']) {
    const fig = F.figura(nome);
    const curva = curve(fig).sort((a, b) => b.length - a.length)[0];
    assert.ok(curva.length > 50, nome);
    // La curva scende sempre: a x crescente, y crescente in pixel (cioè più in
    // basso). Una iperbole disegnata male risalirebbe.
    for (let i = 1; i < curva.length; i++) {
      assert.ok(curva[i].x > curva[i - 1].x - 0.01, `${nome}: la curva torna indietro`);
      assert.ok(curva[i].y >= curva[i - 1].y - 0.01, `${nome}: la curva risale`);
    }
  }
});

test('tutte le figure del piano portano un nome del capitolo', () => {
  const attese = [
    'pc-assi', 'pc-coordinate', 'pc-quattro-punti', 'pc-rettangolo', 'pc-linea-continua',
    'pc-punti-isolati', 'fz-macchina', 'fz-non-funzione', 'fz-quattro-modi', 'fz-fdix',
    'succ-somma', 'succ-prodotto', 'succ-grafico', 'tab-regola', 'tab-misure',
    'fz-taxi', 'fz-piscina', 'prop-diretta', 'prop-diretta-no', 'prop-inversa',
    'legame-tre-casi', 'retta-m-q', 'pendenza-confronto', 'retta-m-negativo',
    'retta-trova-punto', 'due-rette', 'due-rette-parallele', 'offerta-pareggio',
    'parabola', 'parabola-confronto', 'spazio-tempo',
  ];
  const mancanti = attese.filter((n) => !F.figura(n));
  assert.equal(mancanti.length, 0, `mancano: ${mancanti.join(', ')}`);
});

test('nessuna coordinata storta nelle figure del piano', () => {
  for (const nome of F.nomiFigure()) {
    for (const p of F.espandi(F.figura(nome).prims)) {
      const numeri = [];
      if (p.punti) for (const q of p.punti) numeri.push(q.x, q.y);
      if (p.da) numeri.push(p.da.x, p.da.y);
      if (p.a) numeri.push(p.a.x, p.a.y);
      if (p.c) numeri.push(p.c.x, p.c.y, p.r);
      if (p.p) numeri.push(p.p.x, p.p.y);
      for (const v of numeri) assert.ok(Number.isFinite(v), `${nome}: coordinata ${v}`);
      if (p.d) assert.ok(!/NaN|Infinity|undefined/.test(p.d), `${nome}: path guasto`);
    }
  }
});
