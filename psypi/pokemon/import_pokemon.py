import os
import csv
import glob
import time
import requests

BE_BASE_URL = "http://localhost:8089/api/pokemon"
LANGUAGE = "en"
DATA_DIR = "data"
TIMEOUT = 30
SLEEP_BETWEEN_CARDS = 0.1


# ==========================
# BE HTTP WRAPPERS
# ==========================

def be_get(path, params=None):
    r = requests.get(f"{BE_BASE_URL}{path}", params=params, timeout=TIMEOUT)
    r.raise_for_status()
    return r.json()


def be_post(path, data=None, params=None):
    r = requests.post(f"{BE_BASE_URL}{path}", json=data, params=params, timeout=TIMEOUT)
    r.raise_for_status()
    return r.json()


def be_put(path, params=None):
    r = requests.put(f"{BE_BASE_URL}{path}", params=params, timeout=TIMEOUT)
    r.raise_for_status()


def be_delete(path):
    r = requests.delete(f"{BE_BASE_URL}{path}", timeout=TIMEOUT)
    r.raise_for_status()


# ==========================
# BE DOMAIN
# ==========================

def get_sets(language=LANGUAGE):
    return be_get("/tcgdex/sets", {"language": language})


def get_collections():
    return be_get("/collections")


def create_collection(name):
    return be_post("/collections", {"name": name})


def delete_collection(cid):
    be_delete(f"/collections/{cid}")


def search_cards(name, set_id, card_number, language):
    params = {"language": language}
    if name:
        params["name"] = name
    if set_id:
        params["setId"] = set_id
    if card_number:
        params["cardNumber"] = card_number
    try:
        return be_get("/tcgdex/cards", params) or []
    except Exception:
        return []


def get_card_details(card_id, language):
    return be_get(f"/tcgdex/cards/{card_id}", {"language": language})


def add_card(collection_id, card):
    return be_post(f"/collections/{collection_id}/cards", card)


def update_owned(collection_id, card_id, owned):
    be_put(
        f"/collections/{collection_id}/cards/{card_id}",
        {"owned": "true" if owned else "false"},
    )


# ==========================
# CSV PARSING
# ==========================

def detect_separator(path):
    with open(path, "r", encoding="utf-8-sig") as f:
        first = f.readline()
    return "\t" if first.count("\t") > first.count(",") else ","


def parse_number(raw):
    """'73 / 111' -> ('73', '111'); '73' -> ('73', None)"""
    s = (raw or "").strip()
    if "/" in s:
        a, b = s.split("/", 1)
        return a.strip(), b.strip()
    return s, None


def build_number(local_id, total):
    return f"{local_id}/{total}" if total else local_id


# ==========================
# TCGDEX MATCH
# ==========================

def find_tcgdex_card(name, expansion, local_id, set_id_map):
    """Cerca la carta su TCGdex. Ritorna dict o None."""
    set_id = set_id_map.get(expansion.lower())

    # Tentativo prima in en, poi it
    for lang in (LANGUAGE, "it"):
        # 1) con setId (se mappato)
        if set_id:
            results = search_cards(name, set_id, local_id, lang)
            if results:
                return results[0]

        # 2) senza setId: filtro per nome espansione
        results = search_cards(name, None, local_id, lang)
        for r in results:
            sname = (r.get("set") or {}).get("name", "").lower()
            if sname == expansion.lower():
                return r

    return None


# ==========================
# MAIN
# ==========================

def import_all():
    print(f"Caricamento set TCGdex (lang={LANGUAGE})...")
    try:
        sets = get_sets(LANGUAGE)
    except Exception as e:
        print(f"❌ Errore caricamento set: {e}")
        print("   Hai già chiamato POST /api/pokemon/tcgdex/sets/sync?language=en ?")
        return

    set_id_map = {
        s["name"].lower(): s["setId"]
        for s in sets
        if s.get("name") and s.get("setId")
    }
    print(f"  {len(set_id_map)} set disponibili")
    if not set_id_map:
        print("❌ Nessun set: esegui prima POST /api/pokemon/tcgdex/sets/sync?language=en")
        return

    try:
        existing = {c["name"].lower(): c for c in get_collections()}
    except Exception as e:
        print(f"❌ Errore caricamento collezioni: {e}")
        return
    print(f"  {len(existing)} collezioni esistenti")

    files = sorted(glob.glob(os.path.join(DATA_DIR, "*.csv")))
    if not files:
        print(f"Nessun CSV in {DATA_DIR}")
        return

    summary = {
        "collections": 0,
        "cards_ok": 0,           # trovate su TCGdex + aggiunte
        "cards_no_image": 0,     # aggiunte senza immagine
        "cards_error": 0,        # errori add
        "cards_owned": 0,        # owned=true
        "not_found": [],         # elenco per riepilogo
    }

    for csv_path in files:
        collection_name = os.path.splitext(os.path.basename(csv_path))[0]
        print(f"\n▶ {collection_name}")

        # Cancella se esiste
        if collection_name.lower() in existing:
            old = existing[collection_name.lower()]
            print(f"  cancello collezione esistente id={old['id']}")
            delete_collection(old["id"])

        col = create_collection(collection_name)
        collection_id = col["id"]
        print(f"  nuova collezione id={collection_id}")

        sep = detect_separator(csv_path)
        with open(csv_path, "r", encoding="utf-8-sig") as f:
            reader = csv.DictReader(f, delimiter=sep)
            if not reader.fieldnames:
                print("  ⚠️ CSV senza header, salto")
                continue

            fn_map = {fn.strip().lower(): fn for fn in reader.fieldnames if fn}
            col_nome = fn_map.get("nome")
            col_esp = fn_map.get("espansione")
            col_num = fn_map.get("numero")
            col_pres = fn_map.get("presente")

            missing = [
                k for k, v in [
                    ("nome", col_nome),
                    ("espansione", col_esp),
                    ("numero", col_num),
                    ("presente", col_pres),
                ] if not v
            ]
            if missing:
                print(f"  ⚠️ colonne mancanti: {missing}. Trovate: {list(fn_map.keys())}")
                continue

            total = ok = no_img = errors = 0

            for row in reader:
                total += 1
                name = (row.get(col_nome) or "").strip()
                if not name:
                    continue
                expansion = (row.get(col_esp) or "").strip()
                number_raw = (row.get(col_num) or "").strip()
                present_str = (row.get(col_pres) or "").strip()

                local_id, total_in_set = parse_number(number_raw)
                number = build_number(local_id, total_in_set)

                # Ricerca TCGdex
                card = find_tcgdex_card(name, expansion, local_id, set_id_map)
                image_url = ""

                if card:
                    try:
                        details = get_card_details(card["id"], LANGUAGE)
                        image_url = details.get("image", "") or ""
                    except Exception as e:
                        print(f"    ⚠️ dettagli falliti '{name}': {e}")
                        # fallback: immagine base dal search + /low.webp
                        base = card.get("image") or ""
                        image_url = (base.rstrip("/") + "/low.webp") if base else ""
                else:
                    # Opzione B: aggiungo comunque senza immagine
                    print(f"    ⚠️ non trovata su TCGdex: '{name}' ({expansion} {local_id})")

                # Aggiungi alla collezione
                new_card = {
                    "name": name,
                    "number": number,
                    "set": expansion,
                    "image": image_url,
                    "owned": False,
                }
                try:
                    added = add_card(collection_id, new_card)
                    card_id_be = added["id"]

                    if card:
                        ok += 1
                    else:
                        no_img += 1
                        summary["not_found"].append(
                            f"{collection_name} | {name} | {expansion} | {local_id}"
                        )

                    if present_str == "1":
                        update_owned(collection_id, card_id_be, True)
                        summary["cards_owned"] += 1

                except Exception as e:
                    print(f"    ⚠️ errore add '{name}': {e}")
                    errors += 1
                    continue

                time.sleep(SLEEP_BETWEEN_CARDS)

            print(f"  → {ok + no_img}/{total} aggiunte ({ok} con img, {no_img} senza), {errors} errori")
            summary["cards_ok"] += ok
            summary["cards_no_image"] += no_img
            summary["cards_error"] += errors

        summary["collections"] += 1

    print("\n=== RIEPILOGO ===")
    print(f"Collezioni create:         {summary['collections']}")
    print(f"Carte aggiunte con img:    {summary['cards_ok']}")
    print(f"Carte aggiunte senza img:  {summary['cards_no_image']}")
    print(f"Carte owned=true:          {summary['cards_owned']}")
    print(f"Errori:                    {summary['cards_error']}")

    if summary["not_found"]:
        print(f"\nCarte non trovate su TCGdex ({len(summary['not_found'])}):")
        for line in summary["not_found"][:50]:
            print(f"  {line}")
        if len(summary["not_found"]) > 50:
            print(f"  ... e altre {len(summary['not_found']) - 50}")


if __name__ == "__main__":
    import_all()