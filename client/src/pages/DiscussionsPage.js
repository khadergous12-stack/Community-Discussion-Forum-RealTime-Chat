// client/src/pages/DiscussionsPage.js
import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { discussionAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { formatDistanceToNow } from 'date-fns';
import LoadingSpinner from '../components/common/LoadingSpinner';
import './DiscussionsPage.css';

const CATEGORIES = ['All','General','Technology','Science','Arts','Sports','Gaming','Education','Career','Health','Off-Topic'];

const DiscussionsPage = () => {
  const { isAuthenticated } = useAuth();
  const { on, off } = useSocket();
  const navigate = useNavigate();

  const [discussions, setDiscussions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [filters, setFilters] = useState({ category: 'All', search: '', sort: '-createdAt' });
  const [searchInput, setSearchInput] = useState('');

  const fetchDiscussions = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (filters.category !== 'All') params.category = filters.category;
      if (filters.search) params.search = filters.search;
      if (filters.sort) params.sort = filters.sort;

      const { data } = await discussionAPI.getAll(params);
      setDiscussions(data.discussions);
      setPagination(data.pagination);
    } catch (err) {
      console.error('Error fetching discussions:', err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchDiscussions(1); }, [fetchDiscussions]);

  // Listen for new discussion via socket
  useEffect(() => {
    const handler = (newDiscussion) => {
      setDiscussions(prev => [newDiscussion, ...prev]);
    };
    on('discussion:new', handler);
    return () => off('discussion:new', handler);
  }, [on, off]);

  const handleSearch = (e) => {
    e.preventDefault();
    setFilters(f => ({ ...f, search: searchInput }));
  };

  const handleVote = async (e, id, type) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) return navigate('/login');
    try {
      const { data } = await discussionAPI.vote(id, type);
      setDiscussions(prev =>
        prev.map(d => d._id === id ? { ...d, score: data.score } : d)
      );
    } catch (err) {}
  };

  const getInitials = (name) => name?.slice(0, 2).toUpperCase() || 'U';

  return (
    <div className="discussions-page">
      <div className="container">
        {/* Header */}
        <div className="page-header">
          <div>
            <h1>Community Discussions</h1>
            <p>{pagination.total} discussions in our community</p>
          </div>
          {isAuthenticated && (
            <Link to="/create-discussion" className="btn btn-primary">
              Start Discussion
            </Link>
          )}
        </div>

        <div className="discussions-layout">
          {/* Sidebar */}
          <aside className="sidebar">
            {/* Search */}
            <div className="card sidebar-card">
              <h3>Search</h3>
              <form onSubmit={handleSearch} className="search-form">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search discussions..."
                  value={searchInput}
                  onChange={e => setSearchInput(e.target.value)}
                />
                <button type="submit" className="btn btn-primary w-full" style={{ marginTop: '0.5rem' }}>
                  Search
                </button>
              </form>
            </div>

            {/* Categories */}
            <div className="card sidebar-card">
              <h3>Categories</h3>
              <div className="category-list">
                {CATEGORIES.map(cat => (
                  <button
                    key={cat}
                    className={`category-btn ${filters.category === cat ? 'active' : ''}`}
                    onClick={() => setFilters(f => ({ ...f, category: cat }))}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Sort */}
            <div className="card sidebar-card">
              <h3>Sort By</h3>
              <div className="sort-list">
                {[
                  { value: '-createdAt', label: 'Newest First' },
                  { value: 'createdAt', label: 'Oldest First' },
                  { value: '-score', label: 'Top Voted' },
                  { value: '-views', label: 'Most Viewed' },
                  { value: '-commentsCount', label: 'Most Comments' },
                ].map(opt => (
                  <button
                    key={opt.value}
                    className={`sort-btn ${filters.sort === opt.value ? 'active' : ''}`}
                    onClick={() => setFilters(f => ({ ...f, sort: opt.value }))}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick links */}
            {isAuthenticated && (
              <div className="card sidebar-card">
                <h3>Quick Actions</h3>
                <Link to="/create-discussion" className="btn btn-primary w-full mb-2">New Discussion</Link>
                <Link to="/chat" className="btn btn-secondary w-full">Open Live Chat</Link>
              </div>
            )}
          </aside>

          {/* Main feed */}
          <div className="discussions-feed">
            {filters.search && (
              <div className="alert alert-info">
                Showing results for "<strong>{filters.search}</strong>"
                <button onClick={() => { setFilters(f => ({ ...f, search: '' })); setSearchInput(''); }}
                  style={{ marginLeft: '0.75rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--info)', fontWeight: 700 }}>
                  ✕ Clear
                </button>
              </div>
            )}

            {loading ? <LoadingSpinner /> : discussions.length === 0 ? (
              <div className="empty-state card" style={{ padding: '3rem' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem', color: 'var(--gray-400)' }}>
                  <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                </div>
                <h3>No discussions found</h3>
                <p>Be the first to start one!</p>
                {isAuthenticated && (
                  <Link to="/create-discussion" className="btn btn-primary" style={{ marginTop: '1rem' }}>
                    Start a Discussion
                  </Link>
                )}
              </div>
            ) : (
              discussions.map(d => (
                <Link to={`/discussions/${d._id}`} key={d._id} className="discussion-card card">
                  {/* Vote column */}
                  <div className="vote-col">
                    <button className="vote-btn up" onClick={e => handleVote(e, d._id, 'up')} title="Upvote">▲</button>
                    <span className={`vote-score ${d.score > 0 ? 'positive' : d.score < 0 ? 'negative' : ''}`}>
                      {d.score}
                    </span>
                    <button className="vote-btn down" onClick={e => handleVote(e, d._id, 'down')} title="Downvote">▼</button>
                  </div>

                  {/* Content */}
                  <div className="disc-content">
                    <div className="disc-meta">
                      <span className="badge badge-primary">{d.category}</span>
                      {d.isPinned && <span className="badge badge-warning">Pinned</span>}
                      {d.isLocked && <span className="badge badge-gray">Locked</span>}
                      {d.tags?.slice(0, 3).map(tag => (
                        <span key={tag} className="tag-chip">#{tag}</span>
                      ))}
                    </div>

                    <h2 className="disc-title">{d.title}</h2>
                    <p className="disc-excerpt">
                      {d.content?.slice(0, 160)}{d.content?.length > 160 ? '...' : ''}
                    </p>

                    <div className="disc-footer">
                      <div className="author-info">
                        <div className="avatar" style={{ width: 28, height: 28, fontSize: 11 }}>
                          {getInitials(d.author?.username)}
                        </div>
                        <span className="author-name">{d.author?.username || 'Unknown'}</span>
                        <span className="text-muted text-xs">
                          {formatDistanceToNow(new Date(d.createdAt), { addSuffix: true })}
                        </span>
                      </div>
                      <div className="disc-stats" style={{ display: 'flex', gap: '1rem', color: 'var(--gray-500)', fontSize: '0.875rem' }}>
                        <span>Comments: {d.commentsCount}</span>
                        <span>Views: {d.views}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))
            )}

            {/* Pagination */}
            {!loading && pagination.pages > 1 && (
              <div className="pagination">
                {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(pg => (
                  <button
                    key={pg}
                    className={`page-btn ${pagination.page === pg ? 'active' : ''}`}
                    onClick={() => fetchDiscussions(pg)}
                  >
                    {pg}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DiscussionsPage;
