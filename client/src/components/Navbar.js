import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  const getDashboardLink = () => {
    if (!user) return '/';
    if (user.role === 'admin') return '/admin';
    if (user.role === 'staff') return '/staff';
    return '/dashboard';
  };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'U';

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to={getDashboardLink()}>
          <div className="brand-logo-wrap">⚡</div>
          <div className="brand-text-wrap">
            <span className="brand-name">SmartQueue</span>
            <span className="brand-tagline">Queue Intelligence Platform</span>
          </div>
        </Link>
      </div>

      <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)}>☰</button>

      <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
        {!user ? (
          <>
            <Link to="/" onClick={() => setMenuOpen(false)}>Home</Link>
            <Link to="/login" onClick={() => setMenuOpen(false)}>Sign In</Link>
            <Link to="/register" className="btn-nav" onClick={() => setMenuOpen(false)}>Get Started</Link>
          </>
        ) : (
          <>
            <Link to={getDashboardLink()} onClick={() => setMenuOpen(false)}>Dashboard</Link>
            {user.role === 'user' && (
              <>
                <Link to="/generate-token" onClick={() => setMenuOpen(false)}>Get Token</Link>
                <Link to="/my-tokens" onClick={() => setMenuOpen(false)}>My Tokens</Link>
              </>
            )}
            <div className="navbar-divider" />
            <div className="navbar-user">
              <div className="user-avatar">{initials}</div>
              <div className="user-info">
                <span className="user-name">{user.name}</span>
                <span className={`role-badge role-${user.role}`}>{user.role}</span>
              </div>
            </div>
            <button className="btn-logout" onClick={handleLogout}>
              <span>↩</span> Sign Out
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
