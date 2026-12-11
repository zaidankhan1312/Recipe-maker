// src/components/home/UserDashboardStats.jsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useShoppingList } from '../../context/ShoppingListContext';
import { usePantry } from '../../context/PantryContext';
import userService from '../../services/userService';
import { 
  FaShoppingCart, 
  FaBoxes, 
  FaHeart, 
  FaClock, 
  FaUtensils, 
  FaArrowRight,
  FaStar,
  FaFire,
  FaChartLine
} from 'react-icons/fa';

const UserDashboardStats = () => {
  const { user, isAuthenticated } = useAuth();
  const { shoppingList } = useShoppingList();
  const { pantry } = usePantry();
  const [userStats, setUserStats] = useState({
    favoritesCount: 0,
    historyCount: 0,
    myRecipesCount: 0,
    reviewsCount: 0,
    pantryCount: 0,
    shoppingListCount: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isAuthenticated) {
      fetchUserStats();
    }
  }, [isAuthenticated]);

  const fetchUserStats = async () => {
    try {
      const dashboardData = await userService.getDashboard();
      
      const shoppingData = await shoppingList?.getShoppingList?.();
      const shoppingCount = shoppingData?.shoppingList?.items?.length || 0;

      const pantryData = await pantry?.getPantry?.();
      const pantryCount = pantryData?.pantry?.items?.length || 0;

      setUserStats({
        favoritesCount: dashboardData?.stats?.favoritesCount || 0,
        historyCount: dashboardData?.stats?.historyCount || 0,
        myRecipesCount: dashboardData?.stats?.myRecipesCount || 0,
        reviewsCount: dashboardData?.stats?.myReviewsCount || 0,
        pantryCount: pantryCount,
        shoppingListCount: shoppingCount,
      });
    } catch (error) {
      console.error('Failed to fetch user stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'My Recipes',
      count: userStats.myRecipesCount,
      icon: <FaUtensils className="text-lg" />,
      link: '/my-recipes',
      bgGradient: 'from-emerald-500 to-emerald-600',
      bgLight: 'bg-emerald-50',
      borderHover: 'hover:border-emerald-300',
      iconBg: 'bg-gradient-to-br from-emerald-500 to-emerald-600',
      delay: 0
    },
    {
      title: 'Favorites',
      count: userStats.favoritesCount,
      icon: <FaHeart className="text-lg" />,
      link: '/my-favorites',
      bgGradient: 'from-rose-500 to-rose-600',
      bgLight: 'bg-rose-50',
      borderHover: 'hover:border-rose-300',
      iconBg: 'bg-gradient-to-br from-rose-500 to-rose-600',
      delay: 0.05
    },
    {
      title: 'Cooked',
      count: userStats.historyCount,
      icon: <FaClock className="text-lg" />,
      link: '/my-history',
      bgGradient: 'from-blue-500 to-blue-600',
      bgLight: 'bg-blue-50',
      borderHover: 'hover:border-blue-300',
      iconBg: 'bg-gradient-to-br from-blue-500 to-blue-600',
      delay: 0.1
    },
    {
      title: 'Reviews',
      count: userStats.reviewsCount,
      icon: <FaStar className="text-lg" />,
      link: '/my-reviews',
      bgGradient: 'from-amber-500 to-amber-600',
      bgLight: 'bg-amber-50',
      borderHover: 'hover:border-amber-300',
      iconBg: 'bg-gradient-to-br from-amber-500 to-amber-600',
      delay: 0.15
    },
    {
      title: 'Shopping List',
      count: userStats.shoppingListCount,
      icon: <FaShoppingCart className="text-lg" />,
      link: '/shopping-list',
      bgGradient: 'from-purple-500 to-purple-600',
      bgLight: 'bg-purple-50',
      borderHover: 'hover:border-purple-300',
      iconBg: 'bg-gradient-to-br from-purple-500 to-purple-600',
      delay: 0.2
    },
    {
      title: 'Pantry',
      count: userStats.pantryCount,
      icon: <FaBoxes className="text-lg" />,
      link: '/pantry',
      bgGradient: 'from-orange-500 to-orange-600',
      bgLight: 'bg-orange-50',
      borderHover: 'hover:border-orange-300',
      iconBg: 'bg-gradient-to-br from-orange-500 to-orange-600',
      delay: 0.25
    },
  ];

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-10">
        <div className="flex items-center justify-between mb-6">
          <div className="h-8 w-48 bg-gray-200 rounded-lg animate-pulse"></div>
          <div className="h-5 w-32 bg-gray-200 rounded-lg animate-pulse"></div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-gray-50 rounded-2xl p-5 animate-pulse">
              <div className="w-12 h-12 bg-gray-200 rounded-xl mx-auto mb-3"></div>
              <div className="h-7 bg-gray-200 rounded w-10 mx-auto mb-1"></div>
              <div className="h-3 bg-gray-200 rounded w-16 mx-auto"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="relative mb-10 mt-25 overflow-hidden rounded-2xl min-h-75">
      {/* Fixed Background Image with Light Dark Overlay */}
      <div 
        className="absolute inset-0 w-full h-full bg-fixed bg-cover bg-center"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=1920&h=1080&fit=crop')`,
          backgroundAttachment: 'fixed',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        {/* Lighter Dark Overlay - reduced opacity for better image visibility */}
        <div className="absolute inset-0 bg-black/30 backdrop-blur-[1px]"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="backdrop-blur-sm rounded-2xl shadow-xl border border-white/30 p-6"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200/30">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-linear-to-br from-emerald-500 to-teal-500 rounded-xl flex items-center justify-center shadow-lg">
                <FaChartLine className="text-white text-lg" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-800">Your Dashboard Overview</h3>
                <p className="text-sm text-gray-700">
                  Welcome back, <span className="font-semibold text-emerald-600">{user?.name?.split(' ')[0]}</span>!
                </p>
              </div>
            </div>
            <Link 
              to="/dashboard" 
              className="text-sm text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-lg hover:bg-emerald-50 transition shadow-sm"
            >
              View full dashboard <FaArrowRight className="text-xs" />
            </Link>
          </div>

          {/* Stats Grid - All cards now have fixed height */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {statCards.map((card, index) => {
              const hasItems = card.count > 0;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: card.delay }}
                >
                  <Link
                    to={card.link}
                    className={`bg-white/40 backdrop-blur-sm rounded-2xl p-5 text-center border-2 transition-all duration-300 group hover:-translate-y-1 hover:shadow-xl h-40 flex flex-col items-center justify-between ${
                      hasItems 
                        ? `border-gray-200/50 ${card.borderHover}` 
                        : 'border-gray-200/50 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <div className={`w-14 h-14 ${card.iconBg} rounded-2xl flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform duration-300 shrink-0`}>
                      {card.icon}
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-gray-800">{card.count}</p>
                      <p className="text-xs font-medium text-gray-600 mt-0.5">{card.title}</p>
                    </div>
                    {/* Fixed height spacer to keep all cards the same height */}
                    <div className="h-0">
                      {!hasItems && (
                        <p className="text-[10px] text-gray-400 mt-1 opacity-0">Add your first</p>
                      )}
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>

          {/* Quick Tip for empty states */}
          {userStats.myRecipesCount === 0 && userStats.favoritesCount === 0 && (
            <div className="mt-4 p-4 bg-white/80 backdrop-blur-sm rounded-xl border border-emerald-200/50">
              <div className="flex items-center gap-3">
                <FaFire className="text-emerald-500" />
                <p className="text-sm text-gray-700">
                  <span className="font-semibold">Getting started:</span> Browse recipes, save your favorites, and start cooking!
                </p>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default UserDashboardStats;