// I controlli delle figure di « Numeri e calcolo ».
//
// Qui non si controlla se il disegno è bello: si controlla se dice il vero.
// Una barra che dovrebbe mostrare 3/4 deve avere la parte colorata lunga
// esattamente tre quarti, non « circa »; il modello ad area della
// moltiplicazione deve contenere davvero 8 caselle su 15. Se qualcuno un
// giorno cambia un numero nella lezione senza cambiare il disegno, è qui che
// se ne accorge.
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const N = require(path.join(dir, 'geometry', 'numeri.js'));
require(path.join(dir, 'geometry', 'figureNumeri.js'));

const prims = (nome) => {
  const f = F.figura(nome);
  assert.ok(f, `manca la figura ${nome}`);
  return F.espandi(f.prims);
};

// La larghezza di un poligono rettangolare.
const largo = (q) => Math.max(...q.punti.map((p) => p.x)) - Math.min(...q.punti.map((p) => p.x));
const alto = (q) => Math.max(...q.punti.map((p) => p.y)) - Math.min(...q.punti.map((p) => p.y));

// ---------------------------------------------------------------------------
// Gli attrezzi
// ---------------------------------------------------------------------------

test('la barra di una frazione colora esattamente la parte giusta', () => {
  for (const [num, den] of [[1, 2], [3, 4], [5, 8], [2, 3], [0, 5], [7, 7]]) {
    const p = F.espandi(N.barraFrazione(0, 0, 240, 40, num, den));
    const contorni = p.filter((q) => q.t === 'poly');
    // Il contorno esterno è largo 240; quello colorato, se c'è, è la frazione.
    const esterno = contorni.find((q) => Math.abs(largo(q) - 240) < 0.01 && !q.riempi);
    assert.ok(esterno, `${num}/${den}: manca il contorno della barra`);
    if (num === 0) {
      assert.equal(contorni.filter((q) => q.riempi).length, 0, 'zero non colora niente');
    } else {
      const pieno = contorni.find((q) => q.riempi);
      assert.ok(pieno, `${num}/${den}: manca la parte colorata`);
      const atteso = 240 * num / den;
      assert.ok(
        Math.abs(largo(pieno) - atteso) < 0.01,
        `${num}/${den}: colorati ${largo(pieno).toFixed(1)}px invece di ${atteso.toFixed(1)}`,
      );
    }
    // Le divisioni interne sono den - 1.
    const tagli = p.filter((q) => q.t === 'linea');
    assert.equal(tagli.length, den - 1, `${num}/${den}: servono ${den - 1} divisioni`);
  }
});

test('una frazione impossibile viene rifiutata invece di essere disegnata storta', () => {
  assert.throws(() => N.barraFrazione(0, 0, 100, 20, 5, 3), /numeratore/);
  assert.throws(() => N.barraFrazione(0, 0, 100, 20, 1, 0), /denominatore/);
  assert.throws(() => N.barraFrazione(0, 0, 100, 20, 1.5, 4), /numeratore/);
  assert.throws(() => N.quadratoUnita(0, 0, 90, 2.5), /caselle intere/);
  assert.throws(() => N.retta({ x0: 0, x1: 100, y: 0, da: 5, a: 5 }), /minore/);
});

test('la retta dei numeri mette ogni numero al suo posto', () => {
  const r = N.retta({ x0: 40, x1: 340, y: 100, da: -5, a: 5 });
  assert.equal(r.X(-5), 40);
  assert.equal(r.X(5), 340);
  assert.equal(r.X(0), 190);
  // Lo zero sta proprio in mezzo, e i passi sono tutti uguali.
  const passo = r.X(1) - r.X(0);
  for (let v = -4; v <= 4; v++) {
    assert.ok(Math.abs((r.X(v + 1) - r.X(v)) - passo) < 1e-9, `il passo cambia fra ${v} e ${v + 1}`);
  }
  // Un numero negativo sta a sinistra dello zero: è il senso della retta.
  assert.ok(r.X(-3) < r.X(0), 'il meno tre deve stare a sinistra dello zero');
  assert.ok(r.X(3) > r.X(0), 'il tre deve stare a destra dello zero');
});

test('il modello ad area contiene davvero il prodotto delle due frazioni', () => {
  const p = F.espandi(N.grigliaFrazioni(0, 0, 150, 200, 2, 3, 4, 5));
  const comune = p.find((q) => q.t === 'poly' && q.riempi === 'pienoVerde');
  assert.ok(comune, 'manca la zona comune');
  // La zona comune occupa 2/3 della larghezza e 4/5 dell altezza.
  assert.ok(Math.abs(largo(comune) - 150 * 2 / 3) < 0.01, 'larghezza della zona comune sbagliata');
  assert.ok(Math.abs(alto(comune) - 200 * 4 / 5) < 0.01, 'altezza della zona comune sbagliata');
  // E la sua area, rapportata al tutto, è proprio 8/15.
  const frazione = (largo(comune) * alto(comune)) / (150 * 200);
  assert.ok(Math.abs(frazione - 8 / 15) < 1e-9, `la zona comune vale ${frazione} invece di 8/15`);
});

test('il massimo comun divisore riduce le frazioni ai minimi termini', () => {
  assert.equal(N.mcd(15, 100), 5);
  assert.equal(N.mcd(8, 12), 4);
  assert.equal(N.mcd(7, 13), 1);
  assert.equal(N.mcd(0, 5), 5);
});

test('i numeri si scrivono con la virgola e il meno vero', () => {
  assert.equal(N.numero(0.75), '0,75');
  assert.equal(N.numero(-3), '−3');
  assert.equal(N.numero(-1.5), '−1,5');
  assert.equal(N.numero(2), '2');
});

test('la bilancia pende dalla parte del piatto più pesante', () => {
  const pari = N.piattiBilancia(180, 80, 200, 10, 10);
  assert.ok(Math.abs(pari.sx.y - pari.dx.y) < 1e-9, 'con due membri uguali il giogo deve stare dritto');
  const sinistraPesante = N.piattiBilancia(180, 80, 200, 14, 6);
  assert.ok(sinistraPesante.sx.y > sinistraPesante.dx.y, 'il piatto più pesante deve scendere');
  const destraPesante = N.piattiBilancia(180, 80, 200, 6, 14);
  assert.ok(destraPesante.dx.y > destraPesante.sx.y, 'il piatto più pesante deve scendere');
});

// ---------------------------------------------------------------------------
// Le figure, con i numeri delle loro lezioni
// ---------------------------------------------------------------------------

test('nella somma di frazioni i sesti combaciano con la metà e il terzo', () => {
  const p = prims('mat-somma-frazioni');
  const barre = p.filter((q) => q.t === 'poly' && q.riempi && Math.abs(alto(q) - 30) < 0.01);
  assert.equal(barre.length, 4, 'quattro parti colorate: 1/2, 1/3, 3/6, 2/6');
  const larghezze = barre.map(largo).sort((a, b) => a - b);
  const w = 220;
  // 1/3 e 2/6 sono lo stesso pezzo, e così 1/2 e 3/6.
  assert.ok(Math.abs(larghezze[0] - w / 3) < 0.01, 'il terzo non è un terzo');
  assert.ok(Math.abs(larghezze[1] - w / 3) < 0.01, 'i due sesti non sono un terzo');
  assert.ok(Math.abs(larghezze[2] - w / 2) < 0.01, 'la metà non è una metà');
  assert.ok(Math.abs(larghezze[3] - w / 2) < 0.01, 'i tre sesti non sono una metà');
});

test('le frazioni equivalenti hanno la parte colorata identica', () => {
  const p = prims('mat-frazioni-equivalenti');
  const colorate = p.filter((q) => q.t === 'poly' && q.riempi === 'pienoVerde');
  assert.equal(colorate.length, 3, 'tre barre: 3/4, 6/8, 9/12');
  const l = colorate.map(largo);
  for (const x of l) {
    assert.ok(Math.abs(x - l[0]) < 0.01, `una barra colora ${x.toFixed(1)} invece di ${l[0].toFixed(1)}`);
  }
  // E vale davvero tre quarti della barra intera.
  const intera = p.find((q) => q.t === 'poly' && !q.riempi && Math.abs(largo(q) - 212) < 0.01);
  assert.ok(intera, 'manca la barra intera');
  assert.ok(Math.abs(l[0] / largo(intera) - 0.75) < 0.01, 'la parte colorata non è tre quarti');
});

test('nella frazione che manca il pezzo vuoto vale tre ottavi', () => {
  const p = prims('mat-frazione-manca');
  const colorata = p.find((q) => q.t === 'poly' && q.riempi === 'pienoVerde');
  const intera = p.find((q) => q.t === 'poly' && !q.riempi && Math.abs(largo(q) - 264) < 0.01);
  assert.ok(colorata && intera, 'servono la barra intera e la parte colorata');
  assert.ok(Math.abs(largo(colorata) / largo(intera) - 5 / 8) < 0.01, 'la parte presente non è cinque ottavi');
  const manca = (largo(intera) - largo(colorata)) / largo(intera);
  assert.ok(Math.abs(manca - 3 / 8) < 0.01, `manca ${manca} invece di 3/8`);
});

test('nella frazione di un numero ci sono tre gruppi da dieci e due sono presi', () => {
  const p = prims('mat-frazione-di-numero');
  const gettoni = p.filter((q) => q.t === 'cerchio' && Math.abs(q.r - 7) < 0.01);
  assert.equal(gettoni.length, 30, 'trenta gettoni, quanto dice la lezione');
  const presi = gettoni.filter((q) => q.riempi === 'pienoVerde');
  assert.equal(presi.length, 20, 'due terzi di 30 fanno 20');
});

test('nelle potenze il numero dei fattori corrisponde agli esponenti', () => {
  const p = prims('mat-potenze-regole');
  // Ogni fattore è un quadratino di 22 x 26 con dentro un 2.
  const due = p.filter((q) => q.t === 'testo' && q.testo === '2');
  assert.equal(due.length, 14, '4 + 3 fattori sopra, 7 sotto: in tutto 14');
  const righe = new Map();
  for (const q of due) {
    const k = Math.round(q.p.y / 10);
    righe.set(k, (righe.get(k) ?? 0) + 1);
  }
  const conteggi = [...righe.values()].sort((a, b) => a - b);
  assert.deepEqual(conteggi, [7, 7], 'sopra 4 + 3 = 7 fattori, sotto 7 fattori');
});

test('nella radice quadrata il lato del quadrato di area 9 vale 3 caselle', () => {
  const p = prims('mat-radice-quadrata');
  const quadrati = p.filter((q) => q.t === 'poly' && q.punti.length === 4 && Math.abs(largo(q) - alto(q)) < 0.5);
  assert.ok(quadrati.length >= 2, 'servono i due quadrati');
  const verde = quadrati.find((q) => q.riempi === 'pienoVerde');
  const ocra = quadrati.find((q) => q.riempi === 'pienoOcra');
  assert.ok(verde && ocra, 'servono il quadrato di area 9 e quello di area 3');
  // Il lato del quadrato di area 3 sta al lato di quello di area 9 come
  // radice di 3 sta a 3: è questo che rende visibile l irrazionalità.
  const rapporto = largo(ocra) / largo(verde);
  assert.ok(
    Math.abs(rapporto - Math.sqrt(3) / 3) < 0.01,
    `i lati stanno come ${rapporto.toFixed(3)} invece che come ${(Math.sqrt(3) / 3).toFixed(3)}`,
  );
});

test('gli insiemi numerici stanno davvero uno dentro l altro', () => {
  const p = F.figura('mat-insiemi-numerici');
  assert.ok(p, 'manca la figura degli insiemi');
  const sigle = p.prims.filter((q) => q.t === 'testo' && ['R', 'Q', 'Z', 'N'].includes(q.testo));
  assert.equal(sigle.length, 4, 'quattro insiemi: N, Z, Q, R');
  // I riquadri sono tracciati: il più esterno è il primo, e ognuno è più
  // piccolo del precedente.
  const riquadri = p.prims.filter((q) => q.t === 'path');
  assert.equal(riquadri.length, 4, 'quattro riquadri');
  const larghezze = riquadri.map((q) => {
    const xs = (q.d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number).filter((_, i) => i % 2 === 0);
    return Math.max(...xs) - Math.min(...xs);
  });
  for (let i = 1; i < larghezze.length; i++) {
    assert.ok(larghezze[i] < larghezze[i - 1], `il riquadro ${i + 1} non è più piccolo del precedente`);
  }
  // L ordine è quello giusto: R contiene Q contiene Z contiene N.
  const ordine = sigle.sort((a, b) => a.p.x - b.p.x).map((q) => q.testo);
  assert.deepEqual(ordine, ['R', 'Q', 'Z', 'N'], 'dal più esterno al più interno: R, Q, Z, N');
});

test('tutte le quindici figure del capitolo esistono', () => {
  const attese = [
    'mat-retta-interi', 'mat-somma-frazioni', 'mat-frazioni-equivalenti',
    'mat-frazione-di-numero', 'mat-frazione-decimale', 'mat-frazione-manca',
    'mat-parte-al-totale', 'mat-moltiplica-frazioni', 'mat-potenze-regole',
    'mat-potenze-dieci', 'mat-ordine-operazioni', 'mat-frazione-di-frazioni',
    'mat-espressione-passi', 'mat-radice-quadrata', 'mat-insiemi-numerici',
  ];
  for (const nome of attese) assert.ok(F.figura(nome), `manca ${nome}`);
  assert.equal(attese.length, 15, 'quindici lezioni, quindici figure');
});

// Lo stesso controllo che in fisica ha trovato la V sopra la pila: due
// scritte troppo vicine si impastano e diventano illeggibili. Qui ha trovato
// lo zero scritto due volte sulla retta dei numeri, una dalla tacca e una
// dal punto.
test('in nessuna figura di matematica due scritte si sovrappongono', () => {
  const guai = [];
  for (const nome of F.nomiFigure().filter((n) => n.startsWith('mat-'))) {
    const scritte = prims(nome).filter((q) => q.t === 'testo' && ((q.testo && q.testo.length) || q.chiave));
    for (let i = 0; i < scritte.length; i++) {
      for (let j = i + 1; j < scritte.length; j++) {
        const a = scritte[i];
        const b = scritte[j];
        const d = Math.hypot(a.p.x - b.p.x, a.p.y - b.p.y);
        if (d < 9) guai.push(`${nome}: "${a.testo || a.chiave}" e "${b.testo || b.chiave}" distanti ${d.toFixed(1)}`);
      }
    }
  }
  assert.deepEqual(guai, [], 'scritte accavallate');
});

// E questo avrebbe trovato i gettoni che uscivano dal riquadro del loro
// gruppo: un tondo disegnato dentro una scatola deve starci davvero.
test('i gettoni dei gruppi stanno dentro il loro riquadro', () => {
  const p = prims('mat-frazione-di-numero');
  const scatole = p.filter((q) => q.t === 'poly' && q.punti.length === 4 && Math.abs(largo(q) - 88) < 0.5);
  assert.equal(scatole.length, 3, 'tre gruppi');
  const gettoni = p.filter((q) => q.t === 'cerchio' && Math.abs(q.r - 7) < 0.01);
  for (const g of gettoni) {
    const dentro = scatole.some((s) => {
      const x0 = Math.min(...s.punti.map((q) => q.x));
      const x1 = Math.max(...s.punti.map((q) => q.x));
      const y0 = Math.min(...s.punti.map((q) => q.y));
      const y1 = Math.max(...s.punti.map((q) => q.y));
      return g.c.x - g.r >= x0 && g.c.x + g.r <= x1 && g.c.y - g.r >= y0 && g.c.y + g.r <= y1;
    });
    assert.ok(dentro, `un gettone in (${g.c.x}, ${g.c.y}) esce dal suo riquadro`);
  }
});

// Ogni numero di esempio deve cadere nella fascia del SUO insieme: se √3
// finisce dentro Q la figura insegna il contrario di quello che dice.
test('ogni esempio cade nella fascia del suo insieme', () => {
  const f = F.figura('mat-insiemi-numerici');
  const riquadri = f.prims.filter((q) => q.t === 'path');
  // Dal tracciato si ricavano i limiti verticali di ogni riquadro.
  const limiti = riquadri.map((q) => {
    const n = (q.d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
    const ys = n.filter((_, i) => i % 2 === 1);
    return { y0: Math.min(...ys), y1: Math.max(...ys) };
  });
  const esempi = f.prims.filter((q) => q.t === 'testo' && /[√πλ0-9]/.test(q.testo ?? '') && !['R', 'Q', 'Z', 'N'].includes(q.testo));
  assert.equal(esempi.length, 4, 'quattro esempi, uno per insieme');
  // Gli esempi sono in ordine dal più esterno al più interno.
  esempi.sort((a, b) => b.p.y - a.p.y);
  esempi.forEach((e, i) => {
    const mio = limiti[i];
    assert.ok(e.p.y <= mio.y1, `l esempio "${e.testo}" esce dal suo insieme in basso`);
    if (i + 1 < limiti.length) {
      const figlio = limiti[i + 1];
      assert.ok(
        e.p.y > figlio.y1,
        `l esempio "${e.testo}" cade dentro l insieme più piccolo invece che nella sua fascia`,
      );
    }
  });
});
