import os
import re
import glob
import time
from datetime import datetime
from collections import defaultdict

import requests

from psypi.films.common import get_collection, read_csv, upsert_records

DATA_DIR = "data"
FILM_GLOB = "Film DB *.csv"

BE_BASE_URL = "http://localhost:8080/api/films"
TMDB_IMG_BASE = "https://image.tmdb.org/t/p/w500"

MESI_IT = {
    "gennaio": 1, "febbraio": 2, "marzo": 3, "aprile": 4,
    "maggio": 5, "giugno": 6, "luglio": 7, "agosto": 8,
    "settembre": 9, "ottobre": 10, "novembre": 11, "dicembre": 12,
}


# ==========================
# PARSING CSV
# ==========================

def parse_duration(raw: str):
    """'1:30' -> 90, '2:06' -> 126, '' -> None"""
    if not raw or not raw.strip():
        return None
    m = re.match(r"^\s*(\d+)\s*:\s*(\d+)\s*$", raw)
    if not m:
        return None
    return int(m.group(1)) * 60 + int(m.group(2))


def parse_rating(raw: str):
    """
    CSV: 0-10 (con decimali tipo '7,5').
    App: 0-5 con mezzi voti.
    Divide per 2 e arrotonda al mezzo voto per eccesso.
    """
    if raw is None:
        return None
    s = str(raw).strip().replace(",", ".")
    if not s:
        return None
    try:
        value = float(s)
    except ValueError:
        return None
    scaled = value / 2
    rounded = int(scaled * 2 + 0.5) / 2
    return max(0.0, min(5.0, rounded))


def parse_italian_date(raw: str, year: int):
    """
    '30 maggio' + year=2022 -> '2022-05-30'
    Accetta anche 'yyyy-mm-dd'.
    """
    if not raw or not raw.strip():
        return None
    s = raw.strip().lower()

    if re.match(r"^\d{4}-\d{2}-\d{2}$", s):
        return s

    m = re.match(r"^(\d{1,2})\s+([a-zà-ù]+)(?:\s+(\d{4}))?$", s)
    if not m:
        return None
    day = int(m.group(1))
    month = MESI_IT.get(m.group(2))
    if not month:
        return None
    use_year = int(m.group(3)) if m.group(3) else year
    try:
        return datetime(use_year, month, day).strftime("%Y-%m-%d")
    except ValueError:
        return None


def normalize_title(raw: str) -> str:
    return re.sub(r"\s+", " ", (raw or "").strip().lower())


def year_from_filename(path: str) -> int:
    m = re.search(r"(\d{4})", os.path.basename(path))
    if not m:
        raise ValueError(f"Anno non trovato nel nome file: {path}")
    return int(m.group(1))


# ==========================
# LETTURA CSV
# ==========================

def collect_rows():
    all_rows = []
    files = sorted(glob.glob(os.path.join(DATA_DIR, FILM_GLOB)))
    if not files:
        raise FileNotFoundError(f"Nessun file '{FILM_GLOB}' in {DATA_DIR}/")

    for path in files:
        year = year_from_filename(path)
        print(f"  Lettura {os.path.basename(path)} (anno {year})...")
        df = read_csv(path)

        for _, row in df.iterrows():
            title = (row.get("TITOLO") or "").strip()
            if not title:
                continue
            all_rows.append({
                "title": title,
                "title_key": normalize_title(title),
                "director_csv": (row.get("AUTORE") or "").strip(),
                "duration_csv": parse_duration(row.get("DURATA")),
                "genre_csv": (row.get("GENERE") or "").strip(),
                "posterUrl_csv": (row.get("LINKS") or "").strip(),
                "watchDate": parse_italian_date(row.get("DATA"), year),
                "rating": parse_rating(row.get("VOTO")),
                "personalReview": (row.get("COMMENTO") or "").strip(),
            })
    return all_rows


def group_by_film(rows):
    groups = defaultdict(list)
    for r in rows:
        groups[r["title_key"]].append(r)
    return groups


# ==========================
# TMDB via BE
# ==========================

def be_search_first(query: str):
    """GET /api/films/search?query=... -> primo risultato o None."""
    try:
        r = requests.get(
            f"{BE_BASE_URL}/search",
            params={"query": query},
            timeout=15,
        )
        r.raise_for_status()
        results = r.json().get("results", [])
        return results[0] if results else None
    except Exception as e:
        print(f"  ⚠️  search fallita per '{query}': {e}")
        return None


def be_movie_details(tmdb_id: int):
    """GET /api/films/tmdb/{id} -> dettagli o None."""
    try:
        r = requests.get(f"{BE_BASE_URL}/tmdb/{tmdb_id}", timeout=15)
        r.raise_for_status()
        return r.json()
    except Exception as e:
        print(f"  ⚠️  dettagli falliti per tmdbId={tmdb_id}: {e}")
        return None


def build_metadata_from_tmdb(title_csv: str):
    """
    Cerca il film su TMDB via BE e restituisce un dict di metadati
    (o None se non trovato).
    """
    first = be_search_first(title_csv)
    if not first:
        return None

    tmdb_id = first.get("id")
    if not tmdb_id:
        return None

    details = be_movie_details(tmdb_id)
    if not details:
        # fallback: usa i dati del primo risultato
        return {
            "tmdbId": tmdb_id,
            "tmdbTitle": first.get("title"),
            "posterUrl": (TMDB_IMG_BASE + first["poster_path"])
                         if first.get("poster_path") else "",
            "releaseYear": int(first["release_date"][:4])
                           if first.get("release_date") else None,
            "genre": first.get("genre", ""),
            "director": None,
            "duration": None,
            "plot": first.get("overview") or "",
        }

    genres = details.get("genres") or []
    genre_names = [g.get("name") for g in genres if g.get("name")]

    return {
        "tmdbId": tmdb_id,
        "tmdbTitle": details.get("title"),
        "posterUrl": (TMDB_IMG_BASE + details["poster_path"])
                     if details.get("poster_path") else "",
        "releaseYear": int(details["release_date"][:4])
                       if details.get("release_date") else None,
        "genre": ", ".join(genre_names),
        "director": details.get("director"),
        "duration": details.get("runtime"),
        "plot": details.get("overview") or "",
    }


# ==========================
# COSTRUZIONE DOCUMENTI
# ==========================

def build_film_documents(groups):
    docs = []
    for title_key, rows in groups.items():
        first = rows[0]

        # Watch history: tutte le visioni del gruppo
        watch_history = []
        for r in rows:
            entry = {}
            if r["watchDate"]:
                entry["watchDate"] = r["watchDate"]
            if r["rating"] is not None:
                entry["rating"] = r["rating"]
            if r["personalReview"]:
                entry["personalReview"] = r["personalReview"]
            if entry:
                watch_history.append(entry)

        # Metadati da TMDB via BE
        tmdb = build_metadata_from_tmdb(first["title"])
        time.sleep(0.25)  # non stressare BE/TMDB

        if tmdb:
            doc = {
                "tmdbId": tmdb["tmdbId"],
                "title": first["title"],              # titolo CSV canonico
                "posterUrl": tmdb["posterUrl"],
                "releaseYear": tmdb["releaseYear"],
                "genre": tmdb["genre"],
                "director": tmdb["director"],
                "duration": tmdb["duration"],
                "plot": tmdb["plot"],
                "isCineForum": False,
                "watchHistory": watch_history,
                "_importKey": title_key,
                "_tmdbTitle": tmdb["tmdbTitle"],      # per verifica
            }
        else:
            print(f"  ⚠️  Nessun match TMDB per '{first['title']}' — uso dati CSV")
            doc = {
                "title": first["title"],
                "posterUrl": first["posterUrl_csv"],
                "releaseYear": None,
                "genre": first["genre_csv"],
                "director": first["director_csv"],
                "duration": first["duration_csv"],
                "plot": "",
                "isCineForum": False,
                "watchHistory": watch_history,
                "_importKey": title_key,
            }

        docs.append(doc)
    return docs


def import_films():
    print(f"Scansione {DATA_DIR}/{FILM_GLOB}...")
    rows = collect_rows()
    print(f"  {len(rows)} righe lette")

    groups = group_by_film(rows)
    print(f"  {len(groups)} film unici")

    docs = build_film_documents(groups)

    collection = get_collection("films")
    upsert_records(collection, docs, key_field="_importKey")
    print("Import completato.")


if __name__ == "__main__":
    import_films()