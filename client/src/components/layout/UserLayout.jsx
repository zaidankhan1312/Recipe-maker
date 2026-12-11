import React, { useState } from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaTachometerAlt, 
  FaBookmark, 
  FaHeart, 
  FaClock, 
  FaStar, 
  FaUserCircle,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaChevronLeft,
  FaChevronRight,
  FaHome,
  FaArrowLeft,
  FaShoppingCart,
  FaBoxes,
  FaCalendarAlt 
} from 'react-icons/fa';
import ChatButton from '../chat/ChatButton';
import ChatWindow from '../chat/ChatWindow';


const UserLayout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);

  const handleCloseChat = () => {
    setIsChatOpen(false);
  };

  const handleToggleChat = () => {
    setIsChatOpen(!isChatOpen);
  };

  const menuItems = [
    { path: '/dashboard', name: 'Dashboard', icon: <FaTachometerAlt /> },
    { path: '/my-recipes', name: 'My Recipes', icon: <FaBookmark /> },
    { path: '/shopping-list', name: 'Shopping List', icon: <FaShoppingCart /> },
    { path: '/pantry', name: 'My Pantry', icon: <FaBoxes /> },
    { path: '/my-favorites', name: 'Favorites', icon: <FaHeart /> },
    { path: '/meal-planner', name: 'Meal Planner', icon: <FaCalendarAlt /> },
    { path: '/my-history', name: 'Cooking History', icon: <FaClock /> },
    { path: '/my-reviews', name: 'My Reviews', icon: <FaStar /> },
    { path: '/profile', name: 'Profile', icon: <FaUserCircle /> },
   
  ];

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100">
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 bg-white shadow-md z-40 px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-2xl">🍳</span>
          <span className="text-xl font-bold bg-linear-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent ">
            RecipeMaker
          </span>
        </Link>
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 rounded-lg hover:bg-gray-100 transition"
        >
          {isMobileMenuOpen ? <FaTimes size={22} /> : <FaBars size={22} />}
        </button>
      </div>

      {/* Desktop Sidebar - Always visible on desktop */}
      <div className="hidden lg:block">
        <motion.aside
          initial={false}
          animate={{ width: isSidebarOpen ? 280 : 80 }}
          transition={{ duration: 0.3 }}
          className="fixed left-0 top-0 h-full bg-white shadow-xl z-30 flex flex-col"
        >
          {/* Logo Area */}
          <div className="p-6 border-b border-gray-100">
            <Link to="/" className="flex items-center gap-2">
              <span className="text-2xl">🍳</span>
              {isSidebarOpen && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-xl font-bold bg-linear-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent"
                >
                  RecipeMaker
                </motion.span>
              )}
            </Link>
          </div>

          {/* User Info */}
          <div className="p-4 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-linear-to-r from-emerald-500 to-teal-500 flex items-center justify-center shadow-md shrink-0">
                <span className="text-white font-semibold">
                  {user?.name?.charAt(0).toUpperCase()}
                </span>
              </div>
              {isSidebarOpen && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex-1 min-w-0"
                >
                  <p className="font-semibold text-gray-900 truncate">{user?.name}</p>
                  <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                </motion.div>
              )}
            </div>
          </div>

          {/* Navigation Menu */}
          <nav className="flex-1 py-6 overflow-y-auto">
            {menuItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 mx-2 rounded-xl transition-all duration-300 ${
                  location.pathname === item.path
                    ? 'bg-linear-to-r from-emerald-500 to-teal-500 text-white shadow-md'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <span className="text-lg shrink-0">{item.icon}</span>
                {isSidebarOpen && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="font-medium"
                  >
                    {item.name}
                  </motion.span>
                )}
              </Link>
            ))}
          </nav>

          {/* Bottom Section */}
          <div className="p-4 border-t border-gray-100">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-gray-700 hover:bg-gray-100 transition mb-3"
            >
              {isSidebarOpen ? <FaChevronLeft /> : <FaChevronRight />}
              {isSidebarOpen && <span className="text-sm">Collapse</span>}
            </button>
            
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 transition"
            >
              <FaSignOutAlt className="text-lg shrink-0" />
              {isSidebarOpen && <span className="font-medium">Logout</span>}
            </button>
          </div>
        </motion.aside>
      </div>

      {/* Desktop Main Content - Moved OUTSIDE the conditional block */}
      <div className="hidden lg:block">
        <motion.main
          animate={{ marginLeft: isSidebarOpen ? 280 : 80 }}
          transition={{ duration: 0.3 }}
          className="min-h-screen"
        >
          {/* Back to Home Button */}
          <div className="p-6 pb-0 ">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-lg shadow-sm hover:shadow-md transition-all duration-300 text-gray-700 hover:text-emerald-600 group border border-gray-200"
            >
              <FaArrowLeft className="text-sm group-hover:-translate-x-1 transition-transform" />
              <FaHome className="text-sm" />
              <span className="font-medium">Back to Home</span>
            </Link>
          </div>
          <div className="p-6">
            <Outlet />
          </div>
        </motion.main>
      </div>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.3 }}
              className="fixed left-0 top-0 bottom-0 w-72 bg-white shadow-xl z-50 lg:hidden flex flex-col"
            >
              {/* Mobile Sidebar Content */}
              <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                <Link to="/" className="flex items-center gap-2">
                  <span className="text-2xl">🍳</span>
                  <span className="text-xl font-bold bg-linear-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                    RecipeMaker
                  </span>
                </Link>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-2 rounded-lg hover:bg-gray-100 transition"
                >
                  <FaTimes size={20} />
                </button>
              </div>

              <div className="p-4 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-linear-to-r from-emerald-500 to-teal-500 flex items-center justify-center shadow-md">
                    <span className="text-white font-semibold text-lg">
                      {user?.name?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{user?.name}</p>
                    <p className="text-xs text-gray-500">{user?.email}</p>
                  </div>
                </div>
              </div>

              <nav className="flex-1 py-4 overflow-y-auto">
                {menuItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-6 py-3 transition ${
                      location.pathname === item.path
                        ? 'bg-linear-to-r from-emerald-500 to-teal-500 text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <span className="text-lg">{item.icon}</span>
                    <span className="font-medium">{item.name}</span>
                  </Link>
                ))}
              </nav>

              <div className="p-4 border-t border-gray-100">
                <button
                  onClick={() => {
                    handleLogout();
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 transition"
                >
                  <FaSignOutAlt className="text-lg" />
                  <span className="font-medium">Logout</span>
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Mobile Main Content */}
      <div className="lg:hidden pt-16">
        {/* Back to Home Button - Mobile */}
        <div className="px-4 pt-2 pb-0">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-3 py-1.5 bg-white rounded-lg shadow-sm text-gray-700 hover:text-emerald-600 text-sm border border-gray-200"
          >
            <FaArrowLeft className="text-xs" />
            <FaHome className="text-xs" />
            <span>Back to Home</span>
          </Link>
        </div>
        <div className="p-4">
          <Outlet />
        </div>
      </div>

      {/* Chat Widget */}
      <ChatButton onClick={handleToggleChat} isOpen={isChatOpen} />
      {isChatOpen && <ChatWindow onClose={handleCloseChat} />}
    </div>
  );
};

export default UserLayout;