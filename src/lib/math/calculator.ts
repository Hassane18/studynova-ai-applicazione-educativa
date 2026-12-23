// Motore della calcolatrice della scheda Esercizi. Funzioni pure: nessuna
// dipendenza da React, niente stato nascosto.
//
// Sta qui, in src/lib, e non dentro il componente, per una ragione precisa:
// npm run test:math compila questo file e lo mette alla prova. Una calcolatrice
// che sbaglia un conto è il difetto peggiore che un'app di scuola possa avere,
// quindi la parte che calcola si controlla da sola, senza aprire l'app.
//
// L'espressione si tiene sempre in forma canonica: il separatore dei decimali
// è il punto, il meno è il segno meno normale. La lingua entra in gioco solo
// quando si disegna (displayExpr) o si scrive un risultato (formatResult), così
// in italiano e in francese si legge 0,5 e nello svizzero tedesco e in inglese 0.5
// senza che il motore debba sapere in che lingua è l'app.

export type CalcKey =
  | '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9'
  | 'dec'    // il separatore dei decimali
  | 'add' | 'sub' | 'mul' | 'div'
  | 'pct'    // per cento: divide per cento
  | 'open' | 'close'
  | 'root'   // radice quadrata
  | 'equals' | 'clear' | 'back'
  | 'ans'    // riusa il risultato precedente
  // --- modalità scientifica ---
  | 'sin' | 'cos' | 'tan'        // seno, coseno, tangente
  | 'sinh' | 'cosh' | 'tanh'     // le loro gemelle iperboliche
  | 'ln' | 'log'                 // logaritmo naturale e in base dieci
  | 'pi' | 'euler'               // le due costanti
  | 'sq' | 'cube' | 'pow'        // x², x³, xʸ
  | 'cbrt' | 'rootY'             // radice cubica e radice ennesima
  | 'fact' | 'inv'               // fattoriale e reciproco
  | 'exp' | 'ten'                // eˣ e 10ˣ
  | 'angle';                     // scambia gradi e radianti

export type HistoryEntry = { expr: string; result: string };

export type CalcState = {
  // Espressione in corso, in forma canonica.
  expr: string;
  // Risultato dell'ultimo « = », già scritto; null mentre si digita.
  result: string | null;
  // Chiave del dizionario, non la frase: la traduzione la mette la schermata.
  errorKey: string | null;
  // I calcoli già fatti, dal più recente: servono a ripetere o correggere.
  history: HistoryEntry[];
  // Gradi o radianti, per seno, coseno e tangente. Parte in gradi: alla scuola
  // media un angolo si scrive 30°, e i radianti arrivano molto dopo.
  deg: boolean;
};

export const EMPTY_CALC: CalcState = { expr: '', result: null, errorKey: null, history: [], deg: true };

const MAX_HISTORY = 12;
// Un'espressione più lunga di così non si legge più sullo schermo di un telefono.
// Le funzioni scientifiche hanno nomi lunghi, quindi serve un po' di spazio in più.
const MAX_LENGTH = 170;

const DIGITS = '0123456789';

// ---------------------------------------------------------------------------
// Lettura dell'espressione
// ---------------------------------------------------------------------------

type Tok = { k: 'num'; v: number } | { k: 'op'; v: string } | { k: 'fn'; v: string };

// I segni che l'utente vede non sono sempre quelli dell'informatica: il per
// si scrive ×, il diviso ÷, e il meno può arrivare come segno tipografico −.
const SIGNS: Record<string, string> = {
  '+': '+', '-': '-', '−': '-', '–': '-',
  '*': '×', '×': '×', '·': '×',
  '/': '÷', '÷': '÷', ':': '÷',
  '%': '%', '(': '(', ')': ')', '√': '√',
  '∛': '∛', '^': '^', '!': '!', '²': '²', '³': '³',
};

// Le costanti si leggono come numeri: una volta riconosciute, il resto del
// motore non sa nemmeno che erano state scritte con una lettera.
const COSTANTI: Record<string, number> = { 'π': Math.PI, e: Math.E };

// Le funzioni che vogliono le parentesi: sin(30), ln(2). Vanno cercate dalla
// più lunga alla più corta, altrimenti « sinh » verrebbe letto come « sin »
// seguito da una « h » che nessuno saprebbe interpretare.
const FUNZIONI = ['sinh', 'cosh', 'tanh', 'sin', 'cos', 'tan', 'log', 'ln'];

// Due simboli si scrivono con due caratteri: vanno riconosciuti prima dei
// caratteri singoli, altrimenti « ⁻¹ » diventerebbe un meno e un uno.
const DOPPI = ['⁻¹', 'ʸ√'];

function tokenize(src: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src.charAt(i);
    if (c === ' ') {
      i++;
      continue;
    }
    if (DIGITS.includes(c) || c === '.' || c === ',') {
      let text = '';
      let seenDot = false;
      while (i < src.length) {
        const d = src.charAt(i);
        if (DIGITS.includes(d)) {
          text += d;
          i++;
          continue;
        }
        if ((d === '.' || d === ',') && !seenDot) {
          seenDot = true;
          text += '.';
          i++;
          continue;
        }
        break;
      }
      const v = Number(text);
      if (text === '.' || !Number.isFinite(v)) throw new Error('calcTool.err.syntax');
      out.push({ k: 'num', v });
      continue;
    }
    const doppio = DOPPI.find((d) => src.startsWith(d, i));
    if (doppio) {
      out.push({ k: 'op', v: doppio });
      i += doppio.length;
      continue;
    }

    const fn = FUNZIONI.find((f) => src.startsWith(f, i));
    if (fn) {
      out.push({ k: 'fn', v: fn });
      i += fn.length;
      continue;
    }

    const costante = COSTANTI[c];
    if (costante !== undefined) {
      out.push({ k: 'num', v: costante });
      i++;
      continue;
    }

    const sign = SIGNS[c];
    if (sign === undefined) throw new Error('calcTool.err.syntax');
    out.push({ k: 'op', v: sign });
    i++;
  }
  return out;
}

// ---------------------------------------------------------------------------
// Le funzioni scientifiche
// ---------------------------------------------------------------------------

// Il computer calcola sin(180°) e trova 0.0000000000000001224 invece di zero:
// è l'errore minuscolo del calcolo in virgola mobile. Sotto questa soglia il
// numero è zero, e mostrarlo come zero è la verità, non un imbroglio.
function quasiZero(x: number): number {
  return Math.abs(x) < 1e-12 ? 0 : x;
}

function gradiARadianti(x: number, deg: boolean): number {
  return deg ? (x * Math.PI) / 180 : x;
}

// La radice ennesima. Math.pow(-8, 1/3) dà « non è un numero », perché il
// computer non sa che l'indice è dispari: qui glielo diciamo, così la radice
// cubica di −8 fa −2 come dev'essere.
function radice(valore: number, indice: number): number {
  if (indice === 0) throw new Error('calcTool.err.root');
  if (valore < 0) {
    const intero = Number.isInteger(indice);
    if (!intero || indice % 2 === 0) throw new Error('calcTool.err.negRoot');
    return -Math.pow(-valore, 1 / indice);
  }
  return Math.pow(valore, 1 / indice);
}

function fattoriale(n: number): number {
  if (!Number.isInteger(n) || n < 0) throw new Error('calcTool.err.factorial');
  if (n > 170) throw new Error('calcTool.err.tooBig');
  let out = 1;
  for (let i = 2; i <= n; i++) out *= i;
  return out;
}

function applicaFunzione(nome: string, x: number, deg: boolean): number {
  switch (nome) {
    case 'sin':
      return quasiZero(Math.sin(gradiARadianti(x, deg)));
    case 'cos':
      return quasiZero(Math.cos(gradiARadianti(x, deg)));
    case 'tan': {
      // A 90°, 270° e così via la tangente non esiste: la retta è verticale.
      // In gradi lo si vede con certezza, e dirlo è meglio che restituire un
      // numero enorme che sembra una risposta.
      if (deg && Number.isInteger(x) && (((x - 90) % 180) + 180) % 180 === 0) {
        throw new Error('calcTool.err.undefined');
      }
      return quasiZero(Math.tan(gradiARadianti(x, deg)));
    }
    case 'sinh':
      return Math.sinh(x);
    case 'cosh':
      return Math.cosh(x);
    case 'tanh':
      return Math.tanh(x);
    case 'ln':
      if (x <= 0) throw new Error('calcTool.err.log');
      return Math.log(x);
    case 'log':
      if (x <= 0) throw new Error('calcTool.err.log');
      return quasiZero(Math.log10(x));
    default:
      throw new Error('calcTool.err.syntax');
  }
}

// Grammatica, dalla precedenza più bassa alla più alta:
//   expr    = term (('+' | '-') term)*
//   term    = unary (('×' | '÷') unary | unary)*      ← l'ultimo caso è 2(3+4)
//   unary   = ('-' | '+') unary | ('√' | '∛') unary | power
//   power   = postfix (('^' | 'ʸ√') unary)?           ← associa a destra
//   postfix = primary ('%' | '!' | '²' | '³' | '⁻¹')*
//   primary = numero | costante | '(' expr ')' | funzione '(' expr ')'
// Così √9 × 2 fa 6 e non √18, 200 × 15% fa 30, e −2² fa −4 come in matematica.
function parse(toks: Tok[], deg: boolean): number {
  let pos = 0;
  const peek = (): Tok | null => (pos < toks.length ? toks[pos] : null);

  function startsPrimary(t: Tok | null): boolean {
    if (!t) return false;
    if (t.k === 'num' || t.k === 'fn') return true;
    return t.v === '(' || t.v === '√' || t.v === '∛';
  }

  function parsePrimary(): number {
    const t = peek();
    if (!t) throw new Error('calcTool.err.syntax');
    if (t.k === 'num') {
      pos++;
      return t.v;
    }
    if (t.k === 'fn') {
      pos++;
      const aperta = peek();
      if (!aperta || aperta.k !== 'op' || aperta.v !== '(') throw new Error('calcTool.err.syntax');
      pos++;
      const dentro = parseExpr();
      const chiusa = peek();
      if (!chiusa || chiusa.k !== 'op' || chiusa.v !== ')') throw new Error('calcTool.err.syntax');
      pos++;
      return applicaFunzione(t.v, dentro, deg);
    }
    if (t.v === '(') {
      pos++;
      const inner = parseExpr();
      const close = peek();
      if (!close || close.k !== 'op' || close.v !== ')') throw new Error('calcTool.err.syntax');
      pos++;
      return inner;
    }
    throw new Error('calcTool.err.syntax');
  }

  function parsePostfix(): number {
    let value = parsePrimary();
    for (;;) {
      const t = peek();
      if (t && t.k === 'op') {
        if (t.v === '%') {
          pos++;
          value = value / 100;
          continue;
        }
        if (t.v === '²') {
          pos++;
          value = value * value;
          continue;
        }
        if (t.v === '³') {
          pos++;
          value = value * value * value;
          continue;
        }
        if (t.v === '!') {
          pos++;
          value = fattoriale(value);
          continue;
        }
        if (t.v === '⁻¹') {
          pos++;
          if (value === 0) throw new Error('calcTool.err.divZero');
          value = 1 / value;
          continue;
        }
      }
      return value;
    }
  }

  function parsePower(): number {
    const base = parsePostfix();
    const t = peek();
    if (t && t.k === 'op' && (t.v === '^' || t.v === 'ʸ√')) {
      pos++;
      const altro = parseUnary();
      if (t.v === '^') {
        const r = Math.pow(base, altro);
        // (−8)^0,5 non è un numero reale: il computer dice « non è un numero »,
        // e noi diciamo che la radice di un negativo non esiste.
        if (Number.isNaN(r)) throw new Error('calcTool.err.negRoot');
        return r;
      }
      // a ʸ√ b è la radice a-esima di b: si scrive l'indice, poi il tasto, poi
      // il numero, come sulla calcolatrice del telefono.
      return radice(altro, base);
    }
    return base;
  }

  function parseUnary(): number {
    const t = peek();
    if (t && t.k === 'op' && (t.v === '-' || t.v === '+')) {
      pos++;
      const v = parseUnary();
      return t.v === '-' ? -v : v;
    }
    if (t && t.k === 'op' && t.v === '√') {
      pos++;
      const v = parseUnary();
      if (v < 0) throw new Error('calcTool.err.negRoot');
      return Math.sqrt(v);
    }
    if (t && t.k === 'op' && t.v === '∛') {
      pos++;
      return radice(parseUnary(), 3);
    }
    return parsePower();
  }

  function parseTerm(): number {
    let value = parseUnary();
    for (;;) {
      const t = peek();
      if (t && t.k === 'op' && (t.v === '×' || t.v === '÷')) {
        pos++;
        const rhs = parseUnary();
        if (t.v === '÷') {
          if (rhs === 0) throw new Error('calcTool.err.divZero');
          value = value / rhs;
        } else {
          value = value * rhs;
        }
        continue;
      }
      // Moltiplicazione sottintesa: 2(3+4), 2√9, 2π, (1+1)(2+2).
      if (startsPrimary(t)) {
        value = value * parseUnary();
        continue;
      }
      return value;
    }
  }

  function parseExpr(): number {
    let value = parseTerm();
    for (;;) {
      const t = peek();
      if (t && t.k === 'op' && (t.v === '+' || t.v === '-')) {
        pos++;
        const rhs = parseTerm();
        value = t.v === '+' ? value + rhs : value - rhs;
      } else {
        return value;
      }
    }
  }

  const value = parseExpr();
  if (pos !== toks.length) throw new Error('calcTool.err.syntax');
  return value;
}

// Chi scrive (2+3 e preme uguale non ha sbagliato: ha solo lasciato la parentesi
// aperta. La si chiude al posto suo, come fanno le calcolatrici vere.
export function closeOpenParens(expr: string): string {
  let open = 0;
  for (const c of expr) {
    if (c === '(') open++;
    else if (c === ')' && open > 0) open--;
  }
  return expr + ')'.repeat(open);
}

// deg dice se seno, coseno e tangente leggono i gradi (30°) o i radianti.
// Di mestiere parte in gradi, perché è quello che si usa alla scuola media.
export function evaluate(expr: string, deg = true): number {
  const src = closeOpenParens(expr.trim());
  if (src === '') throw new Error('calcTool.err.syntax');
  const value = parse(tokenize(src), deg);
  if (!Number.isFinite(value)) throw new Error('calcTool.err.tooBig');
  return value;
}

// ---------------------------------------------------------------------------
// Scrittura di numeri ed espressioni
// ---------------------------------------------------------------------------

// Dieci cifre significative: abbastanza per la scuola media, e il rumore dei
// decimali del computer (0,1 + 0,2 che diventa 0,30000000000000004) sparisce.
export function formatResult(n: number, sep = '.'): string {
  if (!Number.isFinite(n)) return '—';
  let text: string;
  if (Number.isInteger(n) && Math.abs(n) < 1e15) {
    text = String(n);
  } else {
    const rounded = Number(n.toPrecision(10));
    text = Math.abs(rounded) < 1e-7 && rounded !== 0 ? rounded.toExponential(4) : String(rounded);
  }
  // Solo il segno davanti diventa tipografico: quello dell'esponente (1e-8)
  // deve restare com'è.
  if (text.startsWith('-')) text = '−' + text.slice(1);
  return sep === '.' ? text : text.split('.').join(sep);
}

// L'espressione come la legge lo studente: meno tipografico e separatore della
// sua lingua. La forma canonica non cambia: questa è solo la vestizione.
export function displayExpr(expr: string, sep = '.'): string {
  const text = expr.split('-').join('−');
  return sep === '.' ? text : text.split('.').join(sep);
}

// ---------------------------------------------------------------------------
// I tasti
// ---------------------------------------------------------------------------

const OPERATORS: Partial<Record<CalcKey, string>> = { add: '+', sub: '-', mul: '×', div: '÷' };

// Le funzioni che aprono una parentesi quando le premi.
const FUNZIONI_TASTO: Partial<Record<CalcKey, string>> = {
  sin: 'sin', cos: 'cos', tan: 'tan',
  sinh: 'sinh', cosh: 'cosh', tanh: 'tanh',
  ln: 'ln', log: 'log',
};

// Le code: si scrivono dopo il numero, non prima.
const CODE: Partial<Record<CalcKey, string>> = { sq: '²', cube: '³', inv: '⁻¹', fact: '!' };

// Dopo che cosa può stare una coda come ² o !: dopo un numero, una parentesi
// chiusa, una costante o un'altra coda. Mai dopo un segno: « ×² » non vuol
// dire niente, e lasciarlo scrivere porterebbe solo a un errore più tardi.
function finisceConValore(base: string): boolean {
  const c = base.slice(-1);
  if (c === '') return false;
  return (
    DIGITS.includes(c) ||
    c === ')' || c === 'π' || c === 'e' ||
    c === '!' || c === '²' || c === '³' || c === '%' || c === '¹'
  );
}

function isOperatorChar(c: string): boolean {
  return c === '+' || c === '-' || c === '×' || c === '÷';
}

// La parte numerica in coda all'espressione: serve per sapere se il punto
// decimale c'è già.
function trailingNumber(expr: string): string {
  let i = expr.length;
  while (i > 0) {
    const c = expr.charAt(i - 1);
    if (DIGITS.includes(c) || c === '.') i--;
    else break;
  }
  return expr.slice(i);
}

function openParens(expr: string): number {
  let open = 0;
  for (const c of expr) {
    if (c === '(') open++;
    else if (c === ')' && open > 0) open--;
  }
  return open;
}

// Dopo un « = »: una cifra comincia un calcolo nuovo, un operatore continua dal
// risultato. È il comportamento di tutte le calcolatrici, e non va spiegato.
function baseFor(state: CalcState, continues: boolean): string {
  if (state.result === null) return state.expr;
  return continues ? state.result.split('−').join('-') : '';
}

function put(state: CalcState, base: string, text: string): CalcState {
  if (base.length + text.length > MAX_LENGTH) return state;
  return { expr: base + text, result: null, errorKey: null, history: state.history, deg: state.deg };
}

function runEquals(state: CalcState): CalcState {
  if (state.expr.trim() === '') return state;
  try {
    const value = evaluate(state.expr, state.deg);
    const shown = closeOpenParens(state.expr);
    const result = formatResult(value);
    const entry: HistoryEntry = { expr: shown, result };
    const history = [entry, ...state.history].slice(0, MAX_HISTORY);
    return { expr: shown, result, errorKey: null, history, deg: state.deg };
  } catch (e) {
    const message = e instanceof Error ? e.message : '';
    const errorKey = message.startsWith('calcTool.') ? message : 'calcTool.err.syntax';
    return { ...state, result: null, errorKey };
  }
}

export function pressKey(state: CalcState, key: CalcKey): CalcState {
  if (key === 'clear') return { ...EMPTY_CALC, history: state.history, deg: state.deg };

  if (key === 'back') {
    // Dopo un errore il primo « cancella » toglie solo l'errore: l'espressione
    // scritta resta, così si corregge invece di riscriverla da capo.
    if (state.errorKey) return { ...state, errorKey: null };
    return { expr: state.expr.slice(0, -1), result: null, errorKey: null, history: state.history, deg: state.deg };
  }

  if (key === 'equals') return runEquals(state);

  if (key === 'ans') {
    const last = state.history[0];
    if (!last) return state;
    const canonical = last.result.split('−').join('-');
    const base = baseFor(state, false);
    const prev = base.slice(-1);
    // Dopo un numero o una parentesi chiusa ci vuole un segno: senza, il
    // risultato si incollerebbe alla cifra di prima.
    if (base !== '' && (DIGITS.includes(prev) || prev === ')' || prev === '%')) return state;
    return put(state, base, canonical);
  }

  if (DIGITS.includes(key)) {
    return put(state, baseFor(state, false), key);
  }

  if (key === 'dec') {
    const base = baseFor(state, false);
    if (trailingNumber(base).includes('.')) return state;
    // Lo zero davanti si mette da soli: si legge 0,5 e non ,5.
    const prev = base.slice(-1);
    const needsZero = base === '' || isOperatorChar(prev) || prev === '(' || prev === '√';
    return put(state, base, needsZero ? '0.' : '.');
  }

  const op = OPERATORS[key];
  if (op !== undefined) {
    const base = baseFor(state, true);
    const prev = base.slice(-1);
    if (base === '') {
      // Solo il meno può aprire un'espressione: −5 ha senso, ×5 no.
      return op === '-' ? put(state, base, op) : state;
    }
    // Due segni di fila: il secondo sostituisce il primo, come su ogni
    // calcolatrice. Così 2 + × 3 diventa 2 × 3 senza dover cancellare.
    if (isOperatorChar(prev)) {
      if (prev === op) return state;
      return put(state, base.slice(0, -1), op);
    }
    if (prev === '(' || prev === '√') return op === '-' ? put(state, base, op) : state;
    return put(state, base, op);
  }

  if (key === 'open') {
    return put(state, baseFor(state, false), '(');
  }

  if (key === 'close') {
    const base = baseFor(state, true);
    const prev = base.slice(-1);
    if (openParens(base) === 0) return state;
    if (base === '' || isOperatorChar(prev) || prev === '(' || prev === '√') return state;
    return put(state, base, ')');
  }

  if (key === 'root') {
    return put(state, baseFor(state, false), '√');
  }

  if (key === 'pct') {
    const base = baseFor(state, true);
    const prev = base.slice(-1);
    // Il per cento va dopo qualcosa: 50% sì, ×% no.
    if (base === '' || !(DIGITS.includes(prev) || prev === ')' || prev === '%')) return state;
    return put(state, base, '%');
  }

  // ---------------- modalità scientifica ----------------

  if (key === 'angle') {
    // Cambia solo il modo di leggere gli angoli: quello che è scritto resta.
    return { ...state, deg: !state.deg, errorKey: null };
  }

  const funzione = FUNZIONI_TASTO[key];
  if (funzione !== undefined) {
    // Una funzione apre sempre la sua parentesi: sin( aspetta il suo angolo.
    return put(state, baseFor(state, false), funzione + '(');
  }

  if (key === 'pi' || key === 'euler') {
    return put(state, baseFor(state, false), key === 'pi' ? 'π' : 'e');
  }

  if (key === 'cbrt') {
    return put(state, baseFor(state, false), '∛');
  }

  if (key === 'exp' || key === 'ten') {
    // eˣ e 10ˣ sono una potenza con la base già scritta: così lo studente vede
    // che cosa stanno facendo, invece di una scatola chiusa.
    return put(state, baseFor(state, false), key === 'exp' ? 'e^(' : '10^(');
  }

  const coda = CODE[key];
  if (coda !== undefined) {
    const base = baseFor(state, true);
    if (!finisceConValore(base)) return state;
    return put(state, base, coda);
  }

  if (key === 'pow' || key === 'rootY') {
    const base = baseFor(state, true);
    if (!finisceConValore(base)) return state;
    return put(state, base, key === 'pow' ? '^' : 'ʸ√');
  }

  return state;
}

// Rimette in riga un calcolo già fatto, per ripeterlo o per correggerne un pezzo.
export function recall(state: CalcState, index: number): CalcState {
  const entry = state.history[index];
  if (!entry) return state;
  return { expr: entry.expr, result: null, errorKey: null, history: state.history, deg: state.deg };
}

export function clearHistory(state: CalcState): CalcState {
  return { ...state, history: [] };
}
