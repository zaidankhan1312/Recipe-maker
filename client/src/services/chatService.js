import api from './api.js';
import io from 'socket.io-client';

let socket = null;

const chatService = {
  // Socket connection
  connectSocket: (userId) => {
    socket = io(import.meta.env.VITE_API_URL || 'http://localhost:5000', {
      withCredentials: true,
    });
    socket.emit('user-join', userId);
    return socket;
  },

  disconnectSocket: () => {
    if (socket) {
      socket.disconnect();
      socket = null;
    }
  },

  getSocket: () => socket,

  // API calls
  sendMessage: async (recipientId, message) => {
    const response = await api.post('/chat/messages', { recipientId, message });
    return response.data;
  },

  getConversations: async () => {
    const response = await api.get('/chat/conversations');
    return response.data;
  },

  getMessages: async (userId, page = 1, limit = 50) => {
    const response = await api.get(`/chat/messages/${userId}?page=${page}&limit=${limit}`);
    return response.data;
  },

  markAsRead: async (messageId) => {
    const response = await api.put(`/chat/messages/${messageId}/read`);
    return response.data;
  },

  deleteMessage: async (messageId) => {
    const response = await api.delete(`/chat/messages/${messageId}`);
    return response.data;
  },

  getUnreadCount: async () => {
    const response = await api.get('/chat/unread-count');
    return response.data;
  },

  getChatUsers: async () => {
    const response = await api.get('/chat/users');
    return response.data;
  },
};

export default chatService;