// controllers/commentController.js - Comment CRUD
const Comment = require('../models/Comment');
const Discussion = require('../models/Discussion');
const User = require('../models/User');
const Notification = require('../models/Notification');

// @desc    Get comments for a discussion
// @route   GET /api/comments/:discussionId
// @access  Public
const getComments = async (req, res) => {
  try {
    const { discussionId } = req.params;
    const { page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const [comments, total] = await Promise.all([
      Comment.find({ discussion: discussionId, isDeleted: false })
        .populate('author', 'username avatar role reputation')
        .populate('parentComment', '_id author')
        .sort({ createdAt: 1 })
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      Comment.countDocuments({ discussion: discussionId, isDeleted: false }),
    ]);

    res.status(200).json({
      success: true,
      comments,
      pagination: { page: Number(page), total, pages: Math.ceil(total / Number(limit)) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching comments.' });
  }
};

// @desc    Add a comment to a discussion
// @route   POST /api/comments
// @access  Private
const addComment = async (req, res) => {
  try {
    const { content, discussionId, parentCommentId } = req.body;

    const discussion = await Discussion.findById(discussionId).populate('author');
    if (!discussion) {
      return res.status(404).json({ success: false, message: 'Discussion not found.' });
    }

    if (discussion.isLocked) {
      return res.status(403).json({ success: false, message: 'This discussion is locked.' });
    }

    const comment = await Comment.create({
      content,
      author: req.user._id,
      discussion: discussionId,
      parentComment: parentCommentId || null,
    });

    // Increment discussion comment count
    await Discussion.findByIdAndUpdate(discussionId, { $inc: { commentsCount: 1 } });
    // Increment user comment count
    await User.findByIdAndUpdate(req.user._id, { $inc: { commentsCount: 1, reputation: 2 } });

    await comment.populate('author', 'username avatar role reputation');

    // Notify discussion author (if not self-commenting)
    if (discussion.author._id.toString() !== req.user._id.toString()) {
      const notification = await Notification.create({
        recipient: discussion.author._id,
        sender: req.user._id,
        type: 'comment',
        message: `${req.user.username} commented on your discussion: "${discussion.title}"`,
        discussion: discussionId,
        comment: comment._id,
        link: `/discussions/${discussionId}`,
      });

      // Emit notification in real-time
      req.io
        .to(`user_${discussion.author._id}`)
        .emit('notification:new', notification);
    }

    // If it's a reply, notify the parent comment author
    if (parentCommentId) {
      const parentComment = await Comment.findById(parentCommentId).populate('author');
      if (
        parentComment &&
        parentComment.author._id.toString() !== req.user._id.toString()
      ) {
        await Notification.create({
          recipient: parentComment.author._id,
          sender: req.user._id,
          type: 'reply',
          message: `${req.user.username} replied to your comment.`,
          discussion: discussionId,
          comment: comment._id,
          link: `/discussions/${discussionId}`,
        });
      }
    }

    // Broadcast new comment to everyone in the discussion room
    req.io.to(`discussion_${discussionId}`).emit('comment:new', comment);

    res.status(201).json({ success: true, message: 'Comment added!', comment });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error adding comment.' });
  }
};

// @desc    Update a comment
// @route   PUT /api/comments/:id
// @access  Private (author only)
const updateComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ success: false, message: 'Comment not found.' });

    if (comment.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    comment.content = req.body.content;
    await comment.save();
    await comment.populate('author', 'username avatar role');

    req.io.to(`discussion_${comment.discussion}`).emit('comment:updated', comment);

    res.status(200).json({ success: true, comment });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating comment.' });
  }
};

// @desc    Delete a comment
// @route   DELETE /api/comments/:id
// @access  Private (author or mod)
const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ success: false, message: 'Comment not found.' });

    if (
      comment.author.toString() !== req.user._id.toString() &&
      !['moderator', 'admin'].includes(req.user.role)
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    // Soft delete
    comment.isDeleted = true;
    comment.content = '[Comment deleted]';
    await comment.save();

    await Discussion.findByIdAndUpdate(comment.discussion, { $inc: { commentsCount: -1 } });

    req.io.to(`discussion_${comment.discussion}`).emit('comment:deleted', { commentId: comment._id });

    res.status(200).json({ success: true, message: 'Comment deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error deleting comment.' });
  }
};

// @desc    Vote on a comment
// @route   POST /api/comments/:id/vote
// @access  Private
const voteComment = async (req, res) => {
  try {
    const { voteType } = req.body;
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ success: false, message: 'Comment not found.' });

    const userId = req.user._id;
    comment.upvotes = comment.upvotes.filter((id) => id.toString() !== userId.toString());
    comment.downvotes = comment.downvotes.filter((id) => id.toString() !== userId.toString());

    if (voteType === 'up') comment.upvotes.push(userId);
    else if (voteType === 'down') comment.downvotes.push(userId);

    comment.score = comment.upvotes.length - comment.downvotes.length;
    await comment.save({ validateBeforeSave: false });

    res.status(200).json({ success: true, score: comment.score });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error voting on comment.' });
  }
};

module.exports = { getComments, addComment, updateComment, deleteComment, voteComment };
