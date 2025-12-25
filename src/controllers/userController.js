// controllers/userController.js
const { User } = require('../models');

// Get user profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update user profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, email, bio } = req.body;
    
    const user = await User.findByPk(req.user.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Jika mengganti email, cek apakah email sudah dipakai
    if (email && email !== user.email) {
      const emailExists = await User.findOne({ where: { email } });
      if (emailExists) {
        return res.status(400).json({ message: 'Email already exists' });
      }
    }
    
    // Update data
    user.name = name || user.name;
    user.email = email || user.email;
    user.bio = bio || user.bio;
    
    await user.save();
    
    // Refresh user data tanpa password
    const updatedUser = await User.findByPk(user.id, {
      attributes: { exclude: ['password'] }
    });
    
    res.status(200).json({
      success: true,
      data: updatedUser
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get user courses
exports.getUserCourses = async (req, res) => {
  try {
    // Untuk versi lanjutan, kita bisa menambahkan endpoint ini
    // yang akan mengembalikan kursus yang sedang diikuti user
    res.status(200).json({
      success: true,
      data: []
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};