import React, { useState } from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaTachometerAlt, 
  FaUsers, 
  FaUtensils, 
  FaTags, 
  FaStar,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaChevronLeft,
  FaChevronRight,
  FaHome
} from 'react-icons/fa';
import ChatButton from '../chat/ChatButton';
import ChatWindow from '../chat/ChatWindow';

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);

  const handleCloseChat = () => {
    setIsChatOpen(false);
  };

  const menuItems = [
    { path: '/admin', name: 'Dashboard', icon: <FaTachometerAlt /> },
    { path: '/admin/users', name: 'Users', icon: <FaUsers /> },
    { path: '/admin/recipes', name: 'Recipes', icon: <FaUtensils /> },
    { path: '/admin/ingredients', name: 'Ingredients', icon: <FaTags /> },
    { path: '/admin/reviews', name: 'Reviews', icon: <FaStar /> },
  ];

  const handleLogout = () => {
    logout();
  };

  const getPageTitle = () => {
    const currentItem = menuItems.find(item => item.path === location.pathname);
    return currentItem?.name || 'Dashboard';
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100">
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 bg-white shadow-md z-40 px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-2xl">🍳</span>
          <span className="text-xl font-bold bg-linear-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
            Admin Panel
          </span>
        </Link>
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 rounded-lg hover:bg-gray-100 transition text-gray-600"
        >
          {isMobileMenuOpen ? <FaTimes size={22} /> : <FaBars size={22} />}
        </button>
      </div>

      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <motion.aside
          initial={false}
          animate={{ width: isSidebarOpen ? 280 : 80 }}
          transition={{ duration: 0.3 }}
          className="fixed left-0 top-0 h-full bg-white shadow-xl z-30 flex flex-col border-r border-gray-200"
        >
          {/* Logo Area */}
          <div className="p-6 border-b border-gray-200">
            <Link to="/admin" className="flex items-center gap-2">
              <span className="text-2xl">🍳</span>
              {isSidebarOpen && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-xl font-bold bg-linear-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent"
                >
                  Admin Panel
                </motion.span>
              )}
            </Link>
          </div>

          {/* Admin Info */}
          <div className="p-4 border-b border-gray-200 bg-gray-50">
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
                  <p className="text-xs text-emerald-600 truncate">Administrator</p>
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
                    : 'text-gray-700 hover:bg-gray-100 hover:text-emerald-600'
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
          <div className="p-4 border-t border-gray-200">
            <Link
              to="/"
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-700 hover:bg-gray-100 hover:text-emerald-600 transition mb-3"
            >
              <FaHome className="text-lg shrink-0" />
              {isSidebarOpen && <span className="font-medium">Back to Home</span>}
            </Link>
            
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

      {/* Desktop Main Content */}
      <div className="hidden lg:block">
        <motion.main
          animate={{ marginLeft: isSidebarOpen ? 280 : 80 }}
          transition={{ duration: 0.3 }}
          className="min-h-screen"
        >
          <div className="p-6">
            {/* Page Header */}
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-gray-900">{getPageTitle()}</h1>
              <p className="text-gray-500 mt-1">Manage your {getPageTitle().toLowerCase()} from here</p>
            </div>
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
              <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">🍳</span>
                  <span className="text-xl font-bold bg-linear-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                    Admin Panel
                  </span>
                </div>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-2 rounded-lg hover:bg-gray-100 transition text-gray-600"
                >
                  <FaTimes size={20} />
                </button>
              </div>

              <div className="p-4 border-b border-gray-200 bg-gray-50">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-linear-to-r from-emerald-500 to-teal-500 flex items-center justify-center shadow-md">
                    <span className="text-white font-semibold text-lg">
                      {user?.name?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{user?.name}</p>
                    <p className="text-xs text-emerald-600">Administrator</p>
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
                        : 'text-gray-700 hover:bg-gray-100 hover:text-emerald-600'
                    }`}
                  >
                    <span className="text-lg">{item.icon}</span>
                    <span className="font-medium">{item.name}</span>
                  </Link>
                ))}
              </nav>

              <div className="p-4 border-t border-gray-200">
                <Link
                  to="/"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-700 hover:bg-gray-100 hover:text-emerald-600 transition mb-2"
                >
                  <FaHome className="text-lg" />
                  <span className="font-medium">Back to Home</span>
                </Link>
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
        <div className="p-4">
          <h1 className="text-xl font-bold text-gray-900 mb-1">{getPageTitle()}</h1>
          <p className="text-gray-500 text-sm mb-4">Manage your {getPageTitle().toLowerCase()} from here</p>
          <Outlet />
        </div>
      </div>

      {/* Chat Widget */}
      <ChatButton onClick={() => setIsChatOpen(!isChatOpen)} isOpen={isChatOpen} />
      {isChatOpen && <ChatWindow onClose={handleCloseChat} />}
    </div>
  );
};

export default AdminLayout;