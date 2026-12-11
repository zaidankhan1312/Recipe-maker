import ChatMessage from '../models/ChatMessage.js';
import ChatConversation from '../models/ChatConversation.js';
import User from '../models/User.js';

// @desc    Send a new message
// @route   POST /api/chat/messages
// @access  Private
export const sendMessage = async (req, res) => {
  try {
    const { recipientId, message } = req.body;
    const senderId = req.user._id;

    if (!recipientId || !message) {
      return res.status(400).json({ message: 'Recipient and message are required' });
    }

    // Check if recipient exists
    const recipient = await User.findById(recipientId);
    if (!recipient) {
      return res.status(404).json({ message: 'Recipient not found' });
    }

    // Create the message
    const chatMessage = await ChatMessage.create({
      sender: senderId,
      recipient: recipientId,
      message: message.trim(),
    });

    // Find or create conversation
    let conversation = await ChatConversation.findOne({
      participants: { $all: [senderId, recipientId], $size: 2 },
    });

    if (!conversation) {
      conversation = await ChatConversation.create({
        participants: [senderId, recipientId],
      });
    }

    // Update conversation
    conversation.lastMessage = message;
    conversation.lastMessageTime = Date.now();
    conversation.lastMessageSender = senderId;
    
    // Increment unread count for recipient
    const currentUnread = conversation.unreadCount.get(recipientId.toString()) || 0;
    conversation.unreadCount.set(recipientId.toString(), currentUnread + 1);
    
    await conversation.save();

    // Populate sender info
    await chatMessage.populate('sender', 'name email profilePicture');
    await chatMessage.populate('recipient', 'name email profilePicture');

    res.status(201).json({
      success: true,
      message: chatMessage,
      conversationId: conversation._id,
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get conversations for current user
// @route   GET /api/chat/conversations
// @access  Private
export const getConversations = async (req, res) => {
  try {
    const userId = req.user._id;

    const conversations = await ChatConversation.find({
      participants: userId,
      isActive: true,
    })
      .populate('participants', 'name email profilePicture role isActive')
      .populate('lastMessageSender', 'name')
      .sort('-lastMessageTime');

    // Format conversations for response
    const formattedConversations = conversations.map(conv => {
      const otherParticipant = conv.participants.find(
        p => p._id.toString() !== userId.toString()
      );
      
      return {
        _id: conv._id,
        participant: otherParticipant,
        lastMessage: conv.lastMessage,
        lastMessageTime: conv.lastMessageTime,
        lastMessageSender: conv.lastMessageSender,
        unreadCount: conv.unreadCount.get(userId.toString()) || 0,
        updatedAt: conv.updatedAt,
      };
    });

    res.json({
      success: true,
      conversations: formattedConversations,
    });
  } catch (error) {
    console.error('Get conversations error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get messages between two users
// @route   GET /api/chat/messages/:userId
// @access  Private
export const getMessages = async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user._id;
    const { page = 1, limit = 50 } = req.query;

    const messages = await ChatMessage.find({
      $or: [
        { sender: currentUserId, recipient: userId, isDeletedBySender: false },
        { sender: userId, recipient: currentUserId, isDeletedByRecipient: false },
      ],
    })
      .populate('sender', 'name email profilePicture')
      .populate('recipient', 'name email profilePicture')
      .sort('-createdAt')
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    // Mark messages as read
    await ChatMessage.updateMany(
      {
        sender: userId,
        recipient: currentUserId,
        isRead: false,
      },
      {
        isRead: true,
        readAt: Date.now(),
      }
    );

    // Reset unread count in conversation
    const conversation = await ChatConversation.findOne({
      participants: { $all: [currentUserId, userId], $size: 2 },
    });

    if (conversation) {
      conversation.unreadCount.set(currentUserId.toString(), 0);
      await conversation.save();
    }

    res.json({
      success: true,
      messages: messages.reverse(),
      count: messages.length,
    });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Mark message as read
// @route   PUT /api/chat/messages/:messageId/read
// @access  Private
export const markAsRead = async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.user._id;

    const message = await ChatMessage.findById(messageId);

    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    if (message.recipient.toString() !== userId.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    message.isRead = true;
    message.readAt = Date.now();
    await message.save();

    res.json({
      success: true,
      message: 'Message marked as read',
    });
  } catch (error) {
    console.error('Mark as read error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Delete message (soft delete)
// @route   DELETE /api/chat/messages/:messageId
// @access  Private
export const deleteMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.user._id;

    const message = await ChatMessage.findById(messageId);

    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    // Soft delete based on who is deleting
    if (message.sender.toString() === userId.toString()) {
      message.isDeletedBySender = true;
    } else if (message.recipient.toString() === userId.toString()) {
      message.isDeletedByRecipient = true;
    } else {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await message.save();

    res.json({
      success: true,
      message: 'Message deleted successfully',
    });
  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get unread message count
// @route   GET /api/chat/unread-count
// @access  Private
export const getUnreadCount = async (req, res) => {
  try {
    const userId = req.user._id;

    const unreadCount = await ChatMessage.countDocuments({
      recipient: userId,
      isRead: false,
      isDeletedByRecipient: false,
    });

    res.json({
      success: true,
      unreadCount,
    });
  } catch (error) {
    console.error('Get unread count error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get all users for chat (admin can see all users, users can see admin)
// @route   GET /api/chat/users
// @access  Private
export const getChatUsers = async (req, res) => {
  try {
    const currentUser = req.user;
    
    let users;
    
    if (currentUser.role === 'admin') {
      // Admin can see all users
      users = await User.find({ 
        _id: { $ne: currentUser._id },
        isActive: true 
      })
        .select('name email profilePicture role isActive')
        .sort('name');
    } else {
      // Regular users can only see admins
      users = await User.find({ 
        role: 'admin',
        isActive: true 
      })
        .select('name email profilePicture role isActive')
        .sort('name');
    }

    // Get last message and unread count for each user
    const usersWithChatInfo = await Promise.all(
      users.map(async (user) => {
        const lastMessage = await ChatMessage.findOne({
          $or: [
            { sender: currentUser._id, recipient: user._id, isDeletedBySender: false },
            { sender: user._id, recipient: currentUser._id, isDeletedByRecipient: false },
          ],
        })
          .sort('-createdAt')
          .limit(1);

        const unreadCount = await ChatMessage.countDocuments({
          sender: user._id,
          recipient: currentUser._id,
          isRead: false,
          isDeletedByRecipient: false,
        });

        return {
          ...user.toObject(),
          lastMessage: lastMessage?.message || null,
          lastMessageTime: lastMessage?.createdAt || null,
          unreadCount,
        };
      })
    );

    res.json({
      success: true,
      users: usersWithChatInfo,
    });
  } catch (error) {
    console.error('Get chat users error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};