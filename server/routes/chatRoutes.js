import express from 'express';
import {
  sendMessage,
  getConversations,
  getMessages,
  markAsRead,
  deleteMessage,
  getUnreadCount,
  getChatUsers,
} from '../controllers/chatController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All chat routes require authentication
router.use(protect);

// Message routes
router.post('/messages', sendMessage);
router.get('/messages/:userId', getMessages);
router.put('/messages/:messageId/read', markAsRead);
router.delete('/messages/:messageId', deleteMessage);

// Conversation routes
router.get('/conversations', getConversations);
router.get('/unread-count', getUnreadCount);
router.get('/users', getChatUsers);

export default router;