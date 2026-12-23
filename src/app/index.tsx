import { Ionicons } from '@expo/vector-icons';
import { Redirect, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Btn, Card, ErrorText, ProgressBar, ProgressRing, SectionTitle, usePalette } from '../components/ui';
import { SUBJECTS } from '../data/subjects';
import { subjectAccent } from '../data/subjectStyle';
import { loadDashboardSummary } from '../lib/labData';
import { subjectDesc, subjectName, useLang } from '../lib/i18n';
import { loadChapters, loadCompletedLessons } from '../lib/lessons';
import { loadProgress, type Progress } from '../lib/progress';
import { useSession } from '../lib/session';
import { supabase } from '../lib/supabase';
import type { ProgressSummary } from '../lib/study/progress';
import { makeStyles } from '../lib/theme';

// La prossima lezione da fare: materia e lezione (lezione null se la materia è tutta completata).
type NextLesson = { subjectId: string; subjectName: string; lessonId: string | null; lessonTitle: string | null };

const UPCOMING = [
  { key: 'tutor', titleKey: 'home.tutorTitle', subtitleKey: 'home.tutorSubtitle', icon: 'sparkles-outline' },
];

export default function Home() {
  const C = usePalette();
  const styles = useStyles();
  const { session, loading } = useSession();
  const { lang, t } = useLang();
  const { width } = useWindowDimensions();
  const [progress, setProgress] = useState<Progress | null>(null);
  const [summary, setSummary] = useState<ProgressSummary | null>(null);
  const [next, setNext] = useState<NextLesson | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!session) return;
    const userId = session.user.id;
    let cancelled = false;

    loadProgress(userId)
      .then((p) => {
        if (!cancelled) setProgress(p);
      })
      .catch(() => {
        if (!cancelled) setError(t('home.errorProgress'));
      });

    loadDashboardSummary(userId)
      .then((s) => {
        if (!cancelled) setSummary(s);
      })
      .catch(() => {
        if (!cancelled) setError(t('home.errorSubjects'));
      });

    // Cerca l'ultima lezione completata e calcola quella successiva; se non c'è nulla, parte da Tedesco.
    (async () => {
      try {
        const { data: last } = await supabase
          .from('lesson_progress')
          .select('lesson_id')
          .eq('user_id', userId)
          .order('completed_at', { ascending: false })
          .limit(1)
          .maybeSingle();
        let subjectId = 'tedesco';
        if (last?.lesson_id) {
          const { data: lesson } = await supabase
            .from('lessons')
            .select('subject_id')
            .eq('id', last.lesson_id)
            .maybeSingle();
          if (lesson?.subject_id) subjectId = lesson.subject_id;
        }
        const [chapters, completed] = await Promise.all([loadChapters(subjectId, lang), loadCompletedLessons(userId)]);
        const todo = chapters.flatMap((c) => c.lessons).find((l) => !completed.has(l.id)) ?? null;
        const found = SUBJECTS.find((s) => s.id === subjectId);
        if (!cancelled && found) {
          setNext({ subjectId, subjectName: found.name, lessonId: todo?.id ?? null, lessonTitle: todo?.title ?? null });
        }
      } catch {
        // Se non riesco a calcolare la prossima lezione, la scheda resta sulla scelta predefinita.
        if (!cancelled) setNext(null);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [session, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) return <ActivityIndicator style={styles.center} />;
  if (!session) return <Redirect href="/login" />;

  const columns = width >= 900 ? 4 : width >= 560 ? 3 : 2;
  const gap = 12;
  const cardWidth = (width - 40 - gap * (columns - 1)) / columns;
  const overall = summary?.overall ?? { done: 0, total: 0 };
  const overallPercent = overall.total > 0 ? (overall.done / overall.total) * 100 : 0;

  const continueSubjectId = next?.subjectId ?? 'tedesco';
  const continueSubjectName = next?.subjectName ?? 'Tedesco';
  const continueSub = next
    ? next.lessonTitle
      ? `${t('home.nextLesson')} ${next.lessonTitle}`
      : t('home.allDone')
    : t('home.continueFrom');

  return (
    <ScrollView contentContainerStyle={styles.container} contentInsetAdjustmentBehavior="automatic">
      <View style={styles.header}>
        <Text style={styles.brand}>Centro Studi AI</Text>
        <Text style={styles.title}>{t('home.todayQuestion')}</Text>
      </View>

      <Card style={styles.overview}>
        <ProgressRing percent={overallPercent} size={84} stroke={9} color={C.accentText} />
        <View style={styles.overviewText}>
          <Text style={styles.overviewTitle}>{t('home.yourProgress')}</Text>
          <Text style={styles.muted}>
            {overall.done} {overall.done === 1 ? t('home.lessonDone') : t('home.lessonsDone')} {t('home.outOf')} {overall.total}
          </Text>
          <Text style={styles.muted}>
            {t('home.streak')} {progress ? `${progress.streak} ${t('home.daysShort')}` : '–'} · XP {progress ? progress.xp : '–'} · {t('home.level')}{' '}
            {progress ? progress.level : '–'}
          </Text>
        </View>
      </Card>

      {error ? <ErrorText>{error}</ErrorText> : null}

      <Pressable
        style={({ pressed }) => [styles.continueCard, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel={`${t('home.keepStudying')} ${continueSubjectName}`}
        onPress={() =>
          router.push({
            pathname: '/lab/[id]',
            params: { id: continueSubjectId, lesson: next?.lessonId ?? '' },
          })
        }
      >
        <Text style={styles.continueLabel}>{t('home.continue')}</Text>
        <Text style={styles.continueTitle}>{continueSubjectName}</Text>
        <Text style={styles.continueSub}>{continueSub}</Text>
      </Pressable>

      <SectionTitle icon="library-outline">{t('home.subjects')}</SectionTitle>
      <View style={styles.grid}>
        {SUBJECTS.map((s) => {
          const p = summary?.bySubject[s.id];
          const done = p?.done ?? 0;
          const total = p?.total ?? 0;
          const percent = total > 0 ? (done / total) * 100 : 0;
          const color = subjectAccent(s.id);
          return (
            <Pressable
              key={s.id}
              onPress={() => router.push({ pathname: '/lab/[id]', params: { id: s.id } })}
              accessibilityRole="button"
              accessibilityLabel={`${t('home.openLab')} ${subjectName(t, s.id, s.name)}`}
              style={({ pressed }) => [styles.subject, { width: cardWidth, borderTopColor: color }, pressed && styles.pressed]}
            >
              <View style={[styles.subjectIcon, { backgroundColor: color }]}>
                <Ionicons name={s.icon as never} size={20} color="#FFFFFF" />
              </View>
              <Text style={styles.subjectName}>{subjectName(t, s.id, s.name)}</Text>
              <Text style={styles.subjectSub} numberOfLines={2}>
                {subjectDesc(t, s.id, s.description)}
              </Text>
              {total > 0 ? (
                <View style={styles.subjectProgress}>
                  <ProgressBar percent={percent} color={color} />
                  <Text style={styles.subjectCount}>
                    {done}/{total} {t('home.lessonsWord')}
                  </Text>
                </View>
              ) : (
                <Text style={styles.subjectCount}>{t('home.contentSoon')}</Text>
              )}
            </Pressable>
          );
        })}
      </View>

      <SectionTitle icon="flask-outline">{t('home.upcomingLabs')}</SectionTitle>
      <View style={styles.grid}>
        {UPCOMING.map((u) => (
          <View key={u.key} style={[styles.upcoming, { width: cardWidth }]} accessibilityLabel={`${t(u.titleKey)}, ${t('home.comingSoon')}`}>
            <Ionicons name={u.icon as never} size={24} color={C.faint} />
            <Text style={styles.upcomingTitle}>{t(u.titleKey)}</Text>
            <Text style={styles.subjectSub}>{t(u.subtitleKey)}</Text>
            <Text style={styles.soon}>{t('home.comingSoon')}</Text>
          </View>
        ))}
      </View>

      <Btn label={t('home.settings')} onPress={() => router.push('/impostazioni')} />
      <Btn label={t('home.logout')} onPress={() => supabase.auth.signOut()} />
    </ScrollView>
  );
}

const useStyles = makeStyles((C) => ({
  container: { padding: 20, paddingTop: 56, gap: 14, backgroundColor: C.bg, minHeight: '100%' },
  center: { flex: 1, marginTop: 120 },
  header: { gap: 2 },
  brand: { color: C.accentText, fontWeight: '800', fontSize: 14 },
  title: { fontSize: 28, fontWeight: '800', color: C.text },
  overview: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  overviewText: { flex: 1, gap: 4 },
  overviewTitle: { fontSize: 17, fontWeight: '800', color: C.text },
  muted: { color: C.muted, fontSize: 13 },
  continueCard: { backgroundColor: C.accent, borderRadius: 20, padding: 18, gap: 4 },
  continueLabel: { color: '#EEF2FF', fontSize: 13, fontWeight: '700' },
  continueTitle: { color: C.onAccent, fontSize: 22, fontWeight: '800' },
  continueSub: { color: '#E0E7FF', fontSize: 14 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  subject: {
    backgroundColor: C.card,
    borderRadius: 18,
    padding: 14,
    gap: 6,
    borderWidth: 1,
    borderColor: C.border,
    borderTopWidth: 4,
  },
  subjectIcon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  subjectName: { fontSize: 15, fontWeight: '800', color: C.text },
  subjectSub: { fontSize: 12, color: C.muted, lineHeight: 17 },
  subjectProgress: { gap: 4, marginTop: 4 },
  subjectCount: { fontSize: 12, fontWeight: '700', color: C.muted, marginTop: 4 },
  upcoming: { backgroundColor: C.surfaceOff, borderRadius: 18, padding: 14, gap: 6, borderWidth: 1, borderColor: C.border },
  upcomingTitle: { fontSize: 15, fontWeight: '800', color: C.faint },
  soon: { fontSize: 12, fontWeight: '700', color: C.faint },
  error: { color: C.error },
  pressed: { opacity: 0.8 },
}));
