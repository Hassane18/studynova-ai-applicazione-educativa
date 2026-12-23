// I 118 elementi della tavola periodica, con i dati di una scheda di scuola:
// numero atomico, simbolo, massa atomica, categoria e stato a 25 °C.
//
// Il posto nella tavola (periodo, gruppo, riga e colonna del disegno) NON è
// scritto a mano: si calcola dal numero atomico, quindi non può contraddirlo.
// I nomi stanno nel dizionario (chi.el.Simbolo), nelle quattro lingue.
//
// Fonti, consultate il 16 dicembre 2026:
// - massa atomica: CIAAW (IUPAC), « Abridged Standard Atomic Weights »,
//   revisione 2024 (ciaaw.org). Lo zirconio, per esempio, vale 91.222 dal 2024.
// - gli elementi senza massa standard (sono tutti radioattivi) hanno fra
//   parentesi quadre il numero di massa dell'isotopo più stabile conosciuto,
//   come nell'elenco « List of chemical elements » di Wikipedia (NUBASE2020).
//   Per sette superpesanti (Sg, Hs, Mt, Ds, Cn, Fl, Og) PubChem dà un altro
//   numero: se ne sono fatti pochi atomi e le fonti non sono d'accordo. La
//   lezione lo dice, invece di far finta che il dato sia sicuro.
// - categoria e stato: PubChem Periodic Table (NIH). Lo stato è « ignoto »
//   per gli elementi di cui nessuno ha mai visto un pezzo: l'astato, il francio
//   e tutti quelli dal fermio (Z = 100) in su.
// - i semimetalli sono gli stessi della figura chi-tavola-zone (boro, silicio,
//   germanio, arsenico, antimonio, tellurio, polonio). L'astato in quella figura
//   è colorato come semimetallo; qui sta con gli alogeni, la famiglia del suo
//   gruppo, e la lezione degli alogeni lo spiega.
import type { Tinta } from './figure';

export type Categoria =
  | 'alcalino'
  | 'alcalinoTerroso'
  | 'transizione'
  | 'altroMetallo'
  | 'lantanide'
  | 'attinide'
  | 'semimetallo'
  | 'nonMetallo'
  | 'alogeno'
  | 'gasNobile';

export type Stato = 'solido' | 'liquido' | 'gas' | 'ignoto';

// La massa è una stringa scritta come la scrive la fonte (punto decimale), o
// fra parentesi quadre: « 15.999 », « [209] ». Le cifre scritte contano: 6.94
// e 6.940 non dicono la stessa cosa.
export type Elemento = { z: number; simbolo: string; massa: string; categoria: Categoria; stato: Stato };

export const ELEMENTI: readonly Elemento[] = [
  { z: 1, simbolo: 'H', massa: '1.0080', categoria: 'nonMetallo', stato: 'gas' },
  { z: 2, simbolo: 'He', massa: '4.0026', categoria: 'gasNobile', stato: 'gas' },
  { z: 3, simbolo: 'Li', massa: '6.94', categoria: 'alcalino', stato: 'solido' },
  { z: 4, simbolo: 'Be', massa: '9.0122', categoria: 'alcalinoTerroso', stato: 'solido' },
  { z: 5, simbolo: 'B', massa: '10.81', categoria: 'semimetallo', stato: 'solido' },
  { z: 6, simbolo: 'C', massa: '12.011', categoria: 'nonMetallo', stato: 'solido' },
  { z: 7, simbolo: 'N', massa: '14.007', categoria: 'nonMetallo', stato: 'gas' },
  { z: 8, simbolo: 'O', massa: '15.999', categoria: 'nonMetallo', stato: 'gas' },
  { z: 9, simbolo: 'F', massa: '18.998', categoria: 'alogeno', stato: 'gas' },
  { z: 10, simbolo: 'Ne', massa: '20.180', categoria: 'gasNobile', stato: 'gas' },
  { z: 11, simbolo: 'Na', massa: '22.990', categoria: 'alcalino', stato: 'solido' },
  { z: 12, simbolo: 'Mg', massa: '24.305', categoria: 'alcalinoTerroso', stato: 'solido' },
  { z: 13, simbolo: 'Al', massa: '26.982', categoria: 'altroMetallo', stato: 'solido' },
  { z: 14, simbolo: 'Si', massa: '28.085', categoria: 'semimetallo', stato: 'solido' },
  { z: 15, simbolo: 'P', massa: '30.974', categoria: 'nonMetallo', stato: 'solido' },
  { z: 16, simbolo: 'S', massa: '32.06', categoria: 'nonMetallo', stato: 'solido' },
  { z: 17, simbolo: 'Cl', massa: '35.45', categoria: 'alogeno', stato: 'gas' },
  { z: 18, simbolo: 'Ar', massa: '39.95', categoria: 'gasNobile', stato: 'gas' },
  { z: 19, simbolo: 'K', massa: '39.098', categoria: 'alcalino', stato: 'solido' },
  { z: 20, simbolo: 'Ca', massa: '40.078', categoria: 'alcalinoTerroso', stato: 'solido' },
  { z: 21, simbolo: 'Sc', massa: '44.956', categoria: 'transizione', stato: 'solido' },
  { z: 22, simbolo: 'Ti', massa: '47.867', categoria: 'transizione', stato: 'solido' },
  { z: 23, simbolo: 'V', massa: '50.942', categoria: 'transizione', stato: 'solido' },
  { z: 24, simbolo: 'Cr', massa: '51.996', categoria: 'transizione', stato: 'solido' },
  { z: 25, simbolo: 'Mn', massa: '54.938', categoria: 'transizione', stato: 'solido' },
  { z: 26, simbolo: 'Fe', massa: '55.845', categoria: 'transizione', stato: 'solido' },
  { z: 27, simbolo: 'Co', massa: '58.933', categoria: 'transizione', stato: 'solido' },
  { z: 28, simbolo: 'Ni', massa: '58.693', categoria: 'transizione', stato: 'solido' },
  { z: 29, simbolo: 'Cu', massa: '63.546', categoria: 'transizione', stato: 'solido' },
  { z: 30, simbolo: 'Zn', massa: '65.38', categoria: 'transizione', stato: 'solido' },
  { z: 31, simbolo: 'Ga', massa: '69.723', categoria: 'altroMetallo', stato: 'solido' },
  { z: 32, simbolo: 'Ge', massa: '72.630', categoria: 'semimetallo', stato: 'solido' },
  { z: 33, simbolo: 'As', massa: '74.922', categoria: 'semimetallo', stato: 'solido' },
  { z: 34, simbolo: 'Se', massa: '78.971', categoria: 'nonMetallo', stato: 'solido' },
  { z: 35, simbolo: 'Br', massa: '79.904', categoria: 'alogeno', stato: 'liquido' },
  { z: 36, simbolo: 'Kr', massa: '83.798', categoria: 'gasNobile', stato: 'gas' },
  { z: 37, simbolo: 'Rb', massa: '85.468', categoria: 'alcalino', stato: 'solido' },
  { z: 38, simbolo: 'Sr', massa: '87.62', categoria: 'alcalinoTerroso', stato: 'solido' },
  { z: 39, simbolo: 'Y', massa: '88.906', categoria: 'transizione', stato: 'solido' },
  { z: 40, simbolo: 'Zr', massa: '91.222', categoria: 'transizione', stato: 'solido' },
  { z: 41, simbolo: 'Nb', massa: '92.906', categoria: 'transizione', stato: 'solido' },
  { z: 42, simbolo: 'Mo', massa: '95.95', categoria: 'transizione', stato: 'solido' },
  { z: 43, simbolo: 'Tc', massa: '[97]', categoria: 'transizione', stato: 'solido' },
  { z: 44, simbolo: 'Ru', massa: '101.07', categoria: 'transizione', stato: 'solido' },
  { z: 45, simbolo: 'Rh', massa: '102.91', categoria: 'transizione', stato: 'solido' },
  { z: 46, simbolo: 'Pd', massa: '106.42', categoria: 'transizione', stato: 'solido' },
  { z: 47, simbolo: 'Ag', massa: '107.87', categoria: 'transizione', stato: 'solido' },
  { z: 48, simbolo: 'Cd', massa: '112.41', categoria: 'transizione', stato: 'solido' },
  { z: 49, simbolo: 'In', massa: '114.82', categoria: 'altroMetallo', stato: 'solido' },
  { z: 50, simbolo: 'Sn', massa: '118.71', categoria: 'altroMetallo', stato: 'solido' },
  { z: 51, simbolo: 'Sb', massa: '121.76', categoria: 'semimetallo', stato: 'solido' },
  { z: 52, simbolo: 'Te', massa: '127.60', categoria: 'semimetallo', stato: 'solido' },
  { z: 53, simbolo: 'I', massa: '126.90', categoria: 'alogeno', stato: 'solido' },
  { z: 54, simbolo: 'Xe', massa: '131.29', categoria: 'gasNobile', stato: 'gas' },
  { z: 55, simbolo: 'Cs', massa: '132.91', categoria: 'alcalino', stato: 'solido' },
  { z: 56, simbolo: 'Ba', massa: '137.33', categoria: 'alcalinoTerroso', stato: 'solido' },
  { z: 57, simbolo: 'La', massa: '138.91', categoria: 'lantanide', stato: 'solido' },
  { z: 58, simbolo: 'Ce', massa: '140.12', categoria: 'lantanide', stato: 'solido' },
  { z: 59, simbolo: 'Pr', massa: '140.91', categoria: 'lantanide', stato: 'solido' },
  { z: 60, simbolo: 'Nd', massa: '144.24', categoria: 'lantanide', stato: 'solido' },
  { z: 61, simbolo: 'Pm', massa: '[145]', categoria: 'lantanide', stato: 'solido' },
  { z: 62, simbolo: 'Sm', massa: '150.36', categoria: 'lantanide', stato: 'solido' },
  { z: 63, simbolo: 'Eu', massa: '151.96', categoria: 'lantanide', stato: 'solido' },
  { z: 64, simbolo: 'Gd', massa: '157.25', categoria: 'lantanide', stato: 'solido' },
  { z: 65, simbolo: 'Tb', massa: '158.93', categoria: 'lantanide', stato: 'solido' },
  { z: 66, simbolo: 'Dy', massa: '162.50', categoria: 'lantanide', stato: 'solido' },
  { z: 67, simbolo: 'Ho', massa: '164.93', categoria: 'lantanide', stato: 'solido' },
  { z: 68, simbolo: 'Er', massa: '167.26', categoria: 'lantanide', stato: 'solido' },
  { z: 69, simbolo: 'Tm', massa: '168.93', categoria: 'lantanide', stato: 'solido' },
  { z: 70, simbolo: 'Yb', massa: '173.05', categoria: 'lantanide', stato: 'solido' },
  { z: 71, simbolo: 'Lu', massa: '174.97', categoria: 'lantanide', stato: 'solido' },
  { z: 72, simbolo: 'Hf', massa: '178.49', categoria: 'transizione', stato: 'solido' },
  { z: 73, simbolo: 'Ta', massa: '180.95', categoria: 'transizione', stato: 'solido' },
  { z: 74, simbolo: 'W', massa: '183.84', categoria: 'transizione', stato: 'solido' },
  { z: 75, simbolo: 'Re', massa: '186.21', categoria: 'transizione', stato: 'solido' },
  { z: 76, simbolo: 'Os', massa: '190.23', categoria: 'transizione', stato: 'solido' },
  { z: 77, simbolo: 'Ir', massa: '192.22', categoria: 'transizione', stato: 'solido' },
  { z: 78, simbolo: 'Pt', massa: '195.08', categoria: 'transizione', stato: 'solido' },
  { z: 79, simbolo: 'Au', massa: '196.97', categoria: 'transizione', stato: 'solido' },
  { z: 80, simbolo: 'Hg', massa: '200.59', categoria: 'transizione', stato: 'liquido' },
  { z: 81, simbolo: 'Tl', massa: '204.38', categoria: 'altroMetallo', stato: 'solido' },
  { z: 82, simbolo: 'Pb', massa: '207.2', categoria: 'altroMetallo', stato: 'solido' },
  { z: 83, simbolo: 'Bi', massa: '208.98', categoria: 'altroMetallo', stato: 'solido' },
  { z: 84, simbolo: 'Po', massa: '[209]', categoria: 'semimetallo', stato: 'solido' },
  { z: 85, simbolo: 'At', massa: '[210]', categoria: 'alogeno', stato: 'ignoto' },
  { z: 86, simbolo: 'Rn', massa: '[222]', categoria: 'gasNobile', stato: 'gas' },
  { z: 87, simbolo: 'Fr', massa: '[223]', categoria: 'alcalino', stato: 'ignoto' },
  { z: 88, simbolo: 'Ra', massa: '[226]', categoria: 'alcalinoTerroso', stato: 'solido' },
  { z: 89, simbolo: 'Ac', massa: '[227]', categoria: 'attinide', stato: 'solido' },
  { z: 90, simbolo: 'Th', massa: '232.04', categoria: 'attinide', stato: 'solido' },
  { z: 91, simbolo: 'Pa', massa: '231.04', categoria: 'attinide', stato: 'solido' },
  { z: 92, simbolo: 'U', massa: '238.03', categoria: 'attinide', stato: 'solido' },
  { z: 93, simbolo: 'Np', massa: '[237]', categoria: 'attinide', stato: 'solido' },
  { z: 94, simbolo: 'Pu', massa: '[244]', categoria: 'attinide', stato: 'solido' },
  { z: 95, simbolo: 'Am', massa: '[243]', categoria: 'attinide', stato: 'solido' },
  { z: 96, simbolo: 'Cm', massa: '[247]', categoria: 'attinide', stato: 'solido' },
  { z: 97, simbolo: 'Bk', massa: '[247]', categoria: 'attinide', stato: 'solido' },
  { z: 98, simbolo: 'Cf', massa: '[251]', categoria: 'attinide', stato: 'solido' },
  { z: 99, simbolo: 'Es', massa: '[252]', categoria: 'attinide', stato: 'solido' },
  { z: 100, simbolo: 'Fm', massa: '[257]', categoria: 'attinide', stato: 'ignoto' },
  { z: 101, simbolo: 'Md', massa: '[258]', categoria: 'attinide', stato: 'ignoto' },
  { z: 102, simbolo: 'No', massa: '[259]', categoria: 'attinide', stato: 'ignoto' },
  { z: 103, simbolo: 'Lr', massa: '[266]', categoria: 'attinide', stato: 'ignoto' },
  { z: 104, simbolo: 'Rf', massa: '[267]', categoria: 'transizione', stato: 'ignoto' },
  { z: 105, simbolo: 'Db', massa: '[268]', categoria: 'transizione', stato: 'ignoto' },
  { z: 106, simbolo: 'Sg', massa: '[267]', categoria: 'transizione', stato: 'ignoto' },
  { z: 107, simbolo: 'Bh', massa: '[270]', categoria: 'transizione', stato: 'ignoto' },
  { z: 108, simbolo: 'Hs', massa: '[271]', categoria: 'transizione', stato: 'ignoto' },
  { z: 109, simbolo: 'Mt', massa: '[278]', categoria: 'transizione', stato: 'ignoto' },
  { z: 110, simbolo: 'Ds', massa: '[281]', categoria: 'transizione', stato: 'ignoto' },
  { z: 111, simbolo: 'Rg', massa: '[282]', categoria: 'transizione', stato: 'ignoto' },
  { z: 112, simbolo: 'Cn', massa: '[285]', categoria: 'transizione', stato: 'ignoto' },
  { z: 113, simbolo: 'Nh', massa: '[286]', categoria: 'altroMetallo', stato: 'ignoto' },
  { z: 114, simbolo: 'Fl', massa: '[289]', categoria: 'altroMetallo', stato: 'ignoto' },
  { z: 115, simbolo: 'Mc', massa: '[290]', categoria: 'altroMetallo', stato: 'ignoto' },
  { z: 116, simbolo: 'Lv', massa: '[293]', categoria: 'altroMetallo', stato: 'ignoto' },
  { z: 117, simbolo: 'Ts', massa: '[294]', categoria: 'alogeno', stato: 'ignoto' },
  { z: 118, simbolo: 'Og', massa: '[294]', categoria: 'gasNobile', stato: 'ignoto' },
];

// Le categorie nell'ordine della legenda: prima i metalli, poi il resto.
export const CATEGORIE: readonly Categoria[] = [
  'alcalino',
  'alcalinoTerroso',
  'transizione',
  'altroMetallo',
  'lantanide',
  'attinide',
  'semimetallo',
  'nonMetallo',
  'alogeno',
  'gasNobile',
];

// Il colore di ogni categoria e l'inchiostro con cui si scrive sopra.
// Sui riempimenti chiari (pieno…) e sullo sfondo si scrive con 'base', che
// cambia con il tema. Sui colori pieni si scrive con 'inchiostro', il nero
// fisso: nel tema scuro i colori pieni si schiariscono e una scritta chiara
// sparirebbe. Gli altri metalli restano sul colore del riquadro: una casella
// neutra, come in molte tavole stampate.
export const ASPETTO_CATEGORIA: Readonly<Record<Categoria, { riempi: Tinta; testo: Tinta; secondo: Tinta }>> = {
  alcalino: { riempi: 'pienoRosso', testo: 'base', secondo: 'tenue' },
  alcalinoTerroso: { riempi: 'pienoOcra', testo: 'base', secondo: 'tenue' },
  transizione: { riempi: 'pieno', testo: 'base', secondo: 'tenue' },
  altroMetallo: { riempi: 'sfondo', testo: 'base', secondo: 'tenue' },
  lantanide: { riempi: 'rosa', testo: 'inchiostro', secondo: 'inchiostro' },
  attinide: { riempi: 'arancio', testo: 'inchiostro', secondo: 'inchiostro' },
  semimetallo: { riempi: 'pienoViola', testo: 'base', secondo: 'tenue' },
  nonMetallo: { riempi: 'pienoVerde', testo: 'base', secondo: 'tenue' },
  alogeno: { riempi: 'giallo', testo: 'inchiostro', secondo: 'inchiostro' },
  gasNobile: { riempi: 'celeste', testo: 'inchiostro', secondo: 'inchiostro' },
};

export const chiaveCategoria = (c: Categoria): string => `chi.cat.${c}`;
export const chiaveNome = (simbolo: string): string => `chi.el.${simbolo}`;
export const chiaveMassa = (simbolo: string): string => `chi.massa.${simbolo}`;

// Un elemento dal numero atomico o dal simbolo. Un simbolo sbagliato non deve
// diventare una casella vuota: si ferma tutto.
export function elemento(chi: number | string): Elemento {
  const e = typeof chi === 'number' ? ELEMENTI[chi - 1] : ELEMENTI.find((x) => x.simbolo === chi);
  if (!e || (typeof chi === 'number' && e.z !== chi)) throw new Error(`non esiste l'elemento ${chi}`);
  return e;
}

// Il primo numero atomico di ogni periodo (e, in fondo, quello dopo l'ultimo).
// Le lunghezze dei periodi vengono da qui: 2, 8, 8, 18, 18, 32, 32.
export const INIZIO_PERIODO: readonly number[] = [1, 3, 11, 19, 37, 55, 87, 119];

// Il posto di un elemento nella tavola, come nel disegno della IUPAC:
// - periodo da 1 a 7;
// - gruppo da 1 a 18, oppure null per i lantanidi (57-71) e gli attinidi
//   (89-103), che stanno nelle due righe in basso e un gruppo non ce l'hanno;
// - riga e colonna della griglia del disegno: righe da 1 a 7, più la 8
//   (lantanidi) e la 9 (attinidi), con le colonne da 3 a 17.
export type Posizione = { periodo: number; gruppo: number | null; riga: number; colonna: number };

export function posizione(z: number): Posizione {
  if (!Number.isInteger(z) || z < 1 || z > 118) throw new Error(`non esiste un elemento con Z = ${z}`);
  let periodo = 1;
  while (z >= INIZIO_PERIODO[periodo]) periodo++;
  const k = z - INIZIO_PERIODO[periodo - 1];
  const lunghezza = INIZIO_PERIODO[periodo] - INIZIO_PERIODO[periodo - 1];
  if (lunghezza === 2) {
    const gruppo = k === 0 ? 1 : 18;
    return { periodo, gruppo, riga: periodo, colonna: gruppo };
  }
  if (lunghezza === 8) {
    const gruppo = k < 2 ? k + 1 : k + 11;
    return { periodo, gruppo, riga: periodo, colonna: gruppo };
  }
  if (lunghezza === 18) return { periodo, gruppo: k + 1, riga: periodo, colonna: k + 1 };
  // Periodi 6 e 7: due elementi del blocco s, quindici nella riga in basso,
  // poi i gruppi dal 4 al 18.
  if (k < 2) return { periodo, gruppo: k + 1, riga: periodo, colonna: k + 1 };
  if (k < 17) return { periodo, gruppo: null, riga: periodo + 2, colonna: k + 1 };
  return { periodo, gruppo: k - 13, riga: periodo, colonna: k - 13 };
}

// La massa come la scrive una lingua: 15,999 in italiano e in francese,
// 15.999 in tedesco e in inglese. Quella fra parentesi resta uguale.
export function massaScritta(massa: string, lang: 'it' | 'fr' | 'de' | 'en'): string {
  if (massa.startsWith('[')) return massa;
  return lang === 'it' || lang === 'fr' ? massa.replace('.', ',') : massa;
}

// La zona della figura chi-tavola-zone (metalli, non metalli, semimetalli) in
// cui cade una categoria. Gli alogeni non hanno una zona sola: fluoro, cloro,
// bromo e iodio sono non metalli, l'astato in quella figura è un semimetallo e
// il tennesso vi cade fra i metalli.
export function zonaDiCategoria(c: Categoria): 'metallo' | 'nonMetallo' | 'semimetallo' | null {
  if (c === 'semimetallo') return 'semimetallo';
  if (c === 'nonMetallo' || c === 'gasNobile') return 'nonMetallo';
  if (c === 'alogeno') return null;
  return 'metallo';
}
