import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout, isLoggedIn, loading } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 bg-cream/80 backdrop-blur-md border-ink-200">
      <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="font-display text-2xl font-bold text-ink-900 tracking-tight flex items-center gap-1 group no-underline">
          Blog<span className="text-ink-400 group-hover:text-ink-600 transition-colors">Space</span>
        </Link>

        <nav className="flex items-center gap-3">
          {!loading && (
            <>
              {isLoggedIn ? (
                <>
                  <div className="hidden sm:flex items-center gap-2 bg-ink-100 px-3 py-1.5 rounded-full">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm text-ink-600">
                      Hi, <span className="font-semibold text-ink-900">{user?.username}</span>
                    </span>
                  </div>
                  <Link to="/create" className="btn-primary shadow-sm hover:shadow-md no-underline">
                    + New Post
                  </Link>
                  <button onClick={handleLogout} className="btn-ghost hover:bg-red-50 hover:text-red-600">
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="btn-ghost">Login</Link>
                  <Link to="/register" className="btn-primary shadow-sm hover:shadow-md">Register</Link>
                </>
              )}
            </>
          )}
        </nav>
      </div>
    </header>
  );
}