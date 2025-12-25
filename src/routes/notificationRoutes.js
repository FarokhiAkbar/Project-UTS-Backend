// routes/notificationRoutes.js
const express = require('express');
const router = express.Router();
const { getUserNotifications, markNotificationAsRead } = require('../controllers/notificationController');
const { protect } = require('../middleware/authMiddleware');

// Get user notifications
router.get('/', protect, getUserNotifications);

// Mark notification as read
router.patch('/:notificationId/read', protect, markNotificationAsRead);

// We don't expose create notification publicly - it should be triggered by system events
// Example: new message, course update, achievement unlocked, etc.

module.exports = router;