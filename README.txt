PULSE COACH AI - NUOVA VERSIONE

FILE PER GITHUB PAGES
- index.html
- manifest.webmanifest
- sw.js
- icon.svg

Carica questi quattro file nella cartella principale del repository GitHub Pages.
Non caricare solo lo ZIP: estrailo prima e carica i file contenuti.

AI REALE (CLOUDFLARE WORKERS AI)
- worker.js
- wrangler.toml

Il Worker e un servizio separato dal sito GitHub Pages.
Dopo averlo pubblicato su Cloudflare, copia l'indirizzo del Worker e inseriscilo in Pulse Coach > Profilo > Collegamento AI.
L'endpoint richiesto e /api/coach.

Il progetto usa il modello Cloudflare Workers AI @cf/zai-org/glm-4.7-flash.
Il piano gratuito Workers AI ha una quota giornaliera; oltre la quota, le richieste vengono bloccate sul piano gratuito. Non e un servizio illimitato.

ESERCIZI E VIDEO
Il catalogo contiene 116 esercizi. I video sono caricati da una libreria esterna quando disponibili. Se un video non e presente, l'app propone una ricerca YouTube per quel movimento.
Nessuna GIF e nessuna animazione 3D degli esercizi.

DATI
Profilo, diario e progressi sono salvati localmente nel browser. Quando usi il Coach AI, il messaggio e il profilo vengono inviati al Worker Cloudflare per generare la risposta. Il Worker non salva lo storico delle chat.
