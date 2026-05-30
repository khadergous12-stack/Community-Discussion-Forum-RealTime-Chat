// models/Discussion.js - Discussion/Post Schema
const mongoose = require('mongoose');

const DiscussionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters'],
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    content: {
      type: String,
      required: [true, 'Content is required'],
      minlength: [10, 'Content must be at least 10 characters'],
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: [
        'General',
        'Technology',
        'Science',
        'Arts',
        'Sports',
        'Gaming',
        'Education',
        'Career',
        'Health',
        'Off-Topic',
      ],
      default: 'General',
    },
    tags: [
      {
        type: String,
        trim: true,
        maxlength: 30,
      },
    ],
    // Voting system
    upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    downvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    score: { type: Number, default: 0 },
    // Metadata
    views: { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0 },
    isPinned: { type: Boolean, default: false },
    isLocked: { type: Boolean, default: false },
    isFlagged: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Text index for search
DiscussionSchema.index({ title: 'text', content: 'text', tags: 'text' });
DiscussionSchema.index({ category: 1, createdAt: -1 });
DiscussionSchema.index({ author: 1 });

module.exports = mongoose.model('Discussion', DiscussionSchema);
