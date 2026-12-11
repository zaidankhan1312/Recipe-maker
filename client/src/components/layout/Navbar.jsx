import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaUtensils, FaSearch, FaUser, FaSignOutAlt, 
  FaSignInAlt, FaUserPlus, FaTachometerAlt, 
  FaBookmark, FaHeart, FaBars, FaTimes,
  FaChevronDown, FaHome, FaExclamationTriangle,
  FaRss, FaUsers, FaInfoCircle
} from 'react-icons/fa';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth()
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsOpen(false);
  };

  const navLinks = [
    { to: '/', label: 'Home', icon: <FaHome className="mr-2" /> },
    { to: '/recipes', label: 'Browse Recipes', icon: <FaUtensils className="mr-2" /> },
    { to: '/find-by-ingredients', label: 'Find by Ingredients', icon: <FaSearch className="mr-2" /> },
    { to: '/about', label: 'About', icon: <FaInfoCircle className="mr-2" /> },
  ];

  // User links with social features
  const userLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: <FaTachometerAlt className="mr-2" /> },
    { to: '/feed', label: 'Feed', icon: <FaRss className="mr-2" /> },
    { to: '/following', label: 'Following', icon: <FaUsers className="mr-2" /> },
    { to: '/my-recipes', label: 'My Recipes', icon: <FaBookmark className="mr-2" /> },
    { to: '/my-favorites', label: 'Favorites', icon: <FaHeart className="mr-2" /> },
  ];

  // Profile dropdown links
  const profileLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: <FaTachometerAlt className="mr-2" /> },
    { to: '/profile', label: 'My Profile', icon: <FaUser className="mr-2" /> },
    { to: '/feed', label: 'Feed', icon: <FaRss className="mr-2" /> },
    { to: '/following', label: 'Following', icon: <FaUsers className="mr-2" /> },
    { to: '/my-recipes', label: 'My Recipes', icon: <FaBookmark className="mr-2" /> },
    { to: '/my-favorites', label: 'Favorites', icon: <FaHeart className="mr-2" /> },
  ];

  return (
    <motion.nav 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        scrolled 
          ? 'bg-white/95 backdrop-blur-md shadow-lg' 
          : 'bg-white shadow-md'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 group shrink-0">
            <motion.div
              whileHover={{ rotate: 360, scale: 1.1 }}
              transition={{ duration: 0.5 }}
              className="text-2xl"
            >
              🍳
            </motion.div>
            <span className="text-xl font-bold bg-linear-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent hidden sm:block">
              RecipeMaker
            </span>
          </Link>

          {/* Desktop Navigation - Hidden on smaller screens, visible on lg+ */}
          <div className="hidden lg:flex items-center space-x-1 overflow-x-auto">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`flex items-center px-3 py-2 rounded-lg transition-all duration-300 text-sm whitespace-nowrap ${
                  location.pathname === link.to
                    ? 'bg-linear-to-r from-emerald-500 to-teal-500 text-white shadow-md'
                    : 'text-gray-700 hover:bg-gray-100 hover:text-emerald-600'
                }`}
              >
                {link.icon}
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right Side - Auth/User Section */}
          <div className="flex items-center space-x-2">
            {isAuthenticated ? (
              <div className="flex items-center space-x-1 lg:space-x-2">
                {/* Feed Link - Hidden on small screens */}
                <Link
                  to="/feed"
                  className="relative hidden sm:flex items-center px-2 py-2 rounded-lg hover:bg-gray-100 transition text-gray-700 hover:text-emerald-600"
                >
                  <FaRss className="text-lg" />
                </Link>

                {/* Following Link - Hidden on small screens */}
                <Link
                  to="/following"
                  className="relative hidden sm:flex items-center px-2 py-2 rounded-lg hover:bg-gray-100 transition text-gray-700 hover:text-emerald-600"
                >
                  <FaUsers className="text-lg" />
                </Link>

                {/* Admin Panel - Hidden on small screens */}
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="hidden md:flex bg-red-500 px-3 py-2 rounded-lg hover:bg-red-600 transition items-center text-white shadow-md text-sm whitespace-nowrap"
                  >
                    Admin Panel
                  </Link>
                )}
                
                {/* Profile Dropdown */}
                <div className="relative group">
                  <button className="flex items-center space-x-2 px-2 py-2 rounded-lg hover:bg-gray-100 transition text-gray-700">
                    <div className="w-8 h-8 rounded-full bg-linear-to-r from-emerald-500 to-teal-500 flex items-center justify-center shadow-md overflow-hidden shrink-0">
                      {user?.profilePicture ? (
                        <img 
                          src={user.profilePicture} 
                          alt={user.name} 
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-white font-semibold text-sm">
                          {user?.name?.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <span className="font-medium hidden sm:inline">{user?.name?.split(' ')[0]}</span>
                    {user?.isActive === false && (
                      <FaExclamationTriangle className="text-red-500 text-xs ml-1 hidden sm:inline" />
                    )}
                    <FaChevronDown className="text-gray-400 text-xs hidden sm:inline" />
                  </button>
                  
                  {/* Dropdown Menu */}
                  <div className="absolute right-0 w-56 mt-2 bg-white rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50 border border-gray-100">
                    <div className="py-2">
                      <div className="px-4 py-2 border-b border-gray-100">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-linear-to-r from-emerald-500 to-teal-500 flex items-center justify-center overflow-hidden shrink-0">
                            {user?.profilePicture ? (
                              <img 
                                src={user.profilePicture} 
                                alt={user.name} 
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="text-white font-semibold text-lg">
                                {user?.name?.charAt(0).toUpperCase()}
                              </span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-gray-900 truncate">{user?.name}</p>
                            <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                          </div>
                        </div>
                        {user?.isActive === false && (
                          <p className="text-xs text-red-500 mt-2 flex items-center gap-1">
                            <FaExclamationTriangle className="text-xs" />
                            Account Deactivated - Contact Admin
                          </p>
                        )}
                      </div>

                      {/* Profile Links */}
                      {profileLinks.map((link) => (
                        <Link
                          key={link.to}
                          to={link.to}
                          className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-50 hover:text-emerald-600 transition text-sm"
                        >
                          {link.icon}
                          {link.label}
                        </Link>
                      ))}

                      {/* Admin Panel in Dropdown - Visible on small screens */}
                      {isAdmin && (
                        <Link
                          to="/admin"
                          className="flex items-center px-4 py-2 text-red-600 hover:bg-red-50 transition text-sm md:hidden"
                        >
                          <FaTachometerAlt className="mr-2" />
                          Admin Panel
                        </Link>
                      )}

                      <div className="border-t border-gray-100 my-1"></div>
                      
                      <button
                        onClick={handleLogout}
                        className="flex items-center w-full px-4 py-2 text-red-600 hover:bg-red-50 transition text-sm"
                      >
                        <FaSignOutAlt className="mr-2" />
                        Logout
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="flex items-center px-3 py-2 text-gray-700 hover:text-emerald-600 transition rounded-lg hover:bg-gray-50 text-sm whitespace-nowrap"
                >
                  <FaSignInAlt className="mr-1" />
                  <span className="hidden sm:inline">Login</span>
                </Link>
                <Link
                  to="/register"
                  className="bg-linear-to-r from-emerald-500 to-teal-500 text-white px-4 py-2 rounded-lg hover:from-emerald-600 hover:to-teal-600 transition shadow-md flex items-center text-sm whitespace-nowrap"
                >
                  <FaUserPlus className="mr-1" />
                  <span className="hidden sm:inline">Sign Up</span>
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="lg:hidden text-gray-600 hover:text-emerald-600 transition p-2 rounded-lg hover:bg-gray-100 shrink-0"
            >
              {isOpen ? <FaTimes size={22} /> : <FaBars size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="lg:hidden bg-white rounded-xl shadow-lg mt-2 mb-4 overflow-hidden border border-gray-100"
            >
              <div className="py-2 max-h-[80vh] overflow-y-auto">
                {/* Mobile Nav Links */}
                {navLinks.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center px-4 py-3 ${
                      location.pathname === link.to
                        ? 'bg-linear-to-r from-emerald-500 to-teal-500 text-white'
                        : 'text-gray-700 hover:bg-gray-50 hover:text-emerald-600'
                    } transition`}
                  >
                    {link.icon}
                    {link.label}
                  </Link>
                ))}
                
                {isAuthenticated ? (
                  <>
                    <div className="border-t border-gray-100 my-2"></div>
                    
                    {/* Mobile User Info */}
                    <div className="px-4 py-2">
                      <div className="flex items-center space-x-2 mb-2">
                        <div className="w-10 h-10 rounded-full bg-linear-to-r from-emerald-500 to-teal-500 flex items-center justify-center overflow-hidden shrink-0">
                          {user?.profilePicture ? (
                            <img 
                              src={user.profilePicture} 
                              alt={user.name} 
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-white font-semibold">
                              {user?.name?.charAt(0).toUpperCase()}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-gray-900 truncate">{user?.name}</p>
                          <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                          {user?.isActive === false && (
                            <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
                              <FaExclamationTriangle className="text-xs" />
                              Account Deactivated
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Mobile Profile Links */}
                    <Link
                      to="/profile"
                      onClick={() => setIsOpen(false)}
                      className="flex items-center px-4 py-3 text-gray-700 hover:bg-gray-50 hover:text-emerald-600 transition"
                    >
                      <FaUser className="mr-2" />
                      My Profile
                    </Link>
                    
                    <Link
                      to="/feed"
                      onClick={() => setIsOpen(false)}
                      className="flex items-center px-4 py-3 text-gray-700 hover:bg-gray-50 hover:text-emerald-600 transition"
                    >
                      <FaRss className="mr-2" />
                      Feed
                    </Link>

                    <Link
                      to="/following"
                      onClick={() => setIsOpen(false)}
                      className="flex items-center px-4 py-3 text-gray-700 hover:bg-gray-50 hover:text-emerald-600 transition"
                    >
                      <FaUsers className="mr-2" />
                      Following
                    </Link>

                    {userLinks.map((link) => (
                      <Link
                        key={link.to}
                        to={link.to}
                        onClick={() => setIsOpen(false)}
                        className="flex items-center px-4 py-3 text-gray-700 hover:bg-gray-50 hover:text-emerald-600 transition"
                      >
                        {link.icon}
                        {link.label}
                      </Link>
                    ))}
                    
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setIsOpen(false)}
                        className="flex items-center px-4 py-3 text-red-600 hover:bg-red-50 transition"
                      >
                        Admin Panel
                      </Link>
                    )}
                    
                    <button
                      onClick={handleLogout}
                      className="flex items-center w-full px-4 py-3 text-red-600 hover:bg-red-50 transition"
                    >
                      <FaSignOutAlt className="mr-2" />
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <div className="border-t border-gray-100 my-2"></div>
                    <Link
                      to="/login"
                      onClick={() => setIsOpen(false)}
                      className="flex items-center px-4 py-3 text-gray-700 hover:bg-gray-50 hover:text-emerald-600 transition"
                    >
                      <FaSignInAlt className="mr-2" />
                      Login
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setIsOpen(false)}
                      className="flex items-center px-4 py-3 bg-linear-to-r from-emerald-500 to-teal-500 mx-4 rounded-lg text-white justify-center"
                    >
                      <FaUserPlus className="mr-2" />
                      Sign Up
                    </Link>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.nav>
  );
};

export default Navbar;