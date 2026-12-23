// Test della calcolatrice della scheda Esercizi. Si eseguono dopo la
// compilazione in .math-build (vedi npm run test:math).
//
// Una calcolatrice sbagliata insegna conti sbagliati, quindi qui si controlla
// tutto: la precedenza delle operazioni, le parentesi, la radice, il per cento,
// gli errori che deve rifiutare e il comportamento dei tasti.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const dir = path.join(__dirname, '..', '.math-build');
const K = require(path.join(dir, 'math', 'calculator.js'));

// Scorciatoia: premi una sequenza di tasti partendo da zero.
function premi(...tasti) {
  return tasti.reduce((stato, tasto) => K.pressKey(stato, tasto), K.EMPTY_CALC);
}

function errore(expr) {
  try {
    K.evaluate(expr);
    return null;
  } catch (e) {
    return e.message;
  }
}

// ---------- Il calcolo ----------

test('le quattro operazioni', () => {
  assert.equal(K.evaluate('2+3'), 5);
  assert.equal(K.evaluate('9-4'), 5);
  assert.equal(K.evaluate('6×7'), 42);
  assert.equal(K.evaluate('84÷4'), 21);
});

test('la moltiplicazione viene prima della somma', () => {
  assert.equal(K.evaluate('2+3×4'), 14);
  assert.equal(K.evaluate('2×3+4'), 10);
  assert.equal(K.evaluate('20-2×5'), 10);
  assert.equal(K.evaluate('100÷10÷2'), 5);
});

test('le sottrazioni si leggono da sinistra a destra', () => {
  assert.equal(K.evaluate('10-3-2'), 5);
  assert.equal(K.evaluate('10-(3-2)'), 9);
});

test('le parentesi cambiano l’ordine', () => {
  assert.equal(K.evaluate('(2+3)×4'), 20);
  assert.equal(K.evaluate('((1+2)×(3+4))'), 21);
  assert.equal(K.evaluate('2×(3+(4-1))'), 12);
});

test('una parentesi lasciata aperta si chiude da sola', () => {
  assert.equal(K.closeOpenParens('(2+3'), '(2+3)');
  assert.equal(K.closeOpenParens('((2+3)'), '((2+3))');
  assert.equal(K.closeOpenParens('(2+3)'), '(2+3)');
  assert.equal(K.evaluate('(2+3'), 5);
});

test('la moltiplicazione sottintesa', () => {
  assert.equal(K.evaluate('2(3+4)'), 14);
  assert.equal(K.evaluate('(1+1)(2+2)'), 8);
  assert.equal(K.evaluate('2√9'), 6);
});

test('la radice quadrata', () => {
  assert.equal(K.evaluate('√9'), 3);
  assert.equal(K.evaluate('√16+9'), 13); // la radice prende solo il 16
  assert.equal(K.evaluate('√(16+9)'), 5);
  assert.equal(K.evaluate('√9×2'), 6); // non √18
  // √2 × √2 in virgola mobile dà 2.0000000000000004: il numero grezzo è quello,
  // ed è giusto che lo sia. Allo studente si mostra il risultato scritto, dove
  // formatResult ha già tolto il rumore.
  assert.equal(K.formatResult(K.evaluate('√2×√2')), '2');
});

test('il per cento divide per cento', () => {
  assert.equal(K.evaluate('50%'), 0.5);
  assert.equal(K.evaluate('200×15%'), 30);
  assert.equal(K.evaluate('15%×80'), 12);
  assert.equal(K.evaluate('(20+30)%'), 0.5);
});

test('il meno davanti a un numero', () => {
  assert.equal(K.evaluate('-5'), -5);
  assert.equal(K.evaluate('-5+8'), 3);
  assert.equal(K.evaluate('3×-2'), -6);
  assert.equal(K.evaluate('-(2+3)'), -5);
});

test('i decimali si scrivono con il punto o con la virgola', () => {
  assert.equal(K.evaluate('0.5+0.5'), 1);
  assert.equal(K.evaluate('0,5+0,5'), 1);
  assert.equal(K.evaluate('1,5×2'), 3);
});

test('i segni scritti in modi diversi valgono lo stesso', () => {
  assert.equal(K.evaluate('6*7'), 42);
  assert.equal(K.evaluate('84/4'), 21);
  assert.equal(K.evaluate('9−4'), 5); // meno tipografico
});

// ---------- Gli errori ----------

test('non si divide per zero', () => {
  assert.equal(errore('5÷0'), 'calcTool.err.divZero');
  assert.equal(errore('5÷(3-3)'), 'calcTool.err.divZero');
});

test('la radice di un numero negativo si rifiuta', () => {
  assert.equal(errore('√-4'), 'calcTool.err.negRoot');
});

test('un calcolo incompleto si rifiuta invece di indovinare', () => {
  assert.equal(errore(''), 'calcTool.err.syntax');
  assert.equal(errore('2+'), 'calcTool.err.syntax');
  assert.equal(errore('×5'), 'calcTool.err.syntax');
  assert.equal(errore('2+)3('), 'calcTool.err.syntax');
  assert.equal(errore('2 3 +'), 'calcTool.err.syntax');
});

// ---------- Come si scrivono i numeri ----------

test('i risultati interi restano interi', () => {
  assert.equal(K.formatResult(42), '42');
  assert.equal(K.formatResult(0), '0');
});

test('il rumore dei decimali del computer non si vede', () => {
  assert.equal(K.formatResult(0.1 + 0.2), '0.3');
  assert.equal(K.formatResult(K.evaluate('0,1+0,2')), '0.3');
});

test('il separatore segue la lingua', () => {
  assert.equal(K.formatResult(1.5, ','), '1,5');
  assert.equal(K.formatResult(1.5, '.'), '1.5');
  assert.equal(K.displayExpr('1.5+2.5', ','), '1,5+2,5');
  assert.equal(K.displayExpr('1.5+2.5', '.'), '1.5+2.5');
});

test('il meno si mostra con il segno tipografico', () => {
  assert.equal(K.formatResult(-7), '−7');
  assert.equal(K.displayExpr('5-3'), '5−3');
});

// ---------- I tasti ----------

test('le cifre si accodano', () => {
  assert.equal(premi('1', '2', '3').expr, '123');
});

test('solo il meno può aprire un calcolo', () => {
  assert.equal(premi('sub').expr, '-');
  assert.equal(premi('mul').expr, '');
  assert.equal(premi('div').expr, '');
  assert.equal(premi('add').expr, '');
});

test('un segno subito dopo un altro lo sostituisce', () => {
  assert.equal(premi('2', 'add', 'mul').expr, '2×');
  assert.equal(premi('2', 'add', 'add').expr, '2+');
});

test('il punto decimale non si ripete nello stesso numero', () => {
  assert.equal(premi('1', 'dec', '5', 'dec').expr, '1.5');
  assert.equal(premi('1', 'dec', '5', 'add', '2', 'dec', '5').expr, '1.5+2.5');
});

test('lo zero davanti al punto si mette da solo', () => {
  assert.equal(premi('dec', '5').expr, '0.5');
  assert.equal(premi('2', 'add', 'dec', '5').expr, '2+0.5');
});

test('il per cento va solo dopo qualcosa', () => {
  assert.equal(premi('pct').expr, '');
  assert.equal(premi('5', '0', 'pct').expr, '50%');
  assert.equal(premi('2', 'add', 'pct').expr, '2+');
});

test('la parentesi chiusa solo se ce n’è una aperta', () => {
  assert.equal(premi('close').expr, '');
  assert.equal(premi('2', 'close').expr, '2');
  assert.equal(premi('open', '2', 'close').expr, '(2)');
  assert.equal(premi('open', 'close').expr, '(');
});

test('cancella l’ultimo segno, e cancella tutto', () => {
  assert.equal(premi('1', '2', '3', 'back').expr, '12');
  assert.equal(premi('1', '2', 'clear').expr, '');
});

test('uguale calcola e mette il conto nella cronologia', () => {
  const s = premi('2', 'add', '3', 'equals');
  assert.equal(s.result, '5');
  assert.equal(s.history.length, 1);
  assert.deepEqual(s.history[0], { expr: '2+3', result: '5' });
  assert.equal(s.errorKey, null);
});

test('un calcolo sbagliato mostra l’errore e non perde l’espressione', () => {
  const s = premi('5', 'div', '0', 'equals');
  assert.equal(s.errorKey, 'calcTool.err.divZero');
  assert.equal(s.expr, '5÷0');
  assert.equal(s.result, null);
  // Il primo « cancella » toglie l'errore, non la cifra.
  const dopo = K.pressKey(s, 'back');
  assert.equal(dopo.errorKey, null);
  assert.equal(dopo.expr, '5÷0');
});

test('dopo un uguale una cifra comincia un calcolo nuovo', () => {
  const s = premi('2', 'add', '3', 'equals');
  assert.equal(K.pressKey(s, '7').expr, '7');
});

test('dopo un uguale un segno continua dal risultato', () => {
  const s = premi('2', 'add', '3', 'equals');
  const dopo = K.pressKey(s, 'mul');
  assert.equal(dopo.expr, '5×');
  assert.equal(K.pressKey(dopo, '2').expr, '5×2');
});

test('ANS riusa il risultato precedente', () => {
  const s = premi('2', 'add', '3', 'equals');
  const nuovo = K.pressKey(K.pressKey(s, '7'), 'mul');
  const conAns = K.pressKey(nuovo, 'ans');
  assert.equal(conAns.expr, '7×5');
  assert.equal(K.evaluate(conAns.expr), 35);
});

test('ANS non si incolla a una cifra', () => {
  const s = premi('2', 'add', '3', 'equals');
  const nuovo = K.pressKey(s, '7');
  assert.equal(K.pressKey(nuovo, 'ans').expr, '7');
});

test('la cronologia tiene i conti dal più recente e si può ripetere', () => {
  let s = premi('2', 'add', '3', 'equals');
  s = K.pressKey(s, '4');
  s = K.pressKey(s, 'mul');
  s = K.pressKey(s, '5');
  s = K.pressKey(s, 'equals');
  assert.equal(s.history.length, 2);
  assert.equal(s.history[0].expr, '4×5');
  assert.equal(s.history[1].expr, '2+3');
  // Ripescando il secondo si ritrova l'espressione pronta da ricalcolare.
  const ripreso = K.recall(s, 1);
  assert.equal(ripreso.expr, '2+3');
  assert.equal(ripreso.result, null);
  assert.equal(K.pressKey(ripreso, 'equals').result, '5');
});

test('cancella tutto non butta via la cronologia', () => {
  const s = premi('2', 'add', '3', 'equals');
  const pulito = K.pressKey(s, 'clear');
  assert.equal(pulito.expr, '');
  assert.equal(pulito.result, null);
  assert.equal(pulito.history.length, 1);
  // Mentre svuotare la cronologia è una scelta a parte.
  assert.equal(K.clearHistory(s).history.length, 0);
});

test('uno stato appena creato non ha niente dentro', () => {
  assert.deepEqual(K.EMPTY_CALC, { expr: '', result: null, errorKey: null, history: [], deg: true });
});

test('un conto lungo come quelli della scuola media', () => {
  const s = premi(
    'open', '1', '2', 'add', '8', 'close', 'mul', '3', 'sub', 'root', '2', '5',
  );
  assert.equal(s.expr, '(12+8)×3-√25');
  assert.equal(K.evaluate(s.expr), 55);
  assert.equal(K.pressKey(s, 'equals').result, '55');
});

// ---------- La modalità scientifica ----------
//
// Qui si controlla ogni funzione una per una. Il confronto si fa sul numero
// scritto, non su quello grezzo: sin(30) in virgola mobile dà
// 0.49999999999999994, ed è giusto che lo studente legga 0,5.

function scritto(expr, deg) {
  return K.formatResult(K.evaluate(expr, deg));
}

test('seno, coseno e tangente in gradi', () => {
  assert.equal(scritto('sin(30)'), '0.5');
  assert.equal(scritto('cos(60)'), '0.5');
  assert.equal(scritto('tan(45)'), '1');
  assert.equal(scritto('sin(0)'), '0');
  assert.equal(scritto('cos(90)'), '0');
  assert.equal(scritto('sin(180)'), '0');
});

test('in radianti gli stessi conti danno altro', () => {
  assert.equal(scritto('sin(π÷2)', false), '1');
  assert.equal(scritto('cos(π)', false), '−1');
  assert.equal(scritto('sin(0)', false), '0');
  assert.notEqual(scritto('sin(30)', true), scritto('sin(30)', false));
});

test('a 90 gradi la tangente non esiste, e lo dice', () => {
  assert.equal(errore('tan(90)'), 'calcTool.err.undefined');
  assert.equal(errore('tan(270)'), 'calcTool.err.undefined');
  assert.equal(errore('tan(-90)'), 'calcTool.err.undefined');
});

test('le funzioni iperboliche, che non sono angoli', () => {
  assert.equal(scritto('sinh(0)'), '0');
  assert.equal(scritto('cosh(0)'), '1');
  assert.equal(scritto('tanh(0)'), '0');
  // Gradi o radianti non le toccano: il loro argomento non è un angolo.
  assert.equal(scritto('cosh(1)', true), scritto('cosh(1)', false));
  assert.equal(scritto('sinh(1)', true), scritto('sinh(1)', false));
});

test('i logaritmi', () => {
  assert.equal(scritto('log(100)'), '2');
  assert.equal(scritto('log(1000)'), '3');
  assert.equal(scritto('log(1)'), '0');
  assert.equal(scritto('ln(1)'), '0');
  assert.equal(scritto('ln(e)'), '1');
  assert.equal(errore('log(0)'), 'calcTool.err.log');
  assert.equal(errore('ln(-2)'), 'calcTool.err.log');
});

test('le due costanti', () => {
  assert.equal(scritto('π'), '3.141592654');
  assert.equal(scritto('e'), '2.718281828');
  assert.equal(scritto('2π'), K.formatResult(2 * Math.PI));
});

test('potenze', () => {
  assert.equal(scritto('2^10'), '1024');
  assert.equal(scritto('5²'), '25');
  assert.equal(scritto('3³'), '27');
  assert.equal(scritto('2^-2'), '0.25');
  assert.equal(scritto('2^3^2'), '512'); // si legge da destra: 2^(3^2)
  assert.equal(scritto('-2²'), '−4');    // prima il quadrato, poi il meno
  assert.equal(scritto('10^(2)'), '100');
  assert.equal(scritto('e^(0)'), '1');
});

test('radici', () => {
  assert.equal(scritto('∛27'), '3');
  assert.equal(scritto('∛(-8)'), '−2'); // la radice cubica di un negativo esiste
  assert.equal(scritto('3ʸ√27'), '3');
  assert.equal(scritto('4ʸ√16'), '2');
  assert.equal(scritto('2ʸ√9'), '3');
  assert.equal(errore('2ʸ√(-9)'), 'calcTool.err.negRoot');
  assert.equal(errore('0ʸ√9'), 'calcTool.err.root');
});

test('fattoriale e reciproco', () => {
  assert.equal(scritto('5!'), '120');
  assert.equal(scritto('0!'), '1');
  assert.equal(scritto('4!+1'), '25');
  assert.equal(scritto('4⁻¹'), '0.25');
  assert.equal(scritto('0,5⁻¹'), '2');
  assert.equal(errore('(-3)!'), 'calcTool.err.factorial');
  assert.equal(errore('2,5!'), 'calcTool.err.factorial');
  assert.equal(errore('0⁻¹'), 'calcTool.err.divZero');
  assert.equal(errore('200!'), 'calcTool.err.tooBig');
});

test('le funzioni si combinano fra loro', () => {
  assert.equal(scritto('sin(30)+cos(60)'), '1');
  assert.equal(scritto('2×sin(30)'), '1');
  assert.equal(scritto('log(10^(3))'), '3');
  assert.equal(scritto('√(3²+4²)'), '5');
  // L'identità fondamentale della trigonometria, per qualunque angolo.
  assert.equal(scritto('sin(30)²+cos(30)²'), '1');
  assert.equal(scritto('sin(37)²+cos(37)²'), '1');
});

test('anche le parentesi delle funzioni si chiudono da sole', () => {
  assert.equal(scritto('sin(30'), '0.5');
  assert.equal(scritto('log(100'), '2');
  assert.equal(scritto('√(3²+4²'), '5');
});

test('i tasti scientifici scrivono quello che devono', () => {
  assert.equal(premi('sin').expr, 'sin(');
  assert.equal(premi('sin', '3', '0').expr, 'sin(30');
  assert.equal(premi('ln').expr, 'ln(');
  assert.equal(premi('log').expr, 'log(');
  assert.equal(premi('pi').expr, 'π');
  assert.equal(premi('euler').expr, 'e');
  assert.equal(premi('cbrt', '2', '7').expr, '∛27');
  assert.equal(premi('exp').expr, 'e^(');
  assert.equal(premi('ten').expr, '10^(');
});

test('le code vanno solo dopo un numero', () => {
  assert.equal(premi('sq').expr, '');
  assert.equal(premi('fact').expr, '');
  assert.equal(premi('inv').expr, '');
  assert.equal(premi('5', 'sq').expr, '5²');
  assert.equal(premi('5', 'cube').expr, '5³');
  assert.equal(premi('5', 'fact').expr, '5!');
  assert.equal(premi('5', 'inv').expr, '5⁻¹');
  assert.equal(premi('pi', 'sq').expr, 'π²');
  // Dopo un segno no: « ×² » non vuol dire niente.
  assert.equal(premi('5', 'mul', 'sq').expr, '5×');
});

test('potenza e radice ennesima vogliono un numero davanti', () => {
  assert.equal(premi('pow').expr, '');
  assert.equal(premi('rootY').expr, '');
  assert.equal(premi('2', 'pow', '1', '0').expr, '2^10');
  assert.equal(premi('3', 'rootY', '2', '7').expr, '3ʸ√27');
});

test('il tasto gradi/radianti cambia il modo e non tocca quello che è scritto', () => {
  let s = premi('sin', '3', '0');
  assert.equal(s.deg, true);
  s = K.pressKey(s, 'angle');
  assert.equal(s.deg, false);
  assert.equal(s.expr, 'sin(30'); // l'espressione resta intatta
  assert.equal(K.pressKey(s, 'equals').result, K.formatResult(Math.sin(30)));
  // E tornando indietro si ritrova mezzo.
  const indietro = K.pressKey(s, 'angle');
  assert.equal(indietro.deg, true);
  assert.equal(K.pressKey(indietro, 'equals').result, '0.5');
});

test('il modo degli angoli sopravvive a cancella tutto', () => {
  let s = K.pressKey(K.EMPTY_CALC, 'angle');
  assert.equal(s.deg, false);
  s = K.pressKey(K.pressKey(K.pressKey(s, '5'), 'equals'), 'clear');
  assert.equal(s.deg, false, 'il modo non deve tornare ai gradi da solo');
  assert.equal(s.expr, '');
  assert.equal(s.history.length, 1);
});

test('un conto scientifico intero, come lo farebbe uno studente', () => {
  // La diagonale di un rettangolo 3 × 4, poi l'angolo che forma.
  const s = premi('root', 'open', '3', 'sq', 'add', '4', 'sq', 'close', 'equals');
  assert.equal(s.expr, '√(3²+4²)');
  assert.equal(s.result, '5');
});
