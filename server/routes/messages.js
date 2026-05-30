// routes/messages.js
const express = require('express');
const router = express.Router();
const { getMessages, saveMessage } = require('../controllers/messageController');
const { protect } = require('../middleware/auth');

router.get('/:room', protect, getMessages);
router.post('/', protect, saveMessage);

module.exports = router;
