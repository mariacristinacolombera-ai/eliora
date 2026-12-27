
# Eliora — Roadmap di sviluppo

Ultimo aggiornamento: 27 dicembre 2026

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

- Attività completate: 15/31
- Avanzamento per numero di attività: 48,4%
- Inizio pianificazione: 21 dicembre 2026
- Obiettivo indicativo: 21 marzo 2027

Le percentuali rappresentano il numero di attività
completate, non il tempo di sviluppo.

| Fase | Attività completate | Avanzamento |
| --- | ---: | ---: |
| A — Consolidamento e usabilità | 7/9 | 77,8% |
| B — Consultazione del ricettario | 8/8 | 100% |
| C — Conservazione e rigenerazione | 0/6 | 0% |
| D — Preparazione guidata e notifiche | 0/8 | 0% |
| Totale | 15/31 | 48,4% |

---

## Fase A — Consolidamento e usabilità

Stato: 7/9 completate

- [x] Ripristino e verifica dell'ambiente applicativo.
- [x] Importazione delle ricette da Instagram.
- [x] Revisione obbligatoria delle ricette importate.
- [x] Miglioramento del riconoscimento degli ingredienti.
- [x] Campi ingredienti e procedimento ad altezza dinamica.
- [x] Supporto agli intervalli nelle quantità importate.
- [x] Ridimensionamento proporzionale degli intervalli.
- [ ] Migliorare l'accessibilità della didascalia originale.
- [ ] Segnalare i campi obbligatori mancanti al salvataggio.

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

### Verifiche residue

- Collaudo su smartphone dopo la pubblicazione: superato.
- Verifica del layout delle schede delle varianti quando
  sarà disponibile una ricetta reale con tale caratteristica.

## Fase C — Conservazione e rigenerazione

Stato: 0/6 completate

- [ ] Definizione del modello dati.
- [ ] Integrazione con persistenza e normalizzazione.
- [ ] Inserimento delle modalità di congelamento.
- [ ] Inserimento delle istruzioni di rigenerazione.
- [ ] Visualizzazione nel dettaglio della ricetta.
- [ ] Integrazione con i filtri del ricettario.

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

Al 27 dicembre 2026, lo sviluppo risulta in anticipo
rispetto alla pianificazione originale.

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
- [ ] Rendere automaticamente espandibili in altezza
  i campi Ricordi e Note/consigli, sia in creazione
  sia in modifica, anche quando viene incollato un testo lungo.
- [ ] Rinominare la categoria Pane in Pane e lievitati,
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

---

## Stato delle verifiche

Ultimo aggiornamento: 27 dicembre 2026

| Area | Test superati |
| --- | ---: |
| Importazione frontend | 35 |
| Ridimensionamento quantità | 18 |
| Ricerca | 21 |
| Ordinamento | 11 |
| Filtri | 19 |
| Normalizzazione dati Supabase | 15 |
| Cache URL firmati delle fotografie | 15 |
| Totale frontend | 134 |
| Backend (ultima verifica precedente) | 28 |
| Totale | 162 |

### Verifiche automatiche

- Suite frontend: 134 test superati, 0 falliti.
- Suite backend: 28 test superati nell'ultima verifica precedente.
- Build di produzione: superata.
- Tempo di build: 1,64 secondi.
- Errori di compilazione: nessuno.
- Tempo di esecuzione dei test frontend: 915 ms.

### Verifiche funzionali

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

### Pubblicazione

- Ultimo deploy verificato: 27 dicembre 2026.
- Compattazione schede e normalizzazione: commit f2f4add.
- Correzione scroll e ottimizzazione fotografie: commit 0d1f036.
- Collaudo mobile del primo aggiornamento: 8/8 verifiche superate.
- Collaudo mobile del secondo aggiornamento: 8/8 verifiche superate.

### Avvisi tecnici non bloccanti

- Bundle JavaScript principale: 553,43 kB dopo minificazione,
  156,98 kB con compressione gzip.
- Avviso Vite relativo alla dimensione dei chunk.
- Avvisi Git relativi alla conversione LF/CRLF.
- Segnalazioni dell'editor TypeScript relative all'ambiente
  Deno nel nuovo file di test; esecuzione Deno riuscita.
- Ottimizzazione del bundle e degli asset prevista nel backlog.

---

## Diario di sviluppo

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

Obiettivo: completamento della fase A e consolidamento
dell'esperienza di inserimento delle ricette.

### Priorità

- Segnalazione dei campi obbligatori mancanti al salvataggio.
- Miglioramento dell'accessibilità della didascalia originale
  delle ricette importate.

### Rifiniture compatibili con la sessione

- Espansione automatica dei campi Ricordi e Note/consigli.
- Ridenominazione della categoria Pane in Pane e lievitati,
  previa verifica della gestione delle categorie esistenti.

### Obiettivo successivo

Avviare la fase C — Conservazione e rigenerazione,
partendo dalla definizione del modello dati e
dell'esperienza utente.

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
