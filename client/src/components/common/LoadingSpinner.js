// client/src/components/common/LoadingSpinner.js
import React from 'react';

const LoadingSpinner = ({ fullPage = false, size = 40 }) => {
  const spinner = (
    <div
      style={{
        width: size,
        height: size,
        border: `3px solid #e2e8f0`,
        borderTopColor: '#6366f1',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
      }}
    />
  );

  if (fullPage) {
    return (
      <div style={{
        position: 'fixed', inset: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(255,255,255,0.9)', zIndex: 9999,
        flexDirection: 'column', gap: '1rem',
      }}>
        {spinner}
        <p style={{ color: '#6366f1', fontWeight: 600 }}>Loading CommunityHub...</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}>
      {spinner}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default LoadingSpinner;
