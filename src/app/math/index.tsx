import { Ionicons } from '@expo/vector-icons';
import { Stack, router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Muted, Title, usePalette } from '../../components/math/ui';
import { useT } from '../../lib/i18n';
import { makeStyles } from '../../lib/theme';

type Lab = { key: string; titleKey: string; subtitleKey: string; icon: string; href?: string };

// I laboratori già funzionanti hanno un link. Gli altri sono dichiarati "in arrivo", senza finti pulsanti.
const READY: Lab[] = [
  { key: 'calcolo', titleKey: 'math.calculus', subtitleKey: 'math.calculusSub', icon: 'infinite-outline', href: '/math/calcolo' },
  { key: 'geometria', titleKey: 'math.geometry', subtitleKey: 'math.geometrySub', icon: 'shapes-outline', href: '/math/geometria' },
  { key: 'algebra', titleKey: 'math.algebra', subtitleKey: 'math.algebraSub', icon: 'calculator-outline', href: '/math/algebra' },
  { key: 'aritmetica', titleKey: 'math.arithmetic', subtitleKey: 'math.arithmeticSub', icon: 'stats-chart-outline', href: '/math/aritmetica' },
  { key: 'grafici', titleKey: 'math.graphs', subtitleKey: 'math.graphsSub', icon: 'trending-up-outline', href: '/math/grafici' },
  { key: 'statistica', titleKey: 'math.stats', subtitleKey: 'math.statsSub', icon: 'pie-chart-outline', href: '/math/statistica' },
  { key: 'trigonometria', titleKey: 'math.trig', subtitleKey: 'math.trigSub', icon: 'git-network-outline', href: '/math/trigonometria' },
];

const COMING: Lab[] = [
  { key: 'tutor', titleKey: 'home.tutorTitle', subtitleKey: 'math.tutorSub', icon: 'sparkles-outline' },
];

export default function MathHub() {
  const C = usePalette();
  const styles = useStyles();
  const t = useT();
  return (
    <ScrollView contentContainerStyle={styles.container} contentInsetAdjustmentBehavior="automatic">
      <Stack.Screen options={{ headerShown: true, title: t('math.title') }} />
      <Title>{t('math.hub')}</Title>
      <Muted>{t('math.hubIntro')}</Muted>

      <View style={styles.grid}>
        {READY.map((lab) => (
          <Pressable
            key={lab.key}
            onPress={() => router.push(lab.href as never)}
            accessibilityRole="button"
            accessibilityLabel={`${t('math.openLab')} ${t(lab.titleKey)}`}
            style={({ pressed }) => [styles.card, pressed && styles.pressed]}
          >
            <Ionicons name={lab.icon as never} size={28} color={C.accentText} />
            <Text style={styles.cardTitle}>{t(lab.titleKey)}</Text>
            <Text style={styles.cardSub}>{t(lab.subtitleKey)}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.section}>{t('home.comingSoon')}</Text>
      <View style={styles.grid}>
        {COMING.map((lab) => (
          <View key={lab.key} style={[styles.card, styles.cardOff]} accessibilityLabel={`${t(lab.titleKey)}, ${t('home.comingSoon')}`}>
            <Ionicons name={lab.icon as never} size={28} color={C.faint} />
            <Text style={[styles.cardTitle, styles.offText]}>{t(lab.titleKey)}</Text>
            <Text style={styles.cardSub}>{t(lab.subtitleKey)}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const useStyles = makeStyles((C) => ({
  container: { padding: 20, gap: 14, backgroundColor: C.bg, minHeight: '100%' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  card: {
    width: '47%',
    minHeight: 140,
    borderRadius: 20,
    padding: 16,
    gap: 8,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
  },
  cardOff: { backgroundColor: C.surfaceOff },
  cardTitle: { fontSize: 16, fontWeight: '800', color: C.text },
  cardSub: { fontSize: 13, color: C.muted, lineHeight: 18 },
  offText: { color: C.faint },
  section: { fontSize: 18, fontWeight: '700', color: C.text, marginTop: 8 },
  pressed: { opacity: 0.8 },
}));
