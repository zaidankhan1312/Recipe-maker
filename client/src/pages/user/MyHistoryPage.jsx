// src/pages/user/MyHistoryPage.jsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import recipeService from '../../services/recipeService.js';
import toast from 'react-hot-toast';
import { 
  FaClock, 
  FaUtensils, 
  FaStar, 
  FaArrowRight,
  FaChevronLeft,
  FaChevronRight,
  FaBookOpen,
  FaFire,
  FaCalendarAlt,
  FaRegClock,
  FaStickyNote
} from 'react-icons/fa';

const MyHistoryPage = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(6);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const data = await recipeService.getMyCookingHistory();
      setHistory(data);
    } catch (error) {
      console.error('Failed to fetch history:', error);
      toast.error('Failed to load cooking history');
    } finally {
      setLoading(false);
    }
  };

  // Pagination calculations
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentHistory = history.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(history.length / itemsPerPage);

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const goToPreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const goToPage = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return 'Today';
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
      });
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0 },
    hover: { y: -4, transition: { duration: 0.2 } }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-gray-200 rounded-full"></div>
          <div className="absolute top-0 left-0 w-16 h-16 border-4 border-blue-500 rounded-full border-t-transparent animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="relative mb-12">
          <div className="text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 20 }}
              className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 shadow-lg mb-4"
            >
              <FaClock className="text-white text-2xl" />
            </motion.div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">My Cooking History</h1>
            <p className="text-gray-500">Track your culinary journey and rediscover your favorite meals</p>
          </div>
        </div>

        {/* History Grid */}
        {history.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-100"
          >
            <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <FaRegClock className="text-gray-400 text-4xl" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No cooking history yet</h3>
            <p className="text-gray-500 mb-4">Start cooking and mark recipes as cooked to see them here</p>
            <Link
              to="/recipes"
              className="inline-flex items-center gap-2 text-blue-500 hover:text-blue-600 font-medium"
            >
              Browse recipes <FaArrowRight />
            </Link>
          </motion.div>
        ) : (
          <>
            <div className="mb-6 flex justify-between items-center">
              <p className="text-gray-500 text-sm">
                Showing {indexOfFirstItem + 1}-{Math.min(indexOfLastItem, history.length)} of {history.length} cooked recipes
              </p>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <FaFire className="text-blue-500" />
                <span>{history.length} recipes cooked</span>
              </div>
            </div>

            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {currentHistory.map((entry, index) => (
                <motion.div
                  key={entry._id}
                  variants={cardVariants}
                  whileHover="hover"
                  className="group bg-white rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100"
                >
                  {/* Image Section */}
                  <div className="relative h-48 overflow-hidden">
                    {entry.recipe?.image ? (
                      <>
                        <img 
                          src={entry.recipe.image} 
                          alt={entry.recipe.name} 
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      </>
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-blue-400 to-cyan-500 flex items-center justify-center">
                        <FaUtensils className="text-white text-5xl opacity-50" />
                      </div>
                    )}
                    
                    {/* Date Badge */}
                    <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-sm shadow-sm">
                      <FaCalendarAlt className="text-blue-500 text-xs" />
                      <span className="text-xs font-medium text-gray-700">{formatDate(entry.cookedDate)}</span>
                    </div>
                    
                    {/* Cooked Badge */}
                    <div className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 shadow-sm">
                      <FaFire className="text-emerald-500 text-xs" />
                      <span className="text-xs font-medium text-emerald-600">Cooked</span>
                    </div>
                  </div>
                  
                  {/* Content Section */}
                  <div className="p-5">
                    <Link to={`/recipes/${entry.recipe?._id}`}>
                      <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition line-clamp-1">
                        {entry.recipe?.name}
                      </h3>
                    </Link>
                    
                    <p className="text-gray-500 text-sm mb-4 line-clamp-2">
                      {entry.recipe?.description?.substring(0, 80)}...
                    </p>
                    
                    {/* Stats */}
                    <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1 text-gray-500 text-xs">
                          <FaClock className="text-blue-500" />
                          <span>{entry.recipe?.prepTime + entry.recipe?.cookTime || 0}m</span>
                        </div>
                        <div className="flex items-center gap-1 text-gray-500 text-xs">
                          <FaUtensils className="text-blue-500" />
                          <span>{entry.recipe?.servings || 0}</span>
                        </div>
                        <div className="flex items-center gap-1 text-gray-500 text-xs">
                          <FaStar className="text-yellow-500" />
                          <span>{entry.recipe?.averageRating?.toFixed(1) || '0'}</span>
                        </div>
                      </div>
                      <Link 
                        to={`/recipes/${entry.recipe?._id}`}
                        className="text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <FaArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                    
                    {/* Notes Section */}
                    {entry.notes && (
                      <div className="mt-3 pt-2 border-t border-gray-100">
                        <div className="flex items-start gap-1.5">
                          <FaStickyNote className="text-gray-400 text-xs mt-0.5" />
                          <p className="text-xs text-gray-500 italic line-clamp-2">{entry.notes}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </motion.div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="flex justify-center items-center gap-2 mt-10"
              >
                <button
                  onClick={goToPreviousPage}
                  disabled={currentPage === 1}
                  className="p-2 rounded-lg bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-blue-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FaChevronLeft className="w-4 h-4" />
                </button>
                
                <div className="flex gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => {
                    if (
                      pageNum === 1 ||
                      pageNum === totalPages ||
                      (pageNum >= currentPage - 1 && pageNum <= currentPage + 1)
                    ) {
                      return (
                        <button
                          key={pageNum}
                          onClick={() => goToPage(pageNum)}
                          className={`w-9 h-9 rounded-lg font-medium transition-all ${
                            currentPage === pageNum
                              ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-md'
                              : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-blue-300'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    } else if (
                      (pageNum === currentPage - 2 && currentPage > 3) ||
                      (pageNum === currentPage + 2 && currentPage < totalPages - 2)
                    ) {
                      return (
                        <span key={pageNum} className="w-9 h-9 flex items-center justify-center text-gray-400">
                          ...
                        </span>
                      );
                    }
                    return null;
                  })}
                </div>
                
                <button
                  onClick={goToNextPage}
                  disabled={currentPage === totalPages}
                  className="p-2 rounded-lg bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-blue-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FaChevronRight className="w-4 h-4" />
                </button>
              </motion.div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default MyHistoryPage;