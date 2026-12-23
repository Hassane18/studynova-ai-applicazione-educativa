// I controlli delle figure di « Equazioni, disequazioni e sistemi » e di
// « Problemi ».
//
// Il controllo più importante qui è la bilancia: in ogni figura in cui
// l'equazione è risolta, i due piatti devono pesare uguale e il giogo deve
// stare dritto; dove la lezione mostra un candidato sbagliato, il giogo deve
// pendere dalla parte giusta. Si controllano poi le soluzioni scritte: ogni
// numero che una figura presenta come soluzione deve soddisfare l'equazione.
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const E = require(path.join(dir, 'geometry', 'equazioni.js'));
require(path.join(dir, 'geometry', 'figureEquazioni.js'));

const prims = (nome) => {
  const f = F.figura(nome);
  assert.ok(f, `manca la figura ${nome}`);
  return F.espandi(f.prims);
};
const scritte = (nome) => prims(nome).filter((q) => q.t === 'testo').map((q) => q.testo ?? '');

// Il giogo di una bilancia: la linea spessa 3 che non è verticale (quella
// verticale è la colonna).
const gioghi = (p) => p.filter((q) => q.t === 'linea' && q.spessore === 3 && Math.abs(q.a.x - q.da.x) > 1);

// ---------------------------------------------------------------------------
// Gli attrezzi
// ---------------------------------------------------------------------------

test('la bilancia sta dritta solo se i due piatti pesano uguale', () => {
  const pari = F.espandi(E.bilanciaPesi(100, 50, 96, [{ testo: 'x', valore: 6, incognita: true }, { testo: '5', valore: 5 }], [{ testo: '11', valore: 11 }]));
  const [g] = gioghi(pari);
  assert.ok(Math.abs(g.da.y - g.a.y) < 1e-9, 'con 6 + 5 contro 11 il giogo deve stare dritto');

  const pende = F.espandi(E.bilanciaPesi(100, 50, 96, [{ testo: '9', valore: 9 }], [{ testo: '12', valore: 12 }]));
  const [h] = gioghi(pende);
  assert.ok(h.a.y > h.da.y, 'il piatto di destra, più pesante, deve scendere');

  const pendeSx = F.espandi(E.bilanciaPesi(100, 50, 96, [{ testo: '12', valore: 12 }], [{ testo: '9', valore: 9 }]));
  const [k] = gioghi(pendeSx);
  assert.ok(k.da.y > k.a.y, 'il piatto di sinistra, più pesante, deve scendere');

  assert.equal(E.sommaPesi([{ testo: 'x', valore: 6 }, { testo: 'x', valore: 6 }, { testo: '5', valore: 5 }]), 17);
  assert.ok(E.inEquilibrio([{ testo: '17', valore: 17 }], [{ testo: 'x', valore: 6 }, { testo: 'x', valore: 6 }, { testo: '5', valore: 5 }]));
});

test('i pesi che non stanno sul piatto vengono rifiutati', () => {
  const tanti = Array.from({ length: 6 }, () => ({ testo: 'x', valore: 1 }));
  assert.throws(() => E.bilanciaPesi(100, 50, 96, tanti, [{ testo: '6', valore: 6 }]), /non stanno su un piatto/);
});

test('un equazione a · x = b ha una soluzione, nessuna o tutte', () => {
  assert.deepEqual(E.classificaLineare(3, 6), { tipo: 'determinata', x: 2 });
  assert.deepEqual(E.classificaLineare(0, 5), { tipo: 'impossibile' });
  assert.deepEqual(E.classificaLineare(0, 0), { tipo: 'indeterminata' });
  // x = 0 è una soluzione come le altre, non un caso speciale.
  assert.deepEqual(E.classificaLineare(4, 0), { tipo: 'determinata', x: 0 });
});

test('le equazioni si scrivono come a scuola e si risolvono', () => {
  assert.equal(E.scriviLineare(2, 5, 17), '2x + 5 = 17');
  assert.equal(E.scriviLineare(2, -3, 11), '2x − 3 = 11');
  assert.equal(E.scriviLineare(1, -4, 10), 'x − 4 = 10');
  assert.equal(E.scriviLineare(4, 0, -12), '4x = −12');
  assert.equal(E.risolviLineare(2, 5, 17), 6);
  assert.equal(E.risolviLineare(4, 0, -12), -3);
  // Un equazione senza una sola soluzione non può dare un numero.
  assert.throws(() => E.risolviLineare(0, 5, 3), /impossibile/);
  assert.throws(() => E.risolviLineare(0, 3, 3), /indeterminata/);
});

test('il minimo comune multiplo e i multipli', () => {
  assert.equal(E.mcm(4, 6), 12);
  assert.equal(E.mcm(4, 10), 20);
  assert.equal(E.mcm(7, 5), 35);
  assert.deepEqual(E.multipli(4, 24), [4, 8, 12, 16, 20, 24]);
  assert.deepEqual(E.multipli(6, 24), [6, 12, 18, 24]);
  assert.throws(() => E.mcm(0, 4), /interi positivi/);
  assert.throws(() => E.mcm(2.5, 4), /interi positivi/);
});

// ---------------------------------------------------------------------------
// Le figure, con i numeri delle loro lezioni
// ---------------------------------------------------------------------------

test('nella prima lezione le tre bilance stanno tutte dritte', () => {
  const g = gioghi(prims('mat-bilancia-equazione'));
  assert.equal(g.length, 3, 'tre bilance: 2x + 5 = 17, 2x = 12, x = 6');
  g.forEach((q, i) => assert.ok(Math.abs(q.da.y - q.a.y) < 1e-9, `la bilancia ${i + 1} pende: un passo ha rotto l uguaglianza`));
  const s = scritte('mat-bilancia-equazione');
  for (const t of ['2x + 5 = 17', '2x = 12', 'x = 6', '− 5', ': 2']) assert.ok(s.includes(t), `manca « ${t} »`);
  // La soluzione è davvero giusta.
  assert.equal(2 * 6 + 5, 17);
});

test('dei due candidati, x = 3 equilibra e x = 2 fa pendere a destra', () => {
  const g = gioghi(prims('mat-candidati')).sort((a, b) => a.da.x - b.da.x);
  assert.equal(g.length, 2, 'due bilance');
  assert.ok(Math.abs(g[0].da.y - g[0].a.y) < 1e-9, 'con x = 3 i due lati pesano 14 e 14');
  assert.ok(g[1].a.y > g[1].da.y, 'con x = 2 pesano 9 e 12: deve scendere il piatto di destra');
  const s = scritte('mat-candidati');
  assert.ok(s.includes('14 = 14'), 'manca il confronto giusto');
  assert.ok(s.includes('9 ≠ 12'), 'manca il confronto sbagliato');
});

test('i tre casi disegnano un punto, niente e tutta la retta', () => {
  const p = prims('mat-tre-casi');
  // I pallini del caso determinato: un solo pallino in tutta la figura.
  const pallini = p.filter((q) => q.t === 'cerchio' && Math.abs(q.r - 5) < 0.01);
  assert.equal(pallini.length, 1, 'un solo pallino: quello della soluzione di 3x = 6');
  assert.ok(pallini[0].c.y < 80, 'il pallino sta nella prima riga, quella determinata');
  // La retta intera evidenziata: solo nel caso indeterminato, cioè l ultima riga.
  const intere = p.filter((q) => q.t === 'linea' && q.tinta === 'viola' && q.spessore === 5);
  assert.equal(intere.length, 1, 'una sola retta intera evidenziata');
  assert.ok(intere[0].da.y > 180, 'la retta intera sta nell ultima riga, quella indeterminata');
});

test('nella condizione di esistenza il −1 è escluso e il 2 accettato', () => {
  const p = prims('mat-condizione-esistenza');
  const pallini = p.filter((q) => q.t === 'cerchio' && Math.abs(q.r - 5) < 0.01).sort((a, b) => a.c.x - b.c.x);
  assert.equal(pallini.length, 2, 'due pallini: il valore vietato e la soluzione');
  assert.equal(pallini[0].riempi, 'chiaro', 'il valore vietato ha il pallino vuoto');
  // Pieno vuol dire riempito del colore del bordo: un riempimento chiaro
  // accanto al pallino vuoto non si distingueva a occhio.
  assert.equal(pallini[1].riempi, 'verde', 'la soluzione ha il pallino pieno, verde come il suo bordo');
  assert.equal(pallini[1].riempi, pallini[1].bordo, 'il pallino pieno ha lo stesso colore del bordo');
  // La soluzione è davvero accettabile: non annulla il denominatore.
  const x = E.risolviLineare(1, 1, 3);
  assert.notEqual(x + 1, 0, 'la soluzione non deve annullare il denominatore');
  assert.ok(Math.abs(3 / (x + 1) - 1) < 1e-12, 'la soluzione deve rendere vera l equazione');
});

test('nelle disequazioni pallino e verso seguono il segno', () => {
  const p = prims('mat-disequazioni');
  const pallini = p.filter((q) => q.t === 'cerchio' && Math.abs(q.r - 5) < 0.01 && q.c.y < 260).sort((a, b) => a.c.y - b.c.y);
  assert.equal(pallini.length, 3, 'tre disequazioni');
  assert.equal(pallini[0].riempi, 'chiaro', 'x > 3: il 3 è escluso, pallino vuoto');
  // Il pallino pieno deve SEMBRARE pieno: riempito del colore del suo bordo.
  // Un riempimento pastello (« pieno… ») accanto al pallino vuoto non si
  // distingueva, e la differenza fra i due è proprio ciò che si insegna.
  assert.equal(pallini[1].riempi, pallini[1].bordo, 'x ≤ 3: il 3 è compreso, pallino pieno del suo colore');
  assert.ok(!String(pallini[1].riempi).startsWith('pieno'), 'x ≤ 3: un riempimento pastello sembra vuoto');
  assert.equal(pallini[2].riempi, 'chiaro', 'x < −2: il −2 è escluso, pallino vuoto');
  // Il verso delle semirette: la prima va a destra, le altre due a sinistra.
  const tratti = p.filter((q) => q.t === 'linea' && q.spessore === 5).sort((a, b) => a.da.y - b.da.y);
  assert.equal(tratti.length, 3, 'tre semirette');
  assert.ok(tratti[0].a.x > tratti[0].da.x, 'x > 3 va verso destra');
  assert.ok(tratti[1].a.x < tratti[1].da.x, 'x ≤ 3 va verso sinistra');
  assert.ok(tratti[2].a.x < tratti[2].da.x, 'x < −2 va verso sinistra: dividendo per −2 il verso si è capovolto');
  // Ogni semiretta parte proprio dal suo pallino.
  for (let i = 0; i < 3; i++) {
    assert.ok(Math.abs(tratti[i].da.x - pallini[i].c.x) < 1e-9, `la semiretta ${i + 1} non parte dal suo pallino`);
  }
  // La legenda in fondo: « escluso » col pallino vuoto, « compreso » pieno.
  const legenda = p.filter((q) => q.t === 'cerchio' && Math.abs(q.r - 5) < 0.01 && q.c.y >= 260).sort((a, b) => a.c.x - b.c.x);
  assert.equal(legenda.length, 2, 'due pallini nella legenda');
  assert.equal(legenda[0].riempi, 'chiaro', 'nella legenda « escluso » è il pallino vuoto');
  assert.equal(legenda[1].riempi, legenda[1].bordo, 'nella legenda « compreso » è il pallino pieno');
});

test('il punto del sistema sta su tutte e due le rette', () => {
  const x = E.risolviLineare(3, 1, 10);
  const y = x + 1;
  assert.equal(x, 3);
  assert.equal(y, 4);
  assert.equal(y, x + 1, 'il punto sta su y = x + 1');
  assert.equal(y, -2 * x + 10, 'il punto sta su y = −2x + 10');
  assert.equal(2 * x + y, 10, 'e quindi soddisfa 2x + y = 10, come scritto nella lezione');
  assert.ok(scritte('mat-sistema-rette').includes('(3; 4)'), 'manca l etichetta del punto');
});

test('i treni si ritrovano nei multipli comuni, e il primo è l mcm', () => {
  const p = prims('mat-mcm-incontro');
  const tratteggi = p.filter((q) => q.t === 'linea' && q.tinta === 'rosso' && q.tratteggio);
  // Ogni colonna è fatta di due pezzi, sopra e sotto la retta: si contano le
  // posizioni, non i pezzi.
  const colonne = [...new Set(tratteggi.map((q) => q.da.x))].sort((a, b) => a - b);
  assert.equal(colonne.length, 2, 'fino a 24 minuti si ritrovano due volte: a 12 e a 24');
  // Le colonne lasciano liberi i numeri della retta: il 12 e il 24 devono
  // leggersi, perché sono proprio la risposta.
  const numeri = p.filter((q) => q.t === 'testo' && /^\d+$/.test(q.testo ?? ''));
  assert.ok(numeri.length >= 7, 'la retta deve avere i suoi numeri');
  for (const n of numeri) {
    const w = n.testo.length * (n.corpo ?? 12) * 0.55;
    const h = n.corpo ?? 12;
    for (const l of tratteggi) {
      const passa = Math.abs(l.da.x - n.p.x) < w / 2 && Math.min(l.da.y, l.a.y) < n.p.y + h * 0.45 && Math.max(l.da.y, l.a.y) > n.p.y - h * 0.45;
      assert.ok(!passa, `la colonna rossa passa sopra il numero ${n.testo}`);
    }
  }
  // E i pallini dei due treni non toccano quei numeri: prima i verdi stavano
  // a un pixel dal 6, dal 12, dal 18 e dal 24, e a occhio li coprivano.
  for (const c of p.filter((q) => q.t === 'cerchio')) {
    for (const n of numeri) {
      const w = n.testo.length * (n.corpo ?? 12) * 0.55;
      const h = n.corpo ?? 12;
      if (Math.abs(c.c.x - n.p.x) > w / 2 + c.r) continue;
      const sopraNumero = c.c.y + c.r + (c.spessore ?? 1.6) / 2 + 4 <= n.p.y - h * 0.45;
      const sottoNumero = c.c.y - c.r - (c.spessore ?? 1.6) / 2 - 4 >= n.p.y + h * 0.45;
      assert.ok(sopraNumero || sottoNumero, `un pallino tocca il numero ${n.testo}`);
    }
  }
  // La retta va da 0 a 24 fra x0 = 40 e x1 = 340.
  const X = (v) => 40 + (v / 24) * 300;
  assert.ok(Math.abs(colonne[0] - X(12)) < 1e-9, 'il primo incontro deve stare a 12');
  assert.ok(Math.abs(colonne[1] - X(24)) < 1e-9, 'il secondo incontro deve stare a 24');
  // I pallini: sei passaggi del primo treno, quattro del secondo.
  const blu = p.filter((q) => q.t === 'cerchio' && q.bordo === 'blu');
  const verdi = p.filter((q) => q.t === 'cerchio' && q.bordo === 'verde');
  assert.equal(blu.length, 6, 'ogni 4 minuti fino a 24: sei passaggi');
  assert.equal(verdi.length, 4, 'ogni 6 minuti fino a 24: quattro passaggi');
  assert.ok(scritte('mat-mcm-incontro').includes('mcm(4, 6) = 12 min'), 'manca il risultato');
});

test('le tre frasi diventano equazioni con la soluzione giusta', () => {
  const s = scritte('mat-frase-equazione');
  const casi = [['x + 5 = 12', 7, (x) => x + 5 === 12], ['2x − 3 = 11', 7, (x) => 2 * x - 3 === 11], ['x − 4 = 10', 14, (x) => x - 4 === 10]];
  for (const [eq, sol, vero] of casi) {
    assert.ok(s.includes(eq), `manca l equazione « ${eq} »`);
    assert.ok(vero(sol), `${sol} non risolve ${eq}`);
  }
  const soluzioni = s.filter((t) => t.startsWith('x = '));
  assert.deepEqual(soluzioni, ['x = 7', 'x = 7', 'x = 14'], 'le soluzioni scritte non sono quelle giuste');
});

test('la soluzione negativa verifica l equazione', () => {
  const s = scritte('mat-x-negativa');
  assert.ok(s.includes('x = −3'), 'manca x = −3');
  assert.equal(6 * -3 + 4, 2 * -3 - 8, 'x = −3 deve rendere uguali i due lati');
  assert.ok(s.includes('6 · (−3) + 4 = −14') && s.includes('2 · (−3) − 8 = −14'), 'manca la verifica');
});

test('tutte le dodici figure del blocco esistono', () => {
  const attese = [
    'mat-bilancia-equazione', 'mat-due-principi', 'mat-verifica', 'mat-candidati',
    'mat-cambio-lato', 'mat-x-negativa', 'mat-tre-casi', 'mat-condizione-esistenza',
    'mat-disequazioni', 'mat-sistema-rette', 'mat-mcm-incontro', 'mat-frase-equazione',
  ];
  for (const nome of attese) assert.ok(F.figura(nome), `manca ${nome}`);
  assert.equal(attese.length, 12, 'dodici lezioni, dodici figure');
});
