import { Redirect } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSession } from '../lib/session';
import { useT } from '../lib/i18n';
import { supabase } from '../lib/supabase';
import { makeStyles } from '../lib/theme';

export default function Login() {
  const styles = useStyles();
  const { session, loading } = useSession();
  const t = useT();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  if (loading) return <ActivityIndicator style={styles.center} />;
  if (session) return <Redirect href="/" />;

  async function submit() {
    setMessage(null);
    // Alla registrazione la password deve avere almeno 8 caratteri; per entrare basta che sia scritta.
    const passwordOk = mode === 'register' ? password.length >= 8 : password.length > 0;
    if (!email.includes('@') || !passwordOk) {
      setMessage(
        mode === 'register'
          ? t('login.badSignup')
          : t('login.badSignin'),
      );
      return;
    }
    setBusy(true);
    try {
      if (mode === 'register') {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
          options: { data: { displayName: displayName.trim().slice(0, 40) } },
        });
        if (error) throw error;
        if (!data.session) setMessage(t('login.checkMail'));
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
        if (error) throw error;
      }
    } catch {
      // Messaggio generico: non riveliamo se un'email è registrata.
      setMessage(t('login.failed'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{mode === 'register' ? t('login.signUp') : t('login.signIn')}</Text>
      <Text style={styles.muted}>Ti servono solo email e password. Niente data di nascita.</Text>

      {mode === 'register' ? (
        <TextInput
          style={styles.input}
          placeholder={t('login.name')}
          value={displayName}
          onChangeText={setDisplayName}
          maxLength={40}
          autoComplete="nickname"
        />
      ) : null}
      <TextInput
        style={styles.input}
        placeholder={t('login.email')}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
      />
      <TextInput
        style={styles.input}
        placeholder={mode === 'register' ? t('login.password') : 'Password'}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
      />

      {message ? <Text style={styles.message}>{message}</Text> : null}

      <Pressable style={[styles.primary, busy && styles.disabled]} onPress={submit} disabled={busy} accessibilityRole="button">
        <Text style={styles.primaryText}>{mode === 'register' ? t('login.register') : t('login.signIn')}</Text>
      </Pressable>
      <Pressable onPress={() => setMode(mode === 'register' ? 'login' : 'register')} accessibilityRole="button">
        <Text style={styles.link}>{mode === 'register' ? t('login.hasAccount') : t('login.noAccount')}</Text>
      </Pressable>
    </View>
  );
}

const useStyles = makeStyles((C) => ({
  container: { flex: 1, padding: 24, paddingTop: 80, gap: 12, backgroundColor: C.bg },
  center: { flex: 1, marginTop: 120 },
  title: { fontSize: 28, fontWeight: '800', color: C.text },
  muted: { color: C.muted, marginBottom: 8 },
  input: { backgroundColor: C.card, borderRadius: 12, borderWidth: 1, borderColor: C.border, padding: 14, fontSize: 16 },
  message: { color: C.error },
  primary: { backgroundColor: C.accent, borderRadius: 14, padding: 16, alignItems: 'center', marginTop: 8 },
  primaryText: { color: C.onAccent, fontWeight: '700', fontSize: 16 },
  disabled: { opacity: 0.6 },
  link: { color: C.accentText, fontWeight: '600', textAlign: 'center', marginTop: 8 },
}));
