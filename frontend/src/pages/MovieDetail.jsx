import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import MovieCard from '../components/MovieCard';

function MovieDetail() {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`/api/movies/${id}`)
      .then(res => {
        if (!res.ok) throw new Error('Network response was not ok');
        return res.json();
      })
      .then(data => {
        setMovie(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching movie:', err);
        setError('Failed to load movie details.');
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="text-gray-600">Loading movie details...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 text-gray-900">
        <div className="p-8 text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Error</h1>
          <p>{error}</p>
          <Link to="/" className="text-indigo-600 hover:text-indigo-800">Go back home</Link>
        </div>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-screen bg-gray-50 text-gray-900">
        <div className="p-8 text-center">
          <h1 className="text-2xl font-bold text-gray-600">Movie Not Found</h1>
          <p>The movie you requested could not be found.</p>
          <Link to="/" className="text-indigo-600 hover:text-indigo-800">Go back home</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <div className="max-w-4xl mx-auto p-6">
        <div className="grid lg:grid-cols-2 gap-8 items-center">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              {movie.title}
            </h1>
            <div className="flex items-baseline gap-2 mb-6">
              <span className="text-indigo-600 font-medium text-5xl">{movie.rating}</span>
              <span className="text-gray-400 text-base">/ 10</span>
              <span className="text-gray-500 text-sm ml-2">{movie.release_year || 'Unknown year'}</span>
            </div>
            <p className="text-gray-600 text-lg mb-6">{movie.overview || 'No overview available'}</p>
            <div className="grid grid-cols-2 gap-4 mb-8">
              <div>
                <p className="text-sm text-gray-500">Runtime</p>
                <p className="text-3xl font-bold">{movie.runtime} min</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Genre</p>
                <p className="text-lg">{movie.genre}</p>
              </div>
            </div>
            <div>
              <p className="text-sm text-gray-500">Director</p>
              <p className="text-lg">{movie.director || 'Unknown'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Stars</p>
              <p className="text-lg">{movie.starring || 'Unknown'}</p>
            </div>
          </div>
          <MovieCard movie={movie} className="mt-0" />
        </div>
      </div>
    </div>
  );
}

export default MovieDetail;