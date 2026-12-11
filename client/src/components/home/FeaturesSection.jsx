import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaFire, FaBook, FaUtensils, FaUsers, FaChartLine, FaCheckCircle, FaArrowRight, FaShoppingCart, FaBoxes } from 'react-icons/fa';
import statsService from '../../services/statsService';

const FeaturesSection = () => {
  const [stats, setStats] = useState({
    totalRecipes: 0,
    totalIngredients: 0,
    totalUsers: 0,
    totalReviews: 0,
    averageRating: 0,
    popularIngredients: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await statsService.getPlatformStats();
      if (response.success) {
        setStats(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-gray-200 rounded-full"></div>
          <div className="absolute top-0 left-0 w-16 h-16 border-4 border-emerald-500 rounded-full border-t-transparent animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 bg-linear-to-br from-emerald-100 via-teal-100 to-emerald-200/50 rounded-3xl shadow-md">
      {/* Header */}
      <div className="text-center mb-16">
        <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full mb-4 shadow-sm">
          <FaFire className="text-emerald-600" />
          <span className="text-sm font-medium text-emerald-700">Platform Statistics</span>
        </div>
        <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
          Real-time Community Data
        </h2>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          See real-time statistics from our growing community of home cooks
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-sm hover:shadow-md transition border border-white/50 hover:border-emerald-300">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
              <FaBook className="text-emerald-600 text-xl" />
            </div>
            <FaCheckCircle className="text-emerald-500 text-sm" />
          </div>
          <p className="text-3xl font-bold text-gray-800">{stats.totalRecipes}</p>
          <p className="text-sm text-gray-600 mt-1">Total Recipes</p>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-sm hover:shadow-md transition border border-white/50 hover:border-teal-300">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-teal-100 rounded-xl flex items-center justify-center">
              <FaUtensils className="text-teal-600 text-xl" />
            </div>
            <FaCheckCircle className="text-teal-500 text-sm" />
          </div>
          <p className="text-3xl font-bold text-gray-800">{stats.totalIngredients}</p>
          <p className="text-sm text-gray-600 mt-1">Ingredients Available</p>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-sm hover:shadow-md transition border border-white/50 hover:border-blue-300">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <FaUsers className="text-blue-600 text-xl" />
            </div>
            <FaCheckCircle className="text-blue-500 text-sm" />
          </div>
          <p className="text-3xl font-bold text-gray-800">{stats.totalUsers}</p>
          <p className="text-sm text-gray-600 mt-1">Active Members</p>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-sm hover:shadow-md transition border border-white/50 hover:border-amber-300">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
              <FaChartLine className="text-amber-600 text-xl" />
            </div>
            <FaCheckCircle className="text-amber-500 text-sm" />
          </div>
          <p className="text-3xl font-bold text-gray-800">{stats.averageRating}</p>
          <p className="text-sm text-gray-600 mt-1">Average Rating</p>
        </div>
      </div>

      {/* Popular Ingredients Section */}
      {stats.popularIngredients.length > 0 && (
        <div className="text-center mb-16">
          <div className="mb-8">
            <h3 className="text-2xl font-bold text-gray-800 mb-2">🔥 Most Popular Ingredients</h3>
            <p className="text-gray-600">Based on recipe usage across the platform</p>
          </div>
          <div className="flex flex-wrap gap-3 justify-center">
            {stats.popularIngredients.map((ing, idx) => (
              <div
                key={idx}
                className="px-5 py-2.5 bg-white/80 backdrop-blur-sm rounded-full shadow-sm border border-white/50 text-gray-700 text-sm hover:shadow-md hover:border-emerald-300 hover:bg-white transition-all cursor-pointer"
              >
                {ing.name}
                <span className="ml-2 text-xs text-emerald-600 font-medium">({ing.count})</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-sm border border-white/50 hover:shadow-lg hover:border-emerald-300 transition-all duration-300 text-center group">
          <div className="w-14 h-14 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 group-hover:bg-emerald-200 transition-all duration-300">
            <FaUtensils className="text-emerald-600 text-2xl" />
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Smart Recipe Finder</h3>
          <p className="text-sm text-gray-600 mb-4">Find recipes using ingredients you already have in your kitchen</p>
          <Link to="/find-by-ingredients" className="text-emerald-600 hover:text-emerald-700 text-sm font-medium inline-flex items-center gap-1 group-hover:gap-2 transition-all">
            Try it now <FaArrowRight className="text-xs" />
          </Link>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-sm border border-white/50 hover:shadow-lg hover:border-purple-300 transition-all duration-300 text-center group">
          <div className="w-14 h-14 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 group-hover:bg-purple-200 transition-all duration-300">
            <FaShoppingCart className="text-purple-600 text-2xl" />
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Smart Shopping List</h3>
          <p className="text-sm text-gray-600 mb-4">Generate smart shopping lists from your favorite recipes</p>
          <Link to="/shopping-list" className="text-purple-600 hover:text-purple-700 text-sm font-medium inline-flex items-center gap-1 group-hover:gap-2 transition-all">
            View list <FaArrowRight className="text-xs" />
          </Link>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-sm border border-white/50 hover:shadow-lg hover:border-amber-300 transition-all duration-300 text-center group">
          <div className="w-14 h-14 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 group-hover:bg-amber-200 transition-all duration-300">
            <FaBoxes className="text-amber-600 text-2xl" />
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Pantry Tracker</h3>
          <p className="text-sm text-gray-600 mb-4">Track what you have at home and never forget ingredients again</p>
          <Link to="/pantry" className="text-amber-600 hover:text-amber-700 text-sm font-medium inline-flex items-center gap-1 group-hover:gap-2 transition-all">
            Manage pantry <FaArrowRight className="text-xs" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default FeaturesSection;