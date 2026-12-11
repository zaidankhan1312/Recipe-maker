import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { FaClock, FaStar, FaUser, FaArrowRight, FaFire } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import FollowButton from '../social/FollowButton';

const RecentRecipesSection = ({ recipes, loading }) => {
  const { user } = useAuth();
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1
  });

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
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0 }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="relative">
          <div className="w-12 h-12 border-4 border-gray-200 rounded-full"></div>
          <div className="absolute top-0 left-0 w-12 h-12 border-4 border-emerald-500 rounded-full border-t-transparent animate-spin"></div>
        </div>
      </div>
    );
  }

  if (!recipes || recipes.length === 0) {
    return (
      <div className="text-center py-20">
        <div className="text-6xl mb-4">🍳</div>
        <h3 className="text-2xl font-semibold text-gray-700 mb-2">No Approved Recipes Yet</h3>
        <p className="text-gray-500">Check back soon for delicious recipes!</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 bg-emerald-50 px-3 py-1.5 rounded-full mb-3">
          <FaFire className="text-emerald-500 text-sm" />
          <span className="text-xs font-medium text-emerald-600">Fresh from the Kitchen</span>
        </div>
        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
          Recent Recipes
        </h2>
        <p className="text-gray-500 max-w-2xl mx-auto text-sm">
          Check out the latest approved recipes shared by our community of home cooks
        </p>
      </div>

      {/* Recipes Grid */}
      <motion.div
        ref={ref}
        variants={containerVariants}
        initial="hidden"
        animate={inView ? "visible" : "hidden"}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
      >
        {recipes.map((recipe) => (
          <motion.div
            key={recipe._id}
            variants={itemVariants}
            whileHover={{ y: -5 }}
            className="group bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden border border-gray-100"
          >
            <Link to={`/recipes/${recipe._id}`}>
              {/* Image Container */}
              <div className="relative overflow-hidden h-44 bg-gray-100">
                {recipe.image && recipe.image !== '' && recipe.image !== null ? (
                  <img 
                    src={recipe.image} 
                    alt={recipe.name} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      const parent = e.target.parentElement;
                      if (parent) {
                        const fallback = document.createElement('div');
                        fallback.className = 'w-full h-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center';
                        fallback.innerHTML = '<span className="text-5xl">🍳</span>';
                        parent.appendChild(fallback);
                      }
                    }}
                  />
                ) : (
                  <div className="w-full h-full bg-linear-to-br from-emerald-400 to-teal-500 flex items-center justify-center">
                    <span className="text-5xl">🍳</span>
                  </div>
                )}
                {/* Rating Badge */}
                <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm rounded-full px-2 py-0.5 flex items-center gap-1 shadow-md">
                  <FaStar className="text-yellow-500 text-xs" />
                  <span className="text-xs font-semibold text-gray-700">
                    {recipe.averageRating?.toFixed(1) || 'New'}
                  </span>
                </div>
              </div>
              
              {/* Content */}
              <div className="p-3.5">
                <h3 className="text-base font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition line-clamp-1">
                  {recipe.name}
                </h3>
                <p className="text-gray-500 text-xs leading-relaxed mb-2 line-clamp-2">
                  {recipe.description?.substring(0, 80)}...
                </p>
                
                {/* Meta Info */}
                <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 text-gray-500 text-xs">
                      <FaClock className="text-emerald-500 text-xs" />
                      <span>{recipe.prepTime + recipe.cookTime} min</span>
                    </div>
                    <div className="flex items-center gap-1 text-gray-500 text-xs">
                      <FaUser className="text-emerald-500 text-xs" />
                      <span>{recipe.createdBy?.name?.split(' ')[0] || 'Anonymous'}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {recipe.createdBy && recipe.createdBy._id !== user?._id && (
                      <FollowButton 
                        userId={recipe.createdBy._id} 
                        size="small"
                        className="px-2! py-0.5! text-[10px]!"
                        onFollowChange={() => {}}
                      />
                    )}
                    <div className="text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity">
                      <FaArrowRight className="text-xs" />
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </motion.div>

      {/* View All Button */}
      <div className="text-center mt-10">
        <Link
          to="/recipes"
          className="inline-flex items-center gap-2 bg-white border-2 border-emerald-500 text-emerald-600 px-6 py-2 rounded-full font-semibold text-sm hover:bg-emerald-500 hover:text-white transition-all duration-300 shadow-md hover:shadow-lg"
        >
          View All Recipes
          <FaArrowRight className="text-xs" />
        </Link>
      </div>
    </div>
  );
};

export default RecentRecipesSection;