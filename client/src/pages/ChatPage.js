// client/src/pages/ChatPage.js
import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { formatDistanceToNow } from 'date-fns';
import './ChatPage.css';

const CHANNELS = [
  { id: 'general_chat', name: 'general', icon: '#', description: 'General community chat' },
  { id: 'tech_chat', name: 'technology', icon: '#', description: 'Tech discussions' },
  { id: 'help_chat', name: 'help', icon: '#', description: 'Get help from the community' },
  { id: 'off_topic_chat', name: 'off-topic', icon: '#', description: 'Random conversations' },
];

const ChatPage = () => {
  const { room: roomParam } = useParams();
  const { user, isAuthenticated } = useAuth();
  const { socket, onlineUsers, isConnected, sendMessage, startTyping, stopTyping, on, off } = useSocket();

  const [activeChannel, setActiveChannel] = useState(CHANNELS[0]);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [typingUsers, setTypingUsers] = useState([]);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const inputRef = useRef(null);

  // Join channel
  useEffect(() => {
    if (!socket) return;

    // Join the general chat room via socket event
    socket.emit('general:join');
    socket.emit('room:join', activeChannel.id.replace('_chat', ''));

    const handleHistory = (msgs) => setMessages(msgs);
    const handleNewMsg = (msg) => setMessages(prev => [...prev, msg]);
    const handleTyping = ({ userId: uid, username, isTyping }) => {
      if (uid === user?._id) return;
      setTypingUsers(prev =>
        isTyping
          ? prev.includes(username) ? prev : [...prev, username]
          : prev.filter(u => u !== username)
      );
    };

    on('messages:history', handleHistory);
    on('message:new', handleNewMsg);
    on('typing:user', handleTyping);

    return () => {
      off('messages:history', handleHistory);
      off('message:new', handleNewMsg);
      off('typing:user', handleTyping);
    };
  }, [socket, activeChannel, user?._id, on, off]);

  // Auto scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e) => {
    e?.preventDefault();
    if (!inputText.trim() || !isAuthenticated) return;
    sendMessage(inputText.trim(), activeChannel.id, 'general');
    setInputText('');
    stopTyping(activeChannel.id);
    inputRef.current?.focus();
  };

  const handleInput = (e) => {
    setInputText(e.target.value);
    if (!isAuthenticated) return;
    startTyping(activeChannel.id);
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => stopTyping(activeChannel.id), 2000);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const switchChannel = (channel) => {
    if (channel.id === activeChannel.id) return;
    setMessages([]);
    setTypingUsers([]);
    setActiveChannel(channel);
  };

  const getInitials = (name) => name?.slice(0, 2).toUpperCase() || 'U';
  const isOwn = (msg) => msg.sender?._id === user?._id || msg.sender === user?._id;

  // Group consecutive messages by same sender
  const groupedMessages = messages.reduce((acc, msg, i) => {
    const prev = messages[i - 1];
    const sameAuthor = prev && (prev.sender?._id || prev.sender) === (msg.sender?._id || msg.sender);
    const timeDiff = prev ? new Date(msg.createdAt) - new Date(prev.createdAt) : Infinity;
    msg._grouped = sameAuthor && timeDiff < 60000;
    acc.push(msg);
    return acc;
  }, []);

  return (
    <div className="chat-page">
      {/* Left: Channel list */}
      <div className="channels-panel">
        <div className="channels-header">
          <h2>Community Chat</h2>
          <div className={`status-pill ${isConnected ? 'connected' : 'disconnected'}`}>
            <span className="dot" />
            {isConnected ? 'Live' : 'Offline'}
          </div>
        </div>

        <div className="channel-section-label">Channels</div>
        {CHANNELS.map(ch => (
          <button
            key={ch.id}
            className={`channel-item ${activeChannel.id === ch.id ? 'active' : ''}`}
            onClick={() => switchChannel(ch)}
          >
            <span className="ch-icon">{ch.icon}</span>
            <div className="ch-info">
              <span className="ch-name">#{ch.name}</span>
              <span className="ch-desc">{ch.description}</span>
            </div>
          </button>
        ))}

        <div className="channel-section-label" style={{ marginTop: '1.5rem' }}>Online — {onlineUsers.length}</div>
        <div className="online-users-list">
          {onlineUsers.slice(0, 15).map((u, i) => (
            <div key={u.userId || i} className="online-user">
              <div style={{ position: 'relative' }}>
                <div className="avatar" style={{ width: 30, height: 30, fontSize: 11 }}>
                  {getInitials(u.username)}
                </div>
                <span className="online-badge" />
              </div>
              <span className="online-username">{u.username}</span>
            </div>
          ))}
          {onlineUsers.length === 0 && (
            <p style={{ fontSize: '0.8rem', color: 'var(--gray-400)', padding: '0.5rem 0' }}>
              No users online
            </p>
          )}
        </div>

        <div style={{ marginTop: 'auto', padding: '1rem 0' }}>
          <Link to="/discussions" className="btn btn-secondary w-full" style={{ justifyContent: 'center', fontSize: '0.8rem' }}>
            ← Back to Discussions
          </Link>
        </div>
      </div>

      {/* Main: Chat area */}
      <div className="chat-main">
        {/* Chat header */}
        <div className="chat-main-header">
          <div>
            <h3>{activeChannel.icon} #{activeChannel.name}</h3>
            <p>{activeChannel.description}</p>
          </div>
          <div className="header-stats" style={{ color: 'var(--gray-500)', fontSize: '0.875rem', display: 'flex', gap: '1rem' }}>
            <span>Messages: {messages.length}</span>
            <span>Online: {onlineUsers.length}</span>
          </div>
        </div>

        {/* Messages */}
        <div className="messages-area">
          {messages.length === 0 && (
            <div className="chat-welcome">
              <div className="welcome-emoji">{activeChannel.icon}</div>
              <h3>Welcome to #{activeChannel.name}</h3>
              <p>{activeChannel.description}</p>
              <p style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: 'var(--gray-400)' }}>
                This is the beginning of the conversation.
              </p>
            </div>
          )}

          {groupedMessages.map((msg, idx) => (
            <div key={msg._id || idx} className={`message-row ${isOwn(msg) ? 'own' : ''} ${msg._grouped ? 'grouped' : ''}`}>
              {!msg._grouped && (
                <div className="avatar" style={{ width: 36, height: 36, fontSize: 13, flexShrink: 0 }}>
                  {getInitials(msg.sender?.username)}
                </div>
              )}
              {msg._grouped && <div style={{ width: 36, flexShrink: 0 }} />}

              <div className="message-content">
                {!msg._grouped && (
                  <div className="message-meta">
                    <span className="msg-username" style={{ color: isOwn(msg) ? 'var(--primary)' : 'var(--gray-700)' }}>
                      {msg.sender?.username || 'User'}
                      {isOwn(msg) && <span style={{ color: 'var(--gray-400)', fontWeight: 400, marginLeft: '0.3rem' }}>(you)</span>}
                    </span>
                    <span className="msg-time">
                      {msg.createdAt
                        ? formatDistanceToNow(new Date(msg.createdAt), { addSuffix: true })
                        : 'just now'}
                    </span>
                  </div>
                )}
                <div className={`message-bubble ${isOwn(msg) ? 'own-bubble' : ''}`}>
                  {msg.content}
                </div>
              </div>
            </div>
          ))}

          {typingUsers.length > 0 && (
            <div className="typing-row">
              <div className="typing-indicator-chat">
                <span>{typingUsers.join(', ')} {typingUsers.length === 1 ? 'is' : 'are'} typing</span>
                <div className="typing-dots">
                  <span /><span /><span />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input area */}
        <div className="chat-input-area">
          {!isAuthenticated ? (
            <div className="login-prompt">
              <span>You need to be logged in to chat.</span>
              <Link to="/login" className="btn btn-primary btn-sm">Login</Link>
            </div>
          ) : (
            <div className="input-wrapper">
              <div className="user-avatar-mini">
                <div className="avatar" style={{ width: 32, height: 32, fontSize: 11 }}>
                  {getInitials(user?.username)}
                </div>
              </div>
              <textarea
                ref={inputRef}
                className="chat-textarea"
                placeholder={`Message #${activeChannel.name}... (Enter to send, Shift+Enter for new line)`}
                value={inputText}
                onChange={handleInput}
                onKeyDown={handleKeyDown}
                rows={1}
                maxLength={2000}
              />
              <button
                className="send-btn btn btn-primary"
                onClick={handleSend}
                disabled={!inputText.trim()}
              >
                Send
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
