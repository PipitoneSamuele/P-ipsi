## Elimina dati DB
use dbs finance_db
db.positions.deleteMany({})
db.transactions.deleteMany({})

## Lanciare script
python import_transaction.py