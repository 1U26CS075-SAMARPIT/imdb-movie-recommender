import { useEffect, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import MovieCard from '../components/MovieCard';
import './Search.css';

function Search() {
  const location = useLocation();
  const navigate = useNavigate();
  const searchParams = new URLSearchParams(location.search);
  const query = searchParams.get('q') || '';
  const minRating = searchParams.get('minRating') || '';
  const maxRating = searchParams.get('maxRating') || '';
  const year = searchParams.get('year') || '';
  const genre = searchParams.get('genre') || '';
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let url = '/api/movies?limit=20';

    if (query) {
      url += '&search=' + encodeURIComponent(query);
    }
    if (minRating) {
      url += '&minRating=' + minRating;
    }
    if (maxRating) {
      url += '&maxRating=' + maxRating;
    }
    if (year) {
      url += '&year=' + year;
    }
    if (genre) {
      url += '&genre=' + genre;
    }

    fetch(url)
      .then(res => {
        if (!res.ok) throw new Error('Network response was not ok');
        return res.json();
      })
      .then(data => {
        setMovies(data.movies);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error searching movies:', err);
        setError('Search failed. Please try again.');
        setLoading(false);
      });
  }, [query, minRating, maxRating, year, genre]);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <div className="max-w-7xl mx-auto p-6">
        {error && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded mb-6">
            <p>{error}</p>
          </div>
        )}

        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Search Results
          </h1>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search:
              </label>
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  const newQuery = e.target.value;
                  const newSearchParams = new URLSearchParams();
                  if (newQuery) newSearchParams.set('q', newQuery);
                  else {
                    newSearchParams.delete('q');
                    newSearchParams.delete('minRating');
                    newSearchParams.delete('maxRating');
                    newSearchParams.delete('year');
                    newSearchParams.delete('genre');
                  }
                  navigate('/search?' + newSearchParams.toString());
                }}
                className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 w-full"
                placeholder="Search movies..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Min Rating:
              </label>
              <input
                type="number"
                min={0}
                max={10}
                value={minRating}
                onChange={(e) => {
                  const newMin = e.target.value || '';
                  const params = new URLSearchParams();
                  if (query) params.set('q', query);
                  if (newMin) params.set('minRating', newMin);
                  if (maxRating) params.set('maxRating', maxRating);
                  if (year) params.set('year', year);
                  if (genre) params.set('genre', genre);
                  navigate('/search?' + params.toString());
                }}
                className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 w-full"
                step="0.5"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Max Rating:
              </label>
              <input
                type="number"
                min={0}
                max={10}
                value={maxRating}
                onChange={(e) => {
                  const newMax = e.target.value || '';
                  const params = new URLSearchParams();
                  if (query) params.set('q', query);
                  if (minRating) params.set('minRating', minRating);
                  if (newMax) params.set('maxRating', newMax);
                  if (year) params.set('year', year);
                  if (genre) params.set('genre', genre);
                  navigate('/search?' + params.toString());
                }}
                className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 w-full"
                step="0.5"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Year:
              </label>
              <input
                type="number"
                value={year}
                onChange={(e) => {
                  const newYear = e.target.value || '';
                  const params = new URLSearchParams();
                  if (query) params.set('q', query);
                  if (minRating) params.set('minRating', minRating);
                  if (maxRating) params.set('maxRating', maxRating);
                  if (newYear) params.set('year', newYear);
                  if (genre) params.set('genre', genre);
                  navigate('/search?' + params.toString());
                }}
                className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 w-full"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {movies.map((movie) => (
              <Link
                key={movie.id}
                to={`/movie/${movie.id}`}
                className="group block bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md border border-gray-100"
              >
                <MovieCard movie={movie} />
              </Link>
            ))}
            {movies.length === 0 && (
              <div className="col-span-12 text-center py-12 text-gray-500">
                No movies match your search criteria.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Search;