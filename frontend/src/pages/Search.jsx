import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import MovieCard from '../components/MovieCard';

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
    let url = '/api/movies?limit=40';

    if (query) url += '&search=' + encodeURIComponent(query);
    if (minRating) url += '&minRating=' + minRating;
    if (maxRating) url += '&maxRating=' + maxRating;
    if (year) url += '&year=' + year;
    if (genre) url += '&genre=' + genre;

    fetch(url)
      .then(res => {
        if (!res.ok) throw new Error('Network response was not ok');
        return res.json();
      })
      .then(data => {
        setMovies(data.movies || []);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error searching movies:', err);
        setError('Search failed. Please try again.');
        setLoading(false);
      });
  }, [query, minRating, maxRating, year, genre]);

  const updateParam = (key, value) => {
    const params = new URLSearchParams(location.search);
    if (value) params.set(key, value);
    else params.delete(key);
    navigate('/search?' + params.toString());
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
            ARCHIVE SEARCH ENGINE
          </span>
          <h1 className="text-4xl font-cinematic font-bold text-[#E6D5B8] mb-3">
            Search Records
          </h1>
          <p className="text-[#888] font-serif italic text-base">
            Filter the 1000 masterworks by title, score, year, or genre class
          </p>
        </header>

        {/* Filters Bar */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-12 bg-[#121212] p-6 border border-[#222]">
          <div>
            <label className="block text-[10px] font-cinematic uppercase tracking-widest text-[#c5a059] mb-2">
              Query Title:
            </label>
            <input
              type="text"
              value={query}
              onChange={(e) => updateParam('q', e.target.value)}
              className="bg-[#0a0a0a] border border-[#333] focus:border-[#c5a059] text-[#e6d5b8] px-4 py-2.5 w-full text-xs font-sans outline-none"
              placeholder="e.g. The Godfather"
            />
          </div>
          <div>
            <label className="block text-[10px] font-cinematic uppercase tracking-widest text-[#c5a059] mb-2">
              Min Score:
            </label>
            <input
              type="number"
              min={0}
              max={10}
              step="0.1"
              value={minRating}
              onChange={(e) => updateParam('minRating', e.target.value)}
              className="bg-[#0a0a0a] border border-[#333] focus:border-[#c5a059] text-[#e6d5b8] px-4 py-2.5 w-full text-xs font-sans outline-none"
              placeholder="e.g. 8.5"
            />
          </div>
          <div>
            <label className="block text-[10px] font-cinematic uppercase tracking-widest text-[#c5a059] mb-2">
              Max Score:
            </label>
            <input
              type="number"
              min={0}
              max={10}
              step="0.1"
              value={maxRating}
              onChange={(e) => updateParam('maxRating', e.target.value)}
              className="bg-[#0a0a0a] border border-[#333] focus:border-[#c5a059] text-[#e6d5b8] px-4 py-2.5 w-full text-xs font-sans outline-none"
              placeholder="e.g. 9.3"
            />
          </div>
          <div>
            <label className="block text-[10px] font-cinematic uppercase tracking-widest text-[#c5a059] mb-2">
              Release Year:
            </label>
            <input
              type="number"
              value={year}
              onChange={(e) => updateParam('year', e.target.value)}
              className="bg-[#0a0a0a] border border-[#333] focus:border-[#c5a059] text-[#e6d5b8] px-4 py-2.5 w-full text-xs font-sans outline-none"
              placeholder="e.g. 1994"
            />
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="text-center py-24 text-[#888] font-cinematic tracking-widest">
            EXECUTING SEARCH...
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {movies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
            {movies.length === 0 && (
              <div className="col-span-full text-center py-24 border border-dashed border-[#222]">
                <p className="text-[#888] font-serif italic">No films matched your query parameters.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Search;