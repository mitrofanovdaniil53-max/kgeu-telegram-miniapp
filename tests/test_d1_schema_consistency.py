import sqlite3
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SCHEMA = ROOT / "backend" / "schema.sql"
MIGRATIONS = sorted((ROOT / "backend" / "migrations").glob("*.sql"))


def schema_of(db):
    rows = db.execute(
        "SELECT type, name, tbl_name, sql FROM sqlite_master "
        "WHERE name NOT LIKE 'sqlite_%' ORDER BY type, name"
    ).fetchall()
    return [(t, n, tbl, " ".join((sql or "").split())) for t, n, tbl, sql in rows]


class D1SchemaConsistencyTests(unittest.TestCase):
    def test_migrations_are_numbered_from_0001_without_gaps(self):
        numbers = [int(path.name.split("_", 1)[0]) for path in MIGRATIONS]
        self.assertEqual(numbers, list(range(1, len(numbers) + 1)))

    def test_schema_sql_equals_all_migrations_applied_in_order(self):
        fresh = sqlite3.connect(":memory:")
        fresh.executescript(SCHEMA.read_text(encoding="utf-8"))
        migrated = sqlite3.connect(":memory:")
        for path in MIGRATIONS:
            migrated.executescript(path.read_text(encoding="utf-8"))
        self.assertEqual(schema_of(fresh), schema_of(migrated))

    def test_migrations_are_idempotent_and_keep_existing_rows(self):
        db = sqlite3.connect(":memory:")
        for path in MIGRATIONS:
            db.executescript(path.read_text(encoding="utf-8"))
        db.execute(
            "INSERT INTO student_services (telegram_user_id, service_json, updated_at) VALUES ('1', '{}', 1)"
        )
        # Applying every migration again (e.g. the first `wrangler d1 migrations apply`
        # on a database that was set up by hand) must not fail or lose data.
        for path in MIGRATIONS:
            db.executescript(path.read_text(encoding="utf-8"))
        self.assertEqual(db.execute("SELECT COUNT(*) FROM student_services").fetchone()[0], 1)
        self.assertEqual(db.execute("SELECT account_id FROM account_identities").fetchone()[0], "tg:1")


if __name__ == "__main__":
    unittest.main()
