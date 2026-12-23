import { DarkTheme, DefaultTheme, Stack, ThemeProvider as NavThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { LanguageProvider } from '../lib/i18n';
import { SessionProvider } from '../lib/session';
import { ThemeProvider, useTheme } from '../lib/theme';

// Il tema sta fuori da tutto: così ogni schermata, dalla prima all'ultima,
// prende i colori dallo stesso posto e cambia nello stesso momento.
export default function RootLayout() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <SessionProvider>
          <BarraDiStato />
          <Navigazione />
        </SessionProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

// L'ora e la batteria in cima allo schermo: scure sul chiaro, chiare sullo scuro.
// Se restassero fisse, con il tema scuro sparirebbero dentro la barra nera.
function BarraDiStato() {
  const { scheme } = useTheme();
  return <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />;
}

// La barra con il titolo e la freccia « indietro » non la disegnano i nostri fogli
// di stile: la disegna la navigazione, che ha una sua tavolozza. Gliela passiamo
// qui, costruita dai nostri colori, altrimenti nel tema scuro resterebbe chiara
// con il titolo bianco sopra, cioè illeggibile.
function Navigazione() {
  const { palette, scheme } = useTheme();
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const temaNavigazione = {
    ...base,
    dark: scheme === 'dark',
    colors: {
      ...base.colors,
      primary: palette.accentText,
      background: palette.bg,
      card: palette.card,
      text: palette.text,
      border: palette.border,
      notification: palette.error,
    },
  };
  return (
    <NavThemeProvider value={temaNavigazione}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: palette.bg },
        }}
      />
    </NavThemeProvider>
  );
}
