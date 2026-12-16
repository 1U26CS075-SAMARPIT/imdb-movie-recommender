import { BrowserRouter, NavLink, Route, Routes } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Discover from './pages/Discover.jsx';
import Search from './pages/Search.jsx';
import MovieDetail from './pages/MovieDetail.jsx';

const linkClass = ({ isActive }) =>
  isActive ? 'text-indigo-600 font-medium' : 'text-gray-600 hover:text-gray-900';

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50 text-gray-900">
        <nav className="bg-white/90 shadow-sm border-b border-gray-200 sticky top-0 z-20 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
            <NavLink to="/" className="text-2xl font-bold text-gray-900 tracking-wide">
              Movie Discovery
            </NavLink>
            <div className="flex items-center gap-6 text-sm">
              <NavLink to="/discover" className={linkClass}>
                Discover
              </NavLink>
              <NavLink to="/search" className={linkClass}>
                Search
              </NavLink>
            </div>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto p-6">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/discover" element={<Discover />} />
            <Route path="/search" element={<Search />} />
            <Route path="/movie/:id" element={<MovieDetail />} />
          </Routes>

          <footer className="mt-12 border-t border-gray-200 py-8 text-center">
            <p className="text-gray-600 text-sm">
              Movie data from the IMDb Top 1000 dataset. Built with React and Node.js.
            </p>
          </footer>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;