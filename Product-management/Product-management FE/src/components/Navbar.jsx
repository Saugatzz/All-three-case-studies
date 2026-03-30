import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { user, logout, isAdmin } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <span className="text-2xl">🛍️</span>
            <span className="font-bold text-xl text-blue-600">SaugatKOPasal</span>
          </Link>

          {/* Desktop */}
          <div className="hidden md:flex items-center gap-6">
            <NavLink to="/">Home</NavLink>
            <NavLink to="/products">Products</NavLink>
            {isAdmin && <NavLink to="/dashboard">Dashboard</NavLink>}

            {!user ? (
              <>
                <NavLink to="/login">Login</NavLink>
                <Link
                  to="/register"
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                >
                  Register
                </Link>
              </>
            ) : (
              <>
                <span className="text-gray-700 text-sm">Hi, {user.name}</span>
                <button
                  onClick={handleLogout}
                  className="text-red-500 font-medium text-sm hover:text-red-700 transition-colors"
                >
                  Logout
                </button>
              </>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            className="md:hidden p-2 text-gray-600"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden px-4 py-4 space-y-3 border-t border-gray-100">
          <MobileLink to="/" setMenuOpen={setMenuOpen}>Home</MobileLink>
          <MobileLink to="/products" setMenuOpen={setMenuOpen}>Products</MobileLink>
          {isAdmin && <MobileLink to="/dashboard" setMenuOpen={setMenuOpen}>Dashboard</MobileLink>}

          {!user ? (
            <>
              <MobileLink to="/login" setMenuOpen={setMenuOpen}>Login</MobileLink>
              <MobileLink to="/register" setMenuOpen={setMenuOpen}>Register</MobileLink>
            </>
          ) : (
            <>
              <p className="text-gray-500 text-sm">Hi, {user.name}</p>
              <button onClick={handleLogout} className="block text-red-500 font-medium">
                Logout
              </button>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

const NavLink = ({ to, children }) => (
  <Link to={to} className="text-gray-600 hover:text-blue-600 text-sm font-medium transition-colors">
    {children}
  </Link>
);

const MobileLink = ({ to, children, setMenuOpen }) => (
  <Link
    to={to}
    onClick={() => setMenuOpen(false)}
    className="block text-gray-700 text-sm font-medium"
  >
    {children}
  </Link>
);

export default Navbar;