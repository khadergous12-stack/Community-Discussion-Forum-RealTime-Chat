// routes/comments.js
const express = require('express');
const router = express.Router();
const {
  getComments,
  addComment,
  updateComment,
  deleteComment,
  voteComment,
} = require('../controllers/commentController');
const { protect } = require('../middleware/auth');

router.get('/:discussionId', getComments);
router.post('/', protect, addComment);
router.put('/:id', protect, updateComment);
router.delete('/:id', protect, deleteComment);
router.post('/:id/vote', protect, voteComment);

module.exports = router;
