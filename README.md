## Runnare l'app da locale:
docker compose up -d da root

## Sviluppo
docker compose up -d --build ritira su tutto

### Client
Basta fare una modifica e si dovrebbe aggiornare automaticamente l'app nel browser
Invece per modifiche ai node_modules: 
  - docker compose rm -f client
  - docker volume rm p-ipsi_client_node_modules
  - docker compose build --no-cache client
  - docker compose up -d client

### Microservizi
Dopo una modifica bisogna fare docker compose up -d --build <nome-servizio>

## WIP:
- General:
  - Build various proxies and envs to create 2 environment, like local and dev
  - Clean up code, especially FE code (divide into reusable component)
  - Deploy online
  - Pulisci refusi accumulati col tempo:
    - Proprieta' sass non usate
    - Proprieta' oggetti non usati (verifica confronto con .ts e .html delle proprieta')
    - Codice mai utilizzato
  - Uniforma stile
- Homepage:
- Film:
  - Migliora graficamente il form di inserimento dati
  - Fix in generale delle stelle
    - Il dettaglio film non mantiene le mezze stelle
  - Migliora stile dettaglio film
  - Aggiungi isCineForum
- Finance:
  - Nel form delle transazioni aggiungi categorie a scorrimento invece di inserimento libero
  - Testo troppo piccolo
  - Stile elementi storico uscite
- Collections:
  - Pokemon, manca ricerca giapponese..
  - Stile pagina pokemon
  - Miglioramento stilistico generale, anche della card shared
    - L'immagine dovrebbe gestirla direttamente il compoentne shared
- Personal:
  - Aggiungi cloud e tutta la gestione con raspberry, molto delicata
  - Nelle note personali puoi mettere anche dei contenitori che fanno da raggruppamento.
  Cosi puoi riportare le cartelle learning del desktop li dentro direttamente.
- Utils:
  - Conversione file sheets in dati per backend (avendo vari sheets con dati e forme diverse, trova un modo un po' dinamico di farlo, anche se dovrebbe essere one shot)

## Idee future
