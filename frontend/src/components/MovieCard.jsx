import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const PLACEHOLDER = '/placeholder-movie.svg';

function toHDPoster(url) {
  if (!url) return PLACEHOLDER;
  return url.replace(/\._V1_.*?\./, '._V1_QL75_UX1000_.');
}

function MovieCard({ movie }) {
  const poster = toHDPoster(movie.poster_link);
  const overview = movie.overview || 'No overview available';
  const summary = overview.length > 120 ? `${overview.slice(0, 120)}...` : overview;

  return (
    <motion.div
      whileHover={{ y: -8, scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className="relative group"
    >
      <Link
        to={`/movie/${movie.id}`}
        className="block bg-[#121212] border border-[#2a2a2a] group-hover:border-[#c5a059] transition-colors duration-500 overflow-hidden relative"
      >
        {/* Poster with Vintage Treatment */}
        <div className="relative h-80 overflow-hidden bg-black">
          <img
            src={poster}
            alt={movie.title}
            loading="lazy"
            className="w-full h-full object-cover grayscale-[15%] group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700 ease-out"
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src = PLACEHOLDER;
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#121212] via-transparent to-transparent opacity-80" />

          {/* Badge Rating */}
          <div className="absolute top-3 right-3 bg-[#0a0a0a]/90 backdrop-blur-md border border-[#c5a059]/40 px-2.5 py-1 flex items-center gap-1.5 text-xs text-[#c5a059] font-cinematic font-bold tracking-wider">
            <span>★</span>
            <span>{movie.rating}</span>
          </div>
        </div>

        {/* Content details */}
        <div className="p-5">
          <p className="text-[10px] tracking-widest text-[#c5a059] uppercase font-cinematic mb-1">
            {movie.genre ? movie.genre.split(',')[0] : 'Feature'} • {movie.release_year || 'Classic'}
          </p>
          <h3 className="text-lg font-cinematic font-bold text-[#e6d5b8] group-hover:text-white transition-colors duration-300 line-clamp-1 mb-2">
            {movie.title}
          </h3>
          <p className="text-xs text-[#a0a0a0] line-clamp-2 leading-relaxed mb-4 font-serif italic">
            "{summary}"
          </p>

          <div className="pt-3 border-t border-[#222] flex justify-between items-center text-[11px] text-[#777]">
            <span>{movie.runtime ? `${movie.runtime} MIN` : 'N/A'}</span>
            <span className="text-[#c5a059] group-hover:translate-x-1 transition-transform duration-300 flex items-center gap-1">
              INSPECT ➔
            </span>
          </div>
        </div>

        {/* Bottom accent bar */}
        <div className="h-0.5 w-0 group-hover:w-full bg-[#8b0000] transition-all duration-500 ease-out" />
      </Link>
    </motion.div>
  );
}

export default MovieCard;