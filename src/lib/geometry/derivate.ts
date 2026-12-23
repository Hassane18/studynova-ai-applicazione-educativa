// Gli attrezzi del 4º anno di liceo: la derivata e lo studio di funzione.
//
// Le funzioni generiche sono (x) => y; i polinomi sono liste di coefficienti
// dal grado più alto, come in analisi.ts, e si valutano con il suo `valore`
// (lo schema di Horner). Per i polinomi tutto è esatto: la derivata si fa
// coefficiente per coefficiente, gli zeri si trovano dividendo l'asse in
// tratti dove il polinomio è monotòno (fra due zeri della sua derivata) e
// cercando in ognuno l'unico punto dove cambia segno. Per le altre funzioni
// ci sono il rapporto incrementale e la derivata numerica, che i test usano
// per controllare le regole per un'altra strada.

import { pulito, valore, type Polinomio } from './analisi';

export type Fn = (x: number) => number;
export type Retta = { m: number; q: number };

// ---------------------------------------------------------------------------
// Il rapporto incrementale e la tangente
// ---------------------------------------------------------------------------

// (f(a + h) − f(a)) / h: la pendenza della secante fra a e a + h.
export function rapportoIncrementale(f: Fn, a: number, h: number): number {
  if (h === 0) throw new Error('h deve essere diverso da 0');
  return pulito((f(a + h) - f(a)) / h);
}

// La retta per (a; f(a)) e (b; f(b)).
export function secante(f: Fn, a: number, b: number): Retta {
  if (a === b) throw new Error('servono due punti diversi');
  const m = (f(b) - f(a)) / (b - a);
  return { m: pulito(m), q: pulito(f(a) - m * a) };
}

// La velocità media fra t1 e t2 è la pendenza della secante del grafico
// spazio-tempo.
export function velocitaMedia(s: Fn, t1: number, t2: number): number {
  return secante(s, t1, t2).m;
}

// La derivata in a calcolata con un h piccolo, da una parte e dall'altra:
// (f(a + h) − f(a − h)) / 2h. Serve a controllare le formule esatte.
export function derivataNumerica(f: Fn, a: number, h = 1e-5): number {
  return (f(a + h) - f(a - h)) / (2 * h);
}

// La retta tangente in a, conoscendo la derivata: y = f(a) + f′(a) · (x − a).
export function tangenteDi(f: Fn, df: Fn, a: number): Retta {
  const m = df(a);
  return { m: pulito(m), q: pulito(f(a) - m * a) };
}

// Dove la retta y = m·x + q taglia l'asse x.
export function zeroDellaRetta(r: Retta): number {
  if (r.m === 0) throw new Error('una retta orizzontale non taglia l’asse x');
  return pulito(-r.q / r.m);
}

// ---------------------------------------------------------------------------
// I polinomi: derivata, operazioni e regole
// ---------------------------------------------------------------------------

function normale(p: Polinomio): Polinomio {
  let i = 0;
  while (i < p.length - 1 && p[i] === 0) i++;
  return p.slice(i).map(pulito);
}

// La derivata di aₙxⁿ + … + a₁x + a₀ è n·aₙxⁿ⁻¹ + … + a₁.
export function derivaPolinomio(p: Polinomio): Polinomio {
  const q = normale(p);
  const n = q.length - 1;
  if (n === 0) return [0];
  return q.slice(0, n).map((c, i) => pulito(c * (n - i)));
}

export const derivataSeconda = (p: Polinomio): Polinomio => derivaPolinomio(derivaPolinomio(p));

export const funzione = (p: Polinomio): Fn => (x) => valore(p, x);

export function piuPolinomi(a: Polinomio, b: Polinomio): Polinomio {
  const n = Math.max(a.length, b.length);
  const A = [...new Array(n - a.length).fill(0), ...a];
  const B = [...new Array(n - b.length).fill(0), ...b];
  return normale(A.map((x, i) => x + B[i]));
}

export const menoPolinomi = (a: Polinomio, b: Polinomio): Polinomio => piuPolinomi(a, b.map((c) => -c));

export function perPolinomi(a: Polinomio, b: Polinomio): Polinomio {
  const out = new Array(a.length + b.length - 1).fill(0);
  a.forEach((x, i) => b.forEach((y, j) => { out[i + j] += x * y; }));
  return normale(out);
}

// f(g(x)) per due polinomi, con lo schema di Horner fatto sui polinomi.
export function componiPolinomi(f: Polinomio, g: Polinomio): Polinomio {
  let r: Polinomio = [0];
  for (const c of normale(f)) r = piuPolinomi(perPolinomi(r, g), [c]);
  return r;
}

// La regola del prodotto: (u · v)′ = u′ · v + u · v′.
export function derivataProdotto(u: Polinomio, v: Polinomio): Polinomio {
  return piuPolinomi(perPolinomi(derivaPolinomio(u), v), perPolinomi(u, derivaPolinomio(v)));
}

// La regola del quoziente: (u / v)′ = (u′ · v − u · v′) / v².
export function derivataQuoziente(u: Polinomio, v: Polinomio): { num: Polinomio; den: Polinomio } {
  if (normale(v).every((c) => c === 0)) throw new Error('il denominatore non può essere il polinomio nullo');
  return {
    num: menoPolinomi(perPolinomi(derivaPolinomio(u), v), perPolinomi(u, derivaPolinomio(v))),
    den: perPolinomi(v, v),
  };
}

// La regola della catena: (f(g(x)))′ = f′(g(x)) · g′(x).
export function derivataComposta(f: Polinomio, g: Polinomio): Polinomio {
  return perPolinomi(componiPolinomi(derivaPolinomio(f), g), derivaPolinomio(g));
}

// La tangente al grafico di un polinomio nel punto di ascissa a.
export function tangente(p: Polinomio, a: number): Retta {
  return tangenteDi(funzione(p), funzione(derivaPolinomio(p)), a);
}

// ---------------------------------------------------------------------------
// Zeri e segni di un polinomio
// ---------------------------------------------------------------------------

const LONTANO = 1e6;

// Gli zeri reali, in ordine e senza ripetizioni. Fra due zeri consecutivi
// della derivata il polinomio è monotòno, quindi in ogni tratto ha al più uno
// zero: si cerca con la bisezione se agli estremi ha segni opposti, e si
// aggiungono i punti stazionari dove il polinomio vale 0 (gli zeri doppi,
// come x = 0 per x², dove il segno non cambia).
export function zeriPolinomio(p: Polinomio): number[] {
  const q = normale(p);
  const n = q.length - 1;
  if (n === 0) {
    if (q[0] === 0) throw new Error('il polinomio nullo ha infiniti zeri');
    return [];
  }
  if (n === 1) return [pulito(-q[1] / q[0])];
  const f = funzione(q);
  const tagli = [-LONTANO, ...zeriPolinomio(derivaPolinomio(q)), LONTANO];
  const out: number[] = [];
  for (let i = 0; i < tagli.length - 1; i++) {
    let a = tagli[i];
    let b = tagli[i + 1];
    const fa = f(a);
    const fb = f(b);
    if (i > 0 && Math.abs(fa) < 1e-9) out.push(a);
    if (fa * fb < 0 && Math.abs(fa) >= 1e-9 && Math.abs(fb) >= 1e-9) {
      for (let k = 0; k < 200; k++) {
        const c = (a + b) / 2;
        if (f(c) === 0) { a = c; b = c; break; }
        if (f(a) * f(c) < 0) b = c; else a = c;
      }
      out.push((a + b) / 2);
    }
  }
  const puliti = out.map((x) => pulito(Math.round(x * 1e8) / 1e8));
  return [...new Set(puliti)].sort((x, y) => x - y);
}

export type Tratto = { da: number; a: number; segno: 1 | -1 };

// I tratti dell'asse x dove il polinomio è positivo o negativo, fra i suoi
// zeri; due tratti vicini con lo stesso segno (uno zero doppio) restano due.
export function tratti(p: Polinomio): Tratto[] {
  const zeri = zeriPolinomio(p);
  const f = funzione(p);
  const bordi = [-Infinity, ...zeri, Infinity];
  const out: Tratto[] = [];
  for (let i = 0; i < bordi.length - 1; i++) {
    const da = bordi[i];
    const a = bordi[i + 1];
    const x = da === -Infinity ? (a === Infinity ? 0 : a - 1) : a === Infinity ? da + 1 : (da + a) / 2;
    const v = f(x);
    if (v === 0) throw new Error('polinomio nullo in un tratto');
    out.push({ da, a, segno: v > 0 ? 1 : -1 });
  }
  return out;
}

// Dove la funzione cresce (f′ > 0) e dove decresce (f′ < 0).
export function monotonia(p: Polinomio): Tratto[] {
  if (derivaPolinomio(p).every((c) => c === 0)) return [];
  return tratti(derivaPolinomio(p));
}

// ---------------------------------------------------------------------------
// Punti stazionari, flessi, concavità
// ---------------------------------------------------------------------------

export type Stazionario = { x: number; y: number; tipo: 'massimo' | 'minimo' | 'flesso' };

// I punti dove f′ = 0, classificati con il segno di f′ prima e dopo:
// + poi − è un massimo, − poi + un minimo, lo stesso segno un flesso a
// tangente orizzontale (come x³ in 0).
export function stazionari(p: Polinomio): Stazionario[] {
  const t = monotonia(p);
  const out: Stazionario[] = [];
  for (let i = 0; i < t.length - 1; i++) {
    const x = t[i].a;
    const tipo = t[i].segno > 0 && t[i + 1].segno < 0 ? 'massimo' : t[i].segno < 0 && t[i + 1].segno > 0 ? 'minimo' : 'flesso';
    out.push({ x, y: pulito(valore(p, x)), tipo });
  }
  return out;
}

// Dove la funzione è convessa (f″ > 0, « a coppa ») e concava (f″ < 0).
export function concavita(p: Polinomio): Tratto[] {
  if (derivataSeconda(p).every((c) => c === 0)) return [];
  return tratti(derivataSeconda(p));
}

export type Flesso = { x: number; y: number; pendenza: number };

// I flessi: i punti dove f″ cambia segno, con la pendenza della tangente.
export function flessi(p: Polinomio): Flesso[] {
  const t = concavita(p);
  const out: Flesso[] = [];
  for (let i = 0; i < t.length - 1; i++) {
    if (t[i].segno === t[i + 1].segno) continue;
    const x = t[i].a;
    out.push({ x, y: pulito(valore(p, x)), pendenza: pulito(valore(derivaPolinomio(p), x)) });
  }
  return out;
}

// Il massimo e il minimo assoluti in [a; b]: si confrontano gli estremi
// dell'intervallo e i punti stazionari interni. Ogni valore può essere
// raggiunto in più punti, e li si restituisce tutti.
export function estremiAssoluti(p: Polinomio, a: number, b: number): { max: number; min: number; doveMax: number[]; doveMin: number[] } {
  if (!(a < b)) throw new Error('serve a < b');
  const candidati = [a, ...zeriPolinomio(derivaPolinomio(p)).filter((x) => x > a && x < b), b];
  const valori = candidati.map((x) => pulito(valore(p, x)));
  const max = Math.max(...valori);
  const min = Math.min(...valori);
  return {
    max,
    min,
    doveMax: candidati.filter((_, i) => valori[i] === max),
    doveMin: candidati.filter((_, i) => valori[i] === min),
  };
}

// ---------------------------------------------------------------------------
// I teoremi classici
// ---------------------------------------------------------------------------

// Rolle: se f(a) = f(b), fra a e b c'è almeno un c con f′(c) = 0.
export function rolle(p: Polinomio, a: number, b: number): number[] {
  if (!(a < b)) throw new Error('serve a < b');
  if (Math.abs(valore(p, a) - valore(p, b)) > 1e-9) throw new Error('per Rolle serve f(a) = f(b)');
  // Una funzione costante ha f′ = 0 dappertutto: ogni c va bene, si dà il punto medio.
  if (derivaPolinomio(p).every((c) => c === 0)) return [pulito((a + b) / 2)];
  return zeriPolinomio(derivaPolinomio(p)).filter((x) => x > a && x < b);
}

// Lagrange (valor medio): fra a e b c'è almeno un c dove la tangente è
// parallela alla secante, f′(c) = (f(b) − f(a)) / (b − a).
export function valorMedio(p: Polinomio, a: number, b: number): { m: number; c: number[] } {
  if (!(a < b)) throw new Error('serve a < b');
  const m = secante(funzione(p), a, b).m;
  // Per una retta la tangente è la retta stessa: ogni c va bene, si dà il punto medio.
  if (piuPolinomi(derivaPolinomio(p), [-m]).every((k) => k === 0)) return { m, c: [pulito((a + b) / 2)] };
  const c = zeriPolinomio(piuPolinomi(derivaPolinomio(p), [-m])).filter((x) => x > a && x < b);
  return { m, c };
}

// La regola di de l'Hôpital nella forma 0/0: se f(x₀) = g(x₀) = 0 e
// g′(x₀) ≠ 0, il limite di f(x)/g(x) per x → x₀ è f′(x₀)/g′(x₀).
export function hopital(f: Fn, df: Fn, g: Fn, dg: Fn, x0: number): number {
  if (Math.abs(f(x0)) > 1e-9 || Math.abs(g(x0)) > 1e-9) throw new Error('non è una forma 0/0');
  if (dg(x0) === 0) throw new Error('g′(x₀) = 0: la regola in questa forma non decide');
  return pulito(df(x0) / dg(x0));
}

// ---------------------------------------------------------------------------
// Il metodo di Newton
// ---------------------------------------------------------------------------

// x₀, x₁, …, xₙ con xₖ₊₁ = xₖ − f(xₖ)/f′(xₖ): ogni passo prende lo zero della
// tangente nel punto precedente.
export function newton(f: Fn, df: Fn, x0: number, passi: number): number[] {
  if (!Number.isInteger(passi) || passi < 1) throw new Error('servono uno o più passi');
  const out = [x0];
  let x = x0;
  for (let k = 0; k < passi; k++) {
    const d = df(x);
    if (d === 0) throw new Error('tangente orizzontale: il metodo si ferma');
    x = x - f(x) / d;
    out.push(x);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Un problema di ottimizzazione: la scatola senza coperchio
// ---------------------------------------------------------------------------

// Da un foglio quadrato di lato L si tagliano quattro quadratini di lato x e
// si piegano i bordi: V(x) = x · (L − 2x)², con 0 < x < L/2.
export const volumeScatola = (L: number) => (x: number): number => x * (L - 2 * x) ** 2;

// V′(x) = (L − 2x)(L − 6x) si annulla in x = L/6 (il massimo) e in x = L/2
// (il bordo, scatola piatta): il volume massimo è 2L³/27.
export function scatolaMigliore(L: number): { x: number; V: number } {
  if (!(L > 0)) throw new Error('il lato deve essere positivo');
  const p: Polinomio = [4, -4 * L, L * L, 0];
  const dentro = stazionari(p).filter((s) => s.tipo === 'massimo' && s.x > 0 && s.x < L / 2);
  return { x: dentro[0].x, V: dentro[0].y };
}
