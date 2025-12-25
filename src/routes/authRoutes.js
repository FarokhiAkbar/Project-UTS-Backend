const express = require('express');
const router = express.Router();
const { 
  register, 
  login, 
  getProfile,
  sendVerificationCode,
  verifyPhone,
  updateProfile
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// Public routes
router.post('/register', register);
router.post('/login', login);

// Protected routes
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.post('/send-verification', protect, sendVerificationCode);
router.post('/verify-phone', protect, verifyPhone);

module.exports = router;