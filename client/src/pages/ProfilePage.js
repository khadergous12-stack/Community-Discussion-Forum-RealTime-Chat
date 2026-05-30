// client/src/pages/ProfilePage.js
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { userAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import LoadingSpinner from '../components/common/LoadingSpinner';
import './ProfilePage.css';

const ProfilePage = () => {
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [discussions, setDiscussions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadProfile = async () => {
      setLoading(true);
      try {
        const { data } = await userAPI.getProfile(id);
        setProfile(data.user);
        setDiscussions(data.recentDiscussions || []);
      } catch (err) {
        setError('User not found.');
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, [id]);

  const getInitials = (name) => name?.slice(0, 2).toUpperCase() || 'U';
  const isOwn = currentUser?._id === id;

  if (loading) return <LoadingSpinner />;
  if (error) return (
    <div className="container" style={{ padding: '3rem 1rem', textAlign: 'center' }}>
      <h2>User Not Found</h2>
      <Link to="/discussions" className="btn btn-primary" style={{ marginTop: '1rem' }}>← Back</Link>
    </div>
  );

  return (
    <div className="profile-page">
      <div className="container">
        <div className="profile-layout">
          {/* Profile card */}
          <div className="profile-sidebar">
            <div className="card profile-card">
              <div className="profile-banner" />
              <div className="profile-body">
                <div className="profile-avatar-wrap">
                  <div className="avatar profile-avatar">
                    {getInitials(profile?.username)}
                  </div>
                  {profile?.isOnline && <span className="online-badge-profile" title="Online" />}
                </div>
                <h2 className="profile-username">{profile?.username}</h2>
                <span className={`role-badge-profile role-${profile?.role}`}>{profile?.role}</span>

                {profile?.bio && <p className="profile-bio">{profile.bio}</p>}

                <div className="profile-stats">
                  {[
                    { label: 'Discussions', value: profile?.discussionsCount || 0 },
                    { label: 'Comments', value: profile?.commentsCount || 0 },
                    { label: 'Reputation', value: profile?.reputation || 0 },
                  ].map(s => (
                    <div key={s.label} className="profile-stat">
                      <span className="ps-value">{s.value}</span>
                      <span className="ps-label">{s.label}</span>
                    </div>
                  ))}
                </div>

                <div className="profile-meta">
                  <span>Joined {formatDistanceToNow(new Date(profile?.createdAt), { addSuffix: true })}</span>
                  <span>{profile?.isOnline ? 'Online now' : `Last seen ${formatDistanceToNow(new Date(profile?.lastSeen || profile?.updatedAt), { addSuffix: true })}`}</span>
                </div>

                {isOwn && (
                  <div style={{ marginTop: '1rem' }}>
                    <Link to="/dashboard" className="btn btn-primary w-full" style={{ justifyContent: 'center' }}>
                      Edit Profile (Dashboard)
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Discussions */}
          <div className="profile-main">
            <div className="card" style={{ padding: '1.5rem' }}>
              <h3 style={{ fontWeight: 700, marginBottom: '1.25rem', color: 'var(--gray-700)' }}>
                Recent Discussions by {profile?.username}
              </h3>

              {discussions.length === 0 ? (
                <div className="empty-state">
                  <div style={{ fontSize: '2.5rem', color: 'var(--gray-400)' }}>
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
                  </div>
                  <h3>No discussions yet</h3>
                  <p>{isOwn ? "You haven't started any discussions." : `${profile?.username} hasn't posted yet.`}</p>
                  {isOwn && (
                    <Link to="/create-discussion" className="btn btn-primary" style={{ marginTop: '1rem' }}>
                      Start Your First Discussion
                    </Link>
                  )}
                </div>
              ) : discussions.map(d => (
                <Link to={`/discussions/${d._id}`} key={d._id} className="profile-discussion-item">
                  <div className="profile-disc-main">
                    <h4>{d.title}</h4>
                    <div className="profile-disc-meta">
                      <span className="badge badge-primary">{d.category}</span>
                      <span className="text-xs text-muted">Score: {d.score}</span>
                      <span className="text-xs text-muted">Views: {d.views}</span>
                      <span className="text-xs text-muted">
                        {formatDistanceToNow(new Date(d.createdAt), { addSuffix: true })}
                      </span>
                    </div>
                  </div>
                  <span style={{ color: 'var(--gray-300)', fontSize: '1.1rem' }}>→</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
