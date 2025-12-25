// models/index.js
const User = require('./User');
const Course = require('./Course');
const Review = require('./Review');
const ReviewLike = require('./ReviewLike');
const Message = require('./Message');
const Conversation = require('./Conversation');
const ConversationParticipant = require('./ConversationParticipant');
const Achievement = require('./Achievement'); // Tambahkan ini
const Notification = require('./Notification'); // Tambahkan ini

// Relasi User
User.hasMany(Course, { foreignKey: 'instructorId' });
User.hasMany(Review, { foreignKey: 'userId' });
User.hasMany(ReviewLike, { foreignKey: 'userId' });
User.hasMany(Message, { foreignKey: 'senderId' });
User.hasMany(ConversationParticipant, { foreignKey: 'userId' });
User.hasMany(Achievement, { foreignKey: 'userId' }); // Tambahkan ini
User.hasMany(Notification, { foreignKey: 'userId' }); // Tambahkan ini

// Relasi Course
Course.belongsTo(User, { as: 'instructor', foreignKey: 'instructorId' });
Course.hasMany(Review, { foreignKey: 'courseId' });

// Relasi Review
Review.belongsTo(User, { as: 'user', foreignKey: 'userId' });
Review.belongsTo(Course, { foreignKey: 'courseId' });
Review.hasMany(ReviewLike, { foreignKey: 'reviewId' });

// Relasi ReviewLike
ReviewLike.belongsTo(Review, { foreignKey: 'reviewId' });
ReviewLike.belongsTo(User, { foreignKey: 'userId' });

// Relasi Message
Message.belongsTo(User, { as: 'sender', foreignKey: 'senderId' });
Message.belongsTo(Conversation, { foreignKey: 'conversationId' });

// Relasi Conversation
Conversation.hasMany(Message, { foreignKey: 'conversationId' });
Conversation.hasMany(ConversationParticipant, { foreignKey: 'conversationId' });

// Relasi ConversationParticipant
ConversationParticipant.belongsTo(User, { foreignKey: 'userId' });
ConversationParticipant.belongsTo(Conversation, { foreignKey: 'conversationId' });

// Ekspor model baru
module.exports = { 
  User, 
  Course, 
  Review, 
  ReviewLike, 
  Message, 
  Conversation, 
  ConversationParticipant,
  Achievement, // Tambahkan ini
  Notification  // Tambahkan ini
};