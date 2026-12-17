import { ReactLenis } from 'lenis/react';
import { BrowserRouter, NavLink, Route, Routes } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Discover from './pages/Discover.jsx';
import Search from './pages/Search.jsx';
import MovieDetail from './pages/MovieDetail.jsx';

const linkClass = ({ isActive }) =>
  `font-cinematic tracking-[0.2em] text-[10px] uppercase transition-colors duration-300 ${
    isActive ? 'text-[#c5a059]' : 'text-[#888] hover:text-[#E6D5B8]'
  }`;

function App() {
  return (
    <ReactLenis root>
      <BrowserRouter>
        <div className="min-h-screen bg-[#0A0A0A] text-[#E6D5B8]">
          <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0A0A0A]/80 backdrop-blur-md border-b border-[#222]">
            <div className="max-w-[1400px] mx-auto px-8 h-20 flex items-center justify-between">
              <NavLink to="/" className="text-xl font-cinematic font-bold tracking-[0.4em] text-[#E6D5B8] uppercase">
                RED DEAD <span className="text-[#8B0000]">CINEMA</span>
              </NavLink>
              <div className="flex items-center gap-10">
                <NavLink to="/" className={linkClass}>
                  Library
                </NavLink>
                <NavLink to="/discover" className={linkClass}>
                  Discover
                </NavLink>
                <NavLink to="/search" className={linkClass}>
                  Search
                </NavLink>
              </div>
            </div>
          </nav>

          <main className="pt-0">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/discover" element={<Discover />} />
              <Route path="/search" element={<Search />} />
              <Route path="/movie/:id" element={<MovieDetail />} />
            </Routes>

            <footer className="py-20 border-t border-[#222] text-center bg-[#050505]">
              <div className="max-w-4xl mx-auto px-6">
                <h2 className="text-2xl font-cinematic font-bold mb-6 tracking-widest uppercase">The Archive is Never Closed</h2>
                <p className="text-[#888] font-serif italic text-sm mb-10 max-w-lg mx-auto leading-relaxed">
                  "Every frame, a legacy. Every story, a testament to the grit and grace of the cinematic era."
                </p>
                <div className="flex justify-center gap-8 mb-12">
                   <div className="w-px h-12 bg-[#333]"></div>
                   <div className="text-[10px] font-cinematic tracking-widest text-[#c5a059] flex flex-col justify-center">
                      <span>IMDb TOP 1000</span>
                      <span>MASTER RECORDS</span>
                   </div>
                   <div className="w-px h-12 bg-[#333]"></div>
                </div>
                <p className="text-[9px] font-cinematic tracking-[0.3em] text-[#444] uppercase">
                  Built for the Uncompromising Discovery of Storytelling
                </p>
              </div>
            </footer>
          </main>
        </div>
      </BrowserRouter>
    </ReactLenis>
  );
}

export default App;