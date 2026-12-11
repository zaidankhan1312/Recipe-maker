import React from 'react';
import { motion } from 'framer-motion';
import { FaComments, FaTimes } from 'react-icons/fa';
import { useChat } from '../../context/ChatContext';

const ChatButton = ({ onClick, isOpen }) => {
  const { unreadCount } = useChat();

  return (
    <motion.button
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      onClick={onClick}
      className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center"
    >
      {isOpen ? <FaTimes size={24} /> : <FaComments size={24} />}
      {unreadCount > 0 && !isOpen && (
        <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
          {unreadCount > 9 ? '9+' : unreadCount}
        </span>
      )}
    </motion.button>
  );
};

export default ChatButton;