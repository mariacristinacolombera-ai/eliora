
# Eliora — Roadmap di sviluppo

Ultimo aggiornamento: 25 dicembre 2026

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

- Attività completate: 9/31
- Avanzamento per numero di attività: 29%
- Inizio pianificazione: 21 dicembre 2026
- Obiettivo indicativo: 21 marzo 2027

Le percentuali rappresentano il numero di attività
completate, non il tempo di sviluppo.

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

Stato: 5/8 completate

- [x] Ricerca per titolo, ingredienti, categoria e tag.
- [x] Ordinamento delle ricette.
- [x] Filtri per categoria.
- [x] Filtri per tag e stato.
- [x] Combinazione di ricerca, filtri e ordinamento.
- [ ] Compattazione delle schede e delle azioni principali.
- [ ] Anteprima dei ricordi limitata a due righe.
- [ ] Revisione complessiva dell'esperienza mobile.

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
- Ricordi completi sempre disponibili nel dettaglio.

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

---

## Backlog tecnico e funzionale

Attività non incluse nel conteggio della roadmap.

- [ ] Ottimizzazione del bundle JavaScript.
- [ ] Ottimizzazione degli asset grafici più pesanti.
- [ ] Ridurre le richieste di URL firmati delle fotografie.
- [ ] Verifica pratica dell'isolamento tra account.
- [ ] Ingrandimento delle fotografie delle preparazioni.
- [ ] Rifinitura grafica delle fotografie.
- [ ] Condivisione selettiva delle ricette.
- [ ] Eventuale spazio familiare condiviso.
- [ ] Preferenze di visualizzazione delle sezioni.
- [ ] Ulteriori filtri per tempi, fonte e preferiti.

---

## Integrità dei dati

- Supabase è la fonte autorevole dei dati persistenti.
- La data di creazione risiede nella colonna created_at.
- createdAt è disponibile nel modello applicativo.
- La data di creazione non viene duplicata nel JSON.
- Una modifica non deve alterare la data di creazione.
- Le date mancanti o non valide non vengono inventate.
- Le ricette importate richiedono revisione prima del salvataggio.
- Le informazioni incomplete devono essere segnalate.
- Le modifiche al modello devono preservare i dati esistenti.

---

## Stato delle verifiche

Ultimo aggiornamento: 25 dicembre 2026

| Area | Test superati |
| --- | ---: |
| Importazione frontend | 104 |
| Ridimensionamento quantità | 18 |
| Ricerca | 21 |
| Ordinamento | 11 |
| Totale frontend | 85 |
| Backend (ultima verifica) | 28 |
| Totale | 113 |

- Build di produzione: superata.
- Deploy Vercel: completato.
- Collaudo mobile: superato.
- Persistenza della data di creazione: verificata.


---

## Diario di sviluppo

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

Obiettivo: filtri del ricettario.

- Compattazione delle schede ricetta.
- Anteprima dei ricordi limitata a due righe.
- Revisione complessiva dell'interfaccia mobile.

---

## Procedura di chiusura di una sessione

1. Eseguire i test pertinenti.
2. Eseguire la build.
3. Verificare le modifiche Git.
4. Aggiornare questa roadmap.
5. Eseguire commit e push.
6. Verificare il deploy.
7. Effettuare il collaudo mobile.
8. Definire il prossimo obiettivo.
