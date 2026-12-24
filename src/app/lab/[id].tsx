import { Redirect, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  EMPTY_ANSWER,
  ExercisesView,
  LessonsView,
  ProgressView,
  QuizView,
  ToolsView,
  TutorView,
  WorksheetView,
  type AnswerState,
  type ExerciseRef,
} from '../../components/lab/views';
import { Calculator, CalculatorButton } from '../../components/math/Calculator';
import { erroriTipici } from '../../lib/study/spiegazioni';
import { Chips, ErrorText, LabHeader } from '../../components/ui';
import { SUBJECTS } from '../../data/subjects';
import { subjectAccent } from '../../data/subjectStyle';
import { subjectDesc, subjectName, useLang } from '../../lib/i18n';
import {
  loadChapters,
  loadCompletedLessons,
  loadExercises,
  setLessonCompleted,
  type Chapter,
  type LessonExercises,
} from '../../lib/lessons';
import { recordStudyDay } from '../../lib/progress';
import { useSession } from '../../lib/session';
import { makeStyles } from '../../lib/theme';

type LabTab = 'lezioni' | 'esercizi' | 'quiz' | 'tutor' | 'progressi' | 'schede' | 'strumenti';

// Le etichette delle schede si traducono: la chiave resta sempre in italiano,
// così la logica interna e i link esistenti non cambiano.
const BASE_TAB_KEYS: { key: LabTab; label: string }[] = [
  { key: 'lezioni', label: 'lab.lessons' },
  { key: 'esercizi', label: 'lab.exercises' },
  { key: 'quiz', label: 'lab.quiz' },
  { key: 'tutor', label: 'lab.tutor' },
  { key: 'progressi', label: 'lab.progress' },
  { key: 'schede', label: 'lab.worksheets' },
];

// Un laboratorio per ogni materia, con le stesse schermate interne.
export default function LabScreen() {
  const styles = useStyles();
  const { id, lesson } = useLocalSearchParams<{ id: string; lesson?: string }>();
  const subject = SUBJECTS.find((s) => s.id === id);
  const color = subjectAccent(id ?? '');
  const { session, loading: sessionLoading } = useSession();
  const userId = session?.user.id;
  const { lang, t } = useLang();

  // La matematica ha in più gli strumenti interattivi (algebra, grafici, ...).
  const tabs: { key: LabTab; label: string }[] = useMemo(() => {
    const base = BASE_TAB_KEYS.map((tab) => ({ key: tab.key, label: t(tab.label) }));
    return id === 'matematica' ? [...base, { key: 'strumenti' as LabTab, label: t('lab.tools') }] : base;
  }, [id, t]);

  const [tab, setTab] = useState<LabTab>('lezioni');
  const [chapters, setChapters] = useState<Chapter[] | null>(null);
  const [completed, setCompleted] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, AnswerState>>({});
  // Gli esercizi di tutta la materia servono solo a quattro schede. Si scaricano
  // quando se ne apre una, non all'ingresso: chi legge soltanto le lezioni non
  // li scarica mai.
  const [esercizi, setEsercizi] = useState<LessonExercises[] | null>(null);
  // La calcolatrice degli esercizi: aperta o chiusa. Lo stato sta qui, nel
  // contenitore, perché così la finestra si sovrappone all'esercizio senza
  // smontarlo, e chiudendola si ritrovano le risposte già scritte.
  const [calcOpen, setCalcOpen] = useState(false);

  // Se arrivo dalla scheda Continua, mi apro direttamente sulle lezioni con la lezione giusta.
  useEffect(() => {
    if (lesson) setTab('lezioni');
  }, [lesson]);

  // Uscendo dagli esercizi la calcolatrice si chiude da sola: il pulsante che la
  // apre vive solo in quella scheda, e una finestra aperta senza il suo pulsante
  // confonde.
  useEffect(() => {
    if (tab !== 'esercizi') setCalcOpen(false);
  }, [tab]);

  // Aprire un laboratorio conta come giorno di studio (per la serie di giorni).
  useEffect(() => {
    if (!userId) return;
    recordStudyDay(userId).catch(() => {
      // Non è essenziale: se non riesce, lo studio continua normalmente.
    });
  }, [userId]);

  useEffect(() => {
    if (!subject) return;
    setChapters(null);
    setError(null);
    loadChapters(subject.id, lang)
      .then(setChapters)
      .catch(() => setError(t('lab.errorLessons')));
  }, [subject?.id, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!userId) return;
    loadCompletedLessons(userId)
      .then(setCompleted)
      .catch(() => setError(t('lab.errorProgress')));
  }, [userId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Cambiando materia o lingua gli esercizi scaricati non valgono più.
  useEffect(() => setEsercizi(null), [subject?.id, lang]);

  useEffect(() => {
    const serve = tab === 'esercizi' || tab === 'quiz' || tab === 'tutor' || tab === 'schede';
    if (!serve || !subject || esercizi !== null) return;
    let annullato = false;
    loadExercises(subject.id, lang)
      .then((e) => {
        if (!annullato) setEsercizi(e);
      })
      .catch(() => {
        if (!annullato) setError(t('lab.errorLessons'));
      });
    return () => {
      annullato = true;
    };
  }, [tab, subject?.id, lang, esercizi]); // eslint-disable-line react-hooks/exhaustive-deps

  const lessons = useMemo(() => (chapters ?? []).flatMap((c) => c.lessons), [chapters]);
  const exercises: ExerciseRef[] = useMemo(
    () =>
      (esercizi ?? []).flatMap((l) =>
        l.exercises.map((e, i) => ({
          key: `${l.id}-${i}`,
          lessonId: l.id,
          lessonTitle: l.title,
          topic: l.topic,
          question: e.question,
          answer: e.answer,
          hint: e.hint,
          explanation: typeof e.explanation === 'string' ? e.explanation : undefined,
          mistakes: erroriTipici(e.mistakes),
        })),
      ),
    [esercizi],
  );
  const done = lessons.filter((l) => completed.has(l.id)).length;

  async function toggleLesson(lessonId: string) {
    if (!userId) return;
    const next = !completed.has(lessonId);
    // Aggiorno subito la schermata; se il salvataggio fallisce, torno indietro.
    setCompleted((prev) => {
      const copy = new Set(prev);
      if (next) copy.add(lessonId);
      else copy.delete(lessonId);
      return copy;
    });
    try {
      await setLessonCompleted(userId, lessonId, next);
    } catch {
      setCompleted((prev) => {
        const copy = new Set(prev);
        if (next) copy.delete(lessonId);
        else copy.add(lessonId);
        return copy;
      });
      setError(t('lab.errorSave'));
    }
  }

  function onAnswer(key: string, patch: Partial<AnswerState>) {
    setAnswers((prev) => ({ ...prev, [key]: { ...(prev[key] ?? EMPTY_ANSWER), ...patch } }));
  }

  // Lezioni e progressi si leggono solo con un account: senza accesso torno alla schermata di login.
  if (sessionLoading) return <ActivityIndicator style={styles.loading} color={color} />;
  if (!session) return <Redirect href="/login" />;

  if (!subject) {
    return (
      <View style={styles.container}>
        <Text style={styles.notFound}>Materia non trovata</Text>
      </View>
    );
  }

  const loaded = chapters !== null;
  const name = subjectName(t, subject.id, subject.name);

  return (
    <>
    <ScrollView contentContainerStyle={styles.container} contentInsetAdjustmentBehavior="automatic">
      {/* Niente titolo nella barra: il nome della materia e' gia' scritto in grande
          nella fascia colorata qui sotto, con l'icona e i progressi. Nella barra resta
          solo la freccia indietro, senza l'etichetta « index ». */}
      <Stack.Screen options={{ headerShown: true, title: '', headerBackButtonDisplayMode: 'minimal' }} />
      <LabHeader
        title={name}
        subtitle={subjectDesc(t, subject.id, subject.description)}
        icon={subject.icon}
        color={color}
        done={done}
        total={lessons.length}
      />

      <Chips options={tabs} value={tab} onChange={setTab} color={color} />

      {error ? <ErrorText>{error}</ErrorText> : null}
      {!loaded && !error ? <ActivityIndicator color={color} /> : null}
      {/* Le quattro schede che mescolano gli esercizi li scaricano al primo
          ingresso: finché non sono arrivati si mostra l'attesa, altrimenti
          sembrerebbe che la materia non abbia esercizi. */}
      {loaded && !error && esercizi === null && tab !== 'lezioni' && tab !== 'progressi' && tab !== 'strumenti' ? (
        <ActivityIndicator color={color} />
      ) : null}

      {loaded && tab === 'lezioni' ? (
        <LessonsView
          chapters={chapters}
          completed={completed}
          openLessonId={lesson}
          onToggle={toggleLesson}
          canTrack={!!userId}
          color={color}
        />
      ) : null}
      {loaded && esercizi !== null && tab === 'esercizi' ? (
        <ExercisesView exercises={exercises} answers={answers} onAnswer={onAnswer} color={color} />
      ) : null}
      {loaded && esercizi !== null && tab === 'quiz' ? <QuizView exercises={exercises} color={color} /> : null}
      {loaded && esercizi !== null && tab === 'tutor' ? <TutorView exercises={exercises} color={color} /> : null}
      {loaded && tab === 'progressi' ? <ProgressView chapters={chapters} completed={completed} color={color} /> : null}
      {loaded && esercizi !== null && tab === 'schede' ? <WorksheetView lessons={esercizi ?? []} subjectName={name} color={color} /> : null}
      {tab === 'strumenti' ? <ToolsView color={color} /> : null}
    </ScrollView>
    {/* La calcolatrice vive in matematica e in fisica (dal corso completo di
        fisica, dicembre 2026), e il suo pulsante solo nella scheda Esercizi. Stanno fuori dallo ScrollView: il pulsante resta fermo
        mentre l'esercizio scorre, e la finestra si apre sopra senza smontare
        nulla, quindi le risposte già scritte restano dove sono. */}
    {(id === 'matematica' || id === 'fisica') && tab === 'esercizi' ? (
      <CalculatorButton onPress={() => setCalcOpen(true)} color={color} />
    ) : null}
    {id === 'matematica' || id === 'fisica' ? (
      <Calculator visible={calcOpen} onClose={() => setCalcOpen(false)} color={color} />
    ) : null}
    </>
  );
}

const useStyles = makeStyles((C) => ({
  // Su tablet il contenuto non si allarga all'infinito: righe troppo lunghe
  // sono faticose da leggere, e il laboratorio resta uguale su ogni schermo.
  container: { padding: 20, gap: 14, backgroundColor: C.bg, minHeight: '100%', width: '100%', maxWidth: 760, alignSelf: 'center' },
  notFound: { fontSize: 20, fontWeight: '800', color: C.text },
  loading: { marginTop: 120 },
}));
