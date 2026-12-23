import { createClient, type SupportedStorage } from '@supabase/supabase-js';
import { Platform } from 'react-native';

// Chiave PUBBLICA (publishable): è pensata per stare nell'app. La sicurezza
// dipende dalle regole Row Level Security nel database, non dal nascondere la chiave.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_KEY;

if (!url || !key) {
  throw new Error('Mancano EXPO_PUBLIC_SUPABASE_URL o EXPO_PUBLIC_SUPABASE_KEY: copia .env.example in .env');
}

// Sul telefono (Expo Go) non c'è un archivio persistente incluso: la sessione resta in memoria
// finché l'app è aperta. Sul web Supabase usa il localStorage del browser.
// Una build di sviluppo (EAS) permetterà di salvare la sessione in modo permanente.
const memory = new Map<string, string>();
const memoryStorage: SupportedStorage = {
  getItem: async (k) => memory.get(k) ?? null,
  setItem: async (k, v) => {
    memory.set(k, v);
  },
  removeItem: async (k) => {
    memory.delete(k);
  },
};

export const supabase = createClient(url, key, {
  auth: {
    storage: Platform.OS === 'web' ? undefined : memoryStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
