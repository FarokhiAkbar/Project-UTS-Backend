const express = require('express');
const router = express.Router();
const { createCourse, getCourses } = require('../controllers/courseController');
const { protect } = require('../middleware/authMiddleware');

// Endpoint Public
router.get('/', getCourses);

// Endpoint Protected (Harus Login)
router.post('/', protect, createCourse);

module.exports = router;