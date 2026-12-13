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
  - Deploy online
- Homepage:
  - Ristruttura homepage, non so ancora come. Prendi spunto online
  - Aggiungi tabs mancanti
- Film:
  - Migliora graficamente il form di inserimento dati
  - Migliora graficamente il dettaglio del film
    - Il dettaglio film non mantiene le mezze stelle
  - Fix in generale delle stelle
- Finance:
  - Nel form delle transazioni aggiungi categorie a scorrimento invece di inserimento libero
  - Testo troppo piccolo
- Collections:
  - Pagine ancora grezze, in particolare modi di aggiungere/togliere elementi nelle collezioni
  - Pokemon togli il valore economico?
  - Pokemon se non presenti collezioni rimane pagina bianca
  - Le carte devono poter essere aggiunte per creare la collezione, va collegato un service esterno?
  - Il numero di carte non deve essere inserito nel form, deve essere dinamico in base a quante carte vengono aggiunte
  - Monete, il numero monete deve essere contato in base a quelle inserite, non deve essere statico..
  - Monete, metodo per aggiungerle
  - Monete, segna come posseduta bad. Fai uno switch cliccando direttamente su mancante/posseduta
  - P. Brividi stessa cosa monete
- Personal:
  - Copia struttura esterna da collections imho
  - Aggiungi cloud e tutta la gestione con raspberry, molto delicata
- Utils:
  - Conversione file sheets in dati per backend (avendo vari sheets con dati e forme diverse, trova un modo un po' dinamico di farlo, anche se dovrebbe essere one shot)

## Idee future

- Note personali, magari divise per argomento/tag e ricercabili
- Libri letti con frasi sottolineate e commentabili
- Aggiungi a film il flag: isCineForum