import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import MovieCard from '../components/MovieCard';
import OrbitImages from '../components/OrbitImages';
import './Discover.css';

function Discover() {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const mood = searchParams.get('mood') || 'chill';
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`/api/movies?limit=20&mood=${mood}`)
      .then(res => {
        if (!res.ok) throw new Error('Network response was not ok');
        return res.json();
      })
      .then(data => {
        setMovies(data.movies);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching movies:', err);
        setError('Failed to load movies. Please try again.');
        setLoading(false);
      });
  }, [mood]);

  const moodLabels = {
    chill: 'Chill (Comedy, Animation, Family)',
    hype: 'Hype (Action, Adventure, Sci-Fi)',
    emotional: 'Emotional (Drama, Romance, Biography)',
    spooky: 'Spooky (Horror, Mystery, Crime)',
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <div className="max-w-7xl mx-auto p-6">
        {error && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded mb-6">
            <p>{error}</p>
          </div>
        )}

        <header className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Discover Movies
          </h1>
          <p className="text-lg text-gray-600">
            {moodLabels[mood]}
          </p>
        </header>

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
              No movies match the current mood filter.
            </div>
          )}
        </div>

        <OrbitImages
          images={movies.slice(0, 9).map(m => m.poster_link)}
          shape="ellipse"
          radiusX={220}
          radiusY={70}
          rotation={-8}
          duration={30}
          itemSize={84}
          depth={0.6}
        />
      </div>
    </div>
  );
}

export default Discover;