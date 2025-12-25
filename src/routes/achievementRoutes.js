// routes/achievementRoutes.js
const express = require('express');
const router = express.Router();
const { getUserAchievements } = require('../controllers/achievementController');
const { protect } = require('../middleware/authMiddleware');

// Get user achievements
router.get('/', protect, getUserAchievements);

// We don't expose create achievement publicly - it should be triggered by system events
// Example: after course completion, milestone reached, etc.

module.exports = router;