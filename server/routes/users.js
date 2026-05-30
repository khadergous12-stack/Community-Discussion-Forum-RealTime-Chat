// routes/users.js
const express = require('express');
const router = express.Router();
const { getUserProfile, updateProfile, getOnlineUsers } = require('../controllers/userController');
const { protect } = require('../middleware/auth');

router.get('/online', getOnlineUsers);
router.get('/:id', getUserProfile);
router.put('/profile', protect, updateProfile);

module.exports = router;
