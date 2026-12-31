
# Eliora — Roadmap di sviluppo

Ultimo aggiornamento: 31 dicembre 2026

## Visione

Eliora è uno spazio personale in cui custodire ricette,
esperienze, progetti e ricordi.

Il ricettario non deve essere soltanto un archivio,
ma uno strumento capace di accompagnare l'utente
prima, durante e dopo la preparazione di una ricetta.

### Principi guida

- Identità visiva calda, personale e riconoscibile.
- Approccio mobile-first.
- Semplicità di utilizzo.
- Integrità e sicurezza dei dati.
- Nessuna perdita silenziosa di informazioni.
- Funzionalità progressive, senza appesantire l'interfaccia.
- Test automatici e verifiche reali prima della pubblicazione.

---

## Avanzamento complessivo

- Attività completate: 19/31
- Avanzamento per numero di attività: 61,3%
- Inizio pianificazione: 21 dicembre 2026
- Obiettivo indicativo: 21 marzo 2027

Le percentuali rappresentano il numero di attività
completate, non il tempo di sviluppo.

| Fase | Attività completate | Avanzamento |
| --- | ---: | ---: |
| A — Consolidamento e usabilità | 9/9 | 100% |
| B — Consultazione del ricettario | 8/8 | 100% |
| C — Conservazione e rigenerazione | 2/6 | 33,3% |
| D — Preparazione guidata e notifiche | 0/8 | 0% |
| Totale | 19/31 | 61,3% |

---

## Fase A — Consolidamento e usabilità

Stato: 9/9 completate

Completata il 28 dicembre 2026.

- [x] Ripristino e verifica dell'ambiente applicativo.
- [x] Importazione delle ricette da Instagram.
- [x] Revisione obbligatoria delle ricette importate.
- [x] Miglioramento del riconoscimento degli ingredienti.
- [x] Campi ingredienti e procedimento ad altezza dinamica.
- [x] Supporto agli intervalli nelle quantità importate.
- [x] Ridimensionamento proporzionale degli intervalli.
- [x] Migliorare l'accessibilità della didascalia originale.
- [x] Segnalare i campi obbligatori mancanti al salvataggio.

### Decisioni funzionali

Validazione:

- Regole di validazione centralizzate in un modulo dedicato.
- Campi obbligatori identificati mediante asterisco.
- Pulsante di salvataggio utilizzabile anche in presenza
  di campi obbligatori non compilati.
- Validazione attivata al tentativo di salvataggio.
- Messaggi di errore specifici accanto ai campi interessati.
- Riepilogo degli errori in prossimità del salvataggio.
- Focus e scorrimento automatico verso il primo campo
  da correggere.
- Rispetto delle preferenze di movimento ridotto.
- Rimozione dinamica degli errori dopo la correzione.
- Validazione coerente tra creazione, modifica,
  variante e importazione.
- Data obbligatoria per la prima preparazione,
  quando prevista.
- Mantenimento della revisione obbligatoria delle
  ricette importate da Instagram.

Didascalia originale:

- Accesso rapido mediante pulsante flottante.
- Pulsante disponibile esclusivamente durante
  la compilazione di ricette importate con didascalia.
- Pannello responsive basato su dialog nativo.
- Testo integrale, selezionabile e copiabile.
- Conservazione della formattazione degli a capo.
- Scorrimento indipendente dal modulo di inserimento.
- Mantenimento della posizione e dei dati del modulo
  alla chiusura del pannello.
- Mantenimento del pannello di revisione iniziale.
- Didascalia utilizzata esclusivamente durante
  la revisione, senza persistenza nel database.
- Consultazione successiva della fonte tramite
  il link originale.

### Verifiche

- Validazione automatica: 13/13 test superati.
- Collaudo funzionale desktop: 38/38 verifiche superate.
- Collaudo smartphone: 12/12 verifiche superate.
- Correzione estetica del pulsante flottante:
  pubblicata e verificata su smartphone.

## Fase B — Consultazione del ricettario

Stato: 8/8 completate

- [x] Ricerca per titolo, ingredienti, categoria e tag.
- [x] Ordinamento delle ricette.
- [x] Filtri per categoria.
- [x] Filtri per tag e stato.
- [x] Combinazione di ricerca, filtri e ordinamento.
- [x] Compattazione delle schede e delle azioni principali.
- [x] Anteprima dei ricordi limitata a due righe.
- [x] Revisione complessiva dell'esperienza mobile.

### Decisioni funzionali

Ricerca:
- Insensibile a maiuscole, minuscole e accenti.
- Supporto a più parole, indipendentemente dall'ordine.
- Ricerca simultanea in più campi.

Ordinamento:
- Ultime aggiunte (predefinito).
- Prime aggiunte.
- Ultime preparate.
- Titolo A–Z.
- Titolo Z–A.

Filtri:
- Categorie e tag ricavati dalle ricette esistenti.
- Stato: Da provare / Già preparate.
- Filtri combinabili.
- Indicazione dei filtri attivi.
- Possibilità di azzerare tutti i filtri.
- Pannello dedicato, ottimizzato per smartphone.

Interfaccia:
- Pulsante Filtri a sinistra, ordinamento a destra.
- Nuova ricetta e Importa da link affiancati.
- Mantenimento dell'identità grafica di Eliora.
- Riduzione degli spazi interni e della distanza tra le schede.
- Categoria sempre visibile nelle schede.
- Visualizzazione di massimo due tag per scheda.
- Indicatore +N per i tag non visualizzati.
- Tutti i tag restano disponibili per ricerca e filtri.
- Layout compatto e adattabile alla presenza della fotografia.
- Titolo, eventuale riferimento alla ricetta originale e tag
  affiancati alla fotografia nelle schede con copertina.
- Anteprima dei ricordi estesa all'intera larghezza della scheda.
- Anteprima dei ricordi limitata a due righe.
- Ricordi completi sempre disponibili nel dettaglio.
- Nessuna modifica al contenuto originale dei ricordi.
Categorie:
- Definizione centralizzata delle categorie applicative.
- Separazione tra identificativi persistenti ed etichette.
- Ridenominazione di Pane in Pane e lievitati.
- Mantenimento dell'identificativo originale pane.
- Etichette coerenti tra inserimento, modifica, schede,
  dettaglio e pannello dei filtri.
- Ordinamento delle categorie per etichetta visualizzata.
- Ricerca sia per identificativo sia per etichetta.
- Riconoscimento delle etichette indipendente dalle maiuscole.
- Mantenimento del valore originale per categorie sconosciute.

### Verifiche residue

- Collaudo su smartphone dopo la pubblicazione: superato.
- Verifica del layout delle schede delle varianti quando
  sarà disponibile una ricetta reale con tale caratteristica.

## Fase C — Conservazione e rigenerazione

Stato: 2/6 completate

- [x] Definizione del modello dati.
- [x] Integrazione con persistenza e normalizzazione.
- [ ] Inserimento delle modalità di congelamento.
- [ ] Inserimento delle istruzioni di rigenerazione.
- [ ] Visualizzazione nel dettaglio della ricetta.
- [ ] Integrazione con i filtri del ricettario.

### Modello e persistenza

Il commit `ae50d0a` introduce il campo facoltativo `Recipe.storage`.
Ogni voce descrive la conservazione a temperatura ambiente, in frigorifero
o in freezer e può includere stato crudo o cotto, durata, note, scongelamento
e più metodi di rigenerazione. Le ricette precedenti possono omettere il campo.
La normalizzazione integra questi dati nella lettura e nel salvataggio
del JSON della ricetta.

### Decisioni funzionali

- Sezione facoltativa.
- Nessun ingombro per le ricette che non la utilizzano.
- Distinzione tra congelamento da crudo e da cotto.
- Modalità di rigenerazione multiple.
- Indicazione di tempi, temperature e note.
- Supporto a forno, padella e friggitrice ad aria.
- Informazioni indipendenti dal nome dei tag.

## Fase D — Preparazione guidata e notifiche

Stato: 0/8 completate

- [ ] Definizione del modello delle sessioni di preparazione.
- [ ] Avvio di una preparazione dalla ricetta.
- [ ] Gestione dell'avanzamento dei passaggi.
- [ ] Salvataggio e ripresa delle preparazioni in corso.
- [ ] Hero dinamica dedicata alla preparazione attiva.
- [ ] Gestione dei tempi di attesa e delle scadenze.
- [ ] Notifiche push.
- [ ] Test di affidabilità e collaudo finale.

### Decisioni funzionali

- Separare la ricetta dalla sessione di preparazione.
- Distinguere le preparazioni attive dallo storico.
- Consentire l'interruzione e la ripresa.
- Mostrare il prossimo passaggio nella hero.
- Gestire anche preparazioni distribuite su più giorni.
- Prevedere più preparazioni contemporanee.
- Mostrare "L'ultima volta" in assenza di sessioni attive.
- Consentire foto e ricordi al termine della preparazione.
- Progettare notifiche funzionanti anche a PWA chiusa.

---

## Pianificazione indicativa

| Settimana | Periodo | Obiettivo |
| --- | --- | --- |
| 1 | 21–27 dic | Usabilità e quantità |
| 2 | 28 dic–3 gen | Ricerca e filtri |
| 3 | 4–10 gen | Filtri avanzati e ordinamento |
| 4 | 11–17 gen | Compattazione interfaccia |
| 5 | 18–24 gen | Validazione e rifiniture |
| 6 | 25–31 gen | Modello conservazione |
| 7 | 1–7 feb | Congelamento e rigenerazione |
| 8 | 8–14 feb | Integrazione e verifica |
| 9 | 15–21 feb | Modello preparazione guidata |
| 10 | 22–28 feb | Avanzamento e ripresa |
| 11 | 1–7 mar | Hero dinamica |
| 12 | 8–14 mar | Tempi di attesa e promemoria |
| 13 | 15–21 mar | Notifiche push e collaudo |

La pianificazione è indicativa e può essere aggiornata
in base alla complessità effettiva delle funzionalità.

Al 31 dicembre 2026, le fasi A e B sono complete e la fase C
ha raggiunto 2/6 attività. L'avanzamento complessivo è del 61,3%.

Lo sviluppo risulta in anticipo rispetto alla
pianificazione originale, che prevedeva il completamento
delle attività di validazione e rifinitura entro il
24 gennaio 2027.

L'anticipo costituisce un margine per verifiche,
rifiniture e gestione di eventuali imprevisti,
senza compromettere la qualità delle implementazioni.

---

## Backlog tecnico e funzionale

Attività non incluse nel conteggio della roadmap.

### Usabilità e interfaccia

- [ ] Visualizzare i tag nascosti premendo l'indicatore +N
  nelle schede delle ricette, mediante un piccolo pannello
  o popover dedicato.
- [x] Rendere automaticamente espandibili in altezza
  i campi Ricordi e Note/consigli, sia in creazione
  sia in modifica, anche quando viene incollato un testo lungo.
- [x] Rinominare la categoria Pane in Pane e lievitati,
  preservando le associazioni delle ricette esistenti
  ed evitando la creazione di categorie duplicate.
- [ ] Ingrandimento delle fotografie delle preparazioni.
- [ ] Rifinitura grafica delle fotografie.
- [ ] Preferenze di visualizzazione delle sezioni.
- [ ] Ulteriori filtri per tempi, fonte e preferiti.

### Ottimizzazione e affidabilità

- [x] Correggere la gestione dello scroll tra elenco,
  dettaglio, creazione e modifica delle ricette.
- [x] Ridurre le richieste di URL firmati delle fotografie.
- [x] Assegnare priorità alla fotografia della hero.
- [x] Stabilizzare lo spazio della fotografia durante
  il caricamento.
- [ ] Ottimizzazione del bundle JavaScript.
- [ ] Ottimizzazione degli asset grafici più pesanti:
  - paper-texture.png: 2,91 MB.
  - eliora-gesture-apricot.svg: 2,99 MB.
  - eliora-logo-primary.svg: 1,01 MB.
- [ ] Verifica pratica dell'isolamento tra account.
- [ ] Verifica delle richieste concorrenti degli URL firmati,
  anche durante logout, cambio account ed eliminazione foto.
- [ ] Verificare il comportamento delle fotografie
  dopo la scadenza degli URL durante sessioni prolungate.
- [ ] Verificare il layout compatto delle schede delle varianti
  quando sarà disponibile una variante reale.

### Condivisione

- [ ] Condivisione selettiva delle ricette.
- [ ] Eventuale spazio familiare condiviso.

---

## Integrità dei dati

- Supabase è la fonte autorevole dei dati persistenti.
- La data di creazione risiede nella colonna created_at.
- createdAt è disponibile nel modello applicativo.
- La data di creazione non viene duplicata nel JSON.
- Una modifica non deve alterare la data di creazione.
- La data di Supabase prevale su eventuali date presenti
  nel JSON della ricetta.
- Le date mancanti o non valide non vengono inventate.
- Una data autorevole non valida non viene sostituita
  silenziosamente da una data presente nel JSON.
- I dati strutturalmente malformati vengono trasmessi
  intatti al normalizzatore per preservare la diagnostica.
- La normalizzazione dei dati persistenti è condivisa
  tra il caricamento dell'archivio e della singola ricetta.
- Le ricette non valide vengono escluse dal caricamento
  e accompagnate da diagnostica.
- La normalizzazione non modifica il JSON originale.
- Le ricette importate richiedono revisione prima del salvataggio.
- Le informazioni incomplete devono essere segnalate.
- Le modifiche al modello devono preservare i dati esistenti.
- Le limitazioni grafiche delle anteprime non devono
  comportare modifiche o perdita dei dati originali.
- Gli URL firmati delle fotografie vengono conservati
  esclusivamente nella memoria dell'applicazione.
- Gli URL con durata standard di 60 minuti vengono
  riutilizzati per un massimo di 55 minuti.
- La cache viene svuotata al logout e al cambio di account.
- Le fotografie eliminate vengono invalidate nella cache.
- Le richieste appartenenti a un contesto di autenticazione
  non più valido vengono scartate.
- Gli URL delle fotografie sono associati allo storagePath,
  evitando di mostrare immagini precedenti dopo una sostituzione.
- Le verifiche di autenticazione e proprietà dei percorsi
  restano obbligatorie anche in presenza della cache.
- Le policy di sicurezza Supabase restano invariate.
- I campi obbligatori mancanti impediscono il salvataggio
  e vengono segnalati esplicitamente.
- La validazione non introduce nuovi requisiti rispetto
  alle regole di salvataggio preesistenti.
- La didascalia originale delle ricette importate
  non viene duplicata nei dati persistenti.
- La fonte originale rimane consultabile tramite
  il link associato alla ricetta, se ancora disponibile.
- Le etichette delle categorie sono indipendenti
  dagli identificativi persistenti.
- La ridenominazione delle categorie non richiede
  modifiche alle ricette esistenti.
- Ricerca e visualizzazione utilizzano le etichette,
  mentre i filtri mantengono gli identificativi originali.
- Le categorie sconosciute non vengono eliminate
  o sostituite silenziosamente.
- Eventuali identificativi storici differenti soltanto
  per maiuscole e minuscole non vengono accorpati
  automaticamente.
- L'espansione dei campi testuali non modifica
  il contenuto delle informazioni memorizzate.

### Protezione della persistenza delle ricette

La migrazione `20261229000000_add_recipe_revision.sql` aggiunge
`revision` a `public.recipes`. Il trigger assegna la revisione 1
all'inserimento e la incrementa a ogni aggiornamento. Per modificare
o eliminare una ricetta, l'applicazione verifica utente, identificativo,
data di creazione e revisione letta. Se nessuna riga corrisponde,
segnala un conflitto. Per confermare un salvataggio controlla anche
la revisione e il contenuto restituiti da Supabase.

### Limiti residui

- **Eliminazione di ricette e varianti.** L'applicazione elimina o scollega
  ogni variante con un'operazione distinta, poi elimina la ricetta madre.
  La sequenza non è atomica. Un errore o un conflitto può lasciare alcune
  varianti già eliminate o scollegate e la ricetta madre ancora presente.
- **Granularità della protezione.** Il salvataggio conserva il JSON originale
  dei campi di primo livello invariati. Un'anomalia in una singola voce
  di `storage` può bloccare la modifica dell'intero campo, anche per altre
  voci valide. La protezione di `photos`, `coverPhotoId` e `preparations`
  opera congiuntamente. La revisione riguarda l'intera ricetta.
- **Verifiche Supabase in ambiente reale.** La migrazione e i percorsi
  collaudati in produzione sono confermati. I test delle operazioni
  concorrenti simulano le risposte del client Supabase. Resta da dimostrare
  in ambiente reale il comportamento di due scritture simultanee sulla
  stessa revisione, di una modifica concorrente con un'eliminazione e
  dell'isolamento tra account.

---

## Stato delle verifiche

Ultimo aggiornamento: 31 dicembre 2026

### Produzione e PWA — commit ae50d0a

- Commit pubblicato su `origin/main` e deployment Vercel Production in stato `Ready`.
- Migrazione Supabase `20261229000000_add_recipe_revision.sql` completata.
- 255 test automatici e 89 verifiche desktop superati.
- Build di produzione e lint superati.
- 22/22 verifiche manuali della PWA su smartphone superate.

Il collaudo PWA ha coperto avvio, autenticazione, consultazione,
navigazione, creazione e modifica della ricetta, ricordi e preparazioni
con foto. Ha confermato la persistenza dopo la riapertura, la sincronizzazione
in entrambe le direzioni tra smartphone e desktop e l'eliminazione
della ricetta di prova.

Il collaudo conferma la sincronizzazione nei casi provati.
Restano da verificare le scritture simultanee e gli esiti parziali
durante l'eliminazione di una ricetta con varianti.

### Storico delle verifiche al 28 dicembre 2026

| Area | Test superati |
| --- | ---: |
| Importazione frontend | 35 |
| Ridimensionamento quantità | 18 |
| Ricerca | 27 |
| Ordinamento | 11 |
| Filtri | 23 |
| Normalizzazione dati Supabase | 15 |
| Cache URL firmati delle fotografie | 15 |
| Validazione campi obbligatori | 13 |
| Gestione delle categorie | 8 |
| Totale frontend | 165 |
| Backend (ultima verifica precedente) | 28 |
| Totale | 193 |

#### Verifiche automatiche

- Suite frontend: 165 test superati, 0 falliti.
- Suite backend: 28 test superati nell'ultima verifica precedente.
- Build di produzione: superata.
- Tempo dell'ultima build: 1,57 secondi.
- Errori di compilazione: nessuno.
- Tempo di esecuzione dei test frontend: 798 millisecondi.
- Aggiunti 18 test automatici per categorie, ricerca e filtri.
- La correzione finale dell'etichetta nel pannello dei filtri
  è stata verificata funzionalmente e mediante build.

#### Verifiche funzionali

- Persistenza della data di creazione: verificata.
- Ricerca, filtri e ordinamento: verificati.
- Compattazione delle schede: verificata.
- Schede con e senza fotografia: verificate.
- Titoli brevi e lunghi: verificati.
- Limitazione dei tag visibili: verificata.
- Ricordi brevi e lunghi: verificati.
- Visualizzazione integrale dei ricordi nel dettaglio: verificata.
- Ricerca e filtri sui tag non visualizzati: verificati.
- Apertura del dettaglio dall'inizio della pagina: verificata.
- Ripristino dello scroll dell'elenco: verificato.
- Stabilità dello scroll durante il ridimensionamento
  delle quantità: verificata.
- Apertura dei moduli di creazione e modifica dall'alto:
  verificata.
- Stabilità grafica della hero: verificata.
- Caricamento delle fotografie: verificato.
- Assenza di nuove richieste di URL firmati durante
  ricerca, filtri, ordinamento e navigazione con cache valida:
  verificata tramite Network.
- Isolamento della cache tra utenti: test unitari superati.
- Isolamento reale tra account: verifica futura.
- Richieste concorrenti: verifica futura.
- Layout delle varianti: verifica futura.
- Validazione dei campi obbligatori: 20/20 verifiche superate.
- Accessibilità della didascalia: 12/12 verifiche superate.
- Validazione della creazione di varianti:
  6/6 verifiche superate.
- Conservazione dei dati durante la consultazione
  della didascalia: verificata.
- Conservazione della posizione nel modulo: verificata.
- Compatibilità del pulsante flottante con la tastiera
  dello smartphone: verificata.
- Correzione della larghezza del pulsante flottante:
  verificata su smartphone reale.
- Campi Ricordi e Note/consigli autoespandibili:
  12/12 verifiche desktop superate.
- Ridenominazione delle categorie:
  12/12 verifiche desktop superate.
- Espansione durante digitazione e incollaggio: verificata.
- Riduzione dell'altezza dopo eliminazione del testo: verificata.
- Apertura dei campi con contenuti lunghi: verificata.
- Mantenimento degli stili tipografici: verificato.
- Associazioni delle ricette esistenti: preservate.
- Ricerca tramite la nuova etichetta: verificata.
- Filtraggio tramite identificativo originale: verificato.
- Visualizzazione coerente delle categorie: verificata.
- Collaudo mobile delle due rifiniture:
  14/14 verifiche superate.

#### Pubblicazione

- Ultimo deploy verificato: 28 dicembre 2026.
- Compattazione schede e normalizzazione: commit f2f4add.
- Correzione scroll e ottimizzazione fotografie: commit 0d1f036.
- Collaudo mobile del primo aggiornamento: 8/8 verifiche superate.
- Collaudo mobile del secondo aggiornamento: 8/8 verifiche superate.
- Validazione e accesso rapido alla didascalia:
  commit f0d2e9a.
- Collaudo mobile: 12/12 verifiche superate.
- Correzione estetica del pulsante flottante:
  commit 6d97329.
- Correzione verificata dopo la pubblicazione.
- Campi autoespandibili e centralizzazione delle categorie:
  commit ab6b4af.
- Collaudo mobile delle rifiniture: 14/14 verifiche superate.
- Nessuna migrazione o modifica alle policy Supabase necessaria.

#### Avvisi tecnici non bloccanti

- Bundle JavaScript principale: 557,83 kB dopo minificazione,
  158,03 kB con compressione gzip.
- CSS principale: 71,82 kB dopo minificazione,
  11,71 kB con compressione gzip.
- Avviso Vite relativo alla dimensione dei chunk.
- Avvisi Git relativi alla conversione LF/CRLF.
- Segnalazioni dell'editor TypeScript relative all'ambiente
  Deno riscontrate nelle precedenti implementazioni;
  esecuzione Deno riuscita.
- L'espansione automatica dei campi utilizza field-sizing:
  content, con ridimensionamento manuale nei browser
  che non supportano tale proprietà.
- Eventuali identificativi storici delle categorie con
  differenze di maiuscole e minuscole rimangono distinti
  nel sistema dei filtri.
- Ottimizzazione del bundle e degli asset prevista nel backlog.

---

## Diario di sviluppo

### 31 dicembre 2026

- Chiuso il blocco persistenza con il passo 305.9.7 dopo la pubblicazione
  di `ae50d0a`, la migrazione Supabase e il collaudo in produzione.
- Completate le prime due attività della fase C. Il consolidamento
  documentale rientra nella chiusura del blocco e il backlog resta
  fuori dal conteggio. Avanzamento complessivo di 19/31 attività (61,3%).

### 28 dicembre 2026

- Centralizzate le regole di validazione dei moduli
  di inserimento delle ricette.
- Introdotta la segnalazione esplicita dei campi
  obbligatori mancanti.
- Introdotti messaggi di errore contestuali e riepilogativi.
- Introdotti focus e scorrimento automatico verso
  il primo campo da correggere.
- Introdotta la rimozione dinamica degli errori.
- Preservate le regole di salvataggio preesistenti.
- Aggiunti 13 test automatici per la validazione.
- Superate 20 verifiche funzionali della validazione.
- Introdotto il componente RecipeOriginalCaptionPanel.
- Introdotto il pulsante flottante Testo originale.
- Resa consultabile la didascalia da qualsiasi punto
  del modulo di inserimento.
- Preservati posizione, contenuto e modifiche del modulo.
- Mantenuta la revisione obbligatoria delle importazioni.
- Esclusa la persistenza della didascalia nel database.
- Superate 12 verifiche funzionali della didascalia.
- Superate 6 verifiche di creazione delle varianti.
- Suite frontend complessiva: 147 test superati, 0 falliti.
- Build di produzione completata in 2,52 secondi.
- Pubblicato il commit f0d2e9a.
- Superate tutte le 12 verifiche su smartphone.
- Individuato un problema estetico nella larghezza
  del pulsante flottante su smartphone.
- Corretta la larghezza mediante proprietà CSS esplicite.
- Pubblicata la correzione con il commit 6d97329.
- Verificata la correzione su smartphone reale.
- Completata la fase A della roadmap.
- Avanzamento complessivo: 17/31 attività, pari al 54,8%.
- Completata l'espansione automatica dei campi Ricordi
  e Note/consigli in tutti i cinque punti di inserimento.
- Mantenuto il ridimensionamento manuale come fallback.
- Superate 12 verifiche funzionali dei campi autoespandibili.
- Centralizzate le categorie nel modulo recipeCategories.
- Rinominata la categoria Pane in Pane e lievitati.
- Preservato l'identificativo persistente pane.
- Uniformate le etichette nelle schermate del ricettario.
- Estesa la ricerca alle etichette delle categorie.
- Ordinati i filtri per etichetta visualizzata.
- Aggiunti 8 test per la gestione delle categorie.
- Aggiunti 6 test per la ricerca.
- Aggiunti 4 test per i filtri.
- Suite frontend complessiva: 165 test superati, 0 falliti.
- Individuato e corretto un errore di visualizzazione
  dell'etichetta nel pannello dei filtri.
- Superate tutte le 12 verifiche funzionali delle categorie.
- Build di produzione completata in 1,57 secondi.
- Pubblicato il commit ab6b4af.
- Superate tutte le 14 verifiche finali su smartphone.
- Completate due ulteriori attività del backlog.
- Nessuna modifica necessaria al database Supabase.
- Avanzamento della roadmap confermato al 54,8%.

### 27 dicembre 2026

- Completata la compattazione delle schede delle ricette.
- Ridotti gli spazi interni e la distanza tra le schede.
- Limitata la visualizzazione a due tag per scheda.
- Introdotto l'indicatore +N per i tag nascosti.
- Preservata la disponibilità di tutti i tag per ricerca e filtri.
- Ottimizzato il layout delle schede con fotografia.
- Estesa l'anteprima dei ricordi all'intera larghezza della scheda.
- Limitata l'anteprima dei ricordi a due righe.
- Preservata la visualizzazione integrale dei ricordi nel dettaglio.
- Superate otto verifiche funzionali in ambiente locale.
- Rimandata la verifica delle varianti in assenza di ricette
  reali con tale caratteristica.
- Rafforzata la normalizzazione dei dati provenienti da Supabase.
- Estratta la funzione normalizeStoredRecipe in un modulo
  indipendente e verificabile senza accesso al database.
- Preservata la diagnostica dei dati strutturalmente malformati.
- Verificata la precedenza della data di creazione autorevole.
- Aggiunti 15 test automatici per la normalizzazione.
- Suite frontend complessiva: 119 test superati, 0 falliti.
- Build di produzione completata positivamente.
- Aggiunte tre nuove attività funzionali al backlog:
  visualizzazione dei tag nascosti, espansione automatica
  dei campi testuali e ridenominazione della categoria Pane.
- Pubblicazione su Vercel completata.
- Superate tutte le otto verifiche su smartphone.
- Completata la fase B della roadmap.
- Corretta la gestione dello scroll nella navigazione
  tra elenco, dettaglio, creazione e modifica delle ricette.
- Introdotto il componente RecipeScrollManager.
- Analizzate le richieste di rete delle fotografie.
- Introdotta una cache in memoria degli URL firmati.
- Mantenute le verifiche di autenticazione e proprietà.
- Introdotta l'invalidazione della cache al logout,
  al cambio di account e all'eliminazione delle fotografie.
- Introdotto un identificatore progressivo del contesto
  di autenticazione per scartare le risposte tardive.
- Reso il caricamento degli URL indipendente da ricerca,
  filtri e ordinamento.
- Associati gli URL ai percorsi effettivi delle fotografie.
- Assegnata priorità elevata alla fotografia della hero.
- Riservato lo spazio della fotografia durante il caricamento.
- Aggiunti 15 test automatici per la cache.
- Suite frontend complessiva: 134 test superati, 0 falliti.
- Build di produzione completata in 1,64 secondi.
- Verificata la riduzione delle richieste di URL firmati.
- Pubblicato il commit 0d1f036.
- Superate tutte le otto verifiche finali su smartphone.
- Identificati tre asset grafici prioritari da ottimizzare.
- Avanzamento della roadmap confermato al 48,4%.

### 25 dicembre 2026

- Introdotta la ricerca avanzata delle ricette.
- Introdotte cinque modalità di ordinamento.
- Integrata la data di creazione nel modello applicativo.
- Verificata la persistenza della data su Supabase.
- Aggiunti 32 test automatici.
- Completata la pubblicazione e il collaudo mobile.
- Implementato il motore dei filtri per categoria, tag e stato.
- Introdotto il pannello responsive con opzioni dinamiche,
  conteggio dei risultati e azzeramento delle selezioni.
- Integrati ricerca, filtri e ordinamento.
- Riorganizzati i pulsanti Nuova ricetta e Importa da link.
- Superati 19 nuovi test automatici e 10 verifiche manuali.
- Suite frontend complessiva: 104 test superati.

### 24 dicembre 2026

- Migliorata la leggibilità dei campi di inserimento.
- Introdotti gli intervalli nelle quantità degli ingredienti.
- Esteso il ridimensionamento agli intervalli.
- Completata la pubblicazione e il collaudo mobile.

### 20 dicembre 2026

- Ripresa dello sviluppo di Eliora.
- Ripristinato l'ambiente Supabase.
- Verificata la conservazione delle ricette e delle foto.
- Pubblicata l'importazione delle ricette da Instagram.

---

## Prossima sessione

Obiettivo: proseguire la fase C con l'inserimento delle modalità di congelamento.

### Attività prioritarie

- Definire l'esperienza utente della conservazione.
- Definire i campi del modulo per il congelamento da crudo e da cotto.
- Collegare l'inserimento al modello `Recipe.storage` e alla normalizzazione esistente.
- Definire l'inserimento delle istruzioni di rigenerazione.
- Pianificare i test del modulo con ricette nuove e preesistenti.

### Principi da rispettare

- Compatibilità con tutte le ricette esistenti.
- Informazioni di conservazione facoltative.
- Nessun ingombro superfluo nell'interfaccia.
- Distinzione tra congelamento da crudo e da cotto.
- Supporto a più modalità di rigenerazione.
- Possibilità di distinguere la rigenerazione diretta
  da congelato da quella dopo scongelamento.
- Nessuna perdita silenziosa di informazioni.
- Test automatici e collaudo mobile.

---

## Procedura di chiusura di una sessione

1. Eseguire i test pertinenti.
2. Eseguire la build.
3. Verificare le modifiche Git.
4. Aggiornare questa roadmap.
5. Eseguire commit e push.
6. Verificare il deploy.
7. Effettuare il collaudo mobile.
8. Registrare l'esito delle verifiche.
9. Definire il prossimo obiettivo.
