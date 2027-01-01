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
  - Messaggio di errore nei form inserimento (tipo inserimento uscite)
- Homepage:
- Film:
  - permetti di modificare film e film-detail
  - sort e non solo filtro
  - mostra x film e non tutta la sbrodolata
- Finance:
  - Bisogna aggiungere un nuovo pilastro: "altro" per valore carte e collezioni
  - Nuova pagina statistiche su spese e su patrimonio
- Collections:
  - Pokemon, manca ricerca giapponese..
  - Stile pagina pokemon
  - Miglioramento stilistico generale, anche della card shared
    - L'immagine dovrebbe gestirla direttamente il componente shared
- Personal:
  - Nelle note personali puoi mettere anche dei contenitori che fanno da raggruppamento. Cosi puoi riportare le cartelle learning del desktop li dentro direttamente.
- Utils:
  - Conversione file sheets in dati per backend (avendo vari sheets con dati e forme diverse, trova un modo un po' dinamico di farlo, anche se dovrebbe essere one shot)
    - Film fatto
    - Finance da fare, dati presi, sono solo da verificare con AI

## Idee future
la mia filosofia di vita