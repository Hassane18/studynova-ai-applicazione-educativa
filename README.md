# StudyNova AI — app mobile e web (Expo)

Un solo codice per iOS, Android e web, con Expo Router e Supabase.

## Avvio

```bash
cp .env.example .env     # poi inserisci la chiave pubblicabile del progetto
npm install
npx expo start           # poi premi w (web), a (Android) o i (iOS)
```

Per iOS serve un Mac, oppure una build EAS (`npx eas-cli@latest build`).

## Struttura

| Percorso | Contenuto |
|---|---|
| `src/app/` | schermate (Expo Router). `_layout.tsx` definisce la navigazione |
| `src/app/index.tsx` | dashboard: progressi, materie, uscita |
| `src/app/login.tsx` | registrazione e accesso |
| `src/app/subject/[id].tsx` | pagina di una materia |
| `src/lib/supabase.ts` | client Supabase con sessione salvata sul dispositivo |
| `src/lib/session.tsx` | stato di accesso condiviso |
| `src/lib/progress.ts` | lettura di XP, livello e streak dal database |
| `src/data/subjects.ts` | le 17 materie (per ora solo descrizioni) |

## Sicurezza

- La chiave in `.env` è la **chiave pubblicabile**: è pensata per l'app. Non inserire mai la chiave segreta o la service role nel client.
- Ogni dato è protetto dalle regole Row Level Security del database: un utente legge solo i propri progressi.
- Non esiste una scrittura diretta dell'XP dal client: lo assegnerà il server.

## Stato

Verificato:
- controllo dei tipi (`npx tsc --noEmit`) senza errori;
- build web completa (`expo export --platform web`);
- apertura nel browser: la schermata di accesso appare e non ci sono errori.

Non ancora verificato:
- registrazione e accesso reali: non ho creato utenti nel database di prova;
- lettura dei progressi con un utente vero;
- build iOS e Android.

## Prossimi passi

1. Collegare il tutor e AI Scan a una funzione Supabase, con la chiave Anthropic lato server.
2. Caricare capitoli, lezioni ed esercizi dal database.
3. Build EAS per iOS e Android e invio agli store.
