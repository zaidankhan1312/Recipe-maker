import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useChat } from '../../context/ChatContext';
import { useAuth } from '../../context/AuthContext';
import { 
  FaPaperPlane, 
  FaTimes, 
  FaCheckCircle,
  FaCheck,
  FaCircle,
  FaSearch,
  FaComments,
  FaUserCircle,
  FaArrowLeft
} from 'react-icons/fa';

const ChatWindow = ({ onClose }) => {
  const { user } = useAuth();
  const {
    chatUsers,
    currentChatUser,
    messages,
    loading,
    sendingMessage,
    onlineUsers,
    typingUsers,
    sendMessage,
    openChat,
    closeChat,
    sendTyping,
    sendStopTyping,
    markMessageAsRead,
  } = useChat();

  const [messageText, setMessageText] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  useEffect(() => {
    if (currentChatUser && messages.length > 0) {
      const unreadMessages = messages.filter(
        msg => msg.sender?._id === currentChatUser._id && !msg.isRead
      );
      unreadMessages.forEach(msg => markMessageAsRead(msg._id));
    }
  }, [currentChatUser, messages]);

  const handleClose = () => {
    closeChat();
    if (onClose) onClose();
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageText.trim() || !currentChatUser) return;
    
    await sendMessage(currentChatUser._id, messageText);
    setMessageText('');
    inputRef.current?.focus();
  };

  const handleTyping = () => {
    if (!currentChatUser) return;
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    sendTyping(currentChatUser._id);
    
    typingTimeoutRef.current = setTimeout(() => {
      sendStopTyping(currentChatUser._id);
    }, 1000);
  };

  const filteredUsers = chatUsers.filter(chatUser =>
    chatUser.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const isUserOnline = (userId) => onlineUsers.includes(userId);

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    
    if (hours < 24) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 50, scale: 0.9 }}
      transition={{ duration: 0.3 }}
      className="fixed bottom-24 right-6 z-50 w-95 h-137.5 bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col"
    >
      {/* Header */}
      <div className="bg-linear-to-r from-emerald-500 to-teal-500 px-5 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
            <FaComments className="text-white text-sm" />
          </div>
          <div>
            <h3 className="text-white font-semibold">Messages</h3>
            <p className="text-white/70 text-xs">Chat with support</p>
          </div>
        </div>
        <button
          onClick={handleClose}
          className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center text-white hover:bg-white/30 transition"
        >
          <FaTimes className="text-sm" />
        </button>
      </div>

      {/* Chat Body */}
      <div className="flex-1 flex overflow-hidden bg-gray-50">
        {/* Users Sidebar */}
        <div className={`${currentChatUser ? 'hidden md:flex' : 'flex'} flex-col w-full md:w-30 lg:w-35 bg-white border-r border-gray-100`}>
          <div className="p-3 border-b border-gray-100">
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-xs" />
              <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            {filteredUsers.length === 0 ? (
              <div className="text-center py-8">
                <FaUserCircle className="text-3xl text-gray-300 mx-auto mb-2" />
                <p className="text-gray-400 text-xs">No users found</p>
              </div>
            ) : (
              filteredUsers.map(chatUser => (
                <button
                  key={chatUser._id}
                  onClick={() => openChat(chatUser)}
                  className={`w-full p-3 flex flex-col items-center gap-1 hover:bg-gray-50 transition border-b border-gray-50 ${
                    currentChatUser?._id === chatUser._id ? 'bg-emerald-50' : ''
                  }`}
                >
                  <div className="relative">
                    {chatUser.profilePicture ? (
                      <img
                        src={chatUser.profilePicture}
                        alt={chatUser.name}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-linear-to-r from-emerald-500 to-teal-500 flex items-center justify-center">
                        <span className="text-white font-semibold text-sm">
                          {chatUser.name?.charAt(0).toUpperCase() || 'U'}
                        </span>
                      </div>
                    )}
                    {isUserOnline(chatUser._id) && (
                      <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                    )}
                  </div>
                  <p className="text-xs font-medium text-gray-700 truncate max-w-20">
                    {chatUser.name?.split(' ')[0]}
                  </p>
                  <p className="text-[10px] text-gray-400">{chatUser.role === 'admin' ? 'Admin' : 'User'}</p>
                  {chatUser.unreadCount > 0 && (
                    <span className="mt-1 px-1.5 py-0.5 bg-red-500 text-white text-[10px] rounded-full">
                      {chatUser.unreadCount}
                    </span>
                  )}
                </button>
              ))
            )}
          </div>
        </div>

        {/* Chat Area */}
        {currentChatUser ? (
          <div className="flex-1 flex flex-col bg-white">
            {/* Chat Header */}
            <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-3 bg-white">
              <button
                onClick={() => openChat(null)}
                className="md:hidden w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 hover:bg-gray-200 transition"
              >
                <FaArrowLeft className="text-sm" />
              </button>
              <div className="relative">
                {currentChatUser.profilePicture ? (
                  <img
                    src={currentChatUser.profilePicture}
                    alt={currentChatUser.name}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-linear-to-r from-emerald-500 to-teal-500 flex items-center justify-center">
                    <span className="text-white font-semibold text-base">
                      {currentChatUser.name?.charAt(0).toUpperCase() || 'U'}
                    </span>
                  </div>
                )}
                {isUserOnline(currentChatUser._id) && (
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                )}
              </div>
              <div className="flex-1">
                <p className="font-semibold text-gray-800 text-sm">{currentChatUser.name}</p>
                <p className="text-xs text-gray-400">
                  {isUserOnline(currentChatUser._id) ? 'Online' : 'Offline'}
                </p>
              </div>
              {typingUsers[currentChatUser._id] && (
                <div className="flex items-center gap-1">
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce delay-100"></div>
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce delay-200"></div>
                </div>
              )}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
              {loading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-6 w-6 border-2 border-emerald-500 border-t-transparent"></div>
                </div>
              ) : messages.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <FaComments className="text-gray-400 text-2xl" />
                  </div>
                  <p className="text-gray-400 text-sm">No messages yet</p>
                  <p className="text-gray-300 text-xs mt-1">Start a conversation!</p>
                </div>
              ) : (
                messages.map((msg) => {
                  const isOwn = msg.sender?._id === user?._id;
                  return (
                    <div
                      key={msg._id}
                      className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[75%] px-3 py-2 rounded-2xl ${
                          isOwn
                            ? 'bg-linear-to-r from-emerald-500 to-teal-500 text-white rounded-br-md'
                            : 'bg-white text-gray-800 rounded-bl-md shadow-sm'
                        }`}
                      >
                        <p className="text-sm wrap-break-word">{msg.message}</p>
                        <div className={`flex items-center gap-1 mt-1 text-xs ${isOwn ? 'text-white/60' : 'text-gray-400'}`}>
                          <span>{formatTime(msg.createdAt)}</span>
                          {isOwn && (
                            msg.isRead ? <FaCheckCircle className="text-[10px]" /> : <FaCheck className="text-[10px]" />
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <form onSubmit={handleSendMessage} className="p-3 border-t border-gray-100 bg-white">
              <div className="flex gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  onKeyUp={handleTyping}
                  placeholder="Type a message..."
                  className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm bg-gray-50"
                  disabled={sendingMessage}
                />
                <button
                  type="submit"
                  disabled={!messageText.trim() || sendingMessage}
                  className="w-10 h-10 bg-linear-to-r from-emerald-500 to-teal-500 text-white rounded-xl hover:from-emerald-600 hover:to-teal-600 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-md"
                >
                  {sendingMessage ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                  ) : (
                    <FaPaperPlane className="text-sm" />
                  )}
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-white">
            <div className="text-center">
              <div className="w-20 h-20 bg-linear-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <FaComments className="text-gray-400 text-3xl" />
              </div>
              <h3 className="text-gray-500 font-medium mb-1">No conversation selected</h3>
              <p className="text-gray-400 text-sm">Choose a user to start chatting</p>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default ChatWindow;