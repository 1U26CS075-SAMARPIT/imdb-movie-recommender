import os
from pathlib import Path
from random import choice

import mysql.connector
from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parent
load_dotenv(ROOT / "backend" / ".env")

MOOD_TO_GENRES = {
    "chill": ["Comedy", "Animation", "Family"],
    "hype": ["Action", "Adventure", "Sci-Fi"],
    "emotional": ["Drama", "Romance", "Biography"],
    "spooky": ["Horror", "Mystery", "Crime"],
}

MOOD_KEYWORDS = {
    "chill": ["friend", "laugh", "comic", "holiday", "wedding"],
    "hype": ["mission", "battle", "chase", "galaxy", "warrior"],
    "emotional": ["father", "mother", "family", "grief", "forgiv"],
    "spooky": ["murder", "ghost", "killer", "detective", "haunted"],
}


def ask_mood():
    while True:
        mood = input("Enter your mood (chill, hype, emotional, spooky): ").strip().lower()
        if mood in MOOD_TO_GENRES:
            return mood
        print("Choose one of: chill, hype, emotional, spooky.")


def ask_float(label):
    while True:
        try:
            return float(input(label))
        except ValueError:
            print("Enter a number, for example 8.0.")


def ask_int(label):
    while True:
        try:
            return int(input(label))
        except ValueError:
            print("Enter a whole number, for example 130.")


def main():
    user_mood = ask_mood()
    min_rating = ask_float("Minimum IMDb rating (e.g., 8.0): ")
    max_runtime = ask_int("Maximum watch time in minutes (e.g., 130): ")

    connection = mysql.connector.connect(
        host=os.getenv("DB_HOST", "localhost"),
        user=os.getenv("DB_USER", "root"),
        password=os.getenv("DB_PASSWORD", ""),
        database=os.getenv("DB_NAME", "imdb_db"),
        charset="utf8mb4",
    )
    cursor = connection.cursor(dictionary=True)
    try:
        cursor.execute(
            "SELECT title, release_year, runtime, genre, rating, overview FROM movies"
        )
        movies = cursor.fetchall()
    finally:
        cursor.close()
        connection.close()

    if not movies:
        print("No movies found. Import the CSV before running recommendations.")
        return

    wanted = MOOD_TO_GENRES[user_mood]
    scored = []
    for movie in movies:
        genre = movie.get("genre") or ""
        overview = (movie.get("overview") or "").lower()
        rating = float(movie.get("rating") or 0)
        runtime = int(movie.get("runtime") or 0)
        genre_hit = any(item in genre for item in wanted)
        word_hit = any(word in overview for word in MOOD_KEYWORDS[user_mood])
        if genre_hit:
            mood_penalty = 0
        elif word_hit:
            mood_penalty = 8
        else:
            mood_penalty = 100
        rating_penalty = max(0, min_rating - rating) * 5
        runtime_penalty = max(0, runtime - max_runtime) * 0.05
        scored.append((mood_penalty + rating_penalty + runtime_penalty, movie))

    scored.sort(key=lambda item: item[0])
    best_score = scored[0][0]
    top_picks = [movie for score, movie in scored if score <= best_score + 0.5]
    pick = choice(top_picks)

    print("\n--- Exact Match Found ---" if best_score == 0 else "\n--- Closest Match Found ---")
    print(f"Title:    {pick['title']} ({pick['release_year']})")
    print(f"Rating:   {pick['rating']} / 10")
    print(f"Runtime:  {pick['runtime']} min")
    print(f"Genre:    {pick['genre']}")
    print(f"Overview: {pick['overview']}")


if __name__ == "__main__":
    main()