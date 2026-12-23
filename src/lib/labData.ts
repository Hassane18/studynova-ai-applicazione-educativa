// Dati per la home: tutte le lezioni e i progressi dello studente, materia per materia.
import { loadCompletedLessons } from './lessons';
import { supabase } from './supabase';
import { summarizeProgress, type LessonRef, type ProgressSummary } from './study/progress';

// Tutte le lezioni, nell'ordine del programma (come le legge il laboratorio).
export async function loadAllLessonRefs(): Promise<LessonRef[]> {
  const { data, error } = await supabase
    .from('lessons')
    .select('id, subject_id, topic, chapter, position')
    .order('position', { ascending: true });
  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: row.id as string,
    subjectId: row.subject_id as string,
    // Riserva mai usata: ogni lezione ha un topic, e la home conta le lezioni
    // senza mostrare il nome dell'argomento, quindi questo testo non va tradotto.
    topic: ((row.topic as string | null) || (row.chapter as string | null) || 'Altri argomenti') as string,
  }));
}

// Riepilogo dei progressi di tutte le materie, per la home.
export async function loadDashboardSummary(userId: string): Promise<ProgressSummary> {
  const [lessons, completed] = await Promise.all([loadAllLessonRefs(), loadCompletedLessons(userId)]);
  return summarizeProgress(lessons, completed);
}
