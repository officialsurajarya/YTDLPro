import { NavLink } from 'react-router-dom';
import {
  Download, History, Search, ListVideo,
  Settings, LogOut, Play, User
} from 'lucide-react';

const navItems = [
  { to: '/', icon: Download, label: 'Downloader', end: true },
  { to: '/search', icon: Search, label: 'Search' },
  { to: '/history', icon: History, label: 'History' },
  { to: '/playlists', icon: ListVideo, label: 'Playlists' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export default function Sidebar() {
  const handleLogout = () => {
    localStorage.removeItem('token');
    window.location.href = '/login';
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">
          <Play size={20} color="white" fill="white" />
        </div>
        <span>YTDLPro</span>
      </div>

      <nav className="sidebar-nav">
        {navItems.map(({ to, icon: Icon, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <NavLink to="/profile" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
          <User size={18} />
          Profile
        </NavLink>
        <button
          className="nav-item"
          style={{ width: '100%', background: 'none', border: 'none' }}
          onClick={handleLogout}
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
}
