// controllers/reviewController.js
const { Review, ReviewLike, Course, User } = require('../models');

// Create a review for a course
exports.createReview = async (req, res) => {
  try {
    const { comment, rating } = req.body;
    const { courseId } = req.params;
    const userId = req.user.id;

    // Cek apakah user sudah pernah mereview course ini
    const existingReview = await Review.findOne({ 
      where: { userId, courseId } 
    });

    if (existingReview) {
      return res.status(400).json({ 
        message: 'Anda sudah pernah memberikan ulasan untuk kursus ini' 
      });
    }

    // Cek apakah course ada
    const course = await Course.findByPk(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course tidak ditemukan' });
    }

    // Create review
    const review = await Review.create({
      comment,
      rating,
      courseId,
      userId
    });

    // Include user data
    const reviewWithUser = await Review.findByPk(review.id, {
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'name', 'email']
      }]
    });

    res.status(201).json({
      success: true,
      data: reviewWithUser
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all reviews for a course
exports.getCourseReviews = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user?.id || null; // Opsional, untuk menandai review yang disukai user

    const course = await Course.findByPk(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course tidak ditemukan' });
    }

    // Ambil semua review untuk course ini
    let reviews = await Review.findAll({
      where: { courseId },
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'name']
      }],
      order: [['createdAt', 'DESC']]
    });

    // Jika user login, cek review mana yang disukai user
    if (userId) {
      reviews = await Promise.all(reviews.map(async (review) => {
        const isLiked = await ReviewLike.findOne({
          where: { reviewId: review.id, userId }
        });
        
        const likes = await ReviewLike.count({
          where: { reviewId: review.id }
        });
        
        return {
          ...review.toJSON(),
          isLiked: !!isLiked,
          likes
        };
      }));
    } else {
      // Jika tidak login, berikan data likes saja
      reviews = await Promise.all(reviews.map(async (review) => {
        const likes = await ReviewLike.count({
          where: { reviewId: review.id }
        });
        
        return {
          ...review.toJSON(),
          isLiked: false,
          likes
        };
      }));
    }

    res.status(200).json({
      success: true,
      data: reviews
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Like a review
exports.likeReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const userId = req.user.id;

    // Cek apakah review ada
    const review = await Review.findByPk(reviewId);
    if (!review) {
      return res.status(404).json({ message: 'Review tidak ditemukan' });
    }

    // Cek apakah user sudah pernah menyukai review ini
    const existingLike = await ReviewLike.findOne({
      where: { reviewId, userId }
    });

    if (existingLike) {
      return res.status(400).json({ 
        message: 'Anda sudah menyukai review ini' 
      });
    }

    // Create like
    await ReviewLike.create({
      reviewId,
      userId
    });

    // Hitung total likes
    const likesCount = await ReviewLike.count({
      where: { reviewId }
    });

    res.status(200).json({
      success: true,
      data: { likes: likesCount }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Unlike a review
exports.unlikeReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const userId = req.user.id;

    // Cek apakah review ada
    const review = await Review.findByPk(reviewId);
    if (!review) {
      return res.status(404).json({ message: 'Review tidak ditemukan' });
    }

    // Cek apakah user sudah pernah menyukai review ini
    const existingLike = await ReviewLike.findOne({
      where: { reviewId, userId }
    });

    if (!existingLike) {
      return res.status(400).json({ 
        message: 'Anda belum menyukai review ini' 
      });
    }

    // Hapus like
    await existingLike.destroy();

    // Hitung total likes
    const likesCount = await ReviewLike.count({
      where: { reviewId }
    });

    res.status(200).json({
      success: true,
      data: { likes: likesCount }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get average rating for a course
exports.getCourseRating = async (req, res) => {
  try {
    const { courseId } = req.params;

    const course = await Course.findByPk(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course tidak ditemukan' });
    }

    const reviews = await Review.findAll({
      where: { courseId },
      attributes: ['rating']
    });

    if (reviews.length === 0) {
      return res.status(200).json({
        success: true,
        data: { averageRating: 0, totalReviews: 0 }
      });
    }

    const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
    const averageRating = totalRating / reviews.length;

    res.status(200).json({
      success: true,
      data: { 
        averageRating: parseFloat(averageRating.toFixed(1)), 
        totalReviews: reviews.length 
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};