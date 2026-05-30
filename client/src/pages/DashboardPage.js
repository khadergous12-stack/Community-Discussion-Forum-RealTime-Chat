// client/src/pages/DashboardPage.js
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { discussionAPI, notificationAPI } from '../services/api';
import { formatDistanceToNow } from 'date-fns';
import LoadingSpinner from '../components/common/LoadingSpinner';
import './DashboardPage.css';

const DashboardPage = () => {
  const { user } = useAuth();
  const { onlineUsers, isConnected } = useSocket();
  const [discussions, setDiscussions] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [discRes, notifRes] = await Promise.all([
          discussionAPI.getAll({ limit: 5, sort: '-createdAt' }),
          notificationAPI.getAll(),
        ]);
        setDiscussions(discRes.data.discussions);
        setNotifications(notifRes.data.notifications);
        setUnreadCount(notifRes.data.unreadCount);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const markAllRead = async () => {
    try {
      await notificationAPI.markAllRead();
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {}
  };

  const markOneRead = async (id) => {
    try {
      await notificationAPI.markRead(id);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch {}
  };

  const getInitials = (name) => name?.slice(0, 2).toUpperCase() || 'U';

  if (loading) return <LoadingSpinner />;

  return (
    <div className="dashboard-page">
      <div className="container">
        {/* Welcome header */}
        <div className="dashboard-header">
          <div className="welcome-block">
            <div className="avatar" style={{ width: 56, height: 56, fontSize: 20 }}>
              {getInitials(user?.username)}
            </div>
            <div>
              <h1>Welcome back, {user?.username}!</h1>
              <p>
                <span className={`role-badge role-${user?.role}`}>{user?.role}</span>
                <span style={{ marginLeft: '0.75rem', color: 'var(--gray-500)', fontSize: '0.875rem' }}>
                  {user?.bio || 'No bio yet'}
                </span>
              </p>
            </div>
          </div>
          <Link to="/create-discussion" className="btn btn-primary">
            Start Discussion
          </Link>
        </div>

        {/* Stats row */}
        <div className="stats-grid">
          {[
            { label: 'Discussions', value: user?.discussionsCount || 0, color: '#6366f1' },
            { label: 'Comments', value: user?.commentsCount || 0, color: '#10b981' },
            { label: 'Reputation', value: user?.reputation || 0, color: '#f59e0b' },
            { label: 'Online Now', value: onlineUsers.length, color: '#06b6d4' },
          ].map(stat => (
            <div key={stat.label} className="stat-card card">
              <div>
                <div className="stat-value" style={{ color: stat.color }}>{stat.value}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Main grid */}
        <div className="dashboard-grid">
          {/* Notifications */}
          <div className="card dashboard-card">
            <div className="card-header">
              <h2>Notifications
                {unreadCount > 0 && <span className="badge badge-danger" style={{ marginLeft: '0.5rem' }}>{unreadCount} new</span>}
              </h2>
              {unreadCount > 0 && (
                <button onClick={markAllRead} className="btn btn-secondary btn-sm">Mark all read</button>
              )}
            </div>
            <div className="notif-list">
              {notifications.length === 0 ? (
                <div className="empty-state">
                  <div style={{ fontSize: '2rem', color: 'var(--gray-400)' }}>
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path><line x1="2" y1="2" x2="22" y2="22"></line></svg>
                  </div>
                  <p>No notifications yet</p>
                </div>
              ) : notifications.slice(0, 8).map(n => (
                <div
                  key={n._id}
                  className={`notif-item ${!n.isRead ? 'unread' : ''}`}
                  onClick={() => !n.isRead && markOneRead(n._id)}
                >
                  <div className="notif-icon">
                    {n.type === 'comment' ? '💬' : n.type === 'reply' ? '↩️' : n.type === 'vote' ? '⬆️' : n.type === 'mention' ? '@' : '🔔'}
                  </div>
                  <div className="notif-body">
                    <p>{n.message}</p>
                    <span className="text-xs text-muted">
                      {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                  {!n.isRead && <div className="unread-dot" />}
                  {n.discussion && (
                    <Link to={`/discussions/${n.discussion._id || n.discussion}`} className="notif-link">→</Link>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Recent discussions */}
          <div className="card dashboard-card">
            <div className="card-header">
              <h2>Recent Discussions</h2>
              <Link to="/discussions" className="btn btn-secondary btn-sm">View All</Link>
            </div>
            <div className="recent-list">
              {discussions.map(d => (
                <Link to={`/discussions/${d._id}`} key={d._id} className="recent-item">
                  <div>
                    <div className="recent-title">{d.title}</div>
                    <div className="recent-meta">
                      <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>{d.category}</span>
                      <span className="text-xs text-muted">Score: {d.score} · Comments: {d.commentsCount}</span>
                      <span className="text-xs text-muted">
                        {formatDistanceToNow(new Date(d.createdAt), { addSuffix: true })}
                      </span>
                    </div>
                  </div>
                  <span className="recent-arrow">→</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Online users */}
          <div className="card dashboard-card">
            <div className="card-header">
              <h2>Online Community
                <span className="badge badge-success" style={{ marginLeft: '0.5rem' }}>{onlineUsers.length} online</span>
              </h2>
              <Link to="/chat" className="btn btn-primary btn-sm">Open Chat</Link>
            </div>
            <div className="online-list">
              {onlineUsers.length === 0 ? (
                <div className="empty-state">
                  <p>No users currently online</p>
                </div>
              ) : onlineUsers.slice(0, 10).map((u, i) => (
                <div key={u.userId || i} className="online-user-item">
                  <div style={{ position: 'relative' }}>
                    <div className="avatar" style={{ width: 36, height: 36, fontSize: 13 }}>
                      {getInitials(u.username)}
                    </div>
                    <span className="online-dot" style={{ position: 'absolute', bottom: 0, right: 0, width: 10, height: 10, border: '2px solid white' }} />
                  </div>
                  <div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--gray-700)' }}>{u.username}</div>
                    {u.room && <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>In a discussion</div>}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ padding: '0.875rem 1rem', borderTop: '1px solid var(--gray-100)' }}>
              <div className={`connection-indicator ${isConnected ? 'connected' : 'disconnected'}`}>
                <div className="online-dot" style={{ background: isConnected ? 'var(--success)' : 'var(--danger)' }} />
                <span>{isConnected ? 'Connected to live server' : 'Disconnected'}</span>
              </div>
            </div>
          </div>

          {/* Quick links */}
          <div className="card dashboard-card">
            <div className="card-header"><h2>Quick Actions</h2></div>
            <div style={{ padding: '0.5rem 1rem 1rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              {[
                { to: '/create-discussion', label: 'New Discussion', cls: 'btn-primary' },
                { to: '/chat', label: 'Live Chat', cls: 'btn-secondary' },
                { to: '/discussions', label: 'Browse All', cls: 'btn-secondary' },
                { to: `/profile/${user?._id}`, label: 'My Profile', cls: 'btn-secondary' },
              ].map(item => (
                <Link key={item.to} to={item.to} className={`btn ${item.cls}`} style={{ justifyContent: 'center' }}>
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
