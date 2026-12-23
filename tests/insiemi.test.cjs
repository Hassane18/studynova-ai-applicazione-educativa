// I controlli del capitolo « Insiemi e logica » (liceo, 1º anno).
//
// Primo: gli attrezzi (insiemi.ts), provati su TUTTE le coppie di
// sottoinsiemi di un universo piccolo e su tutte le righe delle tavole di
// verità, contro definizioni scritte qui per esteso. Secondo: ogni figura,
// riletta dal disegno: in quale cerchio o ellisse cade ogni numero, quale
// regione è colorata, che cosa dice ogni casella della tavola. Terzo: le
// parole nelle quattro lingue. Quarto: nessuna scritta tocca un'altra
// scritta, un contorno o un colore pieno, in nessuna lingua.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const A = require('./aiuti-figure.cjs');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const I = require(path.join(dir, 'geometry', 'insiemi.js'));
const FI = require(path.join(dir, 'geometry', 'figureInsiemi.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

const LINGUE = ['it', 'fr', 'de', 'en'];
const NOMI = F.nomiFigure().filter((n) => /^(es-)?mat-(ins|log)-/.test(n));
const grezze = (nome) => F.figura(nome).prims;
const prims = (nome) => F.espandi(grezze(nome));
const testi = (nome) => grezze(nome).filter((q) => q.t === 'testo');
const scritta = A.scrittaDi(DICT);
const numeri = (nome) => testi(nome).filter((q) => /^\d+$/.test(q.testo)).map((q) => ({ v: Number(q.testo), p: q.p }));

const dentroEllisse = (e, p, margine = 0) => ((p.x - e.c.x) / (e.rx - margine)) ** 2 + ((p.y - e.c.y) / (e.ry - margine)) ** 2 < 1;
const dentroCerchio = (c, p, margine = 0) => Math.hypot(p.x - c.c.x, p.y - c.c.y) < c.r - margine;
function dentroPoligono(punti, p) {
  let dentro = false;
  for (let i = 0, j = punti.length - 1; i < punti.length; j = i++) {
    const a = punti[i];
    const b = punti[j];
    if ((a.y > p.y) !== (b.y > p.y) && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) dentro = !dentro;
  }
  return dentro;
}
// Il colore che si vede in un punto: quello dell'ultimo riempimento che lo copre.
function coloreIn(lista, p) {
  let colore = null;
  for (const q of lista) {
    if (!q.riempi) continue;
    if ((q.t === 'cerchio' && dentroCerchio(q, p)) || (q.t === 'ellisse' && dentroEllisse(q, p)) || (q.t === 'poly' && dentroPoligono(q.punti, p))) colore = q.riempi;
  }
  return colore;
}
const sottoinsiemiDi = (U) => Array.from({ length: 2 ** U.length }, (_, m) => U.filter((_, i) => (m >> i) & 1));

// ---------------------------------------------------------------------------
// Primo: gli attrezzi
// ---------------------------------------------------------------------------

test('un insieme non ha doppioni né ordine', () => {
  assert.deepEqual(I.insieme(3, 1, 3, 2, 1), [1, 2, 3]);
  assert.deepEqual(I.insieme('b', 2, 'a', 1), [1, 2, 'a', 'b']);
  assert.equal(I.cardinalita([1, 1, 2]), 2);
  assert.ok(I.uguali([1, 2, 3], [3, 2, 1]));
  assert.ok(I.appartiene(2, [1, 2]) && !I.appartiene(5, [1, 2]));
});

test('le operazioni coincidono con le definizioni, per tutte le coppie di sottoinsiemi di un universo di 5 elementi', () => {
  const U = [1, 2, 3, 4, 5];
  const tutti = sottoinsiemiDi(U);
  for (const X of tutti) {
    for (const Y of tutti) {
      assert.deepEqual(I.unione(X, Y), U.filter((x) => X.includes(x) || Y.includes(x)));
      assert.deepEqual(I.intersezione(X, Y), U.filter((x) => X.includes(x) && Y.includes(x)));
      assert.deepEqual(I.differenza(X, Y), U.filter((x) => X.includes(x) && !Y.includes(x)));
      assert.equal(I.sottoinsieme(X, Y), X.every((x) => Y.includes(x)));
      assert.equal(I.sottoinsiemeProprio(X, Y), X.every((x) => Y.includes(x)) && Y.length > X.length);
      // De Morgan e il conteggio dell'unione.
      assert.deepEqual(I.complementare(I.unione(X, Y), U), I.intersezione(I.complementare(X, U), I.complementare(Y, U)));
      assert.deepEqual(I.complementare(I.intersezione(X, Y), U), I.unione(I.complementare(X, U), I.complementare(Y, U)));
      assert.equal(I.unione(X, Y).length, I.contaUnione(X.length, Y.length, I.intersezione(X, Y).length));
      // Le quattro regioni di Venn dividono U senza sovrapporsi.
      const r = I.regioniVenn(X, Y, U);
      const pezzi = [...r.soloA, ...r.entrambi, ...r.soloB, ...r.fuori].sort((a, b) => a - b);
      assert.deepEqual(pezzi, U);
    }
  }
  assert.throws(() => I.complementare([9], U));
});

test('un insieme di n elementi ha 2^n sottoinsiemi, tutti diversi', () => {
  for (let n = 0; n <= 6; n++) {
    const S = I.sottoinsiemi(Array.from({ length: n }, (_, i) => i + 1));
    assert.equal(S.length, 2 ** n);
    assert.equal(new Set(S.map((x) => x.join(','))).size, 2 ** n);
  }
  assert.ok(I.sottoinsiemi([1, 2]).some((x) => x.length === 0), 'l’insieme vuoto è sempre un sottoinsieme');
});

test('i problemi con i conteggi: le regioni sommano al totale, e i dati impossibili si rifiutano', () => {
  const r = I.contaRegioni(25, 15, 12, 7);
  assert.deepEqual(r, { soloA: 8, entrambi: 7, soloB: 5, fuori: 5 });
  assert.equal(r.soloA + r.entrambi + r.soloB + r.fuori, 25);
  assert.equal(I.contaEntrambi(30, 18, 14, 4), 6);
  assert.throws(() => I.contaRegioni(10, 3, 4, 5)); // in entrambi più che in A
  assert.throws(() => I.contaRegioni(10, 8, 7, 1)); // 14 persone in 10 posti
});

test('le tavole di verità dei connettivi, riga per riga', () => {
  assert.deepEqual(I.RIGHE, [[true, true], [true, false], [false, true], [false, false]]);
  assert.deepEqual(I.tavola((p) => I.non(p)), [false, false, true, true]);
  assert.deepEqual(I.tavola(I.e), [true, false, false, false]);
  assert.deepEqual(I.tavola(I.o), [true, true, true, false]);
  assert.deepEqual(I.tavola(I.implica), [true, false, true, true]);
  assert.deepEqual(I.tavola(I.equivale), [true, false, false, true]);
  // La contronominale equivale all'implicazione, l'inversa no.
  assert.ok(I.equivalenti(I.implica, (p, q) => I.implica(!q, !p)));
  assert.ok(!I.equivalenti(I.implica, (p, q) => I.implica(q, p)));
  // De Morgan per i connettivi.
  assert.ok(I.equivalenti((p, q) => !I.e(p, q), (p, q) => I.o(!p, !q)));
  assert.ok(I.equivalenti((p, q) => !I.o(p, q), (p, q) => I.e(!p, !q)));
  // L'equivalenza è l'implicazione nei due versi.
  assert.ok(I.equivalenti(I.equivale, (p, q) => I.e(I.implica(p, q), I.implica(q, p))));
});

test('quantificatori: negare « per ogni » dà « esiste » con la negazione', () => {
  const N = [1, 2, 3, 4, 5, 6];
  const condizioni = [(x) => x > 0, (x) => x % 2 === 0, (x) => x > 6, (x) => x * x > 10];
  for (const P of condizioni) {
    assert.equal(!I.perOgni(N, P), I.esiste(N, (x) => !P(x)));
    assert.equal(!I.esiste(N, P), I.perOgni(N, (x) => !P(x)));
  }
});

// ---------------------------------------------------------------------------
// Secondo: le figure
// ---------------------------------------------------------------------------

test('insiemi: dentro l’ellisse ci sono esattamente i numeri pari, e tutti i numeri stanno nell’universo', () => {
  const e = grezze('mat-ins-insiemi').find((q) => q.t === 'ellisse');
  const ns = numeri('mat-ins-insiemi');
  assert.deepEqual(ns.map((q) => q.v).sort((a, b) => a - b), FI.U9);
  assert.deepEqual(ns.filter((q) => dentroEllisse(e, q.p)).map((q) => q.v).sort((a, b) => a - b), FI.PARI);
  assert.deepEqual(FI.PARI, [2, 4, 6, 8]);
  const u = grezze('mat-ins-insiemi').find((q) => q.t === 'poly');
  for (const q of ns) assert.ok(dentroPoligono(u.punti, q.p), `${q.v} fuori dall’universo`);
  // Le scritte di destra dicono il vero.
  const t = testi('mat-ins-insiemi').map((q) => q.testo);
  assert.ok(t.includes('2 ∈ A') && I.appartiene(2, FI.PARI));
  assert.ok(t.includes('3 ∉ A') && !I.appartiene(3, FI.PARI));
  assert.ok(t.includes(`|A| = ${I.cardinalita(FI.PARI)}`));
});

test('sottoinsiemi: l’ellisse verde sta tutta dentro la blu, e ogni numero è nel posto giusto', () => {
  const [eA, eB] = grezze('mat-ins-sottoinsiemi').filter((q) => q.t === 'ellisse');
  assert.equal(eA.bordo, 'blu');
  assert.equal(eB.bordo, 'verde');
  for (let k = 0; k < 72; k++) {
    const a = (k / 72) * 2 * Math.PI;
    assert.ok(dentroEllisse(eA, { x: eB.c.x + eB.rx * Math.cos(a), y: eB.c.y + eB.ry * Math.sin(a) }, 4), 'B esce da A');
  }
  const { A: XA, B: XB, U } = FI.SOTTO;
  const ns = numeri('mat-ins-sottoinsiemi');
  assert.deepEqual(ns.map((q) => q.v).sort((a, b) => a - b), U);
  assert.deepEqual(ns.filter((q) => dentroEllisse(eA, q.p)).map((q) => q.v).sort((a, b) => a - b), XA);
  assert.deepEqual(ns.filter((q) => dentroEllisse(eB, q.p)).map((q) => q.v).sort((a, b) => a - b), XB);
  const t = testi('mat-ins-sottoinsiemi').map((q) => q.testo);
  assert.ok(t.includes('B ⊂ A') && I.sottoinsiemeProprio(XB, XA));
  assert.ok(t.includes('A ⊄ B') && !I.sottoinsieme(XA, XB));
});

test('operazioni: in ogni pannello è colorata esattamente la regione dell’operazione scritta sotto', () => {
  const p = grezze('mat-ins-operazioni');
  const attese = {
    'A ∪ B': (a, b) => a || b,
    'A ∩ B': (a, b) => a && b,
    'A \\ B': (a, b) => a && !b,
    'Ā': (a) => !a,
  };
  const cerchiA = p.filter((q) => q.t === 'cerchio' && q.bordo === 'blu');
  const cerchiB = p.filter((q) => q.t === 'cerchio' && q.bordo === 'verde');
  const cornici = p.filter((q) => q.t === 'poly' && q.bordo === 'base');
  assert.equal(cornici.length, 4);
  let provati = 0;
  for (const cornice of cornici) {
    const xs = cornice.punti.map((q) => q.x);
    const ys = cornice.punti.map((q) => q.y);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const nel = (q) => q.c.x > x0 && q.c.x < x1 && q.c.y > y0 && q.c.y < y1;
    const ca = cerchiA.find(nel);
    const cb = cerchiB.find(nel);
    const simbolo = testi('mat-ins-operazioni').find((q) => q.p.x > x0 && q.p.x < x1 && q.p.y > y1 && q.p.y < y1 + 25 && q.testo).testo;
    const attesa = attese[simbolo];
    assert.ok(attesa, simbolo);
    for (let x = x0 + 2; x < x1 - 1; x += 3) {
      for (let y = y0 + 2; y < y1 - 1; y += 3) {
        const pt = { x, y };
        const dA = Math.abs(Math.hypot(x - ca.c.x, y - ca.c.y) - ca.r);
        const dB = Math.abs(Math.hypot(x - cb.c.x, y - cb.c.y) - cb.r);
        if (dA < 1.5 || dB < 1.5) continue; // sul bordo il poligono approssima il cerchio
        const colorato = coloreIn(p, pt) === 'pienoOcra';
        assert.equal(colorato, attesa(dentroCerchio(ca, pt), dentroCerchio(cb, pt)), `${simbolo} in (${x}; ${y})`);
        provati++;
      }
    }
  }
  assert.ok(provati > 4000, `solo ${provati} punti`);
});

function venn(nome) {
  const p = grezze(nome);
  const a = p.find((q) => q.t === 'cerchio' && q.bordo === 'blu');
  const b = p.find((q) => q.t === 'cerchio' && q.bordo === 'verde');
  const regione = (pt) => {
    const ia = dentroCerchio(a, pt, 8);
    const ib = dentroCerchio(b, pt, 8);
    const fa = !dentroCerchio(a, pt, -8);
    const fb = !dentroCerchio(b, pt, -8);
    if (ia && ib) return 'entrambi';
    if (ia && fb) return 'soloA';
    if (ib && fa) return 'soloB';
    if (fa && fb) return 'fuori';
    return 'bordo';
  };
  return { a, b, regione };
}

test('problema della classe: i numeri delle regioni sono quelli del conto, e la formula torna', () => {
  const { regione } = venn('mat-ins-problemi');
  const { n, calcio, musica, entrambi } = FI.CLASSE;
  const attese = I.contaRegioni(n, calcio, musica, entrambi);
  const viste = {};
  for (const q of numeri('mat-ins-problemi')) viste[regione(q.p)] = q.v;
  assert.deepEqual(viste, attese);
  assert.deepEqual(attese, { soloA: 8, entrambi: 7, soloB: 5, fuori: 5 });
  const f = testi('mat-ins-problemi').find((q) => q.testo.startsWith('|A ∪ B|')).testo;
  const [, x, y, z, w] = f.match(/= (\d+) \+ (\d+) − (\d+) = (\d+)/).map(Number);
  assert.deepEqual([x, y, z], [calcio, musica, entrambi]);
  assert.equal(w, x + y - z);
  assert.equal(n - w, attese.fuori);
  for (const lang of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[lang]['mat.ins.calcioTot'], lang), [calcio]);
    assert.deepEqual(A.numeriIn(DICT[lang]['mat.ins.musicaTot'], lang), [musica]);
    assert.deepEqual(A.numeriIn(DICT[lang]['mat.ins.classeTot'], lang), [n]);
  }
});

test('esercizio del diagramma: ogni numero sta nella regione dei suoi insiemi', () => {
  const { regione } = venn('es-mat-ins-venn');
  const { U, A: XA, B: XB } = FI.ESERCIZIO;
  const ns = numeri('es-mat-ins-venn');
  assert.deepEqual(ns.map((q) => q.v).sort((a, b) => a - b), U);
  for (const q of ns) {
    const a = XA.includes(q.v);
    const b = XB.includes(q.v);
    const attesa = a && b ? 'entrambi' : a ? 'soloA' : b ? 'soloB' : 'fuori';
    assert.equal(regione(q.p), attesa, `${q.v}`);
  }
  // Le risposte degli esercizi della lezione.
  assert.equal(I.unione(XA, XB).length, 7);
  assert.equal(I.intersezione(XA, XB).length, 2);
  assert.equal(I.complementare(XA, U).length, 4);
});

test('esercizio del problema: il « ? » sta nella lente, e i dati danno 6', () => {
  const { regione } = venn('es-mat-ins-problema');
  const q = testi('es-mat-ins-problema').find((x) => x.testo === '?');
  assert.equal(regione(q.p), 'entrambi');
  const fuori = numeri('es-mat-ins-problema');
  assert.equal(fuori.length, 1);
  assert.equal(regione(fuori[0].p), 'fuori');
  const { n, tennis, nuoto } = FI.SPORT;
  assert.equal(fuori[0].v, FI.SPORT.fuori);
  // Contando: chi fa almeno uno sport è n − fuori; i doppi sono la differenza.
  assert.equal(tennis + nuoto - (n - fuori[0].v), 6);
  for (const lang of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[lang]['mat.ins.tennisTot'], lang), [tennis]);
    assert.deepEqual(A.numeriIn(DICT[lang]['mat.ins.nuotoTot'], lang), [nuoto]);
    assert.deepEqual(A.numeriIn(DICT[lang]['mat.ins.classe30'], lang), [n]);
  }
});

test('la tavola di verità: ogni casella è il valore della sua colonna nella sua riga', () => {
  const ts = testi('mat-log-proposizioni');
  const valuta = { 'p': (p) => p, 'q': (_p, q) => q, '¬p': (p) => !p, 'p ∧ q': (p, q) => p && q, 'p ∨ q': (p, q) => p || q };
  const intestazioni = ts.filter((q) => q.testo && valuta[q.testo]);
  assert.equal(intestazioni.length, 5);
  const caselle = ts.filter((q) => q.chiave === 'mat.ins.V' || q.chiave === 'mat.ins.F');
  assert.equal(caselle.length, 20);
  const righe = [...new Set(caselle.map((q) => q.p.y))].sort((a, b) => a - b);
  assert.equal(righe.length, 4);
  const colonna = (x) => intestazioni.find((h) => Math.abs(h.p.x - x) < 1);
  const valoreDi = (y, simbolo) => caselle.find((q) => Math.abs(q.p.y - y) < 1 && Math.abs(q.p.x - intestazioni.find((h) => h.testo === simbolo).p.x) < 1).chiave === 'mat.ins.V';
  const coppie = new Set();
  for (const y of righe) {
    const p = valoreDi(y, 'p');
    const q = valoreDi(y, 'q');
    coppie.add(`${p}${q}`);
    for (const c of caselle.filter((x) => Math.abs(x.p.y - y) < 1)) {
      const h = colonna(c.p.x);
      assert.equal(c.chiave === 'mat.ins.V', valuta[h.testo](p, q), `${h.testo} con p = ${p}, q = ${q}`);
      assert.equal(c.tinta, c.chiave === 'mat.ins.V' ? 'verde' : 'rosso');
    }
  }
  assert.equal(coppie.size, 4, 'le quattro combinazioni di p e q, una per riga');
  // Le lettere per vero e falso sono diverse in ogni lingua.
  for (const lang of LINGUE) assert.notEqual(DICT[lang]['mat.ins.V'], DICT[lang]['mat.ins.F']);
});

test('implicazione: l’insieme dei quadrati sta dentro quello dei rettangoli, con un quadrato dentro e un rettangolo fuori', () => {
  const p = grezze('mat-log-implicazione');
  const fuori = p.find((q) => q.t === 'ellisse' && q.bordo === 'blu');
  const dentro = p.find((q) => q.t === 'ellisse' && q.bordo === 'verde');
  for (let k = 0; k < 72; k++) {
    const a = (k / 72) * 2 * Math.PI;
    assert.ok(dentroEllisse(fuori, { x: dentro.c.x + dentro.rx * Math.cos(a), y: dentro.c.y + dentro.ry * Math.sin(a) }, 4));
  }
  const figure = p.filter((q) => q.t === 'poly');
  const lati = (q) => [Math.max(...q.punti.map((r) => r.x)) - Math.min(...q.punti.map((r) => r.x)), Math.max(...q.punti.map((r) => r.y)) - Math.min(...q.punti.map((r) => r.y))];
  const quadrato = figure.find((q) => q.bordo === 'verde');
  const rettangolo = figure.find((q) => q.bordo === 'blu');
  assert.equal(lati(quadrato)[0], lati(quadrato)[1], 'il quadrato ha i lati uguali');
  assert.notEqual(lati(rettangolo)[0], lati(rettangolo)[1], 'il rettangolo dell’esempio non è un quadrato');
  for (const r of quadrato.punti) assert.ok(dentroEllisse(dentro, r));
  for (const r of rettangolo.punti) assert.ok(dentroEllisse(fuori, r) && !dentroEllisse(dentro, r, -4));
});

test('dimostrazione: ipotesi, dimostrazione e tesi da sinistra a destra, con le frecce nel verso giusto', () => {
  const p = grezze('mat-log-dimostrazioni');
  const ordine = testi('mat-log-dimostrazioni').filter((q) => ['mat.ins.ipotesi', 'mat.ins.dimostrazione', 'mat.ins.tesi'].includes(q.chiave)).sort((a, b) => a.p.x - b.p.x).map((q) => q.chiave);
  assert.deepEqual(ordine, ['mat.ins.ipotesi', 'mat.ins.dimostrazione', 'mat.ins.tesi']);
  const frecce = p.filter((q) => q.t === 'freccia');
  assert.equal(frecce.length, 2);
  for (const f of frecce) assert.ok(f.a.x > f.da.x, 'la freccia va verso destra');
  // I passaggi scritti sono veri: (2k)² = 4k² = 2 · (2k²).
  for (let k = -5; k <= 5; k++) assert.ok((2 * k) ** 2 === 4 * k * k && 4 * k * k === 2 * (2 * k * k) && ((2 * k) ** 2) % 2 === 0);
});

// ---------------------------------------------------------------------------
// Terzo: le parole
// ---------------------------------------------------------------------------

test('le parole delle figure esistono in tutte e quattro le lingue', () => {
  const chiavi = new Set();
  for (const nome of NOMI) {
    for (const q of grezze(nome)) if (q.chiave) chiavi.add(q.chiave);
    const d = F.figura(nome).didascaliaChiave;
    if (d) chiavi.add(d);
  }
  assert.ok(chiavi.size >= 30, `solo ${chiavi.size} chiavi`);
  for (const k of chiavi) for (const lang of LINGUE) assert.ok(DICT[lang][k], `${k} (${lang})`);
});

test('le didascalie e le scritte con numeri dicono gli stessi numeri nelle quattro lingue', () => {
  const chiavi = Object.keys(DICT.it).filter((k) => k.startsWith('mat.ins.'));
  assert.ok(chiavi.length >= 30);
  for (const k of chiavi) {
    const it = A.numeriIn(DICT.it[k], 'it');
    for (const lang of ['fr', 'de', 'en']) assert.deepEqual(A.numeriIn(DICT[lang][k], lang), it, `${k} (${lang}): « ${DICT[lang][k]} »`);
  }
  assert.deepEqual(A.numeriIn(DICT.it['mat.ins.problemiDid'], 'it'), [15, 12, 7, 20, 25, 20, 5]);
  assert.deepEqual(A.numeriIn(DICT.it['mat.ins.sottoinsiemiDid'], 'it'), [...FI.SOTTO.B, ...FI.SOTTO.A]);
});

// ---------------------------------------------------------------------------
// Quarto: le scritte
// ---------------------------------------------------------------------------

test('nessuna scritta si sovrappone a un’altra, in nessuna lingua', () => {
  assert.deepEqual(A.scritteSovrapposte(NOMI, prims, scritta), []);
});

test('nessuna scritta tocca un contorno, in nessuna lingua', () => {
  assert.deepEqual(A.scritteSuiContorni(NOMI, prims, scritta), []);
});

test('nessuna scritta sta su un colore pieno', () => {
  assert.deepEqual(A.scritteSuPieni(NOMI, prims, scritta), []);
});

test('le figure sono quelle delle lezioni, tutte registrate', () => {
  assert.deepEqual(NOMI.slice().sort(), [
    'es-mat-ins-problema', 'es-mat-ins-venn',
    'mat-ins-insiemi', 'mat-ins-operazioni', 'mat-ins-problemi', 'mat-ins-sottoinsiemi',
    'mat-log-dimostrazioni', 'mat-log-implicazione', 'mat-log-proposizioni',
  ]);
});
