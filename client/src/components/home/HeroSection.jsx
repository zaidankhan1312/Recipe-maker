import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import recipeService from '../../services/recipeService.js';
import ingredientService from '../../services/ingredientService.js';

const HeroSection = () => {
  const [totalRecipes, setTotalRecipes] = useState(0);
  const [totalIngredients, setTotalIngredients] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const recipesData = await recipeService.getAllRecipes(1, 1);
      setTotalRecipes(recipesData.total || 0);
      
      const ingredientsData = await ingredientService.getAvailableIngredients();
      setTotalIngredients(ingredientsData.length || 0);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative mt-6 mb-12 w-full">
      {/* Main Container - Full width */}
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl shadow-lg mt-15 overflow-hidden max-w-full">
          <div className="grid lg:grid-cols-2 gap-0">
            
            {/* Left Side - Content */}
            <div className="px-6 py-8 lg:px-10 lg:py-10 xl:px-12 xl:py-12 bg-linear-to-br from-emerald-50 via-teal-50 to-white">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                {/* Badge */}
                <div className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-medium mb-4">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full mr-2 animate-pulse"></span>
                  Your Personal Recipe Assistant
                </div>
                
                {/* Title */}
                <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold text-gray-900 mb-3 leading-tight">
                  Cook Something
                  <span className="text-transparent bg-clip-text bg-linear-to-r from-emerald-600 to-teal-600 block sm:inline">
                    {" "}Amazing
                  </span>
                </h1>
                
                {/* Description */}
                <p className="text-sm lg:text-base text-gray-600 mb-6 leading-relaxed max-w-lg">
                  Find the perfect recipe with ingredients you already have. 
                  Save favorites, share your own creations, and cook like a pro.
                </p>
                
                {/* CTA Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 mb-8">
                  <Link
                    to="/recipes"
                    className="group relative inline-flex items-center justify-center px-6 py-2.5 bg-linear-to-r from-emerald-600 to-teal-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 text-sm"
                  >
                    <span>Explore Recipes</span>
                    <svg className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  </Link>
                  
                  <Link
                    to="/find-by-ingredients"
                    className="inline-flex items-center justify-center px-6 py-2.5 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-all duration-300 text-sm"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    Find by Ingredients
                  </Link>
                </div>
                
                {/* Stats */}
                <div className="flex gap-8 pt-4 border-t border-gray-200">
                  <div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl lg:text-3xl font-bold text-gray-900">
                        {loading ? '...' : totalRecipes}
                      </span>
                      <span className="text-emerald-600 font-bold">+</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Recipes</p>
                  </div>
                  <div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl lg:text-3xl font-bold text-gray-900">
                        {loading ? '...' : totalIngredients}
                      </span>
                      <span className="text-emerald-600 font-bold">+</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Ingredients</p>
                  </div>
                  <div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl lg:text-3xl font-bold text-gray-900">
                        {loading ? '...' : '24'}
                      </span>
                      <span className="text-emerald-600 font-bold">/7</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Support</p>
                  </div>
                </div>
              </motion.div>
            </div>
            
            {/* Right Side - Image */}
            <div className="relative bg-linear-to-br from-emerald-600 to-teal-600 overflow-hidden min-h-100 lg:min-h-full">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6 }}
                className="h-full"
              >
                <img 
                  src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200&h=800&fit=crop"
                  alt="Delicious food spread"
                  className="w-full h-full object-cover opacity-90 hover:opacity-100 transition-opacity duration-500"
                />
                {/* Overlay gradient */}
                <div className="absolute inset-0 bg-linear-to-t from-black/30 via-transparent to-transparent"></div>
                
                {/* Floating elements */}
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="bg-white/15 backdrop-blur-md rounded-xl p-3 border border-white/30 shadow-xl">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-white/25 rounded-full flex items-center justify-center backdrop-blur-sm">
                        <span className="text-lg">🍳</span>
                      </div>
                      <div>
                        <p className="text-white font-semibold text-xs">Trending Recipe</p>
                        <p className="text-white/90 text-xs">Butter Chicken with Garlic Naan</p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroSection;