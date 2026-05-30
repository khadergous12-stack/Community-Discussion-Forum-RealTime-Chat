// controllers/discussionController.js - Discussion CRUD Operations
const Discussion = require('../models/Discussion');
const Comment = require('../models/Comment');
const User = require('../models/User');
const Notification = require('../models/Notification');

// @desc    Get all discussions (with pagination, filters, search)
// @route   GET /api/discussions
// @access  Public
const getDiscussions = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      category,
      tag,
      search,
      sort = '-createdAt',
    } = req.query;

    const query = {};

    if (category && category !== 'All') query.category = category;
    if (tag) query.tags = { $in: [tag] };
    if (search) {
      query.$text = { $search: search };
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [discussions, total] = await Promise.all([
      Discussion.find(query)
        .populate('author', 'username avatar role reputation')
        .sort(sort)
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      Discussion.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      discussions,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching discussions.' });
  }
};

// @desc    Get single discussion by ID
// @route   GET /api/discussions/:id
// @access  Public
const getDiscussion = async (req, res) => {
  try {
    const discussion = await Discussion.findById(req.params.id)
      .populate('author', 'username avatar role reputation bio');

    if (!discussion) {
      return res.status(404).json({ success: false, message: 'Discussion not found.' });
    }

    // Increment view count
    discussion.views += 1;
    await discussion.save({ validateBeforeSave: false });

    res.status(200).json({ success: true, discussion });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching discussion.' });
  }
};

// @desc    Create new discussion
// @route   POST /api/discussions
// @access  Private
const createDiscussion = async (req, res) => {
  try {
    const { title, content, category, tags } = req.body;

    const discussion = await Discussion.create({
      title,
      content,
      category: category || 'General',
      tags: tags || [],
      author: req.user._id,
    });

    // Increment user's discussion count
    await User.findByIdAndUpdate(req.user._id, {
      $inc: { discussionsCount: 1 },
    });

    // Populate author for response
    await discussion.populate('author', 'username avatar role');

    // Emit real-time event to all clients
    req.io.emit('discussion:new', discussion);

    res.status(201).json({
      success: true,
      message: 'Discussion created successfully!',
      discussion,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join('. ') });
    }
    res.status(500).json({ success: false, message: 'Error creating discussion.' });
  }
};

// @desc    Update discussion
// @route   PUT /api/discussions/:id
// @access  Private (author or moderator)
const updateDiscussion = async (req, res) => {
  try {
    let discussion = await Discussion.findById(req.params.id);

    if (!discussion) {
      return res.status(404).json({ success: false, message: 'Discussion not found.' });
    }

    // Check ownership
    if (
      discussion.author.toString() !== req.user._id.toString() &&
      !['moderator', 'admin'].includes(req.user.role)
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this discussion.' });
    }

    const { title, content, category, tags } = req.body;

    discussion = await Discussion.findByIdAndUpdate(
      req.params.id,
      { title, content, category, tags },
      { new: true, runValidators: true }
    ).populate('author', 'username avatar role');

    res.status(200).json({ success: true, message: 'Discussion updated.', discussion });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating discussion.' });
  }
};

// @desc    Delete discussion
// @route   DELETE /api/discussions/:id
// @access  Private (author or moderator)
const deleteDiscussion = async (req, res) => {
  try {
    const discussion = await Discussion.findById(req.params.id);

    if (!discussion) {
      return res.status(404).json({ success: false, message: 'Discussion not found.' });
    }

    if (
      discussion.author.toString() !== req.user._id.toString() &&
      !['moderator', 'admin'].includes(req.user.role)
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this discussion.' });
    }

    await Discussion.findByIdAndDelete(req.params.id);
    // Delete associated comments
    await Comment.deleteMany({ discussion: req.params.id });

    // Update user stats
    await User.findByIdAndUpdate(req.user._id, {
      $inc: { discussionsCount: -1 },
    });

    res.status(200).json({ success: true, message: 'Discussion deleted successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error deleting discussion.' });
  }
};

// @desc    Vote on a discussion (upvote/downvote)
// @route   POST /api/discussions/:id/vote
// @access  Private
const voteDiscussion = async (req, res) => {
  try {
    const { voteType } = req.body; // 'up' or 'down'
    const discussion = await Discussion.findById(req.params.id);

    if (!discussion) {
      return res.status(404).json({ success: false, message: 'Discussion not found.' });
    }

    const userId = req.user._id;
    const hasUpvoted = discussion.upvotes.includes(userId);
    const hasDownvoted = discussion.downvotes.includes(userId);

    // Remove existing votes first
    discussion.upvotes = discussion.upvotes.filter((id) => id.toString() !== userId.toString());
    discussion.downvotes = discussion.downvotes.filter((id) => id.toString() !== userId.toString());

    if (voteType === 'up' && !hasUpvoted) {
      discussion.upvotes.push(userId);
    } else if (voteType === 'down' && !hasDownvoted) {
      discussion.downvotes.push(userId);
    }

    discussion.score = discussion.upvotes.length - discussion.downvotes.length;
    await discussion.save({ validateBeforeSave: false });

    // Emit updated score
    req.io.to(`discussion_${req.params.id}`).emit('discussion:vote', {
      discussionId: req.params.id,
      score: discussion.score,
    });

    res.status(200).json({
      success: true,
      score: discussion.score,
      upvotes: discussion.upvotes.length,
      downvotes: discussion.downvotes.length,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error voting on discussion.' });
  }
};

module.exports = {
  getDiscussions,
  getDiscussion,
  createDiscussion,
  updateDiscussion,
  deleteDiscussion,
  voteDiscussion,
};
