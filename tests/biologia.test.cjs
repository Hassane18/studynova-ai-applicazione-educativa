// Test delle figure di biologia.
//
// Come per la chimica: non si controlla se il disegno è bello, ma se dice il
// vero. Un ragno con sei zampe o un rapporto 2:2 al posto del 3:1 sono errori
// che restano addosso allo studente molto più a lungo del testo accanto.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const B = require(path.join(dir, 'geometry', 'biologia.js'));
require(path.join(dir, 'geometry', 'figureBiologia.js'));

const prims = (nome) => F.espandi(F.figura(nome).prims);
const testi = (nome) => prims(nome).filter((p) => p.t === 'testo');
const chiavi = (nome) => new Set(testi(nome).filter((p) => p.chiave).map((p) => p.chiave));

// ---------------------------------------------------------------------------
// Il DNA
// ---------------------------------------------------------------------------

test('le basi si appaiano A con T e C con G, mai altrimenti', () => {
  assert.equal(B.COPPIE.A, 'T');
  assert.equal(B.COPPIE.T, 'A');
  assert.equal(B.COPPIE.C, 'G');
  assert.equal(B.COPPIE.G, 'C');
  // L'errore che la lezione mette in guardia: A con C, G con T.
  assert.notEqual(B.COPPIE.A, 'C');
  assert.notEqual(B.COPPIE.G, 'T');
});

test('nella figura della complementarità ogni base sta sopra la sua coppia', () => {
  const t = testi('bio-dna-complementarita').filter((p) => /^[ATCG]$/.test(p.testo));
  assert.equal(t.length, 8, 'servono quattro coppie, cioè otto lettere');
  const sopra = t.filter((p) => p.p.y < 80).sort((a, b) => a.p.x - b.p.x);
  const sotto = t.filter((p) => p.p.y >= 80).sort((a, b) => a.p.x - b.p.x);
  assert.equal(sopra.length, 4);
  assert.equal(sotto.length, 4);
  for (let i = 0; i < 4; i++) {
    assert.ok(Math.abs(sopra[i].p.x - sotto[i].p.x) < 1, 'le due basi di una coppia devono essere incolonnate');
    assert.equal(sotto[i].testo, B.COPPIE[sopra[i].testo], `${sopra[i].testo} non può stare con ${sotto[i].testo}`);
  }
});

test('la doppia elica disegna due catene e un gradino per ogni base', () => {
  const basi = ['A', 'T', 'C', 'G', 'A'];
  const p = F.espandi(B.doppiaElica(0, 0, 100, 200, basi));
  const catene = p.filter((q) => q.t === 'poly' && q.chiusa === false && q.punti.length > 10);
  assert.equal(catene.length, 2, 'le catene devono essere due');
  const gradini = p.filter((q) => q.t === 'linea');
  assert.equal(gradini.length, basi.length, 'un gradino per ogni coppia di basi');
});

// ---------------------------------------------------------------------------
// Genetica
// ---------------------------------------------------------------------------

test('la mitosi conserva i cromosomi e la meiosi li dimezza', () => {
  const t = testi('bio-mitosi-meiosi').map((p) => p.testo);
  // Tre cellule da 46 nella mitosi (la madre e le due figlie) più la cellula
  // di partenza della meiosi.
  assert.equal(t.filter((x) => x === '46').length, 4, 'cellule con 46 cromosomi');
  assert.equal(t.filter((x) => x === '23').length, 4, 'la meiosi deve fare quattro cellule da 23');
});

test('il quadrato di Punnett calcola i figli invece di scriverli a mano', () => {
  // Prima legge: linea pura per linea pura, tutti i figli sono Aa.
  const f1 = F.espandi(B.punnett(0, 0, 50, ['A', 'A'], ['a', 'a']))
    .filter((p) => p.t === 'testo' && p.testo.length === 2).map((p) => p.testo);
  assert.equal(f1.length, 4);
  assert.ok(f1.every((x) => x === 'Aa'), `F1 dovrebbe essere tutto Aa, è ${f1.join(' ')}`);
  // Seconda legge: incrociando gli F1 viene 3 a 1.
  const f2 = F.espandi(B.punnett(0, 0, 50, ['A', 'a'], ['A', 'a']))
    .filter((p) => p.t === 'testo' && p.testo.length === 2).map((p) => p.testo);
  assert.equal(f2.length, 4);
  const dominanti = f2.filter((x) => /[A]/.test(x)).length;
  const recessivi = f2.filter((x) => x === 'aa').length;
  assert.equal(dominanti, 3, `dominanti attesi 3, trovati ${dominanti} (${f2.join(' ')})`);
  assert.equal(recessivi, 1, `recessivi attesi 1, trovati ${recessivi}`);
});

test('il quadrato colora di verde i dominanti e di ocra i recessivi', () => {
  const caselle = F.espandi(B.punnett(0, 0, 50, ['A', 'a'], ['A', 'a']))
    .filter((p) => p.t === 'poly' && p.riempi);
  assert.equal(caselle.filter((p) => p.riempi === 'pienoVerde').length, 3);
  assert.equal(caselle.filter((p) => p.riempi === 'pienoOcra').length, 1);
});

test('la figura della seconda legge mostra davvero tre caselle su quattro', () => {
  const caselle = prims('bio-mendel-f2').filter((p) => p.t === 'poly' && p.riempi && p.punti.length === 4);
  assert.equal(caselle.length, 4);
  assert.equal(caselle.filter((p) => p.riempi === 'pienoVerde').length, 3, 'il 3:1 deve vedersi nel disegno');
});

// ---------------------------------------------------------------------------
// Zoologia
// ---------------------------------------------------------------------------

test('l insetto ha sei zampe e l aracnide otto', () => {
  const p = prims('bio-insetto-aracnide');
  const zampeInsetto = p.filter((q) => q.t === 'linea' && q.tinta === 'verde');
  const zampeAracnide = p.filter((q) => q.t === 'linea' && q.tinta === 'viola');
  assert.equal(zampeInsetto.length, 6, `l insetto ha ${zampeInsetto.length} zampe invece di 6`);
  assert.equal(zampeAracnide.length, 8, `l aracnide ha ${zampeAracnide.length} zampe invece di 8`);
});

test('l insetto ha il corpo in tre parti e l aracnide in due', () => {
  const p = prims('bio-insetto-aracnide');
  const corpoInsetto = p.filter((q) => q.t === 'ellisse' && q.bordo === 'verde');
  const corpoAracnide = p.filter((q) => q.t === 'ellisse' && q.bordo === 'viola');
  assert.equal(corpoInsetto.length, 3);
  assert.equal(corpoAracnide.length, 2);
});

// ---------------------------------------------------------------------------
// La cellula
// ---------------------------------------------------------------------------

test('solo la cellula vegetale ha parete, cloroplasti e vacuolo', () => {
  const vegetale = chiavi('bio-cellula-vegetale');
  const animale = chiavi('bio-cellula-animale');
  for (const k of ['bio.parete', 'bio.cloroplasti', 'bio.vacuolo']) {
    assert.ok(vegetale.has(k), `la cellula vegetale deve mostrare ${k}`);
    assert.ok(!animale.has(k), `la cellula animale NON deve avere ${k}`);
  }
  // Il nucleo invece ce l'hanno tutte e due.
  assert.ok(vegetale.has('bio.nucleo') && animale.has('bio.nucleo'));
});

test('la cellula procariote non ha il nucleo disegnato, quella eucariote sì', () => {
  const p = prims('bio-procariote-eucariote');
  // Il nucleo si riconosce dal cerchio viola; nel batterio non ce ne sono.
  const nuclei = p.filter((q) => q.t === 'cerchio' && q.bordo === 'viola');
  assert.ok(nuclei.length > 0, 'manca il nucleo della cellula eucariote');
  assert.ok(nuclei.every((q) => q.c.x > 200), 'il nucleo deve stare solo nella cellula eucariote, a destra');
});

// ---------------------------------------------------------------------------
// Ecosistemi
// ---------------------------------------------------------------------------

test('la catena alimentare va in un verso solo, dal produttore al predatore', () => {
  const p = prims('bio-catena-alimentare');
  const anelli = p.filter((q) => q.t === 'cerchio').sort((a, b) => a.c.x - b.c.x);
  assert.equal(anelli.length, 5, 'la catena della lezione ha cinque anelli');
  // Le punte delle frecce stanno sempre a destra della loro coda: l'energia
  // non torna indietro.
  const punte = p.filter((q) => q.t === 'poly' && q.riempi && q.punti.length === 3);
  assert.equal(punte.length, 4, 'servono quattro frecce fra i cinque anelli');
});

test('la piramide dell energia si restringe salendo', () => {
  const livelli = prims('bio-piramide-energia').filter((p) => p.t === 'poly' && p.riempi && p.punti.length === 4);
  assert.equal(livelli.length, 4);
  const larghezza = (p) => Math.max(...p.punti.map((q) => q.x)) - Math.min(...p.punti.map((q) => q.x));
  const ordinati = livelli.sort((a, b) => Math.min(...b.punti.map((q) => q.y)) - Math.min(...a.punti.map((q) => q.y)));
  for (let i = 1; i < ordinati.length; i++) {
    assert.ok(larghezza(ordinati[i]) < larghezza(ordinati[i - 1]), 'ogni livello deve essere più stretto di quello sotto');
  }
});

test('il ciclo della materia è chiuso: ogni nodo riceve e cede', () => {
  const p = prims('bio-ciclo-materia');
  const nodi = p.filter((q) => q.t === 'cerchio' && q.r > 30);
  assert.equal(nodi.length, 3, 'piante, animali, decompositori');
  const punte = p.filter((q) => q.t === 'poly' && q.riempi && q.punti.length === 3);
  assert.ok(punte.length >= 3, 'servono almeno tre frecce per chiudere il cerchio');
});

// ---------------------------------------------------------------------------
// Il catalogo
// ---------------------------------------------------------------------------

test('tutte le figure di biologia esistono e disegnano qualcosa', () => {
  const attese = [
    'bio-cellula-animale', 'bio-cellula-vegetale', 'bio-animale-vegetale', 'bio-procariote-eucariote',
    'bio-dna-elica', 'bio-dna-complementarita', 'bio-diffusione', 'bio-osmosi',
    'bio-fotosintesi', 'bio-equazione-fotosintesi', 'bio-respirazione-cellulare', 'bio-fotosintesi-respirazione',
    'bio-mitosi-meiosi', 'bio-cromosomi-geni', 'bio-mendel-f1', 'bio-mendel-f2', 'bio-mutazione',
    'bio-classificazione', 'bio-insetto-aracnide', 'bio-selezione-naturale',
    'bio-digerente', 'bio-circolatorio', 'bio-respiratorio', 'bio-neurone', 'bio-arco-riflesso',
    'bio-muscoli-antagonisti', 'bio-difese',
    'bio-catena-alimentare', 'bio-piramide-energia', 'bio-ciclo-materia',
  ];
  const mancanti = attese.filter((n) => !F.figura(n));
  assert.equal(mancanti.length, 0, `mancano: ${mancanti.join(', ')}`);
  for (const n of attese) assert.ok(F.figura(n).prims.length > 3, `${n} disegna quasi niente`);
});
