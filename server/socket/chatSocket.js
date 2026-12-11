import ChatMessage from '../models/ChatMessage.js';
import ChatConversation from '../models/ChatConversation.js';

export const setupChatSocket = (io) => {
  // Store online users
  const onlineUsers = new Map();

  io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);

    // User joins their personal room
    socket.on('user-join', (userId) => {
      socket.join(`user-${userId}`);
      onlineUsers.set(userId, socket.id);
      console.log(`User ${userId} joined their room`);
      
      // Broadcast online status to all connected clients
      io.emit('users-online', Array.from(onlineUsers.keys()));
    });

    // Send message
    socket.on('send-message', async (data, callback) => {
      try {
        const { senderId, recipientId, message } = data;

        // Save to database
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

        // Send to recipient's room
        io.to(`user-${recipientId}`).emit('new-message', {
          message: chatMessage,
          conversationId: conversation._id,
        });

        // Send confirmation back to sender
        if (callback) {
          callback({
            success: true,
            message: chatMessage,
            conversationId: conversation._id,
          });
        }
      } catch (error) {
        console.error('Socket send message error:', error);
        if (callback) {
          callback({ success: false, error: error.message });
        }
      }
    });

    // Mark message as read via socket
    socket.on('mark-read', async (data) => {
      try {
        const { messageId, userId } = data;
        
        await ChatMessage.findByIdAndUpdate(messageId, {
          isRead: true,
          readAt: Date.now(),
        });

        // Update conversation unread count
        const conversation = await ChatConversation.findOne({
          participants: { $all: [userId, data.senderId], $size: 2 },
        });

        if (conversation) {
          conversation.unreadCount.set(userId, 0);
          await conversation.save();
        }

        io.to(`user-${data.senderId}`).emit('message-read', { messageId });
      } catch (error) {
        console.error('Mark read error:', error);
      }
    });

    // Typing indicator
    socket.on('typing', (data) => {
      socket.to(`user-${data.recipientId}`).emit('user-typing', {
        userId: data.userId,
        userName: data.userName,
      });
    });

    // Stop typing indicator
    socket.on('stop-typing', (data) => {
      socket.to(`user-${data.recipientId}`).emit('user-stop-typing', {
        userId: data.userId,
      });
    });

    // User disconnects
    socket.on('disconnect', () => {
      let disconnectedUserId = null;
      for (let [userId, socketId] of onlineUsers.entries()) {
        if (socketId === socket.id) {
          disconnectedUserId = userId;
          onlineUsers.delete(userId);
          break;
        }
      }
      
      if (disconnectedUserId) {
        io.emit('users-online', Array.from(onlineUsers.keys()));
      }
      console.log('Client disconnected:', socket.id);
    });
  });
};