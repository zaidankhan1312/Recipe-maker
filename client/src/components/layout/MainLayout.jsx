import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import { motion } from 'framer-motion';
import ChatButton from '../chat/ChatButton';
import ChatWindow from '../chat/ChatWindow';
import { useAuth } from '../../context/AuthContext';


const MainLayout = () => {
  const { isAuthenticated } = useAuth();
  const [isChatOpen, setIsChatOpen] = useState(false);

  const handleCloseChat = () => {
    setIsChatOpen(false);
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100">
      <Navbar />
      <main className="pt-16">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Outlet />
        </motion.div>
      </main>
      <Footer />
      
      {/* Chat Widget - Only for authenticated users */}
      {isAuthenticated && (
        <>
          <ChatButton onClick={() => setIsChatOpen(!isChatOpen)} isOpen={isChatOpen} />
          {isChatOpen && <ChatWindow onClose={handleCloseChat} />}
        </>
      )}
    </div>
  );
};

export default MainLayout;