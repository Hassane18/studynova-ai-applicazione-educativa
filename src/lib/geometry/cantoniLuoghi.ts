// I luoghi delle carte dei cantoni, con le coordinate geografiche (gradi WGS84).
//
// Città e paesi: swisstopo, swissNAMES3D (nomi di insediamento, TLM_SIEDLUNGSNAME), letti
// il 17 dicembre 2026 con il servizio di ricerca api3.geo.admin.ch. Il primo luogo di ogni
// cantone è il capoluogo. Il test li confronta con i punti di GeoNames (estratto « CH »,
// CC BY 4.0), una fonte indipendente: sono quasi tutti a meno di 1,5 km. I nomi sono quelli del posto, come sulle carte
// di swisstopo (Sion, Genève, St. Gallen, Biel/Bienne).
// Vette: il punto più alto di ogni cantone, con quota e coordinate, dalla tabella
// « List of Swiss cantons by elevation » di Wikipedia (inglese), letta il 17 dicembre 2026.
// Il Ticino chiama Adula la cima che nei Grigioni si chiama Rheinwaldhorn; il punto
// più alto di Neuchâtel è il versante ovest del Chasseral (la cima, 1607 m, è bernese).
// Città estere: GeoNames « cities15000 » e « cities1000 », solo per sapere dove
// scrivere il nome di un paese vicino.

export type Luogo = { nome: string; lat: number; lon: number };
export type Vetta = Luogo & { quota: number };

export const LUOGHI: Record<string, Luogo[]> = {
  ZH: [{ nome: 'Zürich', lat: 47.38395, lon: 8.53015 }, { nome: 'Winterthur', lat: 47.50016, lon: 8.73265 }, { nome: 'Uster', lat: 47.34926, lon: 8.71796 }, { nome: 'Dietikon', lat: 47.405, lon: 8.4002 }, { nome: 'Wetzikon', lat: 47.32718, lon: 8.7989 }],
  BE: [{ nome: 'Bern', lat: 46.949, lon: 7.43713 }, { nome: 'Biel/Bienne', lat: 47.14314, lon: 7.26267 }, { nome: 'Thun', lat: 46.75104, lon: 7.61763 }, { nome: 'Burgdorf', lat: 47.05891, lon: 7.61832 }, { nome: 'Interlaken', lat: 46.68687, lon: 7.86445 }],
  LU: [{ nome: 'Luzern', lat: 47.05112, lon: 8.30503 }, { nome: 'Sursee', lat: 47.17356, lon: 8.106 }, { nome: 'Willisau', lat: 47.12021, lon: 7.99335 }, { nome: 'Hochdorf', lat: 47.16632, lon: 8.2899 }],
  UR: [{ nome: 'Altdorf', lat: 46.87833, lon: 8.63864 }, { nome: 'Erstfeld', lat: 46.82367, lon: 8.64894 }, { nome: 'Andermatt', lat: 46.63593, lon: 8.59359 }],
  SZ: [{ nome: 'Schwyz', lat: 47.02306, lon: 8.65376 }, { nome: 'Einsiedeln', lat: 47.1309, lon: 8.74772 }, { nome: 'Küssnacht', lat: 47.08267, lon: 8.44001 }, { nome: 'Pfäffikon SZ', lat: 47.20004, lon: 8.7819 }],
  OW: [{ nome: 'Sarnen', lat: 46.89491, lon: 8.2474 }, { nome: 'Alpnach', lat: 46.94081, lon: 8.26907 }, { nome: 'Engelberg', lat: 46.82146, lon: 8.40501 }],
  NW: [{ nome: 'Stans', lat: 46.96247, lon: 8.3627 }, { nome: 'Hergiswil', lat: 46.99048, lon: 8.30987 }, { nome: 'Beckenried', lat: 46.96858, lon: 8.46898 }],
  GL: [{ nome: 'Glarus', lat: 47.04238, lon: 9.0645 }, { nome: 'Näfels', lat: 47.09867, lon: 9.06459 }, { nome: 'Linthal', lat: 46.91944, lon: 8.99689 }],
  ZG: [{ nome: 'Zug', lat: 47.1728, lon: 8.51307 }, { nome: 'Baar', lat: 47.19653, lon: 8.52478 }, { nome: 'Cham', lat: 47.1856, lon: 8.45719 }, { nome: 'Unterägeri', lat: 47.13644, lon: 8.58148 }],
  FR: [{ nome: 'Fribourg', lat: 46.80555, lon: 7.15756 }, { nome: 'Bulle', lat: 46.62084, lon: 7.05569 }, { nome: 'Murten/Morat', lat: 46.92573, lon: 7.11744 }, { nome: 'Estavayer', lat: 46.84782, lon: 6.84959 }],
  SO: [{ nome: 'Solothurn', lat: 47.20898, lon: 7.53287 }, { nome: 'Olten', lat: 47.35066, lon: 7.90651 }, { nome: 'Grenchen', lat: 47.19191, lon: 7.39581 }, { nome: 'Dornach', lat: 47.48119, lon: 7.6155 }],
  BS: [{ nome: 'Basel', lat: 47.5576, lon: 7.59239 }, { nome: 'Riehen', lat: 47.57753, lon: 7.64703 }, { nome: 'Bettingen', lat: 47.57112, lon: 7.66391 }],
  BL: [{ nome: 'Liestal', lat: 47.48476, lon: 7.73318 }, { nome: 'Allschwil', lat: 47.55336, lon: 7.54611 }, { nome: 'Reinach', lat: 47.49645, lon: 7.59353 }, { nome: 'Muttenz', lat: 47.52863, lon: 7.64129 }, { nome: 'Laufen', lat: 47.41895, lon: 7.50193 }],
  SH: [{ nome: 'Schaffhausen', lat: 47.70772, lon: 8.64219 }, { nome: 'Neuhausen am Rheinfall', lat: 47.68359, lon: 8.61342 }, { nome: 'Stein am Rhein', lat: 47.65897, lon: 8.85744 }, { nome: 'Thayngen', lat: 47.74781, lon: 8.70781 }],
  AR: [{ nome: 'Herisau', lat: 47.38655, lon: 9.2779 }, { nome: 'Teufen', lat: 47.38966, lon: 9.39113 }, { nome: 'Heiden', lat: 47.44348, lon: 9.53259 }, { nome: 'Urnäsch', lat: 47.3129, lon: 9.27938 }],
  AI: [{ nome: 'Appenzell', lat: 47.33154, lon: 9.40899 }, { nome: 'Gonten', lat: 47.3275, lon: 9.34392 }, { nome: 'Oberegg', lat: 47.42373, lon: 9.55081 }],
  SG: [{ nome: 'St. Gallen', lat: 47.42339, lon: 9.36655 }, { nome: 'Rapperswil-Jona', lat: 47.22806, lon: 8.82408 }, { nome: 'Wil', lat: 47.46396, lon: 9.04713 }, { nome: 'Gossau', lat: 47.41502, lon: 9.25814 }, { nome: 'Buchs', lat: 47.16278, lon: 9.47643 }],
  GR: [{ nome: 'Chur', lat: 46.85579, lon: 9.52479 }, { nome: 'Davos', lat: 46.79293, lon: 9.82078 }, { nome: 'St. Moritz', lat: 46.48878, lon: 9.83534 }, { nome: 'Scuol', lat: 46.79765, lon: 10.29783 }, { nome: 'Poschiavo', lat: 46.32396, lon: 10.05874 }, { nome: 'Ilanz/Glion', lat: 46.77379, lon: 9.20251 }],
  AG: [{ nome: 'Aarau', lat: 47.39134, lon: 8.04997 }, { nome: 'Baden', lat: 47.47592, lon: 8.30322 }, { nome: 'Wohlen', lat: 47.3507, lon: 8.27581 }, { nome: 'Zofingen', lat: 47.28739, lon: 7.9455 }, { nome: 'Rheinfelden', lat: 47.55267, lon: 7.7941 }],
  TG: [{ nome: 'Frauenfeld', lat: 47.55927, lon: 8.89683 }, { nome: 'Kreuzlingen', lat: 47.64527, lon: 9.1765 }, { nome: 'Arbon', lat: 47.51265, lon: 9.42597 }, { nome: 'Amriswil', lat: 47.5475, lon: 9.29418 }, { nome: 'Weinfelden', lat: 47.56582, lon: 9.10867 }],
  TI: [{ nome: 'Bellinzona', lat: 46.19493, lon: 9.02477 }, { nome: 'Lugano', lat: 46.00806, lon: 8.95229 }, { nome: 'Locarno', lat: 46.16687, lon: 8.79277 }, { nome: 'Mendrisio', lat: 45.87098, lon: 8.98142 }, { nome: 'Biasca', lat: 46.3561, lon: 8.96925 }, { nome: 'Airolo', lat: 46.52842, lon: 8.61239 }],
  VD: [{ nome: 'Lausanne', lat: 46.52482, lon: 6.62617 }, { nome: 'Yverdon-les-Bains', lat: 46.77751, lon: 6.63825 }, { nome: 'Montreux', lat: 46.43767, lon: 6.9115 }, { nome: 'Nyon', lat: 46.38427, lon: 6.23048 }, { nome: 'Payerne', lat: 46.82177, lon: 6.93779 }],
  VS: [{ nome: 'Sion', lat: 46.22659, lon: 7.35385 }, { nome: 'Martigny', lat: 46.10339, lon: 7.07809 }, { nome: 'Monthey', lat: 46.25446, lon: 6.9552 }, { nome: 'Sierre', lat: 46.2903, lon: 7.53383 }, { nome: 'Brig', lat: 46.31701, lon: 7.9942 }, { nome: 'Zermatt', lat: 46.01754, lon: 7.74657 }],
  NE: [{ nome: 'Neuchâtel', lat: 46.99513, lon: 6.92954 }, { nome: 'La Chaux-de-Fonds', lat: 47.09846, lon: 6.82432 }, { nome: 'Le Locle', lat: 47.05602, lon: 6.74826 }, { nome: 'Fleurier', lat: 46.90297, lon: 6.58273 }],
  GE: [{ nome: 'Genève', lat: 46.20587, lon: 6.14211 }, { nome: 'Meyrin', lat: 46.23, lon: 6.07383 }, { nome: 'Carouge', lat: 46.18203, lon: 6.13957 }, { nome: 'Versoix', lat: 46.28485, lon: 6.16162 }],
  JU: [{ nome: 'Delémont', lat: 47.36355, lon: 7.347 }, { nome: 'Porrentruy', lat: 47.41709, lon: 7.07615 }, { nome: 'Moutier', lat: 47.27784, lon: 7.36882 }, { nome: 'Saignelégier', lat: 47.25556, lon: 6.99647 }],
};

export const VETTE: Record<string, Vetta> = {
  ZH: { nome: 'Schnebelhorn', quota: 1292, lat: 47.3256583, lon: 8.9795806 },
  BE: { nome: 'Finsteraarhorn', quota: 4274, lat: 46.53861, lon: 8.12722 },
  LU: { nome: 'Brienzer Rothorn', quota: 2350, lat: 46.78833, lon: 8.04806 },
  UR: { nome: 'Dammastock', quota: 3630, lat: 46.64111, lon: 8.41833 },
  SZ: { nome: 'Bös Fulen', quota: 2802, lat: 46.96722, lon: 8.94583 },
  OW: { nome: 'Titlis', quota: 3238, lat: 46.77333, lon: 8.43889 },
  NW: { nome: 'Rotstöckli', quota: 2901, lat: 46.7775, lon: 8.42583 },
  GL: { nome: 'Tödi', quota: 3614, lat: 46.81111, lon: 8.91472 },
  ZG: { nome: 'Wildspitz', quota: 1580, lat: 47.08111, lon: 8.5625 },
  FR: { nome: 'Vanil Noir', quota: 2389, lat: 46.52778, lon: 7.13889 },
  SO: { nome: 'Hasenmatt', quota: 1445, lat: 47.2420667, lon: 7.4505111 },
  BS: { nome: 'St. Chrischona', quota: 522, lat: 47.57306, lon: 7.68 },
  BL: { nome: 'Hinteri Egg', quota: 1169, lat: 47.3725, lon: 7.71056 },
  SH: { nome: 'Hagen', quota: 912, lat: 47.767, lon: 8.567 },
  AR: { nome: 'Säntis', quota: 2502, lat: 47.24917, lon: 9.34333 },
  AI: { nome: 'Säntis', quota: 2502, lat: 47.24917, lon: 9.34333 },
  SG: { nome: 'Ringelspitz', quota: 3248, lat: 46.8997083, lon: 9.34417 },
  GR: { nome: 'Piz Bernina', quota: 4049, lat: 46.38361, lon: 9.90944 },
  AG: { nome: 'Geissfluegrat', quota: 908, lat: 47.4227833, lon: 7.9645611 },
  TG: { nome: 'Hohgrat', quota: 991, lat: 47.383, lon: 8.967 },
  TI: { nome: 'Adula', quota: 3402, lat: 46.49361, lon: 9.04 },
  VD: { nome: 'Les Diablerets', quota: 3210, lat: 46.30528, lon: 7.19 },
  VS: { nome: 'Dufourspitze', quota: 4634, lat: 45.936833, lon: 7.867056 },
  NE: { nome: 'Chasseral Ouest', quota: 1552, lat: 47.12194, lon: 7.03528 },
  GE: { nome: 'Les Arales', quota: 516, lat: 46.24806, lon: 6.30889 },
  JU: { nome: 'Mont Raimeux', quota: 1302, lat: 47.30833, lon: 7.42917 },
};

// Punti nei paesi vicini. Un punto della carta fuori dalla Svizzera è di un paese
// quando la città di quel paese più vicina è almeno 1,5 volte più vicina di ogni
// città di un altro paese: dove due paesi esteri si toccano, non si scrive niente.
export const ANCORE_ESTERE: { paese: 'FR' | 'DE' | 'IT' | 'AT' | 'LI'; lat: number; lon: number }[] = [
  { paese: 'FR', lat: 47.75205, lon: 7.32866 },
  { paese: 'FR', lat: 47.24878, lon: 6.01815 },
  { paese: 'FR', lat: 46.90347, lon: 6.35542 },
  { paese: 'FR', lat: 46.19439, lon: 6.23775 },
  { paese: 'FR', lat: 46.37049, lon: 6.47985 },
  { paese: 'FR', lat: 47.50957, lon: 6.79823 },
  { paese: 'FR', lat: 47.05784, lon: 6.60716 },
  { paese: 'FR', lat: 46.5254, lon: 6.02589 },
  { paese: 'FR', lat: 46.33323, lon: 6.05766 },
  { paese: 'FR', lat: 46.14434, lon: 6.08256 },
  { paese: 'FR', lat: 47.50797, lon: 6.99975 },
  { paese: 'FR', lat: 45.92375, lon: 6.86933 },
  { paese: 'FR', lat: 46.40111, lon: 6.58793 },
  { paese: 'DE', lat: 47.61497, lon: 7.66457 },
  { paese: 'DE', lat: 47.62323, lon: 8.21717 },
  { paese: 'DE', lat: 47.66033, lon: 9.17582 },
  { paese: 'DE', lat: 47.75935, lon: 8.8403 },
  { paese: 'DE', lat: 47.65689, lon: 9.47554 },
  { paese: 'DE', lat: 47.55371, lon: 7.94612 },
  { paese: 'DE', lat: 47.65, lon: 8.56667 },
  { paese: 'IT', lat: 45.80819, lon: 9.0832 },
  { paese: 'IT', lat: 45.82058, lon: 8.82511 },
  { paese: 'IT', lat: 46.1165, lon: 8.29313 },
  { paese: 'IT', lat: 45.73764, lon: 7.31722 },
  { paese: 'IT', lat: 46.16852, lon: 9.87134 },
  { paese: 'IT', lat: 45.92136, lon: 8.55183 },
  { paese: 'IT', lat: 46.32063, lon: 9.39816 },
  { paese: 'IT', lat: 46.00185, lon: 8.74512 },
  { paese: 'IT', lat: 46.46717, lon: 10.37008 },
  { paese: 'IT', lat: 46.5363, lon: 10.13348 },
  { paese: 'IT', lat: 46.21482, lon: 10.16335 },
  { paese: 'IT', lat: 45.96929, lon: 7.96783 },
  { paese: 'AT', lat: 47.50311, lon: 9.7471 },
  { paese: 'AT', lat: 47.23645, lon: 9.59734 },
  { paese: 'AT', lat: 47.41427, lon: 9.74195 },
  { paese: 'AT', lat: 47.13988, lon: 10.56593 },
  { paese: 'AT', lat: 46.88859, lon: 10.50126 },
  { paese: 'AT', lat: 47.15476, lon: 9.82255 },
  { paese: 'AT', lat: 47.08028, lon: 9.91917 },
  { paese: 'LI', lat: 47.14151, lon: 9.52154 },
  // I paesi vicini a Basilea e al Liechtenstein, dove due paesi esteri sono a pochi km.
  { paese: 'FR', lat: 47.60682, lon: 7.56964 },
  { paese: 'FR', lat: 47.60477, lon: 7.57782 },
  { paese: 'FR', lat: 47.57818, lon: 7.51911 },
  { paese: 'FR', lat: 47.56299, lon: 7.52401 },
  { paese: 'FR', lat: 47.49632, lon: 7.48517 },
  { paese: 'FR', lat: 47.49436, lon: 7.31372 },
  { paese: 'FR', lat: 47.68948, lon: 7.50323 },
  { paese: 'FR', lat: 47.62417, lon: 7.23954 },
  { paese: 'FR', lat: 47.59206, lon: 7.55923 },
  { paese: 'DE', lat: 47.55, lon: 7.68333 },
  { paese: 'DE', lat: 47.59331, lon: 7.62082 },
  { paese: 'DE', lat: 47.7458, lon: 8.44813 },
  { paese: 'LI', lat: 47.10752, lon: 9.52815 },
  { paese: 'LI', lat: 47.16498, lon: 9.50867 },
  { paese: 'LI', lat: 47.23799, lon: 9.5254 },
  { paese: 'LI', lat: 47.21071, lon: 9.52223 },
  { paese: 'LI', lat: 47.06661, lon: 9.50355 },
  { paese: 'AT', lat: 47.27108, lon: 9.64308 },
  { paese: 'AT', lat: 47.42642, lon: 9.65851 },
  { paese: 'AT', lat: 47.36121, lon: 9.68694 },
  { paese: 'AT', lat: 47.33306, lon: 9.63306 },
  { paese: 'AT', lat: 47.21735, lon: 9.62995 },
];
