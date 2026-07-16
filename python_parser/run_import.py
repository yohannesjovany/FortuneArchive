"""
run_import.py
-------------
CLI entry point: parses HTML files and inserts posts into MySQL.

Usage:
    python run_import.py [--data-dir PATH] [--env PATH]

The script reads DB credentials from a .env file (defaults to ../.env or
 the laravel_backend/.env).

MySQL table expected (created by Laravel migrations):
    posts (id, title, author, content, category, source_file, created_at, updated_at)
    post_images (id, post_id, image_url, created_at, updated_at)
"""

import argparse
import json
import os
import sys

import mysql.connector
from dotenv import load_dotenv

from parser import parse_directory

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def load_env(env_path: str | None) -> None:
    """Load .env file — try given path, then common fallbacks."""
    candidates = []
    if env_path:
        candidates.append(env_path)
    # Laravel backend .env (one level up, then laravel_backend/)
    script_dir = os.path.dirname(os.path.abspath(__file__))
    candidates += [
        os.path.join(script_dir, '.env'),
        os.path.join(script_dir, '..', 'laravel_backend', '.env'),
        os.path.join(script_dir, '..', '.env'),
    ]
    for path in candidates:
        if os.path.isfile(path):
            load_dotenv(path, override=False)
            print(f"[INFO] Loaded env from: {os.path.abspath(path)}")
            return
    print("[WARN] No .env file found. Relying on environment variables.")


def get_db_connection():
    """Create a MySQL connection using DB_* env vars."""
    host     = os.getenv('DB_HOST', '127.0.0.1')
    port     = int(os.getenv('DB_PORT', 3306))
    database = os.getenv('DB_DATABASE', 'posts_db')
    user     = os.getenv('DB_USERNAME', 'root')
    password = os.getenv('DB_PASSWORD', '')

    try:
        conn = mysql.connector.connect(
            host=host,
            port=port,
            database=database,
            user=user,
            password=password,
            charset='utf8mb4',
            collation='utf8mb4_unicode_ci',
        )
        print(f"[INFO] Connected to MySQL: {user}@{host}:{port}/{database}")
        return conn
    except mysql.connector.Error as exc:
        print(f"[ERROR] Cannot connect to MySQL: {exc}")
        sys.exit(1)


# ---------------------------------------------------------------------------
# Import logic
# ---------------------------------------------------------------------------

def import_posts(posts: list[dict], conn) -> dict:
    """Insert posts (skip duplicates by source_file + title). Returns stats."""
    cursor = conn.cursor()
    stats = {"inserted": 0, "skipped": 0, "errors": 0}

    for post in posts:
        try:
            # Duplicate check: same source_file AND title
            cursor.execute(
                "SELECT id FROM posts WHERE source_file = %s AND title = %s",
                (post['source_file'], post['title'])
            )
            if cursor.fetchone():
                print(f"[SKIP] Already imported: {post['source_file']}")
                stats["skipped"] += 1
                continue

            # Insert post
            cursor.execute(
                """
                INSERT INTO posts (title, author, content, category, source_file,
                                   created_at, updated_at)
                VALUES (%s, %s, %s, %s, %s, NOW(), NOW())
                """,
                (
                    post['title'][:500],
                    post['author'][:255],
                    post['content'],
                    post['category'][:100],
                    post['source_file'][:500],
                )
            )
            post_id = cursor.lastrowid

            # Insert images
            for img_url in post.get('images', []):
                cursor.execute(
                    """
                    INSERT INTO post_images (post_id, image_url, created_at, updated_at)
                    VALUES (%s, %s, NOW(), NOW())
                    """,
                    (post_id, img_url[:500])
                )

            conn.commit()
            print(f"[OK] Imported: {post['title']} ({post['category']})")
            stats["inserted"] += 1

        except Exception as exc:
            conn.rollback()
            print(f"[ERROR] Failed to import {post.get('source_file','?')}: {exc}")
            stats["errors"] += 1

    cursor.close()
    return stats


# ---------------------------------------------------------------------------
# CLI
# ---------------------------------------------------------------------------

def main():
    parser_cli = argparse.ArgumentParser(
        description="Import Addis Fortune HTML posts into MySQL"
    )
    parser_cli.add_argument(
        '--data-dir',
        default=os.path.join(os.path.dirname(__file__), '..', 'data'),
        help='Directory containing HTML files (default: ../data)',
    )
    parser_cli.add_argument(
        '--env',
        default=None,
        help='Path to .env file with DB credentials',
    )
    parser_cli.add_argument(
        '--dry-run',
        action='store_true',
        help='Parse files and print JSON output without touching the DB',
    )
    args = parser_cli.parse_args()

    # Resolve data directory
    data_dir = os.path.abspath(args.data_dir)
    if not os.path.isdir(data_dir):
        print(f"[ERROR] Data directory not found: {data_dir}")
        sys.exit(1)

    print(f"[INFO] Scanning: {data_dir}")
    posts = parse_directory(data_dir)
    print(f"[INFO] Extracted {len(posts)} post(s) from HTML files")

    if args.dry_run:
        print(json.dumps(posts, indent=2, default=str))
        return

    # Load .env and connect
    load_env(args.env)
    conn = get_db_connection()

    stats = import_posts(posts, conn)
    conn.close()

    print(
        f"\n[DONE] Inserted: {stats['inserted']} | "
        f"Skipped: {stats['skipped']} | "
        f"Errors: {stats['errors']}"
    )


if __name__ == '__main__':
    main()
