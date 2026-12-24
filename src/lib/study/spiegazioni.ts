// Spiegazioni degli esercizi e errori tipici.
//
// Un esercizio può portare, oltre a domanda, risposta e suggerimento, due cose
// facoltative (dal corso completo di fisica, dicembre 2026):
//  · explanation: il procedimento passo per passo, che lo studente vede dopo una
//    risposta giusta (per capire perché è giusta) o quando chiede la soluzione;
//  · mistakes: le risposte sbagliate più frequenti, ciascuna con la frase che
//    spiega dove sta l'errore (« hai moltiplicato invece di dividere »).
// Gli esercizi che non le hanno restano esattamente come prima: le schermate
// mostrano queste righe solo quando ci sono.
import { normalizeAnswer } from './answers';

export type ErroreTipico = { answer: string; why: string };

// Le risposte sbagliate previste che vale la pena riconoscere. Accetta solo
// elementi ben fatti: un dato rovinato nel database non deve rompere la schermata.
export function erroriTipici(valore: unknown): ErroreTipico[] {
  if (!Array.isArray(valore)) return [];
  return valore.filter(
    (m): m is ErroreTipico =>
      !!m && typeof m === 'object' && typeof (m as ErroreTipico).answer === 'string' && typeof (m as ErroreTipico).why === 'string',
  );
}

// Se la risposta sbagliata dello studente è uno degli errori tipici previsti,
// restituisce la frase che spiega l'errore; altrimenti null. Il confronto è lo
// stesso del controllo delle risposte: maiuscole, spazi e virgola o punto non contano.
export function erroreRiconosciuto(rispostaStudente: string, errori: ErroreTipico[] | undefined): string | null {
  const scritta = normalizeAnswer(rispostaStudente);
  if (scritta === '' || !errori) return null;
  for (const e of errori) {
    if (normalizeAnswer(e.answer) === scritta) return e.why;
  }
  return null;
}
