// Controllo delle risposte scritte dallo studente.
// Ignora maiuscole, spazi in più, il punto finale, la differenza tra «ß» e «ss», il segno meno scritto in modi diversi
// e il decimale con virgola o punto. Non ignora gli accenti: in francese e tedesco contano.

export function normalizeAnswer(text: string): string {
  return text
    .toLowerCase()
    // Il segno meno si può scrivere come «−», «–» o «-»: lo riporto al trattino normale.
    .replace(/[−–]/g, '-')
    // Il decimale: 0,75 e 0.75 valgono uguali.
    .replace(/(\d),(\d)/g, '$1.$2')
    // Gli esponenti 2 e 3 (m/s², cm³) valgono come le cifre normali.
    .replace(/²/g, '2')
    .replace(/³/g, '3')
    // In Svizzera il tedesco si scrive con «ss» invece della «ß»: le due forme valgono uguali.
    .replace(/ß/g, 'ss')
    .replace(/\s+/g, ' ')
    // Gli spazi attorno a = < > non contano: «x=5» e «x = 5» sono uguali.
    .replace(/\s*([=<>])\s*/g, ' $1 ')
    .trim()
    .replace(/[.!?;:]+$/, '')
    .trim();
}

export function isCorrect(userAnswer: string, expected: string): boolean {
  const user = normalizeAnswer(userAnswer);
  if (user === '') return false;
  return user === normalizeAnswer(expected);
}
