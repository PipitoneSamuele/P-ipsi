import os
import re
import glob
import hashlib
from datetime import datetime

from common import get_collection, read_csv, upsert_records

DATA_DIR = "data"
FINANCE_GLOB = "Finanze - *.csv"

MESI_IT = {
    "gennaio": 1, "febbraio": 2, "marzo": 3, "aprile": 4,
    "maggio": 5, "giugno": 6, "luglio": 7, "agosto": 8,
    "settembre": 9, "ottobre": 10, "novembre": 11, "dicembre": 12,
}

# Mappatura rawTag (lowercase, trim) -> category
CATEGORY_MAP = {
    # pasto_fuori
    "cibo": "pasto_fuori", "pasto_fuori": "pasto_fuori", "pranzo": "pasto_fuori",
    "pranzo lavoro": "pasto_fuori", "pranzolavoro": "pasto_fuori",
    "colazione": "pasto_fuori", "colazza": "pasto_fuori",
    "caffe": "pasto_fuori", "caffè": "pasto_fuori", "focaccia": "pasto_fuori",
    "pizza": "pasto_fuori", "sushi": "pasto_fuori", "kebab": "pasto_fuori",
    "mc": "pasto_fuori", "mcdonald": "pasto_fuori", "burger king": "pasto_fuori",
    "cinese": "pasto_fuori", "taco": "pasto_fuori", "birra": "pasto_fuori",
    "spritz": "pasto_fuori", "brunch": "pasto_fuori", "gyoza": "pasto_fuori",
    "chinatown": "pasto_fuori", "cena": "pasto_fuori", "weinerhouse": "pasto_fuori",
    "bastianich": "pasto_fuori", "carambola": "pasto_fuori",
    "pizza bilo": "pasto_fuori", "pizza kebab sanremo": "pasto_fuori",
    "uscitaamici": "pasto_fuori", "uscitaalessia": "pasto_fuori",

    # trasporti
    "trasporto": "trasporti", "trasporti": "trasporti", "benza": "trasporti",
    "atm": "trasporti", "casello": "trasporti", "autostrada": "trasporti",

    # regali
    "regalo": "regali", "regali": "regali",

    # casa
    "casa": "casa", "affitto": "casa",

    # abbonamento_telefono
    "fisso": "abbonamento_telefono", "abbonamento_telefono": "abbonamento_telefono",
    "ricarica cell": "abbonamento_telefono", "ricarica tel": "abbonamento_telefono",
    "ricarica fastweb": "abbonamento_telefono", "fastweb": "abbonamento_telefono",

    # netflix -> offerto (decisione tua)
    "netflix": "offerto",

    # prime
    "prime": "prime", "amazon prime": "prime",

    # chatgpt
    "chatgpt": "chatgpt", "chatgpt pro": "chatgpt",

    # salute / parrucchiere
    "salute": "salute", "parrucchiere": "parrucchiere", "capelli": "parrucchiere",

    # carte (Pokémon)
    "pokemon": "carte", "pokemon go": "carte", "carte pokemon": "carte",
    "carte": "carte", "collezione": "carte", "sleeves/binder": "carte",
    "cardmarket": "carte", "mew paf": "carte", "tin charizard": "carte",
    "scambio carta pkm": "carte",

    # videogiochi
    "giochi": "videogiochi", "gioco": "videogiochi", "videogiochi": "videogiochi",
    "lol account": "videogiochi", "cuphead": "videogiochi",
    "darkest dungeon": "videogiochi", "slay the spire": "videogiochi",
    "clash of clans": "videogiochi", "it takes 2": "videogiochi",
    "palworld": "videogiochi", "isaac": "videogiochi", "victor": "videogiochi",
    "groudon babbo": "videogiochi",

    # monete
    "moneta": "monete", "monete": "monete",

    # sport
    "sport": "sport", "pattinaggio": "sport", "lucchetto": "sport",

    # oggetti
    "hobby": "oggetti", "passatempo": "oggetti", "raspberry": "oggetti",
    "hardware": "oggetti", "tastiera": "oggetti", "cuffiette": "oggetti",
    "tv": "oggetti", "pellicole": "oggetti", "zaino": "oggetti",

    # vestiario
    "shopping": "vestiario", "vestiario": "vestiario", "scarpe": "vestiario",
    "calze": "vestiario",

    # viaggi
    "viaggio": "viaggi", "viaggi": "viaggi", "vacanzia": "viaggi",
    "spagna": "viaggi", "siviglia": "viaggi", "granada": "viaggi",
    "malaga": "viaggi", "spagna spostamenti": "viaggi",

    # università
    "università": "università", "universita": "università",
    "uni": "università", "tassa uni": "università",

    # spesa
    "spesa": "spesa", "esselunga": "spesa", "lidl": "spesa",
    "carne": "spesa", "spesina": "spesa",

    # cultura / libri
    "cultura": "cultura", "libri": "libri",

    # cinema
    "cinema": "cinema",

    # offerto
    "offerto": "offerto", "offerto_qualcosa": "offerto",

    # piccoli_brividi / assicurazione
    "piccoli_brividi": "piccoli_brividi", "assicurazione": "assicurazione",

    # other
    "other": "other", "altro": "other", "investimento": "other",
    "stipendio": "other", "tredicesima": "other", "lavoro": "other",

    # tag aggiuntivi emersi dall'import
    "vacanza": "viaggi",
    "sciopping": "vestiario",
    "teatro": "cinema",
    "servizi": "other",
    "ticket": "other",
    "esperienze": "other",
    "cose": "oggetti",
    "oggetti": "oggetti",
}


def normalize_tag(raw: str) -> str:
    return (raw or "").strip().lower()


def parse_amount(raw: str):
    """'4,6' -> 4.6, '' -> None, '10' -> 10.0"""
    if raw is None:
        return None
    s = str(raw).strip().replace(",", ".")
    if not s:
        return None
    try:
        return float(s)
    except ValueError:
        return None


def parse_day(raw: str):
    if not raw or not str(raw).strip():
        return None
    try:
        return int(str(raw).strip())
    except ValueError:
        return None


def year_from_filename(path: str) -> int:
    m = re.search(r"(\d{4})", os.path.basename(path))
    if not m:
        raise ValueError(f"Anno non trovato nel nome file: {path}")
    return int(m.group(1))


def month_from_header(header_cells):
    """
    Cerca il nome del mese tra le celle dell'intestazione.
    Ritorna (month_number, month_name) o (None, None).
    """
    for cell in header_cells:
        if not cell:
            continue
        name = str(cell).strip().lower()
        if name in MESI_IT:
            return MESI_IT[name], name
    return None, None


def is_header_row(row_values) -> bool:
    """
    Una riga è intestazione se contiene 'entrate' o 'uscite' o 'descrizione'
    (case-insensitive) tra i primi valori.
    """
    for v in row_values[:4]:
        if v and str(v).strip().lower() in ("entrate", "uscite", "descrizione"):
            return True
    return False


def collect_transactions():
    """
    Legge tutti i CSV Finance e restituisce una lista di transazioni
    normalizzate.
    """
    all_tx = []
    files = sorted(glob.glob(os.path.join(DATA_DIR, FINANCE_GLOB)))
    if not files:
        raise FileNotFoundError(f"Nessun file '{FINANCE_GLOB}' in {DATA_DIR}/")

    for path in files:
        year = year_from_filename(path)
        filename = os.path.basename(path)
        print(f"  Lettura {filename} (anno {year})...")

        # Leggiamo il CSV come righe grezze, senza header,
        # perché le intestazioni sono "in mezzo" al file.
        with open(path, "r", encoding="utf-8-sig") as f:
            lines = f.readlines()

        current_month = None
        current_month_name = None

        for line_no, raw_line in enumerate(lines, start=1):
            raw_line = raw_line.rstrip("\n").rstrip("\r")
            if not raw_line.strip():
                continue  # riga vuota

            # Parsing CSV della singola riga
            import csv
            row = next(csv.reader([raw_line]))
            row = [c.strip() for c in row]

            # Intestazione?
            if is_header_row(row):
                month_num, month_name = month_from_header(row)
                if month_num:
                    current_month = month_num
                    current_month_name = month_name
                else:
                    print(f"    ⚠️  riga {line_no}: intestazione senza mese: {row[:7]}")
                continue

            if current_month is None:
                print(f"    ⚠️  riga {line_no}: dati senza intestazione, salto")
                continue

            # Estrazione colonne (posizioni standard: 0=Entrate, 1=Uscite, 2=Descrizione, 3=Giorno, 4=Tag)
            if len(row) < 2:
                continue

            entrate = parse_amount(row[0] if len(row) > 0 else "")
            uscite = parse_amount(row[1] if len(row) > 1 else "")
            descrizione = (row[2] if len(row) > 2 else "").strip()
            giorno = parse_day(row[3] if len(row) > 3 else "")
            tag_raw = (row[4] if len(row) > 4 else "").strip()

            # Salta righe completamente vuote
            if entrate is None and uscite is None:
                continue

            # Se entrambi > 0, salta (l'utente ha detto che li separa lui)
            if entrate and uscite:
                print(f"    ⚠️  riga {line_no}: entrata+uscita insieme, salto: {row[:5]}")
                continue

            # Costruisci la transazione
            if entrate:
                tx_type = "INCOME"
                amount = entrate
            else:
                tx_type = "EXPENSE"
                amount = uscite

            # Data
            notes = []
            if giorno:
                date_str = f"{year}-{current_month:02d}-{giorno:02d}"
            else:
                date_str = f"{year}-{current_month:02d}-01"
                notes.append("missing_day")

            # Descrizione
            if not descrizione:
                descrizione = "(senza descrizione)"
                notes.append("missing_description")

            # Categoria
            tag_norm = normalize_tag(tag_raw)
            category = CATEGORY_MAP.get(tag_norm, "other")
            if tag_norm and tag_norm not in CATEGORY_MAP:
                print(f"    ⚠️  tag sconosciuto '{tag_raw}' (riga {line_no}) -> other")

            # Chiave di upsert: hash della riga originale + filename
            raw_for_hash = f"{filename}|{raw_line}"
            import_key = hashlib.sha1(raw_for_hash.encode("utf-8")).hexdigest()

            all_tx.append({
                "description": descrizione,
                "amount": amount,
                "type": tx_type,
                "category": category,
                "date": date_str,
                "notes": ", ".join(notes) if notes else "",
                "_importKey": import_key,
                "_rawTag": tag_raw,
                "_sourceFile": filename,
                "_sourceMonth": current_month_name,
                "_sourceLine": line_no,
            })

    return all_tx


def import_transactions():
    print(f"Scansione {DATA_DIR}/{FINANCE_GLOB}...")
    txs = collect_transactions()
    print(f"  {len(txs)} transazioni da importare")

    collection = get_collection("transactions")
    upsert_records(collection, txs, key_field="_importKey")
    print("Import completato.")


if __name__ == "__main__":
    import_transactions()