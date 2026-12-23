import { Stack, router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Btn, Card, Muted, SectionTitle, usePalette } from '../components/ui';
import { LANGUAGES, useLang } from '../lib/i18n';
import { supabase } from '../lib/supabase';
import { makeStyles, useTheme, type Mode } from '../lib/theme';

// I tre modi di vedere l'app. L'etichetta si traduce, il valore no: resta
// 'light', 'dark' o 'auto' anche nel profilo sul server.
const TEMI: { mode: Mode; icon: string; label: string }[] = [
  { mode: 'light', icon: 'sunny-outline', label: 'settings.themeLight' },
  { mode: 'dark', icon: 'moon-outline', label: 'settings.themeDark' },
  { mode: 'auto', icon: 'phone-portrait-outline', label: 'settings.themeAuto' },
];

// Impostazioni dell'app: la lingua e l'aspetto.
export default function Settings() {
  const C = usePalette();
  const styles = useStyles();
  const { lang, setLang, t } = useLang();
  const { mode, setMode } = useTheme();

  return (
    <ScrollView contentContainerStyle={styles.container} contentInsetAdjustmentBehavior="automatic">
      <Stack.Screen options={{ headerShown: true, title: t('settings.title') }} />

      <SectionTitle icon="language-outline">{t('settings.language')}</SectionTitle>
      <Card>
        <View style={styles.list}>
          {LANGUAGES.map((l) => {
            const selected = l.code === lang;
            return (
              <Pressable
                key={l.code}
                onPress={() => setLang(l.code)}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={l.label}
                style={({ pressed }) => [styles.row, selected && styles.rowOn, pressed && styles.pressed]}
              >
                <Text style={styles.flag}>{l.flag}</Text>
                <Text style={[styles.label, selected && styles.labelOn]}>{l.label}</Text>
                {selected ? <Ionicons name="checkmark-circle" size={22} color={C.accentText} /> : null}
              </Pressable>
            );
          })}
        </View>
        <Muted>{t('settings.languageHelp')}</Muted>
      </Card>

      <SectionTitle icon="color-palette-outline">{t('settings.theme')}</SectionTitle>
      <Card>
        <View style={styles.list}>
          {TEMI.map((x) => {
            const selected = x.mode === mode;
            return (
              <Pressable
                key={x.mode}
                onPress={() => setMode(x.mode)}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={t(x.label)}
                style={({ pressed }) => [styles.row, selected && styles.rowOn, pressed && styles.pressed]}
              >
                <Ionicons name={x.icon as never} size={22} color={selected ? C.accentText : C.muted} />
                <Text style={[styles.label, selected && styles.labelOn]}>{t(x.label)}</Text>
                {selected ? <Ionicons name="checkmark-circle" size={22} color={C.accentText} /> : null}
              </Pressable>
            );
          })}
        </View>
        <Muted>{t('settings.themeHelp')}</Muted>
      </Card>

      <SectionTitle icon="person-outline">{t('settings.account')}</SectionTitle>
      <Card>
        <Btn label={t('home.logout')} onPress={() => supabase.auth.signOut()} />
      </Card>

      <SectionTitle icon="information-circle-outline">{t('settings.about')}</SectionTitle>
      <Card>
        <Muted>{t('settings.aboutText')}</Muted>
      </Card>

      <Btn label={t('common.back')} onPress={() => router.back()} />
    </ScrollView>
  );
}

const useStyles = makeStyles((C) => ({
  container: { padding: 20, gap: 14, backgroundColor: C.bg, minHeight: '100%' },
  list: { gap: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.card,
  },
  rowOn: { borderColor: C.accentText, backgroundColor: C.accentSoft },
  pressed: { opacity: 0.75 },
  flag: { fontSize: 22 },
  label: { flex: 1, color: C.text, fontSize: 16, fontWeight: '600' },
  labelOn: { color: C.accentText },
}));
