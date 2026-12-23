// Tema dell'app: chiaro, scuro oppure automatico (segue il dispositivo).
//
// Il punto delicato è questo: StyleSheet.create() legge i colori una volta sola,
// quando il file viene caricato. Scritto così, un foglio di stile resta per sempre
// con i colori che aveva all'avvio, e cambiare tema non cambierebbe nulla. Qui i
// fogli di stile si costruiscono quindi con makeStyles(), che li ricrea una volta
// per tema e poi li tiene da parte: il cambio è immediato e non costa nulla.
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { StyleSheet, useColorScheme, type ImageStyle, type TextStyle, type ViewStyle } from 'react-native';
import { supabase } from './supabase';

export type Mode = 'light' | 'dark' | 'auto';
// Il tema davvero in uso: 'auto' qui non esiste più, è già stato risolto.
export type Scheme = 'light' | 'dark';

// Tavolozza chiara: sono esattamente i colori che l'app ha sempre avuto.
const LIGHT = {
  // accent riempie (pulsanti, pillole scelte): sopra ci va scritto bianco.
  // accentText e' lo stesso colore quando invece fa da scritta o da icona sopra
  // lo sfondo della pagina. Nel tema scuro i due valori si separano: un indaco
  // acceso come scritta si legge bene, ma col bianco sopra no.
  accent: '#4F46E5',
  accentText: '#4F46E5',
  accentSoft: '#E0E7FF',
  text: '#17171C',
  muted: '#6B6B75',
  card: '#FFFFFF',
  border: '#E7E5DE',
  track: '#E5E7EB',
  bg: '#F6F5F1',
  done: '#0D9488',
  error: '#B91C1C',
  warn: '#B45309',
  // Colori che prima erano scritti a mano dentro i fogli di stile.
  body: '#2A2A33', // testo lungo delle lezioni
  line: '#EEECE6', // riga che separa gli elenchi
  surfaceOff: '#F3F4F6', // scheda di uno strumento non ancora pronto
  okSoft: '#CCFBF1', // sfondo della risposta giusta
  errSoft: '#FEE2E2', // sfondo della risposta sbagliata
  strong: '#312E81', // risultato in evidenza nei laboratori
  faint: '#6B6B75', // etichetta « presto »
  onAccent: '#FFFFFF', // testo sopra il colore della materia
};

export type Palette = typeof LIGHT;

// Tavolozza scura. Non è la chiara « al contrario »: i colori accesi su fondo nero
// stancano, quindi il fondo è grigio molto scuro e i colori sono un po' smorzati.
const DARK: Palette = {
  accent: '#4F46E5',
  accentText: '#A5B4FC',
  accentSoft: '#2A2A55',
  text: '#F2F2F7',
  muted: '#A1A1AA',
  card: '#1C1C21',
  border: '#34343D',
  track: '#3A3A44',
  bg: '#111115',
  done: '#2DD4BF',
  error: '#FCA5A5',
  warn: '#FBBF24',
  body: '#DCDCE4',
  line: '#2B2B33',
  surfaceOff: '#26262D',
  okSoft: '#113D37',
  errSoft: '#45201F',
  strong: '#C7D2FE',
  faint: '#9898A2',
  onAccent: '#FFFFFF',
};

const PALETTES: Record<Scheme, Palette> = { light: LIGHT, dark: DARK };

// ---------------------------------------------------------------------------
// Colore della materia
// ---------------------------------------------------------------------------

// Ogni materia ha il suo colore (matematica blu, storia marrone, tedesco grigio...).
// Alcuni sono scuri e su fondo nero quasi spariscono: nel tema scuro li schiarisco,
// mescolandoli con il bianco. Resta lo stesso colore, solo più leggibile.
export function adaptAccent(hex: string, scheme: Scheme): string {
  if (scheme === 'light') return hex;
  const m = /^#([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const parts = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  const schiarito = parts.map((c) => Math.round(c + (255 - c) * 0.42));
  return '#' + schiarito.map((c) => c.toString(16).padStart(2, '0')).join('');
}

// ---------------------------------------------------------------------------
// Memoria della scelta
// ---------------------------------------------------------------------------

const STORAGE_KEY = 'studynova.theme';

// Come per la lingua: sul web usa localStorage, sul telefono localStorage non
// esiste e la scelta si ritrova dal profilo sul server. In memoria resta comunque,
// così dentro la stessa sessione non si perde mai.
const memory: { value: Mode | null } = { value: null };

function isMode(value: unknown): value is Mode {
  return value === 'light' || value === 'dark' || value === 'auto';
}

function readStored(): Mode | null {
  if (memory.value) return memory.value;
  try {
    const raw = (globalThis as { localStorage?: Storage }).localStorage?.getItem(STORAGE_KEY);
    return isMode(raw) ? raw : null;
  } catch {
    return null;
  }
}

function writeStored(mode: Mode): void {
  memory.value = mode;
  try {
    (globalThis as { localStorage?: Storage }).localStorage?.setItem(STORAGE_KEY, mode);
  } catch {
    // Niente da fare: la scelta vale comunque per questa sessione e sul profilo.
  }
}

// ---------------------------------------------------------------------------
// Il contesto
// ---------------------------------------------------------------------------

// L'app parte in chiaro, come è sempre stata: il tema scuro e l'automatico si
// attivano solo con una scelta esplicita nelle impostazioni. Così chi apre
// l'aggiornamento non si ritrova l'app cambiata senza averlo chiesto.
export const DEFAULT_MODE: Mode = 'light';

type ThemeState = {
  mode: Mode; // quello scelto: può essere 'auto'
  scheme: Scheme; // quello davvero in uso adesso
  palette: Palette;
  setMode: (m: Mode) => void;
};

const ThemeContext = createContext<ThemeState>({
  mode: DEFAULT_MODE,
  scheme: 'light',
  palette: LIGHT,
  setMode: () => undefined,
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<Mode>(() => readStored() ?? DEFAULT_MODE);
  const device = useColorScheme();

  // Se lo studente è connesso e ha un tema salvato sul profilo, quello vince:
  // è l'unico modo perché la scelta sopravviva alla chiusura dell'app sul telefono.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data: auth } = await supabase.auth.getUser();
        const id = auth.user?.id;
        if (!id) return;
        const { data } = await supabase.from('profiles').select('theme').eq('id', id).maybeSingle();
        const saved = (data as { theme?: string } | null)?.theme;
        if (!cancelled && isMode(saved) && !readStored()) {
          writeStored(saved);
          setModeState(saved);
        }
      } catch {
        // Profilo non raggiungibile: si resta sul tema locale.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const setMode = useCallback((next: Mode) => {
    writeStored(next);
    setModeState(next);
    (async () => {
      try {
        const { data: auth } = await supabase.auth.getUser();
        const id = auth.user?.id;
        if (id) await supabase.from('profiles').update({ theme: next }).eq('id', id);
      } catch {
        // Il tema è già cambiato in locale: il salvataggio sul profilo è un extra.
      }
    })();
  }, []);

  const scheme: Scheme = mode === 'auto' ? (device === 'dark' ? 'dark' : 'light') : mode;

  const value = useMemo<ThemeState>(
    () => ({ mode, scheme, palette: PALETTES[scheme], setMode }),
    [mode, scheme, setMode],
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeState {
  return useContext(ThemeContext);
}

// Il colore di una materia quando fa da scritta, da bordo o da icona SOPRA lo
// sfondo della pagina. Nel tema scuro va schiarito, altrimenti un colore scuro
// come il grigio del tedesco (#475569) sparisce sul fondo nero. Dove invece il
// colore riempie una superficie (una fascia, un pulsante, un pallino pieno) si
// usa il colore originale, perche' il bianco sopra deve restare leggibile.
export function useAccent(hex: string): string {
  const { scheme } = useContext(ThemeContext);
  return adaptAccent(hex, scheme);
}

// Scorciatoia per i componenti che vogliono solo i colori.
export function usePalette(): Palette {
  return useContext(ThemeContext).palette;
}

// ---------------------------------------------------------------------------
// Fogli di stile che seguono il tema
// ---------------------------------------------------------------------------

type NamedStyles<T> = { [P in keyof T]: ViewStyle | TextStyle | ImageStyle };

// Si usa così, al posto di StyleSheet.create:
//
//   const useStyles = makeStyles((C) => ({ box: { backgroundColor: C.card } }));
//   function Schermata() {
//     const styles = useStyles();
//     ...
//   }
//
// Il foglio si costruisce una volta per tema e poi resta pronto: cambiare tema
// non ricalcola nulla, e tutte le schermate cambiano insieme.
export function makeStyles<T extends NamedStyles<T>>(build: (c: Palette) => T): () => T {
  const cache = new Map<Scheme, T>();
  return function useStyles(): T {
    const { scheme, palette } = useTheme();
    const pronto = cache.get(scheme);
    if (pronto) return pronto;
    const creato = StyleSheet.create(build(palette));
    cache.set(scheme, creato);
    return creato;
  };
}
