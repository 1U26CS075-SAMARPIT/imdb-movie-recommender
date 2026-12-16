import csv
import os
from pathlib import Path

import mysql.connector
from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parent
load_dotenv(ROOT / "backend" / ".env")


def parse_year(title, value):
    if title == "Apollo 13" and value == "PG":
        return 1995
    text = str(value or "").strip()
    return int(text) if text.isdigit() else None


def parse_runtime(value):
    digits = "".join(ch for ch in str(value or "") if ch.isdigit())
    return int(digits) if digits else 0


def main():
    csv_path = ROOT / "uploads" / "imdb_top_1000.csv"
    if not csv_path.exists():
        raise FileNotFoundError(f"CSV not found at {csv_path}")

    database = os.getenv("DB_NAME", "imdb_db")
    connection = mysql.connector.connect(
        host=os.getenv("DB_HOST", "localhost"),
        user=os.getenv("DB_USER", "root"),
        password=os.getenv("DB_PASSWORD", ""),
        charset="utf8mb4",
    )
    cursor = connection.cursor()

    try:
        cursor.execute(
            f"CREATE DATABASE IF NOT EXISTS `{database}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
        )
        cursor.execute(f"USE `{database}`")
        cursor.execute("DROP TABLE IF EXISTS movies")
        cursor.execute(
            """
            CREATE TABLE movies (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                release_year SMALLINT NULL,
                runtime INT NULL,
                genre VARCHAR(255) NULL,
                rating FLOAT NULL,
                overview TEXT NULL,
                poster_link TEXT NULL,
                director VARCHAR(255) NULL,
                starring VARCHAR(512) NULL
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
            """
        )

        insert_sql = """
            INSERT INTO movies
                (title, release_year, runtime, genre, rating, overview, poster_link, director, starring)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
        """
        imported = 0
        with csv_path.open(mode="r", encoding="utf-8", newline="") as handle:
            for row in csv.DictReader(handle):
                title = (row.get("Series_Title") or "").strip()
                if not title:
                    continue
                stars = ", ".join(
                    star.strip()
                    for star in (
                        row.get("Star1"),
                        row.get("Star2"),
                        row.get("Star3"),
                        row.get("Star4"),
                    )
                    if star and star.strip()
                )
                cursor.execute(
                    insert_sql,
                    (
                        title,
                        parse_year(title, row.get("Released_Year")),
                        parse_runtime(row.get("Runtime")),
                        row.get("Genre") or "",
                        float(row.get("IMDB_Rating") or 0),
                        row.get("Overview") or "",
                        row.get("Poster_Link") or "",
                        row.get("Director") or "",
                        stars,
                    ),
                )
                imported += 1

        connection.commit()
        print(f"Successfully imported {imported} movies into {database}.movies")
    finally:
        cursor.close()
        connection.close()


if __name__ == "__main__":
    main()