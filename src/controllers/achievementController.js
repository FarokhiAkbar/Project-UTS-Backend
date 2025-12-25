// controllers/achievementController.js
const { Achievement } = require('../models');

// Get all achievements for current user
exports.getUserAchievements = async (req, res) => {
  try {
    const userId = req.user.id;

    const achievements = await Achievement.findAll({
      where: { userId },
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json({
      success: true,
      data: achievements
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create achievement (internal use only)
exports.createAchievement = async (req, res) => {
  try {
    const { title, description, type, contentCount, duration } = req.body;
    const userId = req.user.id;

    const achievement = await Achievement.create({
      title,
      description,
      type,
      contentCount,
      duration,
      userId
    });

    res.status(201).json({
      success: true,
      data: achievement
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};