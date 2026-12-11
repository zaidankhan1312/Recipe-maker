import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import chatService from '../services/chatService';
import toast from 'react-hot-toast';

const ChatContext = createContext({});

export const useChat = () => useContext(ChatContext);

export const ChatProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [socket, setSocket] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [currentChatUser, setCurrentChatUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState({});
  const [unreadCount, setUnreadCount] = useState(0);
  const [chatUsers, setChatUsers] = useState([]);
  const [isChatOpen, setIsChatOpen] = useState(false);

  // Connect to socket when user is authenticated
  useEffect(() => {
    if (isAuthenticated && user?._id) {
      const newSocket = chatService.connectSocket(user._id);
      setSocket(newSocket);

      // Socket event listeners
      newSocket.on('new-message', (data) => {
        handleNewMessage(data);
      });

      newSocket.on('users-online', (users) => {
        setOnlineUsers(users);
      });

      newSocket.on('user-typing', (data) => {
        setTypingUsers(prev => ({ ...prev, [data.userId]: true }));
        setTimeout(() => {
          setTypingUsers(prev => ({ ...prev, [data.userId]: false }));
        }, 2000);
      });

      newSocket.on('user-stop-typing', (data) => {
        setTypingUsers(prev => ({ ...prev, [data.userId]: false }));
      });

      newSocket.on('message-read', (data) => {
        // Update message read status in UI
        setMessages(prev => prev.map(msg => 
          msg._id === data.messageId ? { ...msg, isRead: true } : msg
        ));
      });

      return () => {
        chatService.disconnectSocket();
      };
    }
  }, [isAuthenticated, user?._id]);

  // Fetch conversations and unread count
  const fetchConversations = async () => {
    try {
      const data = await chatService.getConversations();
      if (data.success) {
        setConversations(data.conversations);
      }
    } catch (error) {
      console.error('Failed to fetch conversations:', error);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const data = await chatService.getUnreadCount();
      if (data.success) {
        setUnreadCount(data.unreadCount);
      }
    } catch (error) {
      console.error('Failed to fetch unread count:', error);
    }
  };

  const fetchChatUsers = async () => {
    try {
      const data = await chatService.getChatUsers();
      if (data.success) {
        setChatUsers(data.users);
      }
    } catch (error) {
      console.error('Failed to fetch chat users:', error);
    }
  };

  // Fetch messages with a user
  const fetchMessages = async (userId) => {
    setLoading(true);
    try {
      const data = await chatService.getMessages(userId);
      if (data.success) {
        setMessages(data.messages);
      }
    } catch (error) {
      console.error('Failed to fetch messages:', error);
      toast.error('Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  // Send a message
  const sendMessage = async (recipientId, messageText) => {
    if (!messageText.trim()) return;
    
    setSendingMessage(true);
    try {
      const data = await chatService.sendMessage(recipientId, messageText);
      if (data.success) {
        // Add message to state
        setMessages(prev => [...prev, data.message]);
        // Update conversations
        fetchConversations();
        fetchUnreadCount();
        
        // Emit socket event
        if (socket) {
          socket.emit('send-message', {
            senderId: user._id,
            recipientId,
            message: messageText,
          });
        }
        return data;
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      toast.error('Failed to send message');
    } finally {
      setSendingMessage(false);
    }
  };

  // Handle new message from socket
  const handleNewMessage = (data) => {
    if (currentChatUser && data.message.sender._id === currentChatUser._id) {
      setMessages(prev => [...prev, data.message]);
    }
    fetchConversations();
    fetchUnreadCount();
    
    // Play notification sound (optional)
    if (document.hidden) {
      toast.success(`New message from ${data.message.sender.name}`);
    }
  };

  // Mark message as read
  const markMessageAsRead = async (messageId) => {
    try {
      await chatService.markAsRead(messageId);
      if (socket) {
        socket.emit('mark-read', { messageId, userId: user._id, senderId: currentChatUser?._id });
      }
      fetchUnreadCount();
    } catch (error) {
      console.error('Failed to mark message as read:', error);
    }
  };

  // Send typing indicator
  const sendTyping = (recipientId) => {
    if (socket) {
      socket.emit('typing', { recipientId, userId: user._id, userName: user.name });
    }
  };

  const sendStopTyping = (recipientId) => {
    if (socket) {
      socket.emit('stop-typing', { recipientId, userId: user._id });
    }
  };

  // Open chat with a user
  const openChat = async (chatUser) => {
    setCurrentChatUser(chatUser);
    await fetchMessages(chatUser._id);
    setIsChatOpen(true);
    fetchUnreadCount();
  };

  const closeChat = () => {
    setCurrentChatUser(null);
    setMessages([]);
    setIsChatOpen(false);
  };

  // Initial data fetch
  useEffect(() => {
    if (isAuthenticated) {
      fetchConversations();
      fetchUnreadCount();
      fetchChatUsers();
      
      // Refresh every 30 seconds
      const interval = setInterval(() => {
        fetchConversations();
        fetchUnreadCount();
      }, 30000);
      
      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  const value = {
    socket,
    conversations,
    currentChatUser,
    messages,
    loading,
    sendingMessage,
    onlineUsers,
    typingUsers,
    unreadCount,
    chatUsers,
    isChatOpen,
    sendMessage,
    fetchMessages,
    openChat,
    closeChat,
    markMessageAsRead,
    sendTyping,
    sendStopTyping,
    fetchConversations,
    fetchUnreadCount,
    fetchChatUsers,
    setIsChatOpen,
  };

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
};