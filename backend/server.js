const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');
const discovery = require('./discovery');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const DB_NAME = process.env.DB_NAME || 'imdb_db';

const MOOD_GENRES = {
  chill: ['Comedy', 'Animation', 'Family'],
  hype: ['Action', 'Adventure', 'Sci-Fi'],
  emotional: ['Drama', 'Romance', 'Biography'],
  spooky: ['Horror', 'Mystery', 'Crime'],
  wonder: ['Adventure', 'Fantasy', 'Animation', 'Sci-Fi'],
  tender: ['Romance', 'Drama', 'Family'],
};

const CATALOG_SQL = `
  SELECT id, title, release_year, runtime, genre, rating, overview, poster_link, director, starring
  FROM movies
`;

let library = discovery.prepareCatalog([]);

const SORT_COLUMNS = {
  rating: 'rating',
  release_year: 'release_year',
  runtime: 'runtime',
  title: 'title',
};

app.use(cors({ origin: '*' }));
app.use(express.json());

const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4',
});

db.query('SELECT 1', (err) => {
  if (err) {
    console.error('Database connection failed:', err.message);
    process.exit(1);
  }
  console.log(`Connected to MySQL database (${DB_NAME})`);
  db.query(CATALOG_SQL, (catalogErr, rows) => {
    if (catalogErr) {
      console.error('Catalog read failed:', catalogErr.message);
      process.exit(1);
    }
    library = discovery.prepareCatalog(rows);
    console.log(`Read ${library.films.length} films`);
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  });
});

function numberOrNull(value) {
  if (value === undefined || value === null || value === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Backend API is running' });
});

app.get('/api/years', (req, res) => {
  const sql = `
    SELECT DISTINCT release_year
    FROM movies
    WHERE release_year IS NOT NULL
    ORDER BY release_year DESC
  `;
  db.query(sql, (err, rows) => {
    if (err) {
      console.error('Year query error:', err);
      res.status(500).json({ error: 'Database query failed' });
      return;
    }
    res.json(rows.map((row) => row.release_year));
  });
});

app.get('/api/movies', (req, res) => {
  const where = [];
  const params = [];

  if (req.query.search) {
    where.push('(title LIKE ? OR overview LIKE ?)');
    const term = `%${req.query.search}%`;
    params.push(term, term);
  }

  if (req.query.genre) {
    where.push('genre LIKE ?');
    params.push(`%${req.query.genre}%`);
  }

  const minRating = numberOrNull(req.query.minRating);
  if (minRating !== null) {
    where.push('rating >= ?');
    params.push(minRating);
  }

  const year = numberOrNull(req.query.year);
  if (year !== null) {
    where.push('release_year = ?');
    params.push(year);
  }

  const maxRuntime = numberOrNull(req.query.maxRuntime);
  if (maxRuntime !== null) {
    where.push('runtime <= ?');
    params.push(maxRuntime);
  }

  const moodGenres = MOOD_GENRES[String(req.query.mood || '').toLowerCase()];
  if (moodGenres) {
    where.push(`(${moodGenres.map(() => 'genre LIKE ?').join(' OR ')})`);
    moodGenres.forEach((genre) => params.push(`%${genre}%`));
  }

  const whereSql = where.length ? ` WHERE ${where.join(' AND ')}` : '';
  const sortColumn = SORT_COLUMNS[req.query.sortBy] || 'rating';
  const sortOrder = String(req.query.sortOrder || '').toLowerCase() === 'asc' ? 'ASC' : 'DESC';

  const page = Math.max(numberOrNull(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(numberOrNull(req.query.limit) || 20, 1), 100);
  const offset = (page - 1) * limit;

  const dataSql = `
    SELECT id, title, release_year, runtime, genre, rating, overview, poster_link, director, starring
    FROM movies
    ${whereSql}
    ORDER BY ${sortColumn} ${sortOrder}
    LIMIT ? OFFSET ?
  `;

  db.query(dataSql, [...params, limit, offset], (err, movies) => {
    if (err) {
      console.error('Query error:', err);
      res.status(500).json({ error: 'Database query failed' });
      return;
    }

    db.query(`SELECT COUNT(*) AS total FROM movies${whereSql}`, params, (countErr, countRows) => {
      if (countErr) {
        console.error('Count query error:', countErr);
        res.status(500).json({ error: 'Database count failed' });
        return;
      }

      const total = countRows[0].total;
      res.json({
        movies,
        total,
        page,
        pages: Math.max(Math.ceil(total / limit), 1),
      });
    });
  });
});

app.get('/api/movies/genre/:genre', (req, res) => {
  const sql = `
    SELECT id, title, release_year, runtime, genre, rating, overview, poster_link, director, starring
    FROM movies
    WHERE genre LIKE ?
    ORDER BY rating DESC
    LIMIT 20
  `;
  db.query(sql, [`%${req.params.genre}%`], (err, results) => {
    if (err) {
      console.error('Query error:', err);
      res.status(500).json({ error: 'Database query failed' });
      return;
    }
    res.json(results);
  });
});

app.get('/api/movies/rating/:min/:max', (req, res) => {
  const min = numberOrNull(req.params.min);
  const max = numberOrNull(req.params.max);
  if (min === null || max === null) {
    res.status(400).json({ error: 'Rating bounds must be numbers' });
    return;
  }

  const sql = `
    SELECT id, title, release_year, runtime, genre, rating, overview, poster_link, director, starring
    FROM movies
    WHERE rating BETWEEN ? AND ?
    ORDER BY rating DESC
  `;
  db.query(sql, [min, max], (err, results) => {
    if (err) {
      console.error('Query error:', err);
      res.status(500).json({ error: 'Database query failed' });
      return;
    }
    res.json(results);
  });
});

app.get('/api/movies/year/:year', (req, res) => {
  const year = numberOrNull(req.params.year);
  if (year === null) {
    res.status(400).json({ error: 'Year must be a number' });
    return;
  }

  const sql = `
    SELECT id, title, release_year, runtime, genre, rating, overview, poster_link, director, starring
    FROM movies
    WHERE release_year = ?
    ORDER BY rating DESC
    LIMIT 20
  `;
  db.query(sql, [year], (err, results) => {
    if (err) {
      console.error('Query error:', err);
      res.status(500).json({ error: 'Database query failed' });
      return;
    }
    res.json(results);
  });
});

app.get('/api/movies/:id', (req, res) => {
  const id = numberOrNull(req.params.id);
  if (id === null) {
    res.status(400).json({ error: 'Invalid movie id' });
    return;
  }

  const sql = `
    SELECT id, title, release_year, runtime, genre, rating, overview, poster_link, director, starring
    FROM movies
    WHERE id = ?
  `;
  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error('Query error:', err);
      res.status(500).json({ error: 'Database query failed' });
      return;
    }
    if (result.length === 0) {
      res.status(404).json({ error: 'Movie not found' });
      return;
    }
    res.json(result[0]);
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;