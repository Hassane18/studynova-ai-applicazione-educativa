// Test della logica dei laboratori: risposte, quiz, schede, progressi.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const dir = path.join(__dirname, '..', '.math-build');
const A = require(path.join(dir, 'study', 'answers.js'));
const Q = require(path.join(dir, 'study', 'quiz.js'));
const W = require(path.join(dir, 'study', 'worksheet.js'));
const P = require(path.join(dir, 'study', 'progress.js'));
const F = require(path.join(dir, 'math', 'fractions.js'));

// ---------- Controllo delle risposte ----------
test('la risposta è giusta se coincide, senza badare a maiuscole, spazi e punto finale', () => {
  assert.equal(A.isCorrect('  viele   grüße. ', 'Viele Grüße'), true);
  assert.equal(A.isCorrect('Hast du Lust?', 'Hast du Lust?'), true);
});

test('gli accenti contano e la risposta vuota è sbagliata', () => {
  assert.equal(A.isCorrect('Viele Grusse', 'Viele Grüße'), false);
  assert.equal(A.isCorrect('   ', 'Viele Grüße'), false);
});

test('segno meno, decimali ed esponenti si possono scrivere in più modi, ma le cifre contano', () => {
  assert.equal(A.isCorrect('x=-6/5', 'x = −6/5'), true);
  assert.equal(A.isCorrect('0.75', '0,75'), true);
  assert.equal(A.isCorrect('2,20 franchi', '2.20 franchi'), true);
  assert.equal(A.isCorrect('5 m/s2', '5 m/s²'), true);
  assert.equal(A.isCorrect('x>2', 'x > 2'), true);
  assert.equal(A.isCorrect('x = 6/5', 'x = −6/5'), false, 'il segno conta');
  assert.equal(A.isCorrect('0,7', '0,75'), false, 'le cifre contano');
});

// ---------- Quiz ----------
const pool = [
  { question: 'Q1', answer: 'mother' },
  { question: 'Q2', answer: 'father' },
  { question: 'Q3', answer: 'brother' },
  { question: 'Q4', answer: 'sister' },
  { question: 'Q5', answer: 'parents' },
  { question: 'Q6', answer: 'a very long answer that should never become a quiz option because it is too long' },
];

test('il quiz ha 4 opzioni, una sola giusta, e la risposta giusta è davvero tra le opzioni', () => {
  let seed = 7;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const quiz = Q.makeQuiz(pool, 3, random);
  assert.equal(quiz.length, 3);
  for (const q of quiz) {
    assert.equal(q.options.length, 4);
    assert.equal(new Set(q.options).size, 4, 'le opzioni non devono ripetersi');
    assert.equal(q.options[q.correct], q.answer);
    assert.ok(!q.options.some((o) => o.startsWith('a very long')), 'le risposte lunghe non entrano nel quiz');
  }
});

test('servono almeno 4 risposte diverse per fare un quiz', () => {
  assert.throws(() => Q.makeQuiz([{ question: 'a', answer: 'x' }, { question: 'b', answer: 'y' }], 1), /quiz\.err\.needFour/);
});

// ---------- Schede ----------
test('la scheda contiene titolo, esercizi numerati e le soluzioni solo se richieste', () => {
  const sections = [{ title: 'Lezione 1', exercises: [{ question: 'Scrivi <b>il</b> verbo', answer: 'sein' }] }];
  const withoutAnswers = W.buildWorksheetHtml({ title: 'Scheda', subject: 'Tedesco', sections, withAnswers: false });
  assert.ok(withoutAnswers.includes('<h1>Scheda</h1>'));
  assert.ok(withoutAnswers.includes('1.'));
  assert.ok(withoutAnswers.includes('Scrivi &lt;b&gt;il&lt;/b&gt; verbo'), 'il testo deve essere protetto dall’HTML');
  assert.ok(!withoutAnswers.includes('Soluzioni'));

  const withAnswers = W.buildWorksheetHtml({ title: 'Scheda', subject: 'Tedesco', sections, withAnswers: true });
  assert.ok(withAnswers.includes('Soluzioni'));
  assert.ok(withAnswers.includes('sein'));
});

// ---------- Progressi ----------
const lessons = [
  { id: 'a1', subjectId: 'tedesco', topic: 'A1 – Grammatica' },
  { id: 'a2', subjectId: 'tedesco', topic: 'A1 – Grammatica' },
  { id: 'b1', subjectId: 'tedesco', topic: 'A2 – Lessico' },
  { id: 'c1', subjectId: 'inglese', topic: 'A1 – Grammatica' },
];

test('il riepilogo conta le lezioni per materia e per argomento', () => {
  const s = P.summarizeProgress(lessons, new Set(['a1', 'b1']));
  assert.deepEqual(s.overall, { done: 2, total: 4 });
  assert.deepEqual(s.bySubject.tedesco.done, 2);
  assert.deepEqual(s.bySubject.tedesco.total, 3);
  assert.deepEqual(s.bySubject.tedesco.topics.map((t) => [t.name, t.done, t.total]), [
    ['A1 – Grammatica', 1, 2],
    ['A2 – Lessico', 1, 1],
  ]);
  assert.equal(s.bySubject.inglese.done, 0);
});

test('gli argomenti da ripassare sono quelli senza nessuna lezione completata', () => {
  const s = P.summarizeProgress(lessons, new Set(['a1']));
  const todo = P.topicsToReview(s.bySubject.tedesco).map((t) => t.name);
  assert.deepEqual(todo, ['A2 – Lessico']);
});

// ---------- Frazioni impilate ----------
// La regola decide che cosa si disegna con numeratore sopra e denominatore sotto.
// Conta tanto quello che prende quanto quello che lascia stare.

test('riconosce le frazioni scritte con cifre attaccate alla barra', () => {
  for (const testo of ['1/2', 'ho mangiato 3/4 di pizza', '15/100 = 0,15', 'il tempo è 4/4']) {
    assert.equal(F.hasFraction(testo), true, testo);
  }
});

test('lascia stare quello che frazione non è', () => {
  for (const testo of ['la velocità è 30 m/s', '90 km/h', 'a/(x−b)', '3 / 4 fa 0,75', 'due terzi', 'km/h e m/s']) {
    assert.equal(F.hasFraction(testo), false, testo);
  }
});

test('spezza la riga in testo e frazioni, senza perdere un carattere', () => {
  const righe = [
    'Semplifica 2/4 e poi 8/10.',
    '1/2',
    'niente frazioni qui',
    '2/4 + 2/6',
    'Il risultato è 10/12.',
  ];
  for (const riga of righe) {
    const pezzi = F.splitFractions(riga);
    const ricostruita = pezzi
      .map((p) => (p.kind === 'frac' ? `${p.num}/${p.den}` : p.text))
      .join('');
    assert.equal(ricostruita, riga, riga);
  }
});

test('legge numeratore e denominatore giusti', () => {
  const pezzi = F.splitFractions('Confronta 2/4 con 10/12.');
  const frazioni = pezzi.filter((p) => p.kind === 'frac');
  assert.deepEqual(
    frazioni.map((p) => [p.num, p.den]),
    [['2', '4'], ['10', '12']],
  );
});

test('un testo senza frazioni torna in un pezzo solo', () => {
  const pezzi = F.splitFractions('La velocità media è 30 m/s.');
  assert.equal(pezzi.length, 1);
  assert.equal(pezzi[0].kind, 'text');
});

test('la scheda da stampare impila le frazioni e non rompe l\'HTML', () => {
  const html = W.buildWorksheetHtml({
    title: 'Frazioni',
    subject: 'Matematica',
    sections: [{ title: 'Esercizi', exercises: [{ question: 'Semplifica 2/4 <b>subito</b>', answer: '1/2' }] }],
    withAnswers: true,
  });
  assert.match(html, /<span class="fr"><span class="n">2<\/span><span class="d">4<\/span><\/span>/);
  assert.match(html, /<span class="fr"><span class="n">1<\/span><span class="d">2<\/span><\/span>/);
  // Il testo intorno resta protetto: i tag scritti dallo studente non diventano HTML.
  assert.match(html, /&lt;b&gt;subito&lt;\/b&gt;/);
  assert.ok(!html.includes('<b>subito</b>'));
});

test('le soluzioni della scheda sono numerate una volta sola', () => {
  const html = W.buildWorksheetHtml({
    title: 'Prova',
    subject: 'Matematica',
    withAnswers: true,
    sections: [{ title: 'Esercizi', exercises: [{ question: 'Quanto fa 2 + 2?', answer: '4' }] }],
  });
  // Il numero lo scrive la scheda, in grassetto come negli esercizi: quello
  // dell'elenco <ol> è spento, altrimenti si leggerebbe « 1. 1. 4 ».
  assert.match(html, /\.answers ol \{[^}]*list-style: none/);
  assert.match(html, /<li><b>1\.<\/b> 4<\/li>/);
});
