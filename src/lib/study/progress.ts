// Riepilogo dei progressi: quante lezioni sono state completate, per materia e per argomento.

export type LessonRef = { id: string; subjectId: string; topic: string };
export type TopicProgress = { name: string; done: number; total: number };
export type SubjectProgress = { done: number; total: number; topics: TopicProgress[] };
export type ProgressSummary = {
  bySubject: Record<string, SubjectProgress>;
  overall: { done: number; total: number };
};

// Le lezioni devono arrivare già nell'ordine del programma: gli argomenti restano in quell'ordine.
export function summarizeProgress(lessons: LessonRef[], completed: Set<string>): ProgressSummary {
  const bySubject: Record<string, SubjectProgress> = {};
  let overallDone = 0;
  for (const lesson of lessons) {
    const isDone = completed.has(lesson.id);
    if (isDone) overallDone += 1;
    const subject = (bySubject[lesson.subjectId] ??= { done: 0, total: 0, topics: [] });
    subject.total += 1;
    if (isDone) subject.done += 1;
    let topic = subject.topics.find((t) => t.name === lesson.topic);
    if (!topic) {
      topic = { name: lesson.topic, done: 0, total: 0 };
      subject.topics.push(topic);
    }
    topic.total += 1;
    if (isDone) topic.done += 1;
  }
  return { bySubject, overall: { done: overallDone, total: lessons.length } };
}

// Argomenti in cui c'è almeno una lezione ma nessuna è ancora completata.
export function topicsToReview(subject: SubjectProgress): TopicProgress[] {
  return subject.topics.filter((t) => t.total > 0 && t.done === 0);
}
