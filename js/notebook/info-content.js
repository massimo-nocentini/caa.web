// Content of the "Informazioni" page (pure data, Italian). Rendered by info.js.
//
// HONESTY RULES for whoever edits this file:
// * SOURCE_GROUPS lists ONLY sources that were actually consulted while choosing the
//   vocabulary (research done in December 2026; the list of what was read, and how, was
//   kept by the research notes). Each `note` says what the source was used for, without
//   inflating it. `access` records how much of it was read (see ACCESS): when only a search
//   summary or a description was seen, say so.
// * DESIGN_REFERENCES are general ideas the interface is based on: they were NOT read as
//   documents for this project. Keep them separate from the consulted sources.
// * Do not add a source here unless it was really consulted.

/** When the sources were consulted. */
export const CONSULTED = { iso: '2026-12', label: 'dicembre 2026' };

/** How much of a source was read (shown as a small label next to its title). */
export const ACCESS = {
  full: 'letta per intero',
  summary: 'solo il riassunto della ricerca',
  description: 'consultata solo la descrizione',
  citation: 'nota solo tramite citazioni',
};

export const INFO_INTRO = [
  'Questa pagina racconta su che cosa si basa il Quaderno CAA: le fonti consultate per scegliere le parole, le idee da cui nasce l’interfaccia, come sono stati disegnati i simboli e come sono trattati i dati.',
  'Abbiamo cercato di essere precisi: le fonti consultate davvero sono separate dai riferimenti generali, e accanto a ogni fonte è indicato per che cosa è servita.',
];

export const SOURCES_INTRO = [
  `Queste fonti sono state consultate a ${CONSULTED.label}, durante la scelta del vocabolario (quali parole avere, in che ordine di priorità, con quale grammatica). Le ricerche sono state fatte con l’aiuto di assistenti di intelligenza artificiale, che hanno letto le pagine e annotato per che cosa servivano.`,
  'Molte fonti sono state viste solo attraverso il riassunto dei risultati di un motore di ricerca, senza aprire il documento: in quei casi lo indichiamo accanto al titolo. Le fonti hanno guidato la scelta delle parole, non i disegni.',
];

/** Consulted sources, grouped. Every source: { id, title, url, note, access? }. */
export const SOURCE_GROUPS = [
  {
    id: 'frequenza',
    title: 'Frequenza e vocabolario di base',
    intro: 'Per capire quali parole sono più usate in italiano e dare loro la precedenza.',
    sources: [
      {
        id: 'demauro-internazionale',
        title: 'T. De Mauro, «Il Nuovo vocabolario di base della lingua italiana» (Internazionale, 2016)',
        url: 'https://www.internazionale.it/opinione/tullio-de-mauro/2016/12/23/il-nuovo-vocabolario-di-base-della-lingua-italiana',
        note: 'Le fasce di frequenza del vocabolario di base (fondamentale, circa 2000 parole; alto uso, circa 3000; alta disponibilità, circa 2500), usate per stabilire le priorità e come riferimento generale di frequenza (per esempio per «che» e «ogni»). È citato anche dalla letteratura italiana sulla CAA. Consultato in due ricerche; in una delle due solo attraverso il riassunto.',
      },
      {
        id: 'nvdb-elenco',
        title: 'Nuovo vocabolario di base 2016: elenco completo delle parole (PDF collegato dall’articolo di Internazionale)',
        url: 'https://www.dropbox.com/scl/fi/uwhxufh3qv3g1cqhd0va9/De-Mauro-Base-2026.pdf?rlkey=w63t2a0fofldolc97d7edgxxo',
        access: 'full',
        note: 'Il PDF è stato elaborato riconoscendo lo stile del carattere (grassetto = fondamentale, tondo = alto uso, corsivo = alta disponibilità): 7191 lemmi (2000, 2992 e 2231). Da qui viene la fascia di frequenza di ogni parola candidata.',
      },
      {
        id: 'ilpost-vdb',
        title: 'Il Post, «Il nuovo vocabolario di base della lingua italiana» (29 dicembre 2016)',
        url: 'https://www.ilpost.it/2016/12/29/nuovo-vocabolario-lingua-italiana/',
        note: 'Come è stata costruita la fascia di alta disponibilità (2300 parole del 1980, riverificate con studenti).',
      },
      {
        id: 'lessico-elementare',
        title: 'TD Tecnologie Didattiche (CNR-ITD): articolo che cita Marconi, Ott, Pesenti, Ratti, Tavella, «Lessico elementare» (Zanichelli, 1994)',
        url: 'https://ijet.itd.cnr.it/index.php/td/article/download/751/684',
        note: 'Indica il Lessico elementare come lista di frequenza di riferimento per i bambini della scuola primaria. Usato solo come appoggio secondario per i verbi delle abitudini di casa.',
      },
    ],
  },
  {
    id: 'pvb',
    title: 'Primo vocabolario del bambino',
    intro: 'Il «Primo Vocabolario del Bambino» (PVB) è la versione italiana del questionario MacArthur-Bates CDI, che elenca le parole che i bambini piccoli conoscono e usano. È stata la fonte principale per scegliere le parole.',
    sources: [
      {
        id: 'wordbank-it-ws',
        title: 'Wordbank (langcog): definizione dello strumento italiano «Parole e Frasi» (Italian_WS, file CSV)',
        url: 'https://raw.githubusercontent.com/langcog/wordbank/master/raw_data/Italian_WS/%5BItalian_WS%5D.csv',
        access: 'full',
        note: 'Fonte principale: le liste complete del PVB «Parole e Frasi» (103 parole di azione, 63 parole che descrivono, più pronomi, quantificatori e parole di collegamento). Le parole mancanti nel quaderno sono state trovate confrontando queste liste con quelle già presenti.',
      },
      {
        id: 'pvb-completa',
        title: 'Il Primo Vocabolario del Bambino, scheda «Parole e Frasi», forma completa (Caselli e Casadio, ISTC-CNR), PDF',
        url: 'https://istc.cnr.it/sites/default/files/u82/pvb_parole_e_frasi_forma_completa.pdf',
        access: 'full',
        note: 'Il PDF è stato scaricato e ne sono state estratte tutte le 23 sezioni (animali, veicoli, giocattoli, cibo, vestiti, corpo, oggetti di casa, mobili e stanze, all’aperto, posti, persone, routine, verbi, aggettivi, pronomi, domande, preposizioni, articoli e quantificatori, congiunzioni, avverbi…). Ogni parola candidata è stata confrontata con queste liste.',
      },
      {
        id: 'pvb-pf-breve',
        title: 'Il Primo Vocabolario del Bambino, scheda «Parole e Frasi», forma breve (ISTC-CNR), PDF',
        url: 'https://istc.cnr.it/sites/default/files/u82/pvb_parole_e_frasi_forma_breve.pdf',
        note: 'Parole della forma breve come passeggiare, raccontare, conoscere, leggero, sbagliato, ultimo, quello, nostro.',
      },
      {
        id: 'pvb-gp-breve',
        title: 'Il Primo Vocabolario del Bambino, scheda «Gesti e Parole», forma breve (ISTC-CNR), PDF',
        url: 'https://istc.cnr.it/sites/default/files/u82/pvb_gesti_e_parole_forma_breve.pdf',
        note: 'Parole come dondolare, alto, pesante, rotto, questo, altro, e la lista dei gesti (mescola, spazza, infila la chiave, batte le manine, mette a letto un pupazzo).',
      },
      {
        id: 'pvb-intro',
        title: 'ISTC-CNR, introduzione alla versione italiana del MacArthur-Bates CDI (Primo Vocabolario del Bambino)',
        url: 'https://istc.cnr.it/it/node/76837',
        note: 'Informazioni generali sullo strumento, sulle sue schede e sulle norme (bambini da 8 a 36 mesi). Consultata sia nella versione italiana sia in quella inglese della pagina.',
      },
      {
        id: 'pvb-francoangeli',
        title: 'Caselli, Pasqualetti, Stefanini, «Il primo vocabolario del bambino» (FrancoAngeli), anteprima in PDF',
        url: 'https://static.francoangeli.it/fa-contenuti/area_pdfdemo/1305.83_demo.pdf',
        note: 'Informazioni sull’appendice dedicata ad azioni e gesti e sulle norme d’uso dei verbi.',
      },
      {
        id: 'rinaldi-2004',
        title: 'Rinaldi, Barca, Burani (2004), «First words acquired by Italian children: semantic, grammatical and frequency properties», Psicologia clinica dello sviluppo 8',
        url: 'https://iris.cnr.it/handle/20.500.14243/347662',
        note: 'Le prime parole del PVB (527 parole, 18–30 mesi) sono frequenti anche nel corpus infantile del Lessico elementare e facili da immaginare, e i nomi arrivano prima dei predicati: per questo è stata data priorità ai nomi del PVB.',
      },
      {
        id: 'cnr-cfv-lexvar',
        title: 'CNR, banca dati sulle proprietà semantiche, grammaticali e di frequenza delle prime parole dei bambini italiani (CFV-lexvar.xls)',
        url: 'https://www.cnr.it/en/institutes-databases/database/612/a-database-for-semantic-grammatical-and-frequency-properties-of-the-first-words-acquired-by-italian-children-database-cfv-lexvar-xls',
        access: 'description',
        note: 'Conferma che per ogni parola del PVB esistono la frequenza nei testi scritti per bambini (Lessico elementare) e l’età di acquisizione. Il file non si poteva scaricare dalla pagina: è stata letta solo la descrizione.',
      },
      {
        id: 'childes-calambrone',
        title: 'CHILDES, corpus italiano Calambrone (Cipriani e altri)',
        url: 'https://childes.talkbank.org/access/Romance/Italian/Calambrone.html',
        access: 'description',
        note: 'Solo la descrizione del corpus (6 bambini con sviluppo tipico, registrazioni a casa nel tempo). Non sono state consultate trascrizioni.',
      },
      {
        id: 'childes-antelmi',
        title: 'CHILDES, corpus italiano Antelmi',
        url: 'https://talkbank.org/childes/access/Romance/Italian/Antelmi.html',
        access: 'description',
        note: 'Solo la descrizione del corpus (un bambino, da 2 anni e 2 mesi a 3 anni e 4 mesi).',
      },
    ],
  },
  {
    id: 'caa',
    title: 'Pratica della CAA',
    intro: 'Come si traducono le frasi in simboli in Italia, come si organizzano le tabelle e quali parole servono per comunicare.',
    sources: [
      {
        id: 'bottega-libri-simboli',
        title: '«La bottega dei libri in simboli» (Fondazione Paideia, 2022), PDF',
        url: 'https://fondazionepaideia.it/wp-content/uploads/2024/02/La-bottega-dei-libri-in-simboli_2022.pdf',
        access: 'full',
        note: 'Regole italiane per tradurre i testi in simboli: ogni preposizione, semplice o articolata, ha il suo simbolo; i pronomi tonici hanno un simbolo, i pronomi atoni oggetto e riflessivi stanno nell’etichetta del verbo, quelli indiretti hanno un simbolo; i possessivi stanno nella cornice del nome; indefiniti e interrogativi hanno un simbolo. Parla anche dei verbi come diventare e sembrare e dell’esempio di «acchiapparella».',
      },
      {
        id: 'usr-er-caa-scuola',
        title: 'USR Emilia-Romagna, Studi e Documenti n. 32 (2021): «La CAA a scuola» (Mazzocchi e altri), PDF',
        url: 'https://www.istruzioneer.gov.it/wp-content/uploads/2021/04/4.-Mazzocchi-et-al._-SD32_2021.pdf',
        access: 'full',
        note: 'La distinzione tra tabelle a tema (giochi, cibo, vestiti) e tabelle principali con le parole di base (basta, sono stanco, grazie), come si scrivono le etichette, e la posizione di ISAAC Italia sul linguaggio semplificato. È servita a giustificare tabelle a tema accanto alle parole di base.',
      },
      {
        id: 'play-festival',
        title: 'Play Festival del Gioco: tabella CAA per il gioco (Auxilia, simboli Widgit), PDF',
        url: 'https://www.play-festival.it/assets/Uploads/tabelle-Play-gioco.pdf',
        access: 'full',
        note: 'Il vocabolario di una vera tabella italiana per il gioco: tocca a me / tocca a te, facile, difficile, divertente, facciamo una pausa, posso provare?, troppo rumore. Usato per turno, pausa, facile, difficile e divertente. Sono state prese solo le parole: i simboli Widgit della tabella non sono stati usati.',
      },
      {
        id: 'meneghini-tesi',
        title: 'G. Meneghini, tesi di laurea in Logopedia, Università di Padova (2021/22): narrazione condivisa di storie in CAA, PDF',
        url: 'https://thesis.unipd.it/retrieve/26a50987-8335-47c4-8ce1-0867bd35dec3/Meneghini%20Greta%20tesi%20logopedia.pdf',
        access: 'full',
        note: 'La definizione di IN-book, il legame tra gioco e linguaggio, il passaggio dal gioco funzionale al gioco simbolico con la CAA e il bisogno di messaggi fatti di più simboli. Usata per fare finta, storia, favola e le parole che collegano le frasi.',
      },
      {
        id: 'csca-tabelle-tema',
        title: 'Centro Sovrazonale di Comunicazione Aumentativa (Mario Negri / Lucignolo): programma di un corso sulle tabelle a tema',
        url: 'https://lucignolo-new.marionegri.it/images/Convegni/Convegni_2012/2012_05_11_programma_caa_tabelle_a_tema.pdf',
        access: 'summary',
        note: 'Conferma che il centro di Milano forma all’uso delle tabelle a tema e dei comunicatori con voce (VOCA).',
      },
      {
        id: 'banajee-2003',
        title: 'Banajee, DiCarlo, Stricklin (2003), «Core vocabulary determination for toddlers», AAC 19(2)',
        url: 'https://informahealthcare.com/doi/full/10.1080/0743461031000112034',
        access: 'citation',
        note: 'Il vocabolario di base (core) dei bambini piccoli è fatto soprattutto di pronomi, determinanti, preposizioni e verbi, più che di nomi. È lo sfondo per aver dato priorità a questo / quello, altro, vuoto e pieno.',
      },
      {
        id: 'concetti-relazionali',
        title: 'Biblioteca della Lega del Filo d’Oro: studio sui concetti relazionali di base nelle liste di vocabolario per la CAA (Cooper e Soto, 2024)',
        url: 'https://biblioteca.legadelfilodoro.it/search/detail/the-prevalence-of-relational-basic-concepts-on-core-vocabulary-lists-for-aac-is-/38736',
        access: 'summary',
        note: 'I concetti relazionali di base (spazio, quantità, qualità) sono poco presenti nelle liste di vocabolario di base: per questo ci sono lungo, corto, alto, basso, pieno, vuoto, in mezzo, destra e sinistra.',
      },
      {
        id: 'arasaac-api',
        title: 'ARASAAC, ricerca dei pittogrammi in italiano (API pubblica)',
        url: 'https://api.arasaac.org/v1/pictograms/it/search/mescolare',
        note: 'Usata solo per contare quanti pittogrammi italiani esistono per ogni verbo proposto, come indizio che quella parola si usa nella CAA; sono stati segnalati i verbi senza pittogramma (fare finta, trasformare, sbrigarsi). Nessun pittogramma ARASAAC è stato copiato o usato.',
      },
    ],
  },
  {
    id: 'ospedale',
    title: 'Ospedale e CAA',
    intro: 'Come si usa la CAA nei reparti pediatrici italiani.',
    sources: [
      {
        id: 'asl-cn-savigliano',
        title: 'Cuneodice: i libretti in CAA dell’ASL CN1 per il pronto soccorso pediatrico di Savigliano',
        url: 'https://www.cuneodice.it/varie/cuneo-e-valli/gli-accorgimenti-dell-asl-per-superare-le-barriere-di-comunicazione-con-i-bambini-disabili_41760.html',
        access: 'full',
        note: 'Un esempio italiano di CAA in ospedale: 12 libretti sulle procedure (prelievo, medicazione, tampone, radiografia, ECG, EEG, ustione, ecografia, glicemia, visita pediatrica, pressione). Usato per verificare le parole dell’ospedale e per pediatra e succedere.',
      },
      {
        id: 'asl-to3',
        title: 'Regione Piemonte, ASL TO3 Moncalieri: CAA per i minori non verbali in ospedale',
        url: 'https://www.regione.piemonte.it/web/node/22797',
        access: 'summary',
        note: 'Il personale dell’ospedale usa strumenti di CAA per spiegare procedure e sintomi.',
      },
      {
        id: 'gaslini-tesi',
        title: 'Università di Genova, tesi sulla CAA nella neuropsichiatria infantile dell’Istituto Gaslini',
        url: 'https://unire.unige.it/handle/123456789/10400',
        access: 'summary',
        note: 'Tabelle visive per le regole del reparto e le procedure in un ospedale pediatrico italiano (citata anche dalla revisione finale del vocabolario).',
      },
      {
        id: 'feltre-tesi',
        title: 'Università di Padova, tesi (Eccher) sui protocolli di comunicazione nei reparti dell’ospedale di Feltre',
        url: 'https://thesis.unipd.it/handle/20.500.12608/58237',
        access: 'summary',
        note: 'Nei reparti pediatrici e nei pronto soccorso italiani raramente esistono protocolli di CAA, a parte le scale del dolore con le figure.',
      },
    ],
  },
  {
    id: 'grammatica',
    title: 'Grammatica italiana',
    intro: 'Per le forme delle parole (plurali, ausiliari, preposizioni, pronomi) e per l’analisi logica.',
    sources: [
      {
        id: 'treccani-pronomi-personali',
        title: 'Treccani, «Pronomi personali» (La grammatica italiana)',
        url: 'https://www.treccani.it/enciclopedia/pronomi-personali_(La-grammatica-italiana)/',
        note: 'L’insieme completo dei pronomi personali (soggetto; tonici me, te, sé; atoni mi, ti, lo, la, gli, le, ne, ci, vi, li; combinati glielo, me lo) e l’uso di egli, ella, esso.',
      },
      {
        id: 'treccani-pronomi-relativi',
        title: 'Treccani, «Pronomi relativi» (La grammatica italiana)',
        url: 'https://www.treccani.it/enciclopedia/pronomi-relativi_(La-grammatica-italiana)/',
        note: '«Che» (invariabile, soggetto e oggetto), «cui» (dopo una preposizione) e «il quale».',
      },
      {
        id: 'treccani-preposizioni',
        title: 'Treccani, «Preposizioni» (La grammatica italiana)',
        url: 'https://www.treccani.it/enciclopedia/preposizioni_(La-grammatica-italiana)/',
        note: 'Le preposizioni improprie (davanti, dietro, dopo, fuori, lontano, lungo, mediante, prima, sopra, sotto) e locuzioni come «in compagnia di».',
      },
      {
        id: 'libreriamo-preposizioni',
        title: 'Libreriamo, «Lingua italiana: quali sono le preposizioni improprie?»',
        url: 'https://libreriamo.it/lingua-italiana/lingua-italiana-quali-preposizioni/',
        access: 'summary',
        note: 'Preposizioni improprie e locuzioni come a causa di, per mezzo di, in mezzo a, di fronte a, accanto a.',
      },
      {
        id: 'columbia-preposizioni',
        title: 'Columbia University, grammatica italiana: tabella delle preposizioni articolate',
        url: 'https://columbia.edu/itc/italian/resources/italiansite/GRAMMAR/PREPOSIZIONI/PREPOSIZIONI-REGOLE.htm',
        access: 'summary',
        note: 'L’elenco completo delle preposizioni articolate (al, allo, alla, ai, agli, alle, all’ e le altre), usato per i sinonimi delle preposizioni.',
      },
      {
        id: 'crusca-egli-lui',
        title: 'Accademia della Crusca, consulenza «Egli e lui soggetto»',
        url: 'https://accademiadellacrusca.it/it/consulenza/egli-e-lui-soggetto/320',
        access: 'summary',
        note: 'Conferma che lui e lei sono le normali forme di soggetto: egli, ella ed esso non hanno bisogno di simboli propri.',
      },
      {
        id: 'studentville-complementi',
        title: 'Studentville, «Analisi logica: complementi indiretti»',
        url: 'https://www.studentville.it/appunti/analisi-logica-complementi-indiretti/',
        note: 'L’elenco dei complementi con le loro domande (materia, argomento, vantaggio, limitazione, paragone, esclusione con «senza», sostituzione con «invece di», concessivo, moto per luogo, distributivo).',
      },
      {
        id: 'focusjunior-aggettivi',
        title: 'Focus Junior, «Gli aggettivi qualificativi» (scuola primaria)',
        url: 'https://www.focusjunior.it/?p=182879',
        note: 'Esempi di aggettivi della scuola primaria (colori come rosso, verdi, azzurre, rosa; calda e profumata; simpatici; peloso).',
      },
      {
        id: 'treccani-rimbalzare',
        title: 'Treccani Vocabolario, «rimbalzare»',
        url: 'https://www.treccani.it/vocabolario/rimbalzare/',
        note: 'L’ausiliare del passato: essere, e anche avere.',
      },
      {
        id: 'treccani-volare',
        title: 'Treccani Vocabolario, «volare»',
        url: 'https://www.treccani.it/vocabolario/volare2/',
        note: 'L’ausiliare del passato: per lo più avere, essere quando si dice dove si va.',
      },
      {
        id: 'treccani-scivolare',
        title: 'Treccani Vocabolario, «scivolare»',
        url: 'https://www.treccani.it/vocabolario/scivolare/',
        note: 'L’ausiliare del passato: essere.',
      },
      {
        id: 'treccani-rotolare',
        title: 'Treccani Vocabolario, «rotolare»',
        url: 'https://www.treccani.it/vocabolario/rotolare/',
        note: 'L’ausiliare del passato: essere, quando il verbo è intransitivo.',
      },
      {
        id: 'treccani-galleggiare',
        title: 'Treccani Vocabolario, «galleggiare»',
        url: 'https://www.treccani.it/vocabolario/galleggiare/',
        note: 'L’ausiliare del passato: avere.',
      },
      {
        id: 'treccani-strisciare',
        title: 'Treccani Vocabolario, «strisciare»',
        url: 'https://www.treccani.it/vocabolario/strisciare/',
        note: 'L’ausiliare del passato: avere, quando il verbo è intransitivo.',
      },
      {
        id: 'libreriamo-invariabili',
        title: 'Libreriamo, «Parole invariabili al plurale»',
        url: 'https://libreriamo.it/lingua-italiana/errori-litaliano-nomi-invariabili/',
        access: 'summary',
        note: 'Nomi accorciati che non cambiano al plurale: foto, auto, moto, bici, radio.',
      },
      {
        id: 'fanfani-forestierismi',
        title: 'M. Fanfani, «Forestierismi» (Università di Firenze), PDF',
        url: 'https://flore.unifi.it/bitstream/2158/675917/1/Forestierismi%202_Prof.%20Fanfani.pdf',
        access: 'summary',
        note: 'Tram, bar e camion come parole straniere non adattate, che non cambiano al plurale.',
      },
      {
        id: 'patota-plurale-stranieri',
        title: 'Oblique, «Il plurale dei nomi stranieri» (dispensa da Patota), PDF',
        url: 'https://www.oblique.it/images/formazione/dispense/plurale_nomistranieri.pdf',
        access: 'summary',
        note: 'La regola per cui i nomi stranieri non adattati restano uguali al plurale (film, computer, chalet).',
      },
    ],
  },
  {
    id: 'giochi',
    title: 'Giochi, giocattoli e musica',
    intro: 'Per le parole del gioco, a casa, in cortile e al parco.',
    sources: [
      {
        id: 'greenme-giochi',
        title: 'greenMe, «Analfabetismo motorio: 10 giochi da riscoprire»',
        url: 'https://www.greenme.it/lifestyle/bambini/analfabetismo-motorio-giochi-da-riscoprire/',
        access: 'full',
        note: 'Giochi tradizionali e il loro occorrente: nascondino e la tana, campana (con i nomi regionali), elastico, un-due-tre-stella, ruba bandiera, mosca cieca, salto della corda.',
      },
      {
        id: 'nostrofiglio-giochi-una-volta',
        title: 'nostrofiglio.it, «Giochi di una volta all’aperto»',
        url: 'https://www.nostrofiglio.it/giochi/giochi-di-una-volta-all-aperto-e-attivita-da-riscoprire-con-i-bambini',
        access: 'summary',
        note: 'Conferma dei giochi tradizionali: nascondino, mosca cieca, campana, biglie.',
      },
      {
        id: 'modena-movimparo',
        title: 'Comune di Modena, «Movimparo» (giochi nei cortili), PDF',
        url: 'https://memoesperienze.comune.modena.it/movimparo/pdf/2_2010_pp.%20131-134.pdf',
        access: 'summary',
        note: 'Giochi di cortile: mosca cieca, campana, stella, nascondino.',
      },
      {
        id: 'osm-playground',
        title: 'OpenStreetMap wiki, «IT:Key:playground» e «IT:Tag:leisure=playground»',
        url: 'https://wiki.openstreetmap.org/wiki/IT:Key:playground',
        access: 'summary',
        note: 'I nomi dei giochi del parco: scivolo, altalena, dondolo, giochi a molla, giostra, sabbiera.',
      },
      {
        id: 'brescia-attrezzature',
        title: 'Comune di Brescia, «Attrezzature ludiche scuole», PDF',
        url: 'https://www.comune.brescia.it/sites/default/files/2024-06/Attrezzature%20ludiche%20scuole%20-%20Gli%20interventi%20realizzati.pdf',
        access: 'summary',
        note: 'Nomi dei giochi nei cortili delle scuole, come sabbiera.',
      },
      {
        id: 'langeek-parco',
        title: 'LanGeek, lista di parole italiane del parco giochi',
        url: 'https://langeek.co/en-IT/vocab/subcategory/4228/word-list',
        access: 'summary',
        note: 'Cavallo o cavallino a dondolo, giostra e carosello.',
      },
      {
        id: 'kirstein-percussioni',
        title: 'Kirstein / AIYAPLAY, set di percussioni per bambini',
        url: 'https://www.kirstein.de/it/Batterie-e-Percussioni/Percussioni/Percussioni-Per-Bambini/Classic-Cantabile-Starter-Set-Percussione-per-Bambini-13-Pezzi.html',
        access: 'summary',
        note: 'Strumenti musicali giocattolo: xilofono, maracas, triangolo, tamburello, flauto, armonica, campanelli.',
      },
    ],
  },
  {
    id: 'domini',
    title: 'Casa, mestieri, attrezzi, animali, veicoli e fiabe',
    intro: 'Per gli altri gruppi di parole aggiunti al quaderno.',
    sources: [
      {
        id: 'bolzano-casa',
        title: 'Provincia di Bolzano, unità didattica «La casa» (livello A1)',
        url: 'https://provincia.bz.it/bildung-sprache/sprachen/downloads/Unita_didattica_La_casa.docx',
        access: 'summary',
        note: 'Le stanze della casa: cucina, bagno, camera da letto, corridoio, salotto, giardino.',
      },
      {
        id: 'logopedicum',
        title: 'Logopedicum, «Maxiloto vita quotidiana» e fotografie di oggetti scolastici',
        url: 'https://logopedicum.com/it/prodotto/maxiloto-vita-quotidiana',
        access: 'summary',
        note: 'Materiali per la logopedia con oggetti di cucina, bagno e aula.',
      },
      {
        id: 'piemonte-mestieri',
        title: 'Regione Piemonte, schede di orientamento sulle professioni per la scuola primaria',
        url: 'https://www.regione.piemonte.it/web/media/14664/download',
        access: 'summary',
        note: 'Le schede sui mestieri per la scuola primaria e lo schema «chi è / che cosa fa».',
      },
      {
        id: 'pearson-mestieri',
        title: 'Pearson, «Tutti i mestieri del mondo» (classe prima), PDF',
        url: 'https://it.pearson.com/content/dam/region-core/italy/pearson-italy/pdf/primaria/Risorse%20didattiche%20Lettere/ITALY%20-%20DOCENTI%20-%20SCUOLA%20PRIMARIA%20-%202016%20-%20Risorse%20didattiche%20Linguaggi%20espressivi%20-%20PDF%20-%20Classe%201%20Tutti%20i%20mestieri%20del%20mondo.pdf',
        access: 'summary',
        note: 'Un’unità didattica sui mestieri usata in prima elementare.',
      },
      {
        id: 'opitec-utensili',
        title: 'Opitec, scheda di lavoro sugli utensili (classi prima e seconda), PDF',
        url: 'https://www.opitec.com/media/14/d7/c4/1772446693/Z301D002bi.pdf',
        access: 'summary',
        note: 'Nomi degli attrezzi (cacciavite, raspa, martello, trapano, seghetto, sega, punteruolo, righello, pinze, forbici), presi dal riassunto della ricerca: il testo del PDF non è stato possibile estrarlo.',
      },
      {
        id: 'libreriamo-animali',
        title: 'Libreriamo, «74 versi degli animali»',
        url: 'https://libreriamo.it/lingua-italiana/versi-degli-animali-italiano-giusto/',
        access: 'full',
        note: 'Un elenco di animali: di casa, della fattoria, selvatici, uccelli, insetti e animali del mare.',
      },
      {
        id: 'orizzontescuola-fattoria',
        title: 'OrizzonteScuola, gli animali della fattoria (scuola dell’infanzia)',
        url: 'https://www.orizzontescuola.it/inglese-per-bambini-insegnare-gli-animali-della-fattoria-giocando/',
        access: 'summary',
        note: 'Gli animali della fattoria che si imparano alla scuola dell’infanzia.',
      },
      {
        id: 'veicoli-cantiere',
        title: 'Ilprodottomigliore, veicoli da cantiere giocattolo',
        url: 'https://www.ilprodottomigliore.it/veicoli-da-cantiere-giocattolo',
        access: 'summary',
        note: 'I mezzi da cantiere giocattolo: ruspa, escavatore, betoniera, gru, rullo compressore, camion ribaltabile, trattore.',
      },
      {
        id: 'wikipedia-fiabe-italiane',
        title: 'Wikipedia, «Italian Folktales» (Italo Calvino, «Fiabe italiane»)',
        url: 'https://wikipedia.com/wiki/Italian_Folktales',
        access: 'summary',
        note: 'Informazioni sulle 200 fiabe regionali raccolte da Calvino (1956).',
      },
      {
        id: 'rizzoli-narrativa',
        title: 'Rizzoli Education, «Vivere i testi» (volume di narrativa), PDF',
        url: 'https://www.rizzolieducation.it/content/uploads/2021/05/192_extracted_3020508-VIVERE-I-TESTI-VOL.-NARRATIVA.pdf',
        access: 'summary',
        note: 'I personaggi delle fiabe chiamati con il loro ruolo (il re, la principessa) e alcune note su drago, strega, orco e gigante nelle «Fiabe italiane».',
      },
    ],
  },
  {
    id: 'revisione',
    title: 'Altre fonti della revisione finale',
    intro: 'Alla fine una revisione ha ricontrollato che cosa mancava e che cosa era poco adatto ai bambini in ospedale (per esempio parole che fanno paura). Oltre ad alcune fonti già elencate sopra, ha citato queste pagine.',
    sources: [
      {
        id: 'nostrofiglio-giochi-cortile',
        title: 'nostrofiglio.it, giochi da cortile per bambini',
        url: 'https://www.nostrofiglio.it/giochi/giochi-da-cortile-per-bambini',
        note: 'Giochi di cortile come rubabandiera, strega comanda colore, palla prigioniera e nascondino.',
      },
      {
        id: 'milanofree-giochi-strada',
        title: 'MilanoFree, «Una volta si giocava così: i giochi di strada e con la palla di un tempo»',
        url: 'https://www.milanofree.it/milano/tradizioni/una-volta-si-giocava-cosi-i-giochi-di-strada-e-con-la-palla-di-un-tempo.html',
        note: 'Altri giochi di strada e con la palla della tradizione italiana.',
      },
      {
        id: 'catedu-arasaac',
        title: 'CATEDU, manuale su ARASAAC: «Ci comunichiamo con i pittogrammi» (capitolo esportato in PDF)',
        url: 'https://libros.catedu.es/books/arasaac/chapter/m2-nos-comunicamos-con-pictogramas/export/pdf',
        note: 'Esempi di tabelle tematiche e di parole di base in stile ARASAAC (per esempio i mesi dell’anno). Solo come confronto per le parole: nessun pittogramma è stato usato.',
      },
    ],
  },
];

/** Local files read by the research (no link: they are part of this project). */
export const PROJECT_FILES_NOTE = 'Le ricerche hanno letto anche i file del progetto stesso (l’elenco delle parole già presenti, la grammatica in js/grammar/it.js e js/grammar/roles.js, l’elenco dei simboli in js/symbols/registry.js), per non creare doppioni e per far corrispondere le nuove parole a quello che la grammatica del quaderno sa già fare.';

export const DESIGN_INTRO = 'Riferimenti generali, non documenti consultati per questo progetto: sono idee note a chi lavora con la CAA e con il web, da cui nasce l’interfaccia. Quando un’idea compare anche tra le fonti consultate, lo indichiamo.';

/** Ideas the interface is based on. { id, title, text: string[], seeAlso?: source ids, links?: [{title, url}] } */
export const DESIGN_REFERENCES = [
  {
    id: 'colori',
    title: 'Colori per tipo di parola',
    text: [
      'Con «Colori grammaticali» ogni casella ha un colore tenue secondo il tipo di parola. L’idea viene dalle tabelle CAA che colorano le parole per categoria grammaticale, nella tradizione della chiave di Fitzgerald (Fitzgerald key).',
      'È un adattamento: i colori del quaderno (persone gialle, azioni verdi, cose arancioni, aggettivi e avverbi blu, parole sociali rosa, domande viola, parole piccole grigie, «no / non» rossa) sono una scelta nostra e non riproducono esattamente i colori originali di nessuna chiave.',
    ],
  },
  {
    id: 'simboli-sopra',
    title: 'Un simbolo sopra ogni parola',
    text: [
      'Scrivere e vedere comparire un simbolo sopra ogni parola è un modo di lavorare reso noto dagli editor di scrittura con simboli, come SymWriter di Widgit. Il quaderno si ispira a questa idea.',
      'Nessun simbolo è copiato da Widgit, ARASAAC, PCS o da altri insiemi di simboli: tutti i disegni sono originali (vedi «Come sono stati creati i simboli»). Tra le fonti consultate, la tabella di gioco con simboli Widgit e la ricerca su ARASAAC sono servite solo per le parole.',
    ],
    seeAlso: ['play-festival', 'arasaac-api'],
  },
  {
    id: 'grammatica-visibile',
    title: 'La grammatica disegnata sul simbolo',
    text: [
      'Il plurale (due copie del simbolo), il passato e il futuro (una freccia verso sinistra o verso destra) e la negazione (una barra rossa) sono segni scelti per questo quaderno, in modo che le forme delle parole si vedano anche senza leggere. Le regole italiane su quali parole ricevono un proprio simbolo (preposizioni, pronomi…) sono state confrontate con una fonte consultata.',
    ],
    seeAlso: ['bottega-libri-simboli'],
  },
  {
    id: 'analisi-logica',
    title: 'Analisi logica',
    text: [
      'Le parentesi con le etichette sotto la frase (soggetto, predicato, complementi) seguono l’analisi logica che si studia nella scuola italiana. L’elenco dei complementi e delle loro domande è stato ricontrollato su una fonte consultata.',
    ],
    seeAlso: ['studentville-complementi'],
  },
  {
    id: 'in-book',
    title: 'IN-book e libri in simboli',
    text: [
      'In Italia la CAA si usa molto con gli IN-book, libri illustrati in cui ogni parola del testo ha il suo simbolo. È una pratica nota, ed è anche descritta in due fonti consultate per questo progetto.',
    ],
    seeAlso: ['meneghini-tesi', 'bottega-libri-simboli'],
  },
  {
    id: 'dolore',
    title: 'Scala del dolore',
    text: [
      'La scala da 0 a 10 con le faccine è un disegno originale del quaderno e non è uno strumento clinico validato. Abbiamo scelto di proposito di non imitare le scale del dolore usate in clinica (come le scale a faccine Wong-Baker FACES o FPS-R): le facce sono nostre e servono solo a comunicare.',
      'Una fonte consultata osserva che nei reparti pediatrici italiani le scale del dolore con le figure sono spesso l’unico aiuto visivo disponibile.',
    ],
    seeAlso: ['feltre-tesi'],
  },
  {
    id: 'web',
    title: 'Tecnologie del web',
    text: [
      'Il quaderno salva i dati nel browser con IndexedDB, chiede al browser di non cancellarli con la Storage API («persistent storage», navigator.storage.persist()) e funziona anche senza connessione grazie a un service worker. Sono standard del web: i link qui sotto sono riferimenti generali (MDN e WHATWG), non documenti consultati per questo progetto.',
    ],
    links: [
      { title: 'MDN, IndexedDB API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API' },
      { title: 'MDN, StorageManager.persist()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist' },
      { title: 'WHATWG, Storage Standard', url: 'https://storage.spec.whatwg.org/' },
      { title: 'MDN, Service Worker API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API' },
    ],
  },
];

/** The other sections: { id, title, paragraphs?: string[], items?: string[], links?: [{title, url}] }. */
export const TEXT_SECTIONS = [
  {
    id: 'simboli',
    title: 'Come sono stati creati i simboli',
    items: [
      'Ogni simbolo è un disegno originale in bianco e nero (un file SVG), fatto apposta per questo quaderno con l’aiuto di assistenti di intelligenza artificiale: Claude di Anthropic e, per alcuni gruppi di simboli aggiunti più tardi, Gemini attraverso lo strumento a riga di comando Antigravity («agy»).',
      'I disegni sono stati controllati guardandoli, in più giri di revisione, e corretti quando non erano chiari.',
      'Nessun simbolo è copiato da Widgit, ARASAAC, PCS o da altri insiemi di simboli.',
      'Il colore si usa solo per le parole dei colori (rosso, verde…). I segni della grammatica (plurale, frecce del tempo, barra rossa della negazione) e i colori tenui dei tipi di parola li aggiunge il quaderno.',
      'Non è un insieme di simboli standardizzato né validato: va provato con i bambini da logopedisti, educatori e altri professionisti. Se un disegno non funziona per un bambino, se ne può scegliere un altro o lasciare la parola solo scritta.',
    ],
  },
  {
    id: 'carattere',
    title: 'Carattere',
    paragraphs: [
      'Il testo usa il carattere Google Sans Flex, distribuito con la licenza SIL Open Font License 1.1 (il testo della licenza è nel file fonts/OFL.txt). Il carattere è incluso nel quaderno e non viene scaricato da Google; è impostato con gli angoli più arrotondati, per un aspetto più morbido.',
    ],
    links: [
      { title: 'Google Fonts, Google Sans Flex', url: 'https://fonts.google.com/specimen/Google+Sans+Flex' },
      { title: 'SIL Open Font License', url: 'https://openfontlicense.org' },
    ],
  },
  {
    id: 'privacy',
    title: 'Privacy',
    items: [
      'Nessun dato lascia il dispositivo: non ci sono server, account, statistiche o pubblicità.',
      'I quaderni sono salvati nel browser di questo dispositivo (IndexedDB, con una copia di riserva). Il quaderno chiede al browser di proteggerli, ma cancellare i dati del browser cancella anche i quaderni.',
      'Per tenere una copia o spostare un quaderno su un altro tablet usate «Esporta» e «Importa» dal Menu.',
      'Il quaderno non contatta altri siti. I link di questa pagina aprono le fonti in una nuova scheda solo se li tocchi.',
    ],
  },
  {
    id: 'avvertenze',
    title: 'Avvertenze',
    items: [
      'Il Quaderno CAA è un aiuto per comunicare: non sostituisce la valutazione del personale sanitario.',
      'La scala del dolore è uno strumento per comunicare, non uno strumento clinico di misura.',
      'Alcuni simboli, soprattutto quelli delle parole astratte (tempo, parole piccole, sentimenti), possono non essere capiti subito: vanno insegnati e usati insieme al bambino.',
      'Le frasi riscritte dal quaderno (plurale, tempo, negazione) vanno sempre ricontrollate da un adulto.',
    ],
  },
];

/** Every consulted source (flat). */
export function allSources() {
  return SOURCE_GROUPS.flatMap(g => g.sources);
}

/** A consulted source by id, or null. */
export function sourceById(id) {
  return allSources().find(s => s.id === id) || null;
}
