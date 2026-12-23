import { supabase } from './supabase';

export type Progress = { xp: number; level: number; xpToNext: number; progress: number; streak: number };

const LEVEL_STEP = 1000;

export function levelFromXp(xp: number) {
  const level = Math.floor(xp / LEVEL_STEP) + 1;
  const into = xp % LEVEL_STEP;
  return { level, xpToNext: LEVEL_STEP - into, progress: into / LEVEL_STEP };
}

// Giorni consecutivi fino a oggi. Se oggi non hai ancora studiato, non vieni penalizzato.
export function streakFromDays(days: string[], today: string): number {
  const set = new Set(days);
  const dayStr = (d: Date) => d.toISOString().slice(0, 10);
  let cursor = new Date(today + 'T00:00:00Z');
  if (!set.has(today)) cursor = new Date(cursor.getTime() - 86400000);
  let count = 0;
  while (set.has(dayStr(cursor))) {
    count++;
    cursor = new Date(cursor.getTime() - 86400000);
  }
  return count;
}

// Ogni lezione completata vale questi punti esperienza.
export const XP_PER_LESSON = 50;

// Legge i progressi dell'utente loggato. Le regole RLS garantiscono che legga solo i propri.
// I punti sono quelli salvati in «progress» più quelli delle lezioni completate.
export async function loadProgress(userId: string): Promise<Progress> {
  const { data: row, error: xpError } = await supabase.from('progress').select('xp').eq('user_id', userId).maybeSingle();
  if (xpError) throw xpError;

  const { count, error: countError } = await supabase
    .from('lesson_progress')
    .select('lesson_id', { count: 'exact', head: true })
    .eq('user_id', userId);
  if (countError) throw countError;

  const { data: days, error: daysError } = await supabase
    .from('study_days')
    .select('day')
    .eq('user_id', userId)
    .order('day', { ascending: false })
    .limit(400);
  if (daysError) throw daysError;

  const today = new Date().toISOString().slice(0, 10);
  const xp = (row?.xp ?? 0) + (count ?? 0) * XP_PER_LESSON;
  const { level, xpToNext, progress } = levelFromXp(xp);
  return {
    xp,
    level,
    xpToNext,
    progress,
    streak: streakFromDays((days ?? []).map((d) => d.day as string), today),
  };
}

// Segna oggi come giorno di studio: una sola riga al giorno.
export async function recordStudyDay(userId: string): Promise<void> {
  const today = new Date().toISOString().slice(0, 10);
  const { data, error } = await supabase
    .from('study_days')
    .select('day')
    .eq('user_id', userId)
    .eq('day', today)
    .maybeSingle();
  if (error) throw error;
  if (data) return;
  const { error: insertError } = await supabase.from('study_days').insert({ user_id: userId, day: today });
  if (insertError) throw insertError;
}
