const fs = require('fs');
const path = require('path');
const mysql = require('mysql2');
require('dotenv').config();

const DB_NAME = process.env.DB_NAME || 'imdb_db';

function assertSafeIdentifier(name) {
  if (!/^[A-Za-z0-9_]+$/.test(name)) {
    throw new Error('DB_NAME may only contain letters, numbers, and underscores');
  }
}

function parseRuntime(value) {
  const match = String(value || '').match(/\d+/);
  return match ? parseInt(match[0], 10) : 0;
}

function parseYear(value) {
  const year = parseInt(value, 10);
  return Number.isFinite(year) ? year : null;
}

function parseRating(value) {
  const rating = parseFloat(value);
  return Number.isFinite(rating) ? rating : 0;
}

function parseMovieRow(row) {
  const title = (row.Series_Title || '').trim();
  if (!title) return null;

  const releasedYear = row.Released_Year ? parseYear(row.Released_Year.trim()) : null;
  const runtime = parseRuntime(row.Runtime);
  const genre = (row.Genre || '').trim();
  const rating = parseRating(row.IMDB_Rating);
  const overview = (row.Overview || '').trim();
  const posterLink = (row.Poster_Link || '').trim();
  const director = (row.Director || '').trim();
  const stars = [(row.Star1 || '').trim(), (row.Star2 || '').trim(), (row.Star3 || '').trim(), (row.Star4 || '').trim()]
    .filter(Boolean).join(', ');

  return [
    title,
    releasedYear,
    runtime,
    genre,
    rating,
    overview,
    posterLink,
    director,
    stars,
  ];
}

function parseCSV(csvPath) {
  const content = fs.readFileSync(csvPath, 'utf-8');
  const lines = content.split('\n');
  const header = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
  const movies = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    // Simple CSV parsing: split by comma, but handle quoted fields
    const fields = [];
    let current = '';
    let inQuotes = false;
    for (let j = 0; j < line.length; j++) {
      const char = line[j];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        fields.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    fields.push(current);

    // Pad fields if fewer than header
    while (fields.length < header.length) fields.push('');

    const row = {};
    for (let k = 0; k < header.length; k++) {
      row[header[k]] = fields[k].replace(/"/g, '').trim();
    }

    const movie = parseMovieRow(row);
    if (movie) movies.push(movie);
  }

  return movies;
}

async function main() {
  assertSafeIdentifier(DB_NAME);

  const csvPath = path.join(__dirname, '..', 'uploads', 'imdb_top_1000.csv');
  if (!fs.existsSync(csvPath)) {
    throw new Error(`CSV not found at ${csvPath}`);
  }

  const movies = parseCSV(csvPath);
  if (movies.length === 0) {
    throw new Error('CSV did not contain any movies');
  }

  const connection = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    charset: 'utf8mb4',
    multipleStatements: false,
  });

  try {
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    await connection.query(`USE \`${DB_NAME}\``);
    await connection.query('DROP TABLE IF EXISTS movies');
    await connection.query(`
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
    `);

    // Insert movies in batches
    const batchSize = 100;
    for (let i = 0; i < movies.length; i += batchSize) {
      const batch = movies.slice(i, i + batchSize);
      await connection.query(
        `INSERT INTO movies (title, release_year, runtime, genre, rating, overview, poster_link, director, starring) VALUES ?`,
        [batch]
      );
    }

    console.log(`Successfully imported ${movies.length} movies into ${DB_NAME}.movies`);
  } finally {
    connection.end();
  }
}

main().catch((err) => {
  console.error('Database setup failed:', err.message);
  process.exit(1);
});