import type { Lang } from './i18n/dict';
import { supabase } from './supabase';

// explanation e mistakes sono facoltativi (corso completo di fisica): il
// procedimento passo per passo e gli errori tipici, vedi study/spiegazioni.ts.
export type Exercise = {
  question: string;
  answer: string;
  hint: string;
  explanation?: string;
  mistakes?: { answer: string; why: string }[];
};

// Una riga dell'elenco delle lezioni: solo quello che serve per disegnarla.
// Il testo della lezione NON sta qui, ed è il punto: con 10 000 lezioni,
// scaricare tutti i testi solo per mostrare un elenco vorrebbe dire più di un
// megabyte a ogni apertura di una materia. Una riga così pesa una sessantina di
// byte, cioè venti volte meno.
export type LessonSummary = {
  id: string;
  topic: string;
  chapter: string;
  position: number;
  title: string;
};

// Il contenuto vero di una lezione, che si scarica solo quando la si apre.
export type LessonDetail = { body: string; exercises: Exercise[] };

// Gli esercizi di una lezione, per le schede Esercizi, Quiz, Tutor e Schede PDF:
// quelle hanno bisogno degli esercizi di tutta la materia, ma non dei testi.
export type LessonExercises = { id: string; title: string; topic: string; exercises: Exercise[] };

export type Chapter = { name: string; lessons: LessonSummary[] };

// Ordine didattico degli argomenti: prima A1, poi A2, come nel programma.
// Gli argomenti non presenti in questa lista finiscono in fondo.
const TOPIC_ORDER = [
  'A1 – Grammatica',
  'A1 – Lessico e temi',
  'A1 – Conversazione',
  'A1 – Lettura',
  'A2 – Grammatica',
  'A2 – Lessico e temi',
  'A2 – Conversazione',
  'A2 – Lettura',
  'A2 – Scrittura',
];

function topicRank(name: string): number {
  const i = TOPIC_ORDER.indexOf(name);
  return i === -1 ? TOPIC_ORDER.length : i;
}

function asExercises(value: unknown): Exercise[] {
  return Array.isArray(value) ? (value as Exercise[]) : [];
}

// Lezioni completate dallo studente connesso.
export async function loadCompletedLessons(userId: string): Promise<Set<string>> {
  const { data, error } = await supabase.from('lesson_progress').select('lesson_id').eq('user_id', userId);
  if (error) throw error;
  return new Set((data ?? []).map((row) => row.lesson_id as string));
}

// Segna una lezione come completata, oppure annulla il segno.
export async function setLessonCompleted(userId: string, lessonId: string, completed: boolean): Promise<void> {
  if (completed) {
    const { error } = await supabase
      .from('lesson_progress')
      .upsert({ user_id: userId, lesson_id: lessonId }, { onConflict: 'user_id,lesson_id', ignoreDuplicates: true });
    if (error) throw error;
  } else {
    const { error } = await supabase.from('lesson_progress').delete().eq('user_id', userId).eq('lesson_id', lessonId);
    if (error) throw error;
  }
}

type TranslatedTitle = { title: string; chapter: string; topic: string };

// Titoli tradotti di una materia, indicizzati per id di lezione. Niente testi:
// servono solo i nomi per disegnare l'elenco.
// L'italiano non passa di qui: sta in public.lessons e non viene mai toccato.
async function loadTranslatedTitles(subjectId: string, lang: Lang): Promise<Map<string, TranslatedTitle>> {
  const map = new Map<string, TranslatedTitle>();
  if (lang === 'it') return map;
  const { data, error } = await supabase
    .from('lesson_translations')
    .select('lesson_id, title, chapter, topic, lessons!inner(subject_id)')
    .eq('lang', lang)
    .eq('lessons.subject_id', subjectId);
  // Se le traduzioni non si caricano non è un errore bloccante: si resta in italiano.
  if (error || !data) return map;
  for (const row of data as unknown as (TranslatedTitle & { lesson_id: string })[]) {
    map.set(row.lesson_id, { title: row.title, chapter: row.chapter, topic: row.topic });
  }
  return map;
}

// Carica l'ELENCO delle lezioni di una materia, raggruppato per capitolo e
// nell'ordine previsto. Senza testi e senza esercizi: quelli arrivano dopo,
// uno alla volta, con loadLessonDetail e loadExercises.
export async function loadChapters(subjectId: string, lang: Lang = 'it'): Promise<Chapter[]> {
  const [{ data, error }, translations] = await Promise.all([
    supabase
      .from('lessons')
      .select('id, topic, chapter, position, title')
      .eq('subject_id', subjectId)
      .order('position', { ascending: true }),
    loadTranslatedTitles(subjectId, lang),
  ]);
  if (error) throw error;

  const byChapter = new Map<string, LessonSummary[]>();
  // TOPIC_ORDER elenca gli argomenti in italiano: l'ordine va deciso su quelli,
  // non sul nome tradotto, che la lista non conosce. Per ogni gruppo tengo quindi
  // da parte l'argomento italiano, così l'ordine del programma è lo stesso nelle
  // quattro lingue invece di dipendere dal ripiego sulla posizione.
  const italianTopicOf = new Map<string, string>();
  for (const row of data ?? []) {
    const tr = translations.get(row.id);
    const lesson: LessonSummary = {
      id: row.id,
      topic: tr?.topic || row.topic || row.chapter,
      chapter: tr?.chapter || row.chapter,
      position: row.position,
      title: tr?.title || row.title,
    };
    // Raggruppamento per argomento (se assente, per capitolo).
    const key = lesson.topic;
    const list = byChapter.get(key) ?? [];
    list.push(lesson);
    byChapter.set(key, list);
    if (!italianTopicOf.has(key)) italianTopicOf.set(key, row.topic || row.chapter);
  }
  const rank = (name: string) => topicRank(italianTopicOf.get(name) ?? name);
  // Argomenti nell'ordine del programma; a parità di rango, dalla prima lezione (posizione più bassa).
  return [...byChapter.entries()]
    .sort(
      ([nameA, lessonsA], [nameB, lessonsB]) =>
        rank(nameA) - rank(nameB) || lessonsA[0].position - lessonsB[0].position,
    )
    .map(([name, lessons]) => ({ name, lessons }));
}

// Il testo di UNA lezione, scaricato quando lo studente la apre.
// Nella lingua scelta se la traduzione c'è, altrimenti in italiano.
export async function loadLessonDetail(lessonId: string, lang: Lang = 'it'): Promise<LessonDetail> {
  if (lang !== 'it') {
    const { data } = await supabase
      .from('lesson_translations')
      .select('body, exercises')
      .eq('lesson_id', lessonId)
      .eq('lang', lang)
      .maybeSingle();
    const row = data as { body?: string; exercises?: unknown } | null;
    if (row?.body) return { body: row.body, exercises: asExercises(row.exercises) };
  }
  const { data, error } = await supabase
    .from('lessons')
    .select('body, exercises')
    .eq('id', lessonId)
    .maybeSingle();
  if (error) throw error;
  const row = data as { body?: string; exercises?: unknown } | null;
  return { body: row?.body ?? '', exercises: asExercises(row?.exercises) };
}

// Gli esercizi di tutta una materia, per le schede che li mescolano (Esercizi,
// Quiz, Tutor, Schede PDF). Si scaricano solo quando una di quelle schede si
// apre davvero: chi legge soltanto le lezioni non li scarica mai.
export async function loadExercises(subjectId: string, lang: Lang = 'it'): Promise<LessonExercises[]> {
  const { data, error } = await supabase
    .from('lessons')
    .select('id, title, topic, chapter, exercises')
    .eq('subject_id', subjectId)
    .order('position', { ascending: true });
  if (error) throw error;

  const base: LessonExercises[] = (data ?? []).map((row) => ({
    id: row.id,
    title: row.title,
    topic: row.topic || row.chapter,
    exercises: asExercises(row.exercises),
  }));
  if (lang === 'it') return base;

  const { data: tr } = await supabase
    .from('lesson_translations')
    .select('lesson_id, title, topic, exercises, lessons!inner(subject_id)')
    .eq('lang', lang)
    .eq('lessons.subject_id', subjectId);
  if (!tr) return base;

  const map = new Map<string, { title: string; topic: string; exercises: Exercise[] }>();
  for (const row of tr as unknown as { lesson_id: string; title: string; topic: string; exercises: unknown }[]) {
    map.set(row.lesson_id, { title: row.title, topic: row.topic, exercises: asExercises(row.exercises) });
  }
  return base.map((l) => {
    const t = map.get(l.id);
    return t ? { id: l.id, title: t.title, topic: t.topic, exercises: t.exercises } : l;
  });
}
