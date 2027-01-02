# CLAUDE.md

## Durable project rules (hand-written — do NOT put these inside the handoff block)

The `handoff:learnings` block below is REPLACED wholesale on every handoff save, so
anything that must survive lives here instead.

### Database and content
- `curriculum` is the authoritative backlog: slot_id, subject_id, area, ambito, cycle,
  school_year (8-11 HarmoS; liceo 12-15 with cycle 4, since `liceo_anni_scolastici`), chapter, topic, subtopic, title_it, position, status
  (da_scrivere/scritta/tradotta/verificata), lesson_id. ALWAYS set `status` and
  `lesson_id` when a lesson is written, or a later session rewrites it — this already
  happened once, with "Grandezze e misure".
- `loadChapters` groups by `topic`, NOT by `chapter`. Chapter order = minimum position
  among its lessons; lesson order within a chapter = position. A new lesson must reuse
  the exact per-language topic string or the chapter splits into two groups.
- `lessons` has no unique index on `position`, so a CASE-based bulk renumber is safe.
- Fractions stay as `1/2` in the database; only the rendering stacks them, because
  `isCorrect` is an exact string match after `normalizeAnswer`.
- Never recreate the app, delete lessons or subjects, change didactic content, or modify
  existing it/fr/de/en translations.

### Code
- `src/lib/i18n/dict.ts` holds four blocks it/fr/de/en; `tests/i18n.test.cjs` enforces
  exact key parity, placeholder parity and non-empty values. Only ADD keys — never modify
  an existing translation.
- `npm run test:math` compiles a NAMED LIST of `src/lib` files into `.math-build`, then
  runs `node --test` over named test files. `.tsx` is NOT compiled, so any rule that needs
  a unit test must live in a pure `src/lib` module. Adding a new lib file or test file
  means editing that list in `package.json`.
- A figure text's `p` is its visual CENTRE, not its baseline: `Figura.tsx` and
  `figureSvg.ts` draw the baseline at `p.y + 0.35 · corpo`. Put a label at the centre of
  its box or circle (`y + h / 2`, `c.y`) and a strike-through line at `p.y`. The chemistry,
  physics and biology figures were drawn as if `p` were the baseline, so their labels sit
  about 0.35 · corpo low (left as delivered, pending the user's go-ahead); the maths
  figures were corrected and `tests/misure.test.cjs` enforces the rule for `mat-` and
  `gfa-` figures (its generic layout tests run on both prefixes, via `controllata`).
- Geography figures are `gfa-*`: tools in `src/lib/geometry/geografia.ts`, figures and
  their sourced data (`DATI`, `CANTONI`) in `figureGeografia.ts`, checks in
  `tests/geografia.test.cjs`. The `gfa.*` dictionary keys use the typographic apostrophe
  (l’Italia, d’un), as the UI strings already do, never the straight one and never a space.
- History figures are `sto-*`: tools in `src/lib/geometry/storia.ts` (years: no year zero,
  `durata`, `secolo`, `scalaTempo` in scale), figures and their sourced data (`DATI`, `MONDO`,
  `LUOGHI`) in `figureStoria.ts`, checks in `tests/storia.test.cjs`; `controllata` in
  `tests/misure.test.cjs` covers `sto-` too. The era is never literal text: BC/AD labels use
  `etichettaAnno`, which puts the number in `testo` and the era in the keys `sto.aC`/`sto.dC`
  (a.C. / av. J.-C. / v. Chr. / BC). Dates, decimals and large numbers in history labels live in
  the dictionary, written as each language writes them (65,7 in it/fr, 65.7 in de/en; 21 000 in
  it/fr/de, 21,000 in en; British dates such as 28 June 1914), and the test checks them against `DATI`.
- Informatics figures are `inf-*`: tools in `src/lib/geometry/informatica.ts` (binario, decimale,
  pesi, divisioniSuccessive, codiceAscii, secondiPerProvarle, massimoPassoPasso, `contaGiri`
  which really runs a loop), figures and their data (`DATI`, `RETE`, `FLUSSO`) in
  `figureInformatica.ts`, checks in `tests/informatica.test.cjs`; `controllata` covers `inf-`.
  Flowchart symbols keep one colour each in every figure (`COLORI_FORME`: oval green,
  parallelogram ochre, rectangle blue, diamond violet); every diamond has exactly two exits, and
  the test runs `FLUSSO` as a program. Password times assume 10 million tries a second (the
  lesson says "milioni"), lower-case letters only.
- Science figures are `sci-*` (subject `scienze`: Earth, resources, energy, biodiversity, climate,
  health, scientific method): tools in `src/lib/geometry/scienze.ts` (quadretti, raggioAProfondita
  with RAGGIO_TERRA_KM 6371, crescitaLibera/crescitaFrenata, suQuadrante24/oreFra/arcoOre,
  kWhAlGiorno, livelloTermometro, and drawing helpers such as casetta, nuvola, termometro), figures
  and their sourced data (`DATI`, sources in comments: BAFU, USGS, NOAA Mauna Loa, WFN, IPCC, BAG,
  EnergieSchweiz) in `figureScienze.ts`, checks in `tests/scienze.test.cjs`; `controllata` covers
  `sci-`. Its test « nessuna scritta di scienze tocca un contorno disegnato » measures, in all four
  languages, every label against every visible outline (lines, polygon sides, path curves and arcs,
  circles, ellipses, filled arrowheads) with one unit of air: in December 2026 it found five French
  and German labels touching a border that the Italian screenshots did not show. Its path reader
  takes only absolute commands (M L H V Q C A Z) and fails loudly on anything else; since the music
  figures it also reads rotated arcs (the tilted note heads), with the old results unchanged for rotation 0.
- Economics figures are `eco-*` (subject `economia`): tools in `src/lib/geometry/economia.ts` (profitto,
  interesseSemplice / capitaliSemplici / capitaliComposti with `centesimi`, pareggio, costoMedio,
  equilibrio and offertaRidotta on lines p = p0 + pendenza · q, conAumento, costoARate, partecipazione
  for the health-insurance cost share, `scala`; icons such as `negozi`, which draws many shops as one
  path per part so that ten shops stay under the 12000-character SVG limit), figures and their data
  (`DATI`) in `figureEconomia.ts`, checks in `tests/economia.test.cjs`; `controllata` covers `eco-`.
  The 4-language checks (text overlaps, text on outlines with one unit of air, text on solid fills)
  and `numeriIn`, which reads the numbers of a label as each language writes them, live in
  `tests/aiuti-figure.cjs`, shared by the science and economics tests: new subjects should use it.
  Two figures carry official Swiss figures with their source on the drawing, to be updated if they
  change: VAT 8.1% and 2.6% since 2024 (AFC/ESTV) and the adult health-insurance cost share, 300
  francs ordinary deductible then 10% up to 700 francs a year (UFSP/BAG), in `DATI.iva` and
  `DATI.cassaMalati` and in the matching `eco.*` keys.
- Civics figures are `civ-*` (subject `educazione-civica`): tools in `src/lib/geometry/civica.ts`
  (`emiciclo` places exactly n seats in rows proportional to their radius, or in rows given by
  `perFila`: two equal rows put the two seats of a canton at the same angle; `dividi` splits seats
  into groups that must add up; `puntini` draws seats as round dots in one path, because axis-aligned
  squares on an arc touch at their corners; `seggiAgliStati`, `votiCantonali`, `maggioranzaCantoni`
  with half votes (23 cantonal votes, majority 12, a tie is not enough), `doppiaMaggioranza`,
  `ripartizione` with the highest-averages method, which gives the same seats as Hagenbach-Bischoff
  and refuses a tie only lots could settle; icons such as `parlamento`, `bilancia`, `urna`,
  `foglioFirme`), figures and their sourced data (`DATI`) in `figureCivica.ts`, checks in
  `tests/civica.test.cjs`, which also locks `DATI` to the sourced values; `controllata` covers `civ-`.
  The parliament figure carries real seats by canton (National Council: Zurich 36, Ticino 8, Uri 1,
  the same for the 2023 and 2027 elections, admin.ch and parlament.ch): update `DATI.nazionale` if
  the distribution changes.
- Music figures are `mus-*` (subject `musica`): tools in `src/lib/geometry/musica.ts`. A note is letter +
  accidental + octave (`nota('C4')`, C4 = middle C = semitone 60); from it come `gradino`, `semitono`,
  `posizione` on the staff (bottom line E4 in treble, G2 in bass, so G sits on line 2 and F on line 4, as the
  lesson says), `tagli` (ledger lines), `intervallo` counted with both ends included (`passi` is one less),
  `scalaMaggiore` built from the recipe tone, tone, semitone, tone, tone, tone, semitone (it refuses double
  accidentals), `triade` / `tipoDiTriade` (a third of 4 or 3 semitones), `quarti`, `battuta` (refuses a bar
  that does not add up to its time signature) and `secondi` (BPM). The signs are real SVG paths measured in
  staff spaces: the treble clef is the public-domain Wikimedia Commons outline File:GClef.svg (« ineligible
  for copyright »; the CC BY-SA File:FClef.svg is NOT used), while the bass clef, note heads, flags, beams,
  rests and accidentals are drawn in the file. A head is a tilted ellipse made of two rotated arcs; a hollow
  head adds a reversed inner contour, so the fill leaves a real hole. `tastiera` draws the keys as really white
  (`chiaro`) and black (`inchiostro`) things; `sinusoide` uses one cubic curve per quarter wave. `componi`
  merges lines and paths of the same style into one path, which keeps the busiest figures under the
  12000-character SVG limit, but never merges a hollow head with a head it touches (its hole would punch the
  neighbour). Figures and sourced data (`DATI`: typical voice ranges from Wikipedia « Voice type » after
  McKinney, composers' dates from Britannica) are in `figureMusica.ts`; checks in `tests/musica.test.cjs`
  read the note heads back from the paths and count their staff positions; `controllata` covers `mus-`. The
  time-signature digits (corpo ≥ 14) are the only labels that sit on staff lines on purpose, excluded by name
  from the outline check. `tests/figure.test.cjs` now reads cubic curves (C) in its bounds check.
- Element figures are `chi-el-*` (subject `chimica`, chapter « 3. La tavola periodica »): the data of the
  118 elements are in `src/lib/geometry/elementi.ts` (`ELEMENTI`: Z, symbol, mass as a string as the source
  writes it, category, state at 25 °C). Masses: CIAAW 2024 abridged standard atomic weights (zirconium 91.222
  since 2024); elements without a standard weight carry the mass number of the most stable known isotope in
  square brackets, as in Wikipedia's « List of chemical elements » (NUBASE2020), and PubChem disagrees for Sg, Hs,
  Mt, Ds, Cn, Fl and Og (the lesson says the sources differ). Categories and states: PubChem; state « ignoto »
  for At, Fr and Z ≥ 100 (nobody has seen a piece). The place in the table is COMPUTED from Z by `posizione`
  (IUPAC layout: La–Lu and Ac–Lr in rows 8 and 9, group null; group 3 of periods 6 and 7 shows the 57–71 and
  89–103 boxes), never written by hand. Semi-metals are those of the old `chi-tavola-zone` (B Si Ge As Sb Te Po);
  astatine is a halogen here and a semi-metal in that figure, and the test names this exception. Names and masses
  live in the dictionary as `chi.el.Simbolo` and `chi.massa.Simbolo` (decimal comma in it/fr, point in de/en),
  categories as `chi.cat.*`; English uses « sulphur » and « aluminium », German « Silizium » and « Iod », as the
  older lessons do. Figures in `figureElementi.ts`: the complete table is TWO figures (`chi-el-tavola`, the seven
  periods, and `chi-el-tavola-f`, the two bottom rows with the key) because 118 symbols in one SVG exceed 12000
  characters; it fits only because touching cells are drawn as colour runs plus ONE grid path and the baseline
  falls on whole numbers (corpo 10, centre half a unit up). Colours per category in `ASPETTO_CATEGORIA`: light
  fills with theme ink, strong fills (halogens, noble gases, lanthanides, actinides) only with `inchiostro`;
  other metals are neutral `sfondo` cells. `chi-el-casella` explains a full box (iron, polonium for brackets);
  one strip per family with a mini-table where the family is blue; exercise figures `es-chi-el-*` hide one
  symbol, `es-chi-el-dove-*` show a red box to identify. Checks in `tests/elementi.test.cjs` (data against the
  sources, positions, every figure read back from the drawing, labels in four languages; mutation-tested, 24/24);
  `controllata` covers `chi-el-` and `es-chi-el-`.
- Second-degree maths figures are `mat-sg-*` and `es-mat-sg-*` (liceo, 1st year): tools in
  `src/lib/geometry/secondoGrado.ts` (Δ, `soluzioni` sorted with a double root kept single, vertex, Viète,
  `risolviDisequazione` and `insiemeDaiSegni` with included/excluded endpoints, `tabellaSegni` for products and
  quotients where a zero of a denominator is excluded, `scriviIntervalli` writing ]a; b[ in it/fr/de and (a, b) in
  en, `scriviDisuguaglianze` with oppure/ou/oder/or), figures and the lesson trinomials (`ESEMPI`) in
  `figureSecondoGrado.ts`, checks in `tests/secondoGrado.test.cjs` (tools re-derived from trinomials built from
  their roots; every figure read back from the drawing: axes, numbers, curve points, root dots, green above / red
  below, sign bands, sign table, interval dots; labels in four languages; mutation-tested, 39/39). A parabola arc
  is a chain of exact quadratic Béziers (control point at the x-midpoint on the tangent), cut so that each control
  point stays within 1.5 units of the curve: `tests/figure.test.cjs` bounds paths by their control points. The
  numbers of the roots are written beside their tick, on the side the curve does not cross (`numeriSoluzioni`).
  These figures have a Cartesian grid, so `tests/misure.test.cjs` lists their prefixes in `PIANI_CON_RETICOLO`:
  for them only, a thin grid line crossed by grid verticals is not a « riga di separazione »; every other figure
  keeps the old check unchanged. `controllata` covers them through the `mat-` prefix.
- Liceo 1st-year chapters 12 and 13 figures: tools in `src/lib/geometry/funzioni.ts` (candidates and domain
  restrictions `filtraCondizioni`, `risolviIrrazionale` with extraneous roots, `risolviBiquadratica`, `ruffini` and
  `radiciIntere`, `sistema2`/`sistema3`, `intersezione` of solution sets (an endpoint stays included only if every set
  includes it), and for functions `zeri`, `simmetria`, strict `monotona`/`iniettiva`, `componi`, `inversaAffine`,
  `trasforma` = k·f(h·(x − p)) + s). They REUSE the app's own maths code: `findRoots` (math/functions), Ruffini
  `divideByXminus` and `evalPolyNum` (calculus/poly), Cramer `solveSystem` (math/equations): no duplicate solver.
  Figures `mat-eq-*`, `mat-sis-*`, `es-mat-sis-rette` in `figureEquazioniLiceo.ts` (numbers of zeros go on the side
  where the curve is above the axis, `numeroZero`) and `mat-fl-*`, `es-mat-fl-*` in `figureFunzioni.ts`; dictionary
  keys `mat.eq.*` and `mat.fl.*` (German: `mat.fl.lineare` = « proportional », `mat.fl.affine` = « linear », as German
  schools say). Checks in `tests/funzioni.test.cjs`: tools re-derived another way, every curve read back from the
  drawing (2-D distance ≤ 1 px from the true curve, scale from the tick marks), every dot matched with its colour and
  filled/hollow state, labels in four languages; mutation-tested, 56/56. Their prefixes are in `PIANI_CON_RETICOLO`.
- Liceo 1st-year chapters 14–17 figures, each with its own tools, figures and test file (tools re-derived another way,
  every figure read back from the drawing, labels in four languages, mutation-tested): sets and logic in `insiemi.ts` /
  `figureInsiemi.ts` (`mat-ins-*`, `mat-log-*`, keys `mat.ins.*`; truth values V/F, W/F in German, T/F in English);
  powers, radicals and algebraic fractions in `calcoloAlgebrico.ts` / `figureCalcoloAlgebrico.ts` (`mat-alg-*`, keys
  `mat.alg.*`; reuses math/numbers and calculus/poly); descriptive statistics in `statisticaLiceo.ts` /
  `figureStatisticaLiceo.ts` (`mat-sta-*`, keys `mat.sta.*`; reuses media/mediana of statistica.ts; figures write only
  integers, decimals live in the dictionary); Euclidean geometry in `geometriaEuclidea.ts` / `figureGeometriaEuclidea.ts`
  (`mat-geo-*`, keys `mat.geo.*`; triangle 15-20-25 with projections 9 and 16, Euclid's proof of Pythagoras with legs 3
  and 4, Archimedes' cone : sphere : cylinder = 1 : 2 : 3). Tests: `insiemi`, `calcoloAlgebrico`, `statisticaLiceo` and
  `geometriaEuclidea` `.test.cjs` (mutation scores 40/40, 32/32, 36/36, 50/50).
- Liceo 2nd-year chapters 18–19 figures (trigonometry and trigonometric functions): tools in `trigonometria.ts` (degrees
  and radians, `frazioneDiPi` / `scriviPi` for labels such as 3π/2, arcs and sectors, right triangles reusing
  `solveRightTriangle` of math/trig, slopes in per cent, `VALORI_ESATTI` for 0°–90°, unit circle `puntoGoniometrico`
  rounded to 1e-9, quadrants and signs, related angles, sinusoid amplitude and period, solutions in [0°, 360°) of sin, cos,
  tan = k, inverse functions in degrees, addition and double-angle formulas, law of cosines, law of sines with
  `triangoliSSA` counting the ambiguous case, circumradius, area ½ab·sin γ); 20 figures `mat-tr-*` and `mat-gn-*` in
  `figureTrigonometria.ts` (keys `mat.tr.*`; German says Gegenkathete / Ankathete, Bogenmass, Einheitskreis, Sinussatz,
  Kosinussatz; French « théorème du sinus / du cosinus », « cercle trigonométrique »). Graph labels with π are placed by
  `numeriPi`, which looks for a free spot under each tick; the figures have no Cartesian grid, so they are NOT in
  `PIANI_CON_RETICOLO`. Checks in `tests/trigonometria.test.cjs`: tools re-derived another way (rotations built step by
  step, arc lengths of polylines, shoelace areas, bisection, SSA triangles counted by construction), every figure read
  back from the drawing (graph scales from the ticks), π labels under their ticks, numbers equal in four languages;
  mutation-tested 69/69 (one escaped mutant, sine and cosine swapped in `rapporti`, led to a stronger test).
- Liceo 2nd-year chapters 20–21 figures (exponential functions and logarithms): tools in `esponenziali.ts` (powers and
  logarithms in any base, `logEsatto` as a small fraction, change of base, growth and decay with doubling time and half-life,
  compound interest reusing `capitaliComposti` of economia, `eulero` = (1 + 1/n)^n, exponential equations with the same base
  or with t = aˣ, log equations that return accepted and rejected candidates, inequalities reusing `risolviDisequazione` and
  `intersezione`, domain of log of a trinomial, pH, earthquake amplitude and energy ratios, decibels); 20 figures `mat-ex-*`
  and `mat-lg-*` in `figureEsponenziali.ts` (keys `mat.ex.*`, 40 of them; base-10 log is « log » in it/fr/en and « lg » in
  German, as ISO 80000 and Swiss formula books write it, while the calculator key stays « log »; decimals of figure labels
  live in the keys). `curvaLog` samples a log curve geometrically so its path stays short; the slide rule (`REGOLO`,
  `suRegolo`) and the semi-log paper (`CARTA`, `suCarta`) are drawn to scale. Checks in `tests/esponenziali.test.cjs`:
  tools re-derived another way (log by bisection, powers by repeated multiplication, compounding year by year, inequalities
  by grid scans), every curve read back from the drawing with its formula and inverse, labels in four languages, « lg » only
  in German; mutation-tested 66/66 (two equivalent mutants left out and documented in the script). Not in
  `PIANI_CON_RETICOLO` (no Cartesian grid).
- Liceo 2nd-year chapters 22–23 figures (vectors and analytic geometry): tools in `vettori.ts` (vectors as
  « tip minus tail », sums and multiples, length, unit vector, midpoint and centroid, `coordinateInBase` by Cramer,
  collinearity by the 2×2 determinant, dot product, angle with atan2 so parallel lines give exactly 0°, projection,
  parallelogram and triangle areas, 3-D vectors, lines as {a, b, c} for ax + by + c = 0 kept with coprime integers by
  `semplifica`, parametric ↔ Cartesian, relative position of two lines reusing `sistema2`, point–line distance and foot,
  circles from centre/radius, from the expanded equation and through three points, line–circle position by distance and
  by discriminant, tangent at a point, points of contact from an external point, position of two circles); 20 figures
  `mat-ve-*` and `mat-ga-*` in `figureVettori.ts` (keys `mat.ve.*`, 27 of them; German Betrag, Richtungsvektor,
  Normalenvektor, Skalarprodukt, Mittelsenkrechte, Sekante / Tangente / Passante; French colinéaires, vecteur directeur /
  normal, médiatrice, sécante / tangente / extérieure). A vector's name in a figure is drawn by `nomeVettore`: the letters
  are text and the arrow above them is a drawn line with a small filled head. The LV95 figure uses swisstopo coordinates
  in km (Lugano 2717/1096, Bellinzona 2722/1117, Locarno 2705/1114, from `cantoniLuoghi` through `daGradi`, rounded to
  the km). These figures have a Cartesian grid, so `mat-ve-` and `mat-ga-` are in `PIANI_CON_RETICOLO`. Checks in
  `tests/vettori.test.cjs` (39 tests): tools re-derived another way (random integer cases, law of cosines, Gauss and
  Heron areas, distance by search, Pythagoras twice in space), every figure read back from the drawing (scale from the
  smallest tick gap plus least squares, origin from the axis numbers), the oblique lattice of the basis figure checked
  family by family; mutation-tested 87/87 (one escaped mutant, a lattice drawn all parallel to a, led to the family check).
- Liceo 2nd-year chapters 24–25 figures (combinatorics and probability): tools in `probabilita.ts` (multiplication principle,
  `fattoriale` that refuses results above the safe integers (19! throws), permutations, arrangements with and without
  repetition, `combinazioni` computed multiplicatively, permutations with repetition and `anagrammi`, lattice paths, Pascal rows
  built by addition, binomial expansion, listing helpers, sample spaces of dice and coins, Laplace probability, complement,
  union, « at least one », conditional probability (refuses an impossible condition), independence, 2×2 tables, draws without
  replacement, `lotto` and `SWISS_LOTTO` {42, 6, 6 lucky numbers}, and a seeded die simulation `lanciDado(n, seme)` (mulberry32)
  with `frequenzaCumulata`); it reuses `frazione` and `probabilita` of statistica.ts. 20 figures `mat-cb-*` and `mat-pr-*` in
  `figureProbabilita.ts` (keys `mat.pr.*`, 43 of them; French face / pile, numéro chance, arrangements; German Variationen,
  Glückszahl; the English lotto count uses commas « 5,245,786 · 6 = 31,474,716 »; the two-dice table reuses `mat.primoDado` /
  `mat.secondoDado`). The frequency figure is the simulation with seed 103: 600 throws, exactly 100 sixes, a 6 on throws 2
  and 4 (the lesson quotes these). Open lines (lattice path, frequency curve) need `chiusa: false`. No Cartesian grid, so not in
  `PIANI_CON_RETICOLO`. Checks in `tests/probabilita.test.cjs` (35 tests): tools re-derived by enumeration (base-n sequences,
  bitmask subsets, a Pascal table up to 45, Heap permutations, lattice dynamic programming, set unions), every figure read back
  from the drawing (tree leaves by multiplying the fractions written on the branches), labels in four languages; mutation-tested
  102/102.
- Liceo 3rd-year chapters 26–27 figures (sequences, series, limits and asymptotes): tools in `analisi.ts` (sequences by formula
  and by recursion, Fibonacci, arithmetic and geometric terms and sums, the common difference and ratio (null if a term is 0),
  monotonicity, `indiceDaCui` = first index from which every term stays within ε, partial sums, the geometric series (null if
  |q| ≥ 1), harmonic sums and `armonicaSupera` (4, 11, 31, 83 terms to pass 2, 3, 4, 5), Basel sums and π²/6, recurring
  decimals as fractions, nested intervals, polynomials as coefficient arrays highest degree first with Horner `valore` and
  `dividi`, limits of rational functions at ±∞, horizontal and oblique asymptotes, `puntiCritici` (vertical asymptote with the
  sign on each side, or a hole after simplifying with `ruffini`), and `classifica` of a discontinuity as jump, removable or
  infinite); it reuses `radiciIntere` and `ruffini` of funzioni.ts. 20 figures `mat-su-*` and `mat-li-*` in `figureAnalisi.ts`
  (keys `mat.an.*`, 31 of them; the common difference is written through `mat.an.ragioneD`, « d = 3 » but « r = 3 » in French,
  as French lessons call it « raison r »; German senkrechte / waagrechte / schiefe Asymptote, Sprungstelle, hebbar, Polstelle;
  French formes indéterminées, prolongeable). The ε-strip figure uses ε = 0.3 so that N = 4 (with 0.15 the 7th term sat on the
  edge). Holes are circles filled with `sfondo`. The figures draw axes without a grid (`griglia: false`), so they are NOT in
  `PIANI_CON_RETICOLO`. Checks in `tests/analisi.test.cjs` (36 tests): tools re-derived another way, every curve read back from
  the drawing within 1 px (scale fitted from the axis numbers by least squares), at least 3 px between labels and the dashed
  asymptotes, numbers equal in four languages; mutation-tested 83/83 (one equivalent mutant replaced and documented in the
  scratchpad `l2/mutazioni-an.py`, two escaped mutants led to new cases: `ragioneGeometrica` with a zero term, and a hole of
  (x² − 4)/(2x − 4)).
- Liceo 3rd-year chapters 28–29 figures (random variables and distributions): tools in `variabiliAleatorie.ts` (a discrete
  distribution as sorted values with probabilities, checked to add up to 1 and with equal values merged; counts over a sample
  space with `contaEsiti`, `sommaDueDadi`, `testeInMonete`; the cumulative distribution function, expected value, variance
  divided by n, standard deviation, modes, aX + b, the sum of two independent variables, gains and fair games, European
  roulette {37, pays 35}; binomial with mean, variance, « at most » / « at least » and the mode near (n + 1)p; Galton paths
  from `rigaTartaglia`; uniform, geometric (trial of the first success, k ≥ 1), hypergeometric and Poisson with their means and
  variances; `BORTKIEWICZ` {10 corps, 20 years, [109, 65, 22, 3, 1]}; relative frequencies of the seeded die `lanciDado`); it
  reuses `combinazioni`, `almenoUno`, `rigaTartaglia`, `spazioDueDadi`, `spazioMonete` and `lanciDado` of probabilita.ts. 20
  figures `mat-va-*` and `mat-bi-*` in `figureVariabili.ts`, mostly bar charts built on one `Barre` frame (`xBarra`, `yBarra`,
  tick labels at x0 − 8); decimals of tick labels live in the keys `mat.va.d01`…`d04` (keys `mat.va.*`, 58 of them; the coins
  reuse `mat.pr.testa` / `mat.pr.croce`; success / failure letters S / F in Italian (fallimento), S / E in French, T / N
  (Treffer / Niete) in German, S / F in English; German short names « binomial », « geometrisch », « hypergeometrisch »,
  « Poisson » so the four-portrait panels do not touch their formula). The simulated-die figure uses seed 3: 60 throws give
  9, 5, 13, 9, 16, 8 (mean 3.7), 6000 throws 1003, 985, 1013, 1004, 1004, 991 (mean 3.499); counts are written centred
  inside the bars (a single label in a rectangle must be centred in height). The roulette's black pockets are `inchiostro`,
  the chosen pocket has a `giallo` outline. No Cartesian grid (the step function uses `piano` with `griglia: false`), so not
  in `PIANI_CON_RETICOLO`. Checks in `tests/variabili.test.cjs` (32 tests): tools re-derived by enumerating coin sequences,
  urn subsets and Galton paths, E(X²) − E(X)², long sums for the geometric and Poisson laws, Poisson as the limit of a
  floating-point binomial with n = 100000 (the exact `combinazioni` refuses such n); Bortkiewicz re-counted from the
  original 20 × 14 table copied into the test (Fisher's 10 corps: 200 corps-years, 122 deaths; all 14: 280, 196); every
  bar read back through the axis scale, the balance points checked by moments, arrows from each outcome to its value, the
  four portraits against distributions rebuilt in the test (not read from the figure file); mutation-tested 85/85
  (scratchpad `l2/mutazioni-va.py`; the first run missed one mutant because that test read its expectation from the figure
  file).
- Liceo 3rd-year chapters 30–31 figures (space geometry: lines, planes, sphere): tools in `spazio.ts` (coordinate planes,
  projections, distance from an axis, mirror images in the origin, an axis or a coordinate plane, octant signs; angles with atan2
  so perpendicular vectors give exactly 90°, direction cosines; cross product, triple product, `sarrus` with its six products,
  tetrahedron volume; lines X = p + t · v with `parametroDi`, traces on the coordinate planes, `posizioneRette` (coincident,
  parallel, intersecting, skew by the triple product) and the distance between lines; planes {a, b, c, d} kept with coprime
  integers by `semplificaPiano`, through three points, intercepts, line and plane, two planes, angles, Hesse distance, foot and
  mirror image; spheres from centre and radius or from the expanded equation (`daEquazione` returns a sphere, a point or nothing),
  point position, nearest and furthest point, cross-section by a plane, tangent plane, line and sphere by the discriminant, two
  spheres with the radical plane, `trilaterazione` (GPS), perpendicular bisector plane, sphere through four points; the Earth with
  `daGeografiche`, arc and chord, using RAGGIO_TERRA_KM of scienze.ts; and the view: an orthographic projection `vista` /
  `proietta`, azimuth 30°, elevation 20°, so a sphere of radius r is drawn as a circle of radius scala · r). It reuses the 3-D
  vectors and `determinante3` of vettori.ts and `sistema3` of funzioni.ts. 20 figures `mat-sp-*` and `mat-sf-*` in
  `figureSpazio.ts`, all seen from the same direction (`VISTA`) through a small `Scena` class; circles in space are polylines
  split into a solid front part and a dashed back part (`spezza`): on filled spheres by the sphere's visible hemisphere, on
  wire-frame spheres by the circle's own front half (`cerchioDavanti`). Keys `mat.sp.*`, 33 of them (French « non coplanaires »,
  German « windschief » and « Mittelnormalebene », English « skew » and « bisector plane »). Label positions were found by the
  scratchpad `spazio/posa.cjs`, which looks for the smallest move that frees a label in all four languages, and are written in the
  figure file. No Cartesian grid, so not in `PIANI_CON_RETICOLO`. Checks in `tests/spazio.test.cjs` (35 tests): tools re-derived
  another way (Levi-Civita symbol and Lagrange's identity, Leibniz's six-term determinant, distances by least squares and grid
  searches, the haversine formula, GPS starting from a known point), the view read back from the drawn axes (φ and θ from the
  slopes of the x and y axes), every figure's scale and origin fitted from its labelled points (residual under 1 px), spheres,
  circles in space, arcs, arrows and the tangent square read back from the drawing; mutation-tested 105/105 (scratchpad
  `l2/mutazioni-sp.py`; the first run missed one mutant, all signs flipped in a mirror image, because the test only checked the
  midpoint).
- Liceo 4th-year chapters 32–33 figures (derivative, curve sketching and applications): tools in `derivate.ts` (difference
  quotient, secant and average speed, a symmetric numeric derivative used by the tests, tangent from f and f′, the zero of a line;
  polynomials as coefficient arrays highest degree first, reusing `valore` and `pulito` of analisi.ts: exact derivative, sum,
  difference, product, composition, product / quotient / chain rules; `zeriPolinomio` finds every real zero exactly by splitting the
  axis at the zeros of the derivative, recursively, so double roots such as x² at 0 are found too; sign `tratti`, `monotonia`,
  `stazionari` classified by the sign of f′ on both sides (maximum, minimum, horizontal inflection), `concavita`, `flessi` with the
  tangent slope, `estremiAssoluti` on [a; b] comparing endpoints and inner stationary points and returning every x that reaches the
  extreme value; `rolle` and `valorMedio` (for a constant or a straight line every c works, the midpoint is returned), `hopital` for
  0/0, `newton` iterates, and the open box V(x) = x · (L − 2x)² with its best x = L/6). 20 figures `mat-de-*` and `mat-sd-*` in
  `figureDerivate.ts`, all drawn with `piano` (no grid); two-panel figures place a second `piano` with a small `sposta` that shifts
  lines, polylines, arrows, circles and texts. The sign table under y = x³ − 3x breaks its dashed column lines around the 0 that sits
  on them; the sine figure writes π/2, π, 3π/2, 2π under ticks every π/2 and puts its « 1 » above the tick (the cosine would cross it
  on the left). Keys `mat.de.*`, 32 of them (German Hochpunkt, Tiefpunkt, Wendepunkt, Knickstelle, Mittelwertsatz; French point
  anguleux, point d’inflexion, théorème des accroissements finis; decimals such as 3,5 / 3.5 and √2 ≈ 1,41421 / 1.41421 live in keys).
  No Cartesian grid, so not in `PIANI_CON_RETICOLO`. Checks in `tests/derivate.test.cjs` (37 tests): tools re-derived another way
  (difference quotients with tiny h, products and compositions evaluated term by term, polynomials built from their roots, extremes
  by looking at neighbouring values, absolute extremes and the box by dense grids, Newton against 3/2, 17/12, 577/408 with the error
  squared at each step), every figure read back from the drawing (scale fitted from the axis numbers, curves within 1 px, lines by
  slope and intercept, dots by colour), the figure constants locked by a test of their own; mutation-tested 58/58 (scratchpad
  `l2/mutazioni-de.py`; the first run missed « polynomial sum aligned to the left », because inside the rules the first addend is
  never the shorter one: the test now adds, subtracts and multiplies polynomials of different lengths in both orders).
- Liceo 4th-year chapters 34–35 figures (the integral and its applications): tools in `integrali.ts` (Riemann sums with the
  point on the left, right or in the middle, exact lower and upper sums `sommeDarboux` taking the minimum and maximum of each strip
  with `estremiAssoluti`, the trapezium rule and Simpson's rule (n even), exact antiderivatives of polynomials whose coefficients stay
  unrounded, definite integrals F(b) − F(a), the integral function with F(a) = 0, the area between a curve and the axis split at the
  zeros, the area between two curves between their first and last intersection, the mean value with every c in [a; b], volumes of
  revolution from f or from r(x)² (`volumeDaRaggioQuadro`, for √x and the sphere), arc length by Simpson and the length of an
  inscribed polyline, `controllaPrimitiva(F, p)` which differentiates F as the lesson teaches); it reuses `valore`, `pulito` of
  analisi.ts and the polynomial tools of derivate.ts. 20 figures `mat-in-*` and `mat-ap-*` in `figureIntegrali.ts`, all with `piano`
  (no grid); light fills (`pieno*`) are moved under the axes by `ordina` / `finale`, so they no longer cover the y-axis numbers; two
  figures with a long x-axis name set `margine: { dx }` by hand, because `piano`'s own margin left the name 2 px from the edge and
  a rounding flipped it over the arrow (piano.ts itself was not changed). Keys `mat.in.*`, 34 of them, all under one prefix (German
  Obersumme / Untersumme / Streckenzug, French somme inférieure / supérieure / ligne brisée, English lower / upper sum, polygonal
  path). No Cartesian grid, so not in `PIANI_CON_RETICOLO`. Checks in `tests/integrali.test.cjs` (34 tests): tools re-derived another
  way (closed formulas for sums of squares, dense midpoint sums, primitives differentiated back, discs summed one by one, polylines
  that grow towards 14/3), every figure read back from the drawing (scale from the axis numbers, curves within 1 px, every coloured
  region measured with the shoelace formula against the area the lesson states), T₄ and the polyline recomputed in the test, not read
  from the figure file; mutation-tested 54/54 (scratchpad `l2/mutazioni-in.py`; the first run missed « antiderivative check always
  true », because `controllaPrimitiva(p)` built its own primitive: it now takes F and p and the test also tries wrong ones).
- Liceo 4th-year chapter 36 figures (the normal distribution): tools in `normale.ts` (the density, which refuses σ ≤ 0, its
  maximum 1/(σ√(2π)), the inflections μ ± σ, `standardizza` / `destandardizza`; `Phi` computed as an integral with Simpson's rule
  of integrali.ts, integrating the tail directly when |z| ≥ 1, because 1 − (0.5 + …) drifted above 1 and broke monotonicity by
  floating noise; `probabilitaFra`, `entroKSigma` = 2Φ(k) − 1, `quantile` by 80 bisection steps on [−9; 9]; for any continuous
  density `probabilitaContinua`, `mediaContinua`, `varianzaContinua` (Simpson, n = 2000), `eDensita` (non-negative on a 400-point
  grid and area 1) and `uniformeContinua`; `regolaPratica` n · p · (1 − p) ≥ 9, `binomialeFra` reusing `binomiale` of
  variabiliAleatorie.ts, `approssimaBinomiale` with the ± 0.5 continuity correction). 10 figures `mat-no-*` in `figureNormale.ts`,
  all with `piano` (no grid): the uniform bus wait U[0; 10] with the zone [2; 5], density x/2 and F = x²/4 in two panels, the
  triangle on a fulcrum at 4/3, three bells N(0; 1), N(0; 2), N(3; 1) with the inflection dots, N(170; 10) above and the z
  panel below with equal areas, the area Φ(1) and the Φ curve, the 68–95–99.7 bands with three dimension lines BELOW the axis
  (`margine: { giu: 110 }`: placed beside the curve they crossed the y axis), the 0.95 quantile, B(36; 0.5) as bars under
  N(18; 3), and the bottles N(500; 4) with the tail below 492. Keys `mat.no.*`, 30 of them: percentages « 68,27 % » in it/fr,
  « 68.27 % » in German, « 68.27% » in English, so even « 95 % » and « 5 % » are keys (`q95`, `q5`); B(36; 0,5) / B(36 ; 0,5) /
  B(36; 0.5) / B(36, 0.5). Not in `PIANI_CON_RETICOLO`. Checks in `tests/normale.test.cjs` (22 tests): Φ against an independent
  erf Taylor series and Laplace's continued fraction for the tails (1e-11 on [−6; 6]), table values, the famous quantiles 1.2816
  / 1.6449 / 1.96 / 2.3263, the binomial against Pascal's triangle and the continuity correction beating no correction; every
  figure read back from the drawing (zones by the shoelace formula against Φ, the triangle's centroid at 4/3, curves within 1 px,
  dashed verticals, dimension-line spans, bar heights against the binomial), numbers equal in four languages; mutation-tested
  50/50 at the first run (scratchpad `l2/mutazioni-no.py`).
- Middle-school chapter 11 figures (geometric drawing, `mat-dg-*`): tools in `disegno.ts` (the set-square angles; `dallaParte`,
  which picks one of two intersections by the sign of a cross product, so « above » works in y-up and in SVG y-down axes; the
  parallel and the perpendicular through a point, and the perpendicular with compasses only; copying an angle (Euclid I.23); the
  bisector (I.9; with equal openings VDFE is a rhombus); the perpendicular bisector (I.10); the triangle from three sides (I.22,
  reusing `triangoloEsiste` of geometriaEuclidea.ts); the inscribed hexagon stepped round with the compasses (IV.15); dividing a
  segment (VI.9); the tangents from an outside point with the circle on OP; scales « drawing : reality » with areas × k²; the
  views of a solid made of unit cubes (front [x, z], top [x, y], left [y, z]), its visible faces and a painter's order for a
  cavalier view rising to the left; nets: `piegaCubo` rolls a die over the squares, `esaminiESviluppi` finds the 35 free hexominoes
  and the 11 cube nets). Every intersection comes from vec.ts (`circleCircle`, `intersectLines`), the geometry lab's own code.
  12 figures in `figureDisegno.ts`: compass arcs are `arcoPath` pieces centred where the compass point goes; angle labels are
  placed by `segnoAngolo` on the bisector beyond the arc (the built-in 'angolo' text at r + 11 touched its own arc); the solid has
  9 cubes and misses the back-right one, so the top view is an L that cannot be flipped unnoticed (with 10 cubes the top view was
  a full rectangle and a mutant that flipped it escaped); the three views follow the European method, each filled like the faces
  it shows (front `pieno`, top `pienoVerde`, left `pienoOcra`). Keys `mat.dg.*`, 29 of them (asse / médiatrice / Mittelsenkrechte
  / perpendicular bisector, as in the lab; pianta, prospetto, fianco / vue de dessus, de face, de gauche / Grundriss, Aufriss,
  Seitenriss / top, front, side view; German « Zeichendreiecke » for the set squares). Not in `PIANI_CON_RETICOLO`. Checks in
  `tests/disegno.test.cjs` (30 tests): constructions re-derived another way (angles by the dot product, cosine-rule coordinates,
  distances, views by scanning a 3-D grid, visible faces cube by cube, the 11 cube nets written by hand after MathWorld), every
  figure read back from the drawing (ruler ticks every 25 px, set-square angles, arcs centred where the construction says, red
  lines parallel / perpendicular / tangent, views cell by cell, nets that fold and their areas), labels in four languages;
  mutation-tested 69/69 (scratchpad `l2/mutazioni-dg.py`; the first run missed the compass perpendicular without Pythagoras, the
  front face looked at from behind and the unflipped top view, which led to stronger tests and the L-shaped solid; « no cycle
  check in `piegaCubo` » is an equivalent mutant for 6 squares and is documented in the script).
- Exercises may carry two OPTIONAL fields (December 2026, complete physics course): `explanation` (the worked
  steps, shown as « Procedimento: » after a right answer or with the solution, and in the Tutor with the solution) and
  `mistakes` ([{answer, why}]: a typical wrong answer and why it is wrong, shown as « Attenzione: » when the student's
  wrong answer matches it with the same normalisation as `isCorrect`). Pure code in `src/lib/study/spiegazioni.ts`,
  tests in `tests/spiegazioni.test.cjs`; `ExercisesView` and `TutorView` show the lines only when the fields exist,
  so every older exercise looks exactly as before. Labels `lab.explanationLabel` / `lab.mistakeLabel`. The
  calculator button (unchanged calculator) shows in `fisica` as well as `matematica`.
- Complete physics course figures (`fis-p1-*`, `es-fis-p1-*`, one file per part `figureFisicaPN.ts`, keys
  `fis.pN.*`, tests `tests/fisicaPN.test.cjs`): drawn after the centre rule and listed in `controllata`; at most
  400 units wide (the app shrinks a figure to the card, about 330 px on a phone: at 480–500 units the labels fell to
  7 px; a test enforces it). Old figures are reused when they fit (lesson 5 shows the old `fis-unita-si` table).
  Bicycle labels are two lines (part / physics), `BICI.etichette`, each with a leader line from a red dot.
- Canton maps (geography, December 2026, request « Geografia 26 cantoni »): the borders are NOT drawn by hand.
  `scripts/genera-cantoni.py` turns the BFS GEOSTAT / swisstopo generalized boundaries of 2026 (npm package
  swiss-maps 4.7.0, TopoJSON, kept outside the repo) into `src/lib/geometry/cantoniGeo.ts`: shared border pieces
  in LV95 (tenths of a km), each canton and lake a list of rings of pieces (a negative index = the piece reversed),
  so two neighbours always share exactly the same line. Moutier is already in JU (it moved on 1.1.2026). Tools in
  `cantoni.ts` (Douglas–Peucker per piece, areas, neighbours computed from shared pieces, foreign border, union
  outline of a group, `daGradi` = swisstopo WGS84→LV95 formulas, polygon and line clipping, `posaScritta` label
  placer). Places in `cantoniLuoghi.ts` (towns = swisstopo swissNAMES3D settlement points from the api3.geo.admin.ch
  search, checked in the test against GeoNames within 1.5 km; highest points from Wikipedia « List of Swiss cantons
  by elevation », with the heights copied again in the test; foreign GeoNames towns used only to know which country
  a label sits in: a point belongs to a country only if that country's nearest town is at least 1.5 times nearer
  than any other country's). Mutation test (scratchpad `cantoni/mutazioni.py`): 15/15 caught. Figures in
  `figureCantoni.ts`: `gfa-cantoni-regioni` (7 BFS major regions, 9 largest lakes; tolerances 2.2 km / 1 km to stay
  under 12000 characters; sigle positions stored in `SIGLE_PANORAMICA`), `gfa-ct-xx` (26 canton maps: region
  colour, neighbours, lakes on top, capital, towns, highest point, foreign countries, inset, scale, north) and
  `gfa-ct-quiz-xx` (26 quiz maps, one canton red, no text). Where every label goes is NOT computed at app start:
  `scripts/posa-cantoni.cjs` (run after `npm run test:math`, then run test:math again) writes the GENERATED file
  `cantoniPosti.ts` (tolerance per map, inset corner, label positions, leader lines). `tests/cantoni.test.cjs`
  checks data against sources (BFS areas, Büsingen and Campione as the only holes, known neighbours, the 11
  cantons without a foreign border, lake areas) and every map read back from the drawing.
- `chiaro` is fixed white in BOTH themes, while `base` and `tenue` turn light in dark mode, so
  anything base/tenue drawn on a `chiaro` fill disappears in the dark theme. Three roles fix it
  (December 2026, approved by the user), and in the light theme and the printed SVG they have
  exactly the old colours (all 1400 figure × language SVGs were checked byte-identical):
  `inchiostro` (fixed #17171C) and `inchiostroTenue` (fixed light-theme muted) for text and lines
  ON a really white thing (hydrogen atom, clock dial, hazard pictogram, paper, the top face of a
  cube); `sfondo` (= `C.card`, the figure's own background) for masks that hide a wire behind a
  symbol and for plain table cells or "neutral" boxes. `tests/figure.test.cjs` enforces it on every
  figure: nothing base/tenue over `chiaro`, no white mask, inks equal to `theme.tsx` LIGHT values.
- The chemistry figure `chi-velocita` (lesson `chi-velocita-reazione`) was drawn after the
  centre rule, so `controllata` names it and the generic layout checks cover it; the other `chi-`
  figures stay out. Its tests in `tests/chimica.test.cjs` check the drawing against `VELOCITA`
  and `superficieTagliata` (cutting a cube into n pieces per edge multiplies the surface by n,
  and the label says ×n in every language), and that no label covers any ink in any language.
  Its particle arrows (rounded to 0.1) and its sawdust (one path) are drawn lightly because the
  printed SVG must stay under 12000 characters.
- A mutation script rebuilds `.math-build` for every mutant and restores only the source: run
  `npm run test:math` again before rendering or packaging, or the drawings come from the last
  mutant (it happened once: a misplaced legend that was not in the source).
- Figure captions (`didascaliaChiave`) exist in every catalogue but neither `Figura.tsx` nor
  `figureSvg.ts` renders them, in any subject. Showing them would change the figure design:
  pending the user's decision.
- On the web build, figure labels appear in the browser's default serif font, because
  `Figura.tsx` sets no font family (all subjects, seen in December 2026; native not checked).
  Setting one would change every figure's look: pending the user's decision.
- Numbers written in figures are literal text and do not follow the language: they show
  the decimal comma (0,2) everywhere, while the English lessons write 0.2 (and some
  German translations use 0.75, others 0,2). Fixing it means a rule in the shared
  renderers `Figura.tsx` and `figureSvg.ts`, which also touches geometry: pending the
  user's decision.

### Decisions worth keeping
- The official CDPE document "Competenze fondamentali per la matematica" (16 June 2011,
  Italian version) is the source of truth for maths topics. Fetch it with `curl -L`: the
  plain record URL returns a 163-byte HTML redirect, not a PDF.
- Maths lesson `position` values were reordered once to widen the Funzioni block; the old
  values are backed up in `lessons_posizioni_backup`. A maths reorder changes ONLY
  `lessons.position`.
- The Ticino figure of geography lesson 15 is a simplified map TO SCALE: towns and rivers
  are real coordinates (`DATI.ticino`, checked on Wikipedia and GeoNames in December 2026)
  projected by `cartaLocale`; only lake shores are simplified. An earlier hand-drawn schema
  put Lugano east of Bellinzona, which is false. Directions on any geography figure must be
  true, and a test checks them.
- Geography lesson 11 language figure uses bars, not a pie: the BFS main-language shares
  allow several answers and leave out other languages, so they do not add up to 100. The
  figure's two notes say both things.
- History lessons (subject `storia`, 29 lessons) each carry one `[fig:sto-…]` marker; backups of
  the texts before insertion are `storia_backup_figure` and `storia_backup_figure_trad`. Lesson-text
  issues found while drawing, NOT changed (pending the user's go-ahead): lesson 25 says migration
  "reverses after 1945" (Switzerland was a net immigration country from about 1890); lesson 22
  says September 1942 (the closure order was 13 August 1942) and names Pilet-Golaz "according to
  Koller" (usually von Steiger and Rothmund are named); lesson 27 says "comuni" where the late
  ones were cantons (AR 1989, AI 1990). The figures avoid all three claims.
- Chemistry lesson `chi-velocita-reazione` carries `[fig:chi-velocita]` after line 7 (the worked
  example), in all four languages; backups `chimica_backup_velocita` and
  `chimica_backup_velocita_trad`. The German chemistry lessons say « Ausgangsstoff », while the
  shared key `chi.reagenti` (reactions figure) says « Edukte »: `chi-velocita` uses its own key
  `chi.velReagenti` with the lesson's word; the old key was NOT changed (pending the user's go-ahead).
- Informatics lessons (subject `informatica`, 20 lessons) each carry one `[fig:inf-…]` marker;
  backups of the texts before insertion are `informatica_backup_figure` and
  `informatica_backup_figure_trad`. The Italian lesson 10 says "20 euro" where fr/de/en say francs
  (not changed; the figure shows no currency).
- Science lessons (subject `scienze`, 23 lessons) each carry one `[fig:sci-…]` marker, inserted
  after the same line number in all four languages; backups of the texts before insertion are
  `scienze_backup_figure` and `scienze_backup_figure_trad`. Lesson-text issues found while drawing,
  NOT changed (pending the user's go-ahead): `sci-dipendenze` gives the federal ages (16 beer and
  wine, 18 spirits, tobacco, e-cigarettes) but not that Ticino sells no alcohol under 18 (the figure
  says it); the German `sci-vettori-energia` calls a photovoltaic panel « Sonnenkollektor » (a solar
  thermal collector; the figure says « Solarpanel »); the Italian `sci-struttura-terra` opens with
  « Nessuno è mai scavato » (« ha mai scavato »). The rocks figure shows sand → sandstone, as the
  lesson's worked example does, not « sand and clay ».
- Economics lessons (subject `economia`, 19 lessons) each carry one `[fig:eco-…]` marker, after the
  same line number in all four languages; backups `economia_backup_figure` and
  `economia_backup_figure_trad`. Lesson-text issue found, NOT changed: `eco-profitto` counts in euro
  in all four languages while every other economics lesson uses francs (the figure shows numbers only).
- Civics lessons (subject `educazione-civica`, 16 lessons) each carry one `[fig:civ-…]` marker, after
  the same line number in all four languages; backups `civica_backup_figure` and
  `civica_backup_figure_trad`. Lesson-text issues found, NOT changed (pending the user's go-ahead):
  `civ-tribunale-federale` says the Federal Supreme Court sees to it that laws respect the Federal
  Constitution, which does not hold for federal laws (art. 190: federal acts are binding on it); the
  figure avoids the claim and a test guards it in all four languages. The same lesson has a line on
  women's suffrage (1971) that belongs to another topic. `civ-democrazia-diretta` gives 100 000
  signatures without the 18-month deadline (art. 139); the figure adds it, and "(or 8 cantons)" for
  the referendum (art. 141).
- Music lessons (subject `musica`, 17 lessons) each carry one `[fig:mus-…]` marker right after the explanation
  it illustrates, after the same line number in all four languages except `mus-note` in German (line 5
  instead of 4: the German lesson has one more line, about H and B); backups `musica_backup_figure` and
  `musica_backup_figure_trad`. Two lesson-text errors found while drawing were CORRECTED on 11 December 2026
  at the user's request, one sentence each (backup of the five texts before the change:
  `musica_backup_correzioni`): `mus-romanticismo-novecento` listed sound recording among the twentieth-century
  novelties in all four languages, but Edison's phonograph dates from 1877 (Scott's phonautograph, 1857, could
  not play back): the sentence now says that recording, invented at the end of the nineteenth century, spreads
  in the twentieth; the figure still avoids the claim and a test guards every `mus.` word. The French `mus-note`
  said that German writes the notes C, D, E, F, G, A, B, but German writes H for Si: it now says so. Note names,
  interval names and composers' spellings follow each lesson (Händel/Handel, Stravinskij/Stravinsky/
  Strawinsky, Schönberg/Schoenberg).
- Element lessons (December 2026, request « tavola periodica completa »): 16 NEW lessons `chi-el-*` in the
  existing topic « La tavola periodica », positions 23–38, so they appear inside chapter 3 right after lessons
  10–12 without renumbering any old lesson (chapter order = minimum position, lessons by position). One overview,
  one lesson per family with a card per element (identity line generated from `elementi.ts`, then « Che cos'è »
  and « Usi e vita di ogni giorno »; superheavy elements and Fm–Lr have only « Che cos'è », their lessons say they
  have no uses), one review. 118 elements, each in exactly one lesson; 108 exercises per language; curriculum
  rows `tradotta` with lesson_id, lesson_meta with objectives and sources. Swiss facts checked online on
  16 December 2026: nuclear 27.2 % of Swiss electricity production in 2025 (SFOE press release, 18 June 2026);
  10/20 centimes and franc coins cupronickel 75/25 (SNB); iodised salt since 1922 (SAMS); radon worst in the
  Alps, Ticino included, and the Jura (FOPH); Valcambi, PAMP and Argor-Heraeus in the Mendrisiotto. The texts
  were loaded without passing through the chat: a temporary table and a SECURITY DEFINER function guarded by
  the SHA-256 of a random token (migration `elementi_import_temporaneo`), filled from the container through the
  REST API with the public key, checked by md5 against the local copy, copied with one statement, then both
  dropped (`elementi_import_pulizia`). The old 495 lessons, 1485 translations and curriculum kept their md5.
- Liceo maths (December 2026, request « matematica fino al liceo »): chapter « 11. Liceo, 1º anno – Equazioni e
  disequazioni di 2º grado » (fr « Gymnase, 1re année – … », de « 1. Gymnasialjahr – … », en « Upper secondary,
  year 1 – … »), 15 NEW lessons `mat-sg-*` at positions 98–112, after all middle-school chapters, grade « Liceo,
  1º anno », 92 exercises per language, each answer re-computed by a script before loading. Source: Ticino « Piano
  degli studi liceali » of 5 June 2024 (1st year: second-degree equations and inequalities, sign study, rational
  inequalities, the quadratic function). The migration `liceo_anni_scolastici` widened the CHECKs of `curriculum`
  and `lesson_meta` to cycle 1–4 and school_year 1–15 (no row changed): liceo = cycle 4, HarmoS years 12–15; these
  lessons are year 12. Loaded like the element lessons (temporary table and token-guarded function, md5 checked,
  dropped by `secondo_grado_import_pulizia`); old lessons, translations, curriculum and lesson_meta kept their md5.
  The exercise list shows the lesson title in capitals, so a title must not contain a formula with letters
  (« y = ax² » would read « Y = AX² »): the parabola lesson is « La parabola: grafico della funzione di secondo grado ».
  Chapters « 12. Liceo, 1º anno – Altre equazioni e sistemi » (6 lessons, positions 113–118: rational, radical and
  higher-degree equations, linear systems of 2 and 3 equations, systems of inequalities, final test) and « 13. Liceo,
  1º anno – Funzioni » (15 lessons, positions 119–133: definition, domain, graph, zeros and sign, monotonicity,
  injective/surjective/bijective, even/odd, elementary functions, 1/x and √x, absolute value and piecewise,
  translations, stretches and reflections, composition, inverse, final test) were added in December 2026, 130 exercises
  per language, every answer re-computed by `costruisci.py` and accepted by `isCorrect` in its written form. Curriculum
  slots `mat-eq-01..06` (ambito « Altre equazioni e sistemi ») and `mat-fl-01..15` (ambito « Funzioni »), cycle 4,
  year 12, `tradotta`; lesson_meta with objectives and the Piano as source. Loaded the same token-guarded way
  (migrations `liceo_eq_funzioni_import_temporaneo` / `_pulizia`); old lessons (526), translations (1578), curriculum
  (538) and lesson_meta (39) kept their md5. The middle-school lesson « La funzione lineare y = m·x + q » calls mx + q
  « lineare »: the liceo lesson `mat-fl-elementari` says so openly and explains linear (mx) versus affine (mx + q).
  The rest of the 1st-year plan was added on 16–17 December 2026 (request « Completa il 1º anno »), 30 NEW lessons after
  the functions chapter, without renumbering anything: « 14. … Insiemi e logica » (positions 134–141, slots `mat-ins-01..08`,
  ids `mat-ins-*` and `mat-log-*`), « 15. … Potenze, radicali e frazioni algebriche » (142–149, `mat-alg-01..08`), « 16. …
  Statistica descrittiva » (150–153, `mat-sta-01..04`; variance divided by n, the n − 1 version only mentioned; French says
  « effectif » as the middle-school lessons do) and « 17. … Geometria euclidea » (154–163, `mat-geo-01..10`). Topic strings
  per language are in the builder (« Gymnase, 1re année – … », « 1. Gymnasialjahr – … », « Upper secondary, year 1 – … »).
  Naming checked online: « teorema di Talete » / « théorème de Thalès » is the intercept theorem (de « Strahlensatz », en
  « intercept theorem »), while « Satz des Thales » / « Thales's theorem » is the right angle in a semicircle; both lessons
  say so. Euclid: it « primo/secondo teorema di Euclide », fr « théorème d'Euclide » / « théorème de la hauteur », de
  « Kathetensatz » / « Höhensatz ». Every answer was re-computed by `costruisci.py` and accepted by `isCorrect`; loaded the
  same token-guarded way (migrations `liceo_insiemi_…`, `liceo_algebra_…`, `liceo_statistica_…`, `liceo_geometria_import_
  temporaneo` / `_pulizia`), old rows checked by md5 each time. The 1st-year Piano list is now covered; the 2nd year
  (trigonometry) is next.
  2nd year, trigonometry (18 December 2026, request « Trigonometria liceo »): chapters « 18. Liceo, 2º anno – Trigonometria »
  (positions 164–173: radians, sin/cos/tan of an acute angle, solving right triangles, slopes and angles of elevation with
  the Pilatus 48 % and Stoos 110 % records, exact values, unit circle, laws of sines and cosines, problems in space, final
  test) and « 19. Liceo, 2º anno – Funzioni goniometriche » (174–183: tangent, sin² + cos² = 1, related angles, graphs of
  sine, cosine and tangent, a · sin(bx), inverse functions, basic equations, addition and double-angle formulas, final
  test); fr « Gymnase, 2e année – Trigonométrie / Fonctions trigonométriques », de « 2. Gymnasialjahr – Trigonometrie /
  Trigonometrische Funktionen », en « Upper secondary, year 2 – Trigonometry / Trigonometric functions »; grade « Liceo, 2º
  anno », curriculum slots `mat-tr-01..10` and `mat-gn-01..10`, ambito « Trigonometria e goniometria », cycle 4, school
  year 13. 124 exercises per language; `costruisci.py` re-computes every answer in degrees with Python's own math library
  and now also refuses an answer whose number of decimals differs from the rounding the question asks for (« arrotonda al
  centesimo » with 44,7 would mark 44,70 wrong). Lessons say « sin » and note that Italian also writes « sen » (the
  middle-school lesson). `curriculum` has a unique index on (subject_id, lower(title_it)): the first insert failed because
  « Seno, coseno e tangente nel triangolo rettangolo » is the middle-school lesson's title, so the new lesson is « Seno, coseno
  e tangente di un angolo acuto » in all four languages. Loaded with `liceo_trigonometria_import_temporaneo` / `_pulizia`;
  after it: 634 lessons, 1902 translations, 646 curriculum rows, 147 lesson_meta, old rows' md5 unchanged. The test
  account `verifica.lingue@studynova.test` no longer exists, so the browser check rendered the 80 pages from the local copy,
  whose md5 equals the database rows (80/80 pages: one drawing each, no placeholder left, every line shown, no JS error).
  2nd year, exponentials and logarithms (23 December 2026, request « Esponenziali e logaritmi », the Piano field « Funzioni
  esponenziali e logaritmiche »): chapters « 20. Liceo, 2º anno – Funzioni esponenziali » (positions 184–193: real exponents,
  the function aˣ, role of the base, shifts and reflections, compound interest, half-life with caesium-137 and the BAG fact
  that Ticino was the Swiss region most hit by Chernobyl fallout, the number e with Bernoulli 1683 and Euler 1731, equations
  with the same base, inequalities, final test) and « 21. Liceo, 2º anno – Logaritmi » (194–203: definition, laws with the
  slide rule and Napier 1614 / Jost Bürgi of Lichtensteig 1620, common and natural logs and change of base, the log function
  as inverse, domains, exponential equations solved with logs, log equations with rejected candidates, log inequalities,
  logarithmic scales pH / magnitude (Basel 1356 ≈ 6.6, +1 = amplitude ×10, energy ≈ ×32) / decibels (+10 dB ≈ twice as loud,
  two equal sources +3 dB), final test); fr « Gymnase, 2e année – Fonctions exponentielles / Logarithmes », de
  « 2. Gymnasialjahr – Exponentialfunktionen / Logarithmen », en « Upper secondary, year 2 – Exponential functions /
  Logarithms ». Curriculum slots `mat-ex-01..10` and `mat-lg-01..10`, ambito « Funzioni esponenziali e logaritmiche »,
  cycle 4, school year 13, `tradotta`; lesson_meta sources: the Piano, plus BAG, MacTutor, IUPAC Gold Book, canton BS,
  canton FR and BAFU where a lesson quotes them. 124 exercises per language, every answer re-computed by `costruisci.py`
  with Python's math library and accepted by `isCorrect` (also with the other decimal mark and the typographic minus);
  inequality answers are numbers (a bound k, the smallest integer, how many integers), never « x > 2 ». German lessons
  write lg, the others log. Loaded with `liceo_esponenziali_import_temporaneo` / `_pulizia` (no duplicate titles found);
  after it: 654 lessons, 1962 translations, 666 curriculum rows, 167 lesson_meta, old rows' md5 unchanged; browser check
  80/80 pages from the local copy, whose md5 equals the database rows.
  2nd year, vectors and analytic geometry (23 December 2026, request « Vettori e geometria », the Piano field « Geometria:
  vettori e analitica » of the classe seconda, normal and advanced course alike): chapters « 22. Liceo, 2º anno – Vettori »
  (positions 204–213: what a vector is, linking to the physics lesson `fis-forze-vettori`; sum and difference with the
  parallelogram; multiples; components and AB = B − A; length and distance with the LV95 example Lugano–Bellinzona
  √466 ≈ 21.6 km; linear combinations and bases; linear dependence, collinear and coplanar; vectors in space; dot product
  and angle; final test) and « 23. Liceo, 2º anno – Geometria analitica » (214–223: 2×2 determinant and areas; parametric
  line; Cartesian line and normal vector; two lines; point–line distance and angle between lines; equation of a circle
  and completing the square; circle through three points with the perpendicular bisectors « asse » / « médiatrice » /
  « Mittelsenkrechte »; line and circle with chord length; tangents, tangent length from an external point, the circle with
  diameter MQ (an angle in a semicircle is right: in Italian this is NOT « teorema di Talete »), two circles and the radical
  axis; final test); fr « Gymnase, 2e année – Vecteurs / Géométrie analytique », de « 2. Gymnasialjahr – Vektoren /
  Analytische Geometrie », en « Upper secondary, year 2 – Vectors / Analytic geometry ». Curriculum slots `mat-ve-01..10`
  and `mat-ga-01..10`, ambito « Geometria vettoriale e analitica », cycle 4, school year 13, `tradotta`; lesson_meta
  sources: the Piano, plus swisstopo « Schweizer Koordinatensystem » for `mat-ve-modulo`. 124 exercises per language, every
  answer re-computed by `costruisci.py` and accepted by `isCorrect` (3028 trials). Points are written (x; y), in French
  (x ; y). NOTATION: in lesson text a vector is the letter followed by a plain arrow, « v→ », « AB→ » (U+2192), and the
  first lesson says so in all four languages, while the figures draw the arrow above. The combining arrow above a letter
  (U+20D7, « v⃗ ») was used first and rendered as an empty box in the web build although a system font had the glyph:
  never use combining marks in lesson text; the browser check compares text, so look at a screenshot too. The German
  lessons write the discriminant Δ, as the older German lessons do, never D (D is a coefficient of the circle equation).
  Loaded with `liceo_vettori_import_temporaneo` / `_pulizia`, then the arrow fix with `liceo_vettori_frecce_temporaneo` /
  `_pulizia` (only the 80 new rows' body and exercises updated); after it: 674 lessons, 2022 translations, 686 curriculum
  rows, 187 lesson_meta, old rows' md5 unchanged; browser check 80/80 pages. Note from the Piano: in the NORMAL course,
  exponentials and logarithms and the trigonometric functions with their inverses belong to the classe terza; only the
  advanced course (« livello approfondito ») has them in seconda. Chapters 19–21 say « 2º anno » (not changed).
  Still missing from the 2nd-year Piano (checked again on 23.12.2026, after the user had been told wrongly that the year was
  complete): the field « Statistica e probabilità » (random experiment, sample space, algebra of events, the set model of
  probability, combinatorics; Kolmogorov's axioms as a development goal; data, centre and spread, variance, standard
  deviation). The middle-school probability lessons and the 1st-year chapter 16 cover only part of it.
  Covered on 23 December 2026 (request « Probabilità seconda »): chapters « 24. Liceo, 2º anno – Calcolo combinatorio »
  (positions 224–233: multiplication principle, factorial and permutations, permutations with repeated elements, arrangements
  without and with repetition, combinations, binomial coefficient and Pascal's triangle with Yang Hui 1261 / Tartaglia / Khayyam,
  binomial theorem, « which formula? » with two questions (does order matter? can items repeat?), final test with lattice paths)
  and « 25. Liceo, 2º anno – Probabilità » (234–243: random experiment and sample space, algebra of events, Laplace with the
  two-dice mistake 1/11 and a 36-card Jass deck, relative frequency and Jakob Bernoulli's law of large numbers (Ars Conjectandi,
  Basel 1713) with the gambler's fallacy, Kolmogorov's axioms (1933) and the addition rule, probability with combinations
  (Swiss Lotto 1 in 31 474 716 for the jackpot, « only from 18 », exactly 3 right ≈ 0.03, four aces at Jass ≈ 0.002), tree
  diagrams with de Méré's 0.518 / 0.491 and Pascal–Fermat 1654, conditional probability with a rain/late-bus table, independent
  events (mutually exclusive ≠ independent, with and without replacement), final test with an urn of 5 red and 3 blue). Lessons
  241–242 say openly that the Piano puts conditional probability and independence in the advanced course of the 2nd year and in
  the 3rd year of the normal course. fr « Gymnase, 2e année – Combinatoire / Probabilités », de « 2. Gymnasialjahr – Kombinatorik /
  Wahrscheinlichkeitsrechnung », en « Upper secondary, year 2 – Combinatorics / Probability ». Notation: the binomial
  coefficient is C(n, k), in French C(n ; k) (as French writes points (x ; y)); calculator keys nPr and nCr; the complement is
  written in words (non A, nicht A, not A), never with a bar; exponents such as nᵏ and aⁿ⁻ᵏbᵏ and subscripts k₁ render fine in the
  web build (screenshots checked). Probability answers are « k/36: what is k? » counts or rounded decimals, never a fraction
  with « / ». Curriculum slots `mat-cb-01..10` (position − 223) and `mat-pr-01..10` (position − 233), ambito « Statistica e
  probabilità », cycle 4, school year 13, `tradotta`; lesson_meta sources: the Piano, plus de.wikipedia « Pascalsches Dreieck »,
  MacTutor (Laplace, Jacob Bernoulli, Kolmogorov, Pascal), it.wikipedia « Jass » and Swisslos « Swiss Lotto in breve » where a
  lesson quotes them. 124 exercises per language, every answer re-computed by `costruisci.py` (whose checks now accept
  factorials such as « 5! » before French punctuation and English thousands such as « 3,628,800 ») and accepted by `isCorrect`
  (3124 trials). Loaded with `liceo_probabilita_import_temporaneo` / `_pulizia`; after it: 694 lessons, 2082 translations, 706
  curriculum rows, 207 lesson_meta, old rows' md5 unchanged; browser check 80/80 pages. With this the 2nd-year Piano list is
  covered.
  3rd year, analysis (23 December 2026, request « continua con altri lezione », the Piano field « Analisi » of the classe
  terza, which calls the meaning of the limit « uno dei cardini del programma di terza »): chapters « 26. Liceo, 3º anno –
  Successioni e serie » (positions 244–253: what a sequence is, recursion with Fibonacci's rabbits (Liber abaci 1202),
  arithmetic sequences with Gauss's 1 + … + 100 and the Niesen stairway (11 674 steps, 1669 m), geometric sequences, monotonic
  and bounded sequences, the limit of a sequence with the ε-strip, the geometric series with Zeno's Achilles, Archimedes' 4/3
  and 0.999… = 1, convergent and divergent series with Oresme (c. 1350), Jakob Bernoulli (sum of 1/n² below 2) and Euler
  (born in Basel 1707, π²/6 « around 1735 »: MacTutor says 1735 on Euler's page and 1737 on Bernoulli's), completeness of R
  with Dedekind's cuts (Zurich, Polytechnikum, 24 November 1858; published 1872), final test with a bouncing ball, 12 m) and
  « 27. Liceo, 3º anno – Limiti e asintoti » (254–263: the idea of the limit of a function with Cauchy 1821 and Weierstrass,
  limits at infinity and horizontal asymptotes, infinite limits and vertical asymptotes from the left and from the right,
  rules and the indeterminate forms, rational functions at infinity by comparing degrees, 0/0 by factorising (Ruffini) or
  rationalising, continuous functions with the three kinds of discontinuity and Bolzano's zero theorem (1817), oblique
  asymptotes by polynomial division, sin x / x → 1 by the squeeze theorem and (1 + 1/n)ⁿ → e, final test with
  (x² − x − 2)/(x − 1)). fr « Gymnase, 3e année – Suites et séries / Limites et asymptotes », de « 3. Gymnasialjahr – Folgen
  und Reihen / Grenzwerte und Asymptoten », en « Upper secondary, year 3 – Sequences and series / Limits and asymptotes »;
  grade « Liceo, 3º anno ». Names of the squeeze theorem: it « confronto » / « carabinieri », fr « gendarmes », de
  « Einschnürungssatz » / « Sandwichsatz », en « squeeze theorem »; the zero theorem is « théorème des valeurs
  intermédiaires » in French, « Nullstellensatz » in German. French calls the common difference « raison r » (lessons and the
  figure key), the other languages d. Intervals ]a; b[ in it/de, ]a ; b[ in fr, (a, b) in en; limits are written « lim f(x) = L
  per x → x₀ » on one line, one-sided x → 2⁻ / 2⁺. Curriculum slots `mat-su-01..10` (position − 243) and `mat-li-01..10`
  (position − 253), ambito « Analisi », cycle 4, school year 14, `tradotta`; lesson_meta sources: the Piano, plus MacTutor
  (Fibonacci, Gauss, Zeno, Archimedes, Jacob Bernoulli, Euler, Dedekind, Cauchy, Weierstrass, Bolzano), Frutigländer
  8.6.2022 for the Niesen stairway and Kifowit–Stamps « The Harmonic Series Diverges Again and Again » for Oresme, where a
  lesson quotes them. 124 exercises per language, every answer re-computed by `costruisci.py` and accepted by `isCorrect`
  (3088 trials). Loaded with `liceo_analisi_import_temporaneo` / `_pulizia`; after it: 714 lessons, 2142 translations, 726
  curriculum rows, 227 lesson_meta, old rows' md5 unchanged; browser check 80/80 pages (screenshots checked). Still missing
  from the 3rd-year Piano: discrete random variables and space geometry (lines, planes, sphere).
  Covered on 23 December 2026 (request « Random variables », after the analysis chapters): the Piano field « Probabilità e
  statistica » of the classe terza (discrete random variables, distribution, expected value and variance; development:
  estimate a distribution from data and compare it with theory), plus what the advanced course of terza and the normal course
  of quarta add (cumulative distribution function, binomial and other distributions; lessons 266 and 275 say so openly).
  Chapters « 28. Liceo, 3º anno – Variabili aleatorie » (positions 264–273: what a random variable is with three coins,
  distribution of the total of two dice, cumulative distribution function, expected value with Huygens (Paris 1655,
  De ratiociniis in ludo aleae 1657), fair games and roulette (−1/37) with the St Petersburg paradox (Nicolaus Bernoulli's
  letter of 9 September 1713, Daniel Bernoulli 1738), variance and standard deviation, aX + b, sums of independent variables,
  frequencies against probabilities with the seeded die and Jakob Bernoulli's law of large numbers, final test with a school
  fête wheel of fortune, E = 2.375 francs for a 3-franc ticket) and « 29. Liceo, 3º anno – Distribuzioni di probabilità »
  (274–283: Bernoulli trials, the binomial distribution with a 10-question multiple-choice test, its shape and the Galton
  board (Natural Inheritance 1889, de Moivre 13 November 1733), np and np(1 − p) with B(20; 0.3) where μ ± σ holds about
  78 %, « at most » / « at least » with quality control and de Méré, uniform, geometric (the die thrown until a 6), hyper-
  geometric (urn of 10 with 4 red, Swiss Lotto, delegates of a class), Poisson with Bortkiewicz's horse kicks (λ = 0.61,
  predicted 108.7 / 66.3 / 20.2 / 4.1 / 0.6 against 109 / 65 / 22 / 3 / 1), final test « which distribution? »). fr
  « Gymnase, 3e année – Variables aléatoires / Lois de probabilité », de « 3. Gymnasialjahr – Zufallsvariablen / Wahrschein-
  lichkeitsverteilungen », en « Upper secondary, year 3 – Random variables / Probability distributions ». Notation: B(n; p) in
  it/de, B(n ; p) in fr, B(n, p) in en; C(n, k), in French C(n ; k); Var(X) in it/en, V(X) in fr/de; coins T/C (it), F/P (fr,
  face / pile), K/Z (de), H/T (en); e^(−λ) is written as text and explained in the lesson. Curriculum slots `mat-va-01..10`
  (position − 263) and `mat-bi-01..10` (position − 273), ambito « Statistica e probabilità », cycle 4, school year 14,
  `tradotta`; lesson_meta sources: the Piano, plus MacTutor (Huygens, Jacob Bernoulli, De Moivre, Poisson, Bortkiewicz), the
  Stanford Encyclopedia of Philosophy « The St. Petersburg Paradox », en.wikipedia « Roulette » and « Galton board », and the R
  vcd documentation « HorseKicks » where a lesson quotes them. 124 exercises per language, every answer re-computed by
  `costruisci.py` and accepted by `isCorrect` (3160 trials). Loaded with `liceo_variabili_import_temporaneo` / `_pulizia`;
  after it: 734 lessons, 2202 translations, 746 curriculum rows, 247 lesson_meta, old rows' md5 unchanged; browser check
  80/80 pages (screenshots checked). Still missing from the 3rd-year Piano: space geometry (lines, planes, sphere).
  Covered on 23 December 2026 (request « Space geometry »): the Piano field « Geometria: vettori e analitica » of the classe terza
  (vectors by components, vector methods in space, equations of a line, a plane and a sphere; development: cross and triple product,
  3 × 3 determinants, also in the advanced course; the 2nd-year Piano already names the line in space and, as a development goal,
  the plane and the sphere). Chapters « 30. Liceo, 3º anno – Rette e piani nello spazio » (positions 284–293: coordinate planes,
  octants, projections and mirror images, linking to `mat-ve-spazio`; angles and direction cosines; the cross product with
  Hamilton (16 October 1843) and Gibbs (1881, 1884); Sarrus (1798–1861) and the triple product as a volume; the line X = A + t · v
  with Clairaut (1731); two lines on a cube: intersecting, parallel, skew; the plane and its normal; a line and a plane, two
  planes; distance from a plane (Hesse, 1811–1874), foot and mirror image; final test with the tetrahedron O, (6; 0; 0),
  (0; 6; 0), (0; 0; 6)) and « 31. Liceo, 3º anno – La sfera e i problemi nello spazio » (294–303: equation of a sphere; centre and
  radius by completing the square, r² = 0 a point and r² < 0 nothing; point inside, on or outside; cross-section by a plane;
  tangent plane; line and sphere by the discriminant; two spheres and GPS (gps.gov: at least 24 satellites, about 20 200 km up,
  at least four in view; the fourth corrects the clock); the Earth as a sphere with Lugano and Zurich from swisstopo (arc 153.9 km,
  the chord 3.7 m shorter, Lugano's parallel about 27 800 km); perpendicular bisector plane and the sphere through four points;
  final test with x² + y² + z² − 2x + 4y − 4z = 0). fr « Gymnase, 3e année – Droites et plans dans l'espace / La sphère et les
  problèmes dans l'espace », de « 3. Gymnasialjahr – Geraden und Ebenen im Raum / Die Kugel und Aufgaben im Raum », en « Upper
  secondary, year 3 – Lines and planes in space / The sphere and problems in space ». Terms: skew lines « sghembe » /
  « non coplanaires » (also « gauches ») / « windschief » / « skew »; triple product « prodotto misto » / « produit mixte » /
  « Spatprodukt » / « scalar triple product »; bisector plane « piano assiale » / « plan médiateur » / « Mittelnormalebene »
  (mathekurs.ch) / « perpendicular bisector plane ». Curriculum slots `mat-sp-01..10` (position − 283) and `mat-sf-01..10`
  (position − 293), ambito « Geometria vettoriale e analitica », cycle 4, school year 14, `tradotta`; lesson_meta sources: the
  Piano, plus MacTutor (Hamilton, Gibbs, Clairaut, Hesse), fr.wikipedia « Pierre-Frédéric Sarrus », gps.gov « Space Segment »,
  the swisstopo search API and mathekurs.ch where a lesson quotes them. 124 exercises per language, every answer re-computed by
  `costruisci.py` and accepted by `isCorrect` (3020 trials). Loaded with `liceo_spazio_import_temporaneo` / `_pulizia`; after it:
  754 lessons, 2262 translations, 766 curriculum rows, 267 lesson_meta, old rows' md5 unchanged; browser check 80/80 pages
  (screenshots checked). With this every field of the 3rd-year Piano list has lessons (exponentials, logarithms and the
  trigonometric functions were written earlier as the 2nd-year chapters 19–21).
  4th year, the derivative (23 December 2026, request « Liceo 4º anno »; the Piano of the classe quarta, normal course: « the last
  year is characterised by the introduction of differentiation and integration »; fields: continuous functions, the derivative and
  its rules, classical theorems on differentiable functions, the integral and the fundamental theorem; development: l'Hôpital,
  numerical methods for equations, applications to geometry and physics; in probability the discrete random variable and the normal
  distribution). Chapters « 32. Liceo, 4º anno – La derivata » (positions 304–313: from the secant to the tangent with Fermat and
  Leibniz's « Nova Methodus » (Acta Eruditorum, Leipzig 1684); average and instantaneous speed with a falling stone s = 5t² and the
  Swiss motorway limit 120 km/h (ch.ch); the derivative as the limit of the difference quotient, notations f′ (Lagrange, Turin 1736,
  Théorie des fonctions analytiques 1797) and dy/dx; differentiability and corners with |x² − 1|; the derivative function and the
  power rule; product and quotient rules with the area picture and Leibniz's manuscript of 21 November 1675; the chain rule with
  gears; sin, cos, eˣ, ln x; the tangent line and the normal; final test with y = x³ − 2x) and « 33. Liceo, 4º anno – Studio di
  funzione e applicazioni » (314–323: sign of f′ and the sign table; relative and absolute extremes (the box on [0; 4] where 5 is
  reached twice); Rolle (1691) and Lagrange / mean value theorem with 50 km in 20 minutes = 150 km/h; concavity, inflection and the
  second-derivative test with x⁴ − 6x²; full study of x³ − 3x²; a rational function x² / (x − 1) whose minimum (2; 4) lies above its
  maximum (0; 0); optimisation (the open box from a 12 cm sheet, the fence with and without a wall); l'Hôpital's rule, printed in
  1696 but due to Johann Bernoulli of Basel (agreement of 1694, 300 livres a year); Newton's method for √2 and x³ + x − 1 with
  De analysi (1669) and Raphson (1690); final test with x³ − 3x + 2 = (x − 1)² · (x + 2)). fr « Gymnase, 4e année – La dérivée /
  Étude de fonctions et applications », de « 4. Gymnasialjahr – Die Ableitung / Kurvendiskussion und Anwendungen », en « Upper
  secondary, year 4 – The derivative / Curve sketching and applications »; grade « Liceo, 4º anno ». Notation: prime f′ (U+2032)
  and f″ (U+2033), never an apostrophe; tangent intercept q in it/de, p in French, c in English; intervals ]a; b[ (it/de),
  ]a ; b[ (fr), (a, b) (en); German says Hochpunkt / Tiefpunkt / Wendepunkt, links- / rechtsgekrümmt, Regel von de l'Hospital,
  Newton-Verfahren, Horner-Schema; French théorème des accroissements finis, point critique, convexe / concave, règle de L'Hôpital.
  Decimal answers use the existing phrase « Scrivi il numero decimale. » (fr « Écris le nombre décimal. », de « Schreibe die
  Dezimalzahl. », en « Write the decimal number. »). Weierstrass's continuous nowhere-differentiable function was NOT mentioned (the
  source was not checked). Curriculum slots `mat-de-01..10` (position − 303) and `mat-sd-01..10` (position − 313), ambito
  « Analisi », cycle 4, school year 15, `tradotta`; lesson_meta sources: the Piano, plus MacTutor (Fermat, Leibniz, Newton,
  Lagrange, Rolle, de l'Hôpital, Johann Bernoulli), ch.ch and en.wikipedia « Newton's method » where a lesson quotes them. 124
  exercises per language, every answer re-computed by `costruisci.py` and accepted by `isCorrect` (3068 trials). Loaded with
  `liceo_derivate_import_temporaneo` (after it: 774 lessons, 2322 translations, 786 curriculum rows, 287 lesson_meta, old rows'
  md5 unchanged, new texts' md5 equal to the local copy); the cleanup migration `liceo_derivate_import_pulizia` timed out waiting
  for the user's confirmation (the table and function stayed, harmless: RLS without policies, token file deleted) and was applied
  later the same day at the user's request (to_regclass null, 0 functions); browser check 80/80 pages (screenshots checked). Still missing from the 4th-year Piano: the
  integral and the fundamental theorem, and in probability the normal distribution.
  4th year, the integral (23 December 2026, request « Integrali »; the Piano of the classe quarta: « L'integrale. Teorema
  fondamentale », integral definite and indefinite of a continuous function; development: apply the integral to geometry and physics;
  advanced course: integration techniques, numerical integration, arc lengths, which three lessons say openly). Chapters « 34. Liceo,
  4º anno – L'integrale » (positions 324–333: the area problem with lower and upper sums, Archimedes and Cavalieri (1635); the definite
  integral as their common value, ∫ in a Leibniz manuscript of 1675, the word « integral » in print in 1690 (Jakob Bernoulli of Basel,
  Acta Eruditorum), Riemann 1854; signed area and properties; antiderivatives and the indefinite integral; the integral function and
  the fundamental theorem with Barrow (Lectiones geometricae, 1670); F(b) − F(a) and powers; standard integrals; substitution and by
  parts; the trapezium rule with 1/(1 + x²), T₄ ≈ 0.7828 against π/4; final test with Archimedes' quadrature of the parabola, 32/3 =
  2/3 of 16 = 4/3 of 8) and « 35. Liceo, 4º anno – Applicazioni dell'integrale » (334–343: area against integral with sin x on
  [0; 2π]; area between two curves; solids of revolution with Kepler's wine barrels (wedding 1613, Nova stereometria 1615); the
  sphere, with Archimedes' sphere and cylinder on the tomb Cicero found in 75 BC; mean value; distance from speed (s = 5t² of chapter
  32, displacement against distance covered); work of a spring with Hooke (« Of Spring », 1678); arc length; total amount from a flow
  rate and kWh from kW; final test with y = 2x and y = x², area 4/3, volume (64/15) · π). fr « Gymnase, 4e année – L'intégrale /
  Applications de l'intégrale », de « 4. Gymnasialjahr – Das Integral / Anwendungen des Integrals », en « Upper secondary, year 4 –
  The integral / Applications of the integral ». Terms: it primitiva / fr primitive / de Stammfunktion / en antiderivative; fr relation
  de Chasles, théorème fondamental de l'analyse; de Hauptsatz der Differential- und Integralrechnung, Grundintegrale, Trapezregel,
  Rotationskörper, Bogenlänge; en trapezium rule, standard integrals. Lesson text avoids subscripts and superscripts that may lack a
  glyph (ₐ, ᵇ, ₙ, ˣ, ₋): it writes ∫₀², ∫₁⁵ with digit limits, or « the integral of f from a to b » in words. Curriculum slots
  `mat-in-01..10` (position − 323) and `mat-ap-01..10` (position − 333), ambito « Analisi », cycle 4, school year 15, `tradotta`;
  lesson_meta sources: the Piano, plus MacTutor (Archimedes, Cavalieri, Leibniz, Jacob Bernoulli, Riemann, Barrow, Kepler, Hooke)
  where a lesson quotes them. 124 exercises per language, every answer re-computed by `costruisci.py` and accepted by `isCorrect`
  (3088 trials). Loaded with `liceo_integrali_import_temporaneo` / `_pulizia` (cleanup passed first time); after it: 794 lessons, 2382
  translations, 806 curriculum rows, 307 lesson_meta, old rows' md5 unchanged, new texts' md5 equal to the local copy; browser check
  80/80 pages (screenshots checked). Still missing from the 4th-year Piano: in probability, the normal distribution.
  4th year, the normal distribution (23 December 2026, request « Distribuzione normale »; the Piano of the classe quarta, normal
  course: « variabile aleatoria discreta e distribuzione normale », development goal « approssimare una distribuzione binomiale
  mediante la distribuzione normale »; advanced course: continuous random variable, normal and standard normal, the « curva degli
  errori » as an integral function). One chapter of ten, « 36. Liceo, 4º anno – La distribuzione normale » (positions 344–353:
  continuous random variables with the bus wait and P(X = a) = 0; density and distribution function with F′ = f, f = x/2,
  F = x²/4, median √2; expected value and variance by integrals, 4/3 and 2/9, the uniform (a + b)/2 and (b − a)²/12; the normal
  curve, its maximum and its inflections, de Moivre 1733, Gauss 1809, the « curva degli errori » on the German 10-mark note until
  2001; the standard normal and z = (x − μ)/σ with heights N(170; 10) that the lesson calls invented; Φ and its table with
  Φ(−z) = 1 − Φ(z); the 68–95–99.7 rule with 1.96 for exactly 95 %; quantiles and inverse problems; the binomial approximated
  with B(36; 0.5), μ = 18, σ = 3, the continuity correction (0.758 against the exact 0.757), the rule n · p · (1 − p) ≥ 9, de
  Moivre's Latin pamphlet of 13 November 1733 and Laplace's central limit theorem of 1810; test with bottles N(500; 4): 2.28 %
  below 492 ml, 509.3 ml for the top 1 %, μ ≈ 502.3 ml to reject at most 0.5 %). fr « Gymnase, 4e année – La loi normale », de
  « 4. Gymnasialjahr – Die Normalverteilung », en « Upper secondary, year 4 – The normal distribution ». NOTATION: this chapter
  writes N(μ; σ) with the standard deviation (fr N(μ ; σ), en N(μ, σ)) and lesson 347 says that many books write N(μ; σ²) with
  the variance. Terms: fr loi normale centrée réduite, centrer et réduire, correction de continuité, théorème central limite; de
  Standardnormalverteilung, Dichtefunktion, Verteilungsfunktion, Stetigkeitskorrektur, Faustregel, zentraler Grenzwertsatz; en
  z-score, cumulative distribution function, continuity correction, rule of thumb. Exercises give the Φ values and quantiles
  they need (« Sapendo che Φ(2) ≈ 0,9772 », « Usa z ≈ 1,6449 »), so no table is needed; `costruisci.py` rechecks them with
  `math.erf` and `statistics.NormalDist`. 62 exercises per language (6 per lesson, 8 in the test), every answer accepted by
  `isCorrect` (1640 trials). Curriculum slots `mat-no-01..10` (position − 343), ambito « Statistica e probabilità », cycle 4,
  school year 15, `tradotta`; lesson_meta sources: the Piano, plus MacTutor « De Moivre », en.wikipedia « Normal distribution »,
  de.wikipedia « Carl Friedrich Gauß » and « Normalverteilung » and it.wikipedia « Distribuzione normale » where a lesson quotes
  them. Loaded with `liceo_normale_import_temporaneo` / `_pulizia` (cleanup passed first time); after it: 804 lessons, 2412
  translations, 816 curriculum rows, 317 lesson_meta, old rows' md5 unchanged, new texts' md5 equal to the local copy; browser
  check 40/40 pages (screenshots checked). With this every field of the 4th-year Piano list (normal course) has lessons.
- Middle-school maths, chapter « 11. Disegno geometrico » (24 December 2026, request « Disegno geometrico »): its 12 curriculum
  rows `mat-dg-01..12` were the last ones still `da_scrivere` in the whole backlog. Their planned positions 78–89 had gone stale
  after the maths reorder (those numbers now belong to « Piano cartesiano e funzioni » and « Statistica e probabilità »), so the
  lessons sit at positions 65–76: chapter order is the lowest position, so the chapter comes right after « Geometria solida »
  (61–65; position 65 is shared, which is allowed) and before « Piano cartesiano e funzioni » (66), and no lesson was renumbered.
  The 12 rows got status `tradotta`, their lesson_id and the new position (title_it, chapter « 11. Disegno geometrico », topic
  and school years 8–11 unchanged; the liceo chapter « 11. Liceo, 1º anno – … » also starts with 11, but the app shows topics,
  not chapter strings). Lessons: the instruments; parallels and perpendiculars with set squares; constructing and copying an
  angle; the bisector; the perpendicular bisector (« asse », also « mediatrice » as the lab says); the triangle from three sides
  and the triangle inequality; the inscribed regular hexagon; dividing a segment with Thales (fr Thalès, de Strahlensatz, en
  intercept theorem); tangents from a point (Pythagoras, √91 ≈ 9.5); drawing to scale (1:100, 5:1, areas × 4, the swisstopo
  1:25 000 map in 247 sheets, linking the geography lesson `geo-carte-scale` by its title in each language); orthographic views
  (Monge, Géométrie descriptive 1799, European method); nets (11 cube nets, Euler F + V − S = 2, Dürer 1525). Three lessons point
  to the geometry lab (Strumenti → Geometria → Costruzioni), whose constructions use the same steps. Topic strings: it « Disegno
  geometrico », fr « Dessin géométrique », de « Geometrisches Zeichnen », en « Geometric drawing »; grade « Licenza scuola media »;
  lesson_meta cycle 3, school year from the curriculum row, ambito « Geometria », sources: the Ticino Piano (MAT.III.14, III.6,
  III.17) and the CDPE basic competences, plus Euclid (D. E. Joyce, Clark University), MacTutor « Monge », en.wikipedia
  « Multiview orthographic projection », MathWorld « Net » and swisstopo « National Maps » where a lesson quotes them. 72
  exercises per language (6 per lesson), every answer re-computed by `costruisci.py` and accepted by `isCorrect` (1756 trials).
  Loaded with `disegno_geometrico_import_temporaneo` / `_pulizia` (cleanup passed first time); after it: 816 lessons, 2448
  translations, 816 curriculum rows with none left `da_scrivere`, 329 lesson_meta, every other row's md5 unchanged, new texts'
  md5 equal to the local copy; browser check 48/48 pages (screenshots checked).
- Complete physics course (request of 24 December 2026: 12 parts, 194 topics, 35 activities per lesson, four
  languages). The state of the work, the topic list, the sources and the open questions live in
  `PHYSICS_PROGRESS.md` at the repository root: read it first and update it after every block. The 26 old physics
  lessons (positions 1–26) are never changed; the course follows as new chapters « Parte N – … » (fr « Partie N »,
  de « Teil N », en « Part N »), lessons `fis-pN-kk-name` at positions 100·N + k, the part review at 100·N + 90,
  chapter « (7+N). Parte N – … », grade « Licenza scuola media » for part 1, curriculum slot = lesson id (cycle 3,
  year 8 for part 1, ambito = the part's topic), lesson_meta with objectives and sources. The 35 activities are 5
  guided, 10 easy, 10 intermediate, 5 advanced, 5 final check; the scratchpad builder `fis/costruisci_fis.py` adds
  the level label in each language and rechecks every answer in Python. Answers stay digits or accent-free words:
  multiple choice as numbered options, yes/no as « 1 = yes, 2 = no » (an Italian « sì » with its accent would be
  marked wrong), true/false as vero / vrai / richtig / true. Formulas with letters are written « v = d : t » in the
  text (÷ in English) and drawn stacked in the figures; German lessons say that many books write v = s : t. Part 1
  lessons 1–5 (positions 101–105) were loaded on 24 December 2026 with `fisica_p1a_import_temporaneo` /
  `_aggiorna` / `_pulizia`. A first web search gave « 55,5 % of Swiss electricity from hydropower in 2025 »: no
  official source confirmed it, so the lesson uses the SFOE release of 4 May 2026 (about 58.5 %, ten-year average;
  Valais 28.1 %, Graubünden 21.4 %, Ticino 3485 GWh/a). Open questions for the user (in PHYSICS_PROGRESS.md): a
  chapter filter in the Exercises tab before the course reaches thousands of exercises, a printable PDF per part,
  real photographs and animations.
  Lessons 6–10 (positions 106–110: SI, units, prefixes, conversions, powers of 10) were loaded the same day with
  `fisica_p1b_import_temporaneo` / `_pulizia`; their figure data are `DATI_P1B` in `figureFisicaP1.ts`. Answers stay
  below 10 000 (a student may type « 10 000 » with a space, which `isCorrect` keeps): ask for « how many million km » or
  for the exponent of 10 instead. Since 4 June 2026 (SI Brochure 9th ed., version 4.01) the BIPM says non-SI units
  (litre, tonne, hour, hectare…) have NO special status in the SI: the old phrase « accepted for use with the SI » is
  gone, and lessons must say « widely used units that are not part of the SI ». The degree Celsius IS an SI unit.
  Lessons 11–15 (positions 111–115: scientific notation, formulas, solving for an unknown, measuring instruments,
  measurement errors) were loaded the same day with `fisica_p1c_import_temporaneo` / `_pulizia`; their figure data are
  `DATI_P1C` and `BILANCIA` in `figureFisicaP1.ts`. The jumping decimal mark of `fis-p1-notazione` is the key
  `fis.p1.virgola` (comma in it/fr, point in de/en), so it always matches « 3,4 » / « 3.4 » in the same figure.
  Terms used: portata / sensibilità (fr portée / sensibilité, de Messbereich / Auflösung, en range / resolution);
  errore assoluto = (max − min) : 2 (fr incertitude absolue, de absoluter Fehler, en absolute uncertainty);
  precise / accurate (fr précises / justes, de präzise / richtig). The italic-quantity / upright-unit rule is cited
  from NIST SP 811 (2008, § 10.1), NOT from the NIST page « Writing with SI Units », which does not state it.
  Lessons 16–20 (positions 116–120: significant figures, direct and inverse proportion, tables and graphs, reading a
  graph, the scientific method) were loaded the same day with `fisica_p1d_import_temporaneo` / `_pulizia`; their figure
  data are `DATI_P1D`, `TRATTI_MOTO` and `METODO` in `figureFisicaP1.ts`, with the helpers `cifreSignificative`,
  `periodoPendolo` (2π · √(l : g), g = 9.81) and `tabella`. The graph figures use `piano` (corpo-11 axis numbers, so
  integer ticks only) with margins set BY HAND (`margine: { sx, dx }`): with the default margins the axis names flipped
  over the arrows; `griglia: false` where labels sit inside the plot, because the outline test counts grid lines. Only the
  tea exercise figure `es-fis-p1-grafico-te` keeps the grid. The scratchpad builder `costruisci_fis.py` now accepts a
  typical mistake with the same value as the answer but a different number of decimals (« 9 » for « 9,0 »), since
  `isCorrect` compares strings. Pendulum numbers in the lesson are recomputed: 25 cm ≈ 1.0 s, 1 m ≈ 2.0 s, 2.25 m ≈ 3.0 s.
  The part 1 review `fis-p1-90-ripasso` (position 190) was loaded the same day with `fisica_p1e_import_temporaneo` /
  `_pulizia`: map of six blocks (new figure `fis-p1-mappa`, data `MAPPA`, keys `fis.p1.b*`, `fis.p1.lez*`), a summary per
  block, formula sheet, units, a two-line glossary, a worked example using four blocks and a 35-question test that reuses
  the exercise figures of lessons 4, 7, 14 and 19; it brings no new facts, and its 13 sources are copied from the lessons
  it restates. IMPORTANT: `lessons.body` has a CHECK of at most 8000 characters (`lessons_body_check`; the translations
  table has none). The first insert of the review (8944 characters) was refused and wrote nothing; the builder
  `costruisci_fis.py` now refuses any body over 8000 in every language. After `apply_migration` creates the temporary
  function, PostgREST may answer 404 PGRST202 for a few seconds until its schema cache reloads: wait and send again.
  Part 2 « La materia e le sue proprietà » (fr « Partie 2 – La matière et ses propriétés », de « Teil 2 – Die Materie
  und ihre Eigenschaften », en « Part 2 – Matter and its properties »), curriculum school year 9 like the old density
  lesson: lessons 1–5 (positions 201–205: matter and atoms, mass, volume, density, mass and weight) were loaded on
  24 December 2026 with `fisica_p2a_import_temporaneo` / `_pulizia`; figures in `figureFisicaP2.ts` (data `DATI_P2`,
  keys `fis.p2.*`, test `tests/fisicaP2.test.cjs`, prefixes `fis-p2-` / `es-fis-p2-` in `controllata`). French says
  « masse volumique » (as the old lesson), German « Gewichtskraft » with symbol G, English W; the weight lesson uses
  g = 9.81 N/kg and quotes the old lesson « La forza peso » (10 N/kg for quick sums) by its title in each language. Old
  lesson position 14 is « La pressione nei liquidi », so topic 11 of part 2 needs a different title (curriculum has a
  unique index on subject and lower(title_it)).
  Part 2 lessons 6–10 (positions 206–210: states of matter, solids/liquids/gases, changes of state, temperature and heat,
  pressure) were loaded on 25 December 2026 with `fisica_p2b_import_temporaneo` / `_pulizia`; figures `fis-p2-stati`,
  `-siringhe`, `-passaggi`, `-scale`, `-mattone` (data `DATI_P2B`). The six changes of state use the chemistry lesson's
  words (fr « condensation solide », de « Resublimieren », en « deposition »). The chemistry diagram `chi-passaggi` was
  NOT reused because its French labels sit on its arrows (it belongs to an existing lesson, so it stays as it is);
  lesson 208 reuses only `chi-curva-riscaldamento`.
  Part 2 lessons 11–15 (positions 211–215: pressure and depth in liquids, Pascal, Stevin, Archimedes, floating) were
  loaded on 25 December 2026 with `fisica_p2c_import_temporaneo` / `_pulizia`; figures `fis-p2-direzioni`, `-torchio`,
  `-stevino`, `-archimede`, `-galleggia` (data `DATI_P2C`). Topic 211 is titled « Pressione e profondità nei liquidi »
  because the old lesson at position 14 is « La pressione nei liquidi ». The upthrust is written Fₐ = ρₗ · V · g in all
  four languages (these subscripts render in the web build); the crown story is told as a story (OpenStax tells it,
  MacTutor does not). The exercises of 211–215 were written once with one shared answer in the scratchpad helper
  `fis/esercizi_comuni.py`, which builds the four language tuples, so answers and typical mistakes match by construction.
  The part 2 review `fis-p2-90-ripasso` (position 290, 25 December 2026, migration `fisica_p2d_import_temporaneo`) mirrors the
  part 1 review: map `fis-p2-mappa` (`MAPPA_P2`, side boxes 176 wide because the French and German block names are long), a
  summary per block, formula sheet, units, glossary, a worked example joining four blocks and a 35-question test; no new facts,
  its 23 sources are the distinct sources of lessons 201–215. Its cleanup migration `fisica_p2d_import_pulizia` timed out
  the first time waiting for the user's confirmation and was applied later the same day at the user's request (to_regclass
  null, 0 functions). Part 2 is complete.
  Part 3 « Cinematica: lo studio del movimento » (fr « Partie 3 – Cinématique : l'étude du mouvement », de « Teil 3 –
  Kinematik: die Lehre von der Bewegung », en « Part 3 – Kinematics: the study of motion »), curriculum school year 8 like
  the old motion lessons (« Velocità media », « Moto rettilineo uniforme e grafici », « L'accelerazione »): lessons 1–5
  (positions 301–305: what motion is, frame of reference, position, path, distance travelled) were loaded on 25 December
  2026 with `fisica_p3a_import_temporaneo` / `_pulizia` (cleanup passed first time); figures in `figureFisicaP3.ts` (data
  `DATI_P3A`, keys `fis.p3.*`, test `tests/fisicaP3.test.cjs`, prefixes `fis-p3-` / `es-fis-p3-` in `controllata`).
  French says « référentiel », German « Bezugssystem » and « Bahn », English « frame of reference » and « path ». The
  distance travelled is d in all four languages (v = d : t); it and de say many books write s. Earth speeds (about
  1674 km/h at the equator, 1160 km/h in Lugano) are computed from the NASA Earth Fact Sheet and the lesson says so. The
  scratchpad builder now compares true/false typical mistakes across languages (vero = vrai = richtig = true).
  Part 3 lessons 6–10 (positions 306–310: displacement, time, speed and velocity, the average speed of a journey,
  instantaneous speed) were loaded on 25 December 2026 with `fisica_p3b_import_temporaneo` / `_pulizia` (cleanup passed
  first time); figures `fis-p3-spostamento`, `-tempo`, `-velocita`, `-media`, `-tachimetro` (data `DATI_P3B`). Topic 9 is
  titled « La velocità media di un viaggio » (fr « La vitesse moyenne d'un trajet », de « Die mittlere Geschwindigkeit
  einer Fahrt », en « The average speed of a journey ») because the old lesson at position 3 is « Velocità media »; topics
  13 and 17 need new titles too (old « Moto rettilineo uniforme e grafici », « L'accelerazione »). Velocity is « velocità
  vettoriale » / « vecteur vitesse » / « Geschwindigkeitsvektor » / « velocity », speed « velocità scalare » / « Betrag » /
  « speed ». The Swiss limits 120 / 100 / 80 / 50 km/h come from ch.ch. Times of day in questions: 9:40 (it, en), 9 h 40
  (fr), 9.40 Uhr (de).
  Part 3 lessons 11–15 (positions 311–315: km/h → m/s, m/s → km/h, uniform straight-line motion « Il moto rettilineo
  uniforme », the position-time equation « La legge oraria del moto uniforme », position-time graphs « I grafici
  spazio-tempo ») were loaded on 25 December 2026 with `fisica_p3c_import_temporaneo` / `_pulizia` (cleanup passed first
  time); figures `fis-p3-kmh`, `-scala`, `-uniforme`, `-legge`, `-grafico` (data `DATI_P3C`; the graph uses `piano`, now
  imported by `figureFisicaP3.ts`). The equation is x = x₀ + v · t in all four languages (legge oraria / équation horaire /
  Zeit-Ort-Gesetz / position-time equation); German says « Zeit-Ort-Diagramm » as LEIFIphysik does. Multiplication is ·
  in English too.
  Part 3 lessons 16–20 (positions 316–320: uniformly accelerated motion, « L'accelerazione e la frenata », free fall, the
  vertical throw, uniform circular motion) were loaded on 25 December 2026 with `fisica_p3d_import_temporaneo` / `_pulizia`
  (cleanup passed first time; after it: 873 lessons, 2619 translations, 873 curriculum rows, 386 lesson_meta); figures
  `fis-p3-accelerato`, `-vt`, `-caduta`, `-lancio`, `-circolare` (data `DATI_P3D`). Topic 17 is « L'accelerazione e la
  frenata » (fr « L'accélération et le freinage », de « Beschleunigen und Bremsen », en « Speeding up and braking ») because
  the old lesson at position 5 is « L'accelerazione »; all five new lessons cite it by its title in each language. Free fall
  counts downwards as positive with g ≈ 10 m/s² for quick sums; the vertical throw counts upwards as positive, as OpenStax
  does (a = −g). Negative answers are written with their sign (« −6 ») and the question says so. The velocity-time graph
  `fis-p3-vt` uses `piano` with `margine: { sx: 74 }`: with 62 the y-axis name « v (m/s) » crossed the axis (piano.ts not
  changed). The value of g on the Moon is not given anywhere (not verified). The circle figure has v = π m/s exactly, so the
  lesson writes a = π² : 4 ≈ 2.47 m/s² (3.14² : 4 would give 2.46).
  The part 3 review `fis-p3-90-ripasso` (position 390, 25 December 2026, migrations `fisica_p3e_import_temporaneo` / `_pulizia`,
  cleanup passed first time; after it: 874 lessons, 2622 translations, 874 curriculum rows, 387 lesson_meta) mirrors the part 1
  and 2 reviews: map `fis-p3-mappa` (`MAPPA_P3`, six blocks: 1–5, 6–10, 11–15, 16–17, 18–19, 20), a summary per block, formula
  sheet, units, glossary, a worked example joining four blocks and a 35-question test; questions on reused figures ask one step
  beyond what the figure already writes. No new facts: its 27 sources are the distinct pages cited by lessons 301–320 (distinct by
  URL, first description kept). Part 3 is complete. Next: part 4 « Dinamica » (positions 401–420, review 490); the old lessons
  « Che cos'è una forza », « La forza peso », « Seconda legge di Newton », « Prima e terza legge di Newton » hold the natural
  titles, so new lessons need different ones.
  Part 4 « Dinamica: le forze e il movimento » (fr « Partie 4 – Dynamique : les forces et le mouvement », de « Teil 4 – Dynamik:
  die Kräfte und die Bewegung », en « Part 4 – Dynamics: forces and motion »), curriculum school year 9 like the old Newton
  lessons: lessons 1–5 (positions 401–405: « Che cos'è la dinamica? », « Le forze: spinte e trazioni », « Gli effetti delle
  forze », « Forze di contatto e forze a distanza », « Il peso, una forza verso il centro della Terra ») were loaded on 25 December
  2026 with `fisica_p4a_import_temporaneo` / `_pulizia` (cleanup passed first time; after it: 879 lessons, 2637 translations, 879
  curriculum rows, 392 lesson_meta); figures in `figureFisicaP4.ts` (data `DATI_P4A`, keys `fis.p4.*`, test
  `tests/fisicaP4.test.cjs`, prefixes `fis-p4-` / `es-fis-p4-` in `controllata`; the magnet is drawn in the file because the old
  `magnete` helper of `fisica.ts` places N and S by the baseline rule). Topics 2 and 5 have new titles because the old lessons at
  positions 6 and 7 hold « Che cos'è una forza » and « La forza peso »; every new lesson quotes the old ones by title in each
  language. Terms: direzione / verso = direction / sens = Wirkungslinie / Richtung = line of action / direction; punto di
  applicazione = point d'application = Angriffspunkt = point of application; dinamometro = dynamomètre = Kraftmesser = spring
  balance (newton meter); weight symbol P (it, fr), G (de), W (en), as in part 2. The weight lesson's figure puts Lugano at 46°
  (swisstopo 46.008°) on a cross-section of the Earth with every weight arrow aimed at the centre. Lesson 406 must add something
  to part 2's « Differenza tra massa e peso » and to lesson 405, and topic 9 cannot be titled « L'attrito » (old lesson 10).
  Part 4 lessons 6–10 (positions 406–410: « Massa e peso: l'inerzia e l'attrazione della Terra », « La forza elastica », « La legge
  di Hooke », « La forza di attrito », « La forza normale ») were loaded on 25 December 2026 with `fisica_p4b_import_temporaneo`
  (after it: 884 lessons, 2652 translations, 884 curriculum rows, 397 lesson_meta, old rows' md5 unchanged); the cleanup migration
  `fisica_p4b_import_pulizia` timed out waiting for the user's confirmation and was applied later the same day at the user's
  request (to_regclass null, 0 functions). Figures `fis-p4-inerzia` (no normal force: it comes
  in lesson 410), `-elastica`, `-hooke`, `-attrito`, `-normale` (data `DATI_P4B`, helper `legenda`; the graphs use `piano`, and
  their test reads the scale back from the axis numbers at a tenth of a unit). Symbols: spring constant k, D in German (LEIFIphysik);
  normal force Fₙ in all four languages, because OpenStax warns that N (normal force) and N (newton) get confused; coefficients
  μs/μd (it, fr), μH/μG (de), μs/μk (en). Lesson 408 says that part 1 (lesson 17) computed Δl : F = 2 cm per newton, while Hooke's
  constant is F : Δl. The old lesson « L'attrito » is cited by title in each language (Le frottement, Die Reibung, Friction).
  Part 4 lessons 11–15 (positions 411–415: « Le forze equilibrate », « Il primo principio della dinamica », « Il secondo principio
  della dinamica », « Il terzo principio della dinamica: azione e reazione », « Le tre leggi della dinamica »; fr « Les forces
  équilibrées », « Le principe d'inertie », « Le principe fondamental de la dynamique », « Le principe des actions réciproques », « Les
  trois lois de Newton »; de « Das Kräftegleichgewicht », « Das Trägheitsprinzip », « Das Aktionsprinzip », « Das
  Wechselwirkungsprinzip », « Die drei Newtonschen Gesetze »; en « Balanced forces », « The first law of motion: inertia », « The second
  law of motion », « The third law of motion: action and reaction », « Newton's three laws of motion ») were loaded on 25 December 2026
  with `fisica_p4c_import_temporaneo` / `_pulizia` (cleanup passed first time; after it: 889 lessons, 2667 translations, 889 curriculum
  rows, 402 lesson_meta, old rows' md5 unchanged). Figures `fis-p4-equilibrio`, `-ghiaccio`, `-secondo`, `-terzo`, `-leggi` (data
  `DATI_P4C`). They quote the old « Seconda legge di Newton » and « Prima e terza legge di Newton » by title and add: Newton's laws as
  printed in the Principia (1687, MacTutor; quoted word for word in English from the 1846 translation on Wikisource, translated by us
  in it/fr/de), LEIFIphysik's « Reactio muss, Gleichgewicht kann sein » (weight and normal force are balanced, not an action-reaction
  pair) and OpenStax 4.6's four-step method with the free-body diagram (« diagramma di corpo libero », « diagramme du corps isolé »,
  « Freikörperbild »). Section numbers such as « 4.1 » are refused by the builder in it/fr (decimal point), so lessons write
  « capitolo 4, esempio 1 ». After loading, one awkward French sentence of 412 (air hockey) was corrected in the database with a
  single replace, checked by md5 against the local copy.
  Part 4 lessons 16–20 (positions 416–420: « La risultante di più forze », « L'equilibrio dei corpi: baricentro e stabilità », « Il
  piano inclinato », « La forza centripeta », « Applicazioni delle leggi di Newton »; de « Die Addition von Kräften », « Das Gleichgewicht
  der Körper: Schwerpunkt und Stabilität », « Die schiefe Ebene », « Die Zentripetalkraft », « Anwendungen der Newtonschen Gesetze »; en
  « The resultant of several forces », « Balance of objects: centre of gravity and stability », « The inclined plane », « Centripetal
  force », « Applying Newton's laws ») were loaded on 25 December 2026 with `fisica_p4d_import_temporaneo` / `_pulizia` (cleanup passed
  first time; after it: 894 lessons, 2682 translations, 894 curriculum rows, 407 lesson_meta, old rows' md5 unchanged). Figures
  `fis-p4-risultante`, `-stabilita`, `-piano`, `-centripeta`, `-ascensore` (data `DATI_P4D`). Inclined-plane components are written
  F∥ = P · h : l and F⊥ = Fₙ = P · b : l (G in German, W and ÷ in English), German Hangabtriebskraft / Normalkomponente as LEIFIphysik.
  The three equilibria are stabile / instabile / indifferente (fr stable / instable / indifférent, de stabil / labil / indifferent, en
  stable / unstable / neutral). Lesson 419 cites part 3 lesson 20 by title and calls the centripetal force a ROLE of a real force
  (string, friction, gravity), never an extra arrow. Lesson 420's scale in a lift reads the normal force; what counts is the direction
  of the acceleration, not of the motion. RULE learned here: before loading, re-read in full every page a lesson attributes a fact to;
  a page seen only as a search excerpt is not a read source. Doing so changed three sentences (Julia's SLEDGE weighs 50 N and LEIFI does
  not print the 25 N; OpenStax's wall experiment uses heels, back and head and asks a question; OpenStax gives the footballer's mass).
  The part 4 review `fis-p4-90-ripasso` (position 490, 25 December 2026, migrations `fisica_p4e_import_temporaneo` / `_pulizia`, cleanup
  passed first time; after it: 895 lessons, 2685 translations, 895 curriculum rows, 408 lesson_meta, old rows' md5 unchanged) mirrors the
  part 1–3 reviews: map `fis-p4-mappa` (`MAPPA_P4`, six blocks 1–5, 6–10, 11–15, 16–17, 18–19, 20; block names at most 24 characters in
  every language so they fit the 176-wide boxes), a summary per block, formula sheet, units, glossary, a worked example joining four
  blocks and a 35-question test; no new facts, its 34 sources are the distinct pages cited by lessons 401–420 (distinct by URL, the
  first lesson's description, in order of first appearance). The first draft was over 8000 characters in it/fr/de: the same repeated
  sentences were cut in all four languages. Part 4 is complete. Next: part 5 « Lavoro, energia e potenza » (positions 501–515, review
  590); the old lessons « Le leve », « Energia cinetica ed energia potenziale », « La conservazione dell'energia » and « Lavoro e
  potenza » hold the natural titles, so new lessons need different ones.
  Part 5 « Lavoro, energia e potenza » (fr « Partie 5 – Travail, énergie et puissance », de « Teil 5 – Arbeit, Energie und Leistung »,
  en « Part 5 – Work, energy and power »), curriculum school year 10 like the old energy lessons: lessons 1–5 (positions 501–505: « Che
  cos'è il lavoro in fisica? », « Forza e spostamento », « L'energia », « L'energia cinetica », « L'energia potenziale gravitazionale »;
  de « Was ist Arbeit in der Physik? », « Kraft und Weg », « Die Energie », « Die Bewegungsenergie », « Die Lageenergie »; fr « … de
  pesanteur », en « Gravitational potential energy ») were loaded on 26 December 2026 with `fisica_p5a_import_temporaneo` / `_pulizia`
  (cleanup passed first time; after it: 900 lessons, 2700 translations, 900 curriculum rows, 413 lesson_meta, old rows' md5 unchanged).
  Figures in the NEW file `figureFisicaP5.ts` (data `DATI_P5A`, keys `fis.p5.*`, test `tests/fisicaP5.test.cjs`, prefixes `fis-p5-` /
  `es-fis-p5-` in `controllata`): `fis-p5-lavoro`, `-angolo`, `-energie` (a powers-of-ten scale with OpenStax table 7.1 values),
  `-cinetica`, `-potenziale`. Symbols follow the old lessons: work L in Italian and W elsewhere; Ec / Ekin / Ek and Ep / Epot. Work of a
  slanting force uses the part 4 decomposition (F∥), not the cosine; negative work answers carry their sign (« -30 », the question
  says so). Sources: OpenStax College Physics 2e 7.1, 7.2, 7.3, 7.6, read in full; LEIFIphysik could not be read this time (403), so
  it is not cited. In it/fr lesson text a section or table number is written « capitolo 7, figura 2 », because the builder refuses
  « 7.2 » (decimal point). A rounding such as round(19.15, 1) gives 19.1 in Python: ask for the exact decimal (« Scrivi il numero
  decimale ») when the value ends in 5.
  Part 5 lessons 6–10 (positions 506–510: « L'energia potenziale elastica », « L'energia meccanica », « Il principio di conservazione
  dell'energia », « Le trasformazioni dell'energia », « La potenza »; de « Die Spannenergie », « Die mechanische Energie », « Der
  Energieerhaltungssatz », « Die Umwandlungen der Energie », « Die Leistung »; en « Elastic potential energy », « Mechanical energy », « The
  law of conservation of energy », « Energy transformations », « Power ») were loaded on 26 December 2026 with
  `fisica_p5b_import_temporaneo` / `_pulizia` (cleanup passed first time; after it: 905 lessons, 2715 translations, 905 curriculum rows, 418
  lesson_meta, old rows' md5 unchanged). Figures `fis-p5-elastica`, `-meccanica`, `-scivolo`, `-trasformazioni`, `-potenza` (data
  `DATI_P5B`). Elastic energy Ee = ½ · k · Δl² (German Espann with D); thermal energy from friction = attrito · s; efficiency = useful energy
  : energy received (rendimento / rendement / Wirkungsgrad / efficiency, introduced in 509, so topic 511 « Il rendimento » must add to it);
  1 kWh = 3 600 000 J; 1 hp = 746 W is quoted as OpenStax's unit (the European metric horsepower was not checked and is not mentioned).
  Sources: OpenStax 7.3–7.7 read in full and re-read before loading, plus the SFOE release of 4.5.2026, which says « produzione media
  attesa » and « media decennale »: the first draft had dropped both and was corrected. On this day an SQL query with a quoted title list
  (« 'l''energia …' ») and `like any (array[…])` came back « Bad Gateway » twice; the same checks written with `left(id, 10) not in (…)`
  passed. Next: topics 11–15 (rendimento, macchine semplici, leve, carrucole, piano inclinato); « Le leve » (old lesson) and « Il piano
  inclinato » (part 4, lesson 418) already hold those Italian titles.
  Part 5 lessons 11–15 (positions 511–515: « Il rendimento », « Le macchine semplici », « La leva e il momento di una forza », « Le
  carrucole », « Il piano inclinato come macchina semplice »; de « Der Wirkungsgrad », « Die einfachen Maschinen », « Der Hebel und das
  Drehmoment », « Rollen und Flaschenzüge », « Die schiefe Ebene als einfache Maschine ») were loaded on 30 December 2026 (after it: 910
  lessons, 2730 translations, 910 curriculum rows, 423 lesson_meta, old rows' md5 unchanged). Figures `fis-p5-flusso`, `-macchine`,
  `-leva`, `-carrucole`, `-rampa` (data `DATI_P5C`). Terms: vantaggio meccanico VM = F resistente : F motrice (fr AM, de « mechanischer
  Vorteil » = Last : Kraft, en MA = load ÷ effort); moment M = F · b (fr M = F · d, de Drehmoment M = F · r, en M = F · d, OpenStax
  « torque »); pulleys: count the ropes attached to the moving part, F = P : n, rope = n · h. The it/fr lesson 513 warns that the old
  « Le leve » / « Les leviers » calls the effort « potenza » / « puissance », which is not the power in watts. Re-reading the sources
  before loading corrected two attributions: OpenStax Physics 9.3 never says « six simple machines » (it treats inclined plane and
  wedge as two forms of one machine), and its 5 m × 2 m ramp exercise gives no answer. LESSON LEARNED: on 26.12 the session's cloud
  container was replaced before the block was committed, and the figures, words, tests, lesson 511 and every scratchpad tool were
  lost. Since then: commit and push each piece as soon as it passes its checks, and load each finished lesson at once into the
  token-guarded staging table (`fisica_p5c_import`, function `carica_import_fisica` that replaces rows by id), which survives a
  container change; the final insert copies from it. The browser check renders the real web build with a fake session and the
  database answers served from the local copy (`page.route`), because lessons are readable only by logged-in users and the test
  account no longer exists. The private `.env` was recreated from the Supabase connection (publishable key, never printed or
  committed; `.gitignore` covers it).
  The part 5 review `fis-p5-90-ripasso` (position 590, 30 December 2026, migrations `fisica_p5d_import_temporaneo` / `_pulizia`, cleanup
  passed first time; after it: 911 lessons, 2733 translations, 911 curriculum rows, 424 lesson_meta, old rows' md5 unchanged) mirrors the
  part 1–4 reviews: map `fis-p5-mappa` (`MAPPA_P5`, six blocks 1–2, 3–6, 7–9, 10–11, 12–13, 14–15), 28 body lines, a 35-question test
  whose guided questions reuse lesson figures; no new facts, its 13 sources are the distinct pages cited by lessons 501–515. The scratchpad
  builder accepts a `ripasso` flag (28 lines, map on line 5). Part 5 is complete. Next: part 6 « Termologia e termodinamica » (positions
  601–615, review 690); check old titles first, and build on part 2 lessons 208–209.
  Part 6 « Termologia e termodinamica » (fr « Partie 6 – Chaleur et thermodynamique », de « Teil 6 – Wärmelehre und Thermodynamik », en
  « Part 6 – Heat and thermodynamics », chapter « 13. … », curriculum school year 10): the user's original list of its 15 topics was LOST
  with the 26.12 container change (it lived only in that conversation); on 30.12.2026 the user approved a new list, now written in
  PHYSICS_PROGRESS.md. Lessons 601–605 (internal energy, thermometers and scales, thermal equilibrium, expansion of solids, of liquids and
  water) were loaded that day with `fisica_p6a_import_temporaneo` / `_pulizia` (cleanup passed first time; after it: 916 lessons, 2748
  translations, 916 curriculum rows, 429 lesson_meta, old rows' md5 unchanged). Figures in the NEW file `figureFisicaP6.ts` (`DATI_P6A`,
  keys `fis.p6.*`, test `tests/fisicaP6.test.cjs`, prefixes in `controllata`). Sources: OpenStax College Physics 2e 13.1, 13.2, 13.4, 14.1
  and Physics 11.1, read in full. The scratchpad loader `prepara_fis.py` now picks chapter strings and the sources module by part
  (`fonti_p6.py`). Lesson text with « 3/2 » or « 9/5 » is rendered as a stacked fraction, so the browser check compares lines without
  spaces and without the fraction bar. Next: block B, 606–610 (old titles « Calore e temperatura » and « Conduzione, convezione,
  irraggiamento » are taken).
  Lessons 606–610 (specific heat and heat capacity, the calorimeter, « La conduzione del calore », « La convezione », « L'irraggiamento »)
  were loaded on 30.12.2026 with `fisica_p6b_import_temporaneo` (after it: 921 lessons, 2763 translations, 921 curriculum rows, 434
  lesson_meta, old rows' md5 unchanged); the cleanup `fisica_p6b_import_pulizia` timed out the first time waiting for the user's
  confirmation and was applied later the same day (to_regclass null, 0 functions). Figures `fis-p6-calorespecifico`,
  `-calorimetro`, `-conduttori`, `-convezione`, `-irraggiamento` (`DATI_P6B`, `CALORE`, `CALORIMETRO`, `CONDUTTORI`, `CONVEZIONE`,
  `IRRAGGIAMENTO`). Sources: OpenStax College Physics 2e 14.2, 14.4–14.7, Physics 11.2 and Chemistry 2e 5.2, read in full. Formulas with
  a fraction are written with « : » (÷ in English): Q : t = k · A · (T₂ − T₁) : d; German says many books write λ for k. The factor 16
  at twice the temperature, « convezione forzata » and the radiator are ours, and the lessons say so.
  Lessons 611–615 (« Il calore latente nei passaggi di stato », « I gas e le loro leggi », « Il primo principio della termodinamica »,
  « Le macchine termiche e il secondo principio », « I frigoriferi e le pompe di calore ») were loaded on 30.12.2026 with
  `fisica_p6c_import_temporaneo` / `_pulizia` (cleanup passed first time; after it: 926 lessons, 2778 translations, 926 curriculum rows,
  439 lesson_meta, old rows' md5 unchanged). Figures `fis-p6-latente`, `-gas`, `-primo`, `-macchina`, `-pompa` (`DATI_P6C`, the band
  helper `banda`, `LATENTE`, `GAS`, `PRIMO`, `SCHEMA`). Symbols: work L in Italian and W elsewhere (ΔU = Q − L / Q − W, as in part 5);
  heat from the hot reservoir Q₁ and to the cold one Q₂ (Qh and Qc in English, as OpenStax); efficiency η; COP (de « Leistungszahl »).
  Sources: OpenStax College Physics 2e 13.3, 14.2, 14.3, 15.1–15.5 and the FSO press release of 15.9.2026 (building and dwelling
  statistics 2025: 25 % of residential buildings with a heat pump), read in full, and the cited pages re-read before loading, which
  corrected five details (OpenStax says « foam container », not polystyrene; the orange growers are not said to be in Florida; tyre
  pressure is specified for cold tyres; the ideal gas law holds « under most conditions »; the 42 % is the typical coal-station value).
  OpenStax names Boyle and Charles, not Gay-Lussac, so no lesson names Gay-Lussac. Re-staging one lesson into the token-guarded table
  replaces its rows.
  The part 6 review `fis-p6-90-ripasso` (position 690, 30.12.2026, migrations `fisica_p6d_import_temporaneo` / `_pulizia`, cleanup passed
  first time; after it: 927 lessons, 2781 translations, 927 curriculum rows, 440 lesson_meta, old rows' md5 unchanged) mirrors the part 1–5
  reviews: map `fis-p6-mappa` (`MAPPA_P6`, six blocks 1–3, 4–5, 6–7, 8–10, 11–12, 13–15), 28 body lines, a 35-question test whose guided
  questions reuse lesson figures; no new facts, its 21 sources are the distinct pages cited by lessons 601–615. Part 6 is complete. Next:
  part 7 « Onde e suono » (14 topics, positions 701–714, review 790): its topic list is NOT written anywhere (lost like part 6's), so
  propose one to the user and get it approved first. The scratchpad `fis/figure.json` (the builder's list of known figures) must be
  rebuilt after `require('.math-build/geometry/figureSvg.js')`, which registers every figure; `figure.js` alone gives an empty list.
  Part 7 « Onde e suono » (fr « Partie 7 – Ondes et son », de « Teil 7 – Wellen und Schall », en « Part 7 – Waves and sound », chapter
  « 14. … », curriculum school year 11 like the old sound lesson): lessons 701–705 (oscillations: period and frequency; the pendulum and the
  spring; what a wave is; transverse and longitudinal waves; wavelength, frequency and wave speed) were loaded on 30.12.2026 with
  `fisica_p7a_import_temporaneo` / `_pulizia` (cleanup passed first time; after it: 932 lessons, 2796 translations, 932 curriculum rows, 445
  lesson_meta, old rows' md5 unchanged). Figures in the NEW file `figureFisicaP7.ts` (`DATI_P7A`, keys `fis.p7.*`, test
  `tests/fisicaP7.test.cjs`, prefixes in `controllata`): `fis-p7-periodo`, `-pendolo-molla`, `-onda`, `-trasversale`, `-lunghezza` (OpenStax
  example 16.8, λ = 10 m, T = 5 s, v = 2 m/s). Symbols: T, f in Hz, amplitude A (OpenStax writes X, the lessons say so), λ, v (German notes
  that many books write c; French « célérité »), spring constant k (D in German). Square-root formulas are written T = 2π · √(L : g); the
  Python checks use ** 0.5 and π written out, since the builder's eval allows only round/abs/min/max. Sources: OpenStax College Physics 2e
  16.2, 16.3, 16.4, 16.5, 16.9, read in full and re-read before loading (every attributed sentence confirmed; the « push felt in the sea is
  energy » holds « far from the shore », and lesson 703 now says so; 16.9 does not say whether P or S waves are faster). The old sound lesson
  « Il suono e la sua propagazione » (340 m/s in air, 1500 m/s in water, 20–20 000 Hz) is quoted by title. Next: block B, 706–710; the old
  lessons at positions 21–23 hold the natural titles on reflection, refraction and sound.
  Lessons 706–710 (« Riflessione e rifrazione delle onde », « Interferenza e diffrazione », « Onde stazionarie e risonanza », « Il suono,
  un'onda di pressione », « La velocità del suono ») were loaded on 31.12.2026 with `fisica_p7b_import_temporaneo` (after it: 937 lessons,
  2811 translations, 937 curriculum rows, 450 lesson_meta, old rows' md5 unchanged); the cleanup `fisica_p7b_import_pulizia` timed out
  the first time waiting for the user's confirmation and was applied the same day at the user's request (to_regclass null, 0 functions).
  Figures `fis-p7-riflessione`, `-interferenza`, `-diffrazione` (707 has two figure lines), `-stazionarie`, `-pressione`, `-velocita-suono`
  (`DATI_P7B`; the speed chart copies seven rows of OpenStax table 17.1, and its test re-types the values). Terms: Schwebung with symbol fS in
  German, fB elsewhere; Beugung; Knoten / Bauch; Eigenfrequenz; nœud / ventre; fréquence propre. Sources: OpenStax Physics 13.3, College
  Physics 2e 16.8, 16.10, 17.1, 17.2, 17.5, 27.2 and University Physics vol. 1 16.6, read in full and re-read before loading (52 of 53
  attributed sentences confirmed; the eardrum sentence of 709 was corrected: OpenStax says the DIFFERENCE between the wave's pressure and the
  atmospheric pressure behind the eardrum moves it). The 709 figure's loudspeaker is ours (OpenStax uses a vibrating string), and 710 says
  that the old lesson's « faster where particles are closer » holds from gases to liquids to solids, while rigidity counts most (helium,
  rubber).
  Lessons 711–714 (« Altezza, intensità e timbro del suono », « I decibel e la protezione dell'udito », « L'eco e gli ultrasuoni », « L'effetto
  Doppler »; de « Tonhöhe, Lautstärke und Klangfarbe », « Dezibel und Gehörschutz », « Das Echo und der Ultraschall », « Der Dopplereffekt »;
  en « Pitch, loudness and timbre », « Decibels and hearing protection », « Echoes and ultrasound », « The Doppler effect ») were loaded on
  31.12.2026 with `fisica_p7c_import_temporaneo` (timed out once, passed when retried at the user's request) / `_pulizia` (cleanup passed first
  time; after it: 941 lessons, 2823 translations, 941 curriculum rows, 454 lesson_meta, old rows' md5 unchanged). Figures `fis-p7-timbro`,
  `-eco`, `-doppler`, `-decibel` (`DATI_P7C`; the decibel scale puts OpenStax table 17.2 examples beside the Swiss limits 85, 93, 100, 125).
  Formulas: β = 10 · log(I : I₀) with I₀ = 10⁻¹² W/m²; echo t = 2 · d : v; Doppler with the listener at rest f = fs · v : (v ∓ vs), minus when
  the source approaches. Swiss rules: FOPH page « Schall: Anforderungen gemäss V-NISSG » (hourly level 93, 96 or 100 dB(A) chosen by the
  organiser, never above 125 dB(A), free hearing protection, recovery zone above 96 dB(A) and 3 hours) and its leaflet for events for under-16s
  (93 dB(A)); Suva (LEX ≥ 85 dB(A) hearing at risk; cotton wool useless). Sources: OpenStax College Physics 2e 17.3, 17.4, 17.5, 17.6, 17.7,
  the FOPH page and leaflet, two Suva pages, read in full and re-read before loading (47 attributed sentences: 45 confirmed, 2 corrected: the
  0.3 % of 711 is « typically we can discriminate … 0.3 % or more », and the FOPH page ties the 93 dB(A) threshold for free earplugs only to
  unamplified events, so 712 states the duty without a threshold). OpenStax 17.3 does NOT say that + 10 dB sounds twice as loud: 712 does
  not say it. Section numbers such as « 17.1 » in it/fr text are refused by the builder (decimal point): write « la tabella della lezione 10 ».
  After loading, the OpenStax 17.6 description stored in `lesson_meta` for 711–713 still said « most people distinguish … 0.3 % »; it was
  replaced in those three new rows (and in `fonti_p7.py`) by « typically we can tell two sounds apart if their frequencies differ by 0.3 % or more ».
  The part 7 review `fis-p7-90-ripasso` (position 790, 31.12.2026, migrations `fisica_p7d_import_temporaneo` / `_pulizia`, cleanup passed first
  time; after it: 942 lessons, 2826 translations, 942 curriculum rows, 455 lesson_meta, old rows' md5 unchanged) mirrors the part 1–6 reviews:
  map `fis-p7-mappa` (`MAPPA_P7`, six blocks 1–2, 3–5, 6–8, 9–10, 11–12, 13–14), 28 body lines with three lesson figures, a 35-question test
  whose guided questions reuse lesson figures; no new facts, its 23 sources are the distinct pages cited by lessons 701–714. German lessons
  write « eingestrichene C » with a capital C. Part 7 is complete. Next: part 8 « Ottica » (14 topics, positions 801–814, review 890): its
  topic list is NOT written anywhere, so propose one to the user and get it approved first; the old lessons « La luce e la riflessione » and
  « La rifrazione e le lenti » hold the natural titles.
  Part 8 « Ottica » (fr « Partie 8 – Optique », de « Teil 8 – Optik », en « Part 8 – Optics », chapter « 15. … », curriculum school year 11):
  the 14-topic list was approved by the user on 31.12.2026 and is written in PHYSICS_PROGRESS.md. Lessons 801–805 (light in straight lines with
  sources, rays and speed; shadows, penumbras, eclipses and the camera obscura; the law of reflection and the plane mirror; concave and convex
  mirrors; refraction and the index of refraction) were loaded that day with `fisica_p8a_import_temporaneo` / `_pulizia` (cleanup passed first
  time; after it: 947 lessons, 2841 translations, 947 curriculum rows, 460 lesson_meta, old rows' md5 unchanged). Figures in the NEW file
  `figureFisicaP8.ts` (`DATI_P8A`, keys `fis.p8.*`, test `tests/fisicaP8.test.cjs`, prefixes in `controllata`): `fis-p8-raggi`, `-ombra`,
  `-camera` (802 has two figure lines), `-specchio`, `-specchi-curvi`, `-rifrazione`. Sources: OpenStax College Physics 2e 25.1, 25.2, 25.3,
  25.7, Astronomy 2e 4.7, NASA Earth and Moon fact sheets, the FOPH page on the 12.8.2026 eclipse (Italian) and SRF « Himmelsereignisse 2026 »,
  read in full and re-read before loading (34 of 37 attributed sentences confirmed; corrected: OpenStax says objects « several times as large as »
  the wavelength; Astronomy 4.7 warns against « completely exposed colour film », and the FOPH says to « avoid » home-made glasses and foils;
  OpenStax speaks of « the curved mirror behind the headlight », not behind the bulb). The camera obscura is our own example (University Physics
  vol. 3 2.6 does not treat it). The German title of the old lesson is « Das Licht und die Spiegelung » (not « … Reflexion »), with « leuchtende »
  and « beleuchtete » bodies; English « luminous » and « illuminated ». The app's calculator has sin, cos, tan and DEG but NO inverse sine:
  lesson 805 says so and finds angles by trying sines; never tell students to press sin⁻¹.
  Lessons 806–810 (« La riflessione totale e le fibre ottiche », « La dispersione: il prisma e l'arcobaleno », « Le lenti: fuoco, distanza focale e
  diottrie », « Come una lente forma un'immagine », « L'occhio umano ») were loaded the same day with `fisica_p8b_import_temporaneo` / `_pulizia`
  (cleanup passed first time; after it: 952 lessons, 2856 translations, 952 curriculum rows, 465 lesson_meta, old rows' md5 unchanged). Figures
  `fis-p8-riflessione-totale`, `-dispersione` (crown-glass prism with the colour spread exaggerated 8 times and labelled so; the drop uses the true
  water indices and shows the 42°), `-lenti`, `-immagine-lente` (f 60, d₀ 150 → dᵢ 100, image 40 inverted), `-occhio` (`DATI_P8B`). All five cite the
  old « La rifrazione e le lenti » by title. Symbols: d₀ and dᵢ (they render in the web build, screenshot checked), m = −dᵢ : d₀; power P in it/fr/en,
  Brechkraft D with unit dpt in German (the lesson says OpenStax writes P); German also gives g and b. Sources: OpenStax College Physics 2e 25.4, 25.5,
  25.6, 26.1 and SRF Meteo (17.5.2021, 21.6.2019), read in full and re-read before loading; corrections made: SRF's 42° is the angle BETWEEN THE SUN
  AND THE RAINBOW; Ibn al-Haytham « recognised » that light reflected from objects enters the eye, without fully understanding it; OpenStax's hair
  image is −4.00 × 10⁻⁴ cm; cornea plus lens act as « a single thin lens »; OpenStax says « optometrists »; « no dispersion by reflection » is said only
  for the back of the drop. When a web-fetch read is cut off, download the page with curl and search it (that confirmed « half a lens will form the
  same, though a fainter, image » and « the paper may start to burn »). Next: block C, 811–814 (vision defects and glasses, colours, optical
  instruments, light as a wave), then the review 890; lesson 810 already announces lesson 11 and covers presbyopia and reading glasses.
  Block C (811–814) was written and checked on 31.12.2026 (figures `fis-p8-difetti`, `-colori`, `-strumenti`, `-onda-luce`, data
  `DATI_P8C`, committed; French says « lunette » for the lens telescope in the lesson and the figure) and loaded the same day with
  `fisica_p8c_import_temporaneo` (timed out once, passed when retried at the user's request) / `_pulizia` (cleanup passed first time;
  after it: 956 lessons, 2868 translations, 956 curriculum rows, 469 lesson_meta, old rows' md5 unchanged). Details and the corrections
  from the source re-read are in PHYSICS_PROGRESS.md.
  The part 8 review `fis-p8-90-ripasso` (position 890, 31.12.2026, migrations `fisica_p8d_import_temporaneo` / `_pulizia`, cleanup passed first
  time; after it: 957 lessons, 2871 translations, 957 curriculum rows, 470 lesson_meta, old rows' md5 unchanged) mirrors the part 1–7 reviews:
  map `fis-p8-mappa` (`MAPPA_P8`, six blocks 1–2, 3–4, 5–7, 8–9, 10–12, 13–14), 28 body lines with three lesson figures, a 35-question test
  whose guided questions reuse lesson figures; no new facts, its 23 sources are the distinct pages cited by lessons 801–814. German review
  titles are « Repetition und Schlusstest von Teil N » (the first upload said « Wiederholung … » and was fixed in that one row). Part 8 is
  complete. Next: part 9 « Elettricità » (18 topics, positions 901–918, review 990): its topic list is NOT written anywhere, so propose one
  to the user and get it approved first; the old chapter « 7. Elettricità e magnetismo » holds the natural titles.
  Part 9 « Elettricità » (fr « Partie 9 – Électricité », de « Teil 9 – Elektrizität », en « Part 9 – Electricity », chapter « 16. … »,
  curriculum school year 11 like the old electricity lessons): the 18-topic list was approved by the user on 31.12.2026 and is written in
  PHYSICS_PROGRESS.md. SOURCES CHANGE: OpenStax pages say the book « may not be used in the training of large language models or otherwise
  be ingested into large language models or generative AI offerings without OpenStax's prior written permission » (the notice was already
  on the pages saved for part 8). From part 9 on OpenStax is NOT read or cited: sources are Wikipedia (fetched as normal /wiki/ pages with
  curl; the API answers with an error page, and some pages need two or three tries), BIPM, NIST and Swiss offices. Parts 1–8 stay as they
  are; what to do about them is the user's decision (open question 5 in PHYSICS_PROGRESS.md). Lessons 901–905 (electric charge; charging by
  rubbing, contact and induction with the electroscope; conductors and insulators; Coulomb's law; the electric field and field lines) were
  loaded that day with `fisica_p9a_import_temporaneo` / `_pulizia` (cleanup passed first time; after it: 962 lessons, 2886 translations, 962
  curriculum rows, 475 lesson_meta, old rows' md5 unchanged). Figures in the NEW file `figureFisicaP9.ts` (`DATI_P9A`, keys `fis.p9.*`, test
  `tests/fisicaP9.test.cjs`, prefixes in `controllata`): `fis-p9-cariche`, `-strofinio`, `-elettroscopio` (902 has two figure lines),
  `-conduttori`, `-coulomb`, `-linee`. The + and − signs are drawn LINES (`segno`, `carica`), never text, so they can sit inside coloured
  circles without breaking the « no label on a solid fill » test; field lines are traced by `lineaDiCampo` and the test re-derives the field
  and checks every segment within 6°. Two figures first exceeded 12 000 SVG characters and were lightened. Terms: induction = influence
  (fr) = Influenz (de); k ≈ 9 · 10⁹ N · m²/C²; E = F : q in N/C = V/m.
  Lessons 906–910 (lightning, lightning rod and Faraday cage; voltage and the volt; the capacitor; current and the ampere; circuit
  diagrams and symbols) were loaded on 1.1.2027 with `fisica_p9b_import_temporaneo` (timed out once waiting for confirmation, passed when
  retried at the user's request) / `_pulizia` (first time; after it: 967 lessons, 2901 translations, 967 curriculum rows, 480 lesson_meta,
  old rows' md5 unchanged). Figures in `figureFisicaP9.ts` (`DATI_P9B`, helpers `pilaSimbolo`, `yTensione`; 906 and 910 have two figure
  lines): `fis-p9-fulmine`, `-gabbia`, `-tensioni`, `-condensatore`, `-corrente`, `-simboli`, `-schema`; `fis-p9-simboli` IMPORTS
  `lampadina`, `interruttore`, `resistenza` from `fisica.ts` (unchanged). Symbols: voltage U in all four languages (the old « La legge di
  Ohm » writes V in it/en, U in fr/de; lesson 907 says so); work/energy L in Italian and W elsewhere as in part 5; C = Q : U; I = Q : t.
  Swiss facts: MeteoSwiss (about 1.5 strikes per km² a year, more than 3 in southern Ticino; thunderstorm advice). The rule « long line of
  the battery symbol = + » is sourced from The Physics Classroom (Wikipedia only shows it in an image; library.iec.ch answered 403).
  Lessons 911–915 (resistance and materials; using Ohm's law in problems, not titled « La legge di Ohm », which is the old lesson; series;
  parallel and mixed circuits; batteries with open-circuit voltage and internal resistance) were loaded on 1.1.2027 with
  `fisica_p9c_import_temporaneo` / `_pulizia` (both first time; each lesson staged as soon as it passed its checks; after it: 972 lessons,
  2916 translations, 972 curriculum rows, 485 lesson_meta, old rows' md5 unchanged). Figures `fis-p9-filo`, `-resistivita` (911 and 914
  have two figure lines), `-ohm`, `-serie`, `-parallelo`, `-misto`, `-pila-interna` (`DATI_P9C`, helper `yResistivita`); every circuit
  number is computed from the data, and the tests find junctions by counting the wires that touch each point (battery bars excluded).
  French says « en dérivation (on dit aussi en parallèle) »; U = U₀ − r · I; 1 A · h = 3600 C. The staging SQL for a new block can be
  read back from `supabase_migrations.schema_migrations` (name `fisica_p9b_import_temporaneo`).
  Lessons 916–918 (« Voltmetro e amperometro: misurare tensione e corrente »; « Potenza ed energia elettrica: la bolletta della luce »,
  not « La potenza » of part 5 nor the old « Lavoro e potenza »; « Corrente continua e alternata: la rete di casa e la sicurezza ») were
  loaded on 1.1.2027 with `fisica_p9d_import_temporaneo` / `_pulizia` (both first time; after it: 975 lessons, 2925 translations, 975
  curriculum rows, 488 lesson_meta, old rows' md5 unchanged). Figures `fis-p9-misure`, `-energia`, `-alternata`, `-differenziale`
  (`DATI_P9D`, helper `strumento`; `onda` is now imported from `fisica.ts`, unchanged; 918 has two figure lines). Swiss facts: ElCom
  press release of 8.9.2026 (2027 median 26.5 ct/kWh, typical household 4500 kWh, 1194 francs a year), 230 V / 50 Hz and type J plug
  (Wikipedia), UPI/BFU advice (RCD in new bathrooms, balconies and outdoors; test it twice a year). Title words: « bolletta » / « facture
  d'électricité » / « Stromrechnung » / « electricity bill »; the RCD is « interruttore differenziale (FI) » / « interrupteur différentiel »
  / « Fehlerstrom-Schutzschalter » / « residual-current device (RCD) », German conductors « Aussenleiter », « Neutralleiter »,
  « Schutzleiter »; the UPI is « BPA » in French and « BFU » in German and English. The source re-read removed two claims that the pages do
  not make (1 mA felt and 10 mA let-go; « batteries and solar panels give only DC »). The screenshot script `vere-testo.cjs` writes a fixed
  chapter name (« Parte 5 … ») in its fake data: the header in its pictures is not the lesson's real chapter.
  The part 9 review `fis-p9-90-ripasso` (position 990, 1.1.2027, migrations `fisica_p9e_import_temporaneo` / `_pulizia`, both first time;
  after it: 976 lessons, 2928 translations, 976 curriculum rows, 489 lesson_meta, old rows' md5 unchanged) mirrors the part 1–8 reviews:
  map `fis-p9-mappa` (`MAPPA_P9`, six blocks 1–4, 5–6, 7–10, 11–12, 13–15, 16–18; German block 4 is « Widerstand, U = R · I » because
  « Widerstand, ohmsches Gesetz » did not fit the 176-wide box), 28 body lines with three lesson figures, a 35-question test whose guided
  questions reuse lesson figures; no new facts, its 69 sources are the distinct pages cited by lessons 901–918. In the lesson-file helper
  `scelta(...)` the wrong option `errore=` goes after the fourth language tuple, not inside it. Part 9 is complete. Next: part 10
  « Magnetismo ed elettromagnetismo » (13 topics, positions 1001–1013, review 1090): the 13-topic list was approved by the user on 1.1.2027
  and is written in PHYSICS_PROGRESS.md (built on the Lehrplan 21 NT.5.2 / NT.2 and the Ticino liceo plan, both read in full); chapter
  « 17. Parte 10 – … », school year 11; the old lesson « Magneti ed elettromagnetismo » (position 26) is cited by title, never changed. Block A (1001–1004) was written on 1.1.2027: figures in the NEW file `figureFisicaP10.ts` (`DATI_P10A`, keys `fis.p10.*`, test `tests/fisicaP10.test.cjs`, prefixes `fis-p10-` / `es-fis-p10-` in `controllata`; it imports `campo` from `figureFisicaP9.ts`, unchanged), field lines traced along the field of point poles and re-derived by the test; the four lessons (3920 answer trials, 16 browser pages) were loaded with `fisica_p10a_import_temporaneo` (timed out once waiting for the user's confirmation, passed when retried at the user's request) / `_pulizia` (first time); after it: 980 lessons, 2940 translations, 980 curriculum rows, 493 lesson_meta, old rows' md5 unchanged. Declination values are computed by us with NOAA's WMM2025 coefficients (pygeomag) and the lessons say so; swisstopo's « Missweisung » is magnetic north against MAP north, declination against geographic north, so the figure label says « nord geografico », not « carta ». Details in PHYSICS_PROGRESS.md. Block B (1005–1008: Ørsted, coil and electromagnet with crane, bell and relay, the Lorentz force with the loudspeaker and auroras, the electric motor) was written and loaded on 1.1.2027: seven more figures in `figureFisicaP10.ts` (`DATI_P10B`; wire sections drawn by `filoSezione`, dot = current towards the viewer, cross = away; the Lorentz field's crosses are one path to stay under 12 000 SVG characters), 26 more `fis.p10.*` keys, tests that recompute the physics from the drawing (right-hand rule as a cross product, Biot-Savart sum of the drawn wires, I · ℓ × B, q · v × B), mutation test 12/12; loaded with `fisica_p10b_import_temporaneo` / `_pulizia` (both first time, each lesson staged as soon as it passed its checks); after it: 984 lessons, 2952 translations, 984 curriculum rows, 497 lesson_meta, old rows' md5 unchanged. Wikipedia « Loudspeaker » wrongly credits Faraday's law for the coil's motion: the lesson cites it only for how a loudspeaker is built. Block C (1009–1013: electromagnetic induction, Lenz's law with eddy currents and the induction hob, the generator with hydropower and the bicycle dynamo, the transformer with the Swissgrid grid levels, electromagnetic waves) was written and loaded on 1.1.2027: seven more figures in `figureFisicaP10.ts` (`DATI_P10C`; field lines of wire sections traced by `lineaFili` and clipped by `pezziFuori`), 33 more `fis.p10.*` keys (100 in all), tests that recompute the physics from the drawing (flux change and needle sign, induced field by Biot-Savart against the change, eddy currents opposite the coil, v × B giving the sign of sin θ, turns ratio, spectrum scale fitted from the ticks), mutation test 19/19; loaded with `fisica_p10c_import_temporaneo` / `_pulizia` (both first time, each lesson staged as soon as it passed its checks); after it: 989 lessons, 2967 translations, 989 curriculum rows, 502 lesson_meta, old rows' md5 unchanged. Lesson 1009 tells electromagnetic induction apart from the electrostatic induction of lesson 902 (French « influence », German « Influenz »). The part 10 review `fis-p10-90-ripasso` (position 1090, 1.1.2027, migrations `fisica_p10d_import_temporaneo` / `_pulizia`, both first time; after it: 990 lessons, 2970 translations, 990 curriculum rows, 503 lesson_meta, old rows' md5 unchanged) mirrors the part 1–9 reviews: map `fis-p10-mappa` (`MAPPA_P10`, six blocks 1–2, 3–4, 5–6, 7–8, 9–11, 12–13; the Italian block 4 is « forza di Lorentz, motore » because « forza di Lorentz e motore » did not fit the 176-wide box), 28 body lines with three lesson figures, a 35-question test whose guided questions reuse lesson figures; no new facts, its 61 sources are the distinct pages cited by lessons 1001–1013. The first draft was over 8000 characters in French and German: the same sentences were shortened in all four languages. Part 10 is complete. Next: part 11 « Fisica moderna » (15 topics, positions 1101–1115, review 1190): the 15-topic list was approved by the user on 1.1.2027 and is written in PHYSICS_PROGRESS.md (built on the Ticino liceo plan's 20th-century physics and the Lehrplan 21 atom model, both re-read); chapter « 18. Parte 11 – … », school year 11; titles must not contain formulas with letters (the exercise list shows titles in capitals); stars and cosmology stay in part 12; start with block A (1101–1105). Block A (1101–1105: what modern physics is, the Thomson and Rutherford atoms, Planck and photons, the photoelectric effect, spectra and Bohr) was written and loaded on 1.1.2027: six figures in the NEW file `figureFisicaP11.ts` (`DATI_P11A`, NIST constants in `COSTANTI`; alpha tracks integrated with Coulomb's force, Planck curves, the potassium photoelectric effect with the Kmax–f graph, Bohr levels with the Balmer lines), 43 keys `fis.p11.*`, test `tests/fisicaP11.test.cjs` (physics recomputed from the drawing), mutation test 22/22; the five lessons (4900 answer trials, 20 browser pages) were loaded with `fisica_p11a_import_temporaneo` / `_pulizia` (both first time, each lesson staged as soon as it passed its checks); after it: 995 lessons, 2985 translations, 995 curriculum rows, 508 lesson_meta, old rows' md5 unchanged. Facts to keep: Geiger and Marsden's « 1 in 8000 bounced back » comes from the 1909 PLATINUM reflector experiment, not the gold foil; Rutherford named the nucleus in 1912; the photoelectric delay is « less than 10⁻⁹ s »; E ≈ 1240 : λ (eV, nm) comes from « Electronvolt ». Italian « modello a panettone » and German « Rosinenkuchenmodell » are not used (not checked). Block B (1106–1110: wave or particle with the double slit, de Broglie, the electron microscope and Rohrer's STM at IBM Zurich; lasers, LEDs and solar cells with the SFOE 2025 photovoltaic figures, 13.71 % of consumption; special relativity and the relativistic addition of speeds; time dilation and length contraction with muons, GPS and Hafele–Keating; mass and energy) was written and loaded on 2.1.2027: six more figures in `figureFisicaP11.ts` (`DATI_P11B`; the double-slit intensity uses the exact path difference and the 25/100/400 electrons are seeded samples of it), 35 more keys (78 in all), mutation test 18/18; loaded with `fisica_p11b_import_temporaneo` (timed out once waiting for the user's confirmation, passed when retried at the user's request) / `_pulizia` (first time); after it: 1000 lessons, 3000 translations, 1000 curriculum rows, 513 lesson_meta, old rows' md5 unchanged. Lesson 1109 has two figure lines (7 and 13). Next: block C (1111–1115, the nucleus), then the review 1190.
- Geography « 26 cantoni » (December 2026): new chapters after « 5. Popolazione ed economia », without renumbering:
  « 6. I 26 cantoni » (positions 20–21), then one chapter per BFS major region with one complete lesson per canton
  and a review with quiz maps (« 7. La Regione del Lemano » 22–25: VD, VS, GE, ripasso), then Espace Mittelland,
  Northwestern Switzerland, Zurich, Eastern and Central Switzerland, a final review chapter; the Ticino card goes
  into the existing chapter « 4. Il Ticino » (same topic strings), the three old Ticino lessons are untouched.
  Lesson ids `geo-ct-xx`, `geo-cantoni-*`, `geo-ripasso-*`; curriculum slot = lesson id, cycle 3, school year 10.
  Every number comes from a stated source: population BFS 31.12.2025 (STATPOP via PXWeb, also for municipalities;
  Moutier still counted in BE there), areas BFS, climate = 1991–2020 mean of MeteoSwiss open SwissMetNet yearly
  values computed by us, vineyard areas FOAG « L'année viticole 2025 » (VS 4578 ha, VD 3749, GE 1361: it.wikipedia's
  « Vaud is the largest wine producer » is wrong and was not used; nor its « Aletsch, largest glacier in Europe »:
  it is the largest in the Alps). Built and checked by the scratchpad `cantoni/costruisci.py` (numbers of each
  canton present in every language, answers recomputed from `dati.py`), loaded with the same token-guarded
  temporary table (migrations `cantoni_c6_c7_import_temporaneo` / `_pulizia`), old rows checked by md5.
  Chapter « 8. L'Espace Mittelland » (positions 26–31: BE, FR, SO, NE, JU, `geo-ripasso-mittelland`) loaded the same
  way (`cantoni_c8_import_temporaneo` / `_pulizia`). Its extra facts: Fribourg main languages 2024 French 68.3 %,
  German 25.1 % (fr.ch); Moutier vote 28.3.2021, 54.9 % yes, in JU since 1.1.2026 (jura.ch); Bern old town UNESCO
  1983, La Chaux-de-Fonds / Le Locle 2009; La Brévine −41.8 °C on 12.1.1987 (MeteoSwiss). The JU lesson gives
  75 178 inhabitants (BFS, Moutier still in BE) and says that with Moutier (7053) the canton has about 82 231.
  Chapter « 9. La Svizzera nordoccidentale » (positions 32–35: BS, BL, AG, `geo-ripasso-nordovest`) loaded the same
  way (`cantoni_c9_import_temporaneo` / `_pulizia`; the first cleanup attempt timed out waiting for a confirmation, the
  second one dropped the table and function, checked with to_regclass). Facts checked
  online on 17.12.2026: Basel Fasnacht UNESCO 7.12.2017, 72 hours from 4.00 on the Monday after Ash Wednesday; University
  of Basel 1460; Amerbach collection bought 1661; Art Basel 1970; Roche Bau 2 205 m; Rhine ports Kleinhüningen,
  Birsfelden, Muttenz (port-of-switzerland.ch says 12 % of imports, Wikipedia 10 %: the lessons say « about a tenth »);
  Basel split 1833, merger vote 28.9.2014 (BS yes 54.91 %, BL no); Augusta Raurica 44 BC; Schweizerhalle 1.11.1986;
  Laufental to BL 1.1.1994; Habsburg c. 1020/30; Aarau Helvetic capital 1798; Baden 18 springs about 47 °C; BBC Baden
  1891; Rüeblimärt since 1981; Wasserschloss 40 % of Swiss area; Beznau and Leibstadt in AG (Leibstadt about 15 %
  of Swiss electricity, Axpo); Vindonissa the only Roman legion camp in Switzerland. Neighbours computed from the map
  data: BS 1 (BL), BL 4, AG 6.
  Chapter « 10. Zurigo » (positions 36–37: ZH and `geo-ripasso-zurigo`, « Zurigo e i suoi vicini », with quiz maps of
  ZH, SH, TG, ZG) loaded with `cantoni_c10_import_temporaneo` / `_pulizia` (the Supabase server asks the user before a
  DROP; the first attempt timed out, the second dropped both, checked with to_regclass). Facts: Zurich Airport 32 593 966 passengers in 2025 (record); ETH 1855;
  University of Zurich 1833, first in Europe founded by a democratic state; Zwingli at the Grossmünster from 1.1.1519;
  Böögg lit at 18.00 on the Sechseläuten Monday; Winterthur sixth Swiss city; ZH neighbours SZ, ZG, SH, SG, AG, TG,
  foreign border about 14 %. de.wikipedia gives the Schnebelhorn 1291 m, the elevation list and the map 1292 m:
  the lesson keeps 1292.
  Chapter « 11. La Svizzera orientale » (positions 38–45: GL, SH, AR, AI, SG, GR, TG, `geo-ripasso-oriente`) loaded with
  `cantoni_c11_import_temporaneo` / `_pulizia` (cleanup passed first time). Source: the de.wikipedia articles of the seven
  cantons, saved in the scratchpad `cantoni/fonti/wiki/*.md`, plus official pages (IWC 1868, Sardona UNESCO 2008,
  Silvesterchlausen 31.12 and 13.1, Appenzeller cheese area by Agroscope, National Park 1.8.1914, RhB UNESCO 7.7.2008).
  AR and AI have no long-series SwissMetNet station of their own: their climate line uses St. Gallen and says so.
  Not used: Wikipedia's GR language table (Romansh and Italian both 13.9 %, one cell copied into the other), SH « most
  rainfall-poor in German-speaking Switzerland » (BS has less), the Rheinfall as « largest in Europe » (second in
  continental Europe after Sarpsfossen, by water). Small height differences kept from the elevation list: Tödi 3614
  (de.wikipedia 3612), Ringelspitz 3248 (3247).
  Chapter « 12. La Svizzera centrale » (positions 46–52: LU, UR, SZ, OW, NW, ZG, `geo-ripasso-centro`) loaded with
  `cantoni_c12_import_temporaneo` / `_pulizia` (cleanup passed first time; after it: 610 lessons, 1830 translations, 622
  curriculum rows, 123 lesson_meta). Sources: the de.wikipedia articles of the six cantons (scratchpad `cantoni/fonti/wiki/`),
  plus Stoosbahn (15.12.2017, up to 110 %, steepest funicular), Pilatus railway (1889, 48 %, steepest cogwheel), Gotthard
  Base Tunnel (December 2016, about 57 km), Morgarten 15.11.1315, Bruder Klaus 1417–1487, saint 1947, Diet of Stans 1481,
  Zuger Kirschtorte 1915. NW and ZG have no climate station of their own in our series: their line uses nearby Luzern and
  says so. Avoided on purpose: Lucerne's lowest point (403.1 m in de.wikipedia, 406 in the list), the year NW abolished its
  Landsgemeinde (1996 or 1997, Wikipedia disagrees with itself), the claim that the Swiss flag comes from the Schwyz flag
  (they arose independently: the SZ lesson says so). Wildspitz 1580 (elevation list) while de.wikipedia's ZG article gives
  the Rossberg 1582: the lesson keeps 1580.
  The Ticino card `geo-ct-ti` (« Il Canton Ticino: la scheda completa ») sits in the existing chapter « 4. Il Ticino » at
  position 53, so it comes last in that chapter (after the three old lessons, positions 14–16, untouched) without moving
  any chapter. Chapter « 13. Ripasso: i 26 cantoni » (positions 54–56: `geo-ripasso-capoluoghi`, `geo-ripasso-regioni`,
  `geo-quiz-finale`, the last with 8 quiz maps incl. TI, SZ, NW, AR, never quizzed before) closes the geography request.
  Both loaded together with `cantoni_ti_c13_import_temporaneo` / `_pulizia` (cleanup passed first time; after it: 614 lessons,
  1842 translations, 626 curriculum rows, 127 lesson_meta). Ticino facts: it.wikipedia « Canton Ticino » (saved in the
  scratchpad `cantoni/fonti/wiki/TI.*`), Ceneri Base Tunnel opened 4.9.2020, 15.4 km (UVEK), vineyards 2025 1143 ha with
  Merlot 74.8 % (ti.ch « Annata viticola 2025 »), Locarno Film Festival since 1946 (locarnofestival.ch). The border share
  (334 km, 198 with Italy, about 59 %) is measured on our map data, and the lesson says « sulla carta della lezione ».
  No official 2025 count of cross-border commuters for Ticino alone was found: the lesson says « decine di migliaia » (FSO:
  410 000 in Switzerland, 22.7 % living in Italy). Chapter 13 counts are computed from `dati.py` (e.g. 7 cantons whose capital
  is not the largest municipality, from the FSO commune list; 11 cantons without a foreign border and Bern's 11 neighbours,
  from the map data). Chapter 6 already holds the national records, so chapter 13 does not repeat them.
- No lesson was written for the CDPE "UTILIZZARE STRUMENTI" descriptor (calculator and
  spreadsheet for tables and graphs): it is a hands-on tool skill that does not suit a
  reading lesson. The gap is stated openly rather than filled with a hollow lesson.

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
