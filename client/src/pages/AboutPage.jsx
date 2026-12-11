import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import aboutService from '../services/aboutService';
import { 
  FaUtensils, 
  FaUsers, 
  FaHeart, 
  FaLeaf, 
  FaStar, 
  FaClock,
  FaChevronRight,
  FaShieldAlt,
  FaRocket,
  FaHands,
  FaQuoteLeft,
  FaQuoteRight,
  FaUserCircle,
  FaArrowRight,
  FaFire,
  FaSpinner
} from 'react-icons/fa';

const AboutPage = () => {
  const [aboutData, setAboutData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAboutData();
  }, []);

  const fetchAboutData = async () => {
    try {
      const response = await aboutService.getAboutData();
      if (response.success) {
        setAboutData(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch about data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <FaSpinner className="animate-spin text-emerald-500 text-4xl" />
      </div>
    );
  }

  const { stats, topUsers, popularRecipes, recentActivity, categoryStats } = aboutData || {};

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-linear-to-br from-emerald-600 to-teal-600 py-20">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 text-7xl">🍳</div>
          <div className="absolute bottom-10 right-10 text-7xl">🥘</div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-9xl opacity-20">🍽️</div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full mb-6">
              <span className="text-white text-sm font-medium">About RecipeMaker</span>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
              Cooking Made
              <span className="block text-emerald-200">Simple & Delicious</span>
            </h1>
            <p className="text-xl text-white/80 max-w-3xl mx-auto leading-relaxed">
              RecipeMaker is your ultimate culinary companion, helping you discover, create, 
              and share amazing recipes with a community of passionate food lovers.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Stats Section - Real Data */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-center"
            >
              <div className="text-4xl text-emerald-500 mb-3 flex justify-center">
                <FaUtensils />
              </div>
              <p className="text-3xl font-bold text-gray-900">{stats?.totalRecipes || 0}+</p>
              <p className="text-gray-500 text-sm mt-1">Total Recipes</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-center"
            >
              <div className="text-4xl text-emerald-500 mb-3 flex justify-center">
                <FaUsers />
              </div>
              <p className="text-3xl font-bold text-gray-900">{stats?.totalUsers || 0}+</p>
              <p className="text-gray-500 text-sm mt-1">Active Members</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-center"
            >
              <div className="text-4xl text-emerald-500 mb-3 flex justify-center">
                <FaStar />
              </div>
              <p className="text-3xl font-bold text-gray-900">{stats?.averageRating || 0}</p>
              <p className="text-gray-500 text-sm mt-1">Average Rating</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-center"
            >
              <div className="text-4xl text-emerald-500 mb-3 flex justify-center">
                <FaLeaf />
              </div>
              <p className="text-3xl font-bold text-gray-900">{stats?.totalIngredients || 0}+</p>
              <p className="text-gray-500 text-sm mt-1">Ingredients</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Top Users Section - Real Data */}
      {topUsers && topUsers.length > 0 && (
        <section className="py-20 bg-linear-to-br from-gray-50 to-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <div className="inline-flex items-center gap-2 bg-emerald-50 px-3 py-1.5 rounded-full mb-4">
                <FaFire className="text-emerald-500 text-sm" />
                <span className="text-xs font-medium text-emerald-600">Top Contributors</span>
              </div>
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                Most Active <span className="text-transparent bg-clip-text bg-linear-to-r from-emerald-600 to-teal-600">Community Members</span>
              </h2>
              <p className="text-gray-500 max-w-2xl mx-auto">
                These amazing users have contributed the most recipes to our community
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
              {topUsers.map((user, index) => (
                <motion.div
                  key={user._id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white rounded-2xl p-6 text-center shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100"
                >
                  <div className="relative inline-block">
                    {user.profilePicture ? (
                      <img
                        src={user.profilePicture}
                        alt={user.name}
                        className="w-20 h-20 rounded-full object-cover mx-auto mb-3 border-4 border-emerald-100"
                      />
                    ) : (
                      <div className="w-20 h-20 rounded-full bg-linear-to-r from-emerald-400 to-teal-400 flex items-center justify-center mx-auto mb-3 border-4 border-emerald-100">
                        <span className="text-white text-2xl font-bold">{user.name?.charAt(0).toUpperCase()}</span>
                      </div>
                    )}
                    <div className="absolute -top-1 -right-1 w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center text-white text-sm font-bold border-2 border-white">
                      #{index + 1}
                    </div>
                  </div>
                  <h4 className="font-bold text-gray-900">{user.name}</h4>
                  <p className="text-sm text-gray-500">{user.recipeCount} recipes</p>
                  {user.bio && <p className="text-xs text-gray-400 mt-1 line-clamp-2">{user.bio}</p>}
                  <Link
                    to={`/profile/${user._id}`}
                    className="inline-block mt-3 text-xs text-emerald-600 hover:text-emerald-700 font-medium"
                  >
                    View Profile →
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Popular Recipes Section - Real Data */}
      {popularRecipes && popularRecipes.length > 0 && (
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <div className="inline-flex items-center gap-2 bg-amber-50 px-3 py-1.5 rounded-full mb-4">
                <FaStar className="text-amber-500 text-sm" />
                <span className="text-xs font-medium text-amber-600">Popular</span>
              </div>
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                Most <span className="text-transparent bg-clip-text bg-linear-to-r from-amber-500 to-orange-500">Popular Recipes</span>
              </h2>
              <p className="text-gray-500 max-w-2xl mx-auto">
                The most loved and reviewed recipes by our community
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
              {popularRecipes.map((recipe) => (
                <motion.div
                  key={recipe._id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100"
                >
                  <Link to={`/recipes/${recipe._id}`}>
                    <div className="relative h-40 overflow-hidden">
                      {recipe.image ? (
                        <img
                          src={recipe.image}
                          alt={recipe.name}
                          className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full bg-linear-to-br from-emerald-400 to-teal-500 flex items-center justify-center">
                          <FaUtensils className="text-white text-4xl opacity-50" />
                        </div>
                      )}
                      <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm rounded-full px-2 py-0.5 flex items-center gap-1 shadow-md">
                        <FaStar className="text-yellow-500 text-xs" />
                        <span className="text-xs font-semibold text-gray-700">
                          {recipe.averageRating?.toFixed(1) || 'New'}
                        </span>
                      </div>
                    </div>
                    <div className="p-4">
                      <h4 className="font-bold text-gray-900 text-sm line-clamp-1">{recipe.name}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex items-center gap-1">
                          {recipe.createdBy?.profilePicture ? (
                            <img
                              src={recipe.createdBy.profilePicture}
                              alt={recipe.createdBy.name}
                              className="w-5 h-5 rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-5 h-5 rounded-full bg-linear-to-r from-emerald-400 to-teal-400 flex items-center justify-center">
                              <span className="text-white text-[8px] font-bold">
                                {recipe.createdBy?.name?.charAt(0) || 'U'}
                              </span>
                            </div>
                          )}
                          <span className="text-xs text-gray-500">{recipe.createdBy?.name || 'Anonymous'}</span>
                        </div>
                        <span className="text-xs text-gray-400">• {recipe.totalReviews || 0} reviews</span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Recent Activity Section - Real Data */}
      <section className="py-20 bg-linear-to-br from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-purple-50 px-3 py-1.5 rounded-full mb-4">
              <FaClock className="text-purple-500 text-sm" />
              <span className="text-xs font-medium text-purple-600">Recent Activity</span>
            </div>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              What's <span className="text-transparent bg-clip-text bg-linear-to-r from-purple-500 to-pink-500">Happening</span>
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto">
              Latest activity from our community members
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Recent Recipes */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <FaUtensils className="text-emerald-500" />
                New Recipes
              </h3>
              <div className="space-y-3">
                {recentActivity?.recipes?.length > 0 ? (
                  recentActivity.recipes.map((recipe) => (
                    <div key={recipe._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition">
                      <div>
                        <Link to={`/recipes/${recipe._id}`} className="font-medium text-gray-800 hover:text-emerald-600 transition">
                          {recipe.name}
                        </Link>
                        <p className="text-xs text-gray-500">by {recipe.user}</p>
                      </div>
                      <span className="text-xs text-gray-400">
                        {new Date(recipe.time).toLocaleDateString()}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-sm">No recent recipes</p>
                )}
              </div>
            </div>

            {/* Recent Reviews */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <FaStar className="text-yellow-500" />
                Recent Reviews
              </h3>
              <div className="space-y-3">
                {recentActivity?.reviews?.length > 0 ? (
                  recentActivity.reviews.map((review) => (
                    <div key={review._id} className="p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition">
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-0.5">
                          {[...Array(5)].map((_, i) => (
                            <FaStar key={i} className={`text-xs ${i < review.rating ? 'text-yellow-500' : 'text-gray-300'}`} />
                          ))}
                        </div>
                        <span className="text-xs font-medium text-gray-700">{review.rating}/5</span>
                      </div>
                      <p className="text-sm text-gray-700 line-clamp-1">{review.comment}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {review.user} on {review.recipe}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-sm">No recent reviews</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-linear-to-r from-emerald-600 to-teal-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-4xl font-bold text-white mb-4">
              Ready to Start Your Culinary Journey?
            </h2>
            <p className="text-xl text-white/80 mb-8">
              Join our community and discover amazing recipes today
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/register"
                className="px-8 py-3 bg-white text-emerald-600 rounded-xl font-semibold hover:bg-gray-100 transition shadow-lg hover:shadow-xl"
              >
                Get Started Free
              </Link>
              <Link
                to="/recipes"
                className="px-8 py-3 bg-emerald-700/50 text-white rounded-xl font-semibold border-2 border-white/30 hover:bg-emerald-700/70 transition backdrop-blur-sm"
              >
                Browse Recipes
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;