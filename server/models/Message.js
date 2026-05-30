// models/Message.js - Real-Time Chat Message Schema
const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema(
  {
    content: {
      type: String,
      required: [true, 'Message content is required'],
      maxlength: [2000, 'Message cannot exceed 2000 characters'],
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // Room can be a discussion ID (public chat) or a DM room key
    room: {
      type: String,
      required: true, // e.g. "discussion_<id>" or "dm_<userId1>_<userId2>"
    },
    roomType: {
      type: String,
      enum: ['discussion', 'dm', 'general'],
      default: 'discussion',
    },
    // For DMs, track the recipient
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    isRead: { type: Boolean, default: false },
    messageType: {
      type: String,
      enum: ['text', 'image', 'system'],
      default: 'text',
    },
  },
  { timestamps: true }
);

MessageSchema.index({ room: 1, createdAt: 1 });
MessageSchema.index({ sender: 1 });

module.exports = mongoose.model('Message', MessageSchema);
