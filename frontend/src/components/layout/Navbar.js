import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/tasks', label: 'Tasks', icon: '✅' },
    ...(isAdmin ? [{ path: '/admin', label: 'Admin', icon: '⚙️' }] : []),
  ];

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, height: 64,
      background: '#1e293b', borderBottom: '1px solid #334155',
      display: 'flex', alignItems: 'center', padding: '0 24px',
      zIndex: 100, gap: 24,
    }}>
      <Link to="/dashboard" style={{
        fontSize: 18, fontWeight: 700, color: '#6366f1', textDecoration: 'none',
        background: 'linear-gradient(135deg, #6366f1, #818cf8)',
        WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        flexShrink: 0,
      }}>
        🛡️ RBAC App
      </Link>

      <div style={{ display: 'flex', gap: 4, flex: 1, alignItems: 'center' }}>
        {navLinks.map(link => (
          <Link key={link.path} to={link.path} style={{
            padding: '6px 14px', borderRadius: 6, fontSize: 14, fontWeight: 500,
            textDecoration: 'none',
            color: location.pathname === link.path ? 'white' : '#94a3b8',
            background: location.pathname === link.path ? '#6366f1' : 'transparent',
            transition: 'all 0.2s',
          }}>
            {link.icon} {link.label}
          </Link>
        ))}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Link to="/profile" style={{
          display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none',
          color: '#94a3b8', fontSize: 14,
        }}>
          <div style={{
            width: 34, height: 34, borderRadius: '50%',
            background: 'linear-gradient(135deg, #6366f1, #818cf8)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, fontSize: 14, color: 'white', flexShrink: 0,
          }}>
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <span style={{ color: '#f8fafc', fontSize: 13, fontWeight: 500 }}>{user?.name}</span>
            <span className={`badge badge-${user?.role}`}>{user?.role}</span>
          </div>
        </Link>
        <button onClick={logout} className="btn btn-secondary btn-sm" style={{ flexShrink: 0 }}>
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
