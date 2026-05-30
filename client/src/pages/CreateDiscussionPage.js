// client/src/pages/CreateDiscussionPage.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { discussionAPI } from '../services/api';
import './CreateDiscussionPage.css';

const CATEGORIES = ['General','Technology','Science','Arts','Sports','Gaming','Education','Career','Health','Off-Topic'];

const CreateDiscussionPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ title: '', content: '', category: 'General', tagsInput: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { title, content, category, tagsInput } = formData;
    if (!title.trim() || title.length < 5) return setError('Title must be at least 5 characters.');
    if (!content.trim() || content.length < 10) return setError('Content must be at least 10 characters.');

    const tags = tagsInput.split(',').map(t => t.trim().toLowerCase()).filter(t => t && t.length <= 30).slice(0, 5);

    setLoading(true);
    try {
      const { data } = await discussionAPI.create({ title: title.trim(), content: content.trim(), category, tags });
      navigate(`/discussions/${data.discussion._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create discussion.');
      setLoading(false);
    }
  };

  return (
    <div className="create-page">
      <div className="container">
        <div className="create-header">
          <h1>Start a New Discussion</h1>
          <p>Share your question, idea, or topic with the community.</p>
        </div>

        <div className="create-layout">
          <div className="create-form-card card">
            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Discussion Title <span style={{ color: 'red' }}>*</span></label>
                <input
                  type="text"
                  name="title"
                  className="form-control"
                  placeholder="What's your discussion about? Be specific and clear..."
                  value={formData.title}
                  onChange={handleChange}
                  maxLength={200}
                />
                <span className="char-count">{formData.title.length}/200</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label>Category <span style={{ color: 'red' }}>*</span></label>
                  <select name="category" className="form-control" value={formData.category} onChange={handleChange}>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Tags <span style={{ color: 'var(--gray-400)' }}>(optional, comma-separated)</span></label>
                  <input
                    type="text"
                    name="tagsInput"
                    className="form-control"
                    placeholder="react, nodejs, beginner"
                    value={formData.tagsInput}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Content <span style={{ color: 'red' }}>*</span></label>
                <textarea
                  name="content"
                  className="form-control"
                  rows={12}
                  placeholder={`Describe your discussion in detail...\n\n• What is the context?\n• What have you already tried?\n• What specific help are you looking for?`}
                  value={formData.content}
                  onChange={handleChange}
                />
                <span className="char-count">{formData.content.length} characters</span>
              </div>

              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => navigate('/discussions')}>
                  ← Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Publishing...' : 'Publish Discussion'}
                </button>
              </div>
            </form>
          </div>

          {/* Tips sidebar */}
          <aside className="tips-card card">
            <h3>Writing Tips</h3>
            <ul className="tips-list">
              <li>Write a clear, descriptive title</li>
              <li>Include context and background</li>
              <li>Mention what you've already tried</li>
              <li>Add relevant tags to help discovery</li>
              <li>Choose the right category</li>
              <li>Be respectful and constructive</li>
            </ul>
            <div className="preview-box">
              <h4>Live Preview</h4>
              {formData.title && <h5 style={{ color: 'var(--gray-800)', fontSize: '0.95rem', fontWeight: 700 }}>{formData.title}</h5>}
              {formData.category && <span className="badge badge-primary" style={{ marginTop: '0.5rem', display: 'inline-block' }}>{formData.category}</span>}
              {formData.tagsInput && (
                <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                  {formData.tagsInput.split(',').map(t => t.trim()).filter(Boolean).map(tag => (
                    <span key={tag} style={{ fontSize: '0.75rem', background: 'var(--gray-100)', color: 'var(--gray-600)', padding: '2px 8px', borderRadius: '999px' }}>
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
              {formData.content && (
                <p style={{ fontSize: '0.85rem', color: 'var(--gray-600)', marginTop: '0.75rem', lineHeight: 1.6 }}>
                  {formData.content.slice(0, 200)}{formData.content.length > 200 ? '...' : ''}
                </p>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default CreateDiscussionPage;
