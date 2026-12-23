// Backup della biblioteca didattica in un file sul tuo computer.
//
// Scarica tutte le lezioni, le traduzioni, la mappa del programma e i dati
// didattici, e li scrive in un unico file JSON con la data nel nome.
// Non salva nessuna chiave: ti chiede email e password, le stesse dell'app.
//
// Uso:  node scripts/backup-biblioteca.cjs
//
const fs = require('fs');
const path = require('path');
const readline = require('readline');
const { createClient } = require('@supabase/supabase-js');

const RADICE = path.join(__dirname, '..');

// Legge il .env senza dipendenze aggiuntive.
function leggiEnv() {
  const file = path.join(RADICE, '.env');
  if (!fs.existsSync(file)) {
    console.error('Non trovo il file .env nella cartella del progetto.');
    process.exit(1);
  }
  const env = {};
  for (const riga of fs.readFileSync(file, 'utf8').split('\n')) {
    const i = riga.indexOf('=');
    if (i > 0) env[riga.slice(0, i).trim()] = riga.slice(i + 1).trim();
  }
  return env;
}

function chiedi(domanda, nascondi = false) {
  return new Promise((risolvi) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (!nascondi) {
      rl.question(domanda, (r) => { rl.close(); risolvi(r.trim()); });
      return;
    }
    // Password: non la mostro mentre la scrivi.
    process.stdout.write(domanda);
    const onData = (char) => {
      if (['\n', '\r', '\u0004'].includes(char.toString())) {
        process.stdin.removeListener('data', onData);
        return;
      }
      process.stdout.write('*');
    };
    process.stdin.on('data', onData);
    rl.question('', (r) => { rl.close(); process.stdout.write('\n'); risolvi(r.trim()); });
  });
}

// Scarica una tabella intera, a pagine: l'API ne restituisce al massimo
// un migliaio per volta, quindi senza le pagine mancherebbero delle righe.
async function scaricaTutto(sb, tabella) {
  const PAGINA = 500;
  const righe = [];
  for (let da = 0; ; da += PAGINA) {
    const { data, error } = await sb.from(tabella).select('*').range(da, da + PAGINA - 1);
    if (error) throw new Error(`${tabella}: ${error.message}`);
    righe.push(...data);
    process.stdout.write(`\r  ${tabella}: ${righe.length} righe`);
    if (data.length < PAGINA) break;
  }
  process.stdout.write('\n');
  return righe;
}

(async () => {
  const env = leggiEnv();
  const url = env.EXPO_PUBLIC_SUPABASE_URL;
  const key = env.EXPO_PUBLIC_SUPABASE_KEY;
  if (!url || !key) {
    console.error('Nel .env mancano EXPO_PUBLIC_SUPABASE_URL o EXPO_PUBLIC_SUPABASE_KEY.');
    process.exit(1);
  }

  console.log('Backup della biblioteca StudyNova\n');
  const email = await chiedi('Email del tuo account: ');
  const password = await chiedi('Password: ', true);

  const sb = createClient(url, key, { auth: { persistSession: false } });
  const { error: erroreLogin } = await sb.auth.signInWithPassword({ email, password });
  if (erroreLogin) {
    console.error('\nAccesso non riuscito:', erroreLogin.message);
    console.error('Controlla email e password, le stesse che usi nell\'app.');
    process.exit(1);
  }
  console.log('\nAccesso riuscito. Scarico:\n');

  const tabelle = ['lessons', 'lesson_translations', 'curriculum', 'lesson_meta'];
  const dati = {};
  for (const t of tabelle) {
    try {
      dati[t] = await scaricaTutto(sb, t);
    } catch (e) {
      // Una tabella che non esiste ancora non deve fermare il backup.
      console.log(`  ${t}: saltata (${e.message})`);
      dati[t] = [];
    }
  }

  const oggi = new Date().toISOString().slice(0, 10);
  const nomeFile = path.join(RADICE, `studynova-biblioteca-${oggi}.json`);
  const contenuto = {
    creato_il: new Date().toISOString(),
    conteggi: Object.fromEntries(tabelle.map((t) => [t, dati[t].length])),
    dati,
  };
  fs.writeFileSync(nomeFile, JSON.stringify(contenuto, null, 1), 'utf8');

  const peso = (fs.statSync(nomeFile).size / 1024 / 1024).toFixed(1);
  console.log('\nFatto.');
  console.log(`  file:  ${nomeFile}`);
  console.log(`  peso:  ${peso} MB`);
  for (const t of tabelle) console.log(`  ${t}: ${dati[t].length}`);
  console.log('\nTieni questo file al sicuro: e\' la copia di tutto il lavoro.');
  await sb.auth.signOut();
})();
