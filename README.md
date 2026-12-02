# Quaderno CAA

**Un quaderno di frasi in simboli per i bambini in ospedale.**
Scrivi una frase e sopra ogni parola compare un simbolo disegnato a mano, in bianco e nero,
come negli editor di Comunicazione Aumentativa Alternativa (CAA). La grammatica si vede:

| che cosa         | come appare sul simbolo                                     |
|------------------|-------------------------------------------------------------|
| plurale          | due copie del simbolo, una davanti all'altra                |
| passato          | freccia verso sinistra in alto a sinistra                   |
| futuro           | freccia verso destra in alto a destra                       |
| negazione (non)  | barra rossa diagonale sopra il simbolo                      |
| tipo di parola   | colore tenue della casella (persone gialle, azioni verdi, cose arancioni, aggettivi blu, domande viola…) |

Tutti i disegni sono originali, fatti apposta per questo progetto (non sono copiati da Widgit,
ARASAAC, PCS o altri insiemi di simboli).

## Cosa si può fare

- **Quaderni, pagine, frasi.** Più quaderni (uno per bambino), ognuno con le sue pagine
  ("Come mi sento", "In ospedale", "Domande per il dottore"…). Titolo e nome del bambino in alto.
- **Scrivere e vedere i simboli subito.** *Invio* crea una nuova frase, *Backspace* su una frase
  vuota la cancella, le frecce ↑ ↓ passano da una frase all'altra (*Alt + ↑/↓* la sposta).
- **Toccare un simbolo** per scegliere un altro disegno, mettere la parola al **plurale**, cambiare
  il **tempo** del verbo (passato / presente / futuro), aggiungere la **negazione**, oppure lasciare
  la parola **solo testo**. La frase viene riscritta in italiano corretto:
  *mangio → ho mangiato → mangerò*, *la palla → le palle*, *voglio → non voglio*.
- **Simboli**: un cassetto con le categorie (persone, verbi, corpo, ospedale, cibo…) e la ricerca;
  toccando un simbolo la parola si aggiunge dove si trova il cursore.
- **Lettura ad alta voce** (voce italiana del dispositivo) con la parola evidenziata mentre viene letta;
  anche "Leggi pagina".
- **Modalità bambino**: schermo intero, simboli grandissimi, solo le frasi. Toccando una frase
  viene letta. Per uscire bisogna **tenere premuto 2 secondi** il pulsante in alto (così non si esce per sbaglio).
- **Stampa** in A4: ogni pagina su un foglio, con titolo e nome del bambino, simboli grandi e neri.
- **Impostazioni**: dimensione dei simboli (S, M, L, XL), colori grammaticali sì/no,
  parole piccole (articoli, ausiliari) come testo o nascoste, **STAMPATELLO** (i bambini imparano
  prima le maiuscole), velocità e voce della lettura.
- **Esporta / Importa** un quaderno come file `quaderno-<titolo>.caa.json` (per spostarlo su un altro
  tablet o tenerne una copia).
- **Funziona offline** e si può **installare** sul tablet del reparto ("Aggiungi a schermata Home").

## Privacy

Pensato per un contesto sanitario: **nessun dato lascia il dispositivo**. I quaderni sono salvati
nel browser, in **IndexedDB** (con una copia di riserva nel `localStorage`); non ci sono server,
account, statistiche, font o librerie esterne (una Content-Security-Policy blocca qualsiasi
richiesta verso altri siti).

Il quaderno chiede al browser di **proteggere i dati** (*persistent storage*), così non vengono
cancellati quando lo spazio sul dispositivo finisce. Chrome ed Edge decidono da soli, Firefox lo
chiede una volta, Safari su iPad/iPhone lo concede se il quaderno è aggiunto alla schermata Home.
Lo stato si vede in *Impostazioni → Salvataggio*. Cancellare a mano i dati del browser cancella
comunque anche i quaderni: usate *Esporta* per tenerne una copia.

## Usarlo

È un sito statico. In locale:

```sh
npm install        # solo strumenti di sviluppo (test, anteprime dei simboli)
npm run serve      # poi apri http://localhost:8080
npm test
```

Su GitHub il workflow `.github/workflows/pages.yml` esegue i test e pubblica il sito su
GitHub Pages a ogni push su `main` o `master` (in *Settings → Pages* scegliere *GitHub Actions*
come sorgente).

## Struttura

```
index.html, css/app.css      interfaccia (schermo + stampa)
js/main.js                   avvio
js/notebook/                 modello, salvataggio, editor, simboli, lettura, modalità bambino, stampa
js/render/symbol.js          disegno dei marcatori grammaticali sui simboli
js/grammar/it.js             grammatica italiana (analisi e coniugazioni)
js/symbols/                  i simboli, divisi per categoria
sw.js, manifest.webmanifest  offline e installazione
docs/ARCHITECTURE.md         contratto tra i moduli
```

---

## English

**Quaderno CAA** is a static, build-free web app (HTML + ES modules + CSS) for writing
**AAC (Augmentative and Alternative Communication)** sentences in **Italian**, aimed at children
aged 4–12 in hospital. As you type, every word gets an original hand-drawn black-and-white line
symbol; grammar is visible on the symbols (plural = two copies, past/future = arrows,
negation = red bar, Fitzgerald-style part-of-speech colours). Tapping a symbol lets you pick an
alternative, switch plural/tense/negation (the sentence is rewritten grammatically) or show text only.

Features: multiple notebooks with pages, live symbol strips, symbol picker with search, read-aloud
with word highlighting (Web Speech API, `it-IT`), full-screen *child mode* with a 2-second
long-press exit, A4 printing, JSON export/import, offline support (service worker) and installable PWA.
All data stays on the device (IndexedDB, mirrored to `localStorage`, with a `navigator.storage.persist()` request so the browser does not evict it); no external requests.

Development: `npm install`, `npm test` (Node test runner; DOM tests use happy-dom),
`npm run serve`. Symbols can be previewed without a browser with
`node tools/sheet.mjs js/symbols/<file>.js --out out/<name>.png [--render --features '{"number":"pl"}']`.
Deployment: GitHub Actions → GitHub Pages (`.github/workflows/pages.yml`).
See `docs/ARCHITECTURE.md` for the module contract.
