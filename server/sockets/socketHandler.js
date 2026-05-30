// sockets/socketHandler.js - Real-Time Socket.IO Event Handlers
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Message = require('../models/Message');

// Track online users: Map<socketId, {userId, username, avatar, room}>
const onlineUsers = new Map();

const socketHandler = (io) => {
  // ─── Authentication Middleware ──────────────────────────
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.query.token;
      if (!token) {
        // Allow unauthenticated for read-only viewing
        socket.userId = null;
        return next();
      }
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
      const user = await User.findById(decoded.id).select('username avatar role');
      if (!user) return next(new Error('User not found'));
      socket.userId = user._id.toString();
      socket.username = user.username;
      socket.userAvatar = user.avatar;
      next();
    } catch (err) {
      socket.userId = null;
      next(); // Still allow connection, just unauthenticated
    }
  });

  io.on('connection', async (socket) => {
    console.log(`🔌 Socket connected: ${socket.id} | User: ${socket.username || 'Guest'}`);

    // ─── Join User's Personal Room (for notifications) ──
    if (socket.userId) {
      socket.join(`user_${socket.userId}`);

      // Update online status in DB
      await User.findByIdAndUpdate(socket.userId, { isOnline: true, lastSeen: new Date() });

      // Add to online users map
      onlineUsers.set(socket.id, {
        userId: socket.userId,
        username: socket.username,
        avatar: socket.userAvatar,
        room: null,
      });

      // Broadcast updated online users list
      io.emit('users:online', Array.from(onlineUsers.values()));
    }

    // ─── Join Discussion Room ────────────────────────────
    socket.on('room:join', async (discussionId) => {
      const roomName = `discussion_${discussionId}`;
      socket.join(roomName);

      // Update user's current room in map
      if (socket.userId && onlineUsers.has(socket.id)) {
        onlineUsers.get(socket.id).room = roomName;
      }

      console.log(`📢 ${socket.username || 'Guest'} joined room: ${roomName}`);

      // Announce to room
      socket.to(roomName).emit('room:user_joined', {
        userId: socket.userId,
        username: socket.username || 'A user',
        message: `${socket.username || 'A user'} joined the discussion`,
      });

      // Send last 50 messages for this room
      try {
        const messages = await Message.find({ room: roomName })
          .populate('sender', 'username avatar role')
          .sort({ createdAt: -1 })
          .limit(50)
          .lean();
        socket.emit('messages:history', messages.reverse());
      } catch (err) {
        console.error('Error fetching message history:', err);
      }
    });

    // ─── Leave Discussion Room ───────────────────────────
    socket.on('room:leave', (discussionId) => {
      const roomName = `discussion_${discussionId}`;
      socket.leave(roomName);

      socket.to(roomName).emit('room:user_left', {
        userId: socket.userId,
        username: socket.username || 'A user',
      });
    });

    // ─── Send Chat Message ───────────────────────────────
    socket.on('message:send', async (data) => {
      if (!socket.userId) {
        return socket.emit('error', { message: 'You must be logged in to send messages.' });
      }

      const { content, room, roomType } = data;

      if (!content || !content.trim()) return;
      if (content.length > 2000) {
        return socket.emit('error', { message: 'Message too long (max 2000 chars).' });
      }

      try {
        // Save message to DB
        const message = await Message.create({
          content: content.trim(),
          sender: socket.userId,
          room,
          roomType: roomType || 'discussion',
        });

        await message.populate('sender', 'username avatar role');

        // Broadcast to everyone in the room (including sender)
        io.to(room).emit('message:new', {
          _id: message._id,
          content: message.content,
          sender: message.sender,
          room: message.room,
          createdAt: message.createdAt,
        });
      } catch (err) {
        console.error('Error saving message:', err);
        socket.emit('error', { message: 'Failed to send message.' });
      }
    });

    // ─── Typing Indicator ───────────────────────────────
    socket.on('typing:start', ({ room }) => {
      socket.to(room).emit('typing:user', {
        userId: socket.userId,
        username: socket.username,
        isTyping: true,
      });
    });

    socket.on('typing:stop', ({ room }) => {
      socket.to(room).emit('typing:user', {
        userId: socket.userId,
        username: socket.username,
        isTyping: false,
      });
    });

    // ─── General Chat Room ───────────────────────────────
    socket.on('general:join', async () => {
      const roomName = 'general_chat';
      socket.join(roomName);

      try {
        const messages = await Message.find({ room: roomName })
          .populate('sender', 'username avatar role')
          .sort({ createdAt: -1 })
          .limit(50)
          .lean();
        socket.emit('messages:history', messages.reverse());
      } catch (err) {
        console.error('Error loading general chat:', err);
      }
    });

    // ─── Disconnect ──────────────────────────────────────
    socket.on('disconnect', async () => {
      console.log(`❌ Socket disconnected: ${socket.id} | User: ${socket.username || 'Guest'}`);

      if (socket.userId) {
        // Update online status in DB
        await User.findByIdAndUpdate(socket.userId, {
          isOnline: false,
          lastSeen: new Date(),
        });

        // Remove from online users map
        onlineUsers.delete(socket.id);

        // Broadcast updated list
        io.emit('users:online', Array.from(onlineUsers.values()));
      }
    });
  });
};

module.exports = socketHandler;
