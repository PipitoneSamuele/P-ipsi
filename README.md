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
- Homepage:
  - Modifica immagini homepage
  - Aggiungi tabs mancanti
- Film:
  - Durata film e regista sono in una chiamata REST a parte, valuta se e quando inserirla
  - Fix flusso inserimento films
- Utils:
  - Conversione file sheets in dati per backend di film e carte
- Collections:
  - Togli i metodi di inizializzazione del DB
  - Pagine ancora grezze, in particolare modi di aggiungere/togliere elementi nelle collezioni
- Finance:
  - 