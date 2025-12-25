// models/ReviewLike.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ReviewLike = sequelize.define('ReviewLike', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  reviewId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'Reviews',
      key: 'id'
    }
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id'
    }
  }
});

module.exports = ReviewLike;