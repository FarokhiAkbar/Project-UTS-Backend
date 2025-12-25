// routes/reviewRoutes.js
const express = require('express');
const router = express.Router();
const { 
  createReview, 
  getCourseReviews,
  likeReview,
  unlikeReview,
  getCourseRating
} = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');

// Public routes
router.get('/:courseId', getCourseReviews);
router.get('/:courseId/rating', getCourseRating);

// Protected routes (require authentication)
router.post('/:courseId', protect, createReview);
router.post('/:reviewId/like', protect, likeReview);
router.delete('/:reviewId/like', protect, unlikeReview);

module.exports = router;