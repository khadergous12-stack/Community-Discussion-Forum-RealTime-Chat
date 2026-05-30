// client/src/components/common/Navbar.js
import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { notificationAPI } from '../../services/api';
import './Navbar.css';

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const { isConnected } = useSocket();
  const navigate = useNavigate();
  const location = useLocation();
  const [unreadCount, setUnreadCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      notificationAPI.getAll().then(({ data }) => {
        setUnreadCount(data.unreadCount || 0);
      }).catch(() => {});
    }
  }, [isAuthenticated, location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
    setMenuOpen(false);
  };

  const getInitials = (name) => name ? name.slice(0, 2).toUpperCase() : 'U';

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        {/* Logo */}
        <Link to="/discussions" className="navbar-logo">
          <svg className="logo-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '0.25rem' }}>
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
          </svg>
          <span className="logo-text">CommunityHub</span>
        </Link>

        {/* Center Nav Links */}
        <div className="navbar-links hide-mobile">
          <Link to="/discussions" className={`nav-link ${location.pathname === '/discussions' ? 'active' : ''}`}>
            Discussions
          </Link>
          {isAuthenticated && (
            <>
              <Link to="/dashboard" className={`nav-link ${location.pathname === '/dashboard' ? 'active' : ''}`}>
                Dashboard
              </Link>
              <Link to="/chat" className={`nav-link ${location.pathname.startsWith('/chat') ? 'active' : ''}`}>
                Live Chat
              </Link>
              <Link to="/create-discussion" className="nav-link create-btn">
                + New Discussion
              </Link>
            </>
          )}
        </div>

        {/* Right Side */}
        <div className="navbar-right">
          {/* Connection Status */}
          <div className={`connection-status ${isConnected ? 'connected' : 'disconnected'}`}
            title={isConnected ? 'Connected' : 'Disconnected'}>
            <span className="status-dot"></span>
            <span className="hide-mobile">{isConnected ? 'Live' : 'Offline'}</span>
          </div>

          {isAuthenticated ? (
            <div className="user-menu">
              {/* Notifications Bell */}
              <Link to="/dashboard" className="notif-btn" title="Notifications">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                  <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                </svg>
                {unreadCount > 0 && (
                  <span className="notif-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
                )}
              </Link>

              {/* User Avatar */}
              <div className="user-avatar-btn" onClick={() => setMenuOpen(!menuOpen)}>
                {user?.avatar ? (
                  <img src={user.avatar} alt={user.username} className="avatar" style={{ width: 36, height: 36 }} />
                ) : (
                  <div className="avatar" style={{ width: 36, height: 36, fontSize: 14 }}>
                    {getInitials(user?.username)}
                  </div>
                )}
                <span className="hide-mobile username-text">{user?.username}</span>
                <span>▾</span>
              </div>

              {/* Dropdown */}
              {menuOpen && (
                <div className="dropdown-menu">
                  <div className="dropdown-header">
                    <strong>{user?.username}</strong>
                    <span className="text-muted text-xs">{user?.email}</span>
                    <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>{user?.role}</span>
                  </div>
                  <div className="dropdown-divider" />
                  <Link to={`/profile/${user?._id}`} className="dropdown-item" onClick={() => setMenuOpen(false)}>
                    My Profile
                  </Link>
                  <Link to="/dashboard" className="dropdown-item" onClick={() => setMenuOpen(false)}>
                    Dashboard
                  </Link>
                  <Link to="/chat" className="dropdown-item" onClick={() => setMenuOpen(false)}>
                    Live Chat
                  </Link>
                  <Link to="/create-discussion" className="dropdown-item" onClick={() => setMenuOpen(false)}>
                    New Discussion
                  </Link>
                  <div className="dropdown-divider" />
                  <button onClick={handleLogout} className="dropdown-item logout-btn">
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn btn-secondary btn-sm">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Join Free</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
