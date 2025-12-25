// controllers/messageController.js
const { Message, Conversation, ConversationParticipant, User } = require('../models');
const { Op } = require('sequelize');

// Get all conversations for the current user
exports.getConversations = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get all conversation IDs where the user is a participant
    const participantConversations = await ConversationParticipant.findAll({
      where: { userId },
      attributes: ['conversationId']
    });

    const conversationIds = participantConversations.map(p => p.conversationId);

    // Get the latest message for each conversation
    let conversations = [];
    for (const conversationId of conversationIds) {
      // Get conversation participants
      const participants = await ConversationParticipant.findAll({
        where: { conversationId },
        include: [{
          model: User,
          attributes: ['id', 'name']
        }]
      });

      // Get the other participant (not the current user)
      const otherParticipant = participants.find(p => p.userId !== userId);
      if (!otherParticipant) continue;

      // Get the latest message
      const lastMessage = await Message.findOne({
        where: { conversationId },
        order: [['createdAt', 'DESC']]
      });

      // Count unread messages from other user
      const unreadCount = await Message.count({
        where: {
          conversationId,
          senderId: otherParticipant.userId,
          read: false
        }
      });

      conversations.push({
        id: conversationId,
        otherUser: otherParticipant.User,
        lastMessage: lastMessage ? {
          content: lastMessage.content,
          read: lastMessage.read
        } : null,
        updatedAt: lastMessage ? lastMessage.updatedAt : null,
        unreadCount
      });
    }

    // Sort conversations by last message timestamp
    conversations.sort((a, b) => 
      (b.updatedAt ? new Date(b.updatedAt) : new Date()) - 
      (a.updatedAt ? new Date(a.updatedAt) : new Date())
    );

    res.status(200).json({
      success: true,
      data: conversations
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get messages for a specific conversation
exports.getMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const userId = req.user.id;

    // Check if user is part of this conversation
    const participant = await ConversationParticipant.findOne({
      where: { userId, conversationId }
    });

    if (!participant) {
      return res.status(403).json({ message: 'Anda tidak memiliki akses ke percakapan ini' });
    }

    // Get messages
    const messages = await Message.findAll({
      where: { conversationId },
      include: [{
        model: User,
        as: 'sender',
        attributes: ['id', 'name']
      }],
      order: [['createdAt', 'ASC']]
    });

    // Mark messages from other users as read
    await Message.update(
      { read: true },
      { 
        where: { 
          conversationId, 
          senderId: { [Op.not]: userId },
          read: false 
        } 
      }
    );

    res.status(200).json({
      success: true,
      data: messages
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Send a message to a conversation
exports.sendMessage = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { content } = req.body;
    const senderId = req.user.id;

    // Check if user is part of this conversation
    const participant = await ConversationParticipant.findOne({
      where: { userId: senderId, conversationId }
    });

    if (!participant) {
      return res.status(403).json({ message: 'Anda tidak memiliki akses ke percakapan ini' });
    }

    // Create message
    const message = await Message.create({
      content,
      senderId,
      conversationId,
      read: false // Only the sender marks it as read immediately
    });

    // Include sender data
    const messageWithSender = await Message.findByPk(message.id, {
      include: [{
        model: User,
        as: 'sender',
        attributes: ['id', 'name']
      }]
    });

    res.status(201).json({
      success: true,
      data: messageWithSender
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Start a conversation with another user
exports.startConversation = async (req, res) => {
  try {
    const { recipientId } = req.body;
    const senderId = req.user.id;

    if (senderId === recipientId) {
      return res.status(400).json({ message: 'Tidak bisa memulai percakapan dengan diri sendiri' });
    }

    // Check if conversation already exists
    const existingParticipants = await ConversationParticipant.findAll({
      where: { userId: { [Op.or]: [senderId, recipientId] } },
      group: ['conversationId'],
      having: sequelize.literal('COUNT(userId) = 2')
    });

    if (existingParticipants.length > 0) {
      // Return existing conversation
      const conversation = await Conversation.findByPk(existingParticipants[0].conversationId);
      
      return res.status(200).json({
        success: true,
        data: conversation
      });
    }

    // Create new conversation
    const conversation = await Conversation.create({});
    
    // Add participants
    await ConversationParticipant.bulkCreate([
      { userId: senderId, conversationId: conversation.id },
      { userId: recipientId, conversationId: conversation.id }
    ]);

    res.status(201).json({
      success: true,
      data: conversation
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};