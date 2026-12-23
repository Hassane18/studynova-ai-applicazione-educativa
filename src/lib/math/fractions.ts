// Un solo posto decide che cosa è una frazione da impilare, così lo schermo e la
// scheda stampata seguono la stessa regola. Nel database le frazioni restano
// scritte «1/2»: è quello che il controllo delle risposte confronta, e qui si
// cambia soltanto come vengono disegnate.

// Cifre attaccate alla barra, senza spazi: 1/2, 15/100, 4/4 (la segnatura
// musicale, che su uno spartito si scrive proprio impilata).
// Restano fuori, e fanno bene a restarci:
//  · «m/s», «km/h», «a/(x−b)»: hanno lettere o parentesi accanto alla barra;
//  · «3 / 4» con gli spazi: nei passaggi è una divisione in corso;
//  · «2 su 5», già scritto a parole.
const FRAZIONE = /(\d+)\/(\d+)/g;

export type FractionPart =
  | { kind: 'text'; text: string }
  | { kind: 'frac'; num: string; den: string };

export function hasFraction(text: string): boolean {
  FRAZIONE.lastIndex = 0;
  return FRAZIONE.test(text);
}

// Spezza un testo nei suoi pezzi: testo, frazione, testo, frazione...
// Un testo senza frazioni torna in un pezzo solo, uguale a com'era.
export function splitFractions(text: string): FractionPart[] {
  const out: FractionPart[] = [];
  let last = 0;
  FRAZIONE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = FRAZIONE.exec(text)) !== null) {
    if (m.index > last) out.push({ kind: 'text', text: text.slice(last, m.index) });
    out.push({ kind: 'frac', num: m[1], den: m[2] });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ kind: 'text', text: text.slice(last) });
  return out;
}
