"""
One-time migration script to copy all records from SQLite (chestai.db)
into MySQL 8.0 (chestai_db).

Usage:
  1. Ensure MYSQL_HOST, MYSQL_PORT, MYSQL_USER, MYSQL_PASSWORD, MYSQL_DATABASE
     are set in backend/.env
  2. Run: python migrate_sqlite_to_mysql.py
"""
import os
import sqlite3
from database import init_db, get_db

SQLITE_PATH = os.path.join(os.path.dirname(__file__), "chestai.db")

TABLES = [
    "patients",
    "scans",
    "reports",
    "users",
    "notifications",
    "audit_logs",
    "training_jobs",
    "datasets",
    "annotations",
    "app_settings",
    "active_sessions",
]


def migrate():
    if not os.path.exists(SQLITE_PATH):
        print(f"SQLite file not found at {SQLITE_PATH}. Nothing to migrate.")
        return

    init_db()
    sq_conn = sqlite3.connect(SQLITE_PATH)
    sq_conn.row_factory = sqlite3.Row
    my_conn = get_db()
    my_cur = my_conn.cursor()

    for table in TABLES:
        try:
            rows = sq_conn.execute(f"SELECT * FROM {table}").fetchall()
        except sqlite3.OperationalError:
            continue
        if not rows:
            print(f"[{table}] 0 rows (skipped)")
            continue

        cols = rows[0].keys()
        placeholders = ", ".join(["%s"] * len(cols))
        col_list = ", ".join([f"`{c}`" for c in cols])
        sql = f"INSERT IGNORE INTO `{table}` ({col_list}) VALUES ({placeholders})"
        values = [tuple(r[c] for c in cols) for r in rows]
        my_cur.executemany(sql, values)
        my_conn.commit()
        print(f"[{table}] Migrated {len(values)} rows into MySQL.")

    sq_conn.close()
    my_conn.close()
    print("SQLite -> MySQL migration complete!")


if __name__ == "__main__":
    migrate()
