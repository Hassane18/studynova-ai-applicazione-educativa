// Le spiegazioni facoltative degli esercizi (corso completo di fisica).
const test = require('node:test');
const assert = require('node:assert/strict');
const { erroriTipici, erroreRiconosciuto } = require('../.math-build/study/spiegazioni.js');
const { isCorrect } = require('../.math-build/study/answers.js');

const ERRORI = [
  { answer: '432', why: 'Hai moltiplicato per 3,6: da km/h a m/s si divide.' },
  { answer: '0,12', why: 'Hai diviso per 1000 invece di moltiplicare.' },
];

test('un errore previsto viene riconosciuto, scritto in tutti i modi che il controllo accetta', () => {
  for (const scritta of ['432', ' 432 ', '432.', '432 ']) {
    assert.equal(erroreRiconosciuto(scritta, ERRORI), ERRORI[0].why);
  }
  // Virgola o punto decimale valgono uguali, come nel controllo delle risposte.
  assert.equal(erroreRiconosciuto('0.12', ERRORI), ERRORI[1].why);
  assert.equal(erroreRiconosciuto('0,12', ERRORI), ERRORI[1].why);
});

test('una risposta non prevista, vuota o senza elenco non riceve nessuna frase', () => {
  assert.equal(erroreRiconosciuto('31', ERRORI), null);
  assert.equal(erroreRiconosciuto('', ERRORI), null);
  assert.equal(erroreRiconosciuto('   ', ERRORI), null);
  assert.equal(erroreRiconosciuto('432', undefined), null);
  assert.equal(erroreRiconosciuto('432', []), null);
});

test('il riconoscimento usa la stessa regola di isCorrect', () => {
  // Se isCorrect considera uguali due scritture, anche l'errore tipico le considera uguali.
  for (const [a, b] of [['4,5', '4.5'], ['-3', '−3'], ['M/S', 'm/s'], ['x=5', 'x = 5']]) {
    assert.equal(isCorrect(a, b), true);
    assert.equal(erroreRiconosciuto(a, [{ answer: b, why: 'w' }]), 'w');
  }
});

test('erroriTipici tiene solo gli elementi ben fatti', () => {
  assert.deepEqual(erroriTipici(undefined), []);
  assert.deepEqual(erroriTipici('432'), []);
  assert.deepEqual(erroriTipici([null, 3, { answer: 1, why: 'x' }, { answer: 'a' }, ERRORI[0]]), [ERRORI[0]]);
  assert.deepEqual(erroriTipici(ERRORI), ERRORI);
});
