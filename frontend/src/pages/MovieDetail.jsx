import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';

function toHDPoster(url) {
  if (!url) return '/placeholder-movie.svg';
  // Better HD scaling
  return url.replace(/\._V1_.*?\./, '._V1_QL75_UX2000_CR0,0,2000,1000_.');
}

function MovieDetail() {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showTrailer, setShowTrailer] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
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
        setError('Failed to load movie details.');
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-[#c5a059] font-cinematic tracking-widest animate-pulse uppercase">Retrieving HD Records...</div>
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-[#e6d5b8] flex flex-col items-center justify-center p-8">
        <h1 className="text-4xl font-cinematic mb-4">RECORD MISSING</h1>
        <p className="text-[#888] font-serif italic mb-8">The archives have no record of this masterpiece.</p>
        <Link to="/" className="text-[#c5a059] font-cinematic border-b border-[#c5a059] pb-1 hover:text-white hover:border-white transition-colors">Return to Library</Link>
      </div>
    );
  }

  // Curated fallback or direct embed IDs for popular masterpieces to ensure 100% reliability
  const TRAILER_MAP = {
    'The Godfather': 'sY1S34973zA',
    'The Dark Knight': 'EXeTwQWrcwY',
    'Inception': 'YoHD9XEInc0',
    'Interstellar': 'zSWdZVtXT7E',
    'Pulp Fiction': 's7EdQ4FqbhY',
    'Fight Club': 'qtRKdVHc-cE',
    'Forrest Gump': 'bLvqoHBptjg',
    'The Matrix': 'vKQi3bBA1y8',
    'GoodFellas': 'qo5jJpHtI1Y',
    'Se7en': 'znmZoVkCjpI',
    'Sen To Chihiro No Kamikakushi': 'ByXuk9QqQkk',
    'Spirited Away': 'ByXuk9QqQkk',
    'Parasite': '5xH0HfJHsaY',
    'Gladiator': 'owK1qxDselE',
    'The Lord of the Rings: The Fellowship of the Ring': 'V75dMMIW2B4',
    'The Lord of the Rings: The Return of the King': 'r5X-hFf6Bwo',
    'Star Wars: Episode V - The Empire Strikes Back': 'JNwNXF9Y6kY',
    'Schindler\'s List': 'gG22XNhtnoY',
  };

  const curatedKey = Object.keys(TRAILER_MAP).find(k => movie.title.toLowerCase().includes(k.toLowerCase()));
  const trailerEmbedUrl = curatedKey
    ? `https://www.youtube-nocookie.com/embed/${TRAILER_MAP[curatedKey]}?autoplay=1&modestbranding=1&rel=0`
    : `https://www.youtube-nocookie.com/embed?listType=search&list=${encodeURIComponent(movie.title + ' ' + (movie.release_year || '') + ' official trailer')}&autoplay=1`;
  const hdPoster = toHDPoster(movie.poster_link);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#e6d5b8]">
      {/* Hero Section with Large Image Backdrop or Embedded YouTube Trailer */}
      <div className="relative h-[75vh] w-full overflow-hidden border-b border-[#222]">
        {showTrailer ? (
          <div className="absolute inset-0 z-20 bg-black">
            <iframe
              src={trailerEmbedUrl}
              title={`${movie.title} Trailer`}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
            <button
              onClick={() => setShowTrailer(false)}
              className="absolute top-6 right-6 z-30 bg-[#8b0000] text-white px-4 py-2 font-cinematic text-xs tracking-widest hover:bg-red-700 transition-colors shadow-lg"
            >
              CLOSE TRAILER [X]
            </button>
          </div>
        ) : (
          <>
            <div className="absolute inset-0 z-0">
              <img
                src={hdPoster}
                alt={movie.title}
                className="w-full h-full object-cover grayscale-[20%] blur-[2px] opacity-35 scale-105"
              />
            </div>
            <div className="absolute inset-0 z-10 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/60 to-transparent" />

            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center text-center p-6 mt-12">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8 }}
              >
                <span className="text-[#c5a059] tracking-[0.4em] uppercase text-xs font-cinematic block mb-4">
                  Master Archive • HD Record #{movie.id}
                </span>
                <h1 className="text-5xl md:text-7xl font-cinematic font-bold mb-6 drop-shadow-2xl">{movie.title}</h1>

                <div className="flex items-center justify-center gap-8 text-[#888] font-cinematic text-sm tracking-widest mb-8">
                  <span className="flex items-center gap-2"><span className="text-[#c5a059]">★</span> {movie.rating} / 10</span>
                  <span>{movie.release_year}</span>
                  <span>{movie.runtime} MIN</span>
                </div>

                <button
                  onClick={() => setShowTrailer(true)}
                  className="bg-[#8b0000] hover:bg-[#a00000] text-[#e6d5b8] border border-[#c5a059]/40 px-8 py-3.5 font-cinematic text-xs tracking-[0.2em] uppercase transition-all duration-300 shadow-2xl flex items-center gap-3 mx-auto group"
                >
                  <span className="text-base group-hover:scale-125 transition-transform">▶</span> PLAY OFFICIAL YOUTUBE TRAILER
                </button>
              </motion.div>
            </div>
          </>
        )}
      </div>

      {/* Content Details */}
      <div className="max-w-6xl mx-auto px-6 py-20">
        <div className="grid md:grid-cols-12 gap-16">
          <div className="md:col-span-4">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="sticky top-24"
            >
              <img
                src={hdPoster}
                alt={movie.title}
                className="w-full aspect-[2/3] object-cover border-2 border-[#c5a059]/50 shadow-2xl"
              />
              <div className="mt-8 pt-8 border-t border-[#222]">
                <p className="text-[10px] font-cinematic uppercase tracking-[0.2em] text-[#c5a059] mb-4">Directed By</p>
                <p className="text-lg font-serif italic text-[#e6d5b8] mb-8">{movie.director || 'Unknown Author'}</p>

                <p className="text-[10px] font-cinematic uppercase tracking-[0.2em] text-[#c5a059] mb-4">Starring Cast</p>
                <p className="text-base font-serif italic text-[#888] leading-relaxed">{movie.starring || 'N/A'}</p>
              </div>
            </motion.div>
          </div>

          <div className="md:col-span-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <h2 className="text-[10px] font-cinematic uppercase tracking-[0.3em] text-[#c5a059] mb-6">Archive Synopsis</h2>
              <p className="text-2xl font-serif italic text-[#e6d5b8] leading-relaxed mb-12">
                "{movie.overview || 'No overview has been entered into the records.'}"
              </p>

              <div className="grid sm:grid-cols-2 gap-12 pt-12 border-t border-[#222]">
                <div>
                  <h3 className="text-[10px] font-cinematic uppercase tracking-[0.2em] text-[#c5a059] mb-4">Genre Class</h3>
                  <div className="flex flex-wrap gap-2">
                    {movie.genre?.split(',').map(g => (
                      <span key={g} className="px-3 py-1.5 border border-[#333] text-xs font-cinematic text-[#888]">{g.trim()}</span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col justify-center">
                  <Link to="/" className="inline-flex items-center gap-4 text-sm font-cinematic text-[#c5a059] group">
                    <span className="w-12 h-[1px] bg-[#c5a059] group-hover:w-16 transition-all"></span>
                    RETURN TO VAULT
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MovieDetail;