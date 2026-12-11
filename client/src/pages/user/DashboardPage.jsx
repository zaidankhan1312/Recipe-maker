import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext.jsx';
import { useMealPlan } from '../../context/MealPlanContext.jsx';
import userService from '../../services/userService.js';
import { 
  FaHeart, 
  FaUtensils, 
  FaBookmark, 
  FaStar, 
  FaClock, 
  FaArrowRight,
  FaUserCircle,
  FaFire,
  FaChevronRight,
  FaExclamationTriangle,
  FaCalendarAlt
} from 'react-icons/fa';

const DashboardPage = () => {
  const { user } = useAuth();
  const { summary } = useMealPlan();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const data = await userService.getDashboard();
      setDashboardData(data);
    } catch (error) {
      console.error('Failed to fetch dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const statsCards = [
    {
      title: 'Favorite Recipes',
      count: dashboardData?.stats?.favoritesCount || 0,
      icon: <FaHeart className="text-2xl" />,
      color: 'from-rose-500 to-pink-500',
      bgColor: 'bg-rose-50',
      textColor: 'text-rose-600',
      link: '/my-favorites',
      linkText: 'View Favorites'
    },
    {
      title: 'Recipes Cooked',
      count: dashboardData?.stats?.historyCount || 0,
      icon: <FaUtensils className="text-2xl" />,
      color: 'from-emerald-500 to-teal-500',
      bgColor: 'bg-emerald-50',
      textColor: 'text-emerald-600',
      link: '/my-history',
      linkText: 'View History'
    },
    {
      title: 'My Recipes',
      count: dashboardData?.stats?.myRecipesCount || 0,
      icon: <FaBookmark className="text-2xl" />,
      color: 'from-blue-500 to-indigo-500',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-600',
      link: '/my-recipes',
      linkText: 'View Recipes'
    },
    {
      title: 'Reviews Written',
      count: dashboardData?.stats?.myReviewsCount || 0,
      icon: <FaStar className="text-2xl" />,
      color: 'from-amber-500 to-orange-500',
      bgColor: 'bg-amber-50',
      textColor: 'text-amber-600',
      link: '/my-reviews',
      linkText: 'View Reviews'
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-gray-200 rounded-full"></div>
          <div className="absolute top-0 left-0 w-16 h-16 border-4 border-emerald-500 rounded-full border-t-transparent animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Deactivation Warning */}
      {user?.isActive === false && (
        <div className="mb-6 p-4 bg-red-50 rounded-xl border border-red-200">
          <div className="flex items-center gap-3">
            <FaExclamationTriangle className="text-red-500 text-xl" />
            <div>
              <h3 className="font-semibold text-red-700">Account Deactivated</h3>
              <p className="text-sm text-red-600">
                Your account has been deactivated by an administrator. You cannot add recipes, reviews, or favorites.
                Please contact support for assistance.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-8"
      >
        <div className="flex items-center gap-4 mb-2">
          <div className="w-16 h-16 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 flex items-center justify-center shadow-lg">
            <FaUserCircle className="text-white text-3xl" />
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
              Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-600">{user?.name?.split(' ')[0]}</span>!
            </h1>
            <p className="text-gray-500 mt-1">Here's your cooking dashboard overview</p>
          </div>
        </div>
      </motion.div>

      {/* Stats Cards Grid */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10"
      >
        {statsCards.map((card, index) => (
          <motion.div
            key={index}
            variants={itemVariants}
            whileHover={{ y: -5, scale: 1.02 }}
            className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group"
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 ${card.bgColor} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                  <div className={`${card.textColor}`}>{card.icon}</div>
                </div>
                <FaFire className="text-gray-200 text-2xl group-hover:text-orange-400 transition" />
              </div>
              <p className="text-3xl font-bold text-gray-900 mb-1">{card.count}</p>
              <p className="text-sm text-gray-500 mb-4">{card.title}</p>
              <Link 
                to={card.link} 
                className="inline-flex items-center text-sm font-medium text-emerald-600 hover:text-emerald-700 group-hover:gap-2 transition-all"
              >
                {card.linkText}
                <FaChevronRight className="ml-1 text-xs group-hover:translate-x-1 transition" />
              </Link>
            </div>
            <div className={`h-1 w-full bg-gradient-to-r ${card.color} transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300`}></div>
          </motion.div>
        ))}
      </motion.div>

      {/* Recent Activity Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Favorites */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-white rounded-2xl shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden"
        >
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-rose-100 rounded-xl flex items-center justify-center">
                  <FaHeart className="text-rose-500" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Recent Favorites</h2>
              </div>
              {dashboardData?.recentFavorites?.length > 0 && (
                <Link to="/my-favorites" className="text-sm text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
                  View all <FaArrowRight className="text-xs" />
                </Link>
              )}
            </div>
            
            {dashboardData?.recentFavorites?.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <FaHeart className="text-gray-400 text-2xl" />
                </div>
                <p className="text-gray-500">No favorites yet.</p>
                <Link to="/recipes" className="inline-block mt-3 text-sm text-emerald-600 hover:text-emerald-700">
                  Explore recipes →
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {dashboardData?.recentFavorites?.map((fav, idx) => (
                  <motion.div
                    key={fav._id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="group/item hover:bg-gray-50 rounded-lg transition p-2"
                  >
                    <Link 
                      to={`/recipes/${fav.recipe?._id}`} 
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3 flex-1">
                        <div className="w-8 h-8 bg-rose-100 rounded-lg flex items-center justify-center">
                          <FaHeart className="text-rose-400 text-xs" />
                        </div>
                        <span className="text-gray-700 font-medium group-hover/item:text-emerald-600 transition">
                          {fav.recipe?.name}
                        </span>
                      </div>
                      <FaChevronRight className="text-gray-400 text-xs opacity-0 group-hover/item:opacity-100 transition" />
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </motion.div>

        {/* Recent Cooking History */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="bg-white rounded-2xl shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden"
        >
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                  <FaClock className="text-emerald-500" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Recent Cooking History</h2>
              </div>
              {dashboardData?.recentHistory?.length > 0 && (
                <Link to="/my-history" className="text-sm text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
                  View all <FaArrowRight className="text-xs" />
                </Link>
              )}
            </div>
            
            {dashboardData?.recentHistory?.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <FaUtensils className="text-gray-400 text-2xl" />
                </div>
                <p className="text-gray-500">No cooking history yet.</p>
                <Link to="/recipes" className="inline-block mt-3 text-sm text-emerald-600 hover:text-emerald-700">
                  Start cooking →
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {dashboardData?.recentHistory?.map((history, idx) => (
                  <motion.div
                    key={history._id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="group/item hover:bg-gray-50 rounded-lg transition p-2"
                  >
                    <Link 
                      to={`/recipes/${history.recipe?._id}`} 
                      className="flex items-center justify-between"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center">
                            <FaUtensils className="text-emerald-400 text-xs" />
                          </div>
                          <div>
                            <span className="text-gray-700 font-medium group-hover/item:text-emerald-600 transition">
                              {history.recipe?.name}
                            </span>
                            <p className="text-xs text-gray-400 mt-0.5">
                              {new Date(history.cookedDate).toLocaleDateString('en-US', { 
                                year: 'numeric', 
                                month: 'short', 
                                day: 'numeric' 
                              })}
                            </p>
                          </div>
                        </div>
                      </div>
                      <FaChevronRight className="text-gray-400 text-xs opacity-0 group-hover/item:opacity-100 transition" />
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Quick Action Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="mt-8 flex justify-center gap-4"
      >
        <Link
          to="/recipes"
          className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl font-semibold hover:from-emerald-600 hover:to-teal-600 transition-all duration-300 shadow-md hover:shadow-lg"
        >
          <FaUtensils />
          Browse Recipes
        </Link>
        <Link
          to="/find-by-ingredients"
          className="inline-flex items-center gap-2 px-6 py-3 bg-white border-2 border-emerald-500 text-emerald-600 rounded-xl font-semibold hover:bg-emerald-50 transition-all duration-300"
        >
          Find by Ingredients
        </Link>
        <Link
          to="/meal-planner"
          className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-indigo-500 text-white rounded-xl font-semibold hover:from-purple-600 hover:to-indigo-600 transition-all duration-300 shadow-md hover:shadow-lg"
        >
          <FaCalendarAlt />
          Meal Planner
        </Link>
      </motion.div>
    </motion.div>
  );
};

export default DashboardPage;