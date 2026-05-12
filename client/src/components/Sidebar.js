import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Sidebar.css';

const adminLinks = [
  { to: '/admin', label: 'Overview', icon: '▦', end: true },
  { to: '/admin/organizations', label: 'Organizations', icon: '⬡' },
  { to: '/admin/departments', label: 'Departments', icon: '⊞' },
  { to: '/admin/counters', label: 'Counters', icon: '⊟' },
  { to: '/admin/users', label: 'Users', icon: '◎' },
  { to: '/admin/analytics', label: 'Analytics', icon: '◈' },
];

const staffLinks = [
  { to: '/staff', label: 'Overview', icon: '▦', end: true },
  { to: '/staff/queue-control', label: 'Queue Control', icon: '⊛' },
];

const userLinks = [
  { to: '/dashboard', label: 'Overview', icon: '▦', end: true },
  { to: '/generate-token', label: 'Get Token', icon: '⊕' },
  { to: '/my-tokens', label: 'My Tokens', icon: '≡' },
];

const Sidebar = () => {
  const { user } = useAuth();
  const links = user?.role === 'admin' ? adminLinks : user?.role === 'staff' ? staffLinks : userLinks;
  const sectionLabel = user?.role === 'admin' ? 'Administration' : user?.role === 'staff' ? 'Operations' : 'My Queue';

  return (
    <aside className="sidebar">
      <div className="sidebar-section-label">{sectionLabel}</div>
      <nav className="sidebar-nav">
        {links.map(({ to, label, icon, end }) => (
          <NavLink
            key={to} to={to} end={end}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <span className="link-icon">{icon}</span>
            <span className="link-label">{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="sidebar-version">SmartQueue v1.0 · Enterprise</div>
      </div>
    </aside>
  );
};

export default Sidebar;
