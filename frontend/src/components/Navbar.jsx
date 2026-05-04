import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

function Navbar({ onRefresh, loading }) {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <header className="nav-header">
      <div className="nav-inner">
        {/* Logo */}
        <Link to="/" className="nav-logo" onClick={() => setMenuOpen(false)}>
          <div className="nav-logo-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span className="nav-logo-text">TrackEd</span>
        </Link>

        {/* Desktop nav links */}
        <nav className="nav-links" aria-label="Main navigation">
          <Link
            to="/"
            className={`nav-link ${isActive('/') && !isActive('/reports') ? 'nav-link-active' : ''}`}
          >
            Dashboard
          </Link>
          <Link
            to="/reports"
            className={`nav-link ${isActive('/reports') ? 'nav-link-active' : ''}`}
          >
            Reports
          </Link>
        </nav>

        {/* Right side actions */}
        <div className="nav-actions">
          <button
            type="button"
            className="nav-btn-ghost"
            onClick={onRefresh}
            disabled={loading}
            title="Refresh data"
          >
            Refresh
          </button>

          <Link to="/add-student" className="nav-cta" onClick={() => setMenuOpen(false)}>
            Add Student
          </Link>

          {/* Hamburger (mobile) */}
          <button
            type="button"
            className="nav-hamburger"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            ☰
          </button>
        </div>
      </div>

      {/* Mobile dropdown menu */}
      {menuOpen && (
        <div className="nav-mobile-menu">
          <Link to="/" className="nav-mobile-link" onClick={() => setMenuOpen(false)}>Dashboard</Link>
          <Link to="/reports" className="nav-mobile-link" onClick={() => setMenuOpen(false)}>Reports</Link>
        </div>
      )}
    </header>
  );
}

export default Navbar;
