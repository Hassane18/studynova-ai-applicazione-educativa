// Quiz a scelta multipla, costruito dagli esercizi della materia.
// Le risposte sbagliate (distrattori) sono prese dalle altre risposte della stessa materia.
import { normalizeAnswer } from './answers';

export type QuizItem = { question: string; answer: string };
export type QuizQuestion = { question: string; options: string[]; correct: number; answer: string };

const MAX_ANSWER_LENGTH = 40;

function shuffle<T>(items: T[], random: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Risposte brevi e diverse tra loro: solo queste possono diventare domande di quiz.
function usableAnswers(pool: QuizItem[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of pool) {
    const answer = item.answer.trim();
    if (answer === '' || answer.length > MAX_ANSWER_LENGTH || answer.includes('\n')) continue;
    const key = normalizeAnswer(answer);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(answer);
  }
  return out;
}

export function makeQuiz(pool: QuizItem[], count: number, random: () => number = Math.random): QuizQuestion[] {
  const answers = usableAnswers(pool);
  if (answers.length < 4) {
    // La chiave del dizionario, non la frase: la traduce la schermata.
    throw new Error('quiz.err.needFour');
  }
  const candidates = pool.filter((item) => usableAnswers([item]).length === 1);
  const chosen = shuffle(candidates, random).slice(0, count);
  return chosen.map((item) => {
    const correct = item.answer.trim();
    const correctKey = normalizeAnswer(correct);
    const distractors = shuffle(
      answers.filter((a) => normalizeAnswer(a) !== correctKey),
      random,
    ).slice(0, 3);
    const options = shuffle([correct, ...distractors], random);
    return { question: item.question, options, correct: options.indexOf(correct), answer: correct };
  });
}
