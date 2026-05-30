// client/src/pages/DiscussionDetailPage.js
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { discussionAPI, commentAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { formatDistanceToNow } from 'date-fns';
import LoadingSpinner from '../components/common/LoadingSpinner';
import './DiscussionDetailPage.css';

const DiscussionDetailPage = () => {
  const { id } = useParams();
  const { isAuthenticated, user } = useAuth();
  const { joinRoom, leaveRoom, sendMessage, startTyping, stopTyping, on, off } = useSocket();
  const navigate = useNavigate();

  const [discussion, setDiscussion] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Chat state
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [typingUsers, setTypingUsers] = useState([]);
  const [chatVisible, setChatVisible] = useState(true);
  const chatEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const room = `discussion_${id}`;

  // Load discussion and comments
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [discRes, commRes] = await Promise.all([
          discussionAPI.getById(id),
          commentAPI.getByDiscussion(id),
        ]);
        setDiscussion(discRes.data.discussion);
        setComments(commRes.data.comments);
      } catch {
        navigate('/discussions');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, navigate]);

  // Join socket room
  useEffect(() => {
    joinRoom(id);

    const handleNewMessage = (msg) => {
      setChatMessages(prev => [...prev, msg]);
    };
    const handleHistory = (msgs) => {
      setChatMessages(msgs);
    };
    const handleNewComment = (comment) => {
      setComments(prev => [...prev, comment]);
      setDiscussion(d => d ? { ...d, commentsCount: d.commentsCount + 1 } : d);
    };
    const handleTyping = ({ userId: uid, username, isTyping }) => {
      if (uid === user?._id) return;
      setTypingUsers(prev => {
        if (isTyping) {
          return prev.includes(username) ? prev : [...prev, username];
        }
        return prev.filter(u => u !== username);
      });
    };
    const handleVoteUpdate = ({ discussionId, score }) => {
      if (discussionId === id) setDiscussion(d => d ? { ...d, score } : d);
    };

    on('message:new', handleNewMessage);
    on('messages:history', handleHistory);
    on('comment:new', handleNewComment);
    on('typing:user', handleTyping);
    on('discussion:vote', handleVoteUpdate);

    return () => {
      leaveRoom(id);
      off('message:new', handleNewMessage);
      off('messages:history', handleHistory);
      off('comment:new', handleNewComment);
      off('typing:user', handleTyping);
      off('discussion:vote', handleVoteUpdate);
    };
  }, [id, user?._id, joinRoom, leaveRoom, on, off]);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  // Submit comment
  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) return navigate('/login');
    if (!commentText.trim()) return setError('Comment cannot be empty.');
    setSubmitting(true);
    setError('');
    try {
      await commentAPI.add({
        content: commentText,
        discussionId: id,
        parentCommentId: replyTo?._id || null,
      });
      setCommentText('');
      setReplyTo(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post comment.');
    } finally {
      setSubmitting(false);
    }
  };

  // Vote on discussion
  const handleVote = async (type) => {
    if (!isAuthenticated) return navigate('/login');
    try {
      const { data } = await discussionAPI.vote(id, type);
      setDiscussion(d => ({ ...d, score: data.score }));
    } catch {}
  };

  // Send chat message
  const handleSendChat = (e) => {
    e.preventDefault();
    if (!chatInput.trim() || !isAuthenticated) return;
    sendMessage(chatInput.trim(), room, 'discussion');
    setChatInput('');
    stopTyping(room);
  };

  // Typing indicator
  const handleChatInput = (e) => {
    setChatInput(e.target.value);
    if (!isAuthenticated) return;
    startTyping(room);
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => stopTyping(room), 2000);
  };

  // Delete comment
  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await commentAPI.delete(commentId);
      setComments(prev => prev.map(c =>
        c._id === commentId ? { ...c, isDeleted: true, content: '[Comment deleted]' } : c
      ));
    } catch {}
  };

  const getInitials = (name) => name?.slice(0, 2).toUpperCase() || 'U';

  if (loading) return <LoadingSpinner />;
  if (!discussion) return null;

  const topComments = comments.filter(c => !c.parentComment);
  const getReplies = (parentId) => comments.filter(c => c.parentComment?._id === parentId || c.parentComment === parentId);

  return (
    <div className="detail-page">
      <div className="container">
        {/* Breadcrumb */}
        <div className="breadcrumb">
          <Link to="/discussions">Discussions</Link>
          <span>›</span>
          <span>{discussion.category}</span>
          <span>›</span>
          <span className="breadcrumb-current">{discussion.title?.slice(0, 40)}...</span>
        </div>

        <div className="detail-layout">
          {/* Main content */}
          <div className="detail-main">
            {/* Discussion card */}
            <div className="card discussion-full">
              <div className="discussion-full-inner">
                {/* Vote */}
                <div className="vote-col">
                  <button className="vote-btn up" onClick={() => handleVote('up')}>▲</button>
                  <span className={`vote-score ${discussion.score > 0 ? 'positive' : discussion.score < 0 ? 'negative' : ''}`}>
                    {discussion.score}
                  </span>
                  <button className="vote-btn down" onClick={() => handleVote('down')}>▼</button>
                </div>

                {/* Body */}
                <div className="discussion-body">
                  <div className="disc-meta" style={{ marginBottom: '0.75rem' }}>
                    <span className="badge badge-primary">{discussion.category}</span>
                    {discussion.isPinned && <span className="badge badge-warning">Pinned</span>}
                    {discussion.isLocked && <span className="badge badge-gray">Locked</span>}
                    {discussion.tags?.map(tag => <span key={tag} className="tag-chip">#{tag}</span>)}
                  </div>

                  <h1 className="discussion-full-title">{discussion.title}</h1>

                  <div className="author-row">
                    <div className="avatar" style={{ width: 36, height: 36, fontSize: 13 }}>
                      {getInitials(discussion.author?.username)}
                    </div>
                    <div>
                      <Link to={`/profile/${discussion.author?._id}`} className="author-link">
                        {discussion.author?.username}
                      </Link>
                      <span className={`role-badge role-${discussion.author?.role}`}>{discussion.author?.role}</span>
                      <div className="text-xs text-muted">
                        {formatDistanceToNow(new Date(discussion.createdAt), { addSuffix: true })} · Views: {discussion.views} · Comments: {discussion.commentsCount}
                      </div>
                    </div>
                  </div>

                  <div className="discussion-content-text">
                    {discussion.content}
                  </div>
                </div>
              </div>
            </div>

            {/* Comments Section */}
            <div className="card comments-section">
              <h2 className="section-title">Comments ({discussion.commentsCount})</h2>

              {/* Add comment */}
              {!discussion.isLocked ? (
                isAuthenticated ? (
                  <form onSubmit={handleCommentSubmit} className="comment-form">
                    {replyTo && (
                      <div className="reply-banner">
                        Replying to <strong>{replyTo.author?.username}</strong>
                        <button type="button" onClick={() => setReplyTo(null)} className="cancel-reply">✕</button>
                      </div>
                    )}
                    {error && <div className="alert alert-error">{error}</div>}
                    <textarea
                      className="form-control"
                      rows={3}
                      placeholder={replyTo ? `Reply to ${replyTo.author?.username}...` : 'Share your thoughts...'}
                      value={commentText}
                      onChange={e => setCommentText(e.target.value)}
                    />
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                      <button type="submit" className="btn btn-primary" disabled={submitting}>
                        {submitting ? 'Posting...' : 'Post Comment'}
                      </button>
                      {replyTo && (
                        <button type="button" className="btn btn-secondary" onClick={() => setReplyTo(null)}>
                          Cancel
                        </button>
                      )}
                    </div>
                  </form>
                ) : (
                  <div className="alert alert-info">
                    <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Log in</Link> to join the discussion.
                  </div>
                )
              ) : (
                <div className="alert alert-info">This discussion is locked. No new comments allowed.</div>
              )}

              {/* Comments list */}
              <div className="comments-list">
                {topComments.length === 0 ? (
                  <div className="empty-state">
                    <p>No comments yet. Be the first to respond!</p>
                  </div>
                ) : topComments.map(comment => (
                  <CommentCard
                    key={comment._id}
                    comment={comment}
                    replies={getReplies(comment._id)}
                    currentUser={user}
                    isAuthenticated={isAuthenticated}
                    onReply={setReplyTo}
                    onDelete={handleDeleteComment}
                    onVote={async (cId, type) => {
                      try {
                        const { data } = await commentAPI.vote(cId, type);
                        setComments(prev => prev.map(c => c._id === cId ? { ...c, score: data.score } : c));
                      } catch {}
                    }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Chat Sidebar */}
          <aside className="chat-sidebar">
            <div className={`card chat-box ${chatVisible ? '' : 'collapsed'}`}>
              <div className="chat-header" onClick={() => setChatVisible(!chatVisible)}>
                <span>Live Discussion Chat</span>
                <span className="chat-count">{chatMessages.length}</span>
                <span>{chatVisible ? '▾' : '▸'}</span>
              </div>

              {chatVisible && (
                <>
                  <div className="chat-messages">
                    {chatMessages.length === 0 ? (
                      <div className="chat-empty">No messages yet. Start chatting!</div>
                    ) : chatMessages.map((msg, idx) => (
                      <div key={msg._id || idx} className={`chat-msg ${msg.sender?._id === user?._id ? 'own' : ''}`}>
                        <div className="chat-msg-header">
                          <span className="chat-username">{msg.sender?.username || 'User'}</span>
                          <span className="chat-time">
                            {msg.createdAt ? formatDistanceToNow(new Date(msg.createdAt), { addSuffix: true }) : 'just now'}
                          </span>
                        </div>
                        <div className="chat-bubble">{msg.content}</div>
                      </div>
                    ))}
                    {typingUsers.length > 0 && (
                      <div className="typing-indicator">
                        <span>{typingUsers.join(', ')} {typingUsers.length === 1 ? 'is' : 'are'} typing...</span>
                        <div className="typing-dots"><span /><span /><span /></div>
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  {isAuthenticated ? (
                    <form onSubmit={handleSendChat} className="chat-input-form">
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Type a message..."
                        value={chatInput}
                        onChange={handleChatInput}
                        maxLength={500}
                      />
                      <button type="submit" className="btn btn-primary chat-send-btn">Send</button>
                    </form>
                  ) : (
                    <div style={{ padding: '0.75rem', fontSize: '0.8rem', color: 'var(--gray-500)', textAlign: 'center' }}>
                      <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Login</Link> to chat
                    </div>
                  )}
                </>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

// Comment Card Component
const CommentCard = ({ comment, replies, currentUser, isAuthenticated, onReply, onDelete, onVote }) => {
  const getInitials = (name) => name?.slice(0, 2).toUpperCase() || 'U';
  const isOwner = currentUser?._id === comment.author?._id;
  const isMod = ['moderator', 'admin'].includes(currentUser?.role);

  return (
    <div className={`comment-card ${comment.parentComment ? 'reply' : ''}`}>
      <div className="comment-header">
        <div className="avatar" style={{ width: 30, height: 30, fontSize: 11 }}>
          {getInitials(comment.author?.username)}
        </div>
        <div>
          <Link to={`/profile/${comment.author?._id}`} className="author-link" style={{ fontSize: '0.875rem' }}>
            {comment.author?.username}
          </Link>
          <span className="text-xs text-muted" style={{ marginLeft: '0.5rem' }}>
            {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
          </span>
        </div>
        <div className="comment-actions">
          <button className="action-btn" onClick={() => onVote(comment._id, 'up')} title="Upvote">▲</button>
          <span className={`vote-score text-sm ${comment.score > 0 ? 'positive' : comment.score < 0 ? 'negative' : ''}`}>
            {comment.score}
          </span>
          <button className="action-btn" onClick={() => onVote(comment._id, 'down')} title="Downvote">▼</button>
          {isAuthenticated && !comment.isDeleted && (
            <button className="action-btn reply-action" onClick={() => onReply(comment)}>Reply</button>
          )}
          {(isOwner || isMod) && !comment.isDeleted && (
            <button className="action-btn delete-action" onClick={() => onDelete(comment._id)}>Delete</button>
          )}
        </div>
      </div>
      <div className={`comment-text ${comment.isDeleted ? 'deleted' : ''}`}>{comment.content}</div>

      {/* Nested replies */}
      {replies?.length > 0 && (
        <div className="replies-list">
          {replies.map(reply => (
            <CommentCard
              key={reply._id}
              comment={reply}
              replies={[]}
              currentUser={currentUser}
              isAuthenticated={isAuthenticated}
              onReply={onReply}
              onDelete={onDelete}
              onVote={onVote}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default DiscussionDetailPage;
