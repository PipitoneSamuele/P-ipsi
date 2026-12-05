## Runnare l'app da locale:
- docker compose up -d in root per MongoDB
- ng serve in client per client
- ./mvnw spring-boot:run per backend 

## WIP:
- General:
  - Script to run every service or dockerized environment
  - Build various proxies and envs to create 2 environment, like local and dev
  - Secret for managing password and keys
  - Clean up code, especially FE code
  - Remove .idea from repo
- Homepage:
  - Migliora la homepage
- Film:
  - Durata film e regista sono in una chiamata REST a parte, valuta se e quando inserirla
  - Fix flusso inserimento films
- Utils:
  - Conversione file sheets in dati per backend di film e carte