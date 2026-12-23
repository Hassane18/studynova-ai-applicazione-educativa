import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { setDecimalSeparator } from '../math/numbers';
import { supabase } from '../supabase';
import { DEFAULT_LANG, DICT, LANGUAGES, type Lang } from './dict';

export { LANGUAGES, DEFAULT_LANG };
export type { Lang };

const STORAGE_KEY = 'studynova.lang';

// Come si scrivono i decimali in Svizzera: con la virgola in italiano e in francese,
// con il punto nello svizzero tedesco (1.5, non 1,5) e in inglese.
const DECIMALE: Record<Lang, string> = { it: ',', fr: ',', de: '.', en: '.' };

function isLang(value: unknown): value is Lang {
  return typeof value === 'string' && LANGUAGES.some((l) => l.code === value);
}

// Memoria locale: sul web usa localStorage, altrove resta in memoria per la sessione.
// Non aggiunge dipendenze al progetto e non fallisce mai: se la memoria non è
// disponibile (finestra privata, dati bloccati) la lingua vale solo per questa sessione.
const memory: { value: Lang | null } = { value: null };

function readStored(): Lang | null {
  if (memory.value) return memory.value;
  try {
    const raw = (globalThis as { localStorage?: Storage }).localStorage?.getItem(STORAGE_KEY);
    return isLang(raw) ? raw : null;
  } catch {
    return null;
  }
}

function writeStored(lang: Lang): void {
  memory.value = lang;
  try {
    (globalThis as { localStorage?: Storage }).localStorage?.setItem(STORAGE_KEY, lang);
  } catch {
    // Niente da fare: la scelta resta valida per questa sessione.
  }
}

// Nota: l'app parte sempre in italiano, anche se il dispositivo è in un'altra lingua.
// L'italiano è la versione di riferimento e deve restare il comportamento predefinito:
// le altre lingue si attivano solo con una scelta esplicita nelle impostazioni.

export type Translate = (key: string) => string;

type LangState = { lang: Lang; setLang: (l: Lang) => void; t: Translate };

const LangContext = createContext<LangState>({
  lang: DEFAULT_LANG,
  setLang: () => undefined,
  t: (key) => DICT[DEFAULT_LANG][key] ?? key,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => readStored() ?? DEFAULT_LANG);

  // Se l'utente è connesso e ha una lingua salvata sul profilo, quella vince:
  // così la scelta lo segue anche su un altro dispositivo.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data: auth } = await supabase.auth.getUser();
        const id = auth.user?.id;
        if (!id) return;
        const { data } = await supabase.from('profiles').select('language').eq('id', id).maybeSingle();
        const saved = (data as { language?: string } | null)?.language;
        if (!cancelled && isLang(saved) && !readStored()) {
          writeStored(saved);
          setLangState(saved);
        }
      } catch {
        // Profilo non raggiungibile: si resta sulla lingua locale.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const setLang = useCallback((next: Lang) => {
    writeStored(next);
    setLangState(next);
    (async () => {
      try {
        const { data: auth } = await supabase.auth.getUser();
        const id = auth.user?.id;
        if (id) await supabase.from('profiles').update({ language: next }).eq('id', id);
      } catch {
        // La lingua è già cambiata in locale: il salvataggio sul profilo è un extra.
      }
    })();
  }, []);

  // Se una chiave non è ancora tradotta si mostra l'italiano, mai la chiave grezza.
  const t = useCallback<Translate>(
    (key) => DICT[lang][key] ?? DICT[DEFAULT_LANG][key] ?? key,
    [lang],
  );

  // Il separatore si imposta qui e non in un useEffect: un effetto parte dopo il
  // primo disegno, e i primi numeri si vedrebbero per un attimo con il punto.
  useMemo(() => setDecimalSeparator(DECIMALE[lang]), [lang]);

  const value = useMemo<LangState>(() => ({ lang, setLang, t }), [lang, setLang, t]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang(): LangState {
  return useContext(LangContext);
}

// Scorciatoia per i componenti che usano solo le traduzioni.
export function useT(): Translate {
  return useContext(LangContext).t;
}

// Inserisce i valori dentro una frase tradotta, al posto dei segnaposto {nome}.
// Serve perché l'ordine delle parole cambia da lingua a lingua: in italiano si dice
// "Hai risolto 3 esercizi su 10", in tedesco "Du hast 3 von 10 Übungen gelöst".
// Tenendo la frase intera nel dizionario, ogni lingua mette i numeri dove vuole.
// Singolare o plurale? In italiano, tedesco e inglese il singolare vale solo per 1.
// In francese vale anche per 0: si scrive «0 exercice», non «0 exercices».
export function isSingular(lang: Lang, n: number): boolean {
  return lang === 'fr' ? Math.abs(n) < 2 : n === 1;
}

export function fill(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (whole, name: string) =>
    name in values ? String(values[name]) : whole,
  );
}

// Nome e descrizione di una materia nella lingua scelta.
// Se la materia non fosse nel dizionario si usa il testo italiano di src/data/subjects.ts,
// così aggiungere una materia nuova non fa comparire una chiave grezza sullo schermo.
export function subjectName(t: Translate, id: string, fallback: string): string {
  const key = `subj.${id}`;
  const value = t(key);
  return value === key ? fallback : value;
}

export function subjectDesc(t: Translate, id: string, fallback: string): string {
  const key = `subj.${id}.desc`;
  const value = t(key);
  return value === key ? fallback : value;
}
