## Runnare l'app da locale:
docker compose up -d da root

## Sviluppo
docker compose up -d --build ritira su tutto

### Client
Basta fare una modifica e si dovrebbe aggiornare automaticamente l'app nel browser

### Microservizi
Dopo una modifica bisogna fare docker compose up -d --build <nome-servizio>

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
  - Quando selezioni un film togli la scritta nessun risultato disponibile. (bug)
  - Voto da 1 a 10, senza stelline
  - Migliora graficamente il form di inserimento dati (si puo' creare uno stile condiviso)
  - Migliora graficamente e funzionalmente la cronologia delle visioni. (Puoi creare un componente angular a parte)
  - Migliora graficamente il dettaglio del film
- Finance:
  - Togli entrate totali/uscite totali, vedi se rimpiazzarlo o rimuoverlo e basta
  - Testo troppo piccolo nella pagina, difficilmente leggibile
  - Tab del patrimonio da rivedere, sia graficamente che funzionalmente (troppo ingombranti e dati ridondanti rispetto al tab principale)
  - Tab del patrimonio bug visivo quando aggiungi piu' posizione in uno rispetto ad un altro
  - Separa meglio visivamente transazioni e patrimonio
  - Gestisci meglio graficamente le transazioni (cambiagli nome in uscite o spese).
  - Togli notifica di posizione aggiunta correttamente
  - Togli notifica di transazione aggiunta
  - Form delle transazioni troppo piccolo e illeggibile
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