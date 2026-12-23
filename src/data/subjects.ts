// Le 17 materie previste. Ogni materia ha un'icona e un colore per le card della home.
export type Subject = {
  id: string;
  name: string;
  description: string;
  icon: string; // nome icona di Ionicons
  color: string; // sfondo tenue della card
};

export const SUBJECTS: Subject[] = [
  { id: 'matematica', name: 'Matematica', description: 'Algebra, geometria, funzioni', icon: 'calculator-outline', color: '#E0E7FF' },
  { id: 'fisica', name: 'Fisica', description: 'Meccanica, energia, elettricità', icon: 'flash-outline', color: '#FEF3C7' },
  { id: 'chimica', name: 'Chimica', description: 'Atomi, reazioni, soluzioni', icon: 'flask-outline', color: '#DCFCE7' },
  { id: 'biologia', name: 'Biologia', description: 'Cellule, genetica, corpo umano', icon: 'leaf-outline', color: '#D1FAE5' },
  { id: 'scienze', name: 'Scienze', description: 'Terra, ambiente, esperimenti', icon: 'planet-outline', color: '#CCFBF1' },
  { id: 'geografia', name: 'Geografia', description: 'Continenti, clima, popolazioni', icon: 'earth-outline', color: '#DBEAFE' },
  { id: 'storia', name: 'Storia', description: 'Epoche, eventi, cause e conseguenze', icon: 'hourglass-outline', color: '#FDE68A' },
  { id: 'inglese', name: 'Inglese', description: 'Grammatica, lessico, comprensione', icon: 'language-outline', color: '#FFE4E6' },
  { id: 'francese', name: 'Francese', description: 'Grammatica, lessico, comprensione', icon: 'language-outline', color: '#FCE7F3' },
  { id: 'italiano', name: 'Italiano', description: 'Grammatica, scrittura, testi', icon: 'create-outline', color: '#F3E8FF' },
  { id: 'tedesco', name: 'Tedesco', description: 'Grammatica, lessico, comprensione', icon: 'language-outline', color: '#E2E8F0' },
  { id: 'informatica', name: 'Informatica', description: 'Programmazione, algoritmi, reti', icon: 'code-slash-outline', color: '#CFFAFE' },
  { id: 'economia', name: 'Economia', description: 'Mercato, bilanci, finanza personale', icon: 'trending-up-outline', color: '#ECFCCB' },
  { id: 'educazione-civica', name: 'Educazione civica', description: 'Costituzione, diritti, cittadinanza', icon: 'people-outline', color: '#FFEDD5' },
  { id: 'letteratura', name: 'Letteratura', description: 'Autori, opere, movimenti', icon: 'book-outline', color: '#EDE9FE' },
  { id: 'arte', name: 'Arte', description: 'Storia dell’arte, tecniche, analisi', icon: 'color-palette-outline', color: '#FAE8FF' },
  { id: 'musica', name: 'Musica', description: 'Teoria, storia, ascolto', icon: 'musical-notes-outline', color: '#FEE2E2' },
];
