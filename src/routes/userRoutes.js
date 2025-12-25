// routes/userRoutes.js
const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, getUserCourses } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.get('/courses', protect, getUserCourses);

module.exports = router;