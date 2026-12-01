"""Reconstruye el catálogo web y su base SQLite con la biblioteca estándar."""
import json
import re
import sqlite3
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "dist" / "data"


def get_rows(db, query):
    return [dict(row) for row in db.execute(query)]


def export_catalog(db):
    catalog = {
        "lessons": get_rows(db, """
            SELECT id, title, body, task, fen, hint, category,
                   source_id AS sourceId, original_url AS url, license
            FROM lessons ORDER BY rowid
        """),
        "readings": get_rows(db, """
            SELECT id, title, body, url, author, license, license_url AS licenseUrl,
                   source_id AS sourceId FROM readings ORDER BY rowid
        """),
        "sources": get_rows(db, "SELECT id, name, url, note FROM sources ORDER BY rowid"),
    }
    for lesson in catalog["lessons"]:
        moves = [row["move"] for row in db.execute(
            "SELECT move FROM solutions WHERE lesson_id = ? ORDER BY rowid", (lesson["id"],)
        )]
        if not moves or any(not re.fullmatch("[a-h][1-8][a-h][1-8][qrbn]?", m) for m in moves):
            raise ValueError(f"La lección {lesson['id']} necesita soluciones en notación UCI.")
        lesson["solutions"] = moves
    return catalog


def main():
    OUTPUT.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=OUTPUT) as folder:
        staged = Path(folder)
        path = staged / "catalog.sqlite3"
        db = sqlite3.connect(path)
        try:
            db.row_factory = sqlite3.Row
            db.executescript((ROOT / "data" / "catalog.sql").read_text(encoding="utf-8"))
            if db.execute("PRAGMA integrity_check").fetchone()[0] != "ok":
                raise ValueError("La comprobación de integridad de SQLite falló.")
            catalog = export_catalog(db)
        finally:
            db.close()
        output = staged / "catalog.json"
        output.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        path.replace(OUTPUT / path.name)
        output.replace(OUTPUT / output.name)
    print(f"{len(catalog['lessons'])} retos y {len(catalog['readings'])} lecturas en {OUTPUT}")


if __name__ == "__main__":
    main()
