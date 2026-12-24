// Le schermate interne di ogni laboratorio: lezioni, esercizi, quiz, tutor, progressi, schede, strumenti.
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { exportHtmlAsPdf as exportPdf } from '../../lib/export';
import { useEffect, useState, type ReactNode } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Btn, Card, ErrorText, Muted, ProgressBar, ProgressRing, usePalette } from '../ui';
import { MathText } from '../Fraction';
import { loadLessonDetail, type Chapter, type LessonExercises } from '../../lib/lessons';
import { isCorrect } from '../../lib/study/answers';
import { erroreRiconosciuto, type ErroreTipico } from '../../lib/study/spiegazioni';
import { fill, isSingular, useLang, useT } from '../../lib/i18n';
import { makeQuiz, type QuizQuestion } from '../../lib/study/quiz';
import { buildWorksheetHtml, type WorksheetSection } from '../../lib/study/worksheet';
import { makeStyles, useAccent, useTheme } from '../../lib/theme';

export type ExerciseRef = {
  key: string;
  lessonId: string;
  lessonTitle: string;
  topic: string;
  question: string;
  answer: string;
  hint: string;
  // Facoltativi: il procedimento e gli errori tipici (vedi study/spiegazioni.ts).
  explanation?: string;
  mistakes?: ErroreTipico[];
};

export type AnswerState = { value: string; status: 'ok' | 'no' | null; hint: boolean; solution: boolean };
export const EMPTY_ANSWER: AnswerState = { value: '', status: null, hint: false, solution: false };

// Le risposte più lunghe di così (per esempio una mail da scrivere) non si confrontano lettera per lettera:
// per quegli esercizi lo studente scrive e confronta con la soluzione.
const FREE_TEXT_MIN_LENGTH = 80;
// Il riquadro del tutor ha un fondo caldo, color sabbia. Serve anche nella
// versione scura, altrimenti resta chiaro con sopra il testo chiaro dell'app.
function caldo(scuro: boolean) {
  return scuro ? { sfondo: '#2A1F12', bordo: '#5B3F1E' } : { sfondo: '#FFF7ED', bordo: '#FED7AA' };
}

function isFreeText(e: ExerciseRef): boolean {
  return e.answer.length > FREE_TEXT_MIN_LENGTH;
}

function italianDate(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
}

// ---------- Lezioni ----------
export function LessonsView({
  chapters,
  completed,
  openLessonId,
  onToggle,
  canTrack,
  color,
}: {
  chapters: Chapter[];
  completed: Set<string>;
  openLessonId?: string;
  onToggle: (lessonId: string) => void;
  canTrack: boolean;
  color: string;
}) {
  const styles = useStyles();
  const t = useT();
  // Due sfumature dello stesso colore: quello pieno per le superfici colorate,
  // quello schiarito per cio' che sta scritto o disegnato sopra lo sfondo.
  const tinta = useAccent(color);
  const { lang } = useLang();
  const [openId, setOpenId] = useState<string | null>(openLessonId ?? null);
  // L'elenco arriva senza i testi: il testo di una lezione si scarica solo quando
  // la si apre, e poi resta qui, così riaprirla non costa un altro viaggio.
  const [testi, setTesti] = useState<Record<string, string>>({});
  useEffect(() => {
    if (openLessonId) setOpenId(openLessonId);
  }, [openLessonId]);
  // Cambiando lingua i testi scaricati non valgono più.
  useEffect(() => setTesti({}), [lang]);
  useEffect(() => {
    const id = openId;
    if (!id || testi[id] !== undefined) return;
    let annullato = false;
    loadLessonDetail(id, lang)
      .then((d) => {
        if (!annullato) setTesti((p) => ({ ...p, [id]: d.body }));
      })
      .catch(() => {
        if (!annullato) setTesti((p) => ({ ...p, [id]: '' }));
      });
    return () => {
      annullato = true;
    };
  }, [openId, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  if (chapters.length === 0) {
    return (
      <Card>
        <Text style={styles.cardTitle}>{t('lab.soonTitle')}</Text>
        <Muted>{t('lab.soonBody')}</Muted>
      </Card>
    );
  }

  return (
    <View style={styles.stack}>
      {chapters.map((chapter, chapterIndex) => {
        const doneCount = chapter.lessons.filter((l) => completed.has(l.id)).length;
        const percent = chapter.lessons.length ? (doneCount / chapter.lessons.length) * 100 : 0;
        return (
          <View key={chapter.name} style={styles.stack}>
            {/* Stessa intestazione in tutte le materie: numero del capitolo, titolo,
                lezioni fatte sul totale e barra di avanzamento. Il numero si conta
                qui, dall'ordine dei capitoli, e non dal testo scritto nei dati: così
                è uguale nelle quattro lingue e in tutte le materie. */}
            <View style={[styles.unitHeader, { borderLeftColor: color }]}>
              <View style={styles.unitTop}>
                <View style={[styles.unitBadge, { backgroundColor: color }]}>
                  <Text style={styles.unitBadgeText}>{chapterIndex + 1}</Text>
                </View>
                <Text style={styles.unitTitle}>{chapter.name}</Text>
                <Text style={[styles.unitCount, { color: tinta }]}>
                  {doneCount}/{chapter.lessons.length}
                </Text>
              </View>
              <ProgressBar percent={percent} color={color} />
            </View>
            <View style={styles.path}>
              {chapter.lessons.map((lesson, i) => {
                const open = openId === lesson.id;
                const done = completed.has(lesson.id);
                return (
                  /* Una scheda per lezione, tutte uguali e incolonnate: numero a
                     sinistra, titolo al centro, freccia a destra. La freccia punta
                     in basso quando la lezione e' aperta. Il testo della lezione si
                     apre dentro la stessa scheda, sotto una riga sottile. */
                  <View key={lesson.id} style={styles.step}>
                    <Pressable
                      onPress={() => setOpenId(open ? null : lesson.id)}
                      accessibilityRole="button"
                      accessibilityState={{ expanded: open }}
                      accessibilityLabel={`${t('lab.openLesson')} ${lesson.title}`}
                      style={({ pressed }) => [styles.stepRow, pressed && styles.pressed]}
                    >
                      <View
                        style={[
                          styles.pebble,
                          { borderColor: tinta },
                          (done || open) && { backgroundColor: color, borderColor: color },
                        ]}
                      >
                        <Text style={[styles.pebbleText, { color: done || open ? '#FFFFFF' : tinta }]}>
                          {done ? '✓' : i + 1}
                        </Text>
                      </View>
                      <Text style={styles.stepTitle}>{lesson.title}</Text>
                      <Ionicons name={open ? 'chevron-down' : 'chevron-forward'} size={22} color={tinta} />
                    </Pressable>
                    {open ? (
                      <View style={styles.detail}>
                        {testi[lesson.id] === undefined ? (
                          <ActivityIndicator color={tinta} />
                        ) : (
                          <MathText style={styles.body}>{testi[lesson.id]}</MathText>
                        )}
                        {canTrack ? (
                          <Btn
                            label={done ? t('lab.lessonDoneUndo') : t('lab.lessonMarkDone')}
                            primary={!done}
                            color={color}
                            onPress={() => onToggle(lesson.id)}
                          />
                        ) : (
                          <Muted>{t('lab.signInToSave')}</Muted>
                        )}
                      </View>
                    ) : null}
                  </View>
                );
              })}
            </View>
          </View>
        );
      })}
    </View>
  );
}

// ---------- Esercizi ----------
export function ExercisesView({
  exercises,
  answers,
  onAnswer,
  color,
}: {
  exercises: ExerciseRef[];
  answers: Record<string, AnswerState>;
  onAnswer: (key: string, patch: Partial<AnswerState>) => void;
  color: string;
}) {
  const C = usePalette();
  const styles = useStyles();
  const { lang, t } = useLang();
  if (exercises.length === 0) {
    return (
      <Card>
        <Text style={styles.cardTitle}>{t('lab.noExTitle')}</Text>
        <Muted>{t('lab.noExBody')}</Muted>
      </Card>
    );
  }
  // Conto solo gli esercizi che il programma sa correggere da solo.
  const checkable = exercises.filter((e) => !isFreeText(e));
  const solved = checkable.filter((e) => answers[e.key]?.status === 'ok').length;
  const freeCount = exercises.length - checkable.length;
  return (
    <View style={styles.stack}>
      <Card>
        <Text style={styles.cardTitle}>
          {checkable.length > 0
            ? fill(t(isSingular(lang, solved) ? 'lab.solvedOne' : 'lab.solvedMany'), {
                n: solved,
                total: checkable.length,
              })
            : t('lab.freeOnly')}
        </Text>
        {checkable.length > 0 ? <ProgressBar percent={(solved / checkable.length) * 100} color={color} /> : null}
        {freeCount > 0 ? (
          <Muted>
            {isSingular(lang, freeCount)
              ? t('lab.freeCountOne')
              : fill(t('lab.freeCountMany'), { n: freeCount })}
          </Muted>
        ) : null}
      </Card>
      {exercises.map((e, i) => {
        const a = answers[e.key] ?? EMPTY_ANSWER;
        const free = isFreeText(e);
        // Solo per gli esercizi che li hanno: l'errore tipico riconosciuto nella
        // risposta sbagliata, e il procedimento dopo una risposta giusta o con la soluzione.
        const errore = a.status === 'no' ? erroreRiconosciuto(a.value, e.mistakes) : null;
        const procedimento = e.explanation && (a.status === 'ok' || a.solution) ? e.explanation : null;
        return (
          <Card key={e.key}>
            <Text style={styles.lessonLabel}>{e.lessonTitle}</Text>
            <MathText style={styles.question}>{`${i + 1}. ${e.question}`}</MathText>
            <TextInput
              value={a.value}
              onChangeText={(text) => onAnswer(e.key, { value: text, status: null })}
              placeholder={free ? t('lab.answerPlaceholderLong') : t('lab.answerPlaceholder')}
              placeholderTextColor={C.faint}
              autoCapitalize={free ? 'sentences' : 'none'}
              autoCorrect={false}
              multiline={free}
              style={[styles.input, free && styles.inputLong]}
              accessibilityLabel={`${t('lab.answerTo')} ${i + 1}`}
            />
            <View style={styles.row}>
              {!free ? (
                <Btn
                  label={t('common.check')}
                  primary
                  color={color}
                  onPress={() => onAnswer(e.key, { status: isCorrect(a.value, e.answer) ? 'ok' : 'no' })}
                />
              ) : null}
              {!a.hint ? <Btn label={t('common.hint')} onPress={() => onAnswer(e.key, { hint: true })} /> : null}
              {!a.solution ? <Btn label={t('common.solution')} onPress={() => onAnswer(e.key, { solution: true })} /> : null}
            </View>
            {free ? <Muted>{t('lab.freeText')}</Muted> : null}
            {a.status === 'ok' ? <Text style={styles.ok}>{t('common.correct')}</Text> : null}
            {a.status === 'no' ? <Text style={styles.no}>{t('common.wrong')}</Text> : null}
            {errore ? <MathText style={styles.hintText}>{`${t('lab.mistakeLabel')} ${errore}`}</MathText> : null}
            {a.hint ? (
              <MathText style={styles.hintText}>{`${t('lab.hintLabel')} ${e.hint}`}</MathText>
            ) : null}
            {a.solution ? (
              <MathText style={styles.solution}>{`${t('lab.solutionLabel')} ${e.answer}`}</MathText>
            ) : null}
            {procedimento ? (
              <MathText style={styles.body}>{`${t('lab.explanationLabel')} ${procedimento}`}</MathText>
            ) : null}
          </Card>
        );
      })}
      <Muted>{t('lab.checkNote')}</Muted>
    </View>
  );
}

// ---------- Quiz ----------
export function QuizView({ exercises, color }: { exercises: ExerciseRef[]; color: string }) {
  const styles = useStyles();
  const t = useT();
  const [quiz, setQuiz] = useState<QuizQuestion[] | null>(null);
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [error, setError] = useState<string | null>(null);

  function start() {
    try {
      setQuiz(makeQuiz(exercises.map((e) => ({ question: e.question, answer: e.answer })), 5));
      setIndex(0);
      setChosen(null);
      setScore(0);
      setError(null);
    } catch (e) {
      setQuiz(null);
      // Il motore lancia la chiave del messaggio, non la frase.
      setError(e instanceof Error ? t(e.message) : t('lab.quizError'));
    }
  }

  if (!quiz) {
    return (
      <Card>
        <Text style={styles.cardTitle}>{t('lab.quiz')}</Text>
        <Muted>{t('lab.quizIntro')}</Muted>
        {error ? <ErrorText>{error}</ErrorText> : null}
        <Btn label={t('lab.quizStart')} primary color={color} onPress={start} />
      </Card>
    );
  }

  if (index >= quiz.length) {
    return (
      <Card>
        <Text style={styles.big}>{fill(t('lab.score'), { score, total: quiz.length })}</Text>
        <Muted>{score === quiz.length ? t('lab.perfect') : t('lab.quizRetry')}</Muted>
        <Btn label={t('lab.quizNew')} primary color={color} onPress={start} />
      </Card>
    );
  }

  const q = quiz[index];
  function pick(i: number) {
    if (chosen !== null) return;
    setChosen(i);
    if (i === q.correct) setScore((s) => s + 1);
  }

  return (
    <Card>
      <Muted>{fill(t('lab.questionOf'), { n: index + 1, total: quiz.length })}</Muted>
      <MathText style={styles.question}>{q.question}</MathText>
      {q.options.map((option, i) => {
        const isRight = i === q.correct;
        const isChosen = chosen === i;
        const feedback = chosen === null ? null : isRight ? styles.optRight : isChosen ? styles.optWrong : null;
        return (
          <Pressable
            key={`${index}-${i}`}
            onPress={() => pick(i)}
            disabled={chosen !== null}
            accessibilityRole="button"
            style={({ pressed }) => [styles.option, feedback, pressed && styles.pressed]}
          >
            <MathText style={styles.optionText}>{option}</MathText>
          </Pressable>
        );
      })}
      {chosen !== null ? (
        <>
          <MathText style={chosen === q.correct ? styles.ok : styles.no}>
            {chosen === q.correct ? t('lab.right') : fill(t('lab.wrongIs'), { answer: q.answer })}
          </MathText>
          <Btn
            label={index + 1 < quiz.length ? t('common.next') : t('lab.seeScore')}
            primary
            color={color}
            onPress={() => {
              setIndex((n) => n + 1);
              setChosen(null);
            }}
          />
        </>
      ) : null}
    </Card>
  );
}

// ---------- Tutor ----------
export function TutorView({ exercises, color }: { exercises: ExerciseRef[]; color: string }) {
  const { scheme } = useTheme();
  const styles = useStyles();
  const t = useT();
  const [selected, setSelected] = useState<string | null>(null);
  const [level, setLevel] = useState(0);
  const current = exercises.find((e) => e.key === selected) ?? null;

  if (exercises.length === 0) {
    return (
      <Card>
        <Text style={styles.cardTitle}>{t('lab.tutorEmpty')}</Text>
      </Card>
    );
  }

  return (
    <View style={styles.stack}>
      <Card style={{ backgroundColor: caldo(scheme === 'dark').sfondo, borderColor: caldo(scheme === 'dark').bordo }}>
        <Text style={styles.cardTitle}>{t('lab.tutorHeading')}</Text>
        <Muted>{t('lab.tutorIntro')}</Muted>
      </Card>

      {!current ? (
        <Card>
          <Text style={styles.cardTitle}>{t('lab.pickExercise')}</Text>
          {exercises.slice(0, 30).map((e) => (
            <Pressable
              key={e.key}
              onPress={() => {
                setSelected(e.key);
                setLevel(0);
              }}
              accessibilityRole="button"
              style={({ pressed }) => [styles.listItem, pressed && styles.pressed]}
            >
              <Text style={styles.lessonLabel}>{e.lessonTitle}</Text>
              <MathText style={styles.listText} numberOfLines={2}>
                {e.question}
              </MathText>
            </Pressable>
          ))}
          {exercises.length > 30 ? <Muted>{t('lab.firstThirty')}</Muted> : null}
        </Card>
      ) : (
        <Card>
          <Text style={styles.lessonLabel}>{current.lessonTitle}</Text>
          <MathText style={styles.question}>{current.question}</MathText>
          {level >= 1 ? (
            <MathText style={styles.hintText}>{`${t('lab.hintLabel')} ${current.hint}`}</MathText>
          ) : null}
          {level >= 2 ? (
            <MathText style={styles.solution}>{`${t('lab.solutionLabel')} ${current.answer}`}</MathText>
          ) : null}
          {level >= 2 && current.explanation ? (
            <MathText style={styles.body}>{`${t('lab.explanationLabel')} ${current.explanation}`}</MathText>
          ) : null}
          <View style={styles.row}>
            {level < 1 ? <Btn label={t('lab.giveHint')} primary color={color} onPress={() => setLevel(1)} /> : null}
            {level === 1 ? <Btn label={t('lab.showSolutionLong')} onPress={() => setLevel(2)} /> : null}
            <Btn
              label={t('lab.pickAnother')}
              onPress={() => {
                setSelected(null);
                setLevel(0);
              }}
            />
          </View>
        </Card>
      )}
    </View>
  );
}

// ---------- Progressi ----------
export function ProgressView({
  chapters,
  completed,
  color,
}: {
  chapters: Chapter[];
  completed: Set<string>;
  color: string;
}) {
  const styles = useStyles();
  const lessons = chapters.flatMap((c) => c.lessons);
  const total = lessons.length;
  const { lang, t } = useLang();
  const done = lessons.filter((l) => completed.has(l.id)).length;
  const percent = total > 0 ? (done / total) * 100 : 0;
  const topics = chapters.map((c) => ({
    name: c.name,
    done: c.lessons.filter((l) => completed.has(l.id)).length,
    total: c.lessons.length,
  }));
  const toReview = topics.filter((t) => t.total > 0 && t.done === 0);
  const next = lessons.find((l) => !completed.has(l.id)) ?? null;

  return (
    <View style={styles.stack}>
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <ProgressRing percent={percent} size={88} stroke={9} color={color} />
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={styles.big}>
            {fill(t(isSingular(lang, total) ? 'lab.ofLessonsOne' : 'lab.ofLessonsMany'), { done, total })}
          </Text>
          <Muted>
            {total === 0
              ? t('lab.noLessonsYet')
              : next
                ? fill(t('lab.nextUp'), { title: next.title })
                : t('lab.allDoneBang')}
          </Muted>
        </View>
      </Card>

      <Card>
        <Text style={styles.cardTitle}>{t('lab.topics')}</Text>
        {topics.length === 0 ? <Muted>{t('lab.noTopics')}</Muted> : null}
        {topics.map((t) => (
          <View key={t.name} style={{ gap: 4 }}>
            <View style={styles.rowBetween}>
              <Text style={styles.topicName}>{t.name}</Text>
              <Text style={styles.muted}>
                {t.done}/{t.total}
              </Text>
            </View>
            <ProgressBar percent={t.total > 0 ? (t.done / t.total) * 100 : 0} color={color} />
          </View>
        ))}
      </Card>

      <Card>
        <Text style={styles.cardTitle}>{t('lab.toReview')}</Text>
        {topics.length === 0 ? null : toReview.length === 0 ? (
          <Muted>{t('lab.allTouched')}</Muted>
        ) : (
          toReview.map((t) => (
            <Text key={t.name} style={styles.listText}>
              • {t.name}
            </Text>
          ))
        )}
      </Card>
    </View>
  );
}

// ---------- Schede da stampare ----------
export function WorksheetView({
  lessons,
  subjectName,
  color,
}: {
  lessons: LessonExercises[];
  subjectName: string;
  color: string;
}) {
  const styles = useStyles();
  const t = useT();
  const allTopics = [...new Set(lessons.map((l) => l.topic))];
  const [picked, setPicked] = useState<string[] | null>(null);
  const [withAnswers, setWithAnswers] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const chosenTopics = picked ?? allTopics;
  const sections: WorksheetSection[] = lessons
    .filter((l) => chosenTopics.includes(l.topic) && l.exercises.length > 0)
    .map((l) => ({
      title: `${l.topic}: ${l.title}`,
      exercises: l.exercises.map((e) => ({ question: e.question, answer: e.answer })),
    }));
  const count = sections.reduce((n, s) => n + s.exercises.length, 0);

  function toggleTopic(name: string) {
    setPicked((prev) => {
      const current = prev ?? allTopics;
      return current.includes(name) ? current.filter((t) => t !== name) : [...current, name];
    });
  }

  async function create() {
    setBusy(true);
    setMessage(null);
    try {
      const html = buildWorksheetHtml({
        title: fill(t('lab.sheetOf'), { subject: subjectName }),
        subject: subjectName,
        sections,
        withAnswers,
        date: italianDate(),
      });
      await exportPdf(html, fill(t('lab.sheetFile'), { subject: subjectName }));
      setMessage(
        Platform.OS === 'web'
          ? t('lab.printOpened')
          : t('lab.sheetMade'),
      );
    } catch {
      setMessage(t('lab.sheetError'));
    } finally {
      setBusy(false);
    }
  }

  if (lessons.length === 0) {
    return (
      <Card>
        <Text style={styles.cardTitle}>{t('lab.sheetsSoon')}</Text>
        <Muted>{t('lab.sheetsSoonBody')}</Muted>
      </Card>
    );
  }

  return (
    <View style={styles.stack}>
      <Card>
        <Text style={styles.cardTitle}>{t('lab.topicsToInclude')}</Text>
        <View style={styles.row}>
          {allTopics.map((name) => {
            const on = chosenTopics.includes(name);
            return (
              <Pressable
                key={name}
                onPress={() => toggleTopic(name)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                style={({ pressed }) => [styles.chip, on && { backgroundColor: color, borderColor: color }, pressed && styles.pressed]}
              >
                <Text style={[styles.chipText, on && styles.chipTextOn]}>{name}</Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={styles.cardTitle}>{t('lab.withAnswers')}</Text>
        <View style={styles.row}>
          <Btn label={t('lab.yesAtEnd')} primary={withAnswers} color={color} onPress={() => setWithAnswers(true)} />
          <Btn label={t('lab.sheetNo')} primary={!withAnswers} color={color} onPress={() => setWithAnswers(false)} />
        </View>
        <Muted>{fill(t('lab.sheetInfo'), { n: count })}</Muted>
        <Btn
          label={busy ? t('lab.sheetBusy') : t('lab.sheetCreate')}
          primary
          color={color}
          onPress={() => {
            if (!busy && count > 0) create();
          }}
        />
        {count === 0 ? <ErrorText>{t('lab.pickTopicFirst')}</ErrorText> : null}
        {message ? <Text style={styles.ok}>{message}</Text> : null}
      </Card>
    </View>
  );
}

// ---------- Strumenti (solo matematica) ----------
const MATH_TOOLS: { key: string; titleKey: string; subtitleKey: string; href: string; icon: string }[] = [
  { key: 'calcolo', titleKey: 'math.calculus', subtitleKey: 'lab.toolCalculusSub', href: '/math/calcolo', icon: 'infinite-outline' },
  { key: 'geometria', titleKey: 'math.geometry', subtitleKey: 'lab.toolGeometrySub', href: '/math/geometria', icon: 'shapes-outline' },
  { key: 'algebra', titleKey: 'math.algebra', subtitleKey: 'lab.toolAlgebraSub', href: '/math/algebra', icon: 'calculator-outline' },
  { key: 'aritmetica', titleKey: 'math.arithmetic', subtitleKey: 'lab.toolArithmeticSub', href: '/math/aritmetica', icon: 'stats-chart-outline' },
  { key: 'grafici', titleKey: 'math.graphs', subtitleKey: 'lab.toolGraphsSub', href: '/math/grafici', icon: 'trending-up-outline' },
  { key: 'statistica', titleKey: 'math.stats', subtitleKey: 'lab.toolStatsSub', href: '/math/statistica', icon: 'pie-chart-outline' },
  { key: 'trigonometria', titleKey: 'math.trig', subtitleKey: 'lab.toolTrigSub', href: '/math/trigonometria', icon: 'git-network-outline' },
];

const MATH_COMING: { key: string; titleKey: string; subtitleKey: string; icon: string }[] = [
];

export function ToolsView({ color }: { color: string }) {
  const C = usePalette();
  const styles = useStyles();
  const t = useT();
  return (
    <View style={styles.stack}>
      <Muted>{t('lab.toolsIntro')}</Muted>
      {MATH_TOOLS.map((tool) => (
        <Pressable
          key={tool.key}
          onPress={() => router.push(tool.href as never)}
          accessibilityRole="button"
          accessibilityLabel={`${t('lab.openTool')} ${t(tool.titleKey)}`}
          style={({ pressed }) => [styles.toolCard, pressed && styles.pressed]}
        >
          <View style={[styles.toolIcon, { backgroundColor: color }]}>
            <Ionicons name={tool.icon as never} size={22} color="#FFFFFF" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>{t(tool.titleKey)}</Text>
            <Muted>{t(tool.subtitleKey)}</Muted>
          </View>
          <Ionicons name="chevron-forward" size={20} color={C.muted} />
        </Pressable>
      ))}
      {MATH_COMING.map((tool) => (
        <View key={tool.key} style={[styles.toolCard, styles.toolOff]}>
          <View style={[styles.toolIcon, { backgroundColor: C.track }]}>
            <Ionicons name={tool.icon as never} size={22} color="#FFFFFF" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.cardTitle, { color: C.faint }]}>{t(tool.titleKey)}</Text>
            <Muted>{t(tool.subtitleKey)}</Muted>
          </View>
          <Text style={styles.soon}>{t('lab.comingSoon')}</Text>
        </View>
      ))}
    </View>
  );
}

// Piccolo contenitore per un titolo di sezione dentro una scheda.
export function Section({ title, children }: { title: string; children: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.stack}>
      <Text style={styles.cardTitle}>{title}</Text>
      {children}
    </View>
  );
}

const useStyles = makeStyles((C) => ({
  stack: { gap: 12 },
  cardTitle: { fontSize: 16, fontWeight: '800', color: C.text },
  big: { fontSize: 20, fontWeight: '800', color: C.text },
  muted: { color: C.muted, fontSize: 13 },
  body: { fontSize: 15, lineHeight: 22, color: C.body },
  line: { fontSize: 15, color: C.body, lineHeight: 22 },
  listText: { fontSize: 15, color: C.text, lineHeight: 21 },
  listItem: { paddingVertical: 10, borderTopWidth: 1, borderTopColor: C.line, gap: 2 },
  lessonLabel: { fontSize: 12, fontWeight: '700', color: C.muted, textTransform: 'uppercase' },
  question: { fontSize: 16, fontWeight: '600', color: C.text, lineHeight: 22 },
  input: {
    backgroundColor: C.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: C.text,
  },
  inputLong: { minHeight: 110, textAlignVertical: 'top' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ok: { color: C.done, fontWeight: '700' },
  no: { color: C.error, fontWeight: '600' },
  hintText: { color: C.warn, fontSize: 14, lineHeight: 20 },
  solution: { color: C.done, fontWeight: '700', fontSize: 15 },
  option: { borderWidth: 1, borderColor: C.border, borderRadius: 12, padding: 12, backgroundColor: C.card },
  optionText: { fontSize: 15, color: C.text },
  optRight: { borderColor: C.done, backgroundColor: C.okSoft },
  optWrong: { borderColor: C.error, backgroundColor: C.errSoft },
  topicName: { fontSize: 14, fontWeight: '700', color: C.text },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: C.card, borderWidth: 1, borderColor: C.border },
  chipText: { color: C.text, fontWeight: '600', fontSize: 13 },
  chipTextOn: { color: C.onAccent },
  unitHeader: {
    backgroundColor: C.card,
    borderRadius: 14,
    padding: 14,
    borderLeftWidth: 6,
    borderWidth: 1,
    borderColor: C.border,
    gap: 10,
  },
  unitTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  unitBadge: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  unitBadgeText: { color: C.onAccent, fontSize: 13, fontWeight: '800' },
  unitTitle: { fontSize: 16, fontWeight: '800', color: C.text, flexShrink: 1, flexGrow: 1 },
  unitCount: { fontSize: 13, fontWeight: '800' },
  path: { gap: 10, paddingVertical: 2 },
  // Una scheda per lezione: stessa altezza minima, stesso bordo, stessa distanza.
  step: {
    backgroundColor: C.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: C.border,
    overflow: 'hidden',
  },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 14, paddingVertical: 12 },
  pebble: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: C.card,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pebbleText: { fontSize: 17, fontWeight: '800' },
  // Il titolo prende tutto lo spazio fra il numero e la freccia, e va a capo
  // senza mai tagliare: nessuna lezione resta con il nome a meta'.
  stepTitle: { flex: 1, fontSize: 16, lineHeight: 21, fontWeight: '700', color: C.text },
  // Il testo della lezione si apre dentro la stessa scheda, separato da una riga.
  detail: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 14,
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: C.line,
  },
  toolCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: C.card,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: C.border,
  },
  toolOff: { backgroundColor: C.surfaceOff },
  toolIcon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  soon: { fontSize: 12, fontWeight: '700', color: C.faint },
  pressed: { opacity: 0.8 },
  optionCard: {},
}));
