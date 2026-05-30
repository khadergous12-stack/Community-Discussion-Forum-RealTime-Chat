// client/src/pages/LoginPage.js
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './AuthPages.css';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      return setError('Please fill in all fields.');
    }
    setLoading(true);
    const result = await login(formData.email, formData.password);
    setLoading(false);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.message || 'Login failed. Please try again.');
    }
  };

  const fillDemo = (email) => {
    setFormData({ email, password: 'password123' });
    setError('');
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        {/* Left: Branding */}
        <div className="auth-brand">
          <div className="brand-logo">💬</div>
          <h1>Welcome Back!</h1>
          <p>Sign in to continue your community discussions and real-time chats.</p>
          <div className="brand-features">
            <div className="feature-item">✅ Real-time chat with Socket.IO</div>
            <div className="feature-item">✅ Discussion threads & comments</div>
            <div className="feature-item">✅ Voting & reputation system</div>
            <div className="feature-item">✅ Live notifications</div>
          </div>
        </div>

        {/* Right: Form */}
        <div className="auth-form-section">
          <h2>Sign In</h2>
          <p className="auth-subtitle">Don't have an account? <Link to="/register">Create one free</Link></p>

          {error && <div className="alert alert-error">⚠️ {error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                className="form-control"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                name="password"
                className="form-control"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="current-password"
              />
            </div>

            <button type="submit" className="btn btn-primary w-full auth-submit-btn" disabled={loading}>
              {loading ? '⏳ Signing in...' : '🚀 Sign In'}
            </button>
          </form>

          {/* Demo accounts */}
          <div className="demo-accounts">
            <p className="demo-title">🧪 Try Demo Accounts:</p>
            <div className="demo-buttons">
              <button onClick={() => fillDemo('alice@example.com')} className="demo-btn">
                👑 Admin
              </button>
              <button onClick={() => fillDemo('bob@example.com')} className="demo-btn">
                🛡️ Moderator
              </button>
              <button onClick={() => fillDemo('charlie@example.com')} className="demo-btn">
                👤 User
              </button>
            </div>
            <p className="text-xs text-muted" style={{ marginTop: '0.5rem' }}>
              All demo accounts use password: <strong>password123</strong>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
