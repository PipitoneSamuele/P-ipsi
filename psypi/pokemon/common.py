import pandas as pd
from pymongo import MongoClient, UpdateOne

MONGO_URI = "mongodb://localhost:27017/"
DB_NAME = "hobbies_db" 


def get_collection(name: str):
    client = MongoClient(MONGO_URI)
    return client[DB_NAME][name]


def read_csv(path: str) -> pd.DataFrame:
    """Legge un CSV con default robusti (BOM, stringhe, no NaN)."""
    return pd.read_csv(
        path,
        dtype=str,
        keep_default_na=False,
        encoding="utf-8-sig",
    )


def upsert_records(collection, records, key_field: str):
    """Upsert massivo basato su key_field. Idempotente."""
    ops = [
        UpdateOne({key_field: r[key_field]}, {"$set": r}, upsert=True)
        for r in records
        if r.get(key_field)
    ]
    if not ops:
        print("  Nessun record da scrivere.")
        return
    result = collection.bulk_write(ops)
    print(
        f"  upsert: {result.upserted_count} nuovi, "
        f"{result.modified_count} modificati"
    )