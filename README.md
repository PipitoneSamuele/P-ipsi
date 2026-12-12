## Runnare l'app da locale:
docker compose up -d da root

## Sviluppo
docker compose up -d --build ritira su tutto

### Client
Basta fare una modifica e si dovrebbe aggiornare automaticamente l'app nel browser

### Microservizi
Dopo una modifica bisogna fare docker compose up -d --build <nome-servizio>

## REFACTOR:

### Fase 1 — Fondamenta

Obiettivo: stabilire le regole comuni.

- Creare design tokens SaSS.
- Creare MainLayout.
- Sistemare sidebar e header.

### Fase 2 — UI Components

Obiettivo: eliminare le incoerenze grafiche.

- Button
- Input e Textarea
- Select
- Modal / Dialog
- Card
- Badge
- EmptyState
- Loading
- PageHeader

### Fase 3 — Prima feature pilota

Obiettivo: validare l'architettura su una funzionalità reale.

- Scegliere la sezione Film.
- Separare Pages e Components.
- Separare servizi e presentazione.
- Uniformare gli stili.
- Verificare che tutte le funzionalità esistenti continuino a funzionare.

### Fase 4 — Migrazione

Obiettivo: portare le altre funzionalità sulla nuova architettura.

- Refactoring Monete.
- Refactoring Note.
- Refactoring Dashboard.
- Eliminazione delle duplicazioni.

### Fase 5 — Consolidamento

Obiettivo: rendere sostenibile l'architettura.

- Test dei componenti condivisi.
- Test delle funzionalità principali.
- Controllo responsive.
- Controllo accessibilità.
- Eliminazione codice inutilizzato.
- Documentazione delle convenzioni.

## WIP:
- General:
  - Build various proxies and envs to create 2 environment, like local and dev
  - Clean up code, especially FE code (divide into reusable component)
  - Choose app colours, apply styles to all element using rules
  - Deploy online
- Homepage:
  - Ristruttura homepage, non so ancora come. Prendi spunto online
  - Aggiungi tabs mancanti
- Film:
  - Durata film e regista sono in una chiamata REST a parte, fixed ma da gestire meglio le chiamate perche' ora e' lento e ne partono troppe
  - In ricerca quando aggiungi un film che hai gia' visto ti blocca subito, non quando lo devi inserire
  - Migliora graficamente il form di inserimento dati (si puo' creare uno stile condiviso)
  - Migliora graficamente e funzionalmente la cronologia delle visioni. (Puoi creare un componente angular a parte)
  - Migliora graficamente il dettaglio del film
- Finance:
  - Tab del patrimonio da rivedere, sia graficamente che funzionalmente (troppo ingombranti e dati ridondanti rispetto al tab principale)
  - Tab del patrimonio bug visivo quando aggiungi piu' posizione in uno rispetto ad un altro
  - Togli notifica di posizione aggiunta correttamente
  - Togli notifica di transazione aggiunta
  - Nel form delle transazioni aggiungi categorie a scorrimento invece di inserimento libero
- Collections:
  - Togli i metodi di inizializzazione del DB
  - Pagine ancora grezze, in particolare modi di aggiungere/togliere elementi nelle collezioni
- Personal:
  - Crea le sottosezioni
  - Aggiungi cloud e tutta la gestione con raspberry, molto delicata
- Utils:
  - Conversione file sheets in dati per backend (avendo vari sheets con dati e forme diverse, trova un modo un po' dinamico di farlo, anche se dovrebbe essere one shot)

## Idee future

- Note personali, magari divise per argomento/tag e ricercabili
- Libri letti con frasi sottolineate e commentabili