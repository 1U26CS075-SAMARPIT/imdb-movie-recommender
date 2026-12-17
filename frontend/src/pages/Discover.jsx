import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import MovieCard from '../components/MovieCard';

function Discover() {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const mood = searchParams.get('mood') || 'chill';
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`/api/movies?limit=40&mood=${mood}`)
      .then(res => {
        if (!res.ok) throw new Error('Network response was not ok');
        return res.json();
      })
      .then(data => {
        setMovies(data.movies || []);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching movies:', err);
        setError('Failed to load movies. Please try again.');
        setLoading(false);
      });
  }, [mood]);

  const moodLabels = {
    chill: 'Chill & Unwind — Comedy, Animation, Family',
    hype: 'High Adrenaline — Action, Adventure, Sci-Fi',
    emotional: 'Soul Stirring — Drama, Romance, Biography',
    spooky: 'Dark & Mysterious — Horror, Mystery, Crime',
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#E6D5B8] pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-6">
        {error && (
          <div className="bg-[#4b0000] border border-[#8b0000] text-[#e6d5b8] p-4 mb-8 text-sm font-serif">
            <p>{error}</p>
          </div>
        )}

        <header className="mb-12 border-b border-[#222] pb-6">
          <span className="text-[10px] font-cinematic uppercase tracking-[0.3em] text-[#c5a059] block mb-2">
            CURATED SELECTION
          </span>
          <h1 className="text-4xl font-cinematic font-bold text-[#E6D5B8] mb-3">
            Discover Vault
          </h1>
          <p className="text-[#888] font-serif italic text-base">
            {moodLabels[mood] || 'Custom Filtered Collection'}
          </p>
        </header>

        {loading ? (
          <div className="text-center py-24 text-[#888] font-cinematic tracking-widest">
            RETRIEVING DISCOVERY RECORDS...
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {movies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
            {movies.length === 0 && (
              <div className="col-span-full text-center py-24 border border-dashed border-[#222]">
                <p className="text-[#888] font-serif italic">No films found under this criteria.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Discover;