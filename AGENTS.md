This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

<!-- handoff:learnings:begin -->
## Session Learnings (auto-updated by handoff)

### Implicit Rules
- Stack: Expo SDK 58, Expo Router, React 19, RN 0.88, react-native-web, TypeScript, react-native-svg, Supabase JS; no AsyncStorage, no new dependencies
- Supabase project ref: see EXPO_PUBLIC_SUPABASE_URL in the private .env (never commit it, the repository is public); Italian text in lessons.body, fr/de/en in lesson_translations.body (no 'it' row); never paste Supabase URL or key; never npm audit fix --force; user email private, never sent to external services
- WAF workaround when reading lesson text via SQL: replace(body, '''', '’')
- [fig:name] marker renders only alone on its line, same line index in all 4 languages; figure ids equal lesson ids (prefixes gfa-, sto-, inf-, sci-, eco-, civ-, mus-, mat-)
- Figure colours are role names, never hex; nothing base/tenue on chiaro; text prim p is visual CENTRE (baseline 0.35·corpo lower)
- Figure words via dictionary keys; numbers literal; decimals and large numbers written per language in dict (comma it/fr, point de/en)
- dict.ts: no straight apostrophe (newer keys use typographic ’), no ß (Swiss German ss), no double or edge spaces; insert via scratchpad l2/inserisci.py <modulo_dizionario> <prefix> <figure file>; key parity tested
- figure.test.cjs limits: width 120-500, height 80-400, aspect 0.8-3.2, SVG < 12000 chars
- npm run test:math compiles NAMED list of src/lib files into .math-build then runs named tests; new lib or test file means editing package.json lists; mutation scripts rebuild .math-build per mutant — rerun test:math before rendering/packaging
- Lesson builder scratchpad l2/costruisci.py: FILES lezioni_ins1/2, alg1/2, sta, geo1/2/3; every Italian exercise has a 4th element (Python check); answers only [0-9a-z +<>=,.\-]; spaced ' / ' after radicals/letters; French space before : ; ? !; titles without letter formulas
- Load chapter: python3 l2/prepara.py <cap> → migration liceo_X_import_temporaneo → node POST to /rest/v1/rpc/carica_import_liceo_X reading .env → md5 checks → CTE insert → old md5 checks → liceo_X_import_pulizia → delete gettone.txt
- Scratchpad tools: foglio.cjs (contact sheets per prefix/language), serve.cjs (port 8099, stop with pkill), vere.cjs (FILE json, NOME, ALTO) after npx expo export -p web --output-dir dist
- Code reaches Mac only as tgz extracted in ~/Desktop/StudyNova-nuova/studynova-app (old copy ~/Desktop/studynova-app lacks math/lab screens); Supabase content reaches Mac instantly
- Cumulative package = previous lista-*.txt + new files (latest list: lista-anno1.txt, 71 files); verify with tar extract + cmp; send with SendUserFile
- User style: Italian, patient teacher from zero, analogies, worked examples, exercises (answers only after user tries); exactly ONE terminal command at a time, then wait; report after each phase what was added and which checks ran
- Research online (official sources) before writing any school content; cloud memory notice already given, never repeat

### Key Decisions
- Decision: append chapters 14–17 after functions chapter, no renumbering — Reason: Piano leaves 1st-year order to teacher; renumbering risks touching existing rows
- Decision: one tools file + one figures file + one test file per chapter (insiemi, calcoloAlgebrico, statisticaLiceo, geometriaEuclidea) — Reason: npm run test:math compiles named src/lib files; pure modules testable; mirrors earlier subjects
- Decision: statisticaLiceo.ts reuses media/mediana/somma from statistica.ts, calcoloAlgebrico reuses math/numbers and calculus/poly — Reason: no duplicate solvers
- Decision: chapter 16/17 figures write only integers; decimals (10,27 / 10.27) live in dict keys per language — Reason: figure numbers are literal and do not localise (pending user decision in CLAUDE.md)
- Decision: variance divided by n, n−1 sample version only mentioned — Reason: school definition; checked it.wikipedia Scarto quadratico medio and de.wikipedia Empirische Varianz
- Decision: French lessons/dict say 'effectif' for f — Reason: middle-school French lessons use 'tableau des effectifs'
- Decision: both Thales lessons state naming difference (it/fr intercept theorem; de Strahlensatz, en intercept theorem; Satz des Thales/Thales's theorem = semicircle right angle) — Reason: same name means different theorems across the 4 languages
- Decision: Euclid named primo/secondo teorema (it), théorème d'Euclide / de la hauteur (fr), Kathetensatz / Höhensatz (de), leg/altitude theorem (en) — Reason: verified on EPFL lexicon, fokus-nachhilfe.ch, capmaturite.ch
- Decision: existence figure uses 3-4-8 (no) vs 3-4-5 (yes), base label near B inside green circle — Reason: 3-4-6 triangle too flat and base label sat on dashed circle
- Decision: circle figure central angle 140° with P,Q at 70°/110°, exercise uses 100° → x = 50 — Reason: chords no longer pass through O, label O readable
- Decision: tests strengthened before mutation: existence formula must be a true inequality; each Pythagoras number must lie inside the shape whose area it states — Reason: reasoning showed two mutants would have escaped
- Decision: DB load via temporary RLS table + SECURITY DEFINER function guarded by sha256 of random token, POST from container with public key, md5 check, single CTE insert (lessons, translations, curriculum with status tradotta + lesson_id, lesson_meta with objectives from first body line and Piano source), md5 check of old rows, cleanup migration — Reason: lesson text never passes through chat; proven safe pattern
- Decision: curriculum slots mat-sta-01..04 (position − 149), mat-geo-01..10 (position − 153), ambito 'Statistica descrittiva' / 'Geometria euclidea', cycle 4, school_year 12 — Reason: consistent with earlier liceo chapters

<!-- handoff:learnings:end -->
