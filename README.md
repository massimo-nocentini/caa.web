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
- **Tre tipi di pagina.** *Nuova pagina* chiede che cosa aggiungere:
  - **Frasi**: la pagina di sempre, con le frasi e i simboli sopra le parole.
  - **Tabella**: una griglia di simboli grandi; toccandone uno la casella si illumina e la frase
    intera compare in grande in una striscia sopra la tabella («Ho bisogno dell'acqua», «Mi fa
    male la testa»), così chi sta accanto al bambino la legge. Ci sono dei modelli pronti — *Ho bisogno di…*,
    *Come mi sento*, *Dove mi fa male?*, *Voglio giocare con…*, *Giochiamo!* — oppure una tabella vuota.
    Con **Modifica tabella** si aggiungono simboli dal cassetto, si tolgono, si spostano, si cambia
    la parola o la frase mostrata, l'inizio della frase e il numero di colonne (da 3 a 6).
    In stampa diventa un foglio A4 di caselle, comodo da plastificare.
  - **Scala del dolore**: i numeri da 0 a 10 con le faccine; toccando un numero compare in grande
    «Il mio dolore è 6: ancora di più» e con **Segna nel diario** l'adulto annota ora, valore e una
    nota. Il diario mostra le segnalazioni (la più recente in alto) e un piccolo grafico delle
    ultime 24 ore. *È uno strumento per comunicare, non sostituisce la valutazione del personale
    sanitario.* In modalità bambino la scala si tocca e mostra la frase, ma non scrive nel diario.
- **Dizionario dei simboli** (dal *Menu*): tutti i simboli divisi per categoria, con la forma
  femminile accanto quando c'è (bambino / bambina), la ricerca, il filtro per categoria e tre
  dimensioni. Si apre con una **Legenda** disegnata con i simboli veri: plurale, passato e futuro,
  negazione, articoli, colori dei tipi di parola e analisi logica. *Stampa il dizionario* stampa
  solo quello che si sta guardando.
- **Informazioni** (dal *Menu*): le fonti consultate per scegliere il vocabolario (dicembre 2026),
  divise per argomento, con il link e per che cosa sono servite (e se è stato letto solo il
  riassunto); a parte, i riferimenti generali da cui nasce l'interfaccia, come sono stati creati
  i simboli, il carattere, la privacy e le avvertenze. *Stampa le informazioni* stampa solo
  questa pagina. I contenuti sono in `js/notebook/info-content.js`.
- **Simboli**: un cassetto con le categorie (persone, verbi, corpo, ospedale, cibo…) e la ricerca;
  toccando un simbolo la parola si aggiunge dove si trova il cursore.
- **Modalità bambino**: schermo intero, simboli grandissimi, solo le frasi (o la tabella, o la scala
  del dolore). Toccando una frase, questa si evidenzia e si ingrandisce; toccando un simbolo della
  tabella o un numero della scala, la frase compare in grande in alto. Per uscire bisogna **tenere premuto 2 secondi** il pulsante in alto (così non si esce per sbaglio).
- **Stampa** in A4: ogni pagina su un foglio, con titolo e nome del bambino, simboli grandi e neri.
- **Impostazioni**: dimensione dei simboli (S, M, L, XL), colori grammaticali sì/no,
  parole piccole (articoli, ausiliari) come testo o nascoste, **STAMPATELLO** (i bambini imparano
  prima le maiuscole).
- **Esporta / Importa** un quaderno come file `quaderno-<titolo>.caa.json` (per spostarlo su un altro
  tablet o tenerne una copia).
- **Funziona offline** e si può **installare** sul tablet del reparto ("Aggiungi a schermata Home").

## Privacy

Pensato per un contesto sanitario: **nessun dato lascia il dispositivo**. I quaderni sono salvati
nel browser, in **IndexedDB** (con una copia di riserva nel `localStorage`); non ci sono server,
account, statistiche, font o librerie esterne (una Content-Security-Policy blocca qualsiasi
richiesta verso altri siti). Il carattere **Google Sans Flex** (SIL Open Font License 1.1,
`fonts/OFL.txt`) è incluso nell'app, non scaricato da Google, con l'asse di arrotondamento
al massimo per un aspetto più morbido.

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
js/notebook/                 modello, salvataggio, editor, simboli, modalità bambino, stampa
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

Features: multiple notebooks with three page types (sentences, communication *boards* with
templates and an edit mode, and a 0–10 *pain scale* with faces and a time-stamped diary), a
printable *symbol dictionary* with a visual-grammar legend, an *Informazioni* page listing the sources consulted for the vocabulary (kept apart from general design references), live symbol strips, symbol picker with search,
full-screen *child mode* with a 2-second long-press exit (a tapped sentence is highlighted and
enlarged), A4 printing, JSON export/import, offline support (service worker) and installable PWA.
The app makes no sound: tapping a board cell or a pain value lights it up and shows the full phrase
in large text in a banner above the grid ("Ho bisogno dell'acqua", "Il mio dolore è 6: ancora di
più.") for the communication partner to read; the banner is an `aria-live` region, so screen
readers announce it.
All data stays on the device (IndexedDB, mirrored to `localStorage`, with a `navigator.storage.persist()` request so the browser does not evict it); no external requests.

Development: `npm install`, `npm test` (Node test runner; DOM tests use happy-dom),
`npm run serve`. Symbols can be previewed without a browser with
`node tools/sheet.mjs js/symbols/<file>.js --out out/<name>.png [--render --features '{"number":"pl"}']`.
Deployment: GitHub Actions → GitHub Pages (`.github/workflows/pages.yml`).
See `docs/ARCHITECTURE.md` for the module contract.
