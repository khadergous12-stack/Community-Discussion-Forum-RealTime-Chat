// client/src/pages/NotFoundPage.js
import React from 'react';
import { Link } from 'react-router-dom';

const NotFoundPage = () => (
  <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '1rem', textAlign: 'center', padding: '2rem' }}>
    <div style={{ fontSize: '5rem' }}>🔍</div>
    <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#1e293b' }}>Page Not Found</h1>
    <p style={{ color: '#64748b', maxWidth: 400 }}>The page you're looking for doesn't exist or has been moved.</p>
    <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
      <Link to="/discussions" className="btn btn-primary">🏠 Go Home</Link>
      <Link to="/chat" className="btn btn-secondary">💬 Join Chat</Link>
    </div>
  </div>
);

export default NotFoundPage;
