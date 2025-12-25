// controllers/courseController.js
const { Course } = require('../models');

// Create Course
exports.createCourse = async (req, res) => {
  try {
    const { title, description, price } = req.body;
    
    // instructorId diambil dari Token JWT (req.user.id)
    const course = await Course.create({
      title,
      description,
      price,
      instructorId: req.user.id 
    });

    res.status(201).json({ success: true, data: course });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get All Courses
exports.getCourses = async (req, res) => {
  try {
    const courses = await Course.findAll();
    res.json({ success: true, data: courses });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};