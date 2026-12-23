// Gli attrezzi del capitolo « Geometria euclidea » (liceo, 1º anno): angoli
// dei poligoni, condizioni di esistenza di un triangolo, angoli alla
// circonferenza, archi, settori e segmenti circolari, similitudine, teorema di
// Talete, teoremi di Euclide e di Pitagora, volumi di sfera, cono e cilindro.
//
// Gli angoli sono in gradi, come a scuola. Se i dati non hanno senso (un
// poligono con due lati, un angolo al centro di 400°, un cateto più lungo
// dell'ipotenusa) l'attrezzo si rifiuta di calcolare.

const RAD = Math.PI / 180;

function positivo(v: number, cosa: string): void {
  if (!(v > 0) || !Number.isFinite(v)) throw new Error(`${cosa} deve essere un numero positivo`);
}

// ---------------------------------------------------------------------------
// Angoli e poligoni
// ---------------------------------------------------------------------------

// Un poligono di n lati si divide, da un vertice, in n − 2 triangoli: la somma
// dei suoi angoli interni è (n − 2) · 180°.
export function sommaAngoliInterni(n: number): number {
  if (!Number.isInteger(n) || n < 3) throw new Error('un poligono ha almeno 3 lati');
  return (n - 2) * 180;
}

// L'angolo esterno di un triangolo è la somma dei due interni non adiacenti.
export function angoloEsterno(alfa: number, beta: number): number {
  positivo(alfa, 'un angolo'); positivo(beta, 'un angolo');
  if (alfa + beta >= 180) throw new Error('due angoli di un triangolo sommano meno di 180°');
  return alfa + beta;
}

// ---------------------------------------------------------------------------
// Condizioni di esistenza di un triangolo
// ---------------------------------------------------------------------------

// Tre segmenti formano un triangolo solo se ognuno è minore della somma degli
// altri due (disuguaglianza triangolare). Se un lato è uguale alla somma, il
// « triangolo » è schiacciato su un segmento: non esiste.
export function triangoloEsiste(a: number, b: number, c: number): boolean {
  positivo(a, 'un lato'); positivo(b, 'un lato'); positivo(c, 'un lato');
  return a < b + c && b < a + c && c < a + b;
}

// Il terzo lato, dati due lati a e b, sta strettamente fra |a − b| e a + b.
export function terzoLato(a: number, b: number): { min: number; max: number } {
  positivo(a, 'un lato'); positivo(b, 'un lato');
  return { min: Math.abs(a - b), max: a + b };
}

// ---------------------------------------------------------------------------
// Circonferenza: angoli, archi, settori, segmenti
// ---------------------------------------------------------------------------

// L'angolo alla circonferenza è la metà dell'angolo al centro che insiste
// sullo stesso arco.
export function angoloAllaCirconferenza(alCentro: number): number {
  if (!(alCentro > 0 && alCentro < 360)) throw new Error('un angolo al centro sta fra 0° e 360°');
  return alCentro / 2;
}

function ampiezza(gradi: number): void {
  if (!(gradi > 0 && gradi <= 360)) throw new Error('un angolo al centro sta fra 0° e 360°');
}

// L'arco è la parte di circonferenza che corrisponde all'angolo: 2πr · α/360.
export function lunghezzaArco(r: number, gradi: number): number {
  positivo(r, 'il raggio'); ampiezza(gradi);
  return (2 * Math.PI * r * gradi) / 360;
}

// Il settore è la parte di cerchio: πr² · α/360.
export function areaSettore(r: number, gradi: number): number {
  positivo(r, 'il raggio'); ampiezza(gradi);
  return (Math.PI * r * r * gradi) / 360;
}

// Il triangolo che ha per lati due raggi e la corda: r² · sin α / 2.
export function areaTriangoloRaggi(r: number, gradi: number): number {
  positivo(r, 'il raggio'); ampiezza(gradi);
  return (r * r * Math.sin(gradi * RAD)) / 2;
}

// Il segmento circolare: la parte fra la corda e l'arco. È il settore meno il
// triangolo (per α oltre 180° il seno è negativo e il triangolo si aggiunge).
export function areaSegmento(r: number, gradi: number): number {
  return areaSettore(r, gradi) - areaTriangoloRaggi(r, gradi);
}

// ---------------------------------------------------------------------------
// Similitudine e Talete
// ---------------------------------------------------------------------------

// In due figure simili con rapporto k le lunghezze si moltiplicano per k, le
// aree per k² e i volumi per k³.
export function similitudine(k: number): { lunghezze: number; aree: number; volumi: number } {
  positivo(k, 'il rapporto di similitudine');
  return { lunghezze: k, aree: k * k, volumi: k * k * k };
}

// Talete: rette parallele tagliano su due trasversali segmenti proporzionali.
// Se su una trasversale i segmenti sono a e b, e sull'altra a1 corrisponde ad
// a, allora a b corrisponde b · a1 / a.
export function talete(a: number, b: number, a1: number): number {
  positivo(a, 'un segmento'); positivo(b, 'un segmento'); positivo(a1, 'un segmento');
  return (b * a1) / a;
}

// ---------------------------------------------------------------------------
// Euclide e Pitagora
// ---------------------------------------------------------------------------

// Nel triangolo rettangolo l'altezza divide l'ipotenusa c in due proiezioni p
// e q. Primo teorema di Euclide: a² = c · p (e b² = c · q). Secondo teorema:
// h² = p · q.
export function euclide(p: number, q: number): { c: number; a: number; b: number; h: number } {
  positivo(p, 'una proiezione'); positivo(q, 'una proiezione');
  const c = p + q;
  return { c, a: Math.sqrt(c * p), b: Math.sqrt(c * q), h: Math.sqrt(p * q) };
}

// Pitagora scritto per l'ipotenusa e per un cateto.
export function ipotenusa(a: number, b: number): number {
  positivo(a, 'un cateto'); positivo(b, 'un cateto');
  return Math.sqrt(a * a + b * b);
}
export function cateto(c: number, a: number): number {
  positivo(c, "l'ipotenusa"); positivo(a, 'un cateto');
  if (a >= c) throw new Error("un cateto è più corto dell'ipotenusa");
  return Math.sqrt(c * c - a * a);
}

// L'inverso di Pitagora: se il quadrato del lato più lungo è la somma dei
// quadrati degli altri due, il triangolo è rettangolo. Con numeri interi il
// controllo è esatto.
export function eRettangolo(a: number, b: number, c: number): boolean {
  const [x, y, z] = [a, b, c].sort((m, n) => m - n);
  if (!triangoloEsiste(x, y, z)) return false;
  return Math.abs(x * x + y * y - z * z) < 1e-9 * z * z;
}

// La diagonale di un parallelepipedo: Pitagora due volte.
export function diagonaleParallelepipedo(a: number, b: number, c: number): number {
  positivo(a, 'uno spigolo'); positivo(b, 'uno spigolo'); positivo(c, 'uno spigolo');
  return Math.sqrt(a * a + b * b + c * c);
}

// ---------------------------------------------------------------------------
// Volumi
// ---------------------------------------------------------------------------

export function volumeCilindro(r: number, h: number): number {
  positivo(r, 'il raggio'); positivo(h, "l'altezza");
  return Math.PI * r * r * h;
}
export function volumeCono(r: number, h: number): number {
  return volumeCilindro(r, h) / 3;
}
// La sfera: 4/3 · π · r³. Archimede: è 2/3 del cilindro che la contiene.
export function volumeSfera(r: number): number {
  positivo(r, 'il raggio');
  return (4 / 3) * Math.PI * r * r * r;
}
