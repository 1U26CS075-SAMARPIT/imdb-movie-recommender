/**
 * Read-only discovery over movies already loaded from MySQL.
 * No queries are built here. Callers pass rows from a SELECT.
 */

const STOP = new Set(
  `which while where would could should their there about after before through these those other being
   between against without within every first second young world story lives years year movie film films
   people whose still until under again never always something someone himself herself themselves`.split(/\s+/)
);

const MOODS = [
  {
    id: 'chill',
    label: 'Chill',
    note: 'Light on its feet, with room to breathe.',
    genres: ['Comedy', 'Animation', 'Family'],
    pattern: compile(['\\bfriend', '\\blaugh', '\\bcomic', '\\bholiday', '\\bwedding', '\\bfunny']),
  },
  {
    id: 'hype',
    label: 'Hype',
    note: 'Forward motion. Wide frames. A raised pulse.',
    genres: ['Action', 'Adventure', 'Sci-Fi'],
    pattern: compile(['\\bmission', '\\bbattle', '\\bchase', '\\bassassin', '\\bwarrior', '\\bgalaxy', '\\bexplosion']),
  },
  {
    id: 'emotional',
    label: 'Emotional',
    note: 'Stories that stay in the body after the lights come up.',
    genres: ['Drama', 'Romance', 'Biography'],
    pattern: compile(['\\bgrief', '\\bfarewell', '\\bfather', '\\bmother', '\\bmemoir', '\\bforgiv', '\\billness']),
  },
  {
    id: 'spooky',
    label: 'Spooky',
    note: 'Corridors, secrets, and whatever is waiting in them.',
    genres: ['Horror', 'Mystery', 'Crime'],
    pattern: compile(['\\bmurder', '\\bghost', '\\bkiller', '\\bhaunted', '\\bdetective', '\\bnightmare']),
  },
  {
    id: 'wonder',
    label: 'Wonder',
    note: 'Worlds larger than the seat you are sitting in.',
    genres: ['Adventure', 'Fantasy', 'Animation', 'Sci-Fi'],
    pattern: compile(['\\bmagic', '\\bkingdom', '\\bplanet', '\\bdragon', '\\bvoyage', '\\bisland', '\\bwizard']),
  },
  {
    id: 'tender',
    label: 'Tender',
    note: 'Close-ups and unhurried affection.',
    genres: ['Romance', 'Drama', 'Family'],
    pattern: compile(['\\bromanc', '\\bmarri', '\\bbeloved', '\\baffection', '\\blover', '\\bkiss']),
  },
];

const THEMES = [
  { id: 'redemption', label: 'Redemption', pattern: compile(['\\bredeem', '\\bredemption', '\\bforgiv']) },
  { id: 'war', label: 'War', pattern: compile(['\\bwar\\b', '\\bsoldier', '\\bbattle', '\\barmy\\b', '\\btrench']) },
  { id: 'family', label: 'Family', pattern: compile(['\\bfamily', '\\bfather', '\\bmother', '\\bdaughter', '\\bson\\b']) },
  { id: 'crime', label: 'Crime', pattern: compile(['\\bcrime', '\\bgangster', '\\bmafia', '\\bheist', '\\brobbery', '\\bmurder']) },
  { id: 'love', label: 'Love', pattern: compile(['\\blove\\b', '\\bromanc', '\\bmarri', '\\blover']) },
  { id: 'space', label: 'Space', pattern: compile(['\\bspace\\b', '\\bplanet', '\\bgalaxy', '\\bastronaut']) },
  { id: 'revenge', label: 'Revenge', pattern: compile(['\\brevenge', '\\bvengeance', '\\bavenge']) },
  { id: 'friendship', label: 'Friendship', pattern: compile(['\\bfriend']) },
  { id: 'survival', label: 'Survival', pattern: compile(['\\bsurviv', '\\bstranded']) },
  { id: 'coming-of-age', label: 'Coming of age', pattern: compile(['\\bcoming of age', '\\badolescen', '\\bgrowing up']) },
];

const FRANCHISE_DEFS = [
  { slug: 'the-godfather', title: 'The Godfather', line: 'Three films. One family.', match: (t) => t.startsWith('The Godfather') },
  { slug: 'dark-knight', title: 'The Dark Knight Trilogy', line: 'Begins, The Dark Knight, Rises.', match: (t) => ['Batman Begins', 'The Dark Knight', 'The Dark Knight Rises'].includes(t) },
  { slug: 'middle-earth', title: 'Middle-earth', line: 'The Ring, then the Hobbit.', match: (t) => t.startsWith('The Lord of the Rings') || t.startsWith('The Hobbit') },
  { slug: 'star-wars', title: 'Star Wars', line: 'The episodes this catalogue actually holds.', match: (t) => t.startsWith('Star Wars') },
  { slug: 'harry-potter', title: 'Harry Potter', line: 'Hogwarts, as this list remembers it.', match: (t) => t.startsWith('Harry Potter') },
  { slug: 'toy-story', title: 'Toy Story', line: 'The playroom, four times.', match: (t) => t.startsWith('Toy Story') },
  { slug: 'before', title: 'Before', line: 'Sunrise, sunset, midnight.', match: (t) => ['Before Sunrise', 'Before Sunset', 'Before Midnight'].includes(t) },
  { slug: 'bourne', title: 'Jason Bourne', line: 'Identity, supremacy, ultimatum.', match: (t) => t.startsWith('The Bourne') },
  { slug: 'star-trek', title: 'Star Trek', line: 'The voyages present in the thousand.', match: (t) => t.startsWith('Star Trek') },
  { slug: 'blade-runner', title: 'Blade Runner', line: 'Two prints of the same rain.', match: (t) => t.startsWith('Blade Runner') },
  { slug: 'back-to-the-future', title: 'Back to the Future', line: 'The clock tower, and the return.', match: (t) => t.startsWith('Back to the Future') },
  { slug: 'kill-bill', title: 'Kill Bill', line: 'A revenge told in two volumes.', match: (t) => t.startsWith('Kill Bill') },
  { slug: 'alien', title: 'Alien', line: 'The ship, then the colony.', match: (t) => t === 'Alien' || t === 'Aliens' },
  { slug: 'terminator', title: 'The Terminator', line: 'The arrival, and Judgment Day.', match: (t) => t === 'The Terminator' || t.startsWith('Terminator 2') },
  { slug: 'mad-max', title: 'Mad Max', line: 'The wasteland, twice.', match: (t) => t.startsWith('Mad Max') },
  { slug: 'avengers', title: 'The Avengers', line: 'The ensemble pictures on this list.', match: (t) => t === 'The Avengers' || t.startsWith('Avengers:') },
  { slug: 'captain-america', title: 'Captain America', line: 'Two chapters of the same soldier.', match: (t) => t.startsWith('Captain America') },
  { slug: 'guardians', title: 'Guardians of the Galaxy', line: 'A crew, and a second outing.', match: (t) => t.startsWith('Guardians of the Galaxy') },
  { slug: 'incredibles', title: 'The Incredibles', line: 'A family, then a sequel.', match: (t) => t === 'The Incredibles' || t === 'Incredibles 2' },
  { slug: 'dragons', title: 'How to Train Your Dragon', line: 'Berk, in two flights.', match: (t) => t.startsWith('How to Train Your Dragon') },
  { slug: 'die-hard', title: 'Die Hard', line: 'Nakatomi, and a later night.', match: (t) => t === 'Die Hard' || t.startsWith('Die Hard:') },
  { slug: 'planet-of-the-apes', title: 'Planet of the Apes', line: 'The original, and the dawn.', match: (t) => t.includes('Planet of the Apes') },
  {
    slug: 'marvel-listed',
    title: 'Marvel, on this list',
    line: 'Only the Marvel pictures that sit inside the thousand.',
    match: (t) => [
      'The Avengers',
      'Avengers: Endgame',
      'Avengers: Infinity War',
      'Captain America: Civil War',
      'Captain America: The Winter Soldier',
      'Guardians of the Galaxy',
      'Guardians of the Galaxy Vol. 2',
      'Iron Man',
      'Thor: Ragnarok',
      'Spider-Man: Into the Spider-Verse',
    ].includes(t),
  },
];

function compile(parts) {
  return new RegExp(parts.join('|'), 'i');
}

function cleanRating(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.round(n * 10) / 10;
}

function splitGenres(genre) {
  return String(genre || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function slugify(value) {
  return String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'untitled';
}

function publicMovie(movie) {
  return {
    id: movie.id,
    title: movie.title,
    release_year: movie.release_year ?? null,
    runtime: movie.runtime || null,
    genre: movie.genre || '',
    rating: cleanRating(movie.rating),
    overview: movie.overview || '',
    poster_link: movie.poster_link || '',
    director: movie.director || '',
    starring: movie.starring || '',
  };
}

function byYear(a, b) {
  return (a.release_year || 9999) - (b.release_year || 9999) || a.title.localeCompare(b.title);
}

function spanOf(films) {
  const years = films.map((film) => film.release_year).filter(Boolean).sort((a, b) => a - b);
  if (!years.length) return null;
  return years[0] === years[years.length - 1] ? String(years[0]) : `${years[0]}–${years[years.length - 1]}`;
}

function summariseCollection(collection, withFilms) {
  const still = collection.films.slice().sort((a, b) => (b.rating || 0) - (a.rating || 0))[0];
  const payload = {
    slug: collection.slug,
    kind: collection.kind,
    title: collection.title,
    line: collection.line,
    count: collection.films.length,
    span: spanOf(collection.films),
    poster_link: still ? still.poster_link : '',
  };
  if (withFilms) payload.films = collection.films.map(publicMovie);
  return payload;
}

function keywords(overview) {
  const found = String(overview || '').toLowerCase().match(/[a-z]{5,}/g) || [];
  const unique = [];
  const seen = new Set();
  for (const word of found) {
    if (STOP.has(word) || seen.has(word)) continue;
    seen.add(word);
    unique.push(word);
    if (unique.length === 10) break;
  }
  return unique;
}

function prepareCatalog(rows) {
  const films = (rows || []).map((row) => ({
    id: Number(row.id),
    title: row.title || '',
    release_year: row.release_year == null ? null : Number(row.release_year),
    runtime: row.runtime == null ? null : Number(row.runtime),
    genre: row.genre || '',
    genres: splitGenres(row.genre),
    rating: cleanRating(row.rating),
    overview: row.overview || '',
    poster_link: row.poster_link || '',
    director: String(row.director || '').trim(),
    starring: row.starring || '',
  }));

  const franchises = FRANCHISE_DEFS.map((def) => {
    const matched = films.filter((film) => def.match(film.title)).sort(byYear);
    return {
      slug: def.slug,
      kind: 'franchise',
      title: def.title,
      line: def.line,
      films: matched,
    };
  }).filter((collection) => collection.films.length >= 2);

  const byDirector = new Map();
  for (const film of films) {
    if (!film.director) continue;
    const list = byDirector.get(film.director) || [];
    list.push(film);
    byDirector.set(film.director, list);
  }

  const usedSlugs = new Set(franchises.map((item) => item.slug));
  const directors = [];
  for (const [name, list] of byDirector) {
    if (list.length < 3) continue;
    list.sort(byYear);
    let slug = `d-${slugify(name)}`;
    if (usedSlugs.has(slug)) slug = `${slug}-${list[0].id}`;
    usedSlugs.add(slug);
    directors.push({
      slug,
      kind: 'director',
      title: name,
      line: `${list.length} films in this catalogue`,
      films: list,
    });
  }
  directors.sort((a, b) => b.films.length - a.films.length || a.title.localeCompare(b.title));

  const genres = new Map();
  const decades = new Map();
  for (const film of films) {
    for (const genre of film.genres) genres.set(genre, (genres.get(genre) || 0) + 1);
    if (film.release_year) {
      const decade = Math.floor(film.release_year / 10) * 10;
      decades.set(decade, (decades.get(decade) || 0) + 1);
    }
  }

  return {
    films,
    franchises,
    directors,
    byId: new Map(films.map((film) => [film.id, film])),
    genres: [...genres.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
    decades: [...decades.entries()]
      .map(([decade, count]) => ({ decade, count }))
      .sort((a, b) => a.decade - b.decade),
  };
}

function moodById(id) {
  return MOODS.find((mood) => mood.id === id) || null;
}

function themeById(id) {
  return THEMES.find((theme) => theme.id === id) || null;
}

function consider(movie, query) {
  const mood = query.mood ? moodById(query.mood) : null;
  const theme = query.theme ? themeById(query.theme) : null;
  const blob = `${movie.title}\n${movie.overview}`;
  let score = (movie.rating || 0) * 0.45;
  const notes = [];

  if (query.q) {
    const needle = query.q.toLowerCase();
    const title = movie.title.toLowerCase();
    const hay = `${title} ${movie.overview} ${movie.director} ${movie.starring} ${movie.genre}`.toLowerCase();
    if (!hay.includes(needle)) return null;
    score += title.includes(needle) ? 8 : 3;
    if (title.startsWith(needle)) score += 4;
    notes.push('Matches your search');
  }

  if (query.genre) {
    const hit = movie.genres.some((genre) => genre.toLowerCase() === query.genre.toLowerCase());
    if (!hit) return null;
    score += 5;
    notes.push(query.genre);
  }

  if (query.decade != null) {
    if (!movie.release_year || Math.floor(movie.release_year / 10) * 10 !== query.decade) return null;
    score += 2;
    notes.push(`The ${query.decade}s`);
  }

  if (query.maxRuntime != null) {
    if (!movie.runtime || movie.runtime > query.maxRuntime) return null;
    score += 1;
    notes.push(`${movie.runtime} min`);
  }

  if (mood) {
    const genreHits = movie.genres.filter((genre) => mood.genres.includes(genre));
    const wordHit = mood.pattern.test(blob);
    if (!genreHits.length && !wordHit) return null;
    score += genreHits.length * 4;
    if (wordHit) {
      score += 2.6;
      notes.push(`${mood.label.toLowerCase()} language in the synopsis`);
    }
    if (genreHits.length) notes.push(genreHits.join(' / '));
  }

  if (theme) {
    if (!theme.pattern.test(blob)) return null;
    score += 6.5;
    notes.push(theme.label);
  }

  if (!notes.length) {
    notes.push(movie.genres.slice(0, 2).join(' / ') || 'Listed in the thousand');
    if (movie.release_year) notes.push(String(movie.release_year));
  }

  return { movie, score, because: notes.slice(0, 3).join(' · ') };
}

function diversify(ranked, limit, query) {
  if (query.q) return ranked.slice(0, limit);
  const picked = [];
  const genreCount = {};
  const directorCount = {};
  const genreCap = query.genre ? Infinity : 3;
  const directorCap = 2;

  for (const item of ranked) {
    if (picked.length >= limit) break;
    const genre = item.movie.genres[0] || 'Other';
    const director = item.movie.director || '';
    if ((genreCount[genre] || 0) >= genreCap) continue;
    if (director && (directorCount[director] || 0) >= directorCap) continue;
    picked.push(item);
    genreCount[genre] = (genreCount[genre] || 0) + 1;
    if (director) directorCount[director] = (directorCount[director] || 0) + 1;
  }

  if (picked.length < limit) {
    const seen = new Set(picked.map((item) => item.movie.id));
    for (const item of ranked) {
      if (picked.length >= limit) break;
      if (seen.has(item.movie.id)) continue;
      picked.push(item);
    }
  }
  return picked;
}

function opener(films, limit) {
  const groups = new Map();
  for (const movie of films) {
    const key = movie.genres[0] || 'Other';
    const list = groups.get(key) || [];
    list.push(movie);
    groups.set(key, list);
  }
  for (const list of groups.values()) {
    list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  }
  const keys = [...groups.keys()].sort(
    (a, b) => (groups.get(b)[0].rating || 0) - (groups.get(a)[0].rating || 0)
  );
  const picked = [];
  let row = 0;
  while (picked.length < limit) {
    let added = false;
    for (const key of keys) {
      const movie = groups.get(key)[row];
      if (!movie) continue;
      picked.push(movie);
      added = true;
      if (picked.length >= limit) break;
    }
    if (!added) break;
    row += 1;
  }
  return picked.map((movie) => ({
    ...publicMovie(movie),
    because: [movie.genres.slice(0, 2).join(' / '), movie.release_year].filter(Boolean).join(' · '),
  }));
}

function recommend(library, raw) {
  const query = {
    mood: moodById(raw.mood) ? raw.mood : '',
    genre: String(raw.genre || '').trim(),
    theme: themeById(raw.theme) ? raw.theme : '',
    decade: Number.isFinite(raw.decade) ? raw.decade : null,
    maxRuntime: Number.isFinite(raw.maxRuntime) ? raw.maxRuntime : null,
    q: String(raw.q || '').trim(),
  };
  const limit = Math.min(Math.max(raw.limit || 12, 1), 24);
  const intent = query.mood || query.genre || query.theme || query.decade != null || query.maxRuntime != null || query.q;

  if (!intent) {
    const movies = opener(library.films, limit);
    return { criteria: query, total: library.films.length, movies };
  }

  const ranked = [];
  for (const movie of library.films) {
    const item = consider(movie, query);
    if (item) ranked.push(item);
  }
  ranked.sort((a, b) => b.score - a.score || (b.movie.rating || 0) - (a.movie.rating || 0));
  const picked = diversify(ranked, limit, query);

  return {
    criteria: query,
    total: ranked.length,
    movies: picked.map((item) => ({ ...publicMovie(item.movie), because: item.because })),
  };
}

function spreadFeatures(library, count) {
  const buckets = new Map();
  for (const movie of library.films) {
    if (!movie.release_year || !movie.poster_link) continue;
    const decade = Math.floor(movie.release_year / 10) * 10;
    const list = buckets.get(decade) || [];
    list.push(movie);
    buckets.set(decade, list);
  }
  const decades = [...buckets.keys()].sort((a, b) => a - b);
  const chosen = [];
  if (!decades.length) return [];
  const step = Math.max(1, Math.floor(decades.length / count));
  for (let index = 0; index < decades.length && chosen.length < count; index += step) {
    const best = buckets.get(decades[index]).slice().sort((a, b) => (b.rating || 0) - (a.rating || 0))[0];
    chosen.push(publicMovie(best));
  }
  return chosen;
}

function homePayload(library) {
  const used = new Set();
  const moods = MOODS.map((mood) => {
    const result = recommend(library, { mood: mood.id, limit: 8 });
    const film = result.movies.find((movie) => !used.has(movie.id)) || result.movies[0] || null;
    if (film) used.add(film.id);
    return { id: mood.id, label: mood.label, note: mood.note, film };
  });

  return {
    alternates: spreadFeatures(library, 5),
    moods,
    franchises: library.franchises
      .slice()
      .sort((a, b) => b.films.length - a.films.length)
      .slice(0, 8)
      .map((item) => summariseCollection(item, false)),
    directors: library.directors.slice(0, 6).map((item) => summariseCollection(item, false)),
    decades: library.decades,
  };
}

function metaPayload(library) {
  return {
    moods: MOODS.map(({ id, label, note }) => ({ id, label, note })),
    themes: THEMES.map(({ id, label }) => ({ id, label })),
    genres: library.genres,
    decades: library.decades,
    films: library.films.length,
  };
}

function listCollections(library) {
  return {
    franchises: library.franchises.map((item) => summariseCollection(item, false)),
    directors: library.directors.map((item) => summariseCollection(item, false)),
  };
}

function collectionBySlug(library, slug) {
  const found = [...library.franchises, ...library.directors].find((item) => item.slug === slug);
  return found ? summariseCollection(found, true) : null;
}

function relatedTo(library, id) {
  const movie = library.byId.get(Number(id));
  if (!movie) return null;

  const franchise = library.franchises.find((item) => item.films.some((film) => film.id === movie.id)) || null;
  const companions = franchise
    ? franchise.films
        .filter((film) => film.id !== movie.id)
        .map((film) => ({ ...publicMovie(film), because: `Also in ${franchise.title}` }))
    : [];
  const companionIds = new Set(companions.map((film) => film.id));
  const words = keywords(movie.overview);
  const ranked = [];

  for (const other of library.films) {
    if (other.id === movie.id || companionIds.has(other.id)) continue;
    const shared = other.genres.filter((genre) => movie.genres.includes(genre));
    const directed = Boolean(movie.director) && other.director === movie.director;
    const text = `${other.title} ${other.overview}`.toLowerCase();
    const hits = words.filter((word) => text.includes(word));
    const connected = directed || hits.length > 0 || shared.length >= 2;
    if (!connected) continue;

    let score = (other.rating || 0) * 0.15;
    const notes = [];
    if (directed) {
      score += 5;
      notes.push(`Also directed by ${movie.director}`);
    }
    if (shared.length) {
      score += shared.length * 1.5;
      notes.push(shared.slice(0, 3).join(' / '));
    }
    if (hits.length) {
      score += Math.min(hits.length, 4) * 0.85;
      notes.push(`Synopsis shares “${hits[0]}”`);
    }
    ranked.push({ movie: other, score, because: notes.slice(0, 2).join(' · ') });
  }

  ranked.sort((a, b) => b.score - a.score || (b.movie.rating || 0) - (a.movie.rating || 0));
  const nearby = [];
  const directorCount = {};
  for (const item of ranked) {
    if (nearby.length >= 6) break;
    const director = item.movie.director || '';
    if (director && (directorCount[director] || 0) >= 2) continue;
    if (director) directorCount[director] = (directorCount[director] || 0) + 1;
    nearby.push({ ...publicMovie(item.movie), because: item.because });
  }

  return {
    franchise: franchise
      ? { slug: franchise.slug, title: franchise.title, line: franchise.line }
      : null,
    companions,
    nearby,
  };
}

module.exports = {
  MOODS,
  prepareCatalog,
  homePayload,
  metaPayload,
  recommend,
  listCollections,
  collectionBySlug,
  relatedTo,
};
