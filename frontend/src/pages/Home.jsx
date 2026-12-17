import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import MovieCard from '../components/MovieCard';
import CinemaCanvas from '../components/CinemaCanvas';

const MOODS = [
  { id: 'chill', label: 'Chill & Unwind', desc: 'Lighthearted comedies, animations, & family journeys' },
  { id: 'hype', label: 'High Adrenaline', desc: 'Electrifying action, sci-fi adventures, & thrills' },
  { id: 'emotional', label: 'Soul Stirring', desc: 'Deep dramas, touching romance, & biographical triumphs' },
  { id: 'spooky', label: 'Dark & Mysterious', desc: 'Chilling horrors, dark mysteries, & gritty crimes' },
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
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/years')
      .then((res) => res.json())
      .then((data) => setYears(Array.isArray(data) ? data : []))
      .catch((err) => console.error('Error fetching years:', err));

    fetch('/api/movies?limit=100')
      .then((res) => res.json())
      .then((data) => {
        setMovies(Array.isArray(data.movies) ? data.movies : []);
        setLoading(false);
      })
      .catch((err) => {
        setError('Failed to load cinema catalog.');
        setLoading(false);
      });
  }, []);

  const filteredMovies = useMemo(() => {
    return movies.filter((movie) => {
      const yearOk = yearFilter === 'all' || Number(movie.release_year) === Number(yearFilter);
      const searchOk = !searchQuery || movie.title.toLowerCase().includes(searchQuery.toLowerCase());
      return yearOk && searchOk && matchesMood(movie, mood);
    });
  }, [movies, yearFilter, mood, searchQuery]);

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#E6D5B8] relative">
      {/* 3D Cinematic Revolving Backdrop */}
      <div className="h-[85vh] relative flex flex-col items-center justify-center overflow-hidden border-b border-[#222]">
        <CinemaCanvas movies={movies} />

        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto mt-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
          >
            <span className="text-[#c5a059] tracking-[0.3em] uppercase text-xs font-cinematic block mb-3">
              EST. 2026 • THE IMMODERATE CINEMA ARCHIVE
            </span>
            <h1 className="text-5xl md:text-7xl font-cinematic font-bold tracking-tight mb-6 text-[#E6D5B8] drop-shadow-lg">
              IMDb Top 1000 Masterpieces
            </h1>
            <p className="text-[#a0a0a0] max-w-xl mx-auto font-serif italic text-base md:text-lg mb-10 leading-relaxed">
              "An uncompromising curation of human storytelling, projected in timeless clarity."
            </p>
          </motion.div>

          {/* Search & Quick Action Bar */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-3 justify-center items-center w-full max-w-xl mx-auto"
          >
            <input
              type="text"
              placeholder="Search by title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-[#121212]/90 border border-[#333] focus:border-[#c5a059] text-[#e6d5b8] px-5 py-3 rounded-none outline-none w-full text-sm font-sans tracking-wide backdrop-blur-md"
            />
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="bg-[#121212]/90 border border-[#333] focus:border-[#c5a059] text-[#e6d5b8] px-5 py-3 rounded-none outline-none w-full sm:w-auto text-sm font-sans tracking-wide backdrop-blur-md"
            >
              <option value="all">All Eras</option>
              {years.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 text-center animate-bounce">
          <span className="text-[10px] uppercase font-cinematic tracking-widest text-[#888] block mb-1">Select Your Vibe</span>
          <span className="text-[#c5a059] text-xs">↓</span>
        </div>
      </div>

      {/* Interactive Mood Selector (MCQ / Questionnaire style) */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-cinematic font-bold text-[#E6D5B8] mb-2">How Do You Wish to Feel?</h2>
          <p className="text-sm font-serif italic text-[#888]">Select a state of mind to filter the master library</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {MOODS.map((item) => {
            const isSelected = mood === item.id;
            return (
              <motion.button
                key={item.id}
                onClick={() => setMood(isSelected ? '' : item.id)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`p-6 text-left border transition-all duration-300 relative group overflow-hidden ${
                  isSelected
                    ? 'bg-[#1a0505] border-[#8b0000]'
                    : 'bg-[#121212] border-[#222] hover:border-[#c5a059]'
                }`}
              >
                <div className="absolute top-0 right-0 w-16 h-16 bg-[#c5a059]/5 rounded-full blur-xl group-hover:bg-[#c5a059]/10 transition-all" />
                <span className="text-[10px] font-cinematic uppercase tracking-widest text-[#c5a059] block mb-2">
                  [ VIBE 0{MOODS.indexOf(item) + 1} ]
                </span>
                <h3 className="text-xl font-cinematic font-bold text-[#e6d5b8] mb-2">{item.label}</h3>
                <p className="text-xs text-[#888] font-serif leading-relaxed">{item.desc}</p>
                {isSelected && (
                  <span className="absolute bottom-3 right-3 text-[10px] font-cinematic text-[#8b0000] font-bold">
                    ACTIVE ➔
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>

        {mood && (
          <div className="mt-6 text-center">
            <button
              onClick={() => setMood('')}
              className="text-xs font-cinematic text-[#c5a059] underline hover:text-white"
            >
              Reset Vibe Filter [X]
            </button>
          </div>
        )}
      </section>

      {/* Movie Grid Section */}
      <section className="max-w-7xl mx-auto px-6 pb-24">
        <div className="flex justify-between items-end mb-8 border-b border-[#222] pb-4">
          <div>
            <h3 className="text-xl font-cinematic font-bold text-[#E6D5B8]">Curated Archive</h3>
            <p className="text-xs text-[#888] font-serif">Showing {filteredMovies.length} masterworks</p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-24 text-[#888] font-cinematic tracking-widest">
            LOADING ARCHIVE...
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredMovies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        )}

        {filteredMovies.length === 0 && !loading && (
          <div className="text-center py-24 border border-dashed border-[#222]">
            <p className="text-[#888] font-serif italic">No films matched your selection in the archive.</p>
          </div>
        )}
      </section>
    </div>
  );
}

export default Home;