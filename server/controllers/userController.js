// controllers/userController.js - User profile operations
const User = require('../models/User');
const Discussion = require('../models/Discussion');
const Comment = require('../models/Comment');

// @desc    Get user profile by ID
// @route   GET /api/users/:id
// @access  Public
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    // Get user's recent discussions
    const discussions = await Discussion.find({ author: user._id })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('title category score views createdAt');

    res.status(200).json({ success: true, user, recentDiscussions: discussions });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching profile.' });
  }
};

// @desc    Update current user's profile
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = async (req, res) => {
  try {
    const { username, bio, avatar } = req.body;

    // Check username uniqueness if changing it
    if (username && username !== req.user.username) {
      const exists = await User.findOne({ username });
      if (exists) {
        return res.status(400).json({ success: false, message: 'Username already taken.' });
      }
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { username, bio, avatar },
      { new: true, runValidators: true }
    ).select('-password');

    res.status(200).json({ success: true, user: updatedUser });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating profile.' });
  }
};

// @desc    Get online users
// @route   GET /api/users/online
// @access  Public
const getOnlineUsers = async (req, res) => {
  try {
    const onlineUsers = await User.find({ isOnline: true })
      .select('username avatar role')
      .limit(20);
    res.status(200).json({ success: true, users: onlineUsers });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching online users.' });
  }
};

module.exports = { getUserProfile, updateProfile, getOnlineUsers };
