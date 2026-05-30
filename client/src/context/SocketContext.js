// client/src/context/SocketContext.js - Socket.IO Connection Management
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

export const SocketProvider = ({ children }) => {
  const { token, isAuthenticated } = useAuth();
  const socketRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);

  useEffect(() => {
    // Create socket connection
    const socket = io(SOCKET_URL, {
      auth: { token: token || '' },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('✅ Socket connected:', socket.id);
      setIsConnected(true);
    });

    socket.on('disconnect', () => {
      console.log('❌ Socket disconnected');
      setIsConnected(false);
    });

    socket.on('users:online', (users) => {
      setOnlineUsers(users);
    });

    socket.on('connect_error', (err) => {
      console.error('Socket connection error:', err.message);
    });

    return () => {
      socket.close();
    };
  }, [token]);

  // Helper: join a discussion room
  const joinRoom = (discussionId) => {
    socketRef.current?.emit('room:join', discussionId);
  };

  // Helper: leave a discussion room
  const leaveRoom = (discussionId) => {
    socketRef.current?.emit('room:leave', discussionId);
  };

  // Helper: send a message
  const sendMessage = (content, room, roomType = 'discussion') => {
    socketRef.current?.emit('message:send', { content, room, roomType });
  };

  // Helper: emit typing start
  const startTyping = (room) => {
    socketRef.current?.emit('typing:start', { room });
  };

  // Helper: emit typing stop
  const stopTyping = (room) => {
    socketRef.current?.emit('typing:stop', { room });
  };

  // Helper: subscribe to an event
  const on = (event, callback) => {
    socketRef.current?.on(event, callback);
  };

  // Helper: unsubscribe from event
  const off = (event, callback) => {
    socketRef.current?.off(event, callback);
  };

  return (
    <SocketContext.Provider
      value={{
        socket: socketRef.current,
        isConnected,
        onlineUsers,
        joinRoom,
        leaveRoom,
        sendMessage,
        startTyping,
        stopTyping,
        on,
        off,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) throw new Error('useSocket must be used within SocketProvider');
  return context;
};
