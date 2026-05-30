// client/src/pages/RegisterPage.js
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './AuthPages.css';

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '', email: '', password: '', confirmPassword: '', bio: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { username, email, password, confirmPassword, bio } = formData;

    if (!username || !email || !password) return setError('Please fill in all required fields.');
    if (username.length < 3) return setError('Username must be at least 3 characters.');
    if (password.length < 6) return setError('Password must be at least 6 characters.');
    if (password !== confirmPassword) return setError('Passwords do not match.');

    setLoading(true);
    const result = await register(username, email, password, bio);
    setLoading(false);

    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.message || 'Registration failed. Please try again.');
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        {/* Left: Branding */}
        <div className="auth-brand">
          <div className="brand-logo">🚀</div>
          <h1>Join the Community!</h1>
          <p>Create your account and start engaging with thousands of developers, learners, and creators.</p>
          <div className="brand-features">
            <div className="feature-item">🎯 Create & vote on discussions</div>
            <div className="feature-item">💬 Chat with community members live</div>
            <div className="feature-item">🏆 Build your reputation score</div>
            <div className="feature-item">🔔 Get real-time notifications</div>
            <div className="feature-item">🆓 Completely free to join!</div>
          </div>
        </div>

        {/* Right: Form */}
        <div className="auth-form-section">
          <h2>Create Account</h2>
          <p className="auth-subtitle">Already a member? <Link to="/login">Sign in here</Link></p>

          {error && <div className="alert alert-error">⚠️ {error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Username <span style={{ color: 'red' }}>*</span></label>
              <input
                type="text"
                name="username"
                className="form-control"
                placeholder="e.g. alice_dev"
                value={formData.username}
                onChange={handleChange}
                minLength={3}
                maxLength={30}
              />
            </div>

            <div className="form-group">
              <label>Email Address <span style={{ color: 'red' }}>*</span></label>
              <input
                type="email"
                name="email"
                className="form-control"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div className="form-group">
                <label>Password <span style={{ color: 'red' }}>*</span></label>
                <input
                  type="password"
                  name="password"
                  className="form-control"
                  placeholder="Min. 6 characters"
                  value={formData.password}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label>Confirm Password</label>
                <input
                  type="password"
                  name="confirmPassword"
                  className="form-control"
                  placeholder="Repeat password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Bio <span style={{ color: 'var(--gray-400)' }}>(optional)</span></label>
              <input
                type="text"
                name="bio"
                className="form-control"
                placeholder="Tell us a bit about yourself..."
                value={formData.bio}
                onChange={handleChange}
                maxLength={300}
              />
            </div>

            <button type="submit" className="btn btn-primary w-full auth-submit-btn" disabled={loading}>
              {loading ? '⏳ Creating account...' : '🎉 Create My Account'}
            </button>
          </form>

          <p className="text-xs text-muted" style={{ marginTop: '1rem', textAlign: 'center' }}>
            By registering, you agree to our community guidelines.
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
