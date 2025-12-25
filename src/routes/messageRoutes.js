// routes/messageRoutes.js
const express = require('express');
const router = express.Router();
const { 
  getConversations, 
  getMessages, 
  sendMessage,
  startConversation 
} = require('../controllers/messageController');
const { protect } = require('../middleware/authMiddleware');

// Get all conversations for current user
router.get('/conversations', protect, getConversations);

// Start a new conversation
router.post('/conversations', protect, startConversation);

// Get messages for a conversation
router.get('/conversations/:conversationId/messages', protect, getMessages);

// Send a message to a conversation
router.post('/conversations/:conversationId/messages', protect, sendMessage);

module.exports = router;