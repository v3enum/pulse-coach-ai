PULSE COACH AI - VERSIONE DEFINITIVA V5

CONTENUTO
- index.html: applicazione web completa.
- manifest.webmanifest: configurazione installabile PWA.
- sw.js: cache aggiornata e pulizia delle vecchie versioni.
- icon.svg: icona dell'app.
- cloudflare/worker.js: backend AI.
- cloudflare/wrangler.toml: configurazione per deploy con Wrangler.

PUBBLICAZIONE SU GITHUB PAGES
1. Apri il repository https://github.com/v3enum/pulse-coach-ai
2. Carica i file index.html, manifest.webmanifest, sw.js e icon.svg nella cartella principale.
3. Se GitHub chiede di sostituire i file omonimi, conferma il commit su main.
4. GitHub Pages deve usare main e /(root).
5. Apri https://v3enum.github.io/pulse-coach-ai/ e ricarica la pagina.

ATTIVAZIONE AI REALE SU CLOUDFLARE
Il Worker e un servizio separato. Per pubblicarlo dalla dashboard Cloudflare:
1. Apri Workers & Pages e crea un nuovo Worker.
2. Apri Edit code e sostituisci il codice con cloudflare/worker.js.
3. Nelle impostazioni del Worker, aggiungi un binding Workers AI con variabile AI.
4. Salva e fai Deploy.
5. Verifica che https://NOME-WORKER.NOME-ACCOUNT.workers.dev/health restituisca ok:true.
6. Nell'app apri Profilo, incolla l'URL base del Worker e premi Salva collegamento.
7. Premi Verifica connessione.

Il modello impostato e @cf/zai-org/glm-4.7-flash. L'uso e soggetto alle quote e ai prezzi del piano Cloudflare del titolare dell'account. Il Worker non salva la cronologia della chat. Il messaggio, il profilo e un contesto recente vengono inviati a Cloudflare per generare la risposta.

DATI E LIMITI
- Non vengono inseriti peso, calorie, allenamenti o statistiche demo.
- Alla prima apertura l'utente deve compilare il profilo.
- Profilo, diario, peso, allenamenti e chat sono salvati localmente nel browser.
- I dati locali non si sincronizzano automaticamente tra dispositivi.
- Il catalogo iniziale contiene oltre 160 esercizi e consente di aggiungere movimenti personalizzati.
- I video diretti sono disponibili solo quando il file esiste nella libreria video indicata. In caso contrario si apre una ricerca YouTube per il movimento.
- Nessuna GIF e nessuna animazione 3D degli esercizi.
- Le stime energetiche sono indicative, non prescrizioni cliniche.
- Prima di vendere abbonamenti servono autenticazione, database remoto, verifica server-side degli abbonamenti, privacy policy e condizioni di vendita. Questa build non attiva pagamenti.

SICUREZZA
Il Worker include una limitazione di richieste per IP best-effort per ogni istanza. Per un servizio pubblico o a pagamento configura anche le regole di rate limiting di Cloudflare e un sistema di autenticazione server-side. Non inserire chiavi segrete nel file HTML.
