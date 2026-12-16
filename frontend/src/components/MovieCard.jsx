import { Link } from 'react-router-dom';
import './MovieCard.css';

const PLACEHOLDER = '/placeholder-movie.svg';

function MovieCard({ movie }) {
  const poster = movie.poster_link || PLACEHOLDER;
  const overview = movie.overview || 'No overview available';
  const summary = overview.length > 150 ? `${overview.slice(0, 150)}...` : overview;

  return (
    <Link
      to={`/movie/${movie.id}`}
      className="movie-card group block bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md border border-gray-100"
    >
      <img
        src={poster}
        alt={movie.title}
        loading="lazy"
        className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-105"
        onError={(event) => {
          event.currentTarget.onerror = null;
          event.currentTarget.src = PLACEHOLDER;
        }}
      />
      <div className="p-4">
        <h3 className="text-xl font-bold text-gray-900 line-clamp-2 mb-2">
          {movie.title}
        </h3>
        <p className="text-sm text-gray-500 line-clamp-2 mb-3">{summary}</p>
        <div className="flex justify-between items-start gap-3 text-sm">
          <div>
            <span className="text-indigo-600 font-medium">{movie.rating} / 10</span>
            <span className="ml-2 text-xs text-gray-400">{movie.release_year || 'Unknown year'}</span>
          </div>
          <div className="text-right">
            <span className="text-gray-500">{movie.runtime || 0} min</span>
            <span className="block text-xs text-gray-400">{movie.genre}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}

export default MovieCard;