import { useEffect, useMemo, useState } from 'react';
import MovieCard from '../components/MovieCard';
import OrbitImages from '../components/OrbitImages';
import './Home.css';

const MOODS = [
  { id: 'chill', label: 'Chill' },
  { id: 'hype', label: 'Hype' },
  { id: 'emotional', label: 'Emotional' },
  { id: 'spooky', label: 'Spooky' },
];

const MOOD_GENRES = {
  chill: ['Comedy', 'Animation', 'Family'],
  hype: ['Action', 'Adventure', 'Sci-Fi'],
  emotional: ['Drama', 'Romance', 'Biography'],
  spooky: ['Horror', 'Mystery', 'Crime'],
};

function matchesMood(movie, mood) {
  if (!mood || !MOOD_GENRES[mood]) return true;
  const genres = String(movie.genre || '')
    .split(',')
    .map((genre) => genre.trim());
  return MOOD_GENRES[mood].some((genre) => genres.includes(genre));
}

function Home() {
  const [movies, setMovies] = useState([]);
  const [years, setYears] = useState([]);
  const [yearFilter, setYearFilter] = useState('all');
  const [mood, setMood] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/years')
      .then((res) => {
        if (!res.ok) throw new Error('Network response was not ok');
        return res.json();
      })
      .then((data) => {
        setYears(Array.isArray(data) ? data : []);
      })
      .catch((err) => console.error('Error fetching years:', err));

    fetch('/api/movies?limit=20')
      .then((res) => {
        if (!res.ok) throw new Error('Network response was not ok');
        return res.json();
      })
      .then((data) => {
        setMovies(Array.isArray(data.movies) ? data.movies : []);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching movies:', err);
        setError('Failed to load movies. Please try again.');
        setLoading(false);
      });
  }, []);

  const filteredMovies = useMemo(() => {
    return movies.filter((movie) => {
      const yearOk =
        yearFilter === 'all' || Number(movie.release_year) === Number(yearFilter);
      return yearOk && matchesMood(movie, mood);
    });
  }, [movies, yearFilter, mood]);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <div className="max-w-7xl mx-auto p-6">
        {error && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded mb-6">
            <p>{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filter by Year:
            </label>
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 w-full"
            >
              <option value="all">All Years</option>
              {years.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Mood:
            </label>
            <div className="grid grid-cols-4 gap-2">
              {MOODS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMood((current) => (current === item.id ? '' : item.id))}
                  className={`px-4 py-2 rounded text-sm ${
                    mood === item.id
                      ? 'bg-indigo-600 text-white font-medium'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <p className="text-center py-12 text-gray-500">Loading movies...</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
            {filteredMovies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
            {filteredMovies.length === 0 && (
              <div className="col-span-full text-center py-12 text-gray-500">
                No movies match the current filters. Try adjusting your criteria.
              </div>
            )}
          </div>
        )}

        <OrbitImages
          images={movies.slice(0, 6).map((movie) => movie.poster_link)}
          shape="circle"
          radiusX={250}
          radiusY={100}
          rotation={-10}
          duration={25}
          itemSize={100}
          depth={0.5}
        />
      </div>
    </div>
  );
}

export default Home;