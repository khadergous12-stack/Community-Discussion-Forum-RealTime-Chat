// controllers/messageController.js - Chat Message Operations
const Message = require('../models/Message');

// @desc    Get messages for a room (discussion chat or DM)
// @route   GET /api/messages/:room
// @access  Private
const getMessages = async (req, res) => {
  try {
    const { room } = req.params;
    const { page = 1, limit = 50 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const messages = await Message.find({ room })
      .populate('sender', 'username avatar role')
      .sort({ createdAt: -1 }) // newest first, reverse on frontend
      .skip(skip)
      .limit(Number(limit))
      .lean();

    res.status(200).json({
      success: true,
      messages: messages.reverse(), // return in chronological order
      page: Number(page),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching messages.' });
  }
};

// @desc    Save a message (called by Socket.IO handler)
// @route   POST /api/messages
// @access  Private
const saveMessage = async (req, res) => {
  try {
    const { content, room, roomType, recipientId } = req.body;

    const message = await Message.create({
      content,
      sender: req.user._id,
      room,
      roomType: roomType || 'discussion',
      recipient: recipientId || null,
    });

    await message.populate('sender', 'username avatar role');

    res.status(201).json({ success: true, message });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error saving message.' });
  }
};

module.exports = { getMessages, saveMessage };
